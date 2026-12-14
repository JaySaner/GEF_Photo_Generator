import { OUTPUT_FORMATS } from '../constants/gefData';

const COLORS = {
  navyDeep: '#0A142B',
  navyPrimary: '#101D3A',
  navyRoyal: '#182D57',
  gold: '#C9A45C',
  goldRich: '#B58932',
  goldLight: '#E4CC91',
  goldDark: '#9A7735',
  white: '#FFFFFF',
  textMuted: '#475569',
};

const STATS_BAR_ITEMS = [
  { value: '3,000+', line1: 'Entrepreneurs', line2: '', isGold: false },
  { value: '120+', line1: 'Speakers', line2: '', isGold: true },
  { value: '100+', line1: 'Investors', line2: '& VCs', isGold: false },
  { value: '50+', line1: 'Partners', line2: '', isGold: true },
  { value: '30+', line1: 'Diplomats &', line2: 'Global Leaders', isGold: false },
  { value: '25+', line1: 'Countries', line2: 'Represented', isGold: true },
];

// Story/Status 3x2 grid uses Navy-Gold-Navy checker columns matching reference layout
const STORY_STATS_ITEMS = [
  { value: '3,000+', label: 'Entrepreneurs', isGold: false },
  { value: '120+', label: 'Speakers', isGold: true },
  { value: '100+', label: 'Investors & VCs', isGold: false },
  { value: '50+', label: 'Partners', isGold: false },
  { value: '30+', label: 'Diplomats & Global Leaders', isGold: true },
  { value: '25+', label: 'Countries Represented', isGold: false },
];

const imageCache = new Map();

export const loadImage = (src) => {
  if (!src) return Promise.resolve(null);
  if (imageCache.has(src)) return imageCache.get(src);

  const promise = new Promise((resolve) => {
    const img = new Image();
    img.crossOrigin = 'anonymous';
    img.onload = () => resolve(img);
    img.onerror = () => resolve(null);
    img.src = src;
  });

  if (!src.startsWith('data:')) {
    imageCache.set(src, promise);
  }
  return promise;
};

const drawRoundedRectPath = (ctx, x, y, w, h, r) => {
  const radius = Math.min(r, w / 2, h / 2);
  ctx.beginPath();
  ctx.moveTo(x + radius, y);
  ctx.lineTo(x + w - radius, y);
  ctx.quadraticCurveTo(x + w, y, x + w, y + radius);
  ctx.lineTo(x + w, y + h - radius);
  ctx.quadraticCurveTo(x + w, y + h, x + w - radius, y + h);
  ctx.lineTo(x + radius, y + h);
  ctx.quadraticCurveTo(x, y + h, x, y + h - radius);
  ctx.lineTo(x, y + radius);
  ctx.quadraticCurveTo(x, y, x + radius, y);
  ctx.closePath();
};

const createGoldGradient = (ctx, x1, y1, x2, y2) => {
  const grad = ctx.createLinearGradient(x1, y1, x2, y2);
  grad.addColorStop(0, '#DFC384');
  grad.addColorStop(0.5, '#C9A45C');
  grad.addColorStop(1, '#AE8334');
  return grad;
};

const createNavyGradient = (ctx, x1, y1, x2, y2) => {
  const grad = ctx.createLinearGradient(x1, y1, x2, y2);
  grad.addColorStop(0, '#0C1833');
  grad.addColorStop(1, '#162B56');
  return grad;
};

const fitFontSize = (ctx, text, maxWidth, fontWeight, fontFamily, startSize, minSize = 18) => {
  let size = startSize;
  while (size > minSize) {
    ctx.font = `${fontWeight} ${size}px ${fontFamily}`;
    if (ctx.measureText(text).width <= maxWidth) break;
    size -= 1;
  }
  return size;
};

const wrapLines = (ctx, text, maxWidth, maxLines = 2) => {
  const words = text.trim().split(/\s+/).filter(Boolean);
  if (words.length === 0) return [];
  const lines = [];
  let current = words[0];

  for (let i = 1; i < words.length; i++) {
    const candidate = `${current} ${words[i]}`;
    if (ctx.measureText(candidate).width <= maxWidth) {
      current = candidate;
    } else {
      lines.push(current);
      current = words[i];
      if (lines.length === maxLines - 1) {
        const rest = [current, ...words.slice(i + 1)].join(' ');
        let clipped = rest;
        while (clipped.length > 3 && ctx.measureText(`${clipped}…`).width > maxWidth) {
          clipped = clipped.slice(0, -1).trimEnd();
        }
        lines.push(clipped.length < rest.length ? `${clipped}…` : clipped);
        return lines;
      }
    }
  }
  lines.push(current);
  return lines;
};

const drawTextAlongArc = (ctx, text, cx, cy, r, startAngle, endAngle, isClockwise, outward, font, color, letterSpacing = 0) => {
  ctx.save();
  ctx.font = font;
  ctx.fillStyle = color;
  ctx.textAlign = 'center';
  ctx.textBaseline = 'middle';

  const chars = [...text];
  const widths = chars.map((char) => ctx.measureText(char).width);
  const totalWidth = widths.reduce((sum, width) => sum + width, 0) + letterSpacing * Math.max(chars.length - 1, 0);
  const arcAngle = Math.abs(endAngle - startAngle);
  const textAngle = Math.min(totalWidth / r, arcAngle * 0.94);
  const midAngle = (startAngle + endAngle) / 2;
  const direction = isClockwise ? 1 : -1;
  let angle = midAngle - (direction * textAngle) / 2;

  chars.forEach((char, index) => {
    const charAngleSize = widths[index] / r;
    angle += (direction * charAngleSize) / 2;

    const x = cx + r * Math.cos(angle);
    const y = cy + r * Math.sin(angle);
    ctx.save();
    ctx.translate(x, y);
    const rotationAngle = angle + (outward ? Math.PI / 2 : -Math.PI / 2);
    ctx.rotate(rotationAngle);
    ctx.fillText(char, 0, 0);
    ctx.restore();

    angle += direction * (charAngleSize / 2 + letterSpacing / r);
  });
  ctx.restore();
};

const drawSweepingCornerRibbons = (ctx, W, H, isVertical = false) => {
  ctx.save();
  // Top-right sweeping gold ribbon
  const topGrad = createGoldGradient(ctx, W - 260, 0, W, 140);
  ctx.beginPath();
  ctx.moveTo(W - (isVertical ? 260 : 210), 0);
  ctx.lineTo(W, 0);
  ctx.lineTo(W, isVertical ? 120 : 95);
  ctx.quadraticCurveTo(W - (isVertical ? 120 : 96), isVertical ? 48 : 38, W - (isVertical ? 260 : 210), 0);
  ctx.closePath();
  ctx.fillStyle = topGrad;
  ctx.globalAlpha = 0.72;
  ctx.fill();

  // Top-left subtle gold curve
  ctx.beginPath();
  ctx.moveTo(0, isVertical ? 195 : 155);
  ctx.quadraticCurveTo(isVertical ? 140 : 105, isVertical ? 198 : 156, isVertical ? 320 : 230, isVertical ? 152 : 122);
  ctx.quadraticCurveTo(isVertical ? 130 : 96, isVertical ? 184 : 144, 0, isVertical ? 172 : 136);
  ctx.closePath();
  ctx.fillStyle = topGrad;
  ctx.globalAlpha = 0.45;
  ctx.fill();

  // Subtle architectural globe watermark rings
  ctx.globalAlpha = 1;
  ctx.strokeStyle = 'rgba(16, 29, 58, 0.035)';
  ctx.lineWidth = 2;
  const wCx = isVertical ? W * 0.5 : W * 0.24;
  const wCy = isVertical ? H * 0.25 : H * 0.36;
  [170, 245, 320, 395].forEach((radius) => {
    ctx.beginPath();
    ctx.arc(wCx, wCy, radius, 0, Math.PI * 2);
    ctx.stroke();
  });
  ctx.restore();
};

const drawWhiteExecutiveBackdrop = (ctx, W, H, isVertical = false) => {
  const baseGrad = ctx.createLinearGradient(0, 0, 0, H);
  baseGrad.addColorStop(0, '#F1F6FC');
  baseGrad.addColorStop(0.45, '#FAFBFD');
  baseGrad.addColorStop(1, '#FFFFFF');
  ctx.fillStyle = baseGrad;
  ctx.fillRect(0, 0, W, H);

  if (!isVertical) {
    const warmGrad = ctx.createLinearGradient(W * 0.42, 0, W * 0.68, 0);
    warmGrad.addColorStop(0, 'rgba(253, 249, 240, 0)');
    warmGrad.addColorStop(1, 'rgba(253, 249, 240, 0.94)');
    ctx.fillStyle = warmGrad;
    ctx.fillRect(W * 0.42, 0, W * 0.58, H);
  }

  drawSweepingCornerRibbons(ctx, W, H, isVertical);
};

const drawCroppedPortrait = (ctx, photoImg, cx, cy, r, crop = { zoom: 1, panX: 0, panY: 0 }) => {
  const diameter = r * 2;
  ctx.save();
  ctx.beginPath();
  ctx.arc(cx, cy, r, 0, Math.PI * 2);
  ctx.clip();

  if (photoImg && photoImg.width > 0) {
    const zoom = Math.max(1, Math.min(3, crop?.zoom || 1));
    const panX = Math.max(-1, Math.min(1, crop?.panX || 0));
    const panY = Math.max(-1, Math.min(1, crop?.panY || 0));

    const baseScale = Math.max(diameter / photoImg.width, diameter / photoImg.height);
    const scale = baseScale * zoom;
    const drawW = photoImg.width * scale;
    const drawH = photoImg.height * scale;

    const maxPanX = Math.max(0, (drawW - diameter) / 2);
    const maxPanY = Math.max(0, (drawH - diameter) / 2);

    const drawX = cx - drawW / 2 + panX * maxPanX;
    const drawY = cy - drawH / 2 + panY * maxPanY;
    ctx.drawImage(photoImg, drawX, drawY, drawW, drawH);
  } else {
    ctx.fillStyle = '#E8EEF6';
    ctx.fillRect(cx - r, cy - r, diameter, diameter);
    ctx.fillStyle = 'rgba(16, 29, 58, 0.22)';
    ctx.beginPath();
    ctx.arc(cx, cy - r * 0.16, r * 0.27, 0, Math.PI * 2);
    ctx.fill();
    ctx.beginPath();
    ctx.arc(cx, cy + r * 0.68, r * 0.5, Math.PI, 0);
    ctx.fill();
  }
  ctx.restore();
};

const drawCircularPortraitWithArc = (ctx, photoImg, cx, cy, r, crop = { zoom: 1, panX: 0, panY: 0 }, arcWidth = 8) => {
  ctx.save();
  ctx.beginPath();
  ctx.arc(cx, cy, r, 0, Math.PI * 2);
  ctx.shadowColor = 'rgba(16, 29, 58, 0.18)';
  ctx.shadowBlur = 36;
  ctx.shadowOffsetY = 10;
  ctx.fillStyle = '#FFFFFF';
  ctx.fill();
  ctx.restore();

  // Outer sweeping gold metallic arc
  const goldGrad = createGoldGradient(ctx, cx - r, cy - r, cx + r, cy + r);
  ctx.save();
  ctx.beginPath();
  ctx.arc(cx, cy, r + Math.max(14, r * 0.08), -Math.PI * 0.52, Math.PI * 0.78);
  ctx.strokeStyle = goldGrad;
  ctx.lineWidth = arcWidth;
  ctx.lineCap = 'round';
  ctx.stroke();

  // Secondary subtle outer arc highlight
  ctx.beginPath();
  ctx.arc(cx, cy, r + Math.max(22, r * 0.125), Math.PI * 0.9, Math.PI * 1.42);
  ctx.strokeStyle = 'rgba(201, 164, 92, 0.45)';
  ctx.lineWidth = Math.max(3, arcWidth * 0.42);
  ctx.lineCap = 'round';
  ctx.stroke();
  ctx.restore();

  drawCroppedPortrait(ctx, photoImg, cx, cy, r, crop);

  // Double metallic inner ring
  ctx.beginPath();
  ctx.arc(cx, cy, r, 0, Math.PI * 2);
  ctx.strokeStyle = goldGrad;
  ctx.lineWidth = Math.max(5, arcWidth * 0.85);
  ctx.stroke();

  ctx.beginPath();
  ctx.arc(cx, cy, r - Math.max(4, arcWidth * 0.65), 0, Math.PI * 2);
  ctx.strokeStyle = 'rgba(255, 255, 255, 0.72)';
  ctx.lineWidth = 2;
  ctx.stroke();
};

const drawCategoryBadge = (ctx, label, cx, centerY, fontSize = 18, padX = 24, height = 38) => {
  const text = (label || 'DELEGATE').toUpperCase();
  ctx.save();
  ctx.font = `800 ${fontSize}px "Plus Jakarta Sans", Inter, sans-serif`;
  const textW = ctx.measureText(text).width;
  const pillW = Math.max(152, textW + padX * 2);

  ctx.shadowColor = 'rgba(10, 20, 43, 0.24)';
  ctx.shadowBlur = 14;
  ctx.shadowOffsetY = 4;

  drawRoundedRectPath(ctx, cx - pillW / 2, centerY - height / 2, pillW, height, height / 2);
  ctx.fillStyle = createNavyGradient(ctx, cx - pillW / 2, centerY, cx + pillW / 2, centerY);
  ctx.fill();

  ctx.shadowColor = 'transparent';
  ctx.strokeStyle = createGoldGradient(ctx, cx - pillW / 2, centerY, cx + pillW / 2, centerY);
  ctx.lineWidth = 2.5;
  ctx.stroke();

  ctx.fillStyle = COLORS.goldLight;
  ctx.textAlign = 'center';
  ctx.textBaseline = 'middle';
  ctx.fillText(text, cx, centerY + 1);
  ctx.restore();
};

const drawBottomSocialStrip = (ctx, W, barY, barH, scale = 1) => {
  ctx.save();
  ctx.fillStyle = COLORS.navyDeep;
  ctx.fillRect(0, barY, W, barH);

  // Thin top gold hairline on footer
  ctx.fillStyle = createGoldGradient(ctx, 0, barY, W, barY);
  ctx.fillRect(0, barY, W, 2.5 * scale);

  const barCy = barY + barH / 2 + 1;
  const padX = Math.round(36 * scale);

  // Left: Globe icon + official URL
  const globeX = padX + 10 * scale;
  const gr = 10 * scale;
  ctx.strokeStyle = COLORS.white;
  ctx.lineWidth = 1.8 * scale;
  ctx.beginPath();
  ctx.arc(globeX, barCy, gr, 0, Math.PI * 2);
  ctx.stroke();
  ctx.beginPath();
  ctx.moveTo(globeX - gr, barCy);
  ctx.lineTo(globeX + gr, barCy);
  ctx.moveTo(globeX, barCy - gr);
  ctx.lineTo(globeX, barCy + gr);
  ctx.stroke();
  ctx.beginPath();
  ctx.ellipse(globeX, barCy, gr * 0.48, gr, 0, 0, Math.PI * 2);
  ctx.stroke();

  ctx.textAlign = 'left';
  ctx.textBaseline = 'middle';
  ctx.fillStyle = COLORS.white;
  ctx.font = `600 ${Math.round(18 * scale)}px Inter, sans-serif`;
  ctx.fillText('gefofficial.com/GEFPune2027', globeX + 18 * scale, barCy + 1);

  // Right: Social Icons + /GEFPune2027
  ctx.textAlign = 'right';
  ctx.font = `600 ${Math.round(18 * scale)}px Inter, sans-serif`;
  ctx.fillStyle = COLORS.goldLight;
  const handle = '/GEFPune2027';
  const handleW = ctx.measureText(handle).width;
  const handleX = W - padX;
  ctx.fillText(handle, handleX, barCy + 1);

  const iconR = 13 * scale;
  const iconGap = 36 * scale;
  const ytX = handleX - handleW - 22 * scale;
  const fbX = ytX - iconGap;
  const igX = fbX - iconGap;
  const liX = igX - iconGap;

  // YouTube
  ctx.beginPath();
  ctx.arc(ytX, barCy, iconR, 0, Math.PI * 2);
  ctx.fillStyle = '#FF0000';
  ctx.fill();
  ctx.fillStyle = '#FFFFFF';
  ctx.font = `bold ${Math.round(12 * scale)}px Inter, sans-serif`;
  ctx.textAlign = 'center';
  ctx.fillText('▶', ytX + 1, barCy + 1);

  // Facebook
  ctx.beginPath();
  ctx.arc(fbX, barCy, iconR, 0, Math.PI * 2);
  ctx.fillStyle = '#1877F2';
  ctx.fill();
  ctx.fillStyle = '#FFFFFF';
  ctx.font = `bold ${Math.round(16 * scale)}px Georgia, serif`;
  ctx.fillText('f', fbX, barCy + 1);

  // Instagram
  ctx.beginPath();
  ctx.arc(igX, barCy, iconR, 0, Math.PI * 2);
  const igGrad = ctx.createLinearGradient(igX - iconR, barCy + iconR, igX + iconR, barCy - iconR);
  igGrad.addColorStop(0, '#feda75');
  igGrad.addColorStop(0.45, '#d62976');
  igGrad.addColorStop(1, '#4f5bd5');
  ctx.fillStyle = igGrad;
  ctx.fill();
  ctx.strokeStyle = '#FFFFFF';
  ctx.lineWidth = 1.5 * scale;
  const sBox = 12 * scale;
  drawRoundedRectPath(ctx, igX - sBox / 2, barCy - sBox / 2, sBox, sBox, 3.5 * scale);
  ctx.stroke();
  ctx.beginPath();
  ctx.arc(igX, barCy, 3.2 * scale, 0, Math.PI * 2);
  ctx.stroke();

  // LinkedIn
  ctx.beginPath();
  ctx.arc(liX, barCy, iconR, 0, Math.PI * 2);
  ctx.fillStyle = '#0A66C2';
  ctx.fill();
  ctx.fillStyle = '#FFFFFF';
  ctx.font = `bold ${Math.round(14 * scale)}px Arial, sans-serif`;
  ctx.fillText('in', liX, barCy + 1);

  ctx.restore();
};

const drawSixStatsRow = (ctx, W, statsY, statsH, scale = 1) => {
  const bw = W / STATS_BAR_ITEMS.length;
  ctx.save();
  STATS_BAR_ITEMS.forEach((item, idx) => {
    const bx = idx * bw;
    ctx.fillStyle = item.isGold
      ? createGoldGradient(ctx, bx, statsY, bx + bw, statsY + statsH)
      : createNavyGradient(ctx, bx, statsY, bx + bw, statsY + statsH);
    ctx.fillRect(bx, statsY, bw + 0.5, statsH);

    const cx = bx + bw / 2;
    ctx.textAlign = 'center';
    ctx.textBaseline = 'middle';

    const valueColor = item.isGold ? COLORS.navyDeep : COLORS.white;
    const labelColor = item.isGold ? COLORS.navyPrimary : 'rgba(255, 255, 255, 0.94)';

    if (item.line2) {
      ctx.fillStyle = valueColor;
      ctx.font = `800 ${Math.round(33 * scale)}px "Plus Jakarta Sans", Inter, sans-serif`;
      ctx.fillText(item.value, cx, statsY + statsH * 0.34);

      ctx.font = `700 ${Math.round(14.5 * scale)}px Inter, sans-serif`;
      ctx.fillStyle = labelColor;
      ctx.fillText(item.line1, cx, statsY + statsH * 0.62);
      ctx.fillText(item.line2, cx, statsY + statsH * 0.79);
    } else {
      ctx.fillStyle = valueColor;
      ctx.font = `800 ${Math.round(34 * scale)}px "Plus Jakarta Sans", Inter, sans-serif`;
      ctx.fillText(item.value, cx, statsY + statsH * 0.38);

      ctx.font = `700 ${Math.round(15 * scale)}px Inter, sans-serif`;
      ctx.fillStyle = labelColor;
      ctx.fillText(item.line1, cx, statsY + statsH * 0.69);
    }
  });
  ctx.restore();
};

const drawQrCard = (ctx, qrImg, x, y, size) => {
  ctx.save();
  ctx.shadowColor = 'rgba(16, 29, 58, 0.16)';
  ctx.shadowBlur = 16;
  ctx.shadowOffsetY = 5;
  drawRoundedRectPath(ctx, x, y, size, size, 12);
  ctx.fillStyle = COLORS.white;
  ctx.fill();
  ctx.shadowColor = 'transparent';
  ctx.strokeStyle = createGoldGradient(ctx, x, y, x + size, y + size);
  ctx.lineWidth = 2.5;
  ctx.stroke();

  if (qrImg && qrImg.width > 0) {
    const pad = Math.max(4, size * 0.05);
    ctx.drawImage(qrImg, x + pad, y + pad, size - pad * 2, size - pad * 2);
  }
  ctx.restore();
};

const drawPartnersBanner = (ctx, partnersImg, x, y, maxW, maxH) => {
  if (!partnersImg || partnersImg.width === 0) return;
  ctx.save();
  ctx.shadowColor = 'rgba(16, 29, 58, 0.08)';
  ctx.shadowBlur = 16;
  ctx.shadowOffsetY = 5;
  drawRoundedRectPath(ctx, x, y, maxW, maxH, 14);
  ctx.fillStyle = COLORS.white;
  ctx.fill();
  ctx.shadowColor = 'transparent';
  ctx.strokeStyle = 'rgba(201, 164, 92, 0.55)';
  ctx.lineWidth = 1.8;
  ctx.stroke();

  const padX = 12;
  const padY = 4;
  const availW = maxW - padX * 2;
  const availH = maxH - padY * 2;
  const scale = Math.min(availW / partnersImg.width, availH / partnersImg.height);
  const dw = partnersImg.width * scale;
  const dh = partnersImg.height * scale;
  ctx.drawImage(partnersImg, x + (maxW - dw) / 2, y + (maxH - dh) / 2, dw, dh);
  ctx.restore();
};

// Delicate Pune heritage silhouette watermark at bottom of Story/Status card
const drawPuneHeritageWatermark = (ctx, x, bottomY, width) => {
  ctx.save();
  const grad = ctx.createLinearGradient(0, bottomY - 96, 0, bottomY);
  grad.addColorStop(0, 'rgba(181, 137, 50, 0.30)');
  grad.addColorStop(1, 'rgba(181, 137, 50, 0.08)');
  ctx.fillStyle = grad;

  const cx = x + width / 2;
  ctx.fillRect(x + 28, bottomY - 5, width - 56, 3);

  const gateW = 226;
  const gateH = 74;
  const gx = cx - gateW / 2;
  const gy = bottomY - gateH;
  ctx.fillRect(gx, gy, gateW, gateH);

  for (let i = 0; i < 9; i++) {
    ctx.fillRect(gx + 4 + i * 25, gy - 10, 15, 10);
  }

  ctx.beginPath();
  ctx.arc(cx, bottomY - 26, 22, Math.PI, 0);
  ctx.lineTo(cx + 22, bottomY);
  ctx.lineTo(cx - 22, bottomY);
  ctx.closePath();
  ctx.fillStyle = 'rgba(255, 255, 255, 0.9)';
  ctx.fill();

  ctx.fillStyle = grad;
  [cx - 178, cx + 122].forEach((tx) => {
    ctx.fillRect(tx, bottomY - 54, 56, 54);
    ctx.beginPath();
    ctx.arc(tx + 28, bottomY - 54, 22, Math.PI, 0);
    ctx.fill();
  });

  ctx.fillRect(x + 48, bottomY - 40, 26, 40);
  ctx.fillRect(x + 82, bottomY - 58, 32, 58);
  ctx.fillRect(x + 122, bottomY - 34, 24, 34);

  ctx.fillRect(x + width - 146, bottomY - 36, 26, 36);
  ctx.fillRect(x + width - 112, bottomY - 60, 30, 60);
  ctx.fillRect(x + width - 74, bottomY - 42, 26, 42);
  ctx.restore();
};

const drawCalendarIcon = (ctx, x, y, size) => {
  ctx.save();
  ctx.strokeStyle = COLORS.goldRich;
  ctx.lineWidth = 2.6;
  drawRoundedRectPath(ctx, x, y + 4, size, size - 4, 6);
  ctx.stroke();
  ctx.fillStyle = COLORS.goldRich;
  ctx.fillRect(x, y + 12, size, 3);
  ctx.beginPath();
  ctx.moveTo(x + size * 0.3, y);
  ctx.lineTo(x + size * 0.3, y + 8);
  ctx.moveTo(x + size * 0.7, y);
  ctx.lineTo(x + size * 0.7, y + 8);
  ctx.stroke();
  ctx.restore();
};

const drawPinIcon = (ctx, cx, topY, size) => {
  ctx.save();
  ctx.fillStyle = COLORS.goldRich;
  ctx.beginPath();
  ctx.arc(cx, topY + size * 0.36, size * 0.34, Math.PI, 0);
  ctx.lineTo(cx, topY + size);
  ctx.closePath();
  ctx.fill();
  ctx.beginPath();
  ctx.arc(cx, topY + size * 0.36, size * 0.14, 0, Math.PI * 2);
  ctx.fillStyle = COLORS.white;
  ctx.fill();
  ctx.restore();
};

// ── 1. Square Poster Layout (Instagram Post 1080×1080 & LinkedIn 1200×1200) ──
const renderSquarePosterLayout = (ctx, W, H, data, logoImg, photoImg, qrImg, partnersImg) => {
  const s = W / 1080;
  drawWhiteExecutiveBackdrop(ctx, W, H, false);

  // 1. Header Band
  if (logoImg && logoImg.width > 0) {
    const lh = 66 * s;
    const lw = lh * (logoImg.width / logoImg.height);
    ctx.drawImage(logoImg, 34 * s, 22 * s, lw, lh);
  }

  ctx.save();
  ctx.textAlign = 'left';
  ctx.font = `800 ${Math.round(37 * s)}px "Plus Jakarta Sans", Inter, sans-serif`;
  ctx.fillStyle = COLORS.navyPrimary;
  ctx.fillText('GEF PUNE 2027', 278 * s, 56 * s);

  ctx.textAlign = 'right';
  ctx.font = `800 ${Math.round(22 * s)}px Inter, sans-serif`;
  ctx.fillStyle = COLORS.navyPrimary;
  ctx.fillText('#GEFPune2027', W - 34 * s, 56 * s);

  ctx.textAlign = 'left';
  ctx.font = `700 ${Math.round(17.5 * s)}px Inter, sans-serif`;
  ctx.fillStyle = COLORS.goldRich;
  ctx.fillText('15–17 JANUARY 2027  •  THE ORCHID HOTEL, BALEWADI, PUNE', 278 * s, 88 * s);

  ctx.strokeStyle = 'rgba(16, 29, 58, 0.12)';
  ctx.lineWidth = 1.5 * s;
  ctx.beginPath();
  ctx.moveTo(34 * s, 110 * s);
  ctx.lineTo(W - 34 * s, 110 * s);
  ctx.stroke();
  ctx.restore();

  // 2. Middle Split: Portrait Left + Editorial Copy Right
  const showBadge = Boolean(data.showCategoryBadge);
  const cx = 278 * s;
  const cy = (showBadge ? 336 : 346) * s;
  const r = (showBadge ? 184 : 192) * s;
  drawCircularPortraitWithArc(ctx, photoImg, cx, cy, r, data.crop, 8 * s);
  if (showBadge) {
    drawCategoryBadge(ctx, data.categoryLabel, cx, cy + r + 14 * s, Math.round(18 * s), 22 * s, 36 * s);
  }

  const tx = 524 * s;
  const maxTextW = W - tx - 38 * s;
  ctx.save();
  ctx.textAlign = 'left';

  ctx.font = `800 ${Math.round((showBadge ? 23 : 26) * s)}px "Plus Jakarta Sans", Inter, sans-serif`;
  ctx.fillStyle = COLORS.goldRich;
  ctx.fillText(showBadge ? 'JOIN ME AS A SPEAKER AT' : 'JOIN ME AT THE', tx, 180 * s);

  ctx.font = `800 ${Math.round(37 * s)}px "Plus Jakarta Sans", Inter, sans-serif`;
  ctx.fillStyle = COLORS.navyPrimary;
  ctx.fillText('GLOBAL', tx, 232 * s);

  ctx.fillStyle = COLORS.goldRich;
  ctx.fillText('ENTREPRENEURS', tx, 282 * s);

  ctx.fillStyle = COLORS.navyPrimary;
  ctx.fillText('FORUM IN', tx, 332 * s);
  ctx.fillText('PUNE, INDIA.', tx, 382 * s);

  ctx.fillStyle = createGoldGradient(ctx, tx, 408 * s, tx + 110 * s, 408 * s);
  ctx.fillRect(tx, 408 * s, 108 * s, 5 * s);

  const displayName = (data.name || 'YOUR FULL NAME').toUpperCase();
  const nameSize = fitFontSize(ctx, displayName, maxTextW, 800, '"Plus Jakarta Sans", Inter, sans-serif', Math.round(36 * s), Math.round(22 * s));
  ctx.font = `800 ${nameSize}px "Plus Jakarta Sans", Inter, sans-serif`;
  ctx.fillStyle = COLORS.navyPrimary;
  ctx.fillText(displayName, tx, 458 * s);

  let detailY = 492 * s;
  if (data.designation?.trim()) {
    ctx.font = `700 ${Math.round(20 * s)}px Inter, sans-serif`;
    ctx.fillStyle = COLORS.goldRich;
    const lines = wrapLines(ctx, data.designation.trim().toUpperCase(), maxTextW, 2);
    lines.forEach((line) => {
      ctx.fillText(line, tx, detailY);
      detailY += 25 * s;
    });
  }

  const orgLine = [(data.organisation || '').trim(), (data.country || '').trim()].filter(Boolean).join(' • ').toUpperCase();
  if (orgLine) {
    const orgSize = fitFontSize(ctx, orgLine, maxTextW, 600, 'Inter, sans-serif', Math.round(18 * s), Math.round(13 * s));
    ctx.font = `600 ${orgSize}px Inter, sans-serif`;
    ctx.fillStyle = COLORS.textMuted;
    ctx.fillText(orgLine, tx, detailY + 2 * s);
  }
  ctx.restore();

  // 3. Larger Presenting Partner & Hosted By Banner (78% width, generous height!)
  const partnersW = 842 * s;
  const partnersH = 154 * s;
  drawPartnersBanner(ctx, partnersImg, 34 * s, 594 * s, partnersW, partnersH);

  // 4. Theme Band + Official Attached QR Code
  const taglineY = 774 * s;
  const taglineH = 74 * s;
  ctx.fillStyle = '#EEF3F8';
  ctx.fillRect(0, taglineY, W, taglineH);

  ctx.save();
  ctx.textAlign = 'center';
  ctx.textBaseline = 'middle';
  ctx.font = `700 ${Math.round(23 * s)}px "Plus Jakarta Sans", Inter, sans-serif`;
  ctx.fillStyle = COLORS.navyPrimary;
  ctx.fillText('From Rural Bharat to Global Markets  •  Connect. Capital. Market.', (W - 180 * s) / 2, taglineY + taglineH / 2);
  ctx.restore();

  const qrSize = 144 * s;
  drawQrCard(ctx, qrImg, W - qrSize - 28 * s, 692 * s, qrSize);

  // 5. Six Official Statistics Bar (flush with footer)
  const statsY = 848 * s;
  const statsH = 142 * s;
  drawSixStatsRow(ctx, W, statsY, statsH, s);

  // 6. Bottom Dark Navy Website & Social Strip
  drawBottomSocialStrip(ctx, W, statsY + statsH, H - (statsY + statsH), s);
};

const drawFourPointStar = (ctx, cx, cy, outerR, innerR, color) => {
  ctx.save();
  ctx.beginPath();
  for (let i = 0; i < 8; i++) {
    const r = i % 2 === 0 ? outerR : innerR;
    const ang = (i * Math.PI) / 4 - Math.PI / 2;
    const x = cx + r * Math.cos(ang);
    const y = cy + r * Math.sin(ang);
    if (i === 0) ctx.moveTo(x, y);
    else ctx.lineTo(x, y);
  }
  ctx.closePath();
  ctx.fillStyle = color;
  ctx.fill();
  ctx.restore();
};

const drawProfilePuneFortress = (ctx, cx, bottomY) => {
  ctx.save();
  // Soft distant Pune hills behind fortress
  ctx.fillStyle = 'rgba(134, 162, 198, 0.28)';
  ctx.beginPath();
  ctx.moveTo(cx - 345, bottomY);
  ctx.quadraticCurveTo(cx - 220, bottomY - 125, cx - 90, bottomY - 58);
  ctx.quadraticCurveTo(cx + 20, bottomY - 115, cx + 165, bottomY - 65);
  ctx.quadraticCurveTo(cx + 260, bottomY - 120, cx + 345, bottomY - 30);
  ctx.lineTo(cx + 345, bottomY);
  ctx.closePath();
  ctx.fill();

  // Subtle foliage silhouettes on left and right
  ctx.fillStyle = '#1B386B';
  [
    [cx - 210, bottomY - 26, 26],
    [cx - 178, bottomY - 38, 32],
    [cx - 148, bottomY - 22, 22],
    [cx + 146, bottomY - 24, 24],
    [cx + 178, bottomY - 38, 32],
    [cx + 212, bottomY - 26, 26],
  ].forEach(([tx, ty, tr]) => {
    ctx.beginPath();
    ctx.arc(tx, ty, tr, 0, Math.PI * 2);
    ctx.fill();
  });

  // Shaniwar Wada / Pune fortress gate in crisp navy & white highlights
  const fortW = 248;
  const fortH = 92;
  const fx = cx - fortW / 2;
  const fy = bottomY - fortH;

  ctx.fillStyle = '#FFFFFF';
  ctx.strokeStyle = '#10244D';
  ctx.lineWidth = 2.5;
  ctx.fillRect(fx, fy + 16, fortW, fortH - 16);
  ctx.strokeRect(fx, fy + 16, fortW, fortH - 16);

  // Dark navy stone base & upper parapet
  ctx.fillStyle = '#10244D';
  ctx.fillRect(fx, fy + 10, fortW, 14);
  for (let i = 0; i < 11; i++) {
    ctx.fillRect(fx + 4 + i * 22.5, fy, 13, 10);
  }

  // Left & Right octagonal bastions
  [fx - 18, fx + fortW - 34].forEach((bx) => {
    ctx.fillStyle = '#F8FAFC';
    ctx.fillRect(bx, fy + 8, 52, fortH - 8);
    ctx.strokeRect(bx, fy + 8, 52, fortH - 8);
    ctx.fillStyle = '#10244D';
    ctx.fillRect(bx - 2, fy + 4, 56, 10);
    for (let j = 0; j < 4; j++) {
      ctx.fillRect(bx + 1 + j * 13.5, fy - 4, 8, 8);
    }
    // Vertical slit windows
    ctx.fillRect(bx + 14, fy + 26, 5, 16);
    ctx.fillRect(bx + 32, fy + 26, 5, 16);
  });

  // Central arched doorway
  ctx.beginPath();
  ctx.arc(cx, bottomY - 34, 24, Math.PI, 0);
  ctx.lineTo(cx + 24, bottomY);
  ctx.lineTo(cx - 24, bottomY);
  ctx.closePath();
  ctx.fillStyle = '#10244D';
  ctx.fill();

  // Flagpole + Indian Tricolor Flag at summit
  const poleX = cx;
  const poleTop = fy - 44;
  ctx.strokeStyle = '#64748B';
  ctx.lineWidth = 2.5;
  ctx.beginPath();
  ctx.moveTo(poleX, fy);
  ctx.lineTo(poleX, poleTop);
  ctx.stroke();

  const fw = 30;
  const fh = 18;
  ctx.fillStyle = '#FF9933';
  ctx.fillRect(poleX + 1, poleTop + 1, fw, fh / 3);
  ctx.fillStyle = '#FFFFFF';
  ctx.fillRect(poleX + 1, poleTop + 1 + fh / 3, fw, fh / 3);
  ctx.fillStyle = '#138808';
  ctx.fillRect(poleX + 1, poleTop + 1 + (fh * 2) / 3, fw, fh / 3);
  ctx.fillStyle = '#000080';
  ctx.beginPath();
  ctx.arc(poleX + 1 + fw / 2, poleTop + 1 + fh / 2, 2.2, 0, Math.PI * 2);
  ctx.fill();

  ctx.restore();
};

// ── 2. Enhanced Circular Profile Photo DP (1080×1080) ─────────────────────────
// Matches the uploaded circular reference: Deep Navy outer backdrop, pearl-white
// ring with "I AM ATTENDING", "GEF PUNE 2027", and "15–17 JAN 2027" + gold arc
// dividers & 4-point stars, lower navy/gold ribbon waves, Pune Shaniwar Wada
// fortress silhouette at bottom of inner portrait circle, and stacked official
// GEF medallion at bottom-center.
const renderSquareProfileDP = (ctx, W, H, data, logoImg, photoImg) => {
  const cx = W / 2;
  const cy = H / 2;
  const rOuter = 514;
  const rInner = 342;

  // 1. Rich Deep Navy radial backdrop
  const bgRad = ctx.createRadialGradient(cx, cy, 240, cx, cy, 740);
  bgRad.addColorStop(0, '#142C5E');
  bgRad.addColorStop(1, '#06122B');
  ctx.fillStyle = bgRad;
  ctx.fillRect(0, 0, W, H);

  // 2. Pearl-White Circular Ring
  const goldGrad = createGoldGradient(ctx, cx - rOuter, cy - rOuter, cx + rOuter, cy + rOuter);
  ctx.save();
  ctx.beginPath();
  ctx.arc(cx, cy, rOuter, 0, Math.PI * 2);
  ctx.fillStyle = '#F8FAFD';
  ctx.fill();
  ctx.clip();

  // Lower Deep Navy wave across bottom third of the white ring
  ctx.beginPath();
  ctx.moveTo(cx - rOuter, cy + 165);
  ctx.quadraticCurveTo(cx - 210, cy + 275, cx, cy + 375);
  ctx.quadraticCurveTo(cx + 210, cy + 275, cx + rOuter, cy + 165);
  ctx.lineTo(cx + rOuter, cy + rOuter);
  ctx.lineTo(cx - rOuter, cy + rOuter);
  ctx.closePath();
  const waveNavyGrad = ctx.createLinearGradient(cx, cy + 165, cx, cy + rOuter);
  waveNavyGrad.addColorStop(0, '#0D224D');
  waveNavyGrad.addColorStop(1, '#071430');
  ctx.fillStyle = waveNavyGrad;
  ctx.fill();

  // Sweeping Metallic Gold ribbons atop the navy wave
  const ribbonGold = ctx.createLinearGradient(cx - rOuter, cy + 160, cx + rOuter, cy + 360);
  ribbonGold.addColorStop(0, '#9E772C');
  ribbonGold.addColorStop(0.28, '#F1D693');
  ribbonGold.addColorStop(0.5, '#C9A45C');
  ribbonGold.addColorStop(0.75, '#F1D693');
  ribbonGold.addColorStop(1, '#9E772C');

  ctx.beginPath();
  ctx.moveTo(cx - rOuter, cy + 148);
  ctx.quadraticCurveTo(cx - 215, cy + 258, cx, cy + 360);
  ctx.quadraticCurveTo(cx + 215, cy + 258, cx + rOuter, cy + 148);
  ctx.quadraticCurveTo(cx + 225, cy + 295, cx, cy + 402);
  ctx.quadraticCurveTo(cx - 225, cy + 295, cx - rOuter, cy + 188);
  ctx.closePath();
  ctx.fillStyle = ribbonGold;
  ctx.fill();
  ctx.restore();

  // 3. Outer Metallic Gold Rim
  ctx.beginPath();
  ctx.arc(cx, cy, rOuter - 6, 0, Math.PI * 2);
  ctx.strokeStyle = goldGrad;
  ctx.lineWidth = 12;
  ctx.stroke();

  ctx.beginPath();
  ctx.arc(cx, cy, rOuter - 16, 0, Math.PI * 2);
  ctx.strokeStyle = 'rgba(241, 214, 147, 0.55)';
  ctx.lineWidth = 2;
  ctx.stroke();

  // 4. Curved Ring Typography (Deep Navy matching reference)
  const textRadius = (rOuter - 14 + rInner) / 2;

  // Top center arc: I AM ATTENDING (or OFFICIAL SPEAKER on /speaker)
  const topArcText = data.showCategoryBadge && data.categoryLabel ? `OFFICIAL ${data.categoryLabel.toUpperCase()}` : 'I AM ATTENDING';
  drawTextAlongArc(
    ctx,
    topArcText,
    cx,
    cy,
    textRadius,
    (-124 * Math.PI) / 180,
    (-56 * Math.PI) / 180,
    true,
    true,
    '800 50px "Plus Jakarta Sans", Inter, sans-serif',
    '#0A193B',
    3.2
  );

  drawTextAlongArc(
    ctx,
    'GEF PUNE 2027',
    cx,
    cy,
    textRadius,
    (150 * Math.PI) / 180,
    (210 * Math.PI) / 180,
    true,
    true,
    '800 42px "Plus Jakarta Sans", Inter, sans-serif',
    '#0A193B',
    2.0
  );

  drawTextAlongArc(
    ctx,
    '15 – 17 JAN 2027',
    cx,
    cy,
    textRadius,
    (-30 * Math.PI) / 180,
    (30 * Math.PI) / 180,
    true,
    true,
    '800 40px "Plus Jakarta Sans", Inter, sans-serif',
    '#0A193B',
    1.8
  );

  // Curved gold divider lines + 4-point gold stars on the white ring
  ctx.save();
  ctx.strokeStyle = COLORS.goldRich;
  ctx.lineWidth = 3;
  ctx.lineCap = 'round';
  [
    [-144, -131],
    [-49, -36],
  ].forEach(([a1, a2]) => {
    ctx.beginPath();
    ctx.arc(cx, cy, textRadius, (a1 * Math.PI) / 180, (a2 * Math.PI) / 180);
    ctx.stroke();
  });

  [-148, -32, 141, 39].forEach((deg) => {
    const rad = (deg * Math.PI) / 180;
    drawFourPointStar(
      ctx,
      cx + textRadius * Math.cos(rad),
      cy + textRadius * Math.sin(rad),
      13,
      4.8,
      COLORS.goldRich
    );
  });
  ctx.restore();

  // 5. Inner Portrait Circle + Pune Shaniwar Wada Silhouette Overlay at Bottom
  ctx.save();
  ctx.beginPath();
  ctx.arc(cx, cy, rInner, 0, Math.PI * 2);
  ctx.clip();

  if (photoImg && photoImg.width > 0) {
    drawCroppedPortrait(ctx, photoImg, cx, cy, rInner, data.crop);
  } else {
    const innerGrad = ctx.createRadialGradient(cx, cy - 80, 40, cx, cy, rInner);
    innerGrad.addColorStop(0, '#F5F9FF');
    innerGrad.addColorStop(1, '#D9E4F2');
    ctx.fillStyle = innerGrad;
    ctx.fillRect(cx - rInner, cy - rInner, rInner * 2, rInner * 2);

    ctx.fillStyle = 'rgba(130, 149, 178, 0.55)';
    ctx.beginPath();
    ctx.arc(cx, cy - rInner * 0.2, rInner * 0.25, 0, Math.PI * 2);
    ctx.fill();
    ctx.beginPath();
    ctx.arc(cx, cy + rInner * 0.65, rInner * 0.5, Math.PI, 0);
    ctx.fill();
  }

  // Pune Shaniwar Wada silhouette at bottom of portrait circle
  drawProfilePuneFortress(ctx, cx, cy + rInner - 2);
  ctx.restore();

  // Inner metallic Gold bevel ring
  ctx.beginPath();
  ctx.arc(cx, cy, rInner + 4, 0, Math.PI * 2);
  ctx.strokeStyle = goldGrad;
  ctx.lineWidth = 10;
  ctx.stroke();

  ctx.beginPath();
  ctx.arc(cx, cy, rInner - 1, 0, Math.PI * 2);
  ctx.strokeStyle = 'rgba(241, 214, 147, 0.7)';
  ctx.lineWidth = 2;
  ctx.stroke();

  // 6. Bottom-Center Official GEF Medallion (Globe Crest + GLOBAL ENTREPRENEURS FORUM wordmark)
  const medCy = cy + rInner + 64;
  const medR = 114;
  ctx.save();
  ctx.shadowColor = 'rgba(6, 18, 43, 0.35)';
  ctx.shadowBlur = 20;
  ctx.shadowOffsetY = 6;
  ctx.beginPath();
  ctx.arc(cx, medCy, medR, 0, Math.PI * 2);
  ctx.fillStyle = COLORS.white;
  ctx.fill();
  ctx.shadowColor = 'transparent';
  ctx.strokeStyle = goldGrad;
  ctx.lineWidth = 7;
  ctx.stroke();

  if (logoImg && logoImg.width > 0) {
    // Official Globe + CE crest from left 33.6% of gef-logo.jpg
    const crestSrcW = Math.round(logoImg.width * 0.336);
    const crestSrcH = logoImg.height;
    const crestH = 88;
    const crestW = crestH * (crestSrcW / crestSrcH);
    ctx.drawImage(logoImg, 0, 0, crestSrcW, crestSrcH, cx - crestW / 2, medCy - 92, crestW, crestH);

    // Official GLOBAL ENTREPRENEURS FORUM wordmark from right 36%..100% of gef-logo.jpg
    const wordSrcX = Math.round(logoImg.width * 0.355);
    const wordSrcW = logoImg.width - wordSrcX;
    const wordSrcH = logoImg.height;
    const wordW = 152;
    const wordH = wordW * (wordSrcH / wordSrcW);
    ctx.drawImage(logoImg, wordSrcX, 0, wordSrcW, wordSrcH, cx - wordW / 2, medCy + 6, wordW, wordH);
  }
  ctx.restore();
};

// ── 3. Reference-Matched Vertical 9:16 Story / Status Layout (1080 × 1920) ────
const renderVerticalStoryOrStatus = (ctx, W, H, data, logoImg, photoImg, qrImg, partnersImg, isWhatsAppStatus) => {
  drawWhiteExecutiveBackdrop(ctx, W, H, true);
  const topOffset = isWhatsAppStatus ? 92 : 52;

  // 1. Header Band
  if (logoImg && logoImg.width > 0) {
    const lh = 72;
    const lw = lh * (logoImg.width / logoImg.height);
    ctx.drawImage(logoImg, 44, topOffset, lw, lh);
  }

  ctx.save();
  ctx.textAlign = 'right';
  ctx.font = '800 36px "Plus Jakarta Sans", Inter, sans-serif';
  ctx.fillStyle = COLORS.navyPrimary;
  ctx.fillText('GEF PUNE 2027', W - 44, topOffset + 34);
  ctx.font = '700 22px Inter, sans-serif';
  ctx.fillStyle = COLORS.goldRich;
  ctx.fillText('#GEFPune2027', W - 44, topOffset + 66);

  ctx.strokeStyle = 'rgba(16, 29, 58, 0.14)';
  ctx.lineWidth = 2;
  ctx.beginPath();
  ctx.moveTo(44, topOffset + 90);
  ctx.lineTo(W - 44, topOffset + 90);
  ctx.stroke();
  ctx.restore();

  // 2. Hero Circular Portrait + Category Badge (omit badge on Delegate layout)
  const showBadge = Boolean(data.showCategoryBadge);
  const r = showBadge ? 228 : 234;
  const cy = topOffset + (showBadge ? 338 : 344);
  drawCircularPortraitWithArc(ctx, photoImg, W / 2, cy, r, data.crop, 9);
  if (showBadge) {
    drawCategoryBadge(ctx, data.categoryLabel, W / 2, cy + r + 14, 23, 32, 44);
  }

  // 3. Joining Headline + Participant Name + Optional Credentials
  ctx.save();
  ctx.textAlign = 'center';
  let ty = cy + r + (showBadge ? 78 : 58);
  ctx.font = '800 24px "Plus Jakarta Sans", Inter, sans-serif';
  ctx.fillStyle = COLORS.goldRich;
  ctx.fillText(
    showBadge ? 'SPEAKER AT GLOBAL ENTREPRENEURS FORUM' : 'JOINING AT GLOBAL ENTREPRENEURS FORUM',
    W / 2,
    ty
  );

  ty += 56;
  const displayName = (data.name || 'YOUR FULL NAME').toUpperCase();
  const nameSize = fitFontSize(ctx, displayName, W - 120, 800, '"Plus Jakarta Sans", Inter, sans-serif', 50, 28);
  ctx.font = `800 ${nameSize}px "Plus Jakarta Sans", Inter, sans-serif`;
  ctx.fillStyle = COLORS.navyPrimary;
  ctx.fillText(displayName, W / 2, ty);

  ty += 32;
  if (data.designation?.trim()) {
    ctx.font = '700 22px Inter, sans-serif';
    ctx.fillStyle = COLORS.goldRich;
    const lines = wrapLines(ctx, data.designation.trim(), W - 140, 2);
    lines.forEach((line) => {
      ctx.fillText(line, W / 2, ty);
      ty += 28;
    });
  }

  const orgLine = [(data.organisation || '').trim(), (data.country || '').trim()].filter(Boolean).join('  •  ');
  if (orgLine) {
    const orgSize = fitFontSize(ctx, orgLine, W - 140, 600, 'Inter, sans-serif', 20, 15);
    ctx.font = `600 ${orgSize}px Inter, sans-serif`;
    ctx.fillStyle = COLORS.textMuted;
    ctx.fillText(orgLine, W / 2, ty);
    ty += 24;
  }

  // Centered Gold horizontal flourish bar under participant block
  const barW = 280;
  ctx.fillStyle = createGoldGradient(ctx, W / 2 - barW / 2, ty + 6, W / 2 + barW / 2, ty + 6);
  drawRoundedRectPath(ctx, W / 2 - barW / 2, ty + 6, barW, 5, 2.5);
  ctx.fill();
  ctx.restore();

  // 4. Bottom stack anchor calculation
  const bottomLimit = isWhatsAppStatus ? H - 104 : H - 40;
  const footerStripH = 74;
  const statsGridH = 208;
  const themeBandH = 102;
  const partnersH = 148;

  const footerY = bottomLimit - footerStripH;
  const statsY = footerY - 10 - statsGridH;
  const themeBandY = statsY - themeBandH - 12;
  const partnersY = themeBandY - partnersH - 14;

  // 5. Central Executive Event Card (sized cleanly to eliminate dead space!)
  const cardX = 44;
  const cardW = W - 88;
  const cardTop = Math.max(ty + 26, topOffset + 818);
  const cardBottom = partnersY - 14;
  const cardH = Math.max(336, cardBottom - cardTop);

  ctx.save();
  ctx.shadowColor = 'rgba(16, 29, 58, 0.1)';
  ctx.shadowBlur = 24;
  ctx.shadowOffsetY = 8;
  drawRoundedRectPath(ctx, cardX, cardTop, cardW, cardH, 18);
  ctx.fillStyle = COLORS.white;
  ctx.fill();
  ctx.shadowColor = 'transparent';
  ctx.strokeStyle = 'rgba(201, 164, 92, 0.6)';
  ctx.lineWidth = 2;
  ctx.stroke();

  drawRoundedRectPath(ctx, cardX, cardTop, cardW, cardH, 18);
  ctx.clip();

  // Delicate Pune heritage silhouette watermark along bottom edge of card
  drawPuneHeritageWatermark(ctx, cardX, cardTop + cardH, cardW);

  // Dark Navy Header Ribbon inside Card
  ctx.fillStyle = createNavyGradient(ctx, cardX, cardTop, cardX + cardW, cardTop + 48);
  ctx.fillRect(cardX, cardTop, cardW, 48);
  ctx.textAlign = 'center';
  ctx.textBaseline = 'middle';
  ctx.font = '800 18.5px "Plus Jakarta Sans", Inter, sans-serif';
  ctx.fillStyle = COLORS.goldLight;
  ctx.fillText("BE PART OF INDIA'S LEADING ENTREPRENEURSHIP FORUM", W / 2, cardTop + 24);

  // Two-column Dates & Venue row with icons
  const infoRowY = cardTop + 72;
  const midX = W / 2;

  ctx.strokeStyle = 'rgba(201, 164, 92, 0.5)';
  ctx.lineWidth = 2;
  ctx.beginPath();
  ctx.moveTo(midX, infoRowY);
  ctx.lineTo(midX, infoRowY + 58);
  ctx.stroke();

  drawCalendarIcon(ctx, cardX + 78, infoRowY + 6, 42);
  ctx.textAlign = 'left';
  ctx.font = '800 24px "Plus Jakarta Sans", Inter, sans-serif';
  ctx.fillStyle = COLORS.navyPrimary;
  ctx.fillText('15–17', cardX + 138, infoRowY + 18);
  ctx.fillText('January 2027', cardX + 138, infoRowY + 46);

  drawPinIcon(ctx, midX + 58, infoRowY + 6, 42);
  ctx.font = '800 22px "Plus Jakarta Sans", Inter, sans-serif';
  ctx.fillStyle = COLORS.navyPrimary;
  ctx.fillText('The Orchid Hotel,', midX + 94, infoRowY + 18);
  ctx.fillText('Balewadi, Pune', midX + 94, infoRowY + 46);

  // 4 Executive Pillar / Action Pills
  const pillY = infoRowY + 78;
  const pillGap = 14;
  const pillW = (cardW - 64 - pillGap * 3) / 4;
  const pillH = 40;
  const startPillX = cardX + 32;

  ['CONNECT', 'CAPITAL', 'MARKET', 'GROW'].forEach((label, idx) => {
    const px = startPillX + idx * (pillW + pillGap);
    drawRoundedRectPath(ctx, px, pillY, pillW, pillH, 20);
    ctx.fillStyle = '#F5F7FB';
    ctx.fill();
    ctx.strokeStyle = 'rgba(16, 29, 58, 0.14)';
    ctx.lineWidth = 1.5;
    ctx.stroke();

    ctx.textAlign = 'center';
    ctx.font = '800 17px "Plus Jakarta Sans", Inter, sans-serif';
    ctx.fillStyle = COLORS.navyPrimary;
    ctx.fillText(label, px + pillW / 2, pillY + pillH / 2 + 1);
  });

  // Flanking gold divider + Global Platform Copy + Track Pills
  const platY = pillY + 66;
  ctx.textAlign = 'center';
  ctx.font = '800 20px "Plus Jakarta Sans", Inter, sans-serif';
  ctx.fillStyle = COLORS.goldRich;
  ctx.fillText('A GLOBAL PLATFORM FOR CHANGE', W / 2, platY);

  ctx.strokeStyle = 'rgba(201, 164, 92, 0.7)';
  ctx.lineWidth = 2;
  ctx.beginPath();
  ctx.moveTo(cardX + 64, platY);
  ctx.lineTo(W / 2 - 196, platY);
  ctx.moveTo(W / 2 + 196, platY);
  ctx.lineTo(cardX + cardW - 64, platY);
  ctx.stroke();

  ctx.font = '600 18px Inter, sans-serif';
  ctx.fillStyle = COLORS.navyPrimary;
  ctx.fillText('Powering Viksit Bharat 2047  •  International Delegations', W / 2, platY + 32);

  // 5 Conference Tracks pill row right above the Pune heritage silhouette (zero empty gap!)
  const trackPillY = platY + 54;
  if (trackPillY + 38 < cardTop + cardH - 18) {
    const tracks = ['AI Track', 'Defence Tech', 'Agri', 'Education', 'Startups'];
    const tGap = 10;
    const tW = (cardW - 64 - tGap * 4) / 5;
    const tH = 34;
    tracks.forEach((tLabel, idx) => {
      const txPos = cardX + 32 + idx * (tW + tGap);
      drawRoundedRectPath(ctx, txPos, trackPillY, tW, tH, 17);
      ctx.fillStyle = 'rgba(253, 249, 240, 0.92)';
      ctx.fill();
      ctx.strokeStyle = 'rgba(201, 164, 92, 0.65)';
      ctx.lineWidth = 1.25;
      ctx.stroke();

      ctx.font = '700 14.5px "Plus Jakarta Sans", Inter, sans-serif';
      ctx.fillStyle = COLORS.navyPrimary;
      ctx.fillText(tLabel, txPos + tW / 2, trackPillY + tH / 2 + 1);
    });
  }
  ctx.restore();

  // 6. Presenting Partner & Hosted By Card (large crisp logos)
  drawPartnersBanner(ctx, partnersImg, 44, partnersY, W - 88, partnersH);

  // 7. Theme Line + Official QR Code
  ctx.save();
  ctx.textAlign = 'center';
  const themeTextCenterX = (W - 180) / 2 + 22;
  ctx.font = 'italic 800 29px "Plus Jakarta Sans", Inter, sans-serif';
  ctx.fillStyle = COLORS.navyPrimary;
  ctx.fillText('From Rural Bharat to Global Markets', themeTextCenterX, themeBandY + 34);

  ctx.font = 'italic 700 25px "Plus Jakarta Sans", Inter, sans-serif';
  ctx.fillStyle = COLORS.goldRich;
  ctx.fillText('Connect. Capital. Market.', themeTextCenterX, themeBandY + 70);

  ctx.strokeStyle = 'rgba(201, 164, 92, 0.75)';
  ctx.lineWidth = 2;
  ctx.beginPath();
  ctx.moveTo(56, themeBandY + 70);
  ctx.lineTo(themeTextCenterX - 185, themeBandY + 70);
  ctx.moveTo(themeTextCenterX + 185, themeBandY + 70);
  ctx.lineTo(W - 190, themeBandY + 70);
  ctx.stroke();
  ctx.restore();

  drawQrCard(ctx, qrImg, W - 166, themeBandY - 8, 122);

  // 8. Rounded 3×2 Metallic Navy & Gold Stats Grid (matching reference!)
  const gridX = 44;
  const gridW = W - 88;
  const colW = gridW / 3;
  const rowH = statsGridH / 2;

  ctx.save();
  drawRoundedRectPath(ctx, gridX, statsY, gridW, statsGridH, 16);
  ctx.clip();

  STORY_STATS_ITEMS.forEach((item, idx) => {
    const col = idx % 3;
    const row = Math.floor(idx / 3);
    const sx = gridX + col * colW;
    const sy = statsY + row * rowH;

    ctx.fillStyle = item.isGold
      ? createGoldGradient(ctx, sx, sy, sx + colW, sy + rowH)
      : createNavyGradient(ctx, sx, sy, sx + colW, sy + rowH);
    ctx.fillRect(sx, sy, colW + 0.5, rowH + 0.5);

    ctx.textAlign = 'center';
    ctx.textBaseline = 'middle';
    ctx.fillStyle = item.isGold ? COLORS.navyDeep : COLORS.white;
    ctx.font = '800 35px "Plus Jakarta Sans", Inter, sans-serif';
    ctx.fillText(item.value, sx + colW / 2, sy + rowH * 0.37);

    ctx.font = '700 17px Inter, sans-serif';
    ctx.fillStyle = item.isGold ? COLORS.navyPrimary : 'rgba(255, 255, 255, 0.94)';
    ctx.fillText(item.label, sx + colW / 2, sy + rowH * 0.72);
  });

  // Clean subtle grid hairlines
  ctx.strokeStyle = 'rgba(255, 255, 255, 0.16)';
  ctx.lineWidth = 1.5;
  ctx.beginPath();
  ctx.moveTo(gridX, statsY + rowH);
  ctx.lineTo(gridX + gridW, statsY + rowH);
  ctx.moveTo(gridX + colW, statsY);
  ctx.lineTo(gridX + colW, statsY + statsGridH);
  ctx.moveTo(gridX + colW * 2, statsY);
  ctx.lineTo(gridX + colW * 2, statsY + statsGridH);
  ctx.stroke();
  ctx.restore();

  // 9. Bottom Dark Navy Footer Strip
  drawBottomSocialStrip(ctx, W, footerY, footerStripH, 0.96);

  if (isWhatsAppStatus) {
    ctx.fillStyle = COLORS.navyDeep;
    ctx.fillRect(0, bottomLimit, W, H - bottomLimit);
  }
};

// ── 4. LinkedIn Landscape Banner (1200 × 627) ─────────────────────────────────
const renderLinkedInLandscape = (ctx, W, H, data, logoImg, photoImg, qrImg, partnersImg) => {
  drawWhiteExecutiveBackdrop(ctx, W, H, false);

  const showBadge = Boolean(data.showCategoryBadge);
  const portraitCx = 198;
  const portraitCy = showBadge ? 224 : 238;
  const r = showBadge ? 146 : 154;
  drawCircularPortraitWithArc(ctx, photoImg, portraitCx, portraitCy, r, data.crop, 7);
  if (showBadge) {
    drawCategoryBadge(ctx, data.categoryLabel, portraitCx, portraitCy + r + 14, 16, 20, 32);
  }

  const rx = 402;
  const rightMaxW = W - rx - 150;

  if (logoImg && logoImg.width > 0) {
    const lh = 52;
    const lw = lh * (logoImg.width / logoImg.height);
    ctx.drawImage(logoImg, rx, 22, lw, lh);
  }

  ctx.save();
  ctx.textAlign = 'left';
  ctx.font = '800 26px "Plus Jakarta Sans", Inter, sans-serif';
  ctx.fillStyle = COLORS.navyPrimary;
  ctx.fillText('GEF PUNE 2027', rx + 188, 44);
  ctx.font = '700 14.5px Inter, sans-serif';
  ctx.fillStyle = COLORS.goldRich;
  ctx.fillText('15–17 JAN 2027  •  THE ORCHID HOTEL, BALEWADI, PUNE', rx + 188, 68);

  ctx.textAlign = 'right';
  ctx.font = '800 17px Inter, sans-serif';
  ctx.fillStyle = COLORS.navyPrimary;
  ctx.fillText('#GEFPune2027', W - 32, 44);

  ctx.strokeStyle = 'rgba(16, 29, 58, 0.12)';
  ctx.lineWidth = 1.5;
  ctx.beginPath();
  ctx.moveTo(rx, 86);
  ctx.lineTo(W - 32, 86);
  ctx.stroke();

  ctx.textAlign = 'left';
  ctx.font = '800 17.5px "Plus Jakarta Sans", Inter, sans-serif';
  ctx.fillStyle = COLORS.goldRich;
  ctx.fillText('JOIN ME AT GLOBAL ENTREPRENEURS FORUM  •  FROM RURAL BHARAT TO GLOBAL MARKETS', rx, 122);

  const displayName = (data.name || 'YOUR FULL NAME').toUpperCase();
  const nameSize = fitFontSize(ctx, displayName, rightMaxW, 800, '"Plus Jakarta Sans", Inter, sans-serif', 40, 24);
  ctx.font = `800 ${nameSize}px "Plus Jakarta Sans", Inter, sans-serif`;
  ctx.fillStyle = COLORS.navyPrimary;
  ctx.fillText(displayName, rx, 174);

  let ty = 208;
  if (data.designation?.trim()) {
    ctx.font = '700 20px Inter, sans-serif';
    ctx.fillStyle = COLORS.goldRich;
    const lines = wrapLines(ctx, data.designation.trim(), rightMaxW, 2);
    lines.forEach((line) => {
      ctx.fillText(line, rx, ty);
      ty += 24;
    });
  }

  const orgLine = [(data.organisation || '').trim(), (data.country || '').trim()].filter(Boolean).join('  •  ');
  if (orgLine) {
    const orgSize = fitFontSize(ctx, orgLine, rightMaxW, 600, 'Inter, sans-serif', 18, 14);
    ctx.font = `600 ${orgSize}px Inter, sans-serif`;
    ctx.fillStyle = COLORS.textMuted;
    ctx.fillText(orgLine, rx, ty + 2);
  }
  ctx.restore();

  // Larger Presenting Partner & Hosted By banner
  drawPartnersBanner(ctx, partnersImg, rx, 292, rightMaxW + 4, 124);
  drawQrCard(ctx, qrImg, W - 140, 296, 114);

  drawSixStatsRow(ctx, W, 440, 126, 0.92);
  drawBottomSocialStrip(ctx, W, 566, 61, 0.86);
};

export const renderDPToCanvas = async (canvas, formData, formatKey = 'instagram_post') => {
  if (!canvas) return null;
  const format = OUTPUT_FORMATS.find((f) => f.key === formatKey) || OUTPUT_FORMATS[0];
  const { width: W, height: H, layout } = format;

  canvas.width = W;
  canvas.height = H;
  const ctx = canvas.getContext('2d');

  const [logoImg, photoImg, qrImg, partnersImg] = await Promise.all([
    loadImage('/gef-logo.jpg'),
    loadImage(formData.photo),
    loadImage('/gef-qr.png'),
    loadImage('/gef-partners.png'),
  ]);

  if (document.fonts && document.fonts.ready) {
    await document.fonts.ready;
  }

  const categoryLabel =
    formData.category === 'Custom / Other'
      ? (formData.customCategory || '').trim() || 'Participant'
      : formData.category || 'Delegate';

  const showCategoryBadge = categoryLabel.toLowerCase() !== 'delegate';

  const renderData = {
    ...formData,
    categoryLabel,
    showCategoryBadge,
  };

  ctx.clearRect(0, 0, W, H);

  if (layout === 'square_profile') {
    renderSquareProfileDP(ctx, W, H, renderData, logoImg, photoImg);
  } else if (layout === 'square_post' || layout === 'linkedin_square') {
    renderSquarePosterLayout(ctx, W, H, renderData, logoImg, photoImg, qrImg, partnersImg);
  } else if (layout === 'vertical_story') {
    renderVerticalStoryOrStatus(ctx, W, H, renderData, logoImg, photoImg, qrImg, partnersImg, false);
  } else if (layout === 'vertical_status') {
    renderVerticalStoryOrStatus(ctx, W, H, renderData, logoImg, photoImg, qrImg, partnersImg, true);
  } else if (layout === 'linkedin_landscape') {
    renderLinkedInLandscape(ctx, W, H, renderData, logoImg, photoImg, qrImg, partnersImg);
  }

  return format;
};

export const exportDPBlob = async (formData, formatKey, mimeType = 'image/png') => {
  const offscreen = document.createElement('canvas');
  const format = await renderDPToCanvas(offscreen, formData, formatKey);
  return new Promise((resolve, reject) => {
    offscreen.toBlob(
      (blob) => {
        if (!blob) {
          reject(new Error('Failed to generate image blob'));
          return;
        }
        resolve({ blob, format });
      },
      mimeType,
      mimeType === 'image/jpeg' ? 0.95 : undefined
    );
  });
};
