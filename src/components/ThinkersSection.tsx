import { useState } from 'react';
import {
  doctrineConcepts,
  thinkers,
  thoughtEraLabels,
} from '../data/strategicThought';
import SectionHeader from './SectionHeader';
import { ArrowUpRight, BookOpen, Lightbulb, ShieldAlert } from 'lucide-react';

type ThoughtTab = 'thinkers' | 'concepts';

export default function ThinkersSection() {
  const [tab, setTab] = useState<ThoughtTab>('thinkers');
  const [thinkerId, setThinkerId] = useState(thinkers[0].id);
  const [conceptId, setConceptId] = useState(doctrineConcepts[0].id);

  const thinker = thinkers.find((t) => t.id === thinkerId) ?? thinkers[0];
  const concept = doctrineConcepts.find((c) => c.id === conceptId) ?? doctrineConcepts[0];
  const thinkerIndex = thinkers.findIndex((t) => t.id === thinker.id);
  const conceptIndex = doctrineConcepts.findIndex((c) => c.id === concept.id);

  return (
    <section className="section section-thinkers" id="thinkers">
      <div className="container">
        <SectionHeader
          no="07"
          en="STRATEGIC THOUGHT · IDEAS THAT SHAPE WAR"
          title={
            <>
              武器会过时，
              <br />
              <span className="serif-accent">思想</span>却一再回响。
            </>
          }
          lede="从《孙子兵法》到 OODA 循环，从马汉的海权到马赛克战——12 位战略思想家与 8 个当代作战概念，构成理解战争为何如此进行的“底层操作系统”。看懂它们，才能分辨新闻里的新词究竟是突破，还是旧酒装新瓶。"
          meta={
            <>
              <span>{thinkers.length} 位思想家</span>
              <span className="dot-sep">·</span>
              <span>{doctrineConcepts.length} 个作战概念</span>
              <span className="dot-sep">·</span>
              <span>核心命题 + 批评</span>
            </>
          }
        />

        <div className="think-tabs reveal" role="tablist" aria-label="战略思想分类">
          <button
            type="button"
            role="tab"
            aria-selected={tab === 'thinkers'}
            className={`think-tab ${tab === 'thinkers' ? 'is-active' : ''}`}
            onClick={() => setTab('thinkers')}
          >
            <span className="tt-no">A</span>
            <span className="tt-body">
              <strong>战略思想家</strong>
              <em>THINKERS · {thinkers.length}</em>
            </span>
            <span className="tt-desc">从古代兵学到核时代博弈论</span>
          </button>
          <button
            type="button"
            role="tab"
            aria-selected={tab === 'concepts'}
            className={`think-tab ${tab === 'concepts' ? 'is-active' : ''}`}
            onClick={() => setTab('concepts')}
          >
            <span className="tt-no">B</span>
            <span className="tt-body">
              <strong>当代作战概念</strong>
              <em>DOCTRINE · {doctrineConcepts.length}</em>
            </span>
            <span className="tt-desc">从空地一体战到认知战</span>
          </button>
        </div>

        {tab === 'thinkers' ? (
          <div className="think-explorer reveal" role="tabpanel" aria-label="战略思想家">
            <div className="think-list-col">
              <div className="think-list-head">
                <span className="mono-tag">THINKERS / {String(thinkers.length).padStart(2, '0')}</span>
                <span className="think-list-hint">点击切换</span>
              </div>
              <div className="think-list" role="tablist" aria-label="思想家列表">
                {thinkers.map((t, i) => (
                  <button
                    key={t.id}
                    type="button"
                    role="tab"
                    aria-selected={t.id === thinker.id}
                    className={`think-item ${t.id === thinker.id ? 'is-active' : ''}`}
                    onClick={() => setThinkerId(t.id)}
                  >
                    <span className="ti-no">{String(i + 1).padStart(2, '0')}</span>
                    <span className="ti-thumb" aria-hidden="true">
                      {t.image ? <img src={t.image.src} alt="" loading="lazy" /> : <i>{t.name.slice(0, 1)}</i>}
                    </span>
                    <span className="ti-main">
                      <strong>{t.name}</strong>
                      <em>
                        {t.years} · {t.country}
                      </em>
                    </span>
                    <span className="ti-arrow" aria-hidden="true">
                      →
                    </span>
                  </button>
                ))}
              </div>
            </div>

            <article className="think-dossier" key={thinker.id}>
              <div className="think-dossier-head">
                <div className="think-portrait-wrap">
                  {thinker.image ? (
                    <figure className="think-portrait">
                      <img src={thinker.image.src} alt={`${thinker.name}画像（资料图）`} />
                      <figcaption>
                        {thinker.image.credit} · 仅作科普示意
                      </figcaption>
                    </figure>
                  ) : (
                    <div className="think-monogram" aria-hidden="true">
                      <span>{thinker.name.replace(/[·.\s]/g, '').slice(0, 2)}</span>
                      <em>{thinker.en.split(' ').map((w) => w[0]).join('').slice(0, 3)}</em>
                    </div>
                  )}
                  <span className="think-dossier-no">T-{String(thinkerIndex + 1).padStart(2, '0')}</span>
                </div>

                <div className="think-dossier-intro">
                  <span className="think-kicker">
                    {thoughtEraLabels[thinker.era]} · {thinker.country} · {thinker.school}
                  </span>
                  <h3 className="think-name">{thinker.name}</h3>
                  <span className="think-en">{thinker.en}</span>
                  <div className="think-work">
                    <BookOpen size={14} />
                    <span>{thinker.work}</span>
                  </div>
                  <p className="think-thesis">{thinker.thesis}</p>
                  <div className="think-concepts">
                    {thinker.concepts.map((c) => (
                      <span className="chip" key={c}>
                        {c}
                      </span>
                    ))}
                  </div>
                </div>
              </div>

              <div className="think-block">
                <h4 className="think-h4">
                  <Lightbulb size={15} />
                  核心命题 / CORE IDEAS
                </h4>
                <div className="think-ideas">
                  {thinker.ideas.map((idea, i) => (
                    <div className="think-idea" key={idea.title}>
                      <span>{String(i + 1).padStart(2, '0')}</span>
                      <strong>{idea.title}</strong>
                      <p>{idea.text}</p>
                    </div>
                  ))}
                </div>
              </div>

              <blockquote className="think-quote">
                “{thinker.quote}”
                <cite>—— {thinker.quoteSource}</cite>
              </blockquote>

              <div className="think-notes">
                <section>
                  <h4>影响 / INFLUENCE</h4>
                  <p>{thinker.influence}</p>
                </section>
                <section>
                  <h4>
                    <ShieldAlert size={14} />
                    再想一想 / CRITIQUE
                  </h4>
                  <p>{thinker.critique}</p>
                </section>
              </div>

              <div className="think-dossier-foot">
                <span>
                  THINKER {String(thinkerIndex + 1).padStart(2, '0')} / {String(thinkers.length).padStart(2, '0')}
                </span>
                <button type="button" className="text-btn" onClick={() => setThinkerId(thinkers[(thinkerIndex + 1) % thinkers.length].id)}>
                  下一位思想家
                  <ArrowUpRight size={13} />
                </button>
              </div>
            </article>
          </div>
        ) : (
          <div className="think-explorer reveal" role="tabpanel" aria-label="当代作战概念">
            <div className="think-list-col">
              <div className="think-list-head">
                <span className="mono-tag">DOCTRINE / {String(doctrineConcepts.length).padStart(2, '0')}</span>
                <span className="think-list-hint">点击切换</span>
              </div>
              <div className="think-list" role="tablist" aria-label="作战概念列表">
                {doctrineConcepts.map((c, i) => (
                  <button
                    key={c.id}
                    type="button"
                    role="tab"
                    aria-selected={c.id === concept.id}
                    className={`think-item ${c.id === concept.id ? 'is-active' : ''}`}
                    onClick={() => setConceptId(c.id)}
                  >
                    <span className="ti-no">{String(i + 1).padStart(2, '0')}</span>
                    <span className="ti-main">
                      <strong>{c.name}</strong>
                      <em>
                        {c.period} · {c.en}
                      </em>
                    </span>
                    <span className="ti-arrow" aria-hidden="true">
                      →
                    </span>
                  </button>
                ))}
              </div>
            </div>

            <article className="think-dossier doctrine-dossier" key={concept.id}>
              <div className="doctrine-head">
                <span className="doctrine-no">{concept.no}</span>
                <span className="think-kicker">
                  {concept.period} · 来源：{concept.origin}
                </span>
                <h3 className="think-name">{concept.name}</h3>
                <span className="think-en">{concept.en}</span>
                <p className="think-thesis">{concept.thesis}</p>
                <div className="think-concepts">
                  {concept.tags.map((t) => (
                    <span className="chip" key={t}>
                      {t}
                    </span>
                  ))}
                </div>
              </div>

              <div className="think-block">
                <h4 className="think-h4">
                  <Lightbulb size={15} />
                  它是怎么运转的 / LOGIC
                </h4>
                <div className="think-ideas">
                  {concept.logic.map((l, i) => (
                    <div className="think-idea" key={l.title}>
                      <span>{String(i + 1).padStart(2, '0')}</span>
                      <strong>{l.title}</strong>
                      <p>{l.text}</p>
                    </div>
                  ))}
                </div>
              </div>

              <div className="think-notes">
                <section>
                  <h4>实践与案例 / IN PRACTICE</h4>
                  <p>{concept.practice}</p>
                </section>
                <section>
                  <h4>
                    <ShieldAlert size={14} />
                    局限与争议 / LIMITS
                  </h4>
                  <p>{concept.limits}</p>
                </section>
              </div>

              <div className="doctrine-related">
                <span className="micro-title">相关概念 / RELATED</span>
                <div>
                  {concept.related.map((r) => (
                    <span className="chip" key={r}>
                      {r}
                    </span>
                  ))}
                </div>
              </div>

              <div className="think-dossier-foot">
                <span>
                  DOCTRINE {String(conceptIndex + 1).padStart(2, '0')} / {String(doctrineConcepts.length).padStart(2, '0')}
                </span>
                <button
                  type="button"
                  className="text-btn"
                  onClick={() => setConceptId(doctrineConcepts[(conceptIndex + 1) % doctrineConcepts.length].id)}
                >
                  下一个概念
                  <ArrowUpRight size={13} />
                </button>
              </div>
            </article>
          </div>
        )}

        <p className="fine-note reveal">
          注：思想家条目是对其核心命题的编辑性梳理，引文尽量注明出处；无可靠公开肖像的思想家以姓名首字作为标识，未使用虚构画像。当代作战概念多源于各国军方文件、智库与学界讨论，彼此边界并不严格，实际运用需结合具体情境。
        </p>
      </div>
    </section>
  );
}
