import { useMemo, useState } from 'react';
import { ChevronLeft, ChevronRight, ExternalLink } from 'lucide-react';
import { battleEraLabels, battles, type BattleEntry } from '../data/battles';
import SectionHeader from './SectionHeader';

const eraGroups: { id: string; label: string; eras: BattleEntry['era'][] }[] = [
  { id: 'all', label: '全部战役', eras: [] },
  { id: 'ancient', label: '古代与中世纪', eras: ['ancient'] },
  { id: 'powder', label: '火药与工业时代', eras: ['powder', 'industrial'] },
  { id: 'wwii', label: '两次世界大战', eras: ['wwii'] },
  { id: 'cold', label: '冷战与当代', eras: ['cold', 'modern'] },
];

export default function BattleSection() {
  const [group, setGroup] = useState('all');
  const [activeId, setActiveId] = useState(battles[0].id);

  const listed = useMemo(() => {
    const g = eraGroups.find((x) => x.id === group);
    if (!g || g.id === 'all') return battles;
    return battles.filter((b) => g.eras.includes(b.era));
  }, [group]);

  const active = listed.find((b) => b.id === activeId) ?? listed[0] ?? battles[0];
  const activeIndex = listed.findIndex((b) => b.id === active.id);

  const pickGroup = (id: string) => {
    setGroup(id);
    const g = eraGroups.find((x) => x.id === id);
    const next = !g || g.id === 'all' ? battles[0] : battles.find((b) => g.eras.includes(b.era));
    if (next) setActiveId(next.id);
  };

  const step = (dir: number) => {
    if (!listed.length) return;
    const next = listed[(activeIndex + dir + listed.length) % listed.length];
    setActiveId(next.id);
  };

  return (
    <section className="section section-battles" id="battles">
      <div className="container">
        <SectionHeader
          no="05"
          en="BATTLE STUDIES · CASE FILES"
          title={
            <>
              战役，是战争的
              <br />
              <span className="serif-accent">实验室</span>。
            </>
          }
          lede="从坎尼的合围、赤壁的火攻到贝卡谷地的电子压制，从索姆河的堑壕、库尔斯克的钢铁洪流到纳卡的无人机——17 场战役复盘，不只看谁赢了，更看信息、后勤、技术、指挥与政治目标如何共同决定胜负。"
          meta={
            <>
              <span>{battles.length} 场战役</span>
              <span className="dot-sep">·</span>
              <span>2500+ 年</span>
              <span className="dot-sep">·</span>
              <span>每场 3 条教训</span>
            </>
          }
        />

        <div className="battle-filter reveal" role="tablist" aria-label="按时代筛选战役">
          {eraGroups.map((g) => (
            <button
              key={g.id}
              type="button"
              role="tab"
              aria-selected={group === g.id}
              className={`battle-filter-btn ${group === g.id ? 'is-active' : ''}`}
              onClick={() => pickGroup(g.id)}
            >
              {g.label}
              <span>
                {g.id === 'all' ? battles.length : battles.filter((b) => g.eras.includes(b.era)).length}
              </span>
            </button>
          ))}
        </div>

        <div className="battle-explorer reveal">
          <div className="battle-list-col">
            <div className="battle-list-head">
              <span className="mono-tag">CASE FILES / {String(listed.length).padStart(2, '0')}</span>
              <div className="battle-nav-mini">
                <button type="button" onClick={() => step(-1)} aria-label="上一场战役">
                  <ChevronLeft size={15} />
                </button>
                <button type="button" onClick={() => step(1)} aria-label="下一场战役">
                  <ChevronRight size={15} />
                </button>
              </div>
            </div>
            <div className="battle-list" role="tablist" aria-label="战役列表">
              {listed.map((b) => (
                <button
                  key={b.id}
                  type="button"
                  role="tab"
                  aria-selected={b.id === active.id}
                  className={`battle-item ${b.id === active.id ? 'is-active' : ''}`}
                  onClick={() => setActiveId(b.id)}
                >
                  <span className="bi-no">{b.no}</span>
                  <span className="bi-main">
                    <strong>{b.name}</strong>
                    <em>
                      {b.date} · {b.type}
                    </em>
                  </span>
                  <span className="bi-arrow">→</span>
                </button>
              ))}
            </div>
            <div className="battle-list-foot">
              <span className="live-dot" />
              点击切换战役 · 每场均附背景、节点、转折与教训
            </div>
          </div>

          <article className="battle-dossier" key={active.id}>
            <div className="battle-photo">
              <img src={active.image.src} alt={active.imageAlt} loading="lazy" decoding="async" />
              <span className="battle-photo-shade" aria-hidden="true" />
              <div className="battle-photo-top">
                <span className="bp-no">{active.no} / {battleEraLabels[active.era]}</span>
                <span className="bp-result">{active.result}</span>
              </div>
              <div className="battle-photo-credit">
                <span>
                  图片：{active.image.credit} · 仅作科普示意
                </span>
                {active.image.sourceUrl && (
                  <a href={active.image.sourceUrl} target="_blank" rel="noreferrer noopener">
                    查看来源
                    <ExternalLink size={11} />
                  </a>
                )}
              </div>
            </div>

            <div className="battle-content">
              <div className="battle-head">
                <div>
                  <span className="battle-kicker">
                    {active.date} · {active.region}
                  </span>
                  <h3 className="battle-name">{active.name}</h3>
                  <span className="battle-en">{active.en}</span>
                </div>
                <div className="battle-vs">
                  <span className="micro-title">交战方 / BELLIGERENTS</span>
                  <strong>{active.belligerents}</strong>
                </div>
              </div>

              <p className="battle-lead">{active.summary}</p>

              <div className="battle-data">
                {active.data.map((d) => (
                  <div key={d.label}>
                    <span className="fact-label">{d.label}</span>
                    <strong>{d.value}</strong>
                  </div>
                ))}
              </div>

              <div className="battle-grid">
                <div className="battle-main">
                  <section className="battle-block">
                    <h4 className="battle-h4">
                      <span>01</span>战前背景 <em>BACKGROUND</em>
                    </h4>
                    <p className="battle-text">{active.background}</p>
                  </section>

                  <section className="battle-block">
                    <h4 className="battle-h4">
                      <span>02</span>关键节点 <em>COURSE OF BATTLE</em>
                    </h4>
                    <ol className="battle-timeline">
                      {active.course.map((c) => (
                        <li key={c.title}>
                          <span className="bt-time">{c.time}</span>
                          <div>
                            <strong>{c.title}</strong>
                            <p>{c.text}</p>
                          </div>
                        </li>
                      ))}
                    </ol>
                  </section>

                  <section className="battle-block">
                    <h4 className="battle-h4">
                      <span>03</span>转折点 <em>TURNING POINT</em>
                    </h4>
                    <blockquote className="battle-turning">{active.turningPoint}</blockquote>
                  </section>
                </div>

                <aside className="battle-side">
                  <section className="battle-block">
                    <h4 className="battle-h4">
                      <span>A</span>三条教训 <em>LESSONS</em>
                    </h4>
                    <div className="battle-lessons">
                      {active.lessons.map((l, i) => (
                        <div className="battle-lesson" key={l.title}>
                          <span className="bl-no">{String(i + 1).padStart(2, '0')}</span>
                          <div>
                            <strong>{l.title}</strong>
                            <p>{l.text}</p>
                          </div>
                        </div>
                      ))}
                    </div>
                  </section>

                  <section className="battle-block">
                    <h4 className="battle-h4">
                      <span>B</span>战史影响 <em>LEGACY</em>
                    </h4>
                    <p className="battle-text">{active.legacy}</p>
                  </section>

                  <div className="battle-tags">
                    {active.tags.map((t) => (
                      <span className="chip" key={t}>
                        {t}
                      </span>
                    ))}
                  </div>
                </aside>
              </div>

              <div className="battle-dossier-foot">
                <span>
                  CASE {String(activeIndex + 1).padStart(2, '0')} / {String(listed.length).padStart(2, '0')}
                </span>
                <div>
                  <button type="button" className="btn btn-ghost btn-sm" onClick={() => step(-1)}>
                    <ChevronLeft size={14} />
                    上一场
                  </button>
                  <button type="button" className="btn btn-ghost btn-sm" onClick={() => step(1)}>
                    下一场
                    <ChevronRight size={14} />
                  </button>
                </div>
              </div>
            </div>
          </article>
        </div>

        <p className="fine-note reveal">
          注：古代与近代战役的兵力、伤亡数字多来自史料记载或后世估计，差异往往很大，站内以“约 / 估计”标注，仅作量级参考。战役图片为历史照片、古典绘画或资料图，仅作科普示意，版权归原作者或原机构所有。
        </p>
      </div>
    </section>
  );
}
