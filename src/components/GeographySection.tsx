import { useEffect, useMemo, useRef, useState } from 'react';
import { geoGraticule10, geoNaturalEarth1, geoPath } from 'd3-geo';
import { feature } from 'topojson-client';
import countriesAtlas from 'world-atlas/countries-110m.json';
import { chokepoints } from '../data/geography';
import SectionHeader from './SectionHeader';

const MAP_W = 1000;
const MAP_H = 500;

const atlas = countriesAtlas as any;
const landFeature: any = feature(atlas, atlas.objects.land);
const countriesFeature: any = feature(atlas, atlas.objects.countries);

const fitBox: any = {
  type: 'Polygon',
  coordinates: [
    [
      [-180, -56],
      [180, -56],
      [180, 84],
      [-180, 84],
      [-180, -56],
    ],
  ],
};

const projection = geoNaturalEarth1().fitExtent(
  [
    [14, 14],
    [MAP_W - 14, MAP_H - 14],
  ],
  fitBox,
);
const pathGen = geoPath(projection);
const landPath = pathGen(landFeature) ?? '';
const graticulePath = pathGen(geoGraticule10()) ?? '';

const markerPositions = chokepoints.map((cp) => {
  const p = projection([cp.lon, cp.lat]);
  return { id: cp.id, x: p ? p[0] : 0, y: p ? p[1] : 0 };
});

export default function GeographySection() {
  const [activeId, setActiveId] = useState(chokepoints[0].id);
  const active = chokepoints.find((c) => c.id === activeId) ?? chokepoints[0];
  const activeIndex = chokepoints.findIndex((c) => c.id === active.id);

  const activePos = useMemo(
    () => markerPositions.find((m) => m.id === active.id) ?? markerPositions[0],
    [active.id],
  );
  const mapScrollRef = useRef<HTMLDivElement>(null);

  // 小屏地图按横向滚动呈现：切换要冲时自动滚动到对应标记附近
  useEffect(() => {
    const el = mapScrollRef.current;
    if (!el) return;
    if (el.scrollWidth <= el.clientWidth + 2) return;
    const target = (activePos.x / MAP_W) * el.scrollWidth - el.clientWidth / 2;
    const clamped = Math.max(0, Math.min(el.scrollWidth - el.clientWidth, target));
    el.scrollTo({ left: clamped, behavior: 'smooth' });
  }, [activePos.x]);

  const step = (dir: number) => {
    const next = chokepoints[(activeIndex + dir + chokepoints.length) % chokepoints.length];
    setActiveId(next.id);
  };

  return (
    <section className="section section-geography" id="geography">
      <div className="container">
        <SectionHeader
          no="11"
          en="STRATEGIC GEOGRAPHY · CHOKEPOINTS ATLAS"
          title={
            <>
              地图上，
              <br />
              有些<span className="serif-accent">窄门</span>决定世界。
            </>
          }
          lede="马六甲、霍尔木兹、苏伊士、曼德、巴拿马……12 条海峡、运河与航道，承担着全球最密集的能源与货物流动，也集中了最多的军事博弈。地理不决定历史，但它持续为冲突设定边界与代价。"
          meta={
            <>
              <span>{chokepoints.length} 条战略要冲</span>
              <span className="dot-sep">·</span>
              <span>交互地图</span>
              <span className="dot-sep">·</span>
              <span>能源 · 贸易 · 军事</span>
            </>
          }
        />

        <div className="geo-layout reveal">
          <aside className="geo-list-col">
            <div className="geo-list-head">
              <span className="mono-tag">CHOKEPOINTS / {String(chokepoints.length).padStart(2, '0')}</span>
              <div className="battle-nav-mini">
                <button type="button" onClick={() => step(-1)} aria-label="上一处要冲">
                  ←
                </button>
                <button type="button" onClick={() => step(1)} aria-label="下一处要冲">
                  →
                </button>
              </div>
            </div>
            <div className="geo-list" role="tablist" aria-label="战略要冲列表">
              {chokepoints.map((cp) => (
                <button
                  key={cp.id}
                  type="button"
                  role="tab"
                  aria-selected={cp.id === active.id}
                  className={`geo-item ${cp.id === active.id ? 'is-active' : ''}`}
                  onClick={() => setActiveId(cp.id)}
                >
                  <span className="gi-no">{cp.no.slice(2)}</span>
                  <span className="gi-main">
                    <strong>{cp.name}</strong>
                    <em>{cp.region}</em>
                  </span>
                  <span className="gi-kind">{cp.kind}</span>
                </button>
              ))}
            </div>
            <div className="geo-list-note">
              <span className="live-dot" />
              点击列表或地图标记切换要冲
            </div>
          </aside>

          <div className="geo-main">
            <div className="geo-map-card">
              <div className="geo-map-top">
                <span className="mono-tag">STRATEGIC ATLAS / 全球咽喉要道</span>
                <span className="geo-coords">
                  {Math.abs(active.lat).toFixed(1)}°{active.lat >= 0 ? 'N' : 'S'} · {Math.abs(active.lon).toFixed(1)}°
                  {active.lon >= 0 ? 'E' : 'W'}
                </span>
              </div>
              <div className="geo-map-stage">
                <div className="geo-map-scroll" ref={mapScrollRef}>
                  <svg viewBox={`0 0 ${MAP_W} ${MAP_H}`} className="geo-map" role="img" aria-label="全球战略要冲分布示意图">
                  <defs>
                    <radialGradient id="geoGlow" cx="50%" cy="50%" r="50%">
                      <stop offset="0%" stopColor="#ff5b2e" stopOpacity="0.5" />
                      <stop offset="100%" stopColor="#ff5b2e" stopOpacity="0" />
                    </radialGradient>
                  </defs>
                  <rect x="0" y="0" width={MAP_W} height={MAP_H} fill="#0a0e0b" />
                  <path d={graticulePath} fill="none" stroke="rgba(237,233,220,0.055)" strokeWidth="0.7" />
                  <path d={landPath} fill="#1c231d" stroke="rgba(237,233,220,0.22)" strokeWidth="0.8" />
                  {markerPositions.map((m, i) => {
                    const cp = chokepoints[i];
                    const isActive = m.id === active.id;
                    return (
                      <g
                        key={m.id}
                        className={`geo-marker ${isActive ? 'is-active' : ''}`}
                        onClick={() => setActiveId(m.id)}
                        onKeyDown={(e) => {
                          if (e.key === 'Enter' || e.key === ' ') {
                            e.preventDefault();
                            setActiveId(m.id);
                          }
                        }}
                        role="button"
                        tabIndex={0}
                        aria-label={`${cp.name}（${cp.kind}）`}
                      >
                        <circle cx={m.x} cy={m.y} r="17" className="geo-marker-hit" />
                        {isActive && (
                          <>
                            <circle cx={m.x} cy={m.y} r="26" fill="url(#geoGlow)" />
                            <circle cx={m.x} cy={m.y} r="12" className="geo-marker-pulse" />
                          </>
                        )}
                        <circle cx={m.x} cy={m.y} r={isActive ? 6 : 4} className="geo-marker-dot" />
                        <text x={m.x + (m.x > MAP_W * 0.82 ? -9 : 9)} y={m.y - 6} textAnchor={m.x > MAP_W * 0.82 ? 'end' : 'start'} className="geo-marker-label">
                          {String(i + 1).padStart(2, '0')}
                        </text>
                      </g>
                    );
                  })}
                  </svg>
                </div>

                <div className="geo-map-caption">
                  <span className="geo-caption-no">{active.no}</span>
                  <div>
                    <strong>{active.name}</strong>
                    <em>{active.en}</em>
                    <span>{active.connects}</span>
                  </div>
                </div>
                <div className="geo-map-legend">
                  <span><i /> 当前要冲</span>
                  <span><i className="is-dim" /> 其他要冲（编号对应左侧列表）</span>
                </div>
              </div>
            </div>

            <article className="geo-detail" key={active.id}>
              <div className="geo-detail-head">
                <div>
                  <span className="geo-kicker">
                    {active.kind} · {active.region}
                  </span>
                  <h3 className="geo-name">{active.name}</h3>
                  <span className="geo-en">{active.en}</span>
                </div>
                <div className="geo-connect">
                  <span className="micro-title">连接 / CONNECTS</span>
                  <strong>{active.connects}</strong>
                </div>
              </div>

              <div className="geo-stats">
                {active.stats.map((s) => (
                  <div key={s.label}>
                    <span className="fact-label">{s.label}</span>
                    <strong>{s.value}</strong>
                  </div>
                ))}
              </div>

              <div className="geo-cols">
                <section className="geo-block">
                  <h4>
                    <span>01</span>为什么是咽喉 <em>WHY IT MATTERS</em>
                  </h4>
                  <p className="geo-text">{active.why}</p>
                </section>
                <section className="geo-block">
                  <h4>
                    <span>02</span>军事与安全维度 <em>MILITARY DIMENSION</em>
                  </h4>
                  <ul className="geo-bullets">
                    {active.military.map((m) => (
                      <li key={m.slice(0, 14)}>{m}</li>
                    ))}
                  </ul>
                </section>
              </div>

              <div className="geo-bottom">
                <section className="geo-block">
                  <h4>
                    <span>03</span>主要相关方 <em>PLAYERS</em>
                  </h4>
                  <p className="geo-text">{active.players}</p>
                </section>
                <section className="geo-block">
                  <h4>
                    <span>04</span>风险与变量 <em>RISKS</em>
                  </h4>
                  <ul className="geo-bullets is-risk">
                    {active.risks.map((r) => (
                      <li key={r.slice(0, 14)}>{r}</li>
                    ))}
                  </ul>
                </section>
              </div>

              <div className="geo-detail-foot">
                <div className="geo-tags">
                  {active.tags.map((t) => (
                    <span className="chip" key={t}>
                      {t}
                    </span>
                  ))}
                </div>
                <span className="geo-count">
                  {String(activeIndex + 1).padStart(2, '0')} / {String(chokepoints.length).padStart(2, '0')}
                </span>
              </div>
            </article>
          </div>
        </div>

        <p className="fine-note reveal">
          注：地图为示意性世界轮廓（Natural Earth 1:110m 公开数据），标记位置为概略坐标，不代表精确边界或主权立场。石油、贸易占比与航程数据来自 EIA、UNCTAD、Clarksons 等公开来源的常见估计，口径不同会有差异；涉及争议海域的表述仅为地理与安全分析，本站不采取政治立场。
        </p>
      </div>
    </section>
  );
}
