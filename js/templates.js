/* ============================================================
   CelebFlyer – Template Definitions
   Each template: { id, name, category, draw(ctx,W,H), photoSlot, textSlots }
   photoSlot: { cx, cy, radius }
   textSlots: { name, message, date }  each has (x, y, font, color, align, maxWidth)
   ============================================================ */

// ── helpers ──────────────────────────────────────────────────

function wrapText(ctx, text, x, y, maxWidth, lineHeight) {
  if (!text) return;
  const words = text.split(' ');
  let line = '';
  for (let i = 0; i < words.length; i++) {
    const test = line + words[i] + ' ';
    if (ctx.measureText(test).width > maxWidth && i > 0) {
      ctx.fillText(line.trim(), x, y);
      line = words[i] + ' ';
      y += lineHeight;
    } else { line = test; }
  }
  ctx.fillText(line.trim(), x, y);
}

function drawStar5(ctx, cx, cy, r, color) {
  ctx.fillStyle = color;
  ctx.beginPath();
  for (let i = 0; i < 10; i++) {
    const radius = i % 2 === 0 ? r : r * 0.45;
    const angle = (Math.PI / 5) * i - Math.PI / 2;
    ctx[i === 0 ? 'moveTo' : 'lineTo'](cx + radius * Math.cos(angle), cy + radius * Math.sin(angle));
  }
  ctx.closePath();
  ctx.fill();
}

function drawBalloon(ctx, x, y, r, color) {
  // balloon body
  ctx.fillStyle = color;
  ctx.beginPath();
  ctx.arc(x, y, r, 0, Math.PI * 2);
  ctx.fill();
  // shine
  ctx.fillStyle = 'rgba(255,255,255,0.28)';
  ctx.beginPath();
  ctx.ellipse(x - r * 0.28, y - r * 0.28, r * 0.28, r * 0.2, -0.4, 0, Math.PI * 2);
  ctx.fill();
  // string
  ctx.strokeStyle = 'rgba(255,255,255,0.4)';
  ctx.lineWidth = 1;
  ctx.beginPath();
  ctx.moveTo(x, y + r);
  ctx.bezierCurveTo(x + 8, y + r + 18, x - 5, y + r + 36, x, y + r + 55);
  ctx.stroke();
}

function roundRect(ctx, x, y, w, h, r) {
  ctx.beginPath();
  ctx.moveTo(x + r, y);
  ctx.lineTo(x + w - r, y);
  ctx.quadraticCurveTo(x + w, y, x + w, y + r);
  ctx.lineTo(x + w, y + h - r);
  ctx.quadraticCurveTo(x + w, y + h, x + w - r, y + h);
  ctx.lineTo(x + r, y + h);
  ctx.quadraticCurveTo(x, y + h, x, y + h - r);
  ctx.lineTo(x, y + r);
  ctx.quadraticCurveTo(x, y, x + r, y);
  ctx.closePath();
}

function drawConfetti(ctx, W, H, seed) {
  const colors = ['#FF6B8A','#FFD700','#7C3AED','#10B981','#EC4899','#F59E0B'];
  for (let i = 0; i < 60; i++) {
    const px = ((seed * (i * 7 + 3)) % 1000) / 1000 * W;
    const py = ((seed * (i * 11 + 7)) % 1000) / 1000 * H;
    const size = 4 + (i % 5);
    const rot = (i * 37) % 360;
    ctx.save();
    ctx.translate(px, py);
    ctx.rotate((rot * Math.PI) / 180);
    ctx.fillStyle = colors[i % colors.length] + 'CC';
    if (i % 3 === 0) {
      ctx.fillRect(-size / 2, -size / 2, size, size / 2);
    } else {
      ctx.beginPath();
      ctx.arc(0, 0, size / 2, 0, Math.PI * 2);
      ctx.fill();
    }
    ctx.restore();
  }
}

// ── Template Registry ─────────────────────────────────────────

const Templates = {
  _builtIn: [],
  _custom: [],

  init() {
    this._builtIn = [

      // ─ TEMPLATE 1: Midnight Elegance ─────────────────────────
      {
        id: 'midnight-elegance',
        name: 'Midnight Elegance',
        category: 'Luxury',
        photoSlot: { cx: 300, cy: 295, radius: 112 },
        textSlots: {
          name:    { x: 300, y: 465, font: 'bold 34px "Playfair Display", Georgia, serif', color: '#FFD700', align: 'center', maxWidth: 480 },
          message: { x: 300, y: 515, font: '500 17px Outfit, sans-serif', color: '#E2E8F0', align: 'center', maxWidth: 480, lineHeight: 26 },
          date:    { x: 300, y: 635, font: '600 16px Outfit, sans-serif', color: '#FDE68A', align: 'center', maxWidth: 400 }
        },
        draw(ctx, W, H) {
          // Background
          const bg = ctx.createRadialGradient(W / 2, H * 0.35, 60, W / 2, H * 0.35, W);
          bg.addColorStop(0, '#1E0050');
          bg.addColorStop(0.6, '#0D002A');
          bg.addColorStop(1, '#05000F');
          ctx.fillStyle = bg;
          ctx.fillRect(0, 0, W, H);

          // Purple glow top
          const topGlow = ctx.createRadialGradient(W / 2, 0, 0, W / 2, 0, 350);
          topGlow.addColorStop(0, 'rgba(124,58,237,0.45)');
          topGlow.addColorStop(1, 'rgba(124,58,237,0)');
          ctx.fillStyle = topGlow;
          ctx.fillRect(0, 0, W, 350);

          // Gold outer border
          ctx.strokeStyle = 'rgba(255,215,0,0.7)';
          ctx.lineWidth = 3;
          roundRect(ctx, 12, 12, W - 24, H - 24, 12);
          ctx.stroke();

          // Gold inner border
          ctx.strokeStyle = 'rgba(255,215,0,0.25)';
          ctx.lineWidth = 1;
          roundRect(ctx, 22, 22, W - 44, H - 44, 8);
          ctx.stroke();

          // Stars
          const starPos = [[40,40],[160,25],[450,55],[560,90],[28,160],[574,180],[50,560],[560,600],[100,750],[520,730],[300,760]];
          starPos.forEach(([sx, sy]) => drawStar5(ctx, sx, sy, 4 + Math.random() * 2, '#FFD700'));

          // Balloons
          drawBalloon(ctx, 55, 185, 36, '#9B59B6');
          drawBalloon(ctx, 88, 152, 26, '#EC4899');
          drawBalloon(ctx, W - 55, 178, 33, '#F59E0B');
          drawBalloon(ctx, W - 88, 148, 28, '#10B981');

          // HAPPY BIRTHDAY title
          ctx.save();
          const tg = ctx.createLinearGradient(W / 2 - 160, 0, W / 2 + 160, 0);
          tg.addColorStop(0, '#FFD700'); tg.addColorStop(0.5, '#FFFBEB'); tg.addColorStop(1, '#FFD700');
          ctx.fillStyle = tg;
          ctx.font = 'bold 30px "Playfair Display", Georgia, serif';
          ctx.textAlign = 'center';
          ctx.letterSpacing = '3px';
          ctx.shadowColor = 'rgba(255,215,0,0.5)';
          ctx.shadowBlur = 16;
          ctx.fillText('HAPPY BIRTHDAY', W / 2, 78);
          ctx.restore();

          // Decorative line under title
          ctx.strokeStyle = 'rgba(255,215,0,0.5)';
          ctx.lineWidth = 1;
          ctx.beginPath(); ctx.moveTo(W / 2 - 110, 88); ctx.lineTo(W / 2 + 110, 88); ctx.stroke();
          drawStar5(ctx, W / 2 - 120, 78, 5, '#FFD700');
          drawStar5(ctx, W / 2 + 120, 78, 5, '#FFD700');

          // Outer dashed photo ring
          ctx.strokeStyle = 'rgba(255,215,0,0.3)';
          ctx.lineWidth = 1.5;
          ctx.setLineDash([6, 6]);
          ctx.beginPath(); ctx.arc(W / 2, 295, 138, 0, Math.PI * 2); ctx.stroke();
          ctx.setLineDash([]);

          // Photo ring (solid)
          const rg = ctx.createLinearGradient(W / 2 - 125, 160, W / 2 + 125, 420);
          rg.addColorStop(0, '#FFD700'); rg.addColorStop(0.5, '#FFFDE7'); rg.addColorStop(1, '#FFD700');
          ctx.strokeStyle = rg;
          ctx.lineWidth = 5;
          ctx.beginPath(); ctx.arc(W / 2, 295, 124, 0, Math.PI * 2); ctx.stroke();

          // Bottom gradient banner
          const bb = ctx.createLinearGradient(0, H - 280, 0, H);
          bb.addColorStop(0, 'rgba(80,0,160,0)');
          bb.addColorStop(0.4, 'rgba(35,0,80,0.85)');
          bb.addColorStop(1, 'rgba(15,0,40,0.98)');
          ctx.fillStyle = bb;
          ctx.fillRect(0, H - 280, W, 280);

          // Name & message underline
          ctx.strokeStyle = 'rgba(255,215,0,0.35)';
          ctx.lineWidth = 1;
          ctx.beginPath(); ctx.moveTo(80, 478); ctx.lineTo(520, 478); ctx.stroke();

          // Bottom flourish
          ctx.strokeStyle = 'rgba(255,215,0,0.4)';
          ctx.lineWidth = 1.5;
          ctx.beginPath(); ctx.moveTo(140, H - 40); ctx.lineTo(460, H - 40); ctx.stroke();
          drawStar5(ctx, 130, H - 40, 4, '#FFD700');
          drawStar5(ctx, 470, H - 40, 4, '#FFD700');
        }
      },

      // ─ TEMPLATE 2: Tropical Fiesta ───────────────────────────
      {
        id: 'tropical-fiesta',
        name: 'Tropical Fiesta',
        category: 'Fun & Bright',
        photoSlot: { cx: 300, cy: 285, radius: 110 },
        textSlots: {
          name:    { x: 300, y: 455, font: 'bold 34px Outfit, sans-serif', color: '#FFFFFF', align: 'center', maxWidth: 480 },
          message: { x: 300, y: 505, font: '500 17px Outfit, sans-serif', color: '#FDE68A', align: 'center', maxWidth: 480, lineHeight: 26 },
          date:    { x: 300, y: 630, font: '600 16px Outfit, sans-serif', color: '#FFFFFF', align: 'center', maxWidth: 400 }
        },
        draw(ctx, W, H) {
          // Gradient BG
          const bg = ctx.createLinearGradient(0, 0, W, H);
          bg.addColorStop(0, '#0D4F5C');
          bg.addColorStop(0.4, '#1A1060');
          bg.addColorStop(0.8, '#8B0060');
          bg.addColorStop(1, '#CC0040');
          ctx.fillStyle = bg;
          ctx.fillRect(0, 0, W, H);

          // Confetti
          drawConfetti(ctx, W, H, 0.6180339887);

          // Decorative circles
          ctx.fillStyle = 'rgba(255,215,0,0.06)';
          ctx.beginPath(); ctx.arc(W * 0.85, H * 0.12, 100, 0, Math.PI * 2); ctx.fill();
          ctx.fillStyle = 'rgba(255,107,138,0.08)';
          ctx.beginPath(); ctx.arc(W * 0.1, H * 0.7, 80, 0, Math.PI * 2); ctx.fill();

          // HAPPY BIRTHDAY
          ctx.save();
          ctx.font = 'bold 32px Outfit, sans-serif';
          ctx.textAlign = 'center';
          ctx.fillStyle = '#FFFFFF';
          ctx.shadowColor = 'rgba(255,107,138,0.8)';
          ctx.shadowBlur = 24;
          ctx.fillText('🎉 HAPPY BIRTHDAY 🎉', W / 2, 72);
          ctx.restore();

          // Photo ring – rose gold
          const rg = ctx.createLinearGradient(W / 2 - 120, 160, W / 2 + 120, 400);
          rg.addColorStop(0, '#F9A8D4'); rg.addColorStop(0.5, '#FBCFE8'); rg.addColorStop(1, '#F9A8D4');
          ctx.strokeStyle = rg;
          ctx.lineWidth = 5;
          ctx.beginPath(); ctx.arc(W / 2, 285, 122, 0, Math.PI * 2); ctx.stroke();

          // Outer ring
          ctx.strokeStyle = 'rgba(249,168,212,0.3)';
          ctx.lineWidth = 2;
          ctx.setLineDash([8, 8]);
          ctx.beginPath(); ctx.arc(W / 2, 285, 136, 0, Math.PI * 2); ctx.stroke();
          ctx.setLineDash([]);

          // Balloons – tropical colors
          drawBalloon(ctx, 50, 170, 34, '#FF6B8A');
          drawBalloon(ctx, 82, 140, 22, '#FFD700');
          drawBalloon(ctx, W - 50, 165, 30, '#10B981');
          drawBalloon(ctx, W - 82, 138, 24, '#7C3AED');

          // Bottom gradient overlay
          const bb = ctx.createLinearGradient(0, H - 290, 0, H);
          bb.addColorStop(0, 'rgba(139,0,96,0)');
          bb.addColorStop(0.3, 'rgba(139,0,96,0.88)');
          bb.addColorStop(1, 'rgba(60,0,40,0.97)');
          ctx.fillStyle = bb;
          ctx.fillRect(0, H - 290, W, 290);

          // Name separator
          const sep = ctx.createLinearGradient(80, 0, 520, 0);
          sep.addColorStop(0, 'rgba(249,168,212,0)');
          sep.addColorStop(0.5, 'rgba(249,168,212,0.6)');
          sep.addColorStop(1, 'rgba(249,168,212,0)');
          ctx.strokeStyle = sep;
          ctx.lineWidth = 1;
          ctx.beginPath(); ctx.moveTo(80, 472); ctx.lineTo(520, 472); ctx.stroke();

          // Bottom border
          ctx.strokeStyle = 'rgba(249,168,212,0.5)';
          ctx.lineWidth = 2;
          roundRect(ctx, 12, 12, W - 24, H - 24, 12);
          ctx.stroke();
        }
      },

      // ─ TEMPLATE 3: Royal Blue ────────────────────────────────
      {
        id: 'royal-blue',
        name: 'Royal Blue',
        category: 'Elegant',
        photoSlot: { cx: 300, cy: 290, radius: 110 },
        textSlots: {
          name:    { x: 300, y: 462, font: 'bold 34px "Playfair Display", Georgia, serif', color: '#BFDBFE', align: 'center', maxWidth: 480 },
          message: { x: 300, y: 512, font: '500 17px Outfit, sans-serif', color: '#E0F2FE', align: 'center', maxWidth: 480, lineHeight: 26 },
          date:    { x: 300, y: 632, font: '600 16px Outfit, sans-serif', color: '#93C5FD', align: 'center', maxWidth: 400 }
        },
        draw(ctx, W, H) {
          // Navy BG
          const bg = ctx.createRadialGradient(W / 2, H * 0.3, 0, W / 2, H * 0.4, W * 0.9);
          bg.addColorStop(0, '#0C1F4A');
          bg.addColorStop(0.5, '#071435');
          bg.addColorStop(1, '#030820');
          ctx.fillStyle = bg;
          ctx.fillRect(0, 0, W, H);

          // Blue glow top
          const glow = ctx.createRadialGradient(W / 2, 0, 0, W / 2, 0, 300);
          glow.addColorStop(0, 'rgba(59,130,246,0.4)');
          glow.addColorStop(1, 'rgba(59,130,246,0)');
          ctx.fillStyle = glow;
          ctx.fillRect(0, 0, W, 300);

          // Silver border
          const sb = ctx.createLinearGradient(0, 0, W, H);
          sb.addColorStop(0, 'rgba(191,219,254,0.6)');
          sb.addColorStop(0.5, 'rgba(255,255,255,0.3)');
          sb.addColorStop(1, 'rgba(147,197,253,0.6)');
          ctx.strokeStyle = sb;
          ctx.lineWidth = 3;
          roundRect(ctx, 12, 12, W - 24, H - 24, 12);
          ctx.stroke();

          // Stars
          const spos = [[35,35],[140,20],[470,48],[565,85],[25,140],[578,170],[48,570],[562,610],[95,740],[510,720]];
          spos.forEach(([sx, sy]) => drawStar5(ctx, sx, sy, 4, 'rgba(191,219,254,0.8)'));

          // Crown at top center
          ctx.fillStyle = '#60A5FA';
          ctx.font = 'bold 36px serif';
          ctx.textAlign = 'center';
          ctx.fillText('👑', W / 2, 60);

          // HAPPY BIRTHDAY
          ctx.save();
          const tg = ctx.createLinearGradient(W / 2 - 150, 0, W / 2 + 150, 0);
          tg.addColorStop(0, '#93C5FD'); tg.addColorStop(0.5, '#FFFFFF'); tg.addColorStop(1, '#93C5FD');
          ctx.fillStyle = tg;
          ctx.font = 'bold 28px "Playfair Display", Georgia, serif';
          ctx.textAlign = 'center';
          ctx.shadowColor = 'rgba(96,165,250,0.6)';
          ctx.shadowBlur = 20;
          ctx.fillText('HAPPY BIRTHDAY', W / 2, 88);
          ctx.restore();

          // Photo ring – silver-blue
          const pr = ctx.createLinearGradient(W / 2 - 120, 165, W / 2 + 120, 415);
          pr.addColorStop(0, '#93C5FD'); pr.addColorStop(0.5, '#DBEAFE'); pr.addColorStop(1, '#93C5FD');
          ctx.strokeStyle = pr;
          ctx.lineWidth = 5;
          ctx.beginPath(); ctx.arc(W / 2, 290, 122, 0, Math.PI * 2); ctx.stroke();

          // Dashed outer ring
          ctx.strokeStyle = 'rgba(147,197,253,0.3)';
          ctx.lineWidth = 1.5;
          ctx.setLineDash([6, 6]);
          ctx.beginPath(); ctx.arc(W / 2, 290, 136, 0, Math.PI * 2); ctx.stroke();
          ctx.setLineDash([]);

          // Balloons
          drawBalloon(ctx, 52, 175, 34, '#3B82F6');
          drawBalloon(ctx, 84, 145, 24, '#60A5FA');
          drawBalloon(ctx, W - 52, 170, 31, '#1D4ED8');
          drawBalloon(ctx, W - 84, 144, 24, '#93C5FD');

          // Bottom overlay
          const bb = ctx.createLinearGradient(0, H - 290, 0, H);
          bb.addColorStop(0, 'rgba(7,20,53,0)');
          bb.addColorStop(0.3, 'rgba(7,20,53,0.9)');
          bb.addColorStop(1, 'rgba(3,8,32,0.98)');
          ctx.fillStyle = bb;
          ctx.fillRect(0, H - 290, W, 290);

          // Separator
          const sep = ctx.createLinearGradient(80, 0, 520, 0);
          sep.addColorStop(0, 'rgba(147,197,253,0)');
          sep.addColorStop(0.5, 'rgba(147,197,253,0.5)');
          sep.addColorStop(1, 'rgba(147,197,253,0)');
          ctx.strokeStyle = sep;
          ctx.lineWidth = 1;
          ctx.beginPath(); ctx.moveTo(80, 475); ctx.lineTo(520, 475); ctx.stroke();

          // Bottom flourish
          ctx.fillStyle = '#60A5FA';
          ctx.font = '20px serif';
          ctx.textAlign = 'left';
          ctx.fillText('✦', 110, H - 36);
          ctx.textAlign = 'right';
          ctx.fillText('✦', W - 110, H - 36);
          ctx.textAlign = 'center';
          ctx.fillText('✦ ✦ ✦', W / 2, H - 36);
        }
      }
    ];

    // Load custom templates from localStorage
    this._custom = JSON.parse(localStorage.getItem('cf_custom_templates') || '[]');
  },

  getAll() {
    return [...this._builtIn, ...this._custom];
  },

  getById(id) {
    return this.getAll().find(t => t.id === id);
  },

  addCustom(tmpl) {
    this._custom.push(tmpl);
    localStorage.setItem('cf_custom_templates', JSON.stringify(this._custom));
  },

  removeCustom(id) {
    this._custom = this._custom.filter(t => t.id !== id);
    localStorage.setItem('cf_custom_templates', JSON.stringify(this._custom));
  },

  // Draw a template thumbnail onto a given canvas element
  drawThumbnail(canvas, templateId) {
    const tmpl = this.getById(templateId);
    if (!tmpl) return;
    const ctx = canvas.getContext('2d');
    if (tmpl.draw) {
      tmpl.draw(ctx, canvas.width, canvas.height);
    } else if (tmpl.imageDataUrl) {
      const img = new Image();
      img.onload = () => ctx.drawImage(img, 0, 0, canvas.width, canvas.height);
      img.src = tmpl.imageDataUrl;
    }
  }
};
