import { useState } from 'react';
import { trends } from '../data/content';
import SectionHeader from './SectionHeader';

const shortLabels: Record<string, string> = {
  autonomy: '自主集群',
  ai: '军事 AI',
  hypersonic: '高超声速',
  'directed-energy': '定向能',
  space: '弹性太空',
  cognitive: '认知对抗',
  quantum: '量子计算',
};

const scenario = [
  {
    time: 'T+0h',
    title: '灰色地带',
    text: '某地区通信基站与电网同时出现“不明故障”，社交媒体流传深度伪造视频，港口调度系统被勒索软件锁定。没有一枪打响，但危机已经开始。',
  },
  {
    time: 'T+6h',
    title: '信号与迷雾',
    text: '商业卫星星座发现异常舰队集结；电子战飞机与地面干扰站互相试探，卫星导航信号在多处中断。双方都在争夺同一件事：谁先看清。',
  },
  {
    time: 'T+24h',
    title: '算法与蜂群',
    text: '廉价的自主无人机群从分散阵地起飞——一部分是诱饵，一部分携带电子战模块，真正的打击力量隐藏在民用航运信号与复杂地形之后。',
  },
  {
    time: 'T+72h',
    title: '工业与意志',
    text: '前线消耗速度超过高端弹药产能，双方转向商用供应链与增材制造；信息战转向动员社会意志。胜负不再只由战场决定，而取决于谁的体系先恢复、谁的社会先疲惫。',
  },
];

export default function FutureSection() {
  const [activeId, setActiveId] = useState(trends[0].id);
  const active = trends.find((t) => t.id === activeId) ?? trends[0];

  return (
    <section className="section section-future" id="future">
      <div className="container">
        <SectionHeader
          no="13"
          en="THE NEXT BATTLEFIELD"
          title={
            <>
              下一场战争，
              <br />
              先在<span className="serif-accent">实验室</span>里打响。
            </>
          }
          lede="自主系统、人工智能、高超声速、定向能、弹性太空与认知对抗——六项正在展开的技术变量，加上一项更遥远的量子变量，共同塑造 2035 年的战场。但技术从不单独决定胜负。"
          meta={
            <>
              <span>7 项技术趋势</span>
              <span className="dot-sep">·</span>
              <span>2026—2040+</span>
            </>
          }
        />

        <div className="trend-layout reveal">
          <div className="trend-chart">
            <div className="trend-chart-head">
              <div>
                <span className="mono-tag">TECHNOLOGY RADAR / 2026—2040+</span>
                <h3>技术雷达矩阵</h3>
              </div>
              <span className="trend-hint">纵轴：颠覆潜力 · 横轴：预计成熟窗口</span>
            </div>

            <div className="trend-plot-wrap">
              <div className="trend-y-label">颠覆潜力 <span>HIGH</span></div>
              <div className="trend-plot">
                <div className="tp-quadrant tp-q1">近期 · 高冲击</div>
                <div className="tp-quadrant tp-q2">远期 · 高不确定</div>
                {trends.map((t) => {
                  const isActive = t.id === activeId;
                  const labelTop = t.y >= 86;
                  const labelLeft = t.x > 80;
                  return (
                    <button
                      key={t.id}
                      type="button"
                      className={`trend-point ${isActive ? 'is-active' : ''} ${labelTop ? 'label-top' : ''} ${labelLeft ? 'label-left' : ''}`}
                      style={{ left: `${t.x}%`, bottom: `${t.y}%` }}
                      aria-label={`查看${t.name}趋势`}
                      aria-pressed={isActive}
                      onClick={() => setActiveId(t.id)}
                    >
                      <span className="tp-ring" />
                      <span className="tp-dot" />
                      <span className="tp-label">{shortLabels[t.id]}</span>
                    </button>
                  );
                })}
              </div>
              <div className="trend-x-axis">
                <span>2026</span>
                <span>2030</span>
                <span>2035</span>
                <span>2040+</span>
              </div>
            </div>

            <div className="trend-pills" role="tablist" aria-label="选择技术趋势">
              {trends.map((t) => (
                <button
                  key={t.id}
                  type="button"
                  role="tab"
                  aria-selected={activeId === t.id}
                  className={activeId === t.id ? 'is-active' : ''}
                  onClick={() => setActiveId(t.id)}
                >
                  <span>{t.no}</span>
                  {shortLabels[t.id]}
                </button>
              ))}
            </div>

            <div className="trend-axis-note">
              <span>
                <i className="axis-dot is-orange" />
                当前选中
              </span>
              <span>
                <i className="axis-dot" />
                其他趋势
              </span>
              <span>位置为编辑部评估，仅作示意</span>
            </div>
          </div>

          <aside className="trend-detail" key={active.id}>
            <div className="td-top">
              <span className="td-no">TREND {active.no} / 07</span>
              <span className="td-horizon">{active.horizon}</span>
            </div>
            <div className="td-title">
              <h3>{active.name}</h3>
              <span>{active.en}</span>
            </div>
            <div className="td-tags">
              <span className="td-tag">{active.tag}</span>
              <span className="td-tag is-dim">
                资料更新 <b>2026</b>
              </span>
            </div>
            <p className="td-what">{active.what}</p>

            <div className="td-maturity">
              <div className="td-maturity-top">
                <span className="micro-title">当前成熟度 / MATURITY</span>
                <span className="td-maturity-label">{active.maturityLabel}</span>
              </div>
              <div className="maturity-track">
                <span style={{ width: `${active.maturity}%` }} />
              </div>
              <div className="maturity-scale">
                <span>概念探索</span>
                <span>试验验证</span>
                <span>列装扩散</span>
              </div>
            </div>

            <div className="td-block">
              <h4>
                <i className="td-mark is-orange">→</i> 它将改变什么
              </h4>
              <ul className="td-list">
                {active.changes.map((c) => (
                  <li key={c}>{c}</li>
                ))}
              </ul>
            </div>

            <div className="td-block">
              <h4>
                <i className="td-mark">!</i> 主要瓶颈
              </h4>
              <ul className="td-list is-bottleneck">
                {active.bottlenecks.map((b) => (
                  <li key={b}>{b}</li>
                ))}
              </ul>
            </div>

            <div className="td-signals">
              <span className="micro-title">观察指标 / SIGNALS TO WATCH</span>
              <div className="signal-chips">
                {active.signals.map((s) => (
                  <span key={s}>{s}</span>
                ))}
              </div>
            </div>
          </aside>
        </div>

        <div className="future-theses">
          {[
            {
              no: '01',
              en: 'MASS RETURNS',
              title: '规模回归',
              text: '高端平台依然重要，但“便宜的大量”正在回归：一架几千美元的无人机可以消耗一枚上百万美元的拦截弹。未来的军队必须同时拥有精锐与可消耗的规模。',
            },
            {
              no: '02',
              en: 'SPEED IS ADVANTAGE',
              title: '速度即优势',
              text: '竞争从单件武器的速度，转向整个“发现—决策—打击”闭环的速度。杀伤链变成杀伤网，谁能在对手循环之内完成行动，谁就掌握主动。',
            },
            {
              no: '03',
              en: 'RESILIENCE FIRST',
              title: '韧性优先',
              text: '分布式、冗余、可重构，比单点性能更重要。卫星会被干扰、网络会被入侵、基地会被打击——真正决定胜负的，是体系受损后多快恢复。',
            },
          ].map((t) => (
            <article key={t.no} className="thesis-card reveal">
              <div className="thesis-top">
                <span className="thesis-no">{t.no}</span>
                <span className="thesis-en">{t.en}</span>
              </div>
              <h3>{t.title}</h3>
              <p>{t.text}</p>
            </article>
          ))}
        </div>

        <div className="scenario reveal">
          <div className="scenario-head">
            <div>
              <span className="mono-tag">SCENARIO SLICE / 虚构情景</span>
              <h3>2035 年的一场危机：<br />战争会怎样开始？</h3>
            </div>
            <p>
              这不是预言，而是一种思考工具。把今天正在验证的技术放进同一个危机，看看它们如何叠加、如何改变冲突的节奏与边界。
            </p>
          </div>
          <div className="scenario-steps">
            {scenario.map((s, i) => (
              <div key={s.time} className="scenario-step" style={{ transitionDelay: `${i * 0.07}s` }}>
                <div className="ss-time">{s.time}</div>
                <div className="ss-body">
                  <h4>
                    <span>{String(i + 1).padStart(2, '0')}</span>
                    {s.title}
                  </h4>
                  <p>{s.text}</p>
                </div>
              </div>
            ))}
          </div>
          <p className="scenario-foot">
            <span>注意：</span>情景中的任何技术都不是“必胜武器”。自主系统的可靠性、通信抗干扰、工业产能、法律与伦理约束，以及危机中的人为判断，仍可能让剧本完全不同。
          </p>
        </div>

        <blockquote className="future-quote reveal">
          <span className="fq-mark">“</span>
          <p>
            技术改变战争的方式，<br />
            但组织、训练、后勤与政治合法性，<br />
            仍然决定战争的结果。
          </p>
          <cite>WARSCAPE · 编辑部</cite>
        </blockquote>
      </div>
    </section>
  );
}
