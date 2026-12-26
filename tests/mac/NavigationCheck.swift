import AppKit

extension Smoke {
  // Compare rendered web controls with the signed AppKit metrics in dark mode.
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

  static func verify(_ expression: String, file: StaticString = #fileID, line: UInt = #line) async throws {
    guard try await js(expression) == "true" else {
      print("Navigation check failed", file, line)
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
    if name == "Lessons" {
      try await verify("document.querySelector('#primary [aria-current=page]')?.dataset.action === '6' && !$('side').querySelector('[aria-current]')")
      return
    }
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

  static func openProjectSettings() async throws {
    try await click("#picker")
    try await click("#projects [data-action='3']")
    try await screen("Project settings", selected: "")
  }

  static func closeProject() async throws {
    try await click("#picker")
    try await click("#projects [data-action=close]")
    try await screen("Lessons")
    try await verify("!labels.project && !labels.saved && !labels.activity && !document.querySelector('[data-action=close]')")
  }

  static func openActivity() async throws {
    try await click("#side [data-action='2']")
    try await click("#screen [data-action='5']")
    try await screen("Capture")
  }

  static func sidebarProbe() async throws {
    try await verify("""
      (() => {
        const nav = $('side'), buttons = [...nav.querySelectorAll('button')];
        window.sidebarProbe = () => nav === $('side') && nav.querySelectorAll('button').length === buttons.length &&
          buttons.every((b,i) => b === nav.querySelectorAll('button')[i]);
        return buttons.map(b => b.dataset.action).join() === '5,1,2' &&
          [...$('primary').querySelectorAll('button')].map(b => b.dataset.action).join() === '0,4,6' &&
          !document.querySelector('[data-action=close]');
      })()
    """)
  }

  static func openLessonsFromHome() async throws {
    if try await js("page === 0") == "true" {
      try await click("#primary [data-action='6']")
    }
  }

  static func firstLaunch() async throws {
    try await ready()
    try await screen("Lessons")
    try await sidebarProbe()
    for (action, name) in [("1", "Saved tasks"), ("2", "Client access"), ("6", "Lessons")] {
      try await click((action == "6" ? "#primary" : "#side") + " [data-action='\(action)']")
      try await screen(name)
      try await verify("document.activeElement === document.querySelector('#screen h1')")
      if name == "Client access" { try await clientsBeforeProject() }
      try await press("refresh")
      try await screen(name)
      try await cancelPicker("#screen [data-action=project]")
      try await screen(name)
      try await expect("Choose project")
      try await verify("window.sidebarProbe()")
    }
    try await verify("""
      !$('lesson-directory').hidden && $('lesson-directory').innerText.includes('Atlas') &&
      !$('lesson-directory').querySelector('.mix') && !$('lesson-directory').innerText.includes('Events') &&
      [...$('lesson-totals').querySelectorAll('strong')].map(n => n.textContent).join() === '—,—' &&
      !!$('lesson-directory').querySelector('button.project-link') && !$('lesson-directory').innerText.includes('Paused') &&
      !$('workspace').hasAttribute('data-desktop-section') && !labels.project && !labels.saved
    """)
    try await capture("empty-lessons")
    try await cancelPicker("#picker")
    try await screen("Lessons")
    try await click("#picker")
    try await screen("Lessons")
    try await expect("Calendar")
    try await verify("""
      document.querySelectorAll('[data-action=close]').length === 1 &&
        !!document.querySelector('#projects [data-action=close]')
    """)
    try await click("#side [data-action='2']")
    try await verify("document.querySelectorAll(\"#screen [data-action='3']\").length === 1")
    try await click("#screen [data-action='5']")
    try await screen("Capture")
    try await expect("Choose an activity folder")
    try await verify("document.querySelectorAll(\"#screen [data-action='3']\").length === 1")
    try await capture("empty-activity")
    try await click("#screen [data-action='3']")
    try await screen("Project settings", selected: "")
    print("Sidebar, picker cancellation, project selection and the missing activity shortcut verified")
  }

  // Interrupt the first transition before the bridge replies, then verify that the
  // final request alone restores content. Arrow keys should only move focus.
  static func rapidSegments(_ actions: [String]) async throws {
    try await verify("""
      (() => {
        const bar = document.querySelector('#screen .segments[role=tablist]');
        const tabs = [...bar.querySelectorAll('[role=tab]')], [first, second] = tabs;
        const marker = bar.querySelector('i.segment-marker');
        const panel = $(first.getAttribute('aria-controls'));
        if (!bar.classList.contains(first.dataset.action.startsWith('pane-') ? 'sections' : 'lesson-switch') ||
            tabs.map(b => b.dataset.action).join() !== '\(actions.joined(separator: ","))' ||
            marker?.parentElement !== first || !panel.childElementCount) return false;
        const key = key => document.activeElement.dispatchEvent(
          new KeyboardEvent('keydown', {key, bubbles:true, cancelable:true}));
        first.focus();
        key('ArrowRight');
        if (document.activeElement !== second || first.getAttribute('aria-selected') !== 'true' ||
            marker.parentElement !== first || !panel.childElementCount) return false;
        key('Enter');
        const flight = marker.getAnimations().some(a => a.effect.getTiming().duration > 0 &&
          a.effect.getKeyframes()[0].transform !== a.effect.getKeyframes().at(-1).transform);
        if (flight !== canMove() || marker.parentElement !== second || panel.childElementCount) return false;
        first.click();
        if (marker.parentElement !== first || document.activeElement !== first) return false;
        second.click();
        window.segmentProbe = () => bar === document.querySelector('#screen .segments') &&
          tabs.every((b,i) => b === bar.querySelectorAll('[role=tab]')[i] &&
            b.getAttribute('aria-selected') === String(i === 1) && b.tabIndex === (i === 1 ? 0 : -1)) &&
          bar.querySelectorAll('.segment-marker').length === 1 && marker.parentElement === second &&
          marker.getBoundingClientRect().width > 0 && document.activeElement === second &&
          panel === $(second.getAttribute('aria-controls')) && panel.getAttribute('aria-labelledby') === second.id &&
          panel.childElementCount > 0;
        return !panel.childElementCount && document.activeElement === second;
      })()
    """)
    try await ready()
    try await verify("window.segmentProbe() && window.sidebarProbe()")
    try await js("delete window.segmentProbe")
  }

  static func lessonScreen() async throws {
    try await checkSender()
    try await sidebarProbe()
    try await selectLessons()
    try await screen("Lessons")
    try await verify("getComputedStyle(document.querySelector('.lesson-checkout')).textTransform === 'none'")
    try await expect("demo · " + args[6])
    try await expect("The final row was skipped")
    try await expect("The test run missed")
    try await verify("document.querySelectorAll('.inbox-card').length === 2")
    try await verify("!JSON.stringify(snapshot).includes('binding') && !JSON.stringify(snapshot).includes('ref\"')")
    host.window.setContentSize(NSSize(width: 1190, height: 780))
    try await verify("$('page-count').textContent === '2 on this page' && $('lesson-directory').innerText.includes('Atlas')")
    try await verify("$('lesson-totals').querySelector('.pending').textContent === '2' && $('lesson-totals').querySelector('.saved').textContent === '1'")
    try await capture("inbox-dark")
    try await reviewPreview("in-app-review-dark")
    host.window.setContentSize(NSSize(width: 880, height: 640))
    try await capture("inbox-dark-compact")
    try await reviewPreview("in-app-review-dark-compact")
    try await rapidSegments(["lesson-pending", "lesson-saved"])
    try await expect("Keyboard focus went back")
    try await verify("[...$('lesson-totals').querySelectorAll('strong')].map(n => n.textContent).join() === '2,1'")
    try await capture("saved-lessons-compact-dark")
    try await capture("saved-lessons-dark")
    try await decisionChecks()
    try await press("1")
    try await press("lesson-reports")
    try await screen("Task reports", selected: "Saved tasks")
    try await verify("!document.querySelector('#screen .lesson-switch')")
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
    try await verify("document.activeElement === document.querySelector('#screen h1')")
    try await verify("!document.querySelector('#screen [data-action^=task]')")
    host.window.setContentSize(NSSize(width: 1190, height: 780))
    try await capture("task-reports-dark")
    try await checkSelects(2)
    try await js("$('lesson-evidence').focus(),$('lesson-evidence').value='verified',$('lesson-evidence').dispatchEvent(new Event('change',{bubbles:true}))")
    try await expect("2 reports")
    try await expect("1 of 2 visible")
    try await verify("document.querySelectorAll('.lesson-card').length===1 && !$('lesson-results').innerText.includes('last row')")
    try await verify("document.activeElement === $('lesson-evidence')")
    try await capture("verified-dark")
    try await js("$('lesson-evidence').value='',$('lesson-evidence').dispatchEvent(new Event('change',{bubbles:true}))")
    try await expect("2 of 2 visible")
    try await capture("reports-compact")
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
    try await screen("Task reports", selected: "Saved tasks")
    try await verify("document.activeElement === document.querySelector('#screen h1')")
    try await js("window.invalidLesson=true,post('lessons',{generation,source:'bad'}).then(()=>window.invalidLesson=false,()=>window.invalidLesson='rejected')")
    try await pause()
    try await verify("window.invalidLesson==='rejected'")
    try await closeProject()
    try await verify("!document.body.innerText.includes('Reconciled both batches')")
  }

  static func projectLinks() async throws {
    for (action, name) in [("1", "Saved tasks"), ("2", "Client access"), ("6", "Lessons")] {
      try await click((action == "6" ? "#primary" : "#side") + " [data-action='\(action)']")
      try await screen(name)
      try await openProjectSettings()
    }
    try await cancelPicker("#screen [data-action=project]")
    try await expect("Change folder")
    try await press("saved")
    try await press("activity")
    try await press("2")
    try await expect("Saved access from Saved")
    try await verify("!$('client-health').open")
    try await click("#client-health > summary")
    try await expect("Skipped")
    try await expect("Codex Desktop and CLI share one activity total.")
    try await verify("""
      (() => {
        const access = [...document.querySelector('#screen table').querySelectorAll('tbody tr')];
        const health = [...$('client-health').querySelectorAll('tbody tr')];
        return access.length === 6 &&
          access.filter(row => row.cells[1].textContent.trim() === '1 recipient')
            .map(row => row.cells[0].innerText).sort().join() === 'Claude Code,Codex Desktop' &&
          health.length === 5 &&
          health.filter(row => row.cells[0].innerText.startsWith('Codex'))
            .map(row => row.cells[0].innerText + ':' + row.cells[1].innerText).join() === 'Codex:5' &&
          health.reduce((sum, row) => sum + Number(row.cells[1].innerText), 0) === 11;
      })()
    """)
    try await js("$('client-health').scrollIntoView({block:'nearest'})")
    try await capture("client-health")
    try await click("#client-health > summary")
    try await verify("!$('client-health').open")
    try await openProjectSettings()
    try await click("#picker")
    try await cancelPicker("#projects [data-action=project]")
    try await screen("Project settings", selected: "")
    try await expect("Change folder")
  }

  static func compactSidebar() async throws {
    try await capture("compact-sidebar")
    try await verify("innerWidth === 880 && innerHeight === 640")
    try await verify(
      """
      Array.from(document.querySelectorAll('#side button,.foot button')).every(b => {
        const r = b.getBoundingClientRect();
        const hit = document.elementFromPoint(r.left+r.width/2,r.top+r.height/2);
        return hit?.closest('button') === b;
      })
      """)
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
