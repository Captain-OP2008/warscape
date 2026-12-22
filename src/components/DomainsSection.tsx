import { useState } from 'react';
import { ArrowUpRight, Crosshair } from 'lucide-react';
import { domains } from '../data/content';
import SectionHeader from './SectionHeader';

const CENTER = 300;
const ORBIT_R = 232;

const orbitEn: Record<string, string> = {
  land: 'LAND',
  sea: 'SEA',
  air: 'AIR',
  space: 'SPACE',
  ems: 'EMS',
  cyber: 'CYBER',
  cognitive: 'COGNITIVE',
};

export default function DomainsSection() {
  const [activeId, setActiveId] = useState(domains[0].id);
  const active = domains.find((d) => d.id === activeId) ?? domains[0];
  const activeIndex = domains.findIndex((d) => d.id === activeId);

  const selectRelative = (dir: number) => {
    const next = domains[(activeIndex + dir + domains.length) % domains.length];
    setActiveId(next.id);
    document.getElementById(`domain-node-${next.id}`)?.focus();
  };

  return (
    <section className="section section-domains" id="domains">
      <div className="container">
        <SectionHeader
          no="02"
          en="SEVEN DOMAINS OF WAR"
          title={
            <>
              战场，<br />
              早已不是<span className="serif-accent">平的</span>。
            </>
          }
          lede="今天的战争同时在七个维度展开：陆、海、空、天、电磁、网络与认知。它们不是七个独立战场，而是一张彼此供电、彼此致盲、彼此放大的作战网络。"
          meta={
            <>
              <span>7 个作战域</span>
              <span className="dot-sep">·</span>
              <span>1 个融合体系</span>
            </>
          }
        />

        <div className="domains-layout reveal">
          <div className="domain-orbit-wrap">
            <div className="domain-orbit">
              <svg className="orbit-svg" viewBox="0 0 600 600" aria-hidden="true">
                <defs>
                  <radialGradient id="orbitGlow" cx="50%" cy="50%" r="50%">
                    <stop offset="0%" stopColor="rgba(255,91,46,0.14)" />
                    <stop offset="55%" stopColor="rgba(255,91,46,0.03)" />
                    <stop offset="100%" stopColor="rgba(255,91,46,0)" />
                  </radialGradient>
                </defs>
                <circle cx="300" cy="300" r="286" fill="url(#orbitGlow)" />
                {/* 刻度环 */}
                <g className="orbit-ticks">
                  {Array.from({ length: 84 }).map((_, i) => {
                    const a = (i / 84) * Math.PI * 2;
                    const major = i % 6 === 0;
                    const r1 = 272;
                    const r2 = major ? 282 : 277;
                    return (
                      <line
                        key={i}
                        x1={CENTER + Math.cos(a) * r1}
                        y1={CENTER + Math.sin(a) * r1}
                        x2={CENTER + Math.cos(a) * r2}
                        y2={CENTER + Math.sin(a) * r2}
                        stroke={major ? 'rgba(237,233,220,0.32)' : 'rgba(237,233,220,0.14)'}
                        strokeWidth={major ? 1.3 : 0.8}
                      />
                    );
                  })}
                </g>
                {/* 同心环 */}
                <circle cx="300" cy="300" r={ORBIT_R} fill="none" stroke="rgba(237,233,220,0.2)" strokeWidth="1" strokeDasharray="2 6" />
                <circle cx="300" cy="300" r="160" fill="none" stroke="rgba(237,233,220,0.1)" strokeWidth="1" />
                <circle cx="300" cy="300" r="104" fill="none" stroke="rgba(237,233,220,0.13)" strokeWidth="1" />
                <circle
                  cx="300"
                  cy="300"
                  r="204"
                  fill="none"
                  stroke="rgba(255,91,46,0.34)"
                  strokeWidth="1.5"
                  strokeDasharray="46 24 8 24"
                  className="orbit-dash-spin"
                />
                {/* 辐条 */}
                {domains.map((d) => {
                  const rad = (d.angle * Math.PI) / 180;
                  const x = CENTER + Math.cos(rad) * ORBIT_R;
                  const y = CENTER + Math.sin(rad) * ORBIT_R;
                  const isActive = d.id === activeId;
                  return (
                    <g key={d.id}>
                      <line
                        x1={CENTER + Math.cos(rad) * 74}
                        y1={CENTER + Math.sin(rad) * 74}
                        x2={x}
                        y2={y}
                        stroke={isActive ? '#ff5b2e' : 'rgba(237,233,220,0.16)'}
                        strokeWidth={isActive ? 1.8 : 1}
                        strokeDasharray={isActive ? undefined : '3 5'}
                        className="orbit-spoke"
                      />
                      <circle
                        cx={CENTER + Math.cos(rad) * (ORBIT_R + 14)}
                        cy={CENTER + Math.sin(rad) * (ORBIT_R + 14)}
                        r="2"
                        fill={isActive ? '#ff5b2e' : 'rgba(237,233,220,0.35)'}
                      />
                    </g>
                  );
                })}
                {/* 中心 */}
                <circle cx="300" cy="300" r="72" fill="#0a0e0b" stroke="rgba(237,233,220,0.32)" strokeWidth="1.2" />
                <circle cx="300" cy="300" r="64" fill="none" stroke="rgba(255,91,46,0.5)" strokeWidth="1" strokeDasharray="3 6" />
              </svg>

              <div className="orbit-core">
                <span className="orbit-core-en">JOINT FORCE</span>
                <strong>多域融合</strong>
                <span className="orbit-core-sub">MULTI-DOMAIN</span>
              </div>

              {domains.map((d) => {
                const rad = (d.angle * Math.PI) / 180;
                const left = 50 + Math.cos(rad) * (ORBIT_R / 6);
                const top = 50 + Math.sin(rad) * (ORBIT_R / 6);
                const isActive = d.id === activeId;
                return (
                  <button
                    key={d.id}
                    id={`domain-node-${d.id}`}
                    type="button"
                    className={`orbit-node ${isActive ? 'is-active' : ''}`}
                    style={{ left: `${left}%`, top: `${top}%` }}
                    aria-pressed={isActive}
                    aria-label={`查看${d.name}详情`}
                    onClick={() => setActiveId(d.id)}
                    onKeyDown={(e) => {
                      if (e.key === 'ArrowRight' || e.key === 'ArrowDown') {
                        e.preventDefault();
                        selectRelative(1);
                      } else if (e.key === 'ArrowLeft' || e.key === 'ArrowUp') {
                        e.preventDefault();
                        selectRelative(-1);
                      }
                    }}
                  >
                    <span className="orbit-node-no">{d.no}</span>
                    <span className="orbit-node-glyph">{d.name[0]}</span>
                    <span className="orbit-node-en">{orbitEn[d.id] ?? d.en}</span>
                  </button>
                );
              })}
            </div>
            <p className="orbit-hint">
              <Crosshair size={13} strokeWidth={1.8} />
              点击节点切换作战域 · 方向键可快速浏览
            </p>
          </div>

          <div className="domain-detail" key={active.id}>
            <div className="domain-detail-top">
              <div className="domain-index">
                <span>DOMAIN</span>
                <strong>{active.no}</strong>
                <span>/ 07</span>
              </div>
              <span className="domain-control">{active.control}</span>
            </div>

            <div className="domain-title-row">
              <h3 className="domain-name">{active.name}</h3>
              <span className="domain-en">{active.en}</span>
            </div>
            <p className="domain-tagline">{active.tagline}</p>

            <div className="domain-body">
              {active.body.map((p) => (
                <p key={p.slice(0, 12)}>{p}</p>
              ))}
            </div>

            <div className="domain-info-grid">
              <div className="domain-info">
                <span className="fact-label">核心介质 / MEDIUM</span>
                <p>{active.core}</p>
              </div>
              <div className="domain-info">
                <span className="fact-label">争夺焦点 / FOCUS</span>
                <p>{active.focus}</p>
              </div>
              <div className="domain-info">
                <span className="fact-label">关键资产 / ASSETS</span>
                <ul className="asset-list">
                  {active.assets.map((a) => (
                    <li key={a}>{a}</li>
                  ))}
                </ul>
              </div>
              <div className="domain-info">
                <span className="fact-label">新兴变量 / EMERGING</span>
                <p>{active.emerging}</p>
              </div>
            </div>

            <div className="domain-concepts">
              {active.concepts.map((c) => (
                <span className="chip" key={c}>
                  {c}
                </span>
              ))}
              <a className="text-link" href="#glossary">
                在词库中继续阅读
                <ArrowUpRight size={14} />
              </a>
            </div>
          </div>
        </div>

        <div className="fusion-band reveal">
          <div className="fusion-formula" aria-label="七个作战域融合为多域作战">
            {domains.map((d, i) => (
              <span className="fusion-item" key={d.id}>
                <button type="button" className={d.id === activeId ? 'is-active' : ''} onClick={() => setActiveId(d.id)}>
                  {d.name[0]}
                </button>
                {i < domains.length - 1 && <i>×</i>}
              </span>
            ))}
            <b>=</b>
            <strong>多域融合</strong>
          </div>
          <p>
            多域作战的精髓不是“七个域一起上”，而是<span>跨域创造窗口</span>：网络攻击致盲雷达，电子战压制通信，隐身战机趁机突防，天基传感器为远程火力提供目标——让对手在每个域都慢半拍。
          </p>
        </div>
      </div>
    </section>
  );
}
