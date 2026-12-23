import AppKit
import Darwin

// The signed test dashboard creates the connection. A different process holds
// another reference to the same endpoint and answers the challenge. The app
// still owns the engine, so checking its parent at launch alone cannot pass.
extension Smoke {
  static func checkSender() async throws {
    try await challenge(foreign: false)
    try await challenge(foreign: true)
    try await rejectReplay()
    try checkReceiptStates()
    print("Only the original sender and matching decision outcomes were accepted")
  }

  static func checkReceiptStates() throws {
    for (choice, success) in [("save", "saved"), ("dismiss", "dismissed"), ("forget", "forgotten")] {
      let pending = choice != "forget"
      for state in ["saved", "dismissed", "forgotten"] {
        guard LessonReceipt.matches(state, action: choice, pending: pending,
          open: true) == (state == success),
          !LessonReceipt.matches(state, action: nil, pending: true, open: true),
          !LessonReceipt.matches(state, action: choice, pending: false, open: false),
          LessonReceipt.terminalState(["state": state], action: choice, pending: pending,
            open: true, selectionChanged: true) == (state == success ? success : "uncertain")
        else { throw Refusal.invalid }
      }
      let malformed: [Object?] = [
        nil, ["state": [success]], ["state": success, "extra": true], ["state": "unknown"],
        ["data": ["items": [] as [Object]]],
      ]
      for reply in malformed {
        guard LessonReceipt.terminalState(reply, action: choice, pending: pending,
          open: true, selectionChanged: true) == "uncertain"
        else { throw Refusal.invalid }
      }
      for state in ["uncertain", "needs-recovery"] {
        guard LessonReceipt.terminalState(["state": state], action: choice, pending: pending,
          open: true, selectionChanged: true) == state
        else { throw Refusal.invalid }
      }
    }
    for action in [nil, "cancel"] as [String?] {
      guard LessonReceipt.terminalState(["state": "saved"], action: action, pending: true,
        open: true, selectionChanged: true) == "checkout-changed",
        LessonReceipt.terminalState(["data": ["items": [] as [Object]]], action: action,
          pending: true, open: false, selectionChanged: true) == "checkout-changed"
      else { throw Refusal.invalid }
    }
  }

  static func challenge(foreign: Bool) async throws {
    let contents = host.contents
    let checkout = args[4]
    let folder = args[5]
    try await Task.detached(priority: .userInitiated) {
      var pair = [Int32](repeating: -1, count: 2)
      guard socketpair(AF_UNIX, SOCK_STREAM, 0, &pair) == 0 else { throw Refusal.invalid }
      let source = FileHandle(fileDescriptor: pair[0], closeOnDealloc: true)
      let peer = FileHandle(fileDescriptor: pair[1], closeOnDealloc: true)
      defer { try? peer.close() }
      let child = Process()
      child.executableURL = contents.appendingPathComponent("Helpers/node")
      child.arguments = [
        "--disable-sigusr1", "--disable-warning=ExperimentalWarning",
        contents.appendingPathComponent("Resources/engine/server/cli.ts").path, "lesson-review",
      ]
      child.environment = ["PATH": "/usr/bin:/bin", "HOME": NSHomeDirectory()]
      child.currentDirectoryURL = URL(fileURLWithPath: "/")
      child.standardInput = source
      child.standardOutput = FileHandle.nullDevice
      child.standardError = FileHandle.nullDevice
      try child.run()
      try source.close()
      func receive() throws -> Object? {
        var fd = pollfd(fd: peer.fileDescriptor, events: Int16(POLLIN), revents: 0)
        var data = Data()
        while Darwin.poll(&fd, 1, 20000) > 0 {
          let chunk = peer.availableData
          if chunk.isEmpty && data.isEmpty { return nil }
          guard !chunk.isEmpty, data.count + chunk.count <= 65536 else { throw Refusal.invalid }
          data.append(chunk)
          if data.last == 10 {
            guard let frame = try JSONSerialization.jsonObject(with: data) as? Object
            else { throw Refusal.invalid }
            return frame
          }
        }
        throw Refusal.invalid
      }
      guard let hello = try receive(), let challenge = hello["challenge"] as? String,
        UUID(uuidString: challenge) != nil, integer(hello["version"]) == 1
      else { throw Refusal.invalid }
      let list: Object = [
        "checkout": checkout, "source": folder, "action": "list", "kind": "pending", "page": 0,
      ]
      let answer: Object = ["version": 1, "challenge": challenge, "request": list]
      var frame = try JSONSerialization.data(withJSONObject: answer)
      frame.append(10)
      if !foreign {
        try peer.write(contentsOf: frame)
        guard let result = try receive(), let value = result["data"] as? Object,
          let page = value["value"] as? Object, let items = page["items"] as? [Object],
          items.count == 2, try receive() == nil else { throw Refusal.invalid }
        child.waitUntilExit()
        guard child.terminationStatus == 0 else { throw Refusal.invalid }
        return
      }
      let responder = Process()
      let pipe = Pipe()
      responder.executableURL = URL(fileURLWithPath: "/bin/cat")
      responder.standardInput = pipe
      responder.standardOutput = peer
      try responder.run()
      try pipe.fileHandleForWriting.write(contentsOf: frame)
      defer { try? pipe.fileHandleForWriting.close() }
      guard let result = try receive(), result.count == 1,
        result["state"] as? String == "unavailable", try receive() == nil
      else { throw Refusal.invalid }
      try pipe.fileHandleForWriting.close()
      responder.waitUntilExit()
      child.waitUntilExit()
      guard responder.terminationStatus == 0 else { throw Refusal.invalid }
    }.value
  }
}
