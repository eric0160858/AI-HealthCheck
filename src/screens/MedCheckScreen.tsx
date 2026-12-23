import { useEffect, useRef, useState } from 'react';
import {
  AlertTriangle,
  Camera,
  CheckCircle2,
  Clock,
  ExternalLink,
  ImagePlus,
  Loader2,
  Search,
  Stethoscope,
  Volume2,
  VolumeX,
} from 'lucide-react';
import {
  ASSETS,
  DEFAULT_MEDICATION_PRESETS,
  MED_COMPANION_TIPS,
} from '../data/healthData';
import type { MedicationResult } from '../types';
import { CompanionBanner } from '../components/CompanionBanner';
import { SafeImage } from '../components/SafeImage';
import { PillPreview } from '../components/PillPreview';
import {
  fileToBase64,
  speakTraditionalChinese,
  stopSpeaking,
} from '../utils/speech';

interface MedCheckScreenProps {
  history: MedicationResult[];
  onSaveHistory: (med: MedicationResult) => void;
}

export function MedCheckScreen({ history, onSaveHistory }: MedCheckScreenProps) {
  const [query, setQuery] = useState('脈優錠 Norvasc 5mg');
  const [med, setMed] = useState<MedicationResult>(
    history[0] ?? DEFAULT_MEDICATION_PRESETS[0],
  );
  const [loading, setLoading] = useState(false);
  const [errorMsg, setErrorMsg] = useState<string | null>(null);
  const [uploadedPreview, setUploadedPreview] = useState<string | null>(null);
  const [speaking, setSpeaking] = useState(false);

  const cameraInputRef = useRef<HTMLInputElement>(null);
  const resultSectionRef = useRef<HTMLElement>(null);

  useEffect(() => {
    return () => {
      stopSpeaking();
    };
  }, []);

  const findPreset = (q: string): MedicationResult | null => {
    const normalized = q.trim().toLowerCase();
    if (!normalized) return null;
    if (normalized.includes('脈優') || normalized.includes('norvasc') || normalized.includes('amlodipine')) {
      return DEFAULT_MEDICATION_PRESETS[0];
    }
    if (normalized.includes('普拿疼') || normalized.includes('panadol') || normalized.includes('acetaminophen')) {
      return DEFAULT_MEDICATION_PRESETS[1];
    }
    if (normalized.includes('庫魯化') || normalized.includes('metformin') || normalized.includes('血糖')) {
      return DEFAULT_MEDICATION_PRESETS[2];
    }
    return null;
  };

  const runMedLookup = async (opts: {
    queryText?: string;
    imageBase64?: string;
    mimeType?: string;
    previewUrl?: string;
  }) => {
    setErrorMsg(null);
    stopSpeaking();
    setSpeaking(false);

    // For quick exact preset text lookups without a photo, show instant result immediately
    if (!opts.imageBase64 && opts.queryText) {
      const preset = findPreset(opts.queryText);
      if (preset) {
        setMed(preset);
        setUploadedPreview(null);
        resultSectionRef.current?.scrollIntoView({ behavior: 'smooth', block: 'start' });
        return;
      }
    }

    setLoading(true);
    try {
      if (import.meta.env.BASE_URL !== '/') throw new Error('公開展示版未啟用 AI 查詢，未傳送資料。');
      if (!window.confirm('查詢內容及所選圖片將傳送到 Google Gemini。請先移除個資。確定送出？')) return;
      const response = await fetch('/api/med-check', {
        method: 'POST',
        headers: { 'Content-Type': 'application/json' },
        body: JSON.stringify({
          query: opts.queryText?.trim() || '',
          imageBase64: opts.imageBase64,
          mimeType: opts.mimeType,
        }),
      });
      const data = await response.json();
      if (!response.ok) {
        throw new Error(data?.error || '用藥查詢服務暫時無法回應');
      }

      const nextMed: MedicationResult = {
        ...data,
        imageUrl: undefined,
        id: `med-${Date.now()}`,
        checkedAt: new Date().toLocaleTimeString('zh-TW', {
          hour: '2-digit',
          minute: '2-digit',
        }),
      };

      // Attach high-res pill photo if AI recognized Norvasc
      if (
        nextMed.name.includes('脈優') ||
        nextMed.englishName.toLowerCase().includes('norvasc')
      ) {
        nextMed.imageUrl = ASSETS.medPillNorvasc;
      } else if (opts.previewUrl) {
        nextMed.imageUrl = opts.previewUrl;
      }

      setMed(nextMed);
      onSaveHistory(nextMed);
      window.setTimeout(() => {
        resultSectionRef.current?.scrollIntoView({ behavior: 'smooth', block: 'start' });
      }, 80);
    } catch (err) {
      setErrorMsg(err instanceof Error ? err.message : '查詢用藥資訊時發生錯誤。');
    } finally {
      setLoading(false);
    }
  };

  const handlePhotoSelected = async (e: React.ChangeEvent<HTMLInputElement>) => {
    const file = e.target.files?.[0];
    if (!file) return;
    try {
      const converted = await fileToBase64(file);
      setUploadedPreview(converted.dataUrl);
      await runMedLookup({
        imageBase64: converted.base64,
        mimeType: converted.mimeType,
        previewUrl: converted.dataUrl,
      });
    } catch (err) {
      setErrorMsg(err instanceof Error ? err.message : '無法讀取藥袋照片。');
    } finally {
      e.target.value = '';
    }
  };

  const handleReadMed = () => {
    if (speaking) {
      stopSpeaking();
      setSpeaking(false);
      return;
    }
    const text = `${med.name}。${med.categoryBadge}。外觀為${med.appearanceText}。用法：${med.dosageTitle}，${med.dosageDetail}。特別提醒：${med.warningTitle}，${med.warningDetail}。常見可能反應：${med.sideEffects}。${med.clinicReminder}`;
    const ok = speakTraditionalChinese(
      text,
      () => setSpeaking(true),
      () => setSpeaking(false),
    );
    if (!ok) {
      setErrorMsg('目前瀏覽器不支援語音朗讀功能。');
    }
  };

  return (
    <div className="flex flex-col gap-6">
      {/* Page Title */}
      <section className="flex flex-col gap-1.5">
        <h1 className="text-[26px] leading-[34px] font-bold text-light-on-surface">
          如何用藥查核區
        </h1>
        <p className="text-[16px] leading-[24px] text-light-on-surface-variant">
          字太小看不清楚嗎？直接拍下藥袋或輸入藥名，馬上告訴您怎麼吃最安全。
        </p>
      </section>

      <CompanionBanner tips={MED_COMPANION_TIPS} />

      <div className="grid grid-cols-1 lg:grid-cols-12 gap-6 items-start">
        {/* Left Column: Photo Scan + Text Search */}
        <section className="lg:col-span-5 flex flex-col gap-4">
          {/* Photo Scan Entry */}
          <div className="rounded-[20px] bg-light-surface-container-low border border-light-outline-variant p-5 flex flex-col gap-4">
            <div className="flex items-center gap-4">
              <SafeImage
                src={ASSETS.medGuidePouch}
                alt="藥袋與藥品辨識示意圖"
                className="w-24 h-16 object-cover rounded-[12px] shrink-0 border border-light-outline-variant"
                fallbackLabel="藥袋辨識"
              />
              <div className="flex flex-col gap-1 min-w-0">
                <h2 className="text-[20px] leading-[28px] font-bold text-light-on-surface">
                  拍攝藥袋或藥盒
                </h2>
                <p className="text-[15px] leading-[22px] text-light-on-surface-variant">
                  AI 自動辨識藥名與每日劑量
                </p>
              </div>
            </div>

            {uploadedPreview && (
              <div className="rounded-[12px] overflow-hidden border border-light-outline-variant bg-light-surface-container-lowest">
                <img
                  src={uploadedPreview}
                  alt="您剛拍攝的藥袋照片"
                  className="w-full h-36 object-cover"
                />
              </div>
            )}

            <input
              ref={cameraInputRef}
              type="file"
              accept="image/*"
              capture="environment"
              onChange={handlePhotoSelected}
              className="hidden"
            />

            <button
              type="button"
              disabled={loading}
              disabled={import.meta.env.BASE_URL !== '/'} onClick={() => cameraInputRef.current?.click()}
              className="inline-flex items-center justify-center gap-2 w-full min-h-[56px] px-5 py-3 rounded-[14px] bg-light-primary text-light-on-primary text-[16px] sm:text-[17px] font-semibold hover:bg-light-primary-container active:scale-[0.98] disabled:opacity-70 focus-visible:outline-2 focus-visible:outline-offset-2 focus-visible:outline-light-primary transition-[transform,background-color] duration-150 cursor-pointer"
            >
              {loading ? (
                <>
                  <Loader2 className="w-5 h-5 animate-spin" aria-hidden="true" />
                  <span>正在辨識藥品資訊...</span>
                </>
              ) : (
                <>
                  <Camera className="w-5 h-5 shrink-0" aria-hidden="true" />
                  <span>開啟相機拍藥袋辨識</span>
                </>
              )}
            </button>
          </div>

          {/* Text Search Entry */}
          <div className="rounded-[20px] bg-light-surface-container-lowest border border-light-outline-variant p-5 flex flex-col gap-4">
            <label className="w-full flex flex-col gap-1.5">
              <span className="text-[16px] leading-[22px] font-semibold text-light-on-surface">
                或直接輸入藥品名稱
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
                  onKeyDown={(e) => {
                    if (e.key === 'Enter') {
                      e.preventDefault();
                      void runMedLookup({ queryText: query });
                    }
                  }}
                  placeholder="例如：脈優、普拿疼、降血糖藥"
                  aria-describedby="med-search-hint"
                  className="w-full min-h-[48px] pl-11 pr-4 py-2 rounded-[14px] bg-light-surface-container-lowest border border-light-outline text-light-on-surface text-[17px] placeholder:text-light-outline focus:border-light-primary focus:outline-none focus:ring-2 focus:ring-light-primary"
                />
              </div>
              <span
                id="med-search-hint"
                className="text-[13px] leading-[18px] text-light-on-surface-variant"
              >
                支援中文商品名、英文學名或健保代碼
              </span>
            </label>

            {/* Quick preset buttons */}
            <div className="flex flex-wrap gap-2">
              {DEFAULT_MEDICATION_PRESETS.map((preset) => (
                <button
                  key={preset.id}
                  type="button"
                  onClick={() => {
                    setQuery(preset.name);
                    setMed(preset);
                    setUploadedPreview(null);
                    setErrorMsg(null);
                  }}
                  className={`min-h-[38px] px-3.5 py-1.5 rounded-full text-[13px] font-semibold transition-colors cursor-pointer ${
                    med.name === preset.name
                      ? 'bg-light-primary text-light-on-primary'
                      : 'bg-light-surface-container-low border border-light-outline-variant text-light-on-surface hover:bg-light-secondary-container'
                  }`}
                >
                  {preset.name}
                </button>
              ))}
            </div>

            {errorMsg && (
              <div
                role="alert"
                className="text-[15px] font-medium text-light-on-error-container bg-light-error-container rounded-[12px] px-4 py-3 flex items-start gap-2"
              >
                <AlertTriangle className="w-5 h-5 shrink-0 mt-0.5" aria-hidden="true" />
                <span>{errorMsg}</span>
              </div>
            )}

            <button
              type="button"
              disabled={loading || !query.trim()}
              onClick={() => void runMedLookup({ queryText: query })}
              className="inline-flex items-center justify-center gap-2 w-full min-h-[48px] px-4 py-2.5 rounded-[14px] bg-light-secondary-container text-light-on-secondary-container text-[16px] font-semibold hover:bg-light-surface-variant active:scale-[0.98] disabled:opacity-60 transition-[transform,background-color] duration-150 cursor-pointer"
            >
              <ImagePlus className="w-5 h-5 shrink-0" aria-hidden="true" />
              <span>查核用藥並顯示藥品圖片</span>
            </button>
          </div>
        </section>

        {/* Right Column: Medication Detail Card */}
        <section ref={resultSectionRef} className="lg:col-span-7 flex flex-col gap-4">
          <div className="flex items-center justify-between gap-2 flex-wrap">
            <h2 className="text-[22px] leading-[30px] font-bold text-light-on-surface">
              {med.id.startsWith('med-') ? 'AI 回覆・請詢問藥師' : '用藥範例・非個人處方'}
            </h2>
            <button
              type="button"
              onClick={handleReadMed}
              className="inline-flex items-center gap-1.5 min-h-[40px] px-4 py-1.5 rounded-full bg-light-secondary-container text-light-on-secondary-container text-[14px] font-semibold hover:bg-light-surface-variant transition-colors cursor-pointer"
            >
              {speaking ? (
                <>
                  <VolumeX className="w-4 h-4 shrink-0" aria-hidden="true" />
                  <span>停止朗讀</span>
                </>
              ) : (
                <>
                  <Volume2 className="w-4 h-4 shrink-0" aria-hidden="true" />
                  <span>語音唸給我聽</span>
                </>
              )}
            </button>
          </div>

          <article className="rounded-[20px] bg-light-surface-container-lowest border border-light-outline-variant p-5 sm:p-6 flex flex-col gap-5">
            <header className="flex flex-col gap-2 border-b border-light-outline-variant pb-4">
              <span
                role="status"
                className="self-start inline-flex items-center gap-1.5 px-3.5 py-1 rounded-full bg-light-success-container text-light-on-success-container text-[14px] font-semibold"
              >
                <CheckCircle2 className="w-4 h-4 shrink-0" aria-hidden="true" />
                <span>{med.categoryBadge}</span>
              </span>
              <h3 className="text-[22px] sm:text-[24px] leading-[32px] font-bold text-light-on-surface mt-1">
                {med.name} ({med.englishName})
              </h3>
              <p className="font-mono text-[14px] text-light-on-surface-variant tabular-nums">
                {med.licenseNumber}
              </p>
            </header>

            {/* Pill Appearance Image */}
            <PillPreview
              imageUrl={med.imageUrl}
              appearanceText={med.appearanceText}
              pillColorHex={med.pillColorHex}
              pillShape={med.pillShape}
              alt={`${med.name}${med.appearanceText}外觀對照圖`}
            />

            {/* Dosage & Timing */}
            <div className="rounded-[14px] bg-light-surface-container-low p-4 flex items-start gap-3.5">
              <Clock className="w-6 h-6 text-light-primary shrink-0 mt-0.5" aria-hidden="true" />
              <div className="flex flex-col gap-1">
                <span className="text-[18px] leading-[26px] font-semibold text-light-on-surface">
                  {med.dosageTitle}
                </span>
                <p className="text-[16px] leading-[24px] text-light-on-surface-variant">
                  {med.dosageDetail}
                </p>
              </div>
            </div>

            {/* Interaction Warning */}
            <div className="rounded-[14px] bg-light-warning-container p-4 flex items-start gap-3.5">
              <AlertTriangle
                className="w-6 h-6 text-light-on-warning-container shrink-0 mt-0.5"
                aria-hidden="true"
              />
              <div className="flex flex-col gap-1">
                <span className="text-[18px] leading-[26px] font-semibold text-light-on-warning-container">
                  {med.warningTitle}
                </span>
                <p className="text-[16px] leading-[25px] text-light-on-warning-container">
                  {med.warningDetail}
                </p>
              </div>
            </div>

            {/* Common Side Effects */}
            <div className="flex flex-col gap-1">
              <span className="text-[18px] leading-[26px] font-semibold text-light-on-surface">
                常見可能反應
              </span>
              <p className="text-[16px] leading-[26px] text-light-on-surface-variant">
                {med.sideEffects}
              </p>
            </div>

            {/* Clinic Micro-Education & Safety Reminder */}
            <div className="rounded-[14px] bg-light-secondary-container p-4 flex items-start gap-3">
              <Stethoscope
                className="w-6 h-6 text-light-on-secondary-container shrink-0 mt-0.5"
                aria-hidden="true"
              />
              <div className="flex flex-col gap-1">
                <span className="text-[14px] font-semibold text-light-on-secondary-container">
                  門診銜接提醒
                </span>
                <p className="text-[16px] leading-[25px] text-light-on-secondary-container">
                  {med.clinicReminder}
                </p>
              </div>
            </div>

            {/* Official Drug Database Reference Link */}
            <a
              href={'https://info.fda.gov.tw/'}
              target="_blank"
              rel="noopener noreferrer"
              className="inline-flex items-center justify-between gap-3 min-h-[48px] px-4 py-2.5 rounded-[14px] bg-light-surface-container-low border border-light-outline-variant text-light-primary text-[15px] font-semibold hover:bg-light-secondary-container transition-colors duration-150"
            >
              <span>查看食藥署藥品許可證原文</span>
              <ExternalLink className="w-4 h-4 shrink-0" aria-hidden="true" />
            </a>
          </article>
        </section>
      </div>
    </div>
  );
}
