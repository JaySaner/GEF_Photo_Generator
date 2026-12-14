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

// Row 1: Navy, Gold, Navy | Row 2: Gold, Navy, Gold
const STORY_STATS_ITEMS = [
  { value: '3,000+', label: 'Entrepreneurs', isGold: false },
  { value: '120+', label: 'Speakers', isGold: true },
  { value: '100+', label: 'Investors & VCs', isGold: false },
  { value: '50+', label: 'Partners', isGold: true },
  { value: '30+', label: 'Diplomats & Global Leaders', isGold: false },
  { value: '25+', label: 'Countries Represented', isGold: true },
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
  grad.addColorStop(0, '#E3C789');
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

  ctx.beginPath();
  ctx.moveTo(0, isVertical ? 195 : 155);
  ctx.quadraticCurveTo(isVertical ? 140 : 105, isVertical ? 198 : 156, isVertical ? 320 : 230, isVertical ? 152 : 122);
  ctx.quadraticCurveTo(isVertical ? 130 : 96, isVertical ? 184 : 144, 0, isVertical ? 172 : 136);
  ctx.closePath();
  ctx.fillStyle = topGrad;
  ctx.globalAlpha = 0.45;
  ctx.fill();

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

  const goldGrad = createGoldGradient(ctx, cx - r, cy - r, cx + r, cy + r);
  ctx.save();
  ctx.beginPath();
  ctx.arc(cx, cy, r + Math.max(14, r * 0.08), -Math.PI * 0.52, Math.PI * 0.78);
  ctx.strokeStyle = goldGrad;
  ctx.lineWidth = arcWidth;
  ctx.lineCap = 'round';
  ctx.stroke();

  ctx.beginPath();
  ctx.arc(cx, cy, r + Math.max(22, r * 0.125), Math.PI * 0.9, Math.PI * 1.42);
  ctx.strokeStyle = 'rgba(201, 164, 92, 0.45)';
  ctx.lineWidth = Math.max(3, arcWidth * 0.42);
  ctx.lineCap = 'round';
  ctx.stroke();
  ctx.restore();

  drawCroppedPortrait(ctx, photoImg, cx, cy, r, crop);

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
  const text = (label || 'SPEAKER').toUpperCase();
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

  ctx.fillStyle = createGoldGradient(ctx, 0, barY, W, barY);
  ctx.fillRect(0, barY, W, 2.5 * scale);

  const barCy = barY + barH / 2 + 1;
  const padX = Math.round(36 * scale);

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
      ctx.font = `800 ${Math.round(31 * scale)}px "Plus Jakarta Sans", Inter, sans-serif`;
      ctx.fillText(item.value, cx, statsY + statsH * 0.34);

      ctx.font = `700 ${Math.round(14 * scale)}px Inter, sans-serif`;
      ctx.fillStyle = labelColor;
      ctx.fillText(item.line1, cx, statsY + statsH * 0.62);
      ctx.fillText(item.line2, cx, statsY + statsH * 0.79);
    } else {
      ctx.fillStyle = valueColor;
      ctx.font = `800 ${Math.round(32 * scale)}px "Plus Jakarta Sans", Inter, sans-serif`;
      ctx.fillText(item.value, cx, statsY + statsH * 0.38);

      ctx.font = `700 ${Math.round(14.5 * scale)}px Inter, sans-serif`;
      ctx.fillStyle = labelColor;
      ctx.fillText(item.line1, cx, statsY + statsH * 0.70);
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

// Vector icons for Story/Status "CONNECTING THE ECOSYSTEM / CREATING OPPORTUNITIES"
const drawIconMedallion = (ctx, cx, cy, drawGlyph) => {
  ctx.save();
  ctx.beginPath();
  ctx.arc(cx, cy, 31, 0, Math.PI * 2);
  ctx.fillStyle = '#FFFFFF';
  ctx.fill();
  ctx.strokeStyle = 'rgba(201, 164, 92, 0.75)';
  ctx.lineWidth = 2;
  ctx.stroke();

  ctx.beginPath();
  ctx.arc(cx, cy, 26, 0, Math.PI * 2);
  ctx.fillStyle = '#F0F4FA';
  ctx.fill();
  ctx.restore();
  drawGlyph(ctx, cx, cy);
};

const drawPeopleIcon = (ctx, cx, cy) => {
  drawIconMedallion(ctx, cx, cy, () => {
    ctx.save();
    ctx.fillStyle = COLORS.navyPrimary;
    ctx.beginPath();
    ctx.arc(cx, cy - 8, 6.2, 0, Math.PI * 2);
    ctx.fill();
    ctx.beginPath();
    ctx.arc(cx, cy + 12, 11, Math.PI, 0);
    ctx.lineTo(cx + 11, cy + 15);
    ctx.lineTo(cx - 11, cy + 15);
    ctx.closePath();
    ctx.fill();

    [-14, 14].forEach((dx) => {
      ctx.beginPath();
      ctx.arc(cx + dx, cy - 4, 4.6, 0, Math.PI * 2);
      ctx.fill();
      ctx.beginPath();
      ctx.arc(cx + dx, cy + 12, 7.8, Math.PI, 0);
      ctx.lineTo(cx + dx + 7.8, cy + 14.5);
      ctx.lineTo(cx + dx - 7.8, cy + 14.5);
      ctx.closePath();
      ctx.fill();
    });
    ctx.restore();
  });
};

const drawPartnershipIcon = (ctx, cx, cy) => {
  drawIconMedallion(ctx, cx, cy, () => {
    ctx.save();
    ctx.strokeStyle = COLORS.navyPrimary;
    ctx.fillStyle = COLORS.navyPrimary;
    ctx.lineWidth = 2.6;
    ctx.lineCap = 'round';
    ctx.lineJoin = 'round';

    // Two interlocking handshake arms & clasped fingers
    ctx.beginPath();
    ctx.moveTo(cx - 19, cy - 3);
    ctx.lineTo(cx - 11, cy - 10);
    ctx.lineTo(cx + 1, cy - 2);
    ctx.lineTo(cx - 8, cy + 8);
    ctx.closePath();
    ctx.fill();

    ctx.beginPath();
    ctx.moveTo(cx + 19, cy - 3);
    ctx.lineTo(cx + 11, cy - 10);
    ctx.lineTo(cx - 1, cy - 2);
    ctx.lineTo(cx + 8, cy + 8);
    ctx.closePath();
    ctx.fillStyle = COLORS.goldRich;
    ctx.fill();

    // Clasp lines
    ctx.strokeStyle = '#FFFFFF';
    ctx.lineWidth = 1.8;
    [-4, 0, 4].forEach((offset) => {
      ctx.beginPath();
      ctx.moveTo(cx + offset - 2, cy + 1);
      ctx.lineTo(cx + offset + 2, cy + 6);
      ctx.stroke();
    });
    ctx.restore();
  });
};

const drawOpportunitiesChartIcon = (ctx, cx, cy) => {
  drawIconMedallion(ctx, cx, cy, () => {
    ctx.save();
    ctx.fillStyle = COLORS.navyPrimary;
    [
      { x: cx - 14, h: 9 },
      { x: cx - 5, h: 14 },
      { x: cx + 4, h: 19 },
      { x: cx + 13, h: 24 },
    ].forEach((b) => {
      ctx.fillRect(b.x - 2.8, cy + 15 - b.h, 5.6, b.h);
    });

    ctx.strokeStyle = COLORS.goldRich;
    ctx.lineWidth = 2.8;
    ctx.lineCap = 'round';
    ctx.beginPath();
    ctx.moveTo(cx - 16, cy - 2);
    ctx.quadraticCurveTo(cx, cy - 6, cx + 14, cy - 16);
    ctx.stroke();

    ctx.beginPath();
    ctx.moveTo(cx + 8, cy - 16);
    ctx.lineTo(cx + 15, cy - 17);
    ctx.lineTo(cx + 14, cy - 10);
    ctx.stroke();
    ctx.restore();
  });
};

const drawImpactGlobeIcon = (ctx, cx, cy) => {
  drawIconMedallion(ctx, cx, cy, () => {
    ctx.save();
    ctx.strokeStyle = COLORS.navyPrimary;
    ctx.lineWidth = 1.9;
    ctx.beginPath();
    ctx.arc(cx, cy - 4, 10.5, 0, Math.PI * 2);
    ctx.stroke();
    ctx.beginPath();
    ctx.moveTo(cx - 10.5, cy - 4);
    ctx.lineTo(cx + 10.5, cy - 4);
    ctx.moveTo(cx, cy - 14.5);
    ctx.lineTo(cx, cy + 6.5);
    ctx.stroke();
    ctx.beginPath();
    ctx.ellipse(cx, cy - 4, 5, 10.5, 0, 0, Math.PI * 2);
    ctx.stroke();

    ctx.fillStyle = COLORS.goldRich;
    ctx.beginPath();
    ctx.moveTo(cx - 18, cy + 4);
    ctx.quadraticCurveTo(cx - 15, cy + 16, cx - 2, cy + 16);
    ctx.lineTo(cx - 2, cy + 12);
    ctx.quadraticCurveTo(cx - 11, cy + 12, cx - 14, cy + 2);
    ctx.closePath();
    ctx.fill();

    ctx.beginPath();
    ctx.moveTo(cx + 18, cy + 4);
    ctx.quadraticCurveTo(cx + 15, cy + 16, cx + 2, cy + 16);
    ctx.lineTo(cx + 2, cy + 12);
    ctx.quadraticCurveTo(cx + 11, cy + 12, cx + 14, cy + 2);
    ctx.closePath();
    ctx.fill();
    ctx.restore();
  });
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

  // 2. Middle Split: Portrait Left + Highlighted I'M ATTENDING GLOBAL ENTREPRENEURS FORUM PUNE
  const showBadge = Boolean(data.showCategoryBadge);
  const cx = 278 * s;
  const cy = (showBadge ? 334 : 344) * s;
  const r = (showBadge ? 182 : 190) * s;
  drawCircularPortraitWithArc(ctx, photoImg, cx, cy, r, data.crop, 8 * s);
  if (showBadge) {
    drawCategoryBadge(ctx, data.categoryLabel, cx, cy + r + 14 * s, Math.round(18 * s), 22 * s, 36 * s);
  }

  const tx = 524 * s;
  const maxTextW = W - tx - 38 * s;
  ctx.save();
  ctx.textAlign = 'left';

  // Highlighted "I'M ATTENDING" pill/ribbon
  const badgeText = showBadge ? "I'M ATTENDING AS SPEAKER" : "I'M ATTENDING";
  ctx.font = `800 ${Math.round((showBadge ? 19 : 22) * s)}px "Plus Jakarta Sans", Inter, sans-serif`;
  const badgeW = ctx.measureText(badgeText).width + 30 * s;
  drawRoundedRectPath(ctx, tx, 146 * s, badgeW, 38 * s, 19 * s);
  ctx.fillStyle = createGoldGradient(ctx, tx, 146 * s, tx + badgeW, 184 * s);
  ctx.fill();

  ctx.fillStyle = COLORS.navyDeep;
  ctx.textBaseline = 'middle';
  ctx.fillText(badgeText, tx + 15 * s, 165 * s);
  ctx.textBaseline = 'alphabetic';

  // Bold Highlighted Event Headline (no "IN INDIA")
  ctx.font = `800 ${Math.round(39 * s)}px "Plus Jakarta Sans", Inter, sans-serif`;
  ctx.fillStyle = COLORS.navyPrimary;
  ctx.fillText('GLOBAL', tx, 232 * s);

  ctx.fillStyle = COLORS.goldRich;
  ctx.fillText('ENTREPRENEURS', tx, 282 * s);

  ctx.fillStyle = COLORS.navyPrimary;
  ctx.fillText('FORUM', tx, 332 * s);
  const forumW = ctx.measureText('FORUM ').width;
  ctx.fillStyle = COLORS.goldRich;
  ctx.fillText('PUNE', tx + forumW, 332 * s);

  ctx.fillStyle = createGoldGradient(ctx, tx, 360 * s, tx + 114 * s, 360 * s);
  ctx.fillRect(tx, 360 * s, 114 * s, 5 * s);

  const displayName = (data.name || 'YOUR FULL NAME').toUpperCase();
  const nameSize = fitFontSize(ctx, displayName, maxTextW, 800, '"Plus Jakarta Sans", Inter, sans-serif', Math.round(38 * s), Math.round(22 * s));
  ctx.font = `800 ${nameSize}px "Plus Jakarta Sans", Inter, sans-serif`;
  ctx.fillStyle = COLORS.navyPrimary;
  ctx.fillText(displayName, tx, 416 * s);

  let detailY = 452 * s;
  if (data.designation?.trim()) {
    ctx.font = `700 ${Math.round(21 * s)}px Inter, sans-serif`;
    ctx.fillStyle = COLORS.goldRich;
    const lines = wrapLines(ctx, data.designation.trim().toUpperCase(), maxTextW, 2);
    lines.forEach((line) => {
      ctx.fillText(line, tx, detailY);
      detailY += 26 * s;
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

  // 3. Presenting Partner & Hosted By Banner
  const partnersW = 842 * s;
  const partnersH = 152 * s;
  drawPartnersBanner(ctx, partnersImg, 34 * s, 594 * s, partnersW, partnersH);

  // 4. Two-Line Theme Band ("Connecting Entrepreneurs to the World of Possibilities" + "Connect. Capital. Market.")
  const taglineY = 772 * s;
  const taglineH = 98 * s;
  ctx.fillStyle = '#EEF3F8';
  ctx.fillRect(0, taglineY, W, taglineH);

  ctx.save();
  ctx.textAlign = 'center';
  ctx.textBaseline = 'middle';
  const textAreaCx = (W - 184 * s) / 2;
  ctx.font = `800 ${Math.round(24 * s)}px "Plus Jakarta Sans", Inter, sans-serif`;
  ctx.fillStyle = COLORS.navyPrimary;
  ctx.fillText('Connecting Entrepreneurs to the World of Possibilities', textAreaCx, taglineY + 34 * s);

  ctx.font = `700 ${Math.round(21 * s)}px "Plus Jakarta Sans", Inter, sans-serif`;
  ctx.fillStyle = COLORS.goldRich;
  ctx.fillText('Connect. Capital. Market.', textAreaCx, taglineY + 68 * s);
  ctx.restore();

  const qrSize = 148 * s;
  drawQrCard(ctx, qrImg, W - qrSize - 26 * s, 692 * s, qrSize);

  // 5. Reduced-Height 6 Official Statistics Bar (flush with footer)
  const statsY = 870 * s;
  const statsH = 122 * s;
  drawSixStatsRow(ctx, W, statsY, statsH, s * 0.94);

  // 6. Bottom Dark Navy Website & Social Strip
  drawBottomSocialStrip(ctx, W, statsY + statsH, H - (statsY + statsH), s);
};

// ── 2. Circular Profile Photo DP (1080×1080) — Clean (No Shaniwar Wada) ──────
const renderSquareProfileDP = (ctx, W, H, data, logoImg, photoImg) => {
  const cx = W / 2;
  const cy = H / 2;
  const rOuter = 514;
  const rInner = 342;

  const bgRad = ctx.createRadialGradient(cx, cy, 240, cx, cy, 740);
  bgRad.addColorStop(0, '#142C5E');
  bgRad.addColorStop(1, '#06122B');
  ctx.fillStyle = bgRad;
  ctx.fillRect(0, 0, W, H);

  const goldGrad = createGoldGradient(ctx, cx - rOuter, cy - rOuter, cx + rOuter, cy + rOuter);
  ctx.save();
  ctx.beginPath();
  ctx.arc(cx, cy, rOuter, 0, Math.PI * 2);
  ctx.fillStyle = '#F8FAFD';
  ctx.fill();
  ctx.clip();

  // Lower Deep Navy wave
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

  // Sweeping Metallic Gold ribbons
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

  const textRadius = (rOuter - 14 + rInner) / 2;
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

  // Pure Portrait inside inner circle (Shaniwar Wada removed)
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
    ctx.arc(cx, cy - rInner * 0.16, rInner * 0.25, 0, Math.PI * 2);
    ctx.fill();
    ctx.beginPath();
    ctx.arc(cx, cy + rInner * 0.68, rInner * 0.5, Math.PI, 0);
    ctx.fill();
  }
  ctx.restore();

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

  // Bottom-Center Official GEF Medallion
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
    const crestSrcW = Math.round(logoImg.width * 0.336);
    const crestSrcH = logoImg.height;
    const crestH = 88;
    const crestW = crestH * (crestSrcW / crestSrcH);
    ctx.drawImage(logoImg, 0, 0, crestSrcW, crestSrcH, cx - crestW / 2, medCy - 92, crestW, crestH);

    const wordSrcX = Math.round(logoImg.width * 0.355);
    const wordSrcW = logoImg.width - wordSrcX;
    const wordSrcH = logoImg.height;
    const wordW = 152;
    const wordH = wordW * (wordSrcH / wordSrcW);
    ctx.drawImage(logoImg, wordSrcX, 0, wordSrcW, wordSrcH, cx - wordW / 2, medCy + 6, wordW, wordH);
  }
  ctx.restore();
};

// ── 3. Vertical 9:16 Story & WhatsApp Status (1080 × 1920) ────────────────────
const renderVerticalStoryOrStatus = (ctx, W, H, data, logoImg, photoImg, qrImg, partnersImg, isWhatsAppStatus) => {
  drawWhiteExecutiveBackdrop(ctx, W, H, true);
  const topOffset = isWhatsAppStatus ? 82 : 44;

  // 1. Header Band
  if (logoImg && logoImg.width > 0) {
    const lh = 68;
    const lw = lh * (logoImg.width / logoImg.height);
    ctx.drawImage(logoImg, 44, topOffset, lw, lh);
  }

  ctx.save();
  ctx.textAlign = 'right';
  ctx.font = '800 35px "Plus Jakarta Sans", Inter, sans-serif';
  ctx.fillStyle = COLORS.navyPrimary;
  ctx.fillText('GEF PUNE 2027', W - 44, topOffset + 32);
  ctx.font = '700 21px Inter, sans-serif';
  ctx.fillStyle = COLORS.goldRich;
  ctx.fillText('#GEFPune2027', W - 44, topOffset + 64);

  ctx.strokeStyle = 'rgba(16, 29, 58, 0.14)';
  ctx.lineWidth = 2;
  ctx.beginPath();
  ctx.moveTo(44, topOffset + 86);
  ctx.lineTo(W - 44, topOffset + 86);
  ctx.stroke();
  ctx.restore();

  // 2. Hero Circular Portrait
  const showBadge = Boolean(data.showCategoryBadge);
  const r = showBadge ? 204 : 212;
  const cy = topOffset + (showBadge ? 308 : 314);
  drawCircularPortraitWithArc(ctx, photoImg, W / 2, cy, r, data.crop, 9);
  if (showBadge) {
    drawCategoryBadge(ctx, data.categoryLabel, W / 2, cy + r + 12, 22, 30, 42);
  }

  // 3. I'M ATTENDING -> New Line: GLOBAL ENTREPRENEURS FORUM PUNE -> Participant Details
  ctx.save();
  ctx.textAlign = 'center';
  let ty = cy + r + (showBadge ? 64 : 48);

  ctx.font = '800 26px "Plus Jakarta Sans", Inter, sans-serif';
  ctx.fillStyle = COLORS.goldRich;
  ctx.fillText(showBadge ? "I'M ATTENDING AS SPEAKER" : "I'M ATTENDING", W / 2, ty);

  ty += 38;
  ctx.font = '800 29px "Plus Jakarta Sans", Inter, sans-serif';
  ctx.fillStyle = COLORS.navyPrimary;
  ctx.fillText('GLOBAL ENTREPRENEURS FORUM PUNE', W / 2, ty);

  ty += 56;
  const displayName = (data.name || 'YOUR FULL NAME').toUpperCase();
  const nameSize = fitFontSize(ctx, displayName, W - 120, 800, '"Plus Jakarta Sans", Inter, sans-serif', 48, 26);
  ctx.font = `800 ${nameSize}px "Plus Jakarta Sans", Inter, sans-serif`;
  ctx.fillStyle = COLORS.navyPrimary;
  ctx.fillText(displayName, W / 2, ty);

  ty += 30;
  if (data.designation?.trim()) {
    ctx.font = '700 21px Inter, sans-serif';
    ctx.fillStyle = COLORS.goldRich;
    const lines = wrapLines(ctx, data.designation.trim(), W - 140, 2);
    lines.forEach((line) => {
      ctx.fillText(line, W / 2, ty);
      ty += 26;
    });
  }

  const orgLine = [(data.organisation || '').trim(), (data.country || '').trim()].filter(Boolean).join('  •  ');
  if (orgLine) {
    const orgSize = fitFontSize(ctx, orgLine, W - 140, 600, 'Inter, sans-serif', 19, 15);
    ctx.font = `600 ${orgSize}px Inter, sans-serif`;
    ctx.fillStyle = COLORS.textMuted;
    ctx.fillText(orgLine, W / 2, ty);
    ty += 20;
  }

  const barW = 260;
  ctx.fillStyle = createGoldGradient(ctx, W / 2 - barW / 2, ty + 4, W / 2 + barW / 2, ty + 4);
  drawRoundedRectPath(ctx, W / 2 - barW / 2, ty + 4, barW, 4.5, 2.25);
  ctx.fill();
  ctx.restore();

  // 4. Bottom stack coordinates
  const bottomLimit = isWhatsAppStatus ? H - 94 : H - 34;
  const footerStripH = 70;
  const statsGridH = 176;
  const themeBandH = 98;
  const partnersH = 122;

  const footerY = bottomLimit - footerStripH;
  const statsY = footerY - 8 - statsGridH;
  const themeBandY = statsY - themeBandH - 10;
  const partnersY = themeBandY - partnersH - 12;

  // 5. Central Executive Event Card (100% filled with zero vacant gaps)
  const cardX = 44;
  const cardW = W - 88;
  const cardTop = ty + 20;
  const cardBottom = partnersY - 12;
  const cardH = Math.max(460, cardBottom - cardTop);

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

  // Header Ribbon
  ctx.fillStyle = createNavyGradient(ctx, cardX, cardTop, cardX + cardW, cardTop + 44);
  ctx.fillRect(cardX, cardTop, cardW, 44);
  ctx.textAlign = 'center';
  ctx.textBaseline = 'middle';
  ctx.font = '700 20px "Plus Jakarta Sans", Inter, sans-serif';
  ctx.fillStyle = COLORS.goldLight;
  ctx.fillText("Be Part of India's Leading Entrepreneurship Forum", W / 2, cardTop + 22);

  // Two-column Dates & Venue banner
  const infoBoxY = cardTop + 56;
  const infoBoxH = 68;
  drawRoundedRectPath(ctx, cardX + 22, infoBoxY, cardW - 44, infoBoxH, 12);
  ctx.fillStyle = '#F5F8FC';
  ctx.fill();
  ctx.strokeStyle = 'rgba(16, 29, 58, 0.08)';
  ctx.lineWidth = 1.2;
  ctx.stroke();

  const midX = W / 2;
  ctx.strokeStyle = 'rgba(201, 164, 92, 0.55)';
  ctx.lineWidth = 2;
  ctx.beginPath();
  ctx.moveTo(midX, infoBoxY + 12);
  ctx.lineTo(midX, infoBoxY + infoBoxH - 12);
  ctx.stroke();

  drawCalendarIcon(ctx, cardX + 66, infoBoxY + 15, 38);
  ctx.textAlign = 'left';
  ctx.font = '800 22px "Plus Jakarta Sans", Inter, sans-serif';
  ctx.fillStyle = COLORS.navyPrimary;
  ctx.fillText('15–17 January 2027', cardX + 118, infoBoxY + 25);
  ctx.font = '600 14.5px Inter, sans-serif';
  ctx.fillStyle = COLORS.goldRich;
  ctx.fillText('3-Day Global Summit', cardX + 118, infoBoxY + 48);

  drawPinIcon(ctx, midX + 48, infoBoxY + 15, 38);
  ctx.font = '800 20px "Plus Jakarta Sans", Inter, sans-serif';
  ctx.fillStyle = COLORS.navyPrimary;
  ctx.fillText('The Orchid Hotel,', midX + 80, infoBoxY + 25);
  ctx.font = '600 15px Inter, sans-serif';
  ctx.fillStyle = COLORS.textMuted;
  ctx.fillText('Balewadi, Pune, India', midX + 80, infoBoxY + 48);

  // Agenda at a Glance (2 rows × 3 rich executive cards)
  const agendaY = infoBoxY + infoBoxH + 24;
  ctx.textAlign = 'center';
  ctx.font = '800 18px "Plus Jakarta Sans", Inter, sans-serif';
  ctx.fillStyle = COLORS.goldRich;
  ctx.fillText('AGENDA AT A GLANCE', W / 2, agendaY);

  ctx.strokeStyle = 'rgba(201, 164, 92, 0.65)';
  ctx.lineWidth = 1.8;
  ctx.beginPath();
  ctx.moveTo(cardX + 28, agendaY);
  ctx.lineTo(W / 2 - 126, agendaY);
  ctx.moveTo(W / 2 + 126, agendaY);
  ctx.lineTo(cardX + cardW - 28, agendaY);
  ctx.stroke();

  const agendaRows = [
    [
      { title: 'AI Track', sub: 'Enterprise & Global AI' },
      { title: 'Defence Tech', sub: 'Innovation & Strategy' },
      { title: 'Agri Entrepreneurship', sub: 'Rural Value & Trade' },
    ],
    [
      { title: 'Education', sub: 'Future-Ready Skills' },
      { title: 'Startup Ecosystem', sub: 'Scale & Capital' },
      { title: 'Consulate Interaction', sub: 'Global Delegations', highlight: true },
    ],
  ];
  const pillGapX = 12;
  const pillW = (cardW - 56 - pillGapX * 2) / 3;
  const pillH = 54;
  const row1Y = agendaY + 18;

  agendaRows.forEach((rowItems, rIdx) => {
    const py = row1Y + rIdx * (pillH + 10);
    rowItems.forEach((item, cIdx) => {
      const px = cardX + 28 + cIdx * (pillW + pillGapX);
      drawRoundedRectPath(ctx, px, py, pillW, pillH, 11);
      ctx.fillStyle = item.highlight ? '#FDF8EC' : '#F4F7FB';
      ctx.fill();
      ctx.strokeStyle = item.highlight ? 'rgba(201, 164, 92, 0.85)' : 'rgba(16, 29, 58, 0.14)';
      ctx.lineWidth = 1.5;
      ctx.stroke();

      // Crisp left accent strip inside track card
      drawRoundedRectPath(ctx, px, py, 6, pillH, 3);
      ctx.fillStyle = item.highlight ? COLORS.goldRich : COLORS.navyPrimary;
      ctx.fill();

      ctx.textAlign = 'center';
      ctx.font = '800 17px "Plus Jakarta Sans", Inter, sans-serif';
      ctx.fillStyle = COLORS.navyPrimary;
      ctx.fillText(item.title, px + pillW / 2 + 2, py + 20);

      ctx.font = '600 13px Inter, sans-serif';
      ctx.fillStyle = item.highlight ? COLORS.goldRich : COLORS.textMuted;
      ctx.fillText(item.sub, px + pillW / 2 + 2, py + 39);
    });
  });

  // Full-Height Connecting the Ecosystem Feature Panel (fills all remaining space down to card bottom)
  const ecoBoxTop = row1Y + pillH * 2 + 22;
  const ecoBoxBottom = cardTop + cardH - 18;
  const ecoBoxH = Math.max(200, ecoBoxBottom - ecoBoxTop);

  drawRoundedRectPath(ctx, cardX + 22, ecoBoxTop, cardW - 44, ecoBoxH, 14);
  const ecoGrad = ctx.createLinearGradient(cardX, ecoBoxTop, cardX, ecoBoxBottom);
  ecoGrad.addColorStop(0, '#FAFBFD');
  ecoGrad.addColorStop(1, '#FDF9F0');
  ctx.fillStyle = ecoGrad;
  ctx.fill();
  ctx.strokeStyle = 'rgba(201, 164, 92, 0.5)';
  ctx.lineWidth = 1.5;
  ctx.stroke();

  const ecoHeaderY = ecoBoxTop + Math.min(34, ecoBoxH * 0.16);
  ctx.textAlign = 'center';
  ctx.font = '800 24px "Plus Jakarta Sans", Inter, sans-serif';
  ctx.fillStyle = COLORS.goldRich;
  ctx.fillText('CONNECTING THE ECOSYSTEM', W / 2, ecoHeaderY);

  ctx.font = '800 28px "Plus Jakarta Sans", Inter, sans-serif';
  ctx.fillStyle = COLORS.navyPrimary;
  ctx.fillText('CREATING OPPORTUNITIES', W / 2, ecoHeaderY + 34);

  const iconRowY = ecoHeaderY + Math.max(82, (ecoBoxH - 110) * 0.45);
  const ecoCols = [
    { title: 'PEOPLE', sub1: 'Meaningful', sub2: 'Dialogue', drawIcon: drawPeopleIcon },
    { title: 'PARTNERSHIPS', sub1: 'Strategic', sub2: 'Collaboration', drawIcon: drawPartnershipIcon },
    { title: 'OPPORTUNITIES', sub1: 'New Markets', sub2: '& Investments', drawIcon: drawOpportunitiesChartIcon },
    { title: 'IMPACT', sub1: 'Sustainable', sub2: 'Economic Growth', drawIcon: drawImpactGlobeIcon },
  ];
  const ecoColW = (cardW - 56) / 4;

  ecoCols.forEach((col, idx) => {
    const colCx = cardX + 28 + ecoColW * idx + ecoColW / 2;
    col.drawIcon(ctx, colCx, iconRowY);

    ctx.textAlign = 'center';
    ctx.font = '800 16px "Plus Jakarta Sans", Inter, sans-serif';
    ctx.fillStyle = COLORS.navyPrimary;
    ctx.fillText(col.title, colCx, iconRowY + 50);

    ctx.font = '600 14px Inter, sans-serif';
    ctx.fillStyle = COLORS.textMuted;
    ctx.fillText(col.sub1, colCx, iconRowY + 71);
    ctx.fillText(col.sub2, colCx, iconRowY + 89);

    if (idx < ecoCols.length - 1) {
      const divX = cardX + 28 + ecoColW * (idx + 1);
      ctx.strokeStyle = 'rgba(16, 29, 58, 0.12)';
      ctx.lineWidth = 1.5;
      ctx.beginPath();
      ctx.moveTo(divX, iconRowY - 24);
      ctx.lineTo(divX, iconRowY + 90);
      ctx.stroke();
    }
  });
  ctx.restore();

  // 6. Presenting Partner & Hosted By Card
  drawPartnersBanner(ctx, partnersImg, 44, partnersY, W - 88, partnersH);

  // 7. Two-Line Theme Band ("Connecting Entrepreneurs to the World of Possibilities" + "Connect. Capital. Market.") + QR
  ctx.save();
  ctx.textAlign = 'center';
  const themeTextCenterX = (W - 178) / 2 + 20;
  ctx.font = '800 24px "Plus Jakarta Sans", Inter, sans-serif';
  ctx.fillStyle = COLORS.navyPrimary;
  ctx.fillText('Connecting Entrepreneurs to the World of Possibilities', themeTextCenterX, themeBandY + 30);

  ctx.font = 'italic 700 23px "Plus Jakarta Sans", Inter, sans-serif';
  ctx.fillStyle = COLORS.goldRich;
  ctx.fillText('Connect. Capital. Market.', themeTextCenterX, themeBandY + 66);

  ctx.strokeStyle = 'rgba(201, 164, 92, 0.75)';
  ctx.lineWidth = 2;
  ctx.beginPath();
  ctx.moveTo(56, themeBandY + 66);
  ctx.lineTo(themeTextCenterX - 178, themeBandY + 66);
  ctx.moveTo(themeTextCenterX + 178, themeBandY + 66);
  ctx.lineTo(W - 186, themeBandY + 66);
  ctx.stroke();
  ctx.restore();

  drawQrCard(ctx, qrImg, W - 162, themeBandY - 8, 118);

  // 8. Checkerboard 3×2 Navy & Gold Stats Grid (Row 1: Navy, Gold, Navy | Row 2: Gold, Navy, Gold)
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
    ctx.font = '800 32px "Plus Jakarta Sans", Inter, sans-serif';
    ctx.fillText(item.value, sx + colW / 2, sy + rowH * 0.36);

    ctx.font = '700 16px Inter, sans-serif';
    ctx.fillStyle = item.isGold ? COLORS.navyPrimary : 'rgba(255, 255, 255, 0.94)';
    ctx.fillText(item.label, sx + colW / 2, sy + rowH * 0.72);
  });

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
  const portraitCy = showBadge ? 220 : 234;
  const r = showBadge ? 144 : 152;
  drawCircularPortraitWithArc(ctx, photoImg, portraitCx, portraitCy, r, data.crop, 7);
  if (showBadge) {
    drawCategoryBadge(ctx, data.categoryLabel, portraitCx, portraitCy + r + 14, 16, 20, 32);
  }

  const rx = 402;
  const rightMaxW = W - rx - 150;

  if (logoImg && logoImg.width > 0) {
    const lh = 52;
    const lw = lh * (logoImg.width / logoImg.height);
    ctx.drawImage(logoImg, rx, 20, lw, lh);
  }

  ctx.save();
  ctx.textAlign = 'left';
  ctx.font = '800 26px "Plus Jakarta Sans", Inter, sans-serif';
  ctx.fillStyle = COLORS.navyPrimary;
  ctx.fillText('GEF PUNE 2027', rx + 188, 42);
  ctx.font = '700 14.5px Inter, sans-serif';
  ctx.fillStyle = COLORS.goldRich;
  ctx.fillText('15–17 JAN 2027  •  THE ORCHID HOTEL, BALEWADI, PUNE', rx + 188, 66);

  ctx.textAlign = 'right';
  ctx.font = '800 17px Inter, sans-serif';
  ctx.fillStyle = COLORS.navyPrimary;
  ctx.fillText('#GEFPune2027', W - 32, 42);

  ctx.strokeStyle = 'rgba(16, 29, 58, 0.12)';
  ctx.lineWidth = 1.5;
  ctx.beginPath();
  ctx.moveTo(rx, 82);
  ctx.lineTo(W - 32, 82);
  ctx.stroke();

  ctx.textAlign = 'left';
  const badgeText = showBadge ? "I'M ATTENDING AS SPEAKER  •  GLOBAL ENTREPRENEURS FORUM PUNE" : "I'M ATTENDING GLOBAL ENTREPRENEURS FORUM PUNE";
  const badgeSize = fitFontSize(ctx, badgeText, rightMaxW, 800, '"Plus Jakarta Sans", Inter, sans-serif', 18, 13);
  ctx.font = `800 ${badgeSize}px "Plus Jakarta Sans", Inter, sans-serif`;
  ctx.fillStyle = COLORS.goldRich;
  ctx.fillText(badgeText, rx, 114);

  ctx.font = '700 14px Inter, sans-serif';
  ctx.fillStyle = COLORS.textMuted;
  ctx.fillText('Connecting Entrepreneurs to the World of Possibilities  •  Connect. Capital. Market.', rx, 138);

  const displayName = (data.name || 'YOUR FULL NAME').toUpperCase();
  const nameSize = fitFontSize(ctx, displayName, rightMaxW, 800, '"Plus Jakarta Sans", Inter, sans-serif', 38, 22);
  ctx.font = `800 ${nameSize}px "Plus Jakarta Sans", Inter, sans-serif`;
  ctx.fillStyle = COLORS.navyPrimary;
  ctx.fillText(displayName, rx, 184);

  let ty = 216;
  if (data.designation?.trim()) {
    ctx.font = '700 19px Inter, sans-serif';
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

  drawPartnersBanner(ctx, partnersImg, rx, 298, rightMaxW + 4, 124);
  drawQrCard(ctx, qrImg, W - 140, 302, 114);

  drawSixStatsRow(ctx, W, 452, 114, 0.88);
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
