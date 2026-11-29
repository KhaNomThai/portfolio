import type { ComponentType, SVGProps } from "react";
import NewTabHint from "../components/NewTabHint";
import Section from "../components/Section";
import { CopyIcon, GitHubIcon, LinkedInIcon, MailIcon, MapPinIcon, PhoneIcon } from "../components/icons";
import { contacts, profile, sectionIntros, type ContactKind } from "../data";
import { linkProps } from "../lib/links";
import { useCopyEmail } from "../lib/useCopyEmail";
import { useMagnetic } from "../lib/useMagnetic";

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
  const sendRef = useMagnetic<HTMLAnchorElement>();

  return (
    <Section id="contact" intro={sectionIntros.contact}>
      <address className="surface-sheen relative grid gap-10 overflow-hidden rounded-panel border border-rule bg-surface p-6 not-italic shadow-elevated md:p-10 lg:grid-cols-[minmax(0,1.4fr)_minmax(0,1fr)] lg:items-center lg:gap-12">
        <span aria-hidden="true" className="absolute inset-x-0 top-0 h-0.5 bg-margin" />
        <div>
          <p className="type-label text-ink-muted">Email</p>
          <a
            href={`mailto:${profile.email}`}
            className="mt-2 inline-block font-serif text-24 font-medium leading-8 tracking-tight text-pen underline decoration-2 underline-offset-4 transition-colors duration-(--duration-fast) hover:text-pen-hover md:text-36 md:leading-11 xl:text-48 xl:leading-13"
          >
            {EMAIL_USER}@<wbr />
            {EMAIL_DOMAIN}
          </a>

          <div className="mt-7 flex flex-wrap gap-3 print:hidden">
            <a
              ref={sendRef}
              href={`mailto:${profile.email}`}
              className="btn-lift inline-flex h-11 items-center gap-2 rounded-control bg-pen px-5 type-label text-on-pen hover:bg-pen-hover"
            >
              <MailIcon className="size-4" />
              Send an email
            </a>
            <button
              type="button"
              onClick={copyEmail}
              className="btn-ink inline-flex h-11 items-center gap-2 rounded-control border border-stroke bg-surface px-5 type-label text-ink"
            >
              <CopyIcon className="size-4" />
              Copy email
            </button>
          </div>

          <p className="mt-7 flex items-center gap-1.5 type-small text-ink-muted">
            <MapPinIcon className="size-4 shrink-0 text-margin" />
            {profile.location}
          </p>
        </div>

        <ul className="border-t border-rule lg:border-t-0 lg:border-l lg:border-rule lg:pl-10">
          {contacts.map((c, idx) => {
            const Icon = ICONS[c.kind];
            return (
              <li key={c.kind} className={`border-b border-rule ${idx === 0 ? "lg:border-t lg:border-rule" : ""}`}>
                <a
                  {...linkProps(c.href)}
                  className="group flex min-h-11 items-center gap-4 px-2 py-4 transition-colors duration-(--duration-fast) hover:bg-paper/65"
                >
                  <span className="flex size-9 shrink-0 items-center justify-center rounded-control border border-rule bg-paper text-ink-muted transition-colors duration-(--duration-fast) group-hover:border-pen group-hover:text-pen">
                    <Icon className="size-4" />
                  </span>
                  <span className="min-w-0 flex-1 motion-safe:transition-transform motion-safe:duration-(--duration-base) motion-safe:ease-out motion-safe:group-hover:translate-x-1">
                    <span className="block type-small text-ink-muted">{c.label}</span>
                    <span className="block truncate type-body text-pen underline underline-offset-3 group-hover:text-pen-hover">
                      {c.value}
                    </span>
                  </span>
                  <NewTabHint href={c.href} />
                </a>
              </li>
            );
          })}
        </ul>
      </address>
    </Section>
  );
}
