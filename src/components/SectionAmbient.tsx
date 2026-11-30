import type { ReactNode } from "react";
import type { SectionId } from "../config/sections";

type Props = {
  sectionId: SectionId;
};

/**
 * ของตกแต่งพื้นหลังแบบ Living Atelier Monograph ประจำแต่ละบท (ไม่เกิน 2 ชิ้นต่อบท):
 * - วาดด้วย Inline SVG น้ำหนักเบา + CSS scroll-driven animation ล้วน (ไม่รัน JS และไม่มี loop ตลอดเวลา)
 * - วางหลังเนื้อหา (-z-10) หรือในช่องขอบหน้าต่างด้านนอก เพื่อไม่ให้ลดคอนทราสต์ข้อความหรือชนกับองค์ประกอบเดิม
 * - บนมือถือแสดงเพียงมุมครอปจาง ๆ 1 จุดภายในขอบหน้า เพื่อไม่ให้ล้นแนวนอนและไม่กินงบวาดภาพ
 */
export default function SectionAmbient({ sectionId }: Props) {
  const renderMotifs = SECTION_MOTIFS[sectionId];

  return (
    <div
      aria-hidden="true"
      className="ambient-layer pointer-events-none absolute inset-0 -z-10 overflow-hidden select-none print:hidden"
    >
      <div className="relative mx-auto h-full w-full max-w-page">
        {/* มุมครอปเอกสารขนาดเล็กสำหรับมือถือ: อยู่ชิดมุมขวาบนของหัวบทโดยไม่ล้นขอบ */}
        <svg
          viewBox="0 0 32 32"
          fill="none"
          className="pointer-events-none absolute top-16 right-4 size-8 opacity-25 md:hidden"
        >
          <path d="M10 6 H26 V22" strokeWidth={1.25} strokeLinecap="square" className="stroke-stroke" />
          <path d="M18 2 V6 M26 14 H30" strokeWidth={1} className="stroke-stroke" />
        </svg>

        {renderMotifs()}
      </div>
    </div>
  );
}

const SECTION_MOTIFS: Record<SectionId, () => ReactNode> = {
  projects: ProjectsMotifs,
  experience: ExperienceMotifs,
  skills: SkillsMotifs,
  education: EducationMotifs,
  contact: ContactMotifs,
};

/** 01 Projects: ผังร่าง pipeline (○ → □ → ◇) มุมขวาบนของหัวบท และเครื่องหมายปีกกา+ดอกจันในขอบขวา */
function ProjectsMotifs() {
  return (
    <>
      <svg
        viewBox="0 0 184 52"
        fill="none"
        className="ambient-motif ambient-drift pointer-events-none absolute top-24 right-8 hidden h-12 w-44 md:block xl:top-32 xl:right-12"
      >
        {/* จุดครอป + เล็กมุมขวาบนของผัง */}
        <path d="M172 8 H178 M175 5 V11" strokeWidth={1.1} className="stroke-stroke opacity-70" />
        {/* เส้นประเชื่อมระหว่างโหนด: คงรูปแบบเส้นประเพื่อให้ต่างจากกรอบรูปทรงหลัก */}
        <path d="M35 28 H65 M99 28 H129" strokeWidth={1.2} strokeDasharray="3 3" className="stroke-stroke opacity-65" />
        {/* รูปทรงหลัก ○ → □ → ◇ วาดตามระยะเลื่อน */}
        <circle cx="22" cy="28" r="9" pathLength={1} strokeWidth={1.35} className="ambient-draw stroke-stroke" />
        <path d="M60 24 L66 28 L60 32" pathLength={1} strokeWidth={1.3} className="ambient-draw stroke-stroke" />
        <rect x="74" y="19" width="18" height="18" rx="1" pathLength={1} strokeWidth={1.35} className="ambient-draw stroke-stroke" />
        <path d="M124 24 L130 28 L124 32" pathLength={1} strokeWidth={1.3} className="ambient-draw stroke-stroke" />
        <path d="M148 16 L160 28 L148 40 L136 28 Z" pathLength={1} strokeWidth={1.35} className="ambient-draw stroke-stroke" />
        <circle cx="170" cy="28" r="2.2" className="fill-margin stroke-margin" />
      </svg>

      <svg
        viewBox="0 0 24 68"
        fill="none"
        className="ambient-motif ambient-drift pointer-events-none absolute top-56 right-2.5 hidden h-16 w-6 xl:block"
      >
        {/* ปีกกาบรรณาธิการ + ดอกจันสีแดงชาดในขอบขวา (อยู่นอกคอลัมน์เนื้อหา 48px) */}
        <path
          d="M7 6 C12 6 12 13 12 20 C12 24 15 26 18 26 C15 26 12 28 12 32 C12 39 12 46 7 46"
          pathLength={1}
          strokeWidth={1.4}
          className="ambient-draw stroke-margin"
        />
        <path d="M12 52 V62" pathLength={1} strokeWidth={1.35} className="ambient-draw stroke-margin" />
        <path d="M7.7 54.5 L16.3 59.5" pathLength={1} strokeWidth={1.35} className="ambient-draw stroke-margin" />
        <path d="M16.3 54.5 L7.7 59.5" pathLength={1} strokeWidth={1.35} className="ambient-draw stroke-margin" />
      </svg>
    </>
  );
}

/** 02 Experience: ตราประทับวงกลมซ้อนมุมขวาบน และเครื่องหมายคู่ ‖ ในขอบขวา (งดตกแต่งขอบซ้ายเพื่อไม่ชนกับ ✓) */
function ExperienceMotifs() {
  return (
    <>
      <svg
        viewBox="0 0 72 72"
        fill="none"
        className="ambient-motif ambient-drift pointer-events-none absolute top-24 right-8 hidden size-16 md:block xl:top-32 xl:right-12"
      >
        <circle cx="36" cy="36" r="26" pathLength={1} strokeWidth={1.25} className="ambient-draw stroke-stroke" />
        <circle cx="36" cy="36" r="17" pathLength={1} strokeWidth={1.25} className="ambient-draw stroke-margin" />
        <circle cx="36" cy="36" r="2.2" strokeWidth={1.2} className="stroke-margin" />
        <path d="M36 4 V12" pathLength={1} strokeWidth={1.2} className="ambient-draw stroke-stroke" />
        <path d="M36 60 V68" pathLength={1} strokeWidth={1.2} className="ambient-draw stroke-stroke" />
        <path d="M4 36 H12" pathLength={1} strokeWidth={1.2} className="ambient-draw stroke-stroke" />
        <path d="M60 36 H68" pathLength={1} strokeWidth={1.2} className="ambient-draw stroke-stroke" />
      </svg>

      <svg
        viewBox="0 0 24 60"
        fill="none"
        className="ambient-motif ambient-drift pointer-events-none absolute top-56 right-2.5 hidden h-15 w-6 xl:block"
      >
        <path d="M7 10 V36" pathLength={1} strokeWidth={1.5} className="ambient-draw stroke-margin" />
        <path d="M12 10 V36" pathLength={1} strokeWidth={1.5} className="ambient-draw stroke-margin" />
        <path d="M17 20 V50" pathLength={1} strokeWidth={1.1} className="ambient-draw stroke-stroke opacity-65" />
        <path d="M14.5 50 H19.5" strokeWidth={1.1} className="stroke-stroke opacity-65" />
      </svg>
    </>
  );
}

/** 03 Skills: กลุ่มสัญลักษณ์หมวด ● ■ ▲ ◆ กับเส้นโค้งร่างในหัวบทฝั่งขวา และเส้นวนสีแดงชาดนอก margin-line ฝั่งซ้าย */
function SkillsMotifs() {
  return (
    <>
      <svg
        viewBox="0 0 148 64"
        fill="none"
        className="ambient-motif ambient-drift pointer-events-none absolute top-24 right-8 hidden h-16 w-36 md:block xl:top-32 xl:right-12"
      >
        {/* เส้นโค้งร่างประโดยไม่มีแกนหรือตัวเลข */}
        <path d="M16 48 Q74 8 132 38" strokeWidth={1.2} strokeDasharray="3 4" className="stroke-stroke opacity-60" />
        <path d="M71 50 H77 M74 47 V53" strokeWidth={1.1} className="stroke-stroke opacity-55" />
        {/* สัญลักษณ์หมวดทั้ง 4 ด้วยสี key ที่ความทึบต่ำ */}
        <circle cx="28" cy="40" r="3.8" className="fill-key opacity-80" />
        <rect x="56" y="21" width="7.2" height="7.2" rx="0.5" className="fill-key opacity-80" />
        <path d="M93 17 L97.5 25 L88.5 25 Z" className="fill-key opacity-80" />
        <path d="M123 29 L127.5 33.5 L123 38 L118.5 33.5 Z" className="fill-key opacity-80" />
      </svg>

      <svg
        viewBox="0 0 24 56"
        fill="none"
        className="ambient-motif ambient-drift pointer-events-none absolute top-56 left-3 hidden h-14 w-6 xl:block"
      >
        {/* เส้นห่วงบรรณาธิการสีแดงชาด วางซ้ายสุด (12–36px) นอกเส้น margin-line (48px) */}
        <path
          d="M6 46 C6 28 18 24 18 15 C18 8 10 8 10 16 C10 24 19 32 15 48"
          pathLength={1}
          strokeWidth={1.45}
          className="ambient-draw stroke-margin"
        />
      </svg>
    </>
  );
}

/** 04 Education: ส่วนโค้งวงเวียน+ฉากสามเหลี่ยมมุมขวาบน และมุมครอปหน้ากระดาษล่างซ้าย */
function EducationMotifs() {
  return (
    <>
      <svg
        viewBox="0 0 116 72"
        fill="none"
        className="ambient-motif ambient-drift pointer-events-none absolute top-24 right-8 hidden h-18 w-28 md:block xl:top-32 xl:right-12"
      >
        {/* ฉาก 90° สำหรับเขียนแบบ (ไม่ใส่ตัวเลของศา) */}
        <path d="M34 12 V56 H98" pathLength={1} strokeWidth={1.35} className="ambient-draw stroke-stroke" />
        <path d="M46 28 V46 H74 Z" pathLength={1} strokeWidth={1.2} className="ambient-draw stroke-stroke opacity-75" />
        <path d="M22 44 A38 38 0 0 1 80 16" pathLength={1} strokeWidth={1.2} className="ambient-draw stroke-stroke opacity-70" />
        <circle cx="34" cy="56" r="2.4" className="fill-margin stroke-margin" />
      </svg>

      <svg
        viewBox="0 0 32 32"
        fill="none"
        className="ambient-motif ambient-drift pointer-events-none absolute bottom-8 left-2 hidden size-6 lg:block xl:bottom-12 xl:left-3.5 xl:size-7"
      >
        {/* มุมครอปหน้าสมุด (folio corner crop mark) อยู่นอก margin-line */}
        <path d="M4 10 V28 H22" pathLength={1} strokeWidth={1.4} className="ambient-draw stroke-stroke" />
        <path d="M4 19 H9 M13 28 V23" strokeWidth={1.1} className="stroke-stroke opacity-75" />
        <circle cx="4" cy="28" r="1.8" className="fill-margin stroke-margin" />
      </svg>
    </>
  );
}

/** 05 Contact: ตราประทับไปรษณีย์คลื่นกับวงกลมมุมขวาบนของหัวบท และวงเล็บปลายปากกาในขอบซ้าย */
function ContactMotifs() {
  return (
    <>
      <svg
        viewBox="0 0 148 56"
        fill="none"
        className="ambient-motif ambient-drift pointer-events-none absolute top-24 right-8 hidden h-14 w-36 md:block xl:top-32 xl:right-12"
      >
        {/* วงกลมตราประทับกลวง + เส้นคลื่นคลาสสิก (ไม่ใส่ข้อความหรือวันที่) */}
        <circle cx="30" cy="28" r="18" pathLength={1} strokeWidth={1.3} className="ambient-draw stroke-margin" />
        <circle cx="30" cy="28" r="11.5" pathLength={1} strokeWidth={1.1} className="ambient-draw stroke-margin opacity-65" />
        <path d="M54 18 Q68 12 82 18 T110 18 T138 18" pathLength={1} strokeWidth={1.25} className="ambient-draw stroke-margin" />
        <path d="M54 28 Q68 22 82 28 T110 28 T138 28" pathLength={1} strokeWidth={1.25} className="ambient-draw stroke-margin" />
        <path d="M54 38 Q68 32 82 38 T110 38 T138 38" pathLength={1} strokeWidth={1.25} className="ambient-draw stroke-margin" />
      </svg>

      <svg
        viewBox="0 0 24 56"
        fill="none"
        className="ambient-motif ambient-drift pointer-events-none absolute top-56 left-3 hidden h-14 w-6 xl:block"
      >
        {/* วงเล็บมุมขอบซ้าย + รอยปลายปากกา (pen-nib corner bracket) */}
        <path d="M17 8 H9 V48 H17" pathLength={1} strokeWidth={1.35} className="ambient-draw stroke-stroke" />
        <path d="M9 28 H15" pathLength={1} strokeWidth={1.2} className="ambient-draw stroke-stroke opacity-75" />
        <path d="M13 24 L17 28 L13 32" pathLength={1} strokeWidth={1.3} className="ambient-draw stroke-margin" />
      </svg>
    </>
  );
}
