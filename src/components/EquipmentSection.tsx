import { useCallback, useEffect, useMemo, useRef, useState } from 'react';
import { ArrowUpRight, ChevronLeft, ChevronRight, ExternalLink, Search, X } from 'lucide-react';
import {
  equipCategoryMeta,
  equipCategoryOrder,
  equipEraMeta,
  equipEraOrder,
  equipment,
  equipmentStats,
  type EquipCategory,
  type EquipEra,
  type EquipmentEntry,
  type EquipmentImage,
  type EquipmentImageKind,
} from '../data/equipment';
import { useBodyLock } from '../lib/hooks';
import SectionHeader from './SectionHeader';

const PAGE_SIZE = 12;

function imageKindOf(image: EquipmentImage, id: string): EquipmentImageKind {
  return image.kind ?? (id === 'gps' || id === 'early-warning' ? 'diagram' : 'photo');
}

function mainImageTag(kind: EquipmentImageKind, id: string) {
  if (kind === 'diagram') return id === 'gps' ? '在轨示意图（非实拍）' : '公开示意图（非实拍）';
  if (kind === 'art') return '复原画作（非实拍）';
  if (kind === 'replica') return '展品 / 重演实拍';
  return '资料照片';
}

function fallbackImageLabel(kind: EquipmentImageKind) {
  if (kind === 'diagram') return '家族参考示意图';
  if (kind === 'art') return '家族参考画作';
  if (kind === 'replica') return '家族展品参考图';
  return '家族实拍参考图';
}

function mainImageSourceNote(kind: EquipmentImageKind) {
  if (kind === 'diagram') return '（公开示意图，非实拍照片）';
  if (kind === 'art') return '（历史画作或艺术复原，非实拍照片）';
  if (kind === 'replica') return '（复原 / 博物馆展品或重演实拍，非装备本体的历史照片）';
  return '（公开资料图，版权归原作者或原机构所有）';
}

const hotSearches = ['坦克', '战斗机', '航母', '导弹', '二战', '冷战', '中国', '美国', '苏联'];

function matchesQuery(e: EquipmentEntry, tokens: string[]) {
  if (!tokens.length) return true;
  const haystack = [
    e.name,
    e.en,
    e.country,
    e.years,
    e.status,
    e.summary,
    ...e.tags,
    ...e.variants.map((v) => `${v.name} ${v.note}`),
    ...e.overview,
    ...(e.deepDive ?? []).flatMap((d) => [d.title, ...d.paragraphs]),
  ]
    .join(' ')
    .toLowerCase();
  return tokens.every((t) => haystack.includes(t));
}

export default function EquipmentSection() {
  const [query, setQuery] = useState('');
  const [category, setCategory] = useState<'all' | EquipCategory>('all');
  const [era, setEra] = useState<'all' | EquipEra>('all');
  const [visibleCount, setVisibleCount] = useState(PAGE_SIZE);
  const [selectedId, setSelectedId] = useState<string | null>(null);
  const closeBtnRef = useRef<HTMLButtonElement>(null);
  const modalRef = useRef<HTMLDivElement>(null);
  const lastFocused = useRef<HTMLElement | null>(null);

  const tokens = useMemo(
    () =>
      query
        .trim()
        .toLowerCase()
        .split(/\s+/)
        .filter(Boolean),
    [query],
  );

  const filtered = useMemo(() => {
    const base = equipment.filter(
      (e) =>
        (category === 'all' || e.category === category) &&
        (era === 'all' || e.era === era) &&
        matchesQuery(e, tokens),
    );
    if (!tokens.length) return base;
    const score = (e: EquipmentEntry) => {
      const name = e.name.toLowerCase();
      const en = e.en.toLowerCase();
      const country = e.country.toLowerCase();
      const tags = e.tags.join(' ').toLowerCase();
      const variantNames = e.variants.map((v) => v.name).join(' ').toLowerCase();
      const summary = e.summary.toLowerCase();
      const specs = e.specs.map((s) => `${s.label} ${s.value}`).join(' ').toLowerCase();
      const overview = [...e.overview, ...(e.deepDive ?? []).flatMap((d) => d.paragraphs)].join(' ').toLowerCase();
      const variantText = e.variants.map((v) => `${v.name} ${v.note}`).join(' ').toLowerCase();
      let s = 0;
      for (const t of tokens) {
        if (name.includes(t)) s += 100;
        if (en.includes(t)) s += 60;
        if (variantNames.includes(t)) s += 30;
        if (variantText.includes(t)) s += 12;
        if (tags.includes(t)) s += 30;
        if (country.includes(t)) s += 22;
        if (summary.includes(t)) s += 10;
        if (specs.includes(t)) s += 6;
        if (overview.includes(t)) s += 2;
      }
      return s;
    };
    return base
      .map((e, i) => ({ e, i, s: score(e) }))
      .sort((a, b) => b.s - a.s || a.i - b.i)
      .map((x) => x.e);
  }, [category, era, tokens]);

  useEffect(() => {
    setVisibleCount(PAGE_SIZE);
  }, [query, category, era]);

  const visible = filtered.slice(0, visibleCount);
  const remaining = filtered.length - visible.length;
  const isFiltering = query.trim() !== '' || category !== 'all' || era !== 'all';

  const resetFilters = () => {
    setQuery('');
    setCategory('all');
    setEra('all');
  };

  const quickSearch = (term: string) => {
    setCategory('all');
    setEra('all');
    setQuery(term);
  };

  const selected = selectedId ? equipment.find((e) => e.id === selectedId) ?? null : null;
  const selectedIndex = selected ? equipment.findIndex((e) => e.id === selected.id) : -1;

  useBodyLock(Boolean(selected));

  const openEntry = (id: string) => {
    lastFocused.current = document.activeElement as HTMLElement | null;
    setSelectedId(id);
  };

  const closeEntry = useCallback(() => {
    setSelectedId(null);
    window.setTimeout(() => lastFocused.current?.focus?.(), 20);
  }, []);

  const stepEntry = useCallback((dir: number) => {
    setSelectedId((current) => {
      if (!current) return current;
      const idx = equipment.findIndex((e) => e.id === current);
      return equipment[(idx + dir + equipment.length) % equipment.length].id;
    });
    const scrollBox = modalRef.current?.querySelector('.modal-scroll');
    scrollBox?.scrollTo({ top: 0 });
  }, []);

  useEffect(() => {
    if (!selectedId) return;
    closeBtnRef.current?.focus();
    const onKey = (e: KeyboardEvent) => {
      if (e.key === 'Escape') closeEntry();
      if (e.key === 'ArrowRight') stepEntry(1);
      if (e.key === 'ArrowLeft') stepEntry(-1);
      if (e.key === 'Tab' && modalRef.current) {
        const focusables = modalRef.current.querySelectorAll<HTMLElement>(
          'button, [href], input, select, textarea, [tabindex]:not([tabindex="-1"])',
        );
        if (!focusables.length) return;
        const first = focusables[0];
        const last = focusables[focusables.length - 1];
        if (e.shiftKey && document.activeElement === first) {
          e.preventDefault();
          last.focus();
        } else if (!e.shiftKey && document.activeElement === last) {
          e.preventDefault();
          first.focus();
        }
      }
    };
    window.addEventListener('keydown', onKey);
    return () => window.removeEventListener('keydown', onKey);
  }, [selectedId, closeEntry, stepEntry]);

  return (
    <section className="section section-equipment" id="encyclopedia">
      <div className="container">
        <SectionHeader
          no="04"
          en="EQUIPMENT ENCYCLOPEDIA · 2500+ YEARS"
          title={
            <>
              从长弓，<br />
              到<span className="serif-accent">高超声速</span>。
            </>
          }
          lede={`这是一部可以检索、筛选与逐条翻阅的装备百科：${equipmentStats.families} 个装备家族、${equipmentStats.variants} 个型号与改型，横跨古代至当代 6 个时代、6 大类别。每个家族包含深度解析、关键参数与战史影响；子型号图鉴为每个子型号配独立说明，其中 ${equipmentStats.variantsWithImage} 个型号配有独立资料图，其余 ${equipmentStats.variants - equipmentStats.variantsWithImage} 个在无法可靠核实对应照片时回退到家族主图，并按图片性质明确标注为实拍参考、复原展品、画作或示意图——不拿无法确认型号的图片凑数。`}
          meta={
            <>
              <span>{equipmentStats.families} 个装备家族</span>
              <span className="dot-sep">·</span>
              <span>{equipmentStats.variants} 型号与改型</span>
              <span className="dot-sep">·</span>
              <span>子型号图鉴 · 逐条标注图片性质</span>
            </>
          }
        />

        <div className="eq-stats reveal">
          <div className="eq-stat">
            <strong>{equipmentStats.families}</strong>
            <span>装备家族</span>
          </div>
          <div className="eq-stat">
            <strong>{equipmentStats.variants}</strong>
            <span>型号与改型</span>
          </div>
          <div className="eq-stat">
            <strong>{equipmentStats.categories}</strong>
            <span>装备类别</span>
          </div>
          <div className="eq-stat">
            <strong>{equipmentStats.eras}</strong>
            <span>历史时代</span>
          </div>
          <div className="eq-stat">
            <strong>{equipmentStats.countries}</strong>
            <span>主要国家 / 地区</span>
          </div>
          <div className="eq-stat-note">
            <span className="live-dot" />
            以 {equipmentStats.families} 个代表性装备家族为纲，覆盖 2500+ 年间 {equipmentStats.variants} 个型号与改型；深度解析 + 子型号图鉴（独立图片与家族参考图分别标注），但并非穷举人类历史上每一款武器
          </div>
        </div>

        <div className="eq-controls reveal">
          <div className="eq-search-row">
            <label className="eq-search">
              <Search size={18} strokeWidth={1.8} />
              <input
                type="search"
                value={query}
                onChange={(e) => setQuery(e.target.value)}
                placeholder="搜索装备、国家、型号或关键词，例如：虎式、T-34、航母、苏联、核潜艇…"
                aria-label="搜索装备百科"
                autoComplete="off"
                spellCheck={false}
              />
              {query && (
                <button type="button" className="search-clear" onClick={() => setQuery('')} aria-label="清空搜索">
                  <X size={15} />
                </button>
              )}
            </label>
            <div className="eq-hot">
              <span>热门检索</span>
              {hotSearches.map((t) => (
                <button key={t} type="button" onClick={() => quickSearch(t)}>
                  {t}
                </button>
              ))}
            </div>
          </div>

          <div className="eq-filter-row">
            <span className="eq-filter-label">类别 / CATEGORY</span>
            <div className="eq-pills" role="tablist" aria-label="按装备类别筛选">
              <button
                type="button"
                role="tab"
                aria-selected={category === 'all'}
                className={`eq-pill ${category === 'all' ? 'is-active' : ''}`}
                onClick={() => setCategory('all')}
              >
                全部类别
              </button>
              {equipCategoryOrder.map((c) => (
                <button
                  key={c}
                  type="button"
                  role="tab"
                  aria-selected={category === c}
                  className={`eq-pill ${category === c ? 'is-active' : ''}`}
                  onClick={() => setCategory(c)}
                >
                  <i style={{ background: equipCategoryMeta[c].color }} />
                  {equipCategoryMeta[c].label}
                </button>
              ))}
            </div>
          </div>

          <div className="eq-filter-row">
            <span className="eq-filter-label">时代 / ERA</span>
            <div className="eq-pills" role="tablist" aria-label="按历史时代筛选">
              <button
                type="button"
                role="tab"
                aria-selected={era === 'all'}
                className={`eq-pill ${era === 'all' ? 'is-active' : ''}`}
                onClick={() => setEra('all')}
              >
                全部时代
              </button>
              {equipEraOrder.map((er) => (
                <button
                  key={er}
                  type="button"
                  role="tab"
                  aria-selected={era === er}
                  className={`eq-pill ${era === er ? 'is-active' : ''}`}
                  onClick={() => setEra(er)}
                >
                  {equipEraMeta[er].label}
                  <em>{equipEraMeta[er].short}</em>
                </button>
              ))}
            </div>
          </div>
        </div>

        <div className="eq-resultbar">
          <span aria-live="polite">
            {isFiltering ? '筛选结果' : '装备目录'}：<strong>{filtered.length}</strong> 个装备家族
            {filtered.length > visible.length && (
              <>
                ，当前显示 <strong>{visible.length}</strong> 个
              </>
            )}
          </span>
          {isFiltering && (
            <button type="button" className="text-btn" onClick={resetFilters}>
              <X size={13} />
              清除全部筛选
            </button>
          )}
        </div>

        {visible.length > 0 ? (
          <div className="eq-grid">
            {visible.map((e) => (
              <article
                key={e.id}
                className="eq-card"
                role="button"
                tabIndex={0}
                aria-label={`打开${e.name}详细档案`}
                onClick={() => openEntry(e.id)}
                onKeyDown={(ev) => {
                  if (ev.key === 'Enter' || ev.key === ' ') {
                    ev.preventDefault();
                    openEntry(e.id);
                  }
                }}
              >
                <div className="eq-card-art">
                  <img
                    src={e.image.src}
                    alt={e.imageAlt ?? `${e.name}（${e.en}）照片`}
                    loading="lazy"
                    decoding="async"
                  />
                  <span className="eq-card-shade" aria-hidden="true" />
                  <div className="eq-card-top">
                    <span className="eq-no">{e.no}</span>
                    <span className="eq-cat">
                      <i style={{ background: equipCategoryMeta[e.category].color }} />
                      {equipCategoryMeta[e.category].label}
                    </span>
                  </div>
                  <span className="eq-years">{e.years}</span>
                  <span className="eq-open" aria-hidden="true">
                    <ArrowUpRight size={15} strokeWidth={2} />
                  </span>
                </div>
                <div className="eq-card-body">
                  <div className="eq-card-role">
                    <span>{e.country}</span>
                    <i />
                    <span>{e.status}</span>
                    <i />
                    <span className="eq-role-count">{e.variants.length} 个型号</span>
                  </div>
                  <h3>{e.name}</h3>
                  <span className="eq-en">{e.en}</span>
                  <p>{e.summary}</p>
                  <div className="eq-card-foot">
                    <div className="eq-mini-specs">
                      {e.specs.slice(0, 2).map((s) => (
                        <div key={s.label}>
                          <span>{s.label}</span>
                          <strong>{s.value}</strong>
                        </div>
                      ))}
                    </div>
                  </div>
                </div>
              </article>
            ))}
          </div>
        ) : (
          <div className="eq-empty">
            <span className="eq-empty-mark">∅</span>
            <h3>没有找到符合条件的装备</h3>
            <p>试试减少筛选条件，或搜索更短的关键词。也可以从这些装备开始：</p>
            <div>
              {['T-34', '航空母舰', 'F-22', '导弹', '中国'].map((t) => (
                <button key={t} type="button" className="chip chip-btn" onClick={() => quickSearch(t)}>
                  {t}
                </button>
              ))}
            </div>
            <button type="button" className="btn btn-ghost btn-sm eq-empty-reset" onClick={resetFilters}>
              重置全部筛选
            </button>
          </div>
        )}

        {remaining > 0 && (
          <div className="eq-more">
            <button
              type="button"
              className="btn btn-ghost"
              onClick={() => setVisibleCount((v) => Math.min(filtered.length, v + PAGE_SIZE))}
            >
              显示更多装备
              <span className="eq-more-count">还有 {remaining} 个</span>
            </button>
            <button type="button" className="text-btn" onClick={() => setVisibleCount(filtered.length)}>
              展开全部 {filtered.length} 个
            </button>
          </div>
        )}

        <p className="fine-note reveal">
          注：装备百科以 {equipmentStats.families} 个代表性装备家族、{equipmentStats.variants} 个型号与改型为纲，覆盖古代至当代的主要武器谱系，但不可能穷举人类历史上每一款武器、每一个国家与实验型号。性能数据与深度解析均为公开资料综合整理，不同来源口径可能不同；部分现役装备的具体参数未公开，站内已标注“估计/外界推测”。主图与子型号图鉴多为对应装备或同族装备的公开资料图，仅作科普示意，版权归原作者或原机构所有。
        </p>
      </div>

      {selected && (
        <div
          className="modal-overlay"
          role="presentation"
          onMouseDown={(e) => {
            if (e.target === e.currentTarget) closeEntry();
          }}
        >
          <div
            className="modal eq-modal"
            role="dialog"
            aria-modal="true"
            aria-labelledby="eq-modal-title"
            ref={modalRef}
            style={{ ['--eq-accent' as string]: equipCategoryMeta[selected.category].color }}
          >
            <div className="modal-scroll">
              <div className="modal-top">
                <span className="modal-crumb">
                  ENCYCLOPEDIA <i>/</i> {equipCategoryMeta[selected.category].label} <i>/</i> {selected.no}
                </span>
                <div className="modal-top-actions">
                  <button type="button" className="icon-btn" onClick={() => stepEntry(-1)} aria-label="上一件装备">
                    <ChevronLeft size={18} />
                  </button>
                  <span className="modal-pos">
                    {String(selectedIndex + 1).padStart(2, '0')} / {String(equipment.length).padStart(2, '0')}
                  </span>
                  <button type="button" className="icon-btn" onClick={() => stepEntry(1)} aria-label="下一件装备">
                    <ChevronRight size={18} />
                  </button>
                  <button type="button" className="modal-close" onClick={closeEntry} ref={closeBtnRef} aria-label="关闭档案">
                    <X size={18} />
                    <span>关闭</span>
                  </button>
                </div>
              </div>

              <div className="eq-modal-photo">
                <img src={selected.image.src} alt={selected.imageAlt ?? `${selected.name}（${selected.en}）照片`} />
                <span className="eq-photo-tag">
                  ARCHIVE IMAGE / {selected.no} ·{' '}
                  {mainImageTag(imageKindOf(selected.image, selected.id), selected.id)}
                </span>
                <div className="eq-photo-credit">
                  <span>图片来源：{selected.image.credit} · 仅作科普示意</span>
                  {selected.image.sourceUrl && (
                    <a href={selected.image.sourceUrl} target="_blank" rel="noreferrer noopener">
                      查看来源
                      <ExternalLink size={12} />
                    </a>
                  )}
                </div>
              </div>

              <div className="eq-modal-head">
                <div className="eq-modal-title-block">
                  <span className="eq-modal-kicker">
                    <i style={{ background: equipCategoryMeta[selected.category].color }} />
                    {selected.country} · {selected.status}
                  </span>
                  <h2 id="eq-modal-title" className="modal-title">
                    {selected.name}
                  </h2>
                  <span className="modal-en">{selected.en}</span>
                </div>
                <div className="eq-modal-era">
                  <span className="micro-title">ERA / 时代</span>
                  <strong>{equipEraMeta[selected.era].label}</strong>
                  <em>{selected.years}</em>
                </div>
              </div>

              <div className="eq-fact-grid">
                <div>
                  <span className="fact-label">国家 / 地区</span>
                  <strong>{selected.country}</strong>
                </div>
                <div>
                  <span className="fact-label">装备类别</span>
                  <strong>{equipCategoryMeta[selected.category].label}</strong>
                </div>
                <div>
                  <span className="fact-label">活跃年代</span>
                  <strong>{selected.years}</strong>
                </div>
                <div>
                  <span className="fact-label">状态</span>
                  <strong>{selected.status}</strong>
                </div>
                <div>
                  <span className="fact-label">型号 / 改型</span>
                  <strong>{selected.variants.length} 个谱系条目</strong>
                </div>
              </div>

              <div className="eq-modal-grid">
                <div className="eq-modal-main">
                  <section className="eq-block">
                    <h3 className="eq-h3">
                      <span>01</span>装备概述 <em>OVERVIEW</em>
                    </h3>
                    <p className="eq-lead">{selected.summary}</p>
                    {selected.overview.map((p) => (
                      <p className="eq-text" key={p.slice(0, 14)}>
                        {p}
                      </p>
                    ))}
                    {(selected.deepDive ?? []).map((dive, di) => (
                      <div className="eq-deepdive" key={dive.title + di}>
                        <h4>
                          {dive.title} <em>{dive.en}</em>
                        </h4>
                        {dive.paragraphs.map((p) => (
                          <p className="eq-text" key={p.slice(0, 16)}>
                            {p}
                          </p>
                        ))}
                      </div>
                    ))}
                  </section>

                  <section className="eq-block">
                    <h3 className="eq-h3">
                      <span>02</span>型号谱系与图鉴 <em>{selected.variants.length} VARIANTS</em>
                    </h3>
                    <div className="eq-variant-grid">
                      {selected.variants.map((v, i) => {
                        const vImg = selected.variantImages[i];
                        return (
                          <div className="eq-variant-card" key={v.name}>
                            <div className="eq-variant-thumb">
                              <img
                                src={vImg?.src ?? selected.image.src}
                                alt={`${v.name}（${selected.name}家族）资料图`}
                                loading="lazy"
                                decoding="async"
                              />
                              <span className="eq-variant-thumb-no">{String(i + 1).padStart(2, '0')}</span>
                              {!vImg && (
                                <span className="eq-variant-fallback">
                                  {fallbackImageLabel(imageKindOf(selected.image, selected.id))}
                                </span>
                              )}
                            </div>
                            <div className="eq-variant-body">
                              <strong>{v.name}</strong>
                              <p>{v.note}</p>
                              <em className="eq-variant-credit">
                                {vImg?.credit
                                  ? `${vImg.credit} · 子型号资料图`
                                  : `${selected.image.credit} · ${fallbackImageLabel(imageKindOf(selected.image, selected.id))}`}
                              </em>
                            </div>
                          </div>
                        );
                      })}
                    </div>
                  </section>

                  <section className="eq-block">
                    <h3 className="eq-h3">
                      <span>03</span>战史与影响 <em>LEGACY</em>
                    </h3>
                    <blockquote className="eq-legacy">{selected.legacy}</blockquote>
                  </section>
                </div>

                <aside className="eq-modal-side">
                  <section className="eq-block">
                    <h3 className="eq-h3">
                      <span>A</span>关键参数 <em>KEY DATA</em>
                    </h3>
                    <dl className="eq-spec-table">
                      {selected.specs.map((s) => (
                        <div key={s.label}>
                          <dt>{s.label}</dt>
                          <dd>{s.value}</dd>
                        </div>
                      ))}
                    </dl>
                  </section>

                  <section className="eq-block">
                    <h3 className="eq-h3">
                      <span>B</span>关键词 <em>TAGS</em>
                    </h3>
                    <div className="model-chips">
                      {selected.tags.map((t) => (
                        <span key={t}>{t}</span>
                      ))}
                    </div>
                  </section>

                  <section className="eq-block">
                    <h3 className="eq-h3">
                      <span>C</span>图片与资料说明 <em>SOURCE NOTE</em>
                    </h3>
                    <div className="eq-source-note">
                      <p>
                        主图来源：{selected.image.credit}
                        {mainImageSourceNote(imageKindOf(selected.image, selected.id))}。
                        {selected.variants.length > 0 &&
                          ` 子型号图鉴中 ${selected.variantImages.filter(Boolean).length}/${selected.variants.length} 幅为独立子型号资料图；其余在无法可靠核实对应型号照片时，统一回退为家族主图并标注为“${fallbackImageLabel(imageKindOf(selected.image, selected.id))}”，不代表该图就是此子型号的实拍。`}
                      </p>
                      <p>
                        参数、型号与深度解析为公开资料综合整理，部分现役装备数据为外界估计；图片经人工逐张复核，仍可能存在同族近似型号或来源标注误差，欢迎指正。仅用于科普，不构成任何作战、采购或投资参考。
                      </p>
                      {selected.image.sourceUrl && (
                        <a href={selected.image.sourceUrl} target="_blank" rel="noreferrer noopener" className="text-link">
                          查看原始来源页面
                          <ExternalLink size={12} />
                        </a>
                      )}
                    </div>
                  </section>
                </aside>
              </div>

              <div className="modal-foot">
                <p>提示：可使用键盘 ← / → 翻阅上一件或下一件装备，按 Esc 关闭档案。</p>
                <div className="modal-foot-nav">
                  <button type="button" className="btn btn-ghost btn-sm" onClick={() => stepEntry(-1)}>
                    <ChevronLeft size={15} />
                    上一件
                  </button>
                  <button type="button" className="btn btn-ghost btn-sm" onClick={() => stepEntry(1)}>
                    下一件
                    <ChevronRight size={15} />
                  </button>
                </div>
              </div>
            </div>
          </div>
        </div>
      )}
    </section>
  );
}
