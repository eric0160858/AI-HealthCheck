import { useMemo, useState } from 'react';
import {
  AlertTriangle,
  BookOpen,
  CheckCircle2,
  ExternalLink,
  FlaskConical,
  Image as ImageIcon,
  Landmark,
  Search,
  ShieldCheck,
  XCircle,
} from 'lucide-react';
import {
  ENCYCLOPEDIA_ITEMS,
  OFFICIAL_DATABASES,
  PRO_COMPANION_TIPS,
  formatTodayDot,
} from '../data/healthData';
import type { ShareCardDraft } from '../types';
import { CompanionBanner } from '../components/CompanionBanner';

interface ProDatabaseScreenProps {
  onCreateShareCard: (draft: Partial<ShareCardDraft>) => void;
}

type CategoryFilter = 'all' | 'chronic' | 'cancer' | 'medication';

export function ProDatabaseScreen({ onCreateShareCard }: ProDatabaseScreenProps) {
  const [query, setQuery] = useState('');
  const [category, setCategory] = useState<CategoryFilter>('all');

  const filteredItems = useMemo(() => {
    const q = query.trim().toLowerCase();
    return ENCYCLOPEDIA_ITEMS.filter((item) => {
      const matchCat = category === 'all' || item.category === category;
      if (!matchCat) return false;
      if (!q) return true;
      return (
        item.title.toLowerCase().includes(q) ||
        item.body.toLowerCase().includes(q) ||
        item.categoryLabel.toLowerCase().includes(q)
      );
    });
  }, [query, category]);

  const categories: Array<{ id: CategoryFilter; label: string }> = [
    { id: 'all', label: '全部實證' },
    { id: 'chronic', label: '三高與慢性病' },
    { id: 'cancer', label: '防癌迷思' },
    { id: 'medication', label: '用藥安全' },
  ];

  const renderDbIcon = (icon: 'landmark' | 'flask' | 'book' | 'fact') => {
    switch (icon) {
      case 'landmark':
        return <Landmark className="w-6 h-6" aria-hidden="true" />;
      case 'flask':
        return <FlaskConical className="w-6 h-6" aria-hidden="true" />;
      case 'book':
        return <BookOpen className="w-6 h-6" aria-hidden="true" />;
      case 'fact':
        return <ShieldCheck className="w-6 h-6" aria-hidden="true" />;
    }
  };

  const renderVerdictBadge = (verdict: 'true' | 'warning' | 'false', label: string) => {
    if (verdict === 'true') {
      return (
        <span
          role="status"
          className="self-start inline-flex items-center gap-1.5 px-3 py-1 rounded-full bg-light-success-container text-light-on-success-container text-[14px] font-semibold"
        >
          <CheckCircle2 className="w-4 h-4 shrink-0" aria-hidden="true" />
          <span>{label}</span>
        </span>
      );
    }
    if (verdict === 'warning') {
      return (
        <span
          role="status"
          className="self-start inline-flex items-center gap-1.5 px-3 py-1 rounded-full bg-light-warning-container text-light-on-warning-container text-[14px] font-semibold"
        >
          <AlertTriangle className="w-4 h-4 shrink-0" aria-hidden="true" />
          <span>{label}</span>
        </span>
      );
    }
    return (
      <span
        role="status"
        className="self-start inline-flex items-center gap-1.5 px-3 py-1 rounded-full bg-light-error-container text-light-on-error-container text-[14px] font-semibold"
      >
        <XCircle className="w-4 h-4 shrink-0" aria-hidden="true" />
        <span>{label}</span>
      </span>
    );
  };

  return (
    <div className="flex flex-col gap-6">
      {/* Page Title */}
      <section className="flex flex-col gap-1.5">
        <h1 className="text-[26px] leading-[34px] font-bold text-light-on-surface">
          專業資料查核專區
        </h1>
        <p className="text-[16px] leading-[24px] text-light-on-surface-variant">
          收錄衛福部、食藥署與專業查核機構的實證健康知識，並提供官方網站直達連結。
        </p>
      </section>

      <CompanionBanner tips={PRO_COMPANION_TIPS} />

      <div className="grid grid-cols-1 lg:grid-cols-12 gap-6 items-start">
        {/* Left Column: Search + Official Websites + 3 Steps */}
        <div className="lg:col-span-5 flex flex-col gap-6">
          {/* Search Verified Topics */}
          <section className="rounded-[20px] bg-light-surface-container-low border border-light-outline-variant p-5 flex flex-col gap-4">
            <label className="w-full flex flex-col gap-1.5">
              <span className="text-[16px] leading-[22px] font-semibold text-light-on-surface">
                搜尋實證健康主題
              </span>
              <div className="relative flex items-center">
                <Search
                  className="absolute left-3.5 w-5 h-5 text-light-primary pointer-events-none"
                  aria-hidden="true"
                />
                <input
                  type="search"
                  value={query}
                  onChange={(e) => setQuery(e.target.value)}
                  placeholder="例如：糖尿病飲食、高血壓、微波爐"
                  aria-describedby="pro-db-hint"
                  className="w-full min-h-[48px] pl-11 pr-4 py-2 rounded-[14px] bg-light-surface-container-lowest border border-light-outline text-light-on-surface text-[17px] placeholder:text-light-outline focus:border-light-primary focus:outline-none focus:ring-2 focus:ring-light-primary"
                />
              </div>
              <span
                id="pro-db-hint"
                className="text-[13px] leading-[18px] text-light-on-surface-variant"
              >
                依疾病、營養或常見偏方關鍵字查詢
              </span>
            </label>

            {/* Category Filter Buttons */}
            <div className="flex flex-wrap gap-2">
              {categories.map((cat) => {
                const active = category === cat.id;
                return (
                  <button
                    key={cat.id}
                    type="button"
                    onClick={() => setCategory(cat.id)}
                    className={`min-h-[40px] px-4 py-1.5 rounded-full text-[14px] font-semibold transition-colors duration-150 whitespace-nowrap shrink-0 cursor-pointer ${
                      active
                        ? 'bg-light-primary text-light-on-primary'
                        : 'bg-light-surface-container-lowest text-light-on-surface border border-light-outline-variant hover:bg-light-secondary-container'
                    }`}
                  >
                    {cat.label}
                  </button>
                );
              })}
            </div>
          </section>

          {/* Authoritative Official Websites */}
          <section className="flex flex-col gap-3">
            <div className="flex items-baseline justify-between gap-2">
              <h2 className="text-[20px] sm:text-[22px] leading-[28px] font-bold text-light-on-surface">
                官方專業資料庫網址
              </h2>
              <span className="text-[13px] font-medium text-light-on-surface-variant">
                點擊開啟官網
              </span>
            </div>

            <div className="grid grid-cols-1 gap-2.5">
              {OFFICIAL_DATABASES.map((db) => (
                <a
                  key={db.id}
                  href={db.url}
                  target="_blank"
                  rel="noopener noreferrer"
                  className="rounded-[20px] bg-light-surface-container-lowest border border-light-outline-variant p-4 flex items-center justify-between gap-3 hover:bg-light-surface-container-low focus-visible:outline-2 focus-visible:outline-offset-2 focus-visible:outline-light-primary transition-colors duration-150"
                >
                  <div className="flex items-center gap-3.5 min-w-0">
                    <span className="w-12 h-12 rounded-[14px] bg-light-secondary-container text-light-on-secondary-container flex items-center justify-center shrink-0">
                      {renderDbIcon(db.icon)}
                    </span>
                    <div className="flex flex-col min-w-0">
                      <span className="text-[17px] leading-[24px] font-semibold text-light-on-surface truncate">
                        {db.name}
                      </span>
                      <span className="font-mono text-[13px] leading-[18px] text-light-primary truncate">
                        {db.domain}
                      </span>
                    </div>
                  </div>
                  <ExternalLink
                    className="w-5 h-5 text-light-primary shrink-0"
                    aria-hidden="true"
                  />
                </a>
              ))}
            </div>
          </section>

          {/* 家庭共查指引 (3 Steps) */}
          <section className="rounded-[20px] bg-light-surface-container-low border border-light-outline-variant p-5 flex flex-col gap-4">
            <div className="flex flex-col gap-1">
              <h2 className="text-[20px] leading-[28px] font-bold text-light-on-surface">
                和家人一起看來源（3 步驟）
              </h2>
              <p className="text-[15px] leading-[22px] text-light-on-surface-variant">
                不直接糾錯、不傷和氣，輕鬆完成跨代共查
              </p>
            </div>

            <ol className="flex flex-col gap-3">
              <li className="flex items-center gap-3">
                <span className="w-8 h-8 rounded-full bg-light-primary text-light-on-primary flex items-center justify-center shrink-0 text-[14px] font-semibold tabular-nums">
                  1
                </span>
                <span className="text-[16px] leading-[24px] text-light-on-surface">
                  先肯定親友分享健康消息的關心
                </span>
              </li>
              <li className="flex items-center gap-3">
                <span className="w-8 h-8 rounded-full bg-light-primary text-light-on-primary flex items-center justify-center shrink-0 text-[14px] font-semibold tabular-nums">
                  2
                </span>
                <span className="text-[16px] leading-[24px] text-light-on-surface">
                  傳給子女或點開上方官網「一起看來源」
                </span>
              </li>
              <li className="flex items-center gap-3">
                <span className="w-8 h-8 rounded-full bg-light-primary text-light-on-primary flex items-center justify-center shrink-0 text-[14px] font-semibold tabular-nums">
                  3
                </span>
                <span className="text-[16px] leading-[24px] text-light-on-surface">
                  改用大字體善意圖卡，溫和分享正確知識
                </span>
              </li>
            </ol>
          </section>
        </div>

        {/* Right Column: Verified Encyclopedia Cards */}
        <section className="lg:col-span-7 flex flex-col gap-4">
          <div className="flex items-baseline justify-between gap-2">
            <h2 className="text-[20px] sm:text-[22px] leading-[28px] font-bold text-light-on-surface">
              精選實證解答
            </h2>
            <span className="text-[13px] font-medium text-light-on-surface-variant tabular-nums">
              共 {filteredItems.length} 則
            </span>
          </div>

          {filteredItems.length === 0 ? (
            <div className="rounded-[20px] bg-light-surface-container-low border border-light-outline-variant p-8 text-center flex flex-col items-center gap-3">
              <p className="text-[17px] text-light-on-surface font-medium">
                找不到符合「{query}」的條目
              </p>
              <button
                type="button"
                onClick={() => {
                  setQuery('');
                  setCategory('all');
                }}
                className="min-h-[44px] px-5 py-2 rounded-[14px] bg-light-secondary-container text-light-on-secondary-container text-[15px] font-semibold hover:bg-light-surface-variant transition-colors cursor-pointer"
              >
                顯示全部實證資料
              </button>
            </div>
          ) : (
            <div className="flex flex-col gap-4">
              {filteredItems.map((item) => (
                <article
                  key={item.id}
                  className="rounded-[20px] bg-light-surface-container-lowest border border-light-outline-variant p-5 sm:p-6 flex flex-col gap-4"
                >
                  <header className="flex flex-col gap-2">
                    <div className="flex items-center justify-between gap-2 flex-wrap">
                      {renderVerdictBadge(item.verdict, item.badgeLabel)}
                      <span className="text-[13px] font-medium text-light-on-surface-variant">
                        {item.categoryLabel}
                      </span>
                    </div>
                    <h3 className="text-[20px] leading-[28px] font-bold text-light-on-surface mt-1">
                      {item.title}
                    </h3>
                  </header>

                  <p className="text-[17px] leading-[28px] text-light-on-surface">
                    {item.body}
                  </p>

                  <footer className="flex flex-col sm:flex-row items-stretch sm:items-center gap-2.5 pt-1">
                    <a
                      href={item.sourceUrl}
                      target="_blank"
                      rel="noopener noreferrer"
                      className="flex-1 inline-flex items-center justify-center gap-2 min-h-[48px] px-4 py-2 rounded-[14px] bg-light-secondary-container text-light-on-secondary-container text-[15px] font-semibold hover:bg-light-surface-variant transition-colors duration-150"
                    >
                      <ExternalLink className="w-4 h-4 shrink-0" aria-hidden="true" />
                      <span>{item.sourceLabel}</span>
                    </a>
                    <button
                      type="button"
                      onClick={() =>
                        onCreateShareCard({
                          title: item.title.slice(0, 18),
                          body: item.politeScript,
                          badgeText:
                            item.verdict === 'true'
                              ? '研究展示・未經審核'
                              : '研究展示・請核對來源',
                          dateText: formatTodayDot(),
                        })
                      }
                      className="inline-flex items-center justify-center gap-2 min-h-[48px] px-4 py-2 rounded-[14px] bg-light-surface-container-low border border-light-outline-variant text-light-primary text-[15px] font-semibold hover:bg-light-secondary-container transition-colors duration-150 cursor-pointer shrink-0"
                    >
                      <ImageIcon className="w-4 h-4 shrink-0" aria-hidden="true" />
                      <span>做成圖卡</span>
                    </button>
                  </footer>
                </article>
              ))}
            </div>
          )}
        </section>
      </div>
    </div>
  );
}
