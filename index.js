// =====================================================================
// Content: the six projects worth a visitor's time
// =====================================================================
const projects = [
    {
        name: 'Driver Watch', kind: 'AI + computer vision', badge: 'Runs in the browser, no extra hardware',
        lead: 'Spots driver fatigue in real time from a phone camera, sounds an alarm, records dashcam footage and sends GPS alerts over WhatsApp. No extra hardware.',
        tags: ['TensorFlow.js', 'Computer vision', 'Supabase', 'Twilio', 'Capacitor'],
        points: [
            'A face model runs in the browser and fires an alarm when your eyes stay closed too long.',
            'Records dashcam footage and sends your location to emergency contacts over WhatsApp.',
            'A fleet dashboard lets companies see alerts across all their drivers.',
        ],
        links: [['Visit driverwatch.tech', 'https://driverwatch.tech'], ['Code', 'https://github.com/oteniyatobi/drive--watch']],
        visual: { type: 'browser', img: 'images/work/driverwatch.jpg' },
    },
    {
        name: 'PARC 2025 Rover', kind: 'Robotics', badge: '2nd overall + Best Live Demonstration',
        lead: 'A four-wheeled outdoor rover our ALU team built and ran at the Pan-African Robotics Competition in Dakar, judged by VEX Robotics, the Mastercard Foundation, IEEE CSS and DAUST.',
        tags: ['Rover', 'Embedded', 'Sensors', 'Field testing'],
        points: [
            'The rover had to cross an outdoor turf track reliably under competition conditions.',
            '2nd overall against university teams from across Africa, on our debut.',
            'The live run earned the Best Live Demonstration Award.',
        ],
        links: [['ALU Robotics Club', 'https://alu-robotics-club.vercel.app'], ['Lab photos', '#lab']],
        visual: { type: 'photo', img: 'images/lab/lab-05.jpg', caption: 'A build session with the ALU Robotics Club' },
    },
    {
        name: 'TROJAN', kind: 'Cybersecurity', badge: 'Team project, in development',
        lead: 'An AI-assisted security platform that helps small businesses spot suspicious activity and understand alerts in plain language, without a security team.',
        tags: ['React', 'Supabase RLS', 'Docker', 'Python'],
        points: [
            'Overview, Alerts, Findings, Scans, Health and Settings dashboards.',
            "Row-level security keeps each organisation's alerts and findings separate.",
            'A Dockerised scan worker is in progress; scans are still demo data today.',
        ],
        links: [['Live demo', 'https://trojan-cyb.vercel.app'], ['Code', 'https://github.com/oteniyatobi/Trojan-Cyb']],
        visual: { type: 'logo', img: 'images/work/trojan-logo.png' },
    },
    {
        name: '"Hey Tobi"', kind: 'Voice AI for Windows', badge: 'Runs on boot, private by design',
        lead: 'A Siri-style assistant for the PC. Say "Hey Tobi", speak naturally, and it works out what you meant, does it and talks back.',
        tags: ['Python', 'RealtimeSTT', 'Whisper', 'Groq', 'Text to speech'],
        points: [
            'Wake word and speech recognition run locally: no audio leaves the machine.',
            'The Groq API turns what you said into an action with near-instant responses.',
            'Speaks back offline and lives in the system tray from the moment the PC boots.',
        ],
        links: [['Code', 'https://github.com/oteniyatobi/siri-for-windows-TOBBIE-']],
        visual: { type: 'voice' },
    },
    {
        name: 'RealSense Monitor', kind: 'Robotics tooling', badge: 'Python + Win32',
        lead: 'Depth cameras fail quietly: one bad cable and the robot is blind. This tool shows instantly whether Intel RealSense D405 and D455 cameras are connected, and how fast.',
        tags: ['Python', 'OpenCV', 'pyrealsense2', 'Win32 API'],
        points: [
            'Reads the Windows USB device list directly, so the check never blocks the camera.',
            'Cross-checks with the RealSense SDK to tell a faulty connection from a missing one.',
            'Shows USB speed, opens live colour and depth on request, and logs every plug and unplug.',
        ],
        links: [],
        note: 'Internal tool, code not public.',
        visual: { type: 'depth' },
    },
    {
        name: 'Urban Mobility Explorer', kind: 'Data engineering', badge: 'Live, with a REST API',
        lead: 'A dashboard and REST API for exploring a month of New York yellow taxi trips: millions of real records, cleaned and made explorable in the browser.',
        tags: ['Flask', 'MySQL', 'SQLAlchemy', 'JavaScript'],
        points: [
            'Server-side filters by pickup date, payment type and zone.',
            'Paginated trips with a detail view, plus charts by hour and payment type.',
        ],
        links: [['Open the dashboard', 'https://taxi.thetobi.tech'], ['Watch the demo', 'https://youtu.be/H2avaVy0rmI'], ['Code', 'https://github.com/oteniyatobi/urban-mobility-data-explorer']],
        visual: { type: 'browser', img: 'images/work/taxi.jpg' },
    },
];

const labPhotos = [
    'Rover chassis, wired and ready', 'Drive base with a linear slide', 'Wiring the motor controller',
    'Wheels on, final checks', 'Two robots, one very full table', 'Carrying the build to the floor',
    'Drive test', 'The team after the session', 'Fitting the drivetrain', 'Mounting the slide',
    'Debugging around the table', 'Floor test, round two',
];

const certs = [
    { name: 'Cyber Security', issuer: 'ALX Africa', desc: 'Graduated from the full Cyber Security programme after passing every course and assessment.', verify: 'https://ehub.alxafrica.com/ob3/verify-certificate/bf9a4c1c-6659-4c88-9da8-898b263c1383', img: 'images/alx-cybersecurity-certificate-oteniya-oluwatobi-jeremiah.jpg' },
    { name: 'AI Career Essentials', issuer: 'ALX Africa', desc: 'Six weeks on AI tools, workflow automation and career skills.', verify: 'https://drive.google.com/file/d/1gbwdAor5UWULD8bfTPhOy1_S0bzVOcto/view?usp=sharing' },
    { name: 'AI for Developers II', issuer: 'ALX Africa', desc: 'AI integration, prompt engineering and building AI-powered apps.', verify: 'https://drive.google.com/file/d/10nijJwR3U2mDVq-x7Lj9ht-TkaP4EhFZ/view?usp=sharing', img: 'images/164-ai-for-developers-ii-certificate-oteniya-oluwatobi-jeremiah.png' },
    { name: 'Pathway Foundations', issuer: 'ALX Africa', desc: 'Eight-month programme in tech fundamentals and career skills.', verify: 'https://drive.google.com/file/d/1XxWMyYDHeytlVbm8pwgF06hAw49Cvnfu/view?usp=sharing', img: 'images/alx-pathway-foundations-certificate-oteniya-oluwatobi-jeremiah.png' },
    { name: 'Critical Thinking', issuer: 'Eduta Inc. Canada', desc: 'Reasoning skills and practical habits for professional growth.', verify: 'https://drive.google.com/file/d/13sYOyVU4DmGH6D8zLzS7pvm-uMK-IwJP/view?usp=sharing', img: 'images/critical-thinking-certificate-oteniya-oluwatobi-jeremiah.png' },
    { name: 'Prompt Engineering', issuer: 'Eduta Inc. Canada', desc: 'DeepSeek R1 basics and practical prompting techniques.', verify: 'https://drive.google.com/file/d/11bmelY2Wl8csTp_ZoYvX8dIHSBw8YDuN/view?usp=sharing', img: 'images/prompt-engineering-certificate-oteniya-oluwatobi-jeremiah.png' },
];

// =====================================================================
// Helpers
// =====================================================================
const el = (tag, props = {}, ...kids) => {
    const n = Object.assign(document.createElement(tag), props);
    kids.flat().forEach(k => k != null && n.append(k));
    return n;
};
const extLink = (text, href, cls = '') => {
    const internal = href.startsWith('#');
    return el('a', { href, className: cls, textContent: text, ...(internal ? {} : { target: '_blank', rel: 'noopener noreferrer' }) });
};
const reduceMotion = matchMedia('(prefers-reduced-motion: reduce)').matches;
const canHover = matchMedia('(hover: hover)').matches;
const clamp = (v, a, b) => Math.max(a, Math.min(b, v));
const onceVisible = (node, fn, threshold = .3) => {
    const io = new IntersectionObserver(([e]) => { if (e.isIntersecting) { io.disconnect(); fn(); } }, { threshold });
    io.observe(node);
};
const say = (text, move) => dispatchEvent(new CustomEvent('tobi:say', { detail: { text, move } }));

// =====================================================================
// Work slides
// =====================================================================
const track = document.getElementById('work-track');
function visual(v) {
    if (v.type === 'browser') return el('figure', { className: 'visual browser' }, el('img', { src: v.img, alt: '', loading: 'lazy' }));
    if (v.type === 'photo') return el('figure', { className: 'visual' }, el('img', { src: v.img, alt: '', loading: 'lazy' }), el('figcaption', { textContent: v.caption }));
    if (v.type === 'logo') return el('figure', { className: 'visual logo' },
        el('img', { src: v.img, alt: 'TROJAN logo', loading: 'lazy' }),
        el('div', { className: 'alerts', ariaHidden: 'true' },
            el('div', { textContent: 'Login from a new country. Probably you, but check.' }),
            el('div', { textContent: 'Port 3389 open to the internet. Close it.' }),
            el('div', { textContent: '41 failed logins in 2 minutes. Account locked.' })));
    if (v.type === 'voice') {
        const wave = el('div', { className: 'wave', ariaHidden: 'true' });
        for (let i = 0; i < 28; i++) {
            const b = el('i');
            b.style.setProperty('--h', `${30 + Math.round(Math.abs(Math.sin(i * .7)) * 90)}px`);
            b.style.animationDelay = `${(i % 7) * .09}s`;
            wave.append(b);
        }
        return el('figure', { className: 'visual voice' }, wave, el('q', { textContent: 'Hey Tobi, open my notes' }));
    }
    if (v.type === 'depth') return el('figure', { className: 'visual depth' },
        el('div', { className: 'status' },
            el('span', { textContent: 'D455  connected  USB 3.2' }),
            el('span', { className: 'warn', textContent: 'D405  connected  USB 2.1, check cable' })));
}
projects.forEach((p, i) => {
    const more = el('button', { type: 'button', className: 'btn btn-light more', textContent: 'How it works' });
    more.addEventListener('click', () => openDrawer(p));
    const slide = el('article', { className: 'slide', ariaLabel: `${p.name}, project ${i + 1} of ${projects.length}` },
        el('div', { className: 'slide-text' },
            el('p', { className: 'slide-kind', textContent: p.kind }),
            el('h3', { textContent: p.name }),
            el('span', { className: 'badge', textContent: p.badge }),
            el('p', { className: 'lead', textContent: p.lead }),
            el('ul', { className: 'tags' }, p.tags.map(t => el('li', { textContent: t }))),
            el('div', { className: 'slide-actions' }, more, p.links.slice(0, 1).map(([t, h]) => extLink(t, h, 'btn btn-ghost')))),
        visual(p.visual));
    track.append(slide);
});

// project drawer
const drawer = document.getElementById('drawer');
const drawerBody = document.getElementById('drawer-body');
function openDrawer(p) {
    drawerBody.replaceChildren(
        el('p', { className: 'kicker', textContent: p.kind }),
        el('h3', { id: 'drawer-title', textContent: p.name }),
        el('span', { className: 'badge', textContent: p.badge }),
        el('p', { className: 'lead', textContent: p.lead }),
        el('ul', { className: 'points' }, p.points.map(t => el('li', { textContent: t }))),
        el('ul', { className: 'tags' }, p.tags.map(t => el('li', { textContent: t }))),
        p.note ? el('p', { className: 'note', textContent: p.note }) : null,
        p.links.length ? el('div', { className: 'links' }, p.links.map(([t, h], i) => extLink(t, h, `btn ${i ? 'btn-outline' : 'btn-dark'}`))) : null,
    );
    drawer.showModal();
    drawer.scrollTop = 0;
}
document.getElementById('drawer-close').addEventListener('click', () => drawer.close());
drawer.addEventListener('click', e => {
    if (e.target === drawer || e.target.closest('a[href^="#"]')) drawer.close();
});

// =====================================================================
// Scroll engine: stacking sheets + sideways work + progress
// =====================================================================
const panels = [...document.querySelectorAll('.panel')];
panels.forEach(p => p.append(el('div', { className: 'shade', ariaHidden: 'true' })));
const work = document.getElementById('work');
const meter = document.getElementById('work-meter');
const visuals = [...track.querySelectorAll('.visual')];
const progress = document.getElementById('progress');
const manifesto = document.getElementById('manifesto');

// a panel taller than the screen sticks only once its bottom reaches the bottom of the screen
function measure() {
    panels.forEach(p => p.style.setProperty('--stick', `${Math.min(0, innerHeight - p.offsetHeight)}px`));
    work.style.height = `${(projects.length - 1) * 100 + 160}vh`;
}

// split the manifesto into words
const words = manifesto.textContent.trim().split(/\s+/).map(w => el('span', { className: 'w', textContent: w }));
manifesto.textContent = '';
words.forEach((w, i) => manifesto.append(w, i < words.length - 1 ? ' ' : ''));

function onScroll() {
    const vh = innerHeight;
    const max = document.documentElement.scrollHeight - vh;
    progress.style.transform = `scaleX(${max > 0 ? scrollY / max : 0})`;

    // the sheet underneath sinks back and darkens as the next one covers it
    if (!reduceMotion) {
        panels.forEach((p, i) => {
            const next = panels[i + 1];
            const cover = next ? clamp((vh - next.getBoundingClientRect().top) / vh, 0, 1) : 0;
            p.style.transform = cover ? `scale(${1 - cover * .07})` : '';
            p.lastElementChild.style.opacity = cover * .55;
        });
    }

    // work: vertical scroll drives the sideways track
    const r = work.getBoundingClientRect();
    const span = work.offsetHeight - vh;
    const t = clamp(-r.top / span, 0, 1);
    const travel = track.scrollWidth - innerWidth;
    track.style.transform = `translateX(${-t * travel}px)`;
    meter.style.transform = `scaleX(${t})`;
    visuals.forEach((v, i) => {
        const centre = travel * (i / (projects.length - 1));
        const off = (t * travel - centre) / innerWidth;
        v.style.setProperty('--tilt', clamp(off, -1, 1).toFixed(3));
        v.style.setProperty('--away', Math.min(1, Math.abs(off)).toFixed(3));
    });

    // manifesto lights up word by word
    if (!reduceMotion) {
        const m = manifesto.getBoundingClientRect();
        const p = (vh * .85 - m.top) / (m.height + vh * .35);
        const lit = Math.round(clamp(p, 0, 1) * words.length);
        words.forEach((w, i) => w.classList.toggle('on', i < lit));
    }
}
addEventListener('scroll', onScroll, { passive: true });
addEventListener('resize', () => { measure(); onScroll(); });

// keyboard users: tabbing into a slide scrolls the page to it
track.addEventListener('focusin', e => {
    const slide = e.target.closest('.slide');
    if (!slide) return;
    const i = [...track.children].indexOf(slide);
    const top = work.offsetTop + (work.offsetHeight - innerHeight) * (i / (projects.length - 1));
    scrollTo({ top, behavior: reduceMotion ? 'auto' : 'smooth' });
});

// =====================================================================
// About: counters + pull-and-release tags
// =====================================================================
document.querySelectorAll('.stat-num').forEach(n => {
    const to = +n.dataset.count, pre = n.dataset.prefix || '', suf = n.dataset.suffix || '';
    n.textContent = pre + (reduceMotion ? to : 0) + suf;
    onceVisible(n, () => {
        if (reduceMotion) return;
        const start = performance.now();
        const step = now => {
            const p = Math.min(1, (now - start) / 1400);
            n.textContent = pre + Math.round(to * (1 - Math.pow(1 - p, 4))) + suf;
            if (p < 1) requestAnimationFrame(step);
        };
        requestAnimationFrame(step);
    }, .8);
});

document.querySelectorAll('#stack li').forEach(tag => {
    let sx = 0, sy = 0;
    tag.addEventListener('pointerdown', e => {
        tag.setPointerCapture(e.pointerId);
        sx = e.clientX; sy = e.clientY;
        tag.classList.add('held');
        tag.style.transition = 'none';
    });
    tag.addEventListener('pointermove', e => {
        if (!tag.classList.contains('held')) return;
        const dx = e.clientX - sx, dy = e.clientY - sy;
        tag.style.transform = `translate(${dx}px, ${dy}px) rotate(${dx * .08}deg)`;
    });
    const release = () => {
        if (!tag.classList.contains('held')) return;
        tag.classList.remove('held');
        tag.style.transition = 'transform .8s cubic-bezier(.2, 2.2, .4, .8)';
        tag.style.transform = '';
    };
    tag.addEventListener('pointerup', release);
    tag.addEventListener('pointercancel', release);
});

if (canHover && !reduceMotion) {
    document.querySelectorAll('.magnetic').forEach(b => {
        b.addEventListener('pointermove', e => {
            const r = b.getBoundingClientRect();
            b.style.transform = `translate(${(e.clientX - r.left - r.width / 2) * .25}px, ${(e.clientY - r.top - r.height / 2) * .3}px)`;
        });
        b.addEventListener('pointerleave', () => { b.style.transform = ''; });
    });
    const tilt = document.querySelector('.tilt');
    tilt.addEventListener('pointermove', e => {
        const r = tilt.getBoundingClientRect();
        const x = (e.clientX - r.left) / r.width - .5, y = (e.clientY - r.top) / r.height - .5;
        tilt.style.transform = `perspective(800px) rotateY(${x * 16}deg) rotateX(${-y * 16}deg) rotate(-2deg)`;
    });
    tilt.addEventListener('pointerleave', () => { tilt.style.transform = ''; });
}

// =====================================================================
// Lab bench: photos you can throw around
// =====================================================================
const bench = document.getElementById('bench');
const lightbox = document.getElementById('lightbox');
const photos = labPhotos.map((caption, i) => {
    const src = `images/lab/lab-${String(i + 1).padStart(2, '0')}.jpg`;
    const p = el('button', { type: 'button', className: 'polaroid', ariaLabel: `${caption}. Press Enter to enlarge.` },
        el('img', { src, alt: '', loading: 'lazy', draggable: false }),
        el('span', { textContent: caption }));
    p.dataset.src = src;
    p.dataset.caption = caption;
    p.state = { x: 0, y: 0, r: 0 };
    bench.append(p);
    return p;
});
let topZ = photos.length;
const place = (p, x, y, r) => { p.state = { x, y, r }; p.style.transform = `translate(${x}px, ${y}px) rotate(${r}deg)`; };
const settle = p => { p.classList.add('settle'); setTimeout(() => p.classList.remove('settle'), 750); };
function messySpots() {
    const W = bench.clientWidth, H = bench.clientHeight, pw = photos[0].offsetWidth, ph = photos[0].offsetHeight;
    const cols = Math.max(2, Math.round(Math.sqrt(photos.length * W / H)));
    const rows = Math.ceil(photos.length / cols);
    const cw = (W - pw) / Math.max(1, cols - 1), rh = (H - ph) / Math.max(1, rows - 1);
    return photos.map((_, i) => {
        const x = (i % cols) * cw + (Math.random() - .5) * cw * .5;
        const y = Math.floor(i / cols) * rh + (Math.random() - .5) * rh * .5;
        return [clamp(x, 0, W - pw), clamp(y, 0, H - ph), (Math.random() - .5) * 28];
    }).sort(() => Math.random() - .5);
}
document.getElementById('scatter').addEventListener('click', () => messySpots().forEach((s, i) => { settle(photos[i]); place(photos[i], ...s); }));
document.getElementById('tidy').addEventListener('click', () => {
    const W = bench.clientWidth, pw = photos[0].offsetWidth, ph = photos[0].offsetHeight;
    const cols = Math.max(1, Math.floor((W - 20) / (pw + 16)));
    const gap = (W - cols * pw) / (cols + 1);
    photos.forEach((p, i) => { settle(p); place(p, gap + (i % cols) * (pw + gap), 20 + Math.floor(i / cols) * (ph + 16), (Math.random() - .5) * 3); });
});
photos.forEach(p => {
    let start = null, vx = 0, last = null;
    p.addEventListener('pointerdown', e => {
        p.setPointerCapture(e.pointerId);
        p.classList.remove('settle');
        p.classList.add('held');
        p.style.zIndex = ++topZ;
        start = { x: e.clientX - p.state.x, y: e.clientY - p.state.y };
        last = { x: e.clientX, t: performance.now() };
    });
    p.addEventListener('pointermove', e => {
        if (!start) return;
        const now = performance.now();
        vx = (e.clientX - last.x) / Math.max(1, now - last.t);
        last = { x: e.clientX, t: now };
        place(p, e.clientX - start.x, e.clientY - start.y, clamp(vx * 12, -18, 18));
    });
    const drop = () => {
        if (!start) return;
        start = null;
        p.classList.remove('held');
        settle(p);
        place(p, clamp(p.state.x + vx * 120, 0, bench.clientWidth - p.offsetWidth), clamp(p.state.y, 0, bench.clientHeight - p.offsetHeight), (Math.random() - .5) * 20);
    };
    p.addEventListener('pointerup', drop);
    p.addEventListener('pointercancel', drop);
    p.addEventListener('dblclick', () => openPhoto(p));
    p.addEventListener('click', e => { if (e.detail === 0) openPhoto(p); });
});
function openPhoto(p) {
    const img = lightbox.querySelector('img');
    img.src = p.dataset.src;
    img.alt = p.dataset.caption;
    lightbox.querySelector('p').textContent = p.dataset.caption;
    lightbox.showModal();
}
lightbox.addEventListener('click', e => { if (e.target === lightbox || e.target.closest('[data-close]')) lightbox.close(); });
requestAnimationFrame(() => {
    photos.forEach(p => place(p, bench.clientWidth / 2 - p.offsetWidth / 2, -400, 0));
    onceVisible(bench, () => {
        const spots = messySpots();
        photos.forEach((p, i) => setTimeout(() => { settle(p); place(p, ...spots[i]); }, reduceMotion ? 0 : i * 90));
    }, .25);
});

// =====================================================================
// Terminal + capture the flag
// =====================================================================
const out = document.getElementById('term-out');
const form = document.getElementById('term-form');
const input = document.getElementById('term-input');
const history = [];
let hIndex = 0;
const FLAG = 'TOBI{afro_and_root}';
console.log('%cYou opened the console. Respect.', 'font-weight:bold;font-size:14px');
console.log('Second half of the flag: X2FuZF9yb290fQ==  (the first half is in the HTML source)');

const print = (...parts) => {
    const line = el('div');
    parts.forEach(p => line.append(typeof p === 'string' ? document.createTextNode(p) : p));
    out.append(line);
    out.scrollTop = out.scrollHeight;
};
const span = (cls, t) => el('span', { className: cls, textContent: t });
const commands = {
    help: () => print(
        'whoami        who is this\n',
        'projects      what I have built\n',
        'open <name>   details, e.g. open trojan\n',
        'nmap tobi     scan me (I allow it)\n',
        'contact       how to reach me\n',
        'hint          help with the flag\n',
        'submit <flag> hand in the flag\n',
        'clear         wipe the screen\n',
        span('muted', 'Up arrow for history.'),
    ),
    whoami: () => print('Oteniya Oluwatobi Jeremiah. Tobi.\nSoftware engineer in Kigali. Robotics, cybersecurity and AI.\nPARC 2025 team: 2nd overall + Best Live Demonstration.'),
    projects: () => {
        projects.forEach(p => print('  ', span('ok', p.name.padEnd(26)), span('muted', p.kind)));
        print(span('muted', 'Type open <name> for details.'));
    },
    open: arg => {
        const q = (arg || '').toLowerCase().replace(/[^a-z0-9 ]/g, '');
        const p = projects.find(x => q && x.name.toLowerCase().replace(/[^a-z0-9 ]/g, '').includes(q));
        if (!p) return print(`No project matches "${arg || ''}". Try: open rover, open trojan, open driver`);
        print(span('ok', `Opening ${p.name}...`));
        setTimeout(() => openDrawer(p), 300);
    },
    nmap: () => {
        ['Starting scan of tobi.kigali ...', 'PORT     STATE     SERVICE',
            '22/tcp   filtered  ssh            (nice try)',
            '443/tcp  open      portfolio      (you are here)',
            '1337/tcp open      robotics       PARC 2025 rover',
            '8080/tcp open      ai             driver-watch, hey-tobi',
            'Scan done. 3 services up, 0 vulnerabilities you are getting from me.',
        ].forEach((l, i) => setTimeout(() => print(i === 0 ? span('muted', l) : l), reduceMotion ? 0 : i * 180));
    },
    contact: () => print(
        'Email     ', el('a', { href: 'mailto:oluwatobijeremiahoteniya@gmail.com', textContent: 'oluwatobijeremiahoteniya@gmail.com' }), '\n',
        'GitHub    ', extLink('github.com/oteniyatobi', 'https://github.com/oteniyatobi'), '\n',
        'LinkedIn  ', extLink('linkedin.com/in/oteniya-oluwatobi-jeremiah', 'https://www.linkedin.com/in/oteniya-oluwatobi-jeremiah-a9b4a433a'),
    ),
    hint: () => print('The flag is base64, split in two.\nHalf 1 is in the page source (Ctrl+U).\nHalf 2 is in the browser console (F12).\nJoin them, decode, then: submit TOBI{...}'),
    submit: arg => {
        if ((arg || '').trim() === FLAG) {
            print(span('ok', 'Correct. Put the flag in the subject line when you email me and I will know you are serious.'));
            say('You cracked it. Respect.', 'bounce');
        } else print('Not quite. Type hint if you are stuck.');
    },
    sudo: () => print('Permission denied. You can hire me without root: type contact.'),
    hire: () => commands.contact(),
    ls: () => print('projects/  lab_photos/  .flag'),
    cat: arg => print(arg && arg.includes('flag') ? 'Nice instinct. Not that easy. Type hint.' : 'cat: nothing to read here'),
    clear: () => { out.textContent = ''; },
};
print(span('muted', 'Welcome. Type help and press Enter.'));
form.addEventListener('submit', e => {
    e.preventDefault();
    const raw = input.value.trim();
    input.value = '';
    print(span('cmd', `$ ${raw}`));
    if (!raw) return;
    history.push(raw); hIndex = history.length;
    const [cmd, ...rest] = raw.split(/\s+/);
    const run = commands[cmd.toLowerCase()];
    if (run) run(rest.join(' ')); else print(`${cmd}: command not found. Type help.`);
});
input.addEventListener('keydown', e => {
    if (e.key === 'ArrowUp' && hIndex > 0) { input.value = history[--hIndex]; e.preventDefault(); }
    if (e.key === 'ArrowDown') { hIndex = Math.min(hIndex + 1, history.length); input.value = history[hIndex] ?? ''; }
});
document.getElementById('term').addEventListener('click', e => { if (!e.target.closest('a')) input.focus({ preventScroll: true }); });
onceVisible(document.getElementById('term'), () => {
    if (reduceMotion) return commands.help();
    let i = 0;
    const t = setInterval(() => {
        input.value = 'help'.slice(0, ++i);
        if (i === 4) { clearInterval(t); setTimeout(() => form.requestSubmit(), 250); }
    }, 120);
}, .6);

// =====================================================================
// Certificates: flip cards on a draggable track
// =====================================================================
const certTrack = document.getElementById('cert-track');
certs.forEach(c => {
    const b = el('button', { type: 'button', className: 'cert', ariaLabel: `${c.name}, ${c.issuer}. Press to flip.` });
    b.append(el('div', { className: 'cert-inner' },
        el('div', { className: 'cert-face cert-front' },
            el('span', { className: 'issuer', textContent: c.issuer }),
            el('h3', { textContent: c.name }),
            el('p', { textContent: c.desc }),
            el('span', { className: 'flip-hint', textContent: 'Flip to see it' })),
        el('div', { className: 'cert-face cert-back' },
            c.img ? el('img', { src: c.img, alt: `${c.name} certificate`, loading: 'lazy' }) : el('p', { className: 'noimg', textContent: 'Verified on Google Drive.' }),
            extLink('Verify credential', c.verify, 'btn btn-light'))));
    b.addEventListener('click', e => {
        if (certTrack.dataset.dragged === '1' || e.target.closest('a')) return;
        b.classList.toggle('flipped');
    });
    certTrack.append(b);
});
let tx0 = 0, sl0 = 0, tDown = false;
certTrack.addEventListener('pointerdown', e => {
    if (e.pointerType !== 'mouse') return;
    tDown = true; tx0 = e.clientX; sl0 = certTrack.scrollLeft; certTrack.dataset.dragged = '0';
});
addEventListener('pointermove', e => {
    if (!tDown) return;
    const dx = e.clientX - tx0;
    if (Math.abs(dx) > 5) { certTrack.dataset.dragged = '1'; certTrack.classList.add('dragging'); }
    certTrack.scrollLeft = sl0 - dx;
});
addEventListener('pointerup', () => {
    if (!tDown) return;
    tDown = false;
    certTrack.classList.remove('dragging');
    setTimeout(() => { certTrack.dataset.dragged = '0'; }, 0);
});

// =====================================================================
// Contact + the corner buddy's comments
// =====================================================================
const copyBtn = document.getElementById('copy-mail');
copyBtn.addEventListener('click', async () => {
    try {
        await navigator.clipboard.writeText('oluwatobijeremiahoteniya@gmail.com');
        copyBtn.classList.add('done');
        copyBtn.querySelector('span').textContent = 'Copied';
        say('Copied. Talk soon.', 'nod');
        setTimeout(() => { copyBtn.classList.remove('done'); copyBtn.querySelector('span').textContent = 'Copy email'; }, 2200);
    } catch {
        copyBtn.querySelector('span').textContent = 'Select the address and copy it';
    }
});
document.getElementById('year').textContent = new Date().getFullYear();

const said = new Set();
const sayIO = new IntersectionObserver(entries => entries.forEach(e => {
    if (!e.isIntersecting || said.has(e.target) || !document.body.classList.contains('buddy-on')) return;
    said.add(e.target);
    say(e.target.dataset.say);
}), { threshold: .25 });
document.querySelectorAll('[data-say]').forEach(s => sayIO.observe(s));

measure();
onScroll();
addEventListener('load', () => { measure(); onScroll(); });
