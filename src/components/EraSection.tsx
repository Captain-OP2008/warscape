import { useState, type KeyboardEvent } from 'react';
import { eraNote, eras, thinkers, type EraId } from '../data/content';
import EraPhoto from './EraPhoto';
import SectionHeader from './SectionHeader';

export default function EraSection() {
  const [activeId, setActiveId] = useState<EraId>('blade');
  const active = eras.find((e) => e.id === activeId) ?? eras[0];
  const activeIndex = eras.findIndex((e) => e.id === activeId);

  const onKeyDown = (e: KeyboardEvent<HTMLDivElement>) => {
    if (e.key !== 'ArrowDown' && e.key !== 'ArrowUp' && e.key !== 'ArrowRight' && e.key !== 'ArrowLeft') return;
    e.preventDefault();
    const dir = e.key === 'ArrowDown' || e.key === 'ArrowRight' ? 1 : -1;
    const next = eras[(activeIndex + dir + eras.length) % eras.length];
    setActiveId(next.id);
    const btn = document.getElementById(`era-tab-${next.id}`);
    btn?.focus();
  };

  return (
    <section className="section section-evolution" id="evolution">
      <div className="container">
        <SectionHeader
          no="01"
          en="EVOLUTION OF WAR"
          title={
            <>
              从血肉，<br />
              到<span className="serif-accent">算法</span>。
            </>
          }
          lede="战争形态从来不是武器的简单升级。每一次军事革命，都是“看见的距离”“到达的速度”与“组织的规模”同时被改写。沿着五个时代，看清这条演化主线。"
          meta={
            <>
              <span>5 个时代</span>
              <span className="dot-sep">·</span>
              <span>约 5,000 年</span>
              <span className="dot-sep">·</span>
              <span>1 条主线</span>
            </>
          }
        />

        <div className="era-explorer reveal">
          <div className="era-tabs" role="tablist" aria-label="战争演进时代" onKeyDown={onKeyDown}>
            {eras.map((era, i) => (
              <button
                key={era.id}
                id={`era-tab-${era.id}`}
                type="button"
                role="tab"
                aria-selected={activeId === era.id}
                aria-controls="era-panel"
                tabIndex={activeId === era.id ? 0 : -1}
                className={`era-tab ${activeId === era.id ? 'is-active' : ''}`}
                onClick={() => setActiveId(era.id)}
              >
                <span className="era-tab-no">{era.no}</span>
                <span className="era-tab-body">
                  <span className="era-tab-name">{era.name}</span>
                  <span className="era-tab-en">{era.en}</span>
                </span>
                <span className="era-tab-arrow" aria-hidden="true">
                  →
                </span>
                {i < eras.length - 1 && <span className="era-tab-line" aria-hidden="true" />}
              </button>
            ))}
          </div>

          <div
            className="era-stage"
            id="era-panel"
            role="tabpanel"
            aria-labelledby={`era-tab-${activeId}`}
            key={active.id}
          >
            <div className="era-visual">
              <div className="era-visual-top">
                <span className="mono-tag">FIG. {active.no}</span>
                <span className="mono-tag">WAR FORM / {active.en}</span>
              </div>
              <EraPhoto era={active.id} />
              <div className="era-visual-foot">
                <span>{active.years}</span>
                <span className="era-visual-dots">● ● ●</span>
              </div>
            </div>

            <div className="era-detail">
              <div className="era-detail-head">
                <div>
                  <p className="era-kicker">{active.span}</p>
                  <h3 className="era-name">{active.name}</h3>
                </div>
                <span className="era-badge">核心变量 · {active.summary}</span>
              </div>

              <p className="era-narrative">{active.narrative}</p>

              <div className="era-facts">
                <div>
                  <span className="fact-label">决定性资源</span>
                  <span className="fact-value">{active.resource}</span>
                </div>
                <div>
                  <span className="fact-label">战场空间</span>
                  <span className="fact-value">{active.space}</span>
                </div>
              </div>

              <div className="era-turning">
                <p className="micro-title">转折点 / TURNING POINTS</p>
                <ul>
                  {active.turningPoints.map((tp) => (
                    <li key={tp.title}>
                      <span className="tp-year">{tp.year}</span>
                      <span className="tp-text">
                        <strong>{tp.title}</strong>
                        {tp.text}
                      </span>
                    </li>
                  ))}
                </ul>
              </div>

              <div className="era-metrics">
                <p className="micro-title">能力跃迁 / CAPABILITY SHIFT</p>
                <div className="metric-grid">
                  {active.metrics.map((m, i) => (
                    <div className="era-metric" key={m.label}>
                      <div className="era-metric-top">
                        <span>{m.label}</span>
                        <span className="era-metric-val">{m.display}</span>
                      </div>
                      <div className="bar-track">
                        <span
                          className="bar-fill"
                          style={{ width: `${m.value}%`, transitionDelay: `${0.12 + i * 0.08}s` }}
                        />
                      </div>
                    </div>
                  ))}
                </div>
              </div>

              <blockquote className="era-quote">“{active.quote}”</blockquote>
            </div>
          </div>
        </div>

        <p className="fine-note reveal">{eraNote}</p>

        <div className="thinkers">
          <div className="thinkers-head reveal">
            <div>
              <span className="micro-title">思想坐标 / FOUR THINKERS</span>
              <h3>读懂战争的四把钥匙</h3>
            </div>
            <p>武器会过时，关于战争的政治与哲学追问却一再回响。四位思想家，四种理解冲突的入口。</p>
          </div>
          <div className="thinkers-grid">
            {thinkers.map((t, i) => (
              <article key={t.id} className="thinker-card reveal">
                <div className="thinker-top">
                  <span className="thinker-no">T-{String(i + 1).padStart(2, '0')}</span>
                  <span className="thinker-era">{t.era}</span>
                </div>
                <div className="thinker-name">
                  <h4>{t.name}</h4>
                  <span>{t.en}</span>
                </div>
                <div className="thinker-work">{t.work}</div>
                <blockquote className="thinker-quote">
                  <span>{t.quoteLabel}</span>“{t.quote}”
                </blockquote>
                <p className="thinker-text">{t.contribution}</p>
                <div className="thinker-critique">
                  <span>再想一想</span>
                  <p>{t.critique}</p>
                </div>
              </article>
            ))}
          </div>
        </div>
      </div>
    </section>
  );
}
