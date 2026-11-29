import { useEffect, useRef } from "react";
import type { HeroTrack } from "../data";

type ClusterKind = HeroTrack["id"];

interface ManifoldNode {
  /** ตำแหน่งอ้างอิงแบบ normalize (0–1) เพื่อให้จัดกลุ่มสมดุลทุกขนาดจอ */
  nx: number;
  ny: number;
  x: number;
  y: number;
  kind: ClusterKind;
  radius: number;
  phaseX: number;
  phaseY: number;
  speed: number;
  amp: number;
  /** ระดับความเด่นปัจจุบัน (0–1) ใช้ lerp นุ่มนวลเมื่อสลับสายงาน */
  act: number;
}

interface ManifoldEdge {
  a: number;
  b: number;
  kind: ClusterKind | "bridge";
}

interface ThemePalette {
  pen: string;
  margin: string;
  key: string;
  accent: string;
  rule: string;
}

/**
 * ตัวสุ่มแบบกำหนด seed คงที่: รูปทรงกลุ่มดาวข้อมูลดูตั้งใจจัดวาง ไม่กระโดดเปลี่ยนตำแหน่งเมื่อโหลดใหม่หรือย่อ-ขยายจอ
 */
function mulberry32(seed: number) {
  let state = seed >>> 0;
  return () => {
    state += 0x6d2b79f5;
    let t = Math.imul(state ^ (state >>> 15), 1 | state);
    t ^= t + Math.imul(t ^ (t >>> 7), 61 | t);
    return ((t ^ (t >>> 14)) >>> 0) / 4294967296;
  };
}

/** อ่านสีจริงจาก CSS custom properties เพื่อให้โหมดสว่างและโหมดมืดเปลี่ยนสี canvas ได้ทันที */
function readThemePalette(): ThemePalette {
  const styles = getComputedStyle(document.documentElement);
  const read = (name: string, fallback: string) => styles.getPropertyValue(name).trim() || fallback;
  return {
    pen: read("--color-pen", "#2343c4"),
    margin: read("--color-margin", "#c43038"),
    key: read("--color-key", "#141b2b"),
    accent: read("--color-accent", "#0f766e"),
    rule: read("--color-rule", "#d9d2c5"),
  };
}

/** สร้างโหนดและเส้นเชื่อม 3 คลัสเตอร์ (ML ●, Data ■, Full-Stack ▲) ตามช่วงความกว้างจอ */
function buildConstellation(isMobile: boolean, initialTrack: ClusterKind) {
  const rand = mulberry32(isMobile ? 202604 : 202611);
  const clusters: { kind: ClusterKind; count: number; cx: number; cy: number; rx: number; ry: number }[] = isMobile
    ? [
        { kind: "ml", count: 6, cx: 0.72, cy: 0.16, rx: 0.18, ry: 0.08 },
        { kind: "data", count: 5, cx: 0.82, cy: 0.34, rx: 0.14, ry: 0.09 },
        { kind: "stack", count: 5, cx: 0.72, cy: 0.52, rx: 0.18, ry: 0.09 },
      ]
    : [
        { kind: "ml", count: 14, cx: 0.67, cy: 0.22, rx: 0.14, ry: 0.11 },
        { kind: "data", count: 12, cx: 0.82, cy: 0.44, rx: 0.12, ry: 0.12 },
        { kind: "stack", count: 12, cx: 0.66, cy: 0.65, rx: 0.15, ry: 0.11 },
      ];

  const nodes: ManifoldNode[] = [];
  for (const cluster of clusters) {
    for (let i = 0; i < cluster.count; i++) {
      const angle = (i / cluster.count) * Math.PI * 2 + rand() * 0.65;
      const dist = 0.28 + rand() * 0.72;
      // ตรึงโหนดทั้งหมดไว้ในคอลัมน์บรรณาธิการฝั่งขวา (nx >= 0.50) เพื่อไม่ให้ชนชื่อและหัวข้อฝั่งซ้าย
      const nx = Math.min(0.96, Math.max(0.5, cluster.cx + Math.cos(angle) * cluster.rx * dist));
      const ny = Math.min(0.88, Math.max(0.08, cluster.cy + Math.sin(angle) * cluster.ry * dist));
      nodes.push({
        nx,
        ny,
        x: 0,
        y: 0,
        kind: cluster.kind,
        radius: isMobile ? 3 + rand() * 1.1 : 3.2 + rand() * 1.5,
        phaseX: rand() * Math.PI * 2,
        phaseY: rand() * Math.PI * 2,
        speed: 0.00045 + rand() * 0.00045,
        amp: isMobile ? 3.5 + rand() * 3.5 : 5 + rand() * 6,
        act: cluster.kind === initialTrack ? 1 : 0.2,
      });
    }
  }

  const edges: ManifoldEdge[] = [];
  const intraLimit = isMobile ? 0.28 : 0.19;
  const bridgeLimit = isMobile ? 0.25 : 0.2;

  for (let i = 0; i < nodes.length; i++) {
    const a = nodes[i];
    const intraCandidates: { j: number; d: number }[] = [];
    const bridgeCandidates: { j: number; d: number }[] = [];

    for (let j = i + 1; j < nodes.length; j++) {
      const b = nodes[j];
      const d = Math.hypot(a.nx - b.nx, a.ny - b.ny);
      if (a.kind === b.kind && d < intraLimit) {
        intraCandidates.push({ j, d });
      } else if (a.kind !== b.kind && d < bridgeLimit) {
        bridgeCandidates.push({ j, d });
      }
    }

    intraCandidates.sort((u, v) => u.d - v.d);
    for (const { j } of intraCandidates.slice(0, 3)) {
      edges.push({ a: i, b: j, kind: a.kind });
    }

    bridgeCandidates.sort((u, v) => u.d - v.d);
    if (bridgeCandidates.length > 0 && i % 3 === 0) {
      edges.push({ a: i, b: bridgeCandidates[0].j, kind: "bridge" });
    }
  }

  return { nodes, edges };
}

/** วาดรูปทรง marker ตามหมวด skill (● ML, ■ Data, ▲ Full-Stack) ให้ตรงกับกราฟทั้งเว็บ */
function drawMarker(ctx: CanvasRenderingContext2D, kind: ClusterKind, x: number, y: number, r: number) {
  ctx.beginPath();
  if (kind === "ml") {
    ctx.arc(x, y, r, 0, Math.PI * 2);
  } else if (kind === "data") {
    const side = r * 1.75;
    ctx.rect(x - side / 2, y - side / 2, side, side);
  } else {
    const h = r * 1.15;
    ctx.moveTo(x, y - h);
    ctx.lineTo(x + h * 0.95, y + h * 0.82);
    ctx.lineTo(x - h * 0.95, y + h * 0.82);
    ctx.closePath();
  }
  ctx.fill();
}

const MANIFOLD_CURVES: Record<ClusterKind, { y1: number; cy1: number; cy2: number; y2: number }> = {
  ml: { y1: 0.74, cy1: 0.34, cy2: 0.44, y2: 0.1 },
  data: { y1: 0.24, cy1: 0.62, cy2: 0.32, y2: 0.68 },
  stack: { y1: 0.82, cy1: 0.56, cy2: 0.24, y2: 0.48 },
};

/**
 * พื้นหลัง Latent-Space Constellation บน HTML5 2D Canvas (โหลดแบบ lazy จาก HeroSection):
 * แสดงกลุ่มดาวจุดข้อมูล 3 สายงาน เส้นแบ่งเขต decision manifold และแรงดึงเคอร์เซอร์นุ่มนวล
 * หยุด rAF ทันทีเมื่อพ้น viewport หรือซ่อนแท็บ และวาดภาพนิ่งเฟรมเดียวเมื่อผู้ใช้ลด motion
 */
export default function NeuralManifoldCanvas({
  activeTrack,
  onReady,
}: {
  activeTrack: HeroTrack["id"];
  onReady?: () => void;
}) {
  const canvasRef = useRef<HTMLCanvasElement>(null);
  const activeTrackRef = useRef<ClusterKind>(activeTrack);
  const onReadyRef = useRef(onReady);
  const pulseStartRef = useRef<number>(0);
  const drawStaticRef = useRef<(() => void) | null>(null);

  useEffect(() => {
    onReadyRef.current = onReady;
  }, [onReady]);

  useEffect(() => {
    const changed = activeTrackRef.current !== activeTrack;
    activeTrackRef.current = activeTrack;
    if (changed) {
      pulseStartRef.current = performance.now();
      drawStaticRef.current?.();
    }
  }, [activeTrack]);

  useEffect(() => {
    const canvas = canvasRef.current;
    if (!canvas) return;
    const ctx = canvas.getContext("2d");
    if (!ctx) return;
    const section = canvas.closest("section");

    const reducedQuery = window.matchMedia("(prefers-reduced-motion: reduce)");
    const finePointerQuery = window.matchMedia("(pointer: fine)");

    let palette = readThemePalette();
    let width = 0;
    let height = 0;
    let isMobile = window.innerWidth < 768;
    let dpr = 1;
    let constellation = buildConstellation(isMobile, activeTrackRef.current);

    let isVisible = true;
    let isDocVisible = !document.hidden;
    let rafId = 0;

    // เคอร์เซอร์แบบ lerp: ทำให้โหนดขยับรับเมาส์อย่างลื่นไม่กระชาก
    const pointer = { x: 0, y: 0, tx: 0, ty: 0, active: false, strength: 0 };
    const curveState = { ...MANIFOLD_CURVES[activeTrackRef.current] };

    const updateSize = () => {
      const rect = canvas.getBoundingClientRect();
      const nextWidth = Math.max(1, rect.width);
      const nextHeight = Math.max(1, rect.height);
      const nextMobile = window.innerWidth < 768;
      const nextDpr = Math.min(window.devicePixelRatio || 1, nextMobile ? 1.5 : 2);

      if (nextMobile !== isMobile) {
        isMobile = nextMobile;
        constellation = buildConstellation(isMobile, activeTrackRef.current);
      }

      width = nextWidth;
      height = nextHeight;
      dpr = nextDpr;
      canvas.width = Math.round(width * dpr);
      canvas.height = Math.round(height * dpr);
      ctx.setTransform(dpr, 0, 0, dpr, 0, 0);
    };

    const renderFrame = (now: number, animated: boolean) => {
      if (width <= 0 || height <= 0) return;
      ctx.clearRect(0, 0, width, height);

      const currentTrack = activeTrackRef.current;
      const targetCurve = MANIFOLD_CURVES[currentTrack];
      const curveLerp = animated ? 0.08 : 1;
      curveState.y1 += (targetCurve.y1 - curveState.y1) * curveLerp;
      curveState.cy1 += (targetCurve.cy1 - curveState.cy1) * curveLerp;
      curveState.cy2 += (targetCurve.cy2 - curveState.cy2) * curveLerp;
      curveState.y2 += (targetCurve.y2 - curveState.y2) * curveLerp;

      if (animated) {
        pointer.strength += ((pointer.active ? 1 : 0) - pointer.strength) * 0.09;
        pointer.x += (pointer.tx - pointer.x) * 0.12;
        pointer.y += (pointer.ty - pointer.y) * 0.12;
      } else {
        pointer.strength = 0;
      }

      const waveShift = animated ? Math.sin(now * 0.00055) * 14 : 0;

      // 1. เส้นโค้ง Decision Manifold สองชั้นด้านหลังกลุ่มดาว (เริ่มจากครึ่งขวาเพื่อเว้นพื้นที่ชื่อและข้อความฝั่งซ้าย)
      const startX = isMobile ? width * 0.25 : width * 0.46;
      const endX = width * 0.98;
      ctx.save();
      ctx.lineCap = "round";
      ctx.setLineDash([5, 6]);
      ctx.lineWidth = 1.25;
      ctx.strokeStyle = palette.margin;
      ctx.globalAlpha = 0.28;
      ctx.beginPath();
      ctx.moveTo(startX, height * curveState.y1);
      ctx.bezierCurveTo(
        startX + (endX - startX) * 0.35,
        height * curveState.cy1 + waveShift,
        startX + (endX - startX) * 0.7,
        height * curveState.cy2 - waveShift,
        endX,
        height * curveState.y2
      );
      ctx.stroke();

      ctx.setLineDash([2, 7]);
      ctx.lineWidth = 1;
      ctx.strokeStyle = palette.accent;
      ctx.globalAlpha = 0.24;
      ctx.beginPath();
      ctx.moveTo(startX + 24, height * Math.min(0.92, curveState.y1 + 0.09));
      ctx.bezierCurveTo(
        startX + (endX - startX) * 0.38,
        height * curveState.cy1 - waveShift * 0.8 + 18,
        startX + (endX - startX) * 0.72,
        height * curveState.cy2 + waveShift * 0.8 + 14,
        endX,
        height * Math.max(0.08, curveState.y2 - 0.06)
      );
      ctx.stroke();
      ctx.restore();

      // 2. อัปเดตตำแหน่งโหนด (ลอยเบา ๆ + แรงดึงเคอร์เซอร์เมื่อใช้เมาส์)
      const attractRadius = isMobile ? 0 : 185;
      for (const node of constellation.nodes) {
        const targetAct = node.kind === currentTrack ? 1 : 0.22;
        node.act += (targetAct - node.act) * (animated ? 0.09 : 1);

        const baseX = node.nx * width;
        const baseY = node.ny * height;
        const driftX = animated ? Math.sin(now * node.speed + node.phaseX) * node.amp : 0;
        const driftY = animated ? Math.cos(now * node.speed * 0.9 + node.phaseY) * node.amp : 0;

        let pullX = 0;
        let pullY = 0;
        if (animated && pointer.strength > 0.01 && attractRadius > 0) {
          const dx = pointer.x - (baseX + driftX);
          const dy = pointer.y - (baseY + driftY);
          const dist = Math.hypot(dx, dy);
          if (dist > 1 && dist < attractRadius) {
            const weight = Math.pow(1 - dist / attractRadius, 2) * pointer.strength;
            const maxShift = 15;
            pullX = (dx / dist) * maxShift * weight;
            pullY = (dy / dist) * maxShift * weight;
          }
        }

        node.x = baseX + driftX + pullX;
        node.y = baseY + driftY + pullY;
      }

      // 3. เส้นเชื่อม Synaptic และคลื่น pulse ตอนเปลี่ยนสายงาน
      const pulseElapsed = pulseStartRef.current > 0 ? now - pulseStartRef.current : -1;
      const pulseProgress = animated && pulseElapsed >= 0 && pulseElapsed < 920 ? pulseElapsed / 920 : -1;

      ctx.save();
      for (let i = 0; i < constellation.edges.length; i++) {
        const edge = constellation.edges[i];
        const a = constellation.nodes[edge.a];
        const b = constellation.nodes[edge.b];
        const isActiveEdge = edge.kind === currentTrack;

        ctx.beginPath();
        ctx.moveTo(a.x, a.y);
        ctx.lineTo(b.x, b.y);

        if (isActiveEdge) {
          ctx.strokeStyle = palette.pen;
          ctx.lineWidth = 1.25;
          ctx.globalAlpha = (isMobile ? 0.16 : 0.24) + (isMobile ? 0.08 : 0.14) * Math.min(a.act, b.act);
        } else if (edge.kind === "bridge") {
          ctx.strokeStyle = palette.rule;
          ctx.lineWidth = 0.9;
          ctx.globalAlpha = isMobile ? 0.24 : 0.34;
        } else {
          ctx.strokeStyle = palette.key;
          ctx.lineWidth = 0.9;
          ctx.globalAlpha = isMobile ? 0.07 : 0.1;
        }
        ctx.stroke();

        // ส่งจุดแสง pulse วิ่งตามเส้นเมื่อเพิ่งสลับ track
        if (isActiveEdge && pulseProgress >= 0) {
          const offset = (i % 5) * 0.06;
          const localP = Math.min(1, Math.max(0, (pulseProgress - offset) / 0.72));
          if (localP > 0 && localP < 1) {
            const px = a.x + (b.x - a.x) * localP;
            const py = a.y + (b.y - a.y) * localP;
            ctx.beginPath();
            ctx.fillStyle = palette.pen;
            ctx.globalAlpha = Math.sin(localP * Math.PI) * 0.85;
            ctx.arc(px, py, 2.1, 0, Math.PI * 2);
            ctx.fill();
          }
        }
      }

      // 4. เส้นใยบาง ๆ เชื่อมเคอร์เซอร์กับโหนดใกล้เคียงบน desktop
      if (animated && pointer.strength > 0.05 && attractRadius > 0) {
        for (const node of constellation.nodes) {
          const dist = Math.hypot(pointer.x - node.x, pointer.y - node.y);
          if (dist < 135) {
            ctx.beginPath();
            ctx.moveTo(pointer.x, pointer.y);
            ctx.lineTo(node.x, node.y);
            ctx.strokeStyle = node.kind === currentTrack ? palette.pen : palette.accent;
            ctx.lineWidth = 0.85;
            ctx.globalAlpha = (1 - dist / 135) * 0.22 * pointer.strength;
            ctx.stroke();
          }
        }
      }

      // 5. วาดโหนดทั้ง 3 รูปทรง (● ■ ▲)
      for (const node of constellation.nodes) {
        const active = node.kind === currentTrack;
        const scale = 0.9 + node.act * 0.42;
        const radius = node.radius * scale;

        if (active) {
          ctx.fillStyle = palette.pen;
          ctx.globalAlpha = (isMobile ? 0.08 : 0.14) * node.act;
          ctx.beginPath();
          ctx.arc(node.x, node.y, radius * 2.35, 0, Math.PI * 2);
          ctx.fill();
        }

        ctx.fillStyle = active ? palette.pen : palette.key;
        ctx.globalAlpha = active ? (isMobile ? 0.45 : 0.78) : isMobile ? 0.14 : 0.22;
        drawMarker(ctx, node.kind, node.x, node.y, radius);
      }
      ctx.restore();
    };

    const stopLoop = () => {
      if (rafId) {
        cancelAnimationFrame(rafId);
        rafId = 0;
      }
    };

    let readyNotified = false;
    const notifyReady = () => {
      if (readyNotified) return;
      readyNotified = true;
      onReadyRef.current?.();
    };

    const tick = (now: number) => {
      rafId = 0;
      if (reducedQuery.matches || !isVisible || !isDocVisible) return;
      renderFrame(now, true);
      notifyReady();
      rafId = requestAnimationFrame(tick);
    };

    const syncLoop = () => {
      if (reducedQuery.matches) {
        stopLoop();
        renderFrame(performance.now(), false);
        notifyReady();
        return;
      }
      if (isVisible && isDocVisible && !rafId) {
        rafId = requestAnimationFrame(tick);
      } else if ((!isVisible || !isDocVisible) && rafId) {
        stopLoop();
      }
    };

    drawStaticRef.current = () => {
      if (reducedQuery.matches) renderFrame(performance.now(), false);
    };

    updateSize();
    syncLoop();

    const resizeObserver = new ResizeObserver(() => {
      updateSize();
      if (reducedQuery.matches) renderFrame(performance.now(), false);
    });
    resizeObserver.observe(canvas);

    const visibilityObserver = new IntersectionObserver(
      (entries) => {
        const latest = entries.at(-1);
        if (!latest) return;
        isVisible = latest.isIntersecting;
        syncLoop();
      },
      { threshold: 0 }
    );
    visibilityObserver.observe(canvas);

    const themeObserver = new MutationObserver(() => {
      palette = readThemePalette();
      if (reducedQuery.matches) renderFrame(performance.now(), false);
    });
    themeObserver.observe(document.documentElement, { attributes: true, attributeFilter: ["data-theme"] });

    const onVisibilityChange = () => {
      isDocVisible = !document.hidden;
      syncLoop();
    };

    const onPointerMove = (e: PointerEvent) => {
      if (!finePointerQuery.matches || reducedQuery.matches) return;
      const rect = canvas.getBoundingClientRect();
      pointer.tx = e.clientX - rect.left;
      pointer.ty = e.clientY - rect.top;
      if (!pointer.active) {
        pointer.x = pointer.tx;
        pointer.y = pointer.ty;
      }
      pointer.active = true;
    };

    const onPointerLeave = () => {
      pointer.active = false;
    };

    document.addEventListener("visibilitychange", onVisibilityChange);
    reducedQuery.addEventListener("change", syncLoop);
    section?.addEventListener("pointermove", onPointerMove);
    section?.addEventListener("pointerleave", onPointerLeave);

    return () => {
      stopLoop();
      drawStaticRef.current = null;
      resizeObserver.disconnect();
      visibilityObserver.disconnect();
      themeObserver.disconnect();
      document.removeEventListener("visibilitychange", onVisibilityChange);
      reducedQuery.removeEventListener("change", syncLoop);
      section?.removeEventListener("pointermove", onPointerMove);
      section?.removeEventListener("pointerleave", onPointerLeave);
      // คืนหน่วยความจำ GPU buffer ทันทีเมื่อย่อจอจนถอด canvas ออก
      canvas.width = 0;
      canvas.height = 0;
    };
  }, []);

  return <canvas ref={canvasRef} aria-hidden="true" className="pointer-events-none absolute inset-0 size-full" />;
}
