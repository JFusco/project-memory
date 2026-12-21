const reduced = matchMedia("(prefers-reduced-motion: reduce)");
const ease = [0.16, 1, 0.3, 1];
const tabGroups = ["#side", ".subnav"];
const canMove = () =>
  !reduced.matches &&
  !document.hidden &&
  typeof Element.prototype.animate === "function";
let runningMotions = [],
  lastView = "";
function stopMotion() {
  for (const anim of runningMotions) anim.cancel();
  runningMotions = [];
  document.querySelectorAll("#screen > .exiting").forEach((el) => el.remove());
}
const runMotion = (el, props, opts) => {
  if (!el || !canMove()) return;
  const handle = el.animate(props, {
    duration: opts.duration * 1000,
    delay: (opts.delay || 0) * 1000,
    easing: "cubic-bezier(" + opts.ease.join(",") + ")",
  });
  runningMotions.push(handle);
  return handle;
};
function takePosition() {
  const marks = tabGroups.map((q) =>
    document.querySelector(q + " .glide")?.getBoundingClientRect(),
  );
  stopMotion();
  return { marks };
}
function showMotion(before, view) {
  const scope = $("screen");
  tabGroups.forEach((q, i) => {
    const group = document.querySelector(q),
      target = group?.querySelector("button.on");
    group
      ?.querySelectorAll("button.nav-item,.subnav button")
      .forEach((b) => b.setAttribute("aria-pressed", String(b === target)));
    group?.querySelectorAll(".glide").forEach((el) => el.remove());
    if (!target) return;
    const marker = document.createElement("i");
    marker.className = "glide";
    marker.setAttribute("aria-hidden", "true");
    target.append(marker);
    const from = before.marks[i],
      to = marker.getBoundingClientRect();
    if (
      !from?.width ||
      !to.width ||
      !to.height ||
      Math.abs(from.x - to.x) +
        Math.abs(from.y - to.y) +
        Math.abs(from.width - to.width) <
        1
    )
      return;
    const start =
      "translate(" +
      (from.x - to.x) +
      "px," +
      (from.y - to.y) +
      "px) scale(" +
      from.width / to.width +
      "," +
      from.height / to.height +
      ")";
    runMotion(
      marker,
      { transform: [start, "translate(0px,0px) scale(1,1)"] },
      { duration: 0.18, ease },
    );
  });
  const last = lastView;
  lastView = view;
  if (!canMove() || view === last) return;
  const stage = scope.firstElementChild;
  runMotion(
    stage,
    { transform: ["translateX(-100%)", "translateX(0%)"] },
    { duration: 0.26, ease },
  );
  const tiles = [
    ...stage.querySelectorAll(".panel,.stripe:not(.panel .stripe),.bar"),
  ].slice(0, 8);
  const parts =
    tiles.length > 1
      ? tiles
      : [...stage.querySelectorAll(".line:not(.head),.step")].slice(0, 8);
  parts.forEach((el, i) =>
    runMotion(
      el,
      { opacity: [0, 1], transform: ["translateY(6px)", "translateY(0px)"] },
      { duration: 0.18, ease, delay: i * 0.018 },
    ),
  );
}
document.addEventListener("visibilitychange", () => {
  if (document.hidden) stopMotion();
});
reduced.addEventListener("change", stopMotion);
