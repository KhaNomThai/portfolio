import MediaImage from "../components/MediaImage";
import Section from "../components/Section";
import { BadgeCheckIcon } from "../components/icons";
import { certifications, education, type Certification } from "../data";
import NewTabHint from "../components/NewTabHint";
import { linkProps } from "../lib/links";
import { PHOTO_SIZE, experienceMedia } from "../config/experienceMedia";
import { mediaSources } from "../lib/media";

/** แผงกระดาษแบบ Living Atelier Monograph: มุมโค้ง panel พื้น surface เงา elevated และขอบสว่าง surface-sheen */
const CARD = "surface-sheen rounded-panel border border-rule bg-surface p-6 shadow-elevated md:p-8";

/** การ์ดที่มีรูปสูงกว่าการ์ดอื่นมาก จึงอยู่คอลัมน์ขวาคนเดียว ส่วนปริญญากับการ์ดที่ไม่มีรูปซ้อนกันทางซ้าย ให้สองฝั่งสูงใกล้กัน */
export default function EducationSection() {
  return (
    <Section id="education">
      <div className="grid gap-6 lg:grid-cols-[minmax(0,1.5fr)_minmax(0,1fr)]">
        <div className="grid content-start gap-6">
          {education.map((it) => (
            <article key={it.id} className={`reveal relative overflow-hidden ${CARD}`}>
              {/* เส้นนำสายตาสีแดงชาด (vermilion) บนหัวบัตรปริญญา เพื่อแยกชั้นข้อมูลวิชาการหลัก */}
              <span aria-hidden="true" className="absolute inset-x-0 top-0 h-0.5 bg-margin" />
              <div className="flex flex-wrap items-baseline justify-between gap-x-4 gap-y-1 border-b border-margin pb-2.5">
                <h3 className="type-title text-ink">{it.degree}</h3>
                <p className="type-small tabular-nums text-ink-muted">{it.period}</p>
              </div>
              <p className="mt-3 type-body font-medium text-ink-muted">{it.school}</p>

              {it.coursework.length > 0 && (
                <>
                  <h4 className="mt-6 type-label text-ink-muted">Relevant coursework</h4>
                  <ul className="mt-2.5 flex flex-wrap gap-2">
                    {it.coursework.map((course) => (
                      <li key={course} className="rounded-tag border border-rule bg-surface-alt px-2.5 py-1 type-small text-ink">
                        {course}
                      </li>
                    ))}
                  </ul>
                </>
              )}
            </article>
          ))}
          {certifications.filter((c) => !experienceMedia[c.id]).map((cert) => (
            <CertCard key={cert.id} cert={cert} />
          ))}
        </div>
        {/* ไม่ใส่ content-start: การ์ดยืดสูงเท่าคอลัมน์ซ้าย ขอบล่างสองฝั่งจึงตรงกัน */}
        <div className="grid gap-6">
          {certifications.filter((c) => experienceMedia[c.id]).map((cert) => (
            <CertCard key={cert.id} cert={cert} />
          ))}
        </div>
      </div>
    </Section>
  );
}

function CertCard({ cert }: { cert: Certification }) {
  return (
    <article className={`reveal flex flex-col ${CARD}`}>
      <div className="flex items-baseline justify-between gap-4 border-b border-margin pb-2.5">
        <h3 className="type-title text-ink">{cert.title}</h3>
        <span className="shrink-0 type-caption tabular-nums text-ink-muted">{cert.year}</span>
      </div>
      <p className="mt-3 flex items-center gap-1.5 type-small text-ink-muted">
        <BadgeCheckIcon className={`size-4 shrink-0 ${cert.kind === "scholarship" ? "text-margin" : "text-ink-muted"}`} />
        {cert.kind === "scholarship" ? "Scholarship" : "Certification"}, {cert.issuer}
      </p>
      <p className="mt-3 type-body text-ink">{cert.desc}</p>
      {experienceMedia[cert.id]?.map((photo) => (
        // รูปอยู่ในกรอบแมตต์ (gallery mat) พื้น surface-alt: กินที่ที่เหลือเมื่อการ์ดถูกยืดให้ขอบล่างสองฝั่งตรงกัน
        <figure key={photo.file} className="mt-5 flex flex-1 flex-col rounded-card border border-rule bg-surface-alt/65 p-3">
          <MediaImage
            {...mediaSources("experience", cert.id, photo.file, PHOTO_SIZE.width)}
            sizes="(min-width: 64rem) 24rem, 90vw"
            alt={photo.alt}
            {...PHOTO_SIZE}
            loading="lazy"
            decoding="async"
            className="min-h-0 w-full flex-1 rounded-tag border border-rule object-cover shadow-elevated"
          />
          <figcaption className="mt-2.5 px-1 type-caption text-ink-muted">{photo.caption}</figcaption>
        </figure>
      ))}
      {cert.href && (
        <a
          {...linkProps(cert.href)}
          className="mt-4 inline-flex min-h-11 self-start items-center gap-1.5 type-label text-pen underline underline-offset-3 transition-colors duration-(--duration-fast) hover:text-pen-hover"
        >
          <BadgeCheckIcon className="size-4" />
          View certificate
          <NewTabHint href={cert.href} />
        </a>
      )}
    </article>
  );
}
