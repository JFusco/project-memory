const pal = $("pal"),
  opts = $("palopts");
let moving = null,
  moved = false;
function place(x, y) {
  pal.style.left =
    Math.max(4, Math.min(x, innerWidth - pal.offsetWidth - 4)) + "px";
  pal.style.top =
    Math.max(5, Math.min(y, innerHeight - pal.offsetHeight - 8)) + "px";
  pal.style.bottom = "auto";
}
function showOpts(show) {
  opts.hidden = !show;
  pal.setAttribute("aria-expanded", String(show));
  if (show) {
    const r = pal.getBoundingClientRect();
    opts.style.left =
      Math.max(6, Math.min(r.right + 6, innerWidth - opts.offsetWidth - 8)) +
      "px";
    opts.style.top =
      Math.max(8, Math.min(r.top - 30, innerHeight - opts.offsetHeight - 8)) +
      "px";
    $("pstatus").textContent = "Drag to move Pip.";
  }
}
pal.addEventListener("pointerdown", (e) => {
  if (e.button !== 0) return;
  const r = pal.getBoundingClientRect();
  moving = {
    x: e.clientX,
    y: e.clientY,
    dx: e.clientX - r.left,
    dy: e.clientY - r.top,
  };
  moved = false;
  pal.setPointerCapture(e.pointerId);
});
pal.addEventListener("pointermove", (e) => {
  if (!moving) return;
  if (Math.abs(e.clientX - moving.x) + Math.abs(e.clientY - moving.y) > 4)
    moved = true;
  if (moved) {
    showOpts(false);
    place(e.clientX - moving.dx, e.clientY - moving.dy);
  }
});
pal.onpointerup = pal.onpointercancel = () => (moving = null);
pal.addEventListener("click", (e) => {
  if (!moved || e.detail === 0) showOpts(opts.hidden);
  moved = false;
});
$("phide").onclick = () => {
  pal.hidden = true;
  showOpts(false);
  $("togglepal").focus();
  $("togglepal").textContent = "Show Pip";
};
$("pclose").onclick = () => {
  showOpts(false);
  pal.focus();
};
$("preduce").onclick = () => {
  $("preduce").textContent = pal.classList.toggle("still")
    ? "Allow motion"
    : "Reduce motion";
};
$("togglepal").onclick = () => {
  pal.hidden = !pal.hidden;
  fitPip();
  showOpts(false);
  $("togglepal").textContent = pal.hidden ? "Show Pip" : "Hide Pip";
};
function fitPip() {
  if (pal.hidden) return;
  if (!pal.style.left) return;
  const r = pal.getBoundingClientRect();
  if (r.width && r.height) place(r.left, r.top);
}
addEventListener("resize", () => {
  showOpts(false);
  fitPip();
});
document.addEventListener("keydown", (e) => {
  if (e.key === "Escape" && !opts.hidden) {
    showOpts(false);
    pal.focus();
  }
});
document.addEventListener("pointerdown", (e) => {
  if (!opts.contains(e.target) && !pal.contains(e.target)) showOpts(false);
});
