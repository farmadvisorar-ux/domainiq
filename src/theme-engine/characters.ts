import { clamp01 } from './math';

export interface ToolTipCoords {
    tipX: number;
    tipY: number;
}

/** Expressive Snowman Painter with palette, fluttering crimson scarf, top hat, and holly sprig. */
export function drawSnowmanArtist(
    ctx: CanvasRenderingContext2D,
    x: number,
    groundY: number,
    scale: number,
    brushAngle: number,
    isPainting: boolean,
    isCheering: boolean,
    timeSec: number,
    alpha: number,
): ToolTipCoords | null {
    if (alpha <= 0.02) return null;

    ctx.save();
    ctx.globalAlpha = alpha;
    ctx.translate(x, groundY);
    ctx.scale(scale, scale);

    // Subtle ground shadow
    ctx.fillStyle = 'rgba(2, 6, 23, 0.4)';
    ctx.beginPath();
    ctx.ellipse(0, 2, 25, 5.5, 0, 0, Math.PI * 2);
    ctx.fill();

    const drawSnowSphere = (cy: number, r: number) => {
        const grad = ctx.createRadialGradient(-r * 0.3, cy - r * 0.35, r * 0.12, 0, cy, r);
        grad.addColorStop(0, '#ffffff');
        grad.addColorStop(0.7, '#e2e8f0');
        grad.addColorStop(1, '#94a3b8');
        ctx.fillStyle = grad;
        ctx.beginPath();
        ctx.arc(0, cy, r, 0, Math.PI * 2);
        ctx.fill();
    };

    const bob = isCheering ? Math.abs(Math.sin(timeSec * 5.2)) * 4 : Math.sin(timeSec * 1.4) * 0.9;
    ctx.translate(0, -bob);

    drawSnowSphere(-16, 18);
    drawSnowSphere(-41, 13.5);

    // Fluttering Scarf + Gold Trim
    const scarfWave = Math.sin(timeSec * 3.1) * 3.5;
    ctx.fillStyle = '#e11d48';
    ctx.beginPath();
    ctx.roundRect(-13, -53, 26, 6.5, 3);
    ctx.fill();
    ctx.beginPath();
    ctx.moveTo(6, -50);
    ctx.quadraticCurveTo(18, -46 + scarfWave, 20, -34 + scarfWave);
    ctx.lineTo(13, -33 + scarfWave);
    ctx.quadraticCurveTo(11, -43 + scarfWave, 3, -49);
    ctx.fill();

    // Head
    drawSnowSphere(-62, 10.5);

    // Charcoal Buttons
    ctx.fillStyle = '#0f172a';
    for (const by of [-45, -37, -23]) {
        ctx.beginPath();
        ctx.arc(0, by, 1.85, 0, Math.PI * 2);
        ctx.fill();
    }

    // Face Details
    ctx.beginPath();
    ctx.arc(-3.5, -64.5, 1.4, 0, Math.PI * 2);
    ctx.arc(3.5, -64.5, 1.4, 0, Math.PI * 2);
    ctx.fill();

    // Smile
    ctx.strokeStyle = '#0f172a';
    ctx.lineWidth = 1.25;
    ctx.beginPath();
    ctx.arc(0, -60, 4.2, 0.25, Math.PI - 0.25);
    ctx.stroke();

    // Carrot Nose
    ctx.fillStyle = '#f97316';
    ctx.beginPath();
    ctx.moveTo(0, -62);
    ctx.lineTo(11, -60);
    ctx.lineTo(0, -59);
    ctx.closePath();
    ctx.fill();

    // Tilted Velvet Top Hat & Holly Sprig
    ctx.save();
    ctx.translate(0, -71);
    ctx.rotate(-0.08);
    ctx.fillStyle = '#0f172a';
    ctx.fillRect(-14, -2, 28, 3.5);
    ctx.fillRect(-9, -18, 18, 17);
    ctx.fillStyle = '#e11d48';
    ctx.fillRect(-9, -5.5, 18, 3.5);
    ctx.fillStyle = '#10b981';
    ctx.beginPath();
    ctx.ellipse(6, -7, 3.5, 1.7, -0.4, 0, Math.PI * 2);
    ctx.fill();
    ctx.fillStyle = '#f43f5e';
    ctx.beginPath();
    ctx.arc(8, -6.5, 1.4, 0, Math.PI * 2);
    ctx.fill();
    ctx.restore();

    // Left Arm Holding Wooden Artist Palette
    ctx.strokeStyle = '#78350f';
    ctx.lineWidth = 2.4;
    ctx.lineCap = 'round';
    ctx.beginPath();
    ctx.moveTo(-12, -43);
    ctx.lineTo(-24, -36);
    ctx.stroke();

    ctx.save();
    ctx.translate(-27, -36);
    ctx.rotate(-0.22);
    ctx.fillStyle = '#a16207';
    ctx.beginPath();
    ctx.ellipse(0, 0, 8.5, 6, 0, 0, Math.PI * 2);
    ctx.fill();
    const dabs = [
        { x: -3.5, y: -2, c: '#38bdf8' },
        { x: 1, y: -3, c: '#2dd4bf' },
        { x: 4, y: 0.5, c: '#fbbf24' },
        { x: -1, y: 2.5, c: '#f43f5e' },
    ];
    for (const d of dabs) {
        ctx.fillStyle = d.c;
        ctx.beginPath();
        ctx.arc(d.x, d.y, 1.7, 0, Math.PI * 2);
        ctx.fill();
    }
    ctx.restore();

    // Right Articulated Arm Sweeping Magic Paintbrush
    const sweep = isCheering ? -1.1 + Math.sin(timeSec * 6.5) * 0.3 : brushAngle;
    ctx.save();
    ctx.translate(12, -44);
    ctx.rotate(sweep);
    ctx.strokeStyle = '#78350f';
    ctx.lineWidth = 2.4;
    ctx.beginPath();
    ctx.moveTo(0, 0);
    ctx.lineTo(14, -4);
    ctx.stroke();

    ctx.strokeStyle = '#d97706';
    ctx.lineWidth = 2;
    ctx.beginPath();
    ctx.moveTo(13, -4);
    ctx.lineTo(25, -9);
    ctx.stroke();

    // Glowing Bristle Tip
    ctx.fillStyle = isPainting ? '#38bdf8' : '#e2e8f0';
    if (isPainting) {
        ctx.shadowColor = '#38bdf8';
        ctx.shadowBlur = 12;
    }
    ctx.beginPath();
    ctx.arc(26.5, -9.8, 3.2, 0, Math.PI * 2);
    ctx.fill();
    ctx.restore();

    ctx.restore();

    // Compute exact world position of brush tip for spark emission
    const armLocalX = 12 + 26.5 * Math.cos(sweep) + 9.8 * Math.sin(sweep);
    const armLocalY = -44 + 26.5 * Math.sin(sweep) - 9.8 * Math.cos(sweep) - bob;
    return {
        tipX: x + armLocalX * scale,
        tipY: groundY + armLocalY * scale,
    };
}

/** Apprentice Snow-Child built in Act 6 with knit beanie and miniature brush/star. */
export function drawApprenticeSnowChild(
    ctx: CanvasRenderingContext2D,
    x: number,
    groundY: number,
    scale: number,
    growProgress: number,
    timeSec: number,
    isCheering: boolean,
    alpha: number,
) {
    if (growProgress <= 0.05 || alpha <= 0.02) return;
    const g = clamp01(growProgress);

    ctx.save();
    ctx.globalAlpha = alpha * g;
    ctx.translate(x, groundY);
    ctx.scale(scale * (0.45 + 0.55 * g), scale * (0.45 + 0.55 * g));

    const hop = isCheering ? Math.abs(Math.sin(timeSec * 6.2 + 0.7)) * 4.5 : Math.sin(timeSec * 2 + 1) * 0.8;
    ctx.translate(0, -hop);

    ctx.fillStyle = 'rgba(2, 6, 23, 0.35)';
    ctx.beginPath();
    ctx.ellipse(0, 2, 16, 4, 0, 0, Math.PI * 2);
    ctx.fill();

    // Lower & Upper Snowballs
    const drawOrb = (cy: number, r: number) => {
        const gr = ctx.createRadialGradient(-r * 0.25, cy - r * 0.25, 1, 0, cy, r);
        gr.addColorStop(0, '#ffffff');
        gr.addColorStop(0.75, '#e2e8f0');
        gr.addColorStop(1, '#94a3b8');
        ctx.fillStyle = gr;
        ctx.beginPath();
        ctx.arc(0, cy, r, 0, Math.PI * 2);
        ctx.fill();
    };
    drawOrb(-11, 12.5);
    drawOrb(-29, 9.5);
    drawOrb(-43, 7.5);

    // Teal Scarf
    ctx.fillStyle = '#06b6d4';
    ctx.beginPath();
    ctx.roundRect(-8, -37, 16, 4.5, 2);
    ctx.fill();

    // Eyes & Nose
    ctx.fillStyle = '#0f172a';
    ctx.beginPath();
    ctx.arc(-2.5, -45, 1.1, 0, Math.PI * 2);
    ctx.arc(2.5, -45, 1.1, 0, Math.PI * 2);
    ctx.fill();
    ctx.fillStyle = '#f97316';
    ctx.beginPath();
    ctx.moveTo(0, -43);
    ctx.lineTo(6.5, -42);
    ctx.lineTo(0, -41);
    ctx.closePath();
    ctx.fill();

    // Knit Beanie + White Pom-Pom
    ctx.fillStyle = '#0ea5e9';
    ctx.beginPath();
    ctx.arc(0, -48, 7.8, Math.PI, 0);
    ctx.fill();
    ctx.fillStyle = '#ffffff';
    ctx.beginPath();
    ctx.arc(0, -56.5, 2.8, 0, Math.PI * 2);
    ctx.fill();

    // Twig Arms
    ctx.strokeStyle = '#78350f';
    ctx.lineWidth = 1.8;
    ctx.lineCap = 'round';
    ctx.beginPath();
    ctx.moveTo(-9, -29);
    ctx.lineTo(-17, -23);
    ctx.moveTo(9, -29);
    ctx.lineTo(18, -36 - (isCheering ? 6 : 0));
    ctx.stroke();

    ctx.restore();
}

/** Articulated Gingerbread Twin Artisan holding either a golden brush or warm swinging lantern. */
export function drawGingerbreadArtisan(
    ctx: CanvasRenderingContext2D,
    x: number,
    groundY: number,
    scale: number,
    armAngle: number,
    holdingLantern: boolean,
    isWorking: boolean,
    facingLeft: boolean,
    timeSec: number,
    alpha: number,
): ToolTipCoords | null {
    if (alpha <= 0.02) return null;

    ctx.save();
    ctx.globalAlpha = alpha;
    ctx.translate(x, groundY);
    if (facingLeft) ctx.scale(-scale, scale);
    else ctx.scale(scale, scale);

    ctx.fillStyle = 'rgba(2, 6, 23, 0.36)';
    ctx.beginPath();
    ctx.ellipse(0, 2, 16, 4.5, 0, 0, Math.PI * 2);
    ctx.fill();

    const stepBob = Math.abs(Math.sin(timeSec * (isWorking ? 3.2 : 1.5))) * 1.6;
    ctx.translate(0, -stepBob);

    // Baked Gingerbread Gradient Fill
    const cookieGrad = ctx.createLinearGradient(0, -54, 0, 0);
    cookieGrad.addColorStop(0, '#c27438');
    cookieGrad.addColorStop(1, '#85461e');

    ctx.fillStyle = cookieGrad;
    ctx.strokeStyle = '#5c2d11';
    ctx.lineWidth = 1;

    // Legs
    ctx.beginPath();
    ctx.roundRect(-8.5, -16, 6.2, 17, 3);
    ctx.roundRect(2.3, -16, 6.2, 17, 3);
    ctx.fill();
    ctx.stroke();

    // Torso
    ctx.beginPath();
    ctx.roundRect(-10.5, -37, 21, 23, 6);
    ctx.fill();
    ctx.stroke();

    // Head
    ctx.beginPath();
    ctx.arc(0, -45, 9.8, 0, Math.PI * 2);
    ctx.fill();
    ctx.stroke();

    // Royal White Icing Trim
    ctx.strokeStyle = '#f8fafc';
    ctx.lineWidth = 1.65;
    ctx.beginPath();
    ctx.moveTo(-8, -11);
    ctx.lineTo(-2.5, -11);
    ctx.moveTo(2.5, -11);
    ctx.lineTo(8, -11);
    ctx.stroke();

    //Peppermint Buttons + Icing Eyes & Smile
    const buttons = [
        { y: -30.5, c: '#ef4444' },
        { y: -23.5, c: '#10b981' },
    ];
    for (const btn of buttons) {
        ctx.fillStyle = btn.c;
        ctx.beginPath();
        ctx.arc(0, btn.y, 2.3, 0, Math.PI * 2);
        ctx.fill();
        ctx.strokeStyle = '#ffffff';
        ctx.lineWidth = 0.7;
        ctx.stroke();
    }

    ctx.fillStyle = '#ffffff';
    ctx.beginPath();
    ctx.arc(-3.5, -47, 1.5, 0, Math.PI * 2);
    ctx.arc(3.5, -47, 1.5, 0, Math.PI * 2);
    ctx.fill();

    ctx.strokeStyle = '#f8fafc';
    ctx.lineWidth = 1.3;
    ctx.beginPath();
    ctx.arc(0, -43.5, 3.8, 0.25, Math.PI - 0.25);
    ctx.stroke();

    // Back Arm
    ctx.strokeStyle = '#a45b28';
    ctx.lineWidth = 5;
    ctx.lineCap = 'round';
    ctx.beginPath();
    ctx.moveTo(-8, -32);
    ctx.lineTo(-15, -24);
    ctx.stroke();

    // Front Articulated Arm with Tool (Brush or Brass Lantern)
    ctx.save();
    ctx.translate(8, -33);
    ctx.rotate(armAngle);
    ctx.strokeStyle = '#b46932';
    ctx.lineWidth = 5;
    ctx.beginPath();
    ctx.moveTo(0, 0);
    ctx.lineTo(13, -3);
    ctx.stroke();

    if (holdingLantern) {
        const lx = 15;
        const ly = 5;
        const lanternGlow = ctx.createRadialGradient(lx, ly, 2, lx, ly, 28);
        lanternGlow.addColorStop(0, 'rgba(253, 224, 71, 0.72)');
        lanternGlow.addColorStop(0.55, 'rgba(251, 146, 60, 0.22)');
        lanternGlow.addColorStop(1, 'rgba(251, 146, 60, 0)');
        ctx.fillStyle = lanternGlow;
        ctx.beginPath();
        ctx.arc(lx, ly, 28, 0, Math.PI * 2);
        ctx.fill();

        ctx.strokeStyle = '#fde047';
        ctx.lineWidth = 1.2;
        ctx.beginPath();
        ctx.moveTo(13, -3);
        ctx.lineTo(lx, ly - 3);
        ctx.stroke();

        ctx.fillStyle = '#fef08a';
        ctx.fillRect(lx - 3, ly - 3, 6, 7.5);
        ctx.strokeStyle = '#451a03';
        ctx.lineWidth = 1;
        ctx.strokeRect(lx - 3.5, ly - 3.5, 7, 8.5);
    } else {
        ctx.strokeStyle = '#f59e0b';
        ctx.lineWidth = 2;
        ctx.beginPath();
        ctx.moveTo(13, -3);
        ctx.lineTo(24, -7);
        ctx.stroke();
        ctx.fillStyle = isWorking ? '#fbbf24' : '#e2e8f0';
        if (isWorking) {
            ctx.shadowColor = '#fbbf24';
            ctx.shadowBlur = 11;
        }
        ctx.beginPath();
        ctx.arc(25, -7.5, 2.7, 0, Math.PI * 2);
        ctx.fill();
    }
    ctx.restore();
    ctx.restore();

    if (holdingLantern) return null;
    const sign = facingLeft ? -1 : 1;
    const localX = 8 + 25 * Math.cos(armAngle) + 7.5 * Math.sin(armAngle);
    const localY = -33 + 25 * Math.sin(armAngle) - 7.5 * Math.cos(armAngle) - stepBob;
    return {
        tipX: x + sign * localX * scale,
        tipY: groundY + localY * scale,
    };
}

/** Articulated Reindeer with branching velvet antlers and glowing crimson nose. */
export function drawReindeer(
    ctx: CanvasRenderingContext2D,
    x: number,
    groundY: number,
    scale: number,
    stridePhase: number,
    headTilt: number,
    isGalloping: boolean,
    facingLeft: boolean,
    alpha: number,
) {
    if (alpha <= 0.02) return;
    ctx.save();
    ctx.globalAlpha = alpha;
    ctx.translate(x, groundY);
    if (facingLeft) ctx.scale(-scale, scale);
    else ctx.scale(scale, scale);

    if (!isGalloping) {
        ctx.fillStyle = 'rgba(2, 6, 23, 0.34)';
        ctx.beginPath();
        ctx.ellipse(0, 2, 23, 5, 0, 0, Math.PI * 2);
        ctx.fill();
    }

    const bodyBob = isGalloping ? Math.sin(stridePhase) * 2.5 : Math.abs(Math.sin(stridePhase)) * 1.4;
    ctx.translate(0, -bodyBob);

    const fSwing = isGalloping ? Math.sin(stridePhase) * 0.72 : Math.sin(stridePhase) * 0.45;
    const bSwing = isGalloping ? Math.sin(stridePhase + Math.PI * 0.9) * 0.72 : Math.sin(stridePhase + Math.PI) * 0.45;

    const drawLeg = (hipX: number, hipY: number, angle: number, col: string) => {
        ctx.save();
        ctx.translate(hipX, hipY);
        ctx.rotate(angle);
        ctx.strokeStyle = col;
        ctx.lineWidth = 3.2;
        ctx.lineCap = 'round';
        ctx.beginPath();
        ctx.moveTo(0, 0);
        ctx.lineTo(0, 17);
        ctx.stroke();
        ctx.fillStyle = '#1e293b';
        ctx.fillRect(-1.8, 16, 3.6, 2.8);
        ctx.restore();
    };

    // Back Legs
    drawLeg(-13, -18, bSwing * 0.75, '#5e371e');
    drawLeg(12, -18, fSwing * 0.75, '#5e371e');

    // Tail
    ctx.fillStyle = '#f8fafc';
    ctx.beginPath();
    ctx.ellipse(-20, -25, 4.2, 2.6, -0.45, 0, Math.PI * 2);
    ctx.fill();

    // Sculpted Body
    const coatGrad = ctx.createLinearGradient(-20, -30, 18, -14);
    coatGrad.addColorStop(0, '#965d35');
    coatGrad.addColorStop(1, '#6e3f1d');
    ctx.fillStyle = coatGrad;
    ctx.beginPath();
    ctx.ellipse(0, -22, 19, 8.8, 0, 0, Math.PI * 2);
    ctx.fill();

    // Soft Cream Underbelly
    ctx.fillStyle = '#e7d7c4';
    ctx.beginPath();
    ctx.ellipse(1, -17, 13, 3.8, 0, 0, Math.PI);
    ctx.fill();

    // Front Legs
    drawLeg(-10, -18, -bSwing, '#854e28');
    drawLeg(14, -18, -fSwing, '#854e28');

    // Neck + Head + Branching Antlers + Glowing Crimson Nose
    ctx.save();
    ctx.translate(14, -24);
    ctx.rotate(headTilt);

    // Cream Neck Ruff
    ctx.fillStyle = '#f1e5d6';
    ctx.beginPath();
    ctx.ellipse(2, -4, 6.2, 8.2, 0.25, 0, Math.PI * 2);
    ctx.fill();

    // Neck
    ctx.fillStyle = '#854e28';
    ctx.beginPath();
    ctx.moveTo(-4, 2);
    ctx.lineTo(3, -14);
    ctx.lineTo(10, -12);
    ctx.lineTo(5, 4);
    ctx.closePath();
    ctx.fill();

    // Head
    ctx.beginPath();
    ctx.ellipse(9, -15, 8.2, 5.2, 0.14, 0, Math.PI * 2);
    ctx.fill();

    // Ear
    ctx.beginPath();
    ctx.ellipse(3, -19.5, 4.2, 2, -0.48, 0, Math.PI * 2);
    ctx.fill();

    // Branching Antlers
    ctx.strokeStyle = '#d6b488';
    ctx.lineWidth = 1.8;
    ctx.lineCap = 'round';
    ctx.beginPath();
    ctx.moveTo(5, -19);
    ctx.quadraticCurveTo(2, -29, 8, -36);
    ctx.moveTo(4, -27);
    ctx.lineTo(-1, -32);
    ctx.moveTo(6, -32);
    ctx.lineTo(12, -33);
    ctx.moveTo(6, -19);
    ctx.quadraticCurveTo(10, -28, 15, -33);
    ctx.stroke();

    // Expressive Eye
    ctx.fillStyle = '#0f172a';
    ctx.beginPath();
    ctx.arc(9.5, -16, 1.25, 0, Math.PI * 2);
    ctx.fill();

    // Signature Crimson Glowing Nose
    const noseGlow = ctx.createRadialGradient(17.5, -14.5, 0.5, 17.5, -14.5, 13);
    noseGlow.addColorStop(0, 'rgba(244, 63, 94, 0.95)');
    noseGlow.addColorStop(0.45, 'rgba(239, 68, 68, 0.35)');
    noseGlow.addColorStop(1, 'rgba(239, 68, 68, 0)');
    ctx.fillStyle = noseGlow;
    ctx.beginPath();
    ctx.arc(17.5, -14.5, 13, 0, Math.PI * 2);
    ctx.fill();

    ctx.fillStyle = '#f43f5e';
    ctx.beginPath();
    ctx.arc(17, -14.5, 2.5, 0, Math.PI * 2);
    ctx.fill();

    ctx.restore();
    ctx.restore();
}

/** Silver Arctic Fox appearing in Act 6 and curling calmly near cottage glow. */
export function drawArcticFox(
    ctx: CanvasRenderingContext2D,
    x: number,
    groundY: number,
    scale: number,
    isResting: boolean,
    stridePhase: number,
    facingLeft: boolean,
    alpha: number,
) {
    if (alpha <= 0.02) return;
    ctx.save();
    ctx.globalAlpha = alpha;
    ctx.translate(x, groundY);
    if (facingLeft) ctx.scale(-scale, scale);
    else ctx.scale(scale, scale);

    ctx.fillStyle = 'rgba(2, 6, 23, 0.32)';
    ctx.beginPath();
    ctx.ellipse(0, 2, 14, 3.5, 0, 0, Math.PI * 2);
    ctx.fill();

    if (isResting) {
        // Curled sleeping silver-white fox
        ctx.fillStyle = '#e2e8f0';
        ctx.beginPath();
        ctx.ellipse(0, -5, 12, 6.5, 0, 0, Math.PI * 2);
        ctx.fill();

        // Fluffy wrapped tail
        ctx.fillStyle = '#f8fafc';
        ctx.beginPath();
        ctx.ellipse(-6, -3, 9, 4.5, 0.2, 0, Math.PI * 2);
        ctx.fill();

        // Resting Fox Head & Ears
        ctx.fillStyle = '#f1f5f9';
        ctx.beginPath();
        ctx.arc(8, -8, 5, 0, Math.PI * 2);
        ctx.fill();
        ctx.beginPath();
        ctx.moveTo(5, -11);
        ctx.lineTo(7, -16);
        ctx.lineTo(9.5, -11);
        ctx.fill();
        ctx.fillStyle = '#0f172a';
        ctx.beginPath();
        ctx.arc(12.5, -7.5, 1.1, 0, Math.PI * 2);
        ctx.fill();
    } else {
        const legOff = Math.sin(stridePhase) * 3.5;
        ctx.strokeStyle = '#cbd5e1';
        ctx.lineWidth = 2;
        ctx.beginPath();
        ctx.moveTo(-6, -6);
        ctx.lineTo(-6 - legOff, 1);
        ctx.moveTo(6, -6);
        ctx.lineTo(6 + legOff, 1);
        ctx.stroke();

        // Fluffy Bushy Tail
        ctx.fillStyle = '#f8fafc';
        ctx.beginPath();
        ctx.ellipse(-13, -10, 8.5, 3.8, -0.35, 0, Math.PI * 2);
        ctx.fill();

        // Torso & Pointed Snout
        ctx.fillStyle = '#e2e8f0';
        ctx.beginPath();
        ctx.ellipse(0, -9, 10, 5, 0, 0, Math.PI * 2);
        ctx.fill();
        ctx.beginPath();
        ctx.arc(10, -13, 4.5, 0, Math.PI * 2);
        ctx.fill();
        ctx.beginPath();
        ctx.moveTo(13, -14);
        ctx.lineTo(18, -11.5);
        ctx.lineTo(12, -10);
        ctx.closePath();
        ctx.fill();
        ctx.beginPath();
        ctx.moveTo(8, -16);
        ctx.lineTo(10, -21);
        ctx.lineTo(12, -16);
        ctx.fill();
        ctx.fillStyle = '#0f172a';
        ctx.beginPath();
        ctx.arc(18, -11.5, 1.1, 0, Math.PI * 2);
        ctx.fill();
    }

    ctx.restore();
}

/** Small Scarlet Winter Cardinal perching/fluttering among evergreens. */
export function drawCardinal(
    ctx: CanvasRenderingContext2D,
    x: number,
    y: number,
    scale: number,
    isFlying: boolean,
    timeSec: number,
    alpha: number,
) {
    if (alpha <= 0.02) return;
    ctx.save();
    ctx.globalAlpha = alpha;
    ctx.translate(x, y);
    ctx.scale(scale, scale);

    // Body
    ctx.fillStyle = '#dc2626';
    ctx.beginPath();
    ctx.ellipse(0, 0, 6.2, 4.2, -0.25, 0, Math.PI * 2);
    ctx.fill();

    // Crest & Tail
    ctx.beginPath();
    ctx.moveTo(2, -4);
    ctx.lineTo(0, -9);
    ctx.lineTo(5, -4);
    ctx.fill();
    ctx.beginPath();
    ctx.moveTo(-5, 1);
    ctx.lineTo(-12, 4);
    ctx.lineTo(-10, 0);
    ctx.fill();

    // Wing flap if flying
    if (isFlying) {
        const wingY = Math.sin(timeSec * 18) * 6;
        ctx.fillStyle = '#b91c1c';
        ctx.beginPath();
        ctx.moveTo(-1, -1);
        ctx.quadraticCurveTo(-5, -8 + wingY, -8, wingY);
        ctx.lineTo(-2, 1);
        ctx.fill();
    }

    // Black face mask & Orange Beak
    ctx.fillStyle = '#0f172a';
    ctx.beginPath();
    ctx.arc(4.5, -2.5, 1.6, 0, Math.PI * 2);
    ctx.fill();
    ctx.fillStyle = '#fb923c';
    ctx.beginPath();
    ctx.moveTo(5.8, -3);
    ctx.lineTo(9.2, -1.8);
    ctx.lineTo(5.8, -0.8);
    ctx.closePath();
    ctx.fill();

    ctx.restore();
}

/** Grand Act 9 Sleigh: 4 galloping reindeer pulling Santa's brass-scrolled sleigh + gift sacks. */
export function drawSantaSleighTeam(
    ctx: CanvasRenderingContext2D,
    x: number,
    y: number,
    scale: number,
    tiltAngle: number,
    timeSec: number,
    alpha: number,
) {
    if (alpha <= 0.02) return;
    ctx.save();
    ctx.translate(x, y);
    ctx.rotate(tiltAngle);
    ctx.scale(scale, scale);
    ctx.globalAlpha = alpha;

    // 4 Tandem Lead Reindeer (2 staggered depth pairs)
    const teamSpecs = [
        { dx: 118, dy: 2, s: 0.52, phase: 0.0, a: 0.78 },
        { dx: 126, dy: 8, s: 0.56, phase: 0.9, a: 0.94 },
        { dx: 68, dy: 4, s: 0.55, phase: 1.8, a: 0.8 },
        { dx: 74, dy: 10, s: 0.59, phase: 2.6, a: 0.98 },
    ];
    for (const r of teamSpecs) {
        drawReindeer(ctx, r.dx, r.dy, r.s, timeSec * 10 + r.phase, -0.05, true, false, alpha * r.a);
    }

    // Glowing Golden Reins linking sleigh to lead reindeer
    ctx.strokeStyle = 'rgba(253, 224, 71, 0.72)';
    ctx.lineWidth = 1.15;
    ctx.beginPath();
    ctx.moveTo(22, -6);
    ctx.quadraticCurveTo(66, 2, 126, -6);
    ctx.moveTo(22, -5);
    ctx.quadraticCurveTo(50, 4, 74, -5);
    ctx.stroke();

    // Ornate Brass Sleigh Runners
    ctx.strokeStyle = '#fbbf24';
    ctx.lineWidth = 2.5;
    ctx.lineCap = 'round';
    ctx.beginPath();
    ctx.moveTo(-36, 12);
    ctx.lineTo(24, 12);
    ctx.quadraticCurveTo(36, 12, 33, -1);
    ctx.moveTo(-22, 12);
    ctx.lineTo(-18, 2);
    ctx.moveTo(10, 12);
    ctx.lineTo(14, 2);
    ctx.stroke();

    // Sleigh Body
    const sleighGrad = ctx.createLinearGradient(-34, -18, 26, 8);
    sleighGrad.addColorStop(0, '#be123c');
    sleighGrad.addColorStop(1, '#7f1d1d');
    ctx.fillStyle = sleighGrad;
    ctx.strokeStyle = '#fde047';
    ctx.lineWidth = 1.6;
    ctx.beginPath();
    ctx.moveTo(-34, -16);
    ctx.quadraticCurveTo(-22, -4, 4, -5);
    ctx.lineTo(24, -12);
    ctx.quadraticCurveTo(28, 3, 18, 6);
    ctx.lineTo(-28, 6);
    ctx.quadraticCurveTo(-36, -2, -34, -16);
    ctx.closePath();
    ctx.fill();
    ctx.stroke();

    // Gift Sack & Bright Ribbon Parcels
    ctx.fillStyle = '#0ea5e9';
    ctx.fillRect(-25, -18, 10, 10);
    ctx.fillStyle = '#fde047';
    ctx.fillRect(-21, -18, 2, 10);
    ctx.fillStyle = '#10b981';
    ctx.fillRect(-15, -21, 9, 12);
    ctx.fillStyle = '#f43f5e';
    ctx.fillRect(-11.5, -21, 2, 12);

    // Santa Claus waving joyously
    ctx.fillStyle = '#dc2626';
    ctx.beginPath();
    ctx.ellipse(2, -11, 10.5, 11, 0, 0, Math.PI * 2);
    ctx.fill();

    // Face & Curly Beard
    ctx.fillStyle = '#fed7aa';
    ctx.beginPath();
    ctx.arc(3, -24, 5.2, 0, Math.PI * 2);
    ctx.fill();
    ctx.fillStyle = '#ffffff';
    ctx.beginPath();
    ctx.arc(5, -21, 5.8, 0, Math.PI);
    ctx.fill();

    // Hat & Pom-Pom
    ctx.fillStyle = '#dc2626';
    ctx.beginPath();
    ctx.moveTo(-3, -27);
    ctx.lineTo(9, -27);
    ctx.lineTo(-2, -37);
    ctx.closePath();
    ctx.fill();
    ctx.fillStyle = '#ffffff';
    ctx.fillRect(-3.5, -28.5, 13, 3);
    ctx.beginPath();
    ctx.arc(-4, -37, 2.5, 0, Math.PI * 2);
    ctx.fill();

    // Waving Right Arm
    const wave = Math.sin(timeSec * 7.5) * 0.25;
    ctx.save();
    ctx.translate(8, -14);
    ctx.rotate(-0.6 + wave);
    ctx.strokeStyle = '#dc2626';
    ctx.lineWidth = 4;
    ctx.beginPath();
    ctx.moveTo(0, 0);
    ctx.lineTo(11, -7);
    ctx.stroke();
    ctx.fillStyle = '#ffffff';
    ctx.beginPath();
    ctx.arc(12, -8, 2.4, 0, Math.PI * 2);
    ctx.fill();
    ctx.restore();

    ctx.restore();
}
