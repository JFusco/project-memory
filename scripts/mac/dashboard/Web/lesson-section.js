// Reserve exactly the AppKit strip's height, independent of its contents.
// No drafts, counts or availability signals are requested by this page.
let sectionRequest = 0;
function showDesktopSection(id) {
  const request = ++sectionRequest;
  const workspace = $("workspace");
  if (
    page !== 6 ||
    (snapshot.lessonView?.kind ?? "pending") !== "pending" ||
    snapshot.failed
  ) {
    workspace.removeAttribute("data-desktop-section");
    return;
  }
  workspace.setAttribute("data-desktop-section", "");
  const dark = !document.body.classList.contains("light");
  Promise.resolve(post("lessonSection", { generation, dark })).catch(() => {
    if (epoch !== id || sectionRequest !== request) return;
    workspace.removeAttribute("data-desktop-section");
    if (!screenRoot.querySelector('[data-action="lesson-unassigned"]'))
      (
        screenRoot.querySelector("#lesson-panel") ?? screenRoot
      ).insertAdjacentHTML(
        "beforeend",
        btn("Open Desktop drafts", "lesson-unassigned"),
      );
  });
}

async function openSources(button) {
  if (page !== 2 || button.disabled || !screenRoot.contains(button)) return;
  const id = epoch;
  button.disabled = true;
  try {
    await post("lessonSources", {
      generation,
      dark: !document.body.classList.contains("light"),
    });
  } catch {
    if (id === epoch && screenRoot.contains(button))
      button.textContent = "Try Lesson Sources in the app menu";
  } finally {
    button.disabled = false;
  }
}
