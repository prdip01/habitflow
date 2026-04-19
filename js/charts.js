/* ====================================================
   CHARTS — Pure Canvas 2D rendering
   ==================================================== */

const WEEK_COLORS = ['#4da3ff','#ff4d6d','#00e6c3','#ffcc00','#aa80ff'];
const WEEK_STROKE = ['#0073e6','#e60026','#00a68d','#ccaa00','#7b33ff'];

const Charts = {

  /* ------------------------------------------------
     LINE CHART — Daily consistency area chart
   ------------------------------------------------ */
  drawLine(canvas, dayTotals, maxHabits) {
    const ctx = canvas.getContext('2d');
    const W = canvas.offsetWidth || 600;
    const H = canvas.height ?? 110;
    canvas.width = W;
    canvas.height = H;

    ctx.clearRect(0, 0, W, H);

    if (!dayTotals || dayTotals.length === 0) return;

    const pad = { top: 12, right: 0, bottom: 18, left: 171 }; // 171 matches sticky columns width
    const h = H - pad.top - pad.bottom;
    const max = Math.max(maxHabits, ...dayTotals, 1);
    const n = dayTotals.length;
    
    const gridW = W - pad.left;
    const cellW = gridW / n;
    const xPos = i => pad.left + (i + 0.5) * cellW;
    const yPos = v => pad.top + h - (v / max) * h;

    // Gradient fill using vibrant blue
    const grad = ctx.createLinearGradient(0, pad.top, 0, pad.top + h);
    grad.addColorStop(0, 'rgba(77,163,255,.7)');  // #4da3ff with opacity
    grad.addColorStop(1, 'rgba(77,163,255,.05)');

    ctx.beginPath();
    ctx.moveTo(xPos(0), yPos(dayTotals[0]));
    for (let i = 1; i < n; i++) {
      const cp1x = xPos(i - 1) + (xPos(i) - xPos(i - 1)) / 2;
      ctx.bezierCurveTo(cp1x, yPos(dayTotals[i - 1]), cp1x, yPos(dayTotals[i]), xPos(i), yPos(dayTotals[i]));
    }
    ctx.lineTo(xPos(n - 1), pad.top + h);
    ctx.lineTo(xPos(0), pad.top + h);
    ctx.closePath();
    ctx.fillStyle = grad;
    ctx.fill();

    // Line
    ctx.beginPath();
    ctx.moveTo(xPos(0), yPos(dayTotals[0]));
    for (let i = 1; i < n; i++) {
      const cp1x = xPos(i - 1) + (xPos(i) - xPos(i - 1)) / 2;
      ctx.bezierCurveTo(cp1x, yPos(dayTotals[i - 1]), cp1x, yPos(dayTotals[i]), xPos(i), yPos(dayTotals[i]));
    }
    ctx.strokeStyle = '#0073e6'; // Vibrant dark blue line
    ctx.lineWidth = 2.5;
    ctx.stroke();

    // Dots for non-zero
    dayTotals.forEach((v, i) => {
      if (v > 0) {
        ctx.beginPath();
        ctx.arc(xPos(i), yPos(v), 3, 0, Math.PI * 2);
        ctx.fillStyle = '#0073e6';
        ctx.fill();
        ctx.strokeStyle = 'white';
        ctx.lineWidth = 1.5;
        ctx.stroke();
      }
    });

    // Y axis labels
    ctx.fillStyle = '#b0a8a0';
    ctx.font = '9px Inter, sans-serif';
    ctx.textAlign = 'right';
    [0, Math.round(max / 2), max].forEach(v => {
      ctx.fillText(v, pad.left - 4, yPos(v) + 3);
    });

    // X axis: show every 7th day
    ctx.textAlign = 'center';
    dayTotals.forEach((_, i) => {
      const day = i + 1;
      if (day === 1 || day % 7 === 0 || day === n) {
        ctx.fillText(day, xPos(i), H - 3);
      }
    });
  },

  /* ------------------------------------------------
     BAR CHART — Daily bars colored by week
   ------------------------------------------------ */
  drawBar(canvas, dayTotals, daysInMonth) {
    const ctx = canvas.getContext('2d');
    const W = canvas.offsetWidth || 600;
    const H = canvas.height ?? 120;
    canvas.width = W;
    canvas.height = H;

    ctx.clearRect(0, 0, W, H);

    if (!dayTotals || dayTotals.length === 0) return;

    const pad = { top: 8, right: 0, bottom: 20, left: 171 }; // 171 matches sticky columns width
    const h = H - pad.top - pad.bottom;
    const n = daysInMonth;
    const max = Math.max(...dayTotals, 1);
    
    // Grid alignment calculation
    const gridW = W - pad.left;
    const cellW = gridW / n;
    
    // Make bars a percentage of the dynamic cell width (or max ~15px)
    const barW = Math.max(2, Math.min(15, cellW * 0.7));

    dayTotals.forEach((v, i) => {
      const day = i + 1;
      const band = Cal.weekBand(day);
      
      const cx = pad.left + (i + 0.5) * cellW;
      const x = cx - barW / 2;
      
      const barH = (v / max) * h;
      const y = pad.top + h - barH;

      ctx.fillStyle = WEEK_COLORS[band - 1] ?? '#e0dbd5';
      ctx.beginPath();
      ctx.roundRect(x + .5, y, barW, barH, [2, 2, 0, 0]);
      ctx.fill();

      // Today marker
      if (Cal.isToday(new Date().getFullYear(), new Date().getMonth(), day)) {
        ctx.fillStyle = '#555';
        ctx.fillRect(cx, pad.top, 1, h);
      }
    });

    // Y labels
    ctx.fillStyle = '#b0a8a0';
    ctx.font = '8.5px Inter, sans-serif';
    ctx.textAlign = 'right';
    [0, Math.round(max / 2), max].forEach(v => {
      const y = pad.top + h - (v / max) * h;
      ctx.fillText(v, pad.left - 2, y + 3);
    });

    // X labels (week start days)
    ctx.textAlign = 'center';
    [1, 8, 15, 22, 29].forEach(day => {
      if (day <= daysInMonth) {
        const i = day - 1;
        const cx = pad.left + (i + 0.5) * cellW;
        ctx.fillStyle = '#b0a8a0';
        ctx.fillText(day, cx, H - 5);
      }
    });
  },

  /* ------------------------------------------------
     DONUT CHART — Single metric
   ------------------------------------------------ */
  drawDonut(canvas, pct, color, trackColor = '#f0ece8', showLabel = true) {
    const ctx = canvas.getContext('2d');
    const size = canvas.width;
    canvas.height = canvas.width;
    ctx.clearRect(0, 0, size, size);

    const cx = size / 2, cy = size / 2;
    const r = size / 2 - 5;
    const startAngle = -Math.PI / 2;
    const endAngle = startAngle + (pct / 100) * (Math.PI * 2);

    // Track
    ctx.beginPath();
    ctx.arc(cx, cy, r, 0, Math.PI * 2);
    ctx.strokeStyle = trackColor;
    ctx.lineWidth = 6;
    ctx.stroke();

    // Progress arc
    if (pct > 0) {
      ctx.beginPath();
      ctx.arc(cx, cy, r, startAngle, endAngle);
      ctx.strokeStyle = color;
      ctx.lineWidth = 6;
      ctx.lineCap = 'round';
      ctx.stroke();
    }

    // Label
    if (showLabel) {
      ctx.fillStyle = '#2a2826';
      ctx.font = `bold ${Math.max(9, size / 6)}px Inter, sans-serif`;
      ctx.textAlign = 'center';
      ctx.textBaseline = 'middle';
      ctx.fillText(Math.round(pct) + '%', cx, cy);
    }
  },

  /* ------------------------------------------------
     WEEK PILLS — 5 small donuts with labels
   ------------------------------------------------ */
  drawWeekPills(container, weekStats) {
    container.innerHTML = '';
    weekStats.forEach((ws, i) => {
      const div = document.createElement('div');
      div.className = 'week-pill';

      const canvas = document.createElement('canvas');
      canvas.width = 52;
      canvas.height = 52;
      Charts.drawDonut(canvas, ws.pct, WEEK_STROKE[i], '#f0ece8', true);

      const lbl = document.createElement('div');
      lbl.className = 'week-pill-label';
      lbl.textContent = `week ${i + 1}`;

      div.appendChild(canvas);
      div.appendChild(lbl);
      container.appendChild(div);
    });
  },
};
