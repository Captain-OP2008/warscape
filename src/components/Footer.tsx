import { ArrowUp, ArrowUpRight } from 'lucide-react';
import { chapterGroups } from '../data/chapters';

const sources = [
  { label: 'SIPRI Military Expenditure Database', href: 'https://www.sipri.org/databases/milex' },
  { label: 'SIPRI Yearbook 2026', href: 'https://www.sipri.org/yearbook/2026' },
  { label: 'IISS · The Military Balance', href: 'https://www.iiss.org/publications/the-military-balance/' },
  { label: 'FAS · Status of World Nuclear Forces', href: 'https://fas.org/initiative/status-world-nuclear-forces/' },
  { label: 'CSIS · Missile Threat', href: 'https://missilethreat.csis.org/' },
  { label: 'ICRC · International Humanitarian Law', href: 'https://www.icrc.org/en/law-and-policy/international-humanitarian-law' },
  { label: 'ICRC · IHL Databases', href: 'https://ihl-databases.icrc.org/' },
  { label: 'EIA · World Oil Transit Chokepoints', href: 'https://www.eia.gov/international/analysis/special-topics/World_Oil_Transit_Chokepoints' },
  { label: 'Pexels License · 影像授权', href: 'https://www.pexels.com/license/' },
  { label: 'NASA Image and Video Library', href: 'https://images.nasa.gov/' },
];

const badges = [
  '16 章 + 1 影像特辑',
  '100 个装备家族',
  '889 个型号与改型',
  '17 场战史复盘',
  '20 位将帅',
  '96 个词条',
  '6 幅影像',
];

export default function Footer() {
  const toTop = () => window.scrollTo({ top: 0, behavior: 'smooth' });

  return (
    <footer className="site-footer">
      <div className="footer-manifesto">
        <div className="container">
          <p className="eyebrow">WHY WE STUDY WAR / 为什么研究战争</p>
          <p className="manifesto-text">
            研究战争，不是为了美化它，
            <br />
            而是为了在<span>误判</span>发生之前，
            <br />
            多一分清醒。
          </p>
          <div className="manifesto-meta">
            <span>军事科普 · 国防教育 · 媒体素养</span>
            <span>WARSCAPE / 战域 · VOL. 01</span>
          </div>
        </div>
      </div>

      <div className="footer-main">
        <div className="container">
          <div className="footer-grid">
            <div className="footer-brand">
              <a className="brand footer-brand-link" href="#top" aria-label="WARSCAPE 战域 — 返回开头">
                <svg className="brand-mark" viewBox="0 0 64 64" aria-hidden="true">
                  <path d="M8 14 L25 50 L37 25 L56 50" fill="none" stroke="currentColor" strokeWidth="5.5" strokeLinejoin="miter" />
                  <circle cx="55" cy="14" r="4" fill="#ff5b2e" />
                </svg>
                <span className="brand-word">WARSCAPE</span>
                <span className="brand-slash">/</span>
                <span className="brand-cn">战域</span>
              </a>
              <p className="footer-tagline">
                一份可交互的军事科普数字特辑。把武器放回体系，把体系放回历史，把历史放回人的选择。
              </p>
              <div className="footer-badges">
                {badges.map((b) => (
                  <span key={b}>{b}</span>
                ))}
              </div>
            </div>

            <div className="footer-col footer-col-chapters">
              <h4>章节 / CHAPTERS</h4>
              <div className="footer-chapter-grid">
                {chapterGroups.map((g) => (
                  <div className="footer-chapter-group" key={g.id}>
                    <span className="footer-chapter-label">{g.label}</span>
                    <ul>
                      {g.chapters.map((link) => (
                        <li key={link.id}>
                          <a href={`#${link.id}`}>
                            <span>{link.no}</span>
                            {link.label}
                          </a>
                        </li>
                      ))}
                    </ul>
                  </div>
                ))}
              </div>
            </div>

            <div className="footer-col">
              <h4>参考来源 / SOURCES</h4>
              <ul className="source-list">
                {sources.map((s) => (
                  <li key={s.label}>
                    <a href={s.href} target="_blank" rel="noreferrer noopener">
                      {s.label}
                      <ArrowUpRight size={13} />
                    </a>
                  </li>
                ))}
              </ul>
            </div>

            <div className="footer-col footer-disclaimer">
              <h4>免责声明 / DISCLAIMER</h4>
              <p>
                本站为军事科普与国防教育项目，所有内容基于公开来源整理，不涉及国家秘密或非公开信息。武器性能为公开资料概略范围，数据多为第三方估计并存在滞后；互动模型、想定、情景与地图均为简化或示意，不代表对任何国家、地区或政治实体的立场。
              </p>
              <p>
                影像档案与武器图谱的图片来自 Pexels（Pexels License）与 NASA（公共领域）；装备百科、战史复盘、将星录与战略思想的部分图片来自公开网络资料，来源与版权信息已在各档案中标注，仅作科普示意，版权归原作者或原机构所有。部分照片拍摄于训练、航展、港口停泊、博物馆或展示场景，部分为同类型装备、历史绘画、雕像或技术验证平台，不代表具体型号、历史事件或政治立场。本站不提供任何作战、法律、投资或采购建议。珍视和平，敬畏战争。
              </p>
            </div>
          </div>

          <div className="footer-bottom">
            <span>© 2026 WARSCAPE · 战域 — 军事科普数字特辑</span>
            <span>数据截至 2026 年 12 月 · 字体 Noto / Barlow / JetBrains Mono（SIL OFL）</span>
            <button type="button" className="back-top" onClick={toTop}>
              回到顶部
              <ArrowUp size={15} />
            </button>
          </div>
        </div>
      </div>

      <div className="footer-wordmark" aria-hidden="true">
        <span>WARSCAPE</span>
      </div>
    </footer>
  );
}
