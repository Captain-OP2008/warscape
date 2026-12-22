import { useEffect, useRef } from 'react';
import {
  geoContains,
  geoDistance,
  geoGraticule10,
  geoInterpolate,
  geoOrthographic,
  geoPath,
  type GeoProjection,
} from 'd3-geo';
import { feature } from 'topojson-client';
import landAtlas from 'world-atlas/land-110m.json';
import { prefersReducedMotion } from '../lib/hooks';

/* ---------- 预计算：陆地采样点（模块加载时执行一次） ---------- */
type LngLat = [number, number];

const landFeature: any = feature(landAtlas as any, (landAtlas as any).objects.land as any);

const landDots: LngLat[] = [];
for (let lat = -56; lat <= 80; lat += 2.05) {
  const step = 2.5 / Math.max(0.32, Math.cos((lat * Math.PI) / 180));
  for (let lon = -180; lon < 180; lon += step) {
    const p: LngLat = [lon, lat];
    if (geoContains(landFeature, p)) landDots.push(p);
  }
}

const graticule = geoGraticule10();

const hubs: { coord: LngLat; name: string }[] = [
  { coord: [116.4, 39.9], name: 'BEIJING' },
  { coord: [-77.0, 38.9], name: 'WASHINGTON' },
  { coord: [-0.1, 51.5], name: 'LONDON' },
  { coord: [37.6, 55.75], name: 'MOSCOW' },
  { coord: [55.3, 25.2], name: 'GULF' },
  { coord: [139.7, 35.7], name: 'TOKYO' },
  { coord: [103.8, 1.35], name: 'SINGAPORE' },
  { coord: [-47.9, -15.8], name: 'BRASILIA' },
  { coord: [151.2, -33.9], name: 'SYDNEY' },
  { coord: [31.2, 30.0], name: 'CAIRO' },
  { coord: [18.4, -33.9], name: 'CAPE TOWN' },
  { coord: [-99.1, 19.4], name: 'MEXICO CITY' },
];

const routes: [number, number][] = [
  [0, 1],
  [2, 3],
  [1, 5],
  [6, 8],
  [9, 4],
  [10, 7],
  [11, 2],
  [3, 4],
  [5, 6],
  [8, 0],
];

const HALF_PI = Math.PI / 2;
const IVORY = '237, 233, 220';
const ORANGE = '255, 91, 46';

function clamp(v: number, min: number, max: number) {
  return Math.min(max, Math.max(min, v));
}

export default function Globe() {
  const wrapRef = useRef<HTMLDivElement>(null);
  const canvasRef = useRef<HTMLCanvasElement>(null);
  const coordRef = useRef<HTMLSpanElement>(null);

  useEffect(() => {
    const wrap = wrapRef.current;
    const canvas = canvasRef.current;
    if (!wrap || !canvas) return;
    const ctx = canvas.getContext('2d');
    if (!ctx) return;

    const reduced = prefersReducedMotion();
    let width = 0;
    let height = 0;
    let dpr = 1;
    let raf = 0;
    let visible = true;
    let last = performance.now();
    let coordTimer = 0;

    const rot = {
      lambda: -68, // 中心经度 = -lambda
      phi: -22, // 中心纬度 = -phi
      velocity: 0,
      dragging: false,
      lastX: 0,
      lastY: 0,
    };

    const resize = () => {
      const rect = wrap.getBoundingClientRect();
      width = Math.max(240, rect.width);
      height = Math.max(240, rect.height);
      dpr = Math.min(2, window.devicePixelRatio || 1);
      canvas.width = Math.round(width * dpr);
      canvas.height = Math.round(height * dpr);
      canvas.style.width = `${width}px`;
      canvas.style.height = `${height}px`;
      if (reduced) draw(performance.now());
    };

    const draw = (now: number) => {
      const t = now / 1000;
      const W = width;
      const H = height;
      const isNarrow = W < 560;
      const cx = W * (isNarrow ? 0.5 : 0.54);
      const cy = H * 0.5;
      const R = Math.min(W * 0.4, H * 0.4);

      ctx.setTransform(dpr, 0, 0, dpr, 0, 0);
      ctx.clearRect(0, 0, W, H);

      const center: LngLat = [-rot.lambda, -rot.phi];
      const projection: GeoProjection = geoOrthographic()
        .scale(R)
        .translate([cx, cy])
        .rotate([rot.lambda, rot.phi])
        .clipAngle(90);
      const path = geoPath(projection, ctx);
      const visiblePoint = (p: LngLat) => geoDistance(p, center) < HALF_PI - 0.008;

      /* ---------- 外部仪器环 ---------- */
      ctx.save();
      ctx.translate(cx, cy);

      // 柔和外光
      const halo = ctx.createRadialGradient(0, 0, R * 0.86, 0, 0, R * 1.36);
      halo.addColorStop(0, 'rgba(255, 91, 46, 0.10)');
      halo.addColorStop(0.45, 'rgba(255, 91, 46, 0.035)');
      halo.addColorStop(1, 'rgba(255, 91, 46, 0)');
      ctx.fillStyle = halo;
      ctx.beginPath();
      ctx.arc(0, 0, R * 1.36, 0, Math.PI * 2);
      ctx.fill();

      // 刻度环
      const ringR = R * 1.085;
      ctx.strokeStyle = `rgba(${IVORY}, 0.13)`;
      ctx.lineWidth = 1;
      ctx.beginPath();
      ctx.arc(0, 0, ringR, 0, Math.PI * 2);
      ctx.stroke();

      const tickCount = 120;
      for (let i = 0; i < tickCount; i++) {
        const a = (i / tickCount) * Math.PI * 2 - Math.PI / 2;
        const major = i % 10 === 0;
        const r1 = ringR + (major ? 2 : 4);
        const r2 = ringR + (major ? 11 : 7);
        ctx.strokeStyle = major ? `rgba(${IVORY}, 0.42)` : `rgba(${IVORY}, 0.16)`;
        ctx.lineWidth = major ? 1.2 : 0.8;
        ctx.beginPath();
        ctx.moveTo(Math.cos(a) * r1, Math.sin(a) * r1);
        ctx.lineTo(Math.cos(a) * r2, Math.sin(a) * r2);
        ctx.stroke();
      }

      // 旋转的橙色弧段
      const spin = reduced ? 0.6 : t * 0.12;
      for (let k = 0; k < 3; k++) {
        const start = spin + (k * Math.PI * 2) / 3;
        const grad = ctx.createLinearGradient(
          Math.cos(start) * ringR,
          Math.sin(start) * ringR,
          Math.cos(start + 0.55) * ringR,
          Math.sin(start + 0.55) * ringR,
        );
        grad.addColorStop(0, `rgba(${ORANGE}, 0)`);
        grad.addColorStop(0.55, `rgba(${ORANGE}, 0.95)`);
        grad.addColorStop(1, `rgba(${ORANGE}, 0)`);
        ctx.strokeStyle = grad;
        ctx.lineWidth = 2.2;
        ctx.lineCap = 'round';
        ctx.beginPath();
        ctx.arc(0, 0, ringR + 4, start, start + 0.55);
        ctx.stroke();
      }

      // 外圈十字标记
      for (let k = 0; k < 4; k++) {
        const a = (k * Math.PI) / 2;
        const rr = ringR + 22;
        ctx.save();
        ctx.rotate(a);
        ctx.strokeStyle = `rgba(${ORANGE}, 0.7)`;
        ctx.lineWidth = 1.2;
        ctx.beginPath();
        ctx.moveTo(0, -rr - 5);
        ctx.lineTo(0, -rr + 5);
        ctx.moveTo(-5, -rr);
        ctx.lineTo(5, -rr);
        ctx.stroke();
        ctx.restore();
      }
      ctx.restore();

      /* ---------- 球体 ---------- */
      // 球体底色
      const ocean = ctx.createRadialGradient(cx - R * 0.3, cy - R * 0.34, R * 0.08, cx, cy, R * 1.02);
      ocean.addColorStop(0, '#131c16');
      ocean.addColorStop(0.55, '#0b110d');
      ocean.addColorStop(1, '#060906');
      ctx.save();
      ctx.beginPath();
      ctx.arc(cx, cy, R, 0, Math.PI * 2);
      ctx.clip();
      ctx.fillStyle = ocean;
      ctx.fillRect(cx - R, cy - R, R * 2, R * 2);

      // 球面网格（经纬线）
      ctx.beginPath();
      path(graticule);
      ctx.strokeStyle = `rgba(${IVORY}, 0.07)`;
      ctx.lineWidth = 0.7;
      ctx.stroke();

      // 陆地底色
      ctx.beginPath();
      path(landFeature);
      ctx.fillStyle = 'rgba(237, 233, 220, 0.055)';
      ctx.fill();
      ctx.strokeStyle = `rgba(${IVORY}, 0.12)`;
      ctx.lineWidth = 0.65;
      ctx.stroke();

      // 点阵大陆（单路径批量绘制）
      ctx.beginPath();
      for (let i = 0; i < landDots.length; i++) {
        const p = landDots[i];
        if (!visiblePoint(p)) continue;
        const xy = projection(p);
        if (!xy) continue;
        const dx = xy[0] - cx;
        const dy = xy[1] - cy;
        if (dx * dx + dy * dy > (R - 1.5) * (R - 1.5)) continue;
        const depth = Math.cos(geoDistance(p, center));
        const r = 0.7 + depth * 0.62;
        ctx.moveTo(xy[0] + r, xy[1]);
        ctx.arc(xy[0], xy[1], r, 0, Math.PI * 2);
      }
      ctx.fillStyle = `rgba(${IVORY}, 0.58)`;
      ctx.fill();

      // 球体内部暗角
      const vignette = ctx.createRadialGradient(cx, cy, R * 0.55, cx, cy, R);
      vignette.addColorStop(0, 'rgba(6, 9, 6, 0)');
      vignette.addColorStop(1, 'rgba(6, 9, 6, 0.62)');
      ctx.fillStyle = vignette;
      ctx.fillRect(cx - R, cy - R, R * 2, R * 2);
      ctx.restore();

      // 球体边缘
      ctx.beginPath();
      ctx.arc(cx, cy, R, 0, Math.PI * 2);
      ctx.strokeStyle = `rgba(${IVORY}, 0.26)`;
      ctx.lineWidth = 1.1;
      ctx.stroke();

      /* ---------- 航线弧 ---------- */
      const samples = 36;
      routes.forEach(([ai, bi], routeIndex) => {
        const a = hubs[ai].coord;
        const b = hubs[bi].coord;
        const interp = geoInterpolate(a, b);
        const period = 7.5 + (routeIndex % 4) * 1.4;
        const progress = reduced ? 0.55 : ((t + routeIndex * 1.93) % period) / period;
        const tail = 0.26;

        // 静态淡线
        ctx.beginPath();
        let pen = false;
        for (let s = 0; s <= samples; s++) {
          const p = interp(s / samples) as LngLat;
          if (!visiblePoint(p)) {
            pen = false;
            continue;
          }
          const xy = projection(p);
          if (!xy) {
            pen = false;
            continue;
          }
          if (!pen) {
            ctx.moveTo(xy[0], xy[1]);
            pen = true;
          } else {
            ctx.lineTo(xy[0], xy[1]);
          }
        }
        ctx.strokeStyle = `rgba(${ORANGE}, 0.13)`;
        ctx.lineWidth = 0.8;
        ctx.stroke();

        // 移动的光点与拖尾
        const p1 = clamp(progress, 0.001, 0.999);
        const p0 = clamp(progress - tail, 0.001, 0.999);
        let started = false;
        let endXY: [number, number] | null = null;
        const steps = 16;
        for (let s = 0; s <= steps; s++) {
          const u = p0 + ((p1 - p0) * s) / steps;
          const p = interp(u) as LngLat;
          const ok = visiblePoint(p);
          const xy = ok ? projection(p) : null;
          if (!xy) {
            if (started) {
              ctx.stroke();
              started = false;
              endXY = null;
            }
            continue;
          }
          if (!started) {
            ctx.beginPath();
            ctx.moveTo(xy[0], xy[1]);
            started = true;
          } else {
            ctx.lineTo(xy[0], xy[1]);
          }
          if (s === steps) endXY = xy as [number, number];
        }
        if (started) {
          const lastXY = endXY as [number, number] | null;
          const grad = ctx.createLinearGradient(
            lastXY ? lastXY[0] : cx,
            lastXY ? lastXY[1] : cy,
            lastXY ? lastXY[0] - (a[0] - b[0]) : cx,
            lastXY ? lastXY[1] - (a[1] - b[1]) : cy,
          );
          grad.addColorStop(0, `rgba(${ORANGE}, 0)`);
          grad.addColorStop(1, `rgba(${ORANGE}, 0.95)`);
          ctx.strokeStyle = grad;
          ctx.lineWidth = 1.5;
          ctx.stroke();
        }
        if (endXY) {
          ctx.beginPath();
          ctx.arc(endXY[0], endXY[1], 2.1, 0, Math.PI * 2);
          ctx.fillStyle = `rgba(${ORANGE}, 1)`;
          ctx.fill();
          ctx.beginPath();
          ctx.arc(endXY[0], endXY[1], 5.5, 0, Math.PI * 2);
          ctx.fillStyle = `rgba(${ORANGE}, 0.16)`;
          ctx.fill();
        }
      });

      /* ---------- 节点标记 ---------- */
      hubs.forEach((hub, i) => {
        if (!visiblePoint(hub.coord)) return;
        const xy = projection(hub.coord);
        if (!xy) return;
        const phase = reduced ? 0.4 : ((t * 0.55 + i * 0.37) % 1 + 1) % 1;
        ctx.beginPath();
        ctx.arc(xy[0], xy[1], 3 + phase * 12, 0, Math.PI * 2);
        ctx.strokeStyle = `rgba(${ORANGE}, ${0.55 * (1 - phase)})`;
        ctx.lineWidth = 1;
        ctx.stroke();

        ctx.beginPath();
        ctx.arc(xy[0], xy[1], 2.5, 0, Math.PI * 2);
        ctx.fillStyle = '#ff5b2e';
        ctx.fill();
        ctx.beginPath();
        ctx.arc(xy[0], xy[1], 5.2, 0, Math.PI * 2);
        ctx.strokeStyle = `rgba(${IVORY}, 0.45)`;
        ctx.lineWidth = 0.8;
        ctx.stroke();
      });

      /* ---------- 坐标读数 ---------- */
      coordTimer += 1;
      if (coordRef.current && coordTimer % 12 === 0) {
        const lat = -rot.phi;
        const lon = -rot.lambda;
        const latTxt = `${Math.abs(lat).toFixed(1)}°${lat >= 0 ? 'N' : 'S'}`;
        const lonTxt = `${Math.abs(lon).toFixed(1)}°${lon >= 0 ? 'E' : 'W'}`;
        coordRef.current.textContent = `${latTxt} / ${lonTxt}`;
      }
    };

    const loop = (now: number) => {
      raf = 0;
      const dt = Math.min(0.05, (now - last) / 1000);
      last = now;
      if (!rot.dragging) {
        if (reduced) {
          rot.velocity *= 0.85;
        } else {
          rot.lambda += (6.2 + rot.velocity) * dt;
          rot.velocity *= 0.94;
        }
        rot.phi += (-19 - rot.phi) * 0.012 * (reduced ? 0 : 1);
      }
      draw(now);
      if (visible) raf = requestAnimationFrame(loop);
    };

    const start = () => {
      if (raf) return;
      last = performance.now();
      raf = requestAnimationFrame(loop);
    };
    const stop = () => {
      if (raf) cancelAnimationFrame(raf);
      raf = 0;
    };

    /* ---------- 拖拽交互 ---------- */
    const onPointerDown = (e: PointerEvent) => {
      rot.dragging = true;
      rot.velocity = 0;
      rot.lastX = e.clientX;
      rot.lastY = e.clientY;
      canvas.setPointerCapture?.(e.pointerId);
      canvas.classList.add('is-dragging');
    };
    const onPointerMove = (e: PointerEvent) => {
      if (!rot.dragging) return;
      const dx = e.clientX - rot.lastX;
      const dy = e.clientY - rot.lastY;
      rot.lastX = e.clientX;
      rot.lastY = e.clientY;
      rot.lambda += dx * 0.26;
      rot.phi = clamp(rot.phi - dy * 0.22, -62, 62);
      if (reduced) draw(performance.now());
    };
    const endDrag = () => {
      if (!rot.dragging) return;
      rot.dragging = false;
      canvas.classList.remove('is-dragging');
    };
    const onPointerUp = (e: PointerEvent) => {
      endDrag();
      try {
        canvas.releasePointerCapture?.(e.pointerId);
      } catch {
        /* noop */
      }
    };

    const resizeObserver = new ResizeObserver(resize);
    resizeObserver.observe(wrap);
    resize();

    const visibilityObserver = new IntersectionObserver(
      (entries) => {
        visible = entries[0]?.isIntersecting ?? true;
        if (visible) start();
        else stop();
      },
      { threshold: 0.02 },
    );
    visibilityObserver.observe(wrap);

    canvas.addEventListener('pointerdown', onPointerDown);
    canvas.addEventListener('pointermove', onPointerMove);
    canvas.addEventListener('pointerup', onPointerUp);
    canvas.addEventListener('pointercancel', onPointerUp);
    canvas.addEventListener('pointerleave', endDrag);

    if (reduced) draw(performance.now());
    else start();

    return () => {
      stop();
      resizeObserver.disconnect();
      visibilityObserver.disconnect();
      canvas.removeEventListener('pointerdown', onPointerDown);
      canvas.removeEventListener('pointermove', onPointerMove);
      canvas.removeEventListener('pointerup', onPointerUp);
      canvas.removeEventListener('pointercancel', onPointerUp);
      canvas.removeEventListener('pointerleave', endDrag);
    };
  }, []);

  return (
    <div className="globe" ref={wrapRef}>
      <canvas ref={canvasRef} className="globe-canvas" aria-label="可拖拽旋转的点阵地球仪，展示全球节点与动态航线" />
      <div className="globe-hud hud-tl">
        <span className="live-dot" />
        <span>GLOBAL OVERWATCH</span>
        <em>// 态势示意</em>
      </div>
      <div className="globe-hud hud-tr">
        <span>SECTOR 07</span>
        <span className="hud-sep">/</span>
        <span>LIVE FEED</span>
      </div>
      <div className="globe-hud hud-bl">
        <span className="hud-cross">+</span>
        <span>拖拽旋转 · DRAG TO ROTATE</span>
      </div>
      <div className="globe-hud hud-br">
        <span className="hud-dim">CENTER</span>
        <span ref={coordRef} className="hud-coord">
          22.0°N / 68.0°E
        </span>
      </div>
    </div>
  );
}
