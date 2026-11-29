import { useEffect, useRef } from "react";

const LERP = 0.22;
const STOP_EPSILON_PX = 0.05;
const STOP_SCALE_EPSILON = 0.002;
const HOVER_SCALE = 1.24;
const INTERACTIVE_SELECTOR = "a, button, [data-cursor]";

/**
 * แสงออร่าจาง ๆ ตามเคอร์เซอร์ระดับ GPU (fixed top-left + translate3d)
 * - หยุด requestAnimationFrame ทันทีเมื่อความเร็ว < 0.05px เพื่อไม่กินแบตเตอรี่ตอนนิ่ง
 * - ขยายเล็กน้อยเมื่อชี้เหนือลิงก์ ปุ่ม หรือ [data-cursor]
 * - ปิดอัตโนมัติบนจอสัมผัสและเมื่อเปิด `prefers-reduced-motion`
 */
export default function PointerAura() {
  const ref = useRef<HTMLDivElement>(null);

  useEffect(() => {
    const el = ref.current;
    if (!el) return;

    const media = window.matchMedia("(pointer: fine) and (prefers-reduced-motion: no-preference)");
    let frame = 0;
    let active = false;
    let x = -9999;
    let y = -9999;
    let targetX = -9999;
    let targetY = -9999;
    let scale = 1;
    let targetScale = 1;

    const applyTransform = (px: number, py: number, s: number) => {
      el.style.transform = `translate3d(${px.toFixed(2)}px, ${py.toFixed(2)}px, 0) scale(${s.toFixed(3)})`;
    };

    const stopLoop = () => {
      if (frame) {
        cancelAnimationFrame(frame);
        frame = 0;
      }
    };

    const tick = () => {
      frame = 0;
      const dx = (targetX - x) * LERP;
      const dy = (targetY - y) * LERP;
      const ds = (targetScale - scale) * LERP;

      x += dx;
      y += dy;
      scale += ds;

      const speed = Math.hypot(targetX - x, targetY - y);
      const scaleDiff = Math.abs(targetScale - scale);

      if (speed < STOP_EPSILON_PX && scaleDiff < STOP_SCALE_EPSILON) {
        x = targetX;
        y = targetY;
        scale = targetScale;
        applyTransform(x, y, scale);
        return;
      }

      applyTransform(x, y, scale);
      frame = requestAnimationFrame(tick);
    };

    const schedule = () => {
      if (!frame) frame = requestAnimationFrame(tick);
    };

    const hide = () => {
      stopLoop();
      active = false;
      el.style.opacity = "0";
    };

    const onMove = (e: PointerEvent) => {
      if (!media.matches) return;
      targetX = e.clientX;
      targetY = e.clientY;
      targetScale = e.target instanceof Element && e.target.closest(INTERACTIVE_SELECTOR) ? HOVER_SCALE : 1;

      if (!active) {
        active = true;
        x = targetX;
        y = targetY;
        scale = targetScale;
        applyTransform(x, y, scale);
        el.style.opacity = "1";
        return;
      }
      schedule();
    };

    const onMediaChange = () => {
      if (!media.matches) hide();
    };

    const onVisibilityChange = () => {
      if (document.hidden) hide();
    };

    window.addEventListener("pointermove", onMove, { passive: true });
    document.addEventListener("pointerleave", hide);
    document.addEventListener("visibilitychange", onVisibilityChange);
    window.addEventListener("blur", hide);
    media.addEventListener("change", onMediaChange);

    return () => {
      stopLoop();
      window.removeEventListener("pointermove", onMove);
      document.removeEventListener("pointerleave", hide);
      document.removeEventListener("visibilitychange", onVisibilityChange);
      window.removeEventListener("blur", hide);
      media.removeEventListener("change", onMediaChange);
    };
  }, []);

  return <div ref={ref} aria-hidden="true" className="pointer-aura pointer-events-none print:hidden" />;
}
