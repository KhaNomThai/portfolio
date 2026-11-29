import { useEffect, useRef, useState, type ComponentType, type SVGProps } from "react";
import NewTabHint from "../components/NewTabHint";
import Section from "../components/Section";
import {
  ArrowUpRightIcon,
  CheckIcon,
  CopyIcon,
  DownloadIcon,
  GitHubIcon,
  LinkedInIcon,
  MailIcon,
  MapPinIcon,
  PhoneIcon,
} from "../components/icons";
import { contacts, profile, sectionIntros, type ContactKind } from "../data";
import { CV_FILENAME, CV_URL } from "../lib/cv";
import { linkProps } from "../lib/links";
import { useCopyEmail } from "../lib/useCopyEmail";

/** Presentation (icon) แยกจาก data — data.ts เก็บแค่ข้อมูลจริง */
const ICONS: Record<ContactKind, ComponentType<SVGProps<SVGSVGElement>>> = {
  linkedin: LinkedInIcon,
  github: GitHubIcon,
  phone: PhoneIcon,
};

/** อีเมลยาวบนจอแคบให้ตัดบรรทัดได้หลัง @ เท่านั้น (ผ่าน <wbr>) ไม่ใช่กลางคำแบบ "gmail.co / m" ที่ break-all ทำ */
const [EMAIL_USER, EMAIL_DOMAIN] = profile.email.split("@");

export default function ContactSection() {
  const copyEmail = useCopyEmail();
  const [copied, setCopied] = useState(false);
  const copyTimer = useRef<number | undefined>(undefined);

  useEffect(() => () => window.clearTimeout(copyTimer.current), []);

  const handleCopy = () => {
    copyEmail();
    setCopied(true);
    window.clearTimeout(copyTimer.current);
    copyTimer.current = window.setTimeout(() => setCopied(false), 2200);
  };

  return (
    <Section id="contact" intro={sectionIntros.contact}>
      <div className="surface-sheen relative overflow-hidden rounded-panel border border-rule bg-surface shadow-elevated">
        {/* เส้นคาดขอบบนไล่สีจาก margin (แดงชาด) ไป pen (น้ำเงิน/ฟ้าไฟฟ้า) ให้ดูเหมือนหัวเอกสารสำคัญ */}
        <span aria-hidden="true" className="absolute inset-x-0 top-0 h-0.5 bg-linear-to-r from-margin via-pen/65 to-transparent" />
        {/* ลวดลายตารางกราฟมุมขวาบนแบบจางมาก เพื่อเติมจังหวะพื้นที่ว่างโดยไม่ลดคอนทราสต์ข้อความ */}
        <div
          aria-hidden="true"
          className="pointer-events-none absolute inset-0 bg-graph-paper opacity-40 print:hidden"
          style={{ maskImage: "radial-gradient(ellipse 65% 75% at 88% 12%, black 0%, transparent 72%)" }}
        />

        {/* แถบหัวเอกสาร (Dossier letterhead): สถานะการรับงานและที่ตั้งจาก data.ts */}
        <div className="relative flex flex-wrap items-center justify-between gap-x-6 gap-y-2 border-b border-rule bg-surface-alt/45 px-6 py-3.5 md:px-10 print:bg-transparent">
          <p className="inline-flex items-center gap-2 rounded-full border border-rule bg-surface px-3 py-1 type-caption font-semibold text-ink">
            <span aria-hidden="true" className="size-2 shrink-0 rounded-full bg-accent" />
            {profile.availability}
          </p>
          <p className="flex items-center gap-1.5 type-small text-ink-muted">
            <MapPinIcon className="size-4 shrink-0 text-margin" />
            <span>{profile.location}</span>
            <span aria-hidden="true" className="hidden xl:inline">· {profile.focus}</span>
          </p>
        </div>

        <address className="relative grid gap-8 p-6 not-italic md:p-10 lg:grid-cols-[minmax(0,1.35fr)_minmax(0,1fr)] lg:items-center lg:gap-12">
          <div>
            <p className="flex items-center gap-2 type-kicker uppercase text-ink-muted">
              <span aria-hidden="true" className="inline-block h-px w-4 bg-margin" />
              Direct email
            </p>
            <a
              href={`mailto:${profile.email}`}
              className="group mt-3 inline-flex max-w-full flex-wrap items-baseline gap-2 font-serif text-24 font-medium leading-8 tracking-tight text-ink underline decoration-pen/45 decoration-2 underline-offset-8 transition-colors duration-(--duration-fast) hover:text-pen hover:decoration-pen md:text-36 md:leading-11 xl:text-48 xl:leading-13"
            >
              <span>
                {EMAIL_USER}@<wbr />
                {EMAIL_DOMAIN}
              </span>
              <ArrowUpRightIcon className="size-5 shrink-0 self-center text-pen transition-transform duration-(--duration-fast) motion-safe:group-hover:translate-x-0.5 motion-safe:group-hover:-translate-y-0.5 md:size-6" />
            </a>

            <div className="mt-8 flex flex-wrap items-center gap-3 print:hidden">
              <a
                href={`mailto:${profile.email}`}
                className="btn-lift btn-sheen inline-flex h-11 items-center gap-2 rounded-control bg-pen px-5 type-label text-on-pen hover:bg-pen-hover"
              >
                <MailIcon className="size-4" />
                Send an email
              </a>
              <button
                type="button"
                onClick={handleCopy}
                className="btn-ink inline-flex h-11 items-center gap-2 rounded-control border border-stroke bg-surface px-5 type-label text-ink"
              >
                {copied ? <CheckIcon className="size-4" /> : <CopyIcon className="size-4" />}
                {copied ? "Copied" : "Copy email"}
              </button>
              <a
                href={CV_URL}
                download={CV_FILENAME}
                className="group inline-flex min-h-11 items-center gap-2 px-2 type-label text-pen underline underline-offset-3 transition-colors duration-(--duration-fast) hover:text-pen-hover"
              >
                <span aria-hidden="true" className="dl-icon-slide size-4">
                  <DownloadIcon />
                  <DownloadIcon />
                </span>
                Resume (PDF)
              </a>
            </div>
          </div>

          <div>
            <p className="mb-3 type-kicker uppercase text-ink-muted print:hidden">Channels</p>
            <ul className="grid gap-3">
              {contacts.map((c, idx) => {
                const Icon = ICONS[c.kind];
                return (
                  <li key={c.kind}>
                    <a
                      {...linkProps(c.href)}
                      className="group flex min-h-11 items-center gap-4 rounded-card border border-rule bg-paper/75 p-4 transition-[translate,background-color,border-color,box-shadow] duration-(--duration-base) ease-out hover:-translate-y-0.5 hover:border-pen/55 hover:bg-surface hover:shadow-elevated motion-reduce:translate-y-0!"
                    >
                      <span className="flex size-11 shrink-0 items-center justify-center rounded-control border border-rule bg-surface text-ink transition-colors duration-(--duration-fast) group-hover:border-pen group-hover:bg-pen group-hover:text-on-pen">
                        <Icon className="size-4" />
                      </span>
                      <span className="min-w-0 flex-1">
                        <span className="flex items-center gap-2">
                          <span aria-hidden="true" className="font-serif italic type-caption tabular-nums text-margin">
                            0{idx + 1}
                          </span>
                          <span className="type-small text-ink-muted">{c.label}</span>
                        </span>
                        <span className="mt-0.5 block truncate type-body font-medium text-pen underline decoration-pen/35 underline-offset-4 transition-colors duration-(--duration-fast) group-hover:text-pen-hover group-hover:decoration-pen">
                          {c.value}
                        </span>
                      </span>
                      <span
                        aria-hidden="true"
                        className="flex size-8 shrink-0 items-center justify-center rounded-full border border-rule bg-surface text-ink-muted transition-[color,border-color,transform] duration-(--duration-fast) group-hover:border-pen/45 group-hover:text-pen motion-safe:group-hover:translate-x-0.5 motion-safe:group-hover:-translate-y-0.5 print:hidden"
                      >
                        <ArrowUpRightIcon className="size-4" />
                      </span>
                      <NewTabHint href={c.href} />
                    </a>
                  </li>
                );
              })}
            </ul>
          </div>
        </address>
      </div>
    </Section>
  );
}
