import { useState } from 'react';
import {
  ArrowRight,
  ChevronLeft,
  ChevronRight,
  ExternalLink,
  FileSearch,
  Image as ImageIcon,
  XCircle,
} from 'lucide-react';
import {
  ASSETS,
  DAILY_MYTHS,
  HOME_COMPANION_TIPS,
} from '../data/healthData';
import type { AppRoute, ShareCardDraft } from '../types';
import { SafeImage } from '../components/SafeImage';
import { formatTodayDot } from '../data/healthData';

interface HomeHubScreenProps {
  onNavigate: (route: AppRoute) => void;
  onCreateShareCard: (draft: Partial<ShareCardDraft>) => void;
}

export function HomeHubScreen({ onNavigate, onCreateShareCard }: HomeHubScreenProps) {
  const [tipIdx, setTipIdx] = useState(0);
  const [tipFading, setTipFading] = useState(false);
  const [mythIdx, setMythIdx] = useState(0);
  const [mythFading, setMythFading] = useState(false);

  const cycleHomeTip = () => {
    setTipFading(true);
    window.setTimeout(() => {
      setTipIdx((prev) => (prev + 1) % HOME_COMPANION_TIPS.length);
      setTipFading(false);
    }, 120);
  };

  const switchMyth = (delta: number) => {
    setMythFading(true);
    window.setTimeout(() => {
      setMythIdx((prev) => (prev + delta + DAILY_MYTHS.length) % DAILY_MYTHS.length);
      setMythFading(false);
    }, 140);
  };

  const currentMyth = DAILY_MYTHS[mythIdx];

  const zoneCards: Array<{
    route: AppRoute;
    title: string;
    cta: string;
    image: string;
    alt: string;
    delayClass: string;
  }> = [
    {
      route: 'pro-database',
      title: '專業資料查核',
      cta: '查實證百科',
      image: ASSETS.zoneProDatabase,
      alt: '專業醫學百科與實證盾牌插畫',
      delayClass: 'animate-enter-delay-1',
    },
    {
      route: 'paste-check',
      title: '網路資料貼上',
      cta: '貼訊息或截圖',
      image: ASSETS.zonePasteCheck,
      alt: '放大鏡查核手機訊息插畫',
      delayClass: 'animate-enter-delay-2',
    },
    {
      route: 'med-check',
      title: '如何用藥查核',
      cta: '拍藥袋查吃法',
      image: ASSETS.medGuidePouch,
      alt: '處方藥袋與用藥指南插畫',
      delayClass: 'animate-enter-delay-3',
    },
    {
      route: 'share-card',
      title: '正確圖文分享',
      cta: '做圖卡傳 LINE',
      image: ASSETS.healthCardMorning,
      alt: '早安健康圖卡插畫',
      delayClass: 'animate-enter-delay-4',
    },
  ];

  return (
    <div className="flex flex-col gap-6 lg:gap-8">
      {/* Top Split on Desktop: Hero Greeting + Daily Myth Highlight */}
      <div className="grid grid-cols-1 lg:grid-cols-12 gap-6 items-stretch">
        {/* Greeting & Quick Paste Hero with Interactive Q-Version Kid Mascot */}
        <section className="lg:col-span-7 animate-enter rounded-[20px] bg-light-surface-container-low border border-light-outline-variant p-5 sm:p-6 flex flex-col justify-between gap-5">
          <div className="flex items-center gap-4 sm:gap-5">
            <button
              type="button"
              onClick={cycleHomeTip}
              aria-label="點擊健康小幫手看更多提醒"
              className="w-20 h-20 sm:w-24 sm:h-24 rounded-[20px] overflow-hidden shrink-0 border-2 border-light-primary bg-light-surface-container-lowest hover:scale-105 active:scale-95 transition-transform duration-150 focus-visible:outline-2 focus-visible:outline-offset-2 focus-visible:outline-light-primary cursor-pointer"
            >
              <SafeImage
                src={ASSETS.mascot}
                alt="Q版健康小幫手吉祥物"
                className="w-full h-full object-cover"
                fallbackLabel="小幫手"
              />
            </button>
            <div className="flex-1 min-w-0 flex flex-col gap-1.5">
              <button
                type="button"
                onClick={cycleHomeTip}
                className="self-start text-[13px] leading-[18px] font-semibold text-light-primary hover:underline cursor-pointer"
              >
                點我互動 · 健康小幫手
              </button>
              <h1 className="font-display text-[22px] sm:text-[26px] leading-[30px] sm:leading-[36px] font-bold text-light-on-surface text-balance">
                早安！收到健康訊息，先查一下更安心
              </h1>
            </div>
          </div>

          <p
            className={`text-[16px] sm:text-[18px] leading-[26px] sm:leading-[28px] text-light-on-surface-variant transition-opacity duration-150 ${
              tipFading ? 'opacity-30' : 'opacity-100'
            }`}
          >
            {HOME_COMPANION_TIPS[tipIdx]}
          </p>

          <button
            type="button"
            onClick={() => onNavigate('paste-check')}
            className="inline-flex items-center justify-center gap-2.5 w-full min-h-[56px] px-5 py-3 rounded-[14px] bg-light-primary text-light-on-primary text-[16px] sm:text-[17px] font-semibold hover:bg-light-primary-container active:scale-[0.98] transition-[transform,background-color] duration-150 focus-visible:outline-2 focus-visible:outline-offset-2 focus-visible:outline-light-primary cursor-pointer"
          >
            <FileSearch className="w-5 h-5 shrink-0" aria-hidden="true" />
            <span className="whitespace-nowrap">貼上 LINE 訊息或截圖查核</span>
          </button>
        </section>

        {/* Interactive Daily Verified Highlight */}
        <section
          id="pro-database"
          className="lg:col-span-5 flex flex-col gap-3"
        >
          <div className="flex items-center justify-between gap-2">
            <h2 className="text-[20px] sm:text-[22px] leading-[28px] font-bold text-light-on-surface">
              今日熱門健康謠言破解
            </h2>
            <div className="flex items-center gap-1.5 shrink-0">
              <button
                type="button"
                onClick={() => switchMyth(-1)}
                aria-label="上一則謠言破解"
                className="inline-flex items-center justify-center w-9 h-9 rounded-full bg-light-surface-container border border-light-outline-variant text-light-primary hover:bg-light-secondary-container active:scale-95 transition-[transform,background-color] duration-150 cursor-pointer"
              >
                <ChevronLeft className="w-5 h-5" aria-hidden="true" />
              </button>
              <span className="text-[13px] font-semibold text-light-on-surface-variant tabular-nums min-w-[36px] text-center">
                {mythIdx + 1} / {DAILY_MYTHS.length}
              </span>
              <button
                type="button"
                onClick={() => switchMyth(1)}
                aria-label="下一則謠言破解"
                className="inline-flex items-center justify-center w-9 h-9 rounded-full bg-light-surface-container border border-light-outline-variant text-light-primary hover:bg-light-secondary-container active:scale-95 transition-[transform,background-color] duration-150 cursor-pointer"
              >
                <ChevronRight className="w-5 h-5" aria-hidden="true" />
              </button>
            </div>
          </div>

          <article
            className={`flex-1 rounded-[20px] bg-light-surface-container-lowest border border-light-outline-variant p-5 flex flex-col justify-between gap-4 transition-opacity duration-150 ${
              mythFading ? 'opacity-35' : 'opacity-100'
            }`}
          >
            <div className="flex flex-col gap-3">
              <div
                role="status"
                className="self-start inline-flex items-center gap-1.5 px-3 py-1 rounded-full bg-light-error-container text-light-on-error-container text-[14px] font-semibold"
              >
                <XCircle className="w-4 h-4 shrink-0" aria-hidden="true" />
                <span>{currentMyth.badgeLabel}</span>
              </div>
              <h3 className="text-[19px] sm:text-[20px] leading-[28px] font-bold text-light-on-surface">
                {currentMyth.title}
              </h3>
              <p className="text-[16px] leading-[26px] text-light-on-surface">
                {currentMyth.body}
              </p>
              <a
                href={currentMyth.url}
                target="_blank"
                rel="noopener noreferrer"
                className="inline-flex items-center gap-1.5 text-[14px] font-semibold text-light-primary hover:underline w-fit"
              >
                <span>{currentMyth.sourceLabel}</span>
                <ExternalLink className="w-4 h-4 shrink-0" aria-hidden="true" />
              </a>
            </div>

            <button
              type="button"
              onClick={() =>
                onCreateShareCard({
                  title: currentMyth.cardTitle,
                  body: currentMyth.politeScript,
                  badgeText: '衛福部實證正確資訊',
                  dateText: formatTodayDot(),
                })
              }
              className="w-full inline-flex items-center justify-center gap-2 min-h-[48px] px-4 py-2.5 rounded-[14px] bg-light-secondary-container text-light-on-secondary-container text-[15px] sm:text-[16px] font-semibold hover:bg-light-surface-variant active:scale-[0.98] transition-[transform,background-color] duration-150 cursor-pointer"
            >
              <ImageIcon className="w-5 h-5 shrink-0" aria-hidden="true" />
              <span>轉成正確圖卡提醒親友</span>
            </button>
          </article>
        </section>
      </div>

      {/* 4 Core Functional Zones with Matching Illustrations */}
      <section className="flex flex-col gap-4">
        <div className="flex items-baseline justify-between gap-2">
          <h2 className="text-[22px] leading-[30px] font-bold text-light-on-surface">
            四大健康查核專區
          </h2>
          <span className="text-[13px] font-medium text-light-on-surface-variant">
            點擊卡片進入功能
          </span>
        </div>

        <div className="grid grid-cols-2 lg:grid-cols-4 gap-4 items-stretch">
          {zoneCards.map((card) => (
            <button
              key={card.route}
              type="button"
              onClick={() => onNavigate(card.route)}
              className={`animate-enter ${card.delayClass} group text-left h-full rounded-[20px] bg-light-surface-container-lowest border border-light-outline-variant overflow-hidden flex flex-col hover:bg-light-surface-container-low hover:-translate-y-0.5 active:scale-[0.98] focus-visible:outline-2 focus-visible:outline-offset-2 focus-visible:outline-light-primary transition-[transform,background-color] duration-150 cursor-pointer`}
            >
              <div className="w-full h-32 sm:h-40 overflow-hidden bg-light-surface-container">
                <SafeImage
                  src={card.image}
                  alt={card.alt}
                  className="w-full h-full object-cover group-hover:scale-105 transition-transform duration-300"
                  fallbackLabel={card.title}
                />
              </div>
              <div className="p-4 flex-1 flex flex-col justify-between gap-1.5">
                <h3 className="text-[17px] sm:text-[18px] leading-[24px] font-bold text-light-on-surface text-balance">
                  {card.title}
                </h3>
                <span className="text-[13px] sm:text-[14px] font-semibold text-light-primary inline-flex items-center gap-1">
                  <span>{card.cta}</span>
                  <ArrowRight
                    className="w-4 h-4 shrink-0 group-hover:translate-x-0.5 transition-transform duration-150"
                    aria-hidden="true"
                  />
                </span>
              </div>
            </button>
          ))}
        </div>
      </section>
    </div>
  );
}
