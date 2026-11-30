import type { ReactNode } from "react";
import { SECTIONS, type SectionId } from "../config/sections";
import SectionAmbient from "./SectionAmbient";

type Props = {
  id: SectionId;
  /** บรรทัดนำหนึ่งบรรทัดใต้หัวข้อ (ไม่บังคับ) */
  intro?: string;
  children: ReactNode;
};

/**
 * หัวบทแบบ Living Atelier Monograph: เลขหน้า Newsreader italic ขนาดใหญ่ (`01`–`05`)
 * คู่กับชื่อหัวข้อและเส้นแบ่งสีแดงชาด (vermilion rule) ที่วาดตัวเองเมื่อเลื่อนเข้าจอ
 * ไม่ซ้อนป้ายหรือคำอธิบายหลายชั้นก่อนเนื้อหา เพื่อให้สแกนโครงสร้างหน้าได้ทันที
 */
export default function Section({ id, intro, children }: Props) {
  const headingId = `${id}-heading`;
  const index = SECTIONS.findIndex((s) => s.id === id);
  const title = SECTIONS[index].label;
  const folio = String(index + 1).padStart(2, "0");

  return (
    <section id={id} aria-labelledby={headingId} className="relative isolate overflow-x-clip border-t border-rule py-16 md:py-24 xl:py-32">
      <SectionAmbient sectionId={id} />
      <div className="page-container">
        <header className="relative mb-12 xl:mb-16">
          <div className="flex flex-wrap items-baseline gap-x-4 gap-y-2 md:gap-x-6">
            {/* เลขบทตกแต่งแบบสิ่งพิมพ์: ซ่อนจาก screen reader เพราะการนำทางอ่านจาก heading */}
            <span aria-hidden="true" className="type-display font-serif italic text-margin tabular-nums select-none">
              {folio}
            </span>
            <h2 id={headingId} className="type-headline text-ink outline-none">
              {title}
            </h2>
          </div>

          {/* เส้นแบ่งบทสีแดงชาด (vermilion rule) กวาดยาวตามหัวข้อ ทับบนเส้นราง rule บาง ๆ */}
          <div aria-hidden="true" className="relative mt-4 h-1 w-full">
            <div className="absolute inset-x-0 top-1/2 h-px -translate-y-1/2 bg-rule" />
            <svg
              viewBox="0 0 1000 4"
              preserveAspectRatio="none"
              className="pointer-events-none relative block h-1 w-full overflow-visible"
            >
              <path
                d="M0 2 L1000 2"
                pathLength={1}
                strokeWidth={2}
                vectorEffect="non-scaling-stroke"
                className="heading-scribble"
              />
            </svg>
          </div>

          {intro && <p className="mt-4 max-w-measure-lead type-lead text-ink-muted">{intro}</p>}
        </header>
        {children}
      </div>
    </section>
  );
}
