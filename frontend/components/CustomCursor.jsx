"use client";
import { useEffect, useRef, useState } from "react";

export default function CustomCursor() {
  const dotRef = useRef(null);
  const ringRef = useRef(null);
  const labelRef = useRef(null);
  const [enabled, setEnabled] = useState(false);

  useEffect(() => {
    if (!window.matchMedia("(hover: hover) and (pointer: fine)").matches) return;
    setEnabled(true);
    document.body.classList.add("has-custom-cursor");

    let mx = innerWidth / 2, my = innerHeight / 2;
    let rx = mx, ry = my, dx = mx, dy = my, raf;
    const onMove = (e) => { mx = e.clientX; my = e.clientY; };
    const animate = () => {
      dx += (mx - dx) * 0.55; dy += (my - dy) * 0.55;
      rx += (mx - rx) * 0.18; ry += (my - ry) * 0.18;
      if (dotRef.current) dotRef.current.style.transform = `translate(${dx}px, ${dy}px) translate(-50%, -50%)`;
      if (ringRef.current) ringRef.current.style.transform = `translate(${rx}px, ${ry}px) translate(-50%, -50%)`;
      if (labelRef.current) labelRef.current.style.transform = `translate(${rx}px, ${ry + 56}px) translate(-50%, -50%)`;
      raf = requestAnimationFrame(animate);
    };
    animate();
    addEventListener("mousemove", onMove);

    const onOver = (e) => {
      const t = e.target.closest("a, button, [data-cursor], input, textarea, select, [role='button']");
      if (!t) return;
      ringRef.current?.classList.add("hover");
      dotRef.current?.classList.add("hover");
      if (t.matches("input, textarea") || t.dataset.cursor === "text") ringRef.current?.classList.add("text");
      const label = t.dataset.cursorLabel;
      if (label && labelRef.current) {
        labelRef.current.textContent = label;
        labelRef.current.classList.add("show");
      }
    };
    const onOut = (e) => {
      const t = e.target.closest("a, button, [data-cursor], input, textarea, select, [role='button']");
      if (!t) return;
      ringRef.current?.classList.remove("hover");
      ringRef.current?.classList.remove("text");
      dotRef.current?.classList.remove("hover");
      labelRef.current?.classList.remove("show");
    };
    document.addEventListener("mouseover", onOver);
    document.addEventListener("mouseout", onOut);

    return () => {
      cancelAnimationFrame(raf);
      removeEventListener("mousemove", onMove);
      document.removeEventListener("mouseover", onOver);
      document.removeEventListener("mouseout", onOut);
      document.body.classList.remove("has-custom-cursor");
    };
    // Mount-only: binds global listeners + RAF loop. Refs are stable, no deps needed.
    // eslint-disable-next-line react-hooks/exhaustive-deps
  }, []);

  if (!enabled) return null;
  return (<>
    <div ref={ringRef} className="cursor-ring" />
    <div ref={dotRef} className="cursor-dot" />
    <div ref={labelRef} className="cursor-label">view</div>
  </>);
}
