const reduced = matchMedia("(prefers-reduced-motion: reduce)");
const canMove = () =>
  !reduced.matches &&
  !document.hidden &&
  typeof Element.prototype.animate === "function";

let incoming;
function stopMotion() {
  incoming?.cancel();
  incoming = undefined;
}

// No outgoing copy. Private results are removed before starting the read.
function showMotion(element) {
  stopMotion();
  if (!canMove() || !element) return;
  const animation = element.animate(
    { opacity: [0, 1] },
    {
      duration: 210,
      easing: "cubic-bezier(.2,.66,.26,1)",
    },
  );
  incoming = animation;
  animation.finished.then(
    () => {
      if (incoming === animation) incoming = undefined;
    },
    () => {},
  );
}
document.addEventListener("visibilitychange", () => {
  if (document.hidden) stopMotion();
});
reduced.addEventListener("change", stopMotion);
