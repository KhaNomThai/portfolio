import { useEffect, useRef } from "react";

/**
 * กลุ่ม element ที่ถือเป็นเนื้อหาหรือตัวควบคุมที่โต้ตอบได้ — คลิกโดนสิ่งเหล่านี้จะไม่สร้างวงหมึก
 * ยกเว้น [tabindex='-1'] (เช่น <main id="main" tabIndex={-1}>) เพื่อให้คลิกพื้นที่ว่างบนกระดาษได้จริง
 */
const INTERACTIVE_OR_CONTENT =
  "a, button, input, textarea, select, label, summary, [role='button'], [role='option'], [tabindex]:not([tabindex='-1']), article, figure, li, pre, code";

/**
 * วงหมึกปากกาน้ำเงิน (pen) เมื่อคลิกพื้นที่ว่างบนกระดาษจริงบนเดสก์ท็อป:
 * - ใช้ pool ของ <span> คงที่ 2 ตัวโดยไม่ re-render React หรือสร้าง/ลบ DOM ต่อการคลิก
 * - แอนิเมชัน GPU ล้วน (transform3d + opacity) เล่นครั้งเดียวแล้วหยุด (480ms ease-out)
 * - ปิดอัตโนมัติบนจอสัมผัสและเมื่อตั้งค่า prefers-reduced-motion: reduce
 */
export default function PaperInkDrop() {
  const poolRef = useRef<(HTMLSpanElement | null)[]>([null, null]);

  useEffect(() => {
    const media = window.matchMedia("(pointer: fine) and (prefers-reduced-motion: no-preference)");
    let nextSlot = 0;

    const clearAll = () => {
      for (const node of poolRef.current) {
        node?.removeAttribute("data-active");
      }
    };

    const onClick = (e: MouseEvent) => {
      if (!media.matches) return;
      if (e.button !== 0) return;
      if (e.metaKey || e.ctrlKey || e.shiftKey || e.altKey) return;
      if (window.getSelection()?.isCollapsed === false) return;
      if (document.querySelector("dialog[open]")) return;
      if (!(e.target instanceof Element)) return;
      if (e.target.closest(INTERACTIVE_OR_CONTENT)) return;

      const node = poolRef.current[nextSlot];
      nextSlot = (nextSlot + 1) % poolRef.current.length;
      if (!node) return;

      // รีสตาร์ตเฉพาะกรณีคลิกถี่จนวนมาใช้ slot เดิมก่อนรอบ 480ms จบ
      if (node.hasAttribute("data-active")) {
        node.removeAttribute("data-active");
        void node.offsetWidth;
      }

      node.style.setProperty("--drop-x", `${e.clientX.toFixed(1)}px`);
      node.style.setProperty("--drop-y", `${e.clientY.toFixed(1)}px`);
      node.setAttribute("data-active", "");
    };

    const onMediaChange = () => {
      if (!media.matches) clearAll();
    };

    window.addEventListener("click", onClick, { passive: true });
    media.addEventListener("change", onMediaChange);

    return () => {
      window.removeEventListener("click", onClick);
      media.removeEventListener("change", onMediaChange);
    };
  }, []);

  return (
    <div aria-hidden="true" className="pointer-events-none fixed inset-0 z-[2] overflow-hidden print:hidden">
      {[0, 1].map((slot) => (
        <span
          key={slot}
          ref={(el) => {
            poolRef.current[slot] = el;
          }}
          onAnimationEnd={(e) => e.currentTarget.removeAttribute("data-active")}
          className="paper-ink-drop"
        />
      ))}
    </div>
  );
}
