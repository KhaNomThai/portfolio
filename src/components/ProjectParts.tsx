import type { ComponentType, CSSProperties, SVGProps } from "react";
import { SHOT_SIZE, projectMedia } from "../config/projectMedia";
import type { Project, ProjectLink, ProjectLinkKind } from "../data";
import { mediaSources } from "../lib/media";
import { useInViewOnce } from "../lib/useInViewOnce";
import MediaImage from "./MediaImage";
import CountUp from "./CountUp";
import NewTabHint from "./NewTabHint";
import { BadgeCheckIcon, CodeIcon, GlobeIcon, NotebookIcon } from "./icons";

/** ชิ้นส่วนที่การ์ดบนหน้าแรก (ProjectsSection) กับหน้า explore (ProjectPage) ใช้ร่วมกัน */

const LINKS: Record<ProjectLinkKind, { label: string; Icon: ComponentType<SVGProps<SVGSVGElement>> }> = {
  code: { label: "Code", Icon: CodeIcon },
  demo: { label: "Live demo", Icon: GlobeIcon },
  notebook: { label: "Notebook", Icon: NotebookIcon },
  certificate: { label: "Certificate", Icon: BadgeCheckIcon },
};

/** ไอคอน + ชื่อของลิงก์ภายนอก + hint แท็บใหม่ ใช้ร่วมกับปุ่มในหน้า explore */
export function LinkContent({ kind, href, label = LINKS[kind].label }: ProjectLink) {
  const { Icon } = LINKS[kind];
  return (
    <>
      <Icon className="size-4" />
      {label}
      <NewTabHint href={href} />
    </>
  );
}

/**
 * screenshot ของงานจริงในกรอบหน้าต่างเบราว์เซอร์ (จุดสามจุด + แถบที่อยู่ของ demo): บอกว่าเป็นเว็บที่เปิดใช้ได้ ไม่ใช่ภาพประกอบ
 * ชี้การ์ดแล้วหน้าต่าง "ตื่น": จุดติดสีปากกาสามด้าม ขอบกับ host เข้มขึ้น และรูปขยาย 2% (shot-zoom) ภายในกรอบ
 * stamp: ตัวเลขผลลัพธ์ (metric) เป็นตราประทับผลการทดลองที่มุมรูป ซ่อนจาก screen reader เพราะช่อง Result อ่านค่าเดียวกันอยู่แล้ว
 * pointer-events-none: รูปอยู่ชั้นบนของ stretched link การคลิกต้องทะลุไปถึงลิงก์ของการ์ด
 * ไม่พิมพ์: หน้าพิมพ์เป็นเอกสารข้อความ และ screenshot สีเปลืองหมึก
 */
export function ProjectShot({
  project: { id, links, metric },
  shot,
  stamp = false,
  priority = false,
  sizes,
  className,
}: {
  project: Project;
  /** ไม่ใส่ = screenshot หลักใน projectMedia (หน้า explore ส่งรูป hero จาก projectGallery มาแทนได้) */
  shot?: { file: string; alt: string };
  stamp?: boolean;
  priority?: boolean;
  sizes: string;
  className: string;
}) {
  const { file, alt } = shot ?? { file: id, alt: projectMedia[id].alt };
  const { src, srcSet } = mediaSources("projects", id, file, SHOT_SIZE.width);
  const demo = links.find((link) => link.kind === "demo");
  return (
    <figure className={`pointer-events-none relative overflow-hidden rounded-card border border-rule bg-paper shadow-elevated transition-[border-color,box-shadow] duration-(--duration-base) group-hover:border-stroke group-hover:shadow-overlay group-has-[a:focus-visible]:border-stroke print:hidden ${className}`}>
      <div aria-hidden="true" className="surface-sheen relative z-10 flex h-8 items-center gap-1.5 border-b border-rule bg-surface-alt/80 px-3">
        <span className="size-2 rounded-full bg-stroke/45 transition-colors duration-(--duration-base) group-hover:bg-margin group-has-[a:focus-visible]:bg-margin" />
        <span className="size-2 rounded-full bg-stroke/45 transition-colors duration-(--duration-base) group-hover:bg-marker group-has-[a:focus-visible]:bg-marker" />
        <span className="size-2 rounded-full bg-stroke/45 transition-colors duration-(--duration-base) group-hover:bg-pen group-has-[a:focus-visible]:bg-pen" />
        {demo && (
          <span className="mx-auto min-w-0 max-w-[65%] truncate rounded-tag border border-rule bg-surface px-3 py-0.5 type-caption text-ink-muted transition-colors duration-(--duration-base) group-hover:border-stroke/60 group-hover:text-ink group-has-[a:focus-visible]:text-ink">
            {new URL(demo.href).host}
          </span>
        )}
      </div>
      <MediaImage
        src={src}
        srcSet={srcSet}
        sizes={sizes}
        alt={alt}
        width={SHOT_SIZE.width}
        height={SHOT_SIZE.height}
        loading={priority ? "eager" : "lazy"}
        fetchPriority={priority ? "high" : undefined}
        decoding="async"
        className="shot-zoom aspect-[16/10] w-full object-cover object-top motion-safe:group-hover:scale-103!"
        retryClassName="pointer-events-auto absolute left-2 top-10"
      />
      {stamp && metric && (
        // ตราประทับผลการทดลองแบบแท็บกระดาษ: เอียงนิดหนึ่งด้วย rotate แล้วตั้งตรงเมื่อชี้การ์ดโดยไม่กระทบ layout
        <span
          aria-hidden="true"
          className="absolute right-3 bottom-3 z-10 flex max-w-48 -rotate-2 flex-col rounded-card border border-on-marker/30 bg-marker px-3.5 py-2 text-on-marker shadow-overlay ring-1 ring-on-marker/10 motion-safe:transition-transform motion-safe:duration-(--duration-base) motion-safe:ease-out motion-safe:group-hover:rotate-0"
        >
          <span className="border-b border-dashed border-on-marker/25 pb-1 type-metric text-24 leading-none">{metric.value}</span>
          <span className="mt-1.5 type-caption font-medium">{metric.label}</span>
        </span>
      )}
    </figure>
  );
}

/** ตัวเลขผลลัพธ์: ปากกาเน้นขีดผ่านครั้งแรกที่การ์ดเข้ามาในจอ (สั้นกว่าใน hero คือ --duration-slow: คนอ่านกำลังเลื่อนผ่าน ไม่ได้รอดู) */
export function ResultMark({ value, className = "type-metric" }: { value: string; className?: string }) {
  const [ref, seen] = useInViewOnce<HTMLElement>();
  const style: CSSProperties = { "--swipe-duration": "var(--duration-slow)" };
  return (
    <mark ref={ref} style={style} className={`${className} ${seen ? "mark-swipe" : "mark-pending"}`}>
      <CountUp value={value} start={seen} />
    </mark>
  );
}
