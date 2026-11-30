import { clamp01, easeInOutCubic, getHillY } from './math';
import type { StoryFrameState, ViewportMetrics } from './types';

export function drawMountainRidges(ctx: CanvasRenderingContext2D, vp: ViewportMetrics, state: StoryFrameState) {
    const { width, height, pointerX } = vp;
    const parallaxX = ((pointerX / Math.max(1, width)) - 0.5) * 18;
    const vis = state.cycleVisibility;

    ctx.save();
    ctx.globalAlpha = 0.9 * vis;

    // Distant jagged alpine peaks
    const peakGrad = ctx.createLinearGradient(0, height - 180, 0, height);
    peakGrad.addColorStop(0, 'rgba(15, 23, 42, 0.36)');
    peakGrad.addColorStop(0.6, 'rgba(15, 23, 42, 0.68)');
    peakGrad.addColorStop(1, 'rgba(2, 6, 23, 0.92)');
    ctx.fillStyle = peakGrad;

    ctx.beginPath();
    ctx.moveTo(0, height);
    for (let x = 0; x <= width + 32; x += 28) {
        const nx = (x - parallaxX * 0.35) / Math.max(1, width);
        const crest =
            Math.sin(nx * Math.PI * 3.1 + 0.9) * 34 +
            Math.cos(nx * Math.PI * 6.4) * 13 +
            Math.sin(nx * Math.PI * 11.2) * 5;
        ctx.lineTo(x, height - 110 - crest);
    }
    ctx.lineTo(width, height);
    ctx.closePath();
    ctx.fill();

    // Soft icy moonlit highlight along mountain crests
    ctx.strokeStyle = 'rgba(186, 230, 253, 0.14)';
    ctx.lineWidth = 1.1;
    ctx.beginPath();
    for (let x = 0; x <= width + 32; x += 28) {
        const nx = (x - parallaxX * 0.35) / Math.max(1, width);
        const crest =
            Math.sin(nx * Math.PI * 3.1 + 0.9) * 34 +
            Math.cos(nx * Math.PI * 6.4) * 13 +
            Math.sin(nx * Math.PI * 11.2) * 5;
        if (x === 0) ctx.moveTo(x, height - 110 - crest);
        else ctx.lineTo(x, height - 110 - crest);
    }
    ctx.stroke();
    ctx.restore();
}

export function drawMirrorPond(ctx: CanvasRenderingContext2D, vp: ViewportMetrics, state: StoryFrameState) {
    if (state.pondIceProgress <= 0.02) return;
    const { width, height } = vp;
    const p = clamp01(state.pondIceProgress) * state.cycleVisibility;

    const pondCx = width * (vp.isCompact ? 0.33 : 0.25);
    const pondCy = getHillY(pondCx, width, height) + 12;
    const rx = (vp.isCompact ? 46 : 74) * easeInOutCubic(state.pondIceProgress);
    const ry = vp.isCompact ? 9 : 13;

    ctx.save();
    ctx.globalAlpha = p * 0.9;

    // Outer frosted ice shore lip
    ctx.fillStyle = 'rgba(224, 242, 254, 0.28)';
    ctx.beginPath();
    ctx.ellipse(pondCx, pondCy, rx + 5, ry + 3, 0, 0, Math.PI * 2);
    ctx.fill();

    // Specular Deep Ice Lake Surface
    const iceGrad = ctx.createLinearGradient(pondCx - rx, pondCy, pondCx + rx, pondCy);
    iceGrad.addColorStop(0, 'rgba(14, 116, 144, 0.55)');
    iceGrad.addColorStop(0.5, 'rgba(125, 211, 252, 0.72)');
    iceGrad.addColorStop(1, 'rgba(14, 116, 144, 0.55)');
    ctx.fillStyle = iceGrad;
    ctx.beginPath();
    ctx.ellipse(pondCx, pondCy, rx, ry, 0, 0, Math.PI * 2);
    ctx.fill();

    // Subtle Shimmering Aurora & Starlight Reflection Lines Across Ice
    const shimmer = 0.4 + 0.35 * Math.sin(state.continuousSec * 2.1);
    ctx.strokeStyle = `rgba(224, 242, 254, ${shimmer * 0.55})`;
    ctx.lineWidth = 1;
    ctx.beginPath();
    ctx.moveTo(pondCx - rx * 0.55, pondCy - 2);
    ctx.lineTo(pondCx + rx * 0.2, pondCy - 2);
    ctx.moveTo(pondCx - rx * 0.15, pondCy + 3);
    ctx.lineTo(pondCx + rx * 0.52, pondCy + 3);
    ctx.stroke();

    ctx.restore();
}

export function drawStoneBridge(ctx: CanvasRenderingContext2D, vp: ViewportMetrics, state: StoryFrameState) {
    if (state.stoneBridgeProgress <= 0.02) return;
    const { width, height } = vp;
    const prog = easeInOutCubic(state.stoneBridgeProgress);
    const vis = state.cycleVisibility;

    const cx = width * (vp.isCompact ? 0.33 : 0.25);
    const groundY = getHillY(cx, width, height) + 6;
    const span = vp.isCompact ? 54 : 82;
    const archH = vp.isCompact ? 14 : 20;

    ctx.save();
    ctx.globalAlpha = prog * vis * 0.95;

    // Arched Bridge Masonry
    ctx.fillStyle = '#475569';
    ctx.strokeStyle = '#94a3b8';
    ctx.lineWidth = 1.1;
    ctx.beginPath();
    ctx.moveTo(cx - span * 0.5, groundY + 4);
    ctx.quadraticCurveTo(cx, groundY - archH * 1.45 * prog, cx + span * 0.5, groundY + 4);
    ctx.lineTo(cx + span * 0.46, groundY + 11);
    ctx.quadraticCurveTo(cx, groundY - archH * 0.65 * prog, cx - span * 0.46, groundY + 11);
    ctx.closePath();
    ctx.fill();
    ctx.stroke();

    // Timber Bridge Rails & Snow Dusting
    ctx.strokeStyle = 'rgba(226, 232, 240, 0.72)';
    ctx.lineWidth = 2;
    ctx.beginPath();
    ctx.moveTo(cx - span * 0.48, groundY - 3);
    ctx.quadraticCurveTo(cx, groundY - archH * 1.75 * prog, cx + span * 0.48, groundY - 3);
    ctx.stroke();

    // Posts along bridge
    ctx.fillStyle = '#334155';
    for (let i = -2; i <= 2; i++) {
        const px = cx + (i * span) / 5.2;
        const t = 1 - Math.pow(i / 2.6, 2);
        const py = groundY - archH * t * prog * 0.85;
        ctx.fillRect(px - 1.5, py - 9, 3, 12);
    }

    ctx.restore();
}

export function drawPineTree(
    ctx: CanvasRenderingContext2D,
    x: number,
    baseY: number,
    treeHeight: number,
    growProgress: number,
    snowProgress: number,
    icicleProgress: number,
    lightProgress: number,
    starTopperProgress: number,
    hasStarTopper: boolean,
    seed: number,
    timeSec: number,
    alphaMul: number,
) {
    if (growProgress <= 0.01 || alphaMul <= 0.01) return;
    const h = treeHeight * easeInOutCubic(growProgress);
    const w = h * 0.49;

    ctx.save();
    ctx.globalAlpha = alphaMul;

    // Gentle wind sway
    const sway = Math.sin(timeSec * 0.9 + seed * 1.3) * 0.014;
    ctx.translate(x, baseY);
    ctx.rotate(sway);

    // Rich Bark Trunk
    ctx.fillStyle = '#29170f';
    ctx.fillRect(-w * 0.085, -h * 0.16, w * 0.17, h * 0.18);

    const tiers = [
        { tipY: -h * 0.64, botY: -h * 0.14, halfW: w * 0.56, col: '#052e22' },
        { tipY: -h * 0.84, botY: -h * 0.38, halfW: w * 0.44, col: '#064030' },
        { tipY: -h * 1.0, botY: -h * 0.6, halfW: w * 0.32, col: '#0a5540' },
    ];

    for (let i = 0; i < tiers.length; i++) {
        const t = tiers[i]!;
        ctx.fillStyle = t.col;
        ctx.beginPath();
        ctx.moveTo(0, t.tipY);
        ctx.quadraticCurveTo(-t.halfW * 0.52, (t.tipY + t.botY) * 0.55, -t.halfW, t.botY);
        ctx.quadraticCurveTo(0, t.botY - h * 0.04, t.halfW, t.botY);
        ctx.quadraticCurveTo(t.halfW * 0.52, (t.tipY + t.botY) * 0.55, 0, t.tipY);
        ctx.fill();

        // Brushed pearlescent snow caps
        if (snowProgress > 0.02) {
            const sa = clamp01(snowProgress) * 0.9;
            ctx.fillStyle = `rgba(224, 242, 254, ${sa})`;
            ctx.beginPath();
            ctx.moveTo(0, t.tipY);
            ctx.quadraticCurveTo(
                -t.halfW * 0.34,
                t.tipY + (t.botY - t.tipY) * 0.4,
                -t.halfW * 0.72,
                t.tipY + (t.botY - t.tipY) * 0.62,
            );
            ctx.quadraticCurveTo(
                0,
                t.tipY + (t.botY - t.tipY) * 0.44,
                t.halfW * 0.72,
                t.tipY + (t.botY - t.tipY) * 0.62,
            );
            ctx.quadraticCurveTo(
                t.halfW * 0.34,
                t.tipY + (t.botY - t.tipY) * 0.4,
                0,
                t.tipY,
            );
            ctx.fill();
        }

        // Translucent hanging icicles along lower bough corners
        if (icicleProgress > 0.05 && growProgress > 0.75) {
            ctx.fillStyle = `rgba(186, 230, 253, ${0.42 * clamp01(icicleProgress)})`;
            for (const dir of [-0.72, 0.72]) {
                const ix = t.halfW * dir;
                const iy = t.botY - 1;
                ctx.beginPath();
                ctx.moveTo(ix - 1.5, iy);
                ctx.lineTo(ix + 1.5, iy);
                ctx.lineTo(ix, iy + 6 * clamp01(icicleProgress));
                ctx.closePath();
                ctx.fill();
            }
        }
    }

    // Fairy garlands & colorful ornaments
    if (lightProgress > 0.02 && growProgress > 0.85) {
        const bulbPalette = ['#f87171', '#fbbf24', '#38bdf8', '#34d399', '#fb7185'];
        const bulbs = [
            { bx: -w * 0.14, by: -h * 0.72 },
            { bx: w * 0.12, by: -h * 0.67 },
            { bx: -w * 0.23, by: -h * 0.47 },
            { bx: 0, by: -h * 0.44 },
            { bx: w * 0.21, by: -h * 0.43 },
            { bx: -w * 0.34, by: -h * 0.23 },
            { bx: -w * 0.08, by: -h * 0.22 },
            { bx: w * 0.29, by: -h * 0.22 },
        ];

        for (let b = 0; b < bulbs.length; b++) {
            const pt = bulbs[b]!;
            const twinkle = 0.52 + 0.48 * Math.sin(timeSec * 3.1 + seed * 1.9 + b * 1.25);
            const col = bulbPalette[(seed + b) % bulbPalette.length]!;
            ctx.save();
            ctx.globalAlpha = alphaMul * clamp01(lightProgress) * twinkle;
            ctx.fillStyle = col;
            ctx.shadowColor = col;
            ctx.shadowBlur = 9;
            ctx.beginPath();
            ctx.arc(pt.bx, pt.by, Math.max(1.8, h * 0.019), 0, Math.PI * 2);
            ctx.fill();
            ctx.restore();
        }
    }

    // Shining Star Topper hoisted in Act 6
    if (hasStarTopper && starTopperProgress > 0.02 && growProgress > 0.9) {
        const sp = easeInOutCubic(starTopperProgress);
        const sy = -h - 8 + (1 - sp) * -14;
        ctx.save();
        ctx.globalAlpha = alphaMul * sp;
        ctx.fillStyle = '#fde047';
        ctx.shadowColor = '#fbbf24';
        ctx.shadowBlur = 14;
        ctx.beginPath();
        for (let k = 0; k < 10; k++) {
            const r = k % 2 === 0 ? 7.5 : 3.2;
            const a = (k * Math.PI) / 5 - Math.PI / 2;
            const px = Math.cos(a) * r;
            const py = sy + Math.sin(a) * r;
            if (k === 0) ctx.moveTo(px, py);
            else ctx.lineTo(px, py);
        }
        ctx.closePath();
        ctx.fill();
        ctx.restore();
    }

    ctx.restore();
}

export function drawWorkshopCottage(
    ctx: CanvasRenderingContext2D,
    x: number,
    groundY: number,
    scale: number,
    buildProgress: number,
    warmthProgress: number,
    isBakeryVariant: boolean,
    timeSec: number,
    alphaMul: number,
) {
    if (buildProgress <= 0.02 || alphaMul <= 0.02) return;
    const bp = easeInOutCubic(buildProgress);
    const wp = clamp01(warmthProgress);

    ctx.save();
    ctx.globalAlpha = bp * alphaMul;
    ctx.translate(x, groundY);
    ctx.scale(scale, scale);

    const wallW = isBakeryVariant ? 66 : 86;
    const wallH = isBakeryVariant ? 38 : 48;

    // Warm spill glow across foreground snow under windows
    if (wp > 0.05) {
        const hearthGrad = ctx.createRadialGradient(0, -14, 4, 0, 2, 72);
        hearthGrad.addColorStop(0, `rgba(251, 191, 36, ${0.32 * wp})`);
        hearthGrad.addColorStop(1, 'rgba(251, 191, 36, 0)');
        ctx.fillStyle = hearthGrad;
        ctx.beginPath();
        ctx.ellipse(0, 2, 74, 20, 0, 0, Math.PI * 2);
        ctx.fill();
    }

    // Timber / Gingerbread Walls
    ctx.fillStyle = isBakeryVariant ? '#7c3f1c' : '#3a2216';
    ctx.fillRect(-wallW * 0.5, -wallH, wallW, wallH);

    // Royal icing trim / wood beams
    ctx.strokeStyle = isBakeryVariant ? '#f8fafc' : '#1e110a';
    ctx.lineWidth = isBakeryVariant ? 2.2 : 1.5;
    ctx.strokeRect(-wallW * 0.5, -wallH, wallW, wallH);

    // Brick Chimney
    ctx.fillStyle = '#475569';
    ctx.fillRect(wallW * 0.24, -wallH - 36, 12, 28);
    ctx.fillStyle = '#e2e8f0';
    ctx.fillRect(wallW * 0.24 - 1, -wallH - 38, 14, 4);

    // Steep Pitched Roof with Thick Snow Pack
    ctx.fillStyle = isBakeryVariant ? '#6b211a' : '#1e293b';
    ctx.beginPath();
    ctx.moveTo(-wallW * 0.62, -wallH + 2);
    ctx.lineTo(0, -wallH - 36);
    ctx.lineTo(wallW * 0.62, -wallH + 2);
    ctx.closePath();
    ctx.fill();

    // Thick frosted snow roof drape
    ctx.fillStyle = '#e0f2fe';
    ctx.beginPath();
    ctx.moveTo(-wallW * 0.64, -wallH + 3);
    ctx.quadraticCurveTo(-wallW * 0.3, -wallH - 22, 0, -wallH - 39);
    ctx.quadraticCurveTo(wallW * 0.3, -wallH - 22, wallW * 0.64, -wallH + 3);
    ctx.quadraticCurveTo(wallW * 0.28, -wallH - 11, 0, -wallH - 27);
    ctx.quadraticCurveTo(-wallW * 0.28, -wallH - 11, -wallW * 0.64, -wallH + 3);
    ctx.closePath();
    ctx.fill();

    // Arched Wooden Door + Evergreen Wreath
    ctx.fillStyle = '#5c2d16';
    ctx.beginPath();
    ctx.roundRect(-9, -24, 18, 24, [8, 8, 0, 0]);
    ctx.fill();

    if (wp > 0.1) {
        ctx.strokeStyle = '#15803d';
        ctx.lineWidth = 2.6;
        ctx.beginPath();
        ctx.arc(0, -14, 4.5, 0, Math.PI * 2);
        ctx.stroke();
        ctx.fillStyle = '#ef4444';
        ctx.beginPath();
        ctx.arc(0, -10, 1.4, 0, Math.PI * 2);
        ctx.fill();
    }

    // Glowing Windowpanes
    const flicker = 0.88 + 0.12 * Math.sin(timeSec * 4.5 + (isBakeryVariant ? 2 : 0));
    const winPositions = isBakeryVariant
        ? [{ wx: -25, wy: -26 }, { wx: 13, wy: -26 }]
        : [{ wx: -32, wy: -32 }, { wx: 17, wy: -32 }];

    for (const wpos of winPositions) {
        ctx.save();
        if (wp > 0.04) {
            ctx.fillStyle = `rgba(253, 224, 71, ${wp * flicker})`;
            ctx.shadowColor = '#f59e0b';
            ctx.shadowBlur = 14 * wp;
        } else {
            ctx.fillStyle = '#0f172a';
        }
        ctx.fillRect(wpos.wx, wpos.wy, 13, 14);
        ctx.restore();

        // Mullion Crossbars
        ctx.strokeStyle = '#451a03';
        ctx.lineWidth = 1.2;
        ctx.strokeRect(wpos.wx, wpos.wy, 13, 14);
        ctx.beginPath();
        ctx.moveTo(wpos.wx + 6.5, wpos.wy);
        ctx.lineTo(wpos.wx + 6.5, wpos.wy + 14);
        ctx.moveTo(wpos.wx, wpos.wy + 7);
        ctx.lineTo(wpos.wx + 13, wpos.wy + 7);
        ctx.stroke();
    }

    ctx.restore();
}

export function drawLanternPost(
    ctx: CanvasRenderingContext2D,
    x: number,
    groundY: number,
    buildProgress: number,
    glowProgress: number,
    timeSec: number,
    alphaMul: number,
) {
    if (buildProgress <= 0.02 || alphaMul <= 0.02) return;
    const bp = easeInOutCubic(buildProgress);
    const gp = clamp01(glowProgress);

    ctx.save();
    ctx.globalAlpha = bp * alphaMul;
    ctx.translate(x, groundY);

    const postH = 38 * bp;
    ctx.strokeStyle = '#334155';
    ctx.lineWidth = 2.4;
    ctx.beginPath();
    ctx.moveTo(0, 2);
    ctx.lineTo(0, -postH);
    ctx.quadraticCurveTo(0, -postH - 5, 7, -postH - 3);
    ctx.stroke();

    if (bp > 0.7) {
        const ly = -postH + 2;
        const lx = 7;
        const flicker = 0.85 + 0.15 * Math.sin(timeSec * 5.2 + x * 0.05);

        if (gp > 0.05) {
            const halo = ctx.createRadialGradient(lx, ly, 2, lx, ly, 36);
            halo.addColorStop(0, `rgba(253, 224, 71, ${0.42 * gp * flicker})`);
            halo.addColorStop(0.5, `rgba(251, 191, 36, ${0.14 * gp * flicker})`);
            halo.addColorStop(1, 'rgba(251, 191, 36, 0)');
            ctx.fillStyle = halo;
            ctx.beginPath();
            ctx.arc(lx, ly, 36, 0, Math.PI * 2);
            ctx.fill();

            // Warm snow reflection pool underneath post
            const snowPool = ctx.createRadialGradient(lx, 2, 1, lx, 2, 26);
            snowPool.addColorStop(0, `rgba(253, 224, 71, ${0.24 * gp * flicker})`);
            snowPool.addColorStop(1, 'rgba(253, 224, 71, 0)');
            ctx.fillStyle = snowPool;
            ctx.beginPath();
            ctx.ellipse(lx, 2, 26, 7, 0, 0, Math.PI * 2);
            ctx.fill();
        }

        // Brass Lantern Cage
        ctx.fillStyle = gp > 0.05 ? '#fde047' : '#475569';
        ctx.fillRect(lx - 3, ly - 3, 6, 7);
        ctx.strokeStyle = '#0f172a';
        ctx.lineWidth = 1;
        ctx.strokeRect(lx - 3.5, ly - 3.5, 7, 8);
    }

    ctx.restore();
}

export function drawForegroundSnowdrifts(ctx: CanvasRenderingContext2D, vp: ViewportMetrics) {
    const { width, height } = vp;
    ctx.save();
    const driftGrad = ctx.createLinearGradient(0, height - 92, 0, height);
    driftGrad.addColorStop(0, 'rgba(186, 230, 253, 0.16)');
    driftGrad.addColorStop(0.45, 'rgba(224, 242, 254, 0.24)');
    driftGrad.addColorStop(1, 'rgba(15, 23, 42, 0.9)');
    ctx.fillStyle = driftGrad;

    ctx.beginPath();
    ctx.moveTo(0, height);
    for (let x = 0; x <= width + 24; x += 20) {
        ctx.lineTo(x, getHillY(x, width, height));
    }
    ctx.lineTo(width, height);
    ctx.closePath();
    ctx.fill();

    // Subtle pearlescent crest highlight
    ctx.strokeStyle = 'rgba(224, 242, 254, 0.28)';
    ctx.lineWidth = 1.1;
    ctx.beginPath();
    for (let x = 0; x <= width + 24; x += 20) {
        const y = getHillY(x, width, height);
        if (x === 0) ctx.moveTo(x, y);
        else ctx.lineTo(x, y);
    }
    ctx.stroke();
    ctx.restore();
}
