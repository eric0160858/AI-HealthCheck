import dotenv from 'dotenv';
import express from 'express';
import fs from 'fs';
import path from 'path';
import { fileURLToPath } from 'url';
import { GoogleGenAI } from '@google/genai';

dotenv.config();

const __filename = fileURLToPath(import.meta.url);
const __dirname = path.dirname(__filename);

const PORT = Number(process.env.PORT) || 3000;
const isProd = process.env.NODE_ENV === 'production';

const ALLOWED_IMAGE_MIME = new Set([
  'image/jpeg',
  'image/jpg',
  'image/png',
  'image/webp',
  'image/gif',
]);

function getGeminiClient(): GoogleGenAI {
  const apiKey = process.env.GEMINI_API_KEY;
  if (!apiKey) {
    throw new Error('伺服器尚未設定 GEMINI_API_KEY，請於 Settings > Secrets 面板確認。');
  }
  return new GoogleGenAI({
    apiKey,
    httpOptions: { headers: { 'User-Agent': 'aistudio-build' } },
  });
}

function normalizeImageData(raw?: string, rawMime?: string): { data: string; mimeType: string } | null {
  if (!raw || typeof raw !== 'string') return null;
  let data = raw.trim();
  let mimeType = (rawMime || 'image/jpeg').toLowerCase();

  const dataUrlMatch = data.match(/^data:([^;]+);base64,(.+)$/);
  if (dataUrlMatch) {
    mimeType = dataUrlMatch[1].toLowerCase();
    data = dataUrlMatch[2];
  }
  if (!ALLOWED_IMAGE_MIME.has(mimeType)) {
    mimeType = 'image/jpeg';
  }
  if (!data) return null;
  return { data, mimeType };
}

function formatGeminiError(err: unknown): { status: number; message: string } {
  const rawMessage = err instanceof Error ? err.message : String(err);
  if (rawMessage.includes('GEMINI_API_KEY')) {
    return { status: 500, message: '金鑰設定錯誤' };
  }
  if (rawMessage.includes('PERMISSION_DENIED') || rawMessage.includes('API_KEY_INVALID') || rawMessage.includes('403')) {
    return {
      status: 403,
      message: 'API 金鑰權限不足或無效，請至 Settings > Secrets 面板確認設定。',
    };
  }
  if (rawMessage.includes('RESOURCE_EXHAUSTED') || rawMessage.includes('429')) {
    return {
      status: 429,
      message: '目前查核次數較多，請稍等片刻再試一次。',
    };
  }
  return {
    status: 502,
    message: `查核服務暫時無法回應，請稍後再試。`,
  };
}

const FACT_CHECK_SCHEMA = {
  type: 'object',
  properties: {
    verdict: {
      type: 'string',
      enum: ['true', 'warning', 'false'],
      description: 'true 代表實證正確, warning 代表部分存疑或無科學根據, false 代表不實謠言',
    },
    badgeLabel: {
      type: 'string',
      description: '簡短中文狀態標籤，例如「經實證為真」「部分存疑・無科學根據」「不實健康謠言」',
    },
    headline: {
      type: 'string',
      description: '一句話結論標題，清楚溫和，適合長輩閱讀（24字內）',
    },
    summary: {
      type: 'string',
      description: '白話好懂的醫學實證說明（2-3句，繁體中文）',
    },
    riskAdvice: {
      type: 'string',
      description: '具體風險提醒與日常生活建議，提醒切勿擅自停藥或購買偏方（2句內）',
    },
    sources: {
      type: 'array',
      items: {
        type: 'object',
        properties: {
          title: { type: 'string' },
          url: { type: 'string' },
        },
        required: ['title', 'url'],
      },
      description: '2-3 個官方查核或衛教網站來源（如國健署、食藥署、健康九九+、台灣事實查核中心）',
    },
    politeScript: {
      type: 'string',
      description: '適合轉傳到家庭 LINE 群組的溫暖善意話術，以「一起看來源」取代指責（50字內）',
    },
  },
  required: ['verdict', 'badgeLabel', 'headline', 'summary', 'riskAdvice', 'sources', 'politeScript'],
};

const MED_CHECK_SCHEMA = {
  type: 'object',
  properties: {
    name: {
      type: 'string',
      description: '中文藥品名稱與劑量，例如「脈優錠 5毫克」',
    },
    englishName: {
      type: 'string',
      description: '英文商品名或學名，例如「Norvasc (Amlodipine)」',
    },
    categoryBadge: {
      type: 'string',
      description: '用途與核准狀態短標籤，例如「高血壓常用藥・食藥署核准」',
    },
    licenseNumber: {
      type: 'string',
      description: '衛署藥製/藥輸字號（若不確定請填「請核對藥袋許可證字號」）',
    },
    appearanceText: {
      type: 'string',
      description: '藥錠外觀形狀與顏色描述，例如「白色八角形錠劑」',
    },
    dosageTitle: {
      type: 'string',
      description: '簡短劑量標題，例如「每日 1 次，每次 1 顆」',
    },
    dosageDetail: {
      type: 'string',
      description: '服用時間與注意事項，例如飯前或飯後、不可自行停藥',
    },
    warningTitle: {
      type: 'string',
      description: '禁忌提醒標題，例如「飲食禁忌提醒」',
    },
    warningDetail: {
      type: 'string',
      description: '具體交互作用或食物/生活禁忌說明（繁體中文）',
    },
    sideEffects: {
      type: 'string',
      description: '常見可能反應與何時應回診告知醫師',
    },
    clinicReminder: {
      type: 'string',
      description: '門診銜接提醒，引導出示本頁給醫師或社區藥師確認',
    },
    fdaUrl: {
      type: 'string',
      description: '食藥署藥品許可證查詢網址，使用 https://info.fda.gov.tw/',
    },
    pillColorHex: {
      type: 'string',
      description: '藥錠主色十六進位色碼，例如白色 #F8F8F5、淡黃 #F5E1A4、粉紅 #F2C6C6、淺藍 #C6DCEF',
    },
    pillShape: {
      type: 'string',
      enum: ['round', 'oval', 'octagon', 'capsule'],
      description: '藥錠形狀',
    },
  },
  required: [
    'name',
    'englishName',
    'categoryBadge',
    'licenseNumber',
    'appearanceText',
    'dosageTitle',
    'dosageDetail',
    'warningTitle',
    'warningDetail',
    'sideEffects',
    'clinicReminder',
    'fdaUrl',
    'pillColorHex',
    'pillShape',
  ],
};

async function startServer() {
  const app = express();
  app.disable('x-powered-by');
  app.use((req, res, next) => {
    if (req.headers.host !== '127.0.0.1:' + PORT) return res.sendStatus(403);
    res.setHeader('X-Content-Type-Options', 'nosniff');
    res.setHeader('X-Frame-Options', 'DENY');
    next();
  });
  app.use('/api', (req, res, next) => {
    res.setHeader('Cache-Control', 'no-store');
    if (req.method !== 'POST' || req.headers.origin !== 'http://127.0.0.1:' + PORT ||
        !req.is('application/json')) return res.sendStatus(403);
    if (!process.env.GEMINI_API_KEY) return res.status(503).json({error:'本機未設定 Gemini 金鑰，未送出查詢。'});
    next();
  });
  app.use(express.json({ limit: '10mb' }));

  app.post('/api/fact-check', async (req, res) => {
    try {
      const text = typeof req.body?.text === 'string' ? req.body.text.trim() : '';
      const image = normalizeImageData(req.body?.imageBase64, req.body?.mimeType);

      if (!text && !image) {
        res.status(400).json({ error: '請先輸入訊息文字或上傳截圖後再查核。' });
        return;
      }

      const ai = getGeminiClient();
      const systemInstruction = `你是「康健查核」AI 樂齡健康守護助理，服務台灣長輩與家庭。
請以繁體中文（台灣用語）、溫和、尊重、大白話的語氣，根據現代醫學實證與衛福部國民健康署（hpa.gov.tw）、食品藥物管理署（fda.gov.tw）、健康九九+（health99.hpa.gov.tw）、台灣事實查核中心（tfc-taiwan.org.tw）的公開原則查核使用者提供的訊息或截圖。
重點：
1. verdict 只能是 "true"、"warning" 或 "false"。
2. 所有 sources 的 url 必須使用官方可信網站首頁：https://www.hpa.gov.tw/、https://www.fda.gov.tw/、https://health99.hpa.gov.tw/ 或 https://tfc-taiwan.org.tw/（切勿捏造不存在的深層網址）。
3. politeScript 必須溫暖不指責，適合直接貼到 LINE 家庭群組。
4. 嚴禁建議自行停藥或替代正規醫療。`;

      const inputBlocks: Array<{ type: 'text'; text: string } | { type: 'image'; mime_type: string; data: string }> = [];
      if (image) {
        inputBlocks.push({
          type: 'image',
          mime_type: image.mimeType,
          data: image.data,
        });
      }
      inputBlocks.push({
        type: 'text',
        text: text
          ? `請查核這則健康訊息或問題：「${text}」${image ? '（並請一併閱讀附圖文字）' : ''}`
          : '請閱讀這張截圖中的健康訊息內容並進行實證查核。',
      });

      const interaction = await ai.interactions.create({
        model: 'gemini-helium',
        system_instruction: systemInstruction,
        input: inputBlocks,
        generation_config: { thinking_level: 'low' },
        response_format: {
          type: 'text',
          mime_type: 'application/json',
          schema: FACT_CHECK_SCHEMA,
        },
        store: false,
      });

      const rawOutput = interaction.output_text?.trim();
      if (!rawOutput) {
        res.status(502).json({ error: '未能產生查核結果，請稍後再試。' });
        return;
      }

      const parsed = JSON.parse(rawOutput);
      res.json(parsed);
    } catch (err) {
      const formatted = formatGeminiError(err);
      res.status(formatted.status).json({ error: formatted.message });
    }
  });

  app.post('/api/med-check', async (req, res) => {
    try {
      const query = typeof req.body?.query === 'string' ? req.body.query.trim() : '';
      const image = normalizeImageData(req.body?.imageBase64, req.body?.mimeType);

      if (!query && !image) {
        res.status(400).json({ error: '請輸入藥品名稱或拍攝/上傳藥袋照片。' });
        return;
      }

      const ai = getGeminiClient();
      const systemInstruction = `你是「康健查核」的用藥安全說明助理，協助台灣長輩看懂處方藥袋與常見用藥資訊。
請以繁體中文（台灣用語）、溫和、字字清晰的說明方式整理用藥須知。
注意事項：
1. 若使用者上傳藥袋照片，請盡量從照片中辨識藥名、劑量、頻次與注意事項；若照片模糊無法確定許可證字號，請填「請核對藥袋許可證字號」。
2. 若資訊屬於一般衛教查詢，務必提醒「實際劑量請以您的處方藥袋與醫師藥師指示為準，切勿自行停藥」。
3. fdaUrl 請固定使用 "https://info.fda.gov.tw/"。
4. 嚴禁捏造衛署藥字號；若不確定該藥的實際字號，請明確填「請核對藥袋標示」。`;

      const inputBlocks: Array<{ type: 'text'; text: string } | { type: 'image'; mime_type: string; data: string }> = [];
      if (image) {
        inputBlocks.push({
          type: 'image',
          mime_type: image.mimeType,
          data: image.data,
        });
      }
      inputBlocks.push({
        type: 'text',
        text: query
          ? `請整理此藥品的安全用藥說明：「${query}」${image ? '（並結合附圖藥袋資訊）' : ''}`
          : '請辨識這張藥袋或藥盒照片上的藥品資訊，並整理給長輩看的用藥安全說明。',
      });

      const interaction = await ai.interactions.create({
        model: 'gemini-helium',
        system_instruction: systemInstruction,
        input: inputBlocks,
        generation_config: { thinking_level: 'low' },
        response_format: {
          type: 'text',
          mime_type: 'application/json',
          schema: MED_CHECK_SCHEMA,
        },
        store: false,
      });

      const rawOutput = interaction.output_text?.trim();
      if (!rawOutput) {
        res.status(502).json({ error: '未能產生用藥說明，請稍後再試。' });
        return;
      }

      const parsed = JSON.parse(rawOutput);
      res.json(parsed);
    } catch (err) {
      const formatted = formatGeminiError(err);
      res.status(formatted.status).json({ error: formatted.message });
    }
  });

  if (!isProd) {
    const { createServer: createViteServer } = await import('vite');
    const vite = await createViteServer({
      server: { middlewareMode: true, hmr: false, ws: false, cors: false },
      appType: 'spa',
    });
    app.use(vite.middlewares);
  } else {
    const distDir = path.resolve(__dirname, 'dist');
    if (fs.existsSync(distDir)) {
      app.use(express.static(distDir));
      app.get('*', (_req, res) => {
        res.sendFile(path.join(distDir, 'index.html'));
      });
    }
  }

  app.listen(PORT, '127.0.0.1', () => {
    console.log(`Server listening on http://127.0.0.1:${PORT}`);
  });
}

startServer().catch((err) => {
  console.error('Failed to start server:', err);
  process.exit(1);
});
