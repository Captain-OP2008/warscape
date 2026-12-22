import { ArrowDown, ArrowRight, MousePointer2 } from 'lucide-react';
import Globe from './Globe';

const heroStats = [
  { value: '5,000+', unit: '年', label: '有组织战争史' },
  { value: '7', unit: '域', label: '现代作战空间' },
  { value: '2.887', unit: '万亿美元', label: '2025 全球军费' },
  { value: '100', unit: '个', label: '装备家族 · 889 个型号' },
];

const tickerItems = [
  '制空权',
  'KILL CHAIN',
  '多域作战',
  'A2/AD',
  '杀伤网',
  'OODA',
  '高超声速',
  '认知战',
  '马赛克战',
  '自主集群',
  '电磁频谱',
  '战略稳定',
  '兰彻斯特方程',
  '战略要冲',
  '总体战',
  '军工后勤',
];

export default function Hero() {
  const ticker = [...tickerItems, ...tickerItems];

  return (
    <section className="hero" id="top">
      <div className="hero-bg-grid" aria-hidden="true" />
      <div className="hero-inner">
        <div className="hero-copy">
          <div className="hero-eyebrow anim" style={{ animationDelay: '0.1s' }}>
            <span className="eyebrow-chip">军事科普数字特辑</span>
            <span className="eyebrow-text">VOL. 01 / 2026</span>
            <span className="eyebrow-line" />
          </div>

          <h1 className="hero-title">
            <span className="title-line anim" style={{ animationDelay: '0.22s' }}>
              看懂战争，
            </span>
            <span className="title-line anim" style={{ animationDelay: '0.36s' }}>
              才能<span className="title-em">守住和平</span><span className="title-dot">。</span>
            </span>
          </h1>

          <p className="hero-lede anim" style={{ animationDelay: '0.52s' }}>
            从冷兵器到智能集群，从战壕到近地轨道——用 16 个章节、100 个装备家族与 889 个型号、17 场战史复盘、20 位将帅、12 位思想家、96 个军事词条与 6 幅影像，拆解战争形态的演化逻辑，看懂新闻标题背后的体系博弈。
          </p>

          <div className="hero-actions anim" style={{ animationDelay: '0.66s' }}>
            <a className="btn btn-primary" href="#evolution">
              开始探索
              <ArrowDown size={17} strokeWidth={2.2} />
            </a>
            <a className="btn btn-ghost" href="#arsenal">
              浏览武器图谱
              <ArrowRight size={16} strokeWidth={2} />
            </a>
          </div>

          <div className="hero-hint anim" style={{ animationDelay: '0.8s' }}>
            <MousePointer2 size={13} strokeWidth={1.8} />
            <span>拖拽地球仪 · 旋转全球态势</span>
          </div>
        </div>

        <div className="hero-globe">
          <Globe />
        </div>
      </div>

      <div className="hero-stats">
        <div className="hero-stats-inner">
          {heroStats.map((s, i) => (
            <div className="hero-stat anim" key={s.label} style={{ animationDelay: `${0.78 + i * 0.08}s` }}>
              <div className="stat-value">
                <span className="stat-num">{s.value}</span>
                <span className="stat-unit">{s.unit}</span>
              </div>
              <div className="stat-label">{s.label}</div>
            </div>
          ))}
          <div className="hero-scroll anim" style={{ animationDelay: '1.1s' }} aria-hidden="true">
            <span className="hero-scroll-line" />
            <span>SCROLL</span>
          </div>
        </div>
      </div>

      <div className="hero-ticker" aria-hidden="true">
        <div className="ticker-track">
          {ticker.map((item, i) => (
            <span className={`ticker-item ${i % 2 === 1 ? 'is-en' : ''}`} key={`${item}-${i}`}>
              {item}
              <span className="ticker-sep">✦</span>
            </span>
          ))}
        </div>
      </div>
    </section>
  );
}
