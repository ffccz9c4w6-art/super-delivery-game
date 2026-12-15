(() => {
  "use strict";
  const __cache = {};
  const __modules = {
    "phaser": (exports, module) => { module.exports = globalThis.Phaser; },
    "src/types.ts": (exports, module, __require) => {


//# sourceURL=src/types.ts


    },
    "src/platform.ts": (exports, module, __require) => {
const memoryFallback = new Map();
async function saveValue(key, value) {
    try {
        if (window.pillowfort?.storage?.set) {
            await window.pillowfort.storage.set(key, value);
            return;
        }
        window.localStorage.setItem(key, value);
    } catch  {
        memoryFallback.set(key, value);
    }
}
async function loadValue(key) {
    try {
        if (window.pillowfort?.storage?.get) {
            const res = await Promise.race([
                Promise.resolve(window.pillowfort.storage.get(key)),
                new Promise((resolve)=>setTimeout(()=>resolve(null), 400))
            ]);
            return res ?? null;
        }
        return window.localStorage.getItem(key);
    } catch  {
        return memoryFallback.get(key) ?? null;
    }
}
function vibrate(ms) {
    try {
        if (typeof navigator !== 'undefined' && typeof navigator.vibrate === 'function') {
            navigator.vibrate(ms);
        }
    } catch  {}
}


//# sourceURL=src/platform.ts

    exports.saveValue = saveValue;
    exports.loadValue = loadValue;
    exports.vibrate = vibrate;
    },
    "src/stateBridge.ts": (exports, module, __require) => {
const {GameScreen, GameStateSnapshot} = __require("src/types.ts");
const sharedGameState = {
    screen: 'title',
    levelName: '青青草地',
    score: 0,
    lives: 3,
    elapsedSeconds: 0,
    muted: false,
    player: {
        x: 0,
        y: 0,
        vx: 0,
        vy: 0,
        onGround: true,
        hasDoubleJump: false,
        hp: 3,
        maxHp: 3
    },
    boss: {
        active: false,
        phase: 'waiting',
        hp: 3,
        maxHp: 3,
        x: 0,
        y: 0
    }
};
function setGlobalScreen(screen) {
    sharedGameState.screen = screen;
}
function updateGlobalState(partial) {
    Object.assign(sharedGameState, partial);
}


//# sourceURL=src/stateBridge.ts

    exports.setGlobalScreen = setGlobalScreen;
    exports.updateGlobalState = updateGlobalState;
    exports.sharedGameState = sharedGameState;
    },
    "src/audio.ts": (exports, module, __require) => {
class SoundManager {
    ctx = null;
    bgm = null;
    muted = false;
    unlocked = false;
    bgmPlaying = false;
    isMuted() {
        return this.muted;
    }
    unlock() {
        if (!this.ctx) {
            const AudioCtx = window.AudioContext || window.webkitAudioContext;
            if (AudioCtx) {
                try {
                    this.ctx = new AudioCtx();
                } catch  {
                    this.ctx = null;
                }
            }
        }
        if (this.ctx && this.ctx.state === 'suspended') {
            this.ctx.resume().catch(()=>{});
        }
        if (!this.bgm) {
            try {
                const audio = new Audio('assets/audio/bgm_meadow.mp3');
                audio.loop = true;
                audio.volume = 0.34;
                audio.preload = 'auto';
                this.bgm = audio;
            } catch  {
                this.bgm = null;
            }
        }
        this.unlocked = true;
        if (!this.muted && !this.bgmPlaying) {
            this.startBgm();
        }
    }
    startBgm(rate = 1.0) {
        if (!this.bgm || this.muted || !this.unlocked) return;
        try {
            this.bgm.playbackRate = rate;
            if (this.bgm.paused) {
                const p = this.bgm.play();
                if (p && typeof p.catch === 'function') {
                    p.catch(()=>{});
                }
            }
            this.bgmPlaying = true;
        } catch  {}
    }
    setBgmTempo(rate) {
        if (this.bgm) {
            try {
                this.bgm.playbackRate = rate;
            } catch  {}
        }
    }
    toggleMute() {
        this.muted = !this.muted;
        if (this.bgm) {
            if (this.muted) {
                this.bgm.pause();
                this.bgmPlaying = false;
            } else if (this.unlocked) {
                this.startBgm(this.bgm.playbackRate || 1.0);
            }
        }
        return this.muted;
    }
    playTone(freqStart, freqEnd, duration, type = 'triangle', gainPeak = 0.16, delay = 0) {
        if (this.muted || !this.ctx) return;
        try {
            const now = this.ctx.currentTime + delay;
            const osc = this.ctx.createOscillator();
            const gain = this.ctx.createGain();
            osc.type = type;
            osc.frequency.setValueAtTime(freqStart, now);
            if (freqEnd !== freqStart) {
                osc.frequency.exponentialRampToValueAtTime(Math.max(20, freqEnd), now + duration);
            }
            gain.gain.setValueAtTime(0.0001, now);
            gain.gain.linearRampToValueAtTime(gainPeak, now + 0.015);
            gain.gain.exponentialRampToValueAtTime(0.0001, now + duration);
            osc.connect(gain);
            gain.connect(this.ctx.destination);
            osc.start(now);
            osc.stop(now + duration + 0.02);
        } catch  {}
    }
    playNoise(duration, gainPeak = 0.14, delay = 0, lowpassHz = 900) {
        if (this.muted || !this.ctx) return;
        try {
            const now = this.ctx.currentTime + delay;
            const sampleCount = Math.max(1, Math.floor(this.ctx.sampleRate * duration));
            const buffer = this.ctx.createBuffer(1, sampleCount, this.ctx.sampleRate);
            const data = buffer.getChannelData(0);
            for(let i = 0; i < sampleCount; i++){
                data[i] = (Math.random() * 2 - 1) * Math.exp(-i / (sampleCount * 0.45));
            }
            const src = this.ctx.createBufferSource();
            src.buffer = buffer;
            const filter = this.ctx.createBiquadFilter();
            filter.type = 'lowpass';
            filter.frequency.setValueAtTime(lowpassHz, now);
            const gain = this.ctx.createGain();
            gain.gain.setValueAtTime(gainPeak, now);
            gain.gain.exponentialRampToValueAtTime(0.0001, now + duration);
            src.connect(filter);
            filter.connect(gain);
            gain.connect(this.ctx.destination);
            src.start(now);
        } catch  {}
    }
    playClick() {
        this.unlock();
        this.playTone(540, 760, 0.07, 'sine', 0.12);
    }
    playJump() {
        this.unlock();
        this.playTone(300, 620, 0.14, 'triangle', 0.16);
        this.playTone(450, 740, 0.10, 'sine', 0.08, 0.02);
    }
    playDoubleJump() {
        this.unlock();
        this.playTone(460, 1080, 0.17, 'sine', 0.17);
        this.playTone(720, 1480, 0.16, 'triangle', 0.13, 0.035);
        this.playTone(980, 1760, 0.11, 'sine', 0.07, 0.06);
        this.playNoise(0.14, 0.085, 0, 2800);
    }
    playWindFruit() {
        this.unlock();
        this.playTone(392, 1318.5, 0.18, 'sine', 0.16, 0);
        this.playNoise(0.22, 0.08, 0, 3200);
        const notes = [
            523.25,
            659.25,
            783.99,
            987.77,
            1046.5,
            1318.5,
            1567.98
        ];
        notes.forEach((n, idx)=>{
            const t = 0.04 + idx * 0.055;
            const dur = idx === notes.length - 1 ? 0.42 : 0.20;
            this.playTone(n, n * 1.03, dur, 'triangle', 0.16, t);
            this.playTone(n * 2, n * 2.02, dur * 0.75, 'sine', 0.075, t + 0.01);
        });
    }
    playEnemyStomp() {
        this.unlock();
        this.playTone(280, 740, 0.12, 'triangle', 0.18, 0);
        this.playTone(520, 960, 0.10, 'sine', 0.10, 0.03);
    }
    playCheckpoint() {
        this.unlock();
        this.playTone(587.33, 587.33, 0.12, 'triangle', 0.13, 0);
        this.playTone(880, 880, 0.22, 'triangle', 0.15, 0.10);
    }
    playBossRoll() {
        this.unlock();
        this.playTone(150, 95, 0.26, 'sawtooth', 0.09, 0);
        this.playNoise(0.24, 0.10, 0, 520);
    }
    playBossCrash() {
        this.unlock();
        this.playTone(130, 42, 0.28, 'square', 0.18, 0);
        this.playNoise(0.28, 0.20, 0, 650);
        this.playTone(980, 1280, 0.12, 'sine', 0.09, 0.16);
        this.playTone(1180, 860, 0.12, 'sine', 0.09, 0.28);
    }
    playBossHit() {
        this.unlock();
        this.playTone(240, 680, 0.14, 'triangle', 0.20, 0);
        this.playTone(520, 920, 0.16, 'sine', 0.14, 0.05);
        this.playNoise(0.10, 0.12, 0, 1400);
    }
    playHurt() {
        this.unlock();
        this.playTone(340, 140, 0.22, 'sawtooth', 0.14, 0);
        this.playTone(220, 110, 0.18, 'square', 0.09, 0.05);
    }
    playVictory() {
        this.unlock();
        const melody = [
            {
                f: 523.25,
                t: 0.00,
                d: 0.14
            },
            {
                f: 659.25,
                t: 0.13,
                d: 0.14
            },
            {
                f: 783.99,
                t: 0.26,
                d: 0.14
            },
            {
                f: 1046.5,
                t: 0.40,
                d: 0.34
            },
            {
                f: 783.99,
                t: 0.72,
                d: 0.14
            },
            {
                f: 1046.5,
                t: 0.86,
                d: 0.50
            }
        ];
        melody.forEach((m)=>{
            this.playTone(m.f, m.f, m.d, 'triangle', 0.17, m.t);
            this.playTone(m.f * 0.5, m.f * 0.5, m.d, 'sine', 0.08, m.t);
        });
    }
}
const soundManager = new SoundManager();


//# sourceURL=src/audio.ts

    exports.soundManager = soundManager;
    },
    "src/levelData.ts": (exports, module, __require) => {
const {CheckpointDef, MovingPlatformDef, PatrolEnemyDef, PlatformDef, PropDef} = __require("src/types.ts");
const WORLD_WIDTH = 12500;
const WORLD_HEIGHT = 820;
const DEATH_Y = 790;
const HERO_START = {
    x: 180,
    y: 580
};
const GIRLFRIEND_CUTSCENE_START = {
    x: 355,
    y: 580
};
const WIND_FRUIT_POS = {
    x: 5110,
    y: 425
};
const WIND_FRUIT_RESPAWN = {
    x: 4930,
    y: 524
};
const PRE_BOSS_RESPAWN = {
    x: 11310,
    y: 549
};
const BOSS_ARENA = {
    triggerX: 11535,
    leftWallX: 11445,
    rightWallX: 12390,
    floorY: 580,
    bossSpawnX: 12150,
    girlfriendBalconyX: 12330,
    girlfriendBalconyY: 430
};
const LEVEL_PLATFORMS = [
    {
        x: 0,
        y: 580,
        width: 817,
        height: 260
    },
    {
        x: 802,
        y: 512,
        width: 76,
        height: 46
    },
    {
        x: 863,
        y: 575,
        width: 447,
        height: 265
    },
    {
        x: 1390,
        y: 505,
        width: 230,
        height: 335
    },
    {
        x: 1735,
        y: 560,
        width: 480,
        height: 280
    },
    {
        x: 1860,
        y: 455,
        width: 175,
        height: 42
    },
    {
        x: 2325,
        y: 530,
        width: 320,
        height: 310
    },
    {
        x: 2770,
        y: 490,
        width: 110,
        height: 44
    },
    {
        x: 2995,
        y: 450,
        width: 115,
        height: 44
    },
    {
        x: 3220,
        y: 510,
        width: 410,
        height: 330
    },
    {
        x: 4150,
        y: 535,
        width: 320,
        height: 305
    },
    {
        x: 4580,
        y: 495,
        width: 120,
        height: 44
    },
    {
        x: 4800,
        y: 540,
        width: 520,
        height: 300
    },
    {
        x: 5600,
        y: 505,
        width: 340,
        height: 335
    },
    {
        x: 6040,
        y: 365,
        width: 240,
        height: 46
    },
    {
        x: 6390,
        y: 300,
        width: 260,
        height: 46
    },
    {
        x: 6910,
        y: 495,
        width: 470,
        height: 345
    },
    {
        x: 7490,
        y: 410,
        width: 120,
        height: 44
    },
    {
        x: 7850,
        y: 525,
        width: 360,
        height: 315
    },
    {
        x: 8610,
        y: 370,
        width: 290,
        height: 46
    },
    {
        x: 9170,
        y: 465,
        width: 450,
        height: 375
    },
    {
        x: 9320,
        y: 350,
        width: 165,
        height: 42
    },
    {
        x: 9875,
        y: 430,
        width: 105,
        height: 44
    },
    {
        x: 10580,
        y: 515,
        width: 420,
        height: 325
    },
    {
        x: 11180,
        y: 565,
        width: 280,
        height: 275
    },
    {
        x: 11425,
        y: 580,
        width: 1075,
        height: 260
    },
    {
        x: 12250,
        y: 430,
        width: 175,
        height: 36
    }
];
const LEVEL_MOVING_PLATFORMS = [
    {
        id: 'mp_canyon_1',
        x: 3885,
        y: 495,
        width: 140,
        height: 40,
        axis: 'x',
        range: 145,
        speed: 1.35,
        phase: 0
    },
    {
        id: 'mp_lift_1',
        x: 8410,
        y: 445,
        width: 130,
        height: 40,
        axis: 'y',
        range: 95,
        speed: 1.65,
        phase: 0.5
    },
    {
        id: 'mp_canyon_2',
        x: 10250,
        y: 455,
        width: 136,
        height: 40,
        axis: 'x',
        range: 130,
        speed: 1.55,
        phase: 1.2
    }
];
const LEVEL_ENEMIES = [
    {
        id: 'patrol_1',
        x: 2010,
        y: 560,
        minX: 1810,
        maxX: 2150,
        speed: 95
    },
    {
        id: 'patrol_2',
        x: 3440,
        y: 510,
        minX: 3270,
        maxX: 3575,
        speed: 110
    },
    {
        id: 'patrol_3',
        x: 7160,
        y: 495,
        minX: 6965,
        maxX: 7325,
        speed: 120
    },
    {
        id: 'patrol_4',
        x: 9410,
        y: 465,
        minX: 9225,
        maxX: 9565,
        speed: 125
    },
    {
        id: 'patrol_5',
        x: 10810,
        y: 515,
        minX: 10635,
        maxX: 10945,
        speed: 130
    }
];
const LEVEL_CHECKPOINTS = [
    {
        id: 'cp_meadow_mid',
        x: 2440,
        y: 530
    },
    {
        id: 'cp_wind_fruit',
        x: 4900,
        y: 540
    },
    {
        id: 'cp_sky_end',
        x: 7970,
        y: 525
    },
    {
        id: 'cp_pre_boss',
        x: 11310,
        y: 565
    }
];
const LEVEL_PROPS = [
    {
        x: 95,
        y: 580,
        frame: 2,
        scale: 0.26
    },
    {
        x: 265,
        y: 580,
        frame: 1,
        scale: 0.22
    },
    {
        x: 485,
        y: 580,
        frame: 1,
        scale: 0.20,
        flipX: true
    },
    {
        x: 690,
        y: 580,
        frame: 0,
        scale: 0.26
    },
    {
        x: 985,
        y: 575,
        frame: 2,
        scale: 0.25
    },
    {
        x: 1185,
        y: 575,
        frame: 1,
        scale: 0.21
    },
    {
        x: 1505,
        y: 505,
        frame: 1,
        scale: 0.19
    },
    {
        x: 1790,
        y: 560,
        frame: 2,
        scale: 0.26
    },
    {
        x: 2145,
        y: 560,
        frame: 0,
        scale: 0.25
    },
    {
        x: 2565,
        y: 530,
        frame: 1,
        scale: 0.21
    },
    {
        x: 3285,
        y: 510,
        frame: 2,
        scale: 0.24
    },
    {
        x: 3565,
        y: 510,
        frame: 0,
        scale: 0.24
    },
    {
        x: 4235,
        y: 535,
        frame: 2,
        scale: 0.25
    },
    {
        x: 4395,
        y: 535,
        frame: 1,
        scale: 0.21,
        flipX: true
    },
    {
        x: 4990,
        y: 540,
        frame: 1,
        scale: 0.22
    },
    {
        x: 5235,
        y: 540,
        frame: 0,
        scale: 0.26
    },
    {
        x: 5690,
        y: 505,
        frame: 2,
        scale: 0.25
    },
    {
        x: 5850,
        y: 505,
        frame: 1,
        scale: 0.21
    },
    {
        x: 6160,
        y: 365,
        frame: 1,
        scale: 0.18
    },
    {
        x: 6530,
        y: 300,
        frame: 0,
        scale: 0.23
    },
    {
        x: 6985,
        y: 495,
        frame: 2,
        scale: 0.25
    },
    {
        x: 7295,
        y: 495,
        frame: 1,
        scale: 0.21,
        flipX: true
    },
    {
        x: 8115,
        y: 525,
        frame: 0,
        scale: 0.25
    },
    {
        x: 8745,
        y: 370,
        frame: 1,
        scale: 0.19
    },
    {
        x: 9245,
        y: 465,
        frame: 2,
        scale: 0.24
    },
    {
        x: 9545,
        y: 465,
        frame: 0,
        scale: 0.24
    },
    {
        x: 10665,
        y: 515,
        frame: 2,
        scale: 0.25
    },
    {
        x: 10915,
        y: 515,
        frame: 1,
        scale: 0.21
    },
    {
        x: 11395,
        y: 565,
        frame: 0,
        scale: 0.26
    },
    {
        x: 11560,
        y: 580,
        frame: 2,
        scale: 0.24
    },
    {
        x: 11900,
        y: 580,
        frame: 1,
        scale: 0.20
    },
    {
        x: 12220,
        y: 580,
        frame: 2,
        scale: 0.24
    }
];


//# sourceURL=src/levelData.ts

    exports.WORLD_WIDTH = WORLD_WIDTH;
    exports.WORLD_HEIGHT = WORLD_HEIGHT;
    exports.DEATH_Y = DEATH_Y;
    exports.HERO_START = HERO_START;
    exports.GIRLFRIEND_CUTSCENE_START = GIRLFRIEND_CUTSCENE_START;
    exports.WIND_FRUIT_POS = WIND_FRUIT_POS;
    exports.WIND_FRUIT_RESPAWN = WIND_FRUIT_RESPAWN;
    exports.PRE_BOSS_RESPAWN = PRE_BOSS_RESPAWN;
    exports.BOSS_ARENA = BOSS_ARENA;
    exports.LEVEL_PLATFORMS = LEVEL_PLATFORMS;
    exports.LEVEL_MOVING_PLATFORMS = LEVEL_MOVING_PLATFORMS;
    exports.LEVEL_ENEMIES = LEVEL_ENEMIES;
    exports.LEVEL_CHECKPOINTS = LEVEL_CHECKPOINTS;
    exports.LEVEL_PROPS = LEVEL_PROPS;
    },
    "src/scenes/BootScene.ts": (exports, module, __require) => {
const Phaser = __require("phaser");
class BootScene extends Phaser.Scene {
    constructor(){
        super({
            key: 'BootScene'
        });
    }
    preload() {
        const { width, height } = this.scale;
        this.cameras.main.setBackgroundColor('#58c4ff');
        const titleText = this.add.text(width / 2, height / 2 - 48, '超级外卖员', {
            fontFamily: '"PingFang SC", "Microsoft YaHei", "Noto Sans CJK SC", sans-serif',
            fontSize: '36px',
            fontStyle: 'bold',
            color: '#ffffff',
            stroke: '#6b3410',
            strokeThickness: 7
        }).setOrigin(0.5);
        const barBg = this.add.graphics();
        barBg.fillStyle(0xffffff, 0.35);
        barBg.fillRoundedRect(width / 2 - 140, height / 2 + 8, 280, 22, 11);
        barBg.lineStyle(3, 0x6b3410, 1);
        barBg.strokeRoundedRect(width / 2 - 140, height / 2 + 8, 280, 22, 11);
        const barFill = this.add.graphics();
        const loadingText = this.add.text(width / 2, height / 2 + 48, '正在准备青青草地...', {
            fontFamily: '"PingFang SC", "Microsoft YaHei", "Noto Sans CJK SC", sans-serif',
            fontSize: '18px',
            fontStyle: 'bold',
            color: '#fff8dc',
            stroke: '#6b3410',
            strokeThickness: 4
        }).setOrigin(0.5);
        this.load.on('progress', (val)=>{
            barFill.clear();
            barFill.fillStyle(0xff7b29, 1);
            barFill.fillRoundedRect(width / 2 - 136, height / 2 + 12, Math.max(12, 272 * val), 14, 7);
        });
        this.load.on('complete', ()=>{
            titleText.destroy();
            barBg.destroy();
            barFill.destroy();
            loadingText.destroy();
        });
        this.load.image('sky_bg', 'assets/backgrounds/sky_bg.png');
        this.load.image('hills_mid', 'assets/backgrounds/hills_mid.png');
        this.load.image('grass_tile', 'assets/sprites/grass_tile.png');
        this.load.image('hero', 'assets/sprites/hero.png');
        this.load.image('girlfriend', 'assets/sprites/girlfriend.png');
        this.load.image('boss', 'assets/sprites/boss.png');
        this.load.image('boss_roll', 'assets/sprites/boss_roll.png');
        this.load.image('boss_dizzy', 'assets/sprites/boss_dizzy.png');
        this.load.image('wind_fruit', 'assets/sprites/wind_fruit.png');
        this.load.spritesheet('props', 'assets/sprites/props_4x1.png', {
            frameWidth: 512,
            frameHeight: 512
        });
        this.load.spritesheet('hero_run', 'assets/sprites/hero_run_8x4.png', {
            frameWidth: 256,
            frameHeight: 256
        });
        this.load.spritesheet('hero_jump', 'assets/sprites/hero_jump_8x4.png', {
            frameWidth: 512,
            frameHeight: 512
        });
        this.load.spritesheet('boss_walk', 'assets/sprites/boss_walk_8x4.png', {
            frameWidth: 512,
            frameHeight: 512
        });
        this.load.spritesheet('girlfriend_cheer', 'assets/sprites/girlfriend_cheer_8x4.png', {
            frameWidth: 256,
            frameHeight: 256
        });
    }
    create() {
        this.createParticleTextures();
        this.createAnimations();
        this.scene.start('TitleScene');
    }
    createParticleTextures() {
        if (!this.textures.exists('p_circle')) {
            const g = this.make.graphics({
                x: 0,
                y: 0
            }, false);
            g.fillStyle(0xffffff, 1);
            g.fillCircle(12, 12, 11);
            g.generateTexture('p_circle', 24, 24);
            g.destroy();
        }
        if (!this.textures.exists('p_star')) {
            const g = this.make.graphics({
                x: 0,
                y: 0
            }, false);
            g.fillStyle(0xffe042, 1);
            g.lineStyle(2, 0x8a4b08, 1);
            const pts = [];
            for(let i = 0; i < 10; i++){
                const r = i % 2 === 0 ? 13 : 6;
                const a = i * Math.PI / 5 - Math.PI / 2;
                pts.push({
                    x: 16 + Math.cos(a) * r,
                    y: 16 + Math.sin(a) * r
                });
            }
            g.beginPath();
            g.moveTo(pts[0].x, pts[0].y);
            for(let i = 1; i < pts.length; i++)g.lineTo(pts[i].x, pts[i].y);
            g.closePath();
            g.fillPath();
            g.strokePath();
            g.generateTexture('p_star', 32, 32);
            g.destroy();
        }
        if (!this.textures.exists('p_heart')) {
            const g = this.make.graphics({
                x: 0,
                y: 0
            }, false);
            g.fillStyle(0xff4d79, 1);
            g.lineStyle(2, 0x7a1230, 1);
            g.fillCircle(11, 11, 7);
            g.fillCircle(21, 11, 7);
            g.fillTriangle(4, 13, 28, 13, 16, 28);
            g.generateTexture('p_heart', 32, 32);
            g.destroy();
        }
        if (!this.textures.exists('p_confetti')) {
            const g = this.make.graphics({
                x: 0,
                y: 0
            }, false);
            g.fillStyle(0xffffff, 1);
            g.fillRoundedRect(2, 4, 14, 8, 2);
            g.generateTexture('p_confetti', 18, 16);
            g.destroy();
        }
    }
    createAnimations() {
        if (!this.anims.exists('hero_run_anim')) {
            this.anims.create({
                key: 'hero_run_anim',
                frames: this.anims.generateFrameNumbers('hero_run', {
                    start: 4,
                    end: 15
                }),
                frameRate: 14,
                repeat: -1
            });
        }
        if (!this.anims.exists('hero_jump_up')) {
            this.anims.create({
                key: 'hero_jump_up',
                frames: this.anims.generateFrameNumbers('hero_jump', {
                    start: 5,
                    end: 9
                }),
                frameRate: 14,
                repeat: 0
            });
        }
        if (!this.anims.exists('hero_jump_air')) {
            this.anims.create({
                key: 'hero_jump_air',
                frames: this.anims.generateFrameNumbers('hero_jump', {
                    start: 9,
                    end: 15
                }),
                frameRate: 10,
                repeat: -1
            });
        }
        if (!this.anims.exists('boss_walk_anim')) {
            this.anims.create({
                key: 'boss_walk_anim',
                frames: this.anims.generateFrameNumbers('boss_walk', {
                    start: 3,
                    end: 14
                }),
                frameRate: 11,
                repeat: -1
            });
        }
        if (!this.anims.exists('girlfriend_cheer_anim')) {
            this.anims.create({
                key: 'girlfriend_cheer_anim',
                frames: this.anims.generateFrameNumbers('girlfriend_cheer', {
                    start: 5,
                    end: 18
                }),
                frameRate: 12,
                repeat: -1
            });
        }
    }
}


//# sourceURL=src/scenes/BootScene.ts

    exports.BootScene = BootScene;
    },
    "src/scenes/TitleScene.ts": (exports, module, __require) => {
const Phaser = __require("phaser");
const {soundManager} = __require("src/audio.ts");
const {setGlobalScreen} = __require("src/stateBridge.ts");
class TitleScene extends Phaser.Scene {
    skyTile;
    hillsTile;
    groundTile;
    heroSprite;
    gfSprite;
    fruitSprite;
    signProp;
    flowerProp;
    titleContainer;
    startBtnContainer;
    hintText;
    muteBtnContainer;
    muteLabel;
    _starting = false;
    animTime = 0;
    constructor(){
        super({
            key: 'TitleScene'
        });
    }
    init() {
        this._starting = false;
        this.animTime = 0;
    }
    create() {
        setGlobalScreen('title');
        const { width, height } = this.scale;
        this.skyTile = this.add.tileSprite(0, 0, width, height, 'sky_bg').setOrigin(0, 0);
        this.hillsTile = this.add.tileSprite(0, 0, width, height, 'hills_mid').setOrigin(0, 0);
        this.groundTile = this.add.tileSprite(0, 0, width, 160, 'grass_tile').setOrigin(0, 0);
        this.signProp = this.add.image(0, 0, 'props', 0).setOrigin(0.5, 1);
        this.flowerProp = this.add.image(0, 0, 'props', 1).setOrigin(0.5, 1);
        this.heroSprite = this.add.sprite(0, 0, 'hero_run', 4).setOrigin(0.5, 1);
        this.heroSprite.play('hero_run_anim');
        this.gfSprite = this.add.sprite(0, 0, 'girlfriend_cheer', 5).setOrigin(0.5, 1);
        this.gfSprite.setFlipX(true);
        this.gfSprite.play('girlfriend_cheer_anim');
        this.fruitSprite = this.add.image(0, 0, 'wind_fruit').setOrigin(0.5, 0.5);
        this.titleContainer = this.add.container(0, 0);
        const badgeBg = this.add.graphics();
        badgeBg.fillStyle(0x2fb344, 1);
        badgeBg.fillRoundedRect(-108, -78, 216, 36, 18);
        badgeBg.lineStyle(3, 0xffffff, 1);
        badgeBg.strokeRoundedRect(-108, -78, 216, 36, 18);
        const badgeText = this.add.text(0, -60, '第一关 · 青青草地', {
            fontFamily: '"PingFang SC", "Microsoft YaHei", "Noto Sans CJK SC", sans-serif',
            fontSize: '18px',
            fontStyle: 'bold',
            color: '#ffffff',
            stroke: '#1b5e20',
            strokeThickness: 4
        }).setOrigin(0.5);
        const titleShadow = this.add.text(0, 6, '超级外卖员', {
            fontFamily: '"PingFang SC", "Microsoft YaHei", "Noto Sans CJK SC", sans-serif',
            fontSize: '56px',
            fontStyle: 'bold',
            color: '#5a2608',
            stroke: '#5a2608',
            strokeThickness: 14
        }).setOrigin(0.5);
        const titleMain = this.add.text(0, 0, '超级外卖员', {
            fontFamily: '"PingFang SC", "Microsoft YaHei", "Noto Sans CJK SC", sans-serif',
            fontSize: '56px',
            fontStyle: 'bold',
            color: '#ff9624',
            stroke: '#ffffff',
            strokeThickness: 10
        }).setOrigin(0.5);
        const subtitle = this.add.text(0, 52, '快追上刺猬怪，救回奶茶妹妹！', {
            fontFamily: '"PingFang SC", "Microsoft YaHei", "Noto Sans CJK SC", sans-serif',
            fontSize: '20px',
            fontStyle: 'bold',
            color: '#ffffff',
            stroke: '#5a2608',
            strokeThickness: 5
        }).setOrigin(0.5);
        this.titleContainer.add([
            badgeBg,
            badgeText,
            titleShadow,
            titleMain,
            subtitle
        ]);
        this.startBtnContainer = this.add.container(0, 0);
        const btnBg = this.add.graphics();
        const drawBtn = (pressed)=>{
            btnBg.clear();
            btnBg.fillStyle(0x8a3006, 1);
            btnBg.fillRoundedRect(-118, pressed ? -24 : -22, 236, 66, 33);
            btnBg.fillStyle(pressed ? 0xff6e1a : 0xff8424, 1);
            btnBg.fillRoundedRect(-118, pressed ? -26 : -30, 236, 64, 32);
            btnBg.fillStyle(0xffb55c, 0.65);
            btnBg.fillRoundedRect(-100, pressed ? -22 : -26, 200, 18, 9);
            btnBg.lineStyle(4, 0xffffff, 1);
            btnBg.strokeRoundedRect(-118, pressed ? -26 : -30, 236, 64, 32);
        };
        drawBtn(false);
        const btnText = this.add.text(0, 0, '开始冒险', {
            fontFamily: '"PingFang SC", "Microsoft YaHei", "Noto Sans CJK SC", sans-serif',
            fontSize: '28px',
            fontStyle: 'bold',
            color: '#ffffff',
            stroke: '#7a2b06',
            strokeThickness: 6
        }).setOrigin(0.5);
        const btnHit = this.add.zone(0, 0, 240, 70).setInteractive({
            useHandCursor: true
        });
        btnHit.on('pointerover', ()=>{
            this.tweens.add({
                targets: this.startBtnContainer,
                scaleX: 1.06,
                scaleY: 1.06,
                duration: 100
            });
        });
        btnHit.on('pointerout', ()=>{
            drawBtn(false);
            this.tweens.add({
                targets: this.startBtnContainer,
                scaleX: 1,
                scaleY: 1,
                duration: 100
            });
        });
        btnHit.on('pointerdown', ()=>{
            drawBtn(true);
            this.startGame();
        });
        this.startBtnContainer.add([
            btnBg,
            btnText,
            btnHit
        ]);
        const isCoarse = typeof window !== 'undefined' && window.matchMedia?.('(pointer: coarse)').matches;
        const hintCopy = isCoarse ? '触屏按键：左下角移动 · 右下角跳跃' : '键盘方向键 / AD 移动 · 空格 / W / ↑ 跳跃 · 也支持屏幕按键';
        this.hintText = this.add.text(0, 0, hintCopy, {
            fontFamily: '"PingFang SC", "Microsoft YaHei", "Noto Sans CJK SC", sans-serif',
            fontSize: '15px',
            fontStyle: 'bold',
            color: '#ffffff',
            stroke: '#3a220a',
            strokeThickness: 4
        }).setOrigin(0.5);
        this.muteBtnContainer = this.add.container(0, 0);
        const muteBg = this.add.graphics();
        muteBg.fillStyle(0xffffff, 0.88);
        muteBg.fillRoundedRect(-24, -24, 48, 48, 14);
        muteBg.lineStyle(3, 0x6b3410, 1);
        muteBg.strokeRoundedRect(-24, -24, 48, 48, 14);
        this.muteLabel = this.add.text(0, 0, soundManager.isMuted() ? '🔇' : '🔊', {
            fontSize: '22px'
        }).setOrigin(0.5);
        const muteHit = this.add.zone(0, 0, 52, 52).setInteractive({
            useHandCursor: true
        });
        muteHit.on('pointerdown', ()=>{
            soundManager.unlock();
            const muted = soundManager.toggleMute();
            this.muteLabel.setText(muted ? '🔇' : '🔊');
        });
        this.muteBtnContainer.add([
            muteBg,
            this.muteLabel,
            muteHit
        ]);
        const onKeyDown = (event)=>{
            if (event.code === 'Space' || event.code === 'Enter') {
                this.startGame();
            }
        };
        this.input.keyboard?.on('keydown', onKeyDown);
        const onResize = ()=>this.layout();
        this.scale.on('resize', onResize);
        this.events.once('shutdown', ()=>{
            this.scale.off('resize', onResize);
            this.input.keyboard?.off('keydown', onKeyDown);
        });
        this.layout();
    }
    startGame() {
        if (this._starting) return;
        this._starting = true;
        soundManager.playClick();
        soundManager.startBgm(1.0);
        this.scene.start('GameScene');
    }
    layout() {
        const w = this.scale.width;
        const h = this.scale.height;
        const compact = h < 460 || w < 640;
        const groundHeight = Math.max(84, Math.min(145, h * 0.21));
        const groundY = h - groundHeight;
        const skyScale = Math.max(h / 1024, 0.5);
        this.skyTile.setPosition(0, 0).setSize(w, h).setTileScale(skyScale, skyScale);
        const hillsScale = Math.max(h * 0.72 / 1024, 0.36);
        const hillsH = 1024 * hillsScale;
        this.hillsTile.setPosition(0, groundY - hillsH + 40).setSize(w, hillsH).setTileScale(hillsScale, hillsScale);
        const tileScale = 0.28;
        this.groundTile.setPosition(0, groundY - 22).setSize(w, groundHeight + 26).setTileScale(tileScale, tileScale);
        const charScale = compact ? 0.32 : 0.44;
        this.heroSprite.setPosition(w * 0.20, groundY + 4).setScale(charScale);
        this.gfSprite.setPosition(w * 0.80, groundY + 4).setScale(charScale);
        this.signProp.setPosition(w * 0.10, groundY + 4).setScale(compact ? 0.18 : 0.25);
        this.flowerProp.setPosition(w * 0.90, groundY + 4).setScale(compact ? 0.16 : 0.22);
        this.fruitSprite.setPosition(w * 0.5, compact ? h * 0.11 : h * 0.15).setScale(compact ? 0.17 : 0.28);
        const titleScale = Math.min(1, Math.min((w - 40) / 480, h / (compact ? 540 : 500)));
        this.titleContainer.setPosition(w * 0.5, compact ? h * 0.43 : h * 0.36).setScale(titleScale);
        const btnScale = compact ? 0.78 : 1.0;
        this.startBtnContainer.setPosition(w * 0.5, compact ? h * 0.69 : h * 0.62).setScale(btnScale);
        this.hintText.setPosition(w * 0.5, groundY + groundHeight * 0.52).setFontSize(compact ? '13px' : '16px');
        this.muteBtnContainer.setPosition(w - 40, 38).setScale(compact ? 0.85 : 1);
    }
    update(_time, delta) {
        const dt = Math.min(delta, 50) / 1000;
        this.animTime += dt;
        this.skyTile.tilePositionX += 18 * dt;
        this.hillsTile.tilePositionX += 42 * dt;
        this.groundTile.tilePositionX += 95 * dt;
        const compact = this.scale.height < 460 || this.scale.width < 640;
        const baseFruitY = compact ? this.scale.height * 0.11 : this.scale.height * 0.15;
        this.fruitSprite.y = baseFruitY + Math.sin(this.animTime * 3.2) * (compact ? 5 : 8);
        this.fruitSprite.rotation = Math.sin(this.animTime * 2.1) * 0.08;
    }
}


//# sourceURL=src/scenes/TitleScene.ts

    exports.TitleScene = TitleScene;
    },
    "src/scenes/GameScene.ts": (exports, module, __require) => {
const Phaser = __require("phaser");
const {soundManager} = __require("src/audio.ts");
const {BOSS_ARENA, DEATH_Y, GIRLFRIEND_CUTSCENE_START, HERO_START, LEVEL_CHECKPOINTS, LEVEL_ENEMIES, LEVEL_MOVING_PLATFORMS, LEVEL_PLATFORMS, LEVEL_PROPS, PRE_BOSS_RESPAWN, WIND_FRUIT_POS, WIND_FRUIT_RESPAWN, WORLD_HEIGHT, WORLD_WIDTH} = __require("src/levelData.ts");
const {vibrate} = __require("src/platform.ts");
const {updateGlobalState} = __require("src/stateBridge.ts");
const {BossStateSnapshot, GameScreen, MovingPlatformDef, PatrolEnemyDef} = __require("src/types.ts");
const HERO_SCALE = 0.34;
const BOSS_SCALE = 0.42;
const BOSS_ROLL_SCALE = 0.45;
const GF_SCALE = 0.34;
const WIND_FRUIT_SCALE = 0.40;
const PATROL_ENEMY_SCALE = 0.20;
const WIND_FRUIT_HITSTOP = 0.08;
const WIND_FRUIT_SLOWMO_SCALE = 0.3;
const WIND_FRUIT_SLOWMO_HOLD = 0.6;
const WIND_FRUIT_SLOWMO_RECOVER = 0.35;
const LETTERBOX_HEIGHT_RATIO = 0.09;
const LETTERBOX_MIN_HEIGHT = 38;
const LETTERBOX_MAX_HEIGHT = 82;
const LETTERBOX_IN_SEC = 0.25;
const LETTERBOX_OUT_SEC = 0.25;
const TREASURE_BANNER_HOLD = 3.0;
const MISSION_BANNER_HOLD = 2.8;
const GRAVITY = 1580;
const MOVE_SPEED = 315;
const JUMP_VEL = -660;
const DOUBLE_JUMP_VEL = -595;
const COYOTE_TIME = 0.12;
const JUMP_BUFFER_TIME = 0.13;
class GameScene extends Phaser.Scene {
    skyTile;
    hillsTile;
    platforms;
    movingPlatformGroup;
    movingPlatforms = [];
    ridingPlatform = null;
    patrolEnemies = [];
    arenaLeftGate;
    arenaLeftGateVisual;
    arenaRightWall;
    hero;
    heroAuraHalo;
    heroOutlineGlow;
    girlfriend;
    boss;
    windFruit;
    windFruitGlow;
    windFruitOuterGlow;
    windFruitRing;
    windFruitOrbiters = [];
    windFruitLabel;
    checkpoints = [];
    dizzyStars = [];
    speechContainer;
    speechBg;
    speechText;
    bossExclamation;
    screenState = 'cutscene';
    elapsedSeconds = 0;
    score = 0;
    heroHp = 3;
    heroMaxHp = 3;
    hasDoubleJump = false;
    jumpsRemaining = 1;
    coyoteTimer = 0;
    jumpBufferTimer = 0;
    airborneDebounce = 0;
    invulnTimer = 0;
    hurtLockTimer = 0;
    hitstopTimer = 0;
    worldTimeScale = 1;
    slowmoPending = false;
    slowmoHoldTimer = 0;
    slowmoRecoverTimer = 0;
    heroTrailTimer = 0;
    doubleJumpAfterimageTimer = 0;
    doubleJumpAfterimageStep = 0;
    respawnPoint = {
        x: HERO_START.x,
        y: HERO_START.y
    };
    cutsceneTimer = 0;
    cutsceneStage = 0;
    cutsceneSkipContainer;
    bossActive = false;
    bossPhase = 'waiting';
    bossHp = 3;
    bossMaxHp = 3;
    bossTimer = 0;
    bossDir = -1;
    bossHasShownDizzyHint = false;
    victoryShown = false;
    confettiTimer = 0;
    victoryOverlay;
    cursors;
    keyA;
    keyD;
    keyW;
    keySpace;
    keyEnter;
    touchLeft = false;
    touchRight = false;
    touchJumpHeld = false;
    prevJumpPressed = false;
    prevGamepadJump = false;
    hudCam;
    hudContainer;
    hpText;
    skillBadgeContainer;
    skillBadgeText;
    bossBarContainer;
    bossBarFill;
    bossHeartsText;
    bossHintContainer;
    toastContainer;
    toastBg;
    toastTitle;
    toastSub;
    toastWidth = 220;
    toastTimer = 0;
    letterboxTopContainer;
    letterboxTopBg;
    letterboxBottomContainer;
    letterboxBottomBg;
    treasureBannerContainer;
    treasureBannerIconBg;
    treasureBannerIcon;
    treasureBannerTitle;
    treasureBannerDivider;
    treasureBannerSub;
    missionBannerContainer;
    missionBannerTitle;
    missionBannerDivider;
    missionBannerSub;
    letterboxMode = 'none';
    letterboxPhase = 'hidden';
    letterboxTopProgress = 0;
    letterboxBottomProgress = 0;
    letterboxHoldTimer = 0;
    letterboxBarHeight = 50;
    muteContainer;
    muteIcon;
    touchLeftBtn;
    touchRightBtn;
    touchJumpBtn;
    touchJumpRing;
    _restarting = false;
    constructor(){
        super({
            key: 'GameScene'
        });
    }
    init() {
        this.screenState = 'cutscene';
        this.elapsedSeconds = 0;
        this.score = 0;
        this.heroHp = 3;
        this.heroMaxHp = 3;
        this.hasDoubleJump = false;
        this.jumpsRemaining = 1;
        this.coyoteTimer = 0;
        this.jumpBufferTimer = 0;
        this.airborneDebounce = 0;
        this.invulnTimer = 0;
        this.hurtLockTimer = 0;
        this.hitstopTimer = 0;
        this.worldTimeScale = 1;
        this.slowmoPending = false;
        this.slowmoHoldTimer = 0;
        this.slowmoRecoverTimer = 0;
        this.heroTrailTimer = 0;
        this.doubleJumpAfterimageTimer = 0;
        this.doubleJumpAfterimageStep = 0;
        this.respawnPoint = {
            x: HERO_START.x,
            y: HERO_START.y
        };
        this.cutsceneTimer = 0;
        this.cutsceneStage = 0;
        this.bossActive = false;
        this.bossPhase = 'waiting';
        this.bossHp = 3;
        this.bossMaxHp = 3;
        this.bossTimer = 0;
        this.bossDir = -1;
        this.bossHasShownDizzyHint = false;
        this.victoryShown = false;
        this.confettiTimer = 0;
        this.toastWidth = 220;
        this.toastTimer = 0;
        this.letterboxMode = 'none';
        this.letterboxPhase = 'hidden';
        this.letterboxTopProgress = 0;
        this.letterboxBottomProgress = 0;
        this.letterboxHoldTimer = 0;
        this.letterboxBarHeight = 50;
        this.touchLeft = false;
        this.touchRight = false;
        this.touchJumpHeld = false;
        this.prevJumpPressed = false;
        this.prevGamepadJump = false;
        this.movingPlatforms = [];
        this.ridingPlatform = null;
        this.patrolEnemies = [];
        this.windFruitOrbiters = [];
        this.windFruit = undefined;
        this.windFruitGlow = undefined;
        this.windFruitOuterGlow = undefined;
        this.windFruitRing = undefined;
        this.windFruitLabel = undefined;
        this.checkpoints = [];
        this.dizzyStars = [];
        this._restarting = false;
    }
    create() {
        this.input.addPointer(2);
        this.physics.world.setBounds(0, 0, WORLD_WIDTH, WORLD_HEIGHT + 120);
        this.physics.world.gravity.y = GRAVITY;
        this.resetWorldTimeScale();
        this.skyTile = this.add.tileSprite(-900, -260, WORLD_WIDTH + 1800, WORLD_HEIGHT + 520, 'sky_bg').setOrigin(0, 0).setScrollFactor(0.12, 0).setDepth(-30);
        this.hillsTile = this.add.tileSprite(-900, 70, WORLD_WIDTH + 1800, 760, 'hills_mid').setOrigin(0, 0).setScrollFactor(0.35, 0.15).setTileScale(0.65, 0.65).setDepth(-20);
        this.buildLevelGeometry();
        this.buildMovingPlatforms();
        this.buildWindFruit();
        this.buildCharacters();
        this.buildPatrolEnemies();
        this.buildWorldPrompts();
        this.physics.add.collider(this.hero, this.platforms);
        this.physics.add.collider(this.hero, this.movingPlatformGroup, (_heroObj, platObj)=>{
            const heroBody = this.hero.body;
            const plat = this.movingPlatforms.find((m)=>m.collider === platObj);
            if (plat && (heroBody.blocked.down || heroBody.touching.down)) {
                const platBody = plat.collider.body;
                if (heroBody.bottom <= platBody.top + 16) {
                    this.ridingPlatform = plat;
                }
            }
        });
        this.physics.add.collider(this.boss, this.platforms);
        this.physics.add.collider(this.hero, this.arenaLeftGate);
        this.physics.add.collider(this.hero, this.arenaRightWall);
        this.physics.add.collider(this.boss, this.arenaLeftGate, ()=>this.onBossHitWall('left'));
        this.physics.add.collider(this.boss, this.arenaRightWall, ()=>this.onBossHitWall('right'));
        this.physics.add.overlap(this.hero, this.boss, ()=>this.onHeroBossOverlap());
        this.cursors = this.input.keyboard.createCursorKeys();
        this.keyA = this.input.keyboard.addKey(Phaser.Input.Keyboard.KeyCodes.A);
        this.keyD = this.input.keyboard.addKey(Phaser.Input.Keyboard.KeyCodes.D);
        this.keyW = this.input.keyboard.addKey(Phaser.Input.Keyboard.KeyCodes.W);
        this.keySpace = this.input.keyboard.addKey(Phaser.Input.Keyboard.KeyCodes.SPACE);
        this.keyEnter = this.input.keyboard.addKey(Phaser.Input.Keyboard.KeyCodes.ENTER);
        this.cameras.main.setBounds(0, 0, WORLD_WIDTH, WORLD_HEIGHT);
        this.cameras.main.startFollow(this.hero, true, 0.12, 0.10, -40, 35);
        this.hudCam = this.cameras.add(0, 0, this.scale.width, this.scale.height);
        this.hudCam.setScroll(0, 0);
        this.buildHudAndControls();
        this.cameras.main.ignore(this.hudContainer);
        this.children.list.forEach((child)=>{
            if (child !== this.hudContainer) {
                this.hudCam.ignore(child);
            }
        });
        const onResize = ()=>this.layoutCamerasAndHud();
        this.scale.on('resize', onResize);
        this.events.once('shutdown', ()=>{
            this.scale.off('resize', onResize);
            this.resetWorldTimeScale();
        });
        this.layoutCamerasAndHud();
        this.startOpeningCutscene();
        this.syncStateSnapshot();
    }
    buildLevelGeometry() {
        this.platforms = this.physics.add.staticGroup();
        for (const p of LEVEL_PLATFORMS){
            const tileScale = 0.25;
            const topTileH = Math.min(p.height + 16, 224);
            const visual = this.add.tileSprite(p.x, p.y - 16, p.width, topTileH, 'grass_tile').setOrigin(0, 0).setTileScale(tileScale, tileScale).setDepth(2);
            const edge = this.add.graphics().setDepth(3);
            if (p.height + 16 > 224) {
                edge.fillStyle(0x5c3419, 1);
                edge.fillRect(p.x, p.y - 16 + 220, p.width, p.height + 16 - 220);
            }
            edge.lineStyle(4, 0x5c3314, 0.85);
            edge.beginPath();
            edge.moveTo(p.x + 2, p.y + 20);
            edge.lineTo(p.x + 2, p.y + p.height);
            edge.moveTo(p.x + p.width - 2, p.y + 20);
            edge.lineTo(p.x + p.width - 2, p.y + p.height);
            edge.strokePath();
            const collider = this.add.zone(p.x + p.width / 2, p.y + p.height / 2, p.width, p.height);
            this.physics.add.existing(collider, true);
            this.platforms.add(collider);
            void visual;
        }
        for (const prop of LEVEL_PROPS){
            this.add.image(prop.x, prop.y + 6, 'props', prop.frame).setOrigin(0.5, 1).setScale(prop.scale ?? 0.24).setFlipX(Boolean(prop.flipX)).setDepth(4);
        }
        for (const cp of LEVEL_CHECKPOINTS){
            const flagSprite = this.add.image(cp.x, cp.y + 8, 'props', 3).setOrigin(0.5, 1).setScale(0.28).setTint(0xd8d8d8).setDepth(5);
            this.checkpoints.push({
                id: cp.id,
                x: cp.x,
                y: cp.y,
                activated: false,
                flagSprite
            });
        }
        this.arenaLeftGate = this.physics.add.staticImage(BOSS_ARENA.leftWallX, 420, 'p_circle');
        this.arenaLeftGate.setVisible(false);
        this.arenaLeftGate.setSize(36, 420);
        this.arenaLeftGate.refreshBody();
        this.arenaLeftGate.body.enable = false;
        this.arenaLeftGateVisual = this.add.graphics().setDepth(8);
        this.arenaLeftGateVisual.setVisible(false);
        this.drawArenaGate(this.arenaLeftGateVisual, BOSS_ARENA.leftWallX - 18, 220, 36, 368);
        this.arenaRightWall = this.physics.add.staticImage(BOSS_ARENA.rightWallX, 420, 'p_circle');
        this.arenaRightWall.setVisible(false);
        this.arenaRightWall.setSize(36, 480);
        this.arenaRightWall.refreshBody();
        const rightWallVisual = this.add.graphics().setDepth(8);
        this.drawArenaGate(rightWallVisual, BOSS_ARENA.rightWallX - 16, 220, 36, 368);
    }
    drawArenaGate(g, x, y, w, h) {
        g.clear();
        g.fillStyle(0x9e5b27, 1);
        g.fillRoundedRect(x, y, w, h, 8);
        g.lineStyle(4, 0x4d2508, 1);
        g.strokeRoundedRect(x, y, w, h, 8);
        g.fillStyle(0xd99b43, 1);
        for(let py = y + 36; py < y + h - 30; py += 72){
            g.fillRoundedRect(x - 3, py, w + 6, 16, 4);
            g.strokeRoundedRect(x - 3, py, w + 6, 16, 4);
        }
    }
    buildMovingPlatforms() {
        this.movingPlatformGroup = this.physics.add.group({
            allowGravity: false,
            immovable: true
        });
        for (const def of LEVEL_MOVING_PLATFORMS){
            const phase = def.phase ?? 0;
            const startCx = def.x + (def.axis === 'x' ? Math.sin(phase) * def.range : 0);
            const startTopY = def.y + (def.axis === 'y' ? Math.sin(phase) * def.range : 0);
            const visual = this.add.tileSprite(startCx - def.width / 2, startTopY - 12, def.width, def.height + 12, 'grass_tile').setOrigin(0, 0).setTileScale(0.25, 0.25).setDepth(3);
            const trim = this.add.graphics().setDepth(4);
            trim.fillStyle(0x4a2a12, 0.95);
            trim.fillRoundedRect(-def.width / 2, def.height - 10, def.width, 12, 6);
            trim.lineStyle(3, 0x5fffe0, 0.95);
            trim.strokeRoundedRect(-def.width / 2 + 2, 2, def.width - 4, def.height - 2, 8);
            trim.fillStyle(0x7affea, 0.92);
            if (def.axis === 'x') {
                trim.fillTriangle(-24, def.height - 4, -14, def.height - 9, -14, def.height + 1);
                trim.fillTriangle(24, def.height - 4, 14, def.height - 9, 14, def.height + 1);
            } else {
                trim.fillTriangle(0, def.height - 11, -7, def.height - 3, 7, def.height - 3);
                trim.fillTriangle(0, def.height + 5, -7, def.height - 2, 7, def.height - 2);
            }
            trim.setPosition(startCx, startTopY);
            const collider = this.add.zone(startCx, startTopY + def.height / 2, def.width, def.height);
            this.physics.add.existing(collider, false);
            this.movingPlatformGroup.add(collider);
            const body = collider.body;
            body.setImmovable(true);
            body.setAllowGravity(false);
            body.moves = false;
            this.movingPlatforms.push({
                def,
                collider,
                visual,
                trim,
                time: 0,
                lastX: startCx,
                lastY: startTopY,
                deltaX: 0,
                deltaY: 0
            });
        }
    }
    buildWindFruit() {
        this.windFruitOuterGlow = this.add.circle(WIND_FRUIT_POS.x, WIND_FRUIT_POS.y, 78, 0x3ef5d0, 0.18).setDepth(5);
        this.windFruitGlow = this.add.circle(WIND_FRUIT_POS.x, WIND_FRUIT_POS.y, 58, 0x7affea, 0.30).setStrokeStyle(3.5, 0xd8fff8, 0.8).setDepth(6);
        this.windFruitRing = this.add.circle(WIND_FRUIT_POS.x, WIND_FRUIT_POS.y, 68, 0x5fffe0, 0).setStrokeStyle(2.5, 0xffffff, 0.7).setDepth(6);
        this.windFruit = this.add.image(WIND_FRUIT_POS.x, WIND_FRUIT_POS.y, 'wind_fruit').setScale(WIND_FRUIT_SCALE).setDepth(7);
        for(let i = 0; i < 4; i++){
            const orbiter = this.add.image(WIND_FRUIT_POS.x, WIND_FRUIT_POS.y, i % 2 === 0 ? 'p_star' : 'p_circle').setTint(i % 2 === 0 ? 0xffe97a : 0x7affea).setScale(i % 2 === 0 ? 0.56 : 0.42).setAlpha(0.92).setDepth(8);
            this.windFruitOrbiters.push(orbiter);
        }
        this.windFruitLabel = this.add.text(WIND_FRUIT_POS.x, WIND_FRUIT_POS.y - 78, '✦ 风之果 ✦', {
            fontFamily: '"PingFang SC", "Microsoft YaHei", "Noto Sans CJK SC", sans-serif',
            fontSize: '20px',
            fontStyle: 'bold',
            color: '#c8fff5',
            stroke: '#0a5248',
            strokeThickness: 6
        }).setOrigin(0.5).setDepth(8);
        this.windFruit.setData('label', this.windFruitLabel);
    }
    buildCharacters() {
        this.heroAuraHalo = this.add.circle(HERO_START.x, HERO_START.y - 44, 42, 0x4df7d5, 0.18).setStrokeStyle(2.5, 0x9effef, 0.55).setDepth(10).setVisible(false);
        this.heroOutlineGlow = this.add.sprite(HERO_START.x, HERO_START.y, 'hero').setOrigin(0.5, 1).setScale(HERO_SCALE * 1.14, HERO_SCALE * 1.10).setTint(0x5fffe0).setTintMode(Phaser.TintModes.FILL).setAlpha(0.42).setDepth(11).setVisible(false);
        this.hero = this.physics.add.sprite(HERO_START.x, HERO_START.y, 'hero').setOrigin(0.5, 1).setScale(HERO_SCALE).setDepth(12);
        this.hero.setCollideWorldBounds(true);
        this.syncHeroHitbox();
        this.hero.on('animationstart', ()=>this.syncHeroHitbox());
        this.hero.on('animationupdate', ()=>this.syncHeroHitbox());
        this.girlfriend = this.add.sprite(GIRLFRIEND_CUTSCENE_START.x, GIRLFRIEND_CUTSCENE_START.y, 'girlfriend').setOrigin(0.5, 1).setScale(GF_SCALE).setDepth(11);
        this.boss = this.physics.add.sprite(610, HERO_START.y, 'boss').setOrigin(0.5, 1).setScale(BOSS_SCALE).setDepth(11);
        this.boss.setCollideWorldBounds(true);
        this.syncBossHitbox('normal');
        for(let i = 0; i < 3; i++){
            const star = this.add.image(0, 0, 'p_star').setScale(0.75).setDepth(15).setVisible(false);
            this.dizzyStars.push(star);
        }
    }
    buildPatrolEnemies() {
        for (const def of LEVEL_ENEMIES){
            const sprite = this.physics.add.sprite(def.x, def.y, 'boss_walk', 3).setOrigin(0.5, 1).setScale(PATROL_ENEMY_SCALE).setTint(0xffdcf4).setDepth(10);
            sprite.play('boss_walk_anim');
            sprite.setFlipX(true);
            const body = sprite.body;
            body.setAllowGravity(false);
            body.setImmovable(true);
            body.setSize(230, 210, false);
            body.setOffset((512 - 230) / 2, 512 - 210 - 24);
            const runtime = {
                def,
                sprite,
                dir: -1,
                alive: true
            };
            this.patrolEnemies.push(runtime);
            this.physics.add.overlap(this.hero, sprite, ()=>this.onHeroPatrolOverlap(runtime));
        }
    }
    syncHeroHitbox() {
        const body = this.hero.body;
        if (!body) return;
        const fw = this.hero.frame.width;
        const fh = this.hero.frame.height;
        const bodyW = 96;
        const bodyH = 210;
        body.setSize(bodyW, bodyH, false);
        body.setOffset((fw - bodyW) / 2, fh - bodyH - 4);
    }
    syncBossHitbox(mode) {
        const body = this.boss.body;
        if (!body) return;
        const fw = this.boss.frame.width;
        const fh = this.boss.frame.height;
        if (mode === 'roll') {
            const bw = 186;
            const bh = 186;
            body.setSize(bw, bh, false);
            body.setOffset((fw - bw) / 2, (fh - bh) / 2 + 8);
        } else if (mode === 'dizzy') {
            const bw = 270;
            const bh = 290;
            body.setSize(bw, bh, false);
            body.setOffset((fw - bw) / 2, fh - bh - 4);
        } else {
            const bw = 250;
            const bh = 285;
            body.setSize(bw, bh, false);
            body.setOffset((fw - bw) / 2, fh - bh - 4);
        }
    }
    buildWorldPrompts() {
        this.speechContainer = this.add.container(0, 0).setDepth(25).setVisible(false);
        this.speechBg = this.add.graphics();
        this.speechText = this.add.text(0, 0, '', {
            fontFamily: '"PingFang SC", "Microsoft YaHei", "Noto Sans CJK SC", sans-serif',
            fontSize: '18px',
            fontStyle: 'bold',
            color: '#4a2107',
            align: 'center'
        }).setOrigin(0.5);
        this.speechContainer.add([
            this.speechBg,
            this.speechText
        ]);
        this.bossExclamation = this.add.text(0, 0, '!', {
            fontFamily: '"PingFang SC", "Microsoft YaHei", "Noto Sans CJK SC", sans-serif',
            fontSize: '42px',
            fontStyle: 'bold',
            color: '#ff3b30',
            stroke: '#ffffff',
            strokeThickness: 7
        }).setOrigin(0.5).setDepth(24).setVisible(false);
    }
    showSpeech(x, y, text) {
        this.speechText.setText(text);
        const padX = 16;
        const padY = 10;
        const bw = this.speechText.width + padX * 2;
        const bh = this.speechText.height + padY * 2;
        this.speechBg.clear();
        this.speechBg.fillStyle(0xffffff, 0.96);
        this.speechBg.fillRoundedRect(-bw / 2, -bh / 2, bw, bh, 14);
        this.speechBg.lineStyle(3, 0x5c2b0a, 1);
        this.speechBg.strokeRoundedRect(-bw / 2, -bh / 2, bw, bh, 14);
        this.speechBg.fillStyle(0xffffff, 0.96);
        this.speechBg.fillTriangle(-8, bh / 2 - 1, 8, bh / 2 - 1, 0, bh / 2 + 12);
        this.speechContainer.setPosition(x, y).setVisible(true);
    }
    hideSpeech() {
        this.speechContainer.setVisible(false);
    }
    buildHudAndControls() {
        this.hudContainer = this.add.container(0, 0).setDepth(100);
        const statusBg = this.add.graphics();
        statusBg.fillStyle(0x3a1c08, 0.72);
        statusBg.fillRoundedRect(0, 0, 212, 62, 16);
        statusBg.lineStyle(3, 0xffffff, 0.9);
        statusBg.strokeRoundedRect(0, 0, 212, 62, 16);
        const levelLabel = this.add.text(14, 8, '第一关 · 青青草地', {
            fontFamily: '"PingFang SC", "Microsoft YaHei", "Noto Sans CJK SC", sans-serif',
            fontSize: '14px',
            fontStyle: 'bold',
            color: '#ffe07d'
        });
        this.hpText = this.add.text(14, 30, '♥ ♥ ♥', {
            fontFamily: '"PingFang SC", "Microsoft YaHei", "Noto Sans CJK SC", sans-serif',
            fontSize: '22px',
            fontStyle: 'bold',
            color: '#ff4d6d',
            stroke: '#ffffff',
            strokeThickness: 3
        });
        const statusGroup = this.add.container(0, 0, [
            statusBg,
            levelLabel,
            this.hpText
        ]);
        statusGroup.setName('statusGroup');
        this.skillBadgeContainer = this.add.container(0, 0);
        const skillBg = this.add.graphics();
        skillBg.fillStyle(0x0b7a6b, 0.90);
        skillBg.fillRoundedRect(0, 0, 152, 34, 17);
        skillBg.lineStyle(2.5, 0x8afce8, 1);
        skillBg.strokeRoundedRect(0, 0, 152, 34, 17);
        this.skillBadgeText = this.add.text(76, 17, '✦ 风之果 · 二段跳', {
            fontFamily: '"PingFang SC", "Microsoft YaHei", "Noto Sans CJK SC", sans-serif',
            fontSize: '13px',
            fontStyle: 'bold',
            color: '#e8fffb'
        }).setOrigin(0.5);
        this.skillBadgeContainer.add([
            skillBg,
            this.skillBadgeText
        ]);
        this.skillBadgeContainer.setVisible(false);
        this.bossBarContainer = this.add.container(0, 0).setVisible(false);
        const bossPanel = this.add.graphics();
        bossPanel.fillStyle(0x3a1438, 0.85);
        bossPanel.fillRoundedRect(-140, 0, 280, 56, 16);
        bossPanel.lineStyle(3, 0xffd166, 1);
        bossPanel.strokeRoundedRect(-140, 0, 280, 56, 16);
        const bossTitle = this.add.text(-124, 9, '刺猬大王', {
            fontFamily: '"PingFang SC", "Microsoft YaHei", "Noto Sans CJK SC", sans-serif',
            fontSize: '16px',
            fontStyle: 'bold',
            color: '#ffe26a'
        });
        this.bossHeartsText = this.add.text(124, 8, '♥ ♥ ♥', {
            fontFamily: '"PingFang SC", "Microsoft YaHei", "Noto Sans CJK SC", sans-serif',
            fontSize: '18px',
            fontStyle: 'bold',
            color: '#ff5277'
        }).setOrigin(1, 0);
        this.bossBarFill = this.add.graphics();
        this.bossBarContainer.add([
            bossPanel,
            bossTitle,
            this.bossHeartsText,
            this.bossBarFill
        ]);
        this.redrawBossBar();
        this.bossHintContainer = this.add.container(0, 0).setVisible(false);
        const bossHintBg = this.add.graphics();
        bossHintBg.fillStyle(0x5a2200, 0.88);
        bossHintBg.fillRoundedRect(-108, -14, 216, 28, 14);
        bossHintBg.lineStyle(2, 0xffe066, 0.95);
        bossHintBg.strokeRoundedRect(-108, -14, 216, 28, 14);
        const bossHintLabel = this.add.text(0, 0, '⚡ 趁现在！踩它的头！', {
            fontFamily: '"PingFang SC", "Microsoft YaHei", "Noto Sans CJK SC", sans-serif',
            fontSize: '15px',
            fontStyle: 'bold',
            color: '#fff45c',
            stroke: '#4a1b00',
            strokeThickness: 4
        }).setOrigin(0.5);
        this.bossHintContainer.add([
            bossHintBg,
            bossHintLabel
        ]);
        this.toastContainer = this.add.container(0, 0).setVisible(false);
        this.toastBg = this.add.graphics();
        this.toastTitle = this.add.text(0, -9, '', {
            fontFamily: '"PingFang SC", "Microsoft YaHei", "Noto Sans CJK SC", sans-serif',
            fontSize: '15px',
            fontStyle: 'bold',
            color: '#ffffff',
            stroke: '#0d5e52',
            strokeThickness: 4
        }).setOrigin(0.5);
        this.toastSub = this.add.text(0, 10, '', {
            fontFamily: '"PingFang SC", "Microsoft YaHei", "Noto Sans CJK SC", sans-serif',
            fontSize: '12px',
            fontStyle: 'bold',
            color: '#e8fff9'
        }).setOrigin(0.5);
        this.toastContainer.add([
            this.toastBg,
            this.toastTitle,
            this.toastSub
        ]);
        this.muteContainer = this.add.container(0, 0);
        const muteBg = this.add.graphics();
        muteBg.fillStyle(0xffffff, 0.88);
        muteBg.fillRoundedRect(-22, -22, 44, 44, 12);
        muteBg.lineStyle(3, 0x5c2b0a, 1);
        muteBg.strokeRoundedRect(-22, -22, 44, 44, 12);
        this.muteIcon = this.add.text(0, 0, soundManager.isMuted() ? '🔇' : '🔊', {
            fontSize: '20px'
        }).setOrigin(0.5);
        const muteZone = this.add.zone(0, 0, 48, 48).setInteractive({
            useHandCursor: true
        });
        muteZone.on('pointerdown', ()=>{
            soundManager.unlock();
            const muted = soundManager.toggleMute();
            this.muteIcon.setText(muted ? '🔇' : '🔊');
            this.syncStateSnapshot();
        });
        this.muteContainer.add([
            muteBg,
            this.muteIcon,
            muteZone
        ]);
        this.cutsceneSkipContainer = this.add.container(0, 0).setVisible(false);
        const skipBg = this.add.graphics();
        skipBg.fillStyle(0x3a1c08, 0.82);
        skipBg.fillRoundedRect(-60, -22, 120, 44, 22);
        skipBg.lineStyle(3, 0xffffff, 1);
        skipBg.strokeRoundedRect(-60, -22, 120, 44, 22);
        const skipLabel = this.add.text(0, 0, '跳过剧情 ▸', {
            fontFamily: '"PingFang SC", "Microsoft YaHei", "Noto Sans CJK SC", sans-serif',
            fontSize: '16px',
            fontStyle: 'bold',
            color: '#ffffff'
        }).setOrigin(0.5);
        const skipZone = this.add.zone(0, 0, 126, 48).setInteractive({
            useHandCursor: true
        });
        skipZone.on('pointerdown', ()=>this.skipCutscene());
        this.cutsceneSkipContainer.add([
            skipBg,
            skipLabel,
            skipZone
        ]);
        this.touchLeftBtn = this.createTouchButton('◀', 0xff9f2e, 0xd46a08, (down)=>{
            this.touchLeft = down;
        });
        this.touchRightBtn = this.createTouchButton('▶', 0xff9f2e, 0xd46a08, (down)=>{
            this.touchRight = down;
        });
        this.touchJumpBtn = this.createTouchButton('跳', 0x2ec4b6, 0x117a70, (down)=>{
            this.touchJumpHeld = down;
            if (down) soundManager.unlock();
        }, true);
        this.buildLetterbox();
        this.victoryOverlay = this.buildVictoryOverlay();
        this.hudContainer.add([
            statusGroup,
            this.skillBadgeContainer,
            this.bossBarContainer,
            this.bossHintContainer,
            this.toastContainer,
            this.letterboxBottomContainer,
            this.touchLeftBtn,
            this.touchRightBtn,
            this.touchJumpBtn,
            this.letterboxTopContainer,
            this.muteContainer,
            this.cutsceneSkipContainer,
            this.victoryOverlay
        ]);
    }
    buildLetterbox() {
        this.letterboxTopContainer = this.add.container(0, 0).setVisible(false);
        this.letterboxTopBg = this.add.graphics();
        this.treasureBannerContainer = this.add.container(0, 0).setVisible(false);
        this.treasureBannerIconBg = this.add.graphics();
        this.treasureBannerIcon = this.add.image(0, 0, 'wind_fruit').setOrigin(0.5);
        this.treasureBannerTitle = this.add.text(0, 0, '风之果 · 二段跳', {
            fontFamily: '"PingFang SC", "Microsoft YaHei", "Noto Sans CJK SC", sans-serif',
            fontSize: '20px',
            fontStyle: 'bold',
            color: '#ffffff',
            stroke: '#063d36',
            strokeThickness: 5
        }).setOrigin(0.5);
        this.treasureBannerDivider = this.add.text(0, 0, '｜', {
            fontFamily: '"PingFang SC", "Microsoft YaHei", "Noto Sans CJK SC", sans-serif',
            fontSize: '16px',
            fontStyle: 'bold',
            color: '#5fffe0'
        }).setOrigin(0.5).setVisible(false);
        this.treasureBannerSub = this.add.text(0, 0, '获得驭风之力 · 空中再按跳跃腾空！', {
            fontFamily: '"PingFang SC", "Microsoft YaHei", "Noto Sans CJK SC", sans-serif',
            fontSize: '13px',
            fontStyle: 'bold',
            color: '#b8fff3'
        }).setOrigin(0.5);
        this.treasureBannerContainer.add([
            this.treasureBannerIconBg,
            this.treasureBannerIcon,
            this.treasureBannerTitle,
            this.treasureBannerDivider,
            this.treasureBannerSub
        ]);
        this.missionBannerContainer = this.add.container(0, 0).setVisible(false);
        this.missionBannerTitle = this.add.text(0, 0, '第一关：青青草地', {
            fontFamily: '"PingFang SC", "Microsoft YaHei", "Noto Sans CJK SC", sans-serif',
            fontSize: '20px',
            fontStyle: 'bold',
            color: '#ffd670',
            stroke: '#5a2408',
            strokeThickness: 4
        }).setOrigin(0.5);
        this.missionBannerDivider = this.add.text(0, 0, '｜', {
            fontFamily: '"PingFang SC", "Microsoft YaHei", "Noto Sans CJK SC", sans-serif',
            fontSize: '16px',
            fontStyle: 'bold',
            color: '#ff9f2e'
        }).setOrigin(0.5).setVisible(false);
        this.missionBannerSub = this.add.text(0, 0, '奔跑跳跃前进，寻找传说中的风之果！', {
            fontFamily: '"PingFang SC", "Microsoft YaHei", "Noto Sans CJK SC", sans-serif',
            fontSize: '13px',
            fontStyle: 'bold',
            color: '#fff4dc'
        }).setOrigin(0.5);
        this.missionBannerContainer.add([
            this.missionBannerTitle,
            this.missionBannerDivider,
            this.missionBannerSub
        ]);
        this.letterboxTopContainer.add([
            this.letterboxTopBg,
            this.treasureBannerContainer,
            this.missionBannerContainer
        ]);
        this.letterboxBottomContainer = this.add.container(0, 0).setVisible(false);
        this.letterboxBottomBg = this.add.graphics();
        this.letterboxBottomContainer.add(this.letterboxBottomBg);
    }
    createTouchButton(label, fillColor, shadowColor, onChange, isJump = false) {
        const container = this.add.container(0, 0);
        const r = isJump ? 38 : 34;
        const g = this.add.graphics();
        const draw = (pressed)=>{
            g.clear();
            g.fillStyle(shadowColor, 0.92);
            g.fillCircle(0, pressed ? 2 : 5, r);
            g.fillStyle(fillColor, pressed ? 1 : 0.92);
            g.fillCircle(0, pressed ? 1 : 0, r);
            g.fillStyle(0xffffff, 0.28);
            g.fillEllipse(0, -r * 0.36, r * 1.15, r * 0.52);
            g.lineStyle(3.5, 0xffffff, 0.95);
            g.strokeCircle(0, pressed ? 1 : 0, r);
        };
        draw(false);
        if (isJump) {
            this.touchJumpRing = this.add.circle(0, 0, r + 6, 0x5fffe0, 0).setStrokeStyle(3, 0x7affea, 0.9);
            this.touchJumpRing.setVisible(false);
            container.add(this.touchJumpRing);
        }
        const txt = this.add.text(0, 0, label, {
            fontFamily: '"PingFang SC", "Microsoft YaHei", "Noto Sans CJK SC", sans-serif',
            fontSize: isJump ? '26px' : '24px',
            fontStyle: 'bold',
            color: '#ffffff',
            stroke: '#5a2608',
            strokeThickness: 5
        }).setOrigin(0.5);
        const hit = this.add.zone(0, 0, r * 2 + 16, r * 2 + 16).setInteractive({
            useHandCursor: true
        });
        hit.on('pointerdown', ()=>{
            draw(true);
            onChange(true);
        });
        hit.on('pointerup', ()=>{
            draw(false);
            onChange(false);
        });
        hit.on('pointerout', ()=>{
            draw(false);
            onChange(false);
        });
        container.add([
            g,
            txt,
            hit
        ]);
        return container;
    }
    buildVictoryOverlay() {
        const container = this.add.container(0, 0).setVisible(false);
        const panel = this.add.graphics();
        panel.fillStyle(0xfff9e8, 0.96);
        panel.fillRoundedRect(-195, -128, 390, 256, 26);
        panel.lineStyle(5, 0xff8c24, 1);
        panel.strokeRoundedRect(-195, -128, 390, 256, 26);
        const title = this.add.text(0, -80, '通关成功！', {
            fontFamily: '"PingFang SC", "Microsoft YaHei", "Noto Sans CJK SC", sans-serif',
            fontSize: '42px',
            fontStyle: 'bold',
            color: '#ff6f1a',
            stroke: '#5a2608',
            strokeThickness: 7
        }).setOrigin(0.5);
        const sub = this.add.text(0, -26, '成功救出奶茶妹妹，青青草地恢复和平！', {
            fontFamily: '"PingFang SC", "Microsoft YaHei", "Noto Sans CJK SC", sans-serif',
            fontSize: '17px',
            fontStyle: 'bold',
            color: '#5a2b0c'
        }).setOrigin(0.5);
        const stats = this.add.text(0, 12, '', {
            fontFamily: '"PingFang SC", "Microsoft YaHei", "Noto Sans CJK SC", sans-serif',
            fontSize: '16px',
            fontStyle: 'bold',
            color: '#1b7a58'
        }).setOrigin(0.5);
        stats.setName('victoryStats');
        const btnBg = this.add.graphics();
        btnBg.fillStyle(0x1f8f3e, 1);
        btnBg.fillRoundedRect(-102, 52, 204, 54, 27);
        btnBg.fillStyle(0x2ecc59, 1);
        btnBg.fillRoundedRect(-102, 48, 204, 52, 26);
        btnBg.lineStyle(3.5, 0xffffff, 1);
        btnBg.strokeRoundedRect(-102, 48, 204, 52, 26);
        const btnText = this.add.text(0, 74, '再来一次', {
            fontFamily: '"PingFang SC", "Microsoft YaHei", "Noto Sans CJK SC", sans-serif',
            fontSize: '24px',
            fontStyle: 'bold',
            color: '#ffffff',
            stroke: '#115926',
            strokeThickness: 5
        }).setOrigin(0.5);
        const btnHit = this.add.zone(0, 74, 210, 58).setInteractive({
            useHandCursor: true
        });
        btnHit.on('pointerdown', ()=>{
            if (this._restarting) return;
            this._restarting = true;
            soundManager.playClick();
            soundManager.setBgmTempo(1.0);
            this.scene.restart();
        });
        container.add([
            panel,
            title,
            sub,
            stats,
            btnBg,
            btnText,
            btnHit
        ]);
        return container;
    }
    layoutCamerasAndHud() {
        const w = this.scale.width;
        const h = this.scale.height;
        const compact = h < 460 || w < 640;
        const targetWorldH = compact ? 640 : 720;
        const zoom = Phaser.Math.Clamp(h / targetWorldH, 0.55, 1.35);
        this.cameras.main.setViewport(0, 0, w, h);
        this.cameras.main.setZoom(zoom);
        this.hudCam.setViewport(0, 0, w, h);
        const leftSafe = compact ? 52 : 18;
        const topSafe = compact ? 12 : 16;
        const statusScale = compact ? 0.82 : 1.0;
        const statusGroup = this.hudContainer.getByName('statusGroup');
        if (statusGroup) {
            statusGroup.setPosition(leftSafe, topSafe).setScale(statusScale);
        }
        this.skillBadgeContainer.setPosition(leftSafe, topSafe + 70 * statusScale).setScale(statusScale);
        const bossScale = compact ? 0.8 : 1.0;
        this.bossBarContainer.setPosition(w / 2, topSafe).setScale(bossScale);
        this.bossHintContainer.setPosition(w / 2, topSafe + Math.round(56 * bossScale) + (compact ? 16 : 18)).setScale(compact ? 0.84 : 1.0);
        this.positionToast();
        this.layoutLetterbox(w, h);
        this.applyLetterboxPositions();
        this.muteContainer.setPosition(w - (compact ? 32 : 38), topSafe + 22).setScale(compact ? 0.86 : 1.0);
        this.cutsceneSkipContainer.setPosition(w - 80, h - 42).setScale(compact ? 0.88 : 1.0);
        const btnScale = compact ? 0.86 : 1.0;
        const bottomY = h - (compact ? 48 : 62);
        this.touchLeftBtn.setPosition(compact ? 54 : 68, bottomY).setScale(btnScale);
        this.touchRightBtn.setPosition(compact ? 136 : 162, bottomY).setScale(btnScale);
        this.touchJumpBtn.setPosition(w - (compact ? 58 : 74), bottomY).setScale(btnScale);
        const vScale = Math.min(1, Math.min((w - 32) / 410, (h - 60) / 310));
        this.victoryOverlay.setPosition(w / 2, h * 0.42).setScale(vScale);
    }
    redrawBossBar() {
        this.bossBarFill.clear();
        const barW = 248;
        const barH = 14;
        const x = -124;
        const y = 33;
        this.bossBarFill.fillStyle(0x1f0a1e, 0.9);
        this.bossBarFill.fillRoundedRect(x, y, barW, barH, 7);
        const ratio = Phaser.Math.Clamp(this.bossHp / this.bossMaxHp, 0, 1);
        if (ratio > 0) {
            this.bossBarFill.fillStyle(0xff4d6d, 1);
            this.bossBarFill.fillRoundedRect(x + 2, y + 2, Math.max(8, (barW - 4) * ratio), barH - 4, 5);
        }
        this.bossHeartsText.setText('♥ '.repeat(this.bossHp).trim() || '✕');
    }
    showToast(title, subtitle, duration = 3.2, color = 0x0b7a6b) {
        this.toastTitle.setText(title);
        this.toastTitle.setStroke(color === 0x0b8a78 || color === 0x0b7a6b ? '#084c42' : '#5a2408', 4);
        this.toastSub.setText(subtitle);
        const w = Math.max(this.toastTitle.width, this.toastSub.width) + 28;
        const h = subtitle ? 44 : 30;
        this.toastWidth = w;
        this.toastBg.clear();
        this.toastBg.fillStyle(color, 0.90);
        this.toastBg.fillRoundedRect(-w, -h / 2, w, h, 14);
        this.toastBg.lineStyle(2.5, 0xffffff, 0.92);
        this.toastBg.strokeRoundedRect(-w, -h / 2, w, h, 14);
        this.toastTitle.setPosition(-w / 2, subtitle ? -9 : 0);
        this.toastSub.setPosition(-w / 2, 10);
        this.positionToast();
        this.toastContainer.setVisible(true);
        this.toastTimer = duration;
    }
    positionToast() {
        const w = this.scale.width;
        const h = this.scale.height;
        const compact = h < 460 || w < 640;
        const leftSafe = compact ? 52 : 18;
        const topSafe = compact ? 12 : 16;
        const statusScale = compact ? 0.82 : 1.0;
        const bossScale = compact ? 0.8 : 1.0;
        const rightOfMuteX = w - (compact ? 64 : 72);
        if (this.letterboxPhase !== 'hidden') {
            const availW = Math.max(180, w * 0.44);
            const scale = Math.min(compact ? 0.80 : 0.90, availW / Math.max(1, this.toastWidth));
            this.toastContainer.setPosition(w - (compact ? 14 : 18), this.letterboxBarHeight + (compact ? 24 : 28)).setScale(scale);
            return;
        }
        if (this.bossActive) {
            const bossRightX = w / 2 + 140 * bossScale + 12;
            const rightGap = rightOfMuteX - bossRightX;
            if (rightGap >= 220) {
                const scale = Math.min(compact ? 0.84 : 0.96, rightGap / Math.max(1, this.toastWidth));
                this.toastContainer.setPosition(rightOfMuteX, topSafe + (compact ? 20 : 22)).setScale(scale);
            } else {
                const availW = Math.max(180, w * 0.44);
                const scale = Math.min(compact ? 0.80 : 0.90, availW / Math.max(1, this.toastWidth));
                this.toastContainer.setPosition(w - (compact ? 14 : 18), topSafe + (compact ? 58 : 66)).setScale(scale);
            }
            return;
        }
        const statusRightX = leftSafe + 212 * statusScale + 12;
        const availW = Math.max(160, rightOfMuteX - statusRightX);
        const scale = Math.min(compact ? 0.84 : 0.96, availW / Math.max(1, this.toastWidth));
        this.toastContainer.setPosition(rightOfMuteX, topSafe + (compact ? 20 : 22)).setScale(scale);
    }
    layoutLetterbox(w, h) {
        const barH = Math.round(Phaser.Math.Clamp(h * LETTERBOX_HEIGHT_RATIO, LETTERBOX_MIN_HEIGHT, LETTERBOX_MAX_HEIGHT));
        this.letterboxBarHeight = barH;
        const accentColor = this.letterboxMode === 'mission' ? 0xff9f2e : 0x5fffe0;
        this.letterboxTopBg.clear();
        this.letterboxTopBg.fillStyle(0x060b10, 0.95);
        this.letterboxTopBg.fillRect(0, 0, w, barH);
        this.letterboxTopBg.fillStyle(accentColor, 0.88);
        this.letterboxTopBg.fillRect(0, barH - 2, w, 2);
        this.letterboxBottomBg.clear();
        this.letterboxBottomBg.fillStyle(0x060b10, 0.95);
        this.letterboxBottomBg.fillRect(0, 0, w, barH);
        this.letterboxBottomBg.fillStyle(0x5fffe0, 0.82);
        this.letterboxBottomBg.fillRect(0, 0, w, 2);
        const maxContentW = Math.max(240, w - 128);
        const stacked = barH >= 54;
        this.treasureBannerContainer.setPosition(w / 2, barH / 2);
        if (stacked) {
            const titlePx = Math.round(Phaser.Math.Clamp(barH * 0.34, 18, 24));
            const subPx = Math.round(Phaser.Math.Clamp(barH * 0.21, 12, 15));
            const iconR = Math.round(Phaser.Math.Clamp(barH * 0.33, 17, 23));
            this.treasureBannerTitle.setFontSize(`${titlePx}px`);
            this.treasureBannerSub.setFontSize(`${subPx}px`);
            this.treasureBannerDivider.setVisible(false);
            this.treasureBannerIconBg.clear();
            this.treasureBannerIconBg.fillStyle(0x5fffe0, 0.22);
            this.treasureBannerIconBg.fillCircle(0, 0, iconR);
            this.treasureBannerIconBg.lineStyle(2, 0x9effef, 0.92);
            this.treasureBannerIconBg.strokeCircle(0, 0, iconR);
            const textW = Math.max(this.treasureBannerTitle.width, this.treasureBannerSub.width);
            const iconGap = 12;
            const totalW = iconR * 2 + iconGap + textW;
            const iconX = -totalW / 2 + iconR;
            const textX = -totalW / 2 + iconR * 2 + iconGap + textW / 2;
            this.treasureBannerIconBg.setPosition(iconX, 0);
            this.treasureBannerIcon.setPosition(iconX, 0).setScale(iconR * 1.68 / 256);
            this.treasureBannerTitle.setPosition(textX, -Math.round(barH * 0.17));
            this.treasureBannerSub.setPosition(textX, Math.round(barH * 0.21));
            this.treasureBannerContainer.setScale(Math.min(1, maxContentW / Math.max(1, totalW)));
        } else {
            const titlePx = Math.round(Phaser.Math.Clamp(barH * 0.40, 15, 20));
            const subPx = Math.round(Phaser.Math.Clamp(barH * 0.30, 12, 15));
            const iconR = Math.round(Phaser.Math.Clamp(barH * 0.34, 13, 17));
            this.treasureBannerTitle.setFontSize(`${titlePx}px`);
            this.treasureBannerDivider.setFontSize(`${subPx}px`).setVisible(true);
            this.treasureBannerSub.setFontSize(`${subPx}px`);
            this.treasureBannerIconBg.clear();
            this.treasureBannerIconBg.fillStyle(0x5fffe0, 0.22);
            this.treasureBannerIconBg.fillCircle(0, 0, iconR);
            this.treasureBannerIconBg.lineStyle(1.8, 0x9effef, 0.92);
            this.treasureBannerIconBg.strokeCircle(0, 0, iconR);
            const gap = 9;
            const iconDia = iconR * 2;
            const tw = this.treasureBannerTitle.width;
            const dw = this.treasureBannerDivider.width;
            const sw = this.treasureBannerSub.width;
            const totalW = iconDia + gap + tw + gap + dw + gap + sw;
            let cursor = -totalW / 2;
            const iconX = cursor + iconR;
            cursor += iconDia + gap;
            const titleX = cursor + tw / 2;
            cursor += tw + gap;
            const divX = cursor + dw / 2;
            cursor += dw + gap;
            const subX = cursor + sw / 2;
            this.treasureBannerIconBg.setPosition(iconX, 0);
            this.treasureBannerIcon.setPosition(iconX, 0).setScale(iconR * 1.65 / 256);
            this.treasureBannerTitle.setPosition(titleX, 0);
            this.treasureBannerDivider.setPosition(divX, 0);
            this.treasureBannerSub.setPosition(subX, 0);
            this.treasureBannerContainer.setScale(Math.min(1, maxContentW / Math.max(1, totalW)));
        }
        this.missionBannerContainer.setPosition(w / 2, barH / 2);
        if (stacked) {
            const titlePx = Math.round(Phaser.Math.Clamp(barH * 0.33, 17, 23));
            const subPx = Math.round(Phaser.Math.Clamp(barH * 0.21, 12, 15));
            this.missionBannerTitle.setFontSize(`${titlePx}px`).setPosition(0, -Math.round(barH * 0.17));
            this.missionBannerSub.setFontSize(`${subPx}px`).setPosition(0, Math.round(barH * 0.21));
            this.missionBannerDivider.setVisible(false);
            const totalW = Math.max(this.missionBannerTitle.width, this.missionBannerSub.width);
            this.missionBannerContainer.setScale(Math.min(1, maxContentW / Math.max(1, totalW)));
        } else {
            const titlePx = Math.round(Phaser.Math.Clamp(barH * 0.38, 15, 19));
            const subPx = Math.round(Phaser.Math.Clamp(barH * 0.30, 12, 15));
            this.missionBannerTitle.setFontSize(`${titlePx}px`);
            this.missionBannerDivider.setFontSize(`${subPx}px`).setVisible(true);
            this.missionBannerSub.setFontSize(`${subPx}px`);
            const gap = 8;
            const tw = this.missionBannerTitle.width;
            const dw = this.missionBannerDivider.width;
            const sw = this.missionBannerSub.width;
            const totalW = tw + gap + dw + gap + sw;
            let cursor = -totalW / 2;
            const titleX = cursor + tw / 2;
            cursor += tw + gap;
            const divX = cursor + dw / 2;
            cursor += dw + gap;
            const subX = cursor + sw / 2;
            this.missionBannerTitle.setPosition(titleX, 0);
            this.missionBannerDivider.setPosition(divX, 0);
            this.missionBannerSub.setPosition(subX, 0);
            this.missionBannerContainer.setScale(Math.min(1, maxContentW / Math.max(1, totalW)));
        }
    }
    startLetterbox(mode) {
        if (mode === 'mission' && this.letterboxMode === 'treasure' && this.letterboxPhase !== 'hidden') {
            return;
        }
        if (mode === 'treasure') {
            this.toastTimer = 0;
            this.toastContainer.setVisible(false);
        }
        this.letterboxMode = mode;
        this.letterboxPhase = 'in';
        this.letterboxHoldTimer = mode === 'treasure' ? TREASURE_BANNER_HOLD : MISSION_BANNER_HOLD;
        this.treasureBannerContainer.setVisible(mode === 'treasure');
        this.missionBannerContainer.setVisible(mode === 'mission');
        this.letterboxTopContainer.setVisible(true);
        this.letterboxBottomContainer.setVisible(mode === 'treasure' || this.letterboxBottomProgress > 0);
        this.layoutLetterbox(this.scale.width, this.scale.height);
        this.applyLetterboxPositions();
    }
    updateLetterbox(rawDt) {
        if (this.letterboxPhase === 'hidden') return;
        const wantBottom = this.letterboxMode === 'treasure';
        const inRate = 1 / LETTERBOX_IN_SEC;
        const outRate = 1 / LETTERBOX_OUT_SEC;
        if (this.letterboxPhase === 'in') {
            this.letterboxTopProgress = Math.min(1, this.letterboxTopProgress + rawDt * inRate);
            if (wantBottom) {
                this.letterboxBottomProgress = Math.min(1, this.letterboxBottomProgress + rawDt * inRate);
            } else if (this.letterboxBottomProgress > 0) {
                this.letterboxBottomProgress = Math.max(0, this.letterboxBottomProgress - rawDt * outRate);
            }
            const topDone = this.letterboxTopProgress >= 1;
            const bottomDone = wantBottom ? this.letterboxBottomProgress >= 1 : this.letterboxBottomProgress <= 0;
            if (topDone && bottomDone) {
                this.letterboxPhase = 'hold';
            }
        } else if (this.letterboxPhase === 'hold') {
            this.letterboxHoldTimer -= rawDt;
            if (this.letterboxHoldTimer <= 0) {
                this.letterboxHoldTimer = 0;
                this.letterboxPhase = 'out';
            }
        } else if (this.letterboxPhase === 'out') {
            this.letterboxTopProgress = Math.max(0, this.letterboxTopProgress - rawDt * outRate);
            this.letterboxBottomProgress = Math.max(0, this.letterboxBottomProgress - rawDt * outRate);
            if (this.letterboxTopProgress <= 0 && this.letterboxBottomProgress <= 0) {
                this.letterboxPhase = 'hidden';
                this.letterboxMode = 'none';
                this.letterboxTopContainer.setVisible(false);
                this.letterboxBottomContainer.setVisible(false);
                this.treasureBannerContainer.setVisible(false);
                this.missionBannerContainer.setVisible(false);
                this.positionToast();
                return;
            }
        }
        this.applyLetterboxPositions();
    }
    applyLetterboxPositions() {
        const h = this.scale.height;
        const barH = this.letterboxBarHeight;
        const topEase = 1 - Math.pow(1 - this.letterboxTopProgress, 3);
        const bottomEase = 1 - Math.pow(1 - this.letterboxBottomProgress, 3);
        this.letterboxTopContainer.setVisible(this.letterboxTopProgress > 0 || this.letterboxPhase !== 'hidden').setPosition(0, -barH * (1 - topEase));
        const showBottom = this.letterboxBottomProgress > 0 || this.letterboxMode === 'treasure' && this.letterboxPhase !== 'hidden';
        this.letterboxBottomContainer.setVisible(showBottom).setPosition(0, h - barH * bottomEase);
    }
    startOpeningCutscene() {
        this.screenState = 'cutscene';
        this.cutsceneTimer = 0;
        this.cutsceneStage = 0;
        this.cutsceneSkipContainer.setVisible(true);
        this.setTouchControlsVisible(false);
        this.hero.setPosition(HERO_START.x, HERO_START.y);
        this.hero.setVelocity(0, 0);
        this.hero.setTexture('hero');
        this.hero.setFlipX(false);
        this.girlfriend.setPosition(GIRLFRIEND_CUTSCENE_START.x, GIRLFRIEND_CUTSCENE_START.y);
        this.girlfriend.setTexture('girlfriend');
        this.girlfriend.setFlipX(false);
        this.boss.setPosition(630, HERO_START.y);
        this.boss.setVelocity(0, 0);
        this.boss.setFlipX(true);
        this.boss.play('boss_walk_anim');
    }
    skipCutscene() {
        if (this.screenState !== 'cutscene') return;
        soundManager.unlock();
        this.finishOpeningCutscene();
    }
    finishOpeningCutscene() {
        this.hideSpeech();
        this.cutsceneSkipContainer.setVisible(false);
        this.setTouchControlsVisible(true);
        this.screenState = 'playing';
        this.girlfriend.setPosition(BOSS_ARENA.girlfriendBalconyX, BOSS_ARENA.girlfriendBalconyY + 2);
        this.girlfriend.stop();
        this.girlfriend.setTexture('girlfriend');
        this.girlfriend.setFlipX(false);
        this.boss.stop();
        this.boss.setTexture('boss');
        this.boss.setScale(BOSS_SCALE);
        this.boss.setFlipX(false);
        this.boss.setRotation(0);
        this.boss.setPosition(BOSS_ARENA.bossSpawnX, BOSS_ARENA.floorY);
        this.boss.setVelocity(0, 0);
        this.syncBossHitbox('normal');
        this.startLetterbox('mission');
        this.syncStateSnapshot();
    }
    setTouchControlsVisible(visible) {
        this.touchLeftBtn.setVisible(visible);
        this.touchRightBtn.setVisible(visible);
        this.touchJumpBtn.setVisible(visible);
    }
    update(_time, delta) {
        const rawDt = Math.min(delta, 40) / 1000;
        if (this.toastTimer > 0) {
            this.toastTimer -= rawDt;
            if (this.toastTimer <= 0) {
                this.toastTimer = 0;
                this.toastContainer.setVisible(false);
            }
        }
        this.updateLetterbox(rawDt);
        if (this.windFruit && this.windFruit.active) {
            const t = this.time.now;
            const bob = Math.sin(t * 0.004) * 11;
            const breath = 1 + Math.sin(t * 0.0055) * 0.075;
            const fy = WIND_FRUIT_POS.y + bob;
            this.windFruit.setY(fy);
            this.windFruit.setScale(WIND_FRUIT_SCALE * breath);
            this.windFruit.setRotation(Math.sin(t * 0.003) * 0.065);
            if (this.windFruitOuterGlow) {
                this.windFruitOuterGlow.setY(fy);
                this.windFruitOuterGlow.setScale(1 + Math.sin(t * 0.0045 + 0.8) * 0.16);
                this.windFruitOuterGlow.setAlpha(0.14 + (Math.sin(t * 0.0045) * 0.5 + 0.5) * 0.10);
            }
            if (this.windFruitGlow) {
                this.windFruitGlow.setY(fy);
                this.windFruitGlow.setScale(1 + Math.sin(t * 0.007) * 0.14);
            }
            if (this.windFruitRing) {
                const ringPhase = t * 0.0011 % 1;
                this.windFruitRing.setY(fy);
                this.windFruitRing.setScale(0.85 + ringPhase * 0.65);
                this.windFruitRing.setAlpha((1 - ringPhase) * 0.72);
            }
            if (this.windFruitLabel) {
                this.windFruitLabel.setY(fy - 78);
            }
            for(let i = 0; i < this.windFruitOrbiters.length; i++){
                const orb = this.windFruitOrbiters[i];
                if (!orb.active) continue;
                const angle = t * 0.0026 + i * Math.PI * 2 / this.windFruitOrbiters.length;
                orb.setPosition(WIND_FRUIT_POS.x + Math.cos(angle) * 62, fy + Math.sin(angle) * 44);
                orb.setRotation(angle * 1.4);
            }
        }
        if (this.screenState === 'cutscene') {
            this.updateCutscene(rawDt);
            this.syncStateSnapshot();
            return;
        }
        if (this.screenState === 'victory') {
            this.updateVictoryCelebration(rawDt);
            this.updateHeroWindAura(rawDt);
            this.syncStateSnapshot();
            return;
        }
        if (this.hitstopTimer > 0) {
            this.hitstopTimer -= rawDt;
            this.updateHeroWindAura(0);
            if (this.hitstopTimer <= 0) {
                this.hitstopTimer = 0;
                this.physics.world.resume();
                if (this.slowmoPending) {
                    this.slowmoPending = false;
                    this.slowmoHoldTimer = WIND_FRUIT_SLOWMO_HOLD;
                    this.slowmoRecoverTimer = WIND_FRUIT_SLOWMO_RECOVER;
                    this.applyWorldTimeScale(WIND_FRUIT_SLOWMO_SCALE);
                } else if (this.anims) {
                    this.anims.globalTimeScale = this.worldTimeScale;
                }
            }
            this.syncStateSnapshot();
            return;
        }
        this.updateSlowMotion(rawDt);
        const worldDt = rawDt * this.worldTimeScale;
        this.elapsedSeconds += rawDt;
        this.updateMovingPlatforms(worldDt);
        this.updateHero(worldDt);
        this.updatePatrolEnemies(worldDt);
        this.updateHeroWindAura(worldDt);
        this.checkWindFruitPickup();
        this.checkCheckpoints();
        this.checkBossTrigger();
        this.updateBoss(worldDt);
        this.syncStateSnapshot();
    }
    applyWorldTimeScale(scale) {
        const safeScale = Phaser.Math.Clamp(scale, 0.05, 1);
        this.worldTimeScale = safeScale;
        if (this.physics?.world) {
            this.physics.world.timeScale = 1 / safeScale;
        }
        if (this.anims) {
            this.anims.globalTimeScale = safeScale;
        }
        if (this.tweens) {
            this.tweens.timeScale = safeScale;
        }
        if (this.time) {
            this.time.timeScale = safeScale;
        }
    }
    resetWorldTimeScale() {
        this.slowmoPending = false;
        this.slowmoHoldTimer = 0;
        this.slowmoRecoverTimer = 0;
        this.applyWorldTimeScale(1);
    }
    updateSlowMotion(rawDt) {
        if (this.slowmoHoldTimer > 0) {
            this.slowmoHoldTimer -= rawDt;
            if (this.slowmoHoldTimer <= 0) {
                const overflow = -this.slowmoHoldTimer;
                this.slowmoHoldTimer = 0;
                if (this.slowmoRecoverTimer > 0 && overflow > 0) {
                    this.slowmoRecoverTimer = Math.max(0, this.slowmoRecoverTimer - overflow);
                    const p = 1 - this.slowmoRecoverTimer / WIND_FRUIT_SLOWMO_RECOVER;
                    const eased = p * p * (3 - 2 * p);
                    this.applyWorldTimeScale(Phaser.Math.Linear(WIND_FRUIT_SLOWMO_SCALE, 1, eased));
                }
            }
            return;
        }
        if (this.slowmoRecoverTimer > 0) {
            this.slowmoRecoverTimer = Math.max(0, this.slowmoRecoverTimer - rawDt);
            if (this.slowmoRecoverTimer <= 0) {
                this.applyWorldTimeScale(1);
            } else {
                const p = 1 - this.slowmoRecoverTimer / WIND_FRUIT_SLOWMO_RECOVER;
                const eased = p * p * (3 - 2 * p);
                this.applyWorldTimeScale(Phaser.Math.Linear(WIND_FRUIT_SLOWMO_SCALE, 1, eased));
            }
        }
    }
    updateMovingPlatforms(dt) {
        const heroBody = this.hero.body;
        for (const mp of this.movingPlatforms){
            mp.time += dt;
            const angle = (mp.def.phase ?? 0) + mp.time * mp.def.speed;
            const newCx = mp.def.x + (mp.def.axis === 'x' ? Math.sin(angle) * mp.def.range : 0);
            const newTopY = mp.def.y + (mp.def.axis === 'y' ? Math.sin(angle) * mp.def.range : 0);
            mp.deltaX = newCx - mp.lastX;
            mp.deltaY = newTopY - mp.lastY;
            mp.lastX = newCx;
            mp.lastY = newTopY;
            const platBody = mp.collider.body;
            const prevLeft = platBody.position.x;
            const prevTop = platBody.position.y;
            const newLeft = newCx - mp.def.width / 2;
            mp.collider.setPosition(newCx, newTopY + mp.def.height / 2);
            platBody.prev.set(prevLeft, prevTop);
            platBody.position.set(newLeft, newTopY);
            mp.visual.setPosition(newLeft, newTopY - 12);
            mp.trim.setPosition(newCx, newTopY);
            if (this.ridingPlatform === mp) {
                const stillOnTop = heroBody.velocity.y >= -20 && heroBody.right > newLeft - 14 && heroBody.left < newLeft + mp.def.width + 14 && Math.abs(heroBody.bottom - prevTop) <= 18;
                if (stillOnTop) {
                    this.hero.x += mp.deltaX;
                    if (mp.deltaY !== 0) {
                        this.hero.y += mp.deltaY;
                    }
                    heroBody.position.x += mp.deltaX;
                    heroBody.position.y += mp.deltaY;
                    heroBody.prev.x += mp.deltaX;
                    heroBody.prev.y += mp.deltaY;
                } else {
                    this.ridingPlatform = null;
                }
            }
        }
    }
    updatePatrolEnemies(dt) {
        for (const enemy of this.patrolEnemies){
            if (!enemy.alive) continue;
            enemy.sprite.x += enemy.dir * enemy.def.speed * dt;
            if (enemy.sprite.x <= enemy.def.minX) {
                enemy.sprite.x = enemy.def.minX;
                enemy.dir = 1;
            } else if (enemy.sprite.x >= enemy.def.maxX) {
                enemy.sprite.x = enemy.def.maxX;
                enemy.dir = -1;
            }
            enemy.sprite.setFlipX(enemy.dir < 0);
        }
    }
    onHeroPatrolOverlap(enemy) {
        if (!enemy.alive || this.screenState !== 'playing') return;
        const heroBody = this.hero.body;
        const enemyBody = enemy.sprite.body;
        if (heroBody.velocity.y >= -30 && heroBody.bottom <= enemyBody.top + enemyBody.height * 0.68) {
            enemy.alive = false;
            enemyBody.enable = false;
            heroBody.setVelocityY(-470);
            this.jumpsRemaining = this.hasDoubleJump ? 1 : 0;
            this.score += 150;
            soundManager.playEnemyStomp();
            vibrate(18);
            this.spawnSparkleBurst(enemy.sprite.x, enemy.sprite.y - 30, 10, 0xffe042);
            enemy.sprite.stop();
            enemy.sprite.setTint(0xffffff).setTintMode(Phaser.TintModes.FILL);
            this.tweens.add({
                targets: enemy.sprite,
                scaleX: PATROL_ENEMY_SCALE * 1.35,
                scaleY: PATROL_ENEMY_SCALE * 0.35,
                alpha: 0,
                duration: 220,
                ease: 'Quad.easeOut',
                onComplete: ()=>{
                    enemy.sprite.setVisible(false);
                }
            });
            return;
        }
        this.damageHero(this.hero.x < enemy.sprite.x ? -1 : 1);
    }
    updateCutscene(dt) {
        this.cutsceneTimer += dt;
        if (Phaser.Input.Keyboard.JustDown(this.keySpace) || Phaser.Input.Keyboard.JustDown(this.keyEnter)) {
            this.skipCutscene();
            return;
        }
        if (this.cutsceneStage === 0) {
            this.boss.setVelocityX(-230);
            if (this.boss.x <= GIRLFRIEND_CUTSCENE_START.x + 56 || this.cutsceneTimer >= 1.1) {
                this.boss.setVelocityX(0);
                this.cutsceneStage = 1;
                this.cutsceneTimer = 0;
                this.showSpeech(this.boss.x, this.boss.y - 160, '哈哈哈！奶茶妹妹归我啦！');
                soundManager.playBossRoll();
            }
        } else if (this.cutsceneStage === 1) {
            if (this.cutsceneTimer >= 0.95) {
                this.cutsceneStage = 2;
                this.cutsceneTimer = 0;
                this.boss.setFlipX(false);
                this.boss.play('boss_walk_anim');
                this.showSpeech(this.girlfriend.x, this.girlfriend.y - 115, '救命呀！');
            }
        } else if (this.cutsceneStage === 2) {
            this.boss.setVelocityX(430);
            this.girlfriend.setPosition(this.boss.x + 42, this.boss.y - 44);
            this.girlfriend.setRotation(-0.18);
            this.showSpeech(this.girlfriend.x, this.girlfriend.y - 100, '救命呀！');
            if (this.boss.x > 840 || this.cutsceneTimer >= 1.1) {
                this.cutsceneStage = 3;
                this.cutsceneTimer = 0;
                this.girlfriend.setRotation(0);
                this.showSpeech(this.hero.x + 20, this.hero.y - 110, '小美！别跑，我来救你！');
                this.hero.setVelocityY(-280);
                soundManager.playJump();
            }
        } else if (this.cutsceneStage === 3) {
            if (this.cutsceneTimer >= 1.05) {
                this.finishOpeningCutscene();
            }
        }
    }
    readMovementInput() {
        let moveX = 0;
        if (this.cursors.left.isDown || this.keyA.isDown || this.touchLeft) moveX -= 1;
        if (this.cursors.right.isDown || this.keyD.isDown || this.touchRight) moveX += 1;
        let gpJump = false;
        try {
            const pads = navigator.getGamepads ? navigator.getGamepads() : [];
            const pad = pads?.[0];
            if (pad) {
                if (pad.axes[0] < -0.3 || pad.buttons[14]?.pressed) moveX = -1;
                if (pad.axes[0] > 0.3 || pad.buttons[15]?.pressed) moveX = 1;
                if (pad.buttons[0]?.pressed || pad.buttons[1]?.pressed) gpJump = true;
            }
        } catch  {}
        const kbJump = this.cursors.up.isDown || this.keyW.isDown || this.keySpace.isDown;
        const jumpPressed = kbJump || this.touchJumpHeld || gpJump;
        const jumpJustPressed = jumpPressed && !this.prevJumpPressed;
        const jumpJustReleased = !jumpPressed && this.prevJumpPressed;
        this.prevJumpPressed = jumpPressed;
        this.prevGamepadJump = gpJump;
        void this.prevGamepadJump;
        return {
            moveX,
            jumpPressed,
            jumpJustPressed,
            jumpJustReleased
        };
    }
    updateHero(dt) {
        const body = this.hero.body;
        const onGround = body.blocked.down || body.touching.down;
        if (this.invulnTimer > 0) {
            this.invulnTimer -= dt;
            this.hero.setAlpha(Math.floor(this.invulnTimer * 16) % 2 === 0 ? 0.5 : 1);
            if (this.invulnTimer <= 0) {
                this.hero.setAlpha(1);
            }
        }
        if (this.hurtLockTimer > 0) {
            this.hurtLockTimer -= dt;
        }
        const { moveX, jumpJustPressed, jumpJustReleased } = this.readMovementInput();
        if (onGround) {
            if (this.coyoteTimer <= 0 && body.velocity.y >= 0) {
                this.tweens.add({
                    targets: this.hero,
                    scaleX: HERO_SCALE * 1.14,
                    scaleY: HERO_SCALE * 0.88,
                    duration: 65,
                    yoyo: true
                });
            }
            this.coyoteTimer = COYOTE_TIME;
            this.jumpsRemaining = this.hasDoubleJump ? 2 : 1;
            this.airborneDebounce = 0;
        } else {
            this.coyoteTimer = Math.max(0, this.coyoteTimer - dt);
            this.airborneDebounce += dt;
        }
        if (jumpJustPressed) {
            this.jumpBufferTimer = JUMP_BUFFER_TIME;
        } else {
            this.jumpBufferTimer = Math.max(0, this.jumpBufferTimer - dt);
        }
        if (this.hurtLockTimer <= 0) {
            const targetVx = moveX * MOVE_SPEED;
            const accel = onGround ? 2600 : 1850;
            const diff = targetVx - body.velocity.x;
            const maxStep = accel * dt;
            if (Math.abs(diff) <= maxStep) {
                body.setVelocityX(targetVx);
            } else {
                body.setVelocityX(body.velocity.x + Math.sign(diff) * maxStep);
            }
            if (moveX !== 0) {
                this.hero.setFlipX(moveX < 0);
            }
        }
        if (this.jumpBufferTimer > 0 && this.hurtLockTimer <= 0) {
            if (this.coyoteTimer > 0) {
                this.ridingPlatform = null;
                body.setVelocityY(JUMP_VEL);
                this.coyoteTimer = 0;
                this.jumpBufferTimer = 0;
                this.jumpsRemaining = this.hasDoubleJump ? 1 : 0;
                soundManager.playJump();
                this.spawnDustBurst(this.hero.x, this.hero.y, 6, 0xfff5d6);
                this.tweens.add({
                    targets: this.hero,
                    scaleX: HERO_SCALE * 0.86,
                    scaleY: HERO_SCALE * 1.15,
                    duration: 85,
                    yoyo: true
                });
            } else if (this.hasDoubleJump && this.jumpsRemaining > 0) {
                this.ridingPlatform = null;
                body.setVelocityY(DOUBLE_JUMP_VEL);
                this.jumpBufferTimer = 0;
                this.jumpsRemaining = 0;
                soundManager.playDoubleJump();
                vibrate(14);
                this.spawnDoubleJumpWindRing(this.hero.x, this.hero.y - 4);
                this.spawnHeroAfterimage();
                this.doubleJumpAfterimageTimer = 0.24;
                this.doubleJumpAfterimageStep = 0.048;
                this.tweens.add({
                    targets: this.hero,
                    scaleX: HERO_SCALE * 0.82,
                    scaleY: HERO_SCALE * 1.20,
                    duration: 95,
                    yoyo: true
                });
            }
        }
        if (this.doubleJumpAfterimageTimer > 0) {
            this.doubleJumpAfterimageTimer -= dt;
            this.doubleJumpAfterimageStep -= dt;
            if (this.doubleJumpAfterimageStep <= 0) {
                this.doubleJumpAfterimageStep = 0.048;
                this.spawnHeroAfterimage();
            }
        }
        if (jumpJustReleased && body.velocity.y < -220) {
            body.setVelocityY(body.velocity.y * 0.56);
        }
        if (!onGround && this.airborneDebounce > 0.04) {
            const curKey = this.hero.anims.currentAnim?.key;
            if (body.velocity.y < -60) {
                if (curKey !== 'hero_jump_up') {
                    this.hero.play('hero_jump_up', true);
                }
            } else if (curKey !== 'hero_jump_air') {
                this.hero.play('hero_jump_air', true);
            }
        } else if (Math.abs(body.velocity.x) > 25) {
            this.hero.play('hero_run_anim', true);
            const speedRatio = Phaser.Math.Clamp(Math.abs(body.velocity.x) / MOVE_SPEED, 0.65, 1.35);
            this.hero.anims.timeScale = speedRatio;
        } else {
            if (this.hero.anims.isPlaying) {
                this.hero.stop();
            }
            if (this.hero.texture.key !== 'hero') {
                this.hero.setTexture('hero');
                this.syncHeroHitbox();
            }
        }
        if (this.hero.y > DEATH_Y) {
            this.respawnHeroAtCheckpoint(true);
        }
    }
    checkWindFruitPickup() {
        if (!this.windFruit || !this.windFruit.active) return;
        const dist = Phaser.Math.Distance.Between(this.hero.x, this.hero.y - 42, this.windFruit.x, this.windFruit.y);
        if (dist < 78) {
            this.collectWindFruit();
        }
    }
    collectWindFruit() {
        if (this.hasDoubleJump) return;
        this.hasDoubleJump = true;
        this.jumpsRemaining = 2;
        this.score += 500;
        const fx = this.windFruit?.x ?? this.hero.x;
        const fy = this.windFruit?.y ?? this.hero.y - 42;
        if (this.windFruit) {
            const label = this.windFruit.getData('label');
            label?.destroy();
            this.windFruit.destroy();
            this.windFruit = undefined;
        }
        this.windFruitLabel = undefined;
        if (this.windFruitGlow) {
            this.windFruitGlow.destroy();
            this.windFruitGlow = undefined;
        }
        if (this.windFruitOuterGlow) {
            this.windFruitOuterGlow.destroy();
            this.windFruitOuterGlow = undefined;
        }
        if (this.windFruitRing) {
            this.windFruitRing.destroy();
            this.windFruitRing = undefined;
        }
        for (const orb of this.windFruitOrbiters){
            if (orb.active) orb.destroy();
        }
        this.windFruitOrbiters = [];
        this.respawnPoint = {
            x: WIND_FRUIT_RESPAWN.x,
            y: WIND_FRUIT_RESPAWN.y
        };
        this.hitstopTimer = WIND_FRUIT_HITSTOP;
        this.slowmoPending = true;
        this.slowmoHoldTimer = 0;
        this.slowmoRecoverTimer = 0;
        this.physics.world.pause();
        if (this.anims) {
            this.anims.globalTimeScale = 0;
        }
        this.spawnWindFruitPickupEffect(fx, fy);
        this.cameras.main.flash(180, 185, 255, 245, false);
        this.cameras.main.shake(140, 0.006);
        this.hero.setTint(0xd8fff9).setTintMode(Phaser.TintModes.FILL);
        this.time.delayedCall(140, ()=>{
            if (this.hero && this.hero.active) {
                this.hero.clearTint().setTintMode(Phaser.TintModes.MULTIPLY);
            }
        });
        this.heroAuraHalo.setVisible(true);
        this.heroOutlineGlow.setVisible(true);
        this.updateHeroWindAura(0);
        soundManager.playWindFruit();
        vibrate(30);
        this.skillBadgeContainer.setVisible(true);
        this.touchJumpRing.setVisible(true);
        this.showTreasureBanner();
    }
    showTreasureBanner() {
        this.startLetterbox('treasure');
    }
    updateHeroWindAura(dt) {
        if (!this.hasDoubleJump) {
            this.heroAuraHalo.setVisible(false);
            this.heroOutlineGlow.setVisible(false);
            return;
        }
        const t = this.time.now;
        const pulse = Math.sin(t * 0.008) * 0.035;
        const ready = this.jumpsRemaining > 0;
        const heroAlpha = this.hero.alpha;
        if (this.heroOutlineGlow.texture.key !== this.hero.texture.key || this.heroOutlineGlow.frame.name !== this.hero.frame.name) {
            this.heroOutlineGlow.setTexture(this.hero.texture.key, this.hero.frame.name);
        }
        this.heroOutlineGlow.setVisible(true).setPosition(this.hero.x, this.hero.y + 3).setFlipX(this.hero.flipX).setScale(this.hero.scaleX * (1.14 + pulse), this.hero.scaleY * (1.10 + pulse)).setTint(ready ? 0x5fffe0 : 0x38b8a8).setTintMode(Phaser.TintModes.FILL).setAlpha((ready ? 0.44 + Math.sin(t * 0.01) * 0.08 : 0.24) * heroAlpha);
        this.heroAuraHalo.setVisible(true).setPosition(this.hero.x, this.hero.y - 44).setScale((ready ? 1.0 : 0.84) + Math.sin(t * 0.0065) * 0.09).setAlpha((ready ? 0.24 : 0.12) * heroAlpha);
        if (dt <= 0) return;
        const body = this.hero.body;
        const speed = Math.hypot(body.velocity.x, body.velocity.y);
        const interval = speed > 45 ? 0.048 : 0.26;
        this.heroTrailTimer += dt;
        if (this.heroTrailTimer >= interval) {
            this.heroTrailTimer = 0;
            const behindDir = this.hero.flipX ? 1 : -1;
            const px = this.hero.x + (speed > 45 ? behindDir * Phaser.Math.Between(10, 22) : Phaser.Math.Between(-24, 24));
            const py = this.hero.y - Phaser.Math.Between(14, 68);
            const useStar = Math.random() < 0.28;
            const p = this.add.image(px, py, useStar ? 'p_star' : 'p_circle').setTint(useStar ? 0xd8fff9 : 0x5fffe0).setScale(useStar ? Phaser.Math.FloatBetween(0.24, 0.42) : Phaser.Math.FloatBetween(0.22, 0.40)).setAlpha(ready ? 0.82 : 0.48).setDepth(10);
            this.hudCam.ignore(p);
            this.tweens.add({
                targets: p,
                x: px + (speed > 45 ? behindDir * Phaser.Math.Between(16, 36) : Phaser.Math.Between(-10, 10)),
                y: py - Phaser.Math.Between(12, 32),
                scale: 0.05,
                alpha: 0,
                duration: Phaser.Math.Between(260, 420),
                ease: 'Sine.easeOut',
                onComplete: ()=>p.destroy()
            });
        }
    }
    checkCheckpoints() {
        for (const cp of this.checkpoints){
            if (cp.activated) continue;
            if (Math.abs(this.hero.x - cp.x) < 62 && Math.abs(this.hero.y - cp.y) < 110) {
                cp.activated = true;
                cp.flagSprite.clearTint();
                this.respawnPoint = {
                    x: cp.x,
                    y: cp.y - 16
                };
                this.heroHp = this.heroMaxHp;
                this.updateHpHud();
                this.score += 200;
                soundManager.playCheckpoint();
                this.spawnSparkleBurst(cp.x, cp.y - 70, 12, 0xffe042);
                this.showToast('存档点已激活！', '生命值已回满，安心向前冲刺吧！', 2.2, 0xd97706);
            }
        }
    }
    checkBossTrigger() {
        if (this.bossActive || this.bossPhase === 'defeated') return;
        if (this.hero.x >= BOSS_ARENA.triggerX) {
            this.startBossFight();
        }
    }
    startBossFight() {
        this.bossActive = true;
        this.screenState = 'boss';
        this.bossPhase = 'intro';
        this.bossTimer = 1.35;
        this.bossHp = this.bossMaxHp;
        this.arenaLeftGate.body.enable = true;
        this.arenaLeftGateVisual.setVisible(true);
        this.bossBarContainer.setVisible(true);
        this.redrawBossBar();
        this.respawnPoint = {
            x: PRE_BOSS_RESPAWN.x,
            y: PRE_BOSS_RESPAWN.y
        };
        soundManager.setBgmTempo(1.12);
        soundManager.playBossRoll();
        this.showSpeech(this.boss.x - 10, this.boss.y - 165, '想救奶茶妹妹？接我滚球冲刺！');
        this.showToast('首领战：刺猬大王！', '躲开滚动冲刺，等它撞墙眩晕后踩它的头！', 3.4, 0x7b2cbf);
    }
    updateBoss(dt) {
        if (!this.bossActive || this.bossPhase === 'waiting' || this.bossPhase === 'defeated') {
            return;
        }
        const body = this.boss.body;
        this.bossTimer -= dt;
        if (this.bossPhase === 'intro') {
            body.setVelocityX(0);
            if (this.bossTimer <= 0) {
                this.hideSpeech();
                this.enterBossTelegraph();
            }
        } else if (this.bossPhase === 'telegraph') {
            body.setVelocityX(0);
            this.bossExclamation.setPosition(this.boss.x, this.boss.y - 135).setVisible(true);
            this.boss.setRotation(Math.sin(this.time.now * 0.05) * 0.14);
            if (this.bossTimer <= 0) {
                this.bossExclamation.setVisible(false);
                this.enterBossRolling();
            }
        } else if (this.bossPhase === 'rolling') {
            const rollSpeed = 450 + (this.bossMaxHp - this.bossHp) * 55;
            body.setVelocityX(this.bossDir * rollSpeed);
            this.boss.rotation += this.bossDir * 14 * dt;
            if (this.bossDir < 0 && this.boss.x <= BOSS_ARENA.leftWallX + 76 || this.bossDir > 0 && this.boss.x >= BOSS_ARENA.rightWallX - 76) {
                this.onBossHitWall(this.bossDir < 0 ? 'left' : 'right');
            }
        } else if (this.bossPhase === 'dizzy') {
            body.setVelocityX(body.velocity.x * 0.88);
            const t = this.time.now * 0.006;
            for(let i = 0; i < this.dizzyStars.length; i++){
                const angle = t + i * Math.PI * 2 / 3;
                this.dizzyStars[i].setVisible(true).setPosition(this.boss.x + Math.cos(angle) * 44, this.boss.y - 152 + Math.sin(angle) * 14);
            }
            if (!this.bossHasShownDizzyHint) {
                this.bossHintContainer.setVisible(true);
            }
            if (this.bossTimer <= 0) {
                this.hideDizzyVisuals();
                this.enterBossTelegraph();
            }
        } else if (this.bossPhase === 'hurt') {
            body.setVelocityX(0);
            if (this.bossTimer <= 0) {
                this.boss.clearTint().setTintMode(Phaser.TintModes.MULTIPLY);
                this.enterBossTelegraph();
            }
        }
    }
    enterBossTelegraph() {
        this.bossPhase = 'telegraph';
        this.bossTimer = 0.78;
        this.bossDir = this.hero.x < this.boss.x ? -1 : 1;
        this.boss.stop();
        this.boss.setTexture('boss_roll');
        this.boss.setOrigin(0.5, 0.5);
        this.boss.setScale(BOSS_ROLL_SCALE);
        this.boss.y = BOSS_ARENA.floorY - 48;
        this.syncBossHitbox('roll');
        this.spawnDustBurst(this.boss.x, BOSS_ARENA.floorY, 8, 0xe8d5b7);
        soundManager.playBossRoll();
    }
    enterBossRolling() {
        this.bossPhase = 'rolling';
        this.bossTimer = 4.0;
        soundManager.playBossRoll();
    }
    onBossHitWall(side) {
        if (this.bossPhase !== 'rolling') return;
        if (side === 'left' && this.bossDir > 0 || side === 'right' && this.bossDir < 0) return;
        this.bossPhase = 'dizzy';
        this.bossTimer = 4.2;
        const body = this.boss.body;
        body.setVelocity(side === 'left' ? 120 : -120, -240);
        this.boss.setTexture('boss_dizzy');
        this.boss.setOrigin(0.5, 1);
        this.boss.setScale(BOSS_SCALE);
        this.boss.setRotation(0);
        this.boss.setFlipX(side === 'right');
        this.boss.y = BOSS_ARENA.floorY;
        this.syncBossHitbox('dizzy');
        soundManager.playBossCrash();
        vibrate(30);
        this.cameras.main.shake(220, 0.012);
        this.spawnDustBurst(side === 'left' ? BOSS_ARENA.leftWallX + 24 : BOSS_ARENA.rightWallX - 24, BOSS_ARENA.floorY - 40, 14, 0xfff0c9);
    }
    hideDizzyVisuals() {
        this.dizzyStars.forEach((s)=>s.setVisible(false));
        this.bossHintContainer.setVisible(false);
    }
    onHeroBossOverlap() {
        if (!this.bossActive || this.bossPhase === 'defeated' || this.bossPhase === 'intro') return;
        const heroBody = this.hero.body;
        const bossBody = this.boss.body;
        if (this.bossPhase === 'dizzy') {
            const heroFeetY = heroBody.bottom;
            const bossMidY = bossBody.top + bossBody.height * 0.62;
            if (heroBody.velocity.y >= -40 && heroFeetY <= bossMidY + 26) {
                this.stompBoss();
            }
            return;
        }
        if (this.bossPhase === 'rolling' || this.bossPhase === 'telegraph') {
            this.damageHero(this.hero.x < this.boss.x ? -1 : 1);
        }
    }
    stompBoss() {
        this.bossHasShownDizzyHint = true;
        this.hideDizzyVisuals();
        this.bossHp = Math.max(0, this.bossHp - 1);
        this.score += 400;
        this.redrawBossBar();
        const heroBody = this.hero.body;
        heroBody.setVelocityY(-580);
        heroBody.setVelocityX(this.hero.x < this.boss.x ? -180 : 180);
        this.jumpsRemaining = this.hasDoubleJump ? 1 : 0;
        this.boss.setTint(0xffffff).setTintMode(Phaser.TintModes.FILL);
        this.tweens.add({
            targets: this.boss,
            scaleX: BOSS_SCALE * 1.25,
            scaleY: BOSS_SCALE * 0.72,
            duration: 110,
            yoyo: true
        });
        soundManager.playBossHit();
        vibrate(35);
        this.cameras.main.shake(180, 0.01);
        this.spawnSparkleBurst(this.boss.x, this.boss.y - 90, 16, 0xffe042);
        if (this.bossHp <= 0) {
            this.defeatBoss();
        } else {
            this.bossPhase = 'hurt';
            this.bossTimer = 0.68;
            this.showToast(`漂亮！还差 ${this.bossHp} 下！`, '继续躲避滚动冲刺，等它撞墙眩晕！', 2.0, 0xe86c1a);
        }
    }
    defeatBoss() {
        this.bossPhase = 'defeated';
        this.bossActive = false;
        this.score += 1000;
        this.hideDizzyVisuals();
        this.bossExclamation.setVisible(false);
        this.bossBarContainer.setVisible(false);
        const bossBody = this.boss.body;
        bossBody.enable = false;
        this.tweens.add({
            targets: this.boss,
            x: this.boss.x + 260,
            y: this.boss.y - 420,
            angle: 720,
            alpha: 0,
            duration: 950,
            ease: 'Quad.easeIn',
            onComplete: ()=>{
                this.boss.setVisible(false);
            }
        });
        this.arenaLeftGate.body.enable = false;
        this.arenaLeftGateVisual.setVisible(false);
        this.startVictoryCelebration();
    }
    startVictoryCelebration() {
        this.screenState = 'victory';
        this.setTouchControlsVisible(false);
        this.touchLeft = false;
        this.touchRight = false;
        this.touchJumpHeld = false;
        const heroBody = this.hero.body;
        heroBody.setVelocityX(0);
        soundManager.setBgmTempo(1.0);
        soundManager.playVictory();
        vibrate(40);
        const meetX = Phaser.Math.Clamp(this.hero.x + 88, BOSS_ARENA.leftWallX + 160, BOSS_ARENA.rightWallX - 110);
        this.hero.setFlipX(false);
        this.tweens.add({
            targets: this.girlfriend,
            x: meetX,
            y: BOSS_ARENA.floorY,
            duration: 750,
            ease: 'Bounce.easeOut',
            onComplete: ()=>{
                this.girlfriend.setFlipX(true);
                this.girlfriend.play('girlfriend_cheer_anim');
                this.showSpeech((this.hero.x + this.girlfriend.x) / 2, BOSS_ARENA.floorY - 125, '太棒啦！谢谢你来救我！');
                this.spawnHeartBurst((this.hero.x + this.girlfriend.x) / 2, BOSS_ARENA.floorY - 80);
            }
        });
        this.spawnConfettiWave();
        this.time.delayedCall(1300, ()=>{
            if (this.screenState !== 'victory') return;
            this.victoryShown = true;
            const stats = this.victoryOverlay.getByName('victoryStats');
            if (stats) {
                const secs = Math.max(1, Math.round(this.elapsedSeconds));
                stats.setText(`用时：${secs} 秒   ·   已获得风之果 ✦`);
            }
            this.victoryOverlay.setVisible(true);
            this.victoryOverlay.setAlpha(0);
            this.tweens.add({
                targets: this.victoryOverlay,
                alpha: 1,
                duration: 320
            });
        });
    }
    updateVictoryCelebration(dt) {
        const heroBody = this.hero.body;
        heroBody.setVelocityX(0);
        if (heroBody.blocked.down) {
            heroBody.setVelocityY(-260);
            this.hero.play('hero_jump_up', true);
        }
        this.confettiTimer += dt;
        if (this.confettiTimer >= 0.45) {
            this.confettiTimer = 0;
            this.spawnConfettiWave();
            this.spawnHeartBurst((this.hero.x + this.girlfriend.x) / 2, BOSS_ARENA.floorY - 90);
        }
        void this.victoryShown;
    }
    damageHero(pushDir) {
        if (this.invulnTimer > 0) return;
        this.heroHp = Math.max(0, this.heroHp - 1);
        this.updateHpHud();
        this.invulnTimer = 1.45;
        this.hurtLockTimer = 0.25;
        const body = this.hero.body;
        body.setVelocity(pushDir * 240, -380);
        soundManager.playHurt();
        vibrate(25);
        this.cameras.main.shake(150, 0.008);
        if (this.heroHp <= 0) {
            this.respawnHeroAtCheckpoint(false);
        }
    }
    respawnHeroAtCheckpoint(fellInPit) {
        this.heroHp = this.heroMaxHp;
        this.updateHpHud();
        this.invulnTimer = 1.2;
        this.hurtLockTimer = 0;
        this.hitstopTimer = 0;
        this.physics.world.resume();
        this.resetWorldTimeScale();
        this.ridingPlatform = null;
        this.doubleJumpAfterimageTimer = 0;
        this.coyoteTimer = 0;
        this.jumpBufferTimer = 0;
        this.airborneDebounce = 0;
        this.jumpsRemaining = this.hasDoubleJump ? 2 : 1;
        this.tweens.killTweensOf(this.hero);
        this.hero.stop();
        this.hero.setTexture('hero');
        this.hero.setScale(HERO_SCALE);
        this.hero.setFlipX(false);
        this.syncHeroHitbox();
        const spawnX = this.respawnPoint.x;
        const spawnY = this.respawnPoint.y - 6;
        const body = this.hero.body;
        body.enable = true;
        body.reset(spawnX, spawnY);
        body.updateFromGameObject();
        body.prev.copy(body.position);
        body.prevFrame.copy(body.position);
        if (this.bossActive && this.bossPhase !== 'defeated') {
            this.bossActive = false;
            this.screenState = 'playing';
            this.bossPhase = 'waiting';
            this.bossHp = this.bossMaxHp;
            this.hideDizzyVisuals();
            this.hideSpeech();
            this.bossExclamation.setVisible(false);
            this.bossBarContainer.setVisible(false);
            this.arenaLeftGate.body.enable = false;
            this.arenaLeftGateVisual.setVisible(false);
            this.boss.setTexture('boss').setOrigin(0.5, 1).setScale(BOSS_SCALE).setRotation(0).setFlipX(false);
            this.boss.clearTint().setTintMode(Phaser.TintModes.MULTIPLY);
            this.boss.setPosition(BOSS_ARENA.bossSpawnX, BOSS_ARENA.floorY);
            this.boss.setVelocity(0, 0);
            this.syncBossHitbox('normal');
            this.cameras.main.startFollow(this.hero, true, 0.12, 0.10, -40, 35);
            soundManager.setBgmTempo(1.0);
        }
        soundManager.playHurt();
        this.showToast(fellInPit ? '掉进草地峡谷啦！' : '重新振作！', '已在最近存档点复活，继续加油！', 2.0, 0xd9534f);
    }
    updateHpHud() {
        this.hpText.setText('♥ '.repeat(this.heroHp).trim() || '♡');
    }
    spawnDustBurst(x, y, count, tint) {
        for(let i = 0; i < count; i++){
            const p = this.add.image(x + Phaser.Math.Between(-14, 14), y - 4, 'p_circle').setTint(tint).setScale(Phaser.Math.FloatBetween(0.28, 0.55)).setAlpha(0.85).setDepth(14);
            this.hudCam.ignore(p);
            this.tweens.add({
                targets: p,
                x: p.x + Phaser.Math.Between(-42, 42),
                y: p.y - Phaser.Math.Between(10, 44),
                alpha: 0,
                scale: 0.05,
                duration: Phaser.Math.Between(240, 420),
                onComplete: ()=>p.destroy()
            });
        }
    }
    spawnWindFruitPickupEffect(x, y) {
        const flash = this.add.circle(x, y, 22, 0xffffff, 0.96).setDepth(20);
        this.hudCam.ignore(flash);
        this.tweens.add({
            targets: flash,
            scale: 6.8,
            alpha: 0,
            duration: 240,
            ease: 'Cubic.easeOut',
            onComplete: ()=>flash.destroy()
        });
        const ring1 = this.add.circle(x, y, 22, 0x5fffe0, 0).setStrokeStyle(6, 0xffffff, 0.96).setDepth(19);
        this.hudCam.ignore(ring1);
        this.tweens.add({
            targets: ring1,
            scale: 6.8,
            alpha: 0,
            duration: 380,
            ease: 'Cubic.easeOut',
            onComplete: ()=>ring1.destroy()
        });
        this.time.delayedCall(55, ()=>{
            const ring2 = this.add.circle(x, y, 18, 0x4df7d5, 0).setStrokeStyle(4.5, 0x5fffe0, 0.92).setDepth(19);
            this.hudCam.ignore(ring2);
            this.tweens.add({
                targets: ring2,
                scale: 9.2,
                alpha: 0,
                duration: 480,
                ease: 'Cubic.easeOut',
                onComplete: ()=>ring2.destroy()
            });
        });
        const palette = [
            0xffffff,
            0x5fffe0,
            0x22e3c0,
            0xffe97a
        ];
        const total = 26;
        for(let i = 0; i < total; i++){
            const angle = i / total * Math.PI * 2 + Phaser.Math.FloatBetween(-0.18, 0.18);
            const dist = Phaser.Math.Between(62, 178);
            const isStar = i % 3 !== 0;
            const p = this.add.image(x, y, isStar ? 'p_star' : 'p_circle').setTint(palette[i % palette.length]).setScale(isStar ? Phaser.Math.FloatBetween(0.45, 0.88) : Phaser.Math.FloatBetween(0.32, 0.62)).setDepth(18);
            this.hudCam.ignore(p);
            this.tweens.add({
                targets: p,
                x: x + Math.cos(angle) * dist,
                y: y + Math.sin(angle) * dist,
                angle: Phaser.Math.Between(-240, 240),
                scale: 0.08,
                alpha: 0,
                duration: Phaser.Math.Between(380, 640),
                ease: 'Cubic.easeOut',
                onComplete: ()=>p.destroy()
            });
        }
    }
    spawnDoubleJumpWindRing(x, y) {
        const ring = this.add.ellipse(x, y, 30, 12, 0x6ffff0, 0.52).setStrokeStyle(4, 0xffffff, 0.98).setDepth(13);
        this.hudCam.ignore(ring);
        this.tweens.add({
            targets: ring,
            scaleX: 4.2,
            scaleY: 2.0,
            alpha: 0,
            duration: 300,
            ease: 'Cubic.easeOut',
            onComplete: ()=>ring.destroy()
        });
        this.time.delayedCall(45, ()=>{
            const ring2 = this.add.ellipse(x, y + 3, 34, 14, 0x5fffe0, 0).setStrokeStyle(3, 0x7affea, 0.9).setDepth(13);
            this.hudCam.ignore(ring2);
            this.tweens.add({
                targets: ring2,
                scaleX: 5.4,
                scaleY: 2.4,
                alpha: 0,
                duration: 360,
                ease: 'Cubic.easeOut',
                onComplete: ()=>ring2.destroy()
            });
        });
        for(let i = 0; i < 10; i++){
            const spread = -Math.PI * 0.1 + i / 9 * Math.PI * 1.2;
            const dist = Phaser.Math.Between(42, 92);
            const gust = this.add.image(x + Phaser.Math.Between(-12, 12), y, 'p_circle').setTint(i % 2 === 0 ? 0xffffff : 0x5fffe0).setScale(0.95, 0.24).setRotation(spread).setAlpha(0.9).setDepth(14);
            this.hudCam.ignore(gust);
            this.tweens.add({
                targets: gust,
                x: x + Math.cos(spread) * dist,
                y: y + Math.sin(spread) * dist * 0.65,
                scaleX: 0.2,
                scaleY: 0.08,
                alpha: 0,
                duration: Phaser.Math.Between(220, 340),
                ease: 'Cubic.easeOut',
                onComplete: ()=>gust.destroy()
            });
        }
        this.spawnSparkleBurst(x, y - 6, 10, 0x7affea);
    }
    spawnHeroAfterimage() {
        const ghost = this.add.image(this.hero.x, this.hero.y, this.hero.texture.key, this.hero.frame.name).setOrigin(0.5, 1).setScale(this.hero.scaleX, this.hero.scaleY).setFlipX(this.hero.flipX).setTint(0x6ffff0).setTintMode(Phaser.TintModes.FILL).setAlpha(0.58).setDepth(11);
        this.hudCam.ignore(ghost);
        this.tweens.add({
            targets: ghost,
            alpha: 0,
            scaleX: this.hero.scaleX * 0.92,
            scaleY: this.hero.scaleY * 1.04,
            duration: 240,
            ease: 'Quad.easeOut',
            onComplete: ()=>ghost.destroy()
        });
    }
    spawnSparkleBurst(x, y, count, tint) {
        for(let i = 0; i < count; i++){
            const angle = i / count * Math.PI * 2 + Phaser.Math.FloatBetween(-0.2, 0.2);
            const dist = Phaser.Math.Between(36, 92);
            const p = this.add.image(x, y, 'p_star').setTint(tint).setScale(Phaser.Math.FloatBetween(0.35, 0.72)).setDepth(16);
            this.hudCam.ignore(p);
            this.tweens.add({
                targets: p,
                x: x + Math.cos(angle) * dist,
                y: y + Math.sin(angle) * dist,
                angle: Phaser.Math.Between(-180, 180),
                alpha: 0,
                scale: 0.1,
                duration: Phaser.Math.Between(360, 560),
                ease: 'Cubic.easeOut',
                onComplete: ()=>p.destroy()
            });
        }
    }
    spawnHeartBurst(x, y) {
        for(let i = 0; i < 4; i++){
            const p = this.add.image(x + Phaser.Math.Between(-36, 36), y, 'p_heart').setScale(Phaser.Math.FloatBetween(0.5, 0.85)).setDepth(22);
            this.hudCam.ignore(p);
            this.tweens.add({
                targets: p,
                x: p.x + Phaser.Math.Between(-28, 28),
                y: p.y - Phaser.Math.Between(65, 130),
                alpha: 0,
                duration: Phaser.Math.Between(700, 1100),
                ease: 'Sine.easeOut',
                onComplete: ()=>p.destroy()
            });
        }
    }
    spawnConfettiWave() {
        const colors = [
            0xff4d6d,
            0xffbe0b,
            0x3a86ff,
            0x2ec4b6,
            0x8338ec,
            0xff7b29
        ];
        const cam = this.cameras.main;
        const leftX = cam.worldView.x;
        const width = cam.worldView.width || 900;
        const topY = cam.worldView.y - 20;
        for(let i = 0; i < 20; i++){
            const p = this.add.image(leftX + Phaser.Math.FloatBetween(0, width), topY - Phaser.Math.Between(0, 60), 'p_confetti').setTint(Phaser.Utils.Array.GetRandom(colors)).setScale(Phaser.Math.FloatBetween(0.7, 1.35)).setDepth(28);
            this.hudCam.ignore(p);
            this.tweens.add({
                targets: p,
                x: p.x + Phaser.Math.Between(-90, 90),
                y: BOSS_ARENA.floorY + 30,
                angle: Phaser.Math.Between(180, 720),
                alpha: {
                    from: 1,
                    to: 0.2
                },
                duration: Phaser.Math.Between(1300, 2200),
                ease: 'Sine.easeInOut',
                onComplete: ()=>p.destroy()
            });
        }
    }
    teleportHero(x, y) {
        if (this.screenState === 'cutscene') {
            this.finishOpeningCutscene();
        }
        const body = this.hero.body;
        body.reset(x, y);
        body.updateFromGameObject();
        body.prev.copy(body.position);
        body.prevFrame.copy(body.position);
        this.syncStateSnapshot();
    }
    syncStateSnapshot() {
        const body = this.hero?.body;
        updateGlobalState({
            screen: this.screenState,
            levelName: '青青草地',
            score: this.score,
            lives: this.heroHp,
            elapsedSeconds: Math.round(this.elapsedSeconds * 10) / 10,
            muted: soundManager.isMuted(),
            player: {
                x: Math.round(this.hero?.x ?? 0),
                y: Math.round(this.hero?.y ?? 0),
                vx: Math.round(body?.velocity.x ?? 0),
                vy: Math.round(body?.velocity.y ?? 0),
                onGround: Boolean(body?.blocked.down || body?.touching.down),
                hasDoubleJump: this.hasDoubleJump,
                hp: this.heroHp,
                maxHp: this.heroMaxHp
            },
            boss: {
                active: this.bossActive,
                phase: this.bossPhase,
                hp: this.bossHp,
                maxHp: this.bossMaxHp,
                x: Math.round(this.boss?.x ?? 0),
                y: Math.round(this.boss?.y ?? 0)
            }
        });
    }
}


//# sourceURL=src/scenes/GameScene.ts

    exports.GameScene = GameScene;
    },
    "src/main.ts": (exports, module, __require) => {
const Phaser = __require("phaser");
const {BootScene} = __require("src/scenes/BootScene.ts");
const {GameScene} = __require("src/scenes/GameScene.ts");
const {TitleScene} = __require("src/scenes/TitleScene.ts");
const {sharedGameState} = __require("src/stateBridge.ts");
function enableTileSpriteHardwareRepeat(game) {
    const nodes = game.renderer?.renderNodes;
    const submitter = nodes?.getNode?.('SubmitterTileSprite');
    const texturer = nodes?.getNode?.('TexturerTileSprite');
    if (!submitter || !texturer || texturer._hwRepeatPatched) return;
    texturer._hwRepeatPatched = true;
    const origRun = texturer.run;
    texturer.run = function(ctx, go, el) {
        origRun.call(this, ctx, go, el);
        const f = this.frame;
        const glTex = f?.source?.glTexture;
        const hwRepeat = !go.isCropped && glTex?.wrapS === Phaser.Textures.WrapMode.REPEAT && glTex?.wrapT === Phaser.Textures.WrapMode.REPEAT && f.u0 === 0 && f.v0 === 1 && f.u1 === 1 && f.v1 === 0;
        submitter._renderOptions.wrapFrame = !hwRepeat;
        if (hwRepeat) {
            const q = this.uvMatrix.quad;
            q[1] = 1 - q[1];
            q[3] = 1 - q[3];
            q[5] = 1 - q[5];
            q[7] = 1 - q[7];
        }
    };
}
const config = {
    type: Phaser.AUTO,
    parent: 'game-container',
    width: window.innerWidth || 1280,
    height: window.innerHeight || 720,
    backgroundColor: '#58c4ff',
    scale: {
        mode: Phaser.Scale.RESIZE,
        autoCenter: Phaser.Scale.NO_CENTER
    },
    render: {
        antialias: true,
        mipmapFilter: 'LINEAR_MIPMAP_LINEAR'
    },
    physics: {
        default: 'arcade',
        arcade: {
            gravity: {
                x: 0,
                y: 1580
            },
            debug: false
        }
    },
    callbacks: {
        postBoot: (game)=>{
            enableTileSpriteHardwareRepeat(game);
            if (game.canvas) {
                game.canvas.addEventListener('webglcontextlost', (e)=>{
                    e.preventDefault();
                });
            }
        }
    },
    scene: [
        BootScene,
        TitleScene,
        GameScene
    ]
};
const phaserGame = new Phaser.Game(config);
window.game = {
    state: sharedGameState,
    sim (seconds) {
        const steps = Math.max(1, Math.round(seconds * 60));
        const now = performance.now();
        for(let i = 0; i < steps; i++){
            phaserGame.step(now + i * 16.6667, 16.6667);
        }
    },
    pause () {
        phaserGame.loop.sleep();
    },
    resume () {
        phaserGame.loop.wake();
    },
    startGame () {
        const title = phaserGame.scene.getScene('TitleScene');
        if (title && phaserGame.scene.isActive('TitleScene')) {
            title.startGame();
        }
    },
    skipCutscene () {
        const gs = phaserGame.scene.getScene('GameScene');
        if (gs && phaserGame.scene.isActive('GameScene')) {
            gs.skipCutscene();
        }
    },
    teleportTo (x, y) {
        const gs = phaserGame.scene.getScene('GameScene');
        if (gs && phaserGame.scene.isActive('GameScene')) {
            gs.teleportHero(x, y);
        }
    },
    giveWindFruit () {
        const gs = phaserGame.scene.getScene('GameScene');
        if (gs && phaserGame.scene.isActive('GameScene')) {
            gs.collectWindFruit();
        }
    }
};


//# sourceURL=src/main.ts


    },
  };
  function __require(id) {
    if (__cache[id]) return __cache[id].exports;
    const mod = (__cache[id] = { exports: {} });
    if (!__modules[id]) throw new Error("Missing module: " + id);
    __modules[id](mod.exports, mod, __require);
    return mod.exports;
  }
  __require("src/main.ts");
})();
