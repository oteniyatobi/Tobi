// A detailed, stylised 3D Tobi: sculpted face, coily afro, earbud, plaid shirt.
// Follows the cursor, reacts to clicks, and docks in the corner as a guide once you scroll.
import * as THREE from 'three';
import { RoomEnvironment } from 'three/addons/environments/RoomEnvironment.js';

// Let the hero crash intro play on a free main thread first; building this scene freezes the page for a moment.
await new Promise(r => { if (window.__introDone) return r(); addEventListener('tobi:intro-done', r, { once: true }); setTimeout(r, 4000); });

const canvas = document.getElementById('avatar');
const stage = document.getElementById('stage');
const hero = document.getElementById('home');
const bubble = document.getElementById('bubble');
const pokeBtn = document.getElementById('poke');
const reduceMotion = matchMedia('(prefers-reduced-motion: reduce)').matches;
const small = innerWidth < 720;

let renderer;
try {
    renderer = new THREE.WebGLRenderer({ canvas, antialias: true, alpha: true });
} catch (err) {
    // no 3D available: leave the hero without the character rather than show a photo
    stage.hidden = true;
    throw err;
}
renderer.setPixelRatio(Math.min(devicePixelRatio, 2));
renderer.outputColorSpace = THREE.SRGBColorSpace;
renderer.toneMapping = THREE.ACESFilmicToneMapping;
renderer.toneMappingExposure = 1.0;
renderer.shadowMap.enabled = true;
renderer.shadowMap.type = THREE.PCFSoftShadowMap;

const scene = new THREE.Scene();
const pmrem = new THREE.PMREMGenerator(renderer);
scene.environment = pmrem.fromScene(new RoomEnvironment(), 0.04).texture;
const camera = new THREE.PerspectiveCamera(30, 1, 0.1, 100);

// ---------- Lights ----------
scene.add(new THREE.HemisphereLight(0xfff1d6, 0x8a4a33, 0.7));
const key = new THREE.DirectionalLight(0xffe2bf, 2.3);
key.position.set(-3, 4, 5);
key.castShadow = true;
key.shadow.mapSize.set(1024, 1024);
key.shadow.camera.left = key.shadow.camera.bottom = -4;
key.shadow.camera.right = key.shadow.camera.top = 4;
key.shadow.bias = -0.0005;
key.shadow.normalBias = 0.02;
scene.add(key);
const front = new THREE.DirectionalLight(0xffd6bb, 0.9);
front.position.set(1, -0.5, 6);
scene.add(front);
const rim = new THREE.DirectionalLight(0x6fd6c9, 2.4);
rim.position.set(3, 2.5, -4);
scene.add(rim);
const rim2 = new THREE.DirectionalLight(0xffb48a, 1.2);
rim2.position.set(-3.5, 1, -3);
scene.add(rim2);

// ---------- Textures ----------
function canvasTex(w, h, draw, srgb = true) {
    const c = document.createElement('canvas');
    c.width = w; c.height = h;
    draw(c.getContext('2d'), w, h);
    const t = new THREE.CanvasTexture(c);
    if (srgb) t.colorSpace = THREE.SRGBColorSpace;
    t.anisotropy = 4;
    return t;
}

// fine speckle so the skin isn't plastic-smooth
const skinBump = canvasTex(256, 256, (g, w, h) => {
    const img = g.createImageData(w, h);
    for (let i = 0; i < img.data.length; i += 4) {
        const v = 118 + Math.random() * 20;
        img.data[i] = img.data[i + 1] = img.data[i + 2] = v;
        img.data[i + 3] = 255;
    }
    g.putImageData(img, 0, 0);
}, false);
skinBump.wrapS = skinBump.wrapT = THREE.RepeatWrapping;
skinBump.repeat.set(6, 6);

// eyeball: sclera with an iris centred on the sphere's front (u = .25, v = .5)
const eyeTex = canvasTex(1024, 512, (g, w, h) => {
    const cx = w * .25, cy = h * .5, R = 116, P = 46;
    const sclera = g.createRadialGradient(cx, cy, 20, cx, cy, 300);
    sclera.addColorStop(0, '#fcf8f1');
    sclera.addColorStop(.55, '#f3ebdf');
    sclera.addColorStop(1, '#d8b4a2');
    g.fillStyle = sclera;
    g.fillRect(0, 0, w, h);
    // a few faint veins towards the corners
    g.strokeStyle = 'rgba(190,90,80,.12)';
    g.lineWidth = 1.4;
    for (let i = 0; i < 14; i++) {
        const side = i % 2 ? 1 : -1, y0 = cy + (Math.random() - .5) * 120;
        g.beginPath();
        g.moveTo(cx + side * 300, y0);
        g.bezierCurveTo(cx + side * 240, y0 + (Math.random() - .5) * 40, cx + side * 200, y0 + (Math.random() - .5) * 40, cx + side * (150 + Math.random() * 30), cy + (Math.random() - .5) * 80);
        g.stroke();
    }
    // iris: warm brown, lighter ring round the pupil, dark limbal ring at the edge
    const iris = g.createRadialGradient(cx, cy, P, cx, cy, R);
    iris.addColorStop(0, '#8a5a32');
    iris.addColorStop(.25, '#6e4425');
    iris.addColorStop(.7, '#4a2b16');
    iris.addColorStop(.9, '#2c180b');
    iris.addColorStop(1, '#0f0704');
    g.fillStyle = iris;
    g.beginPath(); g.arc(cx, cy, R, 0, Math.PI * 2); g.fill();
    // radial fibres in two tones
    for (let i = 0; i < 260; i++) {
        const a = Math.random() * Math.PI * 2, r0 = P + Math.random() * 10, r1 = R * (.75 + Math.random() * .22);
        g.strokeStyle = Math.random() < .5 ? 'rgba(196,140,80,.22)' : 'rgba(30,14,6,.28)';
        g.lineWidth = .8 + Math.random() * 1.4;
        g.beginPath();
        g.moveTo(cx + Math.cos(a) * r0, cy + Math.sin(a) * r0);
        g.quadraticCurveTo(cx + Math.cos(a + .06) * (r0 + r1) / 2, cy + Math.sin(a + .06) * (r0 + r1) / 2, cx + Math.cos(a) * r1, cy + Math.sin(a) * r1);
        g.stroke();
    }
    // collarette: a wavy ring a little out from the pupil
    g.strokeStyle = 'rgba(214,160,96,.35)';
    g.lineWidth = 3;
    g.beginPath();
    for (let i = 0; i <= 64; i++) {
        const a = (i / 64) * Math.PI * 2, r = P + 16 + Math.sin(a * 9) * 4;
        i ? g.lineTo(cx + Math.cos(a) * r, cy + Math.sin(a) * r) : g.moveTo(cx + Math.cos(a) * r, cy + Math.sin(a) * r);
    }
    g.stroke();
    const limbal = g.createRadialGradient(cx, cy, R * .82, cx, cy, R);
    limbal.addColorStop(0, 'rgba(10,5,2,0)');
    limbal.addColorStop(1, 'rgba(10,5,2,.85)');
    g.fillStyle = limbal;
    g.beginPath(); g.arc(cx, cy, R, 0, Math.PI * 2); g.fill();
    // pupil with a soft edge
    const pupil = g.createRadialGradient(cx, cy, P * .8, cx, cy, P);
    pupil.addColorStop(0, '#030201');
    pupil.addColorStop(1, 'rgba(3,2,1,0)');
    g.fillStyle = '#030201';
    g.beginPath(); g.arc(cx, cy, P * .85, 0, Math.PI * 2); g.fill();
    g.fillStyle = pupil;
    g.beginPath(); g.arc(cx, cy, P * 1.05, 0, Math.PI * 2); g.fill();
});

// fine vertical creases for the lips
const lipBump = canvasTex(256, 64, (g, w, h) => {
    g.fillStyle = '#808080'; g.fillRect(0, 0, w, h);
    for (let i = 0; i < 90; i++) {
        const x = Math.random() * w;
        g.fillStyle = `rgba(0,0,0,${.15 + Math.random() * .25})`;
        g.fillRect(x, 0, 1 + Math.random(), h);
    }
}, false);

const plaidTex = canvasTex(512, 512, (g, w) => {
    g.fillStyle = '#ece2ae';
    g.fillRect(0, 0, w, w);
    const band = (color, off, size, alpha) => {
        g.globalAlpha = alpha;
        g.fillStyle = color;
        for (let i = 0; i < w; i += 128) {
            g.fillRect(i + off, 0, size, w);
            g.fillRect(0, i + off, w, size);
        }
    };
    band('#c2b468', 0, 44, .5);
    band('#9c9458', 14, 12, .45);
    band('#2c2a26', 62, 6, .8);
    band('#2c2a26', 74, 2, .7);
    band('#ffffff', 100, 3, .35);
    g.globalAlpha = .07;
    g.fillStyle = '#000';
    for (let y = 0; y < w; y += 2) g.fillRect(0, y, w, 1);
    g.globalAlpha = 1;
});
plaidTex.wrapS = plaidTex.wrapT = THREE.RepeatWrapping;
plaidTex.repeat.set(5, 2);

// ---------- Materials ----------
const skin = new THREE.MeshPhysicalMaterial({
    color: 0x8a4e2e, roughness: .55, bumpMap: skinBump, bumpScale: .15,
    sheen: .6, sheenRoughness: .55, sheenColor: new THREE.Color(0xc4805a),
    clearcoat: .08, clearcoatRoughness: .6, envMapIntensity: .55,
});
const skinShade = skin.clone();
skinShade.color = new THREE.Color(0x74402a);
const lipMat = new THREE.MeshPhysicalMaterial({ color: 0x6a3022, roughness: .35, clearcoat: .3, clearcoatRoughness: .4, envMapIntensity: .5 });
lipMat.bumpMap = lipBump;
lipMat.bumpScale = .6;
const lipLower = lipMat.clone();
lipLower.color = new THREE.Color(0x7a382a);
const hairMat = new THREE.MeshPhysicalMaterial({
    color: 0x1c130e, roughness: .8, sheen: 1, sheenColor: new THREE.Color(0x5b3c2a), sheenRoughness: .4, envMapIntensity: .35,
});
const browMat = new THREE.MeshStandardMaterial({ color: 0x120c09, roughness: .9 });
const eyeMat = new THREE.MeshPhysicalMaterial({ map: eyeTex, roughness: .12, clearcoat: 1, clearcoatRoughness: .03, envMapIntensity: 1 });
const dark = new THREE.MeshStandardMaterial({ color: 0x140806, roughness: .9 });
const teethMat = new THREE.MeshStandardMaterial({ color: 0xf5efe4, roughness: .3 });
const tee = new THREE.MeshStandardMaterial({ color: 0x17171b, roughness: .95 });
const budMat = new THREE.MeshPhysicalMaterial({ color: 0x1b1b1f, roughness: .2, clearcoat: 1 });
const shirt = new THREE.MeshStandardMaterial({ map: plaidTex, roughness: .95, side: THREE.DoubleSide, envMapIntensity: .35 });
const buttonMat = new THREE.MeshPhysicalMaterial({ color: 0xf2eee2, roughness: .25, clearcoat: 1 });
const capMat = new THREE.MeshStandardMaterial({ color: 0x8e9095, roughness: .85 });
const capDark = new THREE.MeshStandardMaterial({ color: 0x2b2c30, roughness: .8 });

const mesh = (geo, mat, pos = [0, 0, 0], scale = [1, 1, 1], rot = [0, 0, 0]) => {
    const m = new THREE.Mesh(geo, mat);
    m.position.set(...pos);
    m.scale.set(...scale);
    m.rotation.set(...rot);
    m.castShadow = true;
    m.receiveShadow = true;
    return m;
};
const sphere = (r, w = 32, h = 24) => new THREE.SphereGeometry(r, w, h);
const tube = (pts, r, seg = 24) => new THREE.TubeGeometry(new THREE.CatmullRomCurve3(pts), seg, r, 8, false);
const V = (x, y, z) => new THREE.Vector3(x, y, z);

// ---------- Rig ----------
const rig = new THREE.Group();
scene.add(rig);
const pokeables = [];

// ---------- Body: one sculpted torso wearing an open plaid shirt over a black tee ----------
const body = new THREE.Group();
const BODY_Y = -.03;
rig.add(body);
const sstep = (a, b, x) => { const t = Math.min(1, Math.max(0, (x - a) / (b - a))); return t * t * (3 - 2 * t); };

// side profile of the torso, from the base of the neck over the shoulder and down to the waist
const TORSO = new THREE.SplineCurve([
    [.34, -1.22], [.56, -1.3], [.86, -1.43], [1.12, -1.6], [1.32, -1.84], [1.43, -2.15],
    [1.45, -2.6], [1.36, -3.25], [1.2, -4.25],
].map(([r, y]) => new THREE.Vector2(r, y)));
const ROWS = 90, COLS = 128;
const torsoPts = TORSO.getSpacedPoints(ROWS);
const FRONT_Z = .66, BACK_Z = .56;

// texture coordinates: u goes round the body (front centre at u = .5), v runs from the neck (0) to the waist (1)
const torsoV = y => {
    for (let j = 1; j <= ROWS; j++) if (torsoPts[j].y <= y) return (j - 1 + (torsoPts[j - 1].y - y) / (torsoPts[j - 1].y - torsoPts[j].y)) / ROWS;
    return 1;
};
const torsoR = y => TORSO.getPoint(torsoV(y)).x;

// the shirt's whole front is painted: plaid, the open placket, the tee, pockets, stitching and folds
const TW = 2048, TH = 1024;
const toUV = (x, y) => [(.5 + Math.asin(Math.max(-1, Math.min(1, x / torsoR(y)))) / (Math.PI * 2)) * TW, torsoV(y) * TH];
function drawPlaid(g, w, h, cell) {
    g.fillStyle = '#ece2ae';
    g.fillRect(0, 0, w, h);
    const lines = (color, off, size, alpha) => {
        g.globalAlpha = alpha;
        g.fillStyle = color;
        for (let i = -cell; i < Math.max(w, h) + cell; i += cell) {
            g.fillRect(i + off * cell / 128, 0, size * cell / 128, h);
            g.fillRect(0, i + off * cell / 128, w, size * cell / 128);
        }
    };
    lines('#c2b468', 0, 44, .5);
    lines('#9c9458', 14, 12, .45);
    lines('#2c2a26', 62, 6, .8);
    lines('#2c2a26', 74, 2, .7);
    lines('#ffffff', 100, 3, .35);
    g.globalAlpha = .06;
    g.fillStyle = '#000';
    for (let y = 0; y < h; y += 2) g.fillRect(0, y, w, 1);
    g.globalAlpha = 1;
}
const poly = (g, pts) => { g.beginPath(); pts.forEach(([x, y], i) => { const [u, v] = toUV(x, y); i ? g.lineTo(u, v) : g.moveTo(u, v); }); };
const stitch = (g, pts, color = 'rgba(60,55,40,.55)') => {
    g.save(); g.setLineDash([7, 6]); g.lineWidth = 2; g.strokeStyle = color; poly(g, pts); g.stroke(); g.restore();
};
const VNECK = [[-.36, -1.24], [-.17, -1.9], [-.05, -2.45], [.05, -2.45], [.17, -1.9], [.36, -1.24]];
const shirtCanvas = document.createElement('canvas');
shirtCanvas.width = TW; shirtCanvas.height = TH;
const foldCanvas = document.createElement('canvas');
foldCanvas.width = TW / 2; foldCanvas.height = TH / 2;
{
    const g = shirtCanvas.getContext('2d');
    drawPlaid(g, TW, TH, 150);
    // the black tee in the open neck
    g.fillStyle = '#17171b';
    poly(g, VNECK); g.closePath(); g.fill();
    // shadow the shirt casts onto the tee, and a lighter fabric edge on the shirt
    g.save(); g.lineWidth = 14; g.strokeStyle = 'rgba(0,0,0,.35)'; g.filter = 'blur(6px)';
    poly(g, VNECK.slice(0, 3)); g.stroke(); poly(g, VNECK.slice(3)); g.stroke(); g.restore();
    g.save(); g.lineWidth = 4; g.strokeStyle = 'rgba(255,250,225,.5)';
    poly(g, [[-.39, -1.24], [-.2, -1.9], [-.08, -2.5]]); g.stroke();
    poly(g, [[.39, -1.24], [.2, -1.9], [.08, -2.5]]); g.stroke(); g.restore();
    // button placket below the opening
    g.save(); g.fillStyle = 'rgba(255,250,225,.18)'; poly(g, [[-.08, -2.45], [.08, -2.45], [.08, -4.3], [-.08, -4.3]]); g.fill(); g.restore();
    stitch(g, [[-.07, -2.5], [-.07, -4.3]]); stitch(g, [[.07, -2.5], [.07, -4.3]]);
    // chest pockets: outline, stitching, flap and its shadow
    [-1, 1].forEach(s => {
        const x0 = s * .34, x1 = s * .86, top = -2.28, bot = -2.92;
        g.save(); g.fillStyle = 'rgba(0,0,0,.07)'; poly(g, [[x0, top], [x1, top], [x1, bot], [(x0 + x1) / 2, bot - .06], [x0, bot]]); g.closePath(); g.fill(); g.restore();
        stitch(g, [[x0 + s * .03, top], [x0 + s * .03, bot + .03], [(x0 + x1) / 2, bot - .03], [x1 - s * .03, bot + .03], [x1 - s * .03, top]]);
        g.save(); g.filter = 'blur(5px)'; g.fillStyle = 'rgba(0,0,0,.3)';
        poly(g, [[x0, top - .02], [x1, top - .02], [x1, top - .1], [(x0 + x1) / 2, top - .17], [x0, top - .1]]); g.closePath(); g.fill(); g.restore();
    });
    // side seams
    g.save(); g.strokeStyle = 'rgba(0,0,0,.18)'; g.lineWidth = 3;
    [.25, .75].forEach(u => { g.beginPath(); g.moveTo(u * TW, TH * .18); g.lineTo(u * TW, TH); g.stroke(); });
    g.restore();
    // soft fold shading: from the armpits toward the middle, and bunching at the waist
    g.save(); g.filter = 'blur(14px)'; g.strokeStyle = 'rgba(40,30,10,.22)'; g.lineCap = 'round';
    [-1, 1].forEach(s => {
        [[1.25, -2.35, .55, -3.0], [1.3, -2.7, .7, -3.4], [1.2, -3.5, .45, -3.75]].forEach(([ax, ay, bx, by], i) => {
            g.lineWidth = 26 - i * 6; poly(g, [[s * ax, ay], [s * (ax + bx) / 2, (ay + by) / 2 - .05], [s * bx, by]]); g.stroke();
        });
    });
    g.restore();
    // the same folds as a bump map, so they catch the light
    const f = foldCanvas.getContext('2d');
    f.fillStyle = '#808080'; f.fillRect(0, 0, TW / 2, TH / 2);
    // fine cloth weave
    for (let i = 0; i < TW / 2; i += 3) { f.fillStyle = 'rgba(255,255,255,.1)'; f.fillRect(i, 0, 1, TH / 2); }
    for (let i = 0; i < TH / 2; i += 3) { f.fillStyle = 'rgba(0,0,0,.1)'; f.fillRect(0, i, TW / 2, 1); }
    f.scale(.5, .5); f.filter = 'blur(10px)'; f.lineCap = 'round';
    [-1, 1].forEach(s => {
        [[1.25, -2.35, .55, -3.0], [1.3, -2.7, .7, -3.4], [1.2, -3.5, .45, -3.75], [1.35, -3.9, .6, -4.15]].forEach(([ax, ay, bx, by]) => {
            f.lineWidth = 18; f.strokeStyle = '#5a5a5a'; poly(f, [[s * ax, ay], [s * bx, by]]); f.stroke();
            f.lineWidth = 10; f.strokeStyle = '#a8a8a8'; poly(f, [[s * ax, ay + .06], [s * bx, by + .06]]); f.stroke();
        });
    });
    f.filter = 'none'; f.lineWidth = 6; f.strokeStyle = '#6a6a6a';
    poly(f, VNECK.slice(0, 3)); f.stroke(); poly(f, VNECK.slice(3)); f.stroke();
}
const shirtTex = new THREE.CanvasTexture(shirtCanvas);
shirtTex.colorSpace = THREE.SRGBColorSpace;
shirtTex.anisotropy = 8;
const foldTex = new THREE.CanvasTexture(foldCanvas);
const torsoMat = new THREE.MeshStandardMaterial({ map: shirtTex, bumpMap: foldTex, bumpScale: 3, roughness: .95, envMapIntensity: .35 });

function sculptTorso() {
    const pos = [], uv = [], idx = [];
    for (let j = 0; j <= ROWS; j++) {
        const { x: r, y } = torsoPts[j];
        for (let i = 0; i <= COLS; i++) {
            const u = i / COLS, a = (u - .5) * Math.PI * 2;
            let x = Math.sin(a) * r, z = Math.cos(a) * r;
            z *= z > 0 ? FRONT_Z : BACK_Z;
            // chest sits forward, the shoulders slope down from the neck like a trapezius
            if (z > 0) z += .09 * Math.exp(-((y + 2.35) ** 2) / .35) * (1 - (x / 1.6) ** 2) * Math.cos(a) ** 2;
            const yy = y - .24 * sstep(.35, 1.25, Math.abs(x)) * sstep(-2.1, -1.3, y);
            // gentle cloth ripple around the waist
            const ripple = .012 * Math.sin(a * 9 + y * 2) * sstep(-3.4, -4.2, y);
            pos.push(x * (1 + ripple), yy, z * (1 + ripple) - .08);
            uv.push(u, 1 - j / ROWS);
        }
    }
    for (let j = 0; j < ROWS; j++) for (let i = 0; i < COLS; i++) {
        const a = j * (COLS + 1) + i, b = a + COLS + 1;
        idx.push(a, b, a + 1, b, b + 1, a + 1);
    }
    const g = new THREE.BufferGeometry();
    g.setAttribute('position', new THREE.Float32BufferAttribute(pos, 3));
    g.setAttribute('uv', new THREE.Float32BufferAttribute(uv, 2));
    g.setIndex(idx);
    g.computeVertexNormals();
    return g;
}
shirtTex.flipY = foldTex.flipY = true;
const torso = mesh(sculptTorso(), torsoMat);
body.add(torso);

// buttons down the placket
for (let i = 0; i < 4; i++) {
    const y = -2.62 - i * .46, r = torsoR(y);
    body.add(mesh(new THREE.CylinderGeometry(.035, .035, .02, 16), buttonMat, [0, y, r * FRONT_Z - .065 + .09 * Math.exp(-((y + 2.35) ** 2) / .35)], [1, 1, 1], [Math.PI / 2, 0, 0]));
}
// pocket buttons
[-1, 1].forEach(s => {
    const y = -2.38, x = s * .6, a = Math.asin(x / torsoR(y));
    const z = Math.cos(a) * torsoR(y) * FRONT_Z + .09 * Math.exp(-((y + 2.35) ** 2) / .35) * (1 - (x / 1.6) ** 2) * Math.cos(a) ** 2 - .07;
    body.add(mesh(new THREE.CylinderGeometry(.028, .028, .02, 12), buttonMat, [x, y, z], [1, 1, 1], [Math.PI / 2, a, 0]));
});

// neck: flares into the shoulders, with a soft shadow line where it meets the tee
const neckGeo = new THREE.LatheGeometry([[.58, -1.42], [.52, -1.3], [.47, -1.1], [.45, -.85], [.45, -.6]].map(([r, y]) => new THREE.Vector2(r, y)), 40);
neckGeo.scale(1, 1, .92);
body.add(mesh(neckGeo, skin, [0, 0, -.06]));
body.add(mesh(new THREE.TorusGeometry(.34, .045, 10, 48), tee, [0, -1.27, -.06], [1, 1, .86], [Math.PI / 2 + .08, 0, 0]));

// collar: two soft folded wings, plus the band standing behind the neck
const collarShape = new THREE.Shape();
collarShape.moveTo(0, 0);
collarShape.quadraticCurveTo(.25, .04, .44, -.02);
collarShape.lineTo(.36, -.42);
collarShape.quadraticCurveTo(.18, -.26, .02, -.12);
collarShape.closePath();
const collarGeo = new THREE.ExtrudeGeometry(collarShape, { depth: .02, bevelEnabled: true, bevelThickness: .012, bevelSize: .014, bevelSegments: 3, curveSegments: 12 });
const collarMat = new THREE.MeshStandardMaterial({ map: plaidTex, roughness: .95, envMapIntensity: .35 });
[-1, 1].forEach(s => {
    const wing = mesh(collarGeo, collarMat, [s * .3, -1.24, .2], [s, 1, 1], [-.95, s * -.35, s * -.25]);
    body.add(wing);
});
const band = mesh(new THREE.CylinderGeometry(.42, .44, .2, 40, 1, true, Math.PI * .45, Math.PI * 1.1), collarMat, [0, -1.18, -.08], [1, 1, .86], [0, 0, 0]);
body.add(band);

// ---------- Arms: rounded shoulders, long plaid sleeves with cuffs (the right one does the thumbs up) ----------
const sleeveTex = plaidTex.clone();
sleeveTex.repeat.set(3, 2);
sleeveTex.needsUpdate = true;
const weaveTex = canvasTex(256, 256, (g, w) => {
    g.fillStyle = '#808080'; g.fillRect(0, 0, w, w);
    for (let i = 0; i < w; i += 4) {
        g.fillStyle = 'rgba(255,255,255,.18)'; g.fillRect(i, 0, 2, w);
        g.fillStyle = 'rgba(0,0,0,.18)'; g.fillRect(0, i + 1, w, 2);
    }
}, false);
weaveTex.wrapS = weaveTex.wrapT = THREE.RepeatWrapping;
weaveTex.repeat.set(10, 6);
const sleeveMat = new THREE.MeshStandardMaterial({ map: sleeveTex, bumpMap: weaveTex, bumpScale: .8, roughness: .95, envMapIntensity: .35 });
collarMat.bumpMap = weaveTex;
collarMat.bumpScale = .8;
const lathe = (pts, seg = 40) => new THREE.LatheGeometry(new THREE.SplineCurve(pts.map(([r, y]) => new THREE.Vector2(r, y))).getSpacedPoints(40), seg);
// soft fabric creases: ripples around the sleeve that bunch up near the elbow and the cuff
function wrinkle(geo, amp, seed, bunchAt) {
    const p = geo.attributes.position;
    for (let i = 0; i < p.count; i++) {
        const x = p.getX(i), y = p.getY(i), z = p.getZ(i);
        const a = Math.atan2(z, x);
        const bunch = bunchAt.reduce((m, b) => m + Math.exp(-((y - b) ** 2) / .03), .25);
        const k = 1 + amp * bunch * (Math.sin(a * 3 + y * 9 + seed) * .6 + Math.sin(a * 5 - y * 14 + seed * 2) * .4);
        p.setXYZ(i, x * k, y, z * k);
    }
    geo.computeVertexNormals();
    return geo;
}
// a relaxed fist sculpted from one surface: rounded block, finger grooves, knuckle ridge
function sculptFist() {
    const g = new THREE.SphereGeometry(1, 64, 48);
    const p = g.attributes.position;
    const sp = (v, e) => Math.sign(v) * Math.abs(v) ** e;
    for (let i = 0; i < p.count; i++) {
        const ux = p.getX(i), uy = p.getY(i), uz = p.getZ(i);
        let x = sp(ux, .72) * .135, y = sp(uy, .8) * .17, z = sp(uz, .72) * .09;
        // slightly wider across the knuckles than at the wrist
        x *= 1 + .12 * sstep(.4, -.6, uy);
        const front = sstep(.15, .75, uz), bottom = sstep(-.35, -.85, uy);
        const fingers = Math.max(front * sstep(.25, -.25, uy), bottom);
        // three soft grooves between four fingers
        let groove = 0;
        for (const gx of [-.065, 0, .065]) groove += Math.exp(-(((x - gx) / .011) ** 2));
        const n = Math.hypot(x / .135, y / .17, z / .09) || 1;
        const pushIn = .011 * groove * fingers;
        x -= pushIn * (x / .135) / n * .3; y -= pushIn * (y / .17) / n; z -= pushIn * (z / .09) / n;
        // knuckle ridge along the front bottom edge
        z += .018 * Math.exp(-(((uy + .55) / .22) ** 2)) * front;
        p.setXYZ(i, x, y, z);
    }
    g.computeVertexNormals();
    return g;
}
const fistGeo = sculptFist();
const thumbGeo = lathe([[0, 0], [.046, .012], [.056, .06], [.054, .13], [.046, .19], [.03, .225], [0, .235]], 24);
thumbGeo.scale(1, 1, .85);
const cuffGeo = lathe([[.2, .1], [.246, .095], [.262, .05], [.264, -.04], [.252, -.085], [.205, -.095]], 48);
const wristGeo = lathe([[.13, .1], [.135, 0], [.14, -.08], [.15, -.14]], 32);
wristGeo.scale(1, 1, .72);

function makeArm(side) {
    const shoulder = new THREE.Group();
    shoulder.position.set(side * 1.16, -1.86, -.1);
    shoulder.rotation.z = side * .17;
    shoulder.userData.z = side * .17;
    // the upper sleeve starts as a rounded cap so it melts into the shoulder line
    shoulder.add(mesh(wrinkle(lathe([[0, .22], [.2, .19], [.33, .07], [.38, -.12], [.37, -.45], [.34, -.85], [.31, -1.22]], 64), .035, side * 2, [-1.15, -.6]), sleeveMat));
    // a couple of creases at the elbow
    const elbow = new THREE.Group();
    elbow.position.y = -1.2;
    elbow.rotation.z = side * -.12;
    elbow.userData.z = side * -.12;
    shoulder.add(elbow);
    elbow.add(mesh(wrinkle(lathe([[.31, .05], [.3, -.3], [.275, -.7], [.255, -.86]], 64), .04, side * 3 + 1, [0, -.8]), sleeveMat));
    // cuff with a button
    elbow.add(mesh(cuffGeo, collarMat, [0, -.93, 0]));
    elbow.add(mesh(new THREE.CylinderGeometry(.024, .024, .018, 16), buttonMat, [side * -.262, -.93, .05], [1, 1, 1], [0, 0, Math.PI / 2]));
    elbow.add(mesh(wristGeo, skin, [0, -1.0, 0]));
    const hand = new THREE.Group();
    hand.position.y = -1.09;
    elbow.add(hand);
    // one smooth fist, knuckles facing forward, and a tapered thumb with a nail
    const nailMat = new THREE.MeshPhysicalMaterial({ color: 0xb08070, roughness: .3, clearcoat: 1, clearcoatRoughness: .2 });
    hand.add(mesh(fistGeo, skin, [0, -.11, .01]));
    // the thumb hinges at its base: tucked across the fingers at rest, straight up for the thumbs up
    const thumbPivot = new THREE.Group();
    thumbPivot.position.set(side * .07, -.06, .05);
    thumbPivot.rotation.set(-1.05, 0, side * -.15);
    hand.add(thumbPivot);
    thumbPivot.add(mesh(thumbGeo, skin, [0, 0, 0], [1, 1, 1], [Math.PI, 0, 0]));
    thumbPivot.add(mesh(sphere(.033, 16, 12), nailMat, [0, -.195, .044], [.9, 1.2, .3], [.12, 0, 0]));
    body.add(shoulder);
    return { shoulder, elbow, hand, thumb: thumbPivot };
}
const armR = makeArm(-1); // his right = viewer's left
makeArm(1);

// head-only avatar: the body stays built (for later) but hidden; a short neck fades out under the chin
body.visible = false;
const neckFade = canvasTex(4, 128, (g, w, h) => {
    const gr = g.createLinearGradient(0, h, 0, 0);
    gr.addColorStop(0, '#000'); gr.addColorStop(.55, '#fff'); gr.addColorStop(1, '#fff');
    g.fillStyle = gr; g.fillRect(0, 0, w, h);
}, false);
const neckMat = skin.clone();
neckMat.alphaMap = neckFade;
neckMat.transparent = true;
const shortNeck = mesh(lathe([[.6, -2.05], [.55, -1.7], [.5, -1.3], [.48, -.9], [.48, -.6]], 48), neckMat, [0, 0, -.08], [1, 1, .9]);
shortNeck.castShadow = false;
rig.add(shortNeck);

// ---------- Head: Memoji style, big, round and smooth ----------
const head = new THREE.Group();
const HEAD_Y = .08;
head.scale.setScalar(1.32);
head.position.y = HEAD_Y;
rig.add(head);

// shape of the skull, shared by the head and the hair so the hair sits snugly on it
const skullScale = d => {
    let x = d.x * .93, y = d.y, z = d.z * .92;
    if (d.y < 0) { const t = Math.min(1, -d.y); x *= 1 - .2 * t * t; z *= 1 - .07 * t * t; }
    if (d.z < 0) z *= 1.05;
    return [x, y, z];
};
// where the afro grows: a straight hairline on the forehead, down to above the ears, lower at the back
const hairCover = d => {
    const f = sstep(-.25, .45, d.z), sd = sstep(.62, .92, Math.abs(d.x));
    const h = f * ((.46 + .1 * d.x * d.x) * (1 - sd) + .2 * sd) + (1 - f) * -.38;
    return sstep(h - .03, h + .14, d.y);
};
// how far into the hair a point is: drives thickness so the edge thins out instead of making a ledge
const hairDepth = d => {
    const f = sstep(-.25, .45, d.z), sd = sstep(.62, .92, Math.abs(d.x));
    const h = f * ((.46 + .1 * d.x * d.x) * (1 - sd) + .2 * sd) + (1 - f) * -.38;
    return sstep(h - .02, h + .36, d.y);
};

function sculptHead() {
    const g = new THREE.SphereGeometry(1, 220, 165);
    const p = g.attributes.position;
    const d = new THREE.Vector3();
    const col = [];
    const bump = (cx, cy, cz, r, a) => a * Math.exp(-((d.x - cx) ** 2 + (d.y - cy) ** 2 + (d.z - cz) ** 2) / (r * r));
    for (let i = 0; i < p.count; i++) {
        d.fromBufferAttribute(p, i).normalize();
        const [x, y, z] = skullScale(d);
        let push = 0;
        push += bump(.44, -.28, .8, .3, .07) + bump(-.44, -.28, .8, .3, .07);        // full, round cheeks
        push -= bump(.33, .07, .93, .17, .035) + bump(-.33, .07, .93, .17, .035);     // soft eye sockets
        push += bump(0, .3, .95, .36, .02);                                           // brow
        push += bump(0, .04, .995, .06, .02);                                         // small nose bridge
        push += bump(0, -.09, .99, .1, .085);                                         // button nose
        push += bump(.085, -.14, .98, .06, .035) + bump(-.085, -.14, .98, .06, .035); // nostril wings
        push -= bump(.048, -.175, .98, .026, .022) + bump(-.048, -.175, .98, .026, .022);
        push += bump(0, -.4, .92, .2, .02);                                           // mouth area
        push += bump(0, -.86, .5, .2, .06);                                          // rounded chin
        const ax = Math.abs(d.x), front = sstep(.55, .85, d.z);
        push += .012 * Math.exp(-((d.x / .045) ** 2)) * sstep(.24, .02, d.y) * sstep(-.12, -.02, d.y) * front; // nose bridge ridge
        push += bump(0, -.075, .997, .045, .018);                                     // rounded nose tip
        const wr = Math.hypot(ax - .085, d.y + .14);
        push -= .012 * Math.exp(-(((wr - .066) / .011) ** 2)) * sstep(.05, .09, ax) * front; // crease around each nostril wing
        const lipWin = sstep(-.19, -.23, d.y) * sstep(-.36, -.32, d.y) * front;
        push += .008 * Math.exp(-(((ax - .034) / .012) ** 2)) * lipWin;            // philtrum ridges
        push -= .006 * Math.exp(-((d.x / .016) ** 2)) * lipWin;                     // philtrum groove
        push -= .012 * Math.exp(-(((d.y + .545) / .03) ** 2) - (d.x / .15) ** 2) * front; // fold under the lower lip
        push += bump(.55, -.02, .78, .18, .02) + bump(-.55, -.02, .78, .18, .02);    // cheekbones
        push += bump(.33, -.12, .93, .07, .006) + bump(-.33, -.12, .93, .07, .006);  // soft under-eye
        push -= bump(.82, .22, .5, .2, .02) + bump(-.82, .22, .5, .2, .02);          // temples
        { // soft smile lines from the nose wings towards the mouth corners
            const t = Math.min(1, Math.max(0, (-d.y - .17) / .3)), lx = .15 + t * .12, ly = -.17 - t * .3;
            push -= .007 * Math.exp(-(((ax - lx) / .02) ** 2) - ((d.y - ly) / .2) ** 2) * front * sstep(-.14, -.2, d.y) * sstep(-.5, -.44, d.y);
        }
        p.setXYZ(i, x + d.x * push, y + d.y * push, z + d.z * push);

        // colour: soft blush, darker nostrils, and dark scalp under the afro
        let k = 1, r = 1, bl = 1;
        k -= .55 * Math.exp(-((Math.abs(d.x) - .048) ** 2 + (d.y + .175) ** 2) / .0009) * (d.z > .8 ? 1 : 0);
        const blush = Math.exp(-((Math.abs(d.x) - .45) ** 2 + (d.y + .2) ** 2) / .03) * (d.z > .5 ? 1 : 0);
        r += .09 * blush; bl -= .06 * blush;
        const fr = d.z > .3 ? 1 : 0;
        k -= .1 * Math.exp(-(((Math.abs(d.x) - .33) / .17) ** 2) - ((d.y - .03) / .14) ** 2) * fr;   // darker round the eyes
        k += .07 * Math.exp(-((d.x / .06) ** 2) - ((d.y + .06) / .07) ** 2) * fr;                 // light on the nose tip
        k += .05 * Math.exp(-((d.x / .05) ** 2) - ((d.y - .1) / .14) ** 2) * fr;                  // and down the bridge
        k += .04 * Math.exp(-((d.x / .3) ** 2) - ((d.y - .38) / .14) ** 2) * fr;                  // forehead sheen
        k -= .06 * Math.exp(-((d.x / .2) ** 2) - ((d.y + .43) / .09) ** 2) * fr;                  // slightly darker round the mouth
        k -= .05 * sstep(.2, .7, -d.y) * sstep(.3, -.2, d.z);                                     // under the jaw
        k = k * (1 - hairCover(d)) + .12 * hairCover(d);
        col.push(k * r, k, k * bl);
    }
    g.setAttribute('color', new THREE.Float32BufferAttribute(col, 3));
    g.computeVertexNormals();
    return g;
}
const headSkinPlain = skin.clone();
const headSkin = skin.clone();
headSkin.vertexColors = true;
headSkin.bumpScale = .07;
const skull = mesh(sculptHead(), headSkin);
head.add(skull);
pokeables.push(skull);

// ---------- Eyes: big, glossy, with a bold upper lash line ----------
const eyes = [], lids = [];
const lashGeo = new THREE.ConeGeometry(.0045, .02, 5).translate(0, .01, 0);
const lowerLashMat = new THREE.MeshStandardMaterial({ color: 0x2a1810, roughness: .9 });
const ductMat = new THREE.MeshPhysicalMaterial({ color: 0x9a4d45, roughness: .3, clearcoat: .6 });
[-1, 1].forEach(s => {
    const socket = new THREE.Group();
    socket.position.set(s * .33, .05, .73);
    socket.scale.setScalar(1.55);
    head.add(socket);
    const ball = mesh(sphere(.13, 48, 32), eyeMat);
    ball.castShadow = false;
    socket.add(ball);
    eyes.push(ball);

    const upper = new THREE.Group();
    upper.add(mesh(new THREE.SphereGeometry(.137, 40, 16, 0, Math.PI * 2, 0, Math.PI / 2), headSkinPlain));
    // lash line: thick in the middle, with a little flick at the outer corner
    upper.add(mesh(new THREE.TorusGeometry(.138, .012, 8, 40, Math.PI), browMat, [0, 0, 0], [1, 1, 1], [Math.PI / 2, 0, 0]));
    upper.add(mesh(new THREE.CapsuleGeometry(.008, .03, 2, 6), browMat, [s * .135, .004, .02], [1, 1, 1], [0, 0, s * 1.1]));
    // the crease above the lid
    upper.add(mesh(new THREE.TorusGeometry(.15, .005, 6, 32, Math.PI * .7), skinShade, [0, .028, -.012], [1, 1, 1], [Math.PI / 2 - .4, 0, Math.PI * .15]));
    socket.add(upper);
    const lower = mesh(new THREE.SphereGeometry(.136, 40, 12, 0, Math.PI * 2, Math.PI * .68, Math.PI * .32), headSkinPlain);
    socket.add(lower);
    // thin lower lash line
    lower.add(mesh(new THREE.TorusGeometry(.117, .0035, 6, 40, Math.PI), lowerLashMat, [0, -.071, 0], [1, 1, 1], [Math.PI / 2, 0, 0]));
    // short lashes along the outer two thirds of the upper lid
    for (let j = 0; j < 8; j++) {
        const t = j / 7, a = s === 1 ? .15 + t * 1.2 : Math.PI - .15 - t * 1.2;
        const dir = V(Math.cos(a), .45, Math.sin(a)).normalize();
        const lash = mesh(lashGeo, browMat, [Math.cos(a) * .139, .002, Math.sin(a) * .139], [1, .8 + .5 * Math.sin(t * Math.PI), 1]);
        lash.quaternion.setFromUnitVectors(V(0, 1, 0), dir);
        lash.castShadow = false;
        upper.add(lash);
    }
    // pink tear duct in the inner corner
    socket.add(mesh(sphere(.02, 16, 12), ductMat, [-s * .118, -.018, .052], [.8, 1, .7]));
    lids.push({ upper, lower, side: s });
    // two catchlights, like Memoji eyes
    const glintMat = new THREE.MeshBasicMaterial({ color: 0xffffff });
    const glints = [mesh(sphere(.016, 12, 10), glintMat, [-.035, .045, .124], [1, 1, .4]), mesh(sphere(.007, 10, 8), glintMat, [.04, -.03, .127], [1, 1, .4])];
    socket.add(...glints);
    lids[lids.length - 1].glints = glints;
});

// ---------- Brows: smooth solid shapes that follow the forehead ----------
const browSolid = new THREE.MeshStandardMaterial({ color: 0x140d09, roughness: .85, side: THREE.DoubleSide });
const browShape = new THREE.Shape();
browShape.moveTo(0, -.03);
browShape.bezierCurveTo(.12, .01, .26, .03, .38, -.02);
browShape.bezierCurveTo(.27, .0, .13, .0, 0, .035);
browShape.closePath();
browSolid.color = new THREE.Color(0x2a1a11);
const browHairMat = new THREE.MeshStandardMaterial({ color: 0x0d0806, roughness: .75, side: THREE.DoubleSide });
// brow shape outline as two curves, so hairs can be scattered between them
const bez = (p0, p1, p2, p3, t) => p0 * (1 - t) ** 3 + 3 * p1 * t * (1 - t) ** 2 + 3 * p2 * t * t * (1 - t) + p3 * t ** 3;
function browHairs(s) {
    const conform = (x, y, lift) => {
        const X = s * (.12 + x * .85), Y = .27 + y, nx = X / .93;
        return [X, Y, .92 * Math.sqrt(Math.max(0, 1 - nx * nx - Y * Y)) + lift];
    };
    const pos = [], idx = [];
    let seed = s > 0 ? 7 : 13;
    const rnd = () => (seed = (seed * 16807) % 2147483647) / 2147483647;
    for (let n = 0; n < 170; n++) {
        const t = Math.pow(rnd(), 1.25);
        const x = bez(0, .12, .26, .38, t);
        const lo = bez(-.03, .01, .03, -.02, t), hi = bez(-.02, 0, 0, .035, 1 - t);
        const v = rnd(), y = lo + (hi - lo) * v;
        // hairs point up at the inner end and sweep outwards along the brow
        const ang = (1.35 - t * 1.15) + (rnd() - .5) * .35, len = .04 + rnd() * .03 - t * .015;
        const dx = Math.cos(ang), dy = Math.sin(ang), wid = .0045;
        const base = pos.length / 3;
        for (let k = 0; k <= 3; k++) {
            const f = k / 3, cx = x + dx * len * f + .004 * f * f, cy = y + dy * len * f - .006 * f * f, w = wid * (1 - f * .85);
            const a = conform(cx - dy * w, cy + dx * w, .032 + .004 * f), b = conform(cx + dy * w, cy - dx * w, .032 + .004 * f);
            pos.push(...a, ...b);
            if (k) idx.push(base + 2 * k - 2, base + 2 * k - 1, base + 2 * k, base + 2 * k - 1, base + 2 * k + 1, base + 2 * k);
        }
    }
    const geo = new THREE.BufferGeometry();
    geo.setAttribute('position', new THREE.Float32BufferAttribute(pos, 3));
    geo.setIndex(idx);
    geo.computeVertexNormals();
    return geo;
}
const brows = [-1, 1].map(s => {
    const geo = new THREE.ExtrudeGeometry(browShape, { depth: .025, bevelEnabled: true, bevelThickness: .01, bevelSize: .01, bevelSegments: 3, curveSegments: 20 });
    const p = geo.attributes.position;
    for (let i = 0; i < p.count; i++) {
        const X = s * (.12 + p.getX(i) * .85), Y = .27 + p.getY(i);
        const nx = X / .93, ny = Y;
        const Z = .92 * Math.sqrt(Math.max(0, 1 - nx * nx - ny * ny)) + .015 + p.getZ(i) * .6;
        p.setXYZ(i, X, Y, Z);
    }
    geo.computeVertexNormals();
    const g = new THREE.Group();
    g.add(mesh(geo, browSolid));
    g.add(new THREE.Mesh(browHairs(s), browHairMat));
    head.add(g);
    return g;
});

// ---------- Mouth: lips rebuilt from curves so expressions can change shape ----------
const mouth = new THREE.Group();
mouth.position.set(0, -.43, 0);
head.add(mouth);
const upperLip = mesh(new THREE.BufferGeometry(), lipMat);
const lowerLip = mesh(new THREE.BufferGeometry(), lipLower);
const mouthLine = mesh(new THREE.BufferGeometry(), dark);
const mouthHole = mesh(sphere(.1), dark, [0, -.03, .82], [1.2, .6, .4]);
const teeth = mesh(new THREE.BoxGeometry(.2, .05, .04), teethMat, [0, 0, .83]);
mouth.add(upperLip, lowerLip, mouthLine, mouthHole, teeth);
const faceZ = x => .875 - 1.4 * x * x;
let lastMouth = '';
function buildMouth(smile, open) {
    const sig = smile.toFixed(3) + open.toFixed(3);
    if (sig === lastMouth) return;
    lastMouth = sig;
    const w = .24 + smile * .04;
    const line = [], up = [], low = [];
    for (let i = 0; i <= 10; i++) {
        const x = -w + (2 * w * i) / 10;
        const curve = smile * 1.6 * x * x;
        line.push(V(x, curve - open * .02, faceZ(x) + .005));
        const bow = .012 * Math.cos(x * 40) * Math.exp(-x * x * 120);
        up.push(V(x * .95, curve + .03 + bow + open * .01, faceZ(x) + .012));
        low.push(V(x * .82, curve * .7 - .05 - open * .09 - .01 * Math.cos(x * 8), faceZ(x * .82) + .008));
    }
    upperLip.geometry.dispose(); upperLip.geometry = tube(up, .021);
    lowerLip.geometry.dispose(); lowerLip.geometry = tube(low, .029);
    mouthLine.geometry.dispose(); mouthLine.geometry = tube(line, .011);
    mouthHole.visible = open > .1;
    mouthHole.scale.set(1.2 + smile * .2, .2 + open * .9, .4);
    mouthHole.position.y = -.03 - open * .03;
    teeth.visible = open > .1 || smile > 1.05;
    teeth.position.y = .005 + open * .01;
}

// ---------- Ears: one smooth shell each, hollowed like a real ear, plus the earbud ----------
function sculptEar() {
    const g = new THREE.SphereGeometry(1, 48, 36);
    const p = g.attributes.position;
    for (let i = 0; i < p.count; i++) {
        let x = p.getX(i) * .11, y = p.getY(i) * .19, z = p.getZ(i) * .07;
        // wider at the top, a soft lobe at the bottom
        x *= 1 + .25 * Math.max(0, p.getY(i));
        if (p.getY(i) < -.6) z *= 1.25;
        // hollow out the outer face, leaving a rim
        const r = Math.hypot(x / .11, (y - .01) / .19);
        if (p.getZ(i) > 0 && r < .78) z -= .06 * (1 - (r / .78) ** 2);
        p.setXYZ(i, x, y, z);
    }
    g.computeVertexNormals();
    return g;
}
const earGeo = sculptEar();
[-1, 1].forEach(s => {
    const ear = new THREE.Group();
    ear.position.set(s * .95, -.05, -.05);
    ear.rotation.set(0, s * (Math.PI / 2 - .55), s * -.1);
    ear.scale.setScalar(1.45);
    const shell = mesh(earGeo, skin);
    ear.add(shell);
    head.add(ear);
    pokeables.push(shell);
    if (s === 1) {
        ear.add(mesh(sphere(.05), budMat, [-.005, -.03, .03]));
        ear.add(mesh(new THREE.CapsuleGeometry(.02, .11, 4, 10), budMat, [0, -.12, .05], [1, 1, 1], [.2, 0, 0]));
    }
});

// ---------- Afro: one sculpted volume with a coily surface, like a Memoji hairstyle ----------
const hair = new THREE.Group();
head.add(hair);
function sculptHair() {
    const g = new THREE.SphereGeometry(1, small ? 160 : 240, small ? 120 : 180);
    const p = g.attributes.position;
    const d = new THREE.Vector3();
    for (let i = 0; i < p.count; i++) {
        d.fromBufferAttribute(p, i).normalize();
        const w = hairCover(d);
        const [x, y, z] = skullScale(d);
        // short on the sides, taller and rounder on top
        const thick = .025 + .25 * sstep(.2, .95, d.y) * (1 - .35 * sstep(.55, .95, Math.abs(d.x))) + .03 * sstep(-.4, .2, -d.z) * (1 - sstep(.3, .9, d.y));
        // tight coils: overlapping round bumps at two scales
        // rotate the lookup a little per octave so the coils don't line up in a grid
        const q1 = d.x * .8 + d.z * .6, q2 = d.y * .9 - d.x * .44, q3 = d.z * .8 - d.y * .6;
        const n1 = Math.sin(q1 * 37 + 1.3 + Math.sin(d.y * 9) * 1.5) * Math.sin(q2 * 43 + .7 + Math.sin(d.z * 7)) * Math.sin(q3 * 39 + 2.1);
        const n2 = Math.sin(d.x * 71 + Math.sin(d.z * 13) * 2) * Math.sin(d.y * 89 + 1.9) * Math.sin(d.z * 77 + Math.sin(d.x * 11) * 2);
        const n3 = Math.sin(q2 * 131 + 2) * Math.sin(q3 * 127) * Math.sin(q1 * 137 + 1);
        const coil = (Math.abs(n1) * .024 + Math.abs(n2) * .014 + Math.abs(n3) * .007) * sstep(.2, .6, w);
        const depth = hairDepth(d);
        const clump = .03 * Math.sin(d.x * 7 + 1) * Math.sin(d.y * 6 + 2) * Math.sin(d.z * 7 + .5) * depth;
        const onHead = (thick + clump) * depth + coil * sstep(.1, .5, depth) + .004;
        // dip smoothly under the skin at the hairline instead of stepping down a whole row (that made the jagged edge)
        const out = -.06 + (onHead + .06) * sstep(0, .1, w);
        const len = Math.hypot(x, y, z);
        const k = (len + out) / len;
        p.setXYZ(i, x * k, y * k, z * k);
    }
    g.computeVertexNormals();
    return g;
}
const hairTex = canvasTex(256, 256, (g, w, h) => {
    const img = g.createImageData(w, h);
    for (let i = 0; i < img.data.length; i += 4) {
        const v = 100 + Math.random() * 56;
        img.data[i] = img.data[i + 1] = img.data[i + 2] = v;
        img.data[i + 3] = 255;
    }
    g.putImageData(img, 0, 0);
}, false);
hairTex.wrapS = hairTex.wrapT = THREE.RepeatWrapping;
hairTex.repeat.set(14, 10);
hairMat.bumpMap = hairTex;
hairMat.bumpScale = 1.2;
const afro = mesh(sculptHair(), hairMat);
hair.add(afro);
pokeables.push(afro);

// ---------- Cap (he wears it in the photo) ----------
const cap = new THREE.Group();
cap.add(mesh(new THREE.SphereGeometry(1, 48, 24, 0, Math.PI * 2, 0, Math.PI / 2), capMat, [0, 0, 0], [1.14, .82, 1.18]));
cap.add(mesh(new THREE.CylinderGeometry(.06, .06, .05, 16), capMat, [0, .82, 0]));
cap.add(mesh(new THREE.CylinderGeometry(.8, .8, .05, 48, 1, false, -Math.PI / 2, Math.PI), capDark, [0, .02, .95], [1, 1, .9], [-.12, 0, 0]));
cap.add(mesh(new THREE.CylinderGeometry(.12, .12, .02, 24), capDark, [0, .55, .85], [1, 1, 1], [1.05, 0, 0]));
cap.position.set(0, .66, -.05);
cap.rotation.x = -.08;
cap.visible = false;
head.add(cap);

// ---------- Framing ----------
let docked = false;
function frame() {
    const w = stage.clientWidth, h = stage.clientHeight;
    if (!w || !h) return;
    renderer.setSize(w, h, false);
    camera.aspect = w / h;
    if (docked) {
        camera.position.set(0, .55, 5.6);
        camera.lookAt(0, .3, 0);
    } else if (w / h < .8) {
        camera.position.set(0, .3, 9);
        camera.lookAt(0, 0, 0);
    } else {
        camera.position.set(-2, .45, 8.4);
        camera.lookAt(-2, .15, 0);
    }
    camera.updateProjectionMatrix();
}
new ResizeObserver(frame).observe(stage);
frame();

// dock into the corner once the next section has slid over most of the hero
function checkDock() {
    const shouldDock = true; // head-only buddy lives in the corner from the start
    if (shouldDock === docked) return;
    docked = shouldDock;
    stage.classList.toggle('docked', docked);
    document.body.classList.toggle('buddy-on', docked);
    bubble.classList.remove('show');
    requestAnimationFrame(frame);
}
addEventListener('scroll', checkDock, { passive: true });
checkDock();

// ---------- Input ----------
const target = new THREE.Vector2();
const look = new THREE.Vector2();
let lastMove = -1e9, nearFace = 0;
const raycaster = new THREE.Raycaster();
const ndc = new THREE.Vector2();
const headScreen = new THREE.Vector3();

function headHit(e) {
    const r = canvas.getBoundingClientRect();
    ndc.set(((e.clientX - r.left) / r.width) * 2 - 1, -((e.clientY - r.top) / r.height) * 2 + 1);
    raycaster.setFromCamera(ndc, camera);
    return raycaster.intersectObjects(pokeables, false).length > 0;
}

window.addEventListener('pointermove', e => {
    const r = canvas.getBoundingClientRect();
    headScreen.set(0, .1, 0).project(camera);
    const hx = r.left + (headScreen.x + 1) / 2 * r.width;
    const hy = r.top + (1 - headScreen.y) / 2 * r.height;
    const reach = Math.max(innerWidth, innerHeight) * .45;
    target.set(
        THREE.MathUtils.clamp((e.clientX - hx) / reach, -1, 1),
        THREE.MathUtils.clamp(-(e.clientY - hy) / reach, -1, 1),
    );
    nearFace = Math.max(0, 1 - Math.hypot(e.clientX - hx, e.clientY - hy) / 220);
    lastMove = performance.now();
    if (e.target === canvas) canvas.classList.toggle('can-poke', headHit(e));
}, { passive: true });

canvas.addEventListener('click', e => { if (headHit(e)) react(); });
pokeBtn?.addEventListener('click', () => react());
window.addEventListener('tobi:poke', e => react(e.detail));
window.addEventListener('tobi:say', e => say(e.detail.text, e.detail.move || 'nod'));

// ---------- Reactions ----------
const script = [
    ["Hey, I'm Tobi. Welcome in.", 'wink'],
    ['Yes, the afro is real.', 'bounce'],
    ["Ship it.", 'nod'],
    ['Cap on. This is me most days.', 'cap'],
    ['I build robots, test security and ship AI.', 'spin'],
    ['Careful. The afro took years.', 'surprise'],
    ['Okay, scroll down. The robots are better than me.', 'nod'],
];
let pokes = 0;
const anim = { t: -1, kind: '' };
let hairVel = 0, hairPos = 0, capDrop = 0, thumb = 0, thumbTarget = 0;
let bubbleTimer;

function say(text, move) {
    if (move) startMove(move);
    bubble.textContent = text;
    bubble.classList.add('show');
    clearTimeout(bubbleTimer);
    bubbleTimer = setTimeout(() => bubble.classList.remove('show'), 3600);
}

function startMove(kind) {
    if (reduceMotion && (kind === 'spin' || kind === 'bounce')) kind = 'nod';
    anim.kind = kind;
    anim.t = 0;
    if (kind === 'bounce' || kind === 'surprise') hairVel = reduceMotion ? 0 : 3.4;
    if (kind === 'thumbs') thumbTarget = 1;
    if (kind === 'cap') {
        cap.visible = !cap.visible;
        capDrop = cap.visible && !reduceMotion ? 1 : 0;
        if (!cap.visible) hairVel = 2.5;
    }
}

function react(forced) {
    const byName = typeof forced === 'string' ? script.findIndex(s => s[1] === forced) : -1;
    const i = byName >= 0 ? byName : (typeof forced === 'number' ? forced : pokes % script.length);
    pokes++;
    let [text, kind] = script[i];
    if (kind === 'cap' && cap.visible) text = "Cap off. The afro's back.";
    say(text, kind);
}

// ---------- Loop ----------
const clock = new THREE.Clock();
let nextBlink = 1.5, blinkT = -1, nextSaccade = 1;
const saccade = new THREE.Vector2();
let smile = .95, open = 0, browLift = 0;
const ease = x => 1 - Math.pow(1 - x, 3);
const damp = (a, b, k, dt) => a + (b - a) * Math.min(1, dt * k);

function tick() {
    const dt = Math.min(clock.getDelta(), .05);
    const time = clock.elapsedTime;

    const idle = performance.now() - lastMove > 3500;
    const tx = idle && !reduceMotion ? Math.sin(time * .6) * .5 : target.x;
    const ty = idle && !reduceMotion ? Math.sin(time * .9) * .2 + .05 : target.y;
    look.x = damp(look.x, tx, 5, dt);
    look.y = damp(look.y, ty, 5, dt);

    // tiny eye darts, like real eyes do
    nextSaccade -= dt;
    if (nextSaccade < 0 && !reduceMotion) {
        saccade.set((Math.random() - .5) * .08, (Math.random() - .5) * .05);
        nextSaccade = .6 + Math.random() * 1.6;
    }

    let spinY = 0, nodX = 0, hop = 0, wink = 0;
    let smileGoal = .95 + nearFace * .3, openGoal = 0, browGoal = nearFace * .03;

    if (anim.t >= 0) {
        anim.t += dt;
        const p = anim.t;
        switch (anim.kind) {
            case 'wink': wink = p < .55 ? 1 : 0; smileGoal = 1.1; browGoal = .03; break;
            case 'bounce': hop = Math.max(0, Math.sin(Math.min(p / .5, 1) * Math.PI)) * .22; browGoal = .07; smileGoal = 1.1; break;
            case 'surprise': openGoal = p < 1.2 ? 1 : 0; smileGoal = .2; browGoal = p < 1.2 ? .11 : 0; break;
            case 'spin': spinY = ease(Math.min(p, 1)) * Math.PI * 2; smileGoal = 1.15; break;
            case 'nod': nodX = Math.sin(Math.min(p / .9, 1) * Math.PI * 2) * .2; smileGoal = 1; break;
            case 'thumbs': smileGoal = 1.2; browGoal = .04; if (p > 1.8) thumbTarget = 0; break;
            case 'cap': smileGoal = 1; break;
        }
        if (p > 2.2) anim.t = -1;
    }

    smile = damp(smile, smileGoal, 8, dt);
    open = damp(open, openGoal, 12, dt);
    browLift = damp(browLift, browGoal, 10, dt);
    buildMouth(smile, open);

    // head follows the cursor; body turns a little and breathes
    head.rotation.y = look.x * .62 + spinY;
    head.rotation.x = -look.y * .3 + nodX;
    head.rotation.z = -look.x * .06;
    const breathe = reduceMotion ? 0 : Math.sin(time * 1.6);
    head.position.y = HEAD_Y + hop + breathe * .012;
    body.rotation.y = look.x * .16;
    body.position.y = BODY_Y + breathe * .01;

    eyes.forEach(e => {
        e.rotation.y = look.x * .42 + saccade.x;
        e.rotation.x = -look.y * .3 + saccade.y;
    });

    // blink + wink through the upper lids
    nextBlink -= dt;
    if (nextBlink <= 0 && blinkT < 0) { blinkT = 0; nextBlink = 2.2 + Math.random() * 3.5; }
    let closed = 0;
    if (blinkT >= 0) {
        blinkT += dt;
        closed = blinkT < .07 ? blinkT / .07 : blinkT < .17 ? 1 - (blinkT - .07) / .1 : 0;
        if (blinkT > .17) blinkT = -1;
    }
    const lidOpen = -.5 - open * .25 + look.y * .25;
    lids.forEach(({ upper, lower, side }) => {
        const c = Math.max(closed, side === -1 ? wink : 0, smile > 1.1 ? (smile - 1.1) * .6 : 0);
        upper.rotation.x = lidOpen + c * (1.55 - lidOpen);
        lower.rotation.x = -.1 - smile * .08 - (side === -1 ? wink * .2 : 0);
    });
    lids.forEach(l => { const shut = Math.max(closed, l.side === -1 ? wink : 0) > .45; l.glints.forEach(g => g.visible = !shut); });

    brows.forEach((b, i) => {
        b.position.y = browLift + (anim.kind === 'wink' && anim.t >= 0 && i === 0 ? -.03 : 0);
    });

    // thumbs up: raise the right forearm in front of the chest
    thumb = damp(thumb, thumbTarget, 6, dt);
    armR.shoulder.rotation.set(-thumb * .55, 0, armR.shoulder.userData.z - thumb * .1);
    armR.elbow.rotation.set(-thumb * 2.35, 0, armR.elbow.userData.z * (1 - thumb) + thumb * .2);
    armR.thumb.rotation.x = -1.05 * (1 - thumb) - .1 * thumb;
    armR.hand.rotation.set(-thumb * .3, thumb * .4, thumb > .5 && !reduceMotion ? Math.sin(time * 10) * .06 * thumbTarget : 0);

    // cap drop with a little bounce
    if (cap.visible) {
        capDrop = damp(capDrop, 0, 7, dt);
        cap.position.y = .66 + capDrop * 1.6 + Math.sin(capDrop * Math.PI) * .1;
    }

    // afro spring
    hairVel += (-hairPos * 90 - hairVel * 7) * dt;
    hairPos += hairVel * dt;
    const squash = cap.visible ? .93 : 1;
    hair.scale.set((1 - hairPos * .08) * squash, (1 + hairPos * .12) * (cap.visible ? .9 : 1), (1 - hairPos * .08) * squash);

    renderer.render(scene, camera);
    requestAnimationFrame(tick);
}
buildMouth(.95, 0);
requestAnimationFrame(tick);

if (!reduceMotion) setTimeout(() => { if (pokes === 0) react(0); }, 1400);
