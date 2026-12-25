import AppKit

// Only the synthetic window driver uses these rows. The separate signed relay
// compiles the production reader and tests the actual approval exchange.
enum ConnectionDiagnostics {
  @MainActor static func read(
    _ contents: URL, selection: Selection, current: () -> Bool
  ) async throws -> Object {
    guard current(), selection.checkoutID != nil, selection.revisionID != nil,
      selection.saved?.current == true, selection.checkout?.current == true
    else { throw Refusal.invalid }
    let rows = [
      ("claude", "approved", "present"), ("codex", "renew", "none"),
      ("grok", "unapproved", "none"), ("codex-desktop", "unknown", "unknown"),
    ].map { route, approval, draft in
      ["route": route, "authority": approval, "pending": draft, "registration": "unknown",
       "reachability": "unknown", "delivery": draft == "unknown" ? "unknown" : "unconfirmed"]
    }
    return ["value": rows]
  }
}

extension Smoke {
  static func connectionPanelCheck() async throws {
    try await ready()
    try await expect("Atlas")
    try await verify("""
      !labels.project && !labels.saved && !labels.activity && !snapshot.projects.incomplete &&
      snapshot.projects.automatic.length === 1 && snapshot.projects.automatic[0].value.totals.total === 0
    """)
    try await press("refresh")
    try await expect("Atlas")
    try await press("4")
    try await expect("Atlas")
    try await verify("snapshot.projects.automatic[0].value.length === 5 && !labels.project")
    try await press("0")
    try await expect("Atlas")
    try await click("#screen [data-action=project]")
    try await screen("Project settings", selected: "")
    try await press("saved")
    try await press("activity")
    try await press("2")
    try await screen("Client access")
    for style in ["normal", "compact"] {
      if style == "compact" { host.window.setContentSize(NSSize(width: 880, height: 640)) }
      for _ in 0..<80 {
        if try await js("$('lesson-connections')?.querySelectorAll('h3').length") == "5" { break }
        try await pause(50)
      }
      try await verify("""
        (() => {
          const panel = $('lesson-connections'), rows = [...panel.querySelectorAll('.line')];
          const names = rows.map(r => r.querySelector('h3').textContent);
          return names.join() === 'Claude Code,Codex CLI,Grok CLI,Codex Desktop,Claude Desktop'
            && rows[0].innerText.includes('Delivery unconfirmed') && rows[0].innerText.includes('Draft present')
            && rows[1].innerText.includes('Renew approval') && rows[2].innerText.includes('Not approved')
            && rows[3].innerText.includes('Draft status unknown') && rows[4].innerText.includes('Not qualified')
            && rows.every(r => r.scrollWidth <= r.clientWidth + 2);
        })()
      """)
      try await js("$('lesson-connections').closest('section').scrollIntoView({block:'start'})")
      try await capture("lesson-connections-" + style)
    }
  }
}
