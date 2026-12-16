/* Kış gecesi açılışı: karlı şehir sokağı; kamera camdan geri geri eve girer.
   Solda şömine yanar, sağda koltukta adam oturur, kadın dizine uzanmış kitap okur.
   Sonra kamera şömineye yaklaşır, ateş ekranı kaplar. */
'use strict';

Intro.fireplace = function (ctx, W, H, bg, brand, end, isDone) {
  const cl = x => x < 0 ? 0 : x > 1 ? 1 : x;
  const ease = x => { x = cl(x); return x * x * (3 - 2 * x); };
  const inn = x => { x = cl(x); return x * x * x; };
  const lerp = (a, b, k) => a + (b - a) * k;
  const rnd = (a, b) => a + Math.random() * (b - a);

  const T = { pull: 1700, pullEnd: 4500, push: 7600, pushEnd: 9500, fire: 9000, cover: 9600, hold: 10300, end: 11100 };
  const u = W / 390;

  /* ---------- sokak katmanı ---------- */
  const G = H * .56;
  const buildings = [];
  for (let x = -W * .25; x < W * 1.25;) { const w = rnd(55, 115) * u, h = rnd(.16, .42) * H; buildings.push({ x, w, h, c: Math.random() < .5 ? '#17223B' : '#1C2946', win: Array.from({ length: 40 }, () => Math.random() < .45) }); x += w + rnd(2, 10) * u; }
  const lamps = [W * .12, W * .5, W * .88];
  const flakes = Array.from({ length: 280 }, () => ({ x: rnd(-W * .2, W * 1.2), y: rnd(-H, H), r: rnd(.8, 3.4) * u, vy: rnd(40, 120) * u, ph: rnd(0, 6), a: rnd(.55, .95) }));
  let last = 0;
  const street = (t, dt) => {
    const sky = ctx.createLinearGradient(0, 0, 0, G);
    sky.addColorStop(0, '#0A1222'); sky.addColorStop(1, '#2A3B5C');
    ctx.fillStyle = sky; ctx.fillRect(-W, -H, W * 3, G + H);
    for (const b of buildings) {
      ctx.fillStyle = b.c; ctx.fillRect(b.x, G - b.h, b.w, b.h);
      const cols = Math.max(2, Math.floor(b.w / (16 * u))), rows = Math.floor(b.h / (22 * u));
      for (let r = 0; r < rows; r++) for (let q = 0; q < cols; q++) {
        if (!b.win[(r * cols + q) % 40]) continue;
        const wx = b.x + 6 * u + q * (b.w - 12 * u) / cols, wy = G - b.h + 12 * u + r * 22 * u;
        ctx.fillStyle = 'rgba(255,205,120,.85)'; ctx.fillRect(wx, wy, 7 * u, 10 * u);
        ctx.fillStyle = 'rgba(255,255,255,.9)'; ctx.fillRect(wx - 1, wy + 10 * u, 9 * u, 2 * u);
      }
      ctx.fillStyle = '#F2F6FB'; ctx.beginPath(); ctx.ellipse(b.x + b.w / 2, G - b.h, b.w / 2 + 3, 6 * u, 0, Math.PI, 0); ctx.fill();
    }
    const gr = ctx.createLinearGradient(0, G, 0, H);
    gr.addColorStop(0, '#C9D5E6'); gr.addColorStop(1, '#E8EEF6');
    ctx.fillStyle = gr; ctx.fillRect(-W, G, W * 3, H * 2);
    ctx.strokeStyle = 'rgba(120,140,170,.35)'; ctx.lineWidth = 3 * u;
    [-.18, .18].forEach(o => { ctx.beginPath(); ctx.moveTo(W / 2 + o * W * .3, G); ctx.lineTo(W / 2 + o * W * 2.2, H * 1.2); ctx.stroke(); });
    for (const lx of lamps) {
      ctx.strokeStyle = '#0E1526'; ctx.lineWidth = 4 * u; ctx.beginPath(); ctx.moveTo(lx, G + 30 * u); ctx.lineTo(lx, G - 120 * u); ctx.stroke();
      const lg = ctx.createRadialGradient(lx, G - 122 * u, 2, lx, G - 122 * u, 90 * u);
      lg.addColorStop(0, 'rgba(255,220,160,.9)'); lg.addColorStop(.2, 'rgba(255,200,130,.35)'); lg.addColorStop(1, 'rgba(255,200,130,0)');
      ctx.fillStyle = lg; ctx.fillRect(lx - 90 * u, G - 212 * u, 180 * u, 180 * u);
      ctx.fillStyle = 'rgba(255,215,150,.10)'; ctx.beginPath(); ctx.moveTo(lx - 6 * u, G - 120 * u); ctx.lineTo(lx - 60 * u, G + 34 * u); ctx.lineTo(lx + 60 * u, G + 34 * u); ctx.lineTo(lx + 6 * u, G - 120 * u); ctx.fill();
      ctx.fillStyle = '#F2F6FB'; ctx.beginPath(); ctx.ellipse(lx, G + 30 * u, 26 * u, 7 * u, 0, Math.PI, 0); ctx.fill();
    }
    ctx.fillStyle = '#fff';
    for (const f of flakes) {
      f.ph += dt * 1.5; f.y += f.vy * dt; f.x += (Math.sin(f.ph) * 14 + 10) * u * dt;
      if (f.y > H * 1.1) { f.y = -H * .2; f.x = rnd(-W * .2, W * 1.2); }
      ctx.globalAlpha = f.a; ctx.beginPath(); ctx.arc(f.x, f.y, f.r, 0, 6.283); ctx.fill();
    }
    ctx.globalAlpha = 1;
  };

  /* ---------- ateş ---------- */
  const flames = (c, x, y, w, h, t, n) => {
    c.save(); c.globalCompositeOperation = 'lighter';
    const gl = c.createRadialGradient(x, y - h * .3, 2, x, y - h * .3, w * 1.3);
    gl.addColorStop(0, 'rgba(255,140,40,.45)'); gl.addColorStop(1, 'rgba(255,90,20,0)');
    c.fillStyle = gl; c.fillRect(x - w * 1.3, y - h * .3 - w * 1.3, w * 2.6, w * 2.6);
    n = n || 7;
    const layers = [['rgba(225,60,18,.55)', 1], ['rgba(250,145,40,.6)', .74], ['rgba(255,226,140,.75)', .45]];
    for (let i = 0; i < n; i++) {
      const k = i / (n - 1) - .5, fx = x + k * w * .82;
      const fh = h * (.55 + .45 * Math.abs(Math.sin(t / 170 + i * 1.7))) * (1 - Math.abs(k) * .9);
      const sway = Math.sin(t / 120 + i * 2.1) * w * .07;
      for (const [col, sc] of layers) {
        const fw = w * .14 * sc;
        c.fillStyle = col; c.beginPath(); c.moveTo(fx - fw, y);
        c.bezierCurveTo(fx - fw, y - fh * .5 * sc, fx + sway - fw * .3, y - fh * .8 * sc, fx + sway * 1.6, y - fh * sc);
        c.bezierCurveTo(fx + sway + fw * .3, y - fh * .8 * sc, fx + fw, y - fh * .5 * sc, fx + fw, y); c.fill();
      }
    }
    c.restore();
  };
  const embers = Array.from({ length: 30 }, () => ({ x: rnd(-.5, .5), p: Math.random(), sp: rnd(.25, .6), s: rnd(.6, 1.6) }));

  /* ---------- oda (s=1 koordinatlarında) ---------- */
  const gx0 = W * .07, gx1 = W * .93, gy0 = H * .09, gy1 = H * .55;
  const FX = W * .2, FY = H * .755;
  const seatY = H * .735;
  const SK = '#EDC1A0', SK2 = '#D9A584';
  const room = t => {
    const flick = .85 + .15 * Math.sin(t / 90) * Math.sin(t / 57);
    /* tavan, yan duvarlar, zemin */
    ctx.fillStyle = '#21140F'; ctx.beginPath(); ctx.moveTo(-W, -H); ctx.lineTo(W * 2, -H); ctx.lineTo(W * 2, 0); ctx.lineTo(gx1, gy0); ctx.lineTo(gx0, gy0); ctx.lineTo(-W, 0); ctx.closePath(); ctx.fill();
    ctx.fillStyle = '#21140F'; ctx.fillRect(-W, -H, W * 3, H);
    ctx.beginPath(); ctx.moveTo(0, 0); ctx.lineTo(W, 0); ctx.lineTo(gx1, gy0); ctx.lineTo(gx0, gy0); ctx.closePath(); ctx.fillStyle = '#2E1C15'; ctx.fill();
    ctx.strokeStyle = 'rgba(0,0,0,.35)'; ctx.lineWidth = 2;
    for (let i = 1; i < 5; i++) { const k = i / 5; ctx.beginPath(); ctx.moveTo(k * W, 0); ctx.lineTo(lerp(gx0, gx1, k), gy0); ctx.stroke(); }
    const wallL = ctx.createLinearGradient(0, 0, gx0, 0); wallL.addColorStop(0, '#6A3A24'); wallL.addColorStop(1, '#4A2A1E');
    ctx.fillStyle = wallL; ctx.beginPath(); ctx.moveTo(-W, -H); ctx.lineTo(0, 0); ctx.lineTo(gx0, gy0); ctx.lineTo(gx0, gy1); ctx.lineTo(0, H); ctx.lineTo(-W, H * 2); ctx.closePath(); ctx.fill();
    ctx.fillStyle = '#3E241A'; ctx.beginPath(); ctx.moveTo(W * 2, -H); ctx.lineTo(W, 0); ctx.lineTo(gx1, gy0); ctx.lineTo(gx1, gy1); ctx.lineTo(W, H); ctx.lineTo(W * 2, H * 2); ctx.closePath(); ctx.fill();
    const fl = ctx.createLinearGradient(0, gy1, 0, H); fl.addColorStop(0, '#4A2C1C'); fl.addColorStop(1, '#6E4128');
    ctx.fillStyle = fl; ctx.beginPath(); ctx.moveTo(gx0, gy1); ctx.lineTo(gx1, gy1); ctx.lineTo(W * 2, H * 2); ctx.lineTo(-W, H * 2); ctx.closePath(); ctx.fill();
    ctx.strokeStyle = 'rgba(0,0,0,.25)'; ctx.lineWidth = 1.5;
    for (let i = -6; i <= 12; i++) { const k = i / 6; ctx.beginPath(); ctx.moveTo(lerp(gx0, gx1, k), gy1); ctx.lineTo(lerp(-W * .2, W * 1.2, k), H); ctx.stroke(); }
    /* halı */
    ctx.fillStyle = '#7A1E36'; ctx.beginPath(); ctx.ellipse(W * .55, H * .86, W * .42, H * .06, 0, 0, 6.283); ctx.fill();
    ctx.strokeStyle = '#C99A6B'; ctx.lineWidth = 2; ctx.beginPath(); ctx.ellipse(W * .55, H * .86, W * .38, H * .05, 0, 0, 6.283); ctx.stroke();
    /* cam duvar: hafif yansıma, doğramalar, pervazda kar */
    ctx.fillStyle = 'rgba(180,205,240,.07)'; ctx.fillRect(gx0, gy0, gx1 - gx0, gy1 - gy0);
    ctx.save(); ctx.beginPath(); ctx.rect(gx0, gy0, gx1 - gx0, gy1 - gy0); ctx.clip();
    ctx.fillStyle = 'rgba(255,255,255,.05)';
    for (let i = 0; i < 3; i++) { const x = gx0 + (i * .33 + .1) * (gx1 - gx0); ctx.beginPath(); ctx.moveTo(x, gy0); ctx.lineTo(x + 40 * u, gy0); ctx.lineTo(x - 60 * u, gy1); ctx.lineTo(x - 100 * u, gy1); ctx.fill(); }
    ctx.restore();
    ctx.fillStyle = '#1B110C';
    ctx.fillRect(gx0 - 4, gy0 - 4, gx1 - gx0 + 8, 8); ctx.fillRect(gx0 - 4, gy1 - 5, gx1 - gx0 + 8, 10);
    ctx.fillRect(gx0 - 4, gy0, 8, gy1 - gy0); ctx.fillRect(gx1 - 4, gy0, 8, gy1 - gy0);
    for (let i = 1; i < 4; i++) ctx.fillRect(lerp(gx0, gx1, i / 4) - 3, gy0, 6, gy1 - gy0);
    ctx.fillRect(gx0, gy0 + (gy1 - gy0) * .38 - 3, gx1 - gx0, 6);
    ctx.fillStyle = 'rgba(245,249,255,.9)';
    for (let i = 0; i < 4; i++) { const a = lerp(gx0, gx1, i / 4) + 4, b = lerp(gx0, gx1, (i + 1) / 4) - 4; ctx.beginPath(); ctx.moveTo(a, gy1 - 5); ctx.quadraticCurveTo(a + 4, gy1 - 16 * u, a + 18 * u, gy1 - 5); ctx.lineTo(a, gy1 - 5); ctx.fill(); ctx.beginPath(); ctx.moveTo(b, gy1 - 5); ctx.quadraticCurveTo(b - 4, gy1 - 13 * u, b - 15 * u, gy1 - 5); ctx.fill(); }

    /* şömine */
    const x0 = W * .02, x1 = W * .38, top = H * .49, bot = H * .8;
    ctx.fillStyle = '#151110'; ctx.fillRect(FX - 11 * u, -H, 22 * u, top + H); ctx.fillStyle = 'rgba(255,255,255,.08)'; ctx.fillRect(FX - 7 * u, -H, 4 * u, top + H);
    ctx.fillStyle = '#6E5040'; ctx.fillRect(x0, top, x1 - x0, bot - top);
    ctx.strokeStyle = 'rgba(30,18,12,.35)'; ctx.lineWidth = 1.5;
    for (let r = 0; r < 9; r++) { const y = top + 8 + r * (bot - top) / 9; ctx.beginPath(); ctx.moveTo(x0, y); ctx.lineTo(x1, y); ctx.stroke(); for (let q = 0; q < 6; q++) { const x = x0 + ((q + (r % 2) * .5) / 6) * (x1 - x0); ctx.beginPath(); ctx.moveTo(x, y); ctx.lineTo(x, y + (bot - top) / 9); ctx.stroke(); } }
    ctx.fillStyle = '#3A2318'; ctx.fillRect(x0 - 8 * u, top - 10 * u, x1 - x0 + 16 * u, 12 * u);
    /* raf üstünde mumlar */
    [[W * .08, 22], [W * .12, 15]].forEach(([cx2, hh]) => { ctx.fillStyle = '#F4EBDD'; ctx.fillRect(cx2, top - 10 * u - hh * u, 8 * u, hh * u); ctx.fillStyle = `rgba(255,200,90,${.8 * flick})`; ctx.beginPath(); ctx.ellipse(cx2 + 4 * u, top - 14 * u - hh * u, 2.5 * u, 5 * u, 0, 0, 6.283); ctx.fill(); });
    ctx.fillStyle = '#8E1B3A'; ctx.fillRect(W * .25, top - 30 * u, 26 * u, 20 * u); ctx.fillStyle = '#D8C7A8'; ctx.fillRect(W * .255, top - 27 * u, 20 * u, 14 * u);
    /* ateş yuvası */
    const ax0 = W * .07, ax1 = W * .33, ay0 = H * .6;
    ctx.fillStyle = '#120906'; ctx.beginPath(); ctx.moveTo(ax0, bot); ctx.lineTo(ax0, ay0 + 20 * u); ctx.quadraticCurveTo((ax0 + ax1) / 2, ay0 - 14 * u, ax1, ay0 + 20 * u); ctx.lineTo(ax1, bot); ctx.closePath(); ctx.fill();
    ctx.fillStyle = '#4A2A18'; ctx.save(); ctx.translate(FX, FY + 4 * u); ctx.rotate(.12); ctx.fillRect(-36 * u, -6 * u, 72 * u, 12 * u); ctx.rotate(-.26); ctx.fillRect(-34 * u, -4 * u, 68 * u, 11 * u); ctx.restore();
    flames(ctx, FX, FY, 62 * u, 78 * u * flick, t, 7);
    ctx.save(); ctx.globalCompositeOperation = 'lighter';
    for (const e of embers) { e.p = (e.p + e.sp * .016) % 1; ctx.fillStyle = `rgba(255,170,60,${(1 - e.p) * .8})`; ctx.fillRect(FX + e.x * 50 * u + Math.sin(e.p * 9) * 6 * u, FY - e.p * 90 * u, e.s * u, e.s * u); }
    ctx.restore();
    ctx.fillStyle = '#2B1A12'; ctx.fillRect(x0 - 4 * u, bot, x1 - x0 + 8 * u, 8 * u);

    /* koltuk */
    const cx0 = W * .41, cx1 = W * .995, backY = H * .64, frontY = seatY + 50 * u;
    ctx.fillStyle = 'rgba(0,0,0,.3)'; ctx.beginPath(); ctx.ellipse((cx0 + cx1) / 2, frontY + 6 * u, (cx1 - cx0) * .52, 8 * u, 0, 0, 6.283); ctx.fill();
    const cg = ctx.createLinearGradient(0, backY, 0, frontY); cg.addColorStop(0, '#8E2440'); cg.addColorStop(1, '#5E1328');
    ctx.fillStyle = cg;
    ctx.beginPath(); ctx.moveTo(cx0 + 10 * u, backY + 6 * u); ctx.quadraticCurveTo((cx0 + cx1) / 2, backY - 8 * u, cx1 - 10 * u, backY + 6 * u); ctx.lineTo(cx1 - 10 * u, seatY); ctx.lineTo(cx0 + 10 * u, seatY); ctx.closePath(); ctx.fill();
    ctx.fillStyle = '#7A1E36'; ctx.fillRect(cx0 + 6 * u, seatY - 4 * u, cx1 - cx0 - 12 * u, frontY - seatY);
    ctx.fillStyle = 'rgba(255,255,255,.07)'; ctx.fillRect(cx0 + 6 * u, seatY - 4 * u, cx1 - cx0 - 12 * u, 5 * u);
    [cx0, cx1 - 22 * u].forEach(ax => { ctx.fillStyle = '#6A1830'; ctx.beginPath(); ctx.roundRect ? ctx.roundRect(ax, seatY - 26 * u, 22 * u, frontY - seatY + 26 * u, 9 * u) : ctx.rect(ax, seatY - 26 * u, 22 * u, frontY - seatY + 26 * u); ctx.fill(); });
    ctx.fillStyle = '#2B1A12'; [cx0 + 6 * u, cx1 - 12 * u].forEach(x => ctx.fillRect(x, frontY, 6 * u, 8 * u));

    /* adam: koltuğun sağında oturuyor */
    const mx = W * .86, hipY = seatY - 2 * u, PANT = '#2A2A36', SW = '#2F4A3A';
    ctx.lineCap = 'round'; ctx.lineJoin = 'round';
    /* sol kolu koltuğun arkalığında */
    ctx.strokeStyle = SW; ctx.lineWidth = 11 * u;
    ctx.beginPath(); ctx.moveTo(mx - 22 * u, hipY - 52 * u); ctx.lineTo(mx - 46 * u, hipY - 70 * u); ctx.lineTo(mx - 80 * u, hipY - 74 * u); ctx.stroke();
    ctx.fillStyle = SK2; ctx.beginPath(); ctx.arc(mx - 84 * u, hipY - 74 * u, 5 * u, 0, 6.283); ctx.fill();
    /* bacaklar: kucak öne doğru, dizler ve inen baldırlar */
    ctx.fillStyle = '#23232E'; ctx.fillRect(mx - 20 * u, hipY + 12 * u, 15 * u, frontY - hipY + 2 * u); ctx.fillRect(mx + 5 * u, hipY + 12 * u, 15 * u, frontY - hipY + 2 * u);
    ctx.fillStyle = '#1A1210'; ctx.fillRect(mx - 22 * u, frontY + 12 * u, 19 * u, 7 * u); ctx.fillRect(mx + 3 * u, frontY + 12 * u, 19 * u, 7 * u);
    ctx.fillStyle = SW; ctx.beginPath(); ctx.moveTo(mx - 22 * u, hipY - 2 * u); ctx.lineTo(mx - 26 * u, hipY - 56 * u); ctx.quadraticCurveTo(mx, hipY - 66 * u, mx + 26 * u, hipY - 56 * u); ctx.lineTo(mx + 22 * u, hipY - 2 * u); ctx.closePath(); ctx.fill();
    ctx.strokeStyle = 'rgba(255,255,255,.08)'; ctx.lineWidth = 1; for (let i = 0; i < 6; i++) { ctx.beginPath(); ctx.moveTo(mx - 18 * u + i * 7 * u, hipY - 54 * u); ctx.lineTo(mx - 18 * u + i * 7 * u, hipY - 6 * u); ctx.stroke(); }
    ctx.fillStyle = PANT; ctx.beginPath(); ctx.roundRect ? ctx.roundRect(mx - 25 * u, hipY - 6 * u, 50 * u, 24 * u, 10 * u) : ctx.rect(mx - 25 * u, hipY - 6 * u, 50 * u, 24 * u); ctx.fill();
    ctx.fillStyle = 'rgba(255,255,255,.08)'; ctx.fillRect(mx - 21 * u, hipY - 5 * u, 42 * u, 4 * u);
    ctx.fillStyle = '#1E1E28'; ctx.fillRect(mx - 1 * u, hipY - 2 * u, 2 * u, 18 * u);
    ctx.fillStyle = SK2; ctx.fillRect(mx - 5 * u, hipY - 68 * u, 10 * u, 10 * u);
    ctx.beginPath(); ctx.arc(mx, hipY - 79 * u, 13.5 * u, 0, 6.283); ctx.fill();
    ctx.fillStyle = '#231712'; ctx.beginPath(); ctx.arc(mx, hipY - 82 * u, 14 * u, Math.PI * 1.02, Math.PI * 1.98); ctx.fill(); ctx.fillRect(mx - 14 * u, hipY - 85 * u, 28 * u, 5 * u);
    ctx.beginPath(); ctx.ellipse(mx, hipY - 71 * u, 9 * u, 5 * u, 0, 0, Math.PI); ctx.fill();
    /* sağ kolu koltuk kolunda */
    ctx.strokeStyle = SW; ctx.lineWidth = 11 * u; ctx.beginPath(); ctx.moveTo(mx + 22 * u, hipY - 52 * u); ctx.lineTo(mx + 30 * u, hipY - 24 * u); ctx.lineTo(mx + 42 * u, hipY - 22 * u); ctx.stroke();

    /* kadın: başı adamın kucağında, kitabı yukarıda tutuyor */
    const hx = mx - 14 * u, hy = hipY - 12 * u, hipX = W * .6;
    ctx.fillStyle = '#5A3422'; ctx.beginPath(); ctx.ellipse(hx + 8 * u, hy + 4 * u, 21 * u, 9 * u, .08, 0, 6.283); ctx.fill();
    ctx.strokeStyle = '#3A2A3A'; ctx.lineWidth = 13 * u;
    const kneeX = W * .52, kneeY = hy - 32 * u, footX = W * .455, footY = hy + 4 * u;
    ctx.beginPath(); ctx.moveTo(hipX, hy + 2 * u); ctx.lineTo(kneeX, kneeY); ctx.lineTo(footX, footY); ctx.stroke();
    ctx.fillStyle = '#E9DCCB'; ctx.beginPath(); ctx.ellipse(footX - 3 * u, footY + 2 * u, 9 * u, 6 * u, -.3, 0, 6.283); ctx.fill();
    ctx.fillStyle = '#EDE0CF'; ctx.beginPath();
    ctx.moveTo(hx - 12 * u, hy - 9 * u); ctx.quadraticCurveTo((hx + hipX) / 2, hy - 16 * u, hipX - 4 * u, hy - 11 * u);
    ctx.quadraticCurveTo(hipX - 14 * u, hy, hipX - 4 * u, hy + 11 * u); ctx.quadraticCurveTo((hx + hipX) / 2, hy + 13 * u, hx - 12 * u, hy + 9 * u); ctx.closePath(); ctx.fill();
    ctx.strokeStyle = 'rgba(140,110,90,.28)'; ctx.lineWidth = 1; for (let i = 1; i < 6; i++) { const x = lerp(hipX, hx - 12 * u, i / 6); ctx.beginPath(); ctx.moveTo(x, hy - 11 * u); ctx.lineTo(x, hy + 10 * u); ctx.stroke(); }
    ctx.fillStyle = SK; ctx.beginPath(); ctx.arc(hx, hy - 3 * u, 11 * u, 0, 6.283); ctx.fill();
    ctx.fillStyle = '#5A3422'; ctx.beginPath(); ctx.arc(hx + 2 * u, hy - 2 * u, 11.6 * u, -.5, 2); ctx.fill();
    ctx.strokeStyle = 'rgba(80,40,30,.6)'; ctx.lineWidth = 1.2 * u; ctx.beginPath(); ctx.arc(hx - 4 * u, hy - 6 * u, 2.4 * u, .2, 2.6); ctx.stroke();
    /* kitap: kollarıyla yukarıda tutuyor, hafifçe sallanıyor */
    const bob = Math.sin(t / 700) * 2 * u, bx = hx - 20 * u, by = hy - 50 * u + bob;
    ctx.strokeStyle = SK; ctx.lineWidth = 6 * u;
    ctx.beginPath(); ctx.moveTo(hx - 18 * u, hy - 6 * u); ctx.lineTo(bx - 26 * u, by + 18 * u); ctx.moveTo(hx - 8 * u, hy - 8 * u); ctx.lineTo(bx + 24 * u, by + 18 * u); ctx.stroke();
    /* açık kitap: sırtı yukarıda, kapakları iki yana açılmış, sayfalar aşağı (kadına) bakıyor */
    const P = (x, y) => [bx + x * u, by + y * u];
    const poly = (pts, col) => { ctx.fillStyle = col; ctx.beginPath(); pts.forEach(([x, y], i) => i ? ctx.lineTo(x, y) : ctx.moveTo(x, y)); ctx.closePath(); ctx.fill(); };
    /* sayfa blokları (kalınlık) */
    poly([P(0, 2), P(-30, 15), P(-30, 21), P(0, 8)], '#EFE3CC');
    poly([P(0, 2), P(30, 15), P(30, 21), P(0, 8)], '#E6D8BE');
    ctx.strokeStyle = 'rgba(150,120,90,.45)'; ctx.lineWidth = .7;
    for (let i = 1; i < 4; i++) { const d = i * 1.5; ctx.beginPath(); ctx.moveTo(...P(-30, 15 + d)); ctx.lineTo(...P(0, 2 + d)); ctx.lineTo(...P(30, 15 + d)); ctx.stroke(); }
    /* kapaklar */
    poly([P(0, -1), P(-33, 13), P(-32, 16), P(0, 2)], '#8E1B3A');
    poly([P(0, -1), P(33, 13), P(32, 16), P(0, 2)], '#6E1430');
    poly([P(-33, 13), P(-32, 16), P(-30, 21), P(-31, 18)], '#7A1733');
    poly([P(33, 13), P(32, 16), P(30, 21), P(31, 18)], '#5A0F27');
    /* sırt ve yaldız çizgiler */
    ctx.strokeStyle = '#D8B46A'; ctx.lineWidth = 1.1 * u;
    ctx.beginPath(); ctx.moveTo(...P(-12, 4.5)); ctx.lineTo(...P(-20, 8)); ctx.moveTo(...P(12, 4.5)); ctx.lineTo(...P(20, 8)); ctx.stroke();
    ctx.fillStyle = '#5A0F27'; ctx.beginPath(); ctx.arc(bx, by + .5 * u, 2 * u, 0, 6.283); ctx.fill();
    ctx.fillStyle = SK; [[bx - 27 * u, by + 17 * u], [bx + 25 * u, by + 17 * u]].forEach(([x, y]) => { ctx.beginPath(); ctx.arc(x, y, 4 * u, 0, 6.283); ctx.fill(); });
    /* şöminenin sıcak ışığı odaya vurur */
    ctx.save(); ctx.globalCompositeOperation = 'lighter';
    const lg = ctx.createRadialGradient(FX, FY - 20 * u, 10, FX, FY - 20 * u, W * 1.1);
    lg.addColorStop(0, `rgba(255,140,50,${.22 * flick})`); lg.addColorStop(1, 'rgba(255,120,40,0)');
    ctx.fillStyle = lg; ctx.fillRect(-W, -H, W * 3, H * 3);
    ctx.restore();
  };

  const t0 = performance.now(); last = t0;
  const frame = now => {
    if (isDone()) return;
    const t = now - t0, dt = Math.min(.05, (now - last) / 1000); last = now;
    if (t < T.cover) {
      /* kamera: dışarıda başlar, camdan geri geri girer, sonra şömineye yaklaşır */
      let s, ax, ay;
      if (t < T.push) { s = Math.exp(lerp(Math.log(11), 0, ease((t - T.pull) / (T.pullEnd - T.pull)))); ax = W / 2; ay = (gy0 + gy1) / 2; }
      else { const k = inn((t - T.push) / (T.pushEnd - T.push)); s = Math.exp(lerp(0, Math.log(16), k)); ax = lerp(W / 2, FX, ease((t - T.push) / 900)); ay = lerp((gy0 + gy1) / 2, FY - 30 * u, ease((t - T.push) / 900)); }
      const ss = t < T.push ? lerp(1.35, 1, ease(t / T.pullEnd)) : 1 + (s - 1) * .15;
      ctx.save(); ctx.translate(W / 2, H * .38); ctx.scale(ss, ss); ctx.translate(-W / 2, -H * .38); street(t, dt); ctx.restore();
      if (s < 10.5) { ctx.save(); ctx.translate(ax, ay); ctx.scale(s, s); ctx.translate(-(t < T.push ? W / 2 : FX), -(t < T.push ? (gy0 + gy1) / 2 : FY - 30 * u)); room(t); ctx.restore(); }
      /* ateş ekranı kaplar */
      const fk = ease((t - T.fire) / (T.cover - T.fire));
      if (fk > 0) {
        ctx.globalAlpha = fk; const g = ctx.createLinearGradient(0, 0, 0, H); g.addColorStop(0, '#3A0A06'); g.addColorStop(1, '#8A2A0C'); ctx.fillStyle = g; ctx.fillRect(0, 0, W, H); ctx.globalAlpha = 1;
        flames(ctx, W / 2, H * 1.08, W * 1.7, H * 1.25 * fk, t, 9);
      }
    } else {
      const g = ctx.createLinearGradient(0, 0, 0, H); g.addColorStop(0, '#3A0A06'); g.addColorStop(1, '#8A2A0C'); ctx.fillStyle = g; ctx.fillRect(0, 0, W, H);
      flames(ctx, W / 2, H * 1.08, W * 1.7, H * 1.25, t, 9);
      if (t < T.hold && !brand.classList.contains('on')) brand.classList.add('on');
      if (t >= T.hold) brand.classList.remove('on');
      if (t > T.hold + 150) {
        const p = cl((t - T.hold - 150) / (T.end - T.hold - 150));
        ctx.save(); ctx.globalCompositeOperation = 'destination-out';
        const r = Math.pow(p, 1.6) * Math.hypot(W, H) * .62;
        const rg = ctx.createRadialGradient(W / 2, H / 2, r * .75, W / 2, H / 2, r + 1);
        rg.addColorStop(0, 'rgba(0,0,0,1)'); rg.addColorStop(1, 'rgba(0,0,0,0)');
        ctx.fillStyle = rg; ctx.fillRect(0, 0, W, H); ctx.restore();
        if (p >= 1) { end(); return; }
      }
    }
    requestAnimationFrame(frame);
  };
  requestAnimationFrame(frame);
};
