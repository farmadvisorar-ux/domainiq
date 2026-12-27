export type ShellStyle =
    | 'peony'
    | 'chrysanthemum'
    | 'willow'
    | 'palm'
    | 'crossette'
    | 'ring'
    | 'doubleRing'
    | 'strobe'
    | 'kamuro'
    | 'heart';

export interface ViewportMetrics {
    width: number;
    height: number;
    isCompact: boolean;
    pointerX: number;
    pointerY: number;
}

export interface SkyStar {
    nx: number;
    ny: number;
    r: number;
    phase: number;
    tint: string;
}

export interface BuildingSpec {
    nx: number;
    nw: number;
    nh: number;
    windowsSeed: number;
    hasSpire: boolean;
}

export interface RisingShell {
    x: number;
    y: number;
    vx: number;
    vy: number;
    targetY: number;
    age: number;
    fuseTime: number;
    style: ShellStyle;
    hue: number;
    secondaryHue: number;
    scale: number;
    trail: Array<{ x: number; y: number }>;
    isMini?: boolean;
}

export interface FireworkSpark {
    x: number;
    y: number;
    vx: number;
    vy: number;
    px: number;
    py: number;
    trail: Array<{ x: number; y: number }>;
    age: number;
    life: number;
    size: number;
    hue: number;
    saturation: number;
    lightness: number;
    drag: number;
    gravity: number;
    strobeFreq: number;
    crackle: boolean;
    canSplit: boolean;
    hasSplit: boolean;
    goldFade: boolean;
    alphaScale: number;
}

export interface SmokeCloud {
    x: number;
    y: number;
    vx: number;
    vy: number;
    r: number;
    maxR: number;
    age: number;
    life: number;
    alpha: number;
    tint: string;
}

export interface SkyFlash {
    x: number;
    y: number;
    radius: number;
    hue: number;
    alpha: number;
    age: number;
    life: number;
}

export interface GroundFountainParticle {
    x: number;
    y: number;
    vx: number;
    vy: number;
    age: number;
    life: number;
    hue: number;
    size: number;
}

export interface SplatStar {
    x: number;
    y: number;
    vx: number;
    vy: number;
    age: number;
    life: number;
    hue: number;
    char: string;
}

export type CrewId = 'sal' | 'fiona' | 'ricky';

export type CrewPose =
    | 'idle'
    | 'walk'
    | 'lightFuse'
    | 'duck'
    | 'celebrate'
    | 'launched'
    | 'dizzy'
    | 'facepalm'
    | 'runPanic';

export interface CrewState {
    id: CrewId;
    nx: number;
    facing: 1 | -1;
    pose: CrewPose;
    jumpOffsetY: number;
    sootAmount: number; // 0..1
    dizzyTimer: number;
    torchLit: boolean;
    hatOffsetY: number;
    hatRot: number;
}

export interface MisfireEvent {
    id: number;
    startSec: number;
    durationSec: number;
    victim: CrewId | 'both' | 'all';
    type: 'crookedSpinner' | 'backfireCandle' | 'sharedCrate' | 'rollingWheel' | 'dudSeat' | 'finalePlunger';
    nx: number;
}

export interface ScheduledSalvo {
    timeSec: number;
    nx: number;
    vx?: number;
    targetNy: number;
    style: ShellStyle;
    hue?: number;
    secondaryHue?: number;
    scale?: number;
}
