// =====================================================================
// Hero intro: T, O, B, I fly at the wall one at a time and crash into the bricks.
// Each hit: shake, flash and shockwave, broken brick around the letter, cracks
// along the mortar, chunks of brick and a cloud of dust that settles.
// Runs once per page load. Reduced motion: the broken wall, no movement.
// =====================================================================
(() => {
    // tells the 3D scenes they can start building (they wait so the intro stays smooth)
    const introDone = () => { if (window.__introDone) return; window.__introDone = true; dispatchEvent(new Event('tobi:intro-done')); };
    const hero = document.querySelector('.hero');
    const word = hero && hero.querySelector('.hero-word');
    if (!word || word.dataset.crashed) { introDone(); return; }
    word.dataset.crashed = '1';

    const reduce = matchMedia('(prefers-reduced-motion: reduce)').matches;
    // ms. Must match the hw-slam animation in style.css
    const DUR = 360, START = 120, GAP = 300, HIT = .78;

    // one span per letter so each can fly in on its own
    const text = word.textContent.trim();
    const inner = document.createElement('span');
    inner.className = 'hw-inner';
    [...text].forEach((ch, i) => {
        const l = document.createElement('span');
        l.className = 'hw-l';
        l.textContent = ch;
        l.style.setProperty('--i', i);
        l.style.setProperty('--r', `${(i % 2 ? 1 : -1) * (8 + i * 3)}deg`);
        l.style.setProperty('--x', `${(i - (text.length - 1) / 2) * 22}%`);
        inner.append(l);
    });
    word.replaceChildren(inner);

    // two canvases: damage behind the letters, flash, dust and debris in front
    const mk = cls => { const c = document.createElement('canvas'); c.className = cls; c.setAttribute('aria-hidden', 'true'); return c; };
    const back = mk('hw-cracks'), front = mk('hw-debris');
    word.before(back);
    word.after(front);
    const bctx = back.getContext('2d'), fctx = front.getContext('2d');

    let W = 0, H = 0, boxes = [];
    function measure() {
        const dpr = Math.min(1.5, devicePixelRatio || 1);
        W = hero.clientWidth; H = hero.clientHeight;
        [back, front].forEach(c => { c.width = W * dpr; c.height = H * dpr; });
        bctx.setTransform(dpr, 0, 0, dpr, 0, 0); fctx.setTransform(dpr, 0, 0, dpr, 0, 0);
        // layout offsets ignore the fly-in transform, so this is right even mid-animation
        boxes = [...inner.children].map(l => {
            const padY = l.offsetHeight * .12; // the glyph ink sits inside the line box
            return { x: word.offsetLeft + l.offsetLeft, y: word.offsetTop + l.offsetTop + padY, w: l.offsetWidth, h: l.offsetHeight - padY * 2 };
        });
    }

    // seeded random so the damage looks the same after a resize
    let seed = 11;
    const rnd = () => ((seed = (seed * 16807) % 2147483647) - 1) / 2147483646;
    const rr = (a, b) => a + rnd() * (b - a);

    // the wall's mortar grid (matches the hero background tile: rows every 36px)
    const ROW = 36;
    const nearRow = y => { const m = ((y - 1.5) % ROW + ROW) % ROW; return m < 7 ? y - m : m > ROW - 7 ? y + (ROW - m) : null; };

    // ---------- damage: spalled brick around each letter, and tapered cracks ----------
    let damage = [];
    function buildDamage() {
        seed = 11;
        damage = boxes.map(b => {
            const cx = b.x + b.w / 2, cy = b.y + b.h / 2;
            const edge = a => [cx + Math.cos(a) * b.w * .48, cy + Math.sin(a) * b.h * .47];
            // spall: irregular chunks of brick face knocked off around the letter
            const chips = [];
            for (let k = 0; k < 11; k++) {
                const a = rnd() * Math.PI * 2, [ex, ey] = edge(a);
                const r = rr(6, 18) * Math.min(1, b.h / 300 + .4), n = 5 + Math.floor(rnd() * 3), pts = [];
                for (let v = 0; v < n; v++) {
                    const t = (v / n) * Math.PI * 2, rad = r * rr(.55, 1.15);
                    pts.push([ex + Math.cos(t) * rad * 1.3, ey + Math.sin(t) * rad * .8]);
                }
                const grit = Array.from({ length: 4 }, () => [ex + rr(-r, r) * .8, ey + rr(-r, r) * .5, rr(.8, 1.8)]);
                chips.push({ pts, grit });
            }
            // cracks: wide where the letter hit, tapering out, partly running along mortar joints
            const cracks = [];
            const n = 8 + Math.floor(rnd() * 3);
            for (let k = 0; k < n; k++) {
                const a = (k / n) * Math.PI * 2 + rr(-.25, .25);
                cracks.push(crack(...edge(a), a, Math.min(W, H) * rr(.1, .22), rr(4, 7.5)));
            }
            return { chips, cracks };
        });
    }
    function crack(x, y, dir, len, w0, depth = 0) {
        const pts = [[x, y]], steps = 7 + Math.floor(rnd() * 4), seg = len / steps, kids = [];
        let along = 0;
        for (let s = 0; s < steps; s++) {
            if (along > 0) { along--; }
            else {
                dir += rr(-.6, .6);
                // when it reaches a mortar joint, it may run along it for a bit
                const ry = nearRow(y);
                if (ry !== null && rnd() < .45) { y = ry; dir = Math.cos(dir) >= 0 ? rr(-.08, .08) : Math.PI + rr(-.08, .08); along = 1 + Math.floor(rnd() * 2); }
            }
            x += Math.cos(dir) * seg; y += Math.sin(dir) * seg;
            pts.push([x, y]);
            if (depth < 1 && s > 1 && rnd() < .28) kids.push(crack(x, y, dir + (rnd() < .5 ? .9 : -.9), len * .4, w0 * .45, depth + 1));
        }
        // widths taper from w0 to a hairline, with a little wobble
        const ws = pts.map((_, i) => Math.max(.4, w0 * Math.pow(1 - i / (pts.length - 1), 1.3) * rr(.75, 1.15)));
        return { pts, ws, kids };
    }
    // a filled ribbon along the crack, drawn up to fraction p of its length
    function ribbon(ctx, c, p, dx, dy, wMul) {
        const n = Math.max(2, Math.round(c.pts.length * p));
        const L = [], R = [];
        for (let i = 0; i < n; i++) {
            const [x, y] = c.pts[i], [px, py] = c.pts[Math.max(0, i - 1)], [nx, ny] = c.pts[Math.min(c.pts.length - 1, i + 1)];
            let tx = nx - px, ty = ny - py; const d = Math.hypot(tx, ty) || 1; tx /= d; ty /= d;
            const w = c.ws[i] * wMul * (i === n - 1 && p < 1 ? .3 : 1) / 2; // pointed tip while growing
            L.push([x - ty * w + dx, y + tx * w + dy]); R.push([x + ty * w + dx, y - tx * w + dy]);
        }
        ctx.beginPath();
        ctx.moveTo(L[0][0], L[0][1]);
        L.forEach(([x, y]) => ctx.lineTo(x, y));
        R.reverse().forEach(([x, y]) => ctx.lineTo(x, y));
        ctx.closePath();
        ctx.fill();
    }
    function drawCrack(c, p) {
        // light chipped lip on the lower side, then the dark split, then a deep core
        bctx.fillStyle = 'rgba(232,150,118,.5)'; ribbon(bctx, c, p, .9, 1.4, 1.25);
        bctx.fillStyle = 'rgba(48,12,5,.85)'; ribbon(bctx, c, p, 0, 0, 1);
        bctx.fillStyle = 'rgba(15,3,1,.9)'; ribbon(bctx, c, p, -.3, -.3, .45);
        if (p > .5) c.kids.forEach(k => drawCrack(k, (p - .5) * 2));
    }
    // progress[i]: 0..1 how far letter i's damage has spread
    const progress = [];
    function drawDamage() {
        bctx.clearRect(0, 0, W, H);
        damage.forEach((d, i) => {
            const p = progress[i] || 0;
            if (!p) return;
            const b = boxes[i];
            // the dent: a soft dark bowl pressed in where the letter hit
            bctx.save();
            bctx.translate(b.x + b.w / 2, b.y + b.h / 2);
            bctx.scale(b.w / b.h, 1);
            const g = bctx.createRadialGradient(0, 0, b.h * .25, 0, 0, b.h * .75);
            g.addColorStop(0, `rgba(40,10,4,${.3 * Math.min(1, p * 2)})`);
            g.addColorStop(1, 'rgba(40,10,4,0)');
            bctx.fillStyle = g;
            bctx.beginPath(); bctx.arc(0, 0, b.h * .75, 0, Math.PI * 2); bctx.fill();
            bctx.restore();
            // spalled brick: lighter, rougher brick under the broken face, with a shadowed rim
            const sp = Math.min(1, p * 3);
            d.chips.forEach(ch => {
                bctx.save();
                bctx.globalAlpha = sp;
                bctx.beginPath();
                ch.pts.forEach(([x, y], k) => (k ? bctx.lineTo(x, y) : bctx.moveTo(x, y)));
                bctx.closePath();
                // recessed: a shadow along the top-left wall of the hole, rough brick inside
                bctx.fillStyle = 'rgba(35,8,3,.6)'; bctx.fill();
                bctx.translate(1.6, 1.8);
                bctx.fillStyle = '#A9533A'; bctx.fill();
                bctx.translate(-1.6, -1.8);
                bctx.lineJoin = 'round';
                bctx.strokeStyle = 'rgba(240,170,140,.35)'; bctx.lineWidth = 1; bctx.stroke();
                bctx.fillStyle = 'rgba(70,18,8,.55)';
                ch.grit.forEach(([x, y, r]) => { bctx.beginPath(); bctx.arc(x, y, r, 0, 7); bctx.fill(); });
                bctx.restore();
            });
            d.cracks.forEach(c => drawCrack(c, p));
        });
    }

    // ---------- impact: flash, shockwave, chunks, grit and dust ----------
    let bits = [], rings = [];
    // one soft dust puff, drawn once and reused, so no gradients are built per frame
    const puff = document.createElement('canvas');
    puff.width = puff.height = 64;
    {
        const p = puff.getContext('2d'), g = p.createRadialGradient(32, 32, 0, 32, 32, 32);
        g.addColorStop(0, 'rgba(226,196,168,1)'); g.addColorStop(.6, 'rgba(214,180,150,.5)'); g.addColorStop(1, 'rgba(214,180,150,0)');
        p.fillStyle = g; p.fillRect(0, 0, 64, 64);
    }
    function impact(i) {
        const b = boxes[i]; if (!b) return;
        const cx = b.x + b.w / 2, cy = b.y + b.h / 2, scale = Math.min(1.4, b.h / 300 + .3);
        rings.push({ x: cx, y: cy, w: b.w, h: b.h, life: 0, max: .25 });
        const edge = () => { const a = rnd() * Math.PI * 2; return [a, cx + Math.cos(a) * b.w * .5, cy + Math.sin(a) * b.h * .5]; };
        for (let k = 0; k < 16; k++) {   // dust that billows out, rises, then settles
            const [a, x, y] = edge();
            bits.push({ t: 'dust', x, y, vx: Math.cos(a) * rr(40, 130), vy: Math.sin(a) * rr(30, 90) - rr(20, 60), r: rr(14, 34) * scale, life: 0, max: rr(.6, 1.0) });
        }
        for (let k = 0; k < 10; k++) {   // chunky brick pieces
            const [a, x, y] = edge(), s = rr(7, 16) * scale, pts = [];
            for (let v = 0; v < 5; v++) { const t = (v / 5) * Math.PI * 2; pts.push([Math.cos(t) * s * rr(.6, 1.1), Math.sin(t) * s * rr(.5, .9)]); }
            bits.push({ t: 'chunk', x, y, vx: Math.cos(a) * rr(150, 380), vy: -rr(150, 420), pts, s, rot: rnd() * 6, vr: rr(-12, 12), life: 0, max: rr(.6, .9), c: rnd() < .5 ? '#9A3D27' : '#B9573C' });
        }
        for (let k = 0; k < 18; k++) {   // grit
            const [a, x, y] = edge();
            bits.push({ t: 'grit', x, y, vx: Math.cos(a) * rr(120, 480), vy: Math.sin(a) * rr(60, 300) - rr(100, 260), s: rr(1.4, 3.2), life: 0, max: rr(.45, .75) });
        }
    }
    let frontEmpty = true;
    function drawFront(dt) {
        if (frontEmpty && !bits.length && !rings.length) return;
        fctx.clearRect(0, 0, W, H);
        frontEmpty = !bits.length && !rings.length;
        rings = rings.filter(r => (r.life += dt) < r.max);
        rings.forEach(r => {
            const t = r.life / r.max;
            // flash over the letter, then a ring of air pushed out across the wall
            if (t < .35) {
                const g = fctx.createRadialGradient(r.x, r.y, 0, r.x, r.y, Math.max(r.w, r.h) * .7);
                g.addColorStop(0, `rgba(255,240,215,${.45 * (1 - t / .35)})`); g.addColorStop(1, 'rgba(255,240,215,0)');
                fctx.fillStyle = g; fctx.fillRect(r.x - r.w * 1.5, r.y - r.h * 1.5, r.w * 3, r.h * 3);
            }
            fctx.save(); fctx.translate(r.x, r.y); fctx.scale(r.w / r.h, 1);
            fctx.beginPath(); fctx.arc(0, 0, r.h * (.6 + t * 1.4), 0, Math.PI * 2);
            fctx.restore();
            fctx.strokeStyle = `rgba(255,228,200,${.28 * (1 - t) * (1 - t)})`; fctx.lineWidth = 14 * (1 - t); fctx.stroke();
        });
        bits = bits.filter(p => (p.life += dt) < p.max);
        bits.forEach(p => {
            const t = p.life / p.max;
            if (p.t === 'dust') {
                p.vx *= .93; p.vy = p.vy * .93 + 40 * dt;      // slows, then drifts down
                p.x += p.vx * dt; p.y += p.vy * dt;
                const r = p.r * (1 + t * 2.2);
                fctx.globalAlpha = .45 * Math.min(1, t * 6) * (1 - t);
                fctx.drawImage(puff, p.x - r, p.y - r, r * 2, r * 2);
                fctx.globalAlpha = 1;
                return;
            }
            p.vy += 1500 * dt; p.x += p.vx * dt; p.y += p.vy * dt;
            fctx.globalAlpha = 1 - Math.max(0, t - .7) / .3;
            if (p.t === 'grit') {
                fctx.fillStyle = 'rgba(60,16,6,.9)'; fctx.fillRect(p.x, p.y, p.s, p.s);
            } else {
                p.rot += p.vr * dt;
                fctx.save(); fctx.translate(p.x, p.y); fctx.rotate(p.rot);
                fctx.beginPath(); p.pts.forEach(([x, y], k) => (k ? fctx.lineTo(x, y) : fctx.moveTo(x, y))); fctx.closePath();
                fctx.fillStyle = p.c; fctx.fill();
                // shade: lit top edge, dark underside
                const g = fctx.createLinearGradient(0, -p.s, 0, p.s);
                g.addColorStop(0, 'rgba(255,200,170,.35)'); g.addColorStop(.5, 'rgba(0,0,0,0)'); g.addColorStop(1, 'rgba(30,6,2,.5)');
                fctx.fillStyle = g; fctx.fill();
                fctx.strokeStyle = 'rgba(40,10,4,.6)'; fctx.lineWidth = 1; fctx.stroke();
                fctx.restore();
            }
            fctx.globalAlpha = 1;
        });
    }

    // wait for the display font so the letters are measured at their real size
    word.classList.add('hw-wait');
    let started = false;
    const start = () => {
        if (started) return; started = true;
        word.classList.remove('hw-wait');
        document.documentElement.classList.remove('crash-pending');
        measure();
        buildDamage();
        run();
    };
    (document.fonts ? document.fonts.ready : Promise.resolve()).then(start);
    setTimeout(start, 1200);

    function run() {
        if (reduce) {
            document.documentElement.classList.remove('crash-pending');
            boxes.forEach((_, i) => { progress[i] = 1; });
            word.classList.add('hw-landed');
            drawDamage();
            introDone();
            return;
        }
        word.classList.add('hw-flying');
        const t0 = performance.now();
        const hits = boxes.map((_, i) => START + i * GAP + DUR * HIT);
        const maxW = Math.max(...boxes.map(b => b.w));
        const fired = [];
        let last = t0;
        const tick = now => {
            const t = now - t0, dt = Math.min(.05, (now - last) / 1000); last = now;
            let grew = false;
            hits.forEach((h, i) => {
                if (t >= h && !fired[i]) {
                    fired[i] = 1;
                    impact(i);
                    inner.children[i].classList.add('hw-hit');
                    // shake the wall, harder for bigger letters
                    hero.style.setProperty('--shake', `${(5 + 6 * boxes[i].w / maxW).toFixed(1)}px`);
                    hero.classList.remove('hw-shake'); void hero.offsetWidth; hero.classList.add('hw-shake');
                }
                if (fired[i] && progress[i] !== 1) { progress[i] = Math.min(1, (t - h) / 120); grew = true; } // cracks snap out
            });
            if (grew) drawDamage();
            drawFront(dt);
            const done = fired.length === hits.length && progress.every(p => p >= 1) && !bits.length && !rings.length;
            if (!done) requestAnimationFrame(tick);
            else { word.classList.remove('hw-flying'); word.classList.add('hw-landed'); hero.classList.remove('hw-shake'); introDone(); }
        };
        requestAnimationFrame(tick);
    }

    // keep the damage where the letters are if the window changes size
    let rt;
    addEventListener('resize', () => {
        clearTimeout(rt);
        rt = setTimeout(() => { measure(); buildDamage(); drawDamage(); }, 150);
    });
})();
