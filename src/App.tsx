import { lazy, Suspense, useEffect, useLayoutEffect, useMemo, useRef, useState } from "react";
import BackToTop from "./components/BackToTop";
import CommandPalette from "./components/CommandPalette";
import ErrorBoundary from "./components/ErrorBoundary";
import Footer from "./components/Footer";
import Navbar from "./components/Navbar";
import PaperInkDrop from "./components/PaperInkDrop";
import PointerAura from "./components/PointerAura";
import ToastProvider from "./components/Toast";
import { projects } from "./data";
import { navigate, useProjectRoute } from "./lib/route";
import { closeAuxiliaryDialogs } from "./lib/topDialog";
import { ProjectFilterContext } from "./lib/projectFilter";
import ContactSection from "./sections/ContactSection";
import EducationSection from "./sections/EducationSection";
import ExperienceSection from "./sections/ExperienceSection";
import HeroSection from "./sections/HeroSection";
import ProjectsSection from "./sections/ProjectsSection";
import SkillsSection from "./sections/SkillsSection";

const ProjectPage = lazy(() => import("./components/ProjectPage"));

export default function App() {
  const projectId = useProjectRoute();
  const isProject = projects.some(({ id }) => id === projectId);
  const [homeReady, setHomeReady] = useState(!isProject);
  const [visitedProject, setVisitedProject] = useState(isProject);
  // คนที่เปิดลิงก์ตรงอ่านรายงานก่อน ส่วนคนที่มาจากหน้าแรกเก็บ scroll และ focus เดิมไว้
  if (!isProject && !homeReady) setHomeReady(true);
  // หลังโหลดแล้วคง dialog ไว้ให้ layout effect ปิดและคืน focus ตอนกลับหน้าแรก
  if (isProject && !visitedProject) setVisitedProject(true);
  const [paletteOpen, setPaletteOpen] = useState(false);
  const searchTriggerRef = useRef<HTMLButtonElement>(null);
  const paletteOriginRef = useRef<HTMLElement | null>(null);
  const [tag, setTag] = useState<string | null>(null);
  const projectFilter = useMemo(() => ({ tag, setTag }), [tag]);

  useEffect(() => {
    if (projectId && !isProject) navigate("/", { replace: true });
  }, [projectId, isProject]);

  useLayoutEffect(() => {
    // เก็บ HTML สำรองจนกว่า UI จริงจะวาดสำเร็จ
    if (homeReady) document.getElementById("site-fallback")?.remove();
  }, [homeReady]);

  // ⌘K / Ctrl+K เปิด-ปิด และ / เปิด command palette จากที่ไหนก็ได้ (ยกเว้นขณะกรอกฟอร์มหรือมี dialog เสริมเปิดอยู่)
  useEffect(() => {
    const onKeyDown = (e: KeyboardEvent) => {
      if (!e.repeat && (e.metaKey || e.ctrlKey) && e.key.toLowerCase() === "k") {
        e.preventDefault();
        setPaletteOpen((open) => {
          if (!open) paletteOriginRef.current = searchTriggerRef.current;
          return !open;
        });
        return;
      }
      if (!e.repeat && e.key === "/" && !e.metaKey && !e.ctrlKey && !e.altKey) {
        const target = e.target;
        if (target instanceof Element && target.closest("input, textarea, select, [contenteditable]:not([contenteditable='false'])")) {
          return;
        }
        if (document.querySelector("dialog[data-aux-dialog][open]")) return;
        e.preventDefault();
        paletteOriginRef.current = searchTriggerRef.current;
        setPaletteOpen(true);
      }
    };
    window.addEventListener("keydown", onKeyDown);
    window.addEventListener("popstate", closeAuxiliaryDialogs, true);
    return () => {
      window.removeEventListener("keydown", onKeyDown);
      window.removeEventListener("popstate", closeAuxiliaryDialogs, true);
    };
  }, []);

  const openPalette = (trigger?: HTMLElement | null) => {
    paletteOriginRef.current = trigger ?? searchTriggerRef.current;
    setPaletteOpen(true);
  };

  return (
    <ToastProvider>
      <ProjectFilterContext.Provider value={projectFilter}>
        {/* overflow-x-clip (ไม่ใช่ hidden) → ไม่กลายเป็น scroll container จึงไม่ตัดเนื้อหาตอนพิมพ์ */}
        <div className={homeReady ? "paper-grain relative flex min-h-dvh flex-col overflow-x-clip bg-paper text-ink" : undefined}>
          {homeReady && <>
            <a
              href="#main"
              className="sr-only focus:not-sr-only focus:fixed focus:left-4 focus:top-4 focus:z-[70] focus:rounded-control focus:bg-pen focus:px-4 focus:py-3 focus:type-label focus:text-on-pen"
            >
              Skip to content
            </a>
            <PointerAura />
            <PaperInkDrop />
            <div aria-hidden="true" className="scroll-progress-bar print:hidden" />
            {/* เส้น margin สีแดงของหน้าสมุด: อยู่เหนือ navbar (z สูงกว่า) เส้นจึงต่อกันตลอดหน้า และไม่รับการคลิก */}
            <div aria-hidden="true" className="margin-line z-[60] print:hidden" />

            <Navbar onOpenPalette={(el) => openPalette(el)} paletteOpen={paletteOpen} searchTriggerRef={searchTriggerRef} />
            <main id="main" tabIndex={-1} className="flex-1 outline-none">
              <ErrorBoundary>
                <HeroSection />
              </ErrorBoundary>
              <ErrorBoundary>
                <ProjectsSection />
              </ErrorBoundary>
              <ErrorBoundary>
                <ExperienceSection />
              </ErrorBoundary>
              <ErrorBoundary>
                <SkillsSection />
              </ErrorBoundary>
              <ErrorBoundary>
                <EducationSection />
              </ErrorBoundary>
              <ErrorBoundary>
                <ContactSection />
              </ErrorBoundary>
            </main>
            <Footer onOpenPalette={(el) => openPalette(el)} />

            <BackToTop />
          </>}
          {visitedProject && (
            <ErrorBoundary fallback={isProject && homeReady ? (
              <p role="status" className="fixed inset-x-4 bottom-4 z-[65] mx-auto max-w-measure rounded-card border border-stroke bg-paper p-4 type-body text-ink shadow-overlay">
                The project could not load.{" "}
                <a href={location.pathname} className="text-pen underline">Reload the project</a>
              </p>
            ) : null}>
              <Suspense fallback={isProject && homeReady ? (
                // หน่วงก่อนโผล่: เน็ตเร็วโหลดเสร็จก่อนจึงไม่กะพริบ เน็ตช้าเห็นว่ากดติดแล้ว (reduced motion ตัด delay จึงเห็นทันที)
                <p role="status" style={{ animationDelay: "var(--duration-slow)", animationFillMode: "backwards" }}
                  className="fade-in fixed inset-x-4 bottom-4 z-[65] mx-auto w-fit rounded-card border border-stroke bg-paper px-4 py-2 type-small text-ink shadow-overlay">
                  Loading project…
                </p>
              ) : null}>
                <ProjectPage />
              </Suspense>
            </ErrorBoundary>
          )}
          <CommandPalette open={paletteOpen} triggerRef={paletteOriginRef} onClose={() => setPaletteOpen(false)} />
        </div>
      </ProjectFilterContext.Provider>
    </ToastProvider>
  );
}
