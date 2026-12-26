// Retarget the one marker from its visible position, including mid-flight.
function activateTab(target) {
  const bar = target.parentElement;
  const marker = bar.querySelector(".segment-marker");
  const from = marker.getBoundingClientRect();
  marker.getAnimations().forEach((animation) => animation.cancel());
  for (const tab of bar.querySelectorAll('[role="tab"]')) {
    tab.setAttribute("aria-selected", String(tab === target));
    tab.tabIndex = tab === target ? 0 : -1;
  }
  target.append(marker);
  if (!canMove() || !from.width || !from.height) return;
  const to = marker.getBoundingClientRect();
  if (!to.width || !to.height) return;
  const x = from.left - to.left,
    y = from.top - to.top;
  const w = from.width / to.width,
    h = from.height / to.height;
  if (y || (!x && w === 1 && h === 1)) return;
  marker.animate(
    [
      { transform: `translateX(${x}px) scale(${w},${h})` },
      { transform: "none" },
    ],
    { duration: 180, easing: "cubic-bezier(0.16,1,0.3,1)" },
  );
}

function settleTabs() {
  if (document.hidden || reduced.matches)
    document
      .querySelectorAll(".segment-marker")
      .forEach((marker) =>
        marker.getAnimations().forEach((animation) => animation.cancel()),
      );
}
document.addEventListener("visibilitychange", settleTabs);
reduced.addEventListener("change", settleTabs);

// Clear previous results synchronously, including task text. The page,
// controls and focus stay in place while the new generation is checked.
function startPane(target) {
  const panel = $(target.getAttribute("aria-controls"));
  activateTab(target);
  panel.replaceChildren();
  panel.setAttribute("aria-labelledby", target.id);
  if (page === 6) {
    $("retention").textContent = lessonViews[snapshot.lessonView.kind][2];
    $("tree-label").textContent = "";
    $("page-count").textContent = "";
    $("remembered-list")?.replaceChildren();
    $("pair-status").textContent = "";
    const remember = screenRoot.querySelector('[data-action="pair-remember"]');
    if (remember) {
      remember.disabled = false;
      remember.textContent = "Remember for counts…";
    }
  }
  target.focus({ preventScroll: true });
  return panel;
}

function updatePane(panel, data) {
  if (page === 6) {
    $("page-count").textContent = pageCount(data.lessons);
    const label = data.lessons.treeLabel;
    $("tree-label").textContent = label ? " · " + label : "";
    panel.innerHTML = lessonPane(data.lessons, data.lessonView);
  } else panel.innerHTML = activityPane(data);
  showMotion(panel);
}
