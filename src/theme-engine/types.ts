export interface ViewportMetrics {
    width: number;
    height: number;
    isCompact: boolean;
    pointerX: number;
    pointerY: number;
}

export interface Star {
    nx: number;
    ny: number;
    r: number;
    phase: number;
    tint: 'ice' | 'gold' | 'mint';
}

export interface Flake {
    x: number;
    y: number;
    r: number;
    speedY: number;
    speedX: number;
    phase: number;
    depth: 0 | 1 | 2;
    opacity: number;
    isCrystal: boolean;
    rot: number;
    rotSpeed: number;
}

export interface PaintSpark {
    x: number;
    y: number;
    vx: number;
    vy: number;
    radius: number;
    color: string;
    life: number;
    maxLife: number;
}

export interface SmokePuff {
    x: number;
    y: number;
    vx: number;
    vy: number;
    r: number;
    alpha: number;
    life: number;
    maxLife: number;
    warm: boolean;
}

export interface SkyLantern {
    x: number;
    y: number;
    vx: number;
    vy: number;
    scale: number;
    swayPhase: number;
    life: number;
    maxLife: number;
}

export interface ShootingStar {
    x: number;
    y: number;
    vx: number;
    vy: number;
    length: number;
    life: number;
    maxLife: number;
}

export type VeilSceneId =
    | 'iceCathedral'
    | 'clockworkBelfry'
    | 'celestialShip'
    | 'nutcrackerParade'
    | 'astralStag'
    | 'whisperingWaterfall'
    | 'northPolePanorama'
    | 'flightBlueprint'
    | 'sleepingTowns'
    | 'frostMandala';

export interface VeilWeights {
    iceCathedral: number;
    clockworkBelfry: number;
    celestialShip: number;
    nutcrackerParade: number;
    astralStag: number;
    whisperingWaterfall: number;
    northPolePanorama: number;
    flightBlueprint: number;
    sleepingTowns: number;
    frostMandala: number;
}

export interface StoryFrameState {
    /** Seconds elapsed inside current 360-second story cycle [0 .. 360). */
    sec: number;
    /** Total continuous elapsed seconds (never wraps, smooth phase oscillation). */
    continuousSec: number;
    /** Current act index 1..10. */
    act: number;
    /** Global mist crossfade multiplier near cycle boundary [354..360..4]. */
    cycleVisibility: number;

    // Atmosphere & Sky
    auroraIntensity: number;
    auroraRunwayBoost: number;
    moonGlow: number;
    constellationAlpha: number;

    // Foreground Built World Progress [0..1]
    forestGrow: number;
    snowCapsProgress: number;
    iciclesProgress: number;
    treeLightsProgress: number;
    treeStarTopper: number;
    pondIceProgress: number;
    stoneBridgeProgress: number;
    lanternPostsProgress: number;
    lanternGlow: number;
    cottageFrameProgress: number;
    cottageWarmth: number;
    bakeryProgress: number;
    bakeryWarmth: number;

    // Characters Presence & Activity
    snowmanAlpha: number;
    snowmanPaintingIntensity: number;
    apprenticeSnowmanProgress: number;
    pipAlpha: number;
    crumbAlpha: number;
    gingerbreadBuilding: boolean;
    lanternFestivalActive: boolean;
    skyRunwaySignal: boolean;

    /** Solo wandering crimson-nosed stag [0..1] progress across timeline, -1 when absent. */
    stagAlpha: number;
    stagWalkProgress: number;
    /** Fox visibility & resting state near cottage. */
    foxAlpha: number;
    foxWalkProgress: number;
    /** Cardinal flight & perch progress. */
    cardinalAlpha: number;

    /** Act 9 Grand Finale Sleigh flight progress [0..1], or -1 when offscreen. */
    sleighFlightProgress: number;
    cheerReaction: number;

    /** Translucent low-contrast upper sky veil scene opacity multipliers. */
    veils: VeilWeights;
}
