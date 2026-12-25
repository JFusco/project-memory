import Darwin
import Foundation

// The app never parses an MCP request, supplies lesson text or accepts
// enrollment actions here. Bind each reservation to a fresh challenge.
struct ProposalExchange {
  enum Mode { case proposals, recall, desktop, confirmation }

  let agent: String
  let build: String
  let mode: Mode
  let stillRunning: () -> Bool
  let current: () -> Bool
  var preview: (([String: String]) -> Bool)? = nil

  func serve(_ channel: FileHandle) -> Bool {
    guard (mode == .confirmation) == (preview != nil), preview == nil || agent == "grok"
    else { return false }
    var confirmedUntil: ContinuousClock.Instant?
    var joined = false
    var retired = false
    var ticket: String?
    var expires: TimeInterval = 0
    do {
      while true {
        var line = Data()
        while true {
          guard let part = try channel.read(upToCount: 1), let byte = part.first else {
            return line.isEmpty
          }
          if byte == 10 { break }
          guard line.count < (mode == .confirmation ? 65536 : 256) else { return false }
          line.append(byte)
        }
        guard let value = try JSONSerialization.jsonObject(with: line) as? [String: String],
          let nonce = value["nonce"], UUID(uuidString: nonce) != nil
        else { return false }
        var reply = ["nonce": nonce]
        if value["phase"] == "join" {
          guard !joined, value.count == 2, stillRunning(), current() else { return false }
          joined = true
          reply["agent"] = agent
          reply["build"] = build
          // Only the authenticated private socket selects the protocol.
          switch mode {
          case .proposals: break
          case .recall: reply["mode"] = "recall"
          case .desktop: reply["mode"] = "desktop"
          case .confirmation: reply["mode"] = "grok-confirm"
          }
        } else if value["phase"] == "confirm" {
          guard joined, !retired, mode == .confirmation, let preview, value.count == 9,
            confirmedUntil == nil, stillRunning(), current()
          else { return false }
          // The engine is synchronous and holds an immutable validated copy.
          // No write authority exists while the panel is open.
          let fields = value.filter { $0.key != "phase" && $0.key != "nonce" }
          ticket = nil
          expires = 0
          if preview(fields), stillRunning(), current() {
            confirmedUntil = ContinuousClock.now + .seconds(10)
            reply["confirmed"] = "yes"
          } else {
            reply["denied"] = "true"
          }
        } else {
          guard joined else { return false }
          if value["phase"] == "reserve" {
            guard value.count == 3, let supplied = value["ticket"],
              UUID(uuidString: supplied) != nil else { return false }
          } else {
            guard value.count == 2, ["begin", "live"].contains(value["phase"] ?? "")
            else { return false }
          }
          let live = !retired && stillRunning()
          let now = ProcessInfo.processInfo.systemUptime
          switch value["phase"] {
          case "begin":
            let approval = confirmedUntil
            confirmedUntil = nil
            if live && current() && (mode != .confirmation || approval.map({ ContinuousClock.now < $0 }) == true) {
              ticket = UUID().uuidString
              expires = ProcessInfo.processInfo.systemUptime + 2.5
              reply["ticket"] = ticket
            } else { retired = true }
          case "reserve":
            if !live || now >= expires || ticket == nil || value["ticket"] != ticket
              || (mode == .desktop && (!current() || ProcessInfo.processInfo.systemUptime >= expires))
            {
              retired = true
            }
            ticket = nil
          case "live":
            if !live || now >= expires { retired = true }
          default: return false
          }
          if retired {
            ticket = nil
            expires = 0
            reply["denied"] = "true"
          }
        }
        var data = try JSONSerialization.data(withJSONObject: reply)
        data.append(10)
        try channel.write(contentsOf: data)
      }
    } catch { return false }
  }
}
