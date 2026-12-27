import { randRange } from './math';
import type {
    FireworkSpark,
    GroundFountainParticle,
    RisingShell,
    ShellStyle,
    SkyFlash,
    SmokeCloud,
    SplatStar,
    ViewportMetrics,
} from './types';

const MAX_SPARKS = 1400;

export function spawnShell(
    shells: RisingShell[],
    vp: ViewportMetrics,
    nx: number,
    targetNy: number,
    style: ShellStyle,
    hue?: number,
    secondaryHue?: number,
    scale = 1,
    vxOverride?: number,
    startY?: number,
) {
    const startX = nx * vp.width;
    const launchY = startY ?? vp.height - Math.min(72, Math.max(46, vp.height * 0.082)) - 12;
    const targetY = Math.max(58, Math.min(vp.height * 0.56, targetNy * vp.height));
    const travel = Math.max(90, launchY - targetY);
    // Solve initial vertical velocity against gravity g = 210 px/s^2 so apex hits targetY cleanly
    const g = 210;
    const vy = -Math.sqrt(2 * g * travel);
    const fuseTime = Math.abs(vy) / g;
    const chosenHue = hue ?? Math.floor(Math.random() * 360);

    shells.push({
        x: startX,
        y: launchY,
        vx: vxOverride ?? randRange(-28, 28),
        vy,
        targetY,
        age: 0,
        fuseTime,
        style,
        hue: chosenHue,
        secondaryHue: secondaryHue ?? (chosenHue + 145) % 360,
        scale,
        trail: [],
    });
}

export function burstShell(
    shell: RisingShell,
    sparks: FireworkSpark[],
    smoke: SmokeCloud[],
    flashes: SkyFlash[],
    vp: ViewportMetrics,
) {
    const compactScale = vp.isCompact ? 0.72 : 1;
    const s = shell.scale * compactScale;

    // Bright radial sky flash
    flashes.push({
        x: shell.x,
        y: shell.y,
        radius: 260 * s,
        hue: shell.hue,
        alpha: 0.9,
        age: 0,
        life: 0.42,
    });

    // Subtle lingering smoke puff at burst center
    smoke.push({
        x: shell.x,
        y: shell.y,
        vx: randRange(-8, 8),
        vy: randRange(-12, -4),
        r: 12 * s,
        maxR: 62 * s,
        age: 0,
        life: 3.4,
        alpha: 0.16,
        tint: `hsla(${shell.hue}, 30%, 72%, 1)`,
    });

    if (sparks.length >= MAX_SPARKS) return;

    const addSpark = (opts: Partial<FireworkSpark> & { vx: number; vy: number }) => {
        if (sparks.length >= MAX_SPARKS) return;
        sparks.push({
            x: shell.x,
            y: shell.y,
            px: shell.x,
            py: shell.y,
            trail: [{ x: shell.x, y: shell.y }],
            age: 0,
            life: opts.life ?? randRange(1.5, 2.3),
            size: opts.size ?? 2.2,
            hue: opts.hue ?? shell.hue,
            saturation: opts.saturation ?? 96,
            lightness: opts.lightness ?? 66,
            drag: opts.drag ?? 0.962,
            gravity: opts.gravity ?? 82,
            strobeFreq: opts.strobeFreq ?? 0,
            crackle: opts.crackle ?? false,
            canSplit: opts.canSplit ?? false,
            hasSplit: false,
            goldFade: opts.goldFade ?? false,
            alphaScale: opts.alphaScale ?? 1,
            vx: opts.vx,
            vy: opts.vy,
        });
    };

    switch (shell.style) {
        case 'chrysanthemum': {
            const count = Math.round(92 * s);
            for (let i = 0; i < count; i++) {
                const angle = (i / count) * Math.PI * 2 + randRange(-0.04, 0.04);
                const speed = randRange(180, 310) * s;
                addSpark({
                    vx: Math.cos(angle) * speed,
                    vy: Math.sin(angle) * speed,
                    life: randRange(1.7, 2.4),
                    drag: 0.958,
                    gravity: 78,
                    size: 2.3,
                    hue: i % 4 === 0 ? shell.secondaryHue : shell.hue,
                    lightness: 68,
                });
            }
            break;
        }
        case 'willow': {
            const count = Math.round(78 * s);
            for (let i = 0; i < count; i++) {
                const angle = randRange(0, Math.PI * 2);
                const speed = randRange(120, 250) * s;
                addSpark({
                    vx: Math.cos(angle) * speed,
                    vy: Math.sin(angle) * speed - 25,
                    life: randRange(2.6, 3.6),
                    drag: 0.954,
                    gravity: 112,
                    size: 2.0,
                    hue: 42,
                    saturation: 95,
                    lightness: 66,
                    goldFade: true,
                });
            }
            break;
        }
        case 'kamuro': {
            const count = Math.round(115 * s);
            for (let i = 0; i < count; i++) {
                const angle = randRange(0, Math.PI * 2);
                const speed = randRange(150, 330) * s;
                addSpark({
                    vx: Math.cos(angle) * speed,
                    vy: Math.sin(angle) * speed - 20,
                    life: randRange(2.4, 3.4),
                    drag: 0.95,
                    gravity: 96,
                    size: 2.4,
                    hue: 46,
                    saturation: 100,
                    lightness: 74,
                    goldFade: true,
                    crackle: i % 5 === 0,
                });
            }
            break;
        }
        case 'palm': {
            const arms = 10;
            for (let a = 0; a < arms; a++) {
                const baseAngle = (a / arms) * Math.PI * 2 + randRange(-0.1, 0.1);
                const baseSpeed = randRange(210, 270) * s;
                for (let k = 0; k < 5; k++) {
                    const spread = randRange(-0.08, 0.08);
                    const sp = baseSpeed * (0.72 + k * 0.07);
                    addSpark({
                        vx: Math.cos(baseAngle + spread) * sp,
                        vy: Math.sin(baseAngle + spread) * sp,
                        life: randRange(1.8, 2.5),
                        drag: 0.956,
                        gravity: 92,
                        size: 3.1,
                        hue: shell.hue,
                        lightness: 70,
                        crackle: k === 4,
                    });
                }
            }
            break;
        }
        case 'crossette': {
            const count = Math.round(28 * s);
            for (let i = 0; i < count; i++) {
                const angle = (i / count) * Math.PI * 2 + randRange(-0.05, 0.05);
                const speed = randRange(190, 260) * s;
                addSpark({
                    vx: Math.cos(angle) * speed,
                    vy: Math.sin(angle) * speed,
                    life: randRange(1.5, 2.0),
                    drag: 0.964,
                    gravity: 75,
                    size: 2.8,
                    hue: shell.hue,
                    canSplit: true,
                });
            }
            break;
        }
        case 'ring': {
            const count = Math.round(52 * s);
            const tilt = randRange(-0.35, 0.35);
            const speed = 230 * s;
            for (let i = 0; i < count; i++) {
                const theta = (i / count) * Math.PI * 2;
                const vx = Math.cos(theta) * speed;
                const vy = Math.sin(theta) * speed * Math.cos(tilt);
                addSpark({
                    vx,
                    vy,
                    life: randRange(1.6, 2.1),
                    drag: 0.962,
                    gravity: 66,
                    size: 2.5,
                    hue: shell.hue,
                    lightness: 70,
                });
            }
            break;
        }
        case 'doubleRing': {
            const outer = Math.round(48 * s);
            const inner = Math.round(30 * s);
            for (let i = 0; i < outer; i++) {
                const theta = (i / outer) * Math.PI * 2;
                addSpark({
                    vx: Math.cos(theta) * 255 * s,
                    vy: Math.sin(theta) * 255 * s,
                    life: 2.0,
                    drag: 0.962,
                    gravity: 68,
                    size: 2.4,
                    hue: shell.hue,
                });
            }
            for (let i = 0; i < inner; i++) {
                const theta = (i / inner) * Math.PI * 2;
                addSpark({
                    vx: Math.cos(theta) * 145 * s,
                    vy: Math.sin(theta) * 145 * s,
                    life: 1.9,
                    drag: 0.962,
                    gravity: 68,
                    size: 2.2,
                    hue: shell.secondaryHue,
                });
            }
            break;
        }
        case 'strobe': {
            const count = Math.round(80 * s);
            for (let i = 0; i < count; i++) {
                const angle = randRange(0, Math.PI * 2);
                const speed = randRange(110, 285) * s;
                addSpark({
                    vx: Math.cos(angle) * speed,
                    vy: Math.sin(angle) * speed,
                    life: randRange(2.1, 2.8),
                    drag: 0.958,
                    gravity: 74,
                    size: 2.5,
                    hue: i % 2 === 0 ? shell.hue : shell.secondaryHue,
                    strobeFreq: randRange(16, 28),
                });
            }
            break;
        }
        case 'heart': {
            const count = Math.round(58 * s);
            for (let i = 0; i < count; i++) {
                const t = (i / count) * Math.PI * 2;
                const hx = 16 * Math.pow(Math.sin(t), 3);
                const hy = -(13 * Math.cos(t) - 5 * Math.cos(2 * t) - 2 * Math.cos(3 * t) - Math.cos(4 * t));
                addSpark({
                    vx: hx * 13 * s,
                    vy: hy * 13 * s,
                    life: 2.2,
                    drag: 0.958,
                    gravity: 54,
                    size: 2.5,
                    hue: 338,
                    saturation: 100,
                    lightness: 68,
                });
            }
            break;
        }
        case 'peony':
        default: {
            const count = Math.round(76 * s);
            for (let i = 0; i < count; i++) {
                const angle = randRange(0, Math.PI * 2);
                const speed = randRange(135, 275) * s;
                addSpark({
                    vx: Math.cos(angle) * speed,
                    vy: Math.sin(angle) * speed,
                    life: randRange(1.5, 2.1),
                    drag: 0.96,
                    gravity: 82,
                    size: 2.3,
                    hue: i % 3 === 0 ? shell.secondaryHue : shell.hue,
                });
            }
            break;
        }
    }
}

export function spawnGroundMisfireExplosion(
    fountain: GroundFountainParticle[],
    splatStars: SplatStar[],
    smoke: SmokeCloud[],
    flashes: SkyFlash[],
    x: number,
    y: number,
    hue: number,
    intensity = 1,
) {
    flashes.push({
        x,
        y: y - 16,
        radius: 170 * intensity,
        hue,
        alpha: 0.85,
        age: 0,
        life: 0.35,
    });

    for (let i = 0; i < 4; i++) {
        smoke.push({
            x: x + randRange(-14, 14),
            y: y - randRange(4, 18),
            vx: randRange(-26, 26),
            vy: randRange(-38, -14),
            r: 8,
            maxR: 38 * intensity,
            age: 0,
            life: 2.4,
            alpha: 0.32,
            tint: 'rgba(100, 116, 139, 1)',
        });
    }

    const sparkCount = Math.round(42 * intensity);
    for (let i = 0; i < sparkCount; i++) {
        const angle = randRange(-Math.PI * 0.94, -Math.PI * 0.06);
        const speed = randRange(95, 260) * intensity;
        fountain.push({
            x,
            y: y - 6,
            vx: Math.cos(angle) * speed,
            vy: Math.sin(angle) * speed,
            age: 0,
            life: randRange(0.7, 1.35),
            hue: (hue + randRange(-40, 60) + 360) % 360,
            size: randRange(2.0, 3.6),
        });
    }

    const comicChars = ['★', '✦', '💥', '✳'];
    for (let i = 0; i < 7; i++) {
        const angle = randRange(-Math.PI * 0.88, -Math.PI * 0.12);
        const speed = randRange(70, 155) * intensity;
        splatStars.push({
            x,
            y: y - 18,
            vx: Math.cos(angle) * speed,
            vy: Math.sin(angle) * speed,
            age: 0,
            life: randRange(0.85, 1.25),
            hue: (hue + i * 45) % 360,
            char: comicChars[i % comicChars.length] ?? '★',
        });
    }
}

export function stepAndRenderPyro(
    ctx: CanvasRenderingContext2D,
    dt: number,
    vp: ViewportMetrics,
    shells: RisingShell[],
    sparks: FireworkSpark[],
    smoke: SmokeCloud[],
    flashes: SkyFlash[],
    fountain: GroundFountainParticle[],
    splatStars: SplatStar[],
) {
    // 1. Update & render smoke clouds (normal blend)
    for (let i = smoke.length - 1; i >= 0; i--) {
        const sm = smoke[i]!;
        sm.age += dt;
        if (sm.age >= sm.life) {
            smoke.splice(i, 1);
            continue;
        }
        const p = sm.age / sm.life;
        sm.x += sm.vx * dt;
        sm.y += sm.vy * dt;
        const radius = sm.r + (sm.maxR - sm.r) * Math.sqrt(p);
        ctx.save();
        ctx.globalAlpha = sm.alpha * (1 - p);
        ctx.fillStyle = sm.tint;
        ctx.beginPath();
        ctx.arc(sm.x, sm.y, radius, 0, Math.PI * 2);
        ctx.fill();
        ctx.restore();
    }

    // 2. Update flashes
    for (let i = flashes.length - 1; i >= 0; i--) {
        const f = flashes[i]!;
        f.age += dt;
        if (f.age >= f.life) flashes.splice(i, 1);
    }

    // 3. Update & render rising shells
    ctx.save();
    ctx.globalCompositeOperation = 'lighter';
    for (let i = shells.length - 1; i >= 0; i--) {
        const sh = shells[i]!;
        sh.age += dt;
        sh.trail.push({ x: sh.x, y: sh.y });
        if (sh.trail.length > 9) sh.trail.shift();

        sh.x += sh.vx * dt;
        sh.y += sh.vy * dt;
        sh.vy += 210 * dt;

        // Draw glowing tail
        for (let t = 1; t < sh.trail.length; t++) {
            const a = sh.trail[t - 1]!;
            const b = sh.trail[t]!;
            ctx.strokeStyle = `hsla(38, 100%, 72%, ${(t / sh.trail.length) * 0.72})`;
            ctx.lineWidth = 2.1;
            ctx.beginPath();
            ctx.moveTo(a.x, a.y);
            ctx.lineTo(b.x, b.y);
            ctx.stroke();
        }
        // Shell head
        ctx.fillStyle = '#fffbeb';
        ctx.beginPath();
        ctx.arc(sh.x, sh.y, 2.6, 0, Math.PI * 2);
        ctx.fill();

        if (sh.age >= sh.fuseTime || sh.vy >= 12) {
            burstShell(sh, sparks, smoke, flashes, vp);
            shells.splice(i, 1);
        }
    }

    // 4. Update & render burst sparks with additive streaks
    const dragFactorBase = dt * 60;
    for (let i = sparks.length - 1; i >= 0; i--) {
        const sp = sparks[i]!;
        sp.age += dt;
        if (sp.age >= sp.life) {
            sparks.splice(i, 1);
            continue;
        }

        const p = sp.age / sp.life;
        sp.px = sp.x;
        sp.py = sp.y;
        sp.trail.push({ x: sp.x, y: sp.y });
        if (sp.trail.length > 6) sp.trail.shift();

        const dragMult = Math.pow(sp.drag, dragFactorBase);
        sp.vx *= dragMult;
        sp.vy = sp.vy * dragMult + sp.gravity * dt;
        sp.x += sp.vx * dt;
        sp.y += sp.vy * dt;

        // Crossette mid-air split
        if (sp.canSplit && !sp.hasSplit && p > 0.42) {
            sp.hasSplit = true;
            for (let k = 0; k < 4; k++) {
                const ang = (k / 4) * Math.PI * 2 + randRange(-0.25, 0.25);
                const spd = randRange(75, 115);
                if (sparks.length < MAX_SPARKS) {
                    sparks.push({
                        x: sp.x,
                        y: sp.y,
                        px: sp.x,
                        py: sp.y,
                        trail: [{ x: sp.x, y: sp.y }],
                        age: 0,
                        life: randRange(0.7, 1.05),
                        size: 1.9,
                        hue: (sp.hue + 40) % 360,
                        saturation: 98,
                        lightness: 72,
                        drag: 0.955,
                        gravity: 85,
                        strobeFreq: 0,
                        crackle: false,
                        canSplit: false,
                        hasSplit: true,
                        goldFade: false,
                        alphaScale: 1,
                        vx: sp.vx * 0.3 + Math.cos(ang) * spd,
                        vy: sp.vy * 0.3 + Math.sin(ang) * spd,
                    });
                }
            }
        }

        // Strobe / crackle flicker
        let alpha = (1 - Math.pow(p, 1.65)) * sp.alphaScale;
        if (sp.strobeFreq > 0) {
            alpha *= Math.sin(sp.age * sp.strobeFreq) > 0 ? 1 : 0.14;
        } else if (sp.crackle && p > 0.55) {
            alpha *= Math.random() > 0.35 ? 1.15 : 0.2;
        }

        const hue = sp.goldFade ? 38 + (1 - p) * 10 : sp.hue;
        const sat = sp.goldFade ? 95 : sp.saturation;
        const light = sp.lightness + (1 - p) * 14;

        if (sp.trail.length >= 2) {
            ctx.strokeStyle = `hsla(${hue}, ${sat}%, ${light}%, ${Math.min(1, alpha * 0.85)})`;
            ctx.lineWidth = sp.size * (1 - p * 0.45);
            ctx.beginPath();
            ctx.moveTo(sp.trail[0]!.x, sp.trail[0]!.y);
            for (let t = 1; t < sp.trail.length; t++) {
                ctx.lineTo(sp.trail[t]!.x, sp.trail[t]!.y);
            }
            ctx.lineTo(sp.x, sp.y);
            ctx.stroke();
        }

        ctx.fillStyle = `hsla(${hue}, 100%, 92%, ${Math.min(1, alpha)})`;
        ctx.beginPath();
        ctx.arc(sp.x, sp.y, sp.size * 0.55, 0, Math.PI * 2);
        ctx.fill();
    }

    // 5. Ground misfire fountain sparks
    for (let i = fountain.length - 1; i >= 0; i--) {
        const g = fountain[i]!;
        g.age += dt;
        if (g.age >= g.life) {
            fountain.splice(i, 1);
            continue;
        }
        const p = g.age / g.life;
        const ox = g.x;
        const oy = g.y;
        g.vy += 260 * dt;
        g.x += g.vx * dt;
        g.y += g.vy * dt;
        ctx.strokeStyle = `hsla(${g.hue}, 100%, 68%, ${1 - p})`;
        ctx.lineWidth = g.size;
        ctx.beginPath();
        ctx.moveTo(ox, oy);
        ctx.lineTo(g.x, g.y);
        ctx.stroke();
    }
    ctx.restore();

    // 6. Comic splat stars
    for (let i = splatStars.length - 1; i >= 0; i--) {
        const st = splatStars[i]!;
        st.age += dt;
        if (st.age >= st.life) {
            splatStars.splice(i, 1);
            continue;
        }
        const p = st.age / st.life;
        st.vy += 170 * dt;
        st.x += st.vx * dt;
        st.y += st.vy * dt;
        ctx.save();
        ctx.globalAlpha = 1 - p;
        ctx.fillStyle = `hsl(${st.hue}, 95%, 70%)`;
        ctx.font = 'bold 13px sans-serif';
        ctx.textAlign = 'center';
        ctx.fillText(st.char, st.x, st.y);
        ctx.restore();
    }
}
