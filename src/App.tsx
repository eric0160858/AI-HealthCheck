import { useState } from 'react';
import {
  FileSearch,
  Home,
  Pill,
  Share2,
  Volume2,
  VolumeX,
} from 'lucide-react';
import { BrandMark } from './components/BrandMark';
import { formatTodayDot } from './data/healthData';
import { HomeHubScreen } from './screens/HomeHubScreen';
import { ProDatabaseScreen } from './screens/ProDatabaseScreen';
import { PasteCheckScreen } from './screens/PasteCheckScreen';
import { MedCheckScreen } from './screens/MedCheckScreen';
import { ShareCardScreen } from './screens/ShareCardScreen';
import type {
  AppRoute,
  FactCheckResult,
  MedicationResult,
  ShareCardDraft,
} from './types';
import { speakTraditionalChinese, stopSpeaking } from './utils/speech';

const DEFAULT_DRAFT: ShareCardDraft = {
  theme: 'beige',
  badgeText: '研究展示・未經審核',
  title: '早安平安・正確喝水保健康',
  body: '蘋果無論早晚吃營養都一樣！每天記得少量多次喝足溫開水，照顧自己也提醒親友別信偏方。',
  dateText: formatTodayDot(),
};

const ROUTE_SPEECH_SUMMARY: Record<AppRoute, string> = {
  home: '歡迎來到康健查核首頁。收到健康訊息或不懂藥袋怎麼吃，都可以點選四大查核專區，對照衛福部與食藥署實證資料更安心。',
  'pro-database':
    '您現在在專業資料查核專區，收錄國健署、食藥署、健康九九加與台灣事實查核中心的官方網站，也能搜尋常見健康迷思。',
  'paste-check':
    '您現在在網路資料貼上查核區。可以把 LINE 訊息貼進來、上傳截圖或使用語音輸入，按下開始 AI 查核即可查看結論與來源。',
  'med-check':
    '您現在在如何用藥查核區。可以開啟相機拍藥袋辨識，或是輸入藥品名稱，查看藥品外觀圖、每日劑量與飲食禁忌提醒。',
  'share-card':
    '您現在在正確資訊圖文製作分享區。可以修改標題、選擇溫潤米色或清晨綠意底色，一鍵分享到 LINE 群組或儲存圖片。',
};

export default function App() {
  const [route, setRoute] = useState<AppRoute>('home');
  const [speaking, setSpeaking] = useState(false);

  const [factHistory, setFactHistory] = useState<FactCheckResult[]>([]);
  const [medHistory, setMedHistory] = useState<MedicationResult[]>([]);
  const [shareDraft, setShareDraft] = useState<ShareCardDraft>(DEFAULT_DRAFT);

  const handleNavigate = (next: AppRoute) => {
    stopSpeaking();
    setSpeaking(false);
    setRoute(next);
    window.scrollTo({ top: 0, behavior: 'smooth' });
  };

  const handleHeaderReadAloud = () => {
    if (speaking) {
      stopSpeaking();
      setSpeaking(false);
      return;
    }
    speakTraditionalChinese(
      ROUTE_SPEECH_SUMMARY[route],
      () => setSpeaking(true),
      () => setSpeaking(false),
    );
  };

  const handleCreateShareCard = (partial: Partial<ShareCardDraft>) => {
    setShareDraft((prev) => ({
      ...prev,
      ...partial,
      dateText: partial.dateText || formatTodayDot(),
    }));
    handleNavigate('share-card');
  };

  const desktopNavItems: Array<{ id: AppRoute; label: string }> = [
    { id: 'home', label: '首頁' },
    { id: 'pro-database', label: '專業資料' },
    { id: 'paste-check', label: '網路查核' },
    { id: 'med-check', label: '用藥查詢' },
    { id: 'share-card', label: '圖文分享' },
  ];

  const mobileTabs: Array<{
    id: AppRoute;
    label: string;
    icon: typeof Home;
  }> = [
    { id: 'home', label: '首頁', icon: Home },
    { id: 'paste-check', label: '網路查核', icon: FileSearch },
    { id: 'med-check', label: '用藥查詢', icon: Pill },
    { id: 'share-card', label: '圖文分享', icon: Share2 },
  ];

  return (
    <div className="min-h-screen w-full bg-light-surface text-light-on-surface flex flex-col">
      {/* Shared Top Header: faithful mobile lockup + clean 3-zone desktop navigation */}
      <header className="sticky top-0 z-30 bg-light-surface/95 backdrop-blur-sm border-b border-light-outline-variant">
        <div className="w-full max-w-6xl mx-auto px-5 h-16 lg:h-[72px] flex items-center justify-between gap-6 lg:gap-8">
          {/* Zone 1: Brand */}
          <button
            type="button"
            onClick={() => handleNavigate('home')}
            className="flex items-center gap-2.5 shrink-0 cursor-pointer focus-visible:outline-2 focus-visible:outline-offset-2 focus-visible:outline-light-primary rounded-[12px]"
          >
            <BrandMark className="w-10 h-10" />
            <span className="font-display text-[20px] font-bold text-light-primary leading-none whitespace-nowrap">
              康健查核
            </span>
          </button>

          {/* Zone 2: Desktop single-line nav links */}
          <nav
            aria-label="桌面版功能導覽"
            className="hidden lg:flex items-center gap-7"
          >
            {desktopNavItems.map((item) => {
              const active = route === item.id;
              return (
                <button
                  key={item.id}
                  type="button"
                  onClick={() => handleNavigate(item.id)}
                  className={`text-[15px] font-semibold whitespace-nowrap shrink-0 py-1.5 border-b-2 transition-colors duration-150 cursor-pointer ${
                    active
                      ? 'text-light-primary border-light-primary'
                      : 'text-light-on-surface-variant border-transparent hover:text-light-primary hover:border-light-outline-variant'
                  }`}
                >
                  {item.label}
                </button>
              );
            })}
          </nav>

          {/* Zone 3: Primary Audio Read-Aloud Accessibility Button */}
          <button
            type="button"
            onClick={handleHeaderReadAloud}
            aria-label={speaking ? '停止語音朗讀' : '語音朗讀說明'}
            className={`inline-flex items-center justify-center gap-2 min-w-[44px] min-h-[44px] lg:px-4 rounded-full border transition-colors duration-150 shrink-0 cursor-pointer focus-visible:outline-2 focus-visible:outline-offset-2 focus-visible:outline-light-primary ${
              speaking
                ? 'bg-light-primary text-light-on-primary border-light-primary'
                : 'bg-light-surface-container text-light-primary border-light-outline-variant hover:bg-light-secondary-container'
            }`}
          >
            {speaking ? (
              <VolumeX className="w-5 h-5 shrink-0" aria-hidden="true" />
            ) : (
              <Volume2 className="w-5 h-5 shrink-0" aria-hidden="true" />
            )}
            <span className="hidden lg:inline text-[14px] font-semibold whitespace-nowrap">
              {speaking ? '停止朗讀' : '語音說明'}
            </span>
          </button>
        </div>
      </header>

      {/* Main Content */}
      <aside className="px-5 py-3 bg-amber-100 text-center text-stone-900" role="note">
        研究展示用，範例未經醫療審核，請勿據此用藥或輸入個資。
        {import.meta.env.BASE_URL !== '/' ? '公開版未啟用 AI 查詢與照片上傳。' : '本機 AI 查詢會將送出的資料交給 Google Gemini。'}
      </aside>
      <main className="flex-1 w-full max-w-6xl mx-auto px-5 pt-6 pb-24 lg:py-8">
        {route === 'home' && (
          <HomeHubScreen
            onNavigate={handleNavigate}
            onCreateShareCard={handleCreateShareCard}
          />
        )}
        {route === 'pro-database' && (
          <ProDatabaseScreen onCreateShareCard={handleCreateShareCard} />
        )}
        {route === 'paste-check' && (
          <PasteCheckScreen
            history={factHistory}
            onSaveHistory={(res) =>
              setFactHistory((prev) => [res, ...prev].slice(0, 8))
            }
            onCreateShareCard={handleCreateShareCard}
          />
        )}
        {route === 'med-check' && (
          <MedCheckScreen
            history={medHistory}
            onSaveHistory={(med) =>
              setMedHistory((prev) => [med, ...prev].slice(0, 8))
            }
          />
        )}
        {route === 'share-card' && (
          <ShareCardScreen draft={shareDraft} onChangeDraft={setShareDraft} />
        )}
      </main>

      {/* Desktop quiet footer */}
      <footer className="hidden lg:block border-t border-light-outline-variant bg-light-surface-container-low">
        <div className="max-w-6xl mx-auto px-5 py-5 flex items-center justify-between gap-4 text-[13px] text-light-on-surface-variant">
          <span>康健查核 · AI 樂齡健康守護</span>
          <span>資料查核與用藥說明僅供衛教參考，實際診治請依醫師與社區藥師指示為準</span>
        </div>
      </footer>

      {/* Mobile Shared Bottom Navigation (exact 4 tabs from Stitch) */}
      <nav
        aria-label="主要功能導覽"
        className="lg:hidden fixed bottom-0 left-0 right-0 z-40 bg-light-surface-container-lowest border-t border-light-outline-variant"
      >
        <div className="max-w-md mx-auto grid grid-cols-4 h-[72px]">
          {mobileTabs.map((tab) => {
            const Icon = tab.icon;
            const active =
              route === tab.id || (tab.id === 'home' && route === 'pro-database');
            return (
              <button
                key={tab.id}
                type="button"
                onClick={() => handleNavigate(tab.id)}
                aria-current={active ? 'page' : undefined}
                className={`flex flex-col items-center justify-center gap-1 transition-colors duration-150 cursor-pointer ${
                  active
                    ? 'text-light-primary bg-light-secondary-container font-semibold'
                    : 'text-light-on-surface-variant hover:text-light-primary'
                }`}
              >
                <Icon className="w-6 h-6" strokeWidth={active ? 2.4 : 1.9} aria-hidden="true" />
                <span className="text-[12px] leading-[16px] whitespace-nowrap">
                  {tab.label}
                </span>
              </button>
            );
          })}
        </div>
      </nav>
    </div>
  );
}
