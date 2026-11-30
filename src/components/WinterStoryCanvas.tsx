'use client';

import React, { useEffect, useRef, useState } from 'react';

interface Flake {
    x: number;
    y: number;
    r: number;
    speedY: number;
    speedX: number;
    phase: number;
    depth: number; // 0 = far, 1 = mid, 2 = near
    opacity: number;
    isCrystal: boolean;
    rot: number;
    rotSpeed: number;
}

interface PaintSpark {
    x: number;
    y: number;
    vx: number;
    vy: number;
    radius: number;
    color: string;
    life: number;
    maxLife: number;
}

interface Star {
    nx: number;
    ny: number;
    r: number;
    phase: number;
}

const CYCLE_SECONDS = 96; // 4 acts x 24 seconds each

function clamp01(v: number): number {
    return Math.max(0, Math.min(1, v));
}

function easeInOut(t: number): number {
    const c = clamp01(t);
    return c < 0.5 ? 4 * c * c * c : 1 - Math.pow(-2 * c + 2, 3) / 2;
}

function drawSixPointFlake(ctx: CanvasRenderingContext2D, x: number, y: number, r: number, rot: number, alpha: number) {
    ctx.save();
    ctx.translate(x, y);
    ctx.rotate(rot);
    ctx.strokeStyle = `rgba(224, 242, 254, ${alpha})`;
    ctx.lineWidth = Math.max(0.8, r * 0.22);
    ctx.lineCap = 'round';
    for (let i = 0; i < 3; i++) {
        const a = (i * Math.PI) / 3;
        const dx = Math.cos(a) * r;
        const dy = Math.sin(a) * r;
        ctx.beginPath();
        ctx.moveTo(-dx, -dy);
        ctx.lineTo(dx, dy);
        ctx.stroke();
    }
    ctx.restore();
}

function drawPineTree(
    ctx: CanvasRenderingContext2D,
    x: number,
    baseY: number,
    height: number,
    growProgress: number,
    snowProgress: number,
    lightProgress: number,
    seed: number,
    timeSec: number,
) {
    if (growProgress <= 0.01) return;
    const h = height * easeInOut(growProgress);
    const w = h * 0.48;

    ctx.save();
    // Trunk
    ctx.fillStyle = '#2e1a12';
    ctx.fillRect(x - w * 0.08, baseY - h * 0.16, w * 0.16, h * 0.18);

    // 3 painterly pine tiers
    const tiers = [
        { top: 0.92, bot: 0.36, span: 0.54, col: '#063d2d' },
        { top: 0.68, bot: 0.2, span: 0.44, col: '#094c38' },
        { top: 0.45, bot: 0.06, span: 0.32, col: '#0d5e45' },
    ];

    // Draw inverted from bottom up relative to baseY
    const tierDefs = [
        { tipY: baseY - h * 0.62, botY: baseY - h * 0.14, halfW: w * 0.54, col: '#052e23' },
        { tipY: baseY - h * 0.82, botY: baseY - h * 0.38, halfW: w * 0.43, col: '#074031' },
        { tipY: baseY - h, botY: baseY - h * 0.62, halfW: w * 0.31, col: '#0c5642' },
    ];

    for (let i = 0; i < tierDefs.length; i++) {
        const t = tierDefs[i]!;
        ctx.fillStyle = t.col;
        ctx.beginPath();
        ctx.moveTo(x, t.tipY);
        ctx.quadraticCurveTo(x - t.halfW * 0.55, (t.tipY + t.botY) * 0.55, x - t.halfW, t.botY);
        ctx.quadraticCurveTo(x, t.botY - h * 0.04, x + t.halfW, t.botY);
        ctx.quadraticCurveTo(x + t.halfW * 0.55, (t.tipY + t.botY) * 0.55, x, t.tipY);
        ctx.fill();

        // Painted snow caps along pine branches
        if (snowProgress > 0.02) {
            const sa = clamp01(snowProgress) * 0.88;
            ctx.fillStyle = `rgba(224, 242, 254, ${sa})`;
            ctx.beginPath();
            ctx.moveTo(x, t.tipY);
            ctx.quadraticCurveTo(
                x - t.halfW * 0.35,
                t.tipY + (t.botY - t.tipY) * 0.42,
                x - t.halfW * 0.72,
                t.tipY + (t.botY - t.tipY) * 0.65,
            );
            ctx.quadraticCurveTo(x, t.tipY + (t.botY - t.tipY) * 0.48, x + t.halfW * 0.72, t.tipY + (t.botY - t.tipY) * 0.65);
            ctx.quadraticCurveTo(x + t.halfW * 0.35, t.tipY + (t.botY - t.tipY) * 0.42, x, t.tipY);
            ctx.fill();
        }
    }

    // Fairy ornaments & warm lights brushed on in Act II
    if (lightProgress > 0.02 && growProgress > 0.85) {
        const bulbColors = ['#f87171', '#fbbf24', '#38bdf8', '#34d399', '#fb7185'];
        const bulbs = [
            { bx: -w * 0.14, by: baseY - h * 0.72 },
            { bx: w * 0.12, by: baseY - h * 0.66 },
            { bx: -w * 0.24, by: baseY - h * 0.46 },
            { bx: w * 0.2, by: baseY - h * 0.42 },
            { bx: -w * 0.32, by: baseY - h * 0.24 },
            { bx: w * 0.28, by: baseY - h * 0.22 },
        ];
        for (let b = 0; b < bulbs.length; b++) {
            const pt = bulbs[b]!;
            const twinkle = 0.55 + 0.45 * Math.sin(timeSec * 3.1 + seed * 2 + b * 1.4);
            const alpha = clamp01(lightProgress) * twinkle;
            const col = bulbColors[(seed + b) % bulbColors.length]!;
            ctx.save();
            ctx.globalAlpha = alpha;
            ctx.fillStyle = col;
            ctx.shadowColor = col;
            ctx.shadowBlur = 9;
            ctx.beginPath();
            ctx.arc(x + pt.bx, pt.by, Math.max(1.8, h * 0.02), 0, Math.PI * 2);
            ctx.fill();
            ctx.restore();
        }
    }

    ctx.restore();
    void tiers;
}

function drawSnowmanArtist(
    ctx: CanvasRenderingContext2D,
    x: number,
    groundY: number,
    scale: number,
    brushAngle: number,
    isPainting: boolean,
    alpha: number,
) {
    if (alpha <= 0.02) return;
    ctx.save();
    ctx.globalAlpha = alpha;
    ctx.translate(x, groundY);
    ctx.scale(scale, scale);

    // Subtle soft ground shadow
    ctx.fillStyle = 'rgba(2, 6, 23, 0.35)';
    ctx.beginPath();
    ctx.ellipse(0, 2, 24, 5, 0, 0, Math.PI * 2);
    ctx.fill();

    // Lower & middle snow spheres
    const bodyGrad = ctx.createRadialGradient(-5, -24, 4, 0, -20, 24);
    bodyGrad.addColorStop(0, '#ffffff');
    bodyGrad.addColorStop(0.75, '#e0f2fe');
    bodyGrad.addColorStop(1, '#93c5fd');

    ctx.fillStyle = bodyGrad;
    ctx.beginPath();
    ctx.arc(0, -18, 18, 0, Math.PI * 2);
    ctx.fill();

    ctx.beginPath();
    ctx.arc(0, -43, 13.5, 0, Math.PI * 2);
    ctx.fill();

    // Head
    ctx.beginPath();
    ctx.arc(0, -63, 10.5, 0, Math.PI * 2);
    ctx.fill();

    // Cozy crimson winter scarf + fluttering tail
    ctx.fillStyle = '#e11d48';
    ctx.beginPath();
    ctx.roundRect(-11, -54, 22, 5, 2.5);
    ctx.fill();
    ctx.beginPath();
    ctx.moveTo(-7, -51);
    ctx.quadraticCurveTo(-15, -42, -12, -33);
    ctx.lineTo(-7, -34);
    ctx.quadraticCurveTo(-8, -42, -3, -51);
    ctx.fill();

    // Charcoal buttons
    ctx.fillStyle = '#0f172a';
    ctx.beginPath();
    ctx.arc(1, -43, 1.8, 0, Math.PI * 2);
    ctx.arc(1, -35, 1.8, 0, Math.PI * 2);
    ctx.arc(1, -20, 2, 0, Math.PI * 2);
    ctx.fill();

    // Coal eyes & carrot nose (facing right toward canvas sky)
    ctx.fillStyle = '#0f172a';
    ctx.beginPath();
    ctx.arc(2.5, -65.5, 1.5, 0, Math.PI * 2);
    ctx.arc(6.8, -65.5, 1.3, 0, Math.PI * 2);
    ctx.fill();

    ctx.fillStyle = '#f97316';
    ctx.beginPath();
    ctx.moveTo(5.5, -63);
    ctx.lineTo(17, -61.5);
    ctx.lineTo(5.5, -60);
    ctx.closePath();
    ctx.fill();

    // Classic Artist Top Hat with Red Ribbon & Holly Berry
    ctx.fillStyle = '#0f172a';
    ctx.beginPath();
    ctx.roundRect(-14, -73, 28, 3.8, 2);
    ctx.fill();
    ctx.beginPath();
    ctx.roundRect(-9.5, -87, 19, 15, 2.5);
    ctx.fill();
    ctx.fillStyle = '#e11d48';
    ctx.fillRect(-9.5, -75.5, 19, 3);

    // Left Twig Arm holding Wooden Painter's Palette
    ctx.strokeStyle = '#78350f';
    ctx.lineWidth = 2.6;
    ctx.lineCap = 'round';
    ctx.beginPath();
    ctx.moveTo(-11, -44);
    ctx.lineTo(-22, -38);
    ctx.stroke();

    ctx.fillStyle = '#b45309';
    ctx.beginPath();
    ctx.ellipse(-24, -37, 8, 5.5, -0.3, 0, Math.PI * 2);
    ctx.fill();
    // Tiny color dabs on palette (aurora teal, sky cyan, frost white, gold)
    const paletteDots = [
        { dx: -27, dy: -39, c: '#2dd4bf' },
        { dx: -23, dy: -40, c: '#38bdf8' },
        { dx: -20, dy: -36, c: '#facc15' },
        { dx: -26, dy: -35, c: '#f8fafc' },
    ];
    for (const d of paletteDots) {
        ctx.fillStyle = d.c;
        ctx.beginPath();
        ctx.arc(d.dx, d.dy, 1.6, 0, Math.PI * 2);
        ctx.fill();
    }

    // Right Painting Arm + Glowing Ice Brush (returns tip world-relative coords)
    ctx.save();
    ctx.translate(11, -45);
    ctx.rotate(brushAngle);
    ctx.strokeStyle = '#78350f';
    ctx.lineWidth = 2.8;
    ctx.beginPath();
    ctx.moveTo(0, 0);
    ctx.lineTo(18, -8);
    ctx.stroke();

    // Wooden paintbrush handle & glowing frosty tip
    ctx.strokeStyle = '#d97706';
    ctx.lineWidth = 2.4;
    ctx.beginPath();
    ctx.moveTo(15, -6);
    ctx.lineTo(27, -18);
    ctx.stroke();

    ctx.fillStyle = isPainting ? '#7dd3fc' : '#bae6fd';
    if (isPainting) {
        ctx.shadowColor = '#38bdf8';
        ctx.shadowBlur = 12;
    }
    ctx.beginPath();
    ctx.ellipse(29, -20, 4.2, 2.4, -0.75, 0, Math.PI * 2);
    ctx.fill();
    ctx.restore();

    ctx.restore();
}

function drawGingerbreadPainter(
    ctx: CanvasRenderingContext2D,
    x: number,
    groundY: number,
    scale: number,
    armSwing: number,
    holdingLantern: boolean,
    isPainting: boolean,
    facingLeft: boolean,
    alpha: number,
) {
    if (alpha <= 0.02) return;
    ctx.save();
    ctx.globalAlpha = alpha;
    ctx.translate(x, groundY);
    ctx.scale(facingLeft ? -scale : scale, scale);

    // Shadow
    ctx.fillStyle = 'rgba(2, 6, 23, 0.35)';
    ctx.beginPath();
    ctx.ellipse(0, 2, 16, 4, 0, 0, Math.PI * 2);
    ctx.fill();

    // Legs
    ctx.fillStyle = '#b45309';
    ctx.strokeStyle = '#f59e0b';
    ctx.lineWidth = 1;
    ctx.beginPath();
    ctx.roundRect(-10, -18, 8.5, 19, 4.2);
    ctx.roundRect(1.5, -18, 8.5, 19, 4.2);
    ctx.fill();
    ctx.stroke();

    // Icing ankle squiggles
    ctx.strokeStyle = '#ffffff';
    ctx.lineWidth = 1.6;
    ctx.beginPath();
    ctx.moveTo(-9, -5);
    ctx.lineTo(-2.5, -5);
    ctx.moveTo(2.5, -5);
    ctx.lineTo(9, -5);
    ctx.stroke();

    // Torso
    ctx.fillStyle = '#b45309';
    ctx.beginPath();
    ctx.roundRect(-12, -41, 24, 26, 9);
    ctx.fill();

    // Left arm
    ctx.beginPath();
    ctx.roundRect(-21, -39, 13, 7.5, 3.8);
    ctx.fill();

    // Right arm articulated for paintbrush or lantern
    ctx.save();
    ctx.translate(10, -35);
    ctx.rotate(armSwing);
    ctx.fillStyle = '#b45309';
    ctx.beginPath();
    ctx.roundRect(-2, -3.5, 15, 7.5, 3.8);
    ctx.fill();

    if (holdingLantern) {
        // Brass Warm Glow Lantern
        ctx.strokeStyle = '#fde68a';
        ctx.lineWidth = 1.4;
        ctx.beginPath();
        ctx.moveTo(12, 0);
        ctx.lineTo(12, 8);
        ctx.stroke();
        ctx.fillStyle = '#fbbf24';
        ctx.shadowColor = '#f59e0b';
        ctx.shadowBlur = 14;
        ctx.beginPath();
        ctx.roundRect(8.5, 8, 7, 10, 2);
        ctx.fill();
        ctx.shadowBlur = 0;
    } else {
        // Golden Hearth Paintbrush
        ctx.strokeStyle = '#fde68a';
        ctx.lineWidth = 2;
        ctx.beginPath();
        ctx.moveTo(11, -1);
        ctx.lineTo(22, -10);
        ctx.stroke();
        ctx.fillStyle = isPainting ? '#fbbf24' : '#fde047';
        if (isPainting) {
            ctx.shadowColor = '#f59e0b';
            ctx.shadowBlur = 12;
        }
        ctx.beginPath();
        ctx.ellipse(24, -12, 3.5, 2, -0.7, 0, Math.PI * 2);
        ctx.fill();
    }
    ctx.restore();

    // Head
    ctx.fillStyle = '#b45309';
    ctx.beginPath();
    ctx.arc(0, -50, 11.5, 0, Math.PI * 2);
    ctx.fill();

    // Royal icing smile & eyes
    ctx.fillStyle = '#ffffff';
    ctx.beginPath();
    ctx.arc(-4, -52.5, 1.5, 0, Math.PI * 2);
    ctx.arc(4, -52.5, 1.5, 0, Math.PI * 2);
    ctx.fill();
    ctx.strokeStyle = '#ffffff';
    ctx.lineWidth = 1.7;
    ctx.beginPath();
    ctx.arc(0, -49.5, 4.8, 0.2, Math.PI - 0.2);
    ctx.stroke();

    // Gumdrop buttons & crimson bowtie
    ctx.fillStyle = '#22c55e';
    ctx.beginPath();
    ctx.arc(0, -30, 2.2, 0, Math.PI * 2);
    ctx.fill();
    ctx.fillStyle = '#ef4444';
    ctx.beginPath();
    ctx.arc(0, -23, 2.2, 0, Math.PI * 2);
    ctx.fill();

    // Bowtie
    ctx.fillStyle = '#ef4444';
    ctx.beginPath();
    ctx.moveTo(-5, -40);
    ctx.lineTo(0, -38);
    ctx.lineTo(-5, -36);
    ctx.closePath();
    ctx.moveTo(5, -40);
    ctx.lineTo(0, -38);
    ctx.lineTo(5, -36);
    ctx.closePath();
    ctx.fill();

    ctx.restore();
}

function drawCottage(
    ctx: CanvasRenderingContext2D,
    x: number,
    groundY: number,
    scale: number,
    structureProgress: number,
    warmthProgress: number,
    timeSec: number,
) {
    if (structureProgress <= 0.02) return;
    const s = scale;
    ctx.save();
    ctx.translate(x, groundY);
    ctx.scale(s, s);
    ctx.globalAlpha = easeInOut(structureProgress);

    // Chimney & curling fireplace smoke when painted warm
    if (warmthProgress > 0.1) {
        ctx.fillStyle = '#334155';
        ctx.fillRect(14, -56, 8, 22);
        for (let i = 0; i < 4; i++) {
            const p = ((timeSec * 0.22 + i * 0.25) % 1);
            const sx = 18 + Math.sin(p * 5 + timeSec) * 5;
            const sy = -59 - p * 36;
            ctx.fillStyle = `rgba(226, 232, 240, ${(1 - p) * 0.35 * warmthProgress})`;
            ctx.beginPath();
            ctx.arc(sx, sy, 3 + p * 4, 0, Math.PI * 2);
            ctx.fill();
        }
    }

    // Cabin Timber Body
    ctx.fillStyle = '#3f2214';
    ctx.beginPath();
    ctx.rect(-26, -34, 52, 34);
    ctx.fill();

    // Steep Snow-Dusted Roof
    ctx.fillStyle = '#1e293b';
    ctx.beginPath();
    ctx.moveTo(-33, -32);
    ctx.lineTo(0, -56);
    ctx.lineTo(33, -32);
    ctx.closePath();
    ctx.fill();

    // Snow cap on roof
    ctx.strokeStyle = '#e0f2fe';
    ctx.lineWidth = 4.5;
    ctx.lineCap = 'round';
    ctx.beginPath();
    ctx.moveTo(-32, -32);
    ctx.lineTo(0, -55);
    ctx.lineTo(32, -32);
    ctx.stroke();

    // Painted Warm Golden Windows & Door
    const glow = clamp01(warmthProgress);
    const flicker = 0.88 + 0.12 * Math.sin(timeSec * 6.5);
    if (glow > 0.02) {
        ctx.save();
        ctx.shadowColor = '#f59e0b';
        ctx.shadowBlur = 16 * glow;
        ctx.fillStyle = `rgba(251, 191, 36, ${glow * flicker})`;
        // Left & Right Pane Windows
        ctx.fillRect(-19, -24, 11, 10);
        ctx.fillRect(8, -24, 11, 10);
        // Arch Door Warmth Slit
        ctx.fillStyle = `rgba(245, 158, 11, ${glow * 0.85})`;
        ctx.beginPath();
        ctx.roundRect(-5, -22, 10, 22, [4, 4, 0, 0]);
        ctx.fill();
        ctx.restore();

        // Cross window muntins
        ctx.strokeStyle = '#451a03';
        ctx.lineWidth = 1.2;
        ctx.beginPath();
        ctx.moveTo(-13.5, -24);
        ctx.lineTo(-13.5, -14);
        ctx.moveTo(-19, -19);
        ctx.lineTo(-8, -19);
        ctx.moveTo(13.5, -24);
        ctx.lineTo(13.5, -14);
        ctx.moveTo(8, -19);
        ctx.lineTo(19, -19);
        ctx.stroke();
    }

    ctx.restore();
}

function drawReindeer(
    ctx: CanvasRenderingContext2D,
    x: number,
    groundY: number,
    scale: number,
    stridePhase: number,
    headTilt: number,
    facingLeft: boolean,
    alpha: number,
) {
    if (alpha <= 0.02) return;
    ctx.save();
    ctx.globalAlpha = alpha;
    ctx.translate(x, groundY);
    ctx.scale(facingLeft ? -scale : scale, scale);

    // Soft ground shadow
    ctx.fillStyle = 'rgba(2, 6, 23, 0.32)';
    ctx.beginPath();
    ctx.ellipse(0, 2, 22, 4.5, 0, 0, Math.PI * 2);
    ctx.fill();

    const frontA = Math.sin(stridePhase) * 0.45;
    const backA = Math.sin(stridePhase + Math.PI) * 0.45;

    // Far & Near Legs
    const drawLeg = (lx: number, ly: number, ang: number, color: string) => {
        ctx.save();
        ctx.translate(lx, ly);
        ctx.rotate(ang);
        ctx.strokeStyle = color;
        ctx.lineWidth = 3.2;
        ctx.lineCap = 'round';
        ctx.beginPath();
        ctx.moveTo(0, 0);
        ctx.lineTo(0, 17);
        ctx.stroke();
        ctx.restore();
    };

    drawLeg(-11, -18, backA * 0.8, '#5c2b0c');
    drawLeg(9, -18, frontA * 0.8, '#5c2b0c');

    // Chestnut Torso & White Tail
    ctx.fillStyle = '#78350f';
    ctx.beginPath();
    ctx.ellipse(-1, -21, 17, 9.5, 0, 0, Math.PI * 2);
    ctx.fill();

    ctx.fillStyle = '#fef3c7';
    ctx.beginPath();
    ctx.ellipse(-18, -24, 3.8, 2.5, -0.4, 0, Math.PI * 2);
    ctx.fill();

    drawLeg(-8, -17, -backA, '#92400e');
    drawLeg(11, -17, -frontA, '#92400e');

    // Neck + Head + Antlers + Rudolph Nose Glow
    ctx.save();
    ctx.translate(11, -23);
    ctx.rotate(headTilt);

    // Neck
    ctx.fillStyle = '#92400e';
    ctx.beginPath();
    ctx.moveTo(-4, 4);
    ctx.lineTo(3, -15);
    ctx.lineTo(10, -13);
    ctx.lineTo(4, 5);
    ctx.closePath();
    ctx.fill();

    // Red Collar & Gold Jingle Bell
    ctx.strokeStyle = '#dc2626';
    ctx.lineWidth = 3.2;
    ctx.beginPath();
    ctx.moveTo(-2, -1);
    ctx.lineTo(7, -3);
    ctx.stroke();
    ctx.fillStyle = '#facc15';
    ctx.beginPath();
    ctx.arc(5, 1, 2.3, 0, Math.PI * 2);
    ctx.fill();

    // Head
    ctx.fillStyle = '#b45309';
    ctx.beginPath();
    ctx.ellipse(9, -16, 9, 5.8, 0.15, 0, Math.PI * 2);
    ctx.fill();

    // Ear & Eye
    ctx.fillStyle = '#78350f';
    ctx.beginPath();
    ctx.ellipse(3, -20, 3.8, 1.8, -0.5, 0, Math.PI * 2);
    ctx.fill();
    ctx.fillStyle = '#0f172a';
    ctx.beginPath();
    ctx.arc(10, -17.5, 1.3, 0, Math.PI * 2);
    ctx.fill();

    // Antlers
    ctx.strokeStyle = '#fde68a';
    ctx.lineWidth = 1.9;
    ctx.lineCap = 'round';
    ctx.beginPath();
    ctx.moveTo(4, -21);
    ctx.lineTo(1, -33);
    ctx.moveTo(2.5, -27);
    ctx.lineTo(-3, -30);
    ctx.moveTo(7, -21);
    ctx.lineTo(11, -34);
    ctx.moveTo(9, -28);
    ctx.lineTo(15, -31);
    ctx.stroke();

    // Warm Glowing Nose Tip
    ctx.save();
    ctx.fillStyle = '#ef4444';
    ctx.shadowColor = '#ef4444';
    ctx.shadowBlur = 11;
    ctx.beginPath();
    ctx.arc(18.5, -15, 2.7, 0, Math.PI * 2);
    ctx.fill();
    ctx.restore();

    ctx.restore();
    ctx.restore();
}

function drawSantaSleigh(
    ctx: CanvasRenderingContext2D,
    x: number,
    y: number,
    scale: number,
    tilt: number,
    timeSec: number,
    alpha: number,
) {
    if (alpha <= 0.02) return;
    ctx.save();
    ctx.globalAlpha = alpha;
    ctx.translate(x, y);
    ctx.rotate(tilt);
    ctx.scale(scale, scale);

    // Two soaring lead Reindeer silhouettes pulling sleigh
    const deerOffsets = [68, 112];
    for (let i = 0; i < deerOffsets.length; i++) {
        const dx = deerOffsets[i]!;
        const dy = Math.sin(timeSec * 5 + i * 1.4) * 4 - 4;
        ctx.save();
        ctx.translate(dx, dy);
        // Body
        ctx.fillStyle = '#1e293b';
        ctx.strokeStyle = '#7dd3fc';
        ctx.lineWidth = 0.7;
        ctx.beginPath();
        ctx.ellipse(0, 0, 12, 6, -0.1, 0, Math.PI * 2);
        ctx.fill();
        // Neck & head
        ctx.beginPath();
        ctx.moveTo(7, -2);
        ctx.lineTo(14, -12);
        ctx.lineTo(20, -10);
        ctx.lineTo(12, 2);
        ctx.fill();
        // Antlers
        ctx.strokeStyle = '#fde68a';
        ctx.lineWidth = 1.2;
        ctx.beginPath();
        ctx.moveTo(14, -12);
        ctx.lineTo(12, -20);
        ctx.moveTo(16, -12);
        ctx.lineTo(20, -19);
        ctx.stroke();
        // Bounding legs
        ctx.strokeStyle = '#334155';
        ctx.lineWidth = 2;
        ctx.beginPath();
        ctx.moveTo(-7, 4);
        ctx.lineTo(-14, 11);
        ctx.moveTo(7, 4);
        ctx.lineTo(14, 9);
        ctx.stroke();

        // Lead Rudolph nose
        if (i === 1) {
            ctx.fillStyle = '#ef4444';
            ctx.shadowColor = '#ef4444';
            ctx.shadowBlur = 12;
            ctx.beginPath();
            ctx.arc(21, -10, 2.3, 0, Math.PI * 2);
            ctx.fill();
            ctx.shadowBlur = 0;
        }
        ctx.restore();
    }

    // Golden Reins
    ctx.strokeStyle = 'rgba(250, 204, 21, 0.55)';
    ctx.lineWidth = 1;
    ctx.beginPath();
    ctx.moveTo(14, -12);
    ctx.quadraticCurveTo(42, -4, 78, -12);
    ctx.quadraticCurveTo(96, -10, 124, -14);
    ctx.stroke();

    // Ornate Classic Sleigh Runners & Body
    ctx.strokeStyle = '#facc15';
    ctx.lineWidth = 2.2;
    ctx.beginPath();
    ctx.moveTo(-30, 14);
    ctx.lineTo(22, 14);
    ctx.quadraticCurveTo(32, 14, 34, 6);
    ctx.stroke();

    ctx.fillStyle = '#991b1b';
    ctx.strokeStyle = '#fbbf24';
    ctx.lineWidth = 1.3;
    ctx.beginPath();
    ctx.moveTo(-28, 10);
    ctx.lineTo(20, 10);
    ctx.quadraticCurveTo(28, 2, 24, -7);
    ctx.lineTo(10, -7);
    ctx.quadraticCurveTo(4, -2, -6, -2);
    ctx.lineTo(-22, -11);
    ctx.quadraticCurveTo(-30, -2, -28, 10);
    ctx.closePath();
    ctx.fill();
    ctx.stroke();

    // Gift Sack Silhouette in Back of Sleigh
    ctx.fillStyle = '#b45309';
    ctx.beginPath();
    ctx.ellipse(-14, -8, 9, 10, -0.2, 0, Math.PI * 2);
    ctx.fill();

    // Santa Claus Silhouette + Red Suit + White Beard & Hat Trim
    ctx.fillStyle = '#dc2626';
    ctx.beginPath();
    ctx.arc(4, -11, 8, 0, Math.PI * 2);
    ctx.fill();
    // Head & white beard
    ctx.fillStyle = '#fed7aa';
    ctx.beginPath();
    ctx.arc(5, -21, 4.5, 0, Math.PI * 2);
    ctx.fill();
    ctx.fillStyle = '#ffffff';
    ctx.beginPath();
    ctx.moveTo(3, -19);
    ctx.quadraticCurveTo(9, -18, 10, -13);
    ctx.quadraticCurveTo(4, -12, 2, -16);
    ctx.fill();
    // Santa Hat
    ctx.fillStyle = '#dc2626';
    ctx.beginPath();
    ctx.moveTo(0, -24);
    ctx.quadraticCurveTo(5, -31, -3, -29);
    ctx.lineTo(10, -24);
    ctx.closePath();
    ctx.fill();
    ctx.fillStyle = '#ffffff';
    ctx.fillRect(0, -25, 10, 2.5);
    ctx.beginPath();
    ctx.arc(-4, -29, 2, 0, Math.PI * 2);
    ctx.fill();

    ctx.restore();
}

export default function WinterStoryCanvas() {
    const canvasRef = useRef<HTMLCanvasElement | null>(null);
    const [active, setActive] = useState(true);
    const [mounted, setMounted] = useState(false);

    useEffect(() => {
        setMounted(true);
        try {
            if (window.matchMedia('(prefers-reduced-motion: reduce)').matches) {
                setActive(false);
                return;
            }
            const pref = localStorage.getItem('dv_winter_canvas');
            if (pref === 'paused') setActive(false);
        } catch {
            // ignore
        }
    }, []);

    useEffect(() => {
        if (!mounted || !active) return;
        const canvas = canvasRef.current;
        if (!canvas) return;
        const ctx = canvas.getContext('2d');
        if (!ctx) return;

        let width = window.innerWidth;
        let height = window.innerHeight;
        let dpr = Math.min(window.devicePixelRatio || 1, 2);

        const resize = () => {
            width = window.innerWidth;
            height = window.innerHeight;
            dpr = Math.min(window.devicePixelRatio || 1, 2);
            canvas.width = Math.floor(width * dpr);
            canvas.height = Math.floor(height * dpr);
            canvas.style.width = `${width}px`;
            canvas.style.height = `${height}px`;
            ctx.setTransform(dpr, 0, 0, dpr, 0, 0);
        };
        resize();
        window.addEventListener('resize', resize);

        // Initialize Snowflakes across 3 atmospheric planes
        const flakeCount = width < 640 ? 34 : 58;
        const flakes: Flake[] = Array.from({ length: flakeCount }, (_, i) => {
            const depth = i % 3;
            return {
                x: Math.random() * width,
                y: Math.random() * height,
                r: depth === 0 ? 1.1 + Math.random() * 1 : depth === 1 ? 2 + Math.random() * 1.4 : 3.2 + Math.random() * 1.8,
                speedY: depth === 0 ? 14 + Math.random() * 10 : depth === 1 ? 24 + Math.random() * 14 : 36 + Math.random() * 16,
                speedX: (Math.random() - 0.5) * 12,
                phase: Math.random() * Math.PI * 2,
                depth,
                opacity: depth === 0 ? 0.25 + Math.random() * 0.2 : depth === 1 ? 0.4 + Math.random() * 0.25 : 0.55 + Math.random() * 0.25,
                isCrystal: depth === 2 && i % 2 === 0,
                rot: Math.random() * Math.PI,
                rotSpeed: (Math.random() - 0.5) * 0.8,
            };
        });

        // Sky Stars & Painted Constellation Nodes
        const stars: Star[] = Array.from({ length: 42 }, () => ({
            nx: Math.random(),
            ny: 0.06 + Math.random() * 0.45,
            r: 0.7 + Math.random() * 1.4,
            phase: Math.random() * Math.PI * 2,
        }));

        const constellationPts = [
            { nx: 0.14, ny: 0.2 },
            { nx: 0.19, ny: 0.16 },
            { nx: 0.24, ny: 0.21 },
            { nx: 0.29, ny: 0.14 },
            { nx: 0.74, ny: 0.17 },
            { nx: 0.8, ny: 0.13 },
            { nx: 0.86, ny: 0.19 },
            { nx: 0.91, ny: 0.14 },
        ];

        const sparks: PaintSpark[] = [];
        let pointerX = width * 0.5;
        let lastPointerSpark = 0;

        const spawnSpark = (x: number, y: number, color: string, vx = 0, vy = -12, r = 2.2, life = 1.4) => {
            if (sparks.length > 90) sparks.shift();
            sparks.push({ x, y, vx, vy, radius: r, color, life, maxLife: life });
        };

        const onMouseMove = (e: MouseEvent) => {
            pointerX = e.clientX;
            const now = performance.now();
            if (now - lastPointerSpark > 75) {
                lastPointerSpark = now;
                spawnSpark(
                    e.clientX + (Math.random() - 0.5) * 10,
                    e.clientY + (Math.random() - 0.5) * 10,
                    Math.random() > 0.5 ? '#bae6fd' : '#fde68a',
                    (Math.random() - 0.5) * 16,
                    -10 - Math.random() * 14,
                    1.6,
                    0.9,
                );
            }
        };
        window.addEventListener('mousemove', onMouseMove, { passive: true });

        let rafId = 0;
        let lastTs = performance.now();
        let storyElapsed = 4; // Start shortly into Act I so visitors immediately see Snowman painting!

        const render = (now: number) => {
            const dt = Math.min(0.05, (now - lastTs) / 1000);
            lastTs = now;
            storyElapsed += dt;
            const cyclePos = (storyElapsed % CYCLE_SECONDS) / CYCLE_SECONDS; // 0..1 across 96s
            const sec = storyElapsed % CYCLE_SECONDS;

            ctx.clearRect(0, 0, width, height);

            // Global gentle fade out mist in final 5 seconds of cycle before looping seamlessly
            const cycleFade = sec > 91 ? 1 - (sec - 91) / 5 : sec < 2 ? sec / 2 : 1;

            // --- COMPUTE STORY PROGRESS PHASES (4 Quiet Painting Acts) ---
            const act1Aurora = easeInOut((sec - 1) / 14) * cycleFade;
            const act1Pines = easeInOut((sec - 3) / 13) * cycleFade;
            const act1SnowCaps = easeInOut((sec - 9) / 10) * cycleFade;
            const act2Cottage = easeInOut((sec - 20) / 10) * cycleFade;
            const act2WarmthAndLights = easeInOut((sec - 26) / 12) * cycleFade;
            const act3Constellations = easeInOut((sec - 50) / 14) * cycleFade;
            const act4SleighProgress = sec >= 66 && sec <= 89 ? (sec - 66) / 23 : -1;

            // Ground Hill Profile Function (gentle snowdrifts across bottom viewport)
            const getHillY = (px: number) => {
                const nx = px / Math.max(1, width);
                const base = height - Math.min(72, Math.max(46, height * 0.07));
                return base - Math.sin(nx * Math.PI * 2.1 + 0.4) * 16 - Math.cos(nx * Math.PI * 4.2) * 5;
            };

            // ---------------------------------------------------------
            // 1. PAINTERLY NORTHERN LIGHTS (Painted by Snowman in Act I)
            // ---------------------------------------------------------
            if (act1Aurora > 0.01) {
                ctx.save();
                ctx.globalAlpha = act1Aurora * 0.55;
                const bands = [
                    { yBase: height * 0.16, amp: 24, col1: 'rgba(45, 212, 191, 0)', col2: 'rgba(45, 212, 191, 0.16)' },
                    { yBase: height * 0.22, amp: 32, col1: 'rgba(56, 189, 248, 0)', col2: 'rgba(56, 189, 248, 0.13)' },
                ];
                for (let b = 0; b < bands.length; b++) {
                    const band = bands[b]!;
                    const grad = ctx.createLinearGradient(0, band.yBase - 65, 0, band.yBase + 65);
                    grad.addColorStop(0, band.col1);
                    grad.addColorStop(0.5, band.col2);
                    grad.addColorStop(1, band.col1);
                    ctx.fillStyle = grad;

                    const spanW = width * clamp01(act1Aurora * 1.15);
                    ctx.beginPath();
                    ctx.moveTo(0, band.yBase + 70);
                    for (let x = 0; x <= spanW; x += 24) {
                        const wave = Math.sin(x * 0.004 + storyElapsed * 0.45 + b * 2) * band.amp;
                        ctx.lineTo(x, band.yBase + wave - 35);
                    }
                    ctx.lineTo(spanW, band.yBase + 70);
                    ctx.closePath();
                    ctx.fill();
                }
                ctx.restore();
            }

            // ---------------------------------------------------------
            // 2. TWINKLING STARS & PAINTED CONSTELLATIONS (Act III)
            // ---------------------------------------------------------
            for (const st of stars) {
                const tw = 0.2 + 0.45 * (0.5 + 0.5 * Math.sin(storyElapsed * 1.8 + st.phase));
                ctx.fillStyle = `rgba(224, 242, 254, ${tw * (0.4 + 0.6 * act1Aurora)})`;
                ctx.beginPath();
                ctx.arc(st.nx * width, st.ny * height, st.r, 0, Math.PI * 2);
                ctx.fill();
            }

            if (act3Constellations > 0.02) {
                ctx.save();
                ctx.strokeStyle = `rgba(186, 230, 253, ${act3Constellations * 0.28})`;
                ctx.lineWidth = 1;
                ctx.setLineDash([4, 4]);
                for (let side = 0; side < 2; side++) {
                    const slice = constellationPts.slice(side * 4, side * 4 + 4);
                    ctx.beginPath();
                    for (let i = 0; i < slice.length; i++) {
                        const pt = slice[i]!;
                        const sx = pt.nx * width;
                        const sy = pt.ny * height;
                        if (i === 0) ctx.moveTo(sx, sy);
                        else ctx.lineTo(sx, sy);
                    }
                    ctx.stroke();

                    for (const pt of slice) {
                        ctx.fillStyle = `rgba(253, 224, 71, ${act3Constellations * 0.75})`;
                        ctx.beginPath();
                        ctx.arc(pt.nx * width, pt.ny * height, 2.1, 0, Math.PI * 2);
                        ctx.fill();
                    }
                }
                ctx.restore();
            }

            // ---------------------------------------------------------
            // 3. DISTANT HILLY SILHOUETTES, PAINTED PINES & STORYBOOK COTTAGE
            // ---------------------------------------------------------
            // Far misty mountain/snow ridge
            ctx.save();
            const farGrad = ctx.createLinearGradient(0, height - 135, 0, height);
            farGrad.addColorStop(0, 'rgba(15, 23, 42, 0.35)');
            farGrad.addColorStop(1, 'rgba(15, 23, 42, 0.78)');
            ctx.fillStyle = farGrad;
            ctx.beginPath();
            ctx.moveTo(0, height);
            for (let x = 0; x <= width + 32; x += 32) {
                const y = height - 88 - Math.sin((x / width) * Math.PI * 3.1 + 1.2) * 26;
                ctx.lineTo(x, y);
            }
            ctx.lineTo(width, height);
            ctx.closePath();
            ctx.fill();
            ctx.restore();

            // Painted Pine Forest (flanking left & right margins smoothly behind main UI)
            const pineSpecs = [
                { nx: 0.04, h: 120, delay: 0.0, seed: 1 },
                { nx: 0.09, h: 92, delay: 0.15, seed: 2 },
                { nx: 0.145, h: 74, delay: 0.3, seed: 3 },
                { nx: 0.84, h: 80, delay: 0.22, seed: 4 },
                { nx: 0.905, h: 112, delay: 0.35, seed: 5 },
                { nx: 0.96, h: 128, delay: 0.48, seed: 6 },
            ];
            for (const p of pineSpecs) {
                const px = p.nx * width;
                const localGrow = clamp01((act1Pines - p.delay) / 0.55);
                drawPineTree(
                    ctx,
                    px,
                    getHillY(px) + 6,
                    p.h * (width < 640 ? 0.7 : 1),
                    localGrow,
                    act1SnowCaps,
                    act2WarmthAndLights,
                    p.seed,
                    storyElapsed,
                );
            }

            // Storybook Cozy Cottage on Right Hillside (painted by Gingerbread Men in Act II)
            const cottageX = width * (width < 640 ? 0.82 : 0.875);
            drawCottage(
                ctx,
                cottageX,
                getHillY(cottageX) + 5,
                width < 640 ? 0.72 : 1.0,
                act2Cottage,
                act2WarmthAndLights,
                storyElapsed,
            );

            // Foreground Rolling Snowdrift Floor
            ctx.save();
            const driftGrad = ctx.createLinearGradient(0, height - 85, 0, height);
            driftGrad.addColorStop(0, 'rgba(186, 230, 253, 0.16)');
            driftGrad.addColorStop(0.5, 'rgba(224, 242, 254, 0.22)');
            driftGrad.addColorStop(1, 'rgba(15, 23, 42, 0.85)');
            ctx.fillStyle = driftGrad;
            ctx.beginPath();
            ctx.moveTo(0, height);
            for (let x = 0; x <= width + 20; x += 20) {
                ctx.lineTo(x, getHillY(x));
            }
            ctx.lineTo(width, height);
            ctx.closePath();
            ctx.fill();
            ctx.restore();

            // ---------------------------------------------------------
            // 4. LIVING CHARACTERS PAINTING BEHIND THE SCENES
            // ---------------------------------------------------------

            // A) SNOWMAN ARTIST (Left Margin) — actively paints Aurora & Pines in Act I, admires scene afterward
            const smX = width * (width < 640 ? 0.11 : 0.068);
            const smY = getHillY(smX) + 8;
            const isSmPainting = sec >= 1 && sec <= 22;
            const smBrushAngle = isSmPainting
                ? -0.35 + Math.sin(storyElapsed * 3.1) * 0.45
                : -0.1 + Math.sin(storyElapsed * 1.1) * 0.08;
            drawSnowmanArtist(ctx, smX, smY, width < 640 ? 0.65 : 0.92, smBrushAngle, isSmPainting, 0.92 * cycleFade);

            if (isSmPainting && Math.random() < 0.26) {
                const tipX = smX + 34 * Math.cos(smBrushAngle);
                const tipY = smY - 45 + 34 * Math.sin(smBrushAngle);
                spawnSpark(
                    tipX,
                    tipY,
                    Math.random() > 0.4 ? '#38bdf8' : '#2dd4bf',
                    6 + Math.random() * 14,
                    -22 - Math.random() * 18,
                    2.2,
                    1.3,
                );
            }

            // B) GINGERBREAD ARTISANS (Right Margin) — walk near cottage, raise warm golden brush & lantern in Act II
            const isGbPainting = sec >= 21 && sec <= 46;
            const gbScale = width < 640 ? 0.68 : 0.92;
            const gb1X = width * (width < 640 ? 0.72 : 0.815) + Math.sin(storyElapsed * 0.55) * (isGbPainting ? 14 : 5);
            const gb2X = width * (width < 640 ? 0.91 : 0.945);
            const gb1Y = getHillY(gb1X) + 8;
            const gb2Y = getHillY(gb2X) + 8;

            const gbBrushSweep = isGbPainting ? -0.5 + Math.sin(storyElapsed * 3.8) * 0.42 : Math.sin(storyElapsed * 1.4) * 0.1;
            drawGingerbreadPainter(ctx, gb1X, gb1Y, gbScale, gbBrushSweep, false, isGbPainting, false, 0.94 * cycleFade);
            drawGingerbreadPainter(ctx, gb2X, gb2Y, gbScale * 0.9, Math.sin(storyElapsed * 1.6) * 0.12, true, false, true, 0.9 * cycleFade);

            if (isGbPainting && Math.random() < 0.24) {
                spawnSpark(
                    gb1X + 24,
                    gb1Y - 46 + Math.sin(gbBrushSweep) * 14,
                    Math.random() > 0.4 ? '#fbbf24' : '#f87171',
                    10 + Math.random() * 12,
                    -18 - Math.random() * 14,
                    2.0,
                    1.2,
                );
            }

            // C) REINDEER WANDERER (Trots calmly along valley crest Act III: 44s - 72s, leaving starlight footsteps)
            const reindeerActive = sec >= 44 && sec <= 72;
            if (reindeerActive) {
                const rp = clamp01((sec - 44) / 28);
                const rx = width * (0.14 + rp * 0.64);
                const ry = getHillY(rx) + 6;
                // Pauses gracefully near midpoint to gaze upward & spark stars
                const paused = rp > 0.36 && rp < 0.56;
                const stride = paused ? 0 : storyElapsed * 6.5;
                const headTilt = paused ? -0.25 + Math.sin(storyElapsed * 2) * 0.08 : 0.05 * Math.sin(storyElapsed * 3);
                const deerAlpha = Math.min(clamp01(rp * 6), clamp01((1 - rp) * 6)) * cycleFade;

                drawReindeer(ctx, rx, ry, width < 640 ? 0.72 : 1.0, stride, headTilt, false, deerAlpha);

                if (paused && Math.random() < 0.28) {
                    spawnSpark(rx + 18, ry - 44, '#fde047', (Math.random() - 0.5) * 14, -26 - Math.random() * 20, 2.1, 1.5);
                } else if (!paused && Math.random() < 0.16) {
                    spawnSpark(rx - 8, ry, '#bae6fd', -4, -6, 1.5, 1.1);
                }
            }

            // D) SANTA & SLEIGH STARDUST FINALE (Glides seamlessly across upper sky Act IV: 66s - 89s)
            if (act4SleighProgress >= 0 && act4SleighProgress <= 1) {
                const sp = act4SleighProgress;
                const sx = -140 + (width + 300) * sp;
                const sy = height * 0.22 - Math.sin(sp * Math.PI) * (height * 0.09);
                const tilt = -Math.cos(sp * Math.PI) * 0.14;
                const sleighAlpha = Math.min(clamp01(sp * 8), clamp01((1 - sp) * 8)) * 0.92;

                drawSantaSleigh(ctx, sx, sy, width < 640 ? 0.68 : 0.95, tilt, storyElapsed, sleighAlpha);

                // Painterly gold/crimson ribbon stardust streaming behind the sleigh runners
                if (Math.random() < 0.75) {
                    const palette = ['#fde047', '#38bdf8', '#f87171', '#ffffff'];
                    spawnSpark(
                        sx - 28,
                        sy + 12,
                        palette[Math.floor(Math.random() * palette.length)]!,
                        -22 - Math.random() * 20,
                        8 + Math.random() * 14,
                        2.3,
                        1.7,
                    );
                }
            }

            // ---------------------------------------------------------
            // 5. UPDATE & DRAW PAINTBRUSH SPARKS + AMBIENT SNOWFALL
            // ---------------------------------------------------------
            for (let i = sparks.length - 1; i >= 0; i--) {
                const sk = sparks[i]!;
                sk.life -= dt;
                if (sk.life <= 0) {
                    sparks.splice(i, 1);
                    continue;
                }
                sk.x += sk.vx * dt;
                sk.y += sk.vy * dt;
                const a = clamp01(sk.life / sk.maxLife);
                ctx.save();
                ctx.globalAlpha = a * 0.9;
                ctx.fillStyle = sk.color;
                ctx.shadowColor = sk.color;
                ctx.shadowBlur = 8;
                ctx.beginPath();
                ctx.arc(sk.x, sk.y, sk.radius * (0.5 + 0.5 * a), 0, Math.PI * 2);
                ctx.fill();
                ctx.restore();
            }

            // Gentle wind steered subtly by pointer horizontal position
            const pointerWind = ((pointerX / Math.max(1, width)) - 0.5) * 14;
            for (const f of flakes) {
                f.y += f.speedY * dt;
                f.x += (f.speedX + pointerWind * (f.depth + 1) * 0.25 + Math.sin(storyElapsed * 0.9 + f.phase) * 9) * dt;
                f.rot += f.rotSpeed * dt;

                if (f.y > height + 10) {
                    f.y = -10;
                    f.x = Math.random() * width;
                }
                if (f.x < -12) f.x = width + 10;
                if (f.x > width + 12) f.x = -10;

                if (f.isCrystal) {
                    drawSixPointFlake(ctx, f.x, f.y, f.r, f.rot, f.opacity);
                } else {
                    ctx.fillStyle = `rgba(224, 242, 254, ${f.opacity})`;
                    ctx.beginPath();
                    ctx.arc(f.x, f.y, f.r, 0, Math.PI * 2);
                    ctx.fill();
                }
            }

            rafId = requestAnimationFrame(render);
        };

        rafId = requestAnimationFrame(render);

        return () => {
            cancelAnimationFrame(rafId);
            window.removeEventListener('resize', resize);
            window.removeEventListener('mousemove', onMouseMove);
        };
    }, [mounted, active]);

    const toggleCanvas = () => {
        const next = !active;
        setActive(next);
        try {
            localStorage.setItem('dv_winter_canvas', next ? 'active' : 'paused');
        } catch {
            // ignore
        }
    };

    if (!mounted) return null;

    return (
        <>
            {active && (
                <canvas
                    ref={canvasRef}
                    aria-hidden="true"
                    className="fixed inset-0 pointer-events-none z-[1] select-none"
                />
            )}

            {/* Discreet, non-intrusive ambiance pause/play button (zero theme meta-talk) */}
            <button
                type="button"
                onClick={toggleCanvas}
                aria-label={active ? 'Pause winter ambiance' : 'Resume winter ambiance'}
                title={active ? 'Pause winter ambiance' : 'Resume winter ambiance'}
                className="fixed bottom-3.5 right-3.5 z-40 h-8 w-8 rounded-full border border-slate-800/70 bg-slate-950/60 hover:bg-slate-900/90 hover:border-sky-500/40 text-slate-400 hover:text-sky-200 flex items-center justify-center backdrop-blur-md transition-all opacity-60 hover:opacity-100"
            >
                <svg width="14" height="14" viewBox="0 0 24 24" fill="none" stroke="currentColor" strokeWidth="2" strokeLinecap="round" strokeLinejoin="round">
                    <line x1="12" y1="2" x2="12" y2="22" />
                    <line x1="2" y1="12" x2="22" y2="12" />
                    <line x1="4.93" y1="4.93" x2="19.07" y2="19.07" />
                    <line x1="19.07" y1="4.93" x2="4.93" y2="19.07" />
                </svg>
            </button>
        </>
    );
}
