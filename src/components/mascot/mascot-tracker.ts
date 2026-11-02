// Makes mascot eyes and head follow the mouse.
//
// Performance model (see the animation-performance skill):
// - one passive pointermove listener for the whole page, shared by every mascot;
// - pointer position is only stored; writes are batched into one requestAnimationFrame;
// - writes are `style.transform` on the SVG groups (no React state, no CSS variables);
// - smoothing is a CSS transition, so there is no per-frame JS loop;
// - element rects are cached and refreshed only after scroll/resize;
// - off-screen mascots are skipped (IntersectionObserver);
// - disabled for reduced motion and for devices without a hovering pointer.

interface Item {
  root: HTMLElement;
  pupils: SVGElement[];
  heads: SVGElement[];
  /** Where the head center sits inside the root (0 = top, 1 = bottom). */
  headFrac: number;
  rect: DOMRect | null;
  visible: boolean;
}

const items = new Set<Item>();
let px = 0;
let py = 0;
let frame = 0;
let attached = false;
let tracking = false;
let idleTimer = 0;

const RANGE = 280; // px of pointer distance that gives full deflection
const IDLE_MS = 2500; // after this long without movement, idle animations resume

const clamp = (v: number, min: number, max: number) => Math.min(max, Math.max(min, v));

function collect(it: Item) {
  it.pupils = Array.from(it.root.querySelectorAll<SVGElement>(".m-pupil"));
  it.heads = Array.from(it.root.querySelectorAll<SVGElement>(".m-head"));
}

function flush() {
  frame = 0;
  for (const it of items) {
    if (!it.visible) continue;
    // React may swap the SVG's innerHTML (hydration, pose change): re-find the groups if ours were detached
    if (it.pupils.some((e) => !e.isConnected) || it.heads.some((e) => !e.isConnected)) collect(it);
    if (!it.rect) it.rect = it.root.getBoundingClientRect();
    const r = it.rect;
    const nx = clamp((px - (r.left + r.width / 2)) / RANGE, -1, 1);
    const ny = clamp((py - (r.top + r.height * it.headFrac)) / RANGE, -1, 1);

    // the pupil stays inside the eye white: little room above, more below
    const pupil = `translate(${(nx * 4).toFixed(2)}px, ${((ny < 0 ? ny * 4 : ny * 6)).toFixed(2)}px)`;
    const head = `translate(${(nx * 2.5).toFixed(2)}px, ${(ny * 1.5).toFixed(2)}px) rotate(${(nx * 4).toFixed(2)}deg)`;
    for (const el of it.pupils) el.style.transform = pupil;
    for (const el of it.heads) el.style.transform = head;
  }
}

function schedule() {
  if (!frame) frame = requestAnimationFrame(flush);
}

function setTracking(on: boolean) {
  if (tracking === on) return;
  tracking = on;
  for (const it of items) it.root.classList.toggle("is-tracking", on);
}

function resetAll() {
  for (const it of items) {
    collect(it);
    for (const el of it.pupils) el.style.transform = "";
    for (const el of it.heads) el.style.transform = "";
  }
  setTracking(false);
}

function onMove(e: PointerEvent) {
  if (e.pointerType === "touch") return;
  px = e.clientX;
  py = e.clientY;
  setTracking(true);
  window.clearTimeout(idleTimer);
  idleTimer = window.setTimeout(resetAll, IDLE_MS);
  schedule();
}

function invalidate() {
  for (const it of items) it.rect = null;
  if (tracking) schedule();
}

function attach() {
  if (attached) return;
  attached = true;
  window.addEventListener("pointermove", onMove, { passive: true });
  window.addEventListener("scroll", invalidate, { passive: true, capture: true });
  window.addEventListener("resize", invalidate, { passive: true });
  window.addEventListener("blur", resetAll);
  document.documentElement.addEventListener("mouseleave", resetAll);
}

function detach() {
  if (!attached) return;
  attached = false;
  window.removeEventListener("pointermove", onMove);
  window.removeEventListener("scroll", invalidate, { capture: true });
  window.removeEventListener("resize", invalidate);
  window.removeEventListener("blur", resetAll);
  document.documentElement.removeEventListener("mouseleave", resetAll);
  window.clearTimeout(idleTimer);
  if (frame) cancelAnimationFrame(frame);
  frame = 0;
  tracking = false;
}

/** Start following the pointer for one mascot root. Returns the cleanup function. */
export function registerMascot(root: HTMLElement): () => void {
  const noop = () => {};
  if (typeof window === "undefined") return noop;
  if (window.matchMedia("(prefers-reduced-motion: reduce)").matches) return noop;
  if (!window.matchMedia("(hover: hover) and (pointer: fine)").matches) return noop;

  const svg = root.querySelector("svg");
  const pupils = Array.from(root.querySelectorAll<SVGElement>(".m-pupil"));
  const heads = Array.from(root.querySelectorAll<SVGElement>(".m-head"));
  if (!svg || (!pupils.length && !heads.length)) return noop;

  const vb = svg.viewBox.baseVal;
  const item: Item = {
    root,
    pupils,
    heads,
    headFrac: vb.height ? -vb.y / vb.height : 0.5,
    rect: null,
    visible: true,
  };

  const io = new IntersectionObserver(
    (entries) => {
      for (const entry of entries) {
        item.visible = entry.isIntersecting;
        if (entry.isIntersecting) item.rect = null;
      }
    },
    { rootMargin: "80px" }
  );
  io.observe(root);

  items.add(item);
  attach();

  return () => {
    io.disconnect();
    for (const el of item.pupils) el.style.transform = "";
    for (const el of item.heads) el.style.transform = "";
    root.classList.remove("is-tracking");
    items.delete(item);
    if (!items.size) detach();
  };
}
