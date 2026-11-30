# รายงานการออกแบบและพัฒนา Search Interaction & Ambient Paper Decoration

> สาขา: `feat/search-and-ambient` (รวมจาก `feat/search-morph` [`4e1fd97`] และ `feat/ambient-paper` [`1f6aebd`] บนฐาน `main` [`4e41b42`] · Integration merge HEAD `9fe0bae`)  
> สรุปผลลัพธ์หลัก: **Mobile Lighthouse Performance `93`** (คงเดิมจาก baseline), **Desktop Performance `100`**, **Accessibility `100`**, **Best Practices `100`**, **SEO `100`**, **Mobile CLS `0`** (`< 0.1`), **Playwright smoke `115/115` ผ่านครบ**, **เพิ่ม external npm dependency `0` ตัว**, และ **ไม่แก้ `src/data.ts` / CV PDF hash ตรงเดิม 100%**

---

## 1. แรงบันดาลใจจากงานจริง (Research Takeaways)

รวบรวมจากงานออกแบบระบบปฏิสัมพันธ์ เอกสารมาตรฐานเว็บ และสิ่งพิมพ์เชิงวิศวกรรมในขั้น Research (`#5`) เพื่อต่อยอดแนวคิด **Living Atelier Monograph** โดยไม่ได้คัดลอกโค้ดหรือสินทรัพย์ของเว็บต้นทาง:

1. **High-Frequency Tools ต้อง Zero-Latency & ไม่หน่วงการพิมพ์** — [rauno.me/craft/interaction-design](https://rauno.me/craft/interaction-design), [emilkowal.ski/ui/great-animations](https://emilkowal.ski/ui/great-animations)  
   เมนูคำสั่งที่เรียกใช้บ่อย (`⌘K`, `/`) ต้องพร้อมรับโฟกัสและคีย์บอร์ดทันทีโดยไม่มีแอนิเมชันยืดเยื้อมาขวาง keystroke หรือการปิดแบบ synchronous (`dialog.close()` ก่อน `goTo()` / `navigate()`), และ scale ควรเริ่มใกล้ขนาดจริง (`<= 220ms`, `--ease-out`)
2. **Composable & Unstyled Command Primitive** — [cmdk.paco.me](https://cmdk.paco.me), [WAI-ARIA APG Combobox Pattern](https://www.w3.org/WAI/ARIA/apg/patterns/combobox/)  
   คง native `<dialog>` + ARIA `combobox`/`listbox` (`aria-activedescendant`), จัดการ IME (`isComposing`), คง `role="status"` live region ไว้ใน DOM ตลอดเวลาเพื่อประกาศจำนวนผลลัพธ์จริง และไฮไลต์ข้อความค้นหาด้วย `<mark class="bg-marker text-on-marker">`
3. **Typography, Hairline Depth & Muted Metadata Hierarchy** — [vercel.com/design/guidelines](https://vercel.com/design/guidelines)  
   แยกชั้นด้วย hairline border (`1px`), soft shadow และ shortcut/metadata pill สีอ่อนด้านขวา เพื่อให้สแกนคำสั่งและคีย์ลัดได้ทันทีในสไตล์บัตรดัชนี
4. **Native View Transitions API vs FLIP/WAAPI & Top-Layer Caveats** — [developer.chrome.com/docs/web-platform/view-transitions](https://developer.chrome.com/docs/web-platform/view-transitions)  
   `theme.ts` และ `route.ts` (`ProjectPage` `/projects/<id>`) ใช้ `startViewTransition` อยู่แล้ว การเปิด Search จึงเลือกใช้ **WAAPI (`dialog.animate`)** แทน `startViewTransition` เพื่อไม่ให้ชนกับ transition ของ Explore dialog และไม่ freeze หน้าก่อนเริ่มพิมพ์
5. **Off-Main-Thread Scroll Choreography ด้วย `animation-timeline: view()`** — [developer.chrome.com/docs/css-ui/scroll-driven-animations](https://developer.chrome.com/docs/css-ui/scroll-driven-animations), [MDN `animation-timeline`](https://developer.mozilla.org/en-US/docs/Web/CSS/animation-timeline)  
   ผูกการวาดเส้น (`stroke-dashoffset`) และการเลื่อนเบา ๆ (`translate3d`) บน compositor thread ผ่าน `@supports (animation-timeline: view())` และ `@media (prefers-reduced-motion: no-preference)` โดยไม่เพิ่ม JS listener ระหว่าง scroll
6. **Vector Line Drawing ด้วย `pathLength="1"` & `stroke-dasharray: 1 2`** — [tympanus.net/codrops/2013/12/30/svg-drawing-animation/](https://tympanus.net/codrops/2013/12/30/svg-drawing-animation/)  
   ใช้แพตเทิร์นเดียวกับ `heading-scribble` / `doodle` / `nav-scribble` ที่มีอยู่แล้วใน `src/index.css` เพื่อป้องกันปลายเส้นมนโผล่เป็นจุดขณะยังไม่เริ่มวาด
7. **Editorial Marginalia & High Data-Ink Ratio** — [edwardtufte.github.io/tufte-css/](https://edwardtufte.github.io/tufte-css/), [distill.pub](https://distill.pub)  
   ใช้พื้นที่ขอบกระดาษ (margin/gutter) เป็นเครื่องหมายบรรณาธิการที่เงียบและมีวินัย ห้ามใส่ตัวเลข แกน หรือกราฟปลอมมาลดความน่าเชื่อถือของหลักฐานจริงในงาน Data Science & ML

---

## 2. Concept ที่เสนอ & การตัดสินใจเลือก (`S1+` และ `A1+`)

### ก. Search Interaction (เปรียบเทียบ 3 แนวทาง)

| แนวทาง | กลไกหลัก | ข้อดี / ข้อจำกัด | ผลการพิจารณา |
|---|---|---|---|
| **S1: Adaptive FLIP / WAAPI Capsule-to-Palette Morph** *(เลือกใช้เป็น `S1+`)* | วัด `getBoundingClientRect()` ของปุ่มต้นทางก่อน `showModal()` แล้วเล่น WAAPI `translate3d` + `scale` + `opacity` (220ms เปิด / 180ms ปิด `--ease-out`) พร้อม fallback เป็น Index Card Pull (`translate3d(0, -10px, 0) scale(0.975)`) เมื่อกด `⌘K`, `/` หรือเปิดทับ Explore `<dialog data-project-page>` | มีที่มาทางสายตาทั้งตอน navbar โปร่ง, floating glass dock และปุ่มไอคอน 44px บนมือถือ; ไม่ชน `startViewTransition` ของ `ProjectPage`; พิมพ์ได้ทันที 0ms และปิดแบบ synchronous ก่อนนำทาง | **เลือกใช้ (`S1+`)** โดยผสาน micro-details ครบชุด (ไฮไลต์ `<mark>`, `/` shortcut, stagger เฉพาะตอนเปิด, `role="status"` live count, empty-state SVG + `Clear search`) |
| **S2: View Transitions API Sheet Morph** | ตั้ง `view-transition-name` บนปุ่ม Search แล้วเรียก `document.startViewTransition()` | เสี่ยง snapshot พังเมื่อปุ่มถูกบังใต้ top-layer `ProjectPage`, ชน `startViewTransition` ของ `route.ts` และมีช่วง async freeze 1–2 เฟรมก่อนพิมพ์ | ไม่เลือก |
| **S3: Index Card Pull (Pure Drawer)** | เปิด `<dialog>` พร้อม slide-scale จากด้านบนทุกบริบทโดยไม่วัดพิกัดปุ่ม | เสถียรทุก viewport แต่มิติการเชื่อมโยงกับการกดปุ่ม Search capsule บน navbar น้อยกว่า `S1` | ใช้เป็น **fallback อัตโนมัติ** ของ `S1+` สำหรับคีย์ลัดและ Explore dialog |

### ข. Ambient Background Decoration (เปรียบเทียบ 3 แนวทาง)

| แนวทาง | แนวคิดและองค์ประกอบ | ข้อดี / ข้อจำกัด | ผลการพิจารณา |
|---|---|---|---|
| **A1: Scroll-Drawn Atelier Marginalia** *(เลือกใช้เป็น `A1+`)* | Inline SVG เส้นร่างประจำบท `01`–`05` (`SectionAmbient.tsx`, สูงสุด 2 ชิ้น/บท บน `md+`/`xl` และมุมครอปจาง 1 จุดบนมือถือ) วาดตามการเลื่อนด้วย `animation-timeline: view()` (`ambient-draw` + `ambient-drift` ±10px) ใช้เฉพาะสี `stroke`, `margin`, `key` ไม่มีสี `marker` และไม่มีตัวเลข/แกนปลอม | ขยายภาษาภาพ `heading-scribble` / `doodle` เดิม, Zero JS, หลบจุดชนเดิมทั้งหมด (`Hero`, `Experience ✓`, `Skills watermark`, `Contact graph`, `BackToTop`), และกลมกลืนกับ `html[data-blueprint]` | **เลือกใช้ (`A1+`)** |
| **A2: Layered Stationery Parallax & Drafting Cutouts** | เลื่อนแผ่นกระดาษ `bg-surface-alt` / `archival-frame` บนแกน Y ตาม scroll | พื้นทึบอาจบังเส้นตาราง `html[data-blueprint]` และดูหนักเกินไปรอบการ์ด bento | ไม่เลือก |
| **A3: Tactile Paper Ink-Drop + Micro-Drafting Marks** | วงหมึกสี `pen` (`paper-ink-drop`) ตอบสนองการคลิกพื้นที่กระดาษว่างบน desktop | เฉพาะชิ้นส่วน `PaperInkDrop` ตอบโจทย์กติกา `pen = interactive` ได้ดีโดยไม่ชน `::selection` หรือการกดปุ่ม/การ์ด | **นำ `PaperInkDrop` มารวมเข้ากับ `A1+`** โดยจำกัด pool `<span>` 2 ตัวบน `(pointer: fine)` และไม่ลด motion |

### เหตุผลที่ไม่ได้แก้ไข `src/data.ts`

- ข้อความทั้งหมดที่เพิ่มเข้ามา (placeholder/hint ของ `CommandPalette`, ปุ่ม `Clear search`, ข้อความ `role="status"` จำนวนผลลัพธ์, และชิ้นส่วนตกแต่งไร้ข้อความใน `SectionAmbient`) เป็น **UI chrome และงานประกอบอินเทอร์เฟซ** ไม่ใช่ข้อมูลประวัติ การศึกษา โปรเจกต์ หรือตัวเลขผลงาน
- การคง `src/data.ts` ไว้เหมือนเดิมช่วยรักษาความถูกต้องของข้อมูล 100% (`npm run check:data` ผ่านครบ) และทำให้ `src/assets/Kulachart-Parnduangkeaw-CV.pdf` คง hash เดิมใน `src/assets/cv.sha256` (`npm run cv -- --check` ผ่านโดยไม่ต้องสร้าง PDF ใหม่)

---

## 3. รายการลูกเล่นใหม่ทั้งหมด & Fallback Matrix

| ฟีเจอร์ / Utility | ไฟล์ที่เกี่ยวข้อง | สิ่งที่ทำ | `prefers-reduced-motion: reduce` | Browser ที่ไม่รองรับ CSS feature |
|---|---|---|---|---|
| **Adaptive FLIP Morph & Index Card Pull** | `src/components/CommandPalette.tsx`, `src/components/Navbar.tsx`, `src/components/Footer.tsx`, `src/App.tsx` | วัด rect ปุ่มต้นทาง (เมื่อมองเห็นจริงและไม่ได้เปิดทับ Explore) แล้วเล่น WAAPI `translate3d`/`scale`/`opacity` (เปิด 220ms / ปิด 180ms); ปุ่มค้นหาจางด้วย `.search-capsule[data-palette-open]` | เปิด-ปิด `dialog.showModal()` / `dialog.close()` ทันที ไม่มี WAAPI animation; `.search-capsule[data-palette-open]` คง `opacity: 1` | ถ้าไม่มี `dialog.animate` (เช่น browser เก่า) fallback เป็น `showModal()` / `close()` ทันที |
| **`search-lens-icon`** | `src/components/Navbar.tsx`, `src/index.css` | ไอคอนแว่นขยายใน navbar เปลี่ยนเป็นสี `pen`, เอียง `-12deg` และขยาย `1.1` ตอนชี้/โฟกัส | ปิด `rotate` และ `scale` เหลือเฉพาะเปลี่ยนสี `color` ทันที | เบราว์เซอร์ที่ไม่รองรับ `@media (hover: hover)` แสดงเฉพาะสถานะ `:focus-visible` (หรือสีปกติบนจอสัมผัส) |
| **`/` Shortcut & Immediate Typing** | `src/App.tsx`, `src/components/CommandPalette.tsx` | กด `/` เปิด palette ได้ทั้งหน้าแรกและ Explore `/projects/<id>` (ยกเว้นเมื่อโฟกัสอยู่ใน `input/textarea/select/[contenteditable]` หรือมี `dialog[data-aux-dialog][open]`) พร้อม `caret-pen` | ทำงานเหมือนปกติทุกประการ (ไม่ผูกกับแอนิเมชัน) | มาตรฐาน DOM `KeyboardEvent.key === "/"` ใช้ได้ทุกเบราว์เซอร์ |
| **`<mark>` Highlight, Stagger & Match Pill** | `src/components/CommandPalette.tsx`, `src/index.css` | ไฮไลต์คำที่ค้นด้วย `<mark class="bg-marker text-on-marker">`, `.search-margin-rule` วาดเส้นแดงใต้หัวค้นหา (`grow-x`), `.search-item-in` ไหลขึ้น 8 รายการแรก (`18ms * --i`) เฉพาะตอนเปิด, ป้ายจำนวนผลลัพธ์ + `role="status"` live region | ปิด `animation` ของ `.search-margin-rule` และ `.search-item-in` ทันที; `<mark>`, ป้ายจำนวน และ `role="status"` แสดงครบ | ทำงานผ่าน CSS/DOM พื้นฐาน ใช้ได้ทุกเบราว์เซอร์ |
| **`search-empty-stroke` & `Clear search`** | `src/components/CommandPalette.tsx`, `src/index.css` | เมื่อไม่พบคำสั่ง วาด SVG สมุดโน้ต/แว่นขยาย (`4` paths, `pathLength="1"`) พร้อม `role="status"` และปุ่ม `Clear search` ที่ล้างค่าแล้วคืนโฟกัสให้ช่องกรอก | ปิด `animation` แสดงภาพวาดเส้นครบในสภาพนิ่ง | ใช้ `stroke-dasharray: 1 2` คู่ SVG มาตรฐาน แสดงเส้นครบทุกเบราว์เซอร์ |
| **`SectionAmbient` (`ambient-draw`, `ambient-drift`)** | `src/components/SectionAmbient.tsx`, `src/components/Section.tsx`, `src/index.css` | วางภาพร่าง SVG ประจำบท `01`–`05` (`projects`: pipeline + ปีกกา, `experience`: ตราประทับ + คู่เส้น ‖, `skills`: สัญลักษณ์หมวด + ห่วงหมึก, `education`: ฉากวงเวียน + มุมครอป, `contact`: ตราประทับคลื่น + มุมปากกา) สูงสุด 2 ชิ้น/บท + มุมครอปมือถือ 1 จุด | ปิด animation (`animation: none !important`), คง `stroke-dashoffset: 0` และ `transform: none` แสดงเส้นครบนิ่งทันที | นอก `@supports (animation-timeline: view())` (เช่น Firefox) ตั้ง `stroke-dashoffset: 0` ไว้เป็นค่าเริ่มต้น ภาพจึงแสดงครบสมบูรณ์ในสภาพนิ่ง; ซ่อนตอนพิมพ์ด้วย `print:hidden` |
| **`PaperInkDrop` (`paper-ink-drop`)** | `src/components/PaperInkDrop.tsx`, `src/App.tsx`, `src/index.css` | คลิกพื้นที่กระดาษว่างบน `(pointer: fine)` สร้างวงหมึกสี `pen` 1 รอบ (`480ms --ease-out`) ด้วย pool `<span>` 2 ตัว, ข้ามลิงก์/ปุ่ม/การ์ดและการลากคลุมข้อความ | `.paper-ink-drop { display: none !important; }` และ media query ใน JS ไม่ทำงาน | บนจอสัมผัส `(pointer: coarse)` และตอนพิมพ์ `display: none` และ JS ไม่ทำงาน |

---

## 4. ผล Lighthouse ก่อน/หลัง และผลการทดสอบ QA

### ตาราง Lighthouse Before (`#4`) vs After (`#13`) บน `http://127.0.0.1:4173`

| Preset | Metric | Before (`main` `4e41b42`) | After (`feat/search-and-ambient` `9fe0bae`) | เกณฑ์เป้าหมาย |
|---|---|---:|---:|---|
| **Mobile (default)** | Performance | `93` | **`93`** | `>= 90` (ผ่าน) |
| **Mobile (default)** | Accessibility | `100` | **`100`** | `>= 95` (ผ่าน 100) |
| **Mobile (default)** | Best Practices | `100` | **`100`** | ผ่าน |
| **Mobile (default)** | SEO | `100` | **`100`** | ผ่าน |
| **Mobile (default)** | LCP | `3.2 s` | **`3.2 s`** | คงเดิม |
| **Mobile (default)** | CLS | `0` | **`0`** | `< 0.1` (ผ่าน) |
| **Mobile (default)** | TBT | `50 ms` | **`60 ms`** | คงช่วงเดียวกัน |
| **Desktop (`--preset=desktop`)** | Performance | `100` | **`100`** | ผ่าน |
| **Desktop (`--preset=desktop`)** | Accessibility | `100` | **`100`** | ผ่าน |
| **Desktop (`--preset=desktop`)** | Best Practices | `100` | **`100`** | ผ่าน |
| **Desktop (`--preset=desktop`)** | SEO | `100` | **`100`** | ผ่าน |
| **Desktop (`--preset=desktop`)** | LCP | `0.7 s` | **`0.7 s`** | คงเดิม |
| **Desktop (`--preset=desktop`)** | CLS | `0.001` | **`0.001`** | `< 0.1` (ผ่าน) |
| **Desktop (`--preset=desktop`)** | TBT | `0 ms` | **`0 ms`** | คงเดิม |

### ผลการตรวจคุณภาพอัตโนมัติ & QA Checklist

- **`npm run check:release`**: ผ่านครบ (`eslint .`, `check:tokens`, `node --test` 3/3 + `check:data`, `cv -- --check`, `tsc -b`, `vite build`, `check:build` ครบ 11 URLs)
- **Playwright Smoke**:
  - Phase 4 QA (`#13`, `9fe0bae`): **`100/100`** ผ่านบน `mobile-light`, `mobile-dark`, `desktop-light`, `desktop-dark`, `webkit-mobile`
  - Phase 5 หลังเพิ่ม 3 เทสต์ใหม่ (`/` shortcut, `role="status"` + `<mark>` + `Clear search`, `SectionAmbient` `aria-hidden` + 0 overflow) ใน `tests/portfolio.spec.ts`: **`115/115`** ผ่านทั้งหมดบน 5 โปรไฟล์ข้างต้น
  - **หมายเหตุ Firefox (`firefox-desktop`)**: เครื่อง host ไม่มี Docker daemon เปิดอยู่ระหว่างตรวจ (`docker info` คืน non-zero) จึงให้ GitHub Actions `check` job บน `ubuntu-latest` เป็นตัวตรวจยืนยัน Firefox หลัง push
- **Interactive, Contrast & Regression QA (`#13`)**:
  - Console errors / warnings / pageerrors: **`0`** ตลอดทุก viewport (`320x568`, `375x812`, `768x1024`, `1440x900`, `1920x1080`)
  - Horizontal overflow (`scrollWidth <= innerWidth`): **`0`** ทุก viewport และทุกธีม
  - Search `<mark>` contrast: **`12.54:1`** (Light) และ **`10.09:1`** (Dark) — ผ่าน WCAG AA/AAA
  - Ambient collision check: ทุกบท (`projects`, `experience`, `skills`, `education`, `contact`) มี `<= 2` `.ambient-motif` (`aria-hidden="true"`, `pointer-events: none`), `0` bounding-box overlap, `data-blueprint` กลมกลืน, `PaperInkDrop` แยกคลิกว่างออกจากปุ่ม/ลิงก์ได้แม่น, และ `prefers-reduced-motion: reduce` แสดงผลนิ่ง (`animationName: "none"`, `strokeDashoffset: "0px"`)
  - Regression check: Navbar + scroll-spy, theme toggle, Projects filter + Showcase/Ledger, Skills Index/Graph + evidence, Experience lightbox, Explore `/projects/katang` (direct URL + reload + Back + Esc), Back-to-top, Copy email toast และ Download CV ผ่านครบ

---

## 5. Screenshot & GIF Before / After

### Before (`main` ที่ `4e41b42` — `design/search-ambient/before/`, 11 ไฟล์)

- Desktop Light (1440×900): [`./before/desktop-1440-light.png`](./before/desktop-1440-light.png), เต็มหน้า [`./before/desktop-1440-light-full.png`](./before/desktop-1440-light-full.png)
- Desktop Dark (1440×900): [`./before/desktop-1440-dark.png`](./before/desktop-1440-dark.png), เต็มหน้า [`./before/desktop-1440-dark-full.png`](./before/desktop-1440-dark-full.png)
- Wide Desktop (1920×1080 Light): [`./before/wide-1920-light.png`](./before/wide-1920-light.png)
- Tablet (768×1024 Light): [`./before/tablet-768-light.png`](./before/tablet-768-light.png)
- Mobile (375×812): Light [`./before/mobile-375-light.png`](./before/mobile-375-light.png), Dark [`./before/mobile-375-dark.png`](./before/mobile-375-dark.png)
- Search Open (1440×900): Light [`./before/search-open-1440-light.png`](./before/search-open-1440-light.png), Dark [`./before/search-open-1440-dark.png`](./before/search-open-1440-dark.png)
- Search Motion Before (GIF, 37 เฟรม): [`./before/search-before.gif`](./before/search-before.gif)

### After (`feat/search-and-ambient` ที่ `9fe0bae` — `design/search-ambient/after/`, 15 ไฟล์)

- Desktop Light (1440×900): [`./after/desktop-1440-light.png`](./after/desktop-1440-light.png), เต็มหน้า [`./after/desktop-1440-light-full.png`](./after/desktop-1440-light-full.png), Reduced Motion [`./after/desktop-1440-light-reduced.png`](./after/desktop-1440-light-reduced.png), Blueprint Grid [`./after/desktop-1440-blueprint.png`](./after/desktop-1440-blueprint.png)
- Desktop Dark (1440×900): [`./after/desktop-1440-dark.png`](./after/desktop-1440-dark.png), เต็มหน้า [`./after/desktop-1440-dark-full.png`](./after/desktop-1440-dark-full.png)
- Wide Desktop (1920×1080 Light): [`./after/wide-1920-light.png`](./after/wide-1920-light.png)
- Tablet (768×1024): Light [`./after/tablet-768-light.png`](./after/tablet-768-light.png), Dark [`./after/tablet-768-dark.png`](./after/tablet-768-dark.png)
- Mobile (375×812): Light [`./after/mobile-375-light.png`](./after/mobile-375-light.png), Dark [`./after/mobile-375-dark.png`](./after/mobile-375-dark.png)
- Search Open (1440×900): Light [`./after/search-open-1440-light.png`](./after/search-open-1440-light.png), Dark [`./after/search-open-1440-dark.png`](./after/search-open-1440-dark.png), Empty State [`./after/search-empty-1440-light.png`](./after/search-empty-1440-light.png)
- Search Motion After (GIF, 44 เฟรม — morph open, พิมพ์ `"pytorch"` พร้อม `<mark>`, ล้างค่า, Esc morph close): [`./after/search-after.gif`](./after/search-after.gif)

---

## 6. Merge Commit & คำสั่ง Revert (อัปเดตหลัง Phase 6)

- **Merge Commit บน `main`**: `<PENDING_PHASE_6_MERGE_COMMIT_HASH>` *(จะบันทึกหลัง merge `feat/search-and-ambient` เข้า `main` เมื่อเจ้าของอนุมัติ)*
- **คำสั่ง Revert หากต้องการย้อนกลับหลัง push `main`**:

```bash
git checkout main && git revert -m 1 <PENDING_PHASE_6_MERGE_COMMIT_HASH> && git push origin main
```

---

## 7. ไอเดียที่น่าทำต่อแต่ยังไม่ได้ทำ

1. **รัน Playwright `firefox-desktop` ใน Docker / GitHub Actions** ตามคำสั่งใน `AGENTS.md` เพื่อยืนยันพฤติกรรม fallback ของ `SectionAmbient` (`stroke-dashoffset: 0`) และ `CommandPalette` บน Firefox จริง
2. **จัดกลุ่มหมวดหมู่หรือ Recent Commands ใน `CommandPalette`** (เช่นจำคำสั่งล่าสุดใน `sessionStorage` หรือแถบ quick filter pill `Projects / Skills / Actions`) เพื่อช่วยให้คลิกหาคำสั่งยาว ๆ ได้เร็วขึ้นบนมือถือ
3. **ขยาย Empty State ของ `CommandPalette` ด้วยปุ่มคำสั่งแนะนำ (Quick Jump Chips)** เช่น `Projects`, `Download resume`, `Copy email` เผื่อกรณีพิมพ์ผิดแล้วยังไม่อยากพิมพ์ใหม่ทั้งหมด
4. **ตรวจ VoiceOver บน macOS/iOS จริง** กับ `role="status"` live region ของ `CommandPalette` เพื่อปรับจังหวะข้อความประกาศผลลัพธ์ให้กระชับที่สุด
