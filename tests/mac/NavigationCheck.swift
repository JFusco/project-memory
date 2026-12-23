import AppKit

extension Smoke {
  // Compare rendered web controls with the signed AppKit metrics in both themes.
  static func checkSelects(_ count: Int) async throws {
    let height = Int(LessonPanelColors.height), radius = Int(LessonPanelColors.radius)
    let font = Int(LessonPanelColors.size), icon = Int(LessonPanelColors.icon)
    try await verify("""
      (() => {
        const picker = $('picker'), fields = [...document.querySelectorAll('#screen select')];
        if (fields.length !== \(count)) return false;
        const base = getComputedStyle(picker);
        return [picker,...fields].every(field => {
          const css = getComputedStyle(field);
          const group = field === picker ? picker : field.closest('.select-field');
          const arrow = group?.querySelector('.ico:last-child');
          return !!arrow && getComputedStyle(arrow).width === '\(icon)px' &&
            css.height === '\(height)px' && css.borderRadius === '\(radius)px' &&
            css.fontSize === '\(font)px' && css.appearance === 'none' &&
            ['paddingLeft','paddingRight','borderColor','backgroundColor','fontWeight','color']
              .every(prop => css[prop] === base[prop]);
        });
      })()
    """)
  }

  static func verify(_ expression: String) async throws {
    guard try await js(expression) == "true" else {
      print("Navigation check failed")
      throw Refusal.invalid
    }
  }

  static func click(_ selector: String) async throws {
    try await verify(
      """
      (() => {
        const b = document.querySelector("\(selector)");
        if (!b?.getClientRects().length || b.disabled) return false;
        b.click();
        return true;
      })()
      """)
    try await ready()
  }

  static func screen(_ name: String, selected: String? = nil) async throws {
    try await verify("document.querySelector('#screen h1').innerText === '\(name)'")
    try await verify(
      """
      Array.from(document.querySelectorAll('#side [aria-current=page]'))
        .map(b => b.textContent.trim()).join() === '\(selected ?? name)'
      """)
  }

  static func cancelPicker(_ selector: String) async throws {
    cancelNextChoice = true
    try await click(selector)
    guard !cancelNextChoice else {
      print("Picker did not open", selector)
      throw Refusal.invalid
    }
  }

  static func firstLaunch() async throws {
    try await ready()
    for (action, name) in [
      ("1", "Saved tasks"), ("2", "Connections"), ("4", "Client health"),
      ("3", "Setup"), ("0", "Overview"), ("6", "Lessons"), ("5", "Activity"),
    ] {
      try await click("#side [data-action='\(action)']")
      try await screen(name)
      try await verify("document.activeElement === document.querySelector('h1')")
      if name == "Connections" { try await clientsBeforeProject() }
      try await press("refresh")
      try await screen(name)
      try await cancelPicker("#screen [data-action=project]")
      try await screen(name)
      try await expect("Choose project")
    }
    try await capture("empty-activity")
    try await cancelPicker("#picker")
    try await screen("Activity")
    try await click("#screen [data-action=project]")
    try await screen("Setup")
    try await expect("Calendar")
    print("All seven screens, refresh and picker cancellation verified before opening a project")
  }

  static func lessonScreen() async throws {
    try await checkSender()
    useLessons = true
    try await click("#picker")
    try await press("saved")
    try await press("6")
    try await screen("Lessons")
    try await expect("The final row was skipped")
    try await expect("The test run missed")
    try await verify("document.querySelectorAll('.inbox-card').length === 2")
    try await verify("!JSON.stringify(snapshot).includes('binding') && !JSON.stringify(snapshot).includes('ref\"')")
    host.window.setContentSize(NSSize(width: 1190, height: 780))
    if try await js("document.body.classList.contains('light')") == "true" { try await press("theme") }
    try await capture("inbox-dark")
    try await reviewPreview("in-app-review-dark")
    try await press("theme")
    host.window.setContentSize(NSSize(width: 880, height: 640))
    try await capture("inbox-light-compact")
    try await reviewPreview("in-app-review-light-compact")
    try await press("lesson-saved")
    try await expect("Keyboard focus went back")
    try await capture("saved-lessons-light")
    try await press("theme")
    try await capture("saved-lessons-dark")
    try await decisionChecks()
    try await press("lesson-reports")
    try await screen("Lessons")
    try await verify("getComputedStyle(document.querySelector('.lesson-checkout')).textTransform === 'none'")
    try await expect("demo · " + args[6])
    try await expect("2 reports")
    try await expect("2 of 2 visible")
    try await expect("The last row was missing without a line break")
    try await expect("Checked the first page only")
    try await expect("Read every page")
    try await expect("Reconciled both batches")
    try await expect("Independently verified")
    try await expect("Approval records currently retained · 0")
    try await expect("Codex (Desktop or CLI)")
    try await verify("document.activeElement === document.querySelector('.lesson-switch [aria-selected=true]')")
    try await verify("!document.querySelector('#screen [data-action^=task]')")
    host.window.setContentSize(NSSize(width: 1190, height: 780))
    if try await js("document.body.classList.contains('light')") == "true" { try await press("theme") }
    try await capture("lessons-dark")
    try await checkSelects(2)
    try await js("$('lesson-evidence').focus(),$('lesson-evidence').value='verified',$('lesson-evidence').dispatchEvent(new Event('change',{bubbles:true}))")
    try await expect("2 reports")
    try await expect("1 of 2 visible")
    try await verify("document.querySelectorAll('.lesson-card').length===1 && !$('lesson-results').innerText.includes('last row')")
    try await verify("document.activeElement === $('lesson-evidence')")
    try await capture("verified-dark")
    try await js("$('lesson-evidence').value='',$('lesson-evidence').dispatchEvent(new Event('change',{bubbles:true}))")
    try await expect("2 of 2 visible")
    try await press("theme")
    try await capture("lessons-light")
    try await checkSelects(2)
    try await js("$('lesson-evidence').focus(),$('lesson-evidence').value='reported',$('lesson-evidence').dispatchEvent(new Event('change',{bubbles:true}))")
    try await expect("The last row was missing without a line break")
    try await verify("!$('lesson-results').innerText.includes('Read every page')")
    try await js("$('lesson-evidence').value='disputed',$('lesson-evidence').dispatchEvent(new Event('change',{bubbles:true}))")
    try await expect("2 reports")
    try await expect("No matching reports")
    try await verify("document.activeElement === $('lesson-evidence')")
    try await press("refresh")
    try await expect("Read every page")
    try await verify("document.activeElement === $('lesson-tab-reports')")
    try await js("window.invalidLesson=true,post('lessons',{generation,source:'bad'}).then(()=>window.invalidLesson=false,()=>window.invalidLesson='rejected')")
    try await pause()
    try await verify("window.invalidLesson==='rejected'")
    try await click("#close")
    try await verify("!document.body.innerText.includes('Reconciled both batches')")
  }

  static func projectLinks() async throws {
    for (action, name) in [
      ("1", "Saved tasks"), ("5", "Activity"), ("4", "Client health"), ("3", "Setup"),
    ] {
      try await press("0")
      try await click("#screen [data-action='\(action)']")
      try await screen(name)
      if name != "Setup" {
        try await click("#screen [data-action='3']")
        try await screen("Setup")
      }
    }
    try await cancelPicker("#screen [data-action=project]")
    try await expect("Change folder")
    try await press("saved")
    try await press("activity")
    try await press("2")
    try await expect("Saved access from Saved")
    try await expect("Last activity from Activity")
    try await click("#screen [data-action='4']")
    try await screen("Client health")
    try await click("#screen [data-action='2']")
    try await screen("Connections")
    try await click("#screen [data-action='3']")
    try await screen("Setup")
    try await click("#picker")
    try await cancelPicker("#projects [data-action=project]")
    try await screen("Setup")
    try await expect("Change folder")
  }

  static func pipOptions() async throws {
    try await click("#togglepal")
    try await capture("compact-pip")
    try await verify("innerWidth === 880 && innerHeight === 640")
    try await verify(
      """
      Array.from(document.querySelectorAll('#side button,.foot button')).every(b => {
        const r = b.getBoundingClientRect();
        const hit = document.elementFromPoint(r.left+r.width/2,r.top+r.height/2);
        return hit?.closest('button') === b;
      })
      """)
    try await click("#pal")
    try await expect("Drag to move Pip.")
    try await click("#preduce")
    try await expect("Allow motion")
    try await click("#preduce")
    try await expect("Reduce motion")
    try await click("#pclose")
    try await verify("$('palopts').hidden && document.activeElement.id === 'pal'")
    try await click("#pal")
    try await js("document.dispatchEvent(new KeyboardEvent('keydown',{key:'Escape'}))")
    try await verify("$('palopts').hidden && document.activeElement.id === 'pal'")
    try await click("#pal")
    try await click("#phide")
    try await verify(
      "$('pal').hidden && $('palopts').hidden && document.activeElement.id === 'togglepal'")
    try await expect("Show Pip")
  }

  static func timelineFilters() async throws {
    try await press("records-prev")
    try await expect("Page 1")
    for (kind, label, count) in [
      ("prompt", "Prompt", 25), ("tool", "Tool", 5), ("stop", "Turn end", 5),
      ("checkpoint", "Checkpoint", 5),
    ] {
      try await js(
        "$('kind').value='\(kind)',$('kind').dispatchEvent(new Event('change',{bubbles:true}))")
      try await ready()
      try await verify("document.querySelectorAll('.event').length === \(count)")
      try await verify(
        "Array.from(document.querySelectorAll('.event b')).every(b=>b.textContent === '\(label)')")
    }
    try await js(
      """
      $('words').value='unmatched',
      $('words').dispatchEvent(new KeyboardEvent('keydown',{key:'Enter',bubbles:true}))
      """)
    try await ready()
    try await expect("No matching events")
    try await press("clear")
    try await verify(
      "!$('words').value && !$('kind').value && document.querySelectorAll('.event').length === 25")
    try await press("records-next")
  }
}
