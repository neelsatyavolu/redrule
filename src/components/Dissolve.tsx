import { useLayoutEffect, useRef, type ReactNode } from "react";

/** Fades a copy of `el` out where it was. The real one is already gone, so nothing waits for it. */
function fadeOut(el: HTMLElement): void {
  if (typeof el.animate !== "function" || window.matchMedia("(prefers-reduced-motion: reduce)").matches) return;
  const parent = el.parentElement;
  const opacity = getComputedStyle(el).opacity;
  const copy = el.cloneNode(true) as HTMLElement;
  for (const node of [copy, ...copy.querySelectorAll("[id]")]) node.removeAttribute("id");
  copy.dataset.ghost = "";
  copy.inert = true;
  copy.setAttribute("aria-hidden", "true");
  Object.assign(copy.style, { position: "absolute", left: `${el.offsetLeft}px`, top: `${el.offsetTop}px`, width: `${el.offsetWidth}px`, height: `${el.offsetHeight}px`, margin: "0", boxSizing: "border-box", pointerEvents: "none" });
  const scrolled = [el, ...el.querySelectorAll("*")].map((node) => node.scrollTop);
  // Runs once the switch is on the page. Still there means it was only re-run (StrictMode); no parent means the page left.
  queueMicrotask(() => {
    if (el.isConnected || !parent?.isConnected) return;
    parent.append(copy);
    [copy, ...copy.querySelectorAll("*")].forEach((node, i) => { if (scrolled[i]) node.scrollTop = scrolled[i]; });
    const done = () => copy.remove();
    copy.animate([{ opacity }, { opacity: 0 }], { duration: 160, easing: "cubic-bezier(0.4, 0, 0.4, 1)", fill: "forwards" }).finished.then(done, done);
    // A hidden window never finishes its animations.
    setTimeout(done, 400);
  });
}

/** What a switch replaces. Give it a `key`: the old content melts away and the new one eases in, with nothing moving. */
export function Dissolve({ children, className = "" }: { children: ReactNode; className?: string }) {
  const ref = useRef<HTMLDivElement>(null);
  useLayoutEffect(() => {
    const el = ref.current;
    return () => { if (el) fadeOut(el); };
  }, []);
  return <div ref={ref} className={`dissolve ${className}`}>{children}</div>;
}
