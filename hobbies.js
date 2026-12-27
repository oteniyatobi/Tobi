// Hobbies: a 3D solar system, a keepy-uppy football and a drivable robot rover.
// Each scene only renders while it is on screen.
import * as THREE from 'three';
import { OrbitControls } from 'three/addons/controls/OrbitControls.js';

// Let the hero crash intro play on a free main thread first; building this scene freezes the page for a moment.
await new Promise(r => { if (window.__introDone) return r(); addEventListener('tobi:intro-done', r, { once: true }); setTimeout(r, 4000); });

const reduceMotion = matchMedia('(prefers-reduced-motion: reduce)').matches;
const clamp = (v, a, b) => Math.max(a, Math.min(b, v));
const damp = (a, b, k, dt) => a + (b - a) * Math.min(1, dt * k);
const ease = t => 1 - Math.pow(1 - t, 3);
const say = text => {
    if (document.body.classList.contains('buddy-on')) dispatchEvent(new CustomEvent('tobi:say', { detail: { text, move: 'bounce' } }));
};

function makeRenderer(canvas) {
    const r = new THREE.WebGLRenderer({ canvas, antialias: true, alpha: true });
    r.setPixelRatio(Math.min(devicePixelRatio, 1.75));
    r.outputColorSpace = THREE.SRGBColorSpace;
    return r;
}
// runs fn(dt) every frame, but only while the element is on screen
function whileVisible(el, fn) {
    let on = false, last = 0;
    const loop = now => {
        if (!on) return;
        const dt = Math.min((now - last) / 1000, .05);
        last = now;
        fn(dt, now / 1000);
        requestAnimationFrame(loop);
    };
    new IntersectionObserver(([e]) => {
        const was = on;
        on = e.isIntersecting;
        if (on && !was) { last = performance.now(); requestAnimationFrame(loop); }
    }, { threshold: .05 }).observe(el);
}
function fit(renderer, camera, el) {
    const resize = () => {
        const w = el.clientWidth, h = el.clientHeight;
        if (!w || !h) return;
        renderer.setSize(w, h, false);
        camera.aspect = w / h;
        camera.updateProjectionMatrix();
    };
    new ResizeObserver(resize).observe(el);
    resize();
}
function canvasTex(w, h, draw) {
    const c = document.createElement('canvas');
    c.width = w; c.height = h;
    draw(c.getContext('2d'), w, h);
    const t = new THREE.CanvasTexture(c);
    t.colorSpace = THREE.SRGBColorSpace;
    t.anisotropy = 4;
    return t;
}
const rand = (() => { let s = 7; return () => (s = (s * 16807) % 2147483647) / 2147483647; })();

// =====================================================================
// 1. Solar system
// =====================================================================
{
    const wrap = document.getElementById('space');
    const canvas = document.getElementById('space-canvas');
    const nameEl = document.getElementById('space-name');
    const factEl = document.getElementById('space-fact');
    const statEl = document.getElementById('space-stat');
    const backBtn = document.getElementById('space-back');
    const label = document.getElementById('space-label');
    const speedIn = document.getElementById('space-speed');

    const renderer = makeRenderer(canvas);
    const scene = new THREE.Scene();
    const camera = new THREE.PerspectiveCamera(45, 1, .1, 2000);
    const HOME = new THREE.Vector3(0, 26, 58);
    camera.position.copy(HOME);
    fit(renderer, camera, wrap);
    const controls = new OrbitControls(camera, canvas);
    controls.enableDamping = true;
    controls.enablePan = false;
    controls.minDistance = 3;
    controls.maxDistance = 160;
    controls.rotateSpeed = .6;
    controls.zoomSpeed = .8;
    // the page should still scroll over the canvas: zoom only with the buttons or pinch
    controls.enableZoom = false;

    scene.add(new THREE.AmbientLight(0xffffff, .12));
    const sunLight = new THREE.PointLight(0xfff2d8, 3.2, 0, 0);
    scene.add(sunLight);

    // stars
    {
        const n = 3000, pos = new Float32Array(n * 3), col = new Float32Array(n * 3);
        for (let i = 0; i < n; i++) {
            const v = new THREE.Vector3(rand() - .5, rand() - .5, rand() - .5).normalize().multiplyScalar(400 + rand() * 300);
            pos.set([v.x, v.y, v.z], i * 3);
            const t = rand();
            const c = new THREE.Color().setHSL(t < .2 ? .6 : t > .9 ? .08 : .12, .5, .75 + rand() * .25);
            col.set([c.r, c.g, c.b], i * 3);
        }
        const g = new THREE.BufferGeometry();
        g.setAttribute('position', new THREE.BufferAttribute(pos, 3));
        g.setAttribute('color', new THREE.BufferAttribute(col, 3));
        scene.add(new THREE.Points(g, new THREE.PointsMaterial({ size: 1.6, vertexColors: true, sizeAttenuation: true, transparent: true, opacity: .9 })));
    }

    // textures
    const noisy = (base, spots, n = 900, rMax = 18) => canvasTex(512, 256, (g, w, h) => {
        g.fillStyle = base; g.fillRect(0, 0, w, h);
        for (let i = 0; i < n; i++) {
            g.globalAlpha = .08 + rand() * .2;
            g.fillStyle = spots[Math.floor(rand() * spots.length)];
            g.beginPath(); g.ellipse(rand() * w, rand() * h, rand() * rMax + 2, rand() * rMax * .6 + 2, rand() * 3, 0, 7); g.fill();
        }
        g.globalAlpha = 1;
    });
    const banded = (bands, extra) => canvasTex(512, 256, (g, w, h) => {
        let y = 0;
        while (y < h) {
            const bh = 4 + rand() * 18;
            g.fillStyle = bands[Math.floor(rand() * bands.length)];
            g.fillRect(0, y, w, bh + 1);
            y += bh;
        }
        // wobble the band edges
        g.globalAlpha = .25;
        for (let i = 0; i < 400; i++) {
            g.fillStyle = bands[Math.floor(rand() * bands.length)];
            g.beginPath(); g.ellipse(rand() * w, rand() * h, 10 + rand() * 30, 1.5 + rand() * 3, 0, 0, 7); g.fill();
        }
        g.globalAlpha = 1;
        if (extra) extra(g, w, h);
    });
    const earthTex = canvasTex(1024, 512, (g, w, h) => {
        g.fillStyle = '#1d4f91'; g.fillRect(0, 0, w, h);
        const land = ['#3f7d3a', '#5b8f3e', '#8a7a4a', '#2f6b33'];
        for (let c = 0; c < 9; c++) {
            const cx = rand() * w, cy = h * (.2 + rand() * .6), size = 40 + rand() * 90;
            for (let i = 0; i < 70; i++) {
                g.fillStyle = land[Math.floor(rand() * land.length)];
                g.beginPath(); g.ellipse(cx + (rand() - .5) * size * 2, cy + (rand() - .5) * size, size * (.2 + rand() * .4), size * (.15 + rand() * .3), rand() * 3, 0, 7); g.fill();
            }
        }
        g.fillStyle = '#f2f5f7'; g.fillRect(0, 0, w, 22); g.fillRect(0, h - 22, w, 22);
    });
    const cloudTex = canvasTex(1024, 512, (g, w, h) => {
        for (let i = 0; i < 260; i++) {
            g.globalAlpha = .1 + rand() * .3;
            g.fillStyle = '#ffffff';
            g.beginPath(); g.ellipse(rand() * w, rand() * h, 20 + rand() * 60, 5 + rand() * 12, rand() * .4, 0, 7); g.fill();
        }
    });
    const sunTex = canvasTex(512, 256, (g, w, h) => {
        g.fillStyle = '#ffb22e'; g.fillRect(0, 0, w, h);
        for (let i = 0; i < 2500; i++) {
            g.globalAlpha = .15 + rand() * .3;
            g.fillStyle = rand() > .5 ? '#ffe27a' : '#f07a1a';
            g.beginPath(); g.arc(rand() * w, rand() * h, 1 + rand() * 4, 0, 7); g.fill();
        }
    });

    const PLANETS = [
        { name: 'Mercury', r: .4, d: 8, year: .24, tex: noisy('#8c8580', ['#6b6560', '#b0aaa4', '#57524d']), fact: 'The smallest planet, and a year there lasts only 88 Earth days.', stat: 'Closest to the Sun' },
        { name: 'Venus', r: .9, d: 11.5, year: .62, tex: banded(['#e8c88a', '#d9b071', '#f0d9a5', '#c99c5c']), fact: 'The hottest planet, around 465 °C, even though Mercury is closer to the Sun. Its thick clouds trap the heat.', stat: 'Spins backwards' },
        { name: 'Earth', r: 1, d: 15.5, year: 1, tex: earthTex, clouds: true, moon: true, fact: 'Home. The only place we know of with life, so far.', stat: 'One moon' },
        { name: 'Mars', r: .6, d: 20, year: 1.88, tex: noisy('#b5532c', ['#8a3a1d', '#d47a4a', '#6e2d17', '#e3a07a']), fact: 'Home of Olympus Mons, a volcano about 22 km high, nearly two and a half times the height of Everest.', stat: 'Rovers are still driving there' },
        { name: 'Jupiter', r: 2.4, d: 28, year: 11.86, tex: banded(['#d8b48c', '#c08a5e', '#efdcc0', '#a8744d', '#e6c9a3'], (g, w, h) => { g.fillStyle = '#b5523a'; g.beginPath(); g.ellipse(w * .62, h * .66, 26, 12, 0, 0, 7); g.fill(); }), fact: 'Its Great Red Spot is a storm wider than the whole Earth.', stat: 'The biggest planet' },
        { name: 'Saturn', r: 2, d: 36, year: 29.46, tex: banded(['#e3cf9c', '#d1b77d', '#f0e2bb', '#bfa36a']), ring: true, fact: 'It is less dense than water. In a big enough bathtub, Saturn would float.', stat: 'The rings are mostly ice' },
        { name: 'Uranus', r: 1.4, d: 43, year: 84, tex: banded(['#a6dde0', '#93d0d6', '#b9e8ea']), tilt: 1.71, fact: 'It spins on its side, tipped over by about 98 degrees.', stat: 'An ice giant' },
        { name: 'Neptune', r: 1.35, d: 49, year: 164.8, tex: banded(['#3f63c9', '#3456b5', '#5577d8', '#2d4aa0']), fact: 'Its winds reach about 2,000 km/h, the fastest in the solar system.', stat: 'One year is 165 Earth years' },
    ];

    // sun with a soft glow
    const sun = new THREE.Mesh(new THREE.SphereGeometry(3.6, 64, 48), new THREE.MeshBasicMaterial({ map: sunTex }));
    sun.userData = { name: 'The Sun', fact: 'It holds about 99.8% of all the mass in the solar system.', stat: 'A middle-aged yellow star', r: 3.6 };
    scene.add(sun);
    const glowTex = canvasTex(256, 256, (g, w) => {
        const gr = g.createRadialGradient(w / 2, w / 2, 0, w / 2, w / 2, w / 2);
        gr.addColorStop(0, 'rgba(255,210,120,.9)');
        gr.addColorStop(.25, 'rgba(255,160,60,.35)');
        gr.addColorStop(1, 'rgba(255,120,40,0)');
        g.fillStyle = gr; g.fillRect(0, 0, w, w);
    });
    const glow = new THREE.Sprite(new THREE.SpriteMaterial({ map: glowTex, blending: THREE.AdditiveBlending, depthWrite: false, transparent: true }));
    glow.scale.setScalar(22);
    scene.add(glow);

    const clickables = [sun];
    const bodies = PLANETS.map(p => {
        const pivot = new THREE.Group();
        pivot.rotation.y = rand() * Math.PI * 2;
        scene.add(pivot);
        const holder = new THREE.Group();
        holder.position.x = p.d;
        pivot.add(holder);
        if (p.tilt) holder.rotation.z = p.tilt;
        const planet = new THREE.Mesh(new THREE.SphereGeometry(p.r, 48, 32), new THREE.MeshStandardMaterial({ map: p.tex, roughness: .9 }));
        planet.userData = p;
        holder.add(planet);
        clickables.push(planet);
        let clouds = null, moon = null;
        if (p.clouds) {
            clouds = new THREE.Mesh(new THREE.SphereGeometry(p.r * 1.02, 48, 32), new THREE.MeshStandardMaterial({ map: cloudTex, transparent: true, depthWrite: false }));
            holder.add(clouds);
        }
        if (p.moon) {
            moon = new THREE.Group();
            const m = new THREE.Mesh(new THREE.SphereGeometry(.27, 24, 16), new THREE.MeshStandardMaterial({ map: noisy('#a9a6a0', ['#7d7a75', '#c9c6c0'], 300, 10), roughness: 1 }));
            m.position.x = 2;
            moon.add(m);
            holder.add(moon);
        }
        if (p.ring) {
            const inner = p.r * 1.3, outer = p.r * 2.3;
            const rg = new THREE.RingGeometry(inner, outer, 128, 1);
            const uv = rg.attributes.uv, pos = rg.attributes.position, v = new THREE.Vector3();
            for (let i = 0; i < uv.count; i++) { v.fromBufferAttribute(pos, i); uv.setXY(i, (v.length() - inner) / (outer - inner), .5); }
            const ringTex = canvasTex(512, 8, (g, w, h) => {
                for (let x = 0; x < w; x++) {
                    const a = .25 + .6 * Math.abs(Math.sin(x * .09) * Math.sin(x * .021 + 1)) * (x > w * .62 && x < w * .67 ? .1 : 1);
                    g.fillStyle = `rgba(226,208,160,${a})`;
                    g.fillRect(x, 0, 1, h);
                }
            });
            const ring = new THREE.Mesh(rg, new THREE.MeshStandardMaterial({ map: ringTex, transparent: true, side: THREE.DoubleSide, depthWrite: false, roughness: 1 }));
            ring.rotation.x = -Math.PI / 2 + .45;
            holder.add(ring);
        }
        // orbit line
        const pts = [];
        for (let i = 0; i <= 128; i++) { const a = (i / 128) * Math.PI * 2; pts.push(new THREE.Vector3(Math.cos(a) * p.d, 0, Math.sin(a) * p.d)); }
        scene.add(new THREE.Line(new THREE.BufferGeometry().setFromPoints(pts), new THREE.LineBasicMaterial({ color: 0x8aa0ff, transparent: true, opacity: .18 })));
        return { p, pivot, planet, clouds, moon };
    });

    // ----- interaction -----
    let speed = reduceMotion ? .2 : 1;
    speedIn.value = speed;
    speedIn.addEventListener('input', () => { speed = +speedIn.value; });
    document.getElementById('space-zoom-in').addEventListener('click', () => zoomBy(.75));
    document.getElementById('space-zoom-out').addEventListener('click', () => zoomBy(1.33));
    function zoomBy(k) {
        const off = camera.position.clone().sub(controls.target);
        const len = clamp(off.length() * k, controls.minDistance, controls.maxDistance);
        fly = { from: camera.position.clone(), fromT: controls.target.clone(), to: controls.target.clone().add(off.setLength(len)), toT: controls.target.clone(), t: 0, follow: focus };
    }

    let focus = null, fly = null;
    const ray = new THREE.Raycaster(), ndc = new THREE.Vector2();
    const world = new THREE.Vector3();
    function pick(e) {
        const r = canvas.getBoundingClientRect();
        ndc.set(((e.clientX - r.left) / r.width) * 2 - 1, -((e.clientY - r.top) / r.height) * 2 + 1);
        ray.setFromCamera(ndc, camera);
        const hit = ray.intersectObjects(clickables, false)[0];
        return hit ? hit.object : null;
    }
    function show(obj) {
        const u = obj.userData;
        nameEl.textContent = u.name;
        factEl.textContent = u.fact;
        statEl.textContent = u.stat;
        statEl.hidden = false;
        backBtn.hidden = false;
    }
    function goTo(obj) {
        focus = obj;
        obj.getWorldPosition(world);
        const r = obj.userData.r;
        const dir = camera.position.clone().sub(world).setY(0).normalize();
        const to = world.clone().add(dir.multiplyScalar(r * 4.5 + 2.5)).add(new THREE.Vector3(0, r * 1.6 + .8, 0));
        fly = { from: camera.position.clone(), fromT: controls.target.clone(), to, toT: world.clone(), t: 0, follow: obj };
        show(obj);
    }
    function goHome() {
        focus = null;
        fly = { from: camera.position.clone(), fromT: controls.target.clone(), to: HOME.clone(), toT: new THREE.Vector3(), t: 0, follow: null };
        nameEl.textContent = 'The Solar System';
        factEl.textContent = 'Drag to look around. Click any planet to fly to it.';
        statEl.hidden = true;
        backBtn.hidden = true;
    }
    backBtn.addEventListener('click', goHome);
    let down = null;
    canvas.addEventListener('pointerdown', e => { down = [e.clientX, e.clientY]; });
    canvas.addEventListener('pointerup', e => {
        if (!down || Math.hypot(e.clientX - down[0], e.clientY - down[1]) > 6) return;
        const obj = pick(e);
        if (obj) { goTo(obj); if (obj.userData.name === 'Saturn') say('Saturn would float in water. Wild.'); }
    });
    let hoverEvt = null;
    canvas.addEventListener('pointermove', e => { hoverEvt = e; });
    canvas.addEventListener('pointerleave', () => { hoverEvt = null; label.hidden = true; canvas.style.cursor = ''; });
    // keyboard: number keys visit planets
    wrap.addEventListener('keydown', e => {
        const n = parseInt(e.key, 10);
        if (n >= 1 && n <= 8) goTo(bodies[n - 1].planet);
        if (e.key === '0') goTo(sun);
        if (e.key === 'Escape') goHome();
    });

    const prevFocusPos = new THREE.Vector3();
    whileVisible(wrap, (dt, time) => {
        bodies.forEach(({ p, pivot, planet, clouds, moon }) => {
            pivot.rotation.y += dt * speed * .35 / Math.pow(p.year, .55);
            planet.rotation.y += dt * (.4 + speed * .3);
            if (clouds) clouds.rotation.y += dt * .5;
            if (moon) moon.rotation.y += dt * speed * 1.2;
        });
        sun.rotation.y += dt * .05;

        if (fly) {
            fly.t = Math.min(1, fly.t + dt / (reduceMotion ? .01 : 1.4));
            const k = ease(fly.t);
            let to = fly.to, toT = fly.toT;
            if (fly.follow) {
                // the planet keeps moving during the flight: aim at where it is now
                fly.follow.getWorldPosition(world);
                const shift = world.clone().sub(fly.toT);
                to = fly.to.clone().add(shift); toT = world.clone();
            }
            camera.position.lerpVectors(fly.from, to, k);
            controls.target.lerpVectors(fly.fromT, toT, k);
            if (fly.t >= 1) { fly = null; if (focus) focus.getWorldPosition(prevFocusPos); }
        } else if (focus) {
            // follow the planet along its orbit
            focus.getWorldPosition(world);
            const delta = world.clone().sub(prevFocusPos);
            camera.position.add(delta);
            controls.target.add(delta);
            prevFocusPos.copy(world);
        }
        controls.update();

        if (hoverEvt) {
            const obj = pick(hoverEvt);
            canvas.style.cursor = obj ? 'pointer' : 'grab';
            if (obj) {
                const r = wrap.getBoundingClientRect();
                label.textContent = obj.userData.name;
                label.style.transform = `translate(${hoverEvt.clientX - r.left + 14}px, ${hoverEvt.clientY - r.top - 10}px)`;
                label.hidden = false;
            } else label.hidden = true;
        }
        renderer.render(scene, camera);
    });
}

// =====================================================================
// 2. Football: keepy-uppy
// =====================================================================
{
    const fig = document.getElementById('ball-play');
    const canvas = document.getElementById('ball-canvas');
    const countEl = document.getElementById('ball-count');
    const bestEl = document.getElementById('ball-best');
    const renderer = makeRenderer(canvas);
    renderer.shadowMap.enabled = true;
    const scene = new THREE.Scene();
    const camera = new THREE.PerspectiveCamera(40, 1, .1, 100);
    camera.position.set(0, 2.6, 9.5);
    camera.lookAt(0, 2.3, 0);
    fit(renderer, camera, fig);

    scene.add(new THREE.HemisphereLight(0xdff2ff, 0x3a6b2a, 1.1));
    const sunL = new THREE.DirectionalLight(0xfff1d6, 2);
    sunL.position.set(4, 8, 5);
    sunL.castShadow = true;
    sunL.shadow.mapSize.set(1024, 1024);
    sunL.shadow.camera.left = sunL.shadow.camera.bottom = -6;
    sunL.shadow.camera.right = sunL.shadow.camera.top = 6;
    scene.add(sunL);

    // striped pitch with a painted line
    const grass = canvasTex(512, 512, (g, w, h) => {
        for (let i = 0; i < 8; i++) { g.fillStyle = i % 2 ? '#3f8a3a' : '#4b9a43'; g.fillRect(0, i * h / 8, w, h / 8); }
        g.globalAlpha = .18;
        for (let i = 0; i < 9000; i++) { g.fillStyle = rand() > .5 ? '#2c6b28' : '#6fbf5f'; g.fillRect(rand() * w, rand() * h, 1, 3); }
        g.globalAlpha = 1;
        g.fillStyle = 'rgba(255,255,255,.85)'; g.fillRect(0, h * .3, w, 6);
    });
    grass.wrapS = grass.wrapT = THREE.RepeatWrapping;
    grass.repeat.set(2, 2);
    const ground = new THREE.Mesh(new THREE.PlaneGeometry(40, 30), new THREE.MeshStandardMaterial({ map: grass, roughness: 1 }));
    ground.rotation.x = -Math.PI / 2;
    ground.receiveShadow = true;
    scene.add(ground);

    // goal behind
    const post = new THREE.MeshStandardMaterial({ color: 0xffffff, roughness: .4 });
    const goal = new THREE.Group();
    [[-3.6, 1.2, 0, .1, 2.4, .1], [3.6, 1.2, 0, .1, 2.4, .1], [0, 2.4, 0, 7.3, .1, .1]].forEach(([x, y, z, sx, sy, sz]) => {
        const m = new THREE.Mesh(new THREE.BoxGeometry(sx, sy, sz), post);
        m.position.set(x, y, z);
        m.castShadow = true;
        goal.add(m);
    });
    const netTex = canvasTex(256, 128, (g, w, h) => {
        g.strokeStyle = 'rgba(255,255,255,.55)'; g.lineWidth = 1.5;
        for (let x = 0; x <= w; x += 10) { g.beginPath(); g.moveTo(x, 0); g.lineTo(x, h); g.stroke(); }
        for (let y = 0; y <= h; y += 10) { g.beginPath(); g.moveTo(0, y); g.lineTo(w, y); g.stroke(); }
    });
    const net = new THREE.Mesh(new THREE.PlaneGeometry(7.2, 2.35), new THREE.MeshBasicMaterial({ map: netTex, transparent: true, depthWrite: false }));
    net.position.set(0, 1.2, -1.2);
    goal.add(net);
    goal.position.z = -6;
    scene.add(goal);

    // classic black-and-white ball: 12 black pentagons + 20 white hexagons, with seams
    const R = .5;
    const ballGeo = new THREE.SphereGeometry(R, 96, 72);
    {
        const phi = (1 + Math.sqrt(5)) / 2;
        const ico = [[-1, phi, 0], [1, phi, 0], [-1, -phi, 0], [1, -phi, 0], [0, -1, phi], [0, 1, phi], [0, -1, -phi], [0, 1, -phi], [phi, 0, -1], [phi, 0, 1], [-phi, 0, -1], [-phi, 0, 1]]
            .map(v => new THREE.Vector3(...v).normalize());
        const faces = new THREE.IcosahedronGeometry(1, 0);
        const fp = faces.attributes.position, hex = [];
        for (let i = 0; i < fp.count; i += 3) {
            hex.push(new THREE.Vector3().fromBufferAttribute(fp, i).add(new THREE.Vector3().fromBufferAttribute(fp, i + 1)).add(new THREE.Vector3().fromBufferAttribute(fp, i + 2)).normalize());
        }
        const centres = [...ico.map(v => [v, 1]), ...hex.map(v => [v, 0])];
        const p = ballGeo.attributes.position, col = [], v = new THREE.Vector3();
        for (let i = 0; i < p.count; i++) {
            v.fromBufferAttribute(p, i).normalize();
            let best = -2, second = -2, black = 0;
            centres.forEach(([c, b]) => {
                const dot = v.dot(c) * (b ? 1.035 : 1); // pentagons a touch bigger, like a real ball
                if (dot > best) { second = best; best = dot; black = b; } else if (dot > second) second = dot;
            });
            const seam = best - second < .012 ? .35 : 1;
            const c = black ? .07 : .96;
            col.push(c * seam, c * seam, c * seam);
        }
        ballGeo.setAttribute('color', new THREE.Float32BufferAttribute(col, 3));
    }
    const ball = new THREE.Mesh(ballGeo, new THREE.MeshPhysicalMaterial({ vertexColors: true, roughness: .35, clearcoat: .6, clearcoatRoughness: .3 }));
    ball.castShadow = true;
    scene.add(ball);

    const S = { x: 0, y: R, vx: 0, vy: 0, spin: 0, count: 0, best: +(localStorage.getItem('tobi-keepy-best') || 0) };
    bestEl.textContent = S.best;
    const kick = (e) => {
        // forgiving hit test: anywhere near the ball on screen counts
        const r = canvas.getBoundingClientRect();
        const sp = ball.position.clone().project(camera);
        const bx = (sp.x + 1) / 2 * r.width + r.left, by = (1 - sp.y) / 2 * r.height + r.top;
        const pxR = R / (camera.position.distanceTo(ball.position) * Math.tan(THREE.MathUtils.degToRad(camera.fov / 2))) * r.height / 2;
        const dx = e.clientX - bx, dy = e.clientY - by;
        if (Math.hypot(dx, dy) > pxR * 1.9) return;
        // hit the left side and it goes right, and the other way round
        S.vy = 7.4 + rand() * .8;
        S.vx = clamp(-dx / pxR * 1.6 + (rand() - .5) * .6, -3.2, 3.2);
        S.spin = -S.vx * 4;
        S.count++;
        countEl.textContent = S.count;
        if (S.count > S.best) { S.best = S.count; bestEl.textContent = S.best; localStorage.setItem('tobi-keepy-best', S.best); }
        if (S.count === 10) say('10 touches. Respect.');
        if (S.count === 25) say('25! You should be on my team.');
        fig.classList.remove('dropped');
    };
    canvas.addEventListener('pointerdown', kick);
    canvas.addEventListener('keydown', e => {
        if (e.key === ' ' || e.key === 'Enter') {
            e.preventDefault();
            const r = canvas.getBoundingClientRect(), sp = ball.position.clone().project(camera);
            kick({ clientX: (sp.x + 1) / 2 * r.width + r.left, clientY: (1 - sp.y) / 2 * r.height + r.top });
        }
    });

    whileVisible(fig, dt => {
        S.vy -= 14 * dt;
        S.x += S.vx * dt;
        S.y += S.vy * dt;
        if (Math.abs(S.x) > 3.3) { S.x = Math.sign(S.x) * 3.3; S.vx *= -.7; S.spin *= -1; }
        if (S.y < R) {
            S.y = R;
            if (S.vy < -1.5 && S.count > 0) { S.count = 0; countEl.textContent = 0; fig.classList.add('dropped'); }
            S.vy = Math.abs(S.vy) > 1.5 ? -S.vy * .45 : 0;
            S.vx *= .8;
            S.spin *= .8;
        }
        ball.position.set(S.x, S.y, 0);
        ball.rotation.z += S.spin * dt;
        ball.rotation.x += S.vy * dt * .3;
        renderer.render(scene, camera);
    });
}

// =====================================================================
// 3. Robotics: drive the rover
// =====================================================================
{
    const fig = document.getElementById('rover-play');
    const canvas = document.getElementById('rover-canvas');
    const status = document.getElementById('rover-status');
    const renderer = makeRenderer(canvas);
    renderer.shadowMap.enabled = true;
    const scene = new THREE.Scene();
    const camera = new THREE.PerspectiveCamera(40, 1, .1, 100);
    camera.position.set(0, 11, 10.5);
    camera.lookAt(0, 0, .6);
    fit(renderer, camera, fig);

    scene.add(new THREE.HemisphereLight(0xffffff, 0x445544, 1.1));
    const key = new THREE.DirectionalLight(0xffffff, 1.8);
    key.position.set(-4, 9, 6);
    key.castShadow = true;
    key.shadow.mapSize.set(1024, 1024);
    key.shadow.camera.left = key.shadow.camera.bottom = -9;
    key.shadow.camera.right = key.shadow.camera.top = 9;
    scene.add(key);

    // competition field: grey foam tiles with tape lines
    const W = 7, D = 4.6;
    const field = canvasTex(1024, 680, (g, w, h) => {
        g.fillStyle = '#5b5f66'; g.fillRect(0, 0, w, h);
        for (let x = 0; x < w; x += w / 6) for (let y = 0; y < h; y += h / 4) {
            g.fillStyle = `rgba(255,255,255,${.02 + rand() * .04})`; g.fillRect(x + 2, y + 2, w / 6 - 4, h / 4 - 4);
            g.strokeStyle = 'rgba(0,0,0,.35)'; g.lineWidth = 3; g.strokeRect(x, y, w / 6, h / 4);
        }
        g.strokeStyle = '#f2f2f2'; g.lineWidth = 8;
        g.beginPath(); g.moveTo(w / 2, 0); g.lineTo(w / 2, h); g.stroke();
        g.strokeStyle = '#3c78d8'; g.strokeRect(14, 14, w - 28, h - 28);
    });
    const floor = new THREE.Mesh(new THREE.PlaneGeometry(W * 2, D * 2), new THREE.MeshStandardMaterial({ map: field, roughness: .95 }));
    floor.rotation.x = -Math.PI / 2;
    floor.receiveShadow = true;
    scene.add(floor);
    const wallMat = new THREE.MeshStandardMaterial({ color: 0xd9dde3, roughness: .5 });
    [[0, -D, W * 2 + .3, .3], [0, D, W * 2 + .3, .3], [-W, 0, .3, D * 2], [W, 0, .3, D * 2]].forEach(([x, z, sx, sz]) => {
        const m = new THREE.Mesh(new THREE.BoxGeometry(sx, .5, sz), wallMat);
        m.position.set(x, .25, z);
        m.castShadow = m.receiveShadow = true;
        scene.add(m);
    });

    // parking box
    const boxTex = canvasTex(256, 256, (g, w) => {
        g.strokeStyle = '#ffd23f'; g.lineWidth = 22; g.strokeRect(11, 11, w - 22, w - 22);
        g.fillStyle = 'rgba(255,210,63,.12)'; g.fillRect(22, 22, w - 44, w - 44);
    });
    const park = new THREE.Mesh(new THREE.PlaneGeometry(2.1, 2.1), new THREE.MeshBasicMaterial({ map: boxTex, transparent: true, depthWrite: false }));
    park.rotation.x = -Math.PI / 2;
    park.position.y = .01;
    scene.add(park);

    // cones
    const coneMat = new THREE.MeshStandardMaterial({ color: 0xff7a1a, roughness: .6 });
    const stripeMat = new THREE.MeshStandardMaterial({ color: 0xffffff, roughness: .6 });
    const cones = Array.from({ length: 5 }, () => {
        const c = new THREE.Group();
        const body = new THREE.Mesh(new THREE.ConeGeometry(.24, .7, 24), coneMat);
        body.position.y = .35;
        const band = new THREE.Mesh(new THREE.CylinderGeometry(.13, .16, .1, 24), stripeMat);
        band.position.y = .4;
        const base = new THREE.Mesh(new THREE.BoxGeometry(.5, .05, .5), coneMat);
        base.position.y = .025;
        [body, band, base].forEach(m => { m.castShadow = true; c.add(m); });
        scene.add(c);
        return { c, vx: 0, vz: 0, tip: 0, fallen: false };
    });

    // the rover: aluminium channel chassis, four wheels, control hub, battery and a depth camera on a mast
    const rover = new THREE.Group();
    scene.add(rover);
    const alu = new THREE.MeshStandardMaterial({ color: 0xc9ced6, metalness: .7, roughness: .35 });
    const holeTex = canvasTex(256, 32, (g, w, h) => {
        g.fillStyle = '#c9ced6'; g.fillRect(0, 0, w, h);
        g.fillStyle = '#3a3d42';
        for (let x = 8; x < w; x += 16) { g.beginPath(); g.arc(x, h / 2, 4.5, 0, 7); g.fill(); }
    });
    holeTex.wrapS = THREE.RepeatWrapping;
    const channel = new THREE.MeshStandardMaterial({ map: holeTex, metalness: .6, roughness: .4 });
    const dark = new THREE.MeshStandardMaterial({ color: 0x1d1f23, roughness: .6 });
    const rubber = new THREE.MeshStandardMaterial({ color: 0x26282c, roughness: .95 });
    const add = (geo, mat, x, y, z, parent = rover) => { const m = new THREE.Mesh(geo, mat); m.position.set(x, y, z); m.castShadow = true; parent.add(m); return m; };
    [-.55, .55].forEach(x => add(new THREE.BoxGeometry(.12, .18, 1.7), [alu, alu, alu, alu, channel, channel], x, .38, 0));
    [-.7, 0, .7].forEach(z => add(new THREE.BoxGeometry(1.1, .1, .1), alu, 0, .42, z));
    add(new THREE.BoxGeometry(1.0, .03, 1.5), new THREE.MeshStandardMaterial({ color: 0x2a3140, roughness: .3, transparent: true, opacity: .85 }), 0, .48, 0);
    const hub = add(new THREE.BoxGeometry(.5, .14, .4), dark, -.15, .56, -.25);
    const led = add(new THREE.SphereGeometry(.035, 12, 8), new THREE.MeshBasicMaterial({ color: 0x3fd36b }), -.32, .64, -.1);
    add(new THREE.BoxGeometry(.3, .2, .55), new THREE.MeshStandardMaterial({ color: 0x15161a, roughness: .5 }), .25, .59, -.25);
    add(new THREE.BoxGeometry(.31, .05, .2), new THREE.MeshStandardMaterial({ color: 0xffd23f }), .25, .7, -.25);
    add(new THREE.CylinderGeometry(.03, .03, .6, 10), alu, 0, .8, .55);
    add(new THREE.BoxGeometry(.5, .14, .12), dark, 0, 1.12, .58);
    [-.15, .15].forEach(x => add(new THREE.CylinderGeometry(.035, .035, .02, 16), new THREE.MeshPhysicalMaterial({ color: 0x0a0a0a, roughness: .05, clearcoat: 1 }), x, 1.12, .645).rotation.x = Math.PI / 2);
    add(new THREE.CylinderGeometry(.01, .01, .45, 6), dark, -.4, .8, -.6);
    hub.userData.led = led;
    const treadTex = canvasTex(256, 32, (g, w, h) => {
        g.fillStyle = '#26282c'; g.fillRect(0, 0, w, h);
        g.fillStyle = '#3b3e44';
        for (let x = 0; x < w; x += 12) g.fillRect(x, 0, 6, h);
    });
    treadTex.wrapS = THREE.RepeatWrapping;
    const wheels = [];
    [[-.72, .6], [.72, .6], [-.72, -.6], [.72, -.6]].forEach(([x, z]) => {
        const wGroup = new THREE.Group();
        wGroup.position.set(x, .3, z);
        rover.add(wGroup);
        const tire = add(new THREE.CylinderGeometry(.3, .3, .2, 32), [new THREE.MeshStandardMaterial({ map: treadTex, roughness: .95 }), rubber, rubber], 0, 0, 0, wGroup);
        tire.rotation.z = Math.PI / 2;
        const rim = add(new THREE.CylinderGeometry(.17, .17, .22, 6), alu, 0, 0, 0, wGroup);
        rim.rotation.z = Math.PI / 2;
        wheels.push(wGroup);
    });

    const R = { x: -4.5, z: 2, h: Math.PI * .75, v: 0, parks: 0, parkedT: 0 };
    const keys = new Set();
    const driving = new Set();
    const keyMap = { ArrowUp: 'up', KeyW: 'up', ArrowDown: 'down', KeyS: 'down', ArrowLeft: 'left', KeyA: 'left', ArrowRight: 'right', KeyD: 'right' };
    canvas.addEventListener('keydown', e => { if (keyMap[e.code]) { keys.add(keyMap[e.code]); e.preventDefault(); } });
    canvas.addEventListener('keyup', e => keys.delete(keyMap[e.code]));
    canvas.addEventListener('blur', () => keys.clear());
    canvas.addEventListener('pointerdown', () => canvas.focus({ preventScroll: true }));
    fig.querySelectorAll('[data-drive]').forEach(b => {
        const d = b.dataset.drive;
        const on = e => { e.preventDefault(); driving.add(d); b.setPointerCapture?.(e.pointerId); };
        const off = () => driving.delete(d);
        b.addEventListener('pointerdown', on);
        b.addEventListener('pointerup', off);
        b.addEventListener('pointercancel', off);
        b.addEventListener('lostpointercapture', off);
    });

    function placeCourse() {
        park.position.x = (rand() * 2 - 1) * (W - 1.6);
        park.position.z = (rand() * 2 - 1) * (D - 1.6);
        if (Math.hypot(park.position.x - R.x, park.position.z - R.z) < 3) park.position.x = -park.position.x || 3;
        cones.forEach(o => {
            let x, z;
            do { x = (rand() * 2 - 1) * (W - .8); z = (rand() * 2 - 1) * (D - .8); }
            while (Math.hypot(x - park.position.x, z - park.position.z) < 1.8 || Math.hypot(x - R.x, z - R.z) < 1.6);
            o.c.position.set(x, 0, z);
            o.c.rotation.set(0, 0, 0);
            o.vx = o.vz = o.tip = 0;
            o.fallen = false;
        });
    }
    placeCourse();

    whileVisible(fig, (dt, time) => {
        const want = k => keys.has(k) || driving.has(k);
        const throttle = (want('up') ? 1 : 0) - (want('down') ? 1 : 0);
        const steer = (want('left') ? 1 : 0) - (want('right') ? 1 : 0);
        R.v = damp(R.v, throttle * 3.2, throttle ? 3 : 5, dt);
        R.h += steer * dt * 2.4 * (Math.abs(R.v) > .1 ? Math.sign(R.v) : 1);
        R.x = clamp(R.x + Math.sin(R.h) * R.v * dt, -W + .85, W - .85);
        R.z = clamp(R.z + Math.cos(R.h) * R.v * dt, -D + .85, D - .85);
        rover.position.set(R.x, 0, R.z);
        rover.rotation.y = R.h;
        rover.rotation.x = -R.v * .015; // a little squat when it accelerates
        wheels.forEach((w, i) => { w.rotation.x += (R.v + (i % 2 ? -steer : steer) * .8) * dt / .3; });
        hub.userData.led.material.color.setHex(Math.sin(time * 6) > 0 ? 0x3fd36b : 0x1a5c2c);

        cones.forEach(o => {
            if (!o.fallen && Math.hypot(o.c.position.x - R.x, o.c.position.z - R.z) < .95) {
                o.fallen = true;
                o.vx = Math.sin(R.h) * (Math.abs(R.v) + 1.5) * Math.sign(R.v || 1);
                o.vz = Math.cos(R.h) * (Math.abs(R.v) + 1.5) * Math.sign(R.v || 1);
                o.c.rotation.y = Math.atan2(o.vx, o.vz);
            }
            if (o.fallen) {
                o.c.position.x = clamp(o.c.position.x + o.vx * dt, -W + .4, W - .4);
                o.c.position.z = clamp(o.c.position.z + o.vz * dt, -D + .4, D - .4);
                o.vx *= Math.pow(.05, dt); o.vz *= Math.pow(.05, dt);
                o.tip = damp(o.tip, Math.PI / 2 - .2, 6, dt);
                o.c.rotation.x = o.tip;
                o.c.position.y = Math.sin(o.tip) * .2;
            }
        });

        const inBox = Math.abs(R.x - park.position.x) < .6 && Math.abs(R.z - park.position.z) < .6 && Math.abs(R.v) < .3;
        if (inBox) {
            R.parkedT += dt;
            if (R.parkedT > .6 && R.parkedT - dt <= .6) {
                R.parks++;
                const down = cones.filter(o => o.fallen).length;
                status.textContent = down ? `Parked. ${down} cone${down > 1 ? 's' : ''} down, though.` : 'Parked clean. Nice driving.';
                if (R.parks === 1) say(down ? 'Parked. The cones disagree.' : 'Clean park. Hire this driver.');
                setTimeout(() => { placeCourse(); status.textContent = `Parks: ${R.parks}. Find the next box.`; }, 1600);
            }
        } else R.parkedT = 0;
        park.material.opacity = inBox ? .6 + Math.sin(time * 10) * .4 : 1;
        renderer.render(scene, camera);
    });
}
