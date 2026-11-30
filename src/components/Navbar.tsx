import { useEffect, useRef, useState, type RefObject } from "react";
import { SECTIONS, TOP_ID } from "../config/sections";
import { profile } from "../data";
import { CV_FILENAME, CV_URL } from "../lib/cv";
import { PALETTE_SHORTCUT } from "../lib/platform";
import { goTo } from "../lib/route";
import { toggleTheme, useTheme } from "../lib/theme";
import { useActiveSection } from "../lib/useActiveSection";
import Logo from "./Logo";
import { CloseIcon, DownloadIcon, MenuIcon, MoonIcon, SearchIcon, SunIcon } from "./icons";

/** ค่าคงที่ระดับ module → observer ของ scroll-spy ไม่ถูกสร้างใหม่ทุก render */
const SPY_IDS = [TOP_ID, ...SECTIONS.map((s) => s.id)];

/** ปุ่มไอคอนในแถบบน: 44×44px ตาม --target-min กดง่ายบนจอสัมผัส (กำหนดความโค้งแยกตามปุ่ม) */
const ICON_BUTTON_BASE =
  "btn-icon flex size-11 shrink-0 items-center justify-center text-ink-muted transition-colors duration-(--duration-fast) hover:bg-surface hover:text-ink";

export default function Navbar({
  onOpenPalette,
  paletteOpen = false,
  searchTriggerRef,
}: {
  onOpenPalette: (trigger?: HTMLElement | null) => void;
  paletteOpen?: boolean;
  searchTriggerRef?: RefObject<HTMLButtonElement | null>;
}) {
  const [scrolled, setScrolled] = useState(false);
  const [menuOpen, setMenuOpen] = useState(false);
  const headerRef = useRef<HTMLElement>(null);
  const menuButtonRef = useRef<HTMLButtonElement>(null);
  const active = useActiveSection(SPY_IDS);
  const theme = useTheme();

  // ด้านบนสุดแถบโปร่งให้เห็นกระดาษกราฟของ hero พอเลื่อนลงจึงมีพื้นและเส้นแบ่ง
  useEffect(() => {
    const onScroll = () => setScrolled(window.scrollY > 8);
    onScroll();
    window.addEventListener("scroll", onScroll, { passive: true });
    return () => window.removeEventListener("scroll", onScroll);
  }, []);

  // เมนูมือถือ: ปิดเมื่อกด Esc หรือแตะนอก header
  useEffect(() => {
    if (!menuOpen) return;
    const onKey = (e: KeyboardEvent) => {
      if (e.key !== "Escape") return;
      setMenuOpen(false);
      // focus อยู่ในเมนูที่กำลังถูกซ่อน → ไม่คืนไว้ที่ปุ่ม Menu จะหลุดไปที่ body และ Tab ถัดไปเริ่มจากต้นหน้า
      if (document.getElementById("mobile-menu")?.contains(document.activeElement)) menuButtonRef.current?.focus();
    };
    const onPointer = (e: PointerEvent) => {
      if (e.target instanceof Node && !headerRef.current?.contains(e.target)) setMenuOpen(false);
    };
    document.addEventListener("keydown", onKey);
    document.addEventListener("pointerdown", onPointer);
    return () => {
      document.removeEventListener("keydown", onKey);
      document.removeEventListener("pointerdown", onPointer);
    };
  }, [menuOpen]);

  const closeMenu = () => setMenuOpen(false);
  const solid = scrolled || menuOpen;
  const dark = theme === "dark";
  const logoClicks = useRef({ count: 0, timer: 0 });

  useEffect(() => () => window.clearTimeout(logoClicks.current.timer), []);

  const handleLogoClick = () => {
    closeMenu();
    window.clearTimeout(logoClicks.current.timer);
    logoClicks.current.count += 1;
    if (logoClicks.current.count >= 3) {
      logoClicks.current.count = 0;
      document.documentElement.toggleAttribute("data-blueprint");
    } else {
      logoClicks.current.timer = window.setTimeout(() => {
        logoClicks.current.count = 0;
      }, 700);
    }
  };

  return (
    // ด้านบนสุดโปร่งให้เห็นกราฟและ Aurora หลัง Hero พอเลื่อนลงจึงลอยเป็นแถบกระจกฝ้า (floating dock) บนจอ lg+ และเต็มความกว้างบนจอเล็ก
    // ใช้ translate แทน margin เพื่อให้เลื่อนด้วย GPU โดยไม่คำนวณ layout ใหม่ทุกจังหวะเลื่อน
    <header
      ref={headerRef}
      className={`fixed inset-x-0 top-0 z-50 border-b transition-[translate,background-color,border-color,box-shadow,border-radius] duration-(--duration-base) ease-out motion-reduce:transition-none lg:mx-auto lg:max-w-page lg:border print:hidden ${
        solid
          ? "border-rule bg-glass shadow-elevated backdrop-blur-md backdrop-saturate-150 lg:translate-y-3 lg:rounded-panel"
          : "border-transparent"
      }`}
    >
      <div className="page-container flex h-(--nav-height) items-center justify-between gap-3">
        {/* lockup ตาม DESIGN_SYSTEM.md: logo 32px + ชื่อ serif 500 ขนาด 21px ห่าง space-3 (คลิก 3 ครั้งติดกันเปิดโหมดตารางพิมพ์เขียวทั้งหน้า) */}
        <a href={`#${TOP_ID}`} onClick={handleLogoClick} aria-label={profile.firstName}
          className="flex min-h-11 min-w-0 items-center gap-3 rounded-control text-ink">
          <Logo className="size-8 shrink-0" />
          <span className="truncate font-serif text-21 font-medium leading-7">{profile.firstName}</span>
        </a>

        <nav aria-label="Main" className="hidden lg:block">
          <ul className="flex items-center gap-1">
            {SECTIONS.map(({ id, label }) => (
              <li key={id}>
                <a
                  href={`#${id}`}
                  aria-current={active === id ? "true" : undefined}
                  className="relative flex min-h-11 items-center rounded-control px-3 type-small font-medium text-ink-muted transition-colors duration-(--duration-fast) hover:bg-surface-alt/50 hover:text-ink aria-[current=true]:bg-surface-alt/70 aria-[current=true]:font-semibold aria-[current=true]:text-ink"
                >
                  {label}
                  {/* เส้นปากกาลายมือ (nav-scribble ใน index.css): ชี้แล้ววาดสี pen ส่วน section ที่กำลังอ่านค้างเส้นสีแดงไว้ */}
                  <svg
                    aria-hidden="true"
                    viewBox="0 0 80 8"
                    preserveAspectRatio="none"
                    className="pointer-events-none absolute inset-x-3 bottom-1 h-2 w-[calc(100%-1.5rem)] overflow-visible"
                  >
                    <path d="M1 5C16 2 30 7 46 4s24-1 33 1" pathLength={1} className="nav-scribble" />
                  </svg>
                </a>
              </li>
            ))}
          </ul>
        </nav>

        <div className="flex items-center gap-1.5">
          {/* ปุ่ม Command Palette: มือถือเป็นปุ่มไอคอน 44px จอ md ขึ้นไปเป็นแคปซูลค้นหาพร้อมแป้นคีย์ลัดแบบ tactile (ยังคงพื้นที่กด 44px ด้วย ::after) */}
          <button
            ref={searchTriggerRef}
            type="button"
            onClick={(e) => onOpenPalette(e.currentTarget)}
            aria-keyshortcuts="Meta+K Control+K Slash"
            data-palette-open={paletteOpen ? "" : undefined}
            className="search-capsule group relative flex size-11 shrink-0 items-center justify-center rounded-full text-ink-muted transition-[color,background-color,border-color,box-shadow,opacity] duration-(--duration-fast) hover:bg-surface-alt/70 hover:text-ink md:h-10 md:w-auto md:gap-2.5 md:border md:border-rule md:bg-surface/85 md:pl-3.5 md:pr-2 md:hover:border-pen/50 md:hover:bg-surface md:hover:shadow-elevated after:absolute after:inset-x-0 after:top-1/2 after:h-(--target-min) after:-translate-y-1/2"
          >
            <SearchIcon className="search-lens-icon size-5 text-ink-muted group-hover:text-pen md:size-4" />
            <span aria-hidden="true" className="hidden type-small text-ink-muted transition-colors duration-(--duration-fast) group-hover:text-ink md:inline">
              Search…
            </span>
            <kbd
              aria-hidden="true"
              className="kbd-cap hidden rounded-full border border-rule bg-surface-alt px-2 py-0.5 type-caption font-semibold text-ink-muted transition-colors duration-(--duration-fast) group-hover:border-pen/30 group-hover:text-ink md:inline-flex md:items-center"
            >
              {PALETTE_SHORTCUT}
            </kbd>
            <span className="sr-only">Search and quick actions ({PALETTE_SHORTCUT})</span>
          </button>
          {/* toggle button: aria-pressed บอกสถานะ ส่วนชื่อปุ่มคงที่ ("Dark theme") ตามแนวทาง WAI-ARIA */}
          <button type="button" onClick={toggleTheme} aria-pressed={dark} className={`${ICON_BUTTON_BASE} rounded-full`}>
            {dark ? <SunIcon className="size-5" /> : <MoonIcon className="size-5" />}
            <span className="sr-only">Dark theme</span>
          </button>
          <a
            href={CV_URL}
            download={CV_FILENAME}
            className="group ml-1.5 hidden h-11 items-center gap-2 rounded-control bg-pen px-4 type-label text-on-pen btn-lift btn-sheen hover:bg-pen-hover sm:inline-flex"
          >
            <span aria-hidden="true" className="dl-icon-slide size-4">
              <DownloadIcon />
              <DownloadIcon />
            </span>
            Resume
            <span className="sr-only">(PDF)</span>
          </a>
          <button
            ref={menuButtonRef}
            type="button"
            onClick={() => setMenuOpen((open) => !open)}
            aria-expanded={menuOpen}
            aria-controls="mobile-menu"
            className={`${ICON_BUTTON_BASE} rounded-control lg:hidden`}
          >
            {menuOpen ? <CloseIcon className="size-6" /> : <MenuIcon className="size-6" />}
            <span className="sr-only">Menu</span>
          </button>
        </div>
      </div>

      {/* render ไว้ตลอด (ซ่อนด้วย hidden) → aria-controls ชี้ไปยัง element ที่มีอยู่จริง */}
      <nav id="mobile-menu" aria-label="Mobile" hidden={!menuOpen} className="max-h-[calc(100dvh-var(--nav-height))] overflow-y-auto overscroll-contain border-t border-rule lg:hidden">
        <div className="page-container pb-4 pt-2">
          <ul className="grid">
            {SECTIONS.map(({ id, label }) => (
              <li key={id}>
                <a
                  href={`#${id}`}
                  onClick={(e) => {
                    if (e.button !== 0 || e.metaKey || e.ctrlKey || e.shiftKey || e.altKey) return;
                    e.preventDefault();
                    closeMenu();
                    goTo(id);
                  }}
                  aria-current={active === id ? "true" : undefined}
                  className="flex min-h-11 items-center rounded-control px-3 type-body text-ink hover:bg-surface aria-[current=true]:font-semibold"
                >
                  {label}
                </a>
              </li>
            ))}
          </ul>
          <a
            href={CV_URL}
            download={CV_FILENAME}
            onClick={() => {
              menuButtonRef.current?.focus({ preventScroll: true });
              closeMenu();
            }}
            className="mt-3 flex h-11 items-center justify-center gap-2 btn-lift rounded-control bg-pen type-label text-on-pen sm:hidden"
          >
            <DownloadIcon className="size-4" />
            Download resume (PDF)
          </a>
        </div>
      </nav>
    </header>
  );
}
