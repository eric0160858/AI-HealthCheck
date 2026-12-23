# 康健查核（AI-HealthCheck）— AI 樂齡健康守護

> **重要聲明**：本專案僅供研究與介面展示使用，內建健康謠言與用藥範例**未經醫療專業審核**。請勿依據本網站內容進行醫療診斷、自行調整或停藥，亦切勿輸入或上傳任何個人敏感資料（姓名、身分證字號、病歷、完整處方資訊等）。

「康健查核」是一個以台灣長輩與家庭為對象設計的 React + TypeScript + Vite 樂齡健康資訊查核與圖卡分享展示應用，提供高對比大字體介面、官方衛教機構入口、常見迷思範例、用藥安全示意與大字體長輩圖製作功能。

---

本機查詢紀錄保存在頁面記憶體，重新整理即清除。需要測試即時查詢時，僅在專案根目錄的 .env 設定 GEMINI_API_KEY。請勿把金鑰貼入原始碼或聊天視窗。模型存取權與實際回覆未驗證。

## 一、環境需求與套件版本設定

- **Node.js**：`^20.19.0 || >=22.12.0`（於 `package.json` 的 `engines` 明定，符合 Vite 8 與 `@google/genai` 需求）
- **套件管理**：官方 npm registry（`https://registry.npmjs.org/`）與鎖定檔 `package-lock.json`
- **套件版本檢查與修正摘要**：
  - 將 `react` 與 `react-dom` 的版本下限由 `^19.0.1` 對齊為 `^19.3.1`，與 `@types/react`（`^19.3.0`）、`@types/react-dom`（`^19.3.0`）及實際安裝版本 `19.3.1` 保持一致。
  - 新增 `engines.node`（`^20.19.0 || >=22.12.0`）以明確規範執行環境。
  - 保留相容穩定主版本（`@google/genai ^2.4.0` → `2.32.0`、`express ^4.21.2` → `4.22.3`、`lucide-react ^0.546.0`、`dotenv ^17.2.3` → `17.4.2`、`vite ^8.3.0` → `8.4.5`、`typescript ^7.0.2` → `7.1.2`、`tailwindcss ^4.3.3` → `4.3.5`），避免跨主版本破壞既有 API（如 Express 5 路由語法變更或 SDK 介面異動），且全數通過 `npm audit` 零弱點檢查。
  - 安裝全程加上 `--ignore-scripts`，不執行任何第三方套件的 `preinstall` / `postinstall` 腳本，跨平台原生二進位檔皆由 lockfile 內的 optional dependencies 提供。

---

## 二、本機安裝、開發與驗證操作

所有命令皆於本專案根目錄執行，且無須設定 API 金鑰或使用真實資料即可完成所有測試與介面驗證。

### 1. 安全安裝依賴

```bash
# CI 或已有 package-lock.json 時建議使用
npm ci --ignore-scripts --registry=https://registry.npmjs.org/

# 若需重新解析並產生 / 同步 package-lock.json
npm install --ignore-scripts --registry=https://registry.npmjs.org/
```

### 2. 安全稽核與型別檢查

```bash
npm audit --registry=https://registry.npmjs.org/
npm run lint
```

### 3. 本機伺服器安全與首頁整合測試

```bash
node --test tests/local.test.mjs
```

此測試會於隨機高埠啟動獨立隔離的本機開發伺服器（強制 `GEMINI_API_KEY=""` 與 `DOTENV_CONFIG_PATH=/dev/null`，以空值覆蓋 Gemini 金鑰，不呼叫 Gemini API），驗證：
- 本機首頁 `http://127.0.0.1:<PORT>/` 回傳 `200`、包含 `#root` 與 `X-Frame-Options: DENY`
- 跨來源請求（`Origin: https://example.invalid`）呼叫 `/api/fact-check` 與 `/api/med-check` 回傳 `403`，且具 `Cache-Control: no-store`、無 `Access-Control-Allow-Origin`
- 同來源但無金鑰請求回傳 `503`（fail-closed）

### 4. 啟動本機開發伺服器（僅監聽 `127.0.0.1`）

```bash
npm run dev
```

啟動後僅監聽 `http://127.0.0.1:3000`（不對外開放連線埠），請以 `http://127.0.0.1:3000` 開啟瀏覽器。

### 5. GitHub Pages 靜態版建置、驗證與預覽

```bash
PAGES_BUILD=1 npm run build
npm run test:pages
npm run preview
```

- `PAGES_BUILD=1 npm run build` 會將資源基底路徑設為 `/AI-HealthCheck/`，注入嚴格 CSP（`connect-src 'none'`），並輸出純靜態檔案至 `dist/`。
- `npm run test:pages`（`node --test tests/pages.test.mjs`）會驗證 `dist/index.html`、`assets/*` 與 6 張插圖路徑、CSP 設定，以及檢查輸出是否含常見金鑰格式、伺服器程式碼或 AI API 端點。
- `npm run preview` 僅監聽 `127.0.0.1`。請開啟終端顯示的網址，預設為 `http://127.0.0.1:4173/AI-HealthCheck/`。

---

## 三、本機安全限制與防護設計

1. **僅限本機迴路監聽**：`server.ts` 固定監聽 `127.0.0.1`，`vite.config.ts` 亦固定 `server: { host: '127.0.0.1', cors: false, hmr: false, ws: false }`，不開啟外部網路介面或 WebSocket。
2. **嚴格 Host 與安全標頭檢查**：關閉 `x-powered-by`，對非 `127.0.0.1:<PORT>` 的 `Host` 標頭直接回傳 `403`，並附加 `X-Content-Type-Options: nosniff` 與 `X-Frame-Options: DENY`。
3. **API 防護（Fail-Closed）**：`/api/*` 強制加上 `Cache-Control: no-store`，僅接受同來源 `Origin: http://127.0.0.1:<PORT>`、`POST` 方法與 `application/json`，不符者回傳 `403`；未設定 `GEMINI_API_KEY` 時直接回傳 `503`。
4. **使用者送出前確認**：前端本機查詢在送出前會透過 `window.confirm` 提醒使用者先移除個資再送出至 Google Gemini。

---

## 四、GitHub Pages 手動部署 Workflow 設定（`.github/workflows/pages.yml`）

工作流程設計遵循最小權限與供應鏈安全原則：

- **觸發條件**：僅允許 `workflow_dispatch` 手動觸發，不設 `push` / `pull_request` / 排程自動部署。
- **分支限制**：`build` 與 `deploy` 兩個 job 皆以 `if: github.event_name == 'workflow_dispatch' && github.ref == 'refs/heads/main'` 嚴格限制僅能在 `main` 分支執行。
- **部署開關（`inputs.deploy`）**：
  - 布林值輸入，**預設為 `false`**。
  - `deploy: false`：僅執行依賴安裝、型別檢查、本機安全測試、靜態建置與 Pages 輸出驗證；不設定 Pages、不上傳 artifact、不觸發 `deploy` job。
  - `deploy: true`：所有測試與建置全數通過後，才上傳靜態 `dist/` 並執行 `deploy` job 部署至 `github-pages` 環境。
- **建置前強制測試順序**：
  1. `npm ci --ignore-scripts --registry=https://registry.npmjs.org/`
  2. `npm run lint`
  3. `node --test tests/local.test.mjs`（建置前驗證本機首頁、跨來源 403 與無金鑰 503）
  4. `PAGES_BUILD=1 npm run build`
  5. `npm run test:pages`（建置後驗證靜態產物與 CSP）
- **最小權限分離**：
  - 頂層 `permissions: {}`
  - `build` job 僅授予 `contents: read`（搭配 `actions/checkout` 之 `persist-credentials: false`）
  - `deploy` job 僅授予 `pages: write` 與 `id-token: write`
- **執行環境與零 API 暴露**：全程使用 GitHub 官方託管 `ubuntu-latest`（不使用自架 runner），不讀取任何金鑰或 secrets，不部署後端伺服器，僅發布純靜態 `dist/`。
- **官方 Actions 固定完整 40 碼 Commit SHA**：

| Action | 對應標籤 | 固定 Commit SHA |
| --- | --- | --- |
| `actions/checkout` | `v7.0.1` | `3d3c42e5aac5ba805825da76410c181273ba90b1` |
| `actions/setup-node` | `v7.2.0` | `8fccf151e3ba8038c300f83b40c8fd1e94f9c5ce` |
| `actions/upload-pages-artifact` | `v5.0.1` | `184611a949513b20f61dfa428290541c8711cfdf` |
| `actions/deploy-pages` | `v5.0.1` | `368f82528645a54fb793d4d04e342629a3f51346` |

### 手動執行與部署步驟

1. 前往 GitHub 儲存庫的 **Settings → Pages**，確認 Build and deployment 的 Source 設為 **GitHub Actions**。
2. 前往 **Actions → Deploy Static Site to GitHub Pages → Run workflow**。
3. 確認 **Use workflow from** 為 `main` 分支：
   - **僅測試建置**：維持 `deploy` 為未勾選（`false`），點選 **Run workflow**。
   - **正式部署**：勾選 `deploy`（`true`），點選 **Run workflow**。

---

## 五、`.gitignore` 隱私、金鑰與暫存檔排除補強

已檢查並補強 `.gitignore`，涵蓋以下類別（同時保留 `.env.example` 與專案內追蹤之範例插圖）：

- **依賴與建置快取**：`node_modules/`、`dist/`、`build/`、`coverage/`、`.nyc_output/`、`.vite/`、`.cache/`、`.parcel-cache/`、`.turbo/`、`*.tsbuildinfo` 等。
- **金鑰、憑證與認證設定**：`.env*`（`!.env.example`）、`.npmrc`、`.yarnrc*`、`.netrc`、`*.pem`、`*.key`、`*.p12`、`*.pfx`、`*.crt`、`*.cer`、`*.der`、`*.csr`、`*.jks`、`*.keystore`、`*.kdbx`、`*.gpg`、`*.asc`、`*.age`、`*.ppk`、`id_rsa*`、`id_ed25519*`、`id_ecdsa*`、`*credentials*`、`*secret*`、`*token*`、`*apikey*`、`*api_key*`、`*api-key*`、`service-account*.json`、`client_secret*.json`、`adc.json`、`application_default_credentials.json`、`secrets/`、`keys/`、`certs/`。
- **隱私、醫療／藥袋檔、資料庫與封存檔**：`*.sqlite*`、`*.db`、`*.sql`、`*.dump`、`*.bak`、`*.backup`、`*.csv`、`*.tsv`、`*.xls`、`*.xlsx`、`*.doc`、`*.docx`、`*.pdf`、`*.heic`、`*.heif`、`*.zip`、`*.tar`、`*.tar.gz`、`*.tgz`、`*.7z`、`*.rar`、`*.har`、`*.pcap`、`*.pcapng`、`uploads/`、`private/`、`local-data/`、`user-data/`、`design/`。
- **暫存檔、日誌與本機工具設定**：`*.log`、`npm-debug.log*`、`tmp/`、`.tmp/`、`temp/`、`.temp/`、`*.tmp`、`*.temp`、`*.swp`、`*.swo`、`*.swn`、`*~`、`.DS_Store`、`._*`、`Thumbs.db`、`.idea/`、`.vscode/`、`.antigravity/`、`.codex/`、`.claude/`。

---

## 六、公開版（GitHub Pages）限制說明

以 `PAGES_BUILD=1` 建置並部署至 GitHub Pages 的公開展示版具有以下明確限制：

1. **無後端 API 與 AI 查詢**：公開版不含 Express 伺服器與 Gemini API；當 `BASE_URL !== '/'` 時，前端會直接阻擋 AI 查核與用藥 AI 辨識請求，建置階段亦透過 dead-code elimination 移除 `/api/fact-check` 與 `/api/med-check` 呼叫路徑。
2. **停用截圖與藥袋照片上傳**：網路查核區的「上傳截圖」按鈕與用藥查詢區的「開啟相機拍藥袋辨識」按鈕在公開版自動停用，防止使用者誤傳含個資或處方資訊的照片。
3. **嚴格 CSP 阻斷外部連線**：`dist/index.html` 注入 `Content-Security-Policy`，設定 `connect-src 'none'`、`object-src 'none'`、`base-uri 'none'`、`form-action 'none'`、`frame-src 'none'`，限制網頁的 fetch 與 WebSocket 連線。語音服務仍可能由瀏覽器供應商處理，分享及開啟外部連結也可能傳送資料。
4. **僅供介面與靜態範例體驗**：公開版可正常瀏覽首頁、專業資料衛教連結、精選實證解答、預置藥品範例、瀏覽器內建語音朗讀與 Canvas 離線圖卡製作／下載；惟所有範例文字皆為研究展示用途，未經醫療審核。

---

## 七、實際測試結果記錄

測試環境：macOS（arm64）、Node.js `v26.15.1`、npm `11.21.3`（官方 registry `https://registry.npmjs.org/`），測試全程未設定 `GEMINI_API_KEY`、未使用真實資料。

| 測試項目 | 執行指令 | 實際結果 |
| --- | --- | --- |
| 安全安裝與產生鎖定檔 | `npm install --ignore-scripts --registry=https://registry.npmjs.org/` | 通過（安裝 165 個套件、產生並同步 `package-lock.json`） |
| 弱點稽核 | `npm audit --registry=https://registry.npmjs.org/` | 通過（`found 0 vulnerabilities`） |
| TypeScript 型別檢查 | `npm run lint`（`tsc --noEmit`） | 通過（0 錯誤） |
| 本機伺服器安全測試 | `node --test tests/local.test.mjs` | 通過（1/1：本機首頁 `200` + `#root` + `X-Frame-Options: DENY`；跨來源 `/api/fact-check` 與 `/api/med-check` 回傳 `403` + `Cache-Control: no-store` 且無 CORS 標頭；同來源無金鑰回傳 `503`） |
| 本機 `npm run dev` 首頁與安全標頭實測 | 啟動 `npm run dev`（無 `GEMINI_API_KEY`，僅監聽 `127.0.0.1:3000`）並請求驗證 | 通過（`GET /` `200` 含標題與 `#root`、`X-Content-Type-Options: nosniff`、`X-Frame-Options: DENY`、無 `X-Powered-By`；`GET /src/main.tsx` `200`；非 `127.0.0.1:3000` 之 `Host: localhost:3000` 回傳 `403`；跨來源 `Origin` 回傳 `403`；非 `POST` 呼叫 API 回傳 `403`；同來源無金鑰回傳 `503`） |
| GitHub Pages 靜態建置 | `PAGES_BUILD=1 npm run build` | 通過（`dist/index.html` 1.53 kB、`dist/assets/index-*.css` 28.80 kB、`dist/assets/index-*.js` 300.04 kB，並複製 `src/assets/images/*` 6 張圖片） |
| Pages 靜態產物安全測試 | `npm run test:pages`（`node --test tests/pages.test.mjs`） | 通過（2/2：驗證 `/AI-HealthCheck/assets/` 路徑與 6 張插圖、`connect-src 'none'` CSP，且不含金鑰、伺服器程式碼與 live AI API 路徑） |
