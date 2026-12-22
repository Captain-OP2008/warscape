import { useState } from 'react';
import { Info, TrendingUp } from 'lucide-react';
import { useInView } from '../lib/hooks';
import { metrics } from '../data/content';
import SectionHeader from './SectionHeader';

function formatMetric(metricId: string, value: number) {
  switch (metricId) {
    case 'spending':
      return Number.isInteger(value) ? String(value) : value.toFixed(1);
    case 'personnel':
      return value.toFixed(1);
    case 'nuclear':
      return value.toLocaleString('en-US');
    case 'burden':
      return value.toFixed(1);
    default:
      return String(value);
  }
}

function unitSuffix(metricId: string) {
  return metricId === 'burden' ? '%' : '';
}

export default function DataSection() {
  const [activeId, setActiveId] = useState(metrics[0].id);
  const [chartRef, chartInView] = useInView<HTMLDivElement>({ threshold: 0.2 });
  const active = metrics.find((m) => m.id === activeId) ?? metrics[0];
  const max = active.items[0].value;
  const activeIndex = metrics.findIndex((m) => m.id === activeId);

  return (
    <section className="section section-data" id="balance">
      <div className="container">
        <SectionHeader
          no="09"
          en="THE BALANCE OF POWER"
          title={
            <>
              战争，首先是
              <br />
              一场<span className="serif-accent">算术</span>。
            </>
          }
          lede="军费、兵力、核弹头与军费负担，是理解国际安全最常被引用的数字；而它们背后的口径、估计与局限，往往比排名本身更重要。以下数据来自 SIPRI、IISS 与 FAS 的公开报告。"
          meta={
            <>
              <span>2025—2026 数据</span>
              <span className="dot-sep">·</span>
              <span>4 组指标</span>
              <span className="dot-sep">·</span>
              <span>来源可查</span>
            </>
          }
        />

        <div className="data-tabs reveal" role="tablist" aria-label="选择数据指标">
          {metrics.map((m, i) => (
            <button
              key={m.id}
              type="button"
              role="tab"
              aria-selected={activeId === m.id}
              className={`data-tab ${activeId === m.id ? 'is-active' : ''}`}
              onClick={() => setActiveId(m.id)}
            >
              <span className="dt-no">0{i + 1}</span>
              <span className="dt-body">
                <span className="dt-cn">{m.label}</span>
                <span className="dt-en">{m.en}</span>
              </span>
              <span className="dt-arrow">↗</span>
            </button>
          ))}
        </div>

        <div className="data-panel reveal" ref={chartRef}>
          <div className="data-panel-inner" key={active.id}>
          <div className="data-chart">
            <div className="data-chart-head">
              <div>
                <span className="mono-tag">RANKING / TOP 10</span>
                <h3>{active.label} · 国家排名</h3>
              </div>
              <span className="data-unit">单位：{active.unit}</span>
            </div>

            <div className="bars" key={`${active.id}-${chartInView}`}>
              {active.items.map((item, i) => {
                const pct = Math.max(2.5, (item.value / max) * 100);
                return (
                  <div className="bar-row" key={item.code + item.name} style={{ animationDelay: `${i * 0.055}s` }}>
                    <span className="bar-rank">{String(i + 1).padStart(2, '0')}</span>
                    <span className="bar-code">{item.code}</span>
                    <span className="bar-name">
                      {item.name}
                      {item.estimated && (
                        <sup className="est-mark" title="来源估计值">
                          E
                        </sup>
                      )}
                    </span>
                    <div className="bar-track-lg">
                      <span
                        className={`bar-fill-lg ${i === 0 ? 'is-top' : ''}`}
                        style={{ width: chartInView ? `${pct}%` : '0%', transitionDelay: `${i * 0.06}s` }}
                      />
                    </div>
                    <span className="bar-value">
                      {formatMetric(active.id, item.value)}
                      <small>{unitSuffix(active.id)}</small>
                    </span>
                  </div>
                );
              })}
            </div>

            <div className="data-chart-foot">
              <span>
                <sup className="est-mark">E</sup> 来源估计值或存在较大不确定性
              </span>
              {active.worldValue !== undefined && (
                <span className="world-total">
                  {active.worldLabel}：<strong>{formatMetric(active.id, active.worldValue)} {active.unit}</strong>
                </span>
              )}
            </div>
          </div>

          <aside className="data-side">
            <div className="data-lens">
              <div className="lens-head">
                <TrendingUp size={16} />
                <span>数据透镜 / DATA LENS</span>
              </div>
              <div className="lens-list">
                {active.insights.map((ins) => (
                  <div className="lens-item" key={ins.title}>
                    <strong>{ins.big}</strong>
                    <div>
                      <h4>{ins.title}</h4>
                      <p>{ins.text}</p>
                    </div>
                  </div>
                ))}
              </div>
            </div>

            {active.share && (
              <div className="data-share">
                <span className="micro-title">{active.shareTitle}</span>
                <div className="share-bar" role="img" aria-label={active.shareTitle}>
                  {active.share.map((seg) => (
                    <span
                      key={seg.label}
                      style={{ width: `${seg.value}%`, background: seg.color }}
                      title={`${seg.label} ${seg.value}%`}
                    />
                  ))}
                </div>
                <div className="share-legend">
                  {active.share.map((seg) => (
                    <span key={seg.label}>
                      <i style={{ background: seg.color }} />
                      {seg.label}
                      <b>{seg.value}%</b>
                    </span>
                  ))}
                </div>
              </div>
            )}
          </aside>
          </div>
        </div>

        <div className="data-source reveal">
          <div className="ds-icon">
            <Info size={16} />
          </div>
          <div className="ds-body">
            <p>
              <strong>数据口径：</strong>
              {active.note}
            </p>
            <p className="ds-source">
              来源：{active.source} · 指标 {String(activeIndex + 1).padStart(2, '0')} / 04
            </p>
          </div>
          <div className="ds-links">
            <a href="https://www.sipri.org/databases/milex" target="_blank" rel="noreferrer noopener">
              SIPRI Milex ↗
            </a>
            <a href="https://www.iiss.org/publications/the-military-balance/" target="_blank" rel="noreferrer noopener">
              IISS Military Balance ↗
            </a>
            <a href="https://fas.org/initiative/status-world-nuclear-forces/" target="_blank" rel="noreferrer noopener">
              FAS Nuclear Notebook ↗
            </a>
          </div>
        </div>

        <div className="data-reading">
          {[
            {
              no: '01',
              title: '钱 ≠ 战斗力',
              text: '军费按市场汇率折算，未考虑购买力平价、人员薪资结构、装备采购价格与援助口径。同样一美元，在不同国家能买到的东西并不相同。',
            },
            {
              no: '02',
              title: '人 ≠ 战力',
              text: '现役兵力不含预备役与准军事力量，也不能反映训练水平、装备现代化程度、后勤保障与联合作战能力。',
            },
            {
              no: '03',
              title: '弹头 ≠ 可用',
              text: '核弹头总库存包含退役待拆解弹头；真正具备快速使用能力的是部署弹头与高度戒备弹头，二者数量远小于总库存。',
            },
          ].map((r) => (
            <article key={r.no} className="reading-card reveal">
              <span>{r.no}</span>
              <h4>{r.title}</h4>
              <p>{r.text}</p>
            </article>
          ))}
        </div>
      </div>
    </section>
  );
}
