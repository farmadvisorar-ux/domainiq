import { clamp01, seededRandom } from './math';
import type { StoryFrameState, ViewportMetrics } from './types';

/**
 * Translucent Low-Contrast Upper Sky Scenes ("Scene Played Out Above a Scene").
 *
 * All layers render between ~8% and ~48% viewport height with whisper-light
 * gossamer opacity (alpha ~0.045 - 0.145) and delicate hairline strokes so
 * background stars, aurora borealis, and UI typography remain crisp right
 * through every drifting storybook tableau.
 */

interface VeilTownBuilding {
    nx: number;
    w: number;
    h: number;
    hasSteeple: boolean;
    windows: number;
}

const SLEEPING_BUILDINGS: VeilTownBuilding[] = (() => {
    const rnd = seededRandom(90210);
    const list: VeilTownBuilding[] = [];
    for (let i = 0; i < 18; i++) {
        list.push({
            nx: i / 18 + rnd() * 0.02,
            w: 0.038 + rnd() * 0.032,
            h: 34 + rnd() * 64,
            hasSteeple: i === 4 || i === 12 || rnd() > 0.84,
            windows: 2 + Math.floor(rnd() * 4),
        });
    }
    return list;
})();

function drawStarPoly(ctx: CanvasRenderingContext2D, x: number, y: number, rOuter: number, rInner: number, pts: number) {
    ctx.beginPath();
    for (let i = 0; i < pts * 2; i++) {
        const rad = i % 2 === 0 ? rOuter : rInner;
        const angle = (i * Math.PI) / pts - Math.PI / 2;
        const px = x + Math.cos(angle) * rad;
        const py = y + Math.sin(angle) * rad;
        if (i === 0) ctx.moveTo(px, py);
        else ctx.lineTo(px, py);
    }
    ctx.closePath();
}

function drawGearOutline(
    ctx: CanvasRenderingContext2D,
    cx: number,
    cy: number,
    radius: number,
    teeth: number,
    rot: number,
) {
    ctx.save();
    ctx.translate(cx, cy);
    ctx.rotate(rot);

    ctx.beginPath();
    const step = (Math.PI * 2) / teeth;
    for (let i = 0; i < teeth; i++) {
        const a0 = i * step;
        const a1 = a0 + step * 0.28;
        const a2 = a0 + step * 0.56;
        const a3 = a0 + step * 0.82;
        const outer = radius + 6;
        const inner = radius - 3;
        if (i === 0) ctx.moveTo(Math.cos(a0) * inner, Math.sin(a0) * inner);
        ctx.lineTo(Math.cos(a1) * outer, Math.sin(a1) * outer);
        ctx.lineTo(Math.cos(a2) * outer, Math.sin(a2) * outer);
        ctx.lineTo(Math.cos(a3) * inner, Math.sin(a3) * inner);
    }
    ctx.closePath();
    ctx.stroke();

    ctx.beginPath();
    ctx.arc(0, 0, radius * 0.62, 0, Math.PI * 2);
    ctx.stroke();
    ctx.beginPath();
    ctx.arc(0, 0, radius * 0.22, 0, Math.PI * 2);
    ctx.stroke();
    for (let s = 0; s < 4; s++) {
        const sa = (s * Math.PI) / 4;
        ctx.beginPath();
        ctx.moveTo(Math.cos(sa) * -radius * 0.62, Math.sin(sa) * -radius * 0.62);
        ctx.lineTo(Math.cos(sa) * radius * 0.62, Math.sin(sa) * radius * 0.62);
        ctx.stroke();
    }
    ctx.restore();
}

/** 1. Translucent Ice Cathedral spires & rose window painted in frosted outline glass. */
function drawIceCathedralVeil(
    ctx: CanvasRenderingContext2D,
    vp: ViewportMetrics,
    tSec: number,
    alpha: number,
) {
    const { width, height } = vp;
    const cx = width * 0.26;
    const baseY = height * 0.43;
    const s = vp.isCompact ? 0.68 : 1;

    ctx.save();
    ctx.globalAlpha = alpha * 0.135;
    ctx.strokeStyle = 'rgba(186, 230, 253, 0.9)';
    ctx.fillStyle = 'rgba(125, 211, 252, 0.18)';
    ctx.lineWidth = 1.1;

    // 5 Gothic Spires silhouette fading down into mist
    const spires = [
        { dx: -120 * s, h: 115 * s, w: 38 * s },
        { dx: -62 * s, h: 165 * s, w: 46 * s },
        { dx: 0, h: 215 * s, w: 66 * s },
        { dx: 62 * s, h: 165 * s, w: 46 * s },
        { dx: 120 * s, h: 115 * s, w: 38 * s },
    ];
    for (const sp of spires) {
        const x = cx + sp.dx;
        const grad = ctx.createLinearGradient(x, baseY - sp.h, x, baseY + 10);
        grad.addColorStop(0, 'rgba(186, 230, 253, 0.25)');
        grad.addColorStop(0.75, 'rgba(56, 189, 248, 0.12)');
        grad.addColorStop(1, 'rgba(15, 23, 42, 0)');
        ctx.fillStyle = grad;

        ctx.beginPath();
        ctx.moveTo(x - sp.w * 0.5, baseY);
        ctx.lineTo(x - sp.w * 0.5, baseY - sp.h * 0.58);
        ctx.quadraticCurveTo(x - sp.w * 0.25, baseY - sp.h * 0.85, x, baseY - sp.h);
        ctx.quadraticCurveTo(x + sp.w * 0.25, baseY - sp.h * 0.85, x + sp.w * 0.5, baseY - sp.h * 0.58);
        ctx.lineTo(x + sp.w * 0.5, baseY);
        ctx.closePath();
        ctx.fill();
        ctx.stroke();
    }

    // Slowly rotating cathedral rose window
    const roseY = baseY - 88 * s;
    const roseR = 26 * s;
    ctx.save();
    ctx.translate(cx, roseY);
    ctx.rotate(tSec * 0.08);
    ctx.beginPath();
    ctx.arc(0, 0, roseR, 0, Math.PI * 2);
    ctx.stroke();
    ctx.beginPath();
    ctx.arc(0, 0, roseR * 0.52, 0, Math.PI * 2);
    ctx.stroke();
    for (let i = 0; i < 8; i++) {
        const a = (i * Math.PI) / 4;
        ctx.beginPath();
        ctx.moveTo(0, 0);
        ctx.lineTo(Math.cos(a) * roseR, Math.sin(a) * roseR);
        ctx.stroke();
    }
    ctx.restore();
    ctx.restore();
}

/** 2. Low-contrast Cloud-Clockwork Belfry turning in warm gold transparency above right hillside. */
function drawClockworkBelfryVeil(
    ctx: CanvasRenderingContext2D,
    vp: ViewportMetrics,
    tSec: number,
    alpha: number,
) {
    const { width, height } = vp;
    const cx = width * 0.74;
    const cy = height * 0.28;
    const s = vp.isCompact ? 0.65 : 1;

    ctx.save();
    ctx.globalAlpha = alpha * 0.13;
    ctx.strokeStyle = 'rgba(253, 224, 71, 0.85)';
    ctx.lineWidth = 1.05;

    // Three meshed gears rotating silently in open sky
    drawGearOutline(ctx, cx, cy, 48 * s, 14, tSec * 0.16);
    drawGearOutline(ctx, cx + 62 * s, cy - 32 * s, 30 * s, 10, -tSec * 0.25);
    drawGearOutline(ctx, cx - 58 * s, cy + 28 * s, 26 * s, 9, -tSec * 0.28);

    // Translucent swinging pendulum below main gear
    const pendAngle = Math.sin(tSec * 1.15) * 0.22;
    ctx.save();
    ctx.translate(cx, cy);
    ctx.rotate(pendAngle);
    ctx.beginPath();
    ctx.moveTo(0, 0);
    ctx.lineTo(0, 112 * s);
    ctx.stroke();
    ctx.fillStyle = 'rgba(253, 224, 71, 0.22)';
    ctx.beginPath();
    ctx.arc(0, 118 * s, 11 * s, 0, Math.PI * 2);
    ctx.fill();
    ctx.stroke();
    ctx.restore();

    ctx.restore();
}

/** 3. Translucent Triple-Masted Ice Schooner gliding quietly across upper mist. */
function drawCelestialShipVeil(
    ctx: CanvasRenderingContext2D,
    vp: ViewportMetrics,
    sec: number,
    alpha: number,
) {
    const { width, height } = vp;
    const sailT = clamp01((sec - 70) / 48);
    const sx = width * (0.14 + sailT * 0.72);
    const sy = height * 0.25 + Math.sin(sec * 0.9) * 8;
    const s = vp.isCompact ? 0.65 : 1;

    ctx.save();
    ctx.translate(sx, sy);
    ctx.scale(s, s);
    ctx.globalAlpha = alpha * 0.14;
    ctx.strokeStyle = 'rgba(186, 230, 253, 0.95)';
    ctx.fillStyle = 'rgba(125, 211, 252, 0.16)';
    ctx.lineWidth = 1.1;

    // Hull & Bowsprit
    ctx.beginPath();
    ctx.moveTo(-78, -6);
    ctx.quadraticCurveTo(0, 12, 86, -12);
    ctx.lineTo(118, -24);
    ctx.lineTo(74, 18);
    ctx.quadraticCurveTo(0, 32, -62, 22);
    ctx.closePath();
    ctx.fill();
    ctx.stroke();

    // 3 Translucent Billowing Sails
    const masts = [-34, 6, 44];
    const mastH = [72, 92, 68];
    for (let i = 0; i < masts.length; i++) {
        const mx = masts[i]!;
        const mh = mastH[i]!;
        ctx.beginPath();
        ctx.moveTo(mx, -4);
        ctx.lineTo(mx, -mh);
        ctx.stroke();

        ctx.beginPath();
        ctx.moveTo(mx, -mh + 8);
        ctx.quadraticCurveTo(mx + 34, -mh * 0.55, mx + 4, -14);
        ctx.closePath();
        ctx.fill();
        ctx.stroke();
    }

    // Soft gossamer cloud-wake behind ship
    ctx.strokeStyle = 'rgba(165, 243, 252, 0.45)';
    ctx.setLineDash([6, 8]);
    ctx.beginPath();
    ctx.moveTo(-70, 20);
    ctx.quadraticCurveTo(-135, 26, -195, 16);
    ctx.stroke();

    ctx.restore();
}

/** 4. Ultra-low-contrast Paper-Cutout Toy Soldier & Star Parade overhead. */
function drawNutcrackerParadeVeil(
    ctx: CanvasRenderingContext2D,
    vp: ViewportMetrics,
    sec: number,
    alpha: number,
) {
    const { width, height } = vp;
    const baseY = height * 0.34;
    const s = vp.isCompact ? 0.65 : 1;

    ctx.save();
    ctx.globalAlpha = alpha * 0.125;
    ctx.strokeStyle = 'rgba(248, 250, 252, 0.85)';
    ctx.fillStyle = 'rgba(224, 242, 254, 0.14)';
    ctx.lineWidth = 1;

    // 5 marching wooden toy drummer silhouettes drifting smoothly across central sky
    const drift = ((sec - 106) * 16) % (width * 0.55);
    for (let i = 0; i < 5; i++) {
        const x = width * 0.22 + ((i * 118 * s + drift) % (width * 0.56));
        const bob = Math.abs(Math.sin(sec * 3.1 + i * 0.9)) * 5 * s;
        const y = baseY - bob;

        ctx.save();
        ctx.translate(x, y);
        ctx.scale(s, s);
        // Shako Hat
        ctx.fillRect(-7, -56, 14, 15);
        ctx.strokeRect(-7, -56, 14, 15);
        // Head & Coat
        ctx.beginPath();
        ctx.arc(0, -35, 7, 0, Math.PI * 2);
        ctx.fill();
        ctx.stroke();
        ctx.beginPath();
        ctx.moveTo(-9, -27);
        ctx.lineTo(9, -27);
        ctx.lineTo(12, -2);
        ctx.lineTo(-12, -2);
        ctx.closePath();
        ctx.fill();
        ctx.stroke();
        // Marching Legs
        const legSwing = Math.sin(sec * 3.1 + i * 0.9) * 6;
        ctx.beginPath();
        ctx.moveTo(-4, -2);
        ctx.lineTo(-4 - legSwing, 16);
        ctx.moveTo(4, -2);
        ctx.lineTo(4 + legSwing, 16);
        ctx.stroke();
        ctx.restore();
    }

    // Rotating translucent sugar-plum stars above parade
    for (let k = 0; k < 4; k++) {
        const sx = width * (0.28 + k * 0.145);
        const sy = height * 0.19 + Math.sin(sec * 1.1 + k) * 9;
        ctx.save();
        ctx.translate(sx, sy);
        ctx.rotate(sec * 0.3 + k);
        drawStarPoly(ctx, 0, 0, 14 * s, 5.5 * s, 6);
        ctx.fill();
        ctx.stroke();
        ctx.restore();
    }
    ctx.restore();
}

/** 5. Monumental Ghost Astral Stag & Compass Rose floating over night sky. */
function drawAstralStagVeil(
    ctx: CanvasRenderingContext2D,
    vp: ViewportMetrics,
    tSec: number,
    alpha: number,
) {
    const { width, height } = vp;
    const cx = width * 0.5;
    const cy = height * 0.26;
    const s = vp.isCompact ? 0.7 : 1.05;

    ctx.save();
    ctx.translate(cx, cy);
    ctx.scale(s, s);
    ctx.globalAlpha = alpha * 0.14;

    // Compass Rose Rings rotating behind Stag
    ctx.strokeStyle = 'rgba(253, 224, 71, 0.72)';
    ctx.lineWidth = 0.9;
    ctx.beginPath();
    ctx.arc(0, 0, 108, 0, Math.PI * 2);
    ctx.stroke();
    ctx.save();
    ctx.rotate(tSec * 0.05);
    ctx.setLineDash([4, 6]);
    ctx.beginPath();
    ctx.arc(0, 0, 86, 0, Math.PI * 2);
    ctx.stroke();
    ctx.setLineDash([]);
    drawStarPoly(ctx, 0, 0, 98, 12, 4);
    ctx.stroke();
    ctx.restore();

    // Gossamer Leaping Celestial Stag inside the Compass
    ctx.strokeStyle = 'rgba(224, 242, 254, 0.95)';
    ctx.fillStyle = 'rgba(186, 230, 253, 0.14)';
    ctx.lineWidth = 1.25;
    ctx.beginPath();
    ctx.ellipse(-8, 16, 42, 16, -0.18, 0, Math.PI * 2);
    ctx.fill();
    ctx.stroke();

    // Neck & Crowned Head
    ctx.beginPath();
    ctx.moveTo(22, 6);
    ctx.quadraticCurveTo(38, -22, 34, -36);
    ctx.lineTo(48, -32);
    ctx.quadraticCurveTo(36, -12, 30, 18);
    ctx.fill();
    ctx.stroke();

    //Sweeping Astral Antlers
    for (const dir of [-1, 1]) {
        ctx.beginPath();
        ctx.moveTo(31, -36);
        ctx.quadraticCurveTo(22 + dir * 20, -68, 42 + dir * 24, -84);
        ctx.moveTo(30 + dir * 10, -56);
        ctx.lineTo(22 + dir * 16, -72);
        ctx.moveTo(36 + dir * 16, -68);
        ctx.lineTo(54 + dir * 16, -76);
        ctx.stroke();
    }
    ctx.restore();
}

/** 6. Shadow-silver Whispering Waterfall & gliding Winter Owl across misty gorge. */
function drawWhisperingWaterfallVeil(
    ctx: CanvasRenderingContext2D,
    vp: ViewportMetrics,
    tSec: number,
    alpha: number,
) {
    const { width, height } = vp;
    const gx = width * 0.25;
    const gy = height * 0.16;
    const s = vp.isCompact ? 0.68 : 1;

    ctx.save();
    ctx.globalAlpha = alpha * 0.135;
    ctx.strokeStyle = 'rgba(165, 243, 252, 0.8)';
    ctx.fillStyle = 'rgba(125, 211, 252, 0.12)';

    // Gorge Lip Silhouettes
    ctx.beginPath();
    ctx.moveTo(gx - 110 * s, gy + 50 * s);
    ctx.quadraticCurveTo(gx - 35 * s, gy + 15 * s, gx + 45 * s, gy + 38 * s);
    ctx.lineTo(gx + 125 * s, gy + 64 * s);
    ctx.stroke();

    // Streaming Vertical Translucent Waterfall Veil
    for (let r = 0; r < 6; r++) {
        const rx = gx - 24 * s + r * 9.5 * s;
        const offset = (tSec * 38 + r * 24) % (150 * s);
        const grad = ctx.createLinearGradient(rx, gy + 30 * s, rx, gy + 210 * s);
        grad.addColorStop(0, 'rgba(186, 230, 253, 0.04)');
        grad.addColorStop(0.5, 'rgba(186, 230, 253, 0.34)');
        grad.addColorStop(1, 'rgba(15, 23, 42, 0)');
        ctx.strokeStyle = grad;
        ctx.lineWidth = 2.4;
        ctx.beginPath();
        ctx.moveTo(rx, gy + 32 * s);
        ctx.lineTo(rx + Math.sin(tSec + r) * 3, gy + 34 * s + offset * 0.9);
        ctx.stroke();
    }

    // Slow Silent Owl Silhouette Gliding Rightward Above Gorge
    const owlCycle = (tSec * 0.085) % 1;
    const ox = width * (0.15 + owlCycle * 0.68);
    const oy = height * 0.19 - Math.sin(owlCycle * Math.PI) * 26;
    const flap = Math.sin(tSec * 3.8) * 14 * s;
    ctx.strokeStyle = 'rgba(224, 242, 254, 0.95)';
    ctx.lineWidth = 1.4;
    ctx.beginPath();
    ctx.moveTo(ox - 28 * s, oy - flap);
    ctx.quadraticCurveTo(ox - 11 * s, oy - 6 * s, ox, oy);
    ctx.quadraticCurveTo(ox + 11 * s, oy - 6 * s, ox + 28 * s, oy - flap);
    ctx.stroke();

    ctx.restore();
}

/** 7. Grand North Pole Toy Workshop Panorama softly glowing high behind the horizon. */
function drawNorthPolePanoramaVeil(
    ctx: CanvasRenderingContext2D,
    vp: ViewportMetrics,
    tSec: number,
    alpha: number,
) {
    const { width, height } = vp;
    const cx = width * 0.72;
    const baseY = height * 0.42;
    const s = vp.isCompact ? 0.65 : 1;

    ctx.save();
    ctx.translate(cx, baseY);
    ctx.scale(s, s);
    ctx.globalAlpha = alpha * 0.135;
    ctx.strokeStyle = 'rgba(253, 224, 71, 0.8)';
    ctx.fillStyle = 'rgba(251, 191, 36, 0.12)';
    ctx.lineWidth = 1.05;

    // Wide Gabled Workshop Skyline
    const gables = [
        { x: -130, w: 68, h: 72 },
        { x: -62, w: 86, h: 98 },
        { x: 24, w: 100, h: 122 },
        { x: 124, w: 72, h: 82 },
    ];
    for (const g of gables) {
        ctx.beginPath();
        ctx.moveTo(g.x, 0);
        ctx.lineTo(g.x, -g.h * 0.62);
        ctx.lineTo(g.x + g.w * 0.5, -g.h);
        ctx.lineTo(g.x + g.w, -g.h * 0.62);
        ctx.lineTo(g.x + g.w, 0);
        ctx.closePath();
        ctx.fill();
        ctx.stroke();

        // Warm low-contrast glowing circular attic windows
        ctx.beginPath();
        ctx.arc(g.x + g.w * 0.5, -g.h * 0.48, 7, 0, Math.PI * 2);
        ctx.fill();
        ctx.stroke();
    }

    // Rotating Windmill / North Pole Pinwheel atop main gable
    ctx.save();
    ctx.translate(74, -138);
    ctx.rotate(tSec * 0.5);
    for (let b = 0; b < 4; b++) {
        ctx.rotate(Math.PI / 2);
        ctx.beginPath();
        ctx.moveTo(0, 0);
        ctx.lineTo(0, -24);
        ctx.lineTo(6, -18);
        ctx.closePath();
        ctx.stroke();
    }
    ctx.restore();

    ctx.restore();
}

/** 8. Star-Ink Architectural Trajectory Blueprint preparing for Act 9 Sleigh Flight. */
function drawFlightBlueprintVeil(
    ctx: CanvasRenderingContext2D,
    vp: ViewportMetrics,
    tSec: number,
    alpha: number,
) {
    const { width, height } = vp;
    ctx.save();
    ctx.globalAlpha = alpha * 0.14;
    ctx.strokeStyle = 'rgba(125, 211, 252, 0.9)';
    ctx.fillStyle = 'rgba(56, 189, 248, 0.25)';
    ctx.lineWidth = 1.1;

    // Dashed Trajectory Arc Across Upper Vault
    ctx.setLineDash([7, 7]);
    ctx.lineDashOffset = -tSec * 22;
    ctx.beginPath();
    ctx.moveTo(width * 0.08, height * 0.34);
    ctx.bezierCurveTo(width * 0.34, height * 0.11, width * 0.66, height * 0.11, width * 0.92, height * 0.31);
    ctx.stroke();
    ctx.setLineDash([]);

    // Waypoint Star Markers along the Trajectory
    for (let i = 0; i <= 4; i++) {
        const t = i / 4;
        const u = 1 - t;
        const wx =
            u * u * u * (width * 0.08) +
            3 * u * u * t * (width * 0.34) +
            3 * u * t * t * (width * 0.66) +
            t * t * t * (width * 0.92);
        const wy =
            u * u * u * (height * 0.34) +
            3 * u * u * t * (height * 0.11) +
            3 * u * t * t * (height * 0.11) +
            t * t * t * (height * 0.31);

        ctx.beginPath();
        ctx.arc(wx, wy, 4.5, 0, Math.PI * 2);
        ctx.stroke();
        drawStarPoly(ctx, wx, wy, 9, 3.5, 4);
        ctx.fill();
    }

    ctx.restore();
}

/** 9. Sleeping Rooftops & Church Steeples drifting below Santa's Midnight Flight. */
function drawSleepingTownsVeil(
    ctx: CanvasRenderingContext2D,
    vp: ViewportMetrics,
    sec: number,
    alpha: number,
) {
    const { width, height } = vp;
    const baseY = height * 0.45;
    const driftPx = ((sec - 294) * 18) % width;

    ctx.save();
    ctx.globalAlpha = alpha * 0.13;
    ctx.strokeStyle = 'rgba(224, 242, 254, 0.72)';
    ctx.fillStyle = 'rgba(15, 23, 42, 0.35)';
    ctx.lineWidth = 0.95;

    for (const b of SLEEPING_BUILDINGS) {
        const bw = b.w * width;
        const rawX = b.nx * width - driftPx;
        const bx = ((rawX % width) + width) % width - bw * 0.5;
        const topY = baseY - b.h;

        ctx.beginPath();
        ctx.moveTo(bx, baseY);
        ctx.lineTo(bx, topY);
        if (b.hasSteeple) {
            ctx.lineTo(bx + bw * 0.5, topY - 28);
        } else {
            ctx.lineTo(bx + bw * 0.5, topY - 12);
        }
        ctx.lineTo(bx + bw, topY);
        ctx.lineTo(bx + bw, baseY);
        ctx.stroke();

        // Whisper-faint warm amber attic window dots
        ctx.fillStyle = 'rgba(253, 224, 71, 0.52)';
        for (let w = 0; w < b.windows; w++) {
            const wx = bx + bw * (0.28 + (w % 2) * 0.36);
            const wy = topY + 14 + Math.floor(w / 2) * 14;
            if (wy < baseY - 10) {
                ctx.fillRect(wx, wy, 3, 4.5);
            }
        }
        ctx.fillStyle = 'rgba(15, 23, 42, 0.35)';
    }
    ctx.restore();
}

/** 10. Quiet Kaleidoscope Frost Mandala closing and restarting the loop softly. */
function drawFrostMandalaVeil(
    ctx: CanvasRenderingContext2D,
    vp: ViewportMetrics,
    tSec: number,
    alpha: number,
) {
    const { width, height } = vp;
    const cx = width * 0.5;
    const cy = height * 0.27;
    const radius = vp.isCompact ? 76 : 118;

    ctx.save();
    ctx.translate(cx, cy);
    ctx.rotate(tSec * 0.07);
    ctx.globalAlpha = alpha * 0.13;
    ctx.strokeStyle = 'rgba(186, 230, 253, 0.85)';
    ctx.lineWidth = 0.95;

    for (let ring = 1; ring <= 3; ring++) {
        ctx.beginPath();
        ctx.arc(0, 0, (radius * ring) / 3, 0, Math.PI * 2);
        ctx.stroke();
    }

    for (let arm = 0; arm < 8; arm++) {
        const angle = (arm * Math.PI) / 4;
        ctx.save();
        ctx.rotate(angle);
        ctx.beginPath();
        ctx.moveTo(0, 0);
        ctx.lineTo(0, -radius);
        ctx.moveTo(0, -radius * 0.45);
        ctx.lineTo(-14, -radius * 0.62);
        ctx.moveTo(0, -radius * 0.45);
        ctx.lineTo(14, -radius * 0.62);
        ctx.moveTo(0, -radius * 0.75);
        ctx.lineTo(-10, -radius * 0.88);
        ctx.moveTo(0, -radius * 0.75);
        ctx.lineTo(10, -radius * 0.88);
        ctx.stroke();
        ctx.restore();
    }
    ctx.restore();
}

export function renderUpperTranslucentVeils(
    ctx: CanvasRenderingContext2D,
    vp: ViewportMetrics,
    state: StoryFrameState,
) {
    // Boost delicate base weights cleanly (~1.7x) so translucent washes stay airy (~5-7% fill, ~18-22% stroke) yet unmistakable over deep obsidian
    const v = state.veils;
    const vis = state.cycleVisibility * 1.72;
    if (v.iceCathedral > 0.01) drawIceCathedralVeil(ctx, vp, state.continuousSec, v.iceCathedral * vis);
    if (v.clockworkBelfry > 0.01) drawClockworkBelfryVeil(ctx, vp, state.continuousSec, v.clockworkBelfry * vis);
    if (v.celestialShip > 0.01) drawCelestialShipVeil(ctx, vp, state.sec, v.celestialShip * vis);
    if (v.nutcrackerParade > 0.01) drawNutcrackerParadeVeil(ctx, vp, state.sec, v.nutcrackerParade * vis);
    if (v.astralStag > 0.01) drawAstralStagVeil(ctx, vp, state.continuousSec, v.astralStag * vis);
    if (v.whisperingWaterfall > 0.01) drawWhisperingWaterfallVeil(ctx, vp, state.continuousSec, v.whisperingWaterfall * vis);
    if (v.northPolePanorama > 0.01) drawNorthPolePanoramaVeil(ctx, vp, state.continuousSec, v.northPolePanorama * vis);
    if (v.flightBlueprint > 0.01) drawFlightBlueprintVeil(ctx, vp, state.continuousSec, v.flightBlueprint * vis);
    if (v.sleepingTowns > 0.01) drawSleepingTownsVeil(ctx, vp, state.sec, v.sleepingTowns * vis);
    if (v.frostMandala > 0.01) drawFrostMandalaVeil(ctx, vp, state.continuousSec, v.frostMandala * 1.72);
}
