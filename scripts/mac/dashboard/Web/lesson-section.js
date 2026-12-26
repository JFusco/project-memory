// Reserve exactly the AppKit strip's height, independent of its contents.
// No drafts, counts or availability signals are requested by this page.
let sectionRequest = 0;
let desktopExpanded = false;

function toggleDesktop(button) {
  if (
    page !== 6 ||
    !screenRoot.contains(button) ||
    snapshot.failed ||
    screenRoot.hasAttribute("aria-busy") ||
    openingEpoch === epoch
  )
    return;
  const view = snapshot.lessonView;
  screenRoot.querySelector("#desktop-fallback")?.remove();
  desktopExpanded = !desktopExpanded || view?.kind === "saved";
  if (!desktopExpanded)
    return visit(
      "view",
      6,
      undefined,
      view && { kind: view.kind, page: view.page },
    );
  if (snapshot.lessonView?.kind === "saved")
    return visit("view", 6, undefined, { kind: "pending", page: 0 });
  showDesktopSection(epoch);
}
function showDesktopSection(id) {
  const request = ++sectionRequest;
  const workspace = $("workspace");
  const pending = (snapshot.lessonView?.kind ?? "pending") === "pending";
  $("desktop-drafts")?.setAttribute(
    "aria-pressed",
    String(desktopExpanded && pending),
  );
  const preview = $("desktop-drafts")?.lastChild;
  if (preview)
    preview.textContent =
      desktopExpanded && pending
        ? "Hide draft preview"
        : "Preview Desktop drafts below";
  if (!desktopExpanded || page !== 6 || !pending || snapshot.failed) {
    workspace.removeAttribute("data-desktop-section");
    return;
  }
  workspace.setAttribute("data-desktop-section", "");
  const dark = true;
  Promise.resolve(post("lessonSection", { generation, dark })).catch(() => {
    if (epoch !== id || sectionRequest !== request) return;
    desktopExpanded = false;
    $("desktop-drafts")?.setAttribute("aria-pressed", "false");
    workspace.removeAttribute("data-desktop-section");
    if (!screenRoot.querySelector('[data-action="lesson-unassigned"]'))
      (
        screenRoot.querySelector("#lesson-panel") ?? screenRoot
      ).insertAdjacentHTML(
        "beforeend",
        '<div id="desktop-fallback">' +
          btn("Open Desktop drafts", "lesson-unassigned") +
          "</div>",
      );
  });
}

async function openSources(button) {
  if (
    button.disabled ||
    (button !== $("source-settings") && !screenRoot.contains(button))
  )
    return;
  const id = epoch;
  button.disabled = true;
  try {
    await post("lessonSources", {
      generation,
      dark: true,
    });
  } catch {
    if (id === epoch && screenRoot.contains(button))
      button.textContent = "Try Lesson Sources in the app menu";
  } finally {
    button.disabled = false;
  }
}

async function openDraftInbox(button) {
  if (
    button.disabled ||
    openingEpoch === epoch ||
    screenRoot.hasAttribute("aria-busy")
  )
    return;
  button.disabled = true;
  try {
    if (snapshot.failed) await visit("view", 0);
    if ($("workspace").hasAttribute("data-desktop-section")) {
      desktopExpanded = false;
      $("workspace").removeAttribute("data-desktop-section");
      showDesktopSection(epoch);
    }
    await post("lessonUnassigned", { generation, dark: true });
  } catch {
    $("privacy").textContent =
      "Couldn’t open Desktop drafts. Refresh and retry.";
  } finally {
    button.disabled = false;
  }
}
