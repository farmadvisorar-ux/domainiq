import { drawActiveMisfireProp, drawCrewMember } from './crew';
import { clamp01 } from './math';
import { spawnGroundMisfireExplosion, spawnShell, stepAndRenderPyro } from './pyroPhysics';
import { getPierY, renderNightBackdrop, renderWaterReflections, seedSkyline } from './scenery';
import { buildShowSchedule, MISFIRES, SHOW_DURATION_SEC } from './timeline';
import type {
    BuildingSpec,
    CrewState,
    FireworkSpark,
    GroundFountainParticle,
    MisfireEvent,
    RisingShell,
    ScheduledSalvo,
    SkyFlash,
    SkyStar,
    SmokeCloud,
    SplatStar,
    ViewportMetrics,
} from './types';

export class FireworksEngine {
    private vp: ViewportMetrics;
    private stars: SkyStar[] = [];
    private buildings: BuildingSpec[] = [];
    private shells: RisingShell[] = [];
    private sparks: FireworkSpark[] = [];
    private smoke: SmokeCloud[] = [];
    private flashes: SkyFlash[] = [];
    private fountain: GroundFountainParticle[] = [];
    private splatStars: SplatStar[] = [];

    private schedule: ScheduledSalvo[] = buildShowSchedule();
    private nextScheduleIdx = 0;
    private triggeredMisfireBooms = new Set<number>();

    private showElapsed = 0;
    private totalElapsed = 0;
    private lastPointerSparkMs = 0;

    private crew: Record<'sal' | 'fiona' | 'ricky', CrewState> = {
        sal: {
            id: 'sal',
            nx: 0.2,
            facing: 1,
            pose: 'idle',
            jumpOffsetY: 0,
            sootAmount: 0,
            dizzyTimer: 0,
            torchLit: true,
            hatOffsetY: 0,
            hatRot: 0,
        },
        fiona: {
            id: 'fiona',
            nx: 0.5,
            facing: -1,
            pose: 'idle',
            jumpOffsetY: 0,
            sootAmount: 0,
            dizzyTimer: 0,
            torchLit: false,
            hatOffsetY: 0,
            hatRot: 0,
        },
        ricky: {
            id: 'ricky',
            nx: 0.8,
            facing: -1,
            pose: 'idle',
            jumpOffsetY: 0,
            sootAmount: 0,
            dizzyTimer: 0,
            torchLit: true,
            hatOffsetY: 0,
            hatRot: 0,
        },
    };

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
    }

    onPointerMove(clientX: number, clientY: number) {
        this.vp.pointerX = clientX;
        this.vp.pointerY = clientY;
        const now = performance.now();
        if (now - this.lastPointerSparkMs > 60 && this.fountain.length < 180) {
            this.lastPointerSparkMs = now;
            this.fountain.push({
                x: clientX + (Math.random() - 0.5) * 8,
                y: clientY + (Math.random() - 0.5) * 8,
                vx: (Math.random() - 0.5) * 32,
                vy: -25 - Math.random() * 35,
                age: 0,
                life: 0.55,
                hue: Math.random() > 0.5 ? 45 : 195,
                size: 1.8,
            });
        }
    }

    private seedBackdrop() {
        const tints = ['#e0f2fe', '#fef08a', '#bae6fd', '#fbcfe8'];
        this.stars = Array.from({ length: 78 }, (_, i) => ({
            nx: Math.random(),
            ny: 0.04 + Math.random() * 0.88,
            r: 0.6 + Math.random() * 1.35,
            phase: Math.random() * Math.PI * 2,
            tint: tints[i % tints.length] ?? '#e0f2fe',
        }));
        this.buildings = seedSkyline();
    }

    stepAndRender(ctx: CanvasRenderingContext2D, rawDt: number) {
        const dt = Math.min(rawDt, 0.05);
        this.totalElapsed += dt;
        this.showElapsed += dt;

        // Seamless 3.5-minute (210s) loop reset
        if (this.showElapsed >= SHOW_DURATION_SEC) {
            this.showElapsed -= SHOW_DURATION_SEC;
            this.nextScheduleIdx = 0;
            this.triggeredMisfireBooms.clear();
        }

        // Fire scheduled aerial shells
        while (
            this.nextScheduleIdx < this.schedule.length &&
            this.schedule[this.nextScheduleIdx]!.timeSec <= this.showElapsed
        ) {
            const ev = this.schedule[this.nextScheduleIdx]!;
            spawnShell(
                this.shells,
                this.vp,
                ev.nx,
                ev.targetNy,
                ev.style,
                ev.hue,
                ev.secondaryHue,
                ev.scale ?? 1,
                ev.vx,
            );
            this.nextScheduleIdx++;
        }

        // Update crew choreography & comedic ground misfires
        const activeMisfire = this.updateCrewAndMisfires(dt);

        // Render frame
        ctx.clearRect(0, 0, this.vp.width, this.vp.height);
        renderNightBackdrop(ctx, this.vp, this.stars, this.buildings, this.flashes, this.totalElapsed);
        renderWaterReflections(ctx, this.vp, this.sparks, this.shells, this.totalElapsed);

        if (activeMisfire) {
            drawActiveMisfireProp(ctx, this.vp, activeMisfire, this.showElapsed - activeMisfire.startSec);
        }

        drawCrewMember(ctx, this.vp, this.crew.sal, this.totalElapsed);
        drawCrewMember(ctx, this.vp, this.crew.fiona, this.totalElapsed);
        drawCrewMember(ctx, this.vp, this.crew.ricky, this.totalElapsed);

        stepAndRenderPyro(
            ctx,
            dt,
            this.vp,
            this.shells,
            this.sparks,
            this.smoke,
            this.flashes,
            this.fountain,
            this.splatStars,
        );
    }

    private updateCrewAndMisfires(dt: number): MisfireEvent | null {
        const t = this.showElapsed;
        const pierY = getPierY(this.vp.height);

        // Decay soot & dizzy state naturally
        for (const c of Object.values(this.crew)) {
            c.sootAmount = Math.max(0, c.sootAmount - dt * 0.055);
            c.dizzyTimer = Math.max(0, c.dizzyTimer - dt);
            c.jumpOffsetY = 0;
            c.hatOffsetY = 0;
            c.hatRot = 0;
        }

        // Check if a misfire event is currently active
        const active = MISFIRES.find((m) => t >= m.startSec && t <= m.startSec + m.durationSec) ?? null;

        // Default choreography when not in a misfire
        if (!active) {
            const upcoming = this.schedule[this.nextScheduleIdx];
            const salTarget = 0.2 + Math.sin(t * 0.25) * 0.04;
            const rickyTarget = 0.8 + Math.cos(t * 0.28) * 0.04;

            this.moveCrewToward(this.crew.sal, salTarget, dt, 0.06);
            this.moveCrewToward(this.crew.ricky, rickyTarget, dt, 0.07);
            this.moveCrewToward(this.crew.fiona, 0.5, dt, 0.04);

            this.crew.fiona.pose = t > 165 ? 'celebrate' : t > 198 ? 'celebrate' : 'idle';
            this.crew.sal.pose =
                upcoming && upcoming.timeSec - t < 0.7 && upcoming.nx < 0.4
                    ? 'lightFuse'
                    : t > 165 && t < 198
                      ? 'celebrate'
                      : Math.abs(this.crew.sal.nx - salTarget) > 0.01
                        ? 'walk'
                        : 'idle';
            this.crew.ricky.pose =
                upcoming && upcoming.timeSec - t < 0.7 && upcoming.nx > 0.6
                    ? 'lightFuse'
                    : t > 165 && t < 198
                      ? 'celebrate'
                      : Math.abs(this.crew.ricky.nx - rickyTarget) > 0.01
                        ? 'walk'
                        : 'idle';
            return null;
        }

        // Active misfire timeline!
        const local = t - active.startSec;
        const boomAt = active.type === 'finalePlunger' ? 3.4 : 2.6;
        const isAffected = (id: 'sal' | 'fiona' | 'ricky') =>
            active.victim === 'all' ||
            active.victim === id ||
            (active.victim === 'both' && (id === 'sal' || id === 'ricky'));

        // Trigger the ground explosion once at boomAt
        if (local >= boomAt && !this.triggeredMisfireBooms.has(active.id)) {
            this.triggeredMisfireBooms.add(active.id);
            const boomX = active.nx * this.vp.width;
            spawnGroundMisfireExplosion(
                this.fountain,
                this.splatStars,
                this.smoke,
                this.flashes,
                boomX,
                pierY,
                (active.id * 75) % 360,
                active.type === 'finalePlunger' ? 1.4 : 1.05,
            );
            for (const id of ['sal', 'fiona', 'ricky'] as const) {
                if (isAffected(id)) {
                    this.crew[id].sootAmount = 1;
                    this.crew[id].dizzyTimer = 4.6;
                }
            }
        }

        // Animate victims & bystanders during the misfire
        for (const id of ['sal', 'fiona', 'ricky'] as const) {
            const c = this.crew[id];
            if (isAffected(id)) {
                const targetNx =
                    active.victim === 'both'
                        ? id === 'sal'
                            ? active.nx - 0.025
                            : active.nx + 0.025
                        : active.victim === 'all'
                          ? id === 'sal'
                              ? active.nx - 0.04
                              : id === 'ricky'
                                ? active.nx + 0.04
                                : active.nx
                          : active.nx;

                if (local < boomAt - 0.45) {
                    this.moveCrewToward(c, targetNx, dt, 0.14);
                    c.pose = 'lightFuse';
                } else if (local < boomAt) {
                    c.pose = active.type === 'crookedSpinner' || active.type === 'rollingWheel' ? 'runPanic' : 'duck';
                } else if (local < boomAt + 1.15) {
                    // Comical upward launch arc & flying hard hat!
                    const airT = clamp01((local - boomAt) / 1.15);
                    const arc = Math.sin(airT * Math.PI);
                    c.jumpOffsetY = arc * 44;
                    c.hatOffsetY = arc * 22;
                    c.hatRot = arc * 1.4;
                    c.pose = 'launched';
                } else {
                    c.pose = 'dizzy';
                }
            } else {
                // Non-victims watch & facepalm or duck
                c.facing = active.nx > c.nx ? 1 : -1;
                c.pose = local >= boomAt && local < boomAt + 1.0 ? 'duck' : local >= boomAt + 1.0 ? 'facepalm' : 'idle';
            }
        }

        return active;
    }

    private moveCrewToward(crew: CrewState, targetNx: number, dt: number, speed: number) {
        const diff = targetNx - crew.nx;
        if (Math.abs(diff) < 0.002) return;
        crew.facing = diff > 0 ? 1 : -1;
        const step = Math.sign(diff) * Math.min(Math.abs(diff), speed * dt);
        crew.nx += step;
    }
}
