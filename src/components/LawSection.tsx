import { useState } from 'react';
import { BookOpen, Check, Eye, Info, Shield } from 'lucide-react';
import { lawPrinciples, lawScenarios, lawTimeline } from '../data/law';
import SectionHeader from './SectionHeader';

export default function LawSection() {
  const [caseId, setCaseId] = useState(lawScenarios[0].id);
  const [revealed, setRevealed] = useState(false);

  const activeCase = lawScenarios.find((s) => s.id === caseId) ?? lawScenarios[0];
  const caseIndex = lawScenarios.findIndex((s) => s.id === activeCase.id);

  const pickCase = (id: string) => {
    setCaseId(id);
    setRevealed(false);
  };

  return (
    <section className="section section-law" id="law">
      <div className="container">
        <SectionHeader
          no="14"
          en="LAWS OF WAR · LIMITS IN THE MIDST OF CONFLICT"
          title={
            <>
              战争有边界，
              <br />
              <span className="serif-accent">暴力</span>才有底线。
            </>
          }
          lede="国际人道法不承诺消除战争，它在最极端的暴力中划出最低限度的人道底线：区分平民与战斗员、限制过度伤害、保护伤者、战俘与文化遗产。10 项核心规则、12 个历史节点、5 个情境判断——学会用法律的尺子丈量战争新闻。"
          meta={
            <>
              <span>{lawPrinciples.length} 项核心规则</span>
              <span className="dot-sep">·</span>
              <span>{lawTimeline.length} 个历史节点</span>
              <span className="dot-sep">·</span>
              <span>{lawScenarios.length} 个情境判断</span>
            </>
          }
        />

        <div className="law-intro reveal">
          <div className="law-intro-icon">
            <Shield size={22} strokeWidth={1.6} />
          </div>
          <div>
            <span className="mono-tag">READ FIRST / 阅读提示</span>
            <p>
              国际人道法（IHL，又称战争法）由条约与习惯法组成，核心文件包括 1949 年日内瓦四公约及其 1977 年附加议定书。它约束冲突各方，不论战争起因是否正义。以下内容为科普性梳理，不构成法律意见；具体案件需结合完整事实、适用条约与国内法判断。
            </p>
          </div>
        </div>

        <div className="law-block-head reveal">
          <div>
            <span className="mono-tag">PART A / CORE PRINCIPLES</span>
            <h3>十项核心规则</h3>
          </div>
          <p>它们不是“理想主义口号”，而是各国军队交战规则（ROE）、军事手册与军事法庭判决中反复出现的硬约束。</p>
        </div>

        <div className="law-grid">
          {lawPrinciples.map((p) => (
            <article className="law-card reveal" key={p.id}>
              <div className="law-card-head">
                <span className="law-no">{p.no}</span>
                <div className="law-title">
                  <h4>{p.name}</h4>
                  <span>{p.en}</span>
                </div>
              </div>
              <p className="law-core">{p.core}</p>
              <p className="law-detail">{p.detail}</p>
              <div className="law-basis">
                <BookOpen size={12} />
                <span>{p.basis}</span>
              </div>
            </article>
          ))}
        </div>

        <div className="law-block-head reveal">
          <div>
            <span className="mono-tag">PART B / TIMELINE</span>
            <h3>从 1864 到 2017：规则如何长出来</h3>
          </div>
          <p>每一部条约背后，都是一次战争留下的伤口与反思。</p>
        </div>

        <div className="law-timeline reveal">
          {lawTimeline.map((t, i) => (
            <div className="law-time-item" key={t.year}>
              <span className="law-time-index">{String(i + 1).padStart(2, '0')}</span>
              <strong className="law-time-year">{t.year}</strong>
              <h4>{t.title}</h4>
              <p>{t.text}</p>
            </div>
          ))}
        </div>

        <div className="law-block-head reveal">
          <div>
            <span className="mono-tag">PART C / CASE BOOK</span>
            <h3>情境判断：换作你，怎么裁？</h3>
          </div>
          <p>先读情境，自己判断是否合法，再展开分析。真实世界往往没有标准答案，但法律推理的步骤可以被练习。</p>
        </div>

        <div className="law-cases reveal">
          <aside className="law-case-list" role="tablist" aria-label="情境案例列表">
            <span className="mono-tag">CASE BOOK / {String(lawScenarios.length).padStart(2, '0')}</span>
            {lawScenarios.map((s) => (
              <button
                key={s.id}
                type="button"
                role="tab"
                aria-selected={s.id === activeCase.id}
                className={`law-case-btn ${s.id === activeCase.id ? 'is-active' : ''}`}
                onClick={() => pickCase(s.id)}
              >
                <span>{s.no}</span>
                <strong>{s.title}</strong>
                <em>→</em>
              </button>
            ))}
            <div className="law-case-note">
              <Info size={13} />
              <span>案例为教学性虚构情境，综合多项真实争议设计，不指向任何具体事件或国家。</span>
            </div>
          </aside>

          <article className="law-case-panel" key={activeCase.id}>
            <div className="law-case-head">
              <span className="law-case-kicker">
                CASE {String(caseIndex + 1).padStart(2, '0')} / {activeCase.no}
              </span>
              <h4>{activeCase.title}</h4>
            </div>

            <div className="law-scenario-box">
              <span className="micro-title">情境 / SCENARIO</span>
              <p>{activeCase.scenario}</p>
            </div>

            <div className="law-question">
              <span>问题</span>
              <strong>{activeCase.question}</strong>
            </div>

            {!revealed ? (
              <button type="button" className="btn btn-primary law-reveal-btn" onClick={() => setRevealed(true)}>
                <Eye size={16} />
                展开法律分析
              </button>
            ) : (
              <div className="law-analysis">
                <div className="law-analysis-top">
                  <span className={`law-verdict is-${activeCase.verdict === '可能非法' ? 'illegal' : activeCase.verdict === '取决于细节' ? 'depends' : 'disputed'}`}>
                    <Check size={13} />
                    {activeCase.verdict}
                  </span>
                  <span className="micro-title">法律分析 / ANALYSIS</span>
                </div>
                <p>{activeCase.analysis}</p>
                <div className="law-basis">
                  <BookOpen size={12} />
                  <span>主要依据：{activeCase.basis}</span>
                </div>
                <p className="law-analysis-disclaimer">
                  提示：情境经过简化，真实案件还涉及事实调查、证据标准、主权与管辖权、以及条约对非缔约方的效力等复杂问题。
                </p>
              </div>
            )}

            <div className="law-case-foot">
              <button
                type="button"
                className="text-btn"
                onClick={() => pickCase(lawScenarios[(caseIndex - 1 + lawScenarios.length) % lawScenarios.length].id)}
              >
                ← 上一个情境
              </button>
              <button
                type="button"
                className="text-btn"
                onClick={() => pickCase(lawScenarios[(caseIndex + 1) % lawScenarios.length].id)}
              >
                下一个情境 →
              </button>
            </div>
          </article>
        </div>

        <p className="fine-note reveal">
          注：国际人道法只规范武装冲突中的行为，不评价战争发起的合法性（后者主要由《联合国宪章》与侵略罪规则处理）。部分条约存在退出、保留或非缔约方，具体适用需以最新缔约状态与权威解释为准。延伸阅读：ICRC 国际人道法数据库、日内瓦公约及其附加议定书原文。
        </p>
      </div>
    </section>
  );
}
