import type {
  EncyclopediaItem,
  FactCheckResult,
  MedicationResult,
} from '../types';

export const ASSETS = {
  mascot: import.meta.env.BASE_URL + 'src/assets/images/chibi_kid_mascot_1798011552838.jpg',
  zoneProDatabase: import.meta.env.BASE_URL + 'src/assets/images/zone_pro_database_1798011553585.jpg',
  zonePasteCheck: import.meta.env.BASE_URL + 'src/assets/images/zone_paste_check_1798011554066.jpg',
  medGuidePouch: import.meta.env.BASE_URL + 'src/assets/images/med_guide_pouch_1798011555028.jpg',
  healthCardMorning: import.meta.env.BASE_URL + 'src/assets/images/health_card_morning_1798011555874.jpg',
  medPillNorvasc: import.meta.env.BASE_URL + 'src/assets/images/med_pill_norvasc_1798011556472.jpg',
} as const;

export const HOME_COMPANION_TIPS = [
  '對照衛福部與食藥署實證資料，幫您分辨網路傳言與用藥方式。',
  '有不懂的藥袋字太小？點「如何用藥查核」拍下來我幫您看！',
  '轉傳前一起看來源，關心親友不傷和氣喔！',
];

export const PRO_COMPANION_TIPS = [
  '這裡都是政府與專業查核官網，點開就能看！',
  '和家人一起看來源，比直接糾正更有效喔！',
  '有慢性病疑問也可以直接問社區藥師！',
];

export const PASTE_COMPANION_TIPS = [
  '把 LINE 訊息貼進來，我幫您對照國健署資料！',
  '也可以點「語音輸入」直接用說的喔！',
  '查完後記得點下方官網連結看看原文！',
];

export const MED_COMPANION_TIPS = [
  '藥袋看不清楚嗎？拍張照我幫您找藥品外觀圖！',
  '吃高血壓藥記得不要配葡萄柚或柚子喔！',
  '看診時可以直接把這頁給醫師或藥師看！',
];

export const SHARE_COMPANION_TIPS = [
  '選一句溫暖的問候話術，傳給家人最貼心！',
  '大字體圖卡最適合在家族 LINE 群組分享！',
  '點上方色塊可以換成綠色或米色底圖喔！',
];

export interface DailyMyth {
  id: string;
  verdict: 'false' | 'warning';
  badgeLabel: string;
  title: string;
  body: string;
  sourceLabel: string;
  url: string;
  cardTitle: string;
  politeScript: string;
}

export const DAILY_MYTHS: DailyMyth[] = [
  {
    id: 'lemon-water',
    verdict: 'false',
    badgeLabel: '不實健康謠言',
    title: '「熱檸檬水可以改變體質並殺死癌細胞」？',
    body: '醫學實證指出，人體血液酸鹼值會由肺臟與腎臟嚴密調控，喝檸檬水無法改變身體酸鹼度，也沒有殺死癌細胞的療效。',
    sourceLabel: '查看衛生福利部國民健康署原文',
    url: 'https://www.hpa.gov.tw/',
    cardTitle: '早安平安・檸檬水不能殺癌細胞',
    politeScript: '謝謝關心！檸檬水能補充維生素C，但無法改變體質或殺死癌細胞喔，一起看看國健署說明更安心！',
  },
  {
    id: 'bp-kidney',
    verdict: 'false',
    badgeLabel: '不實健康謠言',
    title: '「吃降血壓藥一輩子不能停，而且一定會洗腎」？',
    body: '高血壓若不治療才是腎臟病變主因！配合醫師規律服藥控制血壓，反而能有效保護腎臟與心血管健康。',
    sourceLabel: '查看食藥署・食藥闢謠專區原文',
    url: 'https://www.fda.gov.tw/',
    cardTitle: '規律吃血壓藥・才是真正保護腎臟',
    politeScript: '原來血壓長期太高才會傷腎！按時回診吃藥才能保護心血管和腎臟，照顧自己也提醒家人喔。',
  },
  {
    id: 'okra-diabetes',
    verdict: 'false',
    badgeLabel: '不實健康謠言',
    title: '「喝秋葵水可以完全取代糖尿病藥物降血糖」？',
    body: '秋葵雖富含膳食纖維有助延緩血糖上升，但無法替代降血糖藥物，擅自停藥可能引發血糖飆高風險。',
    sourceLabel: '查看台灣事實查核中心原文',
    url: 'https://tfc-taiwan.org.tw/',
    cardTitle: '秋葵水是好食物・但不能停掉血糖藥',
    politeScript: '秋葵營養很棒，但不能取代醫師開的血糖藥喔！飲食搭配規律用藥最安心，一起分享給親友。',
  },
];

export const DEFAULT_FACT_CHECK_RESULT: FactCheckResult = {
  id: 'default-apple',
  verdict: 'warning',
  badgeLabel: '部分存疑・無科學根據',
  headline: '「晚上吃蘋果像毒藥」並非事實',
  summary: '蘋果富含膳食纖維與維生素，早晚吃營養價值都相同，不會在夜晚變成毒藥。',
  riskAdvice: '切勿因網路傳言而購買高價偏方；若有胃食道逆流，睡前 2 小時避免進食即可。',
  sources: [
    {
      title: '衛生福利部食品藥物管理署辟謠專區',
      url: 'https://www.fda.gov.tw/',
    },
    {
      title: '台灣事實查核中心・健康醫療查核',
      url: 'https://tfc-taiwan.org.tw/',
    },
  ],
  politeScript: '謝謝您的關心！我剛剛查到國健署與食藥署的補充說明，蘋果早晚吃營養都一樣，一起看看更安心喔！',
  originalQuery: '聽說晚上吃蘋果像毒藥，早上吃才是金蘋果，這是真的嗎？',
};

export const SAMPLE_RUMORS = [
  '聽說晚上吃蘋果像毒藥，早上吃才是金蘋果，這是真的嗎？',
  '聽說高血壓患者只要開始吃藥就一輩子不能停，而且會傷腎？',
  '群組傳說早上空腹喝一大杯鹽水可以排毒清腸，是真的嗎？',
];

export const DEFAULT_MEDICATION_PRESETS: MedicationResult[] = [
  {
    id: 'norvasc-5',
    name: '脈優錠 5毫克',
    englishName: 'Norvasc 5mg (Amlodipine)',
    categoryBadge: '高血壓常用藥・食藥署核准',
    licenseNumber: '衛署藥輸字第 021571 號',
    appearanceText: '白色八角形錠劑',
    dosageTitle: '每日 1 次，每次 1 顆',
    dosageDetail: '建議每天固定時間服用（飯前或飯後皆可），請勿自行停藥。',
    warningTitle: '飲食禁忌提醒',
    warningDetail: '服用期間請避免大量食用「葡萄柚」或「柚子」，以免血壓降太低造成頭暈。',
    sideEffects: '少數人初期會有輕微腳踝水腫或臉部潮紅，起身時請放慢動作；若持續不適請回診告知醫師。',
    clinicReminder: '切勿因網路傳言擅自停藥。看診或領藥時可直接出示本頁，向醫師或社區藥師確認。',
    fdaUrl: 'https://info.fda.gov.tw/',
    pillColorHex: '#F7F7F2',
    pillShape: 'octagon',
    imageUrl: ASSETS.medPillNorvasc,
  },
  {
    id: 'panadol-500',
    name: '普拿疼 膜衣錠 500毫克',
    englishName: 'Acetaminophen 500mg',
    categoryBadge: '解熱鎮痛藥・常見備藥',
    licenseNumber: '請核對藥盒或藥袋許可證字號',
    appearanceText: '白色橢圓形膜衣錠',
    dosageTitle: '需要時服用，每次 1 顆',
    dosageDetail: '間隔至少 4 至 6 小時，成人每日最高切勿超過 8 顆（4000毫克）。',
    warningTitle: '護肝與重複用藥提醒',
    warningDetail: '感冒藥常含相同乙醯胺酚成分，請勿同時併服；服藥期間請避免飲酒以保護肝臟。',
    sideEffects: '依建議劑量服用通常安全，若出現皮膚紅疹、異常黃疸或疼痛超過 3 天未改善，請盡速就醫。',
    clinicReminder: '同時服用多種止痛或感冒藥前，請帶著藥袋請教社區藥師確認是否重複。',
    fdaUrl: 'https://info.fda.gov.tw/',
    pillColorHex: '#F9F9F6',
    pillShape: 'oval',
  },
  {
    id: 'glucophage-500',
    name: '庫魯化錠 500毫克',
    englishName: 'Metformin 500mg',
    categoryBadge: '糖尿病常用藥・食藥署核准',
    licenseNumber: '請核對藥袋許可證字號',
    appearanceText: '白色圓形薄膜衣錠',
    dosageTitle: '依處方隨餐或飯後服用',
    dosageDetail: '隨餐或飯後立刻吃可減少胃部不適；若安排顯影劑檢查請務必先告知醫師。',
    warningTitle: '檢查與飲酒提醒',
    warningDetail: '服用期間應避免過量飲酒；若發生嚴重嘔吐、腹瀉或脫水時請儘早聯絡醫療團隊。',
    sideEffects: '初期可能有輕微腸胃脹氣、食慾下降或排便較軟，多在適應後改善，請勿自行停藥。',
    clinicReminder: '不可用偏方（如秋葵水）取代血糖藥。看診時可攜帶居家血糖紀錄與藥師一起討論。',
    fdaUrl: 'https://info.fda.gov.tw/',
    pillColorHex: '#F5F5F0',
    pillShape: 'round',
  },
];

export const OFFICIAL_DATABASES = [
  {
    id: 'hpa',
    name: '衛生福利部國民健康署',
    domain: 'hpa.gov.tw',
    url: 'https://www.hpa.gov.tw/',
    description: '三高防治、慢性病保健與官方健康澄清',
    icon: 'landmark' as const,
  },
  {
    id: 'fda',
    name: '食藥署・食藥闢謠專區',
    domain: 'fda.gov.tw',
    url: 'https://www.fda.gov.tw/',
    description: '藥物安全、食品謠言澄清與許可證查詢',
    icon: 'flask' as const,
  },
  {
    id: 'health99',
    name: '健康九九+ 衛教資源網',
    domain: 'health99.hpa.gov.tw',
    url: 'https://health99.hpa.gov.tw/',
    description: '樂齡運動、營養飲食與免費衛教手冊',
    icon: 'book' as const,
  },
  {
    id: 'tfc',
    name: '台灣事實查核中心',
    domain: 'tfc-taiwan.org.tw',
    url: 'https://tfc-taiwan.org.tw/',
    description: '獨立第三方查核 LINE 熱門健康傳言',
    icon: 'fact' as const,
  },
];

export const ENCYCLOPEDIA_ITEMS: EncyclopediaItem[] = [
  {
    id: 'bp-med-kidney',
    category: 'chronic',
    categoryLabel: '三高與慢性病',
    verdict: 'true',
    badgeLabel: '經實證為真',
    title: '高血壓藥物需穩定服用，不可自行停藥',
    body: '許多長輩擔心吃血壓藥會傷腎，其實「血壓長期過高」才是造成腎臟病變的主因。配合醫師規律用藥，才能有效保護腎臟與心血管。',
    sourceLabel: '查看國健署完整衛教',
    sourceUrl: 'https://www.hpa.gov.tw/',
    politeScript: '高血壓穩定吃藥才是真正保護腎臟和心血管！一起看看國健署說明，記得按時量血壓喔。',
  },
  {
    id: 'lemon-cancer',
    category: 'cancer',
    categoryLabel: '防癌迷思',
    verdict: 'false',
    badgeLabel: '不實健康謠言',
    title: '喝鹼性水或熱檸檬水無法殺死癌細胞',
    body: '人體的肺臟與腎臟會自動維持血液酸鹼平衡，飲食不會改變血液酸鹼值。均衡蔬果與定期癌症篩檢才是正確的保健方式。',
    sourceLabel: '查看國健署防癌資訊',
    sourceUrl: 'https://www.hpa.gov.tw/',
    politeScript: '原來身體自己就會調節酸鹼值，喝檸檬水補維生素很棒，但防癌還是要靠定期篩檢喔！',
  },
  {
    id: 'grapefruit-med',
    category: 'medication',
    categoryLabel: '用藥安全',
    verdict: 'warning',
    badgeLabel: '用藥重要提醒',
    title: '部分降血壓與降血脂藥不宜配葡萄柚或柚子',
    body: '葡萄柚與柚子中的呋喃香豆素會影響肝臟代謝酵素，可能讓藥物濃度過高、造成血壓過低或頭暈。中秋節吃柚子前後請特別留意藥袋標示。',
    sourceLabel: '查看食藥署用藥安全',
    sourceUrl: 'https://www.fda.gov.tw/',
    politeScript: '中秋吃柚子好開心，不過如果有吃血壓或血脂藥的朋友，記得先看看藥袋提醒或問藥師喔！',
  },
  {
    id: 'sugar-diet',
    category: 'chronic',
    categoryLabel: '三高與慢性病',
    verdict: 'true',
    badgeLabel: '經實證為真',
    title: '糖尿病控糖應均衡飲食，不可僅靠單一食物偏方',
    body: '苦瓜、秋葵等蔬菜含膳食纖維有助延緩飯後血糖上升，但無法替代降血糖藥物。三餐定時定量並配合醫師處方最能穩定血糖。',
    sourceLabel: '查看健康九九+ 衛教網',
    sourceUrl: 'https://health99.hpa.gov.tw/',
    politeScript: '均衡吃青菜搭配規律用藥最能穩血糖，這份健康九九+ 的資料很清楚，一起參考喔！',
  },
  {
    id: 'micro-cancer',
    category: 'cancer',
    categoryLabel: '防癌迷思',
    verdict: 'false',
    badgeLabel: '不實健康謠言',
    title: '微波爐加熱食物不會產生致癌輻射',
    body: '微波屬於非游離輻射，原理是讓水分子震動生熱，加熱完成後不會殘留在食物裡。使用合格耐熱容器（如玻璃、陶瓷）即可安心加熱。',
    sourceLabel: '查看台灣事實查核中心',
    sourceUrl: 'https://tfc-taiwan.org.tw/',
    politeScript: '查核中心確認微波爐是用震動加熱、不會殘留輻射！只要用瓷碗或玻璃碗就可以放心加熱喔。',
  },
];

export const POLITE_SCRIPTS = [
  {
    label: '「謝謝關心！我查到官方補充說明，一起看看喔」',
    text: '謝謝您的關心！我剛剛查到國健署有補充說明，一起看看更安心喔！',
  },
  {
    label: '「蘋果早晚吃營養都一樣！記得多喝溫開水」',
    text: '蘋果早晚吃營養都一樣！記得少量多次喝溫開水，照顧自己也照顧家人。',
  },
  {
    label: '「提醒親友別因傳言停藥，有疑問問藥師最準」',
    text: '看到大家互相關心真好！用藥方面有任何疑問，我們都可以直接拿藥袋問醫師或社區藥師喔。',
  },
];

export function formatTodayDot(): string {
  const now = new Date();
  const y = now.getFullYear();
  const m = String(now.getMonth() + 1).padStart(2, '0');
  const d = String(now.getDate()).padStart(2, '0');
  return `${y}.${m}.${d}`;
}
