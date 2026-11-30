import { renderSkyAndStars, updateAndRenderSnowfall } from './atmosphere';
import {
    drawApprenticeSnowChild,
    drawArcticFox,
    drawCardinal,
    drawGingerbreadArtisan,
    drawReindeer,
    drawSantaSleighTeam,
    drawSnowmanArtist,
} from './characters';
import { clamp01, easeInOutCubic, envelope, getHillY, lerp } from './math';
import {
    updateAndRenderSkyLanterns,
    updateAndRenderSmoke,
    updateAndRenderSparks,
    updateShootingStars,
} from './particles';
import {
    drawForegroundSnowdrifts,
    drawLanternPost,
    drawMirrorPond,
    drawMountainRidges,
    drawPineTree,
    drawStoneBridge,
    drawWorkshopCottage,
} from './scenery';
import { evaluateTimeline, INITIAL_STORY_OFFSET_SEC } from './timeline';
import type { Flake, PaintSpark, ShootingStar, SkyLantern, SmokePuff, Star, ViewportMetrics } from './types';
import { renderUpperTranslucentVeils } from './upperVeilScenes';

const PINE_SPECS = [
    { nx: 0.036, h: 122, delay: 0.0, seed: 1, star: false },
    { nx: 0.092, h: 102, delay: 0.14, seed: 2, star: true },
    { nx: 0.148, h: 78, delay: 0.28, seed: 3, star: false },
    { nx: 0.838, h: 82, delay: 0.2, seed: 4, star: false },
    { nx: 0.902, h: 114, delay: 0.34, seed: 5, star: false },
    { nx: 0.96, h: 130, delay: 0.48, seed: 6, star: false },
] as const;

export class WinterEngine {
    private vp: ViewportMetrics;
    private stars: Star[] = [];
    private flakes: Flake[] = [];
    private sparks: PaintSpark[] = [];
    private smoke: SmokePuff[] = [];
    private lanterns: SkyLantern[] = [];
    private shootingStars: ShootingStar[] = [];

    private storyElapsed = INITIAL_STORY_OFFSET_SEC;
    private lastPointerSparkMs = 0;

    constructor(width: number, height: number) {
        this.vp = {
            width,
            height,
            isCompact: width < 640,
            pointerX: width * 0.5,
            pointerY: height * 0.4,
        };
        this.seedBackdrop();
    }

    resize(width: number, height: number) {
        this.vp.width = width;
        this.vp.height = height;
        this.vp.isCompact = width < 640;
        this.seedSnowflakes();
    }

    onPointerMove(clientX: number, clientY: number) {
        this.vp.pointerX = clientX;
        this.vp.pointerY = clientY;
        const now = performance.now();
        if (now - this.lastPointerSparkMs > 72 && this.sparks.length < 180) {
            this.lastPointerSparkMs = now;
            this.spawnSpark(
                clientX + (Math.random() - 0.5) * 10,
                clientY + (Math.random() - 0.5) * 10,
                Math.random() > 0.5 ? '#bae6fd' : '#fde68a',
                (Math.random() - 0.5) * 16,
                -10 - Math.random() * 14,
                1.6,
                0.9,
            );
        }
    }

    private seedBackdrop() {
        this.stars = Array.from({ length: 76 }, (_, i) => {
            const tints: Star['tint'][] = ['ice', 'ice', 'gold', 'mint'];
            return {
                nx: Math.random(),
                ny: 0.03 + Math.random() * 0.62,
                r: 0.6 + Math.random() * 1.45,
                phase: Math.random() * Math.PI * 2,
                tint: tints[i % tints.length] ?? 'ice',
            };
        });
        this.seedSnowflakes();
    }

    private seedSnowflakes() {
        const count = this.vp.width < 768 ? 56 : 96;
        this.flakes = Array.from({ length: count }, (_, i) => {
            const depth = (i % 3) as 0 | 1 | 2;
            const isCrystal = i % 4 === 0;
            return {
                x: Math.random() * Math.max(1, this.vp.width),
                y: Math.random() * Math.max(1, this.vp.height),
                r: depth === 0 ? 1.1 + Math.random() * 1.1 : depth === 1 ? 2.0 + Math.random() * 1.4 : 3.2 + Math.random() * 2.0,
                speedY: depth === 0 ? 14 + Math.random() * 10 : depth === 1 ? 26 + Math.random() * 16 : 42 + Math.random() * 22,
                speedX: (Math.random() - 0.5) * (depth === 0 ? 8 : 18),
                phase: Math.random() * Math.PI * 2,
                depth,
                opacity: depth === 0 ? 0.24 : depth === 1 ? 0.44 : 0.72,
                isCrystal: isCrystal && depth > 0,
                rot: Math.random() * Math.PI * 2,
                rotSpeed: (Math.random() - 0.5) * 1.15,
            };
        });
    }

    private spawnSpark(x: number, y: number, color: string, vx: number, vy: number, radius: number, life: number) {
        if (this.sparks.length >= 180) return;
        this.sparks.push({ x, y, vx, vy, radius, color, life, maxLife: life });
    }

    private spawnSmoke(x: number, y: number, warm: boolean, vx?: number, vy?: number) {
        if (this.smoke.length >= 42) return;
        this.smoke.push({
            x,
            y,
            vx: vx ?? 6 + Math.random() * 8,
            vy: vy ?? -14 - Math.random() * 10,
            r: 3 + Math.random() * 2.5,
            alpha: warm ? 0.22 : 0.34,
            life: 2.8,
            maxLife: 2.8,
            warm,
        });
    }

    stepAndRender(ctx: CanvasRenderingContext2D, rawDt: number) {
        const dt = Math.min(0.05, Math.max(0.001, rawDt));
        this.storyElapsed += dt;

        const { width, height, isCompact } = this.vp;
        const state = evaluateTimeline(this.storyElapsed);
        const sec = state.sec;

        ctx.clearRect(0, 0, width, height);

        // Random occasional shooting star in quiet dark upper sky
        if (this.shootingStars.length < 2 && Math.random() < 0.0038) {
            this.shootingStars.push({
                x: width * (0.18 + Math.random() * 0.58),
                y: height * (0.06 + Math.random() * 0.16),
                vx: 260 + Math.random() * 120,
                vy: 75 + Math.random() * 45,
                length: 85 + Math.random() * 45,
                life: 0.75,
                maxLife: 0.75,
            });
        }
        updateShootingStars(this.shootingStars, dt);

        // ============================================================
        // LAYER 1: NIGHT SKY WASH, MOON, STARS & BOREALIS AURORA
        // ============================================================
        renderSkyAndStars(ctx, this.vp, state, this.stars, this.shootingStars);

        // Subtle Connected Constellations overhead once Stag arrives (Act 5+)
        if (state.constellationAlpha > 0.02) {
            ctx.save();
            ctx.globalAlpha = state.constellationAlpha * state.cycleVisibility;
            ctx.strokeStyle = 'rgba(186, 230, 253, 0.24)';
            ctx.lineWidth = 0.9;
            ctx.setLineDash([4, 5]);
            const pts = [
                [0.21, 0.17],
                [0.26, 0.13],
                [0.32, 0.16],
                [0.37, 0.12],
                [0.64, 0.14],
                [0.7, 0.1],
                [0.76, 0.15],
                [0.81, 0.11],
            ];
            for (let cluster = 0; cluster < 2; cluster++) {
                ctx.beginPath();
                for (let j = 0; j < 4; j++) {
                    const pt = pts[cluster * 4 + j]!;
                    const px = pt[0]! * width;
                    const py = pt[1]! * height;
                    if (j === 0) ctx.moveTo(px, py);
                    else ctx.lineTo(px, py);
                }
                ctx.stroke();

                ctx.fillStyle = 'rgba(253, 224, 71, 0.72)';
                for (let j = 0; j < 4; j++) {
                    const pt = pts[cluster * 4 + j]!;
                    ctx.beginPath();
                    ctx.arc(pt[0]! * width, pt[1]! * height, 1.9, 0, Math.PI * 2);
                    ctx.fill();
                }
            }
            ctx.restore();
        }

        // ============================================================
        // LAYER 2: LOW-CONTRAST SEE-THROUGH UPPER SCENES (10 ACTS)
        // ============================================================
        renderUpperTranslucentVeils(ctx, this.vp, state);

        // ============================================================
        // LAYER 3: DISTANT RIDGES & FLOATING SKY LANTERNS (ACT 7)
        // ============================================================
        drawMountainRidges(ctx, this.vp, state);

        if (state.lanternFestivalActive && this.lanterns.length < 18 && Math.random() < 0.045) {
            const originRight = Math.random() > 0.35;
            const lx = width * (originRight ? 0.78 + Math.random() * 0.14 : 0.08 + Math.random() * 0.12);
            this.lanterns.push({
                x: lx,
                y: getHillY(lx, width, height) - 18,
                vx: (Math.random() - 0.5) * 6,
                vy: -22 - Math.random() * 14,
                scale: 0.72 + Math.random() * 0.36,
                swayPhase: Math.random() * Math.PI * 2,
                life: 11 + Math.random() * 5,
                maxLife: 16,
            });
        }
        updateAndRenderSkyLanterns(ctx, this.lanterns, dt, state.continuousSec);

        // ============================================================
        // LAYER 4: BUILT LOWER VILLAGE WORLD (POND, BRIDGE, PINES, COTTAGES)
        // ============================================================
        drawMirrorPond(ctx, this.vp, state);
        drawStoneBridge(ctx, this.vp, state);

        const pineScale = isCompact ? 0.68 : 1;
        for (const p of PINE_SPECS) {
            const px = p.nx * width;
            const localGrow = clamp01((state.forestGrow - p.delay) / 0.55);
            drawPineTree(
                ctx,
                px,
                getHillY(px, width, height) + 6,
                p.h * pineScale,
                localGrow,
                state.snowCapsProgress,
                state.iciclesProgress,
                state.treeLightsProgress,
                state.treeStarTopper,
                p.star,
                p.seed,
                state.continuousSec,
                state.cycleVisibility,
            );
        }

        // Village Wrought-Iron Lantern Posts flanking path edges
        const leftPostX = width * (isCompact ? 0.21 : 0.205);
        const rightPostX = width * (isCompact ? 0.75 : 0.765);
        drawLanternPost(
            ctx,
            leftPostX,
            getHillY(leftPostX, width, height) + 4,
            state.lanternPostsProgress,
            state.lanternGlow,
            state.continuousSec,
            state.cycleVisibility,
        );
        drawLanternPost(
            ctx,
            rightPostX,
            getHillY(rightPostX, width, height) + 4,
            state.lanternPostsProgress,
            state.lanternGlow,
            state.continuousSec,
            state.cycleVisibility,
        );

        // Left-margin Cozy Bakery Shack (#2 built in Act 4)
        const bakeryX = width * (isCompact ? 0.18 : 0.165);
        const bakeryY = getHillY(bakeryX, width, height) + 5;
        drawWorkshopCottage(
            ctx,
            bakeryX,
            bakeryY,
            isCompact ? 0.58 : 0.76,
            state.bakeryProgress,
            state.bakeryWarmth,
            true,
            state.continuousSec,
            state.cycleVisibility,
        );

        // Right-margin Main Storybook Workshop Cottage (#1 built in Act 2 -> 4)
        const cottageX = width * (isCompact ? 0.83 : 0.88);
        const cottageY = getHillY(cottageX, width, height) + 5;
        drawWorkshopCottage(
            ctx,
            cottageX,
            cottageY,
            isCompact ? 0.68 : 0.98,
            state.cottageFrameProgress,
            state.cottageWarmth,
            false,
            state.continuousSec,
            state.cycleVisibility,
        );

        // Emit soft curling hearth smoke from warm chimneys
        if (state.cottageWarmth > 0.35 && Math.random() < 0.09) {
            const sScale = isCompact ? 0.68 : 0.98;
            this.spawnSmoke(cottageX + 26 * sScale, cottageY - 82 * sScale, true);
        }
        if (state.bakeryWarmth > 0.35 && Math.random() < 0.07) {
            const bScale = isCompact ? 0.58 : 0.76;
            this.spawnSmoke(bakeryX + 20 * bScale, bakeryY - 68 * bScale, true);
        }

        // Rolling Foreground Snowdrifts Floor
        drawForegroundSnowdrifts(ctx, this.vp);

        // ============================================================
        // LAYER 5: ARTICULATED LIVING CHARACTERS & GRAND SLEIGH FLIGHT
        // ============================================================
        const isCheering = state.cheerReaction > 0.15;

        // 5A. Snowman Artist (shifts smoothly from left bank to pond in Act 3, then back to ridge)
        const pondWalkShift = envelope(sec, 72, 82, 98, 108) * (isCompact ? 0.08 : 0.11);
        const smNx = (isCompact ? 0.095 : 0.066) + pondWalkShift;
        const smX = width * smNx;
        const smY = getHillY(smX, width, height) + 7;
        const isSmPainting = state.snowmanPaintingIntensity > 0.15;
        const smBrushAngle = isSmPainting
            ? -0.38 + Math.sin(state.continuousSec * 3.1) * 0.46
            : -0.08 + Math.sin(state.continuousSec * 1.1) * 0.08;

        const smTip = drawSnowmanArtist(
            ctx,
            smX,
            smY,
            isCompact ? 0.64 : 0.92,
            smBrushAngle,
            isSmPainting,
            isCheering,
            state.continuousSec,
            state.snowmanAlpha,
        );
        if (smTip && isSmPainting && Math.random() < 0.28) {
            this.spawnSpark(
                smTip.tipX,
                smTip.tipY,
                Math.random() > 0.45 ? '#38bdf8' : '#2dd4bf',
                8 + Math.random() * 14,
                -22 - Math.random() * 18,
                2.2,
                1.35,
            );
        }

        // 5B. Apprentice Snow-Child built beside Snowman in Act 6
        if (state.apprenticeSnowmanProgress > 0.02) {
            const appX = width * (isCompact ? 0.145 : 0.112);
            const appY = getHillY(appX, width, height) + 7;
            drawApprenticeSnowChild(
                ctx,
                appX,
                appY,
                isCompact ? 0.65 : 0.9,
                state.apprenticeSnowmanProgress,
                state.continuousSec,
                isCheering,
                state.cycleVisibility,
            );
        }

        // 5C. Twin Gingerbread Artisans (Pip builds/paints/signals; Crumb holds warm lantern)
        const gbScale = isCompact ? 0.65 : 0.9;
        const pipEntrance = easeInOutCubic(clamp01((sec - 34) / 14));
        const pipBaseNx = isCompact ? 0.72 : 0.812;
        const pipWalkOffset =
            Math.sin(state.continuousSec * 0.55) * (state.gingerbreadBuilding ? 14 : 4) -
            (1 - pipEntrance) * 40;
        const pipX = width * pipBaseNx + pipWalkOffset;
        const pipY = getHillY(pipX, width, height) + 7;
        const pipArmAngle = isCheering
            ? -1.25 + Math.sin(state.continuousSec * 6) * 0.35
            : state.skyRunwaySignal
              ? -0.9 + Math.sin(state.continuousSec * 4.6) * 0.6
              : state.gingerbreadBuilding
                ? -0.48 + Math.sin(state.continuousSec * 3.6) * 0.44
                : Math.sin(state.continuousSec * 1.3) * 0.1;

        const pipTip = drawGingerbreadArtisan(
            ctx,
            pipX,
            pipY,
            gbScale,
            pipArmAngle,
            false,
            state.gingerbreadBuilding || state.skyRunwaySignal,
            false,
            state.continuousSec,
            state.pipAlpha,
        );
        if (pipTip && (state.gingerbreadBuilding || state.skyRunwaySignal) && Math.random() < 0.25) {
            this.spawnSpark(
                pipTip.tipX,
                pipTip.tipY,
                state.skyRunwaySignal ? '#38bdf8' : Math.random() > 0.4 ? '#fbbf24' : '#f87171',
                8 + Math.random() * 14,
                -18 - Math.random() * 14,
                2.0,
                1.25,
            );
        }

        const crumbX = width * (isCompact ? 0.91 : 0.946);
        const crumbY = getHillY(crumbX, width, height) + 7;
        const crumbArm = isCheering
            ? -1.15 + Math.sin(state.continuousSec * 5.2) * 0.25
            : -0.2 + Math.sin(state.continuousSec * 1.6) * 0.14;
        drawGingerbreadArtisan(
            ctx,
            crumbX,
            crumbY,
            gbScale * 0.92,
            crumbArm,
            true,
            state.skyRunwaySignal,
            true,
            state.continuousSec,
            state.crumbAlpha,
        );

        // 5D. Crimson-Nosed Reindeer Stag (Act 5 Pond Crossing -> Act 6-7 Rest -> Act 8 Runway Signal)
        if (state.stagAlpha > 0.02) {
            // Walks from nx=0.14 -> pauses over bridge/pond (nx=0.255) -> strolls to nx=0.73 -> trots left for Act 8!
            let stagNx = 0.255;
            let stagFacingLeft = false;
            let isMoving = false;
            let headTilt = 0.05 * Math.sin(state.continuousSec * 2.2);

            if (sec < 156) {
                const t = easeInOutCubic(clamp01((sec - 144) / 12));
                stagNx = lerp(0.11, 0.255, t);
                isMoving = true;
            } else if (sec < 178) {
                // Drinks gently from pond then lifts head to gaze at Astral Stag Constellation!
                stagNx = 0.255;
                headTilt = sec < 165 ? 0.42 : -0.32 + Math.sin(state.continuousSec * 2.1) * 0.06;
                if (sec >= 165 && Math.random() < 0.14) {
                    const rx = width * stagNx;
                    const ry = getHillY(rx, width, height) + 6;
                    this.spawnSmoke(rx + 26, ry - 36, false, 10, -16);
                }
            } else if (sec < 216) {
                const t = easeInOutCubic(clamp01((sec - 178) / 38));
                stagNx = lerp(0.255, 0.72, t);
                isMoving = true;
            } else if (sec < 262) {
                stagNx = 0.72;
                stagFacingLeft = true;
                headTilt = isCheering ? -0.35 : -0.05 + Math.sin(state.continuousSec * 1.4) * 0.06;
            } else {
                const t = easeInOutCubic(clamp01((sec - 262) / 18));
                stagNx = lerp(0.72, 0.19, t);
                stagFacingLeft = t < 0.92;
                isMoving = t < 0.98;
                if (sec >= 278) {
                    stagFacingLeft = false;
                    headTilt = -0.36 + Math.sin(state.continuousSec * 3.1) * 0.08;
                }
            }

            const stagX = width * stagNx;
            const stagY = getHillY(stagX, width, height) + 6;
            const stride = isMoving ? state.continuousSec * 6.5 : 0;
            drawReindeer(
                ctx,
                stagX,
                stagY,
                isCompact ? 0.7 : 0.98,
                stride,
                headTilt,
                false,
                stagFacingLeft,
                state.stagAlpha,
            );
        }

        // 5E. Silver Arctic Fox sneaking onto right hillside in Act 6 and curling beside Cottage #1
        if (state.foxAlpha > 0.02) {
            const foxWalk = easeInOutCubic(state.foxWalkProgress);
            const foxNx = lerp(0.95, 0.85, foxWalk);
            const foxResting = state.foxWalkProgress > 0.92;
            const foxX = width * foxNx;
            const foxY = getHillY(foxX, width, height) + 6;
            drawArcticFox(
                ctx,
                foxX,
                foxY,
                isCompact ? 0.68 : 0.92,
                foxResting,
                state.continuousSec * 7.5,
                true,
                state.foxAlpha,
            );
        }

        // 5F. Scarlet Winter Cardinal fluttering near left pine trees
        if (state.cardinalAlpha > 0.02) {
            const flutter = Math.sin(state.continuousSec * 0.8) > 0.65;
            const cardBaseX = width * (isCompact ? 0.092 : 0.092);
            const cardBaseY =
                getHillY(cardBaseX, width, height) -
                (isCompact ? 68 : 96) +
                (flutter ? Math.sin(state.continuousSec * 6) * 8 : 0);
            drawCardinal(
                ctx,
                cardBaseX + (flutter ? Math.cos(state.continuousSec * 2) * 14 : 0),
                cardBaseY,
                isCompact ? 0.72 : 0.95,
                flutter,
                state.continuousSec,
                state.cardinalAlpha,
            );
        }

        // 5G. ACT 9 GRAND CLIMAX: SANTA CLAUS & 4-REINDEER TEAM MIDNIGHT FLIGHT
        if (state.sleighFlightProgress >= 0 && state.sleighFlightProgress <= 1) {
            const fp = state.sleighFlightProgress;
            const sx = -180 + (width + 380) * fp;
            const sy = height * 0.21 - Math.sin(fp * Math.PI) * (height * 0.085);
            const tilt = -Math.cos(fp * Math.PI) * 0.13;
            const sleighAlpha = Math.min(clamp01(fp * 9), clamp01((1 - fp) * 9)) * state.cycleVisibility;

            drawSantaSleighTeam(
                ctx,
                sx,
                sy,
                isCompact ? 0.64 : 0.94,
                tilt,
                state.continuousSec,
                sleighAlpha,
            );

            // Luminous Gold/Ice/Crimson Stardust Wake Behind Sleigh
            if (Math.random() < 0.85) {
                const trailColors = ['#fde047', '#38bdf8', '#f43f5e', '#ffffff'];
                this.spawnSpark(
                    sx - 34,
                    sy + 11,
                    trailColors[Math.floor(Math.random() * trailColors.length)] ?? '#fde047',
                    -24 - Math.random() * 20,
                    6 + Math.random() * 14,
                    2.3,
                    1.75,
                );
            }
        }

        // ============================================================
        // LAYER 6: SMOKE WISPS, BRUSH SPARKS & 3-DEPTH PARALLAX SNOW
        // ============================================================
        updateAndRenderSmoke(ctx, this.smoke, dt);
        updateAndRenderSparks(ctx, this.sparks, dt);
        updateAndRenderSnowfall(ctx, this.vp, this.flakes, dt, state.continuousSec);
    }
}
