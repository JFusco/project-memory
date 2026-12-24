const reduced = matchMedia("(prefers-reduced-motion: reduce)");
const canMove = () =>
  !reduced.matches &&
  !document.hidden &&
  typeof Element.prototype.animate === "function";
const glide = document.createElement("i");
glide.className = "glide";
glide.setAttribute("aria-hidden", "true");
const sheetMotions = new Set();
let displayed, currentMotion, markerFlight;
const travel = (y) => "translateY(" + y + "px)";

function animatePart(
  el,
  frames,
  duration,
  { delay = 0, cleanup, main = false } = {},
) {
  const handle = el.animate(frames, {
    duration,
    delay,
    fill: "backwards",
    easing: main
      ? "cubic-bezier(0.25, 0.75, 0.3, 1)"
      : "cubic-bezier(0.16, 1, 0.3, 1)",
  });
  if (el === glide) markerFlight = handle;
  else sheetMotions.add(handle);
  function done() {
    // A cancelled departure may already have been retargeted on the same layer.
    if (sheetMotions.delete(handle)) cleanup?.();
    if (handle === markerFlight) markerFlight = undefined;
  }
  handle.finished.then(done, done);
}
function stopSheet(keepDeparture = false) {
  for (const handle of sheetMotions) handle.cancel();
  sheetMotions.clear();
  if (!keepDeparture)
    document.querySelector("#workspace > .departure")?.remove();
}
function stopMotion() {
  stopSheet();
  markerFlight?.cancel();
  if (currentMotion) currentMotion.enabled = false;
}
function retarget(enabled) {
  const target = side.querySelector("button.nav-item.on");
  if (!target) {
    markerFlight?.cancel();
    glide.remove();
    return;
  }
  if (glide.parentElement === target) return;
  // Sample the moving marker before its previous effect is cancelled.
  const from = glide.getBoundingClientRect();
  markerFlight?.cancel();
  target.append(glide);
  if (!from.width || !enabled) return;
  const y = from.top - glide.getBoundingClientRect().top;
  if (Math.abs(y) >= 0.5)
    animatePart(glide, { transform: [travel(y), travel(0)] }, 180);
}

function direction(route) {
  if (!displayed) return 1;
  if (route.page !== displayed.page) {
    const order = [...side.querySelectorAll("button.nav-item")].map((button) =>
      Number(button.dataset.action),
    );
    return Math.sign(order.indexOf(route.page) - order.indexOf(displayed.page));
  }
  const depth = { list: 0, apps: 1, card: 2, task: 1, record: 1 };
  return Math.sign(
    route.tab - displayed.tab ||
      depth[route.kind] - depth[displayed.kind] ||
      (route.index ?? 0) - (displayed.index ?? 0),
  );
}
function visible(rect, port) {
  return (
    rect.width &&
    rect.height &&
    rect.top < port.bottom &&
    rect.bottom > port.top &&
    rect.left < port.right &&
    rect.right > port.left
  );
}
function placeBox(el, rect, base) {
  Object.assign(el.style, {
    left: rect.left - base.left + "px",
    top: rect.top - base.top + "px",
    width: rect.width + "px",
    height: rect.height + "px",
  });
}
function depart(sheet, dir, main, from) {
  const host = $("workspace");
  const port = screenRoot.parentElement.getBoundingClientRect();
  const boxes = [...sheet.querySelectorAll(".panel,.app-choice")]
    .map((el) => el.getBoundingClientRect())
    .filter((rect) => visible(rect, port))
    .slice(0, 6);
  if (!boxes.length) {
    const bounds = sheet.getBoundingClientRect();
    if (!visible(bounds, port)) return;
    boxes.push(bounds);
  }
  // Draw only empty surfaces outside the live sheet. Never retain its content.
  const layer = document.createElement("div");
  layer.inert = true;
  layer.setAttribute("aria-hidden", "true");
  layer.className = "departure";
  placeBox(layer, port, host.getBoundingClientRect());
  const surface = document.createElement("div");
  surface.className = "departure-surface";
  for (const rect of boxes) {
    const shape = document.createElement("i");
    placeBox(shape, rect, port);
    surface.append(shape);
  }
  layer.append(surface);
  host.append(layer);
  moveDeparture(layer, dir, main, from);
}
function moveDeparture(layer, dir, main, from) {
  animatePart(
    layer.firstElementChild,
    {
      transform: [
        travel(from),
        travel(dir * (main ? screenRoot.parentElement.clientHeight : 12)),
      ],
      opacity: [1, main ? 0.8 : 0],
    },
    main ? 260 : 135,
    { cleanup: () => layer.remove(), main },
  );
}
const changesView = (action) =>
  ["view", "task", "record", "client"].includes(action);
function takePosition(route) {
  const enabled = canMove();
  const main =
    route.action === "view" && !!displayed && displayed.page !== route.page;
  const sheet = screenRoot.firstElementChild;
  const layer =
    enabled && !sheet && route.action === "view" && currentMotion?.mainDeparture
      ? document.querySelector("#workspace > .departure")
      : null;
  // Sample the moving surface before cancellation resets its layout position.
  const moving = layer?.firstElementChild || (main && enabled ? sheet : null);
  const top = moving?.getBoundingClientRect().top;
  stopSheet(!!layer);
  const from = moving ? top - moving.getBoundingClientRect().top : 0;
  currentMotion = { enabled, main, mainDeparture: main || !!layer };
  retarget(enabled && route.action !== "error");
  const dir = direction(route);
  if (layer) {
    moveDeparture(layer, main ? dir : 0, true, from);
  } else if (enabled && sheet && dir && changesView(route.action)) {
    depart(sheet, dir, main, from);
  }
  return currentMotion;
}
function enter(el, y, duration, delay) {
  animatePart(
    el,
    { transform: [travel(y), travel(0)], opacity: [0.5, 1] },
    duration,
    { delay },
  );
}
function stagger(sheet, kind, dir) {
  const scope =
    kind === "task"
      ? sheet.querySelector(".task-grid > .panel:nth-child(2)")
      : sheet;
  if (!scope) return;
  const port = screenRoot.parentElement.getBoundingClientRect();
  const matches = scope.querySelectorAll(
    ".panel,.event,.task,.line:not(.head),.app-choice",
  );
  const items = [...matches].filter((el) =>
    visible(el.getBoundingClientRect(), port),
  );
  items
    .filter((el) => !items.some((other) => other !== el && el.contains(other)))
    .slice(0, 6)
    .forEach((el, i) => enter(el, -5 * dir, 150, 12 * i));
}
function showMotion(before, route) {
  if (before !== currentMotion) return;
  const changedProject = route.action === "project" || route.action === "close";
  const dir = direction(route) || (changedProject ? 1 : 0);
  displayed = route;
  const sheet = screenRoot.firstElementChild;
  if (!sheet || !dir || !before.enabled || !canMove()) return;
  if (!changedProject && !changesView(route.action)) return;
  Promise.resolve().then(() => {
    if (before !== currentMotion || !before.enabled || !canMove()) return;
    if (sheet !== screenRoot.firstElementChild) return;
    // Measure at rest. A full slide starts with all incoming rows outside the viewport.
    stagger(sheet, route.kind, dir);
    if (!before.main) return enter(sheet, -12 * dir, 200);
    const scroll = screenRoot.parentElement;
    const port = scroll.getBoundingClientRect();
    const bounds = sheet.getBoundingClientRect();
    const above = Math.max(0, port.top - bounds.top);
    const below = Math.max(0, bounds.bottom - port.bottom);
    const clip = "inset(" + above + "px 0 " + below + "px 0)";
    animatePart(
      sheet,
      {
        transform: [travel(-dir * scroll.clientHeight), travel(0)],
        opacity: [0.8, 1],
        clipPath: [clip, clip],
      },
      260,
      { main: true },
    );
  });
}
document.addEventListener("visibilitychange", () => {
  if (document.hidden) stopMotion();
});
reduced.addEventListener("change", stopMotion);
