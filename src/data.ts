/**
 * เนื้อหาทั้งหมดของเว็บอยู่ไฟล์นี้ — แก้ข้อมูลที่นี่ที่เดียว ไม่ต้องแตะ component
 * CV PDF ก็ generate จากไฟล์นี้ (`npm run cv`) → เว็บกับ CV ตรงกันเสมอ
 * ใช้ type annotation (ไม่ใช้ `as`) เพื่อให้ TypeScript ฟ้องเมื่อลืม field ที่ required หรือพิมพ์ชื่อ field ผิด
 * ห้าม import asset ของ Vite ในไฟล์นี้ — สคริปต์ CV รันไฟล์นี้ด้วย Node ตรง ๆ
 */

export type Skill = { name: string };
export type SkillGroup = { title: string; skills: Skill[] };

export type ProjectLinkKind = "code" | "demo" | "notebook" | "certificate";
export type ProjectLink =
  | { kind: "demo"; href: string; label?: string; note?: string }
  | { kind: Exclude<ProjectLinkKind, "demo">; href: string; label?: never };

/**
 * กราฟและเครื่องมือจำลองขนาดกะทัดรัด (Interactive Lab Figure) บนเว็บ — ใช้ตัวเลขจริงจาก repo, notebook หรือคำบรรยายกราฟใน projectMedia.ts เท่านั้น
 * CV PDF ไม่อ่าน field นี้
 */
export type ProjectLabFigure =
  | {
      kind: "models";
      caption: string;
      models: { id: string; name: string; primaryLabel: string; primaryValue: string; secondaryLabel: string; secondaryValue: string; note: string }[];
    }
  | {
      kind: "benchmark";
      caption: string;
      recallLabel: string;
      precisionLabel: string;
      baselineRecall: number;
      baselinePrecision: number;
      models: { id: string; name: string; recall: number; precision: number; note: string }[];
    }
  | {
      kind: "dumbbell";
      caption: string;
      leftLegend: string;
      rightLegend: string;
      /** ช่วงแกน (%) ที่ขยายให้เห็นระยะห่าง check:data ตรวจว่าทุกค่าอยู่ในช่วงนี้ */
      scale: [number, number];
      rows: { label: string; student: number; model: number }[];
    }
  | {
      kind: "gauge";
      caption: string;
      wheelCm: number;
      warningCm: number;
      criticalCm: number;
      sampleCm: number;
      sampleLabel: string;
    }
  | {
      kind: "mst";
      caption: string;
      unit: string;
      nodes: { id: number; x: number; y: number }[];
      /** ลำดับที่ Prim เลือกเส้นคำนวณใน LabFigure จาก vertex แรกของ nodes ไม่เก็บไว้ที่นี่ (เขียนมือแล้วผิดได้) */
      edges: { from: number; to: number; weight: number }[];
    };

export type Project = {
  id: string;
  title: string;
  category: string;
  year?: string;
  /** บริบทของงาน เช่น วิชา/งานแข่ง/ขนาดทีม */
  context?: string;
  desc: string;
  /**
   * การ์ดแบบ problem → approach → result: ถ้าใส่ problem กับ approach การ์ดจะแสดงสามช่องนี้แทน desc
   * ไม่ใส่ (เช่นยังไม่มีข้อมูล) = การ์ดแสดง desc แทน — desc ยังต้องมีเสมอ เพราะ CV PDF ใช้
   */
  problem?: string;
  approach?: string;
  /** ผลลัพธ์ที่เป็นประโยค (ถ้ามี metric จะแสดง metric ที่ถูกขีดเน้นไว้ก่อน) */
  result?: string;
  /** ตัวเลขเด่น — ใส่เฉพาะค่าที่วัดได้จริงและอ้างอิงได้ใน repo */
  metric?: { value: string; label: string };
  /** วลีที่ขีดปากกาเน้นใน problem/approach/result (หรือ desc) — ผลลัพธ์หรือตัวเลข 1 จุดต่อการ์ด เพื่อให้สแกนเจอเร็ว */
  marks?: string[];
  /** เทคที่ชื่อตรงกับ skill → ปุ่ม skill ใช้กรองโปรเจกต์ได้ */
  tags: string[];
  /** บอกว่าใช้ tag นั้นทำอะไร อ้างจากโค้ด เอกสาร หรือ notebook ของโปรเจกต์ */
  skillEvidence?: Record<string, string>;
  /** ลิงก์ตามลำดับที่แสดงในหน้า explore ต้องมีอย่างน้อยหนึ่งลิงก์ */
  links: [ProjectLink, ...ProjectLink[]];
  /** กราฟหรือสเกลแบบโต้ตอบได้บนการ์ดและหน้า explore */
  labFigure?: ProjectLabFigure;
  /**
   * เนื้อหาเพิ่มของหน้า explore (/projects/<id>) ที่การ์ดไม่มีที่พอ: ทุกข้อต้องมีที่มาใน README/docs ของ repo หรือ notebook
   * ไม่ใส่ = หน้า explore แสดงแค่ข้อมูลเดียวกับการ์ด (รูปใหญ่ ลิงก์ทั้งหมด) CV ไม่อ่าน field นี้
   */
  explore?: {
    /** งานนี้คืออะไร ใครใช้ (ไม่ซ้ำ problem/approach ที่หน้าแสดงอยู่แล้ว) */
    overview: string;
    /** งานทีมเท่านั้น: สิ่งที่ทำเอง ห้ามเกินที่ desc/context/cvBullets บอก เพราะ README เล่างานของทั้งทีม */
    role?: string;
    features?: string[];
    /** เรียงตามลำดับที่ข้อมูลไหลจริง หน้าแสดงเป็นรายการมีเลข */
    howItWorks?: string[];
    /** ทางเลือกทางเทคนิคพร้อมเหตุผล ใส่เฉพาะที่แหล่งที่มาบอกเหตุผลไว้ */
    decisions?: string[];
  };
};
/**
 * field ที่ CV PDF ใช้อย่างเดียว เว็บไม่อ่าน: เขียนวิธีทำและผลลัพธ์ละเอียดกว่าการ์ดบนเว็บได้
 * ไม่ใส่ = CV ใช้ข้อความเดียวกับเว็บ (`desc` หรือ `bullets`) และไม่ไฮไลต์อะไร
 */
type CvFields = {
  cvBullets?: string[];
  /** วลีใน cvBullets (หรือ desc/bullets) ที่ CV ไฮไลต์: ผลลัพธ์ 1 จุดต่อรายการ ต้องพิมพ์ให้ตรงทุกตัวอักษร (check:data ตรวจ) */
  cvMarks?: string[];
  /** หมวดของโปรเจกต์ใน CV เช่น "AI · Web" แสดงเป็นข้อความเล็กท้ายบรรทัด meta ต้องเป็นข้อความ ATS จึงอ่านได้ */
  cvTrack?: string;
  /** บรรทัดเดียวของโปรเจกต์ในหัวข้อ "More projects" ของ CV ข้อเท็จจริงต้องมาจาก cvBullets ไม่ใส่ = ใช้ cvBullets ข้อแรก */
  cvShort?: string;
};
export type TimelineItem = {
  id: string;
  title: string;
  org: string;
  period: string;
  bullets: string[];
  /** วลีใน bullets ที่ขีดปากกาเน้น — 1 จุดต่อรายการ */
  marks?: string[];
  /** ลิงก์ใบรับรอง (เช่นใบรับรองการฝึกงาน) */
  href?: string;
};
export type Certification = {
  id: string;
  title: string;
  issuer: string;
  year: string;
  desc: string;
  href?: string;
  /** ไม่ใส่ = certification */
  kind?: "scholarship";
};
type EducationItem = {
  id: string;
  degree: string;
  school: string;
  period: string;
  coursework: string[];
};
type CvKeyResult = {
  value: string;
  label: string;
  /** พื้นเหลืองใน CV: ใส่เฉพาะผลลัพธ์ที่แข็งที่สุด ที่เหลือเป็นตัวหนา ถ้าเน้นทุกอันก็ไม่มีอะไรเด่น */
  mark?: true;
};
type CvSkillGroup = { title: string; items: string[] };
type Highlight = {
  value: string;
  label: string;
  /** false = แสดงตัวเลขนิ่ง ๆ: อันดับ (เช่น Top 30) นับขึ้นจาก 0 แล้วอ่านเหมือนคะแนน */
  countUp?: false;
  /** ขีดปากกาเน้นค่านี้ทั้งในแถบใต้ hero และรูป OG */
  mark?: true;
  /** เป้าหมายเมื่อคลิกจากแถบใต้ hero เพื่อกระโดดไปดูหลักฐานจริงบนหน้าเว็บ */
  target?: { section: string; itemId: string };
};
export type ContactKind = "linkedin" | "github" | "phone";
type ContactLink = { kind: ContactKind; label: string; value: string; href: string };

export const profile = {
  name: "Kulachart Parnduangkeaw",
  firstName: "Kulachart",
  lastName: "Parnduangkeaw",
  role: "Computer Engineering Student",
  school: "Srinakharinwirot University",
  focus: "Data Science & ML · Full-Stack",
  availability: "Open to Data, AI/ML & full-stack internships",
  /** แสดงแค่ระดับจังหวัด — ไม่เปิดเผยบ้านเลขที่บนเว็บสาธารณะ (รวมถึง CV PDF ที่ให้ดาวน์โหลดด้วย) */
  location: "Pathum Thani, Thailand",
  /** คำลายมือที่โผล่บนรูปใน hero ตอนชี้ (ตกแต่ง: screen reader อ่าน alt ของรูปแทน) ใช้แค่บนเว็บ */
  photoCaption: "That's me!",
  phone: "+66 80 091 2939",
  email: "kulachart@kulac.dev",
  github: "KhaNomThai",
  linkedin: "kulac",
  /** ต้องตรงกับ canonical / og:url ใน index.html */
  siteUrl: "https://kulac.dev",
  summary:
    "I build machine-learning systems and the full-stack apps around them, from a skin-cancer classifier built on the 25,331-image ISIC 2019 dataset to a flood-monitoring command-center prototype that estimates water depth from CCTV footage. In 2026 I was a Data Science Intern at Botnoi Group, and my teams reached the top 30 at the KBTG KAMPUS Hackathon and the top 24 at the NTT DATA Digital Innovation Challenge.",
  seoDescription: "Portfolio of Kulachart Parnduangkeaw, a Computer Engineering student at Srinakharinwirot University building machine-learning systems and the full-stack apps around them. 2026 Data Science Intern at Botnoi Group.",
  socialDescription: "Computer Engineering student building machine-learning systems and the full-stack apps around them. 2026 Data Science Intern at Botnoi Group.",
  mobileSummary: "I build machine-learning models and the full-stack apps that put them to work.",
  /**
   * วลีใน summary ที่ hero ขีดด้วยปากกาเน้น (หลักฐานที่ recruiter ควรเห็นก่อน) ไม่เกิน 2 วลีต่อจอ
   * ต้องพิมพ์ให้ตรงกับข้อความใน summary ทุกตัวอักษร — ใช้แค่บนเว็บ CV ไม่ได้ใช้
   */
  summaryMarks: ["top 30 at the KBTG KAMPUS Hackathon", "top 24 at the NTT DATA Digital Innovation Challenge"],
};

export const cvProfile = {
  /** บรรทัดใต้ชื่อใน CV: เป็นรายการสาย ATS จึงได้ keyword ครบ ไม่ใช้ role/focus เพราะสองค่านั้นอยู่ในรูป OG ด้วย */
  cvHeadline: "Machine Learning & Data Science · Full-Stack Web & Mobile · Computer Engineering, SWU",
  /** CV ไม่ใช้สรรพนาม "I" ตามธรรมเนียมเรซูเม่ ทุกข้อเท็จจริงต้องมีที่มาใน projects/work/leadership */
  cvSummary:
    "Computer Engineering student at SWU (expected 2028) and 2026 Data Science Intern at Botnoi Group who builds ML systems end to end, from model to app. Seeking an AI/ML, Data Science or full-stack internship.",
};

/** บรรทัด Key results ใต้ชื่อใน CV: หลักฐานที่ recruiter ควรเห็นในไม่กี่วินาที ทุกค่าต้องมีที่มาใน projects ด้านล่าง */
export const cvKeyResults: CvKeyResult[] = [
  // บทบาท (Data Science Intern, Student Leader) อยู่ใน Experience/Leadership ใต้บรรทัดนี้ทันที จึงไม่ซ้ำที่นี่
  { value: "Top 30", label: "KBTG KAMPUS Hackathon 2026", mark: true },
  { value: "Top 24", label: "NTT DATA Digital Innovation Challenge 2026", mark: true },
  { value: "0.89 AUC-ROC", label: "skin-cancer classifier, 2026" },
  { value: "~300 runners", label: "SWU Run web app, 2026" },
];

/** เกียรติบัตรนิสิตจิตอาสาของคณะวิศวกรรมศาสตร์ มศว: ใช้ทั้งปุ่มของ Student Leader บนเว็บและบรรทัด Honors ใน CV */
const volunteerCertificateUrl = "https://drive.google.com/file/d/1LdrbqKMS7XL6Z3GWTb6Caz3WysTndPC9/view?usp=sharing";
/** เกียรติบัตร NTT DATA ระบุ "one of the Top 24 Teams": ใช้ทั้งปุ่ม Certificate ของ WELLYNC บนเว็บและบรรทัด Honors ใน CV */
const nttCertificateUrl = "https://drive.google.com/file/d/1tZtZKDEQV2xPO1FE2Gae2IK5WauhlLtY/view?usp=sharing";
/**
 * ใบเซอร์ KBTG ใช้ทั้งปุ่ม Certificate ของ KaTang บนเว็บและบรรทัด Honors ใน CV: แก้ที่นี่ที่เดียว
 * หน้าใบเขียนว่า participation แต่ออกให้เฉพาะ 30 ทีมที่เข้ารอบ (เจ้าของยืนยัน 24 พ.ย. 2026) จึงเป็นหลักฐานของ Top 30 ได้
 */
const kbtgCertificateUrl = "https://drive.google.com/file/d/1_93IYZy9KmuzqPNg7Yx0ouo7hRR3b6MF/view?usp=sharing";

/** หัวข้อ Honors ใน CV 2 หน้า (certifications ต่อท้ายให้เอง): ผลงานแข่งหรือเกียรติบัตรที่มีหลักฐานเท่านั้น ใส่ href = บรรทัดนั้นกดไปดูหลักฐานได้ */
export const cvHonors: { text: string; href?: string }[] = [
  { text: "Top 30, KBTG KAMPUS Hackathon 2026 (KaTang Cash-flow Co-pilot)", href: kbtgCertificateUrl },
  { text: "Top 24, NTT DATA Digital Innovation Challenge 2026 (WELLYNC)", href: nttCertificateUrl },
  { text: "Volunteer Service Recognition, Faculty of Engineering, SWU (2026)", href: volunteerCertificateUrl },
];

/**
 * Skills ใน CV แยกจาก skillGroups: บนเว็บตัวเลขข้าง skill คือจำนวนโปรเจกต์ที่ใช้ จึงเพิ่มชื่อลงไปเฉย ๆ ไม่ได้
 * ใส่เฉพาะเครื่องมือที่มีใน tags หรือ bullets ของโปรเจกต์/งานจริง หรือที่เจ้าของยืนยันว่าใช้ในวิชาเรียนหรือตอนฝึกงาน
 */
export const cvSkills: CvSkillGroup[] = [
  {
    title: "AI/ML",
    items: [
      "Machine Learning",
      "Deep Learning",
      "Computer Vision",
      "Generative AI",
      "PyTorch",
      "scikit-learn",
      "XGBoost",
      "OpenCV",
      "Grounding DINO",
      "ONNX Runtime",
      "Amazon Bedrock (LLM agents, tool calling)",
    ],
  },
  {
    title: "Methods",
    items: ["Demand forecasting", "time-series forecasting", "transfer learning", "time-based validation", "threshold tuning", "Monte Carlo simulation", "MLOps"],
  },
  // Java, C/C++, SQL, NumPy: เจ้าของยืนยัน (13 พ.ย. 2026) ว่าเรียนในหลักสูตร บางตัวใช้ตอนฝึกงาน มีอยู่ใน skillGroups ของเว็บแล้ว
  { title: "Programming", items: ["Python", "SQL (MySQL)", "Java", "C/C++"] },
  { title: "Data", items: ["NumPy", "Pandas", "Data Analysis", "Data Visualization", "Matplotlib", "Seaborn", "Google Sheets", "Google Colab (Jupyter notebooks)"] },
  { title: "Web", items: ["React", "Next.js", "TypeScript", "JavaScript", "Tailwind CSS", "HTML/CSS", "Vite", "Framer Motion"] },
  { title: "Mobile", items: ["React Native", "Expo"] },
  {
    title: "Backend & cloud",
    items: ["FastAPI", "AWS (Lambda, API Gateway, DynamoDB, Cognito)", "Firebase", "Google Apps Script", "Google Cloud"],
  },
  { title: "Tools", items: ["Git", "GitHub Actions", "Vercel", "Hugging Face Spaces"] },
  // ระดับจากเจ้าของ (12 พ.ย. 2026)
  { title: "Languages", items: ["Thai (native)", "English (intermediate)"] },
];

export const githubUrl = `https://github.com/${profile.github}`;
export const linkedinUrl = `https://www.linkedin.com/in/${profile.linkedin}`;
export const repoUrl = `${githubUrl}/portfolio`;

/** บรรทัดนำใต้หัว section (ใช้แค่บนเว็บ) — section ที่ไม่มีในนี้แสดงแค่หัวข้อ */
export const sectionIntros = {
  projects: "Machine learning, computer vision, data analysis and full-stack work — from course projects to hackathons and real events.",
  skills: "The number shows how many of my projects use a skill. Select a linked skill to see those projects.",
  contact: "I'm open to Data Science, AI/ML engineering and full-stack internship opportunities. Email is the fastest way to reach me.",
};

/** ช่องทางติดต่อนอกจากอีเมล (อีเมลมีปุ่มใหญ่ของตัวเองใน Contact) */
export const contacts: ContactLink[] = [
  // ข้อความที่แสดงต้องเป็น slug เต็ม: คนที่อ่านจาก CV ที่พิมพ์ออกมาจะพิมพ์ตามนี้ ถ้าตัดท้ายออกจะไปไม่ถึงโปรไฟล์
  { kind: "linkedin", label: "LinkedIn", value: `in/${profile.linkedin}`, href: linkedinUrl },
  { kind: "github", label: "GitHub", value: `@${profile.github}`, href: githubUrl },
  { kind: "phone", label: "Phone", value: profile.phone, href: `tel:${profile.phone.replace(/\s+/g, "")}` },
];

/** เรียงตามหมวดใน src/config/skillFamilies.ts: ML / DL → Data → Full-stack → Languages → Tools (ชื่อกลุ่มตรงกับ legend บนเว็บ) */
export const skillGroups: SkillGroup[] = [
  {
    title: "ML / DL",
    skills: [
      { name: "PyTorch" },
      { name: "scikit-learn" },
      { name: "XGBoost" },
      { name: "OpenCV" },
      { name: "Machine Learning" },
      { name: "Deep Learning" },
      { name: "Computer Vision" },
    ],
  },
  {
    title: "Data",
    skills: [{ name: "Pandas" }, { name: "NumPy" }, { name: "Matplotlib" }, { name: "Seaborn" }],
  },
  {
    title: "Full-stack",
    skills: [
      { name: "React" },
      { name: "React Native" },
      { name: "Tailwind CSS" },
      { name: "HTML" },
      { name: "CSS" },
      { name: "Node.js" },
      { name: "Firebase" },
      { name: "MySQL" },
      { name: "AWS" },
      { name: "Google Cloud" },
    ],
  },
  {
    title: "Languages",
    skills: [{ name: "Python" }, { name: "TypeScript" }, { name: "JavaScript" }, { name: "Java" }, { name: "C/C++" }],
  },
  {
    title: "Tools",
    skills: [{ name: "Git" }, { name: "Figma" }, { name: "Unity" }],
  },
];

/** เรียงจากผลงานที่แข็งที่สุดก่อน — recruiter มักอ่านแค่ 2–3 อันแรก. ข้อมูลอ้างอิงจาก README ของแต่ละ repo */
export const projects: Project[] = [
  {
    id: "katang",
    title: "KaTang Cash-flow Co-pilot",
    category: "FinTech",
    year: "2026",
    context: "KBTG KAMPUS Hackathon 2026 · Team of 3 · Data science",
    desc: "Banking-app feature for first jobbers with variable income that suggests a safe daily spending limit and offers to save part of it first. Built the gradient-boosting spending forecast and Monte Carlo prototype behind it on simulated data. Pitched in the top-30 round.",
    problem: "First jobbers with freelance or side-gig income can't tell how much is safe to spend before the next payment arrives.",
    approach: "Python prototype on simulated data: a gradient-boosting forecast of daily spending and a Monte Carlo of 4,000 thirty-day cash-flow paths find the highest safe daily budget. The separate Next.js demo uses fixture numbers to explain a limit from reserved bills, expected income and a late-payment buffer, and offers to save part of it into a chosen Pocket.",
    result: "Selected to pitch in the top-30 round.",
    marks: ["top-30 round"],
    // explore: จาก README/docs ของ repo (โปรเจกต์ notebook: จาก Colab ของเจ้าของ) ร่างแล้วตรวจทีละข้อกับแหล่งที่มา
    explore: {
      overview: "KaTang is a non-official banking-app concept for first jobbers whose income comes from freelance work or side gigs. Its browser-only Next.js demo runs on fixture numbers with no AI API, banking API or database, and no money moves. A separate Python prototype runs the ML forecast and Monte Carlo on simulated data only.",
      role: "Built the gradient-boosting spending forecast and Monte Carlo prototype behind the safe daily spending limit, on simulated data (data science role in a team of 3).",
      features: [
        "The phone home has two swipe cards: a financial overview and a save-first card that offers part of today's limit to a chosen Pocket.",
        "Choosing not to save moves no money, keeps the full limit spendable, and can be changed later the same day.",
        "An Account Summary explains where today's limit comes from and shows a 30-day timeline, including a buffer for late wages.",
        "A Customize screen lets users correct the income day, mark extra income as certain or maybe, confirm guessed bills and preview the new limit.",
        "Pending income is never counted as cash, and in the demo a bill the system guessed counts only after the user confirms it.",
      ],
      howItWorks: [
        "Simulated transactions cover salaried, freelance and side-gig users; recurring bills are three or more similar payments to one payee about a month apart.",
        "A HistGradientBoostingRegressor predicts daily spending relative to the user's normal level from calendar, days-since-income and balance features; residuals set daily uncertainty.",
        "An income-timing model learns how late each payer usually pays, blended with a bank-wide average that new payers use until they have history.",
        "Monte Carlo simulates 4,000 thirty-day cash-flow paths and finds, for each path, the highest daily budget that never goes negative.",
        "The shown budget is capped at the forecast normal spending, so it drops only when money is at risk and any gap becomes a saving offer.",
      ],
      decisions: [
        "The budget is capped at forecast normal spending because without the cap the system recommended far more than usual, using up lump-sum income due within 30 days.",
        "The web demo uses a simple fixture formula instead of the trained models to explain where the limit comes from and how edits change it.",
        "After a save or plan edit the demo shows that risk needs reassessment, so the old percentage never looks like a fresh calculation.",
      ],
    },
    tags: ["Python", "scikit-learn", "Pandas", "Machine Learning", "Next.js", "TypeScript"],
    skillEvidence: {
      Python: "Ran the spending forecast and Monte Carlo cash-flow simulation in a separate Python prototype using simulated data.",
      "scikit-learn": "Used HistGradientBoostingRegressor to forecast daily spending relative to each user's usual level.",
      "Machine Learning": "Forecast daily spending from calendar, days-since-income and balance features to inform the safe spending limit.",
    },
    links: [
      {
        kind: "demo", href: "https://kkatang.vercel.app/", label: "Demo with sample budgets",
        note: "The browser demo moves no money. The spending forecast and Monte Carlo simulation run in a separate Python prototype.",
      },
      { kind: "code", href: "https://github.com/Panupong-xD/KBTG-Hackathon" },
      { kind: "certificate", href: kbtgCertificateUrl },
    ],
  },
  {
    id: "wellync",
    title: "WELLYNC",
    category: "Healthcare · GenAI",
    year: "2026",
    context: "NTT DATA Digital Innovation Challenge 2026 · Team of 3 · Web & LLM dev",
    desc: "Chronic-care prototype on AWS that keeps patients, caregivers and doctors on one shared, consent-checked record. Built the web app and a Bedrock agent that picks role-scoped tools to answer questions and draft care plans for doctors to review. Reached the top 24 teams.",
    problem: "Patients log health data in scattered places, caregivers have to piece it together, and doctors lose context between follow-ups.",
    approach: "One shared record with consent checks for all three roles, a Bedrock agent that drafts requests and care plans for people to confirm, and Nova Lite meal-photo analysis; serverless AWS stack with API Gateway, Lambda, Cognito and DynamoDB.",
    result: "Reached the top 24 teams.",
    marks: ["top 24 teams"],
    // explore: จาก README/docs ของ repo (โปรเจกต์ notebook: จาก Colab ของเจ้าของ) ร่างแล้วตรวจทีละข้อกับแหล่งที่มา
    explore: {
      overview: "WELLYNC is a chronic-care prototype from the NTT DATA Digital Innovation Challenge 2026 where patients, caregivers and doctors work on the same follow-up cases. Its AWS mode uses Cognito, API Gateway, Lambda, DynamoDB and private S3, and the Amazon Bedrock AI features are optional and off by default. It is a competition prototype, not a system for clinical decisions. The organizer's AWS account has since been closed, so the live demo answers with rules and sample data in the browser instead of Bedrock and leaves out meal history and follow-up cases; the AWS and Bedrock code is kept in the repo.",
      role: "Web & LLM dev in a team of 3: built the web app and a Bedrock agent that picks role-scoped tools to answer questions and draft care plans for doctors to review.",
      features: [
        "Patients can analyze a meal photo or a menu name, then check the name and portion before the meal is saved to their history.",
        "Caregivers add notes to a follow-up case and can forward it to the patient's doctor only after the patient has given consent.",
        "Doctors review the evidence and publish care plans themselves, and published plans feed into later context reads and patient and caregiver pages.",
        "Chat answers and doctor drafts show the data sources sent to the model and the tools the agent actually used.",
        "A demo mode runs on synthetic data in the browser with simulated, rule-based AI, for trying out the UI without AWS or a model.",
      ],
      howItWorks: [
        "Users sign in through Cognito with email OTP and PKCE, and API Gateway sends requests that need a JWT to the backend Lambda.",
        "For each agent request, the backend checks identity, role, patient assignment and consent, then picks recent context such as reviewed plans, preferences and summaries.",
        "A Bedrock model chooses from role-specific read and draft tools, with at most two model calls and three tool runs per chat request.",
        "Draft tools only fill a confirmation card, and the record is saved only after a person confirms through a separate role-scoped API.",
        "Meals, daily summaries, follow-up cases and quotas are stored in DynamoDB, and meal photos are sent to Nova Lite in a single image-analysis call.",
      ],
      decisions: [
        "Uses only native Bedrock foundation models with no Marketplace subscriptions or external model APIs, because the competition rules required native AWS services.",
        "Kept the stack serverless and on-demand with a bounded agent and no GPU, EC2, RDS or vector store, to fit the competition budget.",
        "Uses S3 and DynamoDB managed encryption instead of customer-managed KMS keys to reduce cost and key management in the prototype.",
      ],
    },
    tags: ["Next.js", "TypeScript", "Tailwind CSS", "AWS", "Amazon Bedrock", "Generative AI"],
    skillEvidence: {
      AWS: "Used Cognito for sign-in and API Gateway to route authenticated requests to the backend Lambda in the AWS prototype.",
      "Next.js": "Built the web app where patients, caregivers and doctors share one consent-checked record.",
    },
    links: [
      {
        kind: "demo", href: "https://ntt-data-zeta.vercel.app", label: "Demo with rule-based responses",
        note: "The browser demo uses synthetic patient data. The repository includes the AWS backend and the Amazon Bedrock agent.",
      },
      { kind: "code", href: "https://github.com/Panupong-xD/NTT-Data" },
      { kind: "certificate", href: nttCertificateUrl },
    ],
  },
  {
    id: "skin-cancer-screening",
    title: "Derma AI: Skin Cancer Screening",
    category: "Deep Learning",
    year: "2026",
    context: "CPE310 Healthcare AI · Solo project",
    desc: "8-class skin-lesion classifier trained on 18,093 of the 25,331 ISIC 2019 images. ResNet50 led the three models with 0.89 AUC-ROC for cancer screening and 88.7% top-2 accuracy. All three run in the browser with ONNX Runtime Web, so images never leave the device.",
    problem: "Screen skin lesions for cancer across 8 classes using the 25,331-image ISIC 2019 dataset.",
    approach: "Split ISIC 2019 by lesion and trained ResNet50, EfficientNet-B3 and DenseNet121 on 18,093 images with class-weighted loss. Exported all three to ONNX so images stay on the device.",
    // ResNet50 (เว็บกับ CV เล่าโมเดลเดียวกัน): AUC 0.8854, top-2 88.70%, sensitivity 88.08%, specificity 67.96% ที่ threshold 0.1849 จากหัวข้อ 8 ของ README
    result: "88.7% top-2 accuracy; at its tuned threshold ResNet50 reached 88% sensitivity and 68% specificity for the malignant or pre-cancer group on the held-out ISIC test set.",
    metric: { value: "0.89", label: "AUC-ROC for ResNet50 on 3,619 unseen test images" },
    // explore: จาก README/docs ของ repo (โปรเจกต์ notebook: จาก Colab ของเจ้าของ) ร่างแล้วตรวจทีละข้อกับแหล่งที่มา
    explore: {
      overview: "Derma AI classifies dermatoscopic skin-lesion images into 8 disease classes and gives a two-level result: cancer or pre-cancer versus benign, then a sub-type breakdown. It was built for the CPE310 Healthcare AI course as an academic decision-support tool for preliminary screening, not a substitute for a dermatologist's diagnosis.",
      features: [
        "Two-level output: a high or low cancer-risk decision from grouped class probabilities, plus a probability breakdown across the 8 sub-types.",
        "Reports exact top-1 accuracy plus top-2 and top-3 differential accuracy, the way dermatology triage reads a shortlist.",
        "The Clinical Screening tab accepts an upload or one of 8 held-out test samples and shows the top diagnosis in English and Thai.",
        "Users can switch between the three trained models live, each shown with its top-1 accuracy and download size.",
        "The Model Performance tab compares the models with summary cards, a metric table, per-class F1 bars and confusion matrices.",
      ],
      howItWorks: [
        "StratifiedGroupKFold splits the 25,331 images by lesion_id into 18,093 for training, 3,619 for validation and 3,619 for testing.",
        "Each ImageNet-pretrained backbone gets a new head (Linear 512, ReLU, BatchNorm, Dropout 0.3, Linear 8) and only its later blocks are fine-tuned.",
        "Training uses class-weighted cross-entropy with AdamW, halves the learning rate when validation F1 plateaus, and stops early when it no longer improves.",
        "The positive group includes MEL, BCC, SCC and AK (pre-cancer). Each model uses the highest validation cutoff that still detects at least 90% of that group, capped at 0.50. On the test set ResNet50 then reaches 88.1% sensitivity at 68.0% specificity, just under the 90% target.",
        "export_onnx.py converts each checkpoint to ONNX and checks its outputs against PyTorch on sample images before the React app uses it.",
      ],
      decisions: [
        "Split by lesion instead of by image so the model is never tested on a lesion it saw in training, which gives stricter, lower scores.",
        "Run the models in the browser with ONNX Runtime Web so the app is plain static files with no Python server.",
        "Train the unfrozen backbone layers at a tenth of the head's learning rate so the pretrained weights are not wrecked early in training.",
      ],
    },
    tags: ["Python", "PyTorch", "scikit-learn", "Pandas", "Deep Learning", "Computer Vision", "ONNX Runtime", "React"],
    skillEvidence: {
      "scikit-learn": "Used StratifiedGroupKFold to keep images of the same lesion in a single split while stratifying by class.",
      "Deep Learning": "Fine-tuned three ImageNet-pretrained CNN backbones for eight skin-lesion classes, using class-weighted loss.",
      React: "Built the browser app to switch among three ONNX models and compare their screening results.",
    },
    links: [
      { kind: "demo", href: "https://kulachart2014-derma-ai.static.hf.space/index.html" },
      { kind: "code", href: "https://github.com/KhaNomThai/Healthcare-AI-System" },
    ],
    // ตัวเลข top-1 ของทั้ง 3 โมเดลจากแท็บ Model Performance ในแอปจริง (skin-cancer-performance ใน projectMedia.ts)
    labFigure: {
      kind: "models",
      caption: "Exact top-1 per CNN from the app's Model Performance tab (ISIC 2019, 8 classes)",
      models: [
        {
          id: "resnet50",
          name: "ResNet50",
          primaryLabel: "Exact top-1",
          primaryValue: "71.7%",
          secondaryLabel: "Top-1 rank",
          secondaryValue: "1st of 3",
          note: "Highest exact top-1 of the three CNNs in the app's comparison, and the model behind the 0.89 AUC-ROC; all three run in the browser.",
        },
        {
          id: "densenet121",
          name: "DenseNet121",
          primaryLabel: "Exact top-1",
          primaryValue: "68.4%",
          secondaryLabel: "Runtime",
          secondaryValue: "ONNX in-browser",
          note: "Fine-tuned with class-weighted cross-entropy and exported to ONNX Runtime Web so images stay on device.",
        },
        {
          id: "efficientnet-b3",
          name: "EfficientNet-B3",
          primaryLabel: "Exact top-1",
          primaryValue: "67.6%",
          secondaryLabel: "Split strategy",
          secondaryValue: "StratifiedGroupKFold",
          note: "Evaluated under the same 8-class lesion-grouped split (71% train / 14% val / 14% test).",
        },
      ],
    },
  },
  {
    id: "peak-electricity-alert",
    title: "Peak Electricity Day Alert",
    category: "Machine Learning",
    year: "2026",
    context: "CPE312 Data Science capstone",
    desc: "Predicts a week ahead which days will hit peak electricity demand, so grid maintenance can avoid them. XGBoost on 2015–2020 Panama load and weather data with leakage-safe features and a time-based split: 84% recall on peak days vs 73% for a baseline.",
    // ตัวเลขจาก Colab notebook ของเจ้าของ: test ปี 2019–2020 (543 วัน, วันพีค 220 วัน) เกณฑ์ = P80 ของ train
    problem: "Grid operators need to know a week ahead which days will hit peak demand, so they can schedule maintenance around them.",
    approach: "Turned 2015–2020 hourly load and weather data from Panama into daily rows with leakage-safe features, split train and test by time, and compared Logistic Regression and XGBoost with a same-weekday baseline.",
    result: "XGBoost catches 84% of peak days against 73% for the baseline, with higher precision (78% vs 73%).",
    marks: ["84% of peak days"],
    // explore: จาก README/docs ของ repo (โปรเจกต์ notebook: จาก Colab ของเจ้าของ) ร่างแล้วตรวจทีละข้อกับแหล่งที่มา
    explore: {
      overview: "A CPE312 Data Science capstone notebook that warns grid managers a week ahead which days will hit peak electricity demand. It is built on public hourly load and weather data from Panama and checks every feature so the model only sees data available at prediction time. The notebook also covers EDA, error analysis, alert-threshold tuning and a test of AI-suggested shortcuts that leak future data.",
      features: [
        "Forecasts run every Sunday at 18:00 for Monday through Sunday of the next week, using only data that exists at that time.",
        "A day is labelled a peak day when its highest hourly load exceeds the 80th percentile of daily peaks in the training years.",
        "Error analysis of XGBoost found nearly half of missed peaks and false alarms fall within 3% of the threshold.",
        "A trade-off table shows missed peaks, false alarms and share of alert days for probability cutoffs from 0.15 to 0.6.",
        "An AI-usage check tests a random split and an unshifted 3-day rolling mean; only the rolling mean inflated recall and precision.",
      ],
      howItWorks: [
        "Hourly national load and Tocumen weather readings for 2015–2020 are shifted back one hour and rolled up into one row per day, with asserts for complete days.",
        "Each day gets target-date calendar features, a same-weekday load lag, and 7- and 28-day load plus 7-day weather summaries ending the Saturday before the forecast.",
        "Years 2015–2018 form the training set and 2019–2020 the test set, and the peak threshold is computed from the training set only.",
        "Class-weighted Logistic Regression and XGBoost are compared with the same weekday from the most recent completed week: a 7-day lag, or 14 days for Sundays so the rule only uses data through Saturday.",
        "The alert cutoff is tuned on 2018 as a validation year, picking the highest cutoff that keeps XGBoost recall at 0.90 or above; that cutoff (0.15) gives 97% recall at 70% precision on the test years and alerts on 57% of days, about the same as Logistic Regression, while the headline 84% and 78% use the default 0.5.",
      ],
      decisions: [
        "Recall on peak days is the main metric, because a missed peak could put maintenance on the wrong day, causing outages or costly backup generation.",
        "XGBoost is the alert model although Logistic Regression has higher recall (98% at 70% precision), because at the default 0.5 cutoff Logistic Regression alerts on 57% of days, while XGBoost alerts on 43% at 78% precision.",
        "Features stop at Saturday, because at Sunday 18:00 the day is not over and many daily peaks happen between 19:00 and 21:00.",
        "Accuracy is not used, because predicting no peak every day still scores almost 60% accuracy while catching no peak days.",
      ],
    },
    tags: ["Python", "XGBoost", "scikit-learn", "Pandas", "NumPy", "Matplotlib", "Machine Learning"],
    skillEvidence: {
      "scikit-learn": "Used class-weighted Logistic Regression as a comparison model alongside XGBoost and the same-weekday baseline.",
      XGBoost: "Forecast peak-demand days a week ahead and tuned the alert threshold on a validation year.",
    },
    links: [
      {
        kind: "notebook",
        href: "https://colab.research.google.com/drive/134nTMQxyBCrZ0LQh8CdX7qjK0NghMNUZ?usp=sharing",
      },
    ],
    // ตัวเลขจริงจากกราฟ peak-electricity-recall ใน projectMedia.ts และ Colab notebook (test 2019–2020, 543 วัน, วันพีค 220 วัน, P80 = 1,525 MW)
    labFigure: {
      kind: "benchmark",
      caption: "2019–2020 test set (543 days, 220 peak days · 1,525 MW threshold)",
      recallLabel: "Peak-day recall",
      precisionLabel: "Precision",
      baselineRecall: 73,
      baselinePrecision: 73,
      models: [
        {
          id: "xgboost",
          name: "XGBoost",
          recall: 84,
          precision: 78,
          note: "Catches 84% of peak days vs 73% baseline while keeping higher precision (78% vs 73%).",
        },
        {
          id: "baseline",
          name: "Baseline",
          recall: 73,
          precision: 73,
          note: "Same-weekday rule: the same weekday 7 days back, or 14 for Sundays. It reaches 73% recall and 73% precision.",
        },
        {
          id: "logreg",
          name: "Logistic Reg.",
          recall: 98,
          precision: 70,
          note: "Catches 98% of peak days at 70% precision, but alerts on 57% of all days (XGBoost: 43%, both at the 0.5 cutoff).",
        },
      ],
    },
  },

  {
    id: "smart-flood-ai",
    title: "Smart Flood AI",
    category: "Computer Vision",
    year: "2026",
    context: "Department of Highways (DOH) Hackathon 2026 · Team of 3 · Web & AI dev",
    desc: "Flood-monitoring command-center prototype for the Department of Highways hackathon. Built the zero-shot Grounding DINO pipeline that finds cars and wheels in CCTV footage to estimate water depth, and the Next.js dashboard that shows it alongside the team's flood-aware routing and LINE OA alerts.",
    problem: "Estimate flood depth from Department of Highways CCTV in real time.",
    approach: "Built a zero-shot Grounding DINO pipeline that finds cars and wheels in the footage and logic to estimate water depth from how far the wheels are submerged, then the Next.js command-center dashboard on the team's FastAPI backend.",
    marks: ["estimate water depth"],
    // explore: จาก README/docs ของ repo (โปรเจกต์ notebook: จาก Colab ของเจ้าของ) ร่างแล้วตรวจทีละข้อกับแหล่งที่มา
    explore: {
      overview: "Smart Flood AI is a flood monitoring system and command center built for the DOH Hackathon 2026. It estimates water depth from CCTV footage with a zero-shot Grounding DINO model and shows each camera on a live map. Officers confirm alerts before they go out on LINE OA. The prototype runs on sample videos standing in for live cameras.",
      role: "Built the zero-shot Grounding DINO pipeline that finds cars and wheels in CCTV footage, the logic that estimates water depth from submerged wheels, and the Next.js command-center dashboard on the team's FastAPI backend.",
      features: [
        "A Google Maps view shows each CCTV location with a green, yellow or red status pin.",
        "Officers review each AI detection and confirm or reject it before broadcasting, to reduce false alarms.",
        "A confirmed flood draws a 5 km red zone on the map, and the routing feature calculates detours around it.",
        "LINE alerts go out as Flex Message carousels with the annotated site capture, water level and a link to the dashboard.",
        "Firebase login with two roles: admins confirm, resolve and broadcast, while guests get read-only feeds, flood zones and routing.",
      ],
      howItWorks: [
        "A FastAPI server runs two threads per camera: one encodes JPEG preview frames for an MJPEG stream, the other runs Grounding DINO on a frame at intervals.",
        "The model is prompted with \"wheel. car. water.\", and each wheel is matched to the car box that contains its center.",
        "Wheels sitting high on the car body are skipped as far-side wheels; depth is each wheel's hidden share times a 60 cm wheel reference.",
        "Depth counts only when water is detected in the frame; 10 cm sets a warning status and 30 cm a critical alert.",
        "Confirm requests pass through a Next.js API route that checks the Firebase token and admin role, and Firestore syncs confirmed floods to every client.",
      ],
      decisions: [
        "Video reading and AI inference run in separate threads per camera so the live preview stays smooth while the model runs.",
        "Alert images stay in memory and are written to disk only when an admin confirms, not on every frame.",
        "Depth is forced to zero when no water is detected, and the submerged-ratio cutoff was raised to 15%, to cut false positives from imprecise boxes.",
      ],
    },
    tags: ["Python", "PyTorch", "OpenCV", "Grounding DINO", "FastAPI", "Next.js", "Firebase", "Computer Vision"],
    links: [{ kind: "code", href: "https://github.com/Panupong-xD/DOH_Hackathon" }],
    // เกณฑ์ความลึกน้ำจาก explore.howItWorks (ล้ออ้างอิง 60 cm, เตือน 10 cm, วิกฤต 30 cm) และเฟรมแจ้งเตือน 44.0 cm ที่ CCTV-01 (วิดีโอตัวอย่าง)
    labFigure: {
      kind: "gauge",
      caption: "Submerged-wheel depth simulator (60 cm wheel reference)",
      wheelCm: 60,
      warningCm: 10,
      criticalCm: 30,
      sampleCm: 44,
      sampleLabel: "CCTV-01 sample video (44.0 cm)",
    },
  },
  {
    id: "swu-run-checker",
    title: "SWU Run Together 2026",
    category: "Web App",
    year: "2026",
    context: "SWU Athletics Club · Team of 2 · Developer",
    desc: "Registration and order-status checker for a university running event. Runners search by phone number to get a digital BIB with their package, shirt size and payment status, read live from Google Form responses.",
    problem: "Runners needed to check their registration and order status for a university running event.",
    approach: "A React app that searches by phone number and reads live Google Form responses.",
    result: "About 300 runners used it to get a digital BIB with their package, shirt size and payment status.",
    marks: ["About 300 runners"],
    // explore: จาก README/docs ของ repo (โปรเจกต์ notebook: จาก Colab ของเจ้าของ) ร่างแล้วตรวจทีละข้อกับแหล่งที่มา
    explore: {
      overview: "SWU Run Together 2026 is a web app for the Srinakharinwirot University Athletics Club running event that lets runners check their shirt order, registration and payment status. It is a React 19 and Vite front end that reads Google Form responses directly from Google Sheets.",
      role: "Developer on a team of two.",
      features: [
        "Every search fetches the response sheet again, so admin edits and new form submissions appear without reloading the page.",
        "Phone input is normalized, so formats like 081-234-5678, 081 234 5678 or +66 numbers find the same runner.",
        "The result card shows the form fields, including package, shirt size, receiving option, order time and a link to the payment slip.",
        "Payment status is shown as a badge styled separately for paid, cancelled and pending orders.",
        "A call-to-action button links to the official Google Form for ordering shirts or registering.",
      ],
      howItWorks: [
        "Runners register through a Google Form, and its response sheet is published to the web as CSV.",
        "The CSV URL comes from a Vite environment variable, and bundled demo data is used when none is set.",
        "On search, the app downloads the CSV and parses it with a custom CSV parser.",
        "The parser maps English or Thai column headers onto one runner record, defaulting payment status to pending review.",
        "The app compares the normalized phone number with each row and shows the order details or a not-found message.",
      ],
      decisions: [
        "Each request adds a timestamp parameter and no-store cache headers to force a fresh fetch instead of a cached copy of the sheet.",
      ],
    },
    tags: ["React", "JavaScript", "Vite", "Google Sheets"],
    skillEvidence: {
      React: "Built the runner search interface and digital BIB that shows package, shirt size and payment status.",
    },
    links: [{ kind: "code", href: "https://github.com/Panupong-xD/SwuRun_Register" }],
  },

  {
    id: "brainfit",
    title: "BrainFit",
    category: "Mobile App",
    year: "2025",
    context: "Client project · Team of 5",
    desc: "Brain-training app commissioned by nursing students to support people with brain-related conditions such as Alzheimer's. Runs on iOS and Android with memory and logic mini-games, using Google Sheets as a lightweight backend to track each player's progress.",
    problem: "Nursing students commissioned an app to support people with brain-related conditions such as Alzheimer's.",
    approach: "Cross-platform React Native (Expo) app for iOS and Android with memory and logic mini-games, using Google Sheets as a lightweight backend to track each player's progress.",
    marks: ["Nursing students commissioned an app"],
    // explore: จาก README/docs ของ repo (โปรเจกต์ notebook: จาก Colab ของเจ้าของ) ร่างแล้วตรวจทีละข้อกับแหล่งที่มา
    explore: {
      overview: "BrainFit is a React Native (Expo) brain-training app for iOS and Android, built as a client project for nursing students to support people with brain-related conditions such as Alzheimer's. Players sign in, take a 6CIT cognitive test, play mini-games grouped by cognitive skill, and see their activity for the last seven days.",
      role: "Built the sign-in flow connected to the Google Sheets backend (via Apps Script) and parts of the app screens, in a team of 5.",
      features: [
        "Eight mini-games are grouped into Registration, Attention or Calculation, and Recall sections, including word matching, sound recognition, quick math and story recall.",
        "A built-in six-question 6CIT cognitive test scores each answer and saves the result to the backend.",
        "The home screen shows total and today's play counts plus a bar chart of the last seven days.",
        "Reminders for exercise, meals, talking with others and sleep can be switched on in the menu and are scheduled as local notifications at fixed times.",
        "Sign-up and password reset each require a six-digit OTP sent to the user's email.",
      ],
      howItWorks: [
        "On launch, the app checks local storage for a saved token and email, then opens the main tabs or the welcome screen.",
        "A bottom tab bar links four screens: Home, the 6CIT test, the game menu and a settings menu.",
        "Each game times the session and saves the play time, plus a score where the game has one, with a \"savegametime\" request.",
        "Every request goes through one helper that POSTs JSON with an action field to a Google Apps Script web app, with Google Sheets storing the data.",
        "The home screen fetches per-day and total save counts to draw the seven-day activity chart.",
      ],
    },
    tags: ["React Native", "Expo", "JavaScript", "Google Sheets"],
    links: [{ kind: "code", href: "https://github.com/KhaNomThai/BrainFit" }],
  },
  {
    id: "employment-gap-analysis",
    title: "Employment Data Gap Analysis",
    category: "Data Analysis",
    // ปีจากเจ้าของ (25 พ.ย. 2026)
    year: "2026",
    context: "CPE260 research project",
    desc: "Exploratory comparison of how 80 Computer Engineering students rate hiring skills with Random Forest feature importance on a 100,000-row synthetic Kaggle placement dataset. The model only slightly beats always predicting 'placed' (55.5% vs 54.4% accuracy), so its weights are a weak signal.",
    // ตัวเลขจาก Colab notebook ของเจ้าของ: Random Forest บนข้อมูล Kaggle 100,000 แถว เทียบกับแบบสอบถามนิสิต CPE 80 คน
    // synthetic: หน้า dataset บน Kaggle (sehaj1104/student-placement-prediction-dataset-2026) บอกเอง ต้องบอกคู่กับจำนวนแถว
    // accuracy บน test 20,000 แถว: โมเดล 55.50% ส่วนทาย "placed" ทุกแถวได้ 10,873/20,000 = 54.4% ต้องบอกคู่กับผลเสมอ
    // สัดส่วนนิสิต = คะแนนเฉลี่ยแต่ละหมวด / ผลรวม (3.56, 3.96, 3.39 จาก 5) ส่วนของโมเดล = feature importance รวมตามหมวด
    problem: "Do Computer Engineering students weigh hiring skills the way a placement model does?",
    approach: "Trained a Random Forest on a 100,000-row synthetic Kaggle placement dataset, grouped its feature importance into technical, soft-skill and experience factors, and compared them with a survey of 80 CPE students.",
    result: "Students weighted internships and portfolio above the model (31% vs 24%) and technical skills below it (33% vs 39%). Exploratory only: the model reached 55.5% accuracy against a 54.4% majority-class baseline.",
    // explore: จาก README/docs ของ repo (โปรเจกต์ notebook: จาก Colab ของเจ้าของ) ร่างแล้วตรวจทีละข้อกับแหล่งที่มา
    explore: {
      overview: "A Colab research notebook in two parts: a placement-prediction model and a gap analysis. The model is a Random Forest trained on a synthetic Kaggle student-placement dataset. The gap analysis compares the model's feature importance with how surveyed CPE students rated the same kinds of skills. The model reached 55.5% test accuracy against 54.4% for always predicting 'placed', so its weights are a weak signal.",
      features: [
        "Trains a scikit-learn Random Forest with 100 trees to predict placement status from the dataset's student attributes.",
        "Plots a confusion matrix heatmap and a ranked feature-importance bar chart, saving each as a 300 dpi image.",
        "Maps 14 dataset columns into three groups: technical and academic, soft skills, and experience and portfolio.",
        "Draws a side-by-side bar chart of student perception versus model weight, with a gap label above each skill group.",
        "Counts each student's top-ranked skill in a forced-choice question; internships were picked most often, then projects and GitHub.",
      ],
      howItWorks: [
        "Pandas loads the 100,000-row, 26-column placement CSV and drops the student ID and salary columns.",
        "Text columns are label-encoded and the data is split 80/20 into training and test sets.",
        "The Random Forest is trained, evaluated on the test set, and its feature importances are extracted as percentages.",
        "Importances are summed per skill group and rescaled so the three groups add up to 100%.",
        "Survey ratings (out of 5) are averaged per group, converted to shares of 100%, and the model's share is subtracted to get each gap.",
      ],
      decisions: [
        "Student ID and salary columns are dropped before training, which the notebook notes is to prevent data leakage.",
        "Group importances are rescaled to 100% because the dataset also contains non-skill columns such as age and sleep hours.",
      ],
    },
    tags: ["Python", "scikit-learn", "Pandas", "Matplotlib", "Seaborn", "Machine Learning", "Data Analysis"],
    links: [
      {
        kind: "notebook",
        href: "https://colab.research.google.com/drive/1ujTiV7eldCGr3nbqe19WRiARRDcbeWFs?usp=sharing",
      },
    ],
    // ตัวเลขทศนิยมจริงจากกราฟ employment-gap-perception ใน projectMedia.ts (นิสิต CPE 80 คน เทียบกับ Random Forest ที่ fit บน train 80,000 แถวจาก 100,000)
    labFigure: {
      kind: "dumbbell",
      caption: "Student perception (n = 80) vs Random Forest weight (n = 80,000 synthetic rows)",
      leftLegend: "Students (n=80)",
      rightLegend: "RF model (n=80k)",
      scale: [15, 45],
      rows: [
        { label: "Experience & portfolio", student: 31.1, model: 23.7 },
        { label: "Technical & academic", student: 32.6, model: 39.0 },
        { label: "Soft skills", student: 36.3, model: 37.4 },
      ],
    },
  },
  {
    id: "prim-visualizer",
    title: "Prim's Algorithm Visualizer",
    category: "Algorithms",
    year: "2024",
    context: "CPE101 course project",
    desc: "Interactive tool for Prim's algorithm: generate vertices, add weighted edges, drag vertices to rearrange the graph, then compute its Minimum Spanning Tree and total distance.",
    problem: "Make Minimum Spanning Tree construction easy to follow.",
    approach: "HTML Canvas tool in plain JavaScript: generate vertices, add weighted edges, drag or undo, then compute the Minimum Spanning Tree and show its total distance.",
    marks: ["show its total distance"],
    // explore: จาก README/docs ของ repo (โปรเจกต์ notebook: จาก Colab ของเจ้าของ) ร่างแล้วตรวจทีละข้อกับแหล่งที่มา
    explore: {
      overview: "A browser-based learning tool that shows how Prim's algorithm builds a Minimum Spanning Tree on a graph the user creates. It is aimed at computer science and engineering students who find graph algorithms hard to grasp through text alone. The app is a single static page written in HTML, CSS and JavaScript.",
      features: [
        "Generate a chosen number of vertices, placed evenly around a circle in the middle of the canvas.",
        "Add weighted edges by entering two vertex numbers and a distance in meters. Connect every vertex before calculating the tree.",
        "Adding an edge moves the second vertex so the drawn line length matches its weight, at 20 pixels per meter.",
        "Vertices can be dragged with the mouse to rearrange the graph.",
        "An Undo button reverts the last vertex generation or edge addition.",
      ],
      howItWorks: [
        "Before generating vertices or adding an edge, the app pushes a copy of the vertex and edge lists onto a history stack for Undo.",
        "Prim's algorithm starts from vertex 1 and marks it as part of the tree.",
        "Each pass scans every edge for the cheapest one linking a tree vertex to a vertex outside the tree, then adds that vertex.",
        "On a connected graph, it repeats until the tree has one fewer edge than there are vertices, adding up the chosen weights.",
        "The tree edges are drawn as thick green lines over the graph, and the total distance is shown in meters.",
      ],
    },
    tags: ["JavaScript", "HTML", "CSS"],
    links: [
      { kind: "demo", href: "https://khanomthai.github.io/project-cpe101/" },
      { kind: "code", href: "https://github.com/KhaNomThai/project-cpe101" },
    ],
    // กราฟตัวอย่าง (ไม่ใช่ข้อมูลจาก repo) ป้ายบนการ์ดจึงบอกว่าเป็น example ส่วนขั้นตอนเลือกเส้นคำนวณด้วย Prim จริงใน LabFigure ตาม explore.howItWorks
    labFigure: {
      kind: "mst",
      caption: "Example graph: Prim's algorithm from vertex 1",
      unit: "m",
      nodes: [
        { id: 1, x: 26, y: 50 },
        { id: 2, x: 74, y: 22 },
        { id: 3, x: 138, y: 26 },
        { id: 4, x: 92, y: 76 },
        { id: 5, x: 164, y: 68 },
      ],
      edges: [
        { from: 1, to: 2, weight: 4 },
        { from: 1, to: 4, weight: 6 },
        { from: 2, to: 4, weight: 7 },
        { from: 2, to: 3, weight: 5 },
        { from: 3, to: 4, weight: 8 },
        { from: 3, to: 5, weight: 3 },
        { from: 4, to: 5, weight: 9 },
      ],
    },
  },
  {
    id: "portfolio",
    title: "This Portfolio",
    category: "Web App",
    year: "2026",
    desc: "The site you're on. One typed data file drives both the website and the PDF CV; built with React 19, Tailwind CSS v4 and Framer Motion, with keyboard and reduced-motion support.",
    problem: "Keep the website and the PDF CV in sync.",
    approach: "One typed data file drives both; React 19, Tailwind CSS v4 and Framer Motion, with keyboard and reduced-motion support.",
    marks: ["keyboard and reduced-motion support"],
    // explore: จาก README/docs ของ repo (โปรเจกต์ notebook: จาก Colab ของเจ้าของ) ร่างแล้วตรวจทีละข้อกับแหล่งที่มา
    explore: {
      overview: "A personal portfolio site that also generates the downloadable two-page PDF CV from the same content. It holds the profile, projects, experience, skills and education.",
      features: [
        "Projects can be filtered by technology, and selecting a skill jumps to the projects that use it.",
        "A ⌘K command palette jumps to any section, copies the email, downloads the CV, or opens GitHub and LinkedIn.",
        "Light and dark themes come from one set of design tokens in a lab-notebook style, with WCAG AA contrast in both.",
        "Accessibility includes semantic landmarks, a skip link, visible focus states and screen-reader hints for links that open a new tab.",
        "Open Graph and Twitter cards use a generated preview image, plus JSON-LD structured data.",
      ],
      howItWorks: [
        "The website and the PDF CV both read src/data.ts; CV-only wording sits in cv* fields that the website ignores.",
        "A Node script renders the CV with headless Chrome and fails if it does not come out at exactly two A4 pages.",
        "The CV build saves checksums of both its source HTML and the generated PDF so CI can verify them without opening Chrome.",
        "Other scripts generate the link-preview image, crop activity photos and capture project demo screenshots.",
        "GitHub Actions runs lint, token and data checks, the CV sync check, the build and browser smoke tests on every push and pull request; Vercel deploys main.",
      ],
      decisions: [
        "The CV embeds static font files instead of variable ones, because Chrome embeds variable fonts as Type3, which some ATS parsers cannot read.",
        "Tailwind's default colors, sizes, radii and shadows are turned off, and a token check script exists because Tailwind silently ignores unknown classes.",
        "Decorative effects only change properties that don't affect layout, such as transform and opacity, so nothing shifts on the page.",
      ],
    },
    tags: ["React", "TypeScript", "Tailwind CSS", "Framer Motion"],
    links: [{ kind: "code", href: repoUrl }],
    // สถาปัตยกรรมจริงของเว็บนี้ตาม explore.howItWorks และ explore.decisions
    labFigure: {
      kind: "models",
      caption: "Single-source architecture & CI verification pipeline",
      models: [
        {
          id: "source",
          name: "1 Source → 3 Outputs",
          primaryLabel: "Data source",
          primaryValue: "src/data.ts",
          secondaryLabel: "Generated outputs",
          secondaryValue: "SPA · 2-page CV · OG",
          note: "One typed file drives the React SPA, the headless-Chrome A4 PDF resume and the Open Graph image.",
        },
        {
          id: "tokens",
          name: "Token System",
          primaryLabel: "Default classes",
          primaryValue: "0 allowed",
          secondaryLabel: "Contrast target",
          secondaryValue: "WCAG AA (L & D)",
          note: "Tailwind default colors, font sizes, radii and shadows are turned off and checked by check:tokens.",
        },
        {
          id: "ci",
          name: "CI Guardrails",
          primaryLabel: "Automated checks",
          primaryValue: "Content · Build · Browser",
          secondaryLabel: "Media budget",
          secondaryValue: "≤ 4.8 MB total",
          note: "GitHub Actions runs lint, check:tokens, check:data, cv --check, build and browser smoke tests on every push and pull request.",
        },
      ],
    },
  },
];

/** ใช้หลักฐานชุดเดียวกันทั้งจอแรกบนมือถือและแถบสรุปของ Hero */
export const heroFeaturedHighlight = {
  value: "KBTG Top 30",
  label: "KAMPUS Hackathon 2026 · Cash-flow app",
  countUp: false,
  target: { section: "projects", itemId: "katang" },
} satisfies Highlight;

/** ลิงก์หลักฐานที่สองใต้ปุ่มบนมือถือ ตัวเลขต้องตรงกับ metric ของโปรเจกต์ปลายทาง (check:data ตรวจ) */
export const heroMobileProof = {
  value: "Derma AI: 0.89 AUC-ROC",
  target: { section: "projects", itemId: "skin-cancer-screening" },
} satisfies Pick<Highlight, "value" | "target">;

/** ตัวเลข/จุดเด่นใต้ชื่อใน Hero — อ่านจบได้ในไม่กี่วินาที และกดเพื่อกระโดดไปดูหลักฐานของรายการนั้นได้ */
export const highlights: Highlight[] = [
  { value: "Data Science Intern", label: "Botnoi Group · 2026", mark: true, target: { section: "experience", itemId: "botnoi-data-science-intern" } },
  { value: "Student Leader", label: "SWU Computer Engineering", target: { section: "experience", itemId: "cpe-student-leader" } },
  heroFeaturedHighlight,
  { value: "NTT DATA Top 24", label: "Innovation Challenge 2026 · Health app", countUp: false, target: { section: "projects", itemId: "wellync" } },
];

type HeroTrackItem = {
  title: string;
  badge: string;
  detail: string;
  /** ป้ายเหลือง (สีผลลัพธ์) เฉพาะ badge ที่เป็นผลที่วัดได้หรืออันดับ ไม่ใส่ = ป้ายกลางแบบ tag */
  mark?: true;
  projectId?: string;
  target?: { section: string; itemId: string };
};

export type HeroTrack = {
  id: "ml" | "data" | "stack";
  label: string;
  summary: string;
  items: [HeroTrackItem, HeroTrackItem, HeroTrackItem];
};

/** แผงสำรวจผลงานแยกตามสายงานในหน้าแรก (Interactive Track Lens ใน Hero) — ข้อมูลทุกข้อมาจาก projects และ work ด้านล่าง */
export const heroTracks: HeroTrack[] = [
  {
    id: "ml",
    label: "ML & Deep Learning",
    summary: "End-to-end model training, lesion-grouped & time-based validation and in-browser deployment.",
    items: [
      {
        title: "Derma AI: Skin Cancer",
        badge: "0.89 AUC-ROC",
        mark: true,
        detail: "3 CNNs trained on 18,093 ISIC images · ONNX in-browser",
        projectId: "skin-cancer-screening",
      },
      {
        title: "Peak Electricity Day Alert",
        badge: "84% recall",
        mark: true,
        detail: "Week-ahead XGBoost forecast vs 73% baseline",
        projectId: "peak-electricity-alert",
      },
      {
        title: "Smart Flood AI",
        badge: "Zero-shot CV",
        detail: "Grounding DINO wheel-depth pipeline on CCTV",
        projectId: "smart-flood-ai",
      },
    ],
  },
  {
    id: "data",
    label: "Data Science & Analytics",
    summary: "Demand forecasting, Monte Carlo cash-flow simulation and feature-importance gap analysis.",
    items: [
      {
        title: "Botnoi Group Internship",
        badge: "DS Intern '26",
        detail: "SME demand-forecasting models & MLOps pipeline",
        target: { section: "experience", itemId: "botnoi-data-science-intern" },
      },
      {
        title: "KaTang Cash-flow Co-pilot",
        badge: "KBTG Top 30",
        mark: true,
        detail: "Gradient boosting + 4,000-path Monte Carlo on simulated data",
        projectId: "katang",
      },
      {
        title: "Employment Data Gap Analysis",
        badge: "100k synthetic rows",
        detail: "Random Forest weights vs 80-student CPE survey",
        projectId: "employment-gap-analysis",
      },
    ],
  },
  {
    id: "stack",
    label: "Full-Stack & Cloud",
    summary: "Web and mobile apps built with Next.js, React, React Native and serverless AWS.",
    items: [
      {
        title: "WELLYNC Chronic Care",
        badge: "NTT Top 24",
        mark: true,
        detail: "Bedrock agent with role-scoped tools on AWS",
        projectId: "wellync",
      },
      {
        title: "SWU Run Together 2026",
        badge: "~300 runners",
        mark: true,
        detail: "React live order & digital BIB status checker",
        projectId: "swu-run-checker",
      },
      {
        title: "BrainFit Mobile App",
        badge: "iOS & Android",
        detail: "React Native (Expo) cognitive games & 6CIT test",
        projectId: "brainfit",
      },
    ],
  },
];

/**
 * ขนาดข้อมูลที่ทำงานด้วยจริงสำหรับบัตร Data scale ใต้รูปโปรไฟล์ใน Hero
 * จำนวนแถวหรือรูปของ dataset เท่านั้น (ข้อมูลสังเคราะห์ต้องบอกใน label) ไม่ใส่พารามิเตอร์ที่ตั้งเอง (เช่นจำนวน path ของ Monte Carlo)
 * 25,331 คือทั้ง dataset (ใช้ฝึก 18,093 ภาพ) ส่วน 48,048 คือจำนวนแถวรายชั่วโมงของข้อมูลดิบใน notebook ของ Peak
 */
export const heroTelemetry: { value: string; label: string }[] = [
  { value: "25,331", label: "ISIC 2019 skin-lesion images" },
  { value: "100,000", label: "Synthetic Kaggle placement records" },
  { value: "48,048", label: "Hourly Panama load records" },
];

/** งานสายเทค — เรียงล่าสุดก่อน. `id` ต้องไม่ซ้ำ (ใช้เป็น React key) */
export const work: TimelineItem[] = [
  {
    id: "botnoi-data-science-intern",
    title: "Data Science Intern",
    org: "Botnoi Group",
    // TODO: ใส่ตัวเลขจริงใน bullet ถ้าเปิดเผยได้: ขนาด dataset, metric ก่อน/หลัง, จำนวนโมเดล
    period: "May – Jul 2026",
    href: "https://drive.google.com/file/d/1RKVk3yzOp6krCsTGqzUP95k0PAOopNay/view?usp=drive_link",
    bullets: [
      "Built product demand-forecasting models in Python for SME clients.",
      "Cleaned and preprocessed complex datasets and engineered features that improved model accuracy.",
      "Set up the MLOps pipeline to train and deploy the models, and built dashboards for the client companies.",
      "Worked with engineering and product teams to deliver the results.",
    ],
    marks: ["demand-forecasting models in Python for SME clients"],
  },
];

/** กิจกรรม/ภาวะผู้นำ — แยกจาก `work` เพื่อให้ประสบการณ์ฝึกงานเด่นที่สุด */
export const leadership: TimelineItem[] = [
  {
    id: "cpe-student-leader",
    title: "Computer Engineering Student Leader",
    org: "Dept. of Computer Engineering, SWU",
    period: "2024 – Present",
    bullets: [
      "Represent Computer Engineering students at faculty meetings and university events as the main link between students and faculty.",
      "Plan and run workshops, meetings and student-development programs for the department.",
      "Coordinate academic affairs and student activities to build a stronger department community.",
      // ข้อความตามเกียรติบัตรของคณะวิศวกรรมศาสตร์ มศว (14 ธ.ค. 2026 งานครบรอบสถาปนาคณะปีที่ 34)
      "Recognized by the Faculty of Engineering as a volunteer student for service to the faculty and university (2026).",
    ],
    marks: ["main link between students and faculty"],
    href: volunteerCertificateUrl,
  },
  {
    id: "robotics-teaching-assistant",
    title: "Robotics Teaching Assistant",
    org: "Srinakharinwirot University",
    period: "2026",
    bullets: [
      "Taught robotics and programming fundamentals to high-school students in hands-on sessions.",
      "Prepared and maintained the robotics equipment and ran live robot-programming demos.",
      "Guided students through club activities to build their problem-solving skills.",
    ],
    marks: ["high-school students"],
  },
  {
    id: "metaverse-presentation-assistant",
    title: "Metaverse Presentation Assistant",
    org: "Srinakharinwirot University",
    period: "2025",
    bullets: [
      "Assisted with a Metaverse training session that taught participants to build a metaverse with Unity and Blender, explaining how VR, AR and AI work together in virtual worlds.",
      "Built interactive slides and live demos to keep the audience engaged.",
    ],
    marks: ["VR, AR and AI"],
  },
];

/** รายละเอียดเฉพาะ PDF ผูกด้วย id เดียวกับรายการเว็บ เพื่อให้ build ตัดข้อมูลชุดนี้จาก JavaScript เว็บได้ */
export const cvDetails: Partial<Record<string, CvFields>> = {
  "katang": {
    cvTrack: "AI · Data",
    // README ของ repo ระบุว่าผล ML มาจากข้อมูลจำลอง ห้ามใส่ตัวเลขความแม่นยำหรือค่า 86% ของ demo
    cvBullets: [
      "Built the gradient-boosting spending forecast and a Monte Carlo simulation of 4,000 thirty-day cash-flow paths (simulated data) behind a safe daily spending limit for variable-income first jobbers; pitched in the top-30 round.",
    ],
    cvMarks: ["pitched in the top-30 round"],
  },
  "wellync": {
    cvTrack: "AI · Web",
    // รายละเอียดจาก README, docs/architecture.md และ docs/competition-readiness.md ของ repo NTT-Data
    cvBullets: [
      "Built an Amazon Bedrock LLM agent with role-scoped tool calling that drafts chronic-care plans, saved only after a doctor confirms, on serverless AWS (Lambda, DynamoDB, Cognito); reached the top 24 teams.",
      "Built the Next.js web app where patients, caregivers and doctors share one consent-checked record.",
    ],
    cvMarks: ["reached the top 24 teams"],
  },
  "skin-cancer-screening": {
    cvTrack: "AI · Web",
    // วิธี split และ threshold จาก README ของ Healthcare-AI-System (หัวข้อ Partitioning และ cancer threshold)
    // ผลลัพธ์ขึ้นก่อน: recruiter อ่านแค่ข้อแรกของแต่ละรายการ
    cvBullets: [
      "Reached 0.89 AUC-ROC and 88.7% top-2 accuracy on 3,619 unseen test images with ResNet50, the best of three models; exported to ONNX so it runs in the browser and images never leave the device.",
      "Fine-tuned ImageNet-pretrained ResNet50, EfficientNet-B3 and DenseNet121 on 18,093 training images (ISIC 2019: 25,331 total, 8 classes) using class-weighted loss.",
      "Split by lesion (StratifiedGroupKFold) so no test lesion is seen in training; tuned thresholds on validation for 90% sensitivity on malignant or pre-cancer lesions.",
    ],
    cvMarks: ["0.89 AUC-ROC"],
  },
  "peak-electricity-alert": {
    cvTrack: "Data",
    cvShort: "XGBoost forecast of peak-demand days a week ahead: 84% recall on peak days vs 73% for a same-weekday baseline.",
    cvBullets: [
      "Forecast a week ahead which days hit peak demand from 2015–2020 Panama load and weather data, with leakage-safe daily features and a time-based train/test split.",
      "XGBoost reached 84% recall on peak days vs 73% for a same-weekday baseline, at higher precision (78% vs 73%); also compared Logistic Regression.",
    ],
    cvMarks: ["84% recall on peak days vs 73%"],
  },
  "smart-flood-ai": {
    cvTrack: "AI · Web",
    cvShort: "Zero-shot Grounding DINO pipeline that finds cars and wheels in CCTV footage to estimate water depth, plus the Next.js dashboard.",
    // "ไม่ต้องมีข้อมูล label" และการคิดจากล้อที่จมน้ำ มาจาก README ของ DOH_Hackathon
    // ส่วนที่ทำเอง (pipeline, logic ความลึก, dashboard) เจ้าของยืนยันแล้ว ส่วน routing กับ LINE OA เป็นของทีม
    cvBullets: [
      "Built the zero-shot Grounding DINO pipeline that finds cars and wheels in CCTV footage, and the logic to estimate water depth from how far the wheels are submerged, with no labeled training data.",
      "Built the Next.js command-center dashboard for the team's FastAPI backend, flood-aware routing and LINE OA alerts.",
    ],
  },
  "swu-run-checker": {
    cvTrack: "Web",
    cvShort: "React web app on live Google Sheets that gives runners a digital BIB with their order status; used by about 300 runners.",
    cvBullets: [
      "Built the React web app and its live Google Sheets connection for a university running event: runners search by phone number to get a digital BIB with package, shirt size and payment status; used by about 300 runners.",
    ],
    cvMarks: ["used by about 300 runners"],
  },
  "brainfit": {
    cvTrack: "Mobile",
    cvShort: "Built the sign-in flow (Apps Script + Google Sheets) and some screens of a React Native (Expo) brain-training app commissioned by nursing students; delivered to the client for their research.",
    // บทบาทและการส่งมอบจากเจ้าของ (12 พ.ย. 2026): ทำหน้า sign-in ที่เชื่อม backend กับบางหน้าในแอป ส่งมอบแล้ว ลูกค้าใช้ประกอบงานวิจัย ยังไม่ได้ใช้งานจริง
    cvBullets: [
      "Cross-platform React Native (Expo) brain-training app for iOS and Android with memory and logic mini-games, commissioned by nursing students to support people with conditions such as Alzheimer's; delivered to the client for their research.",
      "Built the sign-in flow connected to the Google Sheets backend (via Apps Script) and parts of the app screens.",
    ],
    cvMarks: ["delivered to the client for their research"],
  },
  "employment-gap-analysis": {
    cvTrack: "Data",
    cvShort: "Exploratory: 80 CPE students weighted internships and portfolio above Random Forest importance (31% vs 24%) on 100,000 synthetic Kaggle rows; accuracy 55.5% vs 54.4% baseline.",
    cvBullets: [
      "Exploratory comparison of a survey of 80 CPE students with Random Forest feature importance on 100,000 synthetic Kaggle placement rows (accuracy 55.5%, baseline 54.4%): students weighted internships and portfolio above the model (31% vs 24%) and technical skills below it (33% vs 39%).",
    ],
  },
  "prim-visualizer": {
    cvTrack: "Web",
    cvShort: "Canvas tool that draws a Minimum Spanning Tree.",
    cvBullets: ["HTML Canvas tool in plain JavaScript that runs Prim's algorithm on a graph the user builds, draws the Minimum Spanning Tree and shows its total distance."],
  },
  "portfolio": {
    cvTrack: "Web",
    cvShort: "One typed data file drives kulac.dev and this CV, checked in CI on every push.",
    cvBullets: [
      "One typed data file drives this website and its PDF CV; React 19 and Tailwind CSS v4, with lint, data and CV-sync checks in CI on every push.",
    ],
  },
  "botnoi-data-science-intern": {
    // ลักษณะงานจากเจ้าของ (11 พ.ย. 2026): ระบบทำนายสินค้าให้ลูกค้า SME + MLOps + dashboard ให้บริษัทลูกค้า
    // ไม่มีตัวเลขเพราะเจ้าของเลือกไม่เปิดเผย จึงไม่ไฮไลต์ เครื่องมือเขียนแค่ Python ตามที่เจ้าของบอก (24 พ.ย. 2026) ห้ามเติมชื่อ library หรือ MLOps tool เอง
    // ข้อแรกรวมสองข้อแรกของเว็บไว้บรรทัดเดียว: หน้า 1 เต็ม และ ATS ต้องเจอทั้ง demand forecasting กับ data cleaning/preprocessing
    cvBullets: [
      "Built Python demand-forecasting models for SMEs: data cleaning, preprocessing and feature engineering that improved accuracy.",
      "Set up the MLOps pipeline to train and deploy the models, and built dashboards for the client companies.",
    ],
  },
  "cpe-student-leader": {
    // ปีจากเจ้าของ (12 พ.ย. 2026): สอน micro:bit และเป็นพิธีกรปี 2025 ผู้เรียนส่วนใหญ่เป็นนักเรียนมัธยมปลาย
    cvBullets: [
      "Represent Computer Engineering students at faculty meetings and university events as the main link between students and faculty.",
      "Plan and run department workshops and student-development programs.",
      "Taught micro:bit programming to high-school students at a faculty activity and emceed a university event (2025).",
    ],
  },
  "robotics-teaching-assistant": {
    // ข้อที่สามของเว็บกว้างเกินไปและซ้ำกับข้อแรก
    cvBullets: [
      "Taught robotics and programming fundamentals to high-school students in hands-on sessions.",
      "Prepared and maintained the robotics equipment and ran live robot-programming demos.",
    ],
  },
  "metaverse-presentation-assistant": {
    cvBullets: [
      "Assisted with a training session that taught participants how to build a metaverse with Unity and Blender and how VR, AR and AI work together; built its interactive slides and live demos.",
    ],
  },
};

/**
 * กิจกรรมที่มีเฉพาะใน CV (ยังไม่ขึ้นเว็บ) build-cv.ts เลือกด้วย id ใน CV_LEADERSHIP เหมือน leadership
 * ข้อมูลจากเจ้าของ (12 พ.ย. 2026) และโปสเตอร์งานวิจัย: เจ้าของช่วยอาจารย์นำเสนอ ไม่ได้เป็นผู้วิจัย จึงห้ามใส่ผลลัพธ์ของงานวิจัยเป็นผลงานตัวเอง
 */
export const cvLeadership: TimelineItem[] = [
  {
    id: "research-poster-assistant",
    title: "Research Presentation Assistant",
    org: "Dept. of Computer Engineering, SWU",
    // ปีจากเจ้าของ (12 พ.ย. 2026)
    period: "2025",
    bullets: [
      "Helped a faculty member present a research poster at Chulachomklao Royal Military Academy on classifying Acanthamoeba cysts in microscope images with pretrained CNN features and an SVM classifier.",
    ],
  },
];

export const certifications: Certification[] = [
  {
    id: "bki-scholarship",
    title: "Bangkok Insurance Scholarship",
    issuer: "Bangkok Insurance",
    // ปีจากวันที่ถ่ายรูปพิธีมอบทุน (พ.ย. 2025)
    year: "2025",
    desc: "Education scholarship covering my studies through graduation, together with personal accident insurance.",
    kind: "scholarship",
  },
  {
    id: "google-cloud-genai",
    // ชื่อหลักสูตรและผู้ออกตามใบจริง: ไม่ใช่ certification ของ Google
    title: "Digital Intelligence: Google Cloud, Big Data & GenAI",
    issuer: "depa × OpenIQ Education",
    year: "2026",
    desc: "Completed a course on Google Cloud, Big Data and Generative AI under depa's Digital Career Skill Roadmap.",
    href: "https://drive.google.com/file/d/1lZSTtlFne0eLOZO3ySYJjWAaIgnuOq2z/view?usp=sharing",
  },
];

export const education: EducationItem[] = [
  {
    id: "swu-cpe",
    degree: "Bachelor of Engineering in Computer Engineering",
    school: "Srinakharinwirot University (SWU)",
    period: "2024 – 2028 (expected)",
    // TODO: เพิ่ม GPA ถ้าอยากโชว์
    coursework: [
      "Data Science",
      "Software Development",
      "Database Systems",
      "Artificial Intelligence",
      "Healthcare AI Systems",
      "Computer Architecture",
      "Electronics",
    ],
  },
];
