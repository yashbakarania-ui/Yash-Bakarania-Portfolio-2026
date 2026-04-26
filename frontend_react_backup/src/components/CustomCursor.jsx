import React, { useEffect, useRef, useState } from "react";

// A subtle dot + ring cursor with mix-blend difference; expands on interactive elements
const CustomCursor = () => {
  const dotRef = useRef(null);
  const ringRef = useRef(null);
  const labelRef = useRef(null);
  const [enabled, setEnabled] = useState(false);

  useEffect(() => {
    const isFinePointer = window.matchMedia("(hover: hover) and (pointer: fine)").matches;
    if (!isFinePointer) return;
    setEnabled(true);
    document.body.classList.add("has-custom-cursor");

    let mx = window.innerWidth / 2;
    let my = window.innerHeight / 2;
    let rx = mx, ry = my;
    let dx = mx, dy = my;
    let raf;

    const onMove = (e) => {
      mx = e.clientX;
      my = e.clientY;
    };

    const animate = () => {
      // dot follows fast, ring lags slightly
      dx += (mx - dx) * 0.55;
      dy += (my - dy) * 0.55;
      rx += (mx - rx) * 0.18;
      ry += (my - ry) * 0.18;
      if (dotRef.current) {
        dotRef.current.style.transform = `translate(${dx}px, ${dy}px) translate(-50%, -50%)`;
      }
      if (ringRef.current) {
        ringRef.current.style.transform = `translate(${rx}px, ${ry}px) translate(-50%, -50%)`;
      }
      if (labelRef.current) {
        labelRef.current.style.transform = `translate(${rx}px, ${ry + 56}px) translate(-50%, -50%)`;
      }
      raf = requestAnimationFrame(animate);
    };
    animate();
    window.addEventListener("mousemove", onMove);

    // Hover state via event delegation
    const onOver = (e) => {
      const t = e.target.closest("a, button, [data-cursor], input, textarea, select, [role='button']");
      if (!t) return;
      ringRef.current?.classList.add("hover");
      dotRef.current?.classList.add("hover");
      const isText = t.matches("input, textarea") || t.dataset.cursor === "text";
      if (isText) ringRef.current?.classList.add("text");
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
      window.removeEventListener("mousemove", onMove);
      document.removeEventListener("mouseover", onOver);
      document.removeEventListener("mouseout", onOut);
      document.body.classList.remove("has-custom-cursor");
    };
  }, []);

  if (!enabled) return null;
  return (
    <>
      <div ref={ringRef} className="cursor-ring" />
      <div ref={dotRef} className="cursor-dot" />
      <div ref={labelRef} className="cursor-label">view</div>
    </>
  );
};

export default CustomCursor;
