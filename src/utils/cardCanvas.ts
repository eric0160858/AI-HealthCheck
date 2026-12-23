import { ASSETS } from '../data/healthData';
import type { ShareCardDraft } from '../types';

function loadImage(src: string): Promise<HTMLImageElement> {
  return new Promise((resolve, reject) => {
    const img = new Image();
    img.crossOrigin = 'anonymous';
    img.onload = () => resolve(img);
    img.onerror = () => reject(new Error('圖片載入失敗'));
    img.src = src;
  });
}

function wrapChineseText(
  ctx: CanvasRenderingContext2D,
  text: string,
  maxWidth: number,
): string[] {
  const lines: string[] = [];
  const paragraphs = text.split('\n');
  for (const para of paragraphs) {
    let current = '';
    for (const ch of para) {
      const test = current + ch;
      if (ctx.measureText(test).width > maxWidth && current.length > 0) {
        lines.push(current);
        current = ch;
      } else {
        current = test;
      }
    }
    if (current) lines.push(current);
  }
  return lines;
}

function roundRect(
  ctx: CanvasRenderingContext2D,
  x: number,
  y: number,
  w: number,
  h: number,
  r: number,
) {
  ctx.beginPath();
  ctx.moveTo(x + r, y);
  ctx.arcTo(x + w, y, x + w, y + h, r);
  ctx.arcTo(x + w, y + h, x, y + h, r);
  ctx.arcTo(x, y + h, x, y, r);
  ctx.arcTo(x, y, x + w, y, r);
  ctx.closePath();
}

export async function renderShareCardPng(draft: ShareCardDraft): Promise<Blob> {
  if (document.fonts && document.fonts.ready) {
    await document.fonts.ready;
  }

  const width = 1080;
  const height = 1280;
  const canvas = document.createElement('canvas');
  canvas.width = width;
  canvas.height = height;
  const ctx = canvas.getContext('2d');
  if (!ctx) throw new Error('瀏覽器無法建立圖卡畫布');

  const themeBg =
    draft.theme === 'green'
      ? '#C5ECCF'
      : draft.theme === 'white'
      ? '#FFFFFF'
      : '#F6EDDE';
  const bodyColor = draft.theme === 'green' ? '#153723' : '#1F1B12';

  // Outer warm canvas
  ctx.fillStyle = '#FFF8F0';
  ctx.fillRect(0, 0, width, height);

  // Card frame
  const pad = 48;
  const cardX = pad;
  const cardY = pad;
  const cardW = width - pad * 2;
  const cardH = height - pad * 2;

  ctx.save();
  roundRect(ctx, cardX, cardY, cardW, cardH, 40);
  ctx.fillStyle = themeBg;
  ctx.fill();
  ctx.lineWidth = 6;
  ctx.strokeStyle = '#115237';
  ctx.stroke();
  ctx.clip();

  // Top illustration
  const heroH = 520;
  try {
    const img = await loadImage(ASSETS.healthCardMorning);
    const scale = Math.max(cardW / img.width, heroH / img.height);
    const sw = cardW / scale;
    const sh = heroH / scale;
    const sx = (img.width - sw) / 2;
    const sy = (img.height - sh) / 2;
    ctx.drawImage(img, sx, sy, sw, sh, cardX, cardY, cardW, heroH);
  } catch {
    ctx.fillStyle = '#DCE5DC';
    ctx.fillRect(cardX, cardY, cardW, heroH);
  }

  // Verified badge on top-left of illustration
  const badgeText = draft.badgeText || '衛福部實證正確資訊';
  ctx.font = '600 32px "Noto Sans TC", sans-serif';
  const badgeW = ctx.measureText(badgeText).width + 92;
  const badgeX = cardX + 40;
  const badgeY = cardY + 38;
  roundRect(ctx, badgeX, badgeY, badgeW, 64, 32);
  ctx.fillStyle = '#92F7BC';
  ctx.fill();
  ctx.fillStyle = '#002111';
  ctx.fillText(`✓  ${badgeText}`, badgeX + 28, badgeY + 43);

  // Title
  const contentX = cardX + 64;
  const contentW = cardW - 128;
  let cursorY = cardY + heroH + 92;

  ctx.fillStyle = '#115237';
  ctx.font = '700 62px "Noto Serif TC", "Noto Sans TC", serif';
  const titleLines = wrapChineseText(
    ctx,
    draft.title.trim() || '早安平安・正確喝水保健康',
    contentW,
  ).slice(0, 2);
  for (const line of titleLines) {
    ctx.fillText(line, contentX, cursorY);
    cursorY += 84;
  }

  // Body
  cursorY += 20;
  ctx.fillStyle = bodyColor;
  ctx.font = '400 40px "Noto Sans TC", sans-serif';
  const bodyLines = wrapChineseText(ctx, draft.body.trim(), contentW).slice(0, 5);
  for (const line of bodyLines) {
    ctx.fillText(line, contentX, cursorY);
    cursorY += 64;
  }

  // Footer divider
  const footerY = cardY + cardH - 120;
  ctx.strokeStyle = '#BFC9C1';
  ctx.lineWidth = 3;
  ctx.beginPath();
  ctx.moveTo(contentX, footerY);
  ctx.lineTo(cardX + cardW - 64, footerY);
  ctx.stroke();

  ctx.font = '600 32px "Noto Sans TC", sans-serif';
  ctx.fillStyle = '#404943';
  ctx.fillText('康健查核 AI 實證圖卡', contentX, footerY + 62);

  ctx.fillStyle = '#115237';
  const dateWidth = ctx.measureText(draft.dateText).width;
  ctx.fillText(draft.dateText, cardX + cardW - 64 - dateWidth, footerY + 62);

  ctx.restore();

  return new Promise((resolve, reject) => {
    canvas.toBlob((blob) => {
      if (!blob) {
        reject(new Error('產生圖卡失敗'));
        return;
      }
      resolve(blob);
    }, 'image/png');
  });
}
