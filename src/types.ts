export type AppRoute = 'home' | 'pro-database' | 'paste-check' | 'med-check' | 'share-card';

export interface FactCheckSource {
  title: string;
  url: string;
}

export interface FactCheckResult {
  id?: string;
  verdict: 'true' | 'warning' | 'false';
  badgeLabel: string;
  headline: string;
  summary: string;
  riskAdvice: string;
  sources: FactCheckSource[];
  politeScript: string;
  originalQuery?: string;
  checkedAt?: string;
}

export interface MedicationResult {
  id?: string;
  name: string;
  englishName: string;
  categoryBadge: string;
  licenseNumber: string;
  appearanceText: string;
  dosageTitle: string;
  dosageDetail: string;
  warningTitle: string;
  warningDetail: string;
  sideEffects: string;
  clinicReminder: string;
  fdaUrl: string;
  pillColorHex: string;
  pillShape: 'round' | 'oval' | 'octagon' | 'capsule';
  imageUrl?: string;
  checkedAt?: string;
}

export interface ShareCardDraft {
  theme: 'beige' | 'green' | 'white';
  badgeText: string;
  title: string;
  body: string;
  dateText: string;
}

export interface EncyclopediaItem {
  id: string;
  category: 'chronic' | 'cancer' | 'medication';
  categoryLabel: string;
  verdict: 'true' | 'warning' | 'false';
  badgeLabel: string;
  title: string;
  body: string;
  sourceLabel: string;
  sourceUrl: string;
  politeScript: string;
}
