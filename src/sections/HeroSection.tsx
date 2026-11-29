import { AnimatePresence, m } from "framer-motion";
import { lazy, Suspense, useEffect, useRef, useState } from "react";
import avatar320 from "../assets/images/profile/profile-320.webp";
import avatar640 from "../assets/images/profile/profile-640.webp";
import CountUp from "../components/CountUp";
import NewTabHint from "../components/NewTabHint";
import SkillMarker from "../components/SkillMarker";
import { ArrowUpRightIcon, ChevronRightIcon, DownloadIcon, GitHubIcon, LinkedInIcon, MailIcon, MapPinIcon } from "../components/icons";
import { TOP_ID } from "../config/sections";
import { githubUrl, heroFeaturedHighlight, heroMobileProof, heroTelemetry, heroTracks, highlights, linkedinUrl, profile, type HeroTrack } from "../data";
import { CV_FILENAME, CV_URL } from "../lib/cv";
import { HERO_MARK_DELAY_MS, highlightPhrases } from "../lib/highlight";
import { linkProps } from "../lib/links";
import { jumpToEvidence, onRouteClick, projectPath } from "../lib/route";
import { usePhotoTilt } from "../lib/useCardTilt";
import { useInViewOnce } from "../lib/useInViewOnce";
import { useMagnetic } from "../lib/useMagnetic";

/** โหลด canvas พื้นหลังแบบแยก chunk เพื่อไม่ให้บล็อก initial render ของหน้าแรก */
const NeuralManifoldCanvas = lazy(() => import("../components/NeuralManifoldCanvas"));

/** ปุ่มรอง: พื้นบัตรคำ ขอบ stroke (ขอบ control ต้องได้ 3:1) */
const LINE_BUTTON =
  "inline-flex h-11 items-center gap-2 rounded-control border border-stroke bg-surface px-4 type-label text-ink btn-ink";

/**
 * หน้าแรกของสมุด: ภายใน 5 วินาทีต้องบอกได้ว่าเป็นใคร (ชื่อ) ทำอะไร (role + summary) และมองหางานอะไร (availability)
 * ลำดับตามที่ recruiter สแกน: ชื่อ → ตำแหน่ง → งานที่หา → หลักฐาน (ถูกขีดเน้น) → ปุ่ม → ตัวเลขสรุป
 * พื้นหลังรวมแสง hero-aurora กระดาษกราฟ หมึกตามเคอร์เซอร์ และกลุ่มดาวข้อมูล NeuralManifoldCanvas
 */
export default function HeroSection() {
  const { inkRef, coordRef } = useInkFollowsPointer();
  const photoRef = usePhotoTilt();
  const cvButtonRef = useMagnetic<HTMLAnchorElement>();
  const [activeTrackId, setActiveTrackId] = useState<HeroTrack["id"]>("ml");
  // โหลด canvas เฉพาะจอเดสก์ท็อป (lg+) หลังเบราว์เซอร์ว่างเพื่อไม่ให้มือถือเสีย TBT/bootup-time และไม่ทับตัวอักษร
  const [showCanvas, setShowCanvas] = useState(false);
  const [canvasReady, setCanvasReady] = useState(false);
  // นับทันทีที่โผล่ขอบจอ: บนมือถือแถวนี้อยู่ขอบล่างของจอแรก ถ้ารอเห็น 60% คนจะเห็น "0.00" ค้างอยู่
  const [factsRef, factsSeen] = useInViewOnce<HTMLDListElement>(0);
  const activeTrack = heroTracks.find((t) => t.id === activeTrackId) ?? heroTracks[0];

  useEffect(() => {
    const desktopQuery = window.matchMedia("(min-width: 64rem)");
    let idleId = 0;
    let timerId = 0;

    const syncDesktopCanvas = () => {
      if (idleId && typeof window.cancelIdleCallback === "function") {
        window.cancelIdleCallback(idleId);
        idleId = 0;
      }
      if (timerId) {
        globalThis.clearTimeout(timerId);
        timerId = 0;
      }
      if (!desktopQuery.matches) {
        setShowCanvas(false);
        setCanvasReady(false);
        return;
      }
      const enable = () => setShowCanvas(true);
      if (typeof window.requestIdleCallback === "function") {
        idleId = window.requestIdleCallback(enable, { timeout: 600 });
      } else {
        timerId = globalThis.setTimeout(enable, 150);
      }
    };

    syncDesktopCanvas();
    desktopQuery.addEventListener("change", syncDesktopCanvas);
    return () => {
      desktopQuery.removeEventListener("change", syncDesktopCanvas);
      if (idleId && typeof window.cancelIdleCallback === "function") window.cancelIdleCallback(idleId);
      globalThis.clearTimeout(timerId);
    };
  }, []);

  return (
    <section id={TOP_ID} aria-labelledby="hero-heading" className="relative isolate pt-(--nav-height)">
      {/* แสงบรรยากาศหลังตารางกราฟและกลุ่มดาวข้อมูล (ไม่กระทบสีข้อความ) */}
      <div aria-hidden="true" className="hero-aurora -z-20 print:hidden" />
      <div aria-hidden="true" className="hero-grid -z-10 print:hidden">
        <div ref={inkRef} className="hero-ink" />
      </div>
      {/* Latent-Space Constellation บน 2D canvas (เฉพาะเดสก์ท็อป lg+): จางหายนุ่มนวลที่ขอบล่างก่อนขึ้น section ถัดไป */}
      <div
        aria-hidden="true"
        className={`pointer-events-none absolute inset-0 -z-10 hidden transition-opacity duration-(--duration-slow) ease-out motion-reduce:transition-none lg:block print:hidden ${
          canvasReady ? "opacity-100" : "opacity-0"
        }`}
        style={{ maskImage: "linear-gradient(to bottom, black 68%, transparent 96%)" }}
      >
        {showCanvas && (
          <Suspense fallback={null}>
            <NeuralManifoldCanvas activeTrack={activeTrackId} onReady={() => setCanvasReady(true)} />
          </Suspense>
        )}
      </div>

      {/* ป้ายพิกัดตารางกราฟสดมุมขวาบนของสมุด: แสดงเฉพาะเมื่อเลื่อนเมาส์ใน hero บนจอใหญ่ */}
      <div
        ref={coordRef}
        aria-hidden="true"
        className="pointer-events-none absolute top-[calc(var(--nav-height)+0.75rem)] right-8 z-10 hidden rounded-tag border border-rule bg-surface/90 px-2.5 py-1 type-caption tabular-nums text-pen opacity-0 transition-opacity duration-(--duration-base) lg:block print:hidden"
      >
        grid (0, 0)
      </div>

      <div className="page-container pb-16 pt-8 md:pb-24 md:pt-16 xl:pt-20">
        <div className="lg:grid lg:grid-cols-[minmax(0,1fr)_19rem] lg:items-start lg:gap-12 xl:gap-14">
          <div>
            <div className="relative">
              {/* วางรูปข้างชื่อบรรทัดแรกบนมือถือ เพื่อให้จอแรกมีที่สำหรับปุ่มและหลักฐาน
                  float ต้องเตี้ยกว่าบรรทัดแรก (34px จาก 40px): ถ้ากินถึงบรรทัดนามสกุล บรรทัดนั้นแคบลงจนตัดกลางคำที่จอ 320px
                  ทุกค่าเป็น rem สัดส่วนนี้จึงคงเดิมเมื่อผู้ใช้ขยายตัวอักษร */}
              <picture className="taped-photo stamp-in float-end -mt-6 ml-2 block w-fit rounded-card border border-rule bg-surface p-1 [--tilt:-3deg] md:float-none md:mt-0 md:ml-0 md:mb-6 lg:hidden">
                <source media="(max-width: 63.98rem)" srcSet={`${avatar320} 320w, ${avatar640} 640w`} sizes="(min-width: 48rem) 80px, 48px" />
                <img
                  src="data:image/gif;base64,R0lGODlhAQABAIAAAAAAAP///yH5BAEAAAAALAAAAAABAAEAAAIBRAA7"
                  alt={`Portrait of ${profile.name}`}
                  width={80}
                  height={80}
                  className="size-12 rounded-tag object-cover md:size-20"
                />
              </picture>
              <h1 id="hero-heading" className="type-display text-ink outline-none [text-shadow:var(--hero-glow)]">
                {/* ตัวอักษรแยกเป็น span ทีละตัวเพื่อเล่น animation จึงซ่อนจาก screen reader แล้วให้อ่านชื่อเต็มแทน */}
                <span className="sr-only">{profile.name}</span>
                <WrittenName />
              </h1>
            </div>

            {/* สายงานมาก่อนสถานะ: recruiter สาย DS/ML ต้องเห็นคำว่า Data Science & ML ในบรรทัดแรกใต้ชื่อ */}
            <p className="mt-3 type-title text-ink md:mt-6">{profile.focus}</p>
            <p className="mt-1 type-body text-ink-muted">
              {profile.role}, {profile.school}
            </p>
            <ul className="mt-3 flex flex-wrap items-center gap-x-6 gap-y-2 md:mt-4">
              {/* งานที่มองหา: กรอบบางแบบตราประทับ ให้เห็นแยกจากข้อความรอบข้าง โดยไม่ต้องใช้สีสถานะ */}
              <li className="relative rounded-tag border border-stroke bg-surface/75 px-2.5 py-1 type-label text-ink">
                {profile.availability}
                <CircleDoodle />
              </li>
              <li className="flex items-center gap-1.5 type-small text-ink-muted">
                <MapPinIcon className="size-4" />
                {profile.location}
              </li>
            </ul>

            <p className="mt-4 type-body text-ink md:hidden print:hidden">{profile.mobileSummary}</p>
            <p className="mt-6 hidden max-w-measure-lead type-lead text-ink md:block print:block">
              {highlightPhrases(profile.summary, profile.summaryMarks)}
            </p>

            {/* ปุ่มหลัก (สี pen) คือสิ่งที่ recruiter อยากกดที่สุด: resume ส่วนลิงก์อื่นเป็นปุ่มรอง */}
            <div className="mt-4 flex flex-wrap items-center gap-2 md:mt-8 md:gap-3 print:hidden">
              <a
                ref={cvButtonRef}
                href={CV_URL}
                download={CV_FILENAME}
                className="group inline-flex h-11 items-center gap-2 rounded-control bg-pen px-4 type-label text-on-pen btn-lift hover:bg-pen-hover"
              >
                {/* ลูกศรดาวน์โหลดขยับลงนิดหนึ่งตอนชี้: บอกว่ากดแล้วได้ไฟล์ */}
                <DownloadIcon className="size-4 transition-transform duration-(--duration-base) ease-out group-hover:translate-y-0.5 motion-reduce:transition-none motion-reduce:group-hover:translate-y-0" />
                <span className="md:hidden">Download CV</span>
                <span className="hidden md:inline">Download resume (PDF)</span>
              </a>
              <a href="#projects" className={`${LINE_BUTTON} md:hidden`}>View projects</a>
              {/* ให้หลักฐานอยู่ถัดจากปุ่มหลักในจอแรกบนมือถือ */}
              <div className="flex basis-full flex-wrap gap-x-4 md:hidden">
                <a
                  href={projectPath(heroFeaturedHighlight.target.itemId)}
                  onClick={onRouteClick}
                  className="inline-flex min-h-11 items-center gap-2 type-label text-pen underline underline-offset-3 hover:text-pen-hover"
                >
                  {heroFeaturedHighlight.value}
                  <ChevronRightIcon className="size-4" />
                </a>
                <a href={projectPath(heroMobileProof.target.itemId)} onClick={onRouteClick}
                  className="inline-flex min-h-11 items-center gap-1 type-label text-pen underline underline-offset-3 hover:text-pen-hover">
                  {heroMobileProof.value}
                  <ChevronRightIcon className="size-4" />
                </a>
              </div>
              <a {...linkProps(githubUrl)} className={LINE_BUTTON}>
                <GitHubIcon className="size-4" />
                GitHub
                <NewTabHint href={githubUrl} />
              </a>
              <a {...linkProps(linkedinUrl)} className={LINE_BUTTON}>
                <LinkedInIcon className="size-4" />
                LinkedIn
                <NewTabHint href={linkedinUrl} />
              </a>
              <a
                href={`mailto:${profile.email}`}
                className="inline-flex h-11 items-center gap-2 px-2 type-label text-pen underline underline-offset-3 transition-colors duration-(--duration-fast) hover:text-pen-hover"
              >
                <MailIcon className="size-4" />
                Email
              </a>
            </div>

            {/* แผง Interactive Track Lens: ให้ recruiter สลับส่องผลงานเด่น 3 สายงานได้ทันทีตั้งแต่หน้าแรก */}
            <HeroTrackLens activeTrack={activeTrack} onSelectTrack={setActiveTrackId} />
          </div>

          {/* คอลัมน์ขวาเฉพาะจอ lg+: กรอบภาพพิมพ์ archival พร้อมมุม crop marks + แผ่นสรุป Data scale */}
          <div className="hidden flex-col lg:flex lg:w-[19rem]">
            <div className="archival-frame relative self-stretch p-3">
              <figure
                ref={photoRef}
                className="taped-photo photo-tilt photo-ink relative rounded-card border border-rule bg-surface p-2.5 shadow-elevated"
              >
                <span aria-hidden="true" className="photo-tape" />
                <ArrowDoodle />
                <SignatureDoodle />
                <picture>
                  <source media="(min-width: 64rem)" srcSet={`${avatar320} 320w, ${avatar640} 640w`} sizes="260px" />
                  <img
                    src="data:image/gif;base64,R0lGODlhAQABAIAAAAAAAP///yH5BAEAAAAALAAAAAABAAEAAAIBRAA7"
                    alt={`Portrait of ${profile.name}`}
                    width={260}
                    height={260}
                    className="aspect-square w-full rounded-tag object-cover"
                  />
                </picture>
                <span aria-hidden="true" className="photo-caption absolute inset-x-2.5 bottom-2.5 rounded-b-tag px-3 pt-8 pb-2 type-lead text-ink">
                  {profile.photoCaption}
                </span>
              </figure>
            </div>

            {/* แผ่นสถิติขนาดข้อมูลใต้รูป (เว้น mt-16 ให้พ้นลูกศร ArrowDoodle) ใช้หัวข้อกลาง ๆ เพราะมีทั้งชุดจริงและชุดจำลอง */}
            <aside
              aria-labelledby="hero-data-scale"
              className="surface-sheen mt-16 rounded-panel border border-rule bg-surface p-5 shadow-elevated print:hidden"
            >
              <div className="flex items-center justify-between gap-2 border-b border-margin pb-2.5">
                <p id="hero-data-scale" className="type-kicker uppercase text-ink">
                  Data scale
                </p>
                <span aria-hidden="true" className="type-caption tabular-nums text-ink-muted">
                  {heroTelemetry.length} sets
                </span>
              </div>
              <dl className="mt-3.5 grid gap-3">
                {heroTelemetry.map((item) => (
                  <div key={item.label} className="border-b border-rule pb-2.5 last:border-b-0 last:pb-0">
                    <dt className="type-caption text-ink-muted">{item.label}</dt>
                    <dd className="mt-0.5 type-stat text-ink">
                      <CountUp value={item.value} start delay={HERO_MARK_DELAY_MS} />
                    </dd>
                  </div>
                ))}
              </dl>
            </aside>
          </div>
        </div>

        {/* บัตรดัชนีหลักฐาน 4 ใบท้าย Hero: แสดงเลขสารบัญ Newsreader italic พร้อมเส้นแบ่งแดงและลูกศรกดไปดูหลักฐานจริง */}
        <dl ref={factsRef} className="mt-12 grid grid-cols-1 gap-3 sm:grid-cols-2 md:mt-16 lg:grid-cols-4 lg:gap-4">
          {highlights.map((h, i) => {
            const val = h.mark ? (
              highlightPhrases(h.value, [h.value])
            ) : h.countUp === false ? (
              h.value
            ) : (
              <CountUp value={h.value} start={factsSeen} delay={HERO_MARK_DELAY_MS} />
            );
            return (
              <div
                key={h.label}
                className="surface-sheen group relative flex flex-col-reverse justify-between gap-3 rounded-panel border border-rule bg-surface p-5 shadow-elevated transition-[translate,border-color,box-shadow] duration-(--duration-base) ease-out hover:-translate-y-1 hover:border-pen/55 hover:shadow-overlay has-[a:focus-visible]:-translate-y-1 has-[a:focus-visible]:border-pen/55 has-[a:focus-visible]:shadow-overlay motion-reduce:translate-y-0!"
              >
                <dt className="type-small text-ink-muted">{h.label}</dt>
                <dd className="grid gap-2">
                  <div className="flex items-center justify-between border-b border-margin/45 pb-2">
                    <span aria-hidden="true" className="font-serif text-18 italic leading-6 tabular-nums text-margin">
                      0{i + 1}
                    </span>
                    {h.target && (
                      <ArrowUpRightIcon className="size-4 shrink-0 text-ink-muted transition-transform duration-(--duration-fast) ease-out group-hover:translate-x-0.5 group-hover:-translate-y-0.5 group-hover:text-pen motion-reduce:transition-none motion-reduce:group-hover:translate-x-0 motion-reduce:group-hover:translate-y-0" />
                    )}
                  </div>
                  <div className="type-title text-ink">
                    {h.target ? (
                      <a
                        href={`#${h.target.section}`}
                        onClick={(e) => {
                          e.preventDefault();
                          jumpToEvidence(h.target!.section, h.target!.itemId);
                        }}
                        className="outline-none after:absolute after:inset-0 after:rounded-panel group-hover:text-pen focus-visible:text-pen focus-visible:after:outline-2 focus-visible:after:outline-offset-2 focus-visible:after:outline-focus"
                      >
                        {val}
                      </a>
                    ) : (
                      <span>{val}</span>
                    )}
                  </div>
                </dd>
              </div>
            );
          })}
        </dl>
      </div>
    </section>
  );
}

/**
 * แผงสำรวจผลงานแยกตามสายงานใน Hero (Interactive Track Lens):
 * กดสลับดู 3 สายงานหลัก พร้อมอัปเดตทั้งแผนภาพย่อ TrackClusterMini และกลุ่มดาวข้อมูลบนพื้นหลัง
 */
function HeroTrackLens({
  activeTrack,
  onSelectTrack,
}: {
  activeTrack: HeroTrack;
  onSelectTrack: (id: HeroTrack["id"]) => void;
}) {
  return (
    <div className="surface-sheen mt-10 rounded-panel border border-rule bg-surface p-5 shadow-elevated print:hidden">
      <div className="flex flex-wrap items-center justify-between gap-3 border-b border-rule pb-3.5">
        <span className="type-kicker uppercase text-ink-muted">Interactive track lens</span>
        {/* ปุ่มสูง 32px ให้แถบหัวกะทัดรัด พื้นที่กด (::after) ยืดขึ้นลงข้างละ 6px เป็น 44px ระยะห่างแนวตั้ง gap-y-3 กันพื้นที่กดทับกันตอนตกบรรทัด */}
        <div role="group" aria-label="Explore focus tracks" className="flex flex-wrap gap-x-1.5 gap-y-3">
          {heroTracks.map((track) => {
            const selected = track.id === activeTrack.id;
            return (
              <button
                key={track.id}
                type="button"
                aria-pressed={selected}
                onClick={() => onSelectTrack(track.id)}
                className="relative flex h-8 items-center gap-1.5 whitespace-nowrap rounded-control border border-stroke bg-surface-alt/70 px-3 type-caption font-semibold text-ink transition-colors duration-(--duration-fast) after:absolute after:inset-x-0 after:top-1/2 after:h-(--target-min) after:-translate-y-1/2 not-aria-pressed:hover:border-pen not-aria-pressed:hover:bg-paper not-aria-pressed:hover:text-pen aria-pressed:border-pen aria-pressed:bg-pen aria-pressed:text-on-pen"
              >
                <SkillMarker family={track.id} inherit={selected} />
                {track.label}
              </button>
            );
          })}
        </div>
      </div>

      <div className="mt-3.5 flex flex-col gap-3 sm:flex-row sm:items-center sm:justify-between">
        <p className="max-w-measure type-small text-ink-muted">{activeTrack.summary}</p>
        <TrackClusterMini activeTrack={activeTrack.id} />
      </div>

      <AnimatePresence mode="wait" initial={false}>
        <m.ul
          key={activeTrack.id}
          initial={{ opacity: 0, y: 6 }}
          animate={{ opacity: 1, y: 0 }}
          exit={{ opacity: 0, y: -4 }}
          transition={{ duration: 0.18, ease: [0.22, 1, 0.36, 1] }}
          className="mt-4 grid gap-3 sm:grid-cols-3"
        >
          {activeTrack.items.map((item) => (
            <li
              key={item.title}
              className="group relative flex flex-col justify-between rounded-card border border-rule bg-surface-alt/55 p-3.5 transition-[translate,border-color,background-color,box-shadow] duration-(--duration-fast) ease-out hover:-translate-y-0.5 hover:border-pen/60 hover:bg-paper hover:shadow-elevated has-[a:focus-visible]:border-pen has-[a:focus-visible]:bg-paper motion-reduce:translate-y-0!"
            >
              <div>
                <div className="flex items-center justify-between gap-1.5">
                  {/* เหลือง = ผลลัพธ์ (กติกาสี) badge ที่เป็นแค่ลักษณะงานจึงเป็นป้ายกลาง */}
                  <span
                    className={`rounded-tag border px-1.5 py-0.5 type-caption font-semibold tabular-nums ${
                      item.mark ? "border-transparent bg-marker text-on-marker" : "border-rule bg-surface text-ink-muted"
                    }`}
                  >
                    {item.badge}
                  </span>
                  <ChevronRightIcon className="size-3.5 shrink-0 text-ink-muted transition-transform duration-(--duration-fast) group-hover:translate-x-0.5 group-hover:text-pen motion-reduce:transition-none motion-reduce:group-hover:translate-x-0" />
                </div>
                <p className="mt-2.5 type-label text-ink group-hover:text-pen">
                  {item.projectId ? (
                    <a
                      href={projectPath(item.projectId)}
                      onClick={onRouteClick}
                      className="outline-none after:absolute after:inset-0 after:rounded-card focus-visible:after:outline-2 focus-visible:after:outline-offset-2 focus-visible:after:outline-focus"
                    >
                      {item.title}
                    </a>
                  ) : item.target ? (
                    <a
                      href={`#${item.target.section}`}
                      onClick={(e) => {
                        e.preventDefault();
                        jumpToEvidence(item.target!.section, item.target!.itemId);
                      }}
                      className="outline-none after:absolute after:inset-0 after:rounded-card focus-visible:after:outline-2 focus-visible:after:outline-offset-2 focus-visible:after:outline-focus"
                    >
                      {item.title}
                    </a>
                  ) : (
                    item.title
                  )}
                </p>
              </div>
              <p className="mt-1 type-caption text-ink-muted">{item.detail}</p>
            </li>
          ))}
        </m.ul>
      </AnimatePresence>
    </div>
  );
}

/**
 * แผนภาพกลุ่มจุดข้อมูลขนาดกะทัดรัดข้างคำอธิบายสายงานใน HeroTrackLens:
 * ให้ผู้ใช้เห็นแอนิเมชันเส้นเชื่อมวิ่งต่อจุด (cluster-edge) และวงแหวนเรืองแสง (cluster-ring) ทันทีที่กดปุ่มสลับสายงานทั้งบนจอใหญ่และมือถือ
 */
const MINI_POINTS: { x: number; y: number; kind: HeroTrack["id"] }[] = [
  { x: 20, y: 14, kind: "ml" },
  { x: 46, y: 26, kind: "ml" },
  { x: 74, y: 12, kind: "ml" },
  { x: 102, y: 24, kind: "ml" },
  { x: 34, y: 34, kind: "data" },
  { x: 72, y: 36, kind: "data" },
  { x: 112, y: 30, kind: "data" },
  { x: 52, y: 16, kind: "stack" },
  { x: 88, y: 22, kind: "stack" },
  { x: 126, y: 14, kind: "stack" },
];

const MINI_BOUNDARY: Record<HeroTrack["id"], string> = {
  ml: "M 8 38 Q 66 28 136 8",
  data: "M 8 18 Q 72 42 136 16",
  stack: "M 28 40 Q 82 10 138 32",
};

function TrackClusterMini({ activeTrack }: { activeTrack: HeroTrack["id"] }) {
  const activePts = MINI_POINTS.filter((p) => p.kind === activeTrack);

  return (
    <div
      aria-hidden="true"
      className="flex shrink-0 items-center gap-2 self-start rounded-card border border-rule bg-surface-alt/65 px-3 py-2 sm:self-center"
    >
      <svg viewBox="0 0 144 46" className="h-9 w-32 overflow-visible">
        <path
          d={MINI_BOUNDARY[activeTrack]}
          fill="none"
          className="stroke-margin/65 transition-[d] duration-(--duration-slow) ease-out motion-reduce:transition-none"
          strokeWidth={1.25}
          strokeDasharray="3 3"
        />
        {activePts.map((pt, i) => {
          const next = activePts[i + 1];
          if (!next) return null;
          return (
            <path
              key={`${activeTrack}-mini-edge-${i}`}
              d={`M ${pt.x} ${pt.y} L ${next.x} ${next.y}`}
              pathLength={1}
              strokeWidth={1.75}
              style={{ "--edge-delay": `${i * 110}ms` }}
              className="cluster-edge"
            />
          );
        })}
        {activePts.map((pt, i) => (
          <circle
            key={`${activeTrack}-mini-ring-${i}`}
            cx={pt.x}
            cy={pt.y}
            r={6}
            strokeWidth={1.5}
            style={{ "--edge-delay": `${i * 110}ms` }}
            className="cluster-ring"
          />
        ))}
        {MINI_POINTS.map((pt, i) => {
          const active = pt.kind === activeTrack;
          const nodeClass = `cluster-node ${active ? "fill-pen opacity-100" : "fill-key opacity-30"}`;
          if (pt.kind === "ml") {
            return <circle key={i} cx={pt.x} cy={pt.y} r={3.5} data-active={active ? "" : undefined} className={nodeClass} />;
          }
          if (pt.kind === "data") {
            return (
              <rect
                key={i}
                x={pt.x - 3}
                y={pt.y - 3}
                width={6}
                height={6}
                data-active={active ? "" : undefined}
                className={nodeClass}
              />
            );
          }
          return (
            <polygon
              key={i}
              points={`${pt.x},${pt.y - 4} ${pt.x + 3.8},${pt.y + 3} ${pt.x - 3.8},${pt.y + 3}`}
              data-active={active ? "" : undefined}
              className={nodeClass}
            />
          );
        })}
      </svg>
    </div>
  );
}

/** ชื่อเขียนทีละตัว (hero-letter): นามสกุลต่อจังหวะจากชื่อ จึงเหมือนเขียนต่อเนื่องสองบรรทัด */
function WrittenName() {
  const words = [profile.firstName, profile.lastName];
  let index = 0;
  return (
    <span aria-hidden="true">
      {words.map((word) => (
        // ตัวอักษรเป็น inline-block แยกกัน browser ตัดบรรทัดได้ทุกตัว: ขนาดปกติคำพอดีบรรทัด จะตัดก็ต่อเมื่อขยายตัวอักษรจนคำยาวเกินจอ
        <span key={word} className="block [overflow-wrap:anywhere]">
          {[...word].map((letter, i) => (
            <span key={i} className="hero-letter" style={{ "--i": index++ }}>
              {letter}
            </span>
          ))}
        </span>
      ))}
    </span>
  );
}

/** จังหวะลายมือ: เริ่มตอนปากกาเน้นวลีแรกขีดเสร็จ (เท่า --duration-intro) ระหว่างที่วลีที่สองยังขีดอยู่ */
const DOODLE_DELAY_MS = HERO_MARK_DELAY_MS + 720;

/** วงปากกาแดงรอบงานที่มองหา: ลากวนเกินจุดเริ่มนิดหนึ่งแบบวงด้วยมือจริง จอแคบป้ายตัดเป็นสองบรรทัด เส้นจะตัดผ่านตัวอักษร จึงไม่วาด */
function CircleDoodle() {
  return (
    <svg
      aria-hidden="true"
      viewBox="0 0 200 60"
      preserveAspectRatio="none"
      className="pointer-events-none absolute -inset-x-3 -inset-y-2 hidden h-[calc(100%+1rem)] w-[calc(100%+1.5rem)] overflow-visible sm:block print:hidden"
    >
      <path
        className="doodle"
        pathLength={1}
        style={{ "--doodle-delay": `${DOODLE_DELAY_MS}ms` }}
        d="M38 6C95 0 182 4 195 26C205 48 130 59 64 56C16 53 1 40 6 25C12 9 62 3 120 5"
      />
    </svg>
  );
}

/**
 * ลูกศรลายมือใต้รูปชี้ขึ้นไปที่รูป: เส้นก่อน แล้วค่อยหัวลูกศร
 * ปลายพุ่งขึ้นเฉียง 45° เข้าหารูปและหยุดห่างขอบล่าง ไม่ขนานกับขอบ (ถ้าขนาน ลูกศรดูชี้ไปข้าง ๆ ไม่ใช่ชี้รูป)
 */
function ArrowDoodle() {
  return (
    <svg aria-hidden="true" viewBox="0 0 64 56" className="pointer-events-none absolute -bottom-16 -left-6 w-16 overflow-visible">
      <path
        className="doodle"
        pathLength={1}
        style={{ "--doodle-delay": `${DOODLE_DELAY_MS + 300}ms` }}
        d="M8 54C10 36 34 20 46 8"
      />
      <path
        className="doodle"
        pathLength={1}
        style={{ "--doodle-delay": `${DOODLE_DELAY_MS + 800}ms` }}
        d="M33 11L46 8L43 21"
      />
    </svg>
  );
}

/**
 * ลายเซ็น "Kul" มุมรูป: ลอกเส้นจากลายเซ็นท้ายหน้า (Footer) มาแค่ K-u-l จึงเป็นลายมือเดียวกันทั้งเว็บ
 * เส้นที่สามตัดก่อนตัว a แล้วต่อเส้นตวัดสั้นของตัวเอง (C84 48... ไม่มีใน Footer)
 * จอ lg ถึงก่อน xl ขอบขวาของหน้าเหลือแค่ 2rem จึงยื่นออกนอกรูปน้อยกว่า ไม่อย่างนั้นหางตัว l ถูก overflow-x-clip ของหน้าตัดทิ้ง
 * เริ่มพร้อมหัวลูกศร เส้นห่างกัน 200ms ใช้สีแดงแบบลายมืออื่นใน hero เพราะสี ink ทับรูปแล้วกลืนกับพื้นสว่างในรูปตอนโหมดมืด
 */
const KUL_STROKES = [
  "M22 14C21 28 19 42 16 58",
  "M44 16C36 26 27 33 19 37C27 38 33 46 38 56C40 59 43 59 46 55",
  "M46 55C48 48 50 42 52 38C52 46 51 53 55 54C59 55 62 46 64 38C63 46 62 53 66 54C69 54 71 48 73 40C76 28 79 16 80 10C78 22 75 40 75 50C75 55 78 56 81 52C84 48 87 46 90 45",
];

function SignatureDoodle() {
  return (
    <svg aria-hidden="true" viewBox="12 6 82 56" className="pointer-events-none absolute -top-9 -right-8 w-20 xl:-right-12 -rotate-6 overflow-visible">
      {KUL_STROKES.map((d, i) => (
        <path key={d} className="doodle" pathLength={1} style={{ "--doodle-delay": `${DOODLE_DELAY_MS + 700 + i * 200}ms` }} d={d} />
      ))}
    </svg>
  );
}

/**
 * เส้นกราฟรอบเคอร์เซอร์กลายเป็นหมึกสีปากกา (hero-ink ใน index.css) พร้อมอัปเดตป้ายพิกัดตาราง
 * เฉพาะเมาส์/trackpad และผู้ใช้ที่ไม่ได้ปิด motion เขียนค่าลง DOM ตรง ๆ ทีละเฟรม ไม่ทำให้ React render ใหม่
 */
function useInkFollowsPointer() {
  const inkRef = useRef<HTMLDivElement>(null);
  const coordRef = useRef<HTMLDivElement>(null);

  useEffect(() => {
    const ink = inkRef.current;
    const section = ink?.closest("section");
    if (!ink || !section) return;
    const allowed = window.matchMedia("(pointer: fine) and (prefers-reduced-motion: no-preference)");
    let frame = 0;

    const move = (e: PointerEvent) => {
      if (!allowed.matches) return;
      cancelAnimationFrame(frame);
      frame = requestAnimationFrame(() => {
        const rect = ink.getBoundingClientRect();
        const x = e.clientX - rect.left;
        const y = e.clientY - rect.top;
        ink.style.setProperty("--ink-x", `${x}px`);
        ink.style.setProperty("--ink-y", `${y}px`);
        ink.dataset.active = "";

        const coord = coordRef.current;
        if (coord) {
          const gx = Math.max(0, Math.floor(x / 24));
          const gy = Math.max(0, Math.floor(y / 24));
          const slope = (((y / Math.max(1, rect.height)) - 0.5) * 0.6).toFixed(2);
          coord.textContent = `grid (${gx}, ${gy}) · Δθ ${slope} rad`;
          coord.style.opacity = "1";
        }
      });
    };
    const leave = () => {
      cancelAnimationFrame(frame);
      delete ink.dataset.active;
      if (coordRef.current) coordRef.current.style.opacity = "0";
    };

    section.addEventListener("pointermove", move);
    section.addEventListener("pointerleave", leave);
    return () => {
      cancelAnimationFrame(frame);
      section.removeEventListener("pointermove", move);
      section.removeEventListener("pointerleave", leave);
    };
  }, []);

  return { inkRef, coordRef };
}
