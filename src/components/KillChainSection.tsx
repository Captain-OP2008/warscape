import { useCallback, useEffect, useMemo, useRef, useState } from 'react';
import { Check, Pause, Play, RotateCcw, SkipForward } from 'lucide-react';
import { useInView, prefersReducedMotion } from '../lib/hooks';
import SectionHeader from './SectionHeader';

type Mode = 'linear' | 'network';

interface StageDef {
  key: string;
  no: string;
  cn: string;
  en: string;
  desc: string;
  linearLog: string;
  networkLog: string;
}

const STAGES: StageDef[] = [
  {
    key: 'find',
    no: '01',
    cn: '发现',
    en: 'FIND',
    desc: '传感器捕捉目标信号',
    linearLog: '卫星过顶，情报人员发现可疑热源与雷达辐射信号。',
    networkLog: '多源传感器持续扫描，AI 自动标记异常热源与电磁信号。',
  },
  {
    key: 'fix',
    no: '02',
    cn: '定位',
    en: 'FIX',
    desc: '多源交叉，确认坐标',
    linearLog: '人工比对卫星图像与电子侦察数据，逐级上报确认坐标。',
    networkLog: '光学、SAR 与电子侦察自动交叉定位，实时生成精确坐标。',
  },
  {
    key: 'track',
    no: '03',
    cn: '跟踪',
    en: 'TRACK',
    desc: '持续监视，预测机动',
    linearLog: '目标开始机动，跟踪任务等待下一颗卫星过顶，出现监视空窗。',
    networkLog: '多星与无人机接力跟踪，算法预测机动路线并持续更新。',
  },
  {
    key: 'target',
    no: '04',
    cn: '瞄准',
    en: 'TARGET',
    desc: '分配火力，下达决心',
    linearLog: '目标信息逐级上报至战区指挥所，等待人工审批火力分配。',
    networkLog: '指挥节点与射手共享态势图，系统推荐最优火力单元并获确认。',
  },
  {
    key: 'engage',
    no: '05',
    cn: '交战',
    en: 'ENGAGE',
    desc: '射手发射，弹药飞行',
    linearLog: '远程火力单元接收射击诸元，完成准备后发射制导火箭弹。',
    networkLog: '最近射手即时接单，在目标离开射程前完成发射。',
  },
  {
    key: 'assess',
    no: '06',
    cn: '评估',
    en: 'ASSESS',
    desc: '战损评估，决定再打击',
    linearLog: '等待卫星下次过顶，先以无人机回传画面进行初步战损评估。',
    networkLog: '打击后数十秒内多源回传，确认目标失能，链路闭合。',
  },
];

const MODE_CFG: Record<
  Mode,
  {
    label: string;
    sub: string;
    totalLabel: string;
    realDur: number[];
    simDur: number[];
    tag: string;
  }
> = {
  linear: {
    label: '传统杀伤链',
    sub: '线性 · 逐级上报',
    totalLabel: '18:00',
    realDur: [2.1, 2.2, 2.3, 1.9, 1.8, 1.6],
    simDur: [180, 240, 300, 150, 120, 90],
    tag: 'LINEAR CHAIN',
  },
  network: {
    label: '杀伤网',
    sub: '网络化 · 并行协同',
    totalLabel: '04:00',
    realDur: [0.9, 0.9, 0.9, 0.7, 0.8, 0.7],
    simDur: [45, 50, 55, 35, 30, 25],
    tag: 'KILL WEB',
  },
};

const TARGET_POS: [number, number][] = [
  [566, 314],
  [534, 300],
  [498, 286],
  [462, 274],
  [462, 274],
  [462, 274],
  [462, 274],
];

const NODE_ISR: [number, number] = [124, 108];
const NODE_C2: [number, number] = [142, 348];
const NODE_STRIKER: [number, number] = [638, 122];
const NODE_SAT2: [number, number] = [232, 62];
const NODE_UAV: [number, number] = [688, 386];

function formatTime(totalSeconds: number) {
  const s = Math.max(0, Math.round(totalSeconds));
  const m = Math.floor(s / 60);
  const sec = s % 60;
  return `${String(m).padStart(2, '0')}:${String(sec).padStart(2, '0')}`;
}

function TacticalMap({ stage, elapsed, mode }: { stage: number; elapsed: number; mode: Mode }) {
  const complete = stage >= 6;
  const s = complete ? 6 : stage;
  const isNetwork = mode === 'network';
  const targetPos = TARGET_POS[Math.min(6, s)];
  const [tx, ty] = targetPos;

  // 导弹沿二次贝塞尔曲线飞行
  const t = s === 4 ? Math.min(1, elapsed) : 0;
  const p0 = NODE_STRIKER;
  const p1: [number, number] = [566, 246];
  const p2: [number, number] = [tx, ty];
  const mx = (1 - t) * (1 - t) * p0[0] + 2 * (1 - t) * t * p1[0] + t * t * p2[0];
  const my = (1 - t) * (1 - t) * p0[1] + 2 * (1 - t) * t * p1[1] + t * t * p2[1];

  const showFix = s >= 1 && s <= 3;
  const showTrack = s >= 2 && s <= 3;
  const showOrder = s >= 3 && s <= 4;
  const showStrike = s === 4;
  const showBda = s >= 5;
  const targetStruck = s >= 5;
  const targetFaint = s === 0;
  const targetLocked = s >= 3;

  return (
    <svg className="tactical-map-svg" viewBox="0 0 760 440" preserveAspectRatio="xMidYMid meet" role="img" aria-label="杀伤链推演示意图">
      <defs>
        <pattern id="tacGrid" width="38" height="38" patternUnits="userSpaceOnUse">
          <path d="M38 0 H0 V38" fill="none" stroke="rgba(237,233,220,0.055)" strokeWidth="1" />
        </pattern>
        <pattern id="tacGridBold" width="190" height="190" patternUnits="userSpaceOnUse">
          <path d="M190 0 H0 V190" fill="none" stroke="rgba(237,233,220,0.09)" strokeWidth="1" />
        </pattern>
        <radialGradient id="tacVignette" cx="50%" cy="50%" r="72%">
          <stop offset="0%" stopColor="rgba(10,14,11,0)" />
          <stop offset="100%" stopColor="rgba(5,8,6,0.82)" />
        </radialGradient>
        <radialGradient id="tacBlast" cx="50%" cy="50%" r="50%">
          <stop offset="0%" stopColor="rgba(255,160,90,0.85)" />
          <stop offset="45%" stopColor="rgba(255,91,46,0.32)" />
          <stop offset="100%" stopColor="rgba(255,91,46,0)" />
        </radialGradient>
      </defs>

      <rect width="760" height="440" fill="#080c09" />
      <rect width="760" height="440" fill="url(#tacGrid)" />
      <rect width="760" height="440" fill="url(#tacGridBold)" />

      {/* 地形等高线 */}
      <g fill="none" stroke="rgba(237,233,220,0.075)" strokeWidth="1">
        <path d="M-20 208 C60 176 130 188 178 224 C226 260 280 252 318 226 C356 200 420 206 458 238" />
        <path d="M-20 236 C66 204 124 216 168 248 C214 282 274 278 308 248 C350 214 414 224 446 250" />
        <path d="M-20 264 C62 234 118 246 158 274 C202 304 266 302 298 272" />
        <path d="M520 66 C568 42 628 52 676 84 C712 108 748 104 780 90" />
        <path d="M540 90 C580 70 624 76 660 100 C694 122 728 124 780 110" />
        <path d="M248 352 C300 320 380 326 428 352 C476 378 530 380 588 358 C640 338 700 346 780 378" />
        <path d="M272 378 C318 352 384 356 424 378 C468 402 526 404 576 384" />
      </g>
      <g fill="rgba(237,233,220,0.022)" stroke="rgba(237,233,220,0.07)" strokeWidth="1">
        <path d="M40 74 C84 42 156 46 190 80 C212 102 192 136 152 146 C106 158 48 138 32 108 Z" />
        <path d="M330 86 C374 66 430 76 448 104 C462 126 434 150 392 150 C350 150 316 128 330 86 Z" />
        <path d="M612 300 C650 282 706 290 720 316 C732 340 700 360 662 360 C624 360 592 336 612 300 Z" />
      </g>
      {/* 道路/河流 */}
      <path d="M-10 408 C120 380 190 322 258 306 C338 286 398 320 470 344 C548 370 640 386 770 352" fill="none" stroke="rgba(120,160,150,0.22)" strokeWidth="2.2" />
      <path d="M-10 408 C120 380 190 322 258 306 C338 286 398 320 470 344 C548 370 640 386 770 352" fill="none" stroke="rgba(120,160,150,0.4)" strokeWidth="0.8" strokeDasharray="2 8" />

      {/* 雷达底环 */}
      <g transform={`translate(${NODE_ISR[0]} ${NODE_ISR[1]})`}>
        <circle r="34" fill="none" stroke="rgba(237,233,220,0.12)" strokeWidth="1" />
        <circle r="68" fill="none" stroke="rgba(237,233,220,0.075)" strokeWidth="1" strokeDasharray="3 6" />
        <circle r="102" fill="none" stroke="rgba(194,226,107,0.1)" strokeWidth="1" />
        <g className="radar-sweep">
          <path d="M0 0 L96 -34 A102 102 0 0 1 100 14 Z" fill="url(#sweepGrad)" opacity={s === 0 ? 0.95 : 0.5} />
          <line x1="0" y1="0" x2="102" y2="0" stroke="rgba(194,226,107,0.6)" strokeWidth="1.2" />
        </g>
        <defs>
          <linearGradient id="sweepGrad" x1="0" y1="0" x2="1" y2="0">
            <stop offset="0%" stopColor="rgba(194,226,107,0.28)" />
            <stop offset="100%" stopColor="rgba(194,226,107,0)" />
          </linearGradient>
        </defs>
      </g>

      {/* 网络化链路（杀伤网模式） */}
      {isNetwork && (
        <g fill="none" stroke="rgba(194,226,107,0.3)" strokeWidth="1.1" strokeDasharray="4 6">
          <path d={`M${NODE_ISR[0]} ${NODE_ISR[1]} L${NODE_STRIKER[0]} ${NODE_STRIKER[1]}`} className="tac-dash-flow" />
          <path d={`M${NODE_C2[0]} ${NODE_C2[1]} L${NODE_SAT2[0]} ${NODE_SAT2[1]}`} />
          <path d={`M${NODE_C2[0]} ${NODE_C2[1]} L${NODE_UAV[0]} ${NODE_UAV[1]}`} />
          <path d={`M${NODE_UAV[0]} ${NODE_UAV[1]} L${NODE_STRIKER[0]} ${NODE_STRIKER[1]}`} />
          <path d={`M${NODE_SAT2[0]} ${NODE_SAT2[1]} L${NODE_STRIKER[0]} ${NODE_STRIKER[1]}`} />
        </g>
      )}

      {/* 线性链路：ISR → C2 */}
      {!isNetwork && (
        <>
          <path
            d={`M${NODE_ISR[0]} ${NODE_ISR[1]} L${NODE_C2[0]} ${NODE_C2[1]}`}
            fill="none"
            stroke={s >= 1 && s <= 3 ? 'rgba(255,91,46,0.7)' : 'rgba(237,233,220,0.16)'}
            strokeWidth="1.4"
            strokeDasharray="5 6"
            className={s >= 1 && s <= 3 ? 'tac-dash-flow' : undefined}
          />
          <path
            d={`M${NODE_C2[0]} ${NODE_C2[1]} L${NODE_STRIKER[0]} ${NODE_STRIKER[1]}`}
            fill="none"
            stroke={s === 3 || s === 4 ? 'rgba(255,91,46,0.75)' : 'rgba(237,233,220,0.16)'}
            strokeWidth="1.4"
            strokeDasharray="5 6"
            className={s === 3 || s === 4 ? 'tac-dash-flow' : undefined}
          />
        </>
      )}

      {/* 发现：扫描线 */}
      {s === 0 && (
        <g>
          <line x1={NODE_ISR[0]} y1={NODE_ISR[1]} x2={tx} y2={ty} stroke="rgba(194,226,107,0.55)" strokeWidth="1.2" strokeDasharray="6 6" className="tac-dash-flow" />
          <circle cx={tx} cy={ty} r="30" fill="none" stroke="rgba(194,226,107,0.35)" strokeWidth="1" strokeDasharray="3 5" />
        </g>
      )}

      {/* 定位：多源交汇 */}
      {showFix && (
        <g fill="none" strokeWidth="1.1">
          <line x1={NODE_SAT2[0]} y1={NODE_SAT2[1]} x2={tx} y2={ty} stroke="rgba(194,226,107,0.55)" strokeDasharray="5 5" className="tac-dash-flow" />
          <line x1={NODE_UAV[0]} y1={NODE_UAV[1]} x2={tx} y2={ty} stroke="rgba(194,226,107,0.45)" strokeDasharray="5 5" className="tac-dash-flow" />
          <line x1={NODE_ISR[0]} y1={NODE_ISR[1]} x2={tx} y2={ty} stroke="rgba(194,226,107,0.5)" strokeDasharray="5 5" className="tac-dash-flow" />
        </g>
      )}

      {/* 跟踪：轨迹与预测 */}
      {showTrack && (
        <g fill="none">
          <path d="M566 314 L534 300 L498 286 L462 274" stroke="rgba(255,91,46,0.6)" strokeWidth="1.6" strokeDasharray="3 5" />
          {[
            [566, 314],
            [534, 300],
            [498, 286],
          ].map(([x, y]) => (
            <circle key={x} cx={x} cy={y} r="3" fill="rgba(255,91,46,0.8)" />
          ))}
          <ellipse cx={tx - 28} cy={ty + 4} rx="54" ry="24" fill="rgba(255,91,46,0.05)" stroke="rgba(255,91,46,0.45)" strokeWidth="1.1" strokeDasharray="4 5" transform={`rotate(-18 ${tx - 28} ${ty + 4})`} />
          <text x={tx - 88} y={ty + 42} fill="rgba(255,91,46,0.75)" fontSize="8" fontFamily="'JetBrains Mono', monospace" letterSpacing="1">PREDICTED TRACK</text>
        </g>
      )}

      {/* 瞄准：指挥链路高亮 */}
      {showOrder && (
        <g>
          <path
            d={`M${NODE_C2[0]} ${NODE_C2[1]} L${NODE_STRIKER[0]} ${NODE_STRIKER[1]}`}
            fill="none"
            stroke="#ff5b2e"
            strokeWidth="2"
            strokeDasharray="8 8"
            className="tac-dash-flow"
          />
          <circle cx={NODE_STRIKER[0]} cy={NODE_STRIKER[1]} r="34" fill="none" stroke="rgba(255,91,46,0.55)" strokeWidth="1.2" strokeDasharray="4 5" className="tac-spin" />
          <text x={NODE_C2[0] + 16} y={NODE_C2[1] - 30} fill="#ff5b2e" fontSize="8.5" fontFamily="'JetBrains Mono', monospace" letterSpacing="1.2">FIRE ORDER // APPROVED</text>
        </g>
      )}

      {/* 交战：弹道 */}
      {showStrike && (
        <g>
          <path d={`M${p0[0]} ${p0[1]} Q${p1[0]} ${p1[1]} ${p2[0]} ${p2[1]}`} fill="none" stroke="rgba(255,91,46,0.55)" strokeWidth="1.8" strokeDasharray="7 6" />
          <g transform={`translate(${mx} ${my}) rotate(${Math.atan2(p2[1] - p1[1], p2[0] - p1[0]) * (180 / Math.PI)})`}>
            <path d="M22 0 L-12 -7 L-6 0 L-12 7 Z" fill="#ff5b2e" />
            <circle r="18" fill="rgba(255,91,46,0.16)" />
          </g>
          {t > 0.86 && (
            <g>
              <circle cx={tx} cy={ty} r={36 + t * 14} fill="url(#tacBlast)" />
              <circle cx={tx} cy={ty} r="46" fill="none" stroke="rgba(255,140,80,0.6)" strokeWidth="1.5" />
            </g>
          )}
        </g>
      )}

      {/* 评估 */}
      {showBda && (
        <g fill="none">
          <circle cx={tx} cy={ty} r="44" stroke="#c2e26b" strokeWidth="1.5" strokeDasharray="10 6" className="tac-spin" />
          <circle cx={tx} cy={ty} r="64" stroke="rgba(194,226,107,0.35)" strokeWidth="1" strokeDasharray="3 6" />
          <path d={`M${tx - 74} ${ty - 48} H${tx - 52} M${tx - 74} ${ty - 48} V${ty - 26}`} stroke="#c2e26b" strokeWidth="1.8" />
          <path d={`M${tx + 74} ${ty - 48} H${tx + 52} M${tx + 74} ${ty - 48} V${ty - 26}`} stroke="#c2e26b" strokeWidth="1.8" />
          <rect className="map-bda" x={tx + 50} y={ty - 96} width="132" height="24" rx="2" fill="rgba(11,16,12,0.9)" stroke="rgba(194,226,107,0.6)" strokeWidth="1" />
          <text x={tx + 60} y={ty - 80} fill="#c2e26b" fontSize="9" fontFamily="'JetBrains Mono', monospace" letterSpacing="1.2">BDA: TARGET NEUTRALIZED</text>
        </g>
      )}

      {/* 传感器节点 */}
      <g>
        <circle cx={NODE_SAT2[0]} cy={NODE_SAT2[1]} r="16" fill="#0b100c" stroke={showFix ? '#c2e26b' : 'rgba(237,233,220,0.36)'} strokeWidth="1.6" />
        <path d={`M${NODE_SAT2[0] - 7} ${NODE_SAT2[1]} H${NODE_SAT2[0] + 7} M${NODE_SAT2[0]} ${NODE_SAT2[1] - 7} V${NODE_SAT2[1] + 7}`} stroke={showFix ? '#c2e26b' : 'rgba(237,233,220,0.55)'} strokeWidth="1.4" />
        <rect x={NODE_SAT2[0] - 20} y={NODE_SAT2[1] + 22} width="88" height="16" fill="rgba(8,12,9,0.72)" />
        <text x={NODE_SAT2[0] - 16} y={NODE_SAT2[1] + 34} fill="rgba(237,233,220,0.65)" fontSize="9" fontFamily="'JetBrains Mono', monospace" letterSpacing="0.8">SAT-02 · SAR</text>
      </g>
      <g>
        <circle cx={NODE_UAV[0]} cy={NODE_UAV[1]} r="16" fill="#0b100c" stroke={showFix ? '#c2e26b' : 'rgba(237,233,220,0.36)'} strokeWidth="1.6" />
        <path d={`M${NODE_UAV[0] - 9} ${NODE_UAV[1] + 4} L${NODE_UAV[0]} ${NODE_UAV[1] - 7} L${NODE_UAV[0] + 9} ${NODE_UAV[1] + 4} Z`} fill="none" stroke={showFix ? '#c2e26b' : 'rgba(237,233,220,0.55)'} strokeWidth="1.4" />
        <text x={NODE_UAV[0] - 34} y={NODE_UAV[1] - 24} fill="rgba(237,233,220,0.65)" fontSize="9" fontFamily="'JetBrains Mono', monospace" letterSpacing="0.8">UAV-03 · EO</text>
      </g>

      {/* ISR 节点 */}
      <g>
        <circle cx={NODE_ISR[0]} cy={NODE_ISR[1]} r="21" fill="#0b100c" stroke="rgba(237,233,220,0.72)" strokeWidth="1.8" />
        <circle cx={NODE_ISR[0]} cy={NODE_ISR[1]} r="28" fill="none" stroke={s === 0 ? 'rgba(194,226,107,0.7)' : 'rgba(237,233,220,0.2)'} strokeWidth="1.2" strokeDasharray="3 5" className={s === 0 ? 'tac-spin' : undefined} />
        <path d={`M${NODE_ISR[0]} ${NODE_ISR[1] - 9} L${NODE_ISR[0] + 9} ${NODE_ISR[1]} L${NODE_ISR[0]} ${NODE_ISR[1] + 9} L${NODE_ISR[0] - 9} ${NODE_ISR[1]} Z`} fill="none" stroke="#ede9dc" strokeWidth="1.5" />
        <circle cx={NODE_ISR[0]} cy={NODE_ISR[1]} r="3" fill="#c2e26b" />
        <text x={NODE_ISR[0] - 22} y={NODE_ISR[1] + 42} fill="rgba(237,233,220,0.8)" fontSize="10" fontFamily="'JetBrains Mono', monospace" letterSpacing="0.8">ISR-01</text>
        <text x={NODE_ISR[0] - 22} y={NODE_ISR[1] + 55} fill="rgba(237,233,220,0.42)" fontSize="8.5" fontFamily="'JetBrains Mono', monospace" letterSpacing="0.6">SATELLITE / RADAR</text>
      </g>

      {/* C2 节点 */}
      <g>
        <rect x={NODE_C2[0] - 21} y={NODE_C2[1] - 21} width="42" height="42" rx="4" fill="#0b100c" stroke="rgba(237,233,220,0.72)" strokeWidth="1.8" transform={`rotate(45 ${NODE_C2[0]} ${NODE_C2[1]})`} />
        <rect x={NODE_C2[0] - 12} y={NODE_C2[1] - 12} width="24" height="24" fill="none" stroke={s >= 3 && s <= 4 ? '#ff5b2e' : 'rgba(237,233,220,0.5)'} strokeWidth="1.4" />
        <circle cx={NODE_C2[0]} cy={NODE_C2[1]} r="4" fill={s >= 3 && s <= 4 ? '#ff5b2e' : '#ede9dc'} />
        <text x={NODE_C2[0] - 28} y={NODE_C2[1] + 42} fill="rgba(237,233,220,0.8)" fontSize="10" fontFamily="'JetBrains Mono', monospace" letterSpacing="0.8">C2 NODE</text>
        <text x={NODE_C2[0] - 28} y={NODE_C2[1] + 55} fill="rgba(237,233,220,0.42)" fontSize="8.5" fontFamily="'JetBrains Mono', monospace" letterSpacing="0.6">JOINT COMMAND</text>
      </g>

      {/* 射手节点 */}
      <g>
        <polygon
          points={`${NODE_STRIKER[0]},${NODE_STRIKER[1] - 25} ${NODE_STRIKER[0] + 23},${NODE_STRIKER[1] - 12} ${NODE_STRIKER[0] + 23},${NODE_STRIKER[1] + 13} ${NODE_STRIKER[0]},${NODE_STRIKER[1] + 25} ${NODE_STRIKER[0] - 23},${NODE_STRIKER[1] + 13} ${NODE_STRIKER[0] - 23},${NODE_STRIKER[1] - 12}`}
          fill="#0b100c"
          stroke={s === 4 ? '#ff5b2e' : 'rgba(237,233,220,0.72)'}
          strokeWidth="1.8"
        />
        <path d={`M${NODE_STRIKER[0] - 10} ${NODE_STRIKER[1] + 6} L${NODE_STRIKER[0] - 2} ${NODE_STRIKER[1] - 8} L${NODE_STRIKER[0] + 4} ${NODE_STRIKER[1] + 2} L${NODE_STRIKER[0] + 12} ${NODE_STRIKER[1] - 6}`} fill="none" stroke={s === 4 ? '#ff5b2e' : '#ede9dc'} strokeWidth="2" />
        <text x={NODE_STRIKER[0] - 30} y={NODE_STRIKER[1] - 38} fill="rgba(237,233,220,0.8)" fontSize="10" fontFamily="'JetBrains Mono', monospace" letterSpacing="0.8">STRIKER-1</text>
        <text x={NODE_STRIKER[0] - 30} y={NODE_STRIKER[1] - 26} fill="rgba(237,233,220,0.42)" fontSize="8.5" fontFamily="'JetBrains Mono', monospace" letterSpacing="0.6">LONG-RANGE FIRES</text>
      </g>

      {/* 目标 */}
      <g transform={`translate(${tx} ${ty})`}>
        {targetLocked && !targetStruck && (
          <circle r="34" fill="none" stroke="#ff5b2e" strokeWidth="1.4" strokeDasharray="8 5" className="tac-spin" />
        )}
        {targetLocked && !targetStruck && (
          <path d="M-44 0 H-30 M44 0 H30 M0 -44 V-30 M0 44 V30" stroke="#ff5b2e" strokeWidth="1.5" />
        )}
        <circle r="18" fill="rgba(8,12,9,0.88)" stroke={targetFaint ? 'rgba(237,233,220,0.38)' : targetStruck ? '#c2e26b' : '#ff5b2e'} strokeWidth="1.8" />
        <g opacity={targetFaint ? 0.55 : 1}>
          <rect x="-10" y="-6" width="20" height="10" rx="1.5" fill="none" stroke={targetStruck ? '#8e9a82' : '#ede9dc'} strokeWidth="1.4" />
          <line x1="-5" y1="-6" x2="2" y2="-12" stroke={targetStruck ? '#8e9a82' : '#ede9dc'} strokeWidth="1.4" />
          <circle cx="-6" cy="6" r="2" fill={targetStruck ? '#8e9a82' : '#ede9dc'} />
          <circle cx="6" cy="6" r="2" fill={targetStruck ? '#8e9a82' : '#ede9dc'} />
        </g>
        {targetStruck && <path d="M-11 -11 L11 11 M11 -11 L-11 11" stroke="#c2e26b" strokeWidth="2.2" />}
        {targetFaint && (
          <text x="0" y="-28" textAnchor="middle" fill="rgba(194,226,107,0.85)" fontSize="12" fontFamily="'JetBrains Mono', monospace">?</text>
        )}
        <text x="0" y="36" textAnchor="middle" fill={targetStruck ? '#c2e26b' : 'rgba(255,91,46,0.88)'} fontSize="8.5" fontFamily="'JetBrains Mono', monospace" letterSpacing="1.2">
          {targetStruck ? 'TARGET · NEUTRALIZED' : 'TARGET · TEL'}
        </text>
      </g>

      <rect width="760" height="440" fill="url(#tacVignette)" pointerEvents="none" />
    </svg>
  );
}

export default function KillChainSection() {
  const [mode, setMode] = useState<Mode>('linear');
  const [stage, setStage] = useState(0); // 0..5 进行中，6 完成
  const [elapsed, setElapsed] = useState(0); // 当前阶段进度 0..1
  const [playing, setPlaying] = useState(false);
  const [hasAutoStarted, setHasAutoStarted] = useState(false);
  const [panelRef, inView] = useInView<HTMLDivElement>({ threshold: 0.25, once: true });
  const reduced = useRef(false);

  useEffect(() => {
    reduced.current = prefersReducedMotion();
  }, []);

  const cfg = MODE_CFG[mode];
  const complete = stage >= 6;

  // 首次进入视口时自动开始
  useEffect(() => {
    if (inView && !hasAutoStarted) {
      setHasAutoStarted(true);
      if (!reduced.current) {
        setStage(0);
        setElapsed(0);
        setPlaying(true);
      }
    }
  }, [inView, hasAutoStarted]);

  // 播放计时
  useEffect(() => {
    if (!playing || stage >= 6) return;
    const duration = cfg.realDur[stage] * 1000;
    const startAt = performance.now() - elapsed * duration;
    const tick = () => {
      const e = Math.min(1, (performance.now() - startAt) / duration);
      setElapsed(e);
      if (e >= 1) {
        if (stage < 5) {
          setElapsed(0);
          setStage(stage + 1);
        } else {
          setElapsed(0);
          setStage(6);
          setPlaying(false);
        }
      }
    };
    const id = window.setInterval(tick, 60);
    return () => window.clearInterval(id);
    // eslint-disable-next-line react-hooks/exhaustive-deps
  }, [playing, stage, mode]);

  const restart = useCallback(
    (nextMode: Mode = mode, autoplay = true) => {
      setMode(nextMode);
      setStage(0);
      setElapsed(0);
      setPlaying(autoplay && !reduced.current);
      setHasAutoStarted(true);
    },
    [mode],
  );

  const step = useCallback(() => {
    setPlaying(false);
    if (stage >= 6) {
      setStage(0);
      setElapsed(0);
      return;
    }
    setElapsed(0);
    setStage((s) => (s >= 5 ? 6 : s + 1));
  }, [stage]);

  const jumpTo = (index: number) => {
    setPlaying(false);
    setElapsed(0);
    setStage(index);
  };

  const togglePlay = () => {
    if (complete) {
      setStage(0);
      setElapsed(0);
      setPlaying(true);
      return;
    }
    setPlaying((p) => !p);
  };

  const simSeconds = useMemo(() => {
    if (complete) return cfg.simDur.reduce((a, b) => a + b, 0);
    const before = cfg.simDur.slice(0, stage).reduce((a, b) => a + b, 0);
    return before + cfg.simDur[stage] * elapsed;
  }, [cfg, stage, elapsed, complete]);

  const totalSim = cfg.simDur.reduce((a, b) => a + b, 0);
  const activeStage = STAGES[Math.min(5, stage)];

  return (
    <section className="section section-killchain" id="killchain">
      <div className="container">
        <SectionHeader
          no="08"
          en="KILL CHAIN SIMULATION"
          title={
            <>
              发现，<span className="serif-accent">只是开始</span>。
            </>
          }
          lede="从传感器捕捉到一个信号，到弹药命中目标并完成评估——中间隔着一条漫长而脆弱的链路。切换两种模式，看看“网络”如何把 18 分钟压缩到 4 分钟。"
          meta={
            <>
              <span>互动推演</span>
              <span className="dot-sep">·</span>
              <span>F2T2EA</span>
              <span className="dot-sep">·</span>
              <span>虚构想定</span>
            </>
          }
        />

        <div className="kill-modebar reveal">
          <div className="mode-switch" role="tablist" aria-label="选择推演模式">
            <button
              type="button"
              role="tab"
              aria-selected={mode === 'linear'}
              className={`mode-btn ${mode === 'linear' ? 'is-active' : ''}`}
              onClick={() => restart('linear')}
            >
              <span className="mode-name">传统杀伤链</span>
              <span className="mode-sub">线性 · 逐级上报</span>
              <span className="mode-time">≈ 18:00</span>
            </button>
            <button
              type="button"
              role="tab"
              aria-selected={mode === 'network'}
              className={`mode-btn ${mode === 'network' ? 'is-active' : ''}`}
              onClick={() => restart('network')}
            >
              <span className="mode-name">杀伤网</span>
              <span className="mode-sub">网络化 · 并行协同</span>
              <span className="mode-time">≈ 04:00</span>
            </button>
          </div>
          <p className="mode-note">
            <span className="live-dot" />
            想定：打击机动发射车 · 自动推演中可随时暂停或点击步骤跳转
          </p>
        </div>

        <div className="kill-console-wrap reveal">
          <div className={`kill-console ${complete ? 'is-complete' : ''}`} ref={panelRef}>
          <div className="kill-map">
            <TacticalMap stage={stage} elapsed={elapsed} mode={mode} />
            <div className="map-hud map-hud-tl">
              <span className="map-feed">
                <span className="live-dot" />
                TACTICAL FEED <i>//</i> 想定地图
              </span>
              <div className="map-stage">
                <span className="map-stage-no">{complete ? 'OK' : activeStage.no} / 06</span>
                <strong>
                  {complete ? '链路闭合' : activeStage.cn} <em>{complete ? 'COMPLETE' : activeStage.en}</em>
                </strong>
              </div>
            </div>
            <div className="map-hud map-hud-tr">
              <span>{cfg.tag}</span>
              <span className="map-clock-sm">T+ {formatTime(simSeconds)}</span>
            </div>
            <div className="map-hud map-hud-bl">
              <span className="legend"><i className="lg-dot lg-green" />传感器 / 数据链</span>
              <span className="legend"><i className="lg-dot lg-orange" />目标 / 打击</span>
              <span className="legend"><i className="lg-dash" />指挥 / 协同</span>
            </div>
            {complete && (
              <div className="map-complete">
                <span className="map-complete-icon">
                  <Check size={18} strokeWidth={2.4} />
                </span>
                <div>
                  <strong>推演完成 · {cfg.label}</strong>
                  <span>
                    闭环总耗时 <b>T+ {formatTime(totalSim)}</b>
                    {mode === 'network' ? ' — 比线性链路快约 4.5 倍' : ' — 切换“杀伤网”看看差别'}
                  </span>
                </div>
              </div>
            )}
          </div>

          <aside className="kill-side">
            <div className="kill-clock">
              <div className="kill-clock-top">
                <span className="mono-tag">SIM CLOCK</span>
                <span className="kill-clock-mode">{mode === 'linear' ? 'LINEAR' : 'NETWORK'}</span>
              </div>
              <div className="kill-clock-main">
                <span>T+</span>
                <strong>{formatTime(simSeconds)}</strong>
                <em>/ {cfg.totalLabel}</em>
              </div>
              <div className="kill-progress">
                {STAGES.map((st, i) => (
                  <span
                    key={st.key}
                    className={`kp-seg ${i < stage ? 'is-done' : ''} ${i === stage ? 'is-active' : ''}`}
                  >
                    <i style={i === stage && !complete ? { transform: `scaleX(${Math.max(0.02, elapsed)})` } : undefined} />
                  </span>
                ))}
              </div>
            </div>

            <ol className="kill-steps">
              {STAGES.map((st, i) => {
                const state = i < stage ? 'done' : i === stage ? 'active' : 'pending';
                return (
                  <li key={st.key} className={`kill-step is-${state}`}>
                    <button type="button" onClick={() => jumpTo(i)} aria-label={`跳转到${st.cn}阶段`}>
                      <span className="ks-no">
                        {state === 'done' ? <Check size={12} strokeWidth={2.8} /> : st.no}
                      </span>
                      <span className="ks-body">
                        <span className="ks-title">
                          {st.cn}
                          <em>{st.en}</em>
                          <span className="ks-dur">{formatTime(cfg.simDur[i])}</span>
                        </span>
                        <span className="ks-desc">{st.desc}</span>
                        {state === 'active' && !complete && (
                          <span className="ks-log">
                            <i>›</i> {mode === 'linear' ? st.linearLog : st.networkLog}
                          </span>
                        )}
                      </span>
                    </button>
                  </li>
                );
              })}
            </ol>

            {complete && (
              <div className="kill-result">
                <div className="kr-row">
                  <span>传统杀伤链</span>
                  <div className="kr-bar">
                    <i style={{ width: '100%' }} />
                  </div>
                  <b>18:00</b>
                </div>
                <div className="kr-row is-network">
                  <span>杀伤网</span>
                  <div className="kr-bar">
                    <i style={{ width: `${(240 / 1080) * 100}%` }} />
                  </div>
                  <b>04:00</b>
                </div>
                <p>不是某一环变快了，而是发现、定位、跟踪与决策从“串联”变为“并行”。</p>
              </div>
            )}

            <div className="kill-controls">
              <button type="button" className="btn btn-primary btn-sm kill-play" onClick={togglePlay}>
                {playing ? <Pause size={15} /> : <Play size={15} />}
                {complete ? '重新推演' : playing ? '暂停' : '播放'}
              </button>
              <button type="button" className="btn btn-ghost btn-sm" onClick={step}>
                <SkipForward size={15} />
                单步
              </button>
              <button type="button" className="btn btn-ghost btn-sm" onClick={() => restart(mode)}>
                <RotateCcw size={14} />
                重置
              </button>
            </div>
          </aside>
          </div>
        </div>

        <p className="fine-note reveal">
          注：以上为虚构教学想定，时间与流程经过简化与压缩，用于说明线性杀伤链与网络化杀伤网的差异，不代表任何真实武器系统或作战预案。
        </p>

        <div className="kill-notes">
          <article className="kill-note reveal">
            <span className="kn-no">A</span>
            <h3>线性杀伤链</h3>
            <span className="kn-en">F2T2EA / KILL CHAIN</span>
            <p>
              发现、定位、跟踪、瞄准、交战、评估六个环节首尾相接，任何一环被干扰或延迟，整条链路都会减速甚至断裂。它适合层级清晰的大规模作战，却在面对时间敏感目标时显得笨重。
            </p>
            <div className="kn-tags">
              <span>串联</span>
              <span>逐级审批</span>
              <span>易被切断</span>
            </div>
          </article>
          <article className="kill-note reveal" style={{ transitionDelay: '0.08s' }}>
            <span className="kn-no is-orange">B</span>
            <h3>杀伤网</h3>
            <span className="kn-en">KILL WEB / SENSOR-TO-SHOOTER</span>
            <p>
              把传感器、指挥节点与射手连接成可动态重组的网络。任何一个传感器都能为最佳射手提供目标，一个节点失效，其他节点立刻补位；多个环节并行推进，让“发现即打击”成为可能。
            </p>
            <div className="kn-tags">
              <span>动态组网</span>
              <span>并行处理</span>
              <span>冗余抗毁</span>
            </div>
          </article>
          <article className="kill-note reveal" style={{ transitionDelay: '0.16s' }}>
            <span className="kn-no">C</span>
            <h3>OODA 循环</h3>
            <span className="kn-en">OBSERVE · ORIENT · DECIDE · ACT</span>
            <p>
              约翰·博伊德提出：观察、调整、决策、行动。杀伤链解决的是“如何完成一次打击”，OODA 讨论的是“如何比对手更快地理解与适应”。真正的优势，往往来自打乱对手的循环，而非单纯加快自己的速度。
            </p>
            <div className="kn-tags">
              <span>观察</span>
              <span>调整</span>
              <span>决策</span>
              <span>行动</span>
            </div>
          </article>
        </div>

        <div className="kill-vuln reveal">
          <span className="kv-title">链路最脆弱的地方 / FRAGILE LINKS</span>
          <div className="kv-items">
            {[
              ['传感器', '被干扰、诱骗或遮蔽'],
              ['通信', '数据链被压制或切断'],
              ['决策', '信息过载与审批延迟'],
              ['目标', '假目标、诱饵与机动'],
              ['弹药', '产能不足与成本交换失衡'],
            ].map(([t, d]) => (
              <div key={t} className="kv-item">
                <strong>{t}</strong>
                <span>{d}</span>
              </div>
            ))}
          </div>
        </div>
      </div>
    </section>
  );
}
