import { useEffect, useRef, useState } from 'react';
import {
  AlertTriangle,
  CheckCircle2,
  ClipboardPaste,
  ExternalLink,
  ImagePlus,
  Loader2,
  Mic,
  MicOff,
  Share2,
  ShieldCheck,
  Volume2,
  VolumeX,
  X,
  XCircle,
} from 'lucide-react';
import {
  DEFAULT_FACT_CHECK_RESULT,
  PASTE_COMPANION_TIPS,
  SAMPLE_RUMORS,
  formatTodayDot,
} from '../data/healthData';
import type { FactCheckResult, ShareCardDraft } from '../types';
import { CompanionBanner } from '../components/CompanionBanner';
import {
  fileToBase64,
  speakTraditionalChinese,
  stopSpeaking,
} from '../utils/speech';

interface PasteCheckScreenProps {
  history: FactCheckResult[];
  onSaveHistory: (result: FactCheckResult) => void;
  onCreateShareCard: (draft: Partial<ShareCardDraft>) => void;
}

interface SpeechRecognitionInstance {
  lang: string;
  continuous: boolean;
  interimResults: boolean;
  onresult: ((event: { results: ArrayLike<ArrayLike<{ transcript: string }>> }) => void) | null;
  onerror: (() => void) | null;
  onend: (() => void) | null;
  start: () => void;
  stop: () => void;
}

export function PasteCheckScreen({
  history,
  onSaveHistory,
  onCreateShareCard,
}: PasteCheckScreenProps) {
  const [inputText, setInputText] = useState(SAMPLE_RUMORS[0]);
  const [sampleIdx, setSampleIdx] = useState(0);
  const [uploadedImage, setUploadedImage] = useState<{
    dataUrl: string;
    base64: string;
    mimeType: string;
    name: string;
  } | null>(null);
  const [result, setResult] = useState<FactCheckResult>(
    history[0] ?? DEFAULT_FACT_CHECK_RESULT,
  );
  const [loading, setLoading] = useState(false);
  const [errorMsg, setErrorMsg] = useState<string | null>(null);
  const [infoMsg, setInfoMsg] = useState<string | null>(null);
  const [listening, setListening] = useState(false);
  const [speaking, setSpeaking] = useState(false);

  const fileInputRef = useRef<HTMLInputElement>(null);
  const resultSectionRef = useRef<HTMLElement>(null);
  const recognitionRef = useRef<SpeechRecognitionInstance | null>(null);

  useEffect(() => {
    return () => {
      stopSpeaking();
      recognitionRef.current?.stop();
    };
  }, []);

  const showTempInfo = (msg: string) => {
    setInfoMsg(msg);
    window.setTimeout(() => setInfoMsg((cur) => (cur === msg ? null : cur)), 3200);
  };

  const handlePasteClipboard = async () => {
    setErrorMsg(null);
    try {
      if (navigator.clipboard && navigator.clipboard.readText) {
        const clip = await navigator.clipboard.readText();
        if (clip.trim()) {
          setInputText(clip.trim());
          showTempInfo('已貼上剪貼簿訊息！');
          return;
        }
      }
    } catch {
      // Fallback to cycling sample rumors if clipboard permission isn't granted
    }
    const nextIdx = (sampleIdx + 1) % SAMPLE_RUMORS.length;
    setSampleIdx(nextIdx);
    setInputText(SAMPLE_RUMORS[nextIdx]);
    showTempInfo('已為您填入範例健康訊息，可隨時修改或按查核。');
  };

  const handleFileChange = async (e: React.ChangeEvent<HTMLInputElement>) => {
    const file = e.target.files?.[0];
    if (!file) return;
    setErrorMsg(null);
    try {
      const converted = await fileToBase64(file);
      setUploadedImage({ ...converted, name: file.name });
      showTempInfo('已加入截圖，點擊「開始 AI 查核」即可一併辨識文字！');
    } catch (err) {
      setErrorMsg(err instanceof Error ? err.message : '圖片讀取失敗');
    } finally {
      e.target.value = '';
    }
  };

  const handleToggleVoice = () => {
    setErrorMsg(null);
    if (listening) {
      recognitionRef.current?.stop();
      setListening(false);
      return;
    }

    const win = window as unknown as {
      SpeechRecognition?: new () => SpeechRecognitionInstance;
      webkitSpeechRecognition?: new () => SpeechRecognitionInstance;
    };
    const SpeechRec = win.SpeechRecognition || win.webkitSpeechRecognition;
    if (!SpeechRec) {
      setErrorMsg('目前瀏覽器不支援語音辨識，建議直接輸入文字或貼上訊息。');
      return;
    }

    if (!window.confirm('瀏覽器可能把錄音送到語音服務商。請勿說出個資。要開始辨識嗎？')) return;
    const recognition = new SpeechRec();
    recognition.lang = 'zh-TW';
    recognition.continuous = false;
    recognition.interimResults = false;
    recognition.onresult = (event) => {
      const transcript = event.results?.[0]?.[0]?.transcript?.trim();
      if (transcript) {
        setInputText((prev) => (prev.trim() ? `${prev.trim()} ${transcript}` : transcript));
        showTempInfo('已完成語音輸入！');
      }
    };
    recognition.onerror = () => {
      setListening(false);
      setErrorMsg('語音辨識未成功，請確認麥克風權限後再試一次。');
    };
    recognition.onend = () => setListening(false);
    recognitionRef.current = recognition;
    setListening(true);
    recognition.start();
  };

  const handleFactCheck = async () => {
    if (!inputText.trim() && !uploadedImage) {
      setErrorMsg('請先貼上文字或上傳截圖後，再點擊「開始 AI 查核」。');
      return;
    }
    setLoading(true);
    setErrorMsg(null);
    stopSpeaking();
    setSpeaking(false);

    try {
      if (import.meta.env.BASE_URL !== '/') throw new Error('公開展示版未啟用 AI 查詢，未傳送資料。');
      if (!window.confirm('查詢內容及所選圖片將傳送到 Google Gemini。請先移除個資。確定送出？')) return;
      const response = await fetch('/api/fact-check', {
        method: 'POST',
        headers: { 'Content-Type': 'application/json' },
        body: JSON.stringify({
          text: inputText.trim(),
          imageBase64: uploadedImage?.base64,
          mimeType: uploadedImage?.mimeType,
        }),
      });
      const data = await response.json();
      if (!response.ok) {
        throw new Error(data?.error || '查核服務暫時無法回應');
      }
      const saved: FactCheckResult = {
        ...data,
        id: `fc-${Date.now()}`,
        originalQuery: inputText.trim() || '截圖查核',
        checkedAt: new Date().toLocaleTimeString('zh-TW', {
          hour: '2-digit',
          minute: '2-digit',
        }),
      };
      setResult(saved);
      onSaveHistory(saved);
      window.setTimeout(() => {
        resultSectionRef.current?.scrollIntoView({ behavior: 'smooth', block: 'start' });
      }, 80);
    } catch (err) {
      setErrorMsg(err instanceof Error ? err.message : '查核時發生錯誤，請稍後再試。');
    } finally {
      setLoading(false);
    }
  };

  const handleReadResult = () => {
    if (speaking) {
      stopSpeaking();
      setSpeaking(false);
      return;
    }
    const speechText = `查核結果：${result.badgeLabel}。一句話結論：${result.headline}。${result.summary}。提醒您：${result.riskAdvice}`;
    const ok = speakTraditionalChinese(
      speechText,
      () => setSpeaking(true),
      () => setSpeaking(false),
    );
    if (!ok) {
      setErrorMsg('目前瀏覽器不支援語音朗讀功能。');
    }
  };

  const badgeStyle =
    result.verdict === 'true'
      ? 'bg-light-success-container text-light-on-success-container'
      : result.verdict === 'false'
      ? 'bg-light-error-container text-light-on-error-container'
      : 'bg-light-warning-container text-light-on-warning-container';

  const BadgeIcon =
    result.verdict === 'true'
      ? CheckCircle2
      : result.verdict === 'false'
      ? XCircle
      : AlertTriangle;

  return (
    <div className="flex flex-col gap-6">
      {/* Page Title */}
      <section className="flex flex-col gap-1.5">
        <h1 className="text-[26px] leading-[34px] font-bold text-light-on-surface">
          網路資料貼上查核區
        </h1>
        <p className="text-[16px] leading-[24px] text-light-on-surface-variant">
          將 LINE 轉傳文字、文章網址或網頁截圖放進來，AI 馬上幫您比對專業醫學資料庫。
        </p>
      </section>

      <CompanionBanner tips={PASTE_COMPANION_TIPS} />

      <div className="grid grid-cols-1 lg:grid-cols-12 gap-6 items-start">
        {/* Input Section */}
        <div className="lg:col-span-6 flex flex-col gap-5">
          <section className="rounded-[20px] bg-light-surface-container-low border border-light-outline-variant p-5 flex flex-col gap-4">
            <label className="flex flex-col gap-2">
              <span className="text-[16px] leading-[22px] font-semibold text-light-on-surface">
                貼上訊息文字或文章網址
              </span>
              <textarea
                rows={5}
                value={inputText}
                onChange={(e) => setInputText(e.target.value)}
                className="w-full p-4 rounded-[14px] bg-light-surface-container-lowest border border-light-outline text-light-on-surface text-[18px] leading-[28px] placeholder:text-light-outline focus:border-light-primary focus:outline-none focus:ring-2 focus:ring-light-primary"
                placeholder="請長按貼上 LINE 訊息或網址..."
              />
            </label>

            {uploadedImage && (
              <div className="rounded-[14px] bg-light-surface-container-lowest border border-light-outline-variant p-3 flex items-center gap-3">
                <img
                  src={uploadedImage.dataUrl}
                  alt="已上傳的訊息截圖"
                  className="w-16 h-16 rounded-[10px] object-cover border border-light-outline-variant shrink-0"
                />
                <div className="flex-1 min-w-0">
                  <p className="text-[14px] font-semibold text-light-on-surface truncate">
                    {uploadedImage.name}
                  </p>
                  <p className="text-[13px] text-light-primary">
                    已就緒，按下查核將一併辨識圖片文字
                  </p>
                </div>
                <button
                  type="button"
                  onClick={() => setUploadedImage(null)}
                  aria-label="移除截圖"
                  className="w-10 h-10 rounded-full flex items-center justify-center text-light-on-surface-variant hover:bg-light-surface-container cursor-pointer shrink-0"
                >
                  <X className="w-5 h-5" aria-hidden="true" />
                </button>
              </div>
            )}

            <input
              ref={fileInputRef}
              type="file"
              accept="image/*"
              onChange={handleFileChange}
              className="hidden"
            />

            {/* Quick Input Helpers: Clipboard + Screenshot + Voice */}
            <div className="grid grid-cols-3 gap-2">
              <button
                type="button"
                onClick={handlePasteClipboard}
                className="inline-flex flex-col items-center justify-center gap-1 min-h-[60px] px-2 py-2 rounded-[14px] bg-light-secondary-container text-light-on-secondary-container border border-light-outline-variant hover:bg-light-surface-variant active:scale-[0.98] transition-[transform,background-color] duration-150 cursor-pointer"
              >
                <ClipboardPaste className="w-5 h-5" aria-hidden="true" />
                <span className="text-[13px] font-semibold whitespace-nowrap">貼上訊息</span>
              </button>

              <button
                type="button"
                disabled={import.meta.env.BASE_URL !== '/'} onClick={() => fileInputRef.current?.click()}
                className="inline-flex flex-col items-center justify-center gap-1 min-h-[60px] px-2 py-2 rounded-[14px] bg-light-surface-container-lowest text-light-primary border border-light-outline hover:bg-light-surface-container active:scale-[0.98] transition-[transform,background-color] duration-150 cursor-pointer"
              >
                <ImagePlus className="w-5 h-5" aria-hidden="true" />
                <span className="text-[13px] font-semibold whitespace-nowrap">上傳截圖</span>
              </button>

              <button
                type="button"
                onClick={handleToggleVoice}
                className={`inline-flex flex-col items-center justify-center gap-1 min-h-[60px] px-2 py-2 rounded-[14px] border active:scale-[0.98] transition-[transform,background-color] duration-150 cursor-pointer ${
                  listening
                    ? 'bg-light-error-container text-light-on-error-container border-light-error'
                    : 'bg-light-surface-container-lowest text-light-primary border-light-outline hover:bg-light-surface-container'
                }`}
              >
                {listening ? (
                  <MicOff className="w-5 h-5" aria-hidden="true" />
                ) : (
                  <Mic className="w-5 h-5" aria-hidden="true" />
                )}
                <span className="text-[13px] font-semibold whitespace-nowrap">
                  {listening ? '停止錄音' : '語音輸入'}
                </span>
              </button>
            </div>

            {infoMsg && (
              <p className="text-[14px] font-medium text-light-primary bg-light-secondary-container rounded-[12px] px-3.5 py-2">
                {infoMsg}
              </p>
            )}

            {errorMsg && (
              <div
                role="alert"
                className="text-[15px] font-medium text-light-on-error-container bg-light-error-container rounded-[12px] px-4 py-3 flex items-start gap-2"
              >
                <AlertTriangle className="w-5 h-5 shrink-0 mt-0.5" aria-hidden="true" />
                <span>{errorMsg}</span>
              </div>
            )}

            {/* Primary Action */}
            <button
              type="button"
              onClick={handleFactCheck}
              disabled={loading}
              className="inline-flex items-center justify-center gap-2 w-full min-h-[56px] px-6 py-3 rounded-[14px] bg-light-primary text-light-on-primary text-[17px] font-semibold hover:bg-light-primary-container active:scale-[0.98] disabled:opacity-70 focus-visible:outline-2 focus-visible:outline-offset-2 focus-visible:outline-light-primary transition-[transform,background-color,opacity] duration-150 cursor-pointer"
            >
              {loading ? (
                <>
                  <Loader2 className="w-5 h-5 animate-spin" aria-hidden="true" />
                  <span>正在比對實證資料...</span>
                </>
              ) : (
                <>
                  <ShieldCheck className="w-5 h-5" aria-hidden="true" />
                  <span>開始 AI 查核</span>
                </>
              )}
            </button>
          </section>

          {/* Recent History */}
          {history.length > 0 && (
            <section className="flex flex-col gap-2.5">
              <h2 className="text-[17px] font-bold text-light-on-surface">
                最近查核紀錄
              </h2>
              <div className="flex flex-col gap-2">
                {history.slice(0, 3).map((item) => (
                  <button
                    key={item.id || item.headline}
                    type="button"
                    onClick={() => setResult(item)}
                    className="w-full text-left rounded-[16px] bg-light-surface-container-lowest border border-light-outline-variant px-4 py-3 hover:bg-light-surface-container-low transition-colors cursor-pointer flex items-center justify-between gap-3"
                  >
                    <div className="min-w-0">
                      <p className="text-[15px] font-semibold text-light-on-surface truncate">
                        {item.headline}
                      </p>
                      <p className="text-[13px] text-light-on-surface-variant">
                        {item.badgeLabel}
                        {item.checkedAt ? ` · ${item.checkedAt}` : ''}
                      </p>
                    </div>
                    <span className="text-[13px] font-semibold text-light-primary shrink-0">
                      查看
                    </span>
                  </button>
                ))}
              </div>
            </section>
          )}
        </div>

        {/* AI Verification Result */}
        <section ref={resultSectionRef} className="lg:col-span-6 flex flex-col gap-4">
          <div className="flex items-center justify-between gap-2">
            <h2 className="text-[22px] leading-[30px] font-bold text-light-on-surface">
              {result.id === 'default-apple' ? '範例結果' : 'AI 回覆・待核實'}
            </h2>
            <span className="text-[13px] font-medium text-light-on-surface-variant">
              {loading ? '查核中' : result.id === 'default-apple' ? '非即時查核' : '請核對原文'}
            </span>
          </div>

          <article className="rounded-[20px] bg-light-surface-container-lowest border border-light-outline-variant p-5 sm:p-6 flex flex-col gap-5">
            <header className="flex items-center justify-between gap-2 flex-wrap">
              <span
                role="status"
                className={`inline-flex items-center gap-1.5 px-3.5 py-1.5 rounded-full text-[14px] font-semibold ${badgeStyle}`}
              >
                <BadgeIcon className="w-4 h-4 shrink-0" aria-hidden="true" />
                <span>{result.badgeLabel}</span>
              </span>

              <button
                type="button"
                onClick={handleReadResult}
                aria-label="朗讀查核結果"
                className="inline-flex items-center gap-1.5 min-h-[40px] px-3.5 py-1.5 rounded-full bg-light-surface-container text-light-primary text-[14px] font-semibold hover:bg-light-secondary-container transition-colors cursor-pointer"
              >
                {speaking ? (
                  <>
                    <VolumeX className="w-4 h-4" aria-hidden="true" />
                    <span>停止朗讀</span>
                  </>
                ) : (
                  <>
                    <Volume2 className="w-4 h-4" aria-hidden="true" />
                    <span>唸給我聽</span>
                  </>
                )}
              </button>
            </header>

            {/* 1. 一句話結論 */}
            <div className="flex flex-col gap-1.5">
              <span className="text-[13px] font-semibold text-light-primary">
                一句話結論
              </span>
              <h3 className="text-[21px] leading-[30px] font-bold text-light-on-surface">
                {result.headline}
              </h3>
              <p className="text-[18px] leading-[29px] text-light-on-surface">
                {result.summary}
              </p>
            </div>

            {/* 2. 風險提醒與下一步 */}
            <div className="rounded-[14px] bg-light-warning-container p-4 flex items-start gap-3">
              <AlertTriangle
                className="w-6 h-6 text-light-on-warning-container shrink-0 mt-0.5"
                aria-hidden="true"
              />
              <div className="flex flex-col gap-1">
                <span className="text-[15px] font-semibold text-light-on-warning-container">
                  風險提醒與生活建議
                </span>
                <p className="text-[16px] leading-[25px] text-light-on-warning-container">
                  {result.riskAdvice}
                </p>
              </div>
            </div>

            {/* 3. 明確證據來源 */}
            <div className="rounded-[14px] bg-light-surface-container-low p-4 flex flex-col gap-2.5">
              <span className="text-[14px] font-semibold text-light-primary">
                明確證據來源（點擊查看原文）
              </span>
              <div className="flex flex-col gap-2">
                {result.sources.map((source) => (
                  <a
                    key={source.title}
                    href={/^https:\/\/([a-z0-9-]+\.)*(gov\.tw|tfc-taiwan\.org\.tw)\//i.test(source.url) ? source.url : undefined}
                    target="_blank"
                    rel="noopener noreferrer"
                    className="inline-flex items-center justify-between gap-3 px-4 py-3 rounded-[14px] bg-light-surface-container-lowest border border-light-outline-variant text-light-primary hover:bg-light-secondary-container transition-colors duration-150"
                  >
                    <span className="text-[15px] font-medium">{source.title}</span>
                    <ExternalLink className="w-4 h-4 shrink-0" aria-hidden="true" />
                  </a>
                ))}
              </div>
            </div>

            {/* 4. 善意轉傳 / 跨代共查 */}
            <footer className="pt-1">
              <button
                type="button"
                onClick={() =>
                  onCreateShareCard({
                    title: result.headline.replace(/[「」]/g, '').slice(0, 18),
                    body: result.politeScript || result.summary,
                    badgeText:
                      result.verdict === 'true'
                        ? '研究展示・未經審核'
                        : '研究展示・請核對來源',
                    dateText: formatTodayDot(),
                  })
                }
                className="w-full inline-flex items-center justify-center gap-2 min-h-[52px] px-5 py-3 rounded-[14px] bg-light-primary text-light-on-primary text-[16px] font-semibold hover:bg-light-primary-container active:scale-[0.98] transition-[transform,background-color] duration-150 cursor-pointer"
              >
                <Share2 className="w-5 h-5 shrink-0" aria-hidden="true" />
                <span>轉成善意圖卡・與家人一起看</span>
              </button>
            </footer>
          </article>
        </section>
      </div>
    </div>
  );
}
