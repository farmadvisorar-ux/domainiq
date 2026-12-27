import { getPierY } from './scenery';
import type { CrewState, MisfireEvent, ViewportMetrics } from './types';

const CREW_STYLE = {
    sal: { vest: '#f97316', hat: '#facc15', pants: '#1e3a8a', label: 'SAL' },
    fiona: { vest: '#22c55e', hat: '#e2e8f0', pants: '#0f172a', label: 'FIONA' },
    ricky: { vest: '#ec4899', hat: '#38bdf8', pants: '#334155', label: 'RICKY' },
} as const;

export function drawCrewMember(
    ctx: CanvasRenderingContext2D,
    vp: ViewportMetrics,
    crew: CrewState,
    elapsedSec: number,
) {
    const pierY = getPierY(vp.height);
    const x = crew.nx * vp.width;
    const y = pierY - crew.jumpOffsetY;
    const style = CREW_STYLE[crew.id];
    const scale = vp.isCompact ? 0.8 : 1;

    ctx.save();
    ctx.translate(x, y);
    ctx.scale(scale * crew.facing, scale);

    // Subtle pier shadow
    ctx.fillStyle = 'rgba(2, 6, 23, 0.45)';
    ctx.beginPath();
    ctx.ellipse(0, crew.jumpOffsetY + 1, 11, 3.2, 0, 0, Math.PI * 2);
    ctx.fill();

    // Leg stride / panic / launch wobble
    const walkSwing =
        crew.pose === 'walk'
            ? Math.sin(elapsedSec * 9) * 5
            : crew.pose === 'runPanic'
              ? Math.sin(elapsedSec * 18) * 8
              : crew.pose === 'launched'
                ? Math.sin(elapsedSec * 22) * 7
                : 0;

    // Legs
    ctx.strokeStyle = style.pants;
    ctx.lineWidth = 4.2;
    ctx.lineCap = 'round';
    ctx.beginPath();
    ctx.moveTo(-3.5, -13);
    ctx.lineTo(-3.5 - walkSwing * 0.6, -2);
    ctx.moveTo(3.5, -13);
    ctx.lineTo(3.5 + walkSwing * 0.6, -2);
    ctx.stroke();

    // Boots
    ctx.fillStyle = '#090d16';
    ctx.fillRect(-6.5 - walkSwing * 0.6, -3, 6, 3.2);
    ctx.fillRect(0.5 + walkSwing * 0.6, -3, 6, 3.2);

    // Body tilt for poses
    const lean =
        crew.pose === 'lightFuse'
            ? 0.28
            : crew.pose === 'duck'
              ? 0.45
              : crew.pose === 'dizzy'
                ? Math.sin(elapsedSec * 8) * 0.22
                : crew.pose === 'launched'
                  ? Math.sin(elapsedSec * 14) * 0.45
                  : 0;

    ctx.save();
    ctx.translate(0, -13);
    ctx.rotate(lean);

    // Torso (High-vis vest)
    ctx.fillStyle = crew.sootAmount > 0.55 ? '#1f2937' : style.vest;
    ctx.beginPath();
    ctx.roundRect(-6.5, -16, 13, 16, 3);
    ctx.fill();

    // Reflective vest stripes
    ctx.fillStyle = crew.sootAmount > 0.55 ? 'rgba(148, 163, 184, 0.35)' : 'rgba(248, 250, 252, 0.78)';
    ctx.fillRect(-6.5, -11, 13, 2.2);
    ctx.fillRect(-6.5, -6, 13, 2.2);

    // Head
    const headY = -22.5;
    ctx.fillStyle = crew.sootAmount > 0.35 ? '#334155' : '#fed7aa';
    ctx.beginPath();
    ctx.arc(0, headY, 6, 0, Math.PI * 2);
    ctx.fill();

    // Comical soot smudge + wide eyes when shocked
    if (crew.sootAmount > 0.15) {
        ctx.fillStyle = `rgba(15, 23, 42, ${Math.min(0.85, crew.sootAmount)})`;
        ctx.beginPath();
        ctx.arc(1.2, headY + 0.5, 4.8, 0, Math.PI * 2);
        ctx.fill();

        // Big cartoon white eyes blinking through soot
        ctx.fillStyle = '#f8fafc';
        ctx.beginPath();
        ctx.arc(-1.8, headY - 1, 1.5, 0, Math.PI * 2);
        ctx.arc(2.4, headY - 1, 1.5, 0, Math.PI * 2);
        ctx.fill();
        ctx.fillStyle = '#020617';
        ctx.beginPath();
        ctx.arc(-1.5, headY - 1, 0.7, 0, Math.PI * 2);
        ctx.arc(2.6, headY - 1, 0.7, 0, Math.PI * 2);
        ctx.fill();
    } else {
        // Safety goggles
        ctx.fillStyle = '#0ea5e9';
        ctx.fillRect(-3.8, headY - 2.3, 8.2, 2.6);
    }

    // Hard hat (pops upward during blasts!)
    ctx.save();
    ctx.translate(0, headY - 3.8 - crew.hatOffsetY);
    ctx.rotate(crew.hatRot);
    ctx.fillStyle = crew.sootAmount > 0.6 ? '#475569' : style.hat;
    ctx.beginPath();
    ctx.arc(0, 0, 6.4, Math.PI, 0);
    ctx.fill();
    ctx.fillRect(-7.5, -1, 15, 2.2);
    ctx.restore();

    // Arms + Torch / Clipboard
    ctx.strokeStyle = crew.sootAmount > 0.5 ? '#334155' : '#cbd5e1';
    ctx.lineWidth = 3;
    ctx.beginPath();
    if (crew.pose === 'celebrate' || crew.pose === 'launched') {
        ctx.moveTo(-5, -13);
        ctx.lineTo(-11, -24);
        ctx.moveTo(5, -13);
        ctx.lineTo(11, -24);
    } else if (crew.pose === 'facepalm') {
        ctx.moveTo(4, -13);
        ctx.lineTo(2, headY);
        ctx.moveTo(-5, -13);
        ctx.lineTo(-8, -5);
    } else if (crew.pose === 'duck') {
        ctx.moveTo(-5, -13);
        ctx.lineTo(-4, headY - 5);
        ctx.moveTo(5, -13);
        ctx.lineTo(4, headY - 5);
    } else if (crew.pose === 'lightFuse') {
        ctx.moveTo(4, -13);
        ctx.lineTo(14, -9);
        ctx.moveTo(-5, -13);
        ctx.lineTo(-9, -6);
    } else {
        ctx.moveTo(-5, -13);
        ctx.lineTo(-9, -5);
        ctx.moveTo(5, -13);
        ctx.lineTo(11, -10);
    }
    ctx.stroke();

    // Lit flare torch in hand
    if (crew.torchLit && crew.pose !== 'facepalm' && crew.pose !== 'duck') {
        const tx = crew.pose === 'lightFuse' ? 15 : crew.pose === 'celebrate' ? 12 : 12;
        const ty = crew.pose === 'lightFuse' ? -9 : crew.pose === 'celebrate' ? -26 : -11;
        ctx.strokeStyle = '#ef4444';
        ctx.lineWidth = 2.2;
        ctx.beginPath();
        ctx.moveTo(tx - 1, ty + 4);
        ctx.lineTo(tx + 2, ty - 4);
        ctx.stroke();

        // Flickering flame tip
        const flicker = 3.2 + Math.sin(elapsedSec * 28) * 1.1;
        ctx.fillStyle = '#fde047';
        ctx.beginPath();
        ctx.arc(tx + 2.2, ty - 5, flicker, 0, Math.PI * 2);
        ctx.fill();
    }

    // Dizzy circling stars above head
    if (crew.dizzyTimer > 0) {
        for (let s = 0; s < 3; s++) {
            const ang = elapsedSec * 5.2 + (s * Math.PI * 2) / 3;
            const sx = Math.cos(ang) * 9;
            const sy = headY - 12 + Math.sin(ang) * 3;
            ctx.fillStyle = '#fde047';
            ctx.font = 'bold 9px sans-serif';
            ctx.textAlign = 'center';
            ctx.fillText('★', sx, sy);
        }
    }

    ctx.restore();
    ctx.restore();
}

export function drawActiveMisfireProp(
    ctx: CanvasRenderingContext2D,
    vp: ViewportMetrics,
    misfire: MisfireEvent,
    localSec: number,
) {
    const pierY = getPierY(vp.height);
    const x = misfire.nx * vp.width;

    // Pre-blast fuse sparks (before the boom happens around localSec ~ 2.6s)
    const boomAt = misfire.type === 'finalePlunger' ? 3.4 : 2.6;
    if (localSec < boomAt) {
        ctx.save();
        if (misfire.type === 'sharedCrate' || misfire.type === 'dudSeat' || misfire.type === 'finalePlunger') {
            ctx.fillStyle = '#991b1b';
            ctx.fillRect(x - 12, pierY - 18, 24, 18);
            ctx.fillStyle = '#fbbf24';
            ctx.fillRect(x - 12, pierY - 12, 24, 3);
        } else if (misfire.type === 'rollingWheel') {
            const rollX = x + (localSec / boomAt) * (vp.width * 0.12) * -1;
            ctx.translate(rollX, pierY - 10);
            ctx.rotate(localSec * 14);
            ctx.strokeStyle = '#f97316';
            ctx.lineWidth = 3;
            ctx.beginPath();
            ctx.arc(0, 0, 9, 0, Math.PI * 2);
            ctx.stroke();
        } else {
            // Erratic spinning ground rocket
            const wobbleX = x + Math.sin(localSec * 18) * 18;
            ctx.fillStyle = '#ef4444';
            ctx.fillRect(wobbleX - 5, pierY - 8, 10, 4);
        }

        // Sputtering fuse spark
        const sparkX = x + Math.sin(localSec * 31) * 4;
        const sparkY = pierY - 20 + Math.cos(localSec * 25) * 3;
        ctx.fillStyle = localSec % 0.2 < 0.1 ? '#fef08a' : '#f97316';
        ctx.beginPath();
        ctx.arc(sparkX, sparkY, 3.2, 0, Math.PI * 2);
        ctx.fill();
        ctx.restore();
    }
}
