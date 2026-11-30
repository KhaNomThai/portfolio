import {
  useCallback,
  useEffect,
  useId,
  useMemo,
  useRef,
  useState,
  type ComponentType,
  type KeyboardEvent,
  type ReactNode,
  type RefObject,
  type SVGProps,
} from "react";
import { SECTIONS, TOP_ID } from "../config/sections";
import { githubUrl, linkedinUrl, profile, projects, repoUrl } from "../data";
import { CV_FILENAME, CV_URL } from "../lib/cv";
import { projectCountByTag, showProjectsByTag, useProjectFilter } from "../lib/projectFilter";
import { goTo, navigate, projectPath } from "../lib/route";
import { toggleTheme } from "../lib/theme";
import { useCopyEmail } from "../lib/useCopyEmail";
import {
  ArrowUpIcon,
  BeakerIcon,
  CloseIcon,
  CodeIcon,
  CopyIcon,
  DownloadIcon,
  GitHubIcon,
  GridViewIcon,
  HashIcon,
  LinkedInIcon,
  MailIcon,
  MoonIcon,
  NotebookIcon,
  SearchIcon,
} from "./icons";

type Command = {
  id: string;
  label: string;
  /** ข้อความเล็กด้านขวา (ประเภท/ปลายทาง) — ใช้ค้นหาได้ด้วย */
  hint: string;
  Icon: ComponentType<SVGProps<SVGSVGElement>>;
  run: () => void;
  /** เปิดแท็บใหม่: บอก screen reader แบบเดียวกับ NewTabHint ของลิงก์ทั่วไป */
  external?: boolean;
};

function openExternal(url: string) {
  window.open(url, "_blank", "noopener,noreferrer");
}

function downloadCv() {
  const a = document.createElement("a");
  a.href = CV_URL;
  a.download = CV_FILENAME;
  a.click();
}

type Props = { open: boolean; triggerRef?: RefObject<HTMLElement | null>; onClose: () => void };

const escapeRegExp = (text: string) => text.replace(/[.*+?^${}()|[\]\\]/g, "\\$&");

function highlightMatch(text: string, query: string): ReactNode {
  if (!query) return text;
  return text.split(new RegExp(`(${escapeRegExp(query)})`, "gi")).map((part, i) =>
    part.toLowerCase() === query ? (
      <mark key={i} className="bg-marker text-on-marker">
        {part}
      </mark>
    ) : (
      part
    )
  );
}

const prefersReducedMotion = () => window.matchMedia("(prefers-reduced-motion: reduce)").matches;

const readEaseOut = (el: Element) =>
  getComputedStyle(el).getPropertyValue("--ease-out").trim() || "cubic-bezier(0.22, 1, 0.36, 1)";

/** คืนกรอบของปุ่มต้นทางเฉพาะตอนมองเห็นได้จริง (ไม่ถูก modal อื่นบังและอยู่ใน viewport) */
function getVisibleTriggerRect(triggerRef?: RefObject<HTMLElement | null>): DOMRect | null {
  const triggerEl = triggerRef?.current;
  if (!triggerEl?.isConnected) return null;
  if (document.querySelector("dialog[data-project-page][open], dialog[open]:not([data-palette])")) {
    return null;
  }
  const rect = triggerEl.getBoundingClientRect();
  if (rect.width <= 0 || rect.height <= 0) return null;
  if (rect.bottom <= 0 || rect.top >= window.innerHeight || rect.right <= 0 || rect.left >= window.innerWidth) {
    return null;
  }
  return rect;
}

/** ⌘K / Ctrl+K / / — ใช้ <dialog> ของเบราว์เซอร์: trap focus, ปิดด้วย Esc, morph จากปุ่มต้นทาง และคืน focus ให้ตัวเปิด */
export default function CommandPalette({ open, triggerRef, onClose }: Props) {
  const dialogRef = useRef<HTMLDialogElement>(null);
  const inputRef = useRef<HTMLInputElement>(null);
  const closingRef = useRef(false);
  const animRef = useRef<Animation | null>(null);
  const openerRef = useRef<HTMLElement | null>(null);
  const listId = useId();
  const [query, setQuery] = useState("");
  const [activeIndex, setActiveIndex] = useState(0);
  const copyEmail = useCopyEmail();
  const { setTag } = useProjectFilter();
  /** กดลงบนพื้นหลังจริงไหม: ลากเลือกข้อความในช่องค้นหาแล้วปล่อยนอกกล่อง click จะไปตกที่ <dialog> ด้วย */
  const downOnBackdrop = useRef(false);

  const commands = useMemo<Command[]>(
    () => [
      ...SECTIONS.map(({ id, label }) => ({
        id: `go-${id}`,
        label,
        hint: "Section",
        Icon: HashIcon,
        run: () => goTo(id),
      })),
      { id: "go-top", label: "Back to top", hint: "Section", Icon: ArrowUpIcon, run: () => goTo(TOP_ID) },
      { id: "copy-email", label: "Copy email address", hint: profile.email, Icon: CopyIcon, run: copyEmail },
      {
        id: "send-email",
        label: "Send an email",
        hint: "Action",
        Icon: MailIcon,
        run: () => {
          window.location.href = `mailto:${profile.email}`;
        },
      },
      // hint "CV": คนจำนวนมากพิมพ์หา "cv" ไม่ใช่ "resume"
      { id: "download-cv", label: "Download resume (PDF)", hint: "CV", Icon: DownloadIcon, run: downloadCv },
      {
        id: "toggle-theme",
        label: "Switch light / dark theme",
        hint: "Theme",
        Icon: MoonIcon,
        run: () => toggleTheme(),
      },
      {
        id: "toggle-blueprint",
        label: "Toggle blueprint grid mode",
        hint: "Lab inspect",
        Icon: GridViewIcon,
        run: () => {
          document.documentElement.toggleAttribute("data-blueprint");
        },
      },
      ...projects.map((p) => ({
        id: `project-${p.id}`,
        label: p.title,
        hint: `Project · ${p.category}`,
        Icon: NotebookIcon,
        // อยู่ในหน้า explore แล้ว → แทนที่ history แบบเดียวกับ pager ปุ่ม All projects จึงยังพากลับหน้าแรกในครั้งเดียว
        run: () => navigate(projectPath(p.id), { transition: true, replace: location.pathname.startsWith("/projects/") }),
      })),
      ...Array.from(projectCountByTag, ([tag, count]) => ({
        id: `skill-${encodeURIComponent(tag)}`,
        label: `Filter projects by ${tag}`,
        hint: `Skill · ${count} ${count === 1 ? "project" : "projects"}`,
        Icon: BeakerIcon,
        run: () => showProjectsByTag(setTag, tag),
      })),
      {
        id: "github",
        label: "GitHub",
        hint: `@${profile.github}`,
        Icon: GitHubIcon,
        run: () => openExternal(githubUrl),
        external: true,
      },
      {
        id: "linkedin",
        label: "LinkedIn",
        hint: "Profile",
        Icon: LinkedInIcon,
        run: () => openExternal(linkedinUrl),
        external: true,
      },
      {
        id: "source",
        label: "View source code",
        hint: "GitHub",
        Icon: CodeIcon,
        run: () => openExternal(repoUrl),
        external: true,
      },
    ],
    [copyEmail, setTag]
  );

  const q = query.trim().toLowerCase();
  const results = q ? commands.filter((c) => `${c.label} ${c.hint}`.toLowerCase().includes(q)) : commands;
  const active = results[Math.min(activeIndex, results.length - 1)];

  const dismiss = useCallback(() => {
    const dialog = dialogRef.current;
    if (!dialog || !dialog.open || closingRef.current) return;
    if (prefersReducedMotion() || typeof dialog.animate !== "function") {
      dialog.close();
      return;
    }

    closingRef.current = true;
    animRef.current?.cancel();
    const triggerRect = getVisibleTriggerRect(triggerRef);
    const dialogRect = dialog.getBoundingClientRect();
    const easeOut = readEaseOut(dialog);

    let keyframes: Keyframe[];
    if (triggerRect && dialogRect.width > 0 && dialogRect.height > 0) {
      const dx = triggerRect.left + triggerRect.width / 2 - (dialogRect.left + dialogRect.width / 2);
      const dy = triggerRect.top + triggerRect.height / 2 - (dialogRect.top + dialogRect.height / 2);
      const sx = Math.min(0.95, Math.max(0.14, triggerRect.width / dialogRect.width));
      const sy = Math.min(0.95, Math.max(0.12, triggerRect.height / dialogRect.height));
      keyframes = [
        { transform: "translate3d(0, 0, 0) scale(1, 1)", opacity: 1 },
        { transform: `translate3d(${dx}px, ${dy}px, 0) scale(${sx}, ${sy})`, opacity: 0.2 },
      ];
    } else {
      keyframes = [
        { transform: "translate3d(0, 0, 0) scale(1, 1)", opacity: 1 },
        { transform: "translate3d(0, -8px, 0) scale(0.975)", opacity: 0 },
      ];
    }

    const anim = dialog.animate(keyframes, { duration: 180, easing: easeOut, fill: "forwards" });
    animRef.current = anim;
    anim.finished
      .catch(() => {})
      .finally(() => {
        if (!closingRef.current) return;
        anim.cancel();
        if (animRef.current === anim) animRef.current = null;
        closingRef.current = false;
        if (dialog.open) dialog.close();
        if (document.activeElement === document.body && openerRef.current?.isConnected) {
          openerRef.current.focus({ preventScroll: true });
        }
      });
  }, [triggerRef]);

  useEffect(() => {
    const dialog = dialogRef.current;
    if (!dialog) return;

    if (open) {
      const wasClosing = closingRef.current;
      animRef.current?.cancel();
      animRef.current = null;
      closingRef.current = false;

      if (!dialog.open) {
        openerRef.current = document.activeElement instanceof HTMLElement ? document.activeElement : null;
        const triggerRect = getVisibleTriggerRect(triggerRef);
        dialog.showModal();
        // โฟกัสช่องค้นหาทันทีไม่รอ animation จบ เพื่อให้พิมพ์ต่อได้โดยไม่ตกหล่น
        inputRef.current?.focus({ preventScroll: true });

        if (!prefersReducedMotion() && typeof dialog.animate === "function") {
          const dialogRect = dialog.getBoundingClientRect();
          const easeOut = readEaseOut(dialog);
          let anim: Animation;
          if (triggerRect && dialogRect.width > 0 && dialogRect.height > 0) {
            const dx = triggerRect.left + triggerRect.width / 2 - (dialogRect.left + dialogRect.width / 2);
            const dy = triggerRect.top + triggerRect.height / 2 - (dialogRect.top + dialogRect.height / 2);
            const sx = Math.min(0.95, Math.max(0.14, triggerRect.width / dialogRect.width));
            const sy = Math.min(0.95, Math.max(0.12, triggerRect.height / dialogRect.height));
            anim = dialog.animate(
              [
                { transform: `translate3d(${dx}px, ${dy}px, 0) scale(${sx}, ${sy})`, opacity: 0.72 },
                { transform: "translate3d(0, 0, 0) scale(1, 1)", opacity: 1 },
              ],
              { duration: 220, easing: easeOut }
            );
          } else {
            anim = dialog.animate(
              [
                { transform: "translate3d(0, -10px, 0) scale(0.975)", opacity: 0 },
                { transform: "translate3d(0, 0, 0) scale(1, 1)", opacity: 1 },
              ],
              { duration: 180, easing: easeOut }
            );
          }
          animRef.current = anim;
          anim.finished.then(
            () => {
              if (animRef.current === anim) animRef.current = null;
            },
            () => {
              if (animRef.current === anim) animRef.current = null;
            }
          );
        }
      } else if (wasClosing) {
        inputRef.current?.focus({ preventScroll: true });
        if (!prefersReducedMotion() && typeof dialog.animate === "function") {
          const anim = dialog.animate(
            [
              { transform: "translate3d(0, -8px, 0) scale(0.985)", opacity: 0.8 },
              { transform: "translate3d(0, 0, 0) scale(1, 1)", opacity: 1 },
            ],
            { duration: 160, easing: readEaseOut(dialog) }
          );
          animRef.current = anim;
          anim.finished.then(
            () => {
              if (animRef.current === anim) animRef.current = null;
            },
            () => {
              if (animRef.current === anim) animRef.current = null;
            }
          );
        }
      }
    } else if (dialog.open && !closingRef.current) {
      dismiss();
    }
  }, [open, triggerRef, dismiss]);

  useEffect(
    () => () => {
      animRef.current?.cancel();
    },
    []
  );

  // เลื่อนรายการที่เลือกให้อยู่ในกรอบเสมอเมื่อกดลูกศร
  useEffect(() => {
    if (active) document.getElementById(`${listId}-${active.id}`)?.scrollIntoView({ block: "nearest" });
  }, [active, listId]);

  // ทั้ง Esc, คลิกพื้นหลัง และ dialog.close() จบที่ event "close" นี้ทางเดียว
  const handleClose = () => {
    animRef.current?.cancel();
    animRef.current = null;
    closingRef.current = false;
    setQuery("");
    setActiveIndex(0);
    onClose();
  };

  const run = (command: Command) => {
    animRef.current?.cancel();
    animRef.current = null;
    closingRef.current = false;
    dialogRef.current?.close(); // ปิดแบบทันทีและคืน focus ก่อน แล้วค่อยทำคำสั่ง (เช่นย้าย focus ไป section)
    command.run();
  };

  const onKeyDown = (e: KeyboardEvent<HTMLInputElement>) => {
    // Enter ที่ใช้ยืนยันคำของ IME (ไทยไม่ใช้ แต่จีน/ญี่ปุ่น/เกาหลีใช้) ไม่ใช่การเลือกคำสั่ง
    if (e.nativeEvent.isComposing || results.length === 0) return;
    if (e.key === "ArrowDown" || e.key === "ArrowUp") {
      e.preventDefault();
      const step = e.key === "ArrowDown" ? 1 : -1;
      setActiveIndex((i) => (Math.min(i, results.length - 1) + step + results.length) % results.length);
    } else if (e.key === "Enter" && active) {
      e.preventDefault();
      run(active);
    }
  };

  return (
    <dialog
      ref={dialogRef}
      data-aux-dialog
      data-palette
      aria-label="Command menu"
      onCancel={(e) => {
        e.preventDefault();
        dismiss();
      }}
      onClose={handleClose}
      onPointerDown={(e) => {
        downOnBackdrop.current = e.target === e.currentTarget;
      }}
      onClick={(e) => {
        if (downOnBackdrop.current && e.target === e.currentTarget) dismiss();
      }}
      // ลอยเหนือหน้า → shadow-overlay + rounded-panel + surface-sheen; ฉากหลังใช้ paper โปร่งกับ blur
      className="surface-sheen m-auto mt-[12vh] w-[min(38rem,calc(100vw-2rem))] overflow-hidden overscroll-contain rounded-panel border border-rule bg-surface/95 p-0 text-ink shadow-overlay backdrop-blur-md backdrop:bg-paper/75 backdrop:backdrop-blur-sm"
    >
      {/* เส้น margin สีแดงชาดด้านบนสุดของบัตรดัชนี */}
      <div aria-hidden="true" className="h-0.5 w-full bg-margin" />

      {/* หัวช่องค้นหา: input ไม่มีวง focus ของตัวเอง จึงให้เส้นใต้เปลี่ยนสีเป็น pen ตอนพิมพ์อยู่ พร้อมเส้น margin วาดผ่านตอนเปิด */}
      <div className="group relative flex items-center gap-3 border-b border-rule px-4 py-1 transition-colors duration-(--duration-fast) focus-within:border-pen">
        <SearchIcon className="size-5 shrink-0 text-ink-muted transition-colors duration-(--duration-fast) group-focus-within:text-pen" />
        <input
          ref={inputRef}
          type="text"
          role="combobox"
          aria-expanded="true"
          aria-controls={listId}
          aria-autocomplete="list"
          aria-activedescendant={active ? `${listId}-${active.id}` : undefined}
          aria-label="Search commands"
          placeholder="Search sections, projects, skills or actions…"
          autoComplete="off"
          spellCheck={false}
          value={query}
          onChange={(e) => {
            setQuery(e.target.value);
            setActiveIndex(0);
          }}
          onKeyDown={onKeyDown}
          className="h-12 min-w-0 flex-1 bg-transparent type-body text-ink caret-pen outline-none placeholder:text-ink-muted"
        />
        {q && (
          <span
            aria-hidden="true"
            className="shrink-0 rounded-tag border border-rule bg-surface-alt px-2 py-0.5 type-caption text-ink-muted tabular-nums"
          >
            {results.length} {results.length === 1 ? "match" : "matches"}
          </span>
        )}
        <button
          type="button"
          aria-label="Close command menu"
          onClick={dismiss}
          className="btn-icon flex size-11 shrink-0 items-center justify-center rounded-control text-ink-muted transition-colors duration-(--duration-fast) hover:bg-surface-alt hover:text-ink"
        >
          <CloseIcon className="size-5" />
        </button>
        <span aria-hidden="true" className="search-margin-rule pointer-events-none absolute inset-x-0 -bottom-px h-px bg-margin" />
      </div>

      <ul
        id={listId}
        role="listbox"
        aria-label="Commands"
        className={results.length === 0 ? "hidden" : "max-h-[min(24rem,55vh)] overflow-y-auto overscroll-contain p-2"}
      >
        {results.map((command, index) => {
          const selected = command === active;
          const stagger = q === "" && index < 8;
          return (
            <li
              key={command.id}
              id={`${listId}-${command.id}`}
              role="option"
              aria-selected={selected}
              onPointerMove={() => setActiveIndex(index)}
              onClick={() => run(command)}
              style={stagger ? { "--i": index } : undefined}
              // รางสี pen ด้านซ้าย + พื้น surface-alt (recessed folio tray) ช่วยให้แถวที่เลือกแยกจากพื้น surface ชัดในทั้งสองธีม
              className={`flex min-h-11 cursor-pointer items-center gap-3 rounded-control border-l-2 px-3 py-1.5 type-small transition-colors duration-(--duration-fast) ${
                stagger ? "search-item-in " : ""
              }${selected ? "border-pen bg-surface-alt text-ink" : "border-transparent text-ink-muted hover:text-ink"}`}
            >
              <command.Icon className={`size-4 shrink-0 ${selected ? "text-pen" : ""}`} />
              <span className="min-w-0 flex-1 py-0.5 font-medium">
                {highlightMatch(command.label, q)}
                {command.external && <span className="sr-only"> (opens in a new tab)</span>}
              </span>
              <span className="max-w-[45%] truncate rounded-tag border border-rule bg-paper px-2 py-0.5 type-caption text-ink-muted">
                {highlightMatch(command.hint, q)}
              </span>
            </li>
          );
        })}
      </ul>

      {/* role="status" ต้องอยู่ใน DOM ตลอด screen reader ถึงจะอ่านข้อความที่ใส่เข้ามาทีหลัง */}
      <div className={results.length === 0 ? "flex flex-col items-center gap-3 px-5 pb-7 pt-6 text-center" : "sr-only"}>
        {results.length === 0 && (
          <svg aria-hidden="true" viewBox="0 0 64 52" fill="none" className="size-14 overflow-visible">
            <path
              d="M12 8h28l8 8v28a2 2 0 0 1-2 2H12a2 2 0 0 1-2-2V10a2 2 0 0 1 2-2Z"
              pathLength={1}
              strokeWidth={1.5}
              strokeLinecap="round"
              strokeLinejoin="round"
              className="search-empty-stroke stroke-stroke"
            />
            <path
              d="M40 8v8h8M17 20h18M17 27h12"
              pathLength={1}
              strokeWidth={1.5}
              strokeLinecap="round"
              strokeLinejoin="round"
              className="search-empty-stroke stroke-stroke"
            />
            <circle cx="40" cy="33" r="7" pathLength={1} strokeWidth={1.75} className="search-empty-stroke stroke-margin" />
            <path
              d="m45.5 38.5 5.5 5.5M37.5 30.5l5 5m0-5-5 5"
              pathLength={1}
              strokeWidth={1.75}
              strokeLinecap="round"
              className="search-empty-stroke stroke-margin"
            />
          </svg>
        )}
        <p role="status" aria-live="polite" aria-atomic="true" className="type-small text-ink-muted">
          {results.length === 0
            ? `No results for “${query.trim()}”. Try a section name, “email” or “resume”.`
            : open && q
              ? `${results.length} ${results.length === 1 ? "result" : "results"} for “${query.trim()}”.`
              : ""}
        </p>
        {results.length === 0 && (
          <button
            type="button"
            onClick={() => {
              setQuery("");
              setActiveIndex(0);
              inputRef.current?.focus({ preventScroll: true });
            }}
            className="inline-flex min-h-11 items-center justify-center rounded-control border border-stroke bg-surface px-4 type-label text-ink transition-colors duration-(--duration-fast) hover:border-pen hover:text-pen"
          >
            Clear search
          </button>
        )}
      </div>

      {/* เฉพาะเครื่องที่มีเมาส์/ทัชแพด: จอสัมผัสไม่มีปุ่มเหล่านี้ */}
      <div
        aria-hidden="true"
        className="hidden flex-wrap items-center justify-between gap-4 border-t border-rule bg-surface-alt/50 px-4 py-2.5 type-caption text-ink-muted pointer-fine:flex"
      >
        <div className="flex items-center gap-4">
          <span className="inline-flex items-center gap-1.5">
            <kbd className="rounded-tag border border-stroke bg-surface px-1.5 py-0.5 text-ink">↑</kbd>
            <kbd className="rounded-tag border border-stroke bg-surface px-1.5 py-0.5 text-ink">↓</kbd>
            <span>navigate</span>
          </span>
          <span className="inline-flex items-center gap-1.5">
            <kbd className="rounded-tag border border-stroke bg-surface px-1.5 py-0.5 text-ink">↵</kbd>
            <span>select</span>
          </span>
        </div>
        <div className="flex items-center gap-4">
          <span className="inline-flex items-center gap-1.5">
            <kbd className="rounded-tag border border-stroke bg-surface px-1.5 py-0.5 text-ink">/</kbd>
            <span>open</span>
          </span>
          <span className="inline-flex items-center gap-1.5">
            <kbd className="rounded-tag border border-stroke bg-surface px-1.5 py-0.5 text-ink">esc</kbd>
            <span>close</span>
          </span>
        </div>
      </div>
    </dialog>
  );
}
