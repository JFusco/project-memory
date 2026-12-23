import Darwin
import Foundation

// Negative signal only. Ask Darwin for matching PIDs, never command text.
// A clean result cannot establish a human turn or authorize a writer.
enum ProposalClientMode {
  static func excluded(_ agent: String) -> String? {
    let common = "--headless|--non-interactive|--automation|--review|review"
    let modes: String
    switch agent {
    case "codex":
      modes = "exec|e|exec-review|mcp-server|app-server|proto"
    case "grok":
      modes =
        "-p[^[:space:]]*|--single|--prompt-file|--prompt-json|--output-format|--print|agent|exec|acp|mcp-server"
    case "claude":
      modes =
        "-p[^[:space:]]*|--print|--input-format|--output-format|--sdk-url|--agent-id|--agent-type"
    default: return nil
    }
    return "(^|[[:space:]])(" + common + "|" + modes + ")([[:space:]=]|$)"
  }

  static func clear(pid: pid_t, status: Int32, output: Data) -> Bool {
    guard pid > 1 else { return false }
    if status == 1 { return output.isEmpty }
    guard status == 0, output.count <= 4096, output.last == 10,
      let text = String(data: output.dropLast(), encoding: .utf8)
    else { return false }
    for line in text.split(separator: "\n", omittingEmptySubsequences: false) {
      guard let match = pid_t(line), match > 1, String(match) == line, match != pid else {
        return false
      }
    }
    return true
  }

  static func permits(_ client: ProposalProcess, agent: String) -> Bool {
    guard let pattern = excluded(agent), client.parent > 1, client.current() else { return false }
    let query = Process()
    let matches = Pipe()
    let errors = Pipe()
    query.executableURL = URL(fileURLWithPath: "/usr/bin/pgrep")
    // Darwin excludes ancestors by default. Restrict matching to siblings
    // under this one already authenticated parent and inspect only the PID.
    query.arguments = ["-a", "-P", String(client.parent), "-f", pattern]
    query.environment = ["PATH": "/usr/bin:/bin", "LC_ALL": "C"]
    query.currentDirectoryURL = URL(fileURLWithPath: "/")
    query.standardInput = FileHandle.nullDevice
    query.standardOutput = matches
    query.standardError = errors
    let done = DispatchSemaphore(value: 0)
    query.terminationHandler = { _ in done.signal() }
    do {
      try query.run()
      guard done.wait(timeout: .now() + .milliseconds(500)) == .success else {
        if query.isRunning {
          query.terminate()
          _ = done.wait(timeout: .now() + .milliseconds(250))
        }
        return false
      }
      guard query.terminationReason == .exit,
        try errors.fileHandleForReading.read(upToCount: 1)?.isEmpty != false
      else { return false }
      let output = try matches.fileHandleForReading.readToEnd() ?? Data()
      return clear(pid: client.pid, status: query.terminationStatus, output: output)
        && client.current()
    } catch { return false }
  }
}
