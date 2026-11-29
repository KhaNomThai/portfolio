# รายงานการออกแบบและปรับโฉม Portfolio — Redesign v2 (`Living Atelier Monograph`)

> สาขา: `redesign-v2` (สร้างจาก `main` ที่ `b034431` · HEAD ล่าสุด `098c7d8` — ยังไม่ merge และยังไม่ push)  
> สรุปผลลัพธ์หลัก: **Mobile Lighthouse Performance 93** (เพิ่มขึ้นจาก baseline 92), **Desktop Performance 100**, **Accessibility 100**, **Best Practices 100**, **SEO 100**, **CLS 0**, **Playwright smoke 100/100 ผ่านครบ**, **เพิ่ม dependency ภายนอก 0 ตัว**

---

## 1. Concept ที่เลือก & Creative Brief

### แนวคิด 3 แบบที่ประเมินในขั้น Creative Brief

| แนวคิด | ทิศทางภาพและปฏิสัมพันธ์ | จุดเด่น | เหตุผลที่เลือก / ไม่เลือก |
|---|---|---|---|
| **1. Living Atelier Monograph** *(เลือกใช้)* | กระดาษ archival cotton โทนอุ่น (`#f5f2eb`) คู่การ์ด alabaster (`#fdfcf9`), เส้น margin สีแดงชาด (`#c43038`), เลขบท `01`–`05` แบบ Newsreader monograph, โหมดมืด obsidian ลึก (`#070b14`) กับปากกาฟ้าไฟฟ้า (`#5dd0ff`) และแคนวาสกลุ่มดาว latent-space | ต่อยอดเอกลักษณ์ "สมุดบันทึกการทดลอง + Serif K." เดิมให้เป็นงานสิ่งพิมพ์สถาปัตยกรรม/วิศวกรรมร่วมสมัย อ่านง่ายใน 5–30 วินาที คงคอนทราสต์ AA และ ATS PDF 2 หน้าไว้ครบ | **เลือกใช้** เพราะเสริมความโดดเด่นแบบ editorial monograph และ interactive data canvas โดยไม่ทำลายความน่าเชื่อถือทางวิศวกรรมหรือภาระเรนเดอร์บนมือถือ |
| **2. Kinetic Neural Observatory** | พื้นหลังโทนมืดเข้มทั้งเว็บ เน้น shader / 3D particle เต็มหน้าจอและตัวอักษรแบบ HUD | ดูล้ำสมัยด้าน AI ทันทีใน 3 วินาทีแรก | **ไม่เลือก** เพราะโทนมืดล้วนและการ์ดทับพื้นหลังเคลื่อนไหวขัดกับจุดแข็งเดิมของสมุดบันทึกที่มีปากกาเน้นสีเหลือง (`<mark>`) และเสี่ยงดึง Mobile Lighthouse TBT/LCP ตกเกณฑ์ |
| **3. Swiss Poster Kinetic Grid** | ตารางสวิสเส้นหนาขาว-ดำ-แดงล้วน ตัวอักษร Display ยักษ์จัดวางแบบโปสเตอร์ | โครงสร้างเรขาคณิตคมชัดและสื่อสารลำดับชั้นข้อมูลดี | **ไม่เลือก** เพราะแข็งเกินไปสำหรับงาน Data Science & ML ที่ต้องการเล่าหลักฐานการทดลอง (LabFigure, Graph, Spotlight) และขาดความอบอุ่นของสมุดบันทึกเจ้าของ |

### เหตุผลการตัดสินใจเชิงออกแบบหลัก (Design Rationale)

- **Palette (`src/styles/tokens.css`)**:
  - **Light Mode**: เปลี่ยนพื้นหน้าเป็นกระดาษ archival cotton (`#f5f2eb`) คู่การ์ด alabaster (`#fdfcf9`) และถาดฝัง `surface-alt` (`#ece7dc`) เพื่อแยกชั้นความลึกอย่างนุ่มนวลโดยไม่ต้องพึ่งเงาหนัก; ใช้หมึก `#141b2b` และปากกาน้ำเงิน `#2343c4` ตรงกับโลโก้ `Serif K.` และปรับเส้น `margin` เป็นแดงชาด (`#c43038`) พร้อมเพิ่มสีเสริม `accent` (`#0f766e`) และรัศมีตกแต่ง `glow` / `glow-warm`
  - **Dark Mode**: ปรับเป็น obsidian ลึก 3 ระดับ (`#070b14` → `#0f1625` → `#162033`) คู่ปากกา `#5dd0ff`, อำพันอุ่น `#f5be41` และเส้นแดงอมชมพู `#ff6e7a` เพื่อรักษาคอนทราสต์ ≥ 4.5:1 สำหรับข้อความและ ≥ 3:1 สำหรับขอบ control (`--color-stroke: #687791`)
- **Typography Scale & Editorial Hierarchy (`src/styles/tokens.css`, `src/components/Section.tsx`)**:
  - เพิ่มขั้น `--text-84` (`5.25rem`) ใน `type-display` บนจอ `>= 80rem` และปรับ `type-headline` ขึ้นถึง `48px` (`--text-48`) บนจอ `xl` ขณะที่**คง `36px` บนมือถือ (`< 48rem`)** เพื่อให้นามสกุล `Parnduangkeaw` อยู่บรรทัดเดียวแม้ที่ความกว้าง `320px`
  - เพิ่ม `type-stat` (Newsreader tabular numbers สำหรับตัวเลข `Data scale`) และ `type-kicker` (IBM Plex Sans uppercase/tracked metadata)
  - อัปเกรด `Section.tsx` เป็นหัวบทแบบ monograph: เลขบท `01`–`05` ขนาด `type-display` ตัวเอียงสีแดงชาด (`text-margin`) พร้อมเส้นแบ่งบทกวาดยาว (`heading-scribble`) และจังหวะแนวตั้ง `py-16 md:py-24 xl:py-32`
- **Lazy 2D `NeuralManifoldCanvas` (`src/components/NeuralManifoldCanvas.tsx`, `src/sections/HeroSection.tsx`)**:
  - วาดกลุ่มดาวของสัญลักษณ์ `●`, `■`, `▲` บน HTML5 2D `<canvas aria-hidden="true">` แบบไร้ dependency ภายนอก อ่านตัวแปร CSS สดผ่าน `MutationObserver` เมื่อสลับธีม
  - **Scope เฉพาะจอ `lg+` (`min-width: 64rem`) และโหลดเมื่อ idle** (`requestIdleCallback` / `setTimeout 150ms`), จำกัดตำแหน่งโหนดไว้ฝั่งขวาของ hero (`nx >= 0.50`) เพื่อไม่ให้ชนหัวเรื่องบนมือถือ/แท็บเล็ตและไม่แย่ง main thread บนมือถือ, หยุด `rAF` เมื่อหลุดจอ (`IntersectionObserver`) หรือซ่อนแท็บ (`visibilitychange`), และวาดเฟรมนิ่งเพียงครั้งเดียวใต้ `prefers-reduced-motion: reduce`
- **Floating Frosted-Glass Navbar & Global Chrome (`src/components/Navbar.tsx`, `src/App.tsx`, `src/components/PointerAura.tsx`, `src/lib/useMagnetic.ts`)**:
  - `Navbar`: โปร่งใสเมื่ออยู่บนสุดและลอยตัวเป็นแถบกระจกฝ้า (`lg:rounded-panel bg-glass backdrop-blur-md shadow-elevated`) เมื่อเลื่อน พร้อมป้าย shortcut `PALETTE_SHORTCUT` (`⌘K` / `Ctrl K`)
  - เพิ่มแถบความคืบหน้า `scroll-progress-bar` ด้วย CSS `scroll(root)`, `PointerAura` แบบ GPU `translate3d` ที่หยุด `rAF` ทันทีเมื่อความเร็ว `< 0.05px`, และ `useMagnetic` (ดึงไม่เกิน `5px` เฉพาะ `pointer: fine`) บนปุ่มหลัก
- **Bento Showcase + `LabFigure` (`src/sections/ProjectsSection.tsx`, `src/components/ProjectParts.tsx`, `src/components/LabFigure.tsx`)**:
  - ยกระดับการ์ด flagship เป็นแผ่นเอกสาร `rounded-panel` (`shadow-elevated`, `card-tilt` ไล่สีขอบ `pen` → `margin`, `surface-sheen`), กรอบ `ProjectShot` ซูม `scale-103`, ป้าย `metric` และช่อง `Problem / Approach / Result` ที่คมชัด พร้อมมุมมอง `Ledger` ที่ใช้คอลัมน์ปี Newsreader italic และรักษาตัวกรอง/โฟกัสครบ
- **Bipartite `SkillsConnectionGraph` & Section อื่น ๆ (`SkillsSection.tsx`, `ExperienceSection.tsx`, `EducationSection.tsx`, `ContactSection.tsx`)**:
  - `Skills`: การ์ดหมวด `rounded-panel` พร้อม watermark สัญลักษณ์หมวดและแผง `Used in` ที่เลื่อนเปิดใต้แถว, ส่วนโหมด `Graph` เพิ่มเส้น Bezier เรืองแสงเชื่อมต่อทักษะ ↔ โปรเจกต์และแผงหลักฐานด้านล่าง
  - `Experience`, `Education`, `Contact`: การ์ด spotlight ของ Botnoi Group, polaroid `Fig. 01`–`Fig. 10` ใน `In the field`, การ์ดปริญญา SWU พร้อมรายวิชาบน `bg-surface-alt`, และการ์ดเชิญชวนติดต่อเต็มความกว้างพร้อมอีเมลขนาดใหญ่และ `useMagnetic`
- **Monograph Explore Dialog & 2-Page ATS CV / OG Sync (`ProjectPage.tsx`, `Footer.tsx`, `CommandPalette.tsx`, `scripts/build-cv.ts`, `scripts/build-og.ts`, `index.html`, `vite.config.ts`)**:
  - หน้า Explore (`<dialog data-project-page>`) ใช้แถบบน `bg-glass backdrop-blur-md` พร้อมตัวนับบท (`01 / 10`), ปุ่ม `useMagnetic`, ตัวสลับหน้าจอ, sticky `At a glance` ที่มี `dossier-progress`, การ์ด `Outcome` / `Pipeline` / `Decision & Why`, `Gallery` + `Lightbox`, และ `Previous / Next` พร้อมภาพตัวอย่าง
  - ซิงก์ชุดสีโหมดสว่างของ Living Atelier Monograph เข้าสู่ `public/og-image.png`, `index.html` (`theme-color`), `vite.config.ts` (preview bg `#f5f2eb`) และ `src/assets/Kulachart-Parnduangkeaw-CV.pdf` (คง A4 2 หน้าเป๊ะ, อ่านลำดับ ATS ได้สะอาดด้วย `pdftotext`)

---

## 2. Screenshot Before / After

ภาพทั้งหมดเก็บไว้ภายใต้ `design/redesign-v2/before/` (8 ไฟล์) และ `design/redesign-v2/after/` (15 ไฟล์):

### รายการไฟล์ Before (`main` ที่ `b034431`)

- Desktop Light (1440×900): [`./redesign-v2/before/desktop-light-1440.png`](./redesign-v2/before/desktop-light-1440.png) และแบบเต็มหน้า [`./redesign-v2/before/desktop-light-1440-full.png`](./redesign-v2/before/desktop-light-1440-full.png)
- Desktop Dark (1440×900): [`./redesign-v2/before/desktop-dark-1440.png`](./redesign-v2/before/desktop-dark-1440.png) และแบบเต็มหน้า [`./redesign-v2/before/desktop-dark-1440-full.png`](./redesign-v2/before/desktop-dark-1440-full.png)
- Mobile Light (375×812): [`./redesign-v2/before/mobile-light-375.png`](./redesign-v2/before/mobile-light-375.png) และแบบเต็มหน้า [`./redesign-v2/before/mobile-light-375-full.png`](./redesign-v2/before/mobile-light-375-full.png)
- Mobile Dark (375×812): [`./redesign-v2/before/mobile-dark-375.png`](./redesign-v2/before/mobile-dark-375.png) และแบบเต็มหน้า [`./redesign-v2/before/mobile-dark-375-full.png`](./redesign-v2/before/mobile-dark-375-full.png)

### รายการไฟล์ After (`redesign-v2` ที่ `098c7d8`)

- Desktop Light (1440×900): [`./redesign-v2/after/desktop-light-1440.png`](./redesign-v2/after/desktop-light-1440.png), เต็มหน้า [`./redesign-v2/after/desktop-light-1440-full.png`](./redesign-v2/after/desktop-light-1440-full.png), และ reduced motion [`./redesign-v2/after/desktop-light-1440-reduced.png`](./redesign-v2/after/desktop-light-1440-reduced.png)
- Desktop Dark (1440×900): [`./redesign-v2/after/desktop-dark-1440.png`](./redesign-v2/after/desktop-dark-1440.png), เต็มหน้า [`./redesign-v2/after/desktop-dark-1440-full.png`](./redesign-v2/after/desktop-dark-1440-full.png), และ reduced motion [`./redesign-v2/after/desktop-dark-1440-reduced.png`](./redesign-v2/after/desktop-dark-1440-reduced.png)
- Tablet (768×1024): Light [`./redesign-v2/after/tablet-light-768.png`](./redesign-v2/after/tablet-light-768.png) และ Dark [`./redesign-v2/after/tablet-dark-768.png`](./redesign-v2/after/tablet-dark-768.png)
- Mobile Light (375×812): [`./redesign-v2/after/mobile-light-375.png`](./redesign-v2/after/mobile-light-375.png) และเต็มหน้า [`./redesign-v2/after/mobile-light-375-full.png`](./redesign-v2/after/mobile-light-375-full.png)
- Mobile Dark (375×812): [`./redesign-v2/after/mobile-dark-375.png`](./redesign-v2/after/mobile-dark-375.png) และเต็มหน้า [`./redesign-v2/after/mobile-dark-375-full.png`](./redesign-v2/after/mobile-dark-375-full.png)
- Explore Monograph (`/projects/skin-cancer-screening`): Light [`./redesign-v2/after/explore-derma-light-1440.png`](./redesign-v2/after/explore-derma-light-1440.png) และ Dark [`./redesign-v2/after/explore-derma-dark-1440.png`](./redesign-v2/after/explore-derma-dark-1440.png)
- Skills Connection Graph (1440×900 Dark): [`./redesign-v2/after/skills-graph-dark-1440.png`](./redesign-v2/after/skills-graph-dark-1440.png)

### สรุปความเปลี่ยนแปลงเชิงภาพ

- **Desktop 1440px (Light & Dark)**: โทนพื้นจากกระดาษฟ้าเย็น `#f6f8fb` เปลี่ยนเป็นกระดาษ archival cotton `#f5f2eb` พร้อมแสงอุ่น `hero-aurora` (และ `#070b14` ในโหมดมืด); หัวเรื่อง `Kulachart Parnduangkeaw` ขยายขึ้นเป็น `84px`; คอลัมน์ขวาแสดงรูปติดเทปในกรอบ `archival-frame` เหนือการ์ด `DATA SCALE` (3 datasets ด้วย `type-stat`); แคนวาส `NeuralManifoldCanvas` วางกลุ่มโหนดและเส้นประไว้ฝั่งขวาอย่างพอดีไม่บังข้อความ; และทุก section ขึ้นต้นด้วยเลขบท `01`–`05` พร้อมเส้นแบ่งสีแดงชาดเต็มความกว้าง
- **Tablet 768px & Mobile 375px**: ตัด `NeuralManifoldCanvas` ออกจาก `< 64rem` ทำให้ข้อความใน hero, summary, ปุ่ม CTA และ proof links บนแท็บเล็ตและมือถือคมชัด ไม่มีเส้นหรือโหนดทับตัวอักษร และไม่มี horizontal overflow
- **Reduced Motion (`desktop-*-1440-reduced.png`)**: แสดงผลหน้าสุดท้ายครบทุกส่วนโดยไม่มีองค์ประกอบซ่อนค้าง วลี `<mark>` ถูกเน้นพร้อม `on-marker` ทันที และ `NeuralManifoldCanvas` วาดเฟรมนิ่งครั้งเดียวโดยไม่มีลูป `rAF`
- **Explore Dialog & Skills Graph**: หน้า Explore ของ Derma AI แสดงแถบบนกระจกฝ้าพร้อมตัวนับ `03 / 10`, เส้นแบ่งแดงชาด, ชิป metadata แบบกรอบ, และปุ่มสลับหน้าจอ; ส่วน Skills Graph ในโหมดมืดแสดงเส้น Bezier สีฟ้าไฟฟ้าส่องสว่างเชื่อม `PyTorch` → `Derma AI` เหนือพื้นหลังเส้นจางและ floating navbar ด้านบน

---

## 3. Lighthouse ก่อน/หลัง และขนาด Bundle ก่อน/หลัง

ทดสอบผ่าน Vite preview (`dist/` ที่ build จริง) ด้วย `npx --yes lighthouse`:

### คะแนน Lighthouse และ Core Web Vitals

| การทดสอบ | Metric | Before (`main` `b034431`) | รอบที่ 1 (`ba75f72`) | รอบที่ 2 (`e29726b`) | Final After (`098c7d8`) |
|---|---|---|---|---|---|
| **Mobile** | Performance | `92` | `71` *(fail)* | `89` | **`93`** (+1 เทียบ baseline) |
| **Mobile** | Accessibility | `100` | `100` | `100` | **`100`** |
| **Mobile** | Best Practices | `100` | `100` | `100` | **`100`** |
| **Mobile** | SEO | `100` | `100` | `100` | **`100`** |
| **Mobile** | LCP | `3.3 s` | `4.1 s` | `3.8 s` | **`3.2 s`** (เร็วกว่าเดิม 0.1 s) |
| **Mobile** | CLS | `0` | `0` | `0` | **`0`** |
| **Mobile** | TBT | `90 ms` | `640 ms` | `70 ms` | **`50 ms`** (ลดลง 44%) |
| **Desktop** | Performance | `100` | `100` | `100` | **`100`** |
| **Desktop** | Accessibility | `100` | `100` | `100` | **`100`** |
| **Desktop** | Best Practices | `100` | `100` | `100` | **`100`** |
| **Desktop** | SEO | `100` | `100` | `100` | **`100`** |
| **Desktop** | LCP | `0.6 s` | `0.8 s` | `0.8 s` | **`0.7 s`** |
| **Desktop** | CLS | `0.003` | `0.001` | `0.001` | **`0.001`** |
| **Desktop** | TBT | `0 ms` | `0 ms` | `0 ms` | **`0 ms`** |

**เส้นทางแก้ปัญหาประสิทธิภาพมือถือ (`71 → 89 → 93`)**:
1. **`71 → 89`** (`f19d669`, `e29726b`): ถอด SVG `<feTurbulence>` filter ออกจาก `.paper-grain` เพื่อตัดภาระ software rasterization บนมือถือ และจำกัด `NeuralManifoldCanvas` ให้โหลดเฉพาะจอ `lg+` เมื่อ idle (`TBT` ลดจาก `640 ms` เหลือ `70 ms`)
2. **`89 → 93`** (`098c7d8`): ถอด eager import `@fontsource-variable/newsreader/opsz-italic.css` ซึ่งบังคับโหลดไฟล์ `.woff2` เพิ่ม `147 KB` บนท่อ 4G จำลองพร้อมข้อความหลัก ทำให้ Mobile LCP ลดจาก `3.8 s` เหลือ **`3.2 s`** และ Mobile Performance ขึ้นเป็น **`93`**

### ขนาด Bundle ก่อน/หลัง (Vite production build)

| Chunk / Asset | Before (`main`) raw / gzip | Final After (`098c7d8`) raw / gzip | หมายเหตุ |
|---|---|---|---|
| `dist/index.html` | `5.90 kB` / `2.26 kB` | `5.90 kB` / `2.25 kB` | อัปเดตเพียง `theme-color` |
| `index-*.css` | `82.15 kB` / `15.62 kB` | `96.37 kB` / `17.56 kB` | +1.94 kB gzip สำหรับ token, type utilities, `scroll-progress-bar`, `archival-frame` และ layout ใหม่ |
| `index-*.js` | `437.07 kB` / `138.12 kB` | `449.28 kB` / `140.52 kB` | +2.40 kB gzip (`PointerAura`, `useMagnetic`, `Section`, layout ยกระดับ) |
| `motionFeatures-*.js` | `49.10 kB` / `18.84 kB` | `49.11 kB` / `18.84 kB` | แทบไม่เปลี่ยน (LazyMotion strict) |
| `skillLogos-*.js` | `30.92 kB` / `13.95 kB` | `30.92 kB` / `13.95 kB` | คงเดิม |
| `ProjectPage-*.js` | `16.92 kB` / `5.23 kB` | `18.72 kB` / `5.63 kB` | lazy-loaded เมื่อเปิดหน้า Explore เท่านั้น |
| `NeuralManifoldCanvas-*.js` | *ไม่มี* | `6.69 kB` / `2.98 kB` | lazy-loaded เฉพาะ desktop `lg+` เมื่อ idle |

### การตรวจคุณภาพอัตโนมัติในสภาพสุดท้าย (`098c7d8`)

- `npm run check:release`: ผ่านทั้งหมด (`eslint .`, `check:tokens`, `node --test` 3/3 + `check:data`, `cv --check`, `tsc -b`, `vite build`, `check:build` ครบ 11 URL)
- Playwright smoke (`mobile-light`, `mobile-dark`, `desktop-light`, `desktop-dark`, `webkit-mobile`): **100/100 ผ่าน** (Firefox Docker ข้ามเพราะไม่มี Docker daemon ในเครื่องระหว่างรอบตรวจ)
- Keyboard Navigation Audit: ตรวจ Tab ครบ 117 จุด, `Meta+K` เปิด/ปิด Command Palette, `Enter`/`Esc` เปิด/ปิด Explore Dialog พร้อมคืน focus ถูกต้อง

---

## 4. Library ที่เพิ่มเข้ามา

- **จำนวน external npm dependencies ที่เพิ่ม: `0`** (`package.json` ไม่มีการเพิ่ม runtime หรือ dev dependency ใด ๆ)
- แคนวาสพื้นหลัง `NeuralManifoldCanvas` (`src/components/NeuralManifoldCanvas.tsx`) พัฒนาด้วย HTML5 2D Canvas และ TypeScript ล้วน ขนาดเพียง **`6.69 kB` raw / `2.98 kB` gzipped** และแยกเป็น dynamic chunk ที่โหลดเฉพาะจอ desktop (`lg+`) หลัง idle
- การหลีกเลี่ยง library ขนาดใหญ่อย่าง `Three.js` หรือ `GSAP` ช่วยให้ entry bundle เพิ่มเพียง `2.40 kB` gzipped, ไม่เพิ่ม main-thread scripting time บนมือถือ (`TBT 50 ms`) และรักษา Mobile Lighthouse Performance ≥ 90 ไว้ได้

---

## 5. ข้อเสนอแนะสำหรับข้อความ/เนื้อหา (สำหรับเจ้าของพิจารณา)

*(ยังไม่ได้แก้ไข `src/data.ts` เพื่อรักษาความถูกต้องของข้อมูลและ CV — รายการด้านล่างเป็นข้อเสนอแนะสำหรับเจ้าของนำไปปรับเองถ้าต้องการ)*

1. **เติม Eyebrow / Tagline เหนือชื่อใน Hero (1 บรรทัดสั้น)**  
   เช่น `3rd-Year Computer Engineering · SWU` หรือ `ML Systems & Full-Stack Portfolio` เพื่อให้จังหวะสายตาก่อนถึงชื่อ `84px` ดูครบเหมือนหน้าปก monograph ยิ่งขึ้น
2. **เพิ่มตัวเลขผลลัพธ์เชิงปริมาณในรายการ Botnoi Group (หากพ้นข้อจำกัด NDA)**  
   ปัจจุบันหัวข้อ Experience ของ Botnoi Group ยังไม่มีตัวเลขใน `marks` (เช่น เปอร์เซ็นต์การลด error จาก baseline หรือจำนวนชุดข้อมูล/แดชบอร์ดที่ส่งมอบ) หากมีตัวเลขสาธารณะที่เปิดเผยได้ จะช่วยดึงสายตา recruiter ในการ์ด spotlight ได้ทันทีเช่นเดียวกับ `0.89 AUC-ROC` และ `Top 30`
3. **ปรับ micro-copy ปุ่มรองบน Hero ให้สื่อสารเจตนาชัดขึ้น**  
   เช่น เปลี่ยน `Explore` บนการ์ดหรือ `Download resume (PDF)` เป็น `Read case study` / `Download 2-page CV (PDF)` เพื่อให้ recruiter รู้ล่วงหน้าว่ากดแล้วจะเจอบทความเชิงลึกหรือ PDF 2 หน้า
4. **เพิ่มบทสรุป 1 บรรทัดใต้หัวข้อ `04 Education` และ `05 Contact`**  
   ตอนนี้ `Projects`, `Experience` และ `Skills` มี `intro` นำเรื่องแล้ว หากเติม `intro` สั้น ๆ ให้ `Education` (เช่น ภาพรวมความสนใจวิชา AI/Systems) และ `Contact` (เช่น ช่วงเวลาฝึกงานที่เปิดรับ) จะทำให้จังหวะหัวบท `01`–`05` สม่ำเสมอกันทั้งเล่ม

---

## 6. สิ่งที่อยากทำต่อในอนาคต

1. **รัน Playwright Firefox Docker smoke บน Linux CI (`ubuntu-latest` / container)** ตามคำสั่งใน `AGENTS.md` เพื่อยืนยันพฤติกรรม `@supports (animation-timeline: scroll())` และ View Transitions บน Firefox ก่อน merge เข้า `main`
2. **เพิ่มตัวเลื่อนเทียบข้อมูล (interactive threshold / sample scrubber)** ใน `LabFigure` ของ Derma AI หรือ Peak Electricity Alert เพื่อดู trade-off ระหว่าง Sensitivity และ Precision แบบโต้ตอบจากค่าจริงที่บันทึกไว้ใน repo
3. **เพิ่มแผนภาพสถาปัตยกรรม (system architecture SVG)** ในหน้า Explore (`ProjectPage.tsx`) ของโปรเจกต์ระบบ cloud/pipeline เช่น `WELLYNC` (Serverless AWS + Bedrock) และ `Smart Flood AI` (CCTV → Grounding DINO → Next.js) เพื่อยกระดับการสื่อสารเชิงระบบสำหรับบทบาท Full-Stack / ML Systems
4. **ตรวจ Visual Regression ระหว่าง `main` กับ `redesign-v2` บน Safari จริง / iOS Simulator** และตรวจ VoiceOver กับ `01`–`05` folio headers เพิ่มเติมก่อนสั่ง merge/deploy

---

## ประวัติ Commit บนสาขา `redesign-v2` (เทียบ `main` `b034431`)

```text
098c7d8 Drop eager Newsreader italic font import to improve mobile LCP
e29726b Scope hero neural canvas to idle desktop viewports
f19d669 Remove SVG feTurbulence grain filter to restore mobile performance
ba75f72 Redesign project explore monograph dialog and case study layout
75871dc Redesign footer colophon, command palette and floating controls
bce62ae Keep Experience figure labels single-line on polaroid frames
2666cc4 Redesign contact section with editorial invitation card
348ecdd Redesign education academic monograph and certification cards
bcab450 Redesign skills index panels and interactive connection graph
9774440 Redesign experience timeline and in-the-field photo gallery
b1a8c89 Redesign projects bento showcase, lab figures and ledger
dbdeabc Redesign hero with interactive latent manifold canvas
3441d8e Redesign navbar with floating glass bar and scroll progress
fa41717 Establish Living Atelier Monograph design system and tokens
```

---

## Cleanup & Release

> ตรวจสอบขั้นสุดท้ายบนสาขา `redesign-v2` หลังรอบขัดเกลาและแก้บั๊ก (`HEAD` ที่ `baa6e52` ก่อน commit รายงานนี้; rollback tag บน `main`: `pre-redesign-v2` ที่ `b034431`)

### 1. Bug ที่เจอและแก้ไปแล้ว

- **`src/components/Navbar.tsx` (`53acfc7`)**: เปลี่ยนแอนิเมชันแถบ nav ลอยจาก layout-animating `transition-[margin,...]` + `lg:mt-3` เป็น GPU-composited `lg:translate-y-3` + `transition-[translate,background-color,border-color,box-shadow,border-radius]`, แยก `ICON_BUTTON_BASE` เพื่อตัดคลาสรัศมีซ้ำ (`rounded-control`/`rounded-full`) บนปุ่มสลับธีม, และเพิ่ม cleanup ของ `logoClicks.current.timer` ใน `useEffect`
- **`src/components/SkillLogo.tsx` (`53acfc7`)**: ซิงก์ค่า `PAPER_LIGHT` (`#f5f2eb`) และ `PAPER_DARK` (`#070b14`) ให้ตรงกับ `--color-paper` ของ v2 ใน `src/styles/tokens.css` (เดิมยังค้างเป็นค่า v1 `#f6f8fb` / `#0b0f17`)
- **`src/components/NeuralManifoldCanvas.tsx` (`53acfc7`)**: ใช้ entry ล่าสุดของ `IntersectionObserver` (`entries.at(-1)`) สำหรับสถานะ visibility และกำหนด `canvas.width = 0; canvas.height = 0` ตอน unmount เพื่อคืนหน่วยความจำ GPU buffer ทันทีเมื่อย่อจอต่ำกว่า `lg`
- **`src/components/PointerAura.tsx` (`53acfc7`)**: เพิ่ม listener `visibilitychange` (`if (document.hidden) hide()`) ให้ซ่อน aura และหยุด `rAF` ทันทีเมื่อสลับแท็บโดยไม่รอแค่ `window.blur`
- **`src/components/ProjectPage.tsx` (`53acfc7`)**: แทนที่ type cast `e.target as Element` ใน `onKeyDown` ของ dialog ด้วย runtime guard `if (!(e.target instanceof Element)) return;`
- **`src/index.css` (`f6db1ad`)**: อัปเดตคอมเมนต์ค้างของชุด `.cluster-*` utilities จาก `HeroDecisionCanvas` เป็น `TrackClusterMini (HeroTrackLens)`

### 2. ไฟล์ / Component / Token / Dependency ที่ลบและตรวจยืนยัน

- **`src/lib/useMagnetic.ts` (`ab4cda3`)**: ถอดออกและแทนที่ด้วย GPU-composited `btn-sheen` + `dl-icon-slide` (ควบคู่ `btn-lift`) เพื่อไม่ให้ปุ่ม CTA หลักเลื่อนหนีเมาส์ขณะชี้กด
- **ผลตรวจ dead code / dead CSS / dependencies ทั้ง repo (`f6db1ad`)**: Grep ยืนยันครบทั้ง `src/`, `scripts/`, `index.html`, `vite.config.ts`, `tests/`, `DESIGN_SYSTEM.md`, `CLAUDE.md` และ `README.md` พบว่า **0 รายการค้างตาย**:
  - Exports, components, hooks, libs และ types ใน `src/` (รวม `cv*` exports ที่ `scripts/` เรียก) ถูกใช้งานครบ
  - `@utility` และ `@keyframes` ทั้งหมดใน `src/index.css` และ `src/styles/tokens.css` ถูกใช้งานจริง (`--gutter` และ `--text-72` คงไว้ใน `tokens.css` ในฐานะ token อ้างอิงของ Bringhurst scale และ `scripts/check-tokens.ts`)
  - `dependencies` และ `devDependencies` ใน `package.json` ใช้งานครบทุกตัว (เพิ่ม dependency ภายนอก `0` ตัว)
- **ไฟล์ใน `design/`**: คง `design/logo/` (`k-serif*.svg` 4 ไฟล์) และ `design/redesign-v2/` (`before/` และ `after/` ที่อัปเดตรอบ polish ใน `a2cf9e6`) ไว้ครบโดยไม่ได้ลบไฟล์ใด ๆ; ส่วนเนื้อหาหัวรายงานและตารางก่อนหน้านี้ใน `design/redesign-v2-report.md` อ้างอิง snapshot รอบ `098c7d8` ก่อนชุดขัดเกลา `ab4cda3`–`baa6e52`

### 3. ผลด่านก่อน Push (Phase 6) และคะแนน Lighthouse (`baa6e52`)

- **Release checks (`npm run check:release`)**: PASS
  - `npm run lint`: PASS (0 errors / 0 warnings)
  - `npm run check:tokens`: PASS
  - `npm run check:data`: PASS (`3/3` tests + mapping สื่อและ HTML ผ่าน)
  - `npm run cv -- --check`: PASS (hash ของ HTML และ `src/assets/Kulachart-Parnduangkeaw-CV.pdf` ตรงกัน)
  - `npm run build`: PASS (`tsc -b` + Vite 572 modules + `check:build` ครบ 11 URLs + `sitemap.xml` / `robots.txt` / `404.html`, 0 warnings ใหม่)
- **CV PDF & OG Verification (Phase 4)**: PASS
  - `pdftotext` ยืนยันลำดับ ATS อ่านเรียงคอลัมน์เดียวถูกต้อง วันที่อยู่บรรทัดเดียวกับหัวเรื่อง (`Page 1 of 2`, `Page 2 of 2`)
  - `pdffonts` ยืนยัน **0 Type3 fonts** (ฝังเฉพาะ CID TrueType: `IBMPlexSans-Regular`, `IBMPlexSans-SemiBold`, `Newsreader16pt16pt-Medium`, `Newsreader16pt16pt-MediumItalic`)
  - ตรวจภาพ `pdftoppm` ของ CV ทั้ง 2 หน้า A4 และ `public/og-image.png` แล้วตรงตาม light palette (`#f5f2eb` / `#141b2b` / `#2343c4` / `#f7dc52` / `#c43038`)
- **Playwright Smoke**: PASS **`100/100`** (`36.7s`) บน `mobile-light`, `mobile-dark`, `desktop-light`, `desktop-dark` และ `webkit-mobile` (รวมตรวจ E2E 10 explore pages, 404, reduced motion, canvas `rAF` pause, keyboard traversal และลิงก์ภายนอกครบ)
- **Lighthouse (`127.0.0.1:4194`)**: PASS
  - **Mobile**: Performance **`93`**, Accessibility **`100`**, Best Practices **`100`**, SEO **`100`** | LCP `3.2 s`, CLS `0`, TBT `60 ms`, FCP `0.9 s`, SI `0.9 s`
  - **Desktop**: Performance **`100`**, Accessibility **`100`**, Best Practices **`100`**, SEO **`100`** | LCP `0.7 s`, CLS `0.001`, TBT `0 ms`, FCP `0.3 s`, SI `0.3 s`
- **Security & Hygiene Audit (`git diff main...redesign-v2 --stat`)**: PASS (56 ไฟล์เปลี่ยนแปลง รวมถึงภาพใน `design/redesign-v2/`, ไม่มี `Picture/`, `.DS_Store`, `dist/`, `node_modules/`, `.env` หรือ secret หลุดเข้า git)

### 4. Docs ที่อัปเดต (`baa6e52`)

- [`DESIGN_SYSTEM.md`](../DESIGN_SYSTEM.md): ปรับแนวคิดเป็น **Living Atelier Monograph**, ตรวจและอัปเดตค่า contrast WCAG ตาม `src/styles/tokens.css`, ซิงก์ token/utility ของ v2 (`space-32`, `--hero-glow` 18%, `rounded-panel`, `shadow-elevated`, `paper-grain` radial `glow-warm`, `scroll-progress-bar`, `archival-frame`, `btn-sheen`, `dl-icon-slide`, `kbd-cap`, `NeuralManifoldCanvas`, `PointerAura`, floating `Navbar` `lg:translate-y-3`, `Section` `01`–`05`) และบันทึกเหตุผลด้านประสิทธิภาพ
- [`CLAUDE.md`](../CLAUDE.md): อัปเดตแนวทางจาก Lab Notebook เป็น **Living Atelier Monograph**, เพิ่มเอกสารของ `NeuralManifoldCanvas.tsx` และ `PointerAura.tsx` พร้อม guardrails ประสิทธิภาพและ UX ของ v2 (ห้าม `feTurbulence`, คง canvas เฉพาะ `lg+` idle, ห้าม import `opsz-italic.css` แบบ eager, ปุ่ม CTA ใช้ GPU ไม่เลื่อนหนีเมาส์) โดยคงกฎเดิมไว้ครบ
- [`README.md`](../README.md): อัปเดต Highlights, Tech stack (`HTML5 2D Canvas`, `0 added npm dependencies`) และ Project structure ให้ตรงกับสถานะปัจจุบัน

### 5. Merge Commit & คำสั่ง Revert

- **Merge Commit บน `main`**: `5c1a9a0747f6f8bd334a61da03953eaa03bc240f` (`5c1a9a0`, สร้างจาก `git merge --no-ff redesign-v2`; rollback tag ก่อน merge คือ `pre-redesign-v2` ที่ `b034431`)
- **คำสั่ง Revert หากต้องการย้อนกลับหลัง push `main`**:

```bash
# กรณีสร้าง commit ย้อนกลับอย่างปลอดภัยบน main (แนะนำ ไม่เขียน history ใหม่)
git checkout main && git revert -m 1 5c1a9a0747f6f8bd334a61da03953eaa03bc240f && git push origin main

# หรือดู diff / กู้ไฟล์จากสถานะก่อน redesign-v2 ผ่าน tag pre-redesign-v2
git diff pre-redesign-v2..main
```

### 6. สิ่งที่ยังค้างหรือควรทำต่อ

- **Firefox Desktop Smoke บน Linux CI**: รอบตรวจในเครื่องข้ามโปรไฟล์ `firefox-desktop` เนื่องจาก Docker daemon ไม่ได้เปิดทำงานบน host (ตาม `AGENTS.md` ให้ยืนยันผลผ่าน GitHub Actions `check` job บน `ubuntu-latest` หลัง push เข้า `main`)
- **รายการปรับปรุงเสริมในอนาคต**: เติม `intro` ใต้บท `04 Education` / `05 Contact`, เพิ่ม interactive threshold scrubber ใน `LabFigure`, เพิ่มแผนภาพสถาปัตยกรรมในหน้า Explore ของ `WELLYNC` / `Smart Flood AI` และตรวจ VoiceOver บน iOS/macOS จริงเพิ่มเติม (ดูรายละเอียดในหัวข้อ 5–6 ด้านบน)
