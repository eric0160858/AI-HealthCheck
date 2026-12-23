import { useState } from 'react';
import {
  Check,
  CheckCircle2,
  Download,
  Loader2,
  Send,
} from 'lucide-react';
import {
  ASSETS,
  POLITE_SCRIPTS,
  SHARE_COMPANION_TIPS,
} from '../data/healthData';
import type { ShareCardDraft } from '../types';
import { CompanionBanner } from '../components/CompanionBanner';
import { SafeImage } from '../components/SafeImage';
import { renderShareCardPng } from '../utils/cardCanvas';

interface ShareCardScreenProps {
  draft: ShareCardDraft;
  onChangeDraft: (next: ShareCardDraft) => void;
}

export function ShareCardScreen({ draft, onChangeDraft }: ShareCardScreenProps) {
  const [exporting, setExporting] = useState(false);
  const [feedback, setFeedback] = useState<string | null>(null);

  const showFeedback = (msg: string) => {
    setFeedback(msg);
    window.setTimeout(() => setFeedback((cur) => (cur === msg ? null : cur)), 3600);
  };

  const cardThemeClass =
    draft.theme === 'green'
      ? 'bg-light-secondary-container'
      : draft.theme === 'white'
      ? 'bg-light-surface-container-lowest'
      : 'bg-light-surface-container';

  const handleDownloadPng = async () => {
    setExporting(true);
    try {
      const blob = await renderShareCardPng(draft);
      const url = URL.createObjectURL(blob);
      const a = document.createElement('a');
      a.href = url;
      a.download = `康健查核圖卡_${draft.dateText.replace(/\./g, '')}.png`;
      document.body.appendChild(a);
      a.click();
      a.remove();
      window.setTimeout(() => URL.revokeObjectURL(url), 1000);
      showFeedback('已儲存高畫質圖卡圖片，可直接傳到親友群組喔！');
    } catch {
      showFeedback('產生圖片時遇到問題，請再試一次。');
    } finally {
      setExporting(false);
    }
  };

  const handleShareLine = async () => {
    const shareText = `${draft.title}\n\n${draft.body}\n\n（來源：康健查核實證圖卡 ${draft.dateText}）`;
    setExporting(true);
    try {
      if (navigator.share) {
        const blob = await renderShareCardPng(draft).catch(() => null);
        const file =
          blob && typeof File !== 'undefined'
            ? new File([blob], 'health-card.png', { type: 'image/png' })
            : null;
        if (file && navigator.canShare?.({ files: [file] })) {
          await navigator.share({
            title: draft.title,
            text: shareText,
            files: [file],
          });
          showFeedback('已開啟分享選單！');
          return;
        }
        await navigator.share({
          title: draft.title,
          text: shareText,
        });
        showFeedback('已開啟分享選單！');
        return;
      }

      if (navigator.clipboard && navigator.clipboard.writeText) {
        await navigator.clipboard.writeText(shareText);
        showFeedback('已複製問候文字與圖卡內容，請直接貼到 LINE 群組傳送！');
        return;
      }
      showFeedback('請先點擊下方「儲存圖片到手機相簿」再分享到 LINE。');
    } catch {
      // User cancelled share sheet silently
    } finally {
      setExporting(false);
    }
  };

  const themes: Array<{
    id: ShareCardDraft['theme'];
    label: string;
    swatchClass: string;
  }> = [
    {
      id: 'beige',
      label: '溫潤米色',
      swatchClass: 'bg-light-surface-container text-light-on-surface',
    },
    {
      id: 'green',
      label: '清晨綠意',
      swatchClass: 'bg-light-secondary-container text-light-on-secondary-container',
    },
    {
      id: 'white',
      label: '簡約素白',
      swatchClass: 'bg-light-surface-container-lowest text-light-on-surface',
    },
  ];

  return (
    <div className="flex flex-col gap-6">
      {/* Page Title */}
      <section className="flex flex-col gap-1.5">
        <h1 className="text-[26px] leading-[34px] font-bold text-light-on-surface">
          正確資訊圖文製作分享區
        </h1>
        <p className="text-[16px] leading-[24px] text-light-on-surface-variant">
          將查核後的正確衛教知識做成大字體長輩圖，安心轉傳給家人與朋友群組。
        </p>
      </section>

      <CompanionBanner tips={SHARE_COMPANION_TIPS} />

      <div className="grid grid-cols-1 lg:grid-cols-12 gap-6 items-start">
        {/* Live Shareable Health Card Preview */}
        <section className="lg:col-span-6 flex flex-col gap-2.5">
          <span className="text-[14px] font-semibold text-light-on-surface-variant">
            圖卡即時預覽
          </span>

          <article
            className={`rounded-[28px] border-2 border-light-primary overflow-hidden flex flex-col transition-colors duration-200 ${cardThemeClass}`}
          >
            <div className="relative">
              <SafeImage
                src={ASSETS.healthCardMorning}
                alt="清晨綠茶與溫開水插畫"
                className="w-full h-52 sm:h-60 object-cover"
                fallbackLabel="早安健康圖卡"
              />
              <span
                role="status"
                className="absolute top-4 left-4 inline-flex items-center gap-1.5 px-3.5 py-1.5 rounded-full bg-light-success-container text-light-on-success-container text-[14px] font-semibold"
              >
                <CheckCircle2 className="w-4 h-4 shrink-0" aria-hidden="true" />
                <span>{draft.badgeText}</span>
              </span>
            </div>

            <div className="p-5 sm:p-6 flex flex-col gap-3">
              <h2 className="font-display text-[26px] sm:text-[30px] leading-[36px] sm:leading-[40px] font-bold text-light-primary text-balance">
                {draft.title || '早安平安・正確喝水保健康'}
              </h2>
              <p className="text-[18px] leading-[29px] text-light-on-surface">
                {draft.body}
              </p>
              <div className="pt-3 border-t border-light-outline-variant flex items-center justify-between gap-2 text-[13px] font-semibold">
                <span className="text-light-on-surface-variant">
                  康健查核 AI 實證圖卡
                </span>
                <span className="text-light-primary tabular-nums">
                  {draft.dateText}
                </span>
              </div>
            </div>
          </article>
        </section>

        {/* Simple Customization Controls */}
        <section className="lg:col-span-6 rounded-[20px] bg-light-surface-container-low border border-light-outline-variant p-5 sm:p-6 flex flex-col gap-5">
          {/* Theme Picker */}
          <div className="flex flex-col gap-2">
            <span className="text-[16px] font-semibold text-light-on-surface">
              選擇圖卡底色風格
            </span>
            <div className="grid grid-cols-3 gap-2">
              {themes.map((t) => {
                const active = draft.theme === t.id;
                return (
                  <button
                    key={t.id}
                    type="button"
                    onClick={() => onChangeDraft({ ...draft, theme: t.id })}
                    className={`min-h-[48px] px-2 rounded-[14px] text-[14px] font-semibold transition-all duration-150 cursor-pointer flex items-center justify-center gap-1 ${
                      t.swatchClass
                    } ${
                      active
                        ? 'border-2 border-light-primary'
                        : 'border border-light-outline-variant hover:border-light-primary'
                    }`}
                  >
                    {active && <Check className="w-4 h-4 shrink-0" aria-hidden="true" />}
                    <span className="whitespace-nowrap">{t.label}</span>
                  </button>
                );
              })}
            </div>
          </div>

          {/* Edit Greeting Title */}
          <label className="w-full flex flex-col gap-1.5">
            <span className="text-[16px] font-semibold text-light-on-surface">
              修改問候標題
            </span>
            <input
              type="text"
              value={draft.title}
              onChange={(e) => onChangeDraft({ ...draft, title: e.target.value })}
              className="w-full min-h-[48px] px-4 py-2 rounded-[14px] bg-light-surface-container-lowest border border-light-outline text-light-on-surface text-[17px] focus:border-light-primary focus:outline-none focus:ring-2 focus:ring-light-primary"
            />
          </label>

          {/* Edit Greeting Body */}
          <label className="w-full flex flex-col gap-1.5">
            <span className="text-[16px] font-semibold text-light-on-surface">
              修改內文叮嚀
            </span>
            <textarea
              rows={3}
              value={draft.body}
              onChange={(e) => onChangeDraft({ ...draft, body: e.target.value })}
              className="w-full px-4 py-3 rounded-[14px] bg-light-surface-container-lowest border border-light-outline text-light-on-surface text-[16px] leading-[25px] focus:border-light-primary focus:outline-none focus:ring-2 focus:ring-light-primary"
            />
          </label>

          {/* Polite Sharing Scripts */}
          <div className="flex flex-col gap-1.5">
            <span className="text-[16px] font-semibold text-light-on-surface">
              一鍵套用善意轉傳話術
            </span>
            <p className="text-[13px] text-light-on-surface-variant">
              以「一起看來源」取代指責，群組提醒更溫暖
            </p>
            <div className="flex flex-col gap-2 pt-1">
              {POLITE_SCRIPTS.map((script) => (
                <button
                  key={script.label}
                  type="button"
                  onClick={() => onChangeDraft({ ...draft, body: script.text })}
                  className="text-left px-4 py-3 rounded-[14px] bg-light-surface-container-lowest border border-light-outline-variant text-light-on-surface text-[15px] leading-[22px] hover:bg-light-secondary-container transition-colors duration-150 cursor-pointer"
                >
                  {script.label}
                </button>
              ))}
            </div>
          </div>

          {feedback && (
            <p
              role="status"
              className="text-[14px] font-semibold text-light-on-success-container bg-light-success-container rounded-[12px] px-4 py-2.5"
            >
              {feedback}
            </p>
          )}

          {/* Share Actions */}
          <div className="flex flex-col gap-2.5 pt-1">
            <button
              type="button"
              disabled={exporting}
              onClick={handleShareLine}
              className="inline-flex items-center justify-center gap-2 w-full min-h-[56px] px-5 py-3 rounded-[14px] bg-light-primary text-light-on-primary text-[17px] font-semibold hover:bg-light-primary-container active:scale-[0.98] disabled:opacity-70 transition-[transform,background-color] duration-150 cursor-pointer"
            >
              {exporting ? (
                <Loader2 className="w-5 h-5 animate-spin" aria-hidden="true" />
              ) : (
                <Send className="w-5 h-5 shrink-0" aria-hidden="true" />
              )}
              <span>一鍵分享到 LINE 親友群組</span>
            </button>

            <button
              type="button"
              disabled={exporting}
              onClick={handleDownloadPng}
              className="inline-flex items-center justify-center gap-2 w-full min-h-[48px] px-5 py-2.5 rounded-[14px] bg-light-surface-container-lowest text-light-primary border border-light-outline text-[16px] font-semibold hover:bg-light-secondary-container active:scale-[0.98] disabled:opacity-70 transition-[transform,background-color] duration-150 cursor-pointer"
            >
              <Download className="w-5 h-5 shrink-0" aria-hidden="true" />
              <span>儲存圖片到手機相簿</span>
            </button>
          </div>
        </section>
      </div>
    </div>
  );
}
