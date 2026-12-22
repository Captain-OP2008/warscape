import { useMemo, useState } from 'react';
import { Factory, PackageCheck, ShieldAlert } from 'lucide-react';
import {
  defenseGroups,
  industryFilters,
  industryRegionLabels,
  logisticsLaws,
  type IndustryRegion,
} from '../data/industry';
import SectionHeader from './SectionHeader';

export default function IndustrySection() {
  const [region, setRegion] = useState<'all' | IndustryRegion>('all');

  const filtered = useMemo(() => {
    if (region === 'all') return defenseGroups;
    return defenseGroups.filter((g) => g.region === region);
  }, [region]);

  return (
    <section className="section section-industry" id="industry">
      <div className="container">
        <SectionHeader
          no="12"
          en="DEFENSE INDUSTRY & LOGISTICS · THE ARSENAL BEHIND THE ARSENAL"
          title={
            <>
              战场上的钢铁，
              <br />
              先来自<span className="serif-accent">工厂与补给线</span>。
            </>
          }
          lede="一件装备能否持续作战，取决于它背后的企业、供应链、弹药产能与运输船队。17 家重塑全球军工版图的旗舰企业，6 条决定战争持久力的后勤法则——这是“枪炮之后”的战争。"
          meta={
            <>
              <span>{defenseGroups.length} 家军工旗舰</span>
              <span className="dot-sep">·</span>
              <span>{logisticsLaws.length} 条后勤法则</span>
              <span className="dot-sep">·</span>
              <span>10 个国家 / 地区</span>
            </>
          }
        />

        <div className="ind-block-head reveal">
          <div>
            <span className="mono-tag">PART A / DEFENSE INDUSTRIAL BASE</span>
            <h3>军工版图：谁在制造武器？</h3>
          </div>
          <p>不比较营收排名，而是看产品谱系、不可替代性与结构性问题。每家企业都附上“看点与争议”。</p>
        </div>

        <div className="cmd-filter ind-filter reveal" role="tablist" aria-label="按国家或地区筛选军工企业">
          {industryFilters.map((f) => {
            const count = f.id === 'all' ? defenseGroups.length : defenseGroups.filter((g) => g.region === f.id).length;
            return (
              <button
                key={f.id}
                type="button"
                role="tab"
                aria-selected={region === f.id}
                className={`exp-filter-btn ${region === f.id ? 'is-active' : ''}`}
                onClick={() => setRegion(f.id)}
              >
                {f.label}
                <span>{count}</span>
              </button>
            );
          })}
        </div>

        <div className="ind-grid" key={region}>
          {filtered.map((g) => (
            <article className="ind-card" key={g.id}>
              <header className="ind-card-head">
                <span className="ind-mono" aria-hidden="true">
                  {g.short}
                </span>
                <div className="ind-title">
                  <h4>{g.name}</h4>
                  <span>{g.en}</span>
                </div>
                <span className={`ind-country is-${g.region}`}>{industryRegionLabels[g.region]}</span>
              </header>

              <div className="ind-meta">
                <span>
                  <Factory size={12} /> {g.country} · {g.hq}
                </span>
              </div>

              <div className="ind-domains">
                {g.domains.map((d) => (
                  <span className="chip" key={d}>
                    {d}
                  </span>
                ))}
              </div>

              <div className="ind-flagship">
                <span className="micro-title">代表产品 / FLAGSHIP</span>
                <div>
                  {g.flagship.map((f) => (
                    <span key={f}>{f}</span>
                  ))}
                </div>
              </div>

              <p className="ind-role">{g.role}</p>

              <div className="ind-notes">
                <p>
                  <strong>
                    <PackageCheck size={12} /> 优势
                  </strong>
                  {g.edge}
                </p>
                <p className="is-watch">
                  <strong>
                    <ShieldAlert size={12} /> 看点与争议
                  </strong>
                  {g.watch}
                </p>
              </div>
            </article>
          ))}
        </div>

        <div className="ind-block-head ind-block-head-b reveal">
          <div>
            <span className="mono-tag">PART B / LOGISTICS & SUSTAINMENT</span>
            <h3>后勤法则：战争能打多久？</h3>
          </div>
          <p>战术决定一场战斗怎么打，后勤决定一场战争能打多久。六条法则，每一条都曾在历史中反复收费。</p>
        </div>

        <div className="logi-grid">
          {logisticsLaws.map((law) => (
            <article className="logi-card reveal" key={law.id}>
              <div className="logi-card-top">
                <span className="logi-no">{law.no}</span>
                <span className="logi-metric">{law.metric}</span>
              </div>
              <h4>{law.title}</h4>
              <span className="logi-en">{law.en}</span>
              <p className="logi-body">{law.body}</p>
              <div className="logi-case">
                <span>历史切片 / CASE</span>
                <p>{law.caseStudy}</p>
              </div>
              <p className="logi-lesson">
                <strong>启示</strong>
                {law.lesson}
              </p>
            </article>
          ))}
        </div>

        <p className="fine-note reveal">
          注：军工企业条目为编辑性梳理，未列出营收与市值等易变财务数据；产品与项目清单为代表性举例，不代表完整产品线。涉及出口、制裁与争议的表述仅作公开信息概述，不构成法律或投资判断。后勤法则中的数字为常见公开估计，实际作战消耗随任务、地形、气候与战术差异巨大。
        </p>
      </div>
    </section>
  );
}
