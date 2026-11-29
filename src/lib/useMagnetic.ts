import { useEffect, useRef } from "react";

/** ระยะดึงสูงสุด (px): จำกัดไม่ให้ปุ่มหนีตำแหน่งเดิมจนกดพลาด */
const MAX_PULL_PX = 5;

/**
 * ดึงปุ่มหรือลิงก์เข้าหาเคอร์เซอร์เบา ๆ (GPU-only translate3d ไม่เกิน 5px)
 * ทำงานเฉพาะเมาส์/trackpad (`pointer: fine`) และเมื่อไม่ได้เปิด `prefers-reduced-motion`
 * ใช้ `transform` แยกจาก CSS `translate` ของ `btn-lift` จึงซ้อนกับการยกปุ่มได้โดยไม่ชนกัน
 */
export function useMagnetic<T extends HTMLElement = HTMLElement>(maxPull = MAX_PULL_PX) {
  const ref = useRef<T>(null);

  useEffect(() => {
    const el = ref.current;
    if (!el) return;
    const media = window.matchMedia("(pointer: fine) and (prefers-reduced-motion: no-preference)");
    const limit = Math.min(Math.max(0, maxPull), MAX_PULL_PX);
    let frame = 0;

    const reset = () => {
      cancelAnimationFrame(frame);
      frame = 0;
      el.style.removeProperty("transform");
    };

    const onMove = (e: PointerEvent) => {
      if (!media.matches || limit === 0) return;
      cancelAnimationFrame(frame);
      frame = requestAnimationFrame(() => {
        const rect = el.getBoundingClientRect();
        if (rect.width === 0 || rect.height === 0) return;
        const nx = ((e.clientX - rect.left) / rect.width - 0.5) * 2;
        const ny = ((e.clientY - rect.top) / rect.height - 0.5) * 2;
        const dx = Math.max(-1, Math.min(1, nx)) * limit;
        const dy = Math.max(-1, Math.min(1, ny)) * limit;
        el.style.transform = `translate3d(${dx.toFixed(2)}px, ${dy.toFixed(2)}px, 0)`;
      });
    };

    const onMediaChange = () => {
      if (!media.matches) reset();
    };

    el.addEventListener("pointermove", onMove);
    el.addEventListener("pointerleave", reset);
    el.addEventListener("pointercancel", reset);
    media.addEventListener("change", onMediaChange);

    return () => {
      reset();
      el.removeEventListener("pointermove", onMove);
      el.removeEventListener("pointerleave", reset);
      el.removeEventListener("pointercancel", reset);
      media.removeEventListener("change", onMediaChange);
    };
  }, [maxPull]);

  return ref;
}
