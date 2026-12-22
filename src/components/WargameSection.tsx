import { useMemo, useState, type CSSProperties } from 'react';
import { Calculator, Crosshair, Info, RotateCcw, Truck } from 'lucide-react';
import SectionHeader from './SectionHeader';

type LabModel = 'lanchester' | 'salvo' | 'logistics';
type LanchesterMode = 'square' | 'linear';

function fmt(n: number, digits = 0) {
  return n.toLocaleString('en-US', { minimumFractionDigits: digits, maximumFractionDigits: digits });
}
function fmtInt(n: number) {
  return Math.round(n).toLocaleString('en-US');
}

/* ------------------------------------------------------------------ */
/* 1. Lanchester                                                       */
/* ------------------------------------------------------------------ */

interface SimPoint {
  t: number;
  r: number;
  b: number;
}

function runLanchester(mode: LanchesterMode, r0: number, b0: number, alpha: number, beta: number) {
  const redPower = mode === 'square' ? alpha * r0 * r0 : alpha * r0;
  const bluePower = mode === 'square' ? beta * b0 * b0 : beta * b0;
  const winner: 'red' | 'blue' | 'draw' =
    Math.abs(redPower - bluePower) < 1e-9 ? 'draw' : redPower > bluePower ? 'red' : 'blue';

  let redLeft = 0;
  let blueLeft = 0;
  if (winner === 'red') {
    redLeft =
      mode === 'square'
        ? Math.sqrt(Math.max(0, r0 * r0 - (beta / alpha) * b0 * b0))
        : Math.max(0, r0 - (beta / alpha) * b0);
  } else if (winner === 'blue') {
    blueLeft =
      mode === 'square'
        ? Math.sqrt(Math.max(0, b0 * b0 - (alpha / beta) * r0 * r0))
        : Math.max(0, b0 - (alpha / beta) * r0);
  }

  const dt = 0.01;
  let r = r0;
  let b = b0;
  let t = 0;
  let guard = 0;
  const points: SimPoint[] = [{ t: 0, r, b }];
  while (r > 0.0001 && b > 0.0001 && guard < 40000) {
    const dr = mode === 'square' ? -beta * b * dt : -beta * dt;
    const db = mode === 'square' ? -alpha * r * dt : -alpha * dt;
    r = Math.max(0, r + dr);
    b = Math.max(0, b + db);
    t += dt;
    guard += 1;
    if (guard % 8 === 0 || r <= 0 || b <= 0) points.push({ t, r, b });
  }
  const finalRed = winner === 'red' ? redLeft : 0;
  const finalBlue = winner === 'blue' ? blueLeft : 0;
  if (winner === 'draw') {
    t = mode === 'linear' ? Math.max(r0 / beta, b0 / alpha) : t;
  }
  points[points.length - 1] = { t, r: finalRed, b: finalBlue };

  return { points, winner, redLeft, blueLeft, redPower, bluePower, duration: t };
}

const lanchesterPresets: {
  id: string;
  label: string;
  mode: LanchesterMode;
  r0: number;
  b0: number;
  alpha: number;
  beta: number;
  hint: string;
}[] = [
  {
    id: 'cannae',
    label: '坎尼会战 · 模型决定结论',
    mode: 'linear',
    r0: 50,
    b0: 86,
    alpha: 1.8,
    beta: 1,
    hint: '同一组数据：线性律下红方险胜（剩余约 2），平方律下蓝方大胜（剩余约 54）。模型假设本身就会改变结论。',
  },
  {
    id: 'gulf',
    label: '海湾战争 · 质量压倒数量',
    mode: 'square',
    r0: 100,
    b0: 120,
    alpha: 2.2,
    beta: 0.7,
    hint: '蓝方数量更多，但红方单兵效能约为其 3 倍；平方律下红方仍能以明显优势获胜。',
  },
  {
    id: 'swarm',
    label: '廉价蜂群 · 数量压倒质量',
    mode: 'square',
    r0: 150,
    b0: 60,
    alpha: 0.8,
    beta: 1.6,
    hint: '蓝方单兵效能是红方两倍，但红方数量是 2.5 倍；平方律放大了数量优势，红方反而获胜。',
  },
];

/* ------------------------------------------------------------------ */
/* 2. Salvo                                                            */
/* ------------------------------------------------------------------ */

function computeSalvo(n: number, c: number, pk: number, m: number) {
  const engaged = Math.min(n, Math.round(c), Math.round(m));
  const kills = engaged * pk;
  const leakers = Math.max(0, n - kills);
  const killRate = n > 0 ? kills / n : 0;
  const neededFor80 = (0.8 * n) / pk;
  const channelGap = Math.max(0, Math.ceil(neededFor80) - Math.round(c));
  const magazineGap = Math.max(0, Math.ceil(neededFor80) - Math.round(m));
  return { engaged, kills, leakers, killRate, neededFor80, channelGap, magazineGap };
}

const salvoPresets: {
  id: string;
  label: string;
  n: number;
  c: number;
  pk: number;
  m: number;
  ac: number;
  ic: number;
  hint: string;
}[] = [
  {
    id: 'drone',
    label: '无人机蜂群 · 成本不对称',
    n: 30,
    c: 4,
    pk: 0.65,
    m: 60,
    ac: 2,
    ic: 120,
    hint: '单波 30 架无人机，守方一次只能同时拦截 4 个目标——即便命中率 65%，仍有约 27 架突防，且每击落一架要付出百倍成本。',
  },
  {
    id: 'cruise',
    label: '巡航导弹齐射 · 通道瓶颈',
    n: 16,
    c: 6,
    pk: 0.6,
    m: 24,
    ac: 150,
    ic: 200,
    hint: '导弹单价高、数量有限，但 6 个火力通道面对 16 枚齐射仍会大量漏防；增加通道数或提高单发命中率，比单纯堆备弹更有效。',
  },
  {
    id: 'cheap',
    label: '低成本拦截弹 · 备弹充足',
    n: 24,
    c: 18,
    pk: 0.8,
    m: 80,
    ac: 3,
    ic: 4,
    hint: '当拦截弹足够便宜且通道充足时，成本交换比明显改善；但单波 24 个目标中仍可能有漏网，说明“通道数 × 命中率”才是关键。',
  },
];

/* ------------------------------------------------------------------ */
/* 3. Logistics                                                        */
/* ------------------------------------------------------------------ */

function computeLogistics(days: number, roundsPerDay: number, weight: number, aircraftCap: number, truckCap: number) {
  const totalRounds = days * roundsPerDay;
  const totalTons = (totalRounds * weight) / 1000;
  const dailyTons = (roundsPerDay * weight) / 1000;
  const sorties = Math.ceil(totalTons / aircraftCap);
  const trucks = Math.ceil(totalTons / truckCap);
  const trains = Math.ceil(totalTons / 3600);
  const containers = Math.ceil(totalTons / 20);
  return {
    totalRounds,
    totalTons,
    dailyTons,
    sorties,
    trucks,
    trains,
    containers,
    sortiesPerDay: sorties / days,
    containersPerDay: containers / days,
  };
}

const logisticsPresets: {
  id: string;
  label: string;
  days: number;
  rounds: number;
  weight: number;
  aircraft: number;
  truck: number;
}[] = [
  { id: 'artillery', label: '高强度炮战 · 30 天', days: 30, rounds: 6000, weight: 45, aircraft: 20, truck: 10 },
  { id: 'limited', label: '有限冲突 · 7 天', days: 7, rounds: 1500, weight: 45, aircraft: 20, truck: 10 },
  { id: 'major', label: '大规模战役 · 60 天', days: 60, rounds: 12000, weight: 60, aircraft: 30, truck: 15 },
];

/* ------------------------------------------------------------------ */
/* UI helpers                                                          */
/* ------------------------------------------------------------------ */

function Slider({
  label,
  value,
  min,
  max,
  step,
  unit,
  digits = 0,
  onChange,
  hint,
}: {
  label: string;
  value: number;
  min: number;
  max: number;
  step: number;
  unit?: string;
  digits?: number;
  onChange: (v: number) => void;
  hint?: string;
}) {
  const pct = ((value - min) / (max - min)) * 100;
  return (
    <label className="lab-control">
      <span className="lab-control-head">
        <span>
          {label}
          {hint && <em>{hint}</em>}
        </span>
        <strong>
          {fmt(value, digits)}
          {unit && <i>{unit}</i>}
        </strong>
      </span>
      <input
        type="range"
        min={min}
        max={max}
        step={step}
        value={value}
        onChange={(e) => onChange(Number(e.target.value))}
        style={{ '--pct': `${pct}%` } as CSSProperties}
      />
      <span className="lab-range-ends">
        <span>
          {fmt(min, digits)}
          {unit}
        </span>
        <span>
          {fmt(max, digits)}
          {unit}
        </span>
      </span>
    </label>
  );
}

const modelTabs: { id: LabModel; no: string; label: string; en: string; icon: typeof Calculator }[] = [
  { id: 'lanchester', no: '01', label: '兰彻斯特方程', en: 'LANCHESTER LAW', icon: Calculator },
  { id: 'salvo', no: '02', label: '饱和攻击与拦截', en: 'SALVO & INTERCEPTION', icon: Crosshair },
  { id: 'logistics', no: '03', label: '后勤压力测试', en: 'LOGISTICS LOAD', icon: Truck },
];

export default function WargameSection() {
  const [model, setModel] = useState<LabModel>('lanchester');

  /* --- Lanchester state --- */
  const [mode, setMode] = useState<LanchesterMode>(lanchesterPresets[0].mode);
  const [r0, setR0] = useState(lanchesterPresets[0].r0);
  const [b0, setB0] = useState(lanchesterPresets[0].b0);
  const [alpha, setAlpha] = useState(lanchesterPresets[0].alpha);
  const [beta, setBeta] = useState(lanchesterPresets[0].beta);
  const [activePreset, setActivePreset] = useState(lanchesterPresets[0].id);
  const [presetHint, setPresetHint] = useState(lanchesterPresets[0].hint);

  const sim = useMemo(() => runLanchester(mode, r0, b0, alpha, beta), [mode, r0, b0, alpha, beta]);

  const applyLanchesterPreset = (id: string) => {
    const p = lanchesterPresets.find((x) => x.id === id);
    if (!p) return;
    setMode(p.mode);
    setR0(p.r0);
    setB0(p.b0);
    setAlpha(p.alpha);
    setBeta(p.beta);
    setActivePreset(p.id);
    setPresetHint(p.hint);
  };

  const chart = useMemo(() => {
    const W = 660;
    const H = 292;
    const PL = 46;
    const PR = 18;
    const PT = 20;
    const PB = 38;
    const maxT = Math.max(0.5, sim.points[sim.points.length - 1].t);
    const maxY = Math.max(r0, b0, 1);
    const x = (t: number) => PL + (t / maxT) * (W - PL - PR);
    const y = (v: number) => PT + (1 - v / maxY) * (H - PT - PB);
    const line = (key: 'r' | 'b') =>
      sim.points.map((p, i) => `${i === 0 ? 'M' : 'L'}${x(p.t).toFixed(1)},${y(p[key]).toFixed(1)}`).join(' ');
    const ticks = [0, 0.25, 0.5, 0.75, 1].map((k) => ({
      v: maxY * k,
      y: y(maxY * k),
      xLabel: maxT * k,
      x: x(maxT * k),
    }));
    const last = sim.points[sim.points.length - 1];
    return {
      W,
      H,
      PL,
      PR,
      PT,
      PB,
      maxT,
      maxY,
      redPath: line('r'),
      bluePath: line('b'),
      ticks,
      redEnd: { x: x(last.t), y: y(last.r) },
      blueEnd: { x: x(last.t), y: y(last.b) },
    };
  }, [sim, r0, b0]);

  /* --- Salvo state --- */
  const [n, setN] = useState(salvoPresets[0].n);
  const [c, setC] = useState(salvoPresets[0].c);
  const [pk, setPk] = useState(salvoPresets[0].pk);
  const [m, setM] = useState(salvoPresets[0].m);
  const [ac, setAc] = useState(salvoPresets[0].ac);
  const [ic, setIc] = useState(salvoPresets[0].ic);
  const [salvoPreset, setSalvoPreset] = useState(salvoPresets[0].id);
  const [salvoHint, setSalvoHint] = useState(salvoPresets[0].hint);

  const salvo = useMemo(() => computeSalvo(n, c, pk, m), [n, c, pk, m]);
  const salvoCost = useMemo(() => {
    const defenderCost = salvo.engaged * ic;
    const attackerCost = n * ac;
    const costPerKill = salvo.kills > 0 ? defenderCost / salvo.kills : 0;
    const exchange = salvo.kills > 0 ? costPerKill / ac : 0;
    return { defenderCost, attackerCost, costPerKill, exchange };
  }, [salvo, n, ac, ic]);

  const applySalvoPreset = (id: string) => {
    const p = salvoPresets.find((x) => x.id === id);
    if (!p) return;
    setN(p.n);
    setC(p.c);
    setPk(p.pk);
    setM(p.m);
    setAc(p.ac);
    setIc(p.ic);
    setSalvoPreset(p.id);
    setSalvoHint(p.hint);
  };

  const salvoDots = useMemo(() => {
    const killed = Math.round(salvo.kills);
    return Array.from({ length: n }, (_, i) => i < killed);
  }, [n, salvo.kills]);

  /* --- Logistics state --- */
  const [days, setDays] = useState(logisticsPresets[0].days);
  const [rounds, setRounds] = useState(logisticsPresets[0].rounds);
  const [weight, setWeight] = useState(logisticsPresets[0].weight);
  const [aircraft, setAircraft] = useState(logisticsPresets[0].aircraft);
  const [truck, setTruck] = useState(logisticsPresets[0].truck);
  const [logPreset, setLogPreset] = useState(logisticsPresets[0].id);

  const logi = useMemo(() => computeLogistics(days, rounds, weight, aircraft, truck), [days, rounds, weight, aircraft, truck]);

  const applyLogPreset = (id: string) => {
    const p = logisticsPresets.find((x) => x.id === id);
    if (!p) return;
    setDays(p.days);
    setRounds(p.rounds);
    setWeight(p.weight);
    setAircraft(p.aircraft);
    setTruck(p.truck);
    setLogPreset(p.id);
  };

  const logiRows = [
    { label: '运输机架次', sub: `按单架次有效载重 ${aircraft} 吨`, value: logi.sorties, unit: '架次' },
    { label: '重型卡车车次', sub: `按每车 ${truck} 吨`, value: logi.trucks, unit: '车次' },
    { label: '铁路货运列车', sub: '按 60 节车皮 × 60 吨估算', value: logi.trains, unit: '列' },
    { label: '20 英尺集装箱', sub: '按每箱净载 20 吨', value: logi.containers, unit: '箱' },
  ];
  const logiMax = Math.max(...logiRows.map((r) => r.value), 1);

  const resetCurrent = () => {
    if (model === 'lanchester') applyLanchesterPreset(lanchesterPresets[0].id);
    if (model === 'salvo') applySalvoPreset(salvoPresets[0].id);
    if (model === 'logistics') applyLogPreset(logisticsPresets[0].id);
  };

  const winnerText = sim.winner === 'red' ? '红方获胜' : sim.winner === 'blue' ? '蓝方获胜' : '同归于尽 / 平局';

  return (
    <section className="section section-wargame" id="wargame">
      <div className="container">
        <SectionHeader
          no="10"
          en="WAR LAB · QUANTITATIVE MODELS"
          title={
            <>
              把战争，
              <br />
              放进<span className="serif-accent">方程</span>里。
            </>
          }
          lede="模型不是预言，而是把直觉摊开、逼你看清假设的工具。用三个经典模型亲手推演：兰彻斯特方程如何解释“数量 vs 质量”，饱和攻击如何算穿防空通道，以及一场炮战的后勤账单究竟有多重。"
          meta={
            <>
              <span>3 个交互模型</span>
              <span className="dot-sep">·</span>
              <span>实时计算</span>
              <span className="dot-sep">·</span>
              <span>可调预设</span>
            </>
          }
        />

        <div className="lab-tabs reveal" role="tablist" aria-label="选择推演模型">
          {modelTabs.map((t) => {
            const Icon = t.icon;
            return (
              <button
                key={t.id}
                type="button"
                role="tab"
                aria-selected={model === t.id}
                className={`lab-tab ${model === t.id ? 'is-active' : ''}`}
                onClick={() => setModel(t.id)}
              >
                <span className="lab-tab-no">{t.no}</span>
                <span className="lab-tab-icon">
                  <Icon size={18} strokeWidth={1.8} />
                </span>
                <span className="lab-tab-body">
                  <strong>{t.label}</strong>
                  <em>{t.en}</em>
                </span>
              </button>
            );
          })}
        </div>

        <div className="lab-console reveal">
          {model === 'lanchester' && (
            <>
              <div className="lab-controls">
                <div className="lab-panel-head">
                  <span className="mono-tag">INPUTS / 参数</span>
                  <button type="button" className="text-btn" onClick={resetCurrent}>
                    <RotateCcw size={12} /> 重置
                  </button>
                </div>

                <div className="lab-mode-switch" role="group" aria-label="选择兰彻斯特定律">
                  <button
                    type="button"
                    className={mode === 'square' ? 'is-active' : ''}
                    onClick={() => {
                      setMode('square');
                      setActivePreset('');
                    }}
                  >
                    平方律 <em>精确瞄准 · 全员交战</em>
                  </button>
                  <button
                    type="button"
                    className={mode === 'linear' ? 'is-active' : ''}
                    onClick={() => {
                      setMode('linear');
                      setActivePreset('');
                    }}
                  >
                    线性律 <em>面杀伤 · 正面受限</em>
                  </button>
                </div>

                <Slider label="红方初始兵力" value={r0} min={10} max={200} step={5} unit=" 单位" onChange={(v) => { setR0(v); setActivePreset(''); }} />
                <Slider label="蓝方初始兵力" value={b0} min={10} max={200} step={5} unit=" 单位" onChange={(v) => { setB0(v); setActivePreset(''); }} />
                <Slider label="红方单兵效能" hint="α" value={alpha} min={0.4} max={3} step={0.1} digits={1} onChange={(v) => { setAlpha(v); setActivePreset(''); }} />
                <Slider label="蓝方单兵效能" hint="β" value={beta} min={0.4} max={3} step={0.1} digits={1} onChange={(v) => { setBeta(v); setActivePreset(''); }} />

                <div className="lab-presets">
                  <span className="micro-title">预设情景 / PRESETS</span>
                  <div>
                    {lanchesterPresets.map((p) => (
                      <button
                        key={p.id}
                        type="button"
                        className={`chip chip-btn ${activePreset === p.id ? 'is-active' : ''}`}
                        onClick={() => applyLanchesterPreset(p.id)}
                      >
                        {p.label}
                      </button>
                    ))}
                  </div>
                </div>
              </div>

              <div className="lab-output">
                <div className="lab-result-top">
                  <div>
                    <span className="mono-tag">SIMULATION RESULT / 推演结果</span>
                    <h3 className={`lab-winner is-${sim.winner}`}>{winnerText}</h3>
                  </div>
                  <span className="lab-model-badge">{mode === 'square' ? '平方律 · Lanchester Square Law' : '线性律 · Lanchester Linear Law'}</span>
                </div>

                <div className="lab-metrics">
                  <div>
                    <span>红方剩余</span>
                    <strong>{fmt(sim.redLeft, 1)}</strong>
                    <em>初始 {r0}</em>
                  </div>
                  <div>
                    <span>蓝方剩余</span>
                    <strong>{fmt(sim.blueLeft, 1)}</strong>
                    <em>初始 {b0}</em>
                  </div>
                  <div>
                    <span>推演时长</span>
                    <strong>{fmt(sim.duration, 1)}</strong>
                    <em>时间单位</em>
                  </div>
                  <div>
                    <span>战力比（红 / 蓝）</span>
                    <strong>{fmt(sim.redPower / Math.max(sim.bluePower, 0.001), 2)}</strong>
                    <em>{mode === 'square' ? 'αR² : βB²' : 'αR : βB'}</em>
                  </div>
                </div>

                <div className="lab-chart-wrap">
                  <svg viewBox={`0 0 ${chart.W} ${chart.H}`} className="lab-chart" role="img" aria-label="红蓝双方兵力随时间变化曲线">
                    {chart.ticks.map((t, i) => (
                      <g key={i}>
                        <line x1={chart.PL} x2={chart.W - chart.PR} y1={t.y} y2={t.y} stroke="rgba(237,233,220,0.09)" strokeWidth="1" />
                        <text x={chart.PL - 9} y={t.y + 4} textAnchor="end" className="lab-axis-text">
                          {Math.round(t.v)}
                        </text>
                        <text x={t.x} y={chart.H - 12} textAnchor="middle" className="lab-axis-text">
                          {t.xLabel >= 10 ? t.xLabel.toFixed(0) : t.xLabel.toFixed(1)}
                        </text>
                      </g>
                    ))}
                    <line x1={chart.PL} x2={chart.PL} y1={chart.PT} y2={chart.H - chart.PB} stroke="rgba(237,233,220,0.28)" />
                    <line x1={chart.PL} x2={chart.W - chart.PR} y1={chart.H - chart.PB} y2={chart.H - chart.PB} stroke="rgba(237,233,220,0.28)" />
                    <path d={chart.bluePath} fill="none" stroke="#78b7a4" strokeWidth="2.4" strokeLinejoin="round" strokeLinecap="round" />
                    <path d={chart.redPath} fill="none" stroke="#ff5b2e" strokeWidth="2.4" strokeLinejoin="round" strokeLinecap="round" />
                    <circle cx={chart.redEnd.x} cy={chart.redEnd.y} r="4" fill="#ff5b2e" stroke="#0e120e" strokeWidth="2" />
                    <circle cx={chart.blueEnd.x} cy={chart.blueEnd.y} r="4" fill="#78b7a4" stroke="#0e120e" strokeWidth="2" />
                    <text x={chart.W - chart.PR} y={chart.H - 12} textAnchor="end" className="lab-axis-text">
                      时间 t
                    </text>
                  </svg>
                  <div className="lab-legend">
                    <span><i className="is-red" /> 红方兵力</span>
                    <span><i className="is-blue" /> 蓝方兵力</span>
                    <span className="lab-chart-note">曲线按微分方程数值模拟；纵轴为战斗力单位</span>
                  </div>
                </div>

                <div className="lab-insight">
                  <Info size={15} />
                  <div>
                    <p>{activePreset ? presetHint : '拖动左侧参数，观察不同兵力与效能对比下的曲线变化；也可以选择预设情景进行对照。'}</p>
                    <p className="lab-formula">
                      {mode === 'square'
                        ? '平方律：dR/dt = −β·B，dB/dt = −α·R。双方全员瞄准射击，损失率与对方兵力成正比，数量优势被平方放大。'
                        : '线性律：dR/dt = −β，dB/dt = −α。只有正面/面杀伤在起作用，每单位时间损失固定，胜负取决于 α·R 与 β·B 的线性比较。'}
                    </p>
                  </div>
                </div>
              </div>
            </>
          )}

          {model === 'salvo' && (
            <>
              <div className="lab-controls">
                <div className="lab-panel-head">
                  <span className="mono-tag">INPUTS / 参数</span>
                  <button type="button" className="text-btn" onClick={resetCurrent}>
                    <RotateCcw size={12} /> 重置
                  </button>
                </div>

                <Slider label="单波来袭目标数" hint="N" value={n} min={4} max={120} step={1} unit=" 个" onChange={(v) => { setN(v); setSalvoPreset(''); }} />
                <Slider label="同时拦截通道" hint="C" value={c} min={1} max={24} step={1} unit=" 个" onChange={(v) => { setC(v); setSalvoPreset(''); }} />
                <Slider label="单发拦截概率" hint="Pk" value={pk} min={0.1} max={0.95} step={0.05} digits={2} onChange={(v) => { setPk(v); setSalvoPreset(''); }} />
                <Slider label="可用拦截弹" hint="M" value={m} min={4} max={200} step={1} unit=" 枚" onChange={(v) => { setM(v); setSalvoPreset(''); }} />
                <div className="lab-control-row">
                  <Slider label="攻方单价" value={ac} min={1} max={300} step={1} unit=" 万美元" onChange={(v) => { setAc(v); setSalvoPreset(''); }} />
                  <Slider label="守方拦截弹单价" value={ic} min={1} max={600} step={1} unit=" 万美元" onChange={(v) => { setIc(v); setSalvoPreset(''); }} />
                </div>

                <div className="lab-presets">
                  <span className="micro-title">预设情景 / PRESETS</span>
                  <div>
                    {salvoPresets.map((p) => (
                      <button
                        key={p.id}
                        type="button"
                        className={`chip chip-btn ${salvoPreset === p.id ? 'is-active' : ''}`}
                        onClick={() => applySalvoPreset(p.id)}
                      >
                        {p.label}
                      </button>
                    ))}
                  </div>
                </div>
              </div>

              <div className="lab-output">
                <div className="lab-result-top">
                  <div>
                    <span className="mono-tag">SALVO RESULT / 单波拦截推演</span>
                    <h3 className={`lab-winner ${salvo.killRate >= 0.8 ? 'is-red' : 'is-blue'}`}>
                      突防率 {fmt((1 - salvo.killRate) * 100, 1)}%
                    </h3>
                  </div>
                  <span className="lab-model-badge">单波次 · 通道受限模型</span>
                </div>

                <div className="lab-metrics">
                  <div>
                    <span>成功拦截</span>
                    <strong>{fmt(salvo.kills, 1)}</strong>
                    <em>共 {n} 个目标</em>
                  </div>
                  <div>
                    <span>突防目标</span>
                    <strong>{fmt(salvo.leakers, 1)}</strong>
                    <em>拦截率 {fmt(salvo.killRate * 100, 1)}%</em>
                  </div>
                  <div>
                    <span>消耗拦截弹</span>
                    <strong>{salvo.engaged}</strong>
                    <em>备弹 {m} 枚</em>
                  </div>
                  <div>
                    <span>守方总花费</span>
                    <strong>{fmt(salvoCost.defenderCost, 0)}</strong>
                    <em>万美元</em>
                  </div>
                </div>

                <div className="salvo-visual">
                  <div className="salvo-dots" aria-hidden="true">
                    {salvoDots.map((killed, i) => (
                      <span key={i} className={killed ? 'is-killed' : 'is-leaker'} />
                    ))}
                  </div>
                  <div className="lab-legend">
                    <span><i className="is-teal" /> 拦截 / 击落</span>
                    <span><i className="is-red" /> 突防成功</span>
                    <span className="lab-chart-note">每个方块代表 1 个来袭目标（按期望值取整着色）</span>
                  </div>
                </div>

                <div className="salvo-cost">
                  <div>
                    <span className="micro-title">成本交换 / COST EXCHANGE</span>
                    <p>
                      攻方总成本 <strong>{fmt(salvoCost.attackerCost, 0)}</strong> 万美元 · 守方总成本{' '}
                      <strong>{fmt(salvoCost.defenderCost, 0)}</strong> 万美元 · 每击落 1 个目标平均花费{' '}
                      <strong>{fmt(salvoCost.costPerKill, 1)}</strong> 万美元
                    </p>
                  </div>
                  <div className="salvo-ratio">
                    <span>守方 / 攻方单件成本比</span>
                    <strong>{salvo.kills > 0 ? `${fmt(salvoCost.exchange, 1)} : 1` : '—'}</strong>
                    <em>数值越高，守方在经济上越吃亏</em>
                  </div>
                </div>

                <div className="lab-insight">
                  <Info size={15} />
                  <div>
                    <p>{salvoHint}</p>
                    <p className="lab-formula">
                      要达到 80% 拦截率，单波至少需要 <strong>{fmt(salvo.neededFor80, 1)}</strong> 个有效拦截通道/待发弹；当前通道缺口{' '}
                      <strong>{salvo.channelGap}</strong> 个，备弹缺口 <strong>{salvo.magazineGap}</strong> 枚。模型为单波次确定性期望，不含电子战、诱饵、漏警与可靠性因素。
                    </p>
                  </div>
                </div>
              </div>
            </>
          )}

          {model === 'logistics' && (
            <>
              <div className="lab-controls">
                <div className="lab-panel-head">
                  <span className="mono-tag">INPUTS / 参数</span>
                  <button type="button" className="text-btn" onClick={resetCurrent}>
                    <RotateCcw size={12} /> 重置
                  </button>
                </div>

                <Slider label="作战持续天数" value={days} min={3} max={90} step={1} unit=" 天" onChange={(v) => { setDays(v); setLogPreset(''); }} />
                <Slider label="每日炮弹消耗" value={rounds} min={500} max={20000} step={500} unit=" 发/日" onChange={(v) => { setRounds(v); setLogPreset(''); }} />
                <Slider label="单发重量" hint="如 155mm 榴弹约 43–47 kg" value={weight} min={10} max={130} step={5} unit=" kg" onChange={(v) => { setWeight(v); setLogPreset(''); }} />
                <Slider label="运输机单架次载重" value={aircraft} min={5} max={80} step={5} unit=" 吨" onChange={(v) => { setAircraft(v); setLogPreset(''); }} />
                <Slider label="重型卡车单车载重" value={truck} min={2} max={40} step={1} unit=" 吨" onChange={(v) => { setTruck(v); setLogPreset(''); }} />

                <div className="lab-presets">
                  <span className="micro-title">预设情景 / PRESETS</span>
                  <div>
                    {logisticsPresets.map((p) => (
                      <button
                        key={p.id}
                        type="button"
                        className={`chip chip-btn ${logPreset === p.id ? 'is-active' : ''}`}
                        onClick={() => applyLogPreset(p.id)}
                      >
                        {p.label}
                      </button>
                    ))}
                  </div>
                </div>
              </div>

              <div className="lab-output">
                <div className="lab-result-top">
                  <div>
                    <span className="mono-tag">LOGISTICS LOAD / 后勤账单</span>
                    <h3 className="lab-winner is-red">
                      {fmt(logi.totalTons, 0)} <small>吨弹药</small>
                    </h3>
                  </div>
                  <span className="lab-model-badge">{days} 天 · {fmt(logi.totalRounds, 0)} 发</span>
                </div>

                <div className="lab-metrics">
                  <div>
                    <span>每日弹药吨位</span>
                    <strong>{fmt(logi.dailyTons, 1)}</strong>
                    <em>吨 / 天</em>
                  </div>
                  <div>
                    <span>日均运输机架次</span>
                    <strong>{fmt(logi.sortiesPerDay, 1)}</strong>
                    <em>架次 / 天</em>
                  </div>
                  <div>
                    <span>总运输机架次</span>
                    <strong>{fmtInt(logi.sorties)}</strong>
                    <em>按 {aircraft} 吨 / 架次</em>
                  </div>
                  <div>
                    <span>日均集装箱</span>
                    <strong>{fmt(logi.containersPerDay, 1)}</strong>
                    <em>箱 / 天（20 吨箱）</em>
                  </div>
                </div>

                <div className="logi-bars">
                  {logiRows.map((row) => (
                    <div className="logi-bar-row" key={row.label}>
                      <div className="logi-bar-head">
                        <span>
                          <strong>{row.label}</strong>
                          <em>{row.sub}</em>
                        </span>
                        <b>
                          {fmtInt(row.value)} <i>{row.unit}</i>
                        </b>
                      </div>
                      <div className="logi-bar-track">
                        <span style={{ width: `${Math.max(2, (row.value / logiMax) * 100)}%` }} />
                      </div>
                    </div>
                  ))}
                </div>

                <div className="lab-insight">
                  <Info size={15} />
                  <div>
                    <p>
                      这还只是炮弹一项。真实的作战日耗还包括油料、饮用水、口粮、备件、医疗物资与人员轮换——所谓“牙齿与尾巴”，指的就是战斗部队背后这条庞大而脆弱的补给链。
                    </p>
                    <p className="lab-formula">
                      计算口径：总吨位 = 天数 × 日耗 × 单发重量；铁路按 60 节车皮 × 60 吨、集装箱按 20 英尺箱净载 20 吨估算。未计入包装、托盘、运输损耗与回程空载。
                    </p>
                  </div>
                </div>
              </div>
            </>
          )}
        </div>

        <p className="fine-note reveal">
          注：以上模型均为高度简化的教学工具，用于展示变量之间的关系，不能用于真实作战预测、采购评估或投资判断。兰彻斯特方程假设双方兵力连续可微、效能恒定；“线性律/平方律”的命名与适用条件在学术上有不同表述，本站采用最常见的形式。饱和攻击模型为单波次确定性期望，后勤模型未计入全部物资类别与损耗。
        </p>
      </div>
    </section>
  );
}
