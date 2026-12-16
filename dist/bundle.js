(function() {
  "use strict";
  const __cache = {};
  const __modules = {
    "phaser": function(exports, module) { module.exports = globalThis.Phaser; },
    "src/types.ts": function(exports, module, __require) {

//# sourceURL=src/types.ts
    },
    "src/platform.ts": function(exports, module, __require) {
const { SkillType } = __require("src/types.ts");
const memoryFallback = new Map();
const POINTS_STORAGE_KEY = 'super_delivery_points_v1';
const SCOOTER_UNLOCKED_KEY = 'sd_scooter_unlocked';
const SCOOTER_TIER_KEY = 'sd_scooter_tier';
const SEASON1_CLEAR_KEY = 'sd_season1_clear';
const SKILL_CHOICE_KEY = 'sd_skill_choice';
const VALID_SKILL_CHOICES = new Set([
    'doubleJump',
    'highJump',
    'highBounce',
    'dash',
    'glide',
    'fireball',
    'magnet',
    'starflight'
]);
function readLocalSync(key) {
    try {
        if (typeof window !== 'undefined' && window.localStorage) {
            return window.localStorage.getItem(key);
        }
    } catch  {}
    return memoryFallback.get(key) ?? null;
}
function writeLocalSync(key, value) {
    memoryFallback.set(key, value);
    try {
        if (typeof window !== 'undefined' && window.localStorage) {
            window.localStorage.setItem(key, value);
        }
    } catch  {}
}
function parseScooterTier(raw) {
    if (raw === null || raw === undefined || raw === '') return 0;
    const n = Number(raw);
    if (!Number.isFinite(n)) return 0;
    const floored = Math.floor(n);
    if (floored < 1) return 0;
    return Math.min(4, floored);
}
function parseSkillChoice(raw) {
    if (!raw || !VALID_SKILL_CHOICES.has(raw)) return null;
    return raw;
}
async function saveValue(key, value) {
    memoryFallback.set(key, value);
    try {
        if (window.pillowfort?.storage?.set) {
            await window.pillowfort.storage.set(key, value);
            return;
        }
        if (typeof window !== 'undefined' && window.localStorage) {
            window.localStorage.setItem(key, value);
        }
    } catch  {}
}
async function loadValue(key) {
    try {
        if (window.pillowfort?.storage?.get) {
            const res = await Promise.race([
                Promise.resolve(window.pillowfort.storage.get(key)),
                new Promise((resolve)=>setTimeout(()=>resolve(null), 400))
            ]);
            if (res !== null && res !== undefined) {
                return String(res);
            }
            return memoryFallback.get(key) ?? null;
        }
        if (typeof window !== 'undefined' && window.localStorage) {
            const local = window.localStorage.getItem(key);
            if (local !== null) return local;
        }
        return memoryFallback.get(key) ?? null;
    } catch  {
        return memoryFallback.get(key) ?? null;
    }
}
async function savePoints(points) {
    const safe = Math.max(0, Math.floor(Number.isFinite(points) ? points : 0));
    await saveValue(POINTS_STORAGE_KEY, String(safe));
}
async function loadPoints() {
    const raw = await loadValue(POINTS_STORAGE_KEY);
    if (raw === null) return 0;
    const parsed = Number(raw);
    if (!Number.isFinite(parsed) || parsed < 0) return 0;
    return Math.floor(parsed);
}
function getScooterTierSync() {
    const tier = parseScooterTier(readLocalSync(SCOOTER_TIER_KEY));
    if (tier >= 1) return tier;
    if (readLocalSync(SCOOTER_UNLOCKED_KEY) === '1') {
        return 1;
    }
    return 0;
}
function isScooterUnlockedSync() {
    return getScooterTierSync() >= 1;
}
async function saveScooterTier(tier) {
    const safe = Math.max(0, Math.min(4, Math.floor(Number.isFinite(tier) ? tier : 0)));
    if (safe <= 0) return;
    const str = String(safe);
    writeLocalSync(SCOOTER_TIER_KEY, str);
    writeLocalSync(SCOOTER_UNLOCKED_KEY, '1');
    try {
        if (window.pillowfort?.storage?.set) {
            await window.pillowfort.storage.set(SCOOTER_TIER_KEY, str);
            await window.pillowfort.storage.set(SCOOTER_UNLOCKED_KEY, '1');
        }
    } catch  {}
}
async function saveScooterUnlocked() {
    const next = Math.max(1, getScooterTierSync());
    await saveScooterTier(next);
}
async function loadScooterTier() {
    let best = getScooterTierSync();
    try {
        if (window.pillowfort?.storage?.get) {
            const [remoteTierRaw, remoteUnlockedRaw] = await Promise.all([
                Promise.race([
                    Promise.resolve(window.pillowfort.storage.get(SCOOTER_TIER_KEY)),
                    new Promise((resolve)=>setTimeout(()=>resolve(null), 400))
                ]),
                Promise.race([
                    Promise.resolve(window.pillowfort.storage.get(SCOOTER_UNLOCKED_KEY)),
                    new Promise((resolve)=>setTimeout(()=>resolve(null), 400))
                ])
            ]);
            const remoteTier = parseScooterTier(remoteTierRaw != null ? String(remoteTierRaw) : null);
            const legacyTier = remoteUnlockedRaw === '1' ? 1 : 0;
            const merged = Math.max(best, remoteTier, legacyTier);
            if (merged > best) {
                best = merged;
                writeLocalSync(SCOOTER_TIER_KEY, String(best));
                writeLocalSync(SCOOTER_UNLOCKED_KEY, '1');
            }
        }
    } catch  {}
    return best;
}
async function loadScooterUnlocked() {
    const tier = await loadScooterTier();
    return tier >= 1;
}
function isSeason1ClearedSync() {
    return readLocalSync(SEASON1_CLEAR_KEY) === '1';
}
async function saveSeason1Cleared() {
    writeLocalSync(SEASON1_CLEAR_KEY, '1');
    try {
        if (window.pillowfort?.storage?.set) {
            await window.pillowfort.storage.set(SEASON1_CLEAR_KEY, '1');
        }
    } catch  {}
}
async function loadSeason1Cleared() {
    if (isSeason1ClearedSync()) return true;
    try {
        if (window.pillowfort?.storage?.get) {
            const res = await Promise.race([
                Promise.resolve(window.pillowfort.storage.get(SEASON1_CLEAR_KEY)),
                new Promise((resolve)=>setTimeout(()=>resolve(null), 400))
            ]);
            if (res === '1') {
                writeLocalSync(SEASON1_CLEAR_KEY, '1');
                return true;
            }
        }
    } catch  {}
    return false;
}
function getSkillChoiceSync() {
    return parseSkillChoice(readLocalSync(SKILL_CHOICE_KEY));
}
async function saveSkillChoice(skill) {
    const val = skill ?? '';
    writeLocalSync(SKILL_CHOICE_KEY, val);
    try {
        if (window.pillowfort?.storage?.set) {
            await window.pillowfort.storage.set(SKILL_CHOICE_KEY, val);
        }
    } catch  {}
}
async function loadSkillChoice() {
    const local = getSkillChoiceSync();
    if (local) return local;
    try {
        if (window.pillowfort?.storage?.get) {
            const res = await Promise.race([
                Promise.resolve(window.pillowfort.storage.get(SKILL_CHOICE_KEY)),
                new Promise((resolve)=>setTimeout(()=>resolve(null), 400))
            ]);
            const parsed = parseSkillChoice(res != null ? String(res) : null);
            if (parsed) {
                writeLocalSync(SKILL_CHOICE_KEY, parsed);
                return parsed;
            }
        }
    } catch  {}
    return null;
}
function vibrate(ms) {
    try {
        if (typeof navigator !== 'undefined' && typeof navigator.vibrate === 'function') {
            navigator.vibrate(ms);
        }
    } catch  {}
}

exports.parseScooterTier = parseScooterTier;
exports.parseSkillChoice = parseSkillChoice;
exports.saveValue = saveValue;
exports.loadValue = loadValue;
exports.savePoints = savePoints;
exports.loadPoints = loadPoints;
exports.getScooterTierSync = getScooterTierSync;
exports.isScooterUnlockedSync = isScooterUnlockedSync;
exports.saveScooterTier = saveScooterTier;
exports.saveScooterUnlocked = saveScooterUnlocked;
exports.loadScooterTier = loadScooterTier;
exports.loadScooterUnlocked = loadScooterUnlocked;
exports.isSeason1ClearedSync = isSeason1ClearedSync;
exports.saveSeason1Cleared = saveSeason1Cleared;
exports.loadSeason1Cleared = loadSeason1Cleared;
exports.getSkillChoiceSync = getSkillChoiceSync;
exports.saveSkillChoice = saveSkillChoice;
exports.loadSkillChoice = loadSkillChoice;
exports.vibrate = vibrate;
exports.POINTS_STORAGE_KEY = POINTS_STORAGE_KEY;
exports.SCOOTER_UNLOCKED_KEY = SCOOTER_UNLOCKED_KEY;
exports.SCOOTER_TIER_KEY = SCOOTER_TIER_KEY;
exports.SEASON1_CLEAR_KEY = SEASON1_CLEAR_KEY;
exports.SKILL_CHOICE_KEY = SKILL_CHOICE_KEY;
//# sourceURL=src/platform.ts
    },
    "src/stateBridge.ts": function(exports, module, __require) {
const { getScooterTierSync, getSkillChoiceSync, isSeason1ClearedSync, loadPoints, loadScooterTier, loadSeason1Cleared, loadSkillChoice, savePoints, saveScooterTier, saveSeason1Cleared, saveSkillChoice } = __require("src/platform.ts");
const { BgmTrack, GameScreen, GameStateSnapshot, SkillType } = __require("src/types.ts");
const INITIAL_LIVES = 3;
const CONTINUE_POINTS_COST = 150;
const SCOOTER_NAMES = {
    0: '',
    1: '小电驴',
    2: '疾风号',
    3: '跃野号',
    4: '云霄号'
};
function getScooterName(tier) {
    const safe = Math.max(0, Math.min(4, Math.floor(Number.isFinite(tier) ? tier : 0)));
    return SCOOTER_NAMES[safe] ?? '';
}
const initialScooterTier = getScooterTierSync();
const sharedGameState = {
    screen: 'title',
    levelIndex: 0,
    levelNumber: 1,
    totalLevels: 10,
    levelName: '上海·外滩晨跑',
    score: 0,
    points: 0,
    coins: 0,
    lives: INITIAL_LIVES,
    elapsedSeconds: 0,
    muted: false,
    scooterUnlocked: initialScooterTier >= 1,
    scooterTier: initialScooterTier,
    scooterName: getScooterName(initialScooterTier),
    skillChoice: getSkillChoiceSync(),
    audio: {
        bgm: null,
        muted: false
    },
    player: {
        x: 0,
        y: 0,
        vx: 0,
        vy: 0,
        onGround: true,
        inMud: false,
        hasDoubleJump: false,
        hasHighJump: false,
        hasHighBounce: false,
        hasDash: false,
        hasGlide: false,
        hasFireball: false,
        hasMagnet: false,
        magnetActive: false,
        hasStarflight: false,
        flying: false,
        hasTreasure: false,
        activeSkill: null,
        isDashing: false,
        dashCooldown: 0,
        gliding: false,
        fireballsFired: 0,
        hp: 3,
        maxHp: 3,
        lives: INITIAL_LIVES,
        riding: false
    },
    boss: {
        active: false,
        kind: 'cone',
        name: '路锥大王',
        phase: 'waiting',
        hp: 3,
        maxHp: 3,
        x: 0,
        y: 0
    }
};
const pointsListeners = new Set();
let pointsHydrated = false;
let pointsInitPromise = null;
let preHydrationDelta = 0;
function notifyPointsListeners() {
    const current = sharedGameState.points;
    for (const fn of pointsListeners){
        try {
            fn(current);
        } catch  {}
    }
}
function onPointsChanged(listener) {
    pointsListeners.add(listener);
    return ()=>{
        pointsListeners.delete(listener);
    };
}
function initPersistentPoints() {
    if (pointsHydrated) {
        return Promise.resolve(sharedGameState.points);
    }
    if (!pointsInitPromise) {
        pointsInitPromise = loadPoints().then((stored)=>{
            pointsHydrated = true;
            const merged = Math.max(0, Math.floor(stored) + preHydrationDelta);
            preHydrationDelta = 0;
            sharedGameState.points = merged;
            if (merged !== stored) {
                void savePoints(merged);
            }
            notifyPointsListeners();
            return merged;
        }).catch(()=>{
            pointsHydrated = true;
            return sharedGameState.points;
        });
    }
    return pointsInitPromise;
}
function getPersistentPoints() {
    return sharedGameState.points;
}
function addPersistentPoints(delta) {
    const step = Math.trunc(Number.isFinite(delta) ? delta : 0);
    if (!pointsHydrated) {
        preHydrationDelta += step;
    }
    const next = Math.max(0, sharedGameState.points + step);
    sharedGameState.points = next;
    void savePoints(next);
    notifyPointsListeners();
    return next;
}
function spendPersistentPoints(cost) {
    const safeCost = Math.max(0, Math.floor(cost));
    if (sharedGameState.points < safeCost) {
        return false;
    }
    if (!pointsHydrated) {
        preHydrationDelta -= safeCost;
    }
    sharedGameState.points -= safeCost;
    void savePoints(sharedGameState.points);
    notifyPointsListeners();
    return true;
}
const scooterListeners = new Set();
let scooterHydrated = false;
let scooterInitPromise = null;
function notifyScooterListeners() {
    const tier = sharedGameState.scooterTier;
    const unlocked = sharedGameState.scooterUnlocked;
    const name = sharedGameState.scooterName;
    for (const fn of scooterListeners){
        try {
            fn(unlocked, tier, name);
        } catch  {}
    }
}
function onScooterUnlockedChanged(listener) {
    scooterListeners.add(listener);
    return ()=>{
        scooterListeners.delete(listener);
    };
}
function getScooterTier() {
    const tier = getScooterTierSync();
    const name = getScooterName(tier);
    sharedGameState.scooterTier = tier;
    sharedGameState.scooterName = name;
    sharedGameState.scooterUnlocked = tier >= 1;
    return tier;
}
function isScooterUnlocked() {
    return getScooterTier() >= 1;
}
function initScooterUnlocked() {
    if (scooterHydrated) {
        return Promise.resolve(getScooterTier() >= 1);
    }
    if (!scooterInitPromise) {
        scooterInitPromise = loadScooterTier().then((tier)=>{
            scooterHydrated = true;
            const prevTier = sharedGameState.scooterTier;
            const nextTier = Math.max(getScooterTierSync(), tier);
            sharedGameState.scooterTier = nextTier;
            sharedGameState.scooterName = getScooterName(nextTier);
            sharedGameState.scooterUnlocked = nextTier >= 1;
            if (nextTier !== prevTier) {
                notifyScooterListeners();
            }
            return nextTier;
        }).catch(()=>{
            scooterHydrated = true;
            return getScooterTier();
        });
    }
    return scooterInitPromise.then((tier)=>tier >= 1);
}
function unlockScooterTier(tier) {
    const safeTarget = Math.max(1, Math.min(4, Math.floor(Number.isFinite(tier) ? tier : 1)));
    const prevTier = getScooterTier();
    const nextTier = Math.max(prevTier, safeTarget);
    sharedGameState.scooterTier = nextTier;
    sharedGameState.scooterName = getScooterName(nextTier);
    sharedGameState.scooterUnlocked = nextTier >= 1;
    scooterHydrated = true;
    void saveScooterTier(nextTier);
    if (nextTier !== prevTier) {
        notifyScooterListeners();
    }
    return nextTier;
}
function unlockScooter() {
    unlockScooterTier(1);
    return true;
}
const season1Listeners = new Set();
let season1ClearedCache = isSeason1ClearedSync();
let season1Hydrated = false;
let season1InitPromise = null;
function notifySeason1Listeners() {
    for (const fn of season1Listeners){
        try {
            fn(season1ClearedCache);
        } catch  {}
    }
}
function onSeason1ClearChanged(listener) {
    season1Listeners.add(listener);
    return ()=>{
        season1Listeners.delete(listener);
    };
}
function isSeason1Cleared() {
    season1ClearedCache = isSeason1ClearedSync();
    return season1ClearedCache;
}
function initSeason1Clear() {
    if (season1Hydrated) {
        return Promise.resolve(isSeason1Cleared());
    }
    if (!season1InitPromise) {
        season1InitPromise = loadSeason1Cleared().then((cleared)=>{
            season1Hydrated = true;
            const prev = season1ClearedCache;
            season1ClearedCache = cleared || isSeason1ClearedSync();
            if (season1ClearedCache !== prev) {
                notifySeason1Listeners();
            }
            return season1ClearedCache;
        }).catch(()=>{
            season1Hydrated = true;
            return isSeason1Cleared();
        });
    }
    return season1InitPromise;
}
function unlockSeason1Clear() {
    const prev = isSeason1Cleared();
    season1ClearedCache = true;
    season1Hydrated = true;
    void saveSeason1Cleared();
    if (!prev) {
        notifySeason1Listeners();
    }
    return true;
}
const skillChoiceListeners = new Set();
let skillChoiceHydrated = false;
let skillChoiceInitPromise = null;
function notifySkillChoiceListeners() {
    const current = sharedGameState.skillChoice;
    for (const fn of skillChoiceListeners){
        try {
            fn(current);
        } catch  {}
    }
}
function onSkillChoiceChanged(listener) {
    skillChoiceListeners.add(listener);
    return ()=>{
        skillChoiceListeners.delete(listener);
    };
}
function getSkillChoice() {
    const choice = getSkillChoiceSync();
    sharedGameState.skillChoice = choice;
    return choice;
}
function initSkillChoice() {
    if (skillChoiceHydrated) {
        return Promise.resolve(getSkillChoice());
    }
    if (!skillChoiceInitPromise) {
        skillChoiceInitPromise = loadSkillChoice().then((choice)=>{
            skillChoiceHydrated = true;
            const prev = sharedGameState.skillChoice;
            const next = getSkillChoiceSync() ?? choice;
            sharedGameState.skillChoice = next;
            if (next !== prev) {
                notifySkillChoiceListeners();
            }
            return next;
        }).catch(()=>{
            skillChoiceHydrated = true;
            return getSkillChoice();
        });
    }
    return skillChoiceInitPromise;
}
function setSkillChoice(skill) {
    const prev = sharedGameState.skillChoice;
    sharedGameState.skillChoice = skill;
    skillChoiceHydrated = true;
    void saveSkillChoice(skill);
    if (skill !== prev) {
        notifySkillChoiceListeners();
    }
    return skill;
}
function syncAudioState(bgm, muted) {
    sharedGameState.muted = muted;
    sharedGameState.audio = {
        bgm,
        muted
    };
}
function setGlobalScreen(screen) {
    sharedGameState.screen = screen;
}
function updateGlobalState(partial) {
    Object.assign(sharedGameState, partial);
}

exports.getScooterName = getScooterName;
exports.onPointsChanged = onPointsChanged;
exports.initPersistentPoints = initPersistentPoints;
exports.getPersistentPoints = getPersistentPoints;
exports.addPersistentPoints = addPersistentPoints;
exports.spendPersistentPoints = spendPersistentPoints;
exports.onScooterUnlockedChanged = onScooterUnlockedChanged;
exports.getScooterTier = getScooterTier;
exports.isScooterUnlocked = isScooterUnlocked;
exports.initScooterUnlocked = initScooterUnlocked;
exports.unlockScooterTier = unlockScooterTier;
exports.unlockScooter = unlockScooter;
exports.onSeason1ClearChanged = onSeason1ClearChanged;
exports.isSeason1Cleared = isSeason1Cleared;
exports.initSeason1Clear = initSeason1Clear;
exports.unlockSeason1Clear = unlockSeason1Clear;
exports.onSkillChoiceChanged = onSkillChoiceChanged;
exports.getSkillChoice = getSkillChoice;
exports.initSkillChoice = initSkillChoice;
exports.setSkillChoice = setSkillChoice;
exports.syncAudioState = syncAudioState;
exports.setGlobalScreen = setGlobalScreen;
exports.updateGlobalState = updateGlobalState;
exports.INITIAL_LIVES = INITIAL_LIVES;
exports.CONTINUE_POINTS_COST = CONTINUE_POINTS_COST;
exports.SCOOTER_NAMES = SCOOTER_NAMES;
exports.sharedGameState = sharedGameState;
//# sourceURL=src/stateBridge.ts
    },
    "src/audio.ts": function(exports, module, __require) {
const { syncAudioState } = __require("src/stateBridge.ts");
const { BgmTrack } = __require("src/types.ts");
const BGM_MASTER_GAIN = 0.20;
const BGM_TRACKS = {
    title: {
        name: 'title',
        bpm: 118,
        leadType: 'triangle',
        leadGain: 0.42,
        leadDecay: 0.24,
        leadFilterHz: 2600,
        bassType: 'sine',
        bassGain: 0.46,
        bassDecay: 0.26,
        kickFreqStart: 130,
        kickFreqEnd: 46,
        kickGain: 0.28,
        hatGain: 0.08,
        hatFilterHz: 4200,
        melody: [
            72,
            0,
            76,
            79,
            81,
            0,
            79,
            0,
            77,
            76,
            74,
            0,
            79,
            0,
            74,
            0,
            76,
            0,
            79,
            84,
            83,
            0,
            81,
            79,
            81,
            79,
            76,
            74,
            72,
            0,
            0,
            0
        ],
        bass: [
            48,
            0,
            55,
            0,
            57,
            0,
            52,
            0,
            53,
            0,
            48,
            0,
            55,
            0,
            50,
            0,
            48,
            0,
            55,
            0,
            57,
            0,
            52,
            0,
            53,
            0,
            55,
            0,
            48,
            0,
            55,
            0
        ],
        drums: [
            1,
            0,
            2,
            0,
            1,
            2,
            2,
            0,
            1,
            0,
            2,
            0,
            1,
            2,
            2,
            2,
            1,
            0,
            2,
            0,
            1,
            2,
            2,
            0,
            1,
            0,
            2,
            2,
            1,
            0,
            2,
            0
        ]
    },
    city: {
        name: 'city',
        bpm: 134,
        leadType: 'triangle',
        leadGain: 0.44,
        leadDecay: 0.14,
        leadFilterHz: 3600,
        bassType: 'sine',
        bassGain: 0.42,
        bassDecay: 0.19,
        kickFreqStart: 136,
        kickFreqEnd: 46,
        kickGain: 0.28,
        hatGain: 0.09,
        hatFilterHz: 5400,
        melody: [
            76,
            79,
            0,
            84,
            83,
            79,
            76,
            0,
            74,
            77,
            81,
            0,
            79,
            76,
            74,
            0,
            76,
            79,
            84,
            0,
            86,
            84,
            81,
            79,
            81,
            79,
            76,
            74,
            72,
            0,
            79,
            0
        ],
        bass: [
            48,
            0,
            52,
            0,
            55,
            0,
            57,
            0,
            53,
            0,
            57,
            0,
            55,
            0,
            52,
            0,
            50,
            0,
            53,
            0,
            57,
            0,
            55,
            0,
            43,
            0,
            47,
            0,
            50,
            0,
            55,
            0
        ],
        drums: [
            1,
            2,
            2,
            0,
            1,
            2,
            2,
            2,
            1,
            0,
            2,
            2,
            1,
            2,
            3,
            2,
            1,
            2,
            2,
            0,
            1,
            2,
            2,
            2,
            1,
            2,
            2,
            0,
            1,
            2,
            2,
            0
        ]
    },
    mountain: {
        name: 'mountain',
        bpm: 120,
        leadType: 'triangle',
        leadGain: 0.44,
        leadDecay: 0.16,
        leadFilterHz: 3200,
        bassType: 'sine',
        bassGain: 0.44,
        bassDecay: 0.24,
        kickFreqStart: 128,
        kickFreqEnd: 46,
        kickGain: 0.26,
        hatGain: 0.08,
        hatFilterHz: 4600,
        melody: [
            72,
            74,
            76,
            0,
            79,
            81,
            79,
            0,
            76,
            74,
            72,
            74,
            76,
            0,
            69,
            0,
            72,
            0,
            76,
            79,
            84,
            81,
            79,
            76,
            74,
            76,
            79,
            76,
            74,
            72,
            0,
            0
        ],
        bass: [
            48,
            0,
            55,
            0,
            52,
            0,
            55,
            0,
            57,
            0,
            52,
            0,
            50,
            0,
            55,
            0,
            48,
            0,
            55,
            0,
            57,
            0,
            52,
            0,
            50,
            0,
            55,
            0,
            48,
            0,
            55,
            0
        ],
        drums: [
            1,
            0,
            2,
            0,
            1,
            2,
            0,
            2,
            1,
            0,
            2,
            0,
            1,
            2,
            2,
            0,
            1,
            0,
            2,
            0,
            1,
            2,
            0,
            2,
            1,
            2,
            2,
            0,
            1,
            0,
            2,
            0
        ]
    },
    alley: {
        name: 'alley',
        bpm: 92,
        leadType: 'triangle',
        leadGain: 0.44,
        leadDecay: 0.42,
        leadFilterHz: 2050,
        bassType: 'sine',
        bassGain: 0.40,
        bassDecay: 0.36,
        kickFreqStart: 112,
        kickFreqEnd: 42,
        kickGain: 0.22,
        hatGain: 0.055,
        hatFilterHz: 3600,
        melody: [
            79,
            0,
            81,
            83,
            79,
            0,
            74,
            0,
            76,
            74,
            71,
            0,
            69,
            0,
            74,
            0,
            79,
            0,
            83,
            86,
            83,
            81,
            79,
            0,
            76,
            74,
            71,
            69,
            67,
            0,
            0,
            0
        ],
        bass: [
            43,
            0,
            0,
            50,
            47,
            0,
            0,
            50,
            48,
            0,
            0,
            43,
            45,
            0,
            50,
            0,
            43,
            0,
            0,
            50,
            52,
            0,
            0,
            47,
            45,
            0,
            50,
            0,
            43,
            0,
            0,
            0
        ],
        drums: [
            1,
            0,
            0,
            2,
            0,
            0,
            2,
            0,
            1,
            0,
            0,
            0,
            2,
            0,
            0,
            2,
            1,
            0,
            0,
            2,
            0,
            0,
            2,
            0,
            1,
            0,
            2,
            0,
            1,
            0,
            0,
            0
        ]
    },
    meadow: {
        name: 'meadow',
        bpm: 130,
        leadType: 'triangle',
        leadGain: 0.44,
        leadDecay: 0.20,
        leadFilterHz: 3000,
        bassType: 'triangle',
        bassGain: 0.40,
        bassDecay: 0.22,
        kickFreqStart: 140,
        kickFreqEnd: 48,
        kickGain: 0.30,
        hatGain: 0.09,
        hatFilterHz: 5000,
        melody: [
            79,
            0,
            83,
            86,
            83,
            81,
            79,
            0,
            76,
            79,
            81,
            0,
            83,
            0,
            86,
            0,
            84,
            83,
            81,
            79,
            76,
            0,
            79,
            83,
            81,
            0,
            83,
            81,
            78,
            0,
            79,
            0
        ],
        bass: [
            43,
            0,
            50,
            0,
            47,
            0,
            50,
            0,
            40,
            0,
            47,
            0,
            43,
            0,
            50,
            0,
            48,
            0,
            55,
            0,
            43,
            0,
            50,
            0,
            50,
            0,
            45,
            0,
            43,
            0,
            50,
            0
        ],
        drums: [
            1,
            2,
            2,
            0,
            1,
            2,
            2,
            2,
            1,
            2,
            2,
            0,
            1,
            0,
            3,
            2,
            1,
            2,
            2,
            0,
            1,
            2,
            2,
            2,
            1,
            0,
            2,
            2,
            1,
            2,
            2,
            0
        ]
    },
    swamp: {
        name: 'swamp',
        bpm: 92,
        leadType: 'sine',
        leadGain: 0.48,
        leadDecay: 0.36,
        leadFilterHz: 1500,
        bassType: 'sine',
        bassGain: 0.54,
        bassDecay: 0.42,
        kickFreqStart: 96,
        kickFreqEnd: 36,
        kickGain: 0.32,
        hatGain: 0.06,
        hatFilterHz: 2100,
        melody: [
            74,
            0,
            77,
            0,
            81,
            0,
            79,
            77,
            76,
            0,
            74,
            0,
            72,
            0,
            74,
            0,
            82,
            0,
            81,
            79,
            77,
            0,
            76,
            0,
            77,
            0,
            76,
            73,
            74,
            0,
            0,
            0
        ],
        bass: [
            38,
            0,
            0,
            45,
            38,
            0,
            41,
            0,
            46,
            0,
            0,
            45,
            43,
            0,
            45,
            0,
            38,
            0,
            0,
            45,
            43,
            0,
            41,
            0,
            46,
            0,
            45,
            0,
            38,
            0,
            0,
            0
        ],
        drums: [
            1,
            0,
            0,
            2,
            0,
            0,
            2,
            0,
            1,
            0,
            2,
            0,
            0,
            2,
            0,
            0,
            1,
            0,
            0,
            2,
            1,
            0,
            2,
            0,
            1,
            0,
            2,
            0,
            0,
            0,
            2,
            0
        ]
    },
    lake: {
        name: 'lake',
        bpm: 84,
        leadType: 'sine',
        leadGain: 0.42,
        leadDecay: 0.56,
        leadFilterHz: 1650,
        bassType: 'sine',
        bassGain: 0.36,
        bassDecay: 0.52,
        kickFreqStart: 98,
        kickFreqEnd: 38,
        kickGain: 0.16,
        hatGain: 0.035,
        hatFilterHz: 3000,
        melody: [
            74,
            0,
            76,
            0,
            78,
            0,
            81,
            0,
            78,
            0,
            76,
            74,
            71,
            0,
            69,
            0,
            74,
            0,
            0,
            78,
            81,
            0,
            83,
            81,
            78,
            0,
            76,
            0,
            74,
            0,
            0,
            0
        ],
        bass: [
            50,
            0,
            0,
            0,
            57,
            0,
            0,
            0,
            54,
            0,
            0,
            0,
            47,
            0,
            52,
            0,
            50,
            0,
            0,
            0,
            57,
            0,
            0,
            54,
            52,
            0,
            0,
            57,
            50,
            0,
            0,
            0
        ],
        drums: [
            1,
            0,
            0,
            0,
            0,
            0,
            2,
            0,
            0,
            0,
            2,
            0,
            0,
            0,
            0,
            0,
            1,
            0,
            0,
            0,
            0,
            0,
            2,
            0,
            0,
            0,
            2,
            0,
            1,
            0,
            0,
            0
        ]
    },
    desert: {
        name: 'desert',
        bpm: 108,
        leadType: 'triangle',
        leadGain: 0.45,
        leadDecay: 0.34,
        leadFilterHz: 2100,
        bassType: 'sine',
        bassGain: 0.50,
        bassDecay: 0.32,
        kickFreqStart: 118,
        kickFreqEnd: 44,
        kickGain: 0.34,
        hatGain: 0.09,
        hatFilterHz: 3400,
        melody: [
            69,
            0,
            72,
            74,
            76,
            0,
            0,
            79,
            76,
            74,
            72,
            0,
            74,
            0,
            76,
            0,
            79,
            0,
            76,
            74,
            72,
            74,
            76,
            0,
            74,
            0,
            72,
            69,
            64,
            0,
            69,
            0
        ],
        bass: [
            45,
            0,
            40,
            0,
            45,
            0,
            40,
            45,
            43,
            0,
            38,
            0,
            40,
            0,
            45,
            0,
            45,
            0,
            40,
            0,
            43,
            0,
            38,
            0,
            40,
            0,
            43,
            0,
            45,
            0,
            40,
            0
        ],
        drums: [
            1,
            0,
            2,
            1,
            2,
            0,
            1,
            2,
            1,
            2,
            2,
            0,
            1,
            0,
            2,
            2,
            1,
            0,
            2,
            1,
            2,
            0,
            1,
            2,
            1,
            2,
            1,
            0,
            2,
            2,
            1,
            0
        ]
    },
    snow: {
        name: 'snow',
        bpm: 108,
        leadType: 'sine',
        leadGain: 0.44,
        leadDecay: 0.34,
        leadFilterHz: 4200,
        bassType: 'sine',
        bassGain: 0.38,
        bassDecay: 0.24,
        kickFreqStart: 122,
        kickFreqEnd: 46,
        kickGain: 0.22,
        hatGain: 0.085,
        hatFilterHz: 6200,
        melody: [
            79,
            0,
            83,
            86,
            88,
            0,
            86,
            83,
            81,
            0,
            79,
            76,
            79,
            0,
            83,
            0,
            86,
            0,
            88,
            91,
            88,
            86,
            83,
            0,
            81,
            83,
            86,
            83,
            79,
            0,
            0,
            0
        ],
        bass: [
            43,
            0,
            50,
            0,
            47,
            0,
            50,
            0,
            45,
            0,
            52,
            0,
            43,
            0,
            50,
            0,
            48,
            0,
            55,
            0,
            47,
            0,
            52,
            0,
            45,
            0,
            50,
            0,
            43,
            0,
            50,
            0
        ],
        drums: [
            1,
            2,
            0,
            2,
            1,
            2,
            2,
            0,
            1,
            2,
            0,
            2,
            1,
            2,
            2,
            2,
            1,
            2,
            0,
            2,
            1,
            2,
            2,
            0,
            1,
            2,
            2,
            0,
            1,
            0,
            2,
            0
        ]
    },
    wall: {
        name: 'wall',
        bpm: 112,
        leadType: 'sawtooth',
        leadGain: 0.30,
        leadDecay: 0.30,
        leadFilterHz: 1700,
        bassType: 'triangle',
        bassGain: 0.52,
        bassDecay: 0.30,
        kickFreqStart: 110,
        kickFreqEnd: 40,
        kickGain: 0.40,
        hatGain: 0.07,
        hatFilterHz: 2800,
        melody: [
            67,
            0,
            72,
            0,
            74,
            76,
            0,
            79,
            76,
            0,
            74,
            72,
            74,
            0,
            69,
            0,
            67,
            0,
            72,
            74,
            76,
            0,
            79,
            81,
            79,
            76,
            74,
            0,
            72,
            0,
            0,
            0
        ],
        bass: [
            36,
            0,
            0,
            36,
            43,
            0,
            36,
            0,
            38,
            0,
            0,
            38,
            45,
            0,
            38,
            0,
            36,
            0,
            0,
            36,
            43,
            0,
            40,
            0,
            43,
            0,
            41,
            0,
            36,
            0,
            0,
            0
        ],
        drums: [
            1,
            0,
            2,
            1,
            1,
            0,
            2,
            0,
            1,
            0,
            2,
            1,
            1,
            0,
            2,
            2,
            1,
            0,
            2,
            1,
            1,
            0,
            2,
            0,
            1,
            2,
            1,
            0,
            3,
            0,
            2,
            0
        ]
    },
    home: {
        name: 'home',
        bpm: 100,
        leadType: 'triangle',
        leadGain: 0.44,
        leadDecay: 0.44,
        leadFilterHz: 2150,
        bassType: 'sine',
        bassGain: 0.42,
        bassDecay: 0.40,
        kickFreqStart: 112,
        kickFreqEnd: 42,
        kickGain: 0.22,
        hatGain: 0.055,
        hatFilterHz: 3800,
        melody: [
            72,
            0,
            74,
            76,
            79,
            0,
            81,
            0,
            79,
            76,
            74,
            0,
            76,
            0,
            72,
            0,
            74,
            0,
            76,
            79,
            84,
            0,
            81,
            79,
            76,
            74,
            72,
            74,
            72,
            0,
            0,
            0
        ],
        bass: [
            48,
            0,
            55,
            0,
            52,
            0,
            55,
            0,
            57,
            0,
            52,
            0,
            50,
            0,
            55,
            0,
            53,
            0,
            57,
            0,
            48,
            0,
            52,
            0,
            50,
            0,
            55,
            0,
            48,
            0,
            55,
            0
        ],
        drums: [
            1,
            0,
            0,
            2,
            0,
            0,
            2,
            0,
            1,
            0,
            2,
            0,
            1,
            0,
            2,
            0,
            1,
            0,
            0,
            2,
            1,
            0,
            2,
            0,
            1,
            0,
            2,
            0,
            1,
            0,
            0,
            0
        ]
    }
};
function midiToHz(midi) {
    return 440 * Math.pow(2, (midi - 69) / 12);
}
class SoundManager {
    ctx = null;
    bgmGain = null;
    noiseBuffer = null;
    muted = false;
    unlocked = false;
    activeBgm = null;
    desiredBgm = null;
    tempoRate = 1.0;
    schedulerTimer = null;
    fadeStopTimer = null;
    nextStepTime = 0;
    currentStep = 0;
    isMuted() {
        return this.muted;
    }
    isUnlocked() {
        return this.unlocked;
    }
    getCurrentBgm() {
        return this.activeBgm;
    }
    ensureContext() {
        if (!this.ctx && typeof window !== 'undefined') {
            const AudioCtx = window.AudioContext || window.webkitAudioContext;
            if (AudioCtx) {
                try {
                    this.ctx = new AudioCtx();
                } catch  {
                    this.ctx = null;
                }
            }
        }
        if (this.ctx && !this.bgmGain) {
            try {
                const g = this.ctx.createGain();
                g.gain.setValueAtTime(this.muted ? 0.0001 : BGM_MASTER_GAIN, this.ctx.currentTime);
                g.connect(this.ctx.destination);
                this.bgmGain = g;
            } catch  {
                this.bgmGain = null;
            }
        }
        if (this.ctx && !this.noiseBuffer) {
            try {
                const len = Math.max(1, Math.floor(this.ctx.sampleRate * 0.12));
                const buf = this.ctx.createBuffer(1, len, this.ctx.sampleRate);
                const ch = buf.getChannelData(0);
                for(let i = 0; i < len; i++){
                    ch[i] = (Math.random() * 2 - 1) * Math.exp(-i / (len * 0.35));
                }
                this.noiseBuffer = buf;
            } catch  {
                this.noiseBuffer = null;
            }
        }
        if (this.ctx && this.ctx.state === 'suspended') {
            this.ctx.resume().catch(()=>{});
        }
    }
    unlock() {
        this.ensureContext();
        this.unlocked = true;
        if (this.desiredBgm && !this.activeBgm) {
            this.playBgm(this.desiredBgm);
        } else if (this.activeBgm && !this.muted && this.ctx && !this.schedulerTimer) {
            this.startScheduler();
        }
        syncAudioState(this.activeBgm, this.muted);
    }
    queueBgm(track) {
        this.desiredBgm = track;
        if (this.unlocked) {
            this.playBgm(track);
        } else {
            syncAudioState(this.activeBgm, this.muted);
        }
    }
    playBgm(track, tempoRate = 1.0) {
        this.desiredBgm = track;
        this.tempoRate = tempoRate;
        if (!this.unlocked) {
            syncAudioState(this.activeBgm, this.muted);
            return;
        }
        if (this.fadeStopTimer) {
            clearTimeout(this.fadeStopTimer);
            this.fadeStopTimer = null;
        }
        this.ensureContext();
        const trackChanged = this.activeBgm !== track;
        this.activeBgm = track;
        if (trackChanged) {
            this.currentStep = 0;
            if (this.ctx) {
                this.nextStepTime = this.ctx.currentTime + 0.04;
            }
        }
        if (this.ctx && this.bgmGain) {
            try {
                const now = this.ctx.currentTime;
                this.bgmGain.gain.cancelScheduledValues(now);
                const target = this.muted ? 0.0001 : BGM_MASTER_GAIN;
                this.bgmGain.gain.setValueAtTime(Math.max(0.0001, this.bgmGain.gain.value || 0.0001), now);
                this.bgmGain.gain.linearRampToValueAtTime(target, now + 0.18);
            } catch  {}
        }
        if (!this.muted && this.ctx) {
            this.startScheduler();
        }
        syncAudioState(this.activeBgm, this.muted);
    }
    startBgm(rate = 1.0) {
        this.playBgm(this.desiredBgm ?? 'meadow', rate);
    }
    fadeOutBgm(durationSec = 0.55) {
        this.desiredBgm = null;
        this.activeBgm = null;
        syncAudioState(null, this.muted);
        if (this.fadeStopTimer) {
            clearTimeout(this.fadeStopTimer);
            this.fadeStopTimer = null;
        }
        if (this.ctx && this.bgmGain && !this.muted) {
            try {
                const now = this.ctx.currentTime;
                this.bgmGain.gain.cancelScheduledValues(now);
                this.bgmGain.gain.setValueAtTime(Math.max(0.0001, this.bgmGain.gain.value || BGM_MASTER_GAIN), now);
                this.bgmGain.gain.linearRampToValueAtTime(0.0001, now + durationSec);
            } catch  {}
            this.fadeStopTimer = setTimeout(()=>{
                this.fadeStopTimer = null;
                if (!this.activeBgm) {
                    this.stopScheduler();
                }
            }, Math.round(durationSec * 1000) + 40);
        } else {
            this.stopScheduler();
        }
    }
    stopBgm() {
        this.desiredBgm = null;
        this.activeBgm = null;
        if (this.fadeStopTimer) {
            clearTimeout(this.fadeStopTimer);
            this.fadeStopTimer = null;
        }
        this.stopScheduler();
        if (this.ctx && this.bgmGain) {
            try {
                const now = this.ctx.currentTime;
                this.bgmGain.gain.cancelScheduledValues(now);
                this.bgmGain.gain.setValueAtTime(0.0001, now);
            } catch  {}
        }
        syncAudioState(null, this.muted);
    }
    setBgmTempo(rate) {
        this.tempoRate = Math.max(0.6, Math.min(1.6, rate));
    }
    toggleMute() {
        this.muted = !this.muted;
        if (this.ctx && this.bgmGain) {
            try {
                const now = this.ctx.currentTime;
                this.bgmGain.gain.cancelScheduledValues(now);
                this.bgmGain.gain.setValueAtTime(this.muted ? 0.0001 : BGM_MASTER_GAIN, now);
            } catch  {}
        }
        if (this.muted) {
            this.stopScheduler();
        } else if (this.unlocked && this.activeBgm && this.ctx) {
            this.nextStepTime = this.ctx.currentTime + 0.04;
            this.startScheduler();
        }
        syncAudioState(this.activeBgm, this.muted);
        return this.muted;
    }
    startScheduler() {
        if (!this.ctx || this.schedulerTimer) return;
        this.nextStepTime = Math.max(this.nextStepTime, this.ctx.currentTime + 0.03);
        this.schedulerTimer = setInterval(()=>this.pumpBgmScheduler(), 45);
        this.pumpBgmScheduler();
    }
    stopScheduler() {
        if (this.schedulerTimer) {
            clearInterval(this.schedulerTimer);
            this.schedulerTimer = null;
        }
    }
    pumpBgmScheduler() {
        if (!this.ctx || !this.bgmGain || this.muted || !this.activeBgm) return;
        const track = BGM_TRACKS[this.activeBgm];
        if (!track) return;
        const now = this.ctx.currentTime;
        if (this.nextStepTime < now - 0.25) {
            this.nextStepTime = now + 0.03;
        }
        const lookahead = 0.14;
        const stepDuration = 60 / (track.bpm * this.tempoRate) / 2;
        while(this.nextStepTime < now + lookahead){
            this.scheduleBgmStep(track, this.currentStep, this.nextStepTime, stepDuration);
            this.nextStepTime += stepDuration;
            this.currentStep = (this.currentStep + 1) % track.melody.length;
        }
    }
    scheduleBgmStep(track, step, time, stepDur) {
        if (!this.ctx || !this.bgmGain) return;
        const leadMidi = track.melody[step] || 0;
        if (leadMidi > 0) {
            this.scheduleBgmVoice(midiToHz(leadMidi), time, Math.min(stepDur * 1.45, track.leadDecay), track.leadType, track.leadGain, track.leadFilterHz);
        }
        const bassMidi = track.bass[step] || 0;
        if (bassMidi > 0) {
            this.scheduleBgmVoice(midiToHz(bassMidi), time, Math.min(stepDur * 1.55, track.bassDecay), track.bassType, track.bassGain, 900);
        }
        const drum = track.drums[step] || 0;
        if (drum === 1 || drum === 3) {
            this.scheduleBgmKick(time, track.kickFreqStart, track.kickFreqEnd, track.kickGain);
        }
        if (drum === 2 || drum === 3) {
            this.scheduleBgmHat(time, track.hatGain, track.hatFilterHz);
        }
    }
    scheduleBgmVoice(freq, time, duration, type, peakGain, lowpassHz) {
        if (!this.ctx || !this.bgmGain) return;
        try {
            const osc = this.ctx.createOscillator();
            const filter = this.ctx.createBiquadFilter();
            const gain = this.ctx.createGain();
            osc.type = type;
            osc.frequency.setValueAtTime(freq, time);
            filter.type = 'lowpass';
            filter.frequency.setValueAtTime(lowpassHz, time);
            gain.gain.setValueAtTime(0.0001, time);
            gain.gain.linearRampToValueAtTime(peakGain, time + 0.014);
            gain.gain.exponentialRampToValueAtTime(0.0001, time + duration);
            osc.connect(filter);
            filter.connect(gain);
            gain.connect(this.bgmGain);
            osc.start(time);
            osc.stop(time + duration + 0.02);
        } catch  {}
    }
    scheduleBgmKick(time, freqStart, freqEnd, peakGain) {
        if (!this.ctx || !this.bgmGain) return;
        try {
            const osc = this.ctx.createOscillator();
            const gain = this.ctx.createGain();
            osc.type = 'sine';
            osc.frequency.setValueAtTime(freqStart, time);
            osc.frequency.exponentialRampToValueAtTime(Math.max(24, freqEnd), time + 0.11);
            gain.gain.setValueAtTime(0.0001, time);
            gain.gain.linearRampToValueAtTime(peakGain, time + 0.006);
            gain.gain.exponentialRampToValueAtTime(0.0001, time + 0.13);
            osc.connect(gain);
            gain.connect(this.bgmGain);
            osc.start(time);
            osc.stop(time + 0.14);
        } catch  {}
    }
    scheduleBgmHat(time, peakGain, filterHz) {
        if (!this.ctx || !this.bgmGain || !this.noiseBuffer) return;
        try {
            const src = this.ctx.createBufferSource();
            src.buffer = this.noiseBuffer;
            const filter = this.ctx.createBiquadFilter();
            filter.type = 'highpass';
            filter.frequency.setValueAtTime(filterHz, time);
            const gain = this.ctx.createGain();
            gain.gain.setValueAtTime(peakGain, time);
            gain.gain.exponentialRampToValueAtTime(0.0001, time + 0.055);
            src.connect(filter);
            filter.connect(gain);
            gain.connect(this.bgmGain);
            src.start(time);
            src.stop(time + 0.065);
        } catch  {}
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
        this.playTone(540, 760, 0.07, 'sine', 0.13);
    }
    playCoin() {
        this.unlock();
        this.playTone(987.77, 987.77, 0.075, 'sine', 0.15, 0);
        this.playTone(1318.51, 1318.51, 0.18, 'triangle', 0.17, 0.065);
        this.playTone(1975.53, 1975.53, 0.11, 'sine', 0.06, 0.075);
    }
    playLoseLife() {
        this.unlock();
        this.playTone(392, 311.13, 0.14, 'triangle', 0.18, 0);
        this.playTone(311.13, 233.08, 0.16, 'triangle', 0.18, 0.12);
        this.playTone(233.08, 174.61, 0.24, 'sawtooth', 0.12, 0.25);
    }
    playGameOver() {
        this.unlock();
        const notes = [
            {
                f: 392.0,
                t: 0.0,
                d: 0.18
            },
            {
                f: 349.23,
                t: 0.18,
                d: 0.18
            },
            {
                f: 311.13,
                t: 0.36,
                d: 0.20
            },
            {
                f: 261.63,
                t: 0.56,
                d: 0.45
            }
        ];
        notes.forEach((n)=>{
            this.playTone(n.f, n.f * 0.98, n.d, 'triangle', 0.17, n.t);
            this.playTone(n.f * 0.5, n.f * 0.5, n.d, 'sine', 0.10, n.t);
        });
    }
    playContinueRevive() {
        this.unlock();
        const notes = [
            523.25,
            659.25,
            783.99,
            1046.5
        ];
        notes.forEach((f, idx)=>{
            this.playTone(f, f * 1.02, 0.18, 'triangle', 0.18, idx * 0.07);
            this.playTone(f * 2, f * 2, 0.12, 'sine', 0.07, idx * 0.07 + 0.01);
        });
    }
    playJump() {
        this.unlock();
        this.playTone(300, 620, 0.14, 'triangle', 0.17);
        this.playTone(450, 740, 0.10, 'sine', 0.09, 0.02);
    }
    playDoubleJump() {
        this.unlock();
        this.playTone(460, 1080, 0.17, 'sine', 0.18);
        this.playTone(720, 1480, 0.16, 'triangle', 0.14, 0.035);
        this.playTone(980, 1760, 0.11, 'sine', 0.08, 0.06);
        this.playNoise(0.14, 0.09, 0, 2800);
    }
    playWindFruit() {
        this.unlock();
        this.playTone(392, 1318.5, 0.18, 'sine', 0.17, 0);
        this.playNoise(0.22, 0.09, 0, 3200);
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
            this.playTone(n, n * 1.03, dur, 'triangle', 0.17, t);
            this.playTone(n * 2, n * 2.02, dur * 0.75, 'sine', 0.08, t + 0.01);
        });
    }
    playEnemyStomp() {
        this.unlock();
        this.playTone(280, 740, 0.12, 'triangle', 0.19, 0);
        this.playTone(520, 960, 0.10, 'sine', 0.11, 0.03);
    }
    playSpringBounce() {
        this.unlock();
        this.playTone(190, 920, 0.24, 'sine', 0.22, 0);
        this.playTone(320, 1280, 0.22, 'triangle', 0.16, 0.03);
        this.playTone(560, 1520, 0.16, 'sine', 0.10, 0.07);
        this.playTone(440, 780, 0.10, 'sine', 0.09, 0.14);
    }
    playBoing() {
        this.unlock();
        this.playTone(210, 690, 0.11, 'sine', 0.22, 0);
        this.playTone(690, 460, 0.07, 'sine', 0.17, 0.095);
        this.playTone(460, 860, 0.12, 'triangle', 0.16, 0.155);
        this.playTone(860, 620, 0.09, 'sine', 0.10, 0.26);
        this.playTone(320, 980, 0.18, 'triangle', 0.09, 0.02);
    }
    playOilSplash() {
        this.unlock();
        this.playNoise(0.16, 0.14, 0, 2400);
        this.playTone(520, 220, 0.14, 'triangle', 0.14, 0);
    }
    playDash() {
        this.unlock();
        this.playNoise(0.20, 0.18, 0, 2600);
        this.playTone(620, 240, 0.16, 'sawtooth', 0.10, 0);
        this.playTone(480, 980, 0.12, 'triangle', 0.13, 0.02);
    }
    playFireball() {
        this.unlock();
        this.playNoise(0.14, 0.14, 0, 2200);
        this.playTone(540, 210, 0.14, 'triangle', 0.16, 0);
        this.playTone(760, 420, 0.10, 'sine', 0.11, 0.02);
    }
    playMagnetPull() {
        this.unlock();
        this.playTone(240, 360, 0.12, 'sine', 0.10, 0);
        this.playTone(120, 180, 0.12, 'triangle', 0.08, 0.02);
    }
    playCrateThud() {
        this.unlock();
        this.playTone(120, 60, 0.12, 'square', 0.12, 0);
        this.playNoise(0.08, 0.10, 0, 900);
    }
    playIceMelt() {
        this.unlock();
        this.playTone(1046.5, 680, 0.11, 'sine', 0.15, 0);
        this.playTone(1396.9, 987.8, 0.14, 'triangle', 0.15, 0.04);
        this.playNoise(0.14, 0.12, 0.02, 3400);
    }
    playMilkTea() {
        this.unlock();
        this.playTone(587.33, 880, 0.12, 'sine', 0.15, 0);
        this.playTone(880, 1174.66, 0.18, 'triangle', 0.16, 0.08);
    }
    playSporeWarn() {
        this.unlock();
        this.playTone(660, 420, 0.14, 'sine', 0.11, 0);
    }
    playPillarJam() {
        this.unlock();
        this.playTone(140, 48, 0.26, 'square', 0.20, 0);
        this.playNoise(0.24, 0.22, 0, 760);
        this.playTone(420, 260, 0.16, 'triangle', 0.12, 0.12);
        this.playTone(960, 1240, 0.11, 'sine', 0.09, 0.18);
    }
    playBurrow() {
        this.unlock();
        this.playNoise(0.26, 0.15, 0, 580);
        this.playTone(180, 82, 0.22, 'sawtooth', 0.10, 0);
    }
    playCheckpoint() {
        this.unlock();
        this.playTone(587.33, 587.33, 0.12, 'triangle', 0.14, 0);
        this.playTone(880, 880, 0.22, 'triangle', 0.16, 0.10);
    }
    playBossRoll() {
        this.unlock();
        this.playTone(150, 95, 0.26, 'sawtooth', 0.10, 0);
        this.playNoise(0.24, 0.11, 0, 520);
    }
    playBossCrash() {
        this.unlock();
        this.playTone(130, 42, 0.28, 'square', 0.19, 0);
        this.playNoise(0.28, 0.20, 0, 650);
        this.playTone(980, 1280, 0.12, 'sine', 0.10, 0.16);
        this.playTone(1180, 860, 0.12, 'sine', 0.10, 0.28);
    }
    playBossHit() {
        this.unlock();
        this.playTone(240, 680, 0.14, 'triangle', 0.21, 0);
        this.playTone(520, 920, 0.16, 'sine', 0.15, 0.05);
        this.playNoise(0.10, 0.13, 0, 1400);
    }
    playHurt() {
        this.unlock();
        this.playTone(340, 140, 0.22, 'sawtooth', 0.15, 0);
        this.playTone(220, 110, 0.18, 'square', 0.10, 0.05);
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
            this.playTone(m.f, m.f, m.d, 'triangle', 0.18, m.t);
            this.playTone(m.f * 0.5, m.f * 0.5, m.d, 'sine', 0.09, m.t);
        });
    }
}
const soundManager = new SoundManager();

exports.soundManager = soundManager;
//# sourceURL=src/audio.ts
    },
    "src/levelData.ts": function(exports, module, __require) {
const { CheckpointDef, CoinDef, LevelConfig, MovingPlatformDef, PatrolEnemyDef, PlatformDef, PropDef } = __require("src/types.ts");
function makeCoinLine(prefix, startX, y, count, spacing = 44) {
    const out = [];
    for(let i = 0; i < count; i++){
        out.push({
            id: `${prefix}_${i + 1}`,
            x: Math.round(startX + i * spacing),
            y: Math.round(y)
        });
    }
    return out;
}
function makeCoinArc(prefix, startX, endX, startY, endY, peakLift, count) {
    const out = [];
    const denom = Math.max(1, count - 1);
    for(let i = 0; i < count; i++){
        const t = i / denom;
        const x = startX + (endX - startX) * t;
        const linearY = startY + (endY - startY) * t;
        const y = linearY - 4 * peakLift * t * (1 - t);
        out.push({
            id: `${prefix}_${i + 1}`,
            x: Math.round(x),
            y: Math.round(y)
        });
    }
    return out;
}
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
        x: 5520,
        y: 505,
        width: 420,
        height: 335
    },
    {
        x: 6040,
        y: 395,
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
        x: 6890,
        y: 495,
        width: 490,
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
        x: 9120,
        y: 465,
        width: 500,
        height: 375
    },
    {
        x: 9320,
        y: 350,
        width: 165,
        height: 42
    },
    {
        x: 9810,
        y: 430,
        width: 150,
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
        y: 395,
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
const LEVEL1_COINS = [
    ...makeCoinLine('l1_open', 460, 534, 4, 44),
    ...makeCoinArc('l1_step1', 745, 925, 520, 520, 82, 5),
    ...makeCoinArc('l1_gap1', 1255, 1435, 515, 455, 76, 5),
    ...makeCoinLine('l1_upper1', 1882, 408, 4, 42),
    ...makeCoinArc('l1_stones', 2785, 3085, 440, 400, 70, 5),
    ...makeCoinLine('l1_ferry1', 3810, 432, 4, 48),
    ...makeCoinArc('l1_sky_up', 5890, 6090, 445, 345, 65, 5),
    ...makeCoinLine('l1_sky_top', 6445, 252, 4, 48),
    ...makeCoinLine('l1_upper2', 9358, 304, 3, 44),
    ...makeCoinArc('l1_ferry2', 10140, 10360, 412, 412, 68, 5)
];
const LEVEL2_COINS = [
    ...makeCoinLine('l2_open', 450, 912, 4, 44),
    ...makeCoinArc('l2_mud1', 1485, 1785, 980, 922, 72, 5),
    ...makeCoinLine('l2_mud2', 2650, 968, 3, 44),
    ...makeCoinArc('l2_lift', 3140, 3360, 870, 832, 65, 5),
    ...makeCoinArc('l2_tower1', 3925, 4125, 975, 815, 66, 5),
    ...makeCoinArc('l2_tower2', 4330, 4610, 795, 625, 68, 5),
    ...makeCoinArc('l2_tower3', 4790, 5065, 605, 435, 68, 5),
    ...makeCoinLine('l2_canopy', 5065, 442, 4, 44),
    ...makeCoinArc('l2_chain1', 5580, 5860, 710, 650, 70, 5),
    {
        id: 'l2_chain1_6',
        x: 5910,
        y: 650
    },
    {
        id: 'l2_chain2_1',
        x: 6000,
        y: 630
    },
    ...makeCoinArc('l2_chain2', 6040, 6280, 620, 555, 65, 3),
    {
        id: 'l2_chain2_5',
        x: 6320,
        y: 560
    }
];
const LEVEL3_COINS = [
    ...makeCoinLine('l3_open', 520, 544, 4, 44),
    ...makeCoinArc('l3_gap1', 1005, 1205, 538, 512, 70, 5),
    ...makeCoinLine('l3_ferry', 3420, 465, 4, 44),
    ...makeCoinLine('l3_dash1', 4580, 495, 5, 46),
    ...makeCoinLine('l3_dash2', 5490, 485, 5, 46),
    ...makeCoinLine('l3_upper1', 6720, 304, 4, 44),
    ...makeCoinArc('l3_ugap1', 7015, 7225, 304, 304, 34, 5),
    ...makeCoinArc('l3_ugap2', 7695, 7905, 304, 304, 34, 5),
    ...makeCoinLine('l3_lower', 7420, 544, 3, 44),
    ...makeCoinArc('l3_dash3', 9705, 9915, 502, 520, 44, 5)
];
const LEVEL_SHANGHAI_COINS = [
    ...makeCoinLine('sh_open', 360, 536, 4, 44),
    ...makeCoinLine('sh_awning1', 705, 450, 3, 44),
    ...makeCoinArc('sh_gap1', 940, 1110, 520, 520, 72, 5),
    ...makeCoinArc('sh_gap2', 1715, 1895, 520, 520, 74, 5),
    ...makeCoinArc('sh_step1', 3025, 3215, 475, 500, 70, 5),
    ...makeCoinLine('sh_ferry1', 3925, 466, 4, 48),
    ...makeCoinArc('sh_dj1', 5340, 5630, 500, 475, 92, 5),
    ...makeCoinLine('sh_high', 6135, 344, 4, 44),
    ...makeCoinArc('sh_dj2', 6900, 7195, 500, 475, 92, 5),
    ...makeCoinLine('sh_ledge2', 9395, 374, 4, 42)
];
const LEVEL_CHONGQING_COINS = [
    ...makeCoinLine('cq_open', 660, 1274, 4, 44),
    ...makeCoinArc('cq_step1', 1760, 2060, 1180, 1090, 65, 5),
    ...makeCoinArc('cq_sb1', 2380, 2120, 1000, 910, 62, 5),
    ...makeCoinArc('cq_sb2', 1940, 1680, 910, 820, 62, 4),
    ...makeCoinLine('cq_bridge', 2060, 754, 4, 44),
    ...makeCoinArc('cq_prac1', 3850, 4140, 790, 730, 64, 5),
    ...makeCoinArc('cq_prac2', 4240, 4480, 730, 670, 60, 4),
    ...makeCoinArc('cq_hj1', 5110, 5360, 880, 725, 95, 5),
    ...makeCoinArc('cq_hj2', 5280, 5050, 725, 560, 85, 4),
    ...makeCoinArc('cq_hj3', 5130, 5360, 560, 400, 85, 4)
];
const LEVEL_CHENGDU_COINS = [
    ...makeCoinLine('cd_open', 520, 594, 4, 44),
    ...makeCoinLine('cd_roof1', 885, 504, 3, 44),
    ...makeCoinArc('cd_roof2', 1035, 1215, 500, 425, 62, 5),
    ...makeCoinLine('cd_terrace1', 2040, 514, 4, 44),
    ...makeCoinArc('cd_roof5', 3260, 3480, 505, 425, 62, 5),
    ...makeCoinLine('cd_practice', 5780, 586, 4, 52),
    ...makeCoinLine('cd_dash1', 6810, 528, 5, 50),
    ...makeCoinLine('cd_dash2', 7495, 512, 5, 52),
    ...makeCoinLine('cd_dash3', 8195, 500, 5, 54),
    ...makeCoinLine('cd_dash4', 8895, 520, 4, 68)
];
const LEVEL_HANGZHOU_COINS = [
    ...makeCoinLine('hz_open', 500, 574, 4, 44),
    ...makeCoinLine('hz_terrace1', 1635, 488, 3, 44),
    ...makeCoinArc('hz_bridge', 2520, 2760, 468, 468, 46, 5),
    ...makeCoinArc('hz_stones', 3540, 3780, 525, 488, 60, 4),
    ...makeCoinLine('hz_willow', 4320, 554, 4, 44),
    ...makeCoinArc('hz_practice', 5940, 6160, 560, 585, 42, 4),
    ...makeCoinArc('hz_glide1', 6910, 7250, 425, 520, 36, 5),
    ...makeCoinArc('hz_glide2', 7735, 8115, 445, 535, 38, 5),
    ...makeCoinArc('hz_glide3', 8830, 9240, 385, 495, 40, 5),
    ...makeCoinArc('hz_glide4', 9745, 10185, 420, 550, 42, 5)
];
const LEVEL_HARBIN_COINS = [
    ...makeCoinLine('hb_open', 460, 574, 4, 44),
    ...makeCoinLine('hb_shelf1', 680, 488, 3, 44),
    ...makeCoinArc('hb_gap1', 1220, 1440, 560, 540, 66, 5),
    ...makeCoinLine('hb_shelf2', 1620, 468, 3, 44),
    ...makeCoinArc('hb_gap2', 2220, 2450, 540, 520, 68, 5),
    ...makeCoinArc('hb_gap3', 3295, 3525, 520, 480, 66, 4),
    ...makeCoinLine('hb_prac_after', 5980, 574, 4, 44),
    ...makeCoinArc('hb_gap6', 6340, 6585, 560, 540, 68, 4),
    ...makeCoinLine('hb_mid_after', 7850, 524, 3, 44),
    ...makeCoinArc('hb_gap8', 8155, 8400, 515, 540, 68, 5),
    ...makeCoinArc('hb_gap9', 8665, 8900, 540, 500, 68, 4)
];
const LEVEL_XIAN_COINS = [
    ...makeCoinLine('xa_open', 460, 654, 4, 44),
    ...makeCoinLine('xa_parapet1', 700, 554, 3, 44),
    ...makeCoinArc('xa_gap1', 1290, 1500, 640, 620, 66, 5),
    ...makeCoinLine('xa_parapet2', 1740, 534, 3, 44),
    ...makeCoinArc('xa_ascent', 3410, 3640, 610, 550, 60, 5),
    ...makeCoinLine('xa_low_bonus', 4040, 674, 4, 44),
    ...makeCoinLine('xa_mag_plaza', 5520, 365, 4, 44),
    ...makeCoinLine('xa_mag_wall', 7120, 380, 4, 44),
    ...makeCoinLine('xa_mag_upper', 7860, 370, 4, 44),
    ...makeCoinArc('xa_mag_chasm', 9140, 9330, 455, 415, 55, 4),
    ...makeCoinLine('xa_mag_end', 9620, 385, 4, 44)
];
const LEVEL_WENZHOU_COINS = [
    ...makeCoinLine('wz_open', 460, 654, 4, 44),
    ...makeCoinLine('wz_awning1', 800, 564, 3, 44),
    ...makeCoinArc('wz_gap1', 1240, 1460, 640, 620, 62, 4),
    ...makeCoinLine('wz_banyan1', 1730, 539, 4, 44),
    ...makeCoinArc('wz_gap2', 2300, 2520, 620, 600, 62, 4),
    ...makeCoinLine('wz_market', 2920, 519, 3, 44),
    ...makeCoinLine('wz_plaza', 4840, 594, 3, 44),
    ...makeCoinArc('wz_practice', 5500, 5820, 560, 560, 90, 4),
    ...makeCoinArc('wz_river1', 6260, 6760, 520, 500, 120, 5),
    ...makeCoinArc('wz_river2', 7400, 8000, 480, 460, 130, 5),
    ...makeCoinArc('wz_river3', 8720, 9420, 460, 480, 145, 6),
    ...makeCoinArc('wz_river4', 10080, 10640, 500, 540, 115, 5)
];
const LEVELS = [
    {
        index: 0,
        number: 1,
        name: '上海·外滩晨跑',
        bgmTrack: 'city',
        displayTitle: '第一关 · 上海·外滩晨跑',
        missionTitle: '第一关：上海·外滩晨跑',
        missionSub: '沿外滩晨跑前进，在水果摊旁找到风之果！',
        victorySub: '击退路锥大王，外滩街头恢复畅通！',
        pitFallTitle: '掉进施工沟渠啦！',
        worldWidth: 12500,
        worldHeight: 820,
        deathY: 790,
        heroStart: {
            x: 180,
            y: 580
        },
        girlfriendCutsceneStart: {
            x: 355,
            y: 580
        },
        preBossRespawn: {
            x: 11260,
            y: 549
        },
        theme: {
            bgHex: '#79c7f2',
            skyTint: 0xffffff,
            hillsTexture: 'city_skyline',
            hillsTint: 0xffffff,
            groundTexture: 'street_tile',
            groundTint: 0xffffff,
            propTint: 0xffffff,
            earthFill: 0x46586e,
            earthEdge: 0xe68a38,
            movingAccent: 0xff9f38,
            gateFill: 0xff7b1c,
            gateBand: 0xfff6e5,
            gateBorder: 0x5c2608,
            atmosphere: 'none'
        },
        treasure: {
            id: 'wind_fruit',
            skill: 'doubleJump',
            texture: 'wind_fruit',
            scale: 0.40,
            x: 5175,
            y: 448,
            respawnX: 4860,
            respawnY: 544,
            worldLabel: '✦ 风之果 ✦',
            bannerTitle: '风之果 · 二段跳',
            bannerSub: '获得驭风之力 · 空中再按跳跃腾空！',
            badgeText: '✦ 风之果 · 二段跳',
            primaryColor: 0x5fffe0,
            secondaryColor: 0x22e3c0,
            badgeFill: 0x0b7a6b,
            badgeBorder: 0x8afce8,
            flashRgb: [
                185,
                255,
                245
            ],
            titleStroke: '#063d36',
            subColor: '#b8fff3'
        },
        enemyKind: 'cone',
        boss: {
            kind: 'cone',
            name: '路锥大王',
            texture: 'cone',
            scale: 0.19,
            hp: 3,
            cutsceneLine: '哈哈哈！奶茶妹妹归我啦！',
            heroReplyLine: '小美！别跑，我来救你！',
            introLine: '想救人？先过我这条街！',
            toastTitle: '首领战：路锥大王！',
            toastSub: '躲开冲锋，等它撞上护栏眩晕后踩它的头！',
            weakHint: '⚡ 趁现在！踩它的头！',
            hitToastSub: '继续躲开冲锋，等它撞上护栏眩晕！',
            arena: {
                triggerX: 11520,
                leftWallX: 11430,
                rightWallX: 12390,
                floorY: 580,
                bossSpawnX: 12140,
                girlfriendBalconyX: 12325,
                girlfriendBalconyY: 400
            }
        },
        platforms: [
            {
                x: 0,
                y: 580,
                width: 960,
                height: 260
            },
            {
                x: 680,
                y: 495,
                width: 170,
                height: 36
            },
            {
                x: 1090,
                y: 580,
                width: 640,
                height: 260
            },
            {
                x: 1460,
                y: 485,
                width: 185,
                height: 36
            },
            {
                x: 1875,
                y: 580,
                width: 805,
                height: 260
            },
            {
                x: 2825,
                y: 530,
                width: 220,
                height: 310
            },
            {
                x: 3195,
                y: 560,
                width: 585,
                height: 280
            },
            {
                x: 3390,
                y: 465,
                width: 165,
                height: 36
            },
            {
                x: 4220,
                y: 560,
                width: 380,
                height: 280
            },
            {
                x: 4740,
                y: 560,
                width: 620,
                height: 280
            },
            {
                x: 5610,
                y: 530,
                width: 410,
                height: 310
            },
            {
                x: 6070,
                y: 390,
                width: 260,
                height: 42
            },
            {
                x: 6460,
                y: 345,
                width: 270,
                height: 42
            },
            {
                x: 6200,
                y: 560,
                width: 720,
                height: 280
            },
            {
                x: 7175,
                y: 530,
                width: 465,
                height: 310
            },
            {
                x: 7880,
                y: 550,
                width: 420,
                height: 290
            },
            {
                x: 8470,
                y: 445,
                width: 270,
                height: 42
            },
            {
                x: 8990,
                y: 520,
                width: 640,
                height: 320
            },
            {
                x: 9360,
                y: 420,
                width: 185,
                height: 36
            },
            {
                x: 10110,
                y: 540,
                width: 590,
                height: 300
            },
            {
                x: 10945,
                y: 565,
                width: 495,
                height: 275
            },
            {
                x: 11420,
                y: 580,
                width: 1080,
                height: 260
            },
            {
                x: 12240,
                y: 400,
                width: 175,
                height: 36
            }
        ],
        movingPlatforms: [
            {
                id: 'mp_sh_1',
                x: 4000,
                y: 525,
                width: 155,
                height: 38,
                axis: 'x',
                range: 110,
                speed: 1.25,
                phase: 0
            },
            {
                id: 'mp_sh_2',
                x: 9870,
                y: 500,
                width: 155,
                height: 38,
                axis: 'x',
                range: 120,
                speed: 1.35,
                phase: 0.8
            }
        ],
        mudZones: [],
        enemies: [
            {
                id: 'cone_p1',
                x: 2220,
                y: 580,
                minX: 2040,
                maxX: 2420,
                speed: 85
            },
            {
                id: 'cone_p2',
                x: 3480,
                y: 560,
                minX: 3280,
                maxX: 3680,
                speed: 95
            },
            {
                id: 'cone_p3',
                x: 6560,
                y: 560,
                minX: 6300,
                maxX: 6820,
                speed: 105
            },
            {
                id: 'cone_p4',
                x: 7420,
                y: 530,
                minX: 7245,
                maxX: 7575,
                speed: 110
            },
            {
                id: 'cone_p5',
                x: 9310,
                y: 520,
                minX: 9060,
                maxX: 9560,
                speed: 115
            },
            {
                id: 'cone_p6',
                x: 10410,
                y: 540,
                minX: 10185,
                maxX: 10625,
                speed: 115
            }
        ],
        checkpoints: [
            {
                id: 'cp_sh_1',
                x: 2560,
                y: 580
            },
            {
                id: 'cp_sh_fruit',
                x: 4860,
                y: 560
            },
            {
                id: 'cp_sh_mid',
                x: 8010,
                y: 550
            },
            {
                id: 'cp_sh_boss',
                x: 11260,
                y: 565
            }
        ],
        props: [],
        themeProps: [
            {
                x: 260,
                y: 580,
                kind: 'image',
                texture: 'lamp',
                scale: 0.215
            },
            {
                x: 1650,
                y: 580,
                kind: 'image',
                texture: 'lamp',
                scale: 0.215,
                flipX: true
            },
            {
                x: 4460,
                y: 560,
                kind: 'image',
                texture: 'lamp',
                scale: 0.215
            },
            {
                x: 7260,
                y: 530,
                kind: 'image',
                texture: 'lamp',
                scale: 0.215,
                flipX: true
            },
            {
                x: 11080,
                y: 565,
                kind: 'image',
                texture: 'lamp',
                scale: 0.215
            },
            {
                x: 1230,
                y: 580,
                kind: 'image',
                texture: 'bus_stop',
                scale: 0.335
            },
            {
                x: 5800,
                y: 530,
                kind: 'image',
                texture: 'bus_stop',
                scale: 0.335
            },
            {
                x: 9130,
                y: 520,
                kind: 'image',
                texture: 'bus_stop',
                scale: 0.335,
                flipX: true
            },
            {
                x: 500,
                y: 580,
                kind: 'image',
                texture: 'stall',
                scale: 0.255
            },
            {
                x: 5010,
                y: 560,
                kind: 'image',
                texture: 'stall',
                scale: 0.255
            },
            {
                x: 10280,
                y: 540,
                kind: 'image',
                texture: 'stall',
                scale: 0.255,
                flipX: true
            },
            {
                x: 875,
                y: 580,
                kind: 'image',
                texture: 'bike',
                scale: 0.146
            },
            {
                x: 2440,
                y: 580,
                kind: 'image',
                texture: 'bike',
                scale: 0.146,
                flipX: true
            },
            {
                x: 8170,
                y: 550,
                kind: 'image',
                texture: 'bike',
                scale: 0.146
            }
        ],
        hazards: [],
        milkTeas: [
            {
                id: 'tea_sh_1',
                x: 6600,
                y: 295
            }
        ],
        coins: LEVEL_SHANGHAI_COINS
    },
    {
        index: 1,
        number: 2,
        name: '重庆·山城天梯',
        bgmTrack: 'mountain',
        displayTitle: '第二关 · 重庆·山城天梯',
        missionTitle: '第二关：重庆·山城天梯',
        missionSub: '沿盘山石阶层层向上，在火锅摊旁找到弹簧鞋！',
        victorySub: '击败火锅大王，山城雾霭散去！',
        victoryExtraLine: '小美送了你一辆小电驴！',
        pitFallTitle: '滑下石阶啦！',
        worldWidth: 7600,
        worldHeight: 1500,
        deathY: 1475,
        heroStart: {
            x: 180,
            y: 1320
        },
        girlfriendCutsceneStart: {
            x: 355,
            y: 1320
        },
        preBossRespawn: {
            x: 6290,
            y: 484
        },
        theme: {
            bgHex: '#8aaec4',
            skyTint: 0xdcebf5,
            hillsTexture: 'cq_skyline',
            hillsTint: 0xffffff,
            groundTexture: 'cq_stone_tile',
            groundTint: 0xffffff,
            propTint: 0xffffff,
            earthFill: 0x3b444f,
            earthEdge: 0xd97a38,
            movingAccent: 0xffb703,
            gateFill: 0x9e2a2b,
            gateBand: 0xffd166,
            gateBorder: 0x4a1212,
            atmosphere: 'mist',
            skyOverlayColor: 0xd8e6f0,
            skyOverlayAlpha: 0.14
        },
        treasure: {
            id: 'spring_shoes',
            skill: 'highJump',
            texture: 'spring_shoes',
            scale: 0.135,
            x: 3430,
            y: 790,
            respawnX: 3030,
            respawnY: 884,
            worldLabel: '✦ 弹簧鞋 ✦',
            bannerTitle: '弹簧鞋 · 高弹跳',
            bannerSub: '跳跃高度大幅提升 · 按跳跃键一跃冲天！',
            badgeText: '✦ 弹簧鞋 · 高弹跳',
            primaryColor: 0xffb703,
            secondaryColor: 0xff5400,
            badgeFill: 0x9b2226,
            badgeBorder: 0xffd166,
            flashRgb: [
                255,
                224,
                150
            ],
            titleStroke: '#591306',
            subColor: '#ffe8a3'
        },
        enemyKind: 'chili',
        boss: {
            kind: 'hotpot',
            name: '火锅大王',
            texture: 'hotpot',
            scale: 0.165,
            hp: 3,
            cutsceneLine: '要得！奶茶妹妹留下来陪老子烫火锅！',
            heroReplyLine: '火锅大王莫跑！放开小美！',
            introLine: '来了重庆还想走？先尝老子一锅麻辣牛油！',
            toastTitle: '首领战：火锅大王！',
            toastSub: '躲开跳砸与辣油弹，等它过热眩晕时踩它锅盖！',
            weakHint: '⚡ 过热冒烟啦！快踩它的锅盖！',
            hitToastSub: '好样的！躲开跳砸与辣油弹，等它再次过热！',
            arena: {
                triggerX: 6560,
                leftWallX: 6470,
                rightWallX: 7490,
                floorY: 500,
                bossSpawnX: 7210,
                girlfriendBalconyX: 7410,
                girlfriendBalconyY: 300
            }
        },
        platforms: [
            {
                x: 0,
                y: 1320,
                width: 4100,
                height: 220
            },
            {
                x: 4050,
                y: 1120,
                width: 2450,
                height: 420
            },
            {
                x: 1620,
                y: 1230,
                width: 280,
                height: 90
            },
            {
                x: 1980,
                y: 1140,
                width: 300,
                height: 42
            },
            {
                x: 2340,
                y: 1050,
                width: 420,
                height: 42
            },
            {
                x: 1920,
                y: 960,
                width: 360,
                height: 40
            },
            {
                x: 1500,
                y: 870,
                width: 360,
                height: 40
            },
            {
                x: 1940,
                y: 800,
                width: 400,
                height: 38
            },
            {
                x: 2430,
                y: 850,
                width: 370,
                height: 38
            },
            {
                x: 2890,
                y: 900,
                width: 770,
                height: 420
            },
            {
                x: 3760,
                y: 840,
                width: 220,
                height: 42
            },
            {
                x: 4080,
                y: 780,
                width: 240,
                height: 42
            },
            {
                x: 4420,
                y: 720,
                width: 280,
                height: 42
            },
            {
                x: 3740,
                y: 1180,
                width: 280,
                height: 140
            },
            {
                x: 4220,
                y: 970,
                width: 240,
                height: 150
            },
            {
                x: 4760,
                y: 940,
                width: 420,
                height: 44
            },
            {
                x: 5260,
                y: 775,
                width: 360,
                height: 44
            },
            {
                x: 4820,
                y: 610,
                width: 360,
                height: 44
            },
            {
                x: 5270,
                y: 450,
                width: 340,
                height: 44
            },
            {
                x: 5710,
                y: 580,
                width: 340,
                height: 44
            },
            {
                x: 5620,
                y: 940,
                width: 260,
                height: 44
            },
            {
                x: 6130,
                y: 500,
                width: 310,
                height: 620
            },
            {
                x: 6420,
                y: 500,
                width: 1180,
                height: 1040
            },
            {
                x: 7320,
                y: 300,
                width: 180,
                height: 38
            }
        ],
        movingPlatforms: [],
        mudZones: [],
        enemies: [
            {
                id: 'chili_p1',
                x: 1340,
                y: 1320,
                minX: 1150,
                maxX: 1520,
                speed: 90
            },
            {
                id: 'chili_p2',
                x: 2100,
                y: 960,
                minX: 1970,
                maxX: 2230,
                speed: 95
            },
            {
                id: 'chili_p3',
                x: 4200,
                y: 780,
                minX: 4125,
                maxX: 4275,
                speed: 85
            },
            {
                id: 'chili_p4',
                x: 4970,
                y: 940,
                minX: 4815,
                maxX: 5125,
                speed: 105
            },
            {
                id: 'chili_p5',
                x: 5440,
                y: 775,
                minX: 5315,
                maxX: 5565,
                speed: 110
            },
            {
                id: 'chili_p6',
                x: 5880,
                y: 580,
                minX: 5760,
                maxX: 6000,
                speed: 110
            }
        ],
        checkpoints: [
            {
                id: 'cp_cq_1',
                x: 2560,
                y: 1050
            },
            {
                id: 'cp_cq_treasure',
                x: 3030,
                y: 900
            },
            {
                id: 'cp_cq_mid',
                x: 4560,
                y: 720
            },
            {
                id: 'cp_cq_boss',
                x: 6290,
                y: 500
            }
        ],
        props: [],
        themeProps: [
            {
                x: 3320,
                y: 620,
                kind: 'image',
                texture: 'monorail',
                scale: 0.38,
                depth: 1
            },
            {
                x: 4320,
                y: 520,
                kind: 'image',
                texture: 'monorail',
                scale: 0.36,
                flipX: true,
                depth: 1
            },
            {
                x: 5040,
                y: 400,
                kind: 'image',
                texture: 'cablecar',
                scale: 0.30,
                depth: 1
            },
            {
                x: 5980,
                y: 340,
                kind: 'image',
                texture: 'cablecar',
                scale: 0.28,
                flipX: true,
                depth: 1
            },
            {
                x: 530,
                y: 1320,
                kind: 'image',
                texture: 'hotpot_stall',
                scale: 0.26,
                depth: 4
            },
            {
                x: 3230,
                y: 900,
                kind: 'image',
                texture: 'hotpot_stall',
                scale: 0.26,
                flipX: true,
                depth: 4
            },
            {
                x: 860,
                y: 1320,
                kind: 'image',
                texture: 'bangbang',
                scale: 0.17,
                depth: 4
            },
            {
                x: 2430,
                y: 1050,
                kind: 'image',
                texture: 'bangbang',
                scale: 0.17,
                flipX: true,
                depth: 4
            },
            {
                x: 4475,
                y: 720,
                kind: 'image',
                texture: 'bangbang',
                scale: 0.17,
                depth: 4
            }
        ],
        hazards: [],
        milkTeas: [
            {
                id: 'tea_cq_1',
                x: 1640,
                y: 820
            },
            {
                id: 'tea_cq_2',
                x: 4920,
                y: 560
            },
            {
                id: 'tea_cq_3',
                x: 6200,
                y: 450
            }
        ],
        coins: LEVEL_CHONGQING_COINS
    },
    {
        index: 2,
        number: 3,
        name: '成都·宽窄巷子',
        bgmTrack: 'alley',
        displayTitle: '第三关 · 成都·宽窄巷子',
        missionTitle: '第三关：成都·宽窄巷子',
        missionSub: '穿行青石宽窄巷，在茶馆广场找到追风履！',
        victorySub: '击败变脸大师，宽窄巷子戏台掌声雷动！',
        pitFallTitle: '跌进青石深沟啦！',
        worldWidth: 11000,
        worldHeight: 900,
        deathY: 880,
        heroStart: {
            x: 180,
            y: 640
        },
        girlfriendCutsceneStart: {
            x: 355,
            y: 640
        },
        preBossRespawn: {
            x: 9740,
            y: 584
        },
        theme: {
            bgHex: '#8fc7c3',
            skyTint: 0xeaf5ef,
            hillsTexture: 'cd_skyline',
            hillsTint: 0xffffff,
            groundTexture: 'cd_stone_tile',
            groundTint: 0xffffff,
            propTint: 0xffffff,
            earthFill: 0x3f474d,
            earthEdge: 0xc97b4b,
            movingAccent: 0x48c990,
            gateFill: 0x8f2d26,
            gateBand: 0xf4c95d,
            gateBorder: 0x421510,
            atmosphere: 'petals',
            skyOverlayColor: 0xfff0d9,
            skyOverlayAlpha: 0.10
        },
        treasure: {
            id: 'wind_boots',
            skill: 'dash',
            texture: 'wind_boots',
            scale: 0.08,
            x: 5400,
            y: 560,
            respawnX: 5040,
            respawnY: 624,
            worldLabel: '✦ 追风履 ✦',
            bannerTitle: '追风履 · 疾风冲刺',
            bannerSub: '疾风突进跨越宽沟 · 按 Shift / K 或「冲」键冲刺！',
            badgeText: '✦ 追风履 · 疾风冲刺',
            primaryColor: 0x56f0b8,
            secondaryColor: 0x1fbf8f,
            badgeFill: 0x115e4b,
            badgeBorder: 0x8efae0,
            flashRgb: [
                195,
                255,
                235
            ],
            titleStroke: '#093b2f',
            subColor: '#ccfff0'
        },
        enemyKind: 'skewer',
        boss: {
            kind: 'bianlian',
            name: '变脸大师',
            texture: 'bianlian',
            scale: 0.102,
            hp: 3,
            cutsceneLine: '好俊的茶娘！随老夫回戏台听戏吧！',
            heroReplyLine: '变脸大师站住！放开小美！',
            introLine: '宽窄巷子里耍花枪？看老夫变脸！',
            toastTitle: '首领战：变脸大师！',
            toastSub: '冲刺躲开弧线扇风弹，趁他变脸眩晕时踩他的头！',
            weakHint: '⚡ 变脸眩晕啦！快踩他的头！',
            hitToastSub: '好身手！继续躲开扇风弹，等他变脸眩晕！',
            arena: {
                triggerX: 10020,
                leftWallX: 9930,
                rightWallX: 10910,
                floorY: 640,
                bossSpawnX: 10620,
                girlfriendBalconyX: 10825,
                girlfriendBalconyY: 440
            }
        },
        platforms: [
            {
                x: 0,
                y: 640,
                width: 5780,
                height: 280
            },
            {
                x: 5720,
                y: 735,
                width: 300,
                height: 185
            },
            {
                x: 5960,
                y: 640,
                width: 540,
                height: 280
            },
            {
                x: 6460,
                y: 745,
                width: 3160,
                height: 175
            },
            {
                x: 820,
                y: 550,
                width: 220,
                height: 36
            },
            {
                x: 1140,
                y: 470,
                width: 240,
                height: 36
            },
            {
                x: 1500,
                y: 540,
                width: 280,
                height: 36
            },
            {
                x: 1940,
                y: 560,
                width: 380,
                height: 80
            },
            {
                x: 2400,
                y: 480,
                width: 320,
                height: 36
            },
            {
                x: 2960,
                y: 555,
                width: 340,
                height: 85
            },
            {
                x: 3390,
                y: 470,
                width: 300,
                height: 36
            },
            {
                x: 3790,
                y: 470,
                width: 340,
                height: 36
            },
            {
                x: 4220,
                y: 555,
                width: 420,
                height: 85
            },
            {
                x: 6480,
                y: 580,
                width: 320,
                height: 42
            },
            {
                x: 6530,
                y: 665,
                width: 150,
                height: 34
            },
            {
                x: 7020,
                y: 580,
                width: 460,
                height: 42
            },
            {
                x: 7260,
                y: 665,
                width: 150,
                height: 34
            },
            {
                x: 7720,
                y: 560,
                width: 460,
                height: 42
            },
            {
                x: 7940,
                y: 655,
                width: 150,
                height: 34
            },
            {
                x: 8430,
                y: 550,
                width: 450,
                height: 42
            },
            {
                x: 8640,
                y: 650,
                width: 150,
                height: 34
            },
            {
                x: 9140,
                y: 580,
                width: 440,
                height: 42
            },
            {
                x: 9420,
                y: 670,
                width: 160,
                height: 75
            },
            {
                x: 9580,
                y: 600,
                width: 320,
                height: 320
            },
            {
                x: 9880,
                y: 640,
                width: 1120,
                height: 280
            },
            {
                x: 10740,
                y: 440,
                width: 170,
                height: 36
            }
        ],
        movingPlatforms: [],
        mudZones: [],
        enemies: [
            {
                id: 'skewer_p1',
                x: 1380,
                y: 640,
                minX: 1180,
                maxX: 1580,
                speed: 90
            },
            {
                id: 'skewer_p2',
                x: 2560,
                y: 480,
                minX: 2445,
                maxX: 2675,
                speed: 85
            },
            {
                id: 'skewer_p3',
                x: 3960,
                y: 470,
                minX: 3835,
                maxX: 4085,
                speed: 95
            },
            {
                id: 'skewer_p4',
                x: 4430,
                y: 555,
                minX: 4270,
                maxX: 4590,
                speed: 100
            },
            {
                id: 'skewer_p5',
                x: 7250,
                y: 580,
                minX: 7070,
                maxX: 7430,
                speed: 105
            },
            {
                id: 'skewer_p6',
                x: 8655,
                y: 550,
                minX: 8480,
                maxX: 8830,
                speed: 110
            }
        ],
        checkpoints: [
            {
                id: 'cp_cd_1',
                x: 2780,
                y: 640
            },
            {
                id: 'cp_cd_treasure',
                x: 5040,
                y: 640
            },
            {
                id: 'cp_cd_mid',
                x: 7860,
                y: 560
            },
            {
                id: 'cp_cd_boss',
                x: 9740,
                y: 600
            }
        ],
        props: [],
        themeProps: [
            {
                x: 460,
                y: 640,
                kind: 'image',
                texture: 'teahouse',
                scale: 0.175,
                depth: 4
            },
            {
                x: 5220,
                y: 640,
                kind: 'image',
                texture: 'teahouse',
                scale: 0.175,
                flipX: true,
                depth: 4
            },
            {
                x: 2090,
                y: 560,
                kind: 'image',
                texture: 'bamboo',
                scale: 0.145,
                depth: 3
            },
            {
                x: 3120,
                y: 555,
                kind: 'image',
                texture: 'bamboo',
                scale: 0.145,
                flipX: true,
                depth: 3
            },
            {
                x: 7340,
                y: 580,
                kind: 'image',
                texture: 'bamboo',
                scale: 0.14,
                depth: 3
            },
            {
                x: 940,
                y: 640,
                kind: 'image',
                texture: 'lantern_pole',
                scale: 0.125,
                depth: 4
            },
            {
                x: 6150,
                y: 640,
                kind: 'image',
                texture: 'lantern_pole',
                scale: 0.125,
                flipX: true,
                depth: 4
            },
            {
                x: 9790,
                y: 600,
                kind: 'image',
                texture: 'lantern_pole',
                scale: 0.125,
                depth: 4
            },
            {
                x: 5610,
                y: 640,
                kind: 'image',
                texture: 'panda_statue',
                scale: 0.115,
                depth: 4
            }
        ],
        hazards: [],
        milkTeas: [
            {
                id: 'tea_cd_1',
                x: 3540,
                y: 420
            },
            {
                id: 'tea_cd_2',
                x: 8060,
                y: 510
            },
            {
                id: 'tea_cd_3',
                x: 9640,
                y: 550
            }
        ],
        coins: LEVEL_CHENGDU_COINS
    },
    {
        index: 3,
        number: 4,
        name: '青草原野',
        bgmTrack: 'meadow',
        displayTitle: '第四关 · 青草原野',
        missionTitle: '第四关：青草原野',
        missionSub: '奔跑跳跃前进，寻找草地中的奖励宝箱！',
        victorySub: '成功救出奶茶妹妹，青青草地恢复和平！',
        pitFallTitle: '掉进草地峡谷啦！',
        worldWidth: WORLD_WIDTH,
        worldHeight: WORLD_HEIGHT,
        deathY: DEATH_Y,
        heroStart: HERO_START,
        girlfriendCutsceneStart: GIRLFRIEND_CUTSCENE_START,
        preBossRespawn: PRE_BOSS_RESPAWN,
        theme: {
            bgHex: '#58c4ff',
            skyTint: 0xffffff,
            hillsTint: 0xffffff,
            groundTint: 0xffffff,
            propTint: 0xffffff,
            earthFill: 0x5c3419,
            earthEdge: 0x5c3314,
            movingAccent: 0x5fffe0,
            gateFill: 0x9e5b27,
            gateBand: 0xd99b43,
            gateBorder: 0x4d2508,
            atmosphere: 'none'
        },
        treasure: {
            id: 'reward_chest',
            skill: 'chest',
            texture: 'reward_chest',
            scale: 0.09,
            x: WIND_FRUIT_POS.x,
            y: WIND_FRUIT_POS.y,
            respawnX: WIND_FRUIT_RESPAWN.x,
            respawnY: WIND_FRUIT_RESPAWN.y,
            worldLabel: '✦ 奖励宝箱 ✦',
            bannerTitle: '奖励宝箱',
            bannerSub: '积分 +150 · 回复 1 心',
            badgeText: '',
            primaryColor: 0xffd24c,
            secondaryColor: 0xff9f1c,
            badgeFill: 0x8f4908,
            badgeBorder: 0xfff099,
            flashRgb: [
                255,
                240,
                175
            ],
            titleStroke: '#522604',
            subColor: '#fff4b8'
        },
        enemyKind: 'hedgehog',
        boss: {
            kind: 'hedgehog',
            name: '刺猬大王',
            texture: 'boss',
            scale: 0.42,
            hp: 3,
            cutsceneLine: '哈哈哈！奶茶妹妹归我啦！',
            heroReplyLine: '小美！别跑，我来救你！',
            introLine: '想救奶茶妹妹？接我滚球冲刺！',
            toastTitle: '首领战：刺猬大王！',
            toastSub: '躲开滚动冲刺，等它撞墙眩晕后踩它的头！',
            weakHint: '⚡ 趁现在！踩它的头！',
            hitToastSub: '继续躲避滚动冲刺，等它撞墙眩晕！',
            arena: BOSS_ARENA
        },
        platforms: LEVEL_PLATFORMS,
        movingPlatforms: LEVEL_MOVING_PLATFORMS,
        mudZones: [],
        enemies: LEVEL_ENEMIES,
        checkpoints: LEVEL_CHECKPOINTS,
        props: LEVEL_PROPS,
        themeProps: [],
        hazards: [],
        milkTeas: [],
        coins: LEVEL1_COINS
    },
    {
        index: 4,
        number: 5,
        name: '蘑菇沼泽',
        bgmTrack: 'swamp',
        displayTitle: '第五关 · 蘑菇沼泽',
        missionTitle: '第五关：蘑菇沼泽',
        missionSub: '深入幽暗紫绿沼泽，寻找奖励宝箱并攀上蘑菇高台！',
        victorySub: '打败了毒菇巫婆，成功救出奶茶妹妹！',
        pitFallTitle: '掉进幽暗沼泽深渊啦！',
        worldWidth: 8600,
        worldHeight: 1320,
        deathY: 1280,
        heroStart: {
            x: 180,
            y: 960
        },
        girlfriendCutsceneStart: {
            x: 355,
            y: 960
        },
        preBossRespawn: {
            x: 7340,
            y: 634
        },
        theme: {
            bgHex: '#181e2c',
            skyTint: 0x45396b,
            hillsTint: 0x1d4b39,
            groundTint: 0x2f7048,
            propTint: 0x765ba6,
            earthFill: 0x1a2c22,
            earthEdge: 0x3b2354,
            movingAccent: 0x9dff4d,
            gateFill: 0x432963,
            gateBand: 0x70e864,
            gateBorder: 0x201033,
            atmosphere: 'spores',
            skyOverlayColor: 0x1a2e28,
            skyOverlayAlpha: 0.28,
            mudColor: 0x7532ad,
            mudRimColor: 0xc982ff
        },
        treasure: {
            id: 'reward_chest',
            skill: 'chest',
            texture: 'reward_chest',
            scale: 0.09,
            x: 3810,
            y: 948,
            respawnX: 3570,
            respawnY: 1044,
            worldLabel: '✦ 奖励宝箱 ✦',
            bannerTitle: '奖励宝箱',
            bannerSub: '积分 +150 · 回复 1 心',
            badgeText: '',
            primaryColor: 0xffd24c,
            secondaryColor: 0xff9f1c,
            badgeFill: 0x8f4908,
            badgeBorder: 0xfff099,
            flashRgb: [
                255,
                240,
                175
            ],
            titleStroke: '#522604',
            subColor: '#fff4b8'
        },
        enemyKind: 'mushroom',
        boss: {
            kind: 'witch',
            name: '毒菇巫婆',
            texture: 'witch',
            scale: 0.245,
            hp: 3,
            cutsceneLine: '嘻嘻！奶茶妹妹来蘑菇沼泽做客吧！',
            heroReplyLine: '别怕小美！我穿过沼泽来救你！',
            introLine: '嘻嘻！接招吧，我的毒孢子雨！',
            toastTitle: '首领战：毒菇巫婆！',
            toastSub: '跳上高台躲孢子，趁她俯冲踩扁蘑菇帽！',
            weakHint: '⚡ 跳上高台，踩她的蘑菇帽！',
            hitToastSub: '蘑菇帽被踩扁啦！躲开孢子雨，等她再俯冲！',
            arena: {
                triggerX: 7610,
                leftWallX: 7520,
                rightWallX: 8490,
                floorY: 740,
                bossSpawnX: 8220,
                girlfriendBalconyX: 8425,
                girlfriendBalconyY: 570
            }
        },
        platforms: [
            {
                x: 0,
                y: 960,
                width: 780,
                height: 380
            },
            {
                x: 870,
                y: 1030,
                width: 320,
                height: 310
            },
            {
                x: 1260,
                y: 1120,
                width: 620,
                height: 220
            },
            {
                x: 1450,
                y: 1030,
                width: 140,
                height: 36
            },
            {
                x: 1680,
                y: 970,
                width: 150,
                height: 36
            },
            {
                x: 1960,
                y: 1040,
                width: 340,
                height: 300
            },
            {
                x: 2390,
                y: 1110,
                width: 580,
                height: 230
            },
            {
                x: 2620,
                y: 1015,
                width: 150,
                height: 36
            },
            {
                x: 3320,
                y: 880,
                width: 220,
                height: 42
            },
            {
                x: 3460,
                y: 1060,
                width: 1850,
                height: 280
            },
            {
                x: 4420,
                y: 965,
                width: 220,
                height: 95
            },
            {
                x: 4030,
                y: 870,
                width: 360,
                height: 42
            },
            {
                x: 4470,
                y: 775,
                width: 155,
                height: 34
            },
            {
                x: 4565,
                y: 680,
                width: 330,
                height: 42
            },
            {
                x: 4230,
                y: 585,
                width: 235,
                height: 42
            },
            {
                x: 4940,
                y: 585,
                width: 155,
                height: 34
            },
            {
                x: 5035,
                y: 490,
                width: 260,
                height: 44
            },
            {
                x: 5310,
                y: 780,
                width: 320,
                height: 560
            },
            {
                x: 5790,
                y: 700,
                width: 230,
                height: 46
            },
            {
                x: 6180,
                y: 610,
                width: 240,
                height: 46
            },
            {
                x: 6640,
                y: 880,
                width: 540,
                height: 460
            },
            {
                x: 7000,
                y: 765,
                width: 145,
                height: 34
            },
            {
                x: 7160,
                y: 650,
                width: 360,
                height: 690
            },
            {
                x: 7500,
                y: 740,
                width: 1100,
                height: 600
            },
            {
                x: 7535,
                y: 630,
                width: 105,
                height: 28
            },
            {
                x: 7900,
                y: 630,
                width: 115,
                height: 28
            },
            {
                x: 7650,
                y: 520,
                width: 190,
                height: 34
            },
            {
                x: 8060,
                y: 520,
                width: 190,
                height: 34
            },
            {
                x: 8340,
                y: 570,
                width: 175,
                height: 36
            }
        ],
        movingPlatforms: [
            {
                id: 'swamp_mp_1',
                x: 3140,
                y: 965,
                width: 144,
                height: 38,
                axis: 'y',
                range: 115,
                speed: 1.45,
                phase: 0.4
            }
        ],
        mudZones: [
            {
                id: 'mud_1',
                x: 1320,
                y: 1120,
                width: 490,
                height: 28
            },
            {
                id: 'mud_2',
                x: 2450,
                y: 1110,
                width: 450,
                height: 28
            },
            {
                id: 'mud_3',
                x: 5340,
                y: 780,
                width: 145,
                height: 26
            },
            {
                id: 'mud_4',
                x: 6795,
                y: 880,
                width: 165,
                height: 28
            }
        ],
        enemies: [
            {
                id: 'swamp_p1',
                x: 1620,
                y: 1120,
                minX: 1450,
                maxX: 1800,
                speed: 85,
                bouncy: true
            },
            {
                id: 'swamp_p2',
                x: 2680,
                y: 1110,
                minX: 2510,
                maxX: 2860,
                speed: 95,
                bouncy: true
            },
            {
                id: 'swamp_p3',
                x: 3925,
                y: 1060,
                minX: 3925,
                maxX: 3925,
                speed: 0,
                bouncy: true
            },
            {
                id: 'swamp_p4',
                x: 4335,
                y: 870,
                minX: 4305,
                maxX: 4368,
                speed: 70,
                bouncy: true
            },
            {
                id: 'swamp_p5',
                x: 4780,
                y: 680,
                minX: 4605,
                maxX: 4850,
                speed: 75,
                bouncy: true
            },
            {
                id: 'swamp_p6',
                x: 5535,
                y: 780,
                minX: 5475,
                maxX: 5595,
                speed: 65,
                bouncy: true
            },
            {
                id: 'swamp_p7',
                x: 5910,
                y: 700,
                minX: 5830,
                maxX: 5980,
                speed: 65,
                bouncy: true
            },
            {
                id: 'swamp_p8',
                x: 6300,
                y: 610,
                minX: 6220,
                maxX: 6380,
                speed: 70,
                bouncy: true
            },
            {
                id: 'swamp_p9',
                x: 7085,
                y: 880,
                minX: 7015,
                maxX: 7145,
                speed: 70,
                bouncy: true
            },
            {
                id: 'swamp_arena_1',
                x: 7740,
                y: 740,
                minX: 7580,
                maxX: 7940,
                speed: 95,
                bouncy: true,
                arenaOnly: true
            },
            {
                id: 'swamp_arena_2',
                x: 8140,
                y: 740,
                minX: 7980,
                maxX: 8340,
                speed: 105,
                bouncy: true,
                arenaOnly: true
            }
        ],
        checkpoints: [
            {
                id: 'cp_swamp_1',
                x: 2060,
                y: 1040
            },
            {
                id: 'cp_swamp_treasure',
                x: 3570,
                y: 1060
            },
            {
                id: 'cp_swamp_canopy',
                x: 5165,
                y: 490
            },
            {
                id: 'cp_swamp_boss',
                x: 7340,
                y: 650
            }
        ],
        props: [],
        themeProps: [
            {
                x: 95,
                y: 960,
                kind: 'glow_mushroom',
                scale: 1.15
            },
            {
                x: 640,
                y: 960,
                kind: 'glow_mushroom',
                scale: 0.95,
                flipX: true
            },
            {
                x: 1040,
                y: 1030,
                kind: 'glow_mushroom',
                scale: 1.0
            },
            {
                x: 2210,
                y: 1040,
                kind: 'glow_mushroom',
                scale: 1.1
            },
            {
                x: 3420,
                y: 880,
                kind: 'glow_mushroom',
                scale: 0.9
            },
            {
                x: 3690,
                y: 1060,
                kind: 'glow_mushroom',
                scale: 1.25
            },
            {
                x: 4140,
                y: 870,
                kind: 'glow_mushroom',
                scale: 1.05
            },
            {
                x: 4650,
                y: 680,
                kind: 'glow_mushroom',
                scale: 0.95,
                flipX: true
            },
            {
                x: 5080,
                y: 490,
                kind: 'glow_mushroom',
                scale: 1.15
            },
            {
                x: 5235,
                y: 490,
                kind: 'glow_mushroom',
                scale: 0.9
            },
            {
                x: 4840,
                y: 1060,
                kind: 'glow_mushroom',
                scale: 1.0
            },
            {
                x: 5120,
                y: 1060,
                kind: 'glow_mushroom',
                scale: 0.95,
                flipX: true
            },
            {
                x: 5940,
                y: 700,
                kind: 'glow_mushroom',
                scale: 0.85
            },
            {
                x: 6260,
                y: 610,
                kind: 'glow_mushroom',
                scale: 0.9
            },
            {
                x: 7440,
                y: 650,
                kind: 'glow_mushroom',
                scale: 1.1
            },
            {
                x: 7590,
                y: 740,
                kind: 'glow_mushroom',
                scale: 1.05
            },
            {
                x: 8300,
                y: 740,
                kind: 'glow_mushroom',
                scale: 1.1,
                flipX: true
            },
            {
                x: 480,
                y: 960,
                kind: 'reed',
                scale: 1.05
            },
            {
                x: 1300,
                y: 1120,
                kind: 'reed',
                scale: 1.1
            },
            {
                x: 1835,
                y: 1120,
                kind: 'reed',
                scale: 1.0,
                flipX: true
            },
            {
                x: 2430,
                y: 1110,
                kind: 'reed',
                scale: 1.15
            },
            {
                x: 2910,
                y: 1110,
                kind: 'reed',
                scale: 1.05,
                flipX: true
            },
            {
                x: 3510,
                y: 1060,
                kind: 'reed',
                scale: 1.0
            },
            {
                x: 5360,
                y: 780,
                kind: 'reed',
                scale: 0.95
            },
            {
                x: 6815,
                y: 880,
                kind: 'reed',
                scale: 1.1
            },
            {
                x: 7000,
                y: 880,
                kind: 'reed',
                scale: 0.95,
                flipX: true
            },
            {
                x: 7940,
                y: 740,
                kind: 'reed',
                scale: 1.0
            },
            {
                x: 1500,
                y: 1064,
                kind: 'vine',
                height: 55
            },
            {
                x: 1755,
                y: 1004,
                kind: 'vine',
                height: 85
            },
            {
                x: 2690,
                y: 1049,
                kind: 'vine',
                height: 60
            },
            {
                x: 3380,
                y: 920,
                kind: 'vine',
                height: 115
            },
            {
                x: 3480,
                y: 920,
                kind: 'vine',
                height: 95
            },
            {
                x: 4615,
                y: 720,
                kind: 'vine',
                height: 115
            },
            {
                x: 4815,
                y: 720,
                kind: 'vine',
                height: 125
            },
            {
                x: 4330,
                y: 625,
                kind: 'vine',
                height: 100
            },
            {
                x: 5085,
                y: 532,
                kind: 'vine',
                height: 125
            },
            {
                x: 5225,
                y: 532,
                kind: 'vine',
                height: 135
            },
            {
                x: 5920,
                y: 744,
                kind: 'vine',
                height: 110
            },
            {
                x: 6260,
                y: 654,
                kind: 'vine',
                height: 125
            },
            {
                x: 7710,
                y: 553,
                kind: 'vine',
                height: 95
            },
            {
                x: 8160,
                y: 553,
                kind: 'vine',
                height: 95
            }
        ],
        hazards: [],
        milkTeas: [
            {
                id: 'tea_swamp_1',
                x: 3430,
                y: 830
            },
            {
                id: 'tea_swamp_2',
                x: 4345,
                y: 535
            },
            {
                id: 'tea_swamp_3',
                x: 7230,
                y: 600
            }
        ],
        coins: LEVEL2_COINS
    },
    {
        index: 5,
        number: 6,
        name: '杭州·西湖',
        bgmTrack: 'lake',
        displayTitle: '第六关 · 杭州·西湖',
        missionTitle: '第六关：杭州·西湖',
        missionSub: '漫步月夜柳堤，在湖心亭岛寻得夜光翼滑翔越湖！',
        victorySub: '击败莲花大王，月色西湖重归宁静！',
        pitFallTitle: '掉进西湖水里啦！',
        worldWidth: 11500,
        worldHeight: 900,
        deathY: 880,
        heroStart: {
            x: 180,
            y: 620
        },
        girlfriendCutsceneStart: {
            x: 355,
            y: 620
        },
        preBossRespawn: {
            x: 10340,
            y: 604
        },
        theme: {
            bgHex: '#183052',
            skyTint: 0x3b6599,
            hillsTexture: 'hz_skyline',
            hillsTint: 0xdceeff,
            groundTexture: 'hz_stone_tile',
            groundTint: 0xffffff,
            propTint: 0xffffff,
            earthFill: 0x243b4a,
            earthEdge: 0x7fb8c9,
            movingAccent: 0x7ef5ff,
            gateFill: 0x2a5c6b,
            gateBand: 0x9be8ff,
            gateBorder: 0x102833,
            atmosphere: 'lake_petals',
            skyOverlayColor: 0x102647,
            skyOverlayAlpha: 0.22,
            waterColor: 0x113654,
            waterRippleColor: 0x8ee2ff,
            waterY: 755
        },
        treasure: {
            id: 'glow_wings',
            skill: 'glide',
            texture: 'glow_wings',
            scale: 0.082,
            x: 5600,
            y: 540,
            respawnX: 5290,
            respawnY: 604,
            worldLabel: '✦ 夜光翼 ✦',
            bannerTitle: '夜光翼 · 月下飞翔',
            bannerSub: '按住跳跃缓降滑翔 · 空中按住 空格 / K / 跳键 滑翔越湖！',
            badgeText: '✦ 夜光翼 · 月下飞翔',
            primaryColor: 0x7ef5ff,
            secondaryColor: 0x3ec6e8,
            badgeFill: 0x124663,
            badgeBorder: 0xaef9ff,
            flashRgb: [
                195,
                248,
                255
            ],
            titleStroke: '#092a40',
            subColor: '#d4fcff'
        },
        enemyKind: 'lotuspod',
        boss: {
            kind: 'lotusking',
            name: '莲花大王',
            texture: 'lotusking',
            scale: 0.115,
            hp: 3,
            cutsceneLine: '月下西湖好风光，小美人随本王赏莲去！',
            heroReplyLine: '莲花大王站住！把小美还给我！',
            introLine: '西湖的月亮也是你能摘的？先过本王这关！',
            toastTitle: '首领战：莲花大王！',
            toastSub: '滑翔躲开弧线花瓣弹，趁它花开眩晕时踩它的头！',
            weakHint: '⚡ 莲花绽放眩晕啦！快踩它的头！',
            hitToastSub: '好身手！继续躲开花瓣弹，等它花开眩晕！',
            arena: {
                triggerX: 10540,
                leftWallX: 10450,
                rightWallX: 11410,
                floorY: 620,
                bossSpawnX: 11120,
                girlfriendBalconyX: 11325,
                girlfriendBalconyY: 420
            }
        },
        platforms: [
            {
                x: 0,
                y: 620,
                width: 1220,
                height: 300
            },
            {
                x: 1350,
                y: 620,
                width: 780,
                height: 300
            },
            {
                x: 1580,
                y: 535,
                width: 240,
                height: 85
            },
            {
                x: 2260,
                y: 600,
                width: 920,
                height: 320
            },
            {
                x: 2480,
                y: 520,
                width: 320,
                height: 80
            },
            {
                x: 3310,
                y: 580,
                width: 280,
                height: 42
            },
            {
                x: 3730,
                y: 540,
                width: 320,
                height: 42
            },
            {
                x: 4190,
                y: 600,
                width: 820,
                height: 320
            },
            {
                x: 5150,
                y: 620,
                width: 770,
                height: 300
            },
            {
                x: 6140,
                y: 650,
                width: 420,
                height: 270
            },
            {
                x: 6420,
                y: 560,
                width: 220,
                height: 90
            },
            {
                x: 6640,
                y: 480,
                width: 240,
                height: 44
            },
            {
                x: 7260,
                y: 580,
                width: 440,
                height: 42
            },
            {
                x: 7520,
                y: 500,
                width: 180,
                height: 80
            },
            {
                x: 8130,
                y: 600,
                width: 460,
                height: 320
            },
            {
                x: 8390,
                y: 515,
                width: 200,
                height: 85
            },
            {
                x: 8590,
                y: 440,
                width: 200,
                height: 42
            },
            {
                x: 9260,
                y: 560,
                width: 440,
                height: 42
            },
            {
                x: 9520,
                y: 475,
                width: 180,
                height: 85
            },
            {
                x: 10200,
                y: 620,
                width: 280,
                height: 300
            },
            {
                x: 10450,
                y: 620,
                width: 1050,
                height: 300
            },
            {
                x: 11240,
                y: 420,
                width: 170,
                height: 36
            }
        ],
        movingPlatforms: [],
        mudZones: [],
        enemies: [
            {
                id: 'lotuspod_p1',
                x: 1960,
                y: 620,
                minX: 1860,
                maxX: 2080,
                speed: 88
            },
            {
                id: 'lotuspod_p2',
                x: 2640,
                y: 520,
                minX: 2525,
                maxX: 2755,
                speed: 82
            },
            {
                id: 'lotuspod_p3',
                x: 3890,
                y: 540,
                minX: 3780,
                maxX: 4000,
                speed: 85
            },
            {
                id: 'lotuspod_p4',
                x: 4600,
                y: 600,
                minX: 4270,
                maxX: 4930,
                speed: 95
            },
            {
                id: 'lotuspod_p5',
                x: 7390,
                y: 580,
                minX: 7310,
                maxX: 7475,
                speed: 92
            },
            {
                id: 'lotuspod_p6',
                x: 9390,
                y: 560,
                minX: 9310,
                maxX: 9475,
                speed: 98
            }
        ],
        checkpoints: [
            {
                id: 'cp_hz_1',
                x: 2980,
                y: 600
            },
            {
                id: 'cp_hz_treasure',
                x: 5290,
                y: 620
            },
            {
                id: 'cp_hz_mid',
                x: 8260,
                y: 600
            },
            {
                id: 'cp_hz_boss',
                x: 10340,
                y: 620
            }
        ],
        props: [],
        themeProps: [
            {
                x: 640,
                y: 620,
                kind: 'image',
                texture: 'willow',
                scale: 0.165,
                depth: 3
            },
            {
                x: 4460,
                y: 600,
                kind: 'image',
                texture: 'willow',
                scale: 0.165,
                flipX: true,
                depth: 3
            },
            {
                x: 8340,
                y: 600,
                kind: 'image',
                texture: 'willow',
                scale: 0.155,
                depth: 3
            },
            {
                x: 7070,
                y: 772,
                kind: 'image',
                texture: 'boat',
                scale: 0.145,
                depth: 1
            },
            {
                x: 9950,
                y: 772,
                kind: 'image',
                texture: 'boat',
                scale: 0.145,
                flipX: true,
                depth: 1
            },
            {
                x: 2680,
                y: 600,
                kind: 'image',
                texture: 'arch_bridge',
                scale: 0.185,
                depth: 3
            },
            {
                x: 10275,
                y: 620,
                kind: 'image',
                texture: 'pagoda',
                scale: 0.185,
                depth: 3
            }
        ],
        hazards: [],
        milkTeas: [
            {
                id: 'tea_hz_1',
                x: 3890,
                y: 490
            },
            {
                id: 'tea_hz_2',
                x: 8490,
                y: 465
            },
            {
                id: 'tea_hz_3',
                x: 10240,
                y: 570
            }
        ],
        coins: LEVEL_HANGZHOU_COINS
    },
    {
        index: 6,
        number: 7,
        name: '沙漠遗迹',
        bgmTrack: 'desert',
        displayTitle: '第七关 · 沙漠遗迹',
        missionTitle: '第七关：沙漠遗迹',
        missionSub: '疾驰烈日遗迹，寻找奖励宝箱穿越流沙与落石！',
        victorySub: '击败沙蝎王！成功守护奶茶妹妹！',
        pitFallTitle: '掉进流沙深渊啦！',
        worldWidth: 11800,
        worldHeight: 860,
        deathY: 820,
        heroStart: {
            x: 180,
            y: 590
        },
        girlfriendCutsceneStart: {
            x: 355,
            y: 590
        },
        preBossRespawn: {
            x: 10440,
            y: 554
        },
        theme: {
            bgHex: '#f4bc4f',
            skyTint: 0xffe07d,
            hillsTint: 0xd68829,
            groundTint: 0xebc267,
            propTint: 0xd99e4e,
            earthFill: 0x9e5d20,
            earthEdge: 0x63320d,
            movingAccent: 0xffd24c,
            gateFill: 0xb87e3b,
            gateBand: 0xf4ce70,
            gateBorder: 0x57330d,
            atmosphere: 'sand',
            skyOverlayColor: 0xffb347,
            skyOverlayAlpha: 0.14
        },
        treasure: {
            id: 'reward_chest',
            skill: 'chest',
            texture: 'reward_chest',
            scale: 0.09,
            x: 4310,
            y: 445,
            respawnX: 4080,
            respawnY: 534,
            worldLabel: '✦ 奖励宝箱 ✦',
            bannerTitle: '奖励宝箱',
            bannerSub: '积分 +150 · 回复 1 心',
            badgeText: '',
            primaryColor: 0xffd24c,
            secondaryColor: 0xff9f1c,
            badgeFill: 0x8f4908,
            badgeBorder: 0xfff099,
            flashRgb: [
                255,
                240,
                175
            ],
            titleStroke: '#522604',
            subColor: '#fff4b8'
        },
        enemyKind: 'scorpion',
        boss: {
            kind: 'scorpion',
            name: '沙蝎王',
            texture: 'scorpion',
            scale: 0.235,
            hp: 3,
            cutsceneLine: '哼哼！沙漠遗迹归我沙蝎王啦！',
            heroReplyLine: '沙蝎王站住！把小美还给我！',
            introLine: '敢闯沙漠遗迹？尝尝我的钻地毒尾！',
            toastTitle: '首领战：沙蝎王！',
            toastSub: '灵活走位躲开钻地突袭，诱导尾刺扎进石柱卡住后踩头！',
            weakHint: '⚡ 尾巴卡进石柱了！快踩它的头！',
            hitToastSub: '漂亮！继续诱导它的尾刺扎进石柱！',
            arena: {
                triggerX: 10790,
                leftWallX: 10700,
                rightWallX: 11670,
                floorY: 590,
                bossSpawnX: 11430,
                girlfriendBalconyX: 11605,
                girlfriendBalconyY: 440,
                pillars: [
                    {
                        x: 11000,
                        width: 58,
                        height: 156
                    },
                    {
                        x: 11360,
                        width: 58,
                        height: 156
                    }
                ]
            }
        },
        platforms: [
            {
                x: 0,
                y: 590,
                width: 1040,
                height: 290
            },
            {
                x: 1170,
                y: 560,
                width: 460,
                height: 320
            },
            {
                x: 1780,
                y: 540,
                width: 520,
                height: 340
            },
            {
                x: 2450,
                y: 500,
                width: 150,
                height: 380
            },
            {
                x: 2740,
                y: 540,
                width: 440,
                height: 340
            },
            {
                x: 3780,
                y: 550,
                width: 740,
                height: 330
            },
            {
                x: 4730,
                y: 540,
                width: 690,
                height: 340
            },
            {
                x: 5630,
                y: 530,
                width: 790,
                height: 350
            },
            {
                x: 6420,
                y: 590,
                width: 640,
                height: 290
            },
            {
                x: 7210,
                y: 590,
                width: 560,
                height: 290
            },
            {
                x: 7930,
                y: 590,
                width: 520,
                height: 290
            },
            {
                x: 6520,
                y: 470,
                width: 130,
                height: 34
            },
            {
                x: 7380,
                y: 470,
                width: 130,
                height: 34
            },
            {
                x: 8120,
                y: 470,
                width: 130,
                height: 34
            },
            {
                x: 6620,
                y: 350,
                width: 395,
                height: 38
            },
            {
                x: 7225,
                y: 350,
                width: 470,
                height: 38
            },
            {
                x: 7905,
                y: 350,
                width: 420,
                height: 38
            },
            {
                x: 8450,
                y: 550,
                width: 1200,
                height: 330
            },
            {
                x: 9870,
                y: 570,
                width: 850,
                height: 310
            },
            {
                x: 10680,
                y: 590,
                width: 1100,
                height: 290
            },
            {
                x: 11520,
                y: 440,
                width: 175,
                height: 36
            }
        ],
        movingPlatforms: [
            {
                id: 'desert_mp_1',
                x: 3490,
                y: 520,
                width: 150,
                height: 38,
                axis: 'x',
                range: 155,
                speed: 1.55,
                phase: 0
            }
        ],
        mudZones: [],
        enemies: [
            {
                id: 'desert_p1',
                x: 1400,
                y: 560,
                minX: 1230,
                maxX: 1570,
                speed: 110
            },
            {
                id: 'desert_p2',
                x: 2960,
                y: 540,
                minX: 2800,
                maxX: 3120,
                speed: 115
            },
            {
                id: 'desert_p3',
                x: 6810,
                y: 590,
                minX: 6630,
                maxX: 6990,
                speed: 125
            },
            {
                id: 'desert_p4',
                x: 7500,
                y: 590,
                minX: 7280,
                maxX: 7710,
                speed: 130
            },
            {
                id: 'desert_p5',
                x: 10180,
                y: 570,
                minX: 10035,
                maxX: 10335,
                speed: 125
            }
        ],
        checkpoints: [
            {
                id: 'cp_desert_1',
                x: 2160,
                y: 540
            },
            {
                id: 'cp_desert_treasure',
                x: 4080,
                y: 550
            },
            {
                id: 'cp_desert_mid',
                x: 6260,
                y: 530
            },
            {
                id: 'cp_desert_boss',
                x: 10440,
                y: 570
            }
        ],
        props: [],
        themeProps: [
            {
                x: 6685,
                y: 590,
                kind: 'pillar',
                height: 240,
                depth: 1
            },
            {
                x: 6900,
                y: 590,
                kind: 'pillar',
                height: 240,
                depth: 1
            },
            {
                x: 7345,
                y: 590,
                kind: 'pillar',
                height: 240,
                depth: 1
            },
            {
                x: 7575,
                y: 590,
                kind: 'pillar',
                height: 240,
                depth: 1
            },
            {
                x: 8030,
                y: 590,
                kind: 'pillar',
                height: 240,
                depth: 1
            },
            {
                x: 8260,
                y: 590,
                kind: 'pillar',
                height: 240,
                depth: 1
            },
            {
                x: 88,
                y: 590,
                kind: 'pillar',
                height: 150
            },
            {
                x: 960,
                y: 590,
                kind: 'pillar',
                height: 165
            },
            {
                x: 3860,
                y: 550,
                kind: 'pillar',
                height: 145
            },
            {
                x: 4445,
                y: 550,
                kind: 'pillar',
                height: 160
            },
            {
                x: 5835,
                y: 530,
                kind: 'pillar',
                height: 140
            },
            {
                x: 8515,
                y: 550,
                kind: 'pillar',
                height: 170
            },
            {
                x: 9585,
                y: 550,
                kind: 'pillar',
                height: 170
            },
            {
                x: 10610,
                y: 570,
                kind: 'pillar',
                height: 155
            },
            {
                x: 560,
                y: 590,
                kind: 'ruin_wall',
                scale: 1.05
            },
            {
                x: 1920,
                y: 540,
                kind: 'ruin_wall',
                scale: 1.0,
                flipX: true
            },
            {
                x: 4990,
                y: 540,
                kind: 'ruin_wall',
                scale: 1.1
            },
            {
                x: 6040,
                y: 530,
                kind: 'ruin_wall',
                scale: 0.95
            },
            {
                x: 7440,
                y: 350,
                kind: 'ruin_wall',
                scale: 0.85
            },
            {
                x: 8960,
                y: 550,
                kind: 'ruin_wall',
                scale: 1.05,
                flipX: true
            },
            {
                x: 10120,
                y: 570,
                kind: 'ruin_wall',
                scale: 1.0
            },
            {
                x: 290,
                y: 590,
                kind: 'cactus',
                scale: 1.05
            },
            {
                x: 810,
                y: 590,
                kind: 'cactus',
                scale: 0.9,
                flipX: true
            },
            {
                x: 1265,
                y: 560,
                kind: 'cactus',
                scale: 1.0
            },
            {
                x: 2520,
                y: 500,
                kind: 'cactus',
                scale: 0.85
            },
            {
                x: 3080,
                y: 540,
                kind: 'cactus',
                scale: 1.1
            },
            {
                x: 5280,
                y: 540,
                kind: 'cactus',
                scale: 1.0,
                flipX: true
            },
            {
                x: 6490,
                y: 590,
                kind: 'cactus',
                scale: 0.95
            },
            {
                x: 8340,
                y: 590,
                kind: 'cactus',
                scale: 1.05
            },
            {
                x: 10810,
                y: 590,
                kind: 'cactus',
                scale: 0.95
            },
            {
                x: 11520,
                y: 590,
                kind: 'cactus',
                scale: 0.9,
                flipX: true
            },
            {
                x: 455,
                y: 590,
                kind: 'pot',
                scale: 1.0
            },
            {
                x: 1525,
                y: 560,
                kind: 'pot',
                scale: 0.95
            },
            {
                x: 2070,
                y: 540,
                kind: 'pot',
                scale: 1.1
            },
            {
                x: 3985,
                y: 550,
                kind: 'pot',
                scale: 1.05
            },
            {
                x: 4215,
                y: 550,
                kind: 'pot',
                scale: 0.9,
                flipX: true
            },
            {
                x: 5170,
                y: 540,
                kind: 'pot',
                scale: 1.0
            },
            {
                x: 6760,
                y: 350,
                kind: 'pot',
                scale: 0.9
            },
            {
                x: 8095,
                y: 350,
                kind: 'pot',
                scale: 0.95
            },
            {
                x: 8760,
                y: 550,
                kind: 'pot',
                scale: 1.0
            },
            {
                x: 9380,
                y: 550,
                kind: 'pot',
                scale: 1.05,
                flipX: true
            },
            {
                x: 10365,
                y: 570,
                kind: 'pot',
                scale: 1.0
            }
        ],
        hazards: [
            {
                id: 'rock_1',
                kind: 'rock',
                x: 8650,
                startY: 120,
                floorY: 550,
                interval: 2.3,
                warnDuration: 0.8,
                phase: 0,
                radius: 26
            },
            {
                id: 'rock_2',
                kind: 'rock',
                x: 8860,
                startY: 120,
                floorY: 550,
                interval: 2.3,
                warnDuration: 0.8,
                phase: 0.45,
                radius: 26
            },
            {
                id: 'rock_3',
                kind: 'rock',
                x: 9070,
                startY: 120,
                floorY: 550,
                interval: 2.3,
                warnDuration: 0.8,
                phase: 0.9,
                radius: 26
            },
            {
                id: 'rock_4',
                kind: 'rock',
                x: 9280,
                startY: 120,
                floorY: 550,
                interval: 2.3,
                warnDuration: 0.8,
                phase: 1.35,
                radius: 26
            },
            {
                id: 'rock_5',
                kind: 'rock',
                x: 9490,
                startY: 120,
                floorY: 550,
                interval: 2.3,
                warnDuration: 0.8,
                phase: 1.8,
                radius: 26
            }
        ],
        milkTeas: [
            {
                id: 'tea_desert_1',
                x: 3920,
                y: 500
            },
            {
                id: 'tea_desert_2',
                x: 7460,
                y: 300
            },
            {
                id: 'tea_desert_3',
                x: 10280,
                y: 520
            }
        ],
        coins: LEVEL3_COINS
    },
    {
        index: 7,
        number: 8,
        name: '哈尔滨·冰雪大街',
        bgmTrack: 'snow',
        displayTitle: '第八关 · 哈尔滨·冰雪大街',
        missionTitle: '第八关：哈尔滨·冰雪大街',
        missionSub: '穿越冰灯大街寻得火焰椒，发射火球融冰破盾！',
        victorySub: '击败冰雪大王，冰雪大街暖意融融！',
        pitFallTitle: '掉进冰沟雪坑啦！',
        worldWidth: 11500,
        worldHeight: 900,
        deathY: 880,
        heroStart: {
            x: 180,
            y: 620
        },
        girlfriendCutsceneStart: {
            x: 355,
            y: 620
        },
        preBossRespawn: {
            x: 10340,
            y: 604
        },
        theme: {
            bgHex: '#1c3b63',
            skyTint: 0x6ea8e5,
            hillsTexture: 'hb_skyline',
            hillsTint: 0xebf6ff,
            groundTexture: 'hb_ice_tile',
            groundTint: 0xffffff,
            propTint: 0xffffff,
            earthFill: 0x264b6e,
            earthEdge: 0x8be0ff,
            movingAccent: 0xff8c42,
            gateFill: 0x2e6f9e,
            gateBand: 0xb8f0ff,
            gateBorder: 0x10324d,
            atmosphere: 'snow',
            skyOverlayColor: 0x1a3a66,
            skyOverlayAlpha: 0.16
        },
        treasure: {
            id: 'fire_pepper',
            skill: 'fireball',
            texture: 'fire_pepper',
            scale: 0.082,
            x: 5200,
            y: 540,
            respawnX: 5000,
            respawnY: 604,
            worldLabel: '✦ 火焰椒 ✦',
            bannerTitle: '火焰椒 · 烈焰火球',
            bannerSub: '发射火球融冰破盾 · 按 J / 射键 发射烈焰火球！',
            badgeText: '✦ 火焰椒 · 烈焰火球',
            primaryColor: 0xff6b24,
            secondaryColor: 0xff2a00,
            badgeFill: 0x8f2408,
            badgeBorder: 0xffc86b,
            flashRgb: [
                255,
                208,
                155
            ],
            titleStroke: '#521100',
            subColor: '#ffe6b8'
        },
        enemyKind: 'tanghulu',
        boss: {
            kind: 'iceking',
            name: '冰雪大王',
            texture: 'iceking',
            scale: 0.115,
            hp: 3,
            cutsceneLine: '冰雪大世界缺个冰灯仙子，小美人跟本王走！',
            heroReplyLine: '冰雪大王站住！把小美还给我！',
            introLine: '冰雪大世界是本王的地盘，想过街先问本王！',
            toastTitle: '首领战：冰雪大王！',
            toastSub: '躲开弧线雪球，用 2 发火球击碎冰盾后趁眩晕踩头！',
            weakHint: '⚡ 冰盾破碎啦！快踩它的头！',
            hitToastSub: '好样的！继续躲雪球，用火球击碎它的冰盾！',
            arena: {
                triggerX: 10540,
                leftWallX: 10450,
                rightWallX: 11410,
                floorY: 620,
                bossSpawnX: 11120,
                girlfriendBalconyX: 11325,
                girlfriendBalconyY: 420
            }
        },
        platforms: [
            {
                x: 0,
                y: 620,
                width: 1260,
                height: 300
            },
            {
                x: 640,
                y: 535,
                width: 220,
                height: 38
            },
            {
                x: 1400,
                y: 600,
                width: 860,
                height: 320
            },
            {
                x: 1580,
                y: 515,
                width: 210,
                height: 38
            },
            {
                x: 2410,
                y: 580,
                width: 920,
                height: 340
            },
            {
                x: 2660,
                y: 495,
                width: 280,
                height: 38
            },
            {
                x: 3485,
                y: 540,
                width: 320,
                height: 42
            },
            {
                x: 3960,
                y: 580,
                width: 780,
                height: 340
            },
            {
                x: 4880,
                y: 620,
                width: 1500,
                height: 300
            },
            {
                x: 6545,
                y: 600,
                width: 660,
                height: 320
            },
            {
                x: 6750,
                y: 510,
                width: 220,
                height: 38
            },
            {
                x: 7370,
                y: 570,
                width: 820,
                height: 350
            },
            {
                x: 8360,
                y: 600,
                width: 340,
                height: 42
            },
            {
                x: 8860,
                y: 560,
                width: 370,
                height: 42
            },
            {
                x: 9395,
                y: 620,
                width: 1085,
                height: 300
            },
            {
                x: 10450,
                y: 620,
                width: 1050,
                height: 300
            },
            {
                x: 11240,
                y: 420,
                width: 170,
                height: 36
            }
        ],
        movingPlatforms: [],
        mudZones: [],
        iceBlocks: [
            {
                id: 'ice_prac_1',
                x: 5840,
                y: 464,
                w: 76,
                h: 156
            },
            {
                id: 'ice_mid_1',
                x: 7740,
                y: 474,
                w: 76,
                h: 96
            },
            {
                id: 'ice_mid_2',
                x: 7740,
                y: 378,
                w: 76,
                h: 96
            },
            {
                id: 'ice_boss_1',
                x: 10020,
                y: 524,
                w: 76,
                h: 96
            },
            {
                id: 'ice_boss_2',
                x: 10020,
                y: 428,
                w: 76,
                h: 96
            }
        ],
        enemies: [
            {
                id: 'tanghulu_p1',
                x: 1040,
                y: 620,
                minX: 900,
                maxX: 1180,
                speed: 92
            },
            {
                id: 'tanghulu_p2',
                x: 1920,
                y: 600,
                minX: 1700,
                maxX: 2150,
                speed: 96
            },
            {
                id: 'tanghulu_p3',
                x: 4350,
                y: 580,
                minX: 4080,
                maxX: 4620,
                speed: 102
            },
            {
                id: 'tanghulu_p4',
                x: 6860,
                y: 600,
                minX: 6640,
                maxX: 7090,
                speed: 105
            },
            {
                id: 'tanghulu_p5',
                x: 8530,
                y: 600,
                minX: 8415,
                maxX: 8645,
                speed: 95
            },
            {
                id: 'tanghulu_p6',
                x: 9620,
                y: 620,
                minX: 9465,
                maxX: 9780,
                speed: 110
            }
        ],
        checkpoints: [
            {
                id: 'cp_hb_1',
                x: 2560,
                y: 580
            },
            {
                id: 'cp_hb_treasure',
                x: 5000,
                y: 620
            },
            {
                id: 'cp_hb_mid',
                x: 8020,
                y: 570
            },
            {
                id: 'cp_hb_boss',
                x: 10340,
                y: 620
            }
        ],
        props: [],
        themeProps: [
            {
                x: 460,
                y: 620,
                kind: 'image',
                texture: 'ice_lantern',
                scale: 0.14,
                depth: 3
            },
            {
                x: 5080,
                y: 620,
                kind: 'image',
                texture: 'ice_lantern',
                scale: 0.14,
                flipX: true,
                depth: 3
            },
            {
                x: 9900,
                y: 620,
                kind: 'image',
                texture: 'ice_lantern',
                scale: 0.14,
                depth: 3
            },
            {
                x: 5460,
                y: 620,
                kind: 'image',
                texture: 'ice_fish',
                scale: 0.145,
                depth: 3
            },
            {
                x: 840,
                y: 620,
                kind: 'image',
                texture: 'snow_pine',
                scale: 0.16,
                depth: 3
            },
            {
                x: 4240,
                y: 580,
                kind: 'image',
                texture: 'snow_pine',
                scale: 0.16,
                flipX: true,
                depth: 3
            },
            {
                x: 9050,
                y: 560,
                kind: 'image',
                texture: 'snow_pine',
                scale: 0.155,
                depth: 3
            },
            {
                x: 2960,
                y: 580,
                kind: 'image',
                texture: 'onion_tower',
                scale: 0.19,
                depth: 2
            }
        ],
        hazards: [],
        milkTeas: [
            {
                id: 'tea_hb_1',
                x: 2800,
                y: 445
            },
            {
                id: 'tea_hb_2',
                x: 7940,
                y: 520
            },
            {
                id: 'tea_hb_3',
                x: 10210,
                y: 570
            }
        ],
        coins: LEVEL_HARBIN_COINS
    },
    {
        index: 8,
        number: 9,
        name: '西安·城墙根',
        bgmTrack: 'wall',
        displayTitle: '第九关 · 西安·城墙根',
        missionTitle: '第九关：西安·城墙根',
        missionSub: '登上西安古城墙寻得引力磁石，拉动铁箱跨越重重城垣！',
        victorySub: '击败陶俑将军，西安古城墙灯火通明！',
        pitFallTitle: '掉进古城墙壕沟啦！',
        worldWidth: 12000,
        worldHeight: 1000,
        deathY: 980,
        heroStart: {
            x: 180,
            y: 700
        },
        girlfriendCutsceneStart: {
            x: 355,
            y: 700
        },
        preBossRespawn: {
            x: 10740,
            y: 684
        },
        theme: {
            bgHex: '#c9884c',
            skyTint: 0xffd2a1,
            hillsTexture: 'xa_skyline',
            hillsTint: 0xffe8cc,
            groundTexture: 'xa_brick_tile',
            groundTint: 0xffffff,
            propTint: 0xffffff,
            earthFill: 0x5c4636,
            earthEdge: 0xd9a86c,
            movingAccent: 0xe8a848,
            gateFill: 0x6b3a22,
            gateBand: 0xd9a441,
            gateBorder: 0x2e180c,
            atmosphere: 'dust',
            skyOverlayColor: 0xd98038,
            skyOverlayAlpha: 0.14
        },
        treasure: {
            id: 'magnet_stone',
            skill: 'magnet',
            texture: 'magnet_stone',
            scale: 0.092,
            x: 5400,
            y: 420,
            respawnX: 5120,
            respawnY: 484,
            worldLabel: '✦ 引力磁石 ✦',
            bannerTitle: '引力磁石 · 万磁引力',
            bannerSub: '自动吸附附近金币 · 按住 J / 吸键 水平拉动铁箱！',
            badgeText: '✦ 引力磁石 · 万磁引力',
            primaryColor: 0xffc83d,
            secondaryColor: 0xd9483b,
            badgeFill: 0x6b2812,
            badgeBorder: 0xffe066,
            flashRgb: [
                255,
                224,
                150
            ],
            titleStroke: '#4a1b08',
            subColor: '#fff2c2'
        },
        enemyKind: 'terra_soldier',
        boss: {
            kind: 'terra_general',
            name: '陶俑将军',
            texture: 'terra_general',
            scale: 0.118,
            hp: 3,
            cutsceneLine: '好俊的茶娘，随本将回城楼守城去！',
            heroReplyLine: '陶俑将军休走！放开小美！',
            introLine: '城墙之下，岂容你撒野！看枪！',
            toastTitle: '首领战：陶俑将军！',
            toastSub: '躲开弧线长矛，诱他全速冲锋撞墙眩晕后踩头！',
            weakHint: '⚡ 陶甲震裂眩晕啦！快踩他的头！',
            hitToastSub: '好样的！继续躲避长矛，诱他撞墙眩晕！',
            arena: {
                triggerX: 11000,
                leftWallX: 10900,
                rightWallX: 11900,
                floorY: 700,
                bossSpawnX: 11600,
                girlfriendBalconyX: 11790,
                girlfriendBalconyY: 450
            }
        },
        platforms: [
            {
                x: 0,
                y: 700,
                width: 1320,
                height: 320
            },
            {
                x: 640,
                y: 600,
                width: 240,
                height: 38
            },
            {
                x: 1470,
                y: 680,
                width: 920,
                height: 340
            },
            {
                x: 1680,
                y: 580,
                width: 260,
                height: 38
            },
            {
                x: 2540,
                y: 660,
                width: 880,
                height: 360
            },
            {
                x: 3560,
                y: 600,
                width: 320,
                height: 42
            },
            {
                x: 4020,
                y: 540,
                width: 360,
                height: 42
            },
            {
                x: 4520,
                y: 500,
                width: 300,
                height: 40
            },
            {
                x: 3560,
                y: 720,
                width: 1260,
                height: 300
            },
            {
                x: 4540,
                y: 610,
                width: 240,
                height: 38
            },
            {
                x: 4960,
                y: 500,
                width: 820,
                height: 520
            },
            {
                x: 5880,
                y: 680,
                width: 940,
                height: 340
            },
            {
                x: 6820,
                y: 516,
                width: 780,
                height: 504
            },
            {
                x: 7740,
                y: 500,
                width: 580,
                height: 42
            },
            {
                x: 7680,
                y: 680,
                width: 680,
                height: 340
            },
            {
                x: 8460,
                y: 660,
                width: 700,
                height: 360
            },
            {
                x: 9310,
                y: 516,
                width: 760,
                height: 504
            },
            {
                x: 10180,
                y: 610,
                width: 220,
                height: 42
            },
            {
                x: 10460,
                y: 700,
                width: 460,
                height: 320
            },
            {
                x: 10900,
                y: 700,
                width: 1100,
                height: 320
            },
            {
                x: 11700,
                y: 450,
                width: 180,
                height: 36
            }
        ],
        movingPlatforms: [],
        mudZones: [],
        ironCrates: [
            {
                id: 'iron_crate_wall',
                x: 6260,
                y: 620
            },
            {
                id: 'iron_crate_chasm',
                x: 8780,
                y: 600
            }
        ],
        enemies: [
            {
                id: 'terra_p1',
                x: 980,
                y: 700,
                minX: 840,
                maxX: 1120,
                speed: 92
            },
            {
                id: 'terra_p2',
                x: 1960,
                y: 680,
                minX: 1760,
                maxX: 2180,
                speed: 96
            },
            {
                id: 'terra_p3',
                x: 4180,
                y: 720,
                minX: 3920,
                maxX: 4440,
                speed: 100
            },
            {
                id: 'terra_p4',
                x: 7240,
                y: 516,
                minX: 7040,
                maxX: 7440,
                speed: 104
            },
            {
                id: 'terra_p5',
                x: 8020,
                y: 680,
                minX: 7820,
                maxX: 8220,
                speed: 102
            },
            {
                id: 'terra_p6',
                x: 9720,
                y: 516,
                minX: 9520,
                maxX: 9920,
                speed: 108
            }
        ],
        checkpoints: [
            {
                id: 'cp_xa_1',
                x: 2680,
                y: 660
            },
            {
                id: 'cp_xa_treasure',
                x: 5120,
                y: 500
            },
            {
                id: 'cp_xa_mid',
                x: 8560,
                y: 660
            },
            {
                id: 'cp_xa_boss',
                x: 10740,
                y: 700
            }
        ],
        props: [],
        themeProps: [
            {
                x: 5400,
                y: 500,
                kind: 'image',
                texture: 'watchtower',
                scale: 0.22,
                depth: 2
            },
            {
                x: 3060,
                y: 660,
                kind: 'image',
                texture: 'drum_tower',
                scale: 0.20,
                depth: 2
            },
            {
                x: 1140,
                y: 700,
                kind: 'image',
                texture: 'stone_lion',
                scale: 0.11,
                depth: 3
            },
            {
                x: 10830,
                y: 700,
                kind: 'image',
                texture: 'stone_lion',
                scale: 0.11,
                flipX: true,
                depth: 3
            },
            {
                x: 520,
                y: 700,
                kind: 'image',
                texture: 'banner_flag',
                scale: 0.12,
                depth: 3
            },
            {
                x: 5640,
                y: 500,
                kind: 'image',
                texture: 'banner_flag',
                scale: 0.12,
                flipX: true,
                depth: 3
            },
            {
                x: 9980,
                y: 516,
                kind: 'image',
                texture: 'banner_flag',
                scale: 0.12,
                depth: 3
            }
        ],
        hazards: [],
        milkTeas: [
            {
                id: 'tea_xa_1',
                x: 4200,
                y: 485
            },
            {
                id: 'tea_xa_2',
                x: 8020,
                y: 445
            },
            {
                id: 'tea_xa_3',
                x: 10560,
                y: 645
            }
        ],
        coins: LEVEL_XIAN_COINS
    },
    {
        index: 9,
        number: 10,
        name: '温州·老城决战',
        bgmTrack: 'home',
        displayTitle: '第十关 · 温州·老城决战',
        missionTitle: '第十关：温州·老城决战',
        missionSub: '穿行温州老街寻得星辰之心，展翼飞越瓯江决战江心屿！',
        victorySub: '击败烬鳞巨龙，瓯江两岸灯火璀璨！',
        victoryExtraLine: '小美把奶茶店开回了温州老街。第一季 · 完结——谢谢你一路送过来！',
        pitFallTitle: '掉进瓯江水里啦！',
        worldWidth: 12500,
        worldHeight: 1000,
        deathY: 980,
        heroStart: {
            x: 180,
            y: 700
        },
        girlfriendCutsceneStart: {
            x: 355,
            y: 700
        },
        preBossRespawn: {
            x: 11180,
            y: 684
        },
        theme: {
            bgHex: '#2c3d59',
            skyTint: 0xffd7a8,
            hillsTexture: 'wz_skyline',
            hillsTint: 0xfff0d8,
            groundTexture: 'wz_stone_tile',
            groundTint: 0xffffff,
            propTint: 0xffffff,
            earthFill: 0x3b3530,
            earthEdge: 0xe6b873,
            movingAccent: 0xffe066,
            gateFill: 0x5c3424,
            gateBand: 0xffc857,
            gateBorder: 0x26120a,
            atmosphere: 'gold_motes',
            skyOverlayColor: 0xe69545,
            skyOverlayAlpha: 0.14,
            waterColor: 0x183c59,
            waterRippleColor: 0xffd685,
            waterY: 855
        },
        treasure: {
            id: 'star_heart',
            skill: 'starflight',
            texture: 'star_heart',
            scale: 0.082,
            x: 5000,
            y: 560,
            respawnX: 4720,
            respawnY: 624,
            worldLabel: '✦ 星辰之心 ✦',
            bannerTitle: '星辰之心 · 星辰飞行',
            bannerSub: '按住跳跃自由飞翔 · 空中按 J / 冲键 瞬息冲刺！',
            badgeText: '✦ 星辰之心 · 星辰飞行',
            primaryColor: 0xffe066,
            secondaryColor: 0xff9f2e,
            badgeFill: 0x4a296b,
            badgeBorder: 0xfff099,
            flashRgb: [
                255,
                238,
                175
            ],
            titleStroke: '#381a54',
            subColor: '#fff5cc'
        },
        enemyKind: 'river_lantern',
        boss: {
            kind: 'dragon',
            name: '烬鳞巨龙',
            texture: 'dragon',
            scale: 0.215,
            hp: 5,
            cutsceneLine: '瓯江之上无人敢逆本座！小丫头，跟本座回江心屿！',
            heroReplyLine: '烬鳞巨龙站住！温州老街我罩定了！',
            introLine: '瓯江的风浪都归本座管！小丫头，本座要了！',
            toastTitle: '季终首领战：烬鳞巨龙！',
            toastSub: '飞行闪避余烬火雨与低空俯冲，趁巨龙落地震晕时踩上去！',
            weakHint: '⚡ 巨龙落地震晕啦！快踩它全身任意部位！',
            hitToastSub: '好身手！继续飞翔躲开余烬火雨与俯冲！',
            arena: {
                triggerX: 11460,
                leftWallX: 11360,
                rightWallX: 12420,
                floorY: 700,
                bossSpawnX: 12020,
                girlfriendBalconyX: 12310,
                girlfriendBalconyY: 440
            }
        },
        platforms: [
            {
                x: 0,
                y: 700,
                width: 1280,
                height: 320
            },
            {
                x: 760,
                y: 610,
                width: 220,
                height: 36
            },
            {
                x: 1420,
                y: 680,
                width: 920,
                height: 340
            },
            {
                x: 1680,
                y: 585,
                width: 280,
                height: 36
            },
            {
                x: 2480,
                y: 660,
                width: 940,
                height: 360
            },
            {
                x: 2860,
                y: 565,
                width: 260,
                height: 36
            },
            {
                x: 3560,
                y: 680,
                width: 880,
                height: 340
            },
            {
                x: 3860,
                y: 585,
                width: 240,
                height: 36
            },
            {
                x: 4580,
                y: 640,
                width: 960,
                height: 380
            },
            {
                x: 5780,
                y: 640,
                width: 420,
                height: 380
            },
            {
                x: 6820,
                y: 620,
                width: 520,
                height: 42
            },
            {
                x: 8060,
                y: 580,
                width: 580,
                height: 42
            },
            {
                x: 9500,
                y: 620,
                width: 520,
                height: 42
            },
            {
                x: 10700,
                y: 700,
                width: 660,
                height: 320
            },
            {
                x: 11340,
                y: 700,
                width: 1160,
                height: 320
            },
            {
                x: 12215,
                y: 440,
                width: 185,
                height: 36
            }
        ],
        movingPlatforms: [],
        mudZones: [],
        enemies: [
            {
                id: 'rl_p1',
                x: 1020,
                y: 700,
                minX: 860,
                maxX: 1180,
                speed: 92
            },
            {
                id: 'rl_p2',
                x: 2040,
                y: 680,
                minX: 1820,
                maxX: 2240,
                speed: 96
            },
            {
                id: 'rl_p3',
                x: 3120,
                y: 660,
                minX: 2920,
                maxX: 3320,
                speed: 98
            },
            {
                id: 'rl_p4',
                x: 7130,
                y: 620,
                minX: 7010,
                maxX: 7270,
                speed: 90
            },
            {
                id: 'rl_p5',
                x: 8420,
                y: 580,
                minX: 8220,
                maxX: 8560,
                speed: 94
            },
            {
                id: 'rl_p6',
                x: 9800,
                y: 620,
                minX: 9690,
                maxX: 9950,
                speed: 96
            }
        ],
        checkpoints: [
            {
                id: 'cp_wz_1',
                x: 2660,
                y: 660
            },
            {
                id: 'cp_wz_treasure',
                x: 4720,
                y: 640
            },
            {
                id: 'cp_wz_river1',
                x: 6940,
                y: 620
            },
            {
                id: 'cp_wz_river2',
                x: 9620,
                y: 620
            },
            {
                id: 'cp_wz_boss',
                x: 11180,
                y: 700
            }
        ],
        props: [],
        themeProps: [
            {
                x: 1820,
                y: 680,
                kind: 'image',
                texture: 'banyan',
                scale: 0.19,
                depth: 2
            },
            {
                x: 5000,
                y: 640,
                kind: 'image',
                texture: 'banyan',
                scale: 0.21,
                flipX: true,
                depth: 2
            },
            {
                x: 6510,
                y: 868,
                kind: 'image',
                texture: 'lantern_boat',
                scale: 0.16,
                depth: 1
            },
            {
                x: 9070,
                y: 868,
                kind: 'image',
                texture: 'lantern_boat',
                scale: 0.165,
                flipX: true,
                depth: 1
            },
            {
                x: 11260,
                y: 700,
                kind: 'image',
                texture: 'twin_pagoda',
                scale: 0.21,
                depth: 2
            },
            {
                x: 12260,
                y: 700,
                kind: 'image',
                texture: 'tea_shop',
                scale: 0.16,
                depth: 3
            }
        ],
        hazards: [],
        milkTeas: [
            {
                id: 'tea_wz_1',
                x: 3980,
                y: 510
            },
            {
                id: 'tea_wz_2',
                x: 8350,
                y: 525
            },
            {
                id: 'tea_wz_3',
                x: 10940,
                y: 645
            }
        ],
        coins: LEVEL_WENZHOU_COINS
    }
];
function getLevelConfig(index) {
    const clamped = Math.max(0, Math.min(LEVELS.length - 1, Math.floor(index)));
    return LEVELS[clamped];
}

exports.getLevelConfig = getLevelConfig;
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
exports.LEVEL1_COINS = LEVEL1_COINS;
exports.LEVELS = LEVELS;
//# sourceURL=src/levelData.ts
    },
    "src/scenes/BootScene.ts": function(exports, module, __require) {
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
        const loadingText = this.add.text(width / 2, height / 2 + 48, '正在准备十大关卡...', {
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
        this.load.image('city_skyline', 'assets/backgrounds/city_skyline.png');
        this.load.image('cq_skyline', 'assets/backgrounds/cq_skyline.png');
        this.load.image('cd_skyline', 'assets/backgrounds/cd_skyline.png');
        this.load.image('hz_skyline', 'assets/backgrounds/hz_skyline.png');
        this.load.image('hb_skyline', 'assets/backgrounds/hb_skyline.png');
        this.load.image('xa_skyline', 'assets/backgrounds/xa_skyline.png');
        this.load.image('wz_skyline', 'assets/backgrounds/wz_skyline.png');
        this.load.image('grass_tile', 'assets/sprites/grass_tile.png');
        this.load.image('street_tile', 'assets/sprites/street_tile.png');
        this.load.image('cq_stone_tile', 'assets/sprites/cq_stone_tile.png');
        this.load.image('cd_stone_tile', 'assets/sprites/cd_stone_tile.png');
        this.load.image('hz_stone_tile', 'assets/sprites/hz_stone_tile.png');
        this.load.image('hb_ice_tile', 'assets/sprites/hb_ice_tile.png');
        this.load.image('xa_brick_tile', 'assets/sprites/xa_brick_tile.png');
        this.load.image('wz_stone_tile', 'assets/sprites/wz_stone_tile.png');
        this.load.image('lamp', 'assets/sprites/lamp.png');
        this.load.image('bus_stop', 'assets/sprites/bus_stop.png');
        this.load.image('stall', 'assets/sprites/stall.png');
        this.load.image('bike', 'assets/sprites/bike.png');
        this.load.image('cone', 'assets/sprites/cone.png');
        this.load.image('cone_dizzy', 'assets/sprites/cone_dizzy.png');
        this.load.image('monorail', 'assets/sprites/monorail.png');
        this.load.image('cablecar', 'assets/sprites/cablecar.png');
        this.load.image('hotpot_stall', 'assets/sprites/hotpot_stall.png');
        this.load.image('bangbang', 'assets/sprites/bangbang.png');
        this.load.image('chili', 'assets/sprites/chili.png');
        this.load.image('chili_dizzy', 'assets/sprites/chili_dizzy.png');
        this.load.image('spring_shoes', 'assets/sprites/spring_shoes.png');
        this.load.image('hotpot', 'assets/sprites/hotpot.png');
        this.load.image('hotpot_dizzy', 'assets/sprites/hotpot_dizzy.png');
        this.load.image('teahouse', 'assets/sprites/teahouse.png');
        this.load.image('bamboo', 'assets/sprites/bamboo.png');
        this.load.image('lantern_pole', 'assets/sprites/lantern_pole.png');
        this.load.image('panda_statue', 'assets/sprites/panda_statue.png');
        this.load.image('skewer', 'assets/sprites/skewer.png');
        this.load.image('skewer_dizzy', 'assets/sprites/skewer_dizzy.png');
        this.load.image('bianlian', 'assets/sprites/bianlian.png');
        this.load.image('bianlian_dizzy', 'assets/sprites/bianlian_dizzy.png');
        this.load.image('wind_boots', 'assets/sprites/wind_boots.png');
        this.load.image('willow', 'assets/sprites/willow.png');
        this.load.image('boat', 'assets/sprites/boat.png');
        this.load.image('arch_bridge', 'assets/sprites/arch_bridge.png');
        this.load.image('pagoda', 'assets/sprites/pagoda.png');
        this.load.image('lotuspod', 'assets/sprites/lotuspod.png');
        this.load.image('lotuspod_dizzy', 'assets/sprites/lotuspod_dizzy.png');
        this.load.image('lotusking', 'assets/sprites/lotusking.png');
        this.load.image('lotusking_dizzy', 'assets/sprites/lotusking_dizzy.png');
        this.load.image('glow_wings', 'assets/sprites/glow_wings.png');
        this.load.image('ice_lantern', 'assets/sprites/ice_lantern.png');
        this.load.image('ice_fish', 'assets/sprites/ice_fish.png');
        this.load.image('snow_pine', 'assets/sprites/snow_pine.png');
        this.load.image('onion_tower', 'assets/sprites/onion_tower.png');
        this.load.image('tanghulu', 'assets/sprites/tanghulu.png');
        this.load.image('tanghulu_dizzy', 'assets/sprites/tanghulu_dizzy.png');
        this.load.image('iceking', 'assets/sprites/iceking.png');
        this.load.image('iceking_dizzy', 'assets/sprites/iceking_dizzy.png');
        this.load.image('fire_pepper', 'assets/sprites/fire_pepper.png');
        this.load.image('watchtower', 'assets/sprites/watchtower.png');
        this.load.image('drum_tower', 'assets/sprites/drum_tower.png');
        this.load.image('stone_lion', 'assets/sprites/stone_lion.png');
        this.load.image('banner_flag', 'assets/sprites/banner_flag.png');
        this.load.image('terra_soldier', 'assets/sprites/terra_soldier.png');
        this.load.image('terra_soldier_dizzy', 'assets/sprites/terra_soldier_dizzy.png');
        this.load.image('terra_general', 'assets/sprites/terra_general.png');
        this.load.image('terra_general_dizzy', 'assets/sprites/terra_general_dizzy.png');
        this.load.image('magnet_stone', 'assets/sprites/magnet_stone.png');
        this.load.image('tea_shop', 'assets/sprites/tea_shop.png');
        this.load.image('twin_pagoda', 'assets/sprites/twin_pagoda.png');
        this.load.image('dragon', 'assets/sprites/dragon.png');
        this.load.image('dragon_dizzy', 'assets/sprites/dragon_dizzy.png');
        this.load.image('river_lantern', 'assets/sprites/river_lantern.png');
        this.load.image('river_lantern_dizzy', 'assets/sprites/river_lantern_dizzy.png');
        this.load.image('star_heart', 'assets/sprites/star_heart.png');
        this.load.image('banyan', 'assets/sprites/banyan.png');
        this.load.image('lantern_boat', 'assets/sprites/lantern_boat.png');
        this.load.image('hero', 'assets/sprites/hero.png');
        this.load.image('hero_ride', 'assets/sprites/hero_ride.png');
        this.load.image('girlfriend', 'assets/sprites/girlfriend.png');
        this.load.image('boss', 'assets/sprites/boss.png');
        this.load.image('boss_roll', 'assets/sprites/boss_roll.png');
        this.load.image('boss_dizzy', 'assets/sprites/boss_dizzy.png');
        this.load.image('wind_fruit', 'assets/sprites/wind_fruit.png');
        this.load.image('bounce_mushroom', 'assets/sprites/bounce_mushroom.png');
        this.load.image('dash_boots', 'assets/sprites/dash_boots.png');
        this.load.image('reward_chest', 'assets/sprites/reward_chest.png');
        this.load.image('witch', 'assets/sprites/witch.png');
        this.load.image('scorpion', 'assets/sprites/scorpion.png');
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
        this.createThemePropTextures();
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
        if (!this.textures.exists('p_milktea')) {
            const g = this.make.graphics({
                x: 0,
                y: 0
            }, false);
            g.fillStyle(0xff5c8a, 1);
            g.fillRoundedRect(26, 2, 7, 20, 3);
            g.lineStyle(2, 0x5c240a, 1);
            g.strokeRoundedRect(26, 2, 7, 20, 3);
            g.fillStyle(0xf5c892, 1);
            g.fillRoundedRect(10, 16, 36, 40, 8);
            g.fillStyle(0xfff7e6, 1);
            g.fillRoundedRect(8, 13, 40, 10, 5);
            g.lineStyle(3, 0x5c240a, 1);
            g.strokeRoundedRect(10, 16, 36, 40, 8);
            g.strokeRoundedRect(8, 13, 40, 10, 5);
            g.fillStyle(0x3a1c0a, 1);
            g.fillCircle(18, 48, 3.5);
            g.fillCircle(28, 49, 3.5);
            g.fillCircle(37, 47, 3.5);
            g.fillCircle(23, 42, 3);
            g.fillCircle(33, 42, 3);
            g.fillStyle(0xff4d79, 1);
            g.fillCircle(25, 31, 3.5);
            g.fillCircle(31, 31, 3.5);
            g.fillTriangle(21.5, 32.5, 34.5, 32.5, 28, 39);
            g.generateTexture('p_milktea', 56, 60);
            g.destroy();
        }
        if (!this.textures.exists('p_coin')) {
            const g = this.make.graphics({
                x: 0,
                y: 0
            }, false);
            g.fillStyle(0xd98408, 1);
            g.fillCircle(22, 22, 19);
            g.fillStyle(0xffcf33, 1);
            g.fillCircle(22, 22, 15.5);
            g.fillStyle(0xfff4a3, 0.72);
            g.fillEllipse(16, 14, 12, 7);
            g.lineStyle(2, 0xb86a04, 0.85);
            g.strokeCircle(22, 22, 13);
            g.lineStyle(2.5, 0x6b3804, 1);
            g.strokeCircle(22, 22, 19);
            g.lineStyle(2.8, 0x5c2804, 1);
            g.beginPath();
            g.moveTo(22, 20);
            g.lineTo(26.5, 11.8);
            g.strokePath();
            g.lineStyle(3.0, 0x5c2804, 1);
            g.beginPath();
            g.moveTo(13, 20);
            g.lineTo(31, 20);
            g.strokePath();
            g.lineStyle(2.8, 0x5c2804, 1);
            g.beginPath();
            g.moveTo(15, 20);
            g.lineTo(17.5, 31.5);
            g.lineTo(26.5, 31.5);
            g.lineTo(29, 20);
            g.strokePath();
            g.generateTexture('p_coin', 44, 44);
            g.destroy();
        }
        if (!this.textures.exists('hud_life_icon')) {
            const g = this.make.graphics({
                x: 0,
                y: 0
            }, false);
            g.fillStyle(0xfff3d6, 1);
            g.fillCircle(18, 18, 15);
            g.fillStyle(0xffd5b0, 1);
            g.fillCircle(18, 21, 9.5);
            g.fillStyle(0xff7b1c, 1);
            g.fillEllipse(18, 13, 24, 15);
            g.fillStyle(0xffb347, 1);
            g.fillRoundedRect(8, 14, 21, 4.5, 2);
            g.fillStyle(0xfff49c, 1);
            g.fillCircle(18, 10.5, 3);
            g.fillStyle(0x3a1c08, 1);
            g.fillCircle(14.5, 21.5, 1.8);
            g.fillCircle(21.5, 21.5, 1.8);
            g.lineStyle(1.8, 0x7a2b06, 1);
            g.beginPath();
            g.moveTo(15.5, 25.5);
            g.lineTo(18, 27);
            g.lineTo(20.5, 25.5);
            g.strokePath();
            g.lineStyle(2.5, 0x5c2608, 1);
            g.strokeCircle(18, 18, 15);
            g.generateTexture('hud_life_icon', 36, 36);
            g.destroy();
        }
        if (!this.textures.exists('p_fan_wave')) {
            const g = this.make.graphics({
                x: 0,
                y: 0
            }, false);
            g.fillStyle(0xb8fff0, 0.35);
            g.fillCircle(24, 24, 20);
            g.fillStyle(0xe63946, 1);
            g.beginPath();
            g.moveTo(24, 34);
            g.arc(24, 34, 22, -Math.PI * 0.85, -Math.PI * 0.15, false);
            g.closePath();
            g.fillPath();
            g.fillStyle(0xffd166, 0.92);
            g.beginPath();
            g.moveTo(24, 34);
            g.arc(24, 34, 15, -Math.PI * 0.82, -Math.PI * 0.18, false);
            g.closePath();
            g.fillPath();
            g.lineStyle(2.5, 0x591306, 1);
            g.beginPath();
            g.moveTo(24, 34);
            g.arc(24, 34, 22, -Math.PI * 0.85, -Math.PI * 0.15, false);
            g.closePath();
            g.strokePath();
            g.lineStyle(1.8, 0x591306, 0.85);
            for (const ang of [
                -Math.PI * 0.68,
                -Math.PI * 0.5,
                -Math.PI * 0.32
            ]){
                g.beginPath();
                g.moveTo(24, 34);
                g.lineTo(24 + Math.cos(ang) * 21, 34 + Math.sin(ang) * 21);
                g.strokePath();
            }
            g.generateTexture('p_fan_wave', 48, 44);
            g.destroy();
        }
        if (!this.textures.exists('p_petal_orb')) {
            const g = this.make.graphics({
                x: 0,
                y: 0
            }, false);
            g.fillStyle(0xffc8dc, 0.36);
            g.fillCircle(22, 22, 19);
            g.fillStyle(0xff6b9d, 1);
            g.fillEllipse(22, 22, 30, 18);
            g.fillStyle(0xffe6f0, 0.94);
            g.fillEllipse(20, 21, 18, 10);
            g.lineStyle(2.5, 0x7a123b, 1);
            g.strokeEllipse(22, 22, 30, 18);
            g.lineStyle(1.6, 0xd6336c, 0.85);
            g.beginPath();
            g.moveTo(11, 22);
            g.lineTo(33, 22);
            g.strokePath();
            g.generateTexture('p_petal_orb', 44, 44);
            g.destroy();
        }
        if (!this.textures.exists('p_fireball')) {
            const g = this.make.graphics({
                x: 0,
                y: 0
            }, false);
            g.fillStyle(0xff5400, 0.36);
            g.fillCircle(20, 20, 18);
            g.fillStyle(0xff4d00, 1);
            g.fillCircle(20, 20, 13.5);
            g.fillStyle(0xff9e1b, 0.96);
            g.fillCircle(21, 19, 9.5);
            g.fillStyle(0xfff4a3, 0.98);
            g.fillCircle(22, 18, 5);
            g.lineStyle(2.2, 0x7a1600, 1);
            g.strokeCircle(20, 20, 13.5);
            g.generateTexture('p_fireball', 40, 40);
            g.destroy();
        }
        if (!this.textures.exists('p_iceblock')) {
            const g = this.make.graphics({
                x: 0,
                y: 0
            }, false);
            g.fillStyle(0x7fd8ff, 0.78);
            g.fillRoundedRect(2, 2, 60, 60, 6);
            g.fillStyle(0xbdf0ff, 0.62);
            g.fillRoundedRect(6, 6, 52, 24, 4);
            g.fillStyle(0xffffff, 0.42);
            g.fillTriangle(8, 8, 28, 8, 8, 28);
            g.fillTriangle(34, 8, 52, 8, 12, 48);
            g.lineStyle(2, 0xe8fbff, 0.85);
            g.beginPath();
            g.moveTo(16, 14);
            g.lineTo(28, 28);
            g.lineTo(22, 42);
            g.moveTo(28, 28);
            g.lineTo(44, 34);
            g.lineTo(50, 48);
            g.strokePath();
            g.lineStyle(1.6, 0x2b7aa8, 0.65);
            g.beginPath();
            g.moveTo(17, 15);
            g.lineTo(29, 29);
            g.lineTo(45, 35);
            g.strokePath();
            g.lineStyle(3, 0x246b96, 0.95);
            g.strokeRoundedRect(2, 2, 60, 60, 6);
            g.lineStyle(2, 0xe6fbff, 0.9);
            g.strokeRoundedRect(5, 5, 54, 54, 4);
            g.generateTexture('p_iceblock', 64, 64);
            g.destroy();
        }
        if (!this.textures.exists('p_snowball')) {
            const g = this.make.graphics({
                x: 0,
                y: 0
            }, false);
            g.fillStyle(0xa8e8ff, 0.34);
            g.fillCircle(20, 20, 18);
            g.fillStyle(0xdcf6ff, 1);
            g.fillCircle(20, 20, 13);
            g.fillStyle(0xffffff, 0.96);
            g.fillCircle(17, 16, 7);
            g.fillStyle(0x7cc8eb, 0.55);
            g.fillEllipse(22, 25, 16, 8);
            g.lineStyle(2.4, 0x1e5c8a, 1);
            g.strokeCircle(20, 20, 13);
            g.generateTexture('p_snowball', 40, 40);
            g.destroy();
        }
        if (!this.textures.exists('p_ironcrate')) {
            const g = this.make.graphics({
                x: 0,
                y: 0
            }, false);
            g.fillStyle(0x4a4f57, 1);
            g.fillRoundedRect(1, 1, 62, 62, 5);
            g.fillStyle(0x626872, 1);
            g.fillRect(6, 6, 52, 52);
            g.fillStyle(0x3a3e45, 1);
            g.fillRect(6, 30, 52, 4);
            g.fillRect(30, 6, 4, 52);
            g.fillStyle(0x8a919c, 0.8);
            g.fillRect(6, 6, 52, 3);
            g.fillRect(6, 6, 3, 52);
            g.fillStyle(0xb9c0cb, 1);
            const rivets = [
                [
                    10,
                    10
                ],
                [
                    54,
                    10
                ],
                [
                    10,
                    54
                ],
                [
                    54,
                    54
                ]
            ];
            for (const r of rivets){
                g.fillCircle(r[0], r[1], 3);
            }
            g.lineStyle(1.2, 0x23262b, 1);
            for (const r of rivets){
                g.strokeCircle(r[0], r[1], 3);
            }
            g.lineStyle(5, 0xc7ccd4, 1);
            g.beginPath();
            g.arc(32, 36, 11, Math.PI, 0, false);
            g.strokePath();
            g.lineStyle(5, 0xc7ccd4, 1);
            g.beginPath();
            g.moveTo(21, 36);
            g.lineTo(21, 44);
            g.moveTo(43, 36);
            g.lineTo(43, 44);
            g.strokePath();
            g.fillStyle(0xe5383b, 1);
            g.fillRect(18.5, 44, 5, 5);
            g.fillStyle(0x3a7bd5, 1);
            g.fillRect(40.5, 44, 5, 5);
            g.lineStyle(3, 0x1b1d21, 1);
            g.strokeRoundedRect(1.5, 1.5, 61, 61, 5);
            g.generateTexture('p_ironcrate', 64, 64);
            g.destroy();
        }
        if (!this.textures.exists('p_spear')) {
            const g = this.make.graphics({
                x: 0,
                y: 0
            }, false);
            g.fillStyle(0x8a5a2b, 1);
            g.fillRect(4, 8, 50, 5);
            g.lineStyle(1.5, 0x3b2410, 1);
            g.strokeRect(4, 8, 50, 5);
            g.fillStyle(0xd9a441, 1);
            g.fillTriangle(66, 10.5, 52, 3, 52, 18);
            g.lineStyle(1.5, 0x6b4a12, 1);
            g.strokeTriangle(66, 10.5, 52, 3, 52, 18);
            g.fillStyle(0xc0392b, 1);
            g.fillTriangle(0, 10.5, 10, 4, 10, 17);
            g.generateTexture('p_spear', 68, 21);
            g.destroy();
        }
        if (!this.textures.exists('p_magnet_mote')) {
            const g = this.make.graphics({
                x: 0,
                y: 0
            }, false);
            g.fillStyle(0xfff2a8, 0.5);
            g.fillCircle(6, 6, 6);
            g.fillStyle(0xffd23f, 1);
            g.fillCircle(6, 6, 3.2);
            g.generateTexture('p_magnet_mote', 12, 12);
            g.destroy();
        }
        if (!this.textures.exists('p_ember')) {
            const g = this.make.graphics({
                x: 0,
                y: 0
            }, false);
            g.fillStyle(0xff5a1f, 0.36);
            g.fillCircle(21, 21, 19);
            g.fillStyle(0xe63917, 1);
            g.fillCircle(21, 21, 13.5);
            g.fillStyle(0xffa928, 0.96);
            g.fillCircle(20, 20, 9);
            g.fillStyle(0xfff3a8, 0.98);
            g.fillCircle(19, 19, 4.8);
            g.lineStyle(2.4, 0x6b1400, 1);
            g.strokeCircle(21, 21, 13.5);
            g.generateTexture('p_ember', 42, 42);
            g.destroy();
        }
    }
    createThemePropTextures() {
        if (!this.textures.exists('prop_glow_mushroom')) {
            const g = this.make.graphics({
                x: 0,
                y: 0
            }, false);
            g.fillStyle(0x88ff4d, 0.18);
            g.fillCircle(48, 46, 38);
            g.fillStyle(0xb566ff, 0.16);
            g.fillCircle(26, 56, 22);
            g.fillStyle(0xd8f5d0, 1);
            g.fillRoundedRect(18, 58, 12, 28, 4);
            g.lineStyle(2.5, 0x26123b, 1);
            g.strokeRoundedRect(18, 58, 12, 28, 4);
            g.fillStyle(0x7e3ff2, 1);
            g.fillEllipse(24, 58, 34, 22);
            g.strokeEllipse(24, 58, 34, 22);
            g.fillStyle(0x9dff4d, 1);
            g.fillCircle(18, 54, 4);
            g.fillCircle(29, 57, 3.2);
            g.fillStyle(0xe6ffd9, 1);
            g.fillRoundedRect(46, 38, 16, 48, 5);
            g.lineStyle(3, 0x26123b, 1);
            g.strokeRoundedRect(46, 38, 16, 48, 5);
            g.fillStyle(0x5b24a8, 1);
            g.fillEllipse(54, 38, 54, 32);
            g.strokeEllipse(54, 38, 54, 32);
            g.fillStyle(0x9dff4d, 1);
            g.fillCircle(42, 34, 6);
            g.fillCircle(60, 30, 5);
            g.fillCircle(68, 41, 4.5);
            g.fillCircle(50, 44, 3.5);
            g.fillStyle(0xd8f5d0, 1);
            g.fillRoundedRect(74, 66, 9, 20, 3);
            g.lineStyle(2, 0x26123b, 1);
            g.strokeRoundedRect(74, 66, 9, 20, 3);
            g.fillStyle(0x6fe85f, 1);
            g.fillEllipse(78, 66, 24, 15);
            g.strokeEllipse(78, 66, 24, 15);
            g.generateTexture('prop_glow_mushroom', 96, 90);
            g.destroy();
        }
        if (!this.textures.exists('prop_reed')) {
            const g = this.make.graphics({
                x: 0,
                y: 0
            }, false);
            g.fillStyle(0x2d6e45, 1);
            g.fillTriangle(26, 96, 8, 34, 34, 96);
            g.fillTriangle(38, 96, 62, 28, 46, 96);
            g.fillStyle(0x45945d, 1);
            g.fillTriangle(30, 96, 22, 18, 38, 96);
            g.fillTriangle(42, 96, 56, 42, 48, 96);
            g.lineStyle(3.5, 0x224f32, 1);
            g.beginPath();
            g.moveTo(24, 96);
            g.lineTo(18, 22);
            g.moveTo(46, 96);
            g.lineTo(50, 14);
            g.strokePath();
            g.fillStyle(0x5c2f48, 1);
            g.fillRoundedRect(13, 18, 10, 22, 5);
            g.fillRoundedRect(45, 10, 10, 24, 5);
            g.lineStyle(2, 0x26101e, 1);
            g.strokeRoundedRect(13, 18, 10, 22, 5);
            g.strokeRoundedRect(45, 10, 10, 24, 5);
            g.generateTexture('prop_reed', 72, 98);
            g.destroy();
        }
        if (!this.textures.exists('prop_ruin_wall')) {
            const g = this.make.graphics({
                x: 0,
                y: 0
            }, false);
            g.fillStyle(0xd99b4e, 1);
            g.fillRoundedRect(6, 48, 112, 42, 4);
            g.fillStyle(0xe8b566, 1);
            g.fillRoundedRect(12, 22, 62, 30, 4);
            g.fillRoundedRect(76, 32, 36, 20, 4);
            g.fillStyle(0xf2c87d, 1);
            g.fillRoundedRect(18, 8, 34, 16, 3);
            g.lineStyle(3, 0x6b3a12, 1);
            g.strokeRoundedRect(6, 48, 112, 42, 4);
            g.strokeRoundedRect(12, 22, 62, 30, 4);
            g.strokeRoundedRect(76, 32, 36, 20, 4);
            g.strokeRoundedRect(18, 8, 34, 16, 3);
            g.lineStyle(2, 0x7a4417, 0.9);
            g.beginPath();
            g.moveTo(42, 48);
            g.lineTo(42, 90);
            g.moveTo(82, 48);
            g.lineTo(82, 90);
            g.moveTo(6, 69);
            g.lineTo(118, 69);
            g.moveTo(56, 26);
            g.lineTo(62, 38);
            g.lineTo(58, 48);
            g.strokePath();
            g.generateTexture('prop_ruin_wall', 124, 94);
            g.destroy();
        }
        if (!this.textures.exists('prop_cactus')) {
            const g = this.make.graphics({
                x: 0,
                y: 0
            }, false);
            g.fillStyle(0x3ca34b, 1);
            g.lineStyle(3, 0x1b5424, 1);
            g.fillRoundedRect(10, 34, 16, 26, 8);
            g.fillRoundedRect(10, 48, 28, 14, 7);
            g.strokeRoundedRect(10, 34, 16, 26, 8);
            g.fillRoundedRect(54, 24, 16, 30, 8);
            g.fillRoundedRect(44, 42, 26, 14, 7);
            g.strokeRoundedRect(54, 24, 16, 30, 8);
            g.fillRoundedRect(29, 12, 22, 86, 11);
            g.strokeRoundedRect(29, 12, 22, 86, 11);
            g.lineStyle(2, 0x5bd46a, 0.75);
            g.beginPath();
            g.moveTo(36, 20);
            g.lineTo(36, 92);
            g.moveTo(44, 20);
            g.lineTo(44, 92);
            g.strokePath();
            g.fillStyle(0xffbe2e, 1);
            g.fillCircle(40, 10, 6);
            g.fillStyle(0xff6b2b, 1);
            g.fillCircle(40, 10, 3);
            g.generateTexture('prop_cactus', 80, 100);
            g.destroy();
        }
        if (!this.textures.exists('prop_pot')) {
            const g = this.make.graphics({
                x: 0,
                y: 0
            }, false);
            g.lineStyle(4, 0xa84c1d, 1);
            g.strokeCircle(15, 28, 8);
            g.strokeCircle(45, 28, 8);
            g.fillStyle(0xc96228, 1);
            g.fillEllipse(30, 42, 40, 42);
            g.fillStyle(0xe88a48, 0.7);
            g.fillEllipse(22, 37, 10, 20);
            g.fillStyle(0xf5cf76, 1);
            g.fillRect(11, 36, 38, 7);
            g.fillStyle(0xc96228, 1);
            g.fillRoundedRect(21, 14, 18, 12, 4);
            g.fillRoundedRect(17, 10, 26, 7, 3);
            g.lineStyle(2.5, 0x5c2408, 1);
            g.strokeEllipse(30, 42, 40, 42);
            g.strokeRoundedRect(17, 10, 26, 7, 3);
            g.generateTexture('prop_pot', 60, 66);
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

exports.BootScene = BootScene;
//# sourceURL=src/scenes/BootScene.ts
    },
    "src/scenes/TitleScene.ts": function(exports, module, __require) {
const Phaser = __require("phaser");
const { soundManager } = __require("src/audio.ts");
const { LEVELS } = __require("src/levelData.ts");
const { getPersistentPoints, getScooterName, getScooterTier, getSkillChoice, INITIAL_LIVES, initPersistentPoints, initScooterUnlocked, initSeason1Clear, initSkillChoice, isSeason1Cleared, onPointsChanged, onScooterUnlockedChanged, onSeason1ClearChanged, onSkillChoiceChanged, setGlobalScreen, setSkillChoice, sharedGameState, updateGlobalState } = __require("src/stateBridge.ts");
const { SkillType } = __require("src/types.ts");
const TITLE_SKILL_OPTIONS = [
    {
        id: 'doubleJump',
        label: '二段跳',
        width: 70
    },
    {
        id: 'highJump',
        label: '高弹跳',
        width: 70
    },
    {
        id: 'dash',
        label: '冲刺',
        width: 58
    },
    {
        id: 'glide',
        label: '滑翔',
        width: 58
    },
    {
        id: 'fireball',
        label: '火球',
        width: 58
    },
    {
        id: 'magnet',
        label: '磁吸',
        width: 58
    },
    {
        id: 'starflight',
        label: '星辰飞行',
        width: 84
    },
    {
        id: null,
        label: '无',
        width: 46
    }
];
class TitleScene extends Phaser.Scene {
    skyTile;
    hillsTile;
    groundTile;
    heroSprite;
    gfSprite;
    fruitSprite;
    mushroomSprite;
    bootsSprite;
    signProp;
    flowerProp;
    titleContainer;
    startBtnContainer;
    scooterBadgeContainer;
    scooterBadgeBg;
    scooterBadgeLabel;
    skillSelectorContainer;
    skillSelectorButtons = [];
    skillSelectorTotalWidth = 560;
    hintText;
    muteBtnContainer;
    muteLabel;
    pointsPillContainer;
    pointsPillBg;
    pointsText;
    _starting = false;
    animTime = 0;
    unsubPoints;
    unsubScooter;
    unsubSeason1;
    unsubSkillChoice;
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
        void initPersistentPoints();
        void initScooterUnlocked();
        void initSeason1Clear();
        void initSkillChoice();
        setGlobalScreen('title');
        soundManager.queueBgm('title');
        const scooterTier = getScooterTier();
        const scooterName = getScooterName(scooterTier);
        const skillChoice = getSkillChoice();
        updateGlobalState({
            levelIndex: 0,
            levelNumber: 1,
            totalLevels: LEVELS.length,
            levelName: LEVELS[0].name,
            coins: 0,
            lives: INITIAL_LIVES,
            points: getPersistentPoints(),
            muted: soundManager.isMuted(),
            scooterUnlocked: scooterTier >= 1,
            scooterTier,
            scooterName,
            skillChoice,
            audio: {
                bgm: soundManager.getCurrentBgm(),
                muted: soundManager.isMuted()
            },
            player: {
                ...sharedGameState.player,
                hp: 3,
                maxHp: 3,
                lives: INITIAL_LIVES,
                riding: false,
                gliding: false,
                hasFireball: false,
                hasMagnet: false,
                magnetActive: false,
                hasStarflight: false,
                flying: false,
                fireballsFired: 0
            }
        });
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
        this.mushroomSprite = this.add.image(0, 0, 'bounce_mushroom').setOrigin(0.5, 0.5);
        this.bootsSprite = this.add.image(0, 0, 'dash_boots').setOrigin(0.5, 0.5);
        this.pointsPillContainer = this.add.container(0, 0);
        this.pointsPillBg = this.add.graphics();
        const coinIcon = this.add.image(22, 22, 'p_coin').setOrigin(0.5).setScale(0.62);
        this.pointsText = this.add.text(44, 22, String(getPersistentPoints()), {
            fontFamily: '"PingFang SC", "Microsoft YaHei", "Noto Sans CJK SC", sans-serif',
            fontSize: '20px',
            fontStyle: 'bold',
            color: '#ffe066',
            stroke: '#4a2107',
            strokeThickness: 4
        }).setOrigin(0, 0.5);
        this.pointsPillContainer.add([
            this.pointsPillBg,
            coinIcon,
            this.pointsText
        ]);
        this.redrawPointsPill();
        this.unsubPoints = onPointsChanged((pts)=>{
            if (this.pointsText && this.pointsText.active) {
                this.pointsText.setText(String(pts));
                this.redrawPointsPill();
            }
        });
        this.titleContainer = this.add.container(0, 0);
        const badgeBg = this.add.graphics();
        badgeBg.fillStyle(0x2fb344, 1);
        badgeBg.fillRoundedRect(-124, -78, 248, 36, 18);
        badgeBg.lineStyle(3, 0xffffff, 1);
        badgeBg.strokeRoundedRect(-124, -78, 248, 36, 18);
        const badgeText = this.add.text(0, -60, '全 10 关 · 拯救奶茶妹妹', {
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
        const subtitle = this.add.text(0, 52, '上海街头 · 重庆山城 · 成都宽窄 · 青青草地 · 蘑菇沼泽 · 杭州西湖 · 沙漠遗迹 · 哈尔滨冰雪 · 西安城墙 · 温州老城 — 救回奶茶妹妹！', {
            fontFamily: '"PingFang SC", "Microsoft YaHei", "Noto Sans CJK SC", sans-serif',
            fontSize: '12px',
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
        this.scooterBadgeContainer = this.add.container(0, 0);
        this.scooterBadgeBg = this.add.graphics();
        const scooterIcon = this.add.image(-58, 0, 'hero_ride').setOrigin(0.5).setScale(28 / 1216);
        this.scooterBadgeLabel = this.add.text(12, 0, '', {
            fontFamily: '"PingFang SC", "Microsoft YaHei", "Noto Sans CJK SC", sans-serif',
            fontSize: '14px',
            fontStyle: 'bold',
            color: '#d8fff1',
            stroke: '#0c3b30',
            strokeThickness: 3
        }).setOrigin(0.5);
        this.scooterBadgeContainer.add([
            this.scooterBadgeBg,
            scooterIcon,
            this.scooterBadgeLabel
        ]);
        this.refreshScooterBadge(scooterTier);
        this.unsubScooter = onScooterUnlockedChanged((_unlocked, tier)=>{
            if (this.scooterBadgeContainer && this.scooterBadgeContainer.active) {
                this.refreshScooterBadge(tier);
            }
        });
        this.skillSelectorContainer = this.add.container(0, 0);
        this.skillSelectorButtons = [];
        const btnGap = 6;
        const totalW = TITLE_SKILL_OPTIONS.reduce((acc, opt)=>acc + opt.width, 0) + btnGap * (TITLE_SKILL_OPTIONS.length - 1);
        this.skillSelectorTotalWidth = totalW;
        const selectorTitle = this.add.text(0, -24, '★ 季终福利 · 开局技能自选', {
            fontFamily: '"PingFang SC", "Microsoft YaHei", "Noto Sans CJK SC", sans-serif',
            fontSize: '12px',
            fontStyle: 'bold',
            color: '#fff4b8',
            stroke: '#4a2107',
            strokeThickness: 4
        }).setOrigin(0.5);
        this.skillSelectorContainer.add(selectorTitle);
        let cursorX = -totalW / 2;
        for (const opt of TITLE_SKILL_OPTIONS){
            const cx = cursorX + opt.width / 2;
            const bg = this.add.graphics();
            const label = this.add.text(cx, 0, opt.label, {
                fontFamily: '"PingFang SC", "Microsoft YaHei", "Noto Sans CJK SC", sans-serif',
                fontSize: '13px',
                fontStyle: 'bold',
                color: '#ffffff',
                stroke: '#3a1c08',
                strokeThickness: 3
            }).setOrigin(0.5);
            const hit = this.add.zone(cx, 0, opt.width + 4, 34).setInteractive({
                useHandCursor: true
            });
            hit.on('pointerdown', ()=>{
                soundManager.unlock();
                soundManager.playClick();
                setSkillChoice(opt.id);
                this.refreshSkillSelectorButtons(opt.id);
            });
            this.skillSelectorContainer.add([
                bg,
                label,
                hit
            ]);
            this.skillSelectorButtons.push({
                id: opt.id,
                bg,
                label,
                x: cx,
                width: opt.width
            });
            cursorX += opt.width + btnGap;
        }
        this.refreshSkillSelectorButtons(skillChoice);
        this.skillSelectorContainer.setVisible(isSeason1Cleared());
        this.unsubSeason1 = onSeason1ClearChanged((cleared)=>{
            if (this.skillSelectorContainer && this.skillSelectorContainer.active) {
                this.skillSelectorContainer.setVisible(cleared);
                this.layout();
            }
        });
        this.unsubSkillChoice = onSkillChoiceChanged((choice)=>{
            if (this.skillSelectorContainer && this.skillSelectorContainer.active) {
                this.refreshSkillSelectorButtons(choice);
            }
        });
        const isCoarse = typeof window !== 'undefined' && window.matchMedia?.('(pointer: coarse)').matches;
        const hintCopy = isCoarse ? '触屏按键：左下角移动 · 右下角跳跃 / 冲刺' : '键盘方向键 / AD 移动 · 空格 / W / ↑ 跳跃 · Shift / K 冲刺';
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
            if (this.unsubPoints) {
                this.unsubPoints();
                this.unsubPoints = undefined;
            }
            if (this.unsubScooter) {
                this.unsubScooter();
                this.unsubScooter = undefined;
            }
            if (this.unsubSeason1) {
                this.unsubSeason1();
                this.unsubSeason1 = undefined;
            }
            if (this.unsubSkillChoice) {
                this.unsubSkillChoice();
                this.unsubSkillChoice = undefined;
            }
        });
        this.layout();
    }
    refreshScooterBadge(tier) {
        const unlocked = tier >= 1;
        this.scooterBadgeContainer.setVisible(unlocked);
        if (!unlocked) return;
        const name = getScooterName(tier) || '小电驴';
        this.scooterBadgeLabel.setText(`${name}已解锁`);
        const pillW = Math.max(168, Math.ceil(this.scooterBadgeLabel.width) + 64);
        this.scooterBadgeBg.clear();
        this.scooterBadgeBg.fillStyle(0x145746, 0.86);
        this.scooterBadgeBg.fillRoundedRect(-pillW / 2, -17, pillW, 34, 17);
        this.scooterBadgeBg.lineStyle(2.5, 0x7ff5cc, 0.96);
        this.scooterBadgeBg.strokeRoundedRect(-pillW / 2, -17, pillW, 34, 17);
    }
    refreshSkillSelectorButtons(selected) {
        for (const btn of this.skillSelectorButtons){
            const isSelected = btn.id === selected;
            btn.bg.clear();
            btn.bg.fillStyle(isSelected ? 0xff8c1a : 0x2b1d12, isSelected ? 0.96 : 0.78);
            btn.bg.fillRoundedRect(btn.x - btn.width / 2, -15, btn.width, 30, 15);
            btn.bg.lineStyle(isSelected ? 2.8 : 1.8, isSelected ? 0xfff08a : 0xd9c2a3, isSelected ? 1 : 0.85);
            btn.bg.strokeRoundedRect(btn.x - btn.width / 2, -15, btn.width, 30, 15);
            btn.label.setColor(isSelected ? '#fffde0' : '#f2e6d8');
        }
    }
    redrawPointsPill() {
        const pillW = Math.max(108, Math.ceil(this.pointsText.width) + 60);
        this.pointsPillBg.clear();
        this.pointsPillBg.fillStyle(0x3a1c08, 0.78);
        this.pointsPillBg.fillRoundedRect(0, 0, pillW, 44, 22);
        this.pointsPillBg.lineStyle(3, 0xffd24c, 0.95);
        this.pointsPillBg.strokeRoundedRect(0, 0, pillW, 44, 22);
    }
    startGame() {
        this.startLevel(1);
    }
    startLevel(levelNumber) {
        if (this._starting) return;
        this._starting = true;
        const idx = Phaser.Math.Clamp(Math.floor(levelNumber) - 1, 0, LEVELS.length - 1);
        soundManager.unlock();
        soundManager.playClick();
        soundManager.playBgm(LEVELS[idx].bgmTrack, 1.0);
        this.scene.start('GameScene', {
            levelIndex: idx,
            totalScore: 0,
            lives: INITIAL_LIVES,
            runCoins: 0
        });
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
        const topY = compact ? h * 0.11 : h * 0.14;
        const spread = compact ? Math.min(110, w * 0.22) : Math.min(165, w * 0.18);
        this.fruitSprite.setPosition(w * 0.5 - spread, topY).setScale(compact ? 0.16 : 0.25);
        this.mushroomSprite.setPosition(w * 0.5, topY).setScale(compact ? 0.068 : 0.105);
        this.bootsSprite.setPosition(w * 0.5 + spread, topY).setScale(compact ? 0.08 : 0.12);
        const showSkillSelector = Boolean(this.skillSelectorContainer?.visible);
        const titleScale = Math.min(1, Math.min((w - 40) / 480, h / (compact ? 540 : 500)));
        this.titleContainer.setPosition(w * 0.5, showSkillSelector ? compact ? h * 0.35 : h * 0.32 : compact ? h * 0.43 : h * 0.37).setScale(titleScale);
        const btnScale = compact ? 0.78 : 1.0;
        const startBtnY = showSkillSelector ? compact ? h * 0.56 : h * 0.53 : compact ? h * 0.69 : h * 0.63;
        this.startBtnContainer.setPosition(w * 0.5, startBtnY).setScale(btnScale);
        this.scooterBadgeContainer.setPosition(w * 0.5, startBtnY + (showSkillSelector ? compact ? 35 : 46 : compact ? 40 : 52)).setScale(compact ? 0.82 : 1.0);
        if (this.skillSelectorContainer) {
            const selectorScale = Math.min(1, (w - 28) / Math.max(1, this.skillSelectorTotalWidth));
            const selectorOffsetY = this.scooterBadgeContainer.visible ? compact ? 76 : 102 : compact ? 52 : 68;
            this.skillSelectorContainer.setPosition(w * 0.5, startBtnY + selectorOffsetY).setScale(selectorScale);
        }
        this.hintText.setPosition(w * 0.5, groundY + groundHeight * 0.52).setFontSize(compact ? '13px' : '15px');
        this.pointsPillContainer.setPosition(compact ? 14 : 18, compact ? 12 : 16).setScale(compact ? 0.85 : 1);
        this.muteBtnContainer.setPosition(w - 40, 38).setScale(compact ? 0.85 : 1);
    }
    update(_time, delta) {
        const dt = Math.min(delta, 50) / 1000;
        this.animTime += dt;
        this.skyTile.tilePositionX += 18 * dt;
        this.hillsTile.tilePositionX += 42 * dt;
        this.groundTile.tilePositionX += 95 * dt;
        const compact = this.scale.height < 460 || this.scale.width < 640;
        const baseY = compact ? this.scale.height * 0.11 : this.scale.height * 0.14;
        const amp = compact ? 4 : 7;
        this.fruitSprite.y = baseY + Math.sin(this.animTime * 3.2) * amp;
        this.fruitSprite.rotation = Math.sin(this.animTime * 2.1) * 0.08;
        this.mushroomSprite.y = baseY + Math.sin(this.animTime * 3.2 + 2.1) * amp;
        this.mushroomSprite.rotation = Math.sin(this.animTime * 2.1 + 1.1) * 0.08;
        this.bootsSprite.y = baseY + Math.sin(this.animTime * 3.2 + 4.2) * amp;
        this.bootsSprite.rotation = Math.sin(this.animTime * 2.1 + 2.2) * 0.08;
    }
}

exports.TitleScene = TitleScene;
//# sourceURL=src/scenes/TitleScene.ts
    },
    "src/scenes/GameScene.ts": function(exports, module, __require) {
const Phaser = __require("phaser");
const { soundManager } = __require("src/audio.ts");
const { getLevelConfig, LEVELS } = __require("src/levelData.ts");
const { vibrate } = __require("src/platform.ts");
const { addPersistentPoints, CONTINUE_POINTS_COST, getPersistentPoints, getScooterName, getScooterTier, getSkillChoice, INITIAL_LIVES, isScooterUnlocked, onPointsChanged, spendPersistentPoints, unlockScooterTier, unlockSeason1Clear, updateGlobalState } = __require("src/stateBridge.ts");
const { ArenaPillarDef, BossPhase, CoinDef, FallingRockHazardDef, GameScreen, IceBlockDef, IronCrateDef, LevelConfig, MilkTeaDef, MovingPlatformDef, MudZoneDef, PatrolEnemyDef, SkillType } = __require("src/types.ts");
const HERO_SCALE = 0.34;
const HERO_RIDE_SCALE = 0.085;
const BOSS_ROLL_SCALE = 0.45;
const GF_SCALE = 0.34;
const PATROL_CONE_SCALE = 0.112;
const PATROL_CHILI_SCALE = 0.105;
const PATROL_SKEWER_SCALE = 0.068;
const PATROL_LOTUSPOD_SCALE = 0.078;
const PATROL_TANGHULU_SCALE = 0.068;
const PATROL_HEDGEHOG_SCALE = 0.20;
const PATROL_MUSHROOM_SCALE = 0.115;
const PATROL_SCORPION_SCALE = 0.11;
const PATROL_TERRA_SOLDIER_SCALE = 0.074;
const PATROL_RIVER_LANTERN_SCALE = 0.078;
const TREASURE_HITSTOP = 0.08;
const TREASURE_SLOWMO_SCALE = 0.3;
const TREASURE_SLOWMO_HOLD = 0.6;
const TREASURE_SLOWMO_RECOVER = 0.35;
const LETTERBOX_HEIGHT_RATIO = 0.09;
const LETTERBOX_MIN_HEIGHT = 38;
const LETTERBOX_MAX_HEIGHT = 82;
const LETTERBOX_IN_SEC = 0.25;
const LETTERBOX_OUT_SEC = 0.25;
const TREASURE_BANNER_HOLD = 3.0;
const MISSION_BANNER_HOLD = 2.8;
const HUD_STATUS_W = 184;
const HUD_STATUS_H = 56;
const HUD_BG_ALPHA = 0.55;
const HUD_TITLE_HOLD_SEC = 2.55;
const HUD_TITLE_FADE_SEC = 0.45;
const HUD_DODGE_ALPHA = 0.3;
const HUD_DODGE_ENTER_X = 280;
const HUD_DODGE_ENTER_Y = 130;
const HUD_DODGE_EXIT_X = 312;
const HUD_DODGE_EXIT_Y = 156;
const HUD_DODGE_FADE_SPEED = 4.5;
const GRAVITY = 1580;
const MOVE_SPEED = 315;
const RIDE_SPEED_MULT = 1.6;
const RIDE_SPEED_MULT_FAST = 2.0;
const SCOOTER_DASH_SPEED = 1200;
const SCOOTER_DASH_DURATION = 0.20;
const SCOOTER_JUMP_MULT = 1.25;
const CHEST_REWARD_POINTS = 150;
const MUD_SPEED_MULT = 0.55;
const MUD_JUMP_MULT = 0.92;
const JUMP_VEL = -660;
const HIGH_JUMP_VEL = -870;
const DOUBLE_JUMP_VEL = -595;
const NORMAL_STOMP_VEL = -440;
const HIGH_BOUNCE_VEL = -965;
const DASH_SPEED = 1240;
const DASH_DURATION = 0.22;
const DASH_COOLDOWN = 1.2;
const GLIDE_FALL_SPEED = 110;
const GLIDE_SPEED_MULT = 1.1;
const FIREBALL_SPEED = 520;
const FIREBALL_RANGE = 420;
const FIREBALL_COOLDOWN = 0.45;
const ICEKING_SHIELD_HITS_REQUIRED = 2;
const MAGNET_COIN_RADIUS = 190;
const MAGNET_COIN_SPEED = 620;
const MAGNET_CRATE_RADIUS = 260;
const MAGNET_CRATE_SPEED = 180;
const MAGNET_CRATE_BAND_Y = 120;
const IRON_CRATE_SIZE = 64;
const TERRA_SPEAR_GRAVITY = 900;
const TERRA_CHARGE_WINDUP = 0.65;
const TERRA_DIZZY_SEC = 3.0;
const STARFLIGHT_ASCEND_SPEED = 190;
const STARFLIGHT_FALL_SPEED = 90;
const STARFLIGHT_MIN_Y = 40;
const STARFLIGHT_DASH_SPEED = 1620;
const STARFLIGHT_DASH_DURATION = 0.25;
const DRAGON_EMBER_GRAVITY = 720;
const DRAGON_SWOOP_WINDUP = 0.55;
const DRAGON_DIZZY_SEC = 3.2;
const COYOTE_TIME = 0.12;
const JUMP_BUFFER_TIME = 0.13;
const SKILL_STYLE_MAP = {
    doubleJump: {
        badgeText: '✦ 二段跳',
        primaryColor: 0x5fffe0,
        secondaryColor: 0x22e3c0,
        badgeFill: 0x0b7a6b,
        badgeBorder: 0x8afce8
    },
    highJump: {
        badgeText: '✦ 高弹跳',
        primaryColor: 0xffc83d,
        secondaryColor: 0xff7b29,
        badgeFill: 0x8a3b08,
        badgeBorder: 0xffe484
    },
    highBounce: {
        badgeText: '✦ 弹力蘑菇',
        primaryColor: 0x9dff4d,
        secondaryColor: 0xc26bff,
        badgeFill: 0x471d6e,
        badgeBorder: 0xa3ff6b
    },
    dash: {
        badgeText: '✦ 冲刺',
        primaryColor: 0xffcc3d,
        secondaryColor: 0xff851b,
        badgeFill: 0x8f4908,
        badgeBorder: 0xffe478
    },
    glide: {
        badgeText: '✦ 滑翔',
        primaryColor: 0x80ffea,
        secondaryColor: 0x4dd0e1,
        badgeFill: 0x0e5e6f,
        badgeBorder: 0xb2fff2
    },
    fireball: {
        badgeText: '✦ 火球',
        primaryColor: 0xff6b24,
        secondaryColor: 0xff3d00,
        badgeFill: 0x8c2308,
        badgeBorder: 0xffbe76
    },
    magnet: {
        badgeText: '✦ 磁吸',
        primaryColor: 0xffd23f,
        secondaryColor: 0xe63946,
        badgeFill: 0x6b2016,
        badgeBorder: 0xffe88a
    },
    starflight: {
        badgeText: '✦ 星辰飞行',
        primaryColor: 0xffe066,
        secondaryColor: 0x66d9ff,
        badgeFill: 0x243b7a,
        badgeBorder: 0xfff3a8
    }
};
class GameScene extends Phaser.Scene {
    levelIndex = 0;
    level = getLevelConfig(0);
    totalScore = 0;
    skyTile;
    hillsTile;
    platforms;
    movingPlatformGroup;
    movingPlatforms = [];
    ridingPlatform = null;
    patrolEnemies = [];
    milkTeas = [];
    coins = [];
    fallingRocks = [];
    mudZones = [];
    iceBlockGroup;
    iceBlocks = [];
    ironCrateGroup;
    ironCrates = [];
    fireballs = [];
    arenaPillars = [];
    arenaLeftGate;
    arenaLeftGateVisual;
    arenaRightWall;
    hero;
    heroAuraHalo;
    heroOutlineGlow;
    girlfriend;
    boss;
    treasureSprite;
    treasureGlow;
    treasureOuterGlow;
    treasureRing;
    treasureOrbiters = [];
    treasureLabel;
    checkpoints = [];
    dizzyStars = [];
    speechContainer;
    speechBg;
    speechText;
    bossExclamation;
    sporeDrops = [];
    chiliProjectiles = [];
    hotpotAttackIndex = 0;
    hotpotJumpsLeft = 0;
    hotpotJumpAirborne = false;
    hotpotJumpCooldown = 0;
    hotpotAirTime = 0;
    hotpotSteamTimer = 0;
    hotpotOilShotsLeft = 0;
    hotpotOilCooldown = 0;
    fanProjectiles = [];
    bianlianShotsLeft = 0;
    bianlianShotCooldown = 0;
    bianlianMoveDir = -1;
    petalProjectiles = [];
    lotusShotsLeft = 0;
    lotusShotCooldown = 0;
    lotusMoveDir = -1;
    snowballProjectiles = [];
    iceKingShotsLeft = 0;
    iceKingShotCooldown = 0;
    iceKingMoveDir = -1;
    iceKingShieldHits = 0;
    iceKingShieldGraphic;
    spearProjectiles = [];
    terraShotsLeft = 0;
    terraShotCooldown = 0;
    terraMoveDir = -1;
    terraChargeWinding = false;
    terraChargeDir = -1;
    terraChargeElapsed = 0;
    emberProjectiles = [];
    dragonShotsLeft = 0;
    dragonShotCooldown = 0;
    dragonMoveDir = -1;
    dragonSwoopWinding = false;
    dragonSwoopDir = -1;
    dragonSwoopElapsed = 0;
    burrowMound;
    burrowRing;
    burrowTargetX = 0;
    tailSwipeArc;
    scorpionStuckPillarX = 0;
    screenState = 'cutscene';
    elapsedSeconds = 0;
    score = 0;
    playerLives = INITIAL_LIVES;
    runCoins = 0;
    heroHp = 3;
    heroMaxHp = 3;
    popupStaggerCount = 0;
    popupStaggerTimer = 0;
    unsubPoints;
    hasTreasure = false;
    hasDoubleJump = false;
    hasHighJump = false;
    hasHighBounce = false;
    hasDash = false;
    hasGlide = false;
    hasFireball = false;
    hasMagnet = false;
    magnetActive = false;
    magnetTrailTimer = 0;
    hasStarflight = false;
    isFlying = false;
    flightVfxTimer = 0;
    activeSkill = null;
    jumpsRemaining = 1;
    isDashing = false;
    dashTimer = 0;
    dashCooldownTimer = 0;
    dashDir = 1;
    activeDashSpeed = DASH_SPEED;
    dashAfterimageStep = 0;
    isGliding = false;
    glideVfxTimer = 0;
    fireballCooldownTimer = 0;
    fireballsFired = 0;
    inMud = false;
    mudBubbleTimer = 0;
    atmosphereTimer = 0;
    isRiding = false;
    startedLevelRiding = false;
    rideVfxTimer = 0;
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
    skillAfterimageTimer = 0;
    skillAfterimageStep = 0;
    skillAfterimageTint = 0x6ffff0;
    respawnPoint = {
        x: 180,
        y: 580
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
    bossHasShownWeakHint = false;
    bossBaseScale = 0.42;
    victoryShown = false;
    confettiTimer = 0;
    victoryOverlay;
    allClearOverlay;
    gameOverOverlay;
    gameOverStatsText;
    continueBtnBg;
    continueBtnText;
    continueBtnHit;
    cursors;
    keyA;
    keyD;
    keyW;
    keySpace;
    keyEnter;
    keyShift;
    keyK;
    keyJ;
    keyC;
    touchLeft = false;
    touchRight = false;
    touchJumpHeld = false;
    touchDashHeld = false;
    prevJumpPressed = false;
    prevDashPressed = false;
    prevStarDashPressed = false;
    prevFireballPressed = false;
    prevRidePressed = false;
    hudCam;
    hudContainer;
    statusGroup;
    levelTitleContainer;
    levelTitleText;
    hudTitleElapsed = 0;
    hudTitleDone = false;
    hudHeroNear = false;
    hudStatusAlpha = 1;
    hpText;
    livesText;
    hudPointsText;
    skillBadgeContainer;
    skillBadgeBg;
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
    touchDashBtn;
    touchDashRing;
    touchDashLabel;
    touchRideBtn;
    touchRideBg;
    touchRideRing;
    touchRideIcon;
    _restarting = false;
    constructor(){
        super({
            key: 'GameScene'
        });
    }
    init(data) {
        this.levelIndex = Phaser.Math.Clamp(data?.levelIndex ?? 0, 0, LEVELS.length - 1);
        this.level = getLevelConfig(this.levelIndex);
        this.totalScore = data?.totalScore ?? 0;
        this.screenState = 'cutscene';
        this.elapsedSeconds = 0;
        this.score = 0;
        this.playerLives = data?.lives !== undefined ? Math.max(0, Math.floor(data.lives)) : INITIAL_LIVES;
        this.runCoins = data?.runCoins !== undefined ? Math.max(0, Math.floor(data.runCoins)) : 0;
        this.heroHp = 3;
        this.heroMaxHp = 3;
        this.popupStaggerCount = 0;
        this.popupStaggerTimer = 0;
        this.hudTitleElapsed = 0;
        this.hudTitleDone = false;
        this.hudHeroNear = false;
        this.hudStatusAlpha = 1;
        const chosenSkill = getSkillChoice();
        this.hasTreasure = false;
        this.activeSkill = chosenSkill;
        this.hasDoubleJump = chosenSkill === 'doubleJump';
        this.hasHighJump = chosenSkill === 'highJump';
        this.hasHighBounce = chosenSkill === 'highBounce';
        this.hasDash = chosenSkill === 'dash';
        this.hasGlide = chosenSkill === 'glide';
        this.hasFireball = chosenSkill === 'fireball';
        this.hasMagnet = chosenSkill === 'magnet';
        this.magnetActive = false;
        this.magnetTrailTimer = 0;
        this.hasStarflight = chosenSkill === 'starflight';
        this.isFlying = false;
        this.flightVfxTimer = 0;
        this.jumpsRemaining = this.hasDoubleJump ? 2 : 1;
        this.isDashing = false;
        this.dashTimer = 0;
        this.dashCooldownTimer = 0;
        this.dashDir = 1;
        this.activeDashSpeed = DASH_SPEED;
        this.dashAfterimageStep = 0;
        this.isGliding = false;
        this.glideVfxTimer = 0;
        this.fireballCooldownTimer = 0;
        this.fireballsFired = 0;
        this.inMud = false;
        this.mudBubbleTimer = 0;
        this.atmosphereTimer = 0;
        this.isRiding = false;
        this.startedLevelRiding = false;
        this.rideVfxTimer = 0;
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
        this.skillAfterimageTimer = 0;
        this.skillAfterimageStep = 0;
        this.skillAfterimageTint = chosenSkill ? SKILL_STYLE_MAP[chosenSkill].primaryColor : this.level.treasure.primaryColor;
        this.respawnPoint = {
            x: this.level.heroStart.x,
            y: this.level.heroStart.y
        };
        this.cutsceneTimer = 0;
        this.cutsceneStage = 0;
        this.bossActive = false;
        this.bossPhase = 'waiting';
        this.bossHp = this.level.boss.hp;
        this.bossMaxHp = this.level.boss.hp;
        this.bossBaseScale = this.level.boss.scale;
        this.bossTimer = 0;
        this.bossDir = -1;
        this.bossHasShownWeakHint = false;
        this.sporeDrops = [];
        this.chiliProjectiles = [];
        this.hotpotAttackIndex = 0;
        this.hotpotJumpsLeft = 0;
        this.hotpotJumpAirborne = false;
        this.hotpotJumpCooldown = 0;
        this.hotpotAirTime = 0;
        this.hotpotSteamTimer = 0;
        this.hotpotOilShotsLeft = 0;
        this.hotpotOilCooldown = 0;
        this.fanProjectiles = [];
        this.bianlianShotsLeft = 0;
        this.bianlianShotCooldown = 0;
        this.bianlianMoveDir = -1;
        this.petalProjectiles = [];
        this.lotusShotsLeft = 0;
        this.lotusShotCooldown = 0;
        this.lotusMoveDir = -1;
        this.snowballProjectiles = [];
        this.iceKingShotsLeft = 0;
        this.iceKingShotCooldown = 0;
        this.iceKingMoveDir = -1;
        this.iceKingShieldHits = 0;
        this.iceKingShieldGraphic = undefined;
        this.spearProjectiles = [];
        this.terraShotsLeft = 0;
        this.terraShotCooldown = 0;
        this.terraMoveDir = -1;
        this.terraChargeWinding = false;
        this.terraChargeDir = -1;
        this.terraChargeElapsed = 0;
        this.emberProjectiles = [];
        this.dragonShotsLeft = 0;
        this.dragonShotCooldown = 0;
        this.dragonMoveDir = -1;
        this.dragonSwoopWinding = false;
        this.dragonSwoopDir = -1;
        this.dragonSwoopElapsed = 0;
        this.burrowMound = undefined;
        this.burrowRing = undefined;
        this.tailSwipeArc = undefined;
        this.scorpionStuckPillarX = 0;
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
        this.touchDashHeld = false;
        this.prevJumpPressed = false;
        this.prevDashPressed = false;
        this.prevStarDashPressed = false;
        this.prevFireballPressed = false;
        this.prevRidePressed = false;
        this.movingPlatforms = [];
        this.ridingPlatform = null;
        this.patrolEnemies = [];
        this.milkTeas = [];
        this.coins = [];
        this.fallingRocks = [];
        this.mudZones = [];
        this.iceBlocks = [];
        this.ironCrates = [];
        this.fireballs = [];
        this.arenaPillars = [];
        this.treasureOrbiters = [];
        this.treasureSprite = undefined;
        this.treasureGlow = undefined;
        this.treasureOuterGlow = undefined;
        this.treasureRing = undefined;
        this.treasureLabel = undefined;
        this.checkpoints = [];
        this.dizzyStars = [];
        this._restarting = false;
    }
    loadLevel(index, carryRun = false) {
        const idx = Phaser.Math.Clamp(Math.floor(index), 0, LEVELS.length - 1);
        const nextTotal = carryRun ? this.totalScore + this.score : 0;
        const nextLives = carryRun ? this.playerLives : INITIAL_LIVES;
        const nextCoins = carryRun ? this.runCoins : 0;
        this.resetWorldTimeScale();
        soundManager.setBgmTempo(1.0);
        this.scene.restart({
            levelIndex: idx,
            totalScore: nextTotal,
            lives: nextLives,
            runCoins: nextCoins
        });
    }
    create() {
        this.input.addPointer(2);
        this.cameras.main.setBackgroundColor(this.level.theme.bgHex);
        this.physics.world.setBounds(0, 0, this.level.worldWidth, this.level.worldHeight + 160);
        this.physics.world.gravity.y = GRAVITY;
        this.resetWorldTimeScale();
        const skyH = this.level.worldHeight + 560;
        this.skyTile = this.add.tileSprite(-900, -280, this.level.worldWidth + 1800, skyH, 'sky_bg').setOrigin(0, 0).setScrollFactor(0.12, 0.05).setDepth(-30);
        if (this.level.theme.skyTint !== 0xffffff) {
            this.skyTile.setTint(this.level.theme.skyTint);
        }
        if (this.level.theme.skyOverlayColor !== undefined && this.level.theme.skyOverlayAlpha) {
            this.add.rectangle(this.level.worldWidth / 2, this.level.worldHeight / 2, this.level.worldWidth + 2400, skyH + 200, this.level.theme.skyOverlayColor, this.level.theme.skyOverlayAlpha).setScrollFactor(0.1, 0.05).setDepth(-26);
        }
        if (this.level.theme.atmosphere === 'spores') {
            const moonOuter = this.add.circle(680, 150, 110, 0x8cff70, 0.10).setScrollFactor(0.05, 0.03).setDepth(-24);
            const moonCore = this.add.circle(680, 150, 44, 0xd4ffc4, 0.34).setScrollFactor(0.05, 0.03).setDepth(-24);
            void moonOuter;
            void moonCore;
        } else if (this.level.theme.atmosphere === 'lake_petals') {
            const lakeMoonHalo = this.add.circle(740, 140, 128, 0xaef6ff, 0.14).setScrollFactor(0.05, 0.03).setDepth(-24);
            const lakeMoonCore = this.add.circle(740, 140, 52, 0xfff8dc, 0.84).setScrollFactor(0.05, 0.03).setDepth(-24);
            void lakeMoonHalo;
            void lakeMoonCore;
        } else if (this.level.theme.atmosphere === 'sand') {
            const sunHalo = this.add.circle(780, 145, 130, 0xffd24c, 0.22).setScrollFactor(0.05, 0.03).setDepth(-24);
            const sunCore = this.add.circle(780, 145, 58, 0xfff3b0, 0.78).setScrollFactor(0.05, 0.03).setDepth(-24);
            void sunHalo;
            void sunCore;
        } else if (this.level.theme.atmosphere === 'snow') {
            const snowHalo = this.add.circle(720, 138, 126, 0x8ee2ff, 0.16).setScrollFactor(0.05, 0.03).setDepth(-24);
            const snowCore = this.add.circle(720, 138, 46, 0xf2fbff, 0.80).setScrollFactor(0.05, 0.03).setDepth(-24);
            void snowHalo;
            void snowCore;
        } else if (this.level.theme.atmosphere === 'dust') {
            const duskHalo = this.add.circle(760, 170, 140, 0xffc266, 0.20).setScrollFactor(0.05, 0.03).setDepth(-24);
            const duskCore = this.add.circle(760, 170, 58, 0xfff0c2, 0.80).setScrollFactor(0.05, 0.03).setDepth(-24);
            void duskHalo;
            void duskCore;
        } else if (this.level.theme.atmosphere === 'gold_motes') {
            const wzHalo = this.add.circle(740, 165, 150, 0xffcc5c, 0.22).setScrollFactor(0.05, 0.03).setDepth(-24);
            const wzCore = this.add.circle(740, 165, 56, 0xfff5cc, 0.84).setScrollFactor(0.05, 0.03).setDepth(-24);
            void wzHalo;
            void wzCore;
        }
        const hillsTex = this.level.theme.hillsTexture ?? 'hills_mid';
        const hillsY = hillsTex === 'cq_skyline' ? 140 : this.level.worldHeight > 900 ? this.level.worldHeight - 760 : 70;
        this.hillsTile = this.add.tileSprite(-900, hillsY, this.level.worldWidth + 1800, 780, hillsTex).setOrigin(0, 0).setScrollFactor(0.35, 0.15).setTileScale(0.65, 0.65).setDepth(-20);
        if (this.level.theme.hillsTint !== 0xffffff) {
            this.hillsTile.setTint(this.level.theme.hillsTint);
        }
        this.buildLevelGeometry();
        this.buildMudZones();
        this.buildIceBlocks();
        this.buildIronCrates();
        this.buildThemeProps();
        this.buildMovingPlatforms();
        this.buildMilkTeas();
        this.buildCoins();
        this.buildHazards();
        this.buildTreasure();
        this.buildCharacters();
        this.buildPatrolEnemies();
        this.buildWorldPrompts();
        this.physics.add.collider(this.hero, this.platforms);
        this.physics.add.collider(this.hero, this.iceBlockGroup);
        this.physics.add.collider(this.hero, this.ironCrateGroup);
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
        this.physics.add.collider(this.boss, this.iceBlockGroup);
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
        this.keyShift = this.input.keyboard.addKey(Phaser.Input.Keyboard.KeyCodes.SHIFT);
        this.keyK = this.input.keyboard.addKey(Phaser.Input.Keyboard.KeyCodes.K);
        this.keyJ = this.input.keyboard.addKey(Phaser.Input.Keyboard.KeyCodes.J);
        this.keyC = this.input.keyboard.addKey(Phaser.Input.Keyboard.KeyCodes.C);
        this.cameras.main.setBounds(0, 0, this.level.worldWidth, this.level.worldHeight);
        this.cameras.main.startFollow(this.hero, true, 0.12, 0.11, -40, 35);
        this.hudCam = this.cameras.add(0, 0, this.scale.width, this.scale.height);
        this.hudCam.setScroll(0, 0);
        this.buildHudAndControls();
        if (this.activeSkill) {
            this.syncActiveSkillVisuals(false);
        }
        this.cameras.main.ignore(this.hudContainer);
        this.children.list.forEach((child)=>{
            if (child !== this.hudContainer) {
                this.hudCam.ignore(child);
            }
        });
        soundManager.playBgm(this.level.bgmTrack, 1.0);
        this.unsubPoints = onPointsChanged(()=>{
            this.updatePointsHud();
            if (this.screenState === 'gameover') {
                this.refreshGameOverOverlay();
            }
        });
        const onResize = ()=>this.layoutCamerasAndHud();
        this.scale.on('resize', onResize);
        this.events.once('shutdown', ()=>{
            this.scale.off('resize', onResize);
            this.resetWorldTimeScale();
            if (this.unsubPoints) {
                this.unsubPoints();
                this.unsubPoints = undefined;
            }
        });
        this.layoutCamerasAndHud();
        this.startOpeningCutscene();
        this.syncStateSnapshot();
    }
    buildLevelGeometry() {
        this.platforms = this.physics.add.staticGroup();
        const theme = this.level.theme;
        const arena = this.level.boss.arena;
        const groundTex = theme.groundTexture ?? 'grass_tile';
        const isGrass = groundTex === 'grass_tile';
        if (theme.waterColor !== undefined) {
            const waterTopY = theme.waterY ?? this.level.worldHeight - 145;
            const waterH = this.level.worldHeight + 180 - waterTopY;
            const rippleCol = theme.waterRippleColor ?? 0x9be8ff;
            const wg = this.add.graphics().setDepth(0);
            wg.fillStyle(theme.waterColor, 0.94);
            wg.fillRect(-200, waterTopY, this.level.worldWidth + 400, waterH);
            wg.fillStyle(rippleCol, 0.24);
            wg.fillRect(-200, waterTopY, this.level.worldWidth + 400, 16);
            wg.lineStyle(3, rippleCol, 0.65);
            wg.beginPath();
            wg.moveTo(-200, waterTopY + 2);
            wg.lineTo(this.level.worldWidth + 200, waterTopY + 2);
            wg.strokePath();
            wg.lineStyle(2, rippleCol, 0.42);
            wg.beginPath();
            for(let rx = 40; rx < this.level.worldWidth; rx += 130){
                const rowOffset = Math.floor(rx / 130) % 3 * 26;
                const ry = waterTopY + 22 + rowOffset;
                const rLen = 36 + rx * 7 % 34;
                wg.moveTo(rx, ry);
                wg.lineTo(rx + rLen, ry);
                wg.moveTo(rx + 46, ry + 34);
                wg.lineTo(rx + 46 + rLen * 0.72, ry + 34);
            }
            wg.strokePath();
        }
        for (const p of this.level.platforms){
            const tileScale = 0.25;
            const topPad = isGrass ? 16 : 0;
            const maxTileH = isGrass ? 224 : 256;
            const topTileH = Math.min(p.height + topPad, maxTileH);
            const visual = this.add.tileSprite(p.x, p.y - topPad, p.width, topTileH, groundTex).setOrigin(0, 0).setTileScale(tileScale, tileScale).setDepth(2);
            if (theme.groundTint !== 0xffffff) {
                visual.setTint(theme.groundTint);
            }
            const edge = this.add.graphics().setDepth(3);
            if (p.height + topPad > maxTileH) {
                edge.fillStyle(theme.earthFill, 1);
                edge.fillRect(p.x, p.y - topPad + (maxTileH - 4), p.width, p.height + topPad - (maxTileH - 4));
            }
            if (isGrass) {
                edge.lineStyle(4, theme.earthEdge, 0.85);
                edge.beginPath();
                edge.moveTo(p.x + 2, p.y + 20);
                edge.lineTo(p.x + 2, p.y + p.height);
                edge.moveTo(p.x + p.width - 2, p.y + 20);
                edge.lineTo(p.x + p.width - 2, p.y + p.height);
                edge.strokePath();
            } else {
                edge.fillStyle(theme.earthEdge, 0.92);
                edge.fillRect(p.x, p.y, p.width, 6);
                edge.lineStyle(4, theme.earthEdge, 0.92);
                edge.beginPath();
                edge.moveTo(p.x + 2, p.y + 2);
                edge.lineTo(p.x + p.width - 2, p.y + 2);
                edge.moveTo(p.x + 2, p.y + 2);
                edge.lineTo(p.x + 2, p.y + p.height);
                edge.moveTo(p.x + p.width - 2, p.y + 2);
                edge.lineTo(p.x + p.width - 2, p.y + p.height);
                if (p.height <= 90) {
                    edge.moveTo(p.x + 2, p.y + p.height - 2);
                    edge.lineTo(p.x + p.width - 2, p.y + p.height - 2);
                }
                edge.strokePath();
            }
            const collider = this.add.zone(p.x + p.width / 2, p.y + p.height / 2, p.width, p.height);
            this.physics.add.existing(collider, true);
            this.platforms.add(collider);
        }
        for (const prop of this.level.props){
            const img = this.add.image(prop.x, prop.y + 6, 'props', prop.frame).setOrigin(0.5, 1).setScale(prop.scale ?? 0.24).setFlipX(Boolean(prop.flipX)).setDepth(4);
            if (theme.propTint !== 0xffffff) {
                img.setTint(theme.propTint);
            }
        }
        for (const cp of this.level.checkpoints){
            const flagSprite = this.add.image(cp.x, cp.y + 8, 'props', 3).setOrigin(0.5, 1).setScale(0.28).setTint(0xd8d8d8).setDepth(5);
            this.checkpoints.push({
                id: cp.id,
                x: cp.x,
                y: cp.y,
                activated: false,
                flagSprite
            });
        }
        const gateTopY = arena.floorY - 360;
        const gateCenterY = arena.floorY - 160;
        this.arenaLeftGate = this.physics.add.staticImage(arena.leftWallX, gateCenterY, 'p_circle');
        this.arenaLeftGate.setVisible(false);
        this.arenaLeftGate.setSize(36, 480);
        this.arenaLeftGate.refreshBody();
        this.arenaLeftGate.body.enable = false;
        this.arenaLeftGateVisual = this.add.graphics().setDepth(8);
        this.arenaLeftGateVisual.setVisible(false);
        this.drawArenaGate(this.arenaLeftGateVisual, arena.leftWallX - 18, gateTopY, 36, 368);
        this.arenaRightWall = this.physics.add.staticImage(arena.rightWallX, gateCenterY, 'p_circle');
        this.arenaRightWall.setVisible(false);
        this.arenaRightWall.setSize(36, 520);
        this.arenaRightWall.refreshBody();
        const rightWallVisual = this.add.graphics().setDepth(8);
        this.drawArenaGate(rightWallVisual, arena.rightWallX - 16, gateTopY, 36, 368);
        if (arena.pillars && arena.pillars.length > 0) {
            for (const pDef of arena.pillars){
                const g = this.add.graphics().setDepth(6);
                this.drawStonePillar(g, pDef.x, arena.floorY, pDef.width, pDef.height, true);
                this.arenaPillars.push({
                    def: pDef,
                    visual: g
                });
            }
        }
    }
    drawArenaGate(g, x, y, w, h) {
        const theme = this.level.theme;
        g.clear();
        g.fillStyle(theme.gateFill, 1);
        g.fillRoundedRect(x, y, w, h, 8);
        g.lineStyle(4, theme.gateBorder, 1);
        g.strokeRoundedRect(x, y, w, h, 8);
        g.fillStyle(theme.gateBand, 1);
        for(let py = y + 36; py < y + h - 30; py += 72){
            g.fillRoundedRect(x - 3, py, w + 6, 16, 4);
            g.strokeRoundedRect(x - 3, py, w + 6, 16, 4);
        }
    }
    drawStonePillar(g, cx, floorY, width, height, isArenaInteractive) {
        const left = cx - width / 2;
        const top = floorY - height;
        g.clear();
        g.fillStyle(isArenaInteractive ? 0xe6b563 : 0xd6a152, 1);
        g.fillRoundedRect(left + 4, top + 16, width - 8, height - 30, 4);
        g.fillStyle(0xf7d794, 0.65);
        g.fillRect(left + 8, top + 18, Math.max(6, width * 0.2), height - 34);
        g.lineStyle(2, 0x996023, 0.7);
        const cols = 3;
        for(let i = 1; i < cols; i++){
            const fx = left + 4 + (width - 8) * i / cols;
            g.beginPath();
            g.moveTo(fx, top + 18);
            g.lineTo(fx, floorY - 16);
            g.strokePath();
        }
        g.fillStyle(isArenaInteractive ? 0xf2c879 : 0xdea95b, 1);
        g.fillRoundedRect(left - 4, top, width + 8, 18, 4);
        g.fillRoundedRect(left - 5, floorY - 16, width + 10, 18, 4);
        g.lineStyle(3, 0x5c2f0c, 1);
        g.strokeRoundedRect(left + 4, top + 16, width - 8, height - 30, 4);
        g.strokeRoundedRect(left - 4, top, width + 8, 18, 4);
        g.strokeRoundedRect(left - 5, floorY - 16, width + 10, 18, 4);
        if (isArenaInteractive) {
            g.fillStyle(0xffd24c, 0.85);
            g.fillRect(left + 5, top + height * 0.45, width - 10, 8);
            g.lineStyle(2, 0x6b350a, 0.9);
            g.strokeRect(left + 5, top + height * 0.45, width - 10, 8);
        }
    }
    buildMudZones() {
        this.mudZones = this.level.mudZones;
        if (this.mudZones.length === 0) return;
        const fill = this.level.theme.mudColor ?? 0x7532ad;
        const rim = this.level.theme.mudRimColor ?? 0xc982ff;
        for (const mz of this.mudZones){
            const h = mz.height ?? 26;
            const g = this.add.graphics().setDepth(5);
            g.fillStyle(fill, 0.64);
            g.fillRoundedRect(mz.x, mz.y - 9, mz.width, h, 8);
            g.fillStyle(rim, 0.58);
            g.fillRoundedRect(mz.x + 4, mz.y - 10, mz.width - 8, 7, 4);
            g.lineStyle(2, rim, 0.72);
            for(let bx = mz.x + 28; bx < mz.x + mz.width - 20; bx += 54){
                g.strokeCircle(bx, mz.y - 3, 5);
                g.fillStyle(0xdcb0ff, 0.45);
                g.fillCircle(bx + 22, mz.y + 3, 3.5);
            }
        }
    }
    buildIceBlocks() {
        this.iceBlockGroup = this.physics.add.staticGroup();
        const defs = this.level.iceBlocks ?? [];
        if (defs.length === 0) return;
        for (const def of defs){
            const visual = this.add.graphics().setDepth(6);
            visual.fillStyle(0x7fd8ff, 0.78);
            visual.fillRoundedRect(def.x + 1, def.y + 1, def.w - 2, def.h - 2, 6);
            visual.fillStyle(0xbdf0ff, 0.62);
            visual.fillRoundedRect(def.x + 5, def.y + 5, def.w - 10, Math.max(16, def.h * 0.38), 4);
            visual.fillStyle(0xffffff, 0.42);
            visual.fillTriangle(def.x + 6, def.y + 6, def.x + def.w * 0.45, def.y + 6, def.x + 6, def.y + def.h * 0.36);
            visual.fillTriangle(def.x + def.w * 0.52, def.y + 6, def.x + def.w * 0.84, def.y + 6, def.x + def.w * 0.16, def.y + def.h * 0.72);
            const overlay = this.add.graphics().setDepth(7);
            overlay.fillStyle(0xbdf0ff, 0.28);
            overlay.fillRoundedRect(def.x + 2, def.y + 2, def.w - 4, Math.min(22, def.h * 0.3), 4);
            overlay.lineStyle(3, 0x246b96, 0.94);
            overlay.strokeRoundedRect(def.x + 1, def.y + 1, def.w - 2, def.h - 2, 6);
            overlay.lineStyle(2, 0xe8fbff, 0.9);
            overlay.strokeRoundedRect(def.x + 4, def.y + 4, def.w - 8, def.h - 8, 4);
            overlay.lineStyle(2, 0xf0fcff, 0.82);
            overlay.beginPath();
            overlay.moveTo(def.x + def.w * 0.22, def.y + def.h * 0.16);
            overlay.lineTo(def.x + def.w * 0.48, def.y + def.h * 0.46);
            overlay.lineTo(def.x + def.w * 0.34, def.y + def.h * 0.76);
            overlay.moveTo(def.x + def.w * 0.48, def.y + def.h * 0.46);
            overlay.lineTo(def.x + def.w * 0.78, def.y + def.h * 0.58);
            overlay.strokePath();
            const collider = this.add.zone(def.x + def.w / 2, def.y + def.h / 2, def.w, def.h);
            this.physics.add.existing(collider, true);
            this.iceBlockGroup.add(collider);
            this.iceBlocks.push({
                def,
                collider,
                visual,
                overlay,
                melted: false
            });
        }
    }
    buildIronCrates() {
        this.ironCrateGroup = this.physics.add.staticGroup();
        this.ironCrates = [];
        const defs = this.level.ironCrates ?? [];
        for (const def of defs){
            const sprite = this.ironCrateGroup.create(def.x, def.y, 'p_ironcrate');
            sprite.setDepth(9);
            sprite.body.updateFromGameObject();
            this.ironCrates.push({
                def,
                sprite,
                x: def.x,
                y: def.y,
                vy: 0,
                grounded: false,
                pulling: false,
                fxTimer: 0
            });
        }
    }
    limitIronCrateStep(crate, dir, step) {
        const half = IRON_CRATE_SIZE / 2;
        const top = crate.y - half;
        const bottom = crate.y + half;
        const leadEdge = crate.x + dir * half;
        let allowed = step;
        for (const p of this.level.platforms){
            if (bottom > p.y + 2 && top < p.y + p.height - 2) {
                if (dir > 0 && p.x >= leadEdge - 0.5) {
                    allowed = Math.min(allowed, Math.max(0, p.x - leadEdge));
                } else if (dir < 0 && p.x + p.width <= leadEdge + 0.5) {
                    allowed = Math.min(allowed, Math.max(0, leadEdge - (p.x + p.width)));
                }
            }
        }
        for (const other of this.ironCrates){
            if (other === crate || Math.abs(other.y - crate.y) >= IRON_CRATE_SIZE - 2) continue;
            const free = (other.x - crate.x) * dir - IRON_CRATE_SIZE;
            if (free >= -0.5) {
                allowed = Math.min(allowed, Math.max(0, free));
            }
        }
        const supportedAt = (lx)=>this.level.platforms.some((p)=>Math.abs(p.y - bottom) <= 2 && lx >= p.x - 0.01 && lx <= p.x + p.width + 0.01);
        if (allowed > 0 && !supportedAt(leadEdge + dir * allowed)) {
            let lo = 0;
            let hi = allowed;
            for(let i = 0; i < 10; i++){
                const mid = (lo + hi) / 2;
                if (supportedAt(leadEdge + dir * mid)) lo = mid;
                else hi = mid;
            }
            allowed = lo;
        }
        return Math.max(0, allowed);
    }
    updateIronCrates(dt) {
        if (this.ironCrates.length === 0) return;
        const half = IRON_CRATE_SIZE / 2;
        const heroBody = this.hero.body;
        const canPull = this.magnetActive && (this.screenState === 'playing' || this.screenState === 'boss');
        for (const crate of this.ironCrates){
            let moved = false;
            if (!crate.grounded) {
                crate.vy = Math.min(crate.vy + GRAVITY * dt, 900);
                const prevBottom = crate.y + half;
                let newY = crate.y + crate.vy * dt;
                let landTop = Infinity;
                for (const p of this.level.platforms){
                    if (crate.x + half > p.x + 1 && crate.x - half < p.x + p.width - 1 && prevBottom <= p.y + 2 && newY + half >= p.y && p.y < landTop) {
                        landTop = p.y;
                    }
                }
                if (landTop !== Infinity) {
                    newY = landTop - half;
                    crate.vy = 0;
                    crate.grounded = true;
                    soundManager.playCrateThud();
                }
                crate.y = newY;
                moved = true;
            }
            crate.pulling = false;
            if (canPull && crate.grounded) {
                const dx = heroBody.center.x - crate.x;
                const dy = heroBody.center.y - crate.y;
                if (Math.hypot(dx, dy) <= MAGNET_CRATE_RADIUS && Math.abs(dy) <= MAGNET_CRATE_BAND_Y) {
                    const gap = Math.abs(dx) - half - heroBody.halfWidth;
                    if (gap > 0.5) {
                        const dir = Math.sign(dx);
                        const step = this.limitIronCrateStep(crate, dir, Math.min(MAGNET_CRATE_SPEED * dt, gap));
                        if (step > 0.001) {
                            crate.x += dir * step;
                            crate.pulling = true;
                            moved = true;
                        }
                    }
                }
            }
            if (moved) {
                crate.sprite.setPosition(crate.x, crate.y);
                crate.sprite.body.updateFromGameObject();
            }
            if (crate.pulling) {
                crate.sprite.setTint(0xffe9a6);
                crate.fxTimer -= dt;
                if (crate.fxTimer <= 0) {
                    crate.fxTimer = 0.09;
                    this.spawnMagnetMote(crate.x, crate.y + Phaser.Math.Between(-14, 14), this.hero.x, this.hero.y - 38, 0.26);
                    this.spawnDustBurst(crate.x - Math.sign(heroBody.center.x - crate.x) * half, crate.y + half - 4, 1, 0xd9c7a0);
                    soundManager.playMagnetPull();
                }
            } else {
                crate.sprite.clearTint();
            }
        }
    }
    spawnMagnetMote(fromX, fromY, toX, toY, durationSec) {
        const p = this.add.image(fromX, fromY, 'p_magnet_mote').setScale(Phaser.Math.FloatBetween(0.7, 1.1)).setAlpha(0.9).setDepth(14);
        this.hudCam.ignore(p);
        const t = 0.55;
        this.tweens.add({
            targets: p,
            x: fromX + (toX - fromX) * t,
            y: fromY + (toY - fromY) * t,
            scale: 0.15,
            alpha: 0,
            duration: Math.round(durationSec * 1000),
            ease: 'Sine.easeIn',
            onComplete: ()=>p.destroy()
        });
    }
    updateMagnetCoins(dt) {
        if (!this.hasMagnet) return;
        const hx = this.hero.x;
        const hy = this.hero.y - 38;
        for (const c of this.coins){
            if (c.collected || !c.sprite.active) continue;
            const dx = hx - c.x;
            const dy = hy - c.y;
            const d = Math.hypot(dx, dy);
            if (!c.flying && d <= MAGNET_COIN_RADIUS) {
                c.flying = true;
                c.trailTimer = 0;
            }
            if (c.flying && d > 0.5) {
                const step = Math.min(d, MAGNET_COIN_SPEED * dt);
                c.x += dx / d * step;
                c.y += dy / d * step;
                c.sprite.setPosition(c.x, c.y);
                c.trailTimer += dt;
                if (c.trailTimer >= 0.045) {
                    c.trailTimer = 0;
                    this.spawnMagnetMote(c.x, c.y, hx, hy, 0.18);
                }
            }
        }
    }
    buildThemeProps() {
        for (const tp of this.level.themeProps){
            const depth = tp.depth ?? 4;
            if (tp.kind === 'image') {
                const texKey = tp.texture;
                if (!texKey || !this.textures.exists(texKey)) continue;
                const imgDepth = Math.min(tp.depth ?? 4, 9);
                this.add.image(tp.x, tp.y + 2, texKey).setOrigin(0.5, 1).setScale(tp.scale ?? 1).setFlipX(Boolean(tp.flipX)).setDepth(imgDepth);
                continue;
            }
            if (tp.kind === 'vine') {
                const len = tp.height ?? 110;
                const g = this.add.graphics().setDepth(depth);
                g.lineStyle(4, 0x2a693f, 0.95);
                g.beginPath();
                g.moveTo(tp.x, tp.y);
                for(let dy = 14; dy <= len; dy += 14){
                    g.lineTo(tp.x + Math.sin(dy * 0.14) * 6, tp.y + dy);
                }
                g.strokePath();
                for(let dy = 20; dy < len - 10; dy += 24){
                    const lx = tp.x + Math.sin(dy * 0.14) * 6;
                    const side = dy / 24 % 2 === 0 ? 1 : -1;
                    g.fillStyle(0x47a85b, 0.92);
                    g.fillEllipse(lx + side * 7, tp.y + dy, 12, 6);
                }
                g.fillStyle(0x9dff4d, 0.85);
                g.fillCircle(tp.x + Math.sin(len * 0.14) * 6, tp.y + len, 4.5);
                continue;
            }
            if (tp.kind === 'pillar') {
                const h = tp.height ?? 155;
                const g = this.add.graphics().setDepth(depth);
                this.drawStonePillar(g, tp.x, tp.y, 44, h, false);
                continue;
            }
            const texKey = `prop_${tp.kind}`;
            if (!this.textures.exists(texKey)) continue;
            const img = this.add.image(tp.x, tp.y + 4, texKey).setOrigin(0.5, 1).setScale(tp.scale ?? 1).setFlipX(Boolean(tp.flipX)).setDepth(depth);
            void img;
        }
    }
    buildMovingPlatforms() {
        this.movingPlatformGroup = this.physics.add.group({
            allowGravity: false,
            immovable: true
        });
        const theme = this.level.theme;
        const groundTex = theme.groundTexture ?? 'grass_tile';
        const mpTopPad = groundTex === 'grass_tile' ? 12 : 0;
        for (const def of this.level.movingPlatforms){
            const phase = def.phase ?? 0;
            const startCx = def.x + (def.axis === 'x' ? Math.sin(phase) * def.range : 0);
            const startTopY = def.y + (def.axis === 'y' ? Math.sin(phase) * def.range : 0);
            const visual = this.add.tileSprite(startCx - def.width / 2, startTopY - mpTopPad, def.width, def.height + mpTopPad, groundTex).setOrigin(0, 0).setTileScale(0.25, 0.25).setDepth(3);
            if (theme.groundTint !== 0xffffff) {
                visual.setTint(theme.groundTint);
            }
            const trim = this.add.graphics().setDepth(4);
            trim.fillStyle(theme.earthFill, 0.95);
            trim.fillRoundedRect(-def.width / 2, def.height - 10, def.width, 12, 6);
            trim.lineStyle(3, theme.movingAccent, 0.95);
            trim.strokeRoundedRect(-def.width / 2 + 2, 2, def.width - 4, def.height - 2, 8);
            trim.fillStyle(theme.movingAccent, 0.92);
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
    buildMilkTeas() {
        for (const mt of this.level.milkTeas){
            const glow = this.add.circle(mt.x, mt.y, 30, 0xffb3c6, 0.25).setStrokeStyle(2, 0xffe4ec, 0.72).setDepth(6);
            const sprite = this.add.image(mt.x, mt.y, 'p_milktea').setOrigin(0.5).setScale(0.92).setDepth(7);
            this.milkTeas.push({
                def: mt,
                sprite,
                glow,
                collected: false
            });
        }
    }
    buildCoins() {
        for (const c of this.level.coins){
            const sprite = this.add.image(c.x, c.y, 'p_coin').setOrigin(0.5).setScale(0.76).setDepth(7);
            this.coins.push({
                def: c,
                sprite,
                phase: c.x * 0.015 + c.y * 0.008,
                collected: false,
                x: c.x,
                y: c.y,
                flying: false,
                trailTimer: 0
            });
        }
    }
    buildHazards() {
        for (const h of this.level.hazards){
            if (h.kind !== 'rock') continue;
            const r = h.radius ?? 26;
            const shadow = this.add.ellipse(h.x, h.floorY - 2, r * 2.2, 14, 0x3b1e08, 0.55).setDepth(6).setVisible(false);
            const warnRing = this.add.circle(h.x, h.floorY - 2, r * 1.15, 0xff7b29, 0.16).setStrokeStyle(3, 0xff4d29, 0.9).setScale(1, 0.4).setDepth(6).setVisible(false);
            const rock = this.add.graphics().setDepth(13).setVisible(false);
            rock.fillStyle(0x9e632b, 1);
            rock.fillCircle(0, 0, r);
            rock.fillStyle(0xc4823d, 0.85);
            rock.fillCircle(-r * 0.25, -r * 0.25, r * 0.52);
            rock.lineStyle(3.5, 0x4a260a, 1);
            rock.strokeCircle(0, 0, r);
            rock.lineStyle(2, 0x5c300f, 0.85);
            rock.beginPath();
            rock.moveTo(-r * 0.45, -r * 0.1);
            rock.lineTo(0, r * 0.18);
            rock.lineTo(r * 0.4, -r * 0.2);
            rock.strokePath();
            rock.setPosition(h.x, h.startY);
            this.fallingRocks.push({
                def: h,
                rock,
                shadow,
                warnRing,
                cycleTimer: (h.phase ?? 0) % h.interval,
                rockY: h.startY,
                falling: false,
                hasSplashed: false
            });
        }
    }
    buildTreasure() {
        const tr = this.level.treasure;
        this.treasureOuterGlow = this.add.circle(tr.x, tr.y, 78, tr.secondaryColor, 0.20).setDepth(5);
        this.treasureGlow = this.add.circle(tr.x, tr.y, 58, tr.primaryColor, 0.30).setStrokeStyle(3.5, 0xffffff, 0.82).setDepth(6);
        this.treasureRing = this.add.circle(tr.x, tr.y, 68, tr.primaryColor, 0).setStrokeStyle(2.5, 0xffffff, 0.72).setDepth(6);
        this.treasureSprite = this.add.image(tr.x, tr.y, tr.texture).setScale(tr.scale).setDepth(7);
        for(let i = 0; i < 4; i++){
            const orbiter = this.add.image(tr.x, tr.y, i % 2 === 0 ? 'p_star' : 'p_circle').setTint(i % 2 === 0 ? 0xffe97a : tr.primaryColor).setScale(i % 2 === 0 ? 0.56 : 0.42).setAlpha(0.92).setDepth(8);
            this.treasureOrbiters.push(orbiter);
        }
        this.treasureLabel = this.add.text(tr.x, tr.y - 78, tr.worldLabel, {
            fontFamily: '"PingFang SC", "Microsoft YaHei", "Noto Sans CJK SC", sans-serif',
            fontSize: '20px',
            fontStyle: 'bold',
            color: tr.subColor,
            stroke: tr.titleStroke,
            strokeThickness: 6
        }).setOrigin(0.5).setDepth(8);
        this.treasureSprite.setData('label', this.treasureLabel);
    }
    buildCharacters() {
        const tr = this.level.treasure;
        const start = this.level.heroStart;
        const gfStart = this.level.girlfriendCutsceneStart;
        const bossCfg = this.level.boss;
        this.heroAuraHalo = this.add.circle(start.x, start.y - 44, 42, tr.primaryColor, 0.20).setStrokeStyle(2.5, tr.secondaryColor, 0.62).setDepth(10).setVisible(false);
        this.heroOutlineGlow = this.add.sprite(start.x, start.y, 'hero').setOrigin(0.5, 1).setScale(HERO_SCALE * 1.14, HERO_SCALE * 1.10).setTint(tr.primaryColor).setTintMode(Phaser.TintModes.FILL).setAlpha(0.42).setDepth(11).setVisible(false);
        this.hero = this.physics.add.sprite(start.x, start.y, 'hero').setOrigin(0.5, 1).setScale(HERO_SCALE).setDepth(12);
        this.hero.setCollideWorldBounds(true);
        this.syncHeroHitbox();
        this.hero.on('animationstart', ()=>this.syncHeroHitbox());
        this.hero.on('animationupdate', ()=>this.syncHeroHitbox());
        this.girlfriend = this.add.sprite(gfStart.x, gfStart.y, 'girlfriend').setOrigin(0.5, 1).setScale(GF_SCALE).setDepth(11);
        this.boss = this.physics.add.sprite(610, start.y, bossCfg.texture).setOrigin(0.5, 1).setScale(this.bossBaseScale).setDepth(11);
        this.boss.setCollideWorldBounds(true);
        this.syncBossHitbox('normal');
        for(let i = 0; i < 3; i++){
            const star = this.add.image(0, 0, 'p_star').setScale(0.75).setDepth(15).setVisible(false);
            this.dizzyStars.push(star);
        }
    }
    buildPatrolEnemies() {
        const kind = this.level.enemyKind;
        for (const def of this.level.enemies){
            let sprite;
            let baseScale;
            if (kind === 'cone') {
                baseScale = PATROL_CONE_SCALE;
                sprite = this.physics.add.sprite(def.x, def.y, 'cone').setOrigin(0.5, 1).setScale(baseScale).setDepth(10);
                const body = sprite.body;
                body.setAllowGravity(false);
                body.setImmovable(true);
                body.setSize(480, 660, false);
                body.setOffset((757 - 480) / 2, 893 - 660 - 16);
            } else if (kind === 'chili') {
                baseScale = PATROL_CHILI_SCALE;
                sprite = this.physics.add.sprite(def.x, def.y, 'chili').setOrigin(0.5, 1).setScale(baseScale).setDepth(10);
                const body = sprite.body;
                body.setAllowGravity(false);
                body.setImmovable(true);
                body.setSize(480, 620, false);
                body.setOffset((800 - 480) / 2, 844 - 620 - 16);
            } else if (kind === 'skewer') {
                baseScale = PATROL_SKEWER_SCALE;
                sprite = this.physics.add.sprite(def.x, def.y, 'skewer').setOrigin(0.5, 1).setScale(baseScale).setDepth(10);
                const body = sprite.body;
                body.setAllowGravity(false);
                body.setImmovable(true);
                body.setSize(440, 1050, false);
                body.setOffset((627 - 440) / 2, 1535 - 1050 - 20);
            } else if (kind === 'lotuspod') {
                baseScale = PATROL_LOTUSPOD_SCALE;
                sprite = this.physics.add.sprite(def.x, def.y, 'lotuspod').setOrigin(0.5, 1).setScale(baseScale).setDepth(10);
                const body = sprite.body;
                body.setAllowGravity(false);
                body.setImmovable(true);
                body.setSize(760, 880, false);
                body.setOffset((1175 - 760) / 2, 1239 - 880 - 20);
            } else if (kind === 'tanghulu') {
                baseScale = PATROL_TANGHULU_SCALE;
                sprite = this.physics.add.sprite(def.x, def.y, 'tanghulu').setOrigin(0.5, 1).setScale(baseScale).setDepth(10);
                const body = sprite.body;
                body.setAllowGravity(false);
                body.setImmovable(true);
                body.setSize(460, 1120, false);
                body.setOffset((736 - 460) / 2, 1591 - 1120 - 20);
            } else if (kind === 'terra_soldier') {
                baseScale = PATROL_TERRA_SOLDIER_SCALE;
                sprite = this.physics.add.sprite(def.x, def.y, 'terra_soldier').setOrigin(0.5, 1).setScale(baseScale).setDepth(10);
                const body = sprite.body;
                body.setAllowGravity(false);
                body.setImmovable(true);
                body.setSize(520, 1180, false);
                body.setOffset((848 - 520) / 2, 1401 - 1180 - 20);
            } else if (kind === 'river_lantern') {
                baseScale = PATROL_RIVER_LANTERN_SCALE;
                sprite = this.physics.add.sprite(def.x, def.y, 'river_lantern').setOrigin(0.5, 1).setScale(baseScale).setDepth(10);
                const body = sprite.body;
                body.setAllowGravity(false);
                body.setImmovable(true);
                body.setSize(760, 920, false);
                body.setOffset((1239 - 760) / 2, 1290 - 920 - 20);
            } else if (kind === 'mushroom') {
                baseScale = PATROL_MUSHROOM_SCALE;
                sprite = this.physics.add.sprite(def.x, def.y, 'bounce_mushroom').setOrigin(0.5, 1).setScale(baseScale).setTint(0x9b7dff).setDepth(10);
                const body = sprite.body;
                body.setAllowGravity(false);
                body.setImmovable(true);
                body.setSize(420, 480, false);
                body.setOffset((566 - 420) / 2, 640 - 480 - 12);
            } else if (kind === 'scorpion') {
                baseScale = PATROL_SCORPION_SCALE;
                sprite = this.physics.add.sprite(def.x, def.y, 'scorpion').setOrigin(0.5, 1).setScale(baseScale).setTint(0xffc994).setDepth(10);
                const body = sprite.body;
                body.setAllowGravity(false);
                body.setImmovable(true);
                body.setSize(460, 400, false);
                body.setOffset((640 - 460) / 2, 628 - 400 - 14);
            } else {
                baseScale = PATROL_HEDGEHOG_SCALE;
                sprite = this.physics.add.sprite(def.x, def.y, 'boss_walk', 3).setOrigin(0.5, 1).setScale(baseScale).setTint(0xffdcf4).setDepth(10);
                sprite.play('boss_walk_anim');
                sprite.setFlipX(true);
                const body = sprite.body;
                body.setAllowGravity(false);
                body.setImmovable(true);
                body.setSize(230, 210, false);
                body.setOffset((512 - 230) / 2, 512 - 210 - 24);
            }
            const runtime = {
                def,
                sprite,
                baseScale,
                dir: -1,
                alive: true,
                bounceCooldown: 0,
                scored: false,
                bobPhase: Math.random() * Math.PI * 2
            };
            this.patrolEnemies.push(runtime);
            this.physics.add.overlap(this.hero, sprite, ()=>this.onHeroPatrolOverlap(runtime));
        }
    }
    getHeroBaseScale() {
        return this.isRiding ? HERO_RIDE_SCALE : HERO_SCALE;
    }
    syncHeroHitbox() {
        const body = this.hero.body;
        if (!body) return;
        const fw = this.hero.frame.width;
        const fh = this.hero.frame.height;
        const scaleRatio = HERO_SCALE / this.getHeroBaseScale();
        const bodyW = 96 * scaleRatio;
        const bodyH = 210 * scaleRatio;
        const bottomPad = 4 * scaleRatio;
        body.setSize(bodyW, bodyH, false);
        body.setOffset((fw - bodyW) / 2, fh - bodyH - bottomPad);
    }
    syncBossHitbox(mode) {
        const body = this.boss.body;
        if (!body) return;
        const fw = this.boss.frame.width;
        const fh = this.boss.frame.height;
        const kind = this.level.boss.kind;
        if (kind === 'cone') {
            const bw = Math.round((fw || 757) * 0.66);
            const bh = Math.round((fh || 893) * 0.78);
            body.setSize(bw, bh, false);
            body.setOffset(((fw || 757) - bw) / 2, (fh || 893) - bh - 12);
            return;
        }
        if (kind === 'hotpot') {
            const bw = Math.round((fw || 903) * 0.68);
            const bh = Math.round((fh || 1092) * 0.78);
            body.setSize(bw, bh, false);
            body.setOffset(((fw || 903) - bw) / 2, (fh || 1092) - bh - 12);
            return;
        }
        if (kind === 'bianlian') {
            const bw = Math.round((fw || 1125) * 0.62);
            const bh = Math.round((fh || 1779) * 0.78);
            body.setSize(bw, bh, false);
            body.setOffset(((fw || 1125) - bw) / 2, (fh || 1779) - bh - 16);
            return;
        }
        if (kind === 'lotusking') {
            const bw = Math.round((fw || 1325) * 0.64);
            const bh = Math.round((fh || 1669) * 0.78);
            body.setSize(bw, bh, false);
            body.setOffset(((fw || 1325) - bw) / 2, (fh || 1669) - bh - 16);
            return;
        }
        if (kind === 'iceking') {
            const bw = Math.round((fw || 1382) * 0.64);
            const bh = Math.round((fh || 1689) * 0.78);
            body.setSize(bw, bh, false);
            body.setOffset(((fw || 1382) - bw) / 2, (fh || 1689) - bh - 16);
            return;
        }
        if (kind === 'terra_general') {
            const bw = Math.round((fw || 1198) * 0.62);
            const bh = Math.round((fh || 1721) * 0.78);
            body.setSize(bw, bh, false);
            body.setOffset(((fw || 1198) - bw) / 2, (fh || 1721) - bh - 16);
            return;
        }
        if (kind === 'dragon') {
            const bw = Math.round((fw || 1557) * 0.80);
            const bh = Math.round((fh || 860) * 0.72);
            body.setSize(bw, bh, false);
            body.setOffset(((fw || 1557) - bw) / 2, (fh || 860) - bh - 18);
            return;
        }
        if (kind === 'witch') {
            const bw = Math.round(fw * 0.72);
            const bh = Math.round(fh * 0.86);
            body.setSize(bw, bh, false);
            body.setOffset((fw - bw) / 2, fh - bh - 6);
            return;
        }
        if (kind === 'scorpion') {
            const bw = Math.round(fw * 0.76);
            const bh = Math.round(fh * 0.74);
            body.setSize(bw, bh, false);
            body.setOffset((fw - bw) / 2, fh - bh - 8);
            return;
        }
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
        const tr = this.level.treasure;
        this.hudContainer = this.add.container(0, 0).setDepth(100);
        const statusBg = this.add.graphics();
        statusBg.fillStyle(0x3a1c08, 1);
        statusBg.fillRoundedRect(0, 0, HUD_STATUS_W, HUD_STATUS_H, 12);
        statusBg.lineStyle(2, 0xffffff, 0.9);
        statusBg.strokeRoundedRect(0, 0, HUD_STATUS_W, HUD_STATUS_H, 12);
        statusBg.setAlpha(HUD_BG_ALPHA);
        statusBg.setName('statusBg');
        this.hpText = this.add.text(10, 6, '♥ ♥ ♥', {
            fontFamily: '"PingFang SC", "Microsoft YaHei", "Noto Sans CJK SC", sans-serif',
            fontSize: '17px',
            fontStyle: 'bold',
            color: '#ff4d6d',
            stroke: '#ffffff',
            strokeThickness: 2.5
        });
        const lifeIcon = this.add.image(112, 17, 'hud_life_icon').setOrigin(0.5).setScale(0.54);
        this.livesText = this.add.text(126, 8, `×${this.playerLives}`, {
            fontFamily: '"PingFang SC", "Microsoft YaHei", "Noto Sans CJK SC", sans-serif',
            fontSize: '15px',
            fontStyle: 'bold',
            color: '#ffffff',
            stroke: '#5a2408',
            strokeThickness: 3
        });
        const hudCoinIcon = this.add.image(19, 41, 'p_coin').setOrigin(0.5).setScale(0.40);
        this.hudPointsText = this.add.text(33, 32, String(getPersistentPoints()), {
            fontFamily: '"PingFang SC", "Microsoft YaHei", "Noto Sans CJK SC", sans-serif',
            fontSize: '15px',
            fontStyle: 'bold',
            color: '#ffe066',
            stroke: '#4a2107',
            strokeThickness: 3
        });
        this.statusGroup = this.add.container(0, 0, [
            statusBg,
            this.hpText,
            lifeIcon,
            this.livesText,
            hudCoinIcon,
            this.hudPointsText
        ]);
        this.statusGroup.setName('statusGroup');
        this.levelTitleText = this.add.text(0, 12, this.level.displayTitle, {
            fontFamily: '"PingFang SC", "Microsoft YaHei", "Noto Sans CJK SC", sans-serif',
            fontSize: '14px',
            fontStyle: 'bold',
            color: '#ffe07d',
            stroke: '#3a1c08',
            strokeThickness: 2
        }).setOrigin(0.5);
        const titleW = Math.max(132, Math.ceil(this.levelTitleText.width || this.level.displayTitle.length * 14) + 20);
        this.levelTitleText.setX(titleW / 2);
        const levelTitleBg = this.add.graphics();
        levelTitleBg.fillStyle(0x3a1c08, 1);
        levelTitleBg.fillRoundedRect(0, 0, titleW, 24, 10);
        levelTitleBg.lineStyle(1.5, 0xffffff, 0.85);
        levelTitleBg.strokeRoundedRect(0, 0, titleW, 24, 10);
        levelTitleBg.setAlpha(HUD_BG_ALPHA);
        levelTitleBg.setName('levelTitleBg');
        this.levelTitleContainer = this.add.container(0, 0, [
            levelTitleBg,
            this.levelTitleText
        ]);
        this.levelTitleContainer.setName('levelTitleGroup');
        this.levelTitleContainer.setVisible(true).setAlpha(1);
        this.skillBadgeContainer = this.add.container(0, 0);
        this.skillBadgeBg = this.add.graphics();
        this.skillBadgeText = this.add.text(0, 17, tr.badgeText, {
            fontFamily: '"PingFang SC", "Microsoft YaHei", "Noto Sans CJK SC", sans-serif',
            fontSize: '13px',
            fontStyle: 'bold',
            color: '#ffffff'
        }).setOrigin(0.5);
        const badgeW = Math.max(152, Math.ceil(this.skillBadgeText.width) + 28);
        this.skillBadgeText.setX(badgeW / 2);
        this.skillBadgeBg.fillStyle(tr.badgeFill, 0.92);
        this.skillBadgeBg.fillRoundedRect(0, 0, badgeW, 34, 17);
        this.skillBadgeBg.lineStyle(2.5, tr.badgeBorder, 1);
        this.skillBadgeBg.strokeRoundedRect(0, 0, badgeW, 34, 17);
        this.skillBadgeContainer.add([
            this.skillBadgeBg,
            this.skillBadgeText
        ]);
        this.skillBadgeContainer.setVisible(false);
        this.bossBarContainer = this.add.container(0, 0).setVisible(false);
        const bossPanel = this.add.graphics();
        bossPanel.fillStyle(0x3a1438, 0.85);
        bossPanel.fillRoundedRect(-140, 0, 280, 56, 16);
        bossPanel.lineStyle(3, 0xffd166, 1);
        bossPanel.strokeRoundedRect(-140, 0, 280, 56, 16);
        const bossTitle = this.add.text(-124, 9, this.level.boss.name, {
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
        const bossHintLabel = this.add.text(0, 0, this.level.boss.weakHint, {
            fontFamily: '"PingFang SC", "Microsoft YaHei", "Noto Sans CJK SC", sans-serif',
            fontSize: '15px',
            fontStyle: 'bold',
            color: '#fff45c',
            stroke: '#4a1b00',
            strokeThickness: 4
        }).setOrigin(0.5);
        const hintW = Math.max(216, Math.ceil(bossHintLabel.width) + 30);
        const bossHintBg = this.add.graphics();
        bossHintBg.fillStyle(0x5a2200, 0.88);
        bossHintBg.fillRoundedRect(-hintW / 2, -14, hintW, 28, 14);
        bossHintBg.lineStyle(2, 0xffe066, 0.95);
        bossHintBg.strokeRoundedRect(-hintW / 2, -14, hintW, 28, 14);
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
        }, 'jump');
        const skillKind = this.activeSkill ?? this.level.treasure.skill;
        const skillBtnLabel = skillKind === 'fireball' ? '射' : skillKind === 'magnet' ? '吸' : '冲';
        const skillFillColor = skillKind === 'fireball' ? 0xff6b24 : skillKind === 'magnet' ? 0xd9483b : 0xffa62b;
        const skillShadowColor = skillKind === 'fireball' ? 0x9e2a08 : skillKind === 'magnet' ? 0x7a1c14 : 0xb55a07;
        this.touchDashBtn = this.createTouchButton(skillBtnLabel, skillFillColor, skillShadowColor, (down)=>{
            this.touchDashHeld = down;
            if (down) soundManager.unlock();
        }, 'dash');
        this.touchDashBtn.setVisible(false);
        this.touchRideBtn = this.createRideToggleButton();
        this.touchRideBtn.setVisible(false);
        this.buildLetterbox();
        this.victoryOverlay = this.buildVictoryOverlay();
        this.allClearOverlay = this.buildAllClearOverlay();
        this.gameOverOverlay = this.buildGameOverOverlay();
        this.hudContainer.add([
            this.statusGroup,
            this.levelTitleContainer,
            this.skillBadgeContainer,
            this.bossBarContainer,
            this.bossHintContainer,
            this.toastContainer,
            this.letterboxBottomContainer,
            this.touchLeftBtn,
            this.touchRightBtn,
            this.touchDashBtn,
            this.touchJumpBtn,
            this.touchRideBtn,
            this.letterboxTopContainer,
            this.muteContainer,
            this.cutsceneSkipContainer,
            this.victoryOverlay,
            this.allClearOverlay,
            this.gameOverOverlay
        ]);
    }
    buildLetterbox() {
        const tr = this.level.treasure;
        this.letterboxTopContainer = this.add.container(0, 0).setVisible(false);
        this.letterboxTopBg = this.add.graphics();
        this.treasureBannerContainer = this.add.container(0, 0).setVisible(false);
        this.treasureBannerIconBg = this.add.graphics();
        this.treasureBannerIcon = this.add.image(0, 0, tr.texture).setOrigin(0.5);
        this.treasureBannerTitle = this.add.text(0, 0, tr.bannerTitle, {
            fontFamily: '"PingFang SC", "Microsoft YaHei", "Noto Sans CJK SC", sans-serif',
            fontSize: '20px',
            fontStyle: 'bold',
            color: '#ffffff',
            stroke: tr.titleStroke,
            strokeThickness: 5
        }).setOrigin(0.5);
        this.treasureBannerDivider = this.add.text(0, 0, '｜', {
            fontFamily: '"PingFang SC", "Microsoft YaHei", "Noto Sans CJK SC", sans-serif',
            fontSize: '16px',
            fontStyle: 'bold',
            color: tr.subColor
        }).setOrigin(0.5).setVisible(false);
        this.treasureBannerSub = this.add.text(0, 0, tr.bannerSub, {
            fontFamily: '"PingFang SC", "Microsoft YaHei", "Noto Sans CJK SC", sans-serif',
            fontSize: '13px',
            fontStyle: 'bold',
            color: tr.subColor
        }).setOrigin(0.5);
        this.treasureBannerContainer.add([
            this.treasureBannerIconBg,
            this.treasureBannerIcon,
            this.treasureBannerTitle,
            this.treasureBannerDivider,
            this.treasureBannerSub
        ]);
        this.missionBannerContainer = this.add.container(0, 0).setVisible(false);
        this.missionBannerTitle = this.add.text(0, 0, this.level.missionTitle, {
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
        this.missionBannerSub = this.add.text(0, 0, this.level.missionSub, {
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
    createTouchButton(label, fillColor, shadowColor, onChange, special = 'none') {
        const container = this.add.container(0, 0);
        const r = special === 'jump' ? 38 : special === 'dash' ? 35 : 34;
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
        if (special === 'jump') {
            this.touchJumpRing = this.add.circle(0, 0, r + 6, 0x5fffe0, 0).setStrokeStyle(3, 0x7affea, 0.9);
            this.touchJumpRing.setVisible(false);
            container.add(this.touchJumpRing);
        } else if (special === 'dash') {
            this.touchDashRing = this.add.circle(0, 0, r + 6, 0xffd24c, 0).setStrokeStyle(3.5, 0xffe680, 0.95);
            this.touchDashRing.setVisible(false);
            container.add(this.touchDashRing);
        }
        const txt = this.add.text(0, 0, label, {
            fontFamily: '"PingFang SC", "Microsoft YaHei", "Noto Sans CJK SC", sans-serif',
            fontSize: special === 'jump' ? '26px' : '24px',
            fontStyle: 'bold',
            color: '#ffffff',
            stroke: '#5a2608',
            strokeThickness: 5
        }).setOrigin(0.5);
        if (special === 'dash') {
            this.touchDashLabel = txt;
        }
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
    createRideToggleButton() {
        const container = this.add.container(0, 0);
        const r = 28;
        this.touchRideRing = this.add.circle(0, 0, r + 5, 0x5ef2c0, 0).setStrokeStyle(3, 0x8dffda, 0.92);
        this.touchRideBg = this.add.graphics();
        this.touchRideIcon = this.add.image(0, 1, 'hero_ride').setOrigin(0.5).setScale(42 / 1216);
        const hit = this.add.zone(0, 0, r * 2 + 14, r * 2 + 14).setInteractive({
            useHandCursor: true
        });
        hit.on('pointerdown', ()=>{
            soundManager.unlock();
            this.toggleRiding();
        });
        container.add([
            this.touchRideRing,
            this.touchRideBg,
            this.touchRideIcon,
            hit
        ]);
        this.updateTouchRideVisual();
        return container;
    }
    updateTouchRideVisual() {
        if (!this.touchRideBg) return;
        const r = 28;
        const active = this.isRiding;
        const fillColor = active ? 0x2ec995 : 0x4b6862;
        const shadowColor = active ? 0x127858 : 0x2c3f3b;
        this.touchRideBg.clear();
        this.touchRideBg.fillStyle(shadowColor, 0.92);
        this.touchRideBg.fillCircle(0, 4, r);
        this.touchRideBg.fillStyle(fillColor, active ? 0.94 : 0.80);
        this.touchRideBg.fillCircle(0, 0, r);
        this.touchRideBg.fillStyle(0xffffff, active ? 0.28 : 0.16);
        this.touchRideBg.fillEllipse(0, -r * 0.36, r * 1.15, r * 0.48);
        this.touchRideBg.lineStyle(3, 0xffffff, active ? 0.96 : 0.72);
        this.touchRideBg.strokeCircle(0, 0, r);
        if (this.touchRideRing) {
            this.touchRideRing.setVisible(active);
        }
        if (this.touchRideIcon) {
            this.touchRideIcon.setAlpha(active ? 1 : 0.68);
        }
        if (this.touchRideBtn) {
            this.touchRideBtn.setAlpha(active ? 1 : 0.78);
        }
    }
    buildVictoryOverlay() {
        const container = this.add.container(0, 0).setVisible(false);
        const hasNext = this.levelIndex < LEVELS.length - 1;
        const nextLevel = hasNext ? LEVELS[this.levelIndex + 1] : null;
        const panel = this.add.graphics();
        panel.fillStyle(0xfff9e8, 0.96);
        panel.fillRoundedRect(-210, -138, 420, 278, 26);
        panel.lineStyle(5, 0xff8c24, 1);
        panel.strokeRoundedRect(-210, -138, 420, 278, 26);
        const title = this.add.text(0, -92, `第 ${this.level.number} 关通关！`, {
            fontFamily: '"PingFang SC", "Microsoft YaHei", "Noto Sans CJK SC", sans-serif',
            fontSize: '38px',
            fontStyle: 'bold',
            color: '#ff6f1a',
            stroke: '#5a2608',
            strokeThickness: 7
        }).setOrigin(0.5);
        const isLongExtra = Boolean(this.level.victoryExtraLine && this.level.victoryExtraLine.length > 18);
        const sub = this.add.text(0, isLongExtra ? -52 : this.level.victoryExtraLine ? -46 : -38, this.level.victorySub, {
            fontFamily: '"PingFang SC", "Microsoft YaHei", "Noto Sans CJK SC", sans-serif',
            fontSize: '16px',
            fontStyle: 'bold',
            color: '#5a2b0c'
        }).setOrigin(0.5);
        const extraLine = this.level.victoryExtraLine ? this.add.text(0, isLongExtra ? -22 : -24, this.level.victoryExtraLine, {
            fontFamily: '"PingFang SC", "Microsoft YaHei", "Noto Sans CJK SC", sans-serif',
            fontSize: isLongExtra ? '13px' : '16px',
            fontStyle: 'bold',
            color: '#d9480f',
            align: 'center',
            wordWrap: {
                width: 384
            }
        }).setOrigin(0.5) : null;
        const stats = this.add.text(0, isLongExtra ? 9 : this.level.victoryExtraLine ? 2 : -4, '', {
            fontFamily: '"PingFang SC", "Microsoft YaHei", "Noto Sans CJK SC", sans-serif',
            fontSize: '15px',
            fontStyle: 'bold',
            color: '#1b7a58'
        }).setOrigin(0.5);
        stats.setName('victoryStats');
        const primaryLabel = nextLevel ? `下一关：${nextLevel.name} ▸` : '查看通关画面 ★';
        const primaryBg = this.add.graphics();
        primaryBg.fillStyle(0x1f8f3e, 1);
        primaryBg.fillRoundedRect(-126, 30, 252, 50, 25);
        primaryBg.fillStyle(0x2ecc59, 1);
        primaryBg.fillRoundedRect(-126, 26, 252, 48, 24);
        primaryBg.lineStyle(3.5, 0xffffff, 1);
        primaryBg.strokeRoundedRect(-126, 26, 252, 48, 24);
        const primaryText = this.add.text(0, 50, primaryLabel, {
            fontFamily: '"PingFang SC", "Microsoft YaHei", "Noto Sans CJK SC", sans-serif',
            fontSize: '21px',
            fontStyle: 'bold',
            color: '#ffffff',
            stroke: '#115926',
            strokeThickness: 5
        }).setOrigin(0.5);
        const primaryHit = this.add.zone(0, 50, 258, 54).setInteractive({
            useHandCursor: true
        });
        primaryHit.on('pointerdown', ()=>{
            if (this._restarting) return;
            soundManager.playClick();
            if (hasNext) {
                this._restarting = true;
                this.loadLevel(this.levelIndex + 1, true);
            } else {
                this.showAllClearScreen();
            }
        });
        const replayBg = this.add.graphics();
        replayBg.fillStyle(0xd97706, 1);
        replayBg.fillRoundedRect(-82, 88, 164, 36, 18);
        replayBg.lineStyle(2.5, 0xffffff, 0.95);
        replayBg.strokeRoundedRect(-82, 88, 164, 36, 18);
        const replayText = this.add.text(0, 106, '重玩本关', {
            fontFamily: '"PingFang SC", "Microsoft YaHei", "Noto Sans CJK SC", sans-serif',
            fontSize: '16px',
            fontStyle: 'bold',
            color: '#ffffff'
        }).setOrigin(0.5);
        const replayHit = this.add.zone(0, 106, 170, 40).setInteractive({
            useHandCursor: true
        });
        replayHit.on('pointerdown', ()=>{
            if (this._restarting) return;
            this._restarting = true;
            soundManager.playClick();
            this.loadLevel(this.levelIndex, true);
        });
        container.add([
            panel,
            title,
            sub,
            ...extraLine ? [
                extraLine
            ] : [],
            stats,
            primaryBg,
            primaryText,
            primaryHit,
            replayBg,
            replayText,
            replayHit
        ]);
        return container;
    }
    buildAllClearOverlay() {
        const container = this.add.container(0, 0).setVisible(false);
        const backdrop = this.add.rectangle(0, 0, 1800, 1200, 0x0d1b2a, 0.52);
        const panel = this.add.graphics();
        panel.fillStyle(0xfffaf0, 0.98);
        panel.fillRoundedRect(-294, -162, 588, 324, 28);
        panel.lineStyle(6, 0xffae19, 1);
        panel.strokeRoundedRect(-294, -162, 588, 324, 28);
        const isSeasonFinale = this.level.number === 10;
        const badgeBg = this.add.graphics();
        badgeBg.fillStyle(0xff7b29, 1);
        badgeBg.fillRoundedRect(-122, -144, 244, 32, 16);
        const badgeTxt = this.add.text(0, -128, isSeasonFinale ? '★ 全 10 关 · 季终大满贯 ★' : '★ 全 10 关大满贯 ★', {
            fontFamily: '"PingFang SC", "Microsoft YaHei", "Noto Sans CJK SC", sans-serif',
            fontSize: '16px',
            fontStyle: 'bold',
            color: '#ffffff'
        }).setOrigin(0.5);
        const title = this.add.text(0, -76, isSeasonFinale ? '第一季 · 完结' : '恭喜全部通关！', {
            fontFamily: '"PingFang SC", "Microsoft YaHei", "Noto Sans CJK SC", sans-serif',
            fontSize: '42px',
            fontStyle: 'bold',
            color: '#ff6b1a',
            stroke: '#5c2608',
            strokeThickness: 8
        }).setOrigin(0.5);
        const sub = this.add.text(0, -24, isSeasonFinale ? '外卖员和奶茶妹妹在温州老街开起了小店。第二季，敬请期待！' : '超级外卖员成功拯救奶茶妹妹！', {
            fontFamily: '"PingFang SC", "Microsoft YaHei", "Noto Sans CJK SC", sans-serif',
            fontSize: isSeasonFinale ? '16px' : '18px',
            fontStyle: 'bold',
            color: '#4a2107'
        }).setOrigin(0.5);
        const clearedList = this.add.text(0, 14, '✓ 上海街头 · ✓ 重庆山城 · ✓ 成都宽窄 · ✓ 青草原野 · ✓ 蘑菇沼泽\n✓ 杭州西湖 · ✓ 沙漠遗迹 · ✓ 哈尔滨冰雪 · ✓ 西安城墙 · ✓ 温州老城', {
            fontFamily: '"PingFang SC", "Microsoft YaHei", "Noto Sans CJK SC", sans-serif',
            fontSize: '12px',
            fontStyle: 'bold',
            color: '#1b7a58',
            align: 'center',
            lineSpacing: 4
        }).setOrigin(0.5);
        const scoreTxt = this.add.text(0, 50, '', {
            fontFamily: '"PingFang SC", "Microsoft YaHei", "Noto Sans CJK SC", sans-serif',
            fontSize: '17px',
            fontStyle: 'bold',
            color: '#9c4c08'
        }).setOrigin(0.5);
        scoreTxt.setName('allClearScore');
        const titleBtnBg = this.add.graphics();
        titleBtnBg.fillStyle(0x1f8f3e, 1);
        titleBtnBg.fillRoundedRect(-170, 82, 158, 50, 25);
        titleBtnBg.fillStyle(0x2ecc59, 1);
        titleBtnBg.fillRoundedRect(-170, 78, 158, 48, 24);
        titleBtnBg.lineStyle(3, 0xffffff, 1);
        titleBtnBg.strokeRoundedRect(-170, 78, 158, 48, 24);
        const titleBtnTxt = this.add.text(-91, 102, '返回标题', {
            fontFamily: '"PingFang SC", "Microsoft YaHei", "Noto Sans CJK SC", sans-serif',
            fontSize: '21px',
            fontStyle: 'bold',
            color: '#ffffff',
            stroke: '#115926',
            strokeThickness: 4
        }).setOrigin(0.5);
        const titleBtnHit = this.add.zone(-91, 102, 164, 54).setInteractive({
            useHandCursor: true
        });
        titleBtnHit.on('pointerdown', ()=>{
            if (this._restarting) return;
            this._restarting = true;
            soundManager.playClick();
            soundManager.setBgmTempo(1.0);
            this.scene.start('TitleScene');
        });
        const againBtnBg = this.add.graphics();
        againBtnBg.fillStyle(0xc95a0b, 1);
        againBtnBg.fillRoundedRect(12, 82, 158, 50, 25);
        againBtnBg.fillStyle(0xff8424, 1);
        againBtnBg.fillRoundedRect(12, 78, 158, 48, 24);
        againBtnBg.lineStyle(3, 0xffffff, 1);
        againBtnBg.strokeRoundedRect(12, 78, 158, 48, 24);
        const againBtnTxt = this.add.text(91, 102, '再玩一遍', {
            fontFamily: '"PingFang SC", "Microsoft YaHei", "Noto Sans CJK SC", sans-serif',
            fontSize: '21px',
            fontStyle: 'bold',
            color: '#ffffff',
            stroke: '#6b2904',
            strokeThickness: 4
        }).setOrigin(0.5);
        const againBtnHit = this.add.zone(91, 102, 164, 54).setInteractive({
            useHandCursor: true
        });
        againBtnHit.on('pointerdown', ()=>{
            if (this._restarting) return;
            this._restarting = true;
            soundManager.playClick();
            this.loadLevel(0, false);
        });
        container.add([
            backdrop,
            panel,
            badgeBg,
            badgeTxt,
            title,
            sub,
            clearedList,
            scoreTxt,
            titleBtnBg,
            titleBtnTxt,
            titleBtnHit,
            againBtnBg,
            againBtnTxt,
            againBtnHit
        ]);
        return container;
    }
    buildGameOverOverlay() {
        const container = this.add.container(0, 0).setVisible(false);
        const panel = this.add.graphics();
        panel.fillStyle(0xfff9ee, 0.96);
        panel.fillRoundedRect(-220, -142, 440, 286, 26);
        panel.lineStyle(5, 0xd9483b, 1);
        panel.strokeRoundedRect(-220, -142, 440, 286, 26);
        const title = this.add.text(0, -98, '命数耗尽！', {
            fontFamily: '"PingFang SC", "Microsoft YaHei", "Noto Sans CJK SC", sans-serif',
            fontSize: '36px',
            fontStyle: 'bold',
            color: '#e03e2d',
            stroke: '#5a1808',
            strokeThickness: 7
        }).setOrigin(0.5);
        const sub = this.add.text(0, -48, '花积分从最近存档点继续，或从第 1 关重新出发', {
            fontFamily: '"PingFang SC", "Microsoft YaHei", "Noto Sans CJK SC", sans-serif',
            fontSize: '15px',
            fontStyle: 'bold',
            color: '#5a2b0c'
        }).setOrigin(0.5);
        this.gameOverStatsText = this.add.text(0, -14, '', {
            fontFamily: '"PingFang SC", "Microsoft YaHei", "Noto Sans CJK SC", sans-serif',
            fontSize: '16px',
            fontStyle: 'bold',
            color: '#9c5408'
        }).setOrigin(0.5);
        this.continueBtnBg = this.add.graphics();
        this.continueBtnText = this.add.text(0, 40, '', {
            fontFamily: '"PingFang SC", "Microsoft YaHei", "Noto Sans CJK SC", sans-serif',
            fontSize: '19px',
            fontStyle: 'bold',
            color: '#ffffff',
            stroke: '#115926',
            strokeThickness: 4
        }).setOrigin(0.5);
        this.continueBtnHit = this.add.zone(0, 40, 310, 52).setInteractive({
            useHandCursor: true
        });
        this.continueBtnHit.on('pointerdown', ()=>{
            if (this.screenState !== 'gameover' || this._restarting) return;
            if (getPersistentPoints() < CONTINUE_POINTS_COST) return;
            soundManager.playClick();
            this.continueWithPoints();
        });
        const restartBg = this.add.graphics();
        restartBg.fillStyle(0xc95a0b, 1);
        restartBg.fillRoundedRect(-115, 84, 230, 44, 22);
        restartBg.fillStyle(0xff8424, 1);
        restartBg.fillRoundedRect(-115, 80, 230, 42, 21);
        restartBg.lineStyle(3, 0xffffff, 1);
        restartBg.strokeRoundedRect(-115, 80, 230, 42, 21);
        const restartText = this.add.text(0, 101, '从头开始（积分保留）', {
            fontFamily: '"PingFang SC", "Microsoft YaHei", "Noto Sans CJK SC", sans-serif',
            fontSize: '18px',
            fontStyle: 'bold',
            color: '#ffffff',
            stroke: '#6b2904',
            strokeThickness: 4
        }).setOrigin(0.5);
        const restartHit = this.add.zone(0, 101, 236, 46).setInteractive({
            useHandCursor: true
        });
        restartHit.on('pointerdown', ()=>{
            if (this.screenState !== 'gameover' || this._restarting) return;
            soundManager.playClick();
            this.restartFromBeginning();
        });
        container.add([
            panel,
            title,
            sub,
            this.gameOverStatsText,
            this.continueBtnBg,
            this.continueBtnText,
            this.continueBtnHit,
            restartBg,
            restartText,
            restartHit
        ]);
        return container;
    }
    refreshGameOverOverlay() {
        const pts = getPersistentPoints();
        const canContinue = pts >= CONTINUE_POINTS_COST;
        const deficit = Math.max(0, CONTINUE_POINTS_COST - pts);
        this.gameOverStatsText.setText(`当前积分：${pts}   ·   本局小费：${this.runCoins} 枚`);
        this.continueBtnBg.clear();
        if (canContinue) {
            this.continueBtnBg.fillStyle(0x1f8f3e, 1);
            this.continueBtnBg.fillRoundedRect(-152, 18, 304, 50, 25);
            this.continueBtnBg.fillStyle(0x2ecc59, 1);
            this.continueBtnBg.fillRoundedRect(-152, 14, 304, 48, 24);
            this.continueBtnBg.lineStyle(3.5, 0xffffff, 1);
            this.continueBtnBg.strokeRoundedRect(-152, 14, 304, 48, 24);
            this.continueBtnText.setText(`积分续命（消耗 ${CONTINUE_POINTS_COST} 积分）`).setColor('#ffffff').setStroke('#115926', 4).setAlpha(1);
        } else {
            this.continueBtnBg.fillStyle(0x6e757d, 0.88);
            this.continueBtnBg.fillRoundedRect(-152, 14, 304, 48, 24);
            this.continueBtnBg.lineStyle(3, 0xcad0d6, 0.85);
            this.continueBtnBg.strokeRoundedRect(-152, 14, 304, 48, 24);
            this.continueBtnText.setText(`积分续命（还差 ${deficit} 积分）`).setColor('#e2e6ea').setStroke('#42474d', 3).setAlpha(0.92);
        }
    }
    showAllClearScreen() {
        this.screenState = 'allclear';
        this.victoryOverlay.setVisible(false);
        const scoreTxt = this.allClearOverlay.getByName('allClearScore');
        if (scoreTxt) {
            scoreTxt.setText(`当前总积分：${getPersistentPoints()}   ·   本局小费：${this.runCoins} 枚`);
        }
        this.allClearOverlay.setVisible(true);
        this.allClearOverlay.setAlpha(0);
        this.tweens.add({
            targets: this.allClearOverlay,
            alpha: 1,
            duration: 300
        });
        soundManager.playVictory();
        this.spawnConfettiWave();
        this.syncStateSnapshot();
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
        const statusScale = compact ? 0.93 : 1.0;
        if (this.statusGroup) {
            this.statusGroup.setPosition(leftSafe, topSafe).setScale(statusScale);
        }
        if (this.levelTitleContainer) {
            this.levelTitleContainer.setPosition(leftSafe, topSafe + (HUD_STATUS_H + 5) * statusScale).setScale(statusScale);
        }
        this.skillBadgeContainer.setPosition(leftSafe, topSafe + (HUD_STATUS_H + 6) * statusScale).setScale(statusScale);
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
        const jumpX = w - (compact ? 58 : 74);
        this.touchLeftBtn.setPosition(compact ? 54 : 68, bottomY).setScale(btnScale);
        this.touchRightBtn.setPosition(compact ? 136 : 162, bottomY).setScale(btnScale);
        this.touchJumpBtn.setPosition(jumpX, bottomY).setScale(btnScale);
        this.touchRideBtn.setPosition(jumpX, bottomY - (compact ? 74 : 88)).setScale(btnScale);
        this.touchDashBtn.setPosition(w - (compact ? 140 : 172), bottomY).setScale(btnScale);
        const vScale = Math.min(1, Math.min((w - 32) / 440, (h - 48) / 310));
        this.victoryOverlay.setPosition(w / 2, h * 0.44).setScale(vScale);
        const acScale = Math.min(1, Math.min((w - 28) / 490, (h - 36) / 350));
        this.allClearOverlay.setPosition(w / 2, h * 0.5).setScale(acScale);
        const goScale = Math.min(1, Math.min((w - 32) / 460, (h - 48) / 320));
        this.gameOverOverlay.setPosition(w / 2, h * 0.38).setScale(goScale);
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
        const statusScale = compact ? 0.93 : 1.0;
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
        const statusRightX = leftSafe + HUD_STATUS_W * statusScale + 12;
        const availW = Math.max(160, rightOfMuteX - statusRightX);
        const scale = Math.min(compact ? 0.84 : 0.96, availW / Math.max(1, this.toastWidth));
        this.toastContainer.setPosition(rightOfMuteX, topSafe + (compact ? 20 : 22)).setScale(scale);
    }
    layoutLetterbox(w, h) {
        const tr = this.level.treasure;
        const barH = Math.round(Phaser.Math.Clamp(h * LETTERBOX_HEIGHT_RATIO, LETTERBOX_MIN_HEIGHT, LETTERBOX_MAX_HEIGHT));
        this.letterboxBarHeight = barH;
        const accentColor = this.letterboxMode === 'mission' ? 0xff9f2e : tr.primaryColor;
        this.letterboxTopBg.clear();
        this.letterboxTopBg.fillStyle(0x060b10, 0.95);
        this.letterboxTopBg.fillRect(0, 0, w, barH);
        this.letterboxTopBg.fillStyle(accentColor, 0.88);
        this.letterboxTopBg.fillRect(0, barH - 2, w, 2);
        this.letterboxBottomBg.clear();
        this.letterboxBottomBg.fillStyle(0x060b10, 0.95);
        this.letterboxBottomBg.fillRect(0, 0, w, barH);
        this.letterboxBottomBg.fillStyle(tr.primaryColor, 0.82);
        this.letterboxBottomBg.fillRect(0, 0, w, 2);
        const maxContentW = Math.max(240, w - 128);
        const stacked = barH >= 54;
        const iconDim = Math.max(256, this.treasureBannerIcon.width || 256, this.treasureBannerIcon.height || 256);
        this.treasureBannerContainer.setPosition(w / 2, barH / 2);
        if (stacked) {
            const titlePx = Math.round(Phaser.Math.Clamp(barH * 0.34, 18, 24));
            const subPx = Math.round(Phaser.Math.Clamp(barH * 0.21, 12, 15));
            const iconR = Math.round(Phaser.Math.Clamp(barH * 0.33, 17, 23));
            this.treasureBannerTitle.setFontSize(`${titlePx}px`);
            this.treasureBannerSub.setFontSize(`${subPx}px`);
            this.treasureBannerDivider.setVisible(false);
            this.treasureBannerIconBg.clear();
            this.treasureBannerIconBg.fillStyle(tr.primaryColor, 0.22);
            this.treasureBannerIconBg.fillCircle(0, 0, iconR);
            this.treasureBannerIconBg.lineStyle(2, tr.badgeBorder, 0.92);
            this.treasureBannerIconBg.strokeCircle(0, 0, iconR);
            const textW = Math.max(this.treasureBannerTitle.width, this.treasureBannerSub.width);
            const iconGap = 12;
            const totalW = iconR * 2 + iconGap + textW;
            const iconX = -totalW / 2 + iconR;
            const textX = -totalW / 2 + iconR * 2 + iconGap + textW / 2;
            this.treasureBannerIconBg.setPosition(iconX, 0);
            this.treasureBannerIcon.setPosition(iconX, 0).setScale(iconR * 1.68 / iconDim);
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
            this.treasureBannerIconBg.fillStyle(tr.primaryColor, 0.22);
            this.treasureBannerIconBg.fillCircle(0, 0, iconR);
            this.treasureBannerIconBg.lineStyle(1.8, tr.badgeBorder, 0.92);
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
            this.treasureBannerIcon.setPosition(iconX, 0).setScale(iconR * 1.65 / iconDim);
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
        const start = this.level.heroStart;
        const gfStart = this.level.girlfriendCutsceneStart;
        const bossCfg = this.level.boss;
        this.screenState = 'cutscene';
        this.cutsceneTimer = 0;
        this.cutsceneStage = 0;
        this.cutsceneSkipContainer.setVisible(true);
        this.setTouchControlsVisible(false);
        this.hero.setPosition(start.x, start.y);
        this.hero.setVelocity(0, 0);
        this.hero.setTexture('hero');
        this.hero.setScale(HERO_SCALE);
        this.hero.setFlipX(false);
        this.syncHeroHitbox();
        this.girlfriend.setPosition(gfStart.x, gfStart.y);
        this.girlfriend.setTexture('girlfriend');
        this.girlfriend.setFlipX(false);
        const bossBody = this.boss.body;
        const isAerialBoss = bossCfg.kind === 'witch' || bossCfg.kind === 'dragon';
        bossBody.setAllowGravity(!isAerialBoss);
        this.boss.setPosition(630, isAerialBoss ? start.y - 36 : start.y);
        this.boss.setVelocity(0, 0);
        if (bossCfg.kind === 'hedgehog') {
            this.boss.setFlipX(true);
            this.boss.play('boss_walk_anim');
        } else {
            this.boss.stop();
            this.boss.setTexture(bossCfg.texture);
            this.boss.setFlipX(false);
        }
    }
    skipCutscene() {
        if (this.screenState !== 'cutscene') return;
        soundManager.unlock();
        this.finishOpeningCutscene();
    }
    finishOpeningCutscene() {
        const arena = this.level.boss.arena;
        const bossCfg = this.level.boss;
        this.hideSpeech();
        this.cutsceneSkipContainer.setVisible(false);
        this.screenState = 'playing';
        const scooterUnlocked = isScooterUnlocked();
        this.startedLevelRiding = scooterUnlocked;
        this.applyRidingState(scooterUnlocked, false);
        this.setTouchControlsVisible(true);
        this.girlfriend.setPosition(arena.girlfriendBalconyX, arena.girlfriendBalconyY + 2);
        this.girlfriend.stop();
        this.girlfriend.setTexture('girlfriend');
        this.girlfriend.setFlipX(false);
        const bossBody = this.boss.body;
        this.boss.stop();
        this.boss.setTexture(bossCfg.texture);
        this.boss.setOrigin(0.5, 1);
        this.boss.setScale(this.bossBaseScale);
        this.boss.setFlipX(false);
        this.boss.setRotation(0);
        this.boss.setVisible(true);
        this.boss.setAlpha(1);
        if (bossCfg.kind === 'witch' || bossCfg.kind === 'dragon') {
            bossBody.setAllowGravity(false);
            this.boss.setPosition(arena.bossSpawnX, arena.floorY - 190);
        } else {
            bossBody.setAllowGravity(true);
            this.boss.setPosition(arena.bossSpawnX, arena.floorY);
        }
        this.boss.setVelocity(0, 0);
        this.syncBossHitbox('normal');
        this.startLetterbox('mission');
        this.syncStateSnapshot();
    }
    getRideSpeedMult() {
        return getScooterTier() >= 2 ? RIDE_SPEED_MULT_FAST : RIDE_SPEED_MULT;
    }
    getActiveSkillColors() {
        const tr = this.level.treasure;
        if (this.activeSkill) {
            if (tr.skill === this.activeSkill) {
                return {
                    badgeText: tr.badgeText,
                    primaryColor: tr.primaryColor,
                    secondaryColor: tr.secondaryColor,
                    badgeFill: tr.badgeFill,
                    badgeBorder: tr.badgeBorder
                };
            }
            return SKILL_STYLE_MAP[this.activeSkill];
        }
        return {
            badgeText: tr.badgeText,
            primaryColor: tr.primaryColor,
            secondaryColor: tr.secondaryColor,
            badgeFill: tr.badgeFill,
            badgeBorder: tr.badgeBorder
        };
    }
    syncActiveSkillVisuals(fromTreasure) {
        if (!this.activeSkill) {
            this.skillBadgeContainer?.setVisible(false);
            this.heroAuraHalo?.setVisible(false);
            this.heroOutlineGlow?.setVisible(false);
            this.touchJumpRing?.setVisible(false);
            return;
        }
        const style = fromTreasure && this.level.treasure.skill === this.activeSkill ? {
            badgeText: this.level.treasure.badgeText,
            primaryColor: this.level.treasure.primaryColor,
            secondaryColor: this.level.treasure.secondaryColor,
            badgeFill: this.level.treasure.badgeFill,
            badgeBorder: this.level.treasure.badgeBorder
        } : SKILL_STYLE_MAP[this.activeSkill];
        this.skillAfterimageTint = style.primaryColor;
        if (this.skillBadgeText && this.skillBadgeBg && this.skillBadgeContainer) {
            this.skillBadgeText.setText(style.badgeText);
            const badgeW = Math.max(120, Math.ceil(this.skillBadgeText.width) + 28);
            this.skillBadgeText.setX(badgeW / 2);
            this.skillBadgeBg.clear();
            this.skillBadgeBg.fillStyle(style.badgeFill, 0.92);
            this.skillBadgeBg.fillRoundedRect(0, 0, badgeW, 34, 17);
            this.skillBadgeBg.lineStyle(2.5, style.badgeBorder, 1);
            this.skillBadgeBg.strokeRoundedRect(0, 0, badgeW, 34, 17);
            this.skillBadgeContainer.setVisible(true);
        }
        if (this.heroAuraHalo) {
            this.heroAuraHalo.setFillStyle(style.primaryColor, 0.20);
            this.heroAuraHalo.setStrokeStyle(2.5, style.secondaryColor, 0.62);
            this.heroAuraHalo.setVisible(true);
        }
        if (this.heroOutlineGlow) {
            this.heroOutlineGlow.setVisible(true);
        }
        if (this.touchJumpRing) {
            this.touchJumpRing.setVisible(this.hasDoubleJump || this.hasHighJump || this.hasGlide || this.hasStarflight);
        }
        if (this.touchDashBtn && (this.screenState === 'playing' || this.screenState === 'boss')) {
            this.touchDashBtn.setVisible(this.shouldShowSkillButton());
            this.updateTouchDashVisual();
        }
    }
    canUseScooterDash() {
        return this.isRiding && getScooterTier() >= 2 && !this.hasDash && !this.hasFireball && !this.hasMagnet;
    }
    shouldShowSkillButton() {
        if (this.activeSkill === 'dash' || this.activeSkill === 'starflight' || this.activeSkill === 'fireball' || this.activeSkill === 'magnet') {
            return true;
        }
        if (this.level.treasure.skill === 'dash' || this.level.treasure.skill === 'starflight' || this.level.treasure.skill === 'fireball' || this.level.treasure.skill === 'magnet') {
            return true;
        }
        return this.isRiding && getScooterTier() >= 2;
    }
    getSkillButtonLabel() {
        if (this.activeSkill === 'fireball') return '射';
        if (this.activeSkill === 'magnet') return '吸';
        if (this.activeSkill === 'dash' || this.activeSkill === 'starflight') return '冲';
        if (this.isRiding && getScooterTier() >= 2) return '冲';
        const levelSkill = this.level.treasure.skill;
        if (levelSkill === 'fireball') return '射';
        if (levelSkill === 'magnet') return '吸';
        return '冲';
    }
    setTouchControlsVisible(visible) {
        this.touchLeftBtn.setVisible(visible);
        this.touchRightBtn.setVisible(visible);
        this.touchJumpBtn.setVisible(visible);
        const showRide = visible && isScooterUnlocked();
        this.touchRideBtn.setVisible(showRide);
        if (showRide) {
            this.updateTouchRideVisual();
        }
        const showSkill = visible && this.shouldShowSkillButton();
        this.touchDashBtn.setVisible(showSkill);
        if (showSkill) {
            this.updateTouchDashVisual();
        }
    }
    updateTouchDashVisual() {
        if (!this.touchDashBtn) return;
        if (this.touchDashLabel && this.touchDashLabel.active) {
            this.touchDashLabel.setText(this.getSkillButtonLabel());
        }
        if (!this.touchDashBtn.visible) return;
        const isFireball = this.activeSkill === 'fireball' || !this.activeSkill && !this.canUseScooterDash() && this.level.treasure.skill === 'fireball';
        if (isFireball) {
            if (!this.hasFireball) {
                this.touchDashBtn.setAlpha(0.38);
                this.touchDashRing.setVisible(false);
                return;
            }
            const ready = this.fireballCooldownTimer <= 0;
            this.touchDashBtn.setAlpha(ready ? 1.0 : 0.52);
            this.touchDashRing.setVisible(ready);
            return;
        }
        const isMagnet = this.activeSkill === 'magnet' || !this.activeSkill && !this.canUseScooterDash() && this.level.treasure.skill === 'magnet';
        if (isMagnet) {
            if (!this.hasMagnet) {
                this.touchDashBtn.setAlpha(0.38);
                this.touchDashRing.setVisible(false);
                return;
            }
            this.touchDashBtn.setAlpha(1.0);
            this.touchDashRing.setVisible(true);
            return;
        }
        const isStarflight = this.activeSkill === 'starflight' || !this.activeSkill && !this.canUseScooterDash() && this.level.treasure.skill === 'starflight';
        if (isStarflight) {
            if (!this.hasStarflight) {
                this.touchDashBtn.setAlpha(0.38);
                this.touchDashRing.setVisible(false);
                return;
            }
            const ready = this.dashCooldownTimer <= 0 && !this.isDashing;
            this.touchDashBtn.setAlpha(ready ? 1.0 : 0.52);
            this.touchDashRing.setVisible(ready);
            return;
        }
        if (!this.hasDash && !this.canUseScooterDash()) {
            this.touchDashBtn.setAlpha(0.38);
            this.touchDashRing.setVisible(false);
            return;
        }
        const ready = this.dashCooldownTimer <= 0 && !this.isDashing;
        this.touchDashBtn.setAlpha(ready ? 1.0 : 0.52);
        this.touchDashRing.setVisible(ready);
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
        this.updateHudPresentation(rawDt);
        if (this.treasureSprite && this.treasureSprite.active) {
            const tr = this.level.treasure;
            const t = this.time.now;
            const bob = Math.sin(t * 0.004) * 11;
            const breath = 1 + Math.sin(t * 0.0055) * 0.075;
            const fy = tr.y + bob;
            this.treasureSprite.setY(fy);
            this.treasureSprite.setScale(tr.scale * breath);
            this.treasureSprite.setRotation(Math.sin(t * 0.003) * 0.065);
            if (this.treasureOuterGlow) {
                this.treasureOuterGlow.setY(fy);
                this.treasureOuterGlow.setScale(1 + Math.sin(t * 0.0045 + 0.8) * 0.16);
                this.treasureOuterGlow.setAlpha(0.14 + (Math.sin(t * 0.0045) * 0.5 + 0.5) * 0.10);
            }
            if (this.treasureGlow) {
                this.treasureGlow.setY(fy);
                this.treasureGlow.setScale(1 + Math.sin(t * 0.007) * 0.14);
            }
            if (this.treasureRing) {
                const ringPhase = t * 0.0011 % 1;
                this.treasureRing.setY(fy);
                this.treasureRing.setScale(0.85 + ringPhase * 0.65);
                this.treasureRing.setAlpha((1 - ringPhase) * 0.72);
            }
            if (this.treasureLabel) {
                this.treasureLabel.setY(fy - 78);
            }
            for(let i = 0; i < this.treasureOrbiters.length; i++){
                const orb = this.treasureOrbiters[i];
                if (!orb.active) continue;
                const angle = t * 0.0026 + i * Math.PI * 2 / this.treasureOrbiters.length;
                orb.setPosition(tr.x + Math.cos(angle) * 62, fy + Math.sin(angle) * 44);
                orb.setRotation(angle * 1.4);
            }
        }
        for (const mt of this.milkTeas){
            if (mt.collected) continue;
            const my = mt.def.y + Math.sin(this.time.now * 0.005 + mt.def.x * 0.01) * 6;
            mt.sprite.setY(my);
            mt.glow.setY(my);
        }
        this.updateCoins(rawDt);
        if (this.popupStaggerTimer > 0) {
            this.popupStaggerTimer -= rawDt;
            if (this.popupStaggerTimer <= 0) {
                this.popupStaggerTimer = 0;
                this.popupStaggerCount = 0;
            }
        }
        this.updateAtmosphere(rawDt);
        if (this.screenState === 'cutscene') {
            this.updateCutscene(rawDt);
            this.syncStateSnapshot();
            return;
        }
        if (this.screenState === 'gameover') {
            this.syncStateSnapshot();
            return;
        }
        if (this.screenState === 'victory' || this.screenState === 'allclear') {
            this.updateVictoryCelebration(rawDt);
            this.updateHeroTransformAura(rawDt);
            this.syncStateSnapshot();
            return;
        }
        if (this.hitstopTimer > 0) {
            this.hitstopTimer -= rawDt;
            this.updateHeroTransformAura(0);
            if (this.hitstopTimer <= 0) {
                this.hitstopTimer = 0;
                this.physics.world.resume();
                if (this.slowmoPending) {
                    this.slowmoPending = false;
                    this.slowmoHoldTimer = TREASURE_SLOWMO_HOLD;
                    this.slowmoRecoverTimer = TREASURE_SLOWMO_RECOVER;
                    this.applyWorldTimeScale(TREASURE_SLOWMO_SCALE);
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
        this.updateIronCrates(worldDt);
        this.updatePatrolEnemies(worldDt);
        this.updateHazards(worldDt);
        this.updateHeroTransformAura(worldDt);
        this.checkTreasurePickup();
        this.checkMilkTeaPickups();
        this.updateMagnetCoins(worldDt);
        this.checkCoinPickups();
        this.checkCheckpoints();
        this.checkBossTrigger();
        this.updateBoss(worldDt);
        this.updateSporeDrops(worldDt);
        this.updateChiliProjectiles(worldDt);
        this.updateFanProjectiles(worldDt);
        this.updatePetalProjectiles(worldDt);
        this.updateSnowballProjectiles(worldDt);
        this.updateSpearProjectiles(worldDt);
        this.updateEmberProjectiles(worldDt);
        this.updateFireballs(worldDt);
        this.syncStateSnapshot();
    }
    updateCoins(dt) {
        for (const c of this.coins){
            if (c.collected || !c.sprite.active) continue;
            c.phase += dt * 4.4;
            const spin = Math.abs(Math.cos(c.phase));
            c.sprite.setScale(0.76 * (0.24 + 0.76 * spin), 0.76);
            if (!c.flying) {
                c.sprite.setY(c.y + Math.sin(c.phase * 0.9) * 3.5);
            }
            if (spin > 0.93) {
                c.sprite.setTint(0xfffde6);
            } else {
                c.sprite.clearTint();
            }
        }
    }
    checkCoinPickups() {
        if (this.screenState !== 'playing' && this.screenState !== 'boss') return;
        const hx = this.hero.x;
        const hy = this.hero.y - 38;
        for (const c of this.coins){
            if (c.collected) continue;
            const dx = hx - c.x;
            const dy = hy - c.y;
            if (dx * dx + dy * dy <= 42 * 42) {
                c.collected = true;
                c.sprite.destroy();
                this.runCoins += 1;
                soundManager.playCoin();
                this.spawnSparkleBurst(c.x, c.y, 5, 0xffe042);
                this.awardPoints(10, 'coin');
            }
        }
    }
    awardPoints(amount, kind) {
        addPersistentPoints(amount);
        this.score += amount;
        this.updatePointsHud();
        this.spawnScorePopup(amount, kind);
        this.syncStateSnapshot();
    }
    spawnScorePopup(amount, kind) {
        if (!this.hero) return;
        const colorMap = {
            coin: {
                fill: '#ffe047',
                stroke: '#6b3800',
                size: '18px'
            },
            enemy: {
                fill: '#ffffff',
                stroke: '#1d5414',
                size: '20px'
            },
            boss: {
                fill: '#ffb833',
                stroke: '#5c1f00',
                size: '22px'
            },
            bossDefeat: {
                fill: '#ffe84d',
                stroke: '#6e1f00',
                size: '26px'
            },
            chest: {
                fill: '#fff066',
                stroke: '#6e3200',
                size: '24px'
            }
        };
        const style = colorMap[kind];
        const staggerY = this.popupStaggerCount % 3 * 20;
        this.popupStaggerCount += 1;
        this.popupStaggerTimer = 0.25;
        const px = this.hero.x + Phaser.Math.Between(-10, 10);
        const py = this.hero.y - 96 - staggerY;
        const txt = this.add.text(px, py, `+${amount}`, {
            fontFamily: '"PingFang SC", "Microsoft YaHei", "Noto Sans CJK SC", sans-serif',
            fontSize: style.size,
            fontStyle: 'bold',
            color: style.fill,
            stroke: style.stroke,
            strokeThickness: 5
        }).setOrigin(0.5).setScale(0.85).setDepth(26);
        this.hudCam.ignore(txt);
        this.tweens.add({
            targets: txt,
            y: py - 44,
            scaleX: 1.08,
            scaleY: 1.08,
            alpha: 0,
            duration: 720,
            ease: 'Cubic.easeOut',
            onComplete: ()=>txt.destroy()
        });
    }
    updateAtmosphere(dt) {
        const style = this.level.theme.atmosphere;
        if (style === 'none') return;
        this.atmosphereTimer += dt;
        const interval = style === 'mist' ? 0.42 : style === 'petals' || style === 'lake_petals' ? 0.28 : style === 'dust' ? 0.24 : style === 'gold_motes' ? 0.22 : style === 'spores' ? 0.22 : style === 'snow' ? 0.16 : 0.14;
        if (this.atmosphereTimer < interval) return;
        this.atmosphereTimer = 0;
        const cam = this.cameras.main;
        const viewX = cam.worldView.x;
        const viewY = cam.worldView.y;
        const viewW = cam.worldView.width || 960;
        const viewH = cam.worldView.height || 640;
        if (style === 'lake_petals') {
            const sx = viewX + Phaser.Math.FloatBetween(0, viewW + 60);
            const sy = viewY + Phaser.Math.FloatBetween(-20, viewH * 0.42);
            const palette = [
                0xffc4d6,
                0xffe4ec,
                0xffffff,
                0xffd1e0
            ];
            const tint = palette[Math.floor(Math.random() * palette.length)];
            const p = this.add.image(sx, sy, 'p_circle').setTint(tint).setScale(Phaser.Math.FloatBetween(0.38, 0.58), Phaser.Math.FloatBetween(0.22, 0.34)).setRotation(Phaser.Math.FloatBetween(-0.9, 0.9)).setAlpha(Phaser.Math.FloatBetween(0.56, 0.82)).setDepth(9);
            this.hudCam.ignore(p);
            this.tweens.add({
                targets: p,
                x: sx - Phaser.Math.Between(70, 160),
                y: sy + Phaser.Math.Between(140, 280),
                rotation: p.rotation + Phaser.Math.FloatBetween(-2.0, 2.0),
                alpha: 0,
                duration: Phaser.Math.Between(3000, 4600),
                ease: 'Sine.easeInOut',
                onComplete: ()=>p.destroy()
            });
        } else if (style === 'petals') {
            const sx = viewX + Phaser.Math.FloatBetween(0, viewW + 60);
            const sy = viewY + Phaser.Math.FloatBetween(-20, viewH * 0.45);
            const isPetal = Math.random() < 0.55;
            const tint = isPetal ? Math.random() < 0.55 ? 0xffb7c5 : 0xffd6e0 : Math.random() < 0.55 ? 0x5ec97e : 0x8be09e;
            const p = this.add.image(sx, sy, 'p_circle').setTint(tint).setScale(isPetal ? Phaser.Math.FloatBetween(0.38, 0.58) : Phaser.Math.FloatBetween(0.52, 0.78), isPetal ? Phaser.Math.FloatBetween(0.22, 0.34) : Phaser.Math.FloatBetween(0.16, 0.24)).setRotation(Phaser.Math.FloatBetween(-0.9, 0.9)).setAlpha(Phaser.Math.FloatBetween(0.55, 0.78)).setDepth(9);
            this.hudCam.ignore(p);
            this.tweens.add({
                targets: p,
                x: sx - Phaser.Math.Between(90, 190),
                y: sy + Phaser.Math.Between(140, 290),
                rotation: p.rotation + Phaser.Math.FloatBetween(-2.2, 2.2),
                alpha: 0,
                duration: Phaser.Math.Between(2800, 4400),
                ease: 'Sine.easeInOut',
                onComplete: ()=>p.destroy()
            });
        } else if (style === 'mist') {
            const sx = viewX + Phaser.Math.FloatBetween(-40, viewW * 0.9);
            const sy = viewY + Phaser.Math.FloatBetween(viewH * 0.12, viewH * 0.92);
            const p = this.add.image(sx, sy, 'p_circle').setTint(0xffffff).setScale(Phaser.Math.FloatBetween(0.75, 1.55), Phaser.Math.FloatBetween(0.32, 0.65)).setAlpha(0).setDepth(9);
            this.hudCam.ignore(p);
            this.tweens.add({
                targets: p,
                x: sx + Phaser.Math.Between(70, 150),
                y: sy + Phaser.Math.Between(-18, 16),
                alpha: {
                    from: Phaser.Math.FloatBetween(0.14, 0.26),
                    to: 0
                },
                duration: Phaser.Math.Between(3200, 4800),
                ease: 'Sine.easeInOut',
                onComplete: ()=>p.destroy()
            });
        } else if (style === 'spores') {
            const sx = viewX + Phaser.Math.FloatBetween(0, viewW);
            const sy = viewY + Phaser.Math.FloatBetween(viewH * 0.2, viewH);
            const tint = Math.random() < 0.72 ? 0x9dff4d : 0xc77dff;
            const p = this.add.image(sx, sy, 'p_circle').setTint(tint).setScale(Phaser.Math.FloatBetween(0.18, 0.42)).setAlpha(0).setDepth(9);
            this.hudCam.ignore(p);
            this.tweens.add({
                targets: p,
                x: sx + Phaser.Math.Between(-36, 36),
                y: sy - Phaser.Math.Between(60, 150),
                alpha: {
                    from: 0.72,
                    to: 0
                },
                duration: Phaser.Math.Between(1800, 3000),
                ease: 'Sine.easeInOut',
                onComplete: ()=>p.destroy()
            });
        } else if (style === 'sand') {
            const sx = viewX + viewW + 20;
            const sy = viewY + Phaser.Math.FloatBetween(20, viewH - 20);
            const tint = Math.random() < 0.6 ? 0xffe49e : 0xe8a848;
            const p = this.add.image(sx, sy, 'p_circle').setTint(tint).setScale(Phaser.Math.FloatBetween(0.45, 0.85), Phaser.Math.FloatBetween(0.12, 0.22)).setAlpha(Phaser.Math.FloatBetween(0.32, 0.58)).setDepth(9);
            this.hudCam.ignore(p);
            this.tweens.add({
                targets: p,
                x: sx - Phaser.Math.Between(240, 480),
                y: sy + Phaser.Math.Between(16, 65),
                alpha: 0,
                duration: Phaser.Math.Between(750, 1300),
                ease: 'Linear',
                onComplete: ()=>p.destroy()
            });
        } else if (style === 'snow') {
            const sx = viewX + Phaser.Math.FloatBetween(-20, viewW + 60);
            const sy = viewY + Phaser.Math.FloatBetween(-24, viewH * 0.35);
            const tint = Math.random() < 0.7 ? 0xffffff : 0xdcf4ff;
            const p = this.add.image(sx, sy, 'p_circle').setTint(tint).setScale(Phaser.Math.FloatBetween(0.16, 0.36)).setAlpha(Phaser.Math.FloatBetween(0.58, 0.90)).setDepth(9);
            this.hudCam.ignore(p);
            this.tweens.add({
                targets: p,
                x: sx - Phaser.Math.Between(45, 130),
                y: sy + Phaser.Math.Between(180, 360),
                alpha: 0,
                duration: Phaser.Math.Between(2600, 4200),
                ease: 'Sine.easeInOut',
                onComplete: ()=>p.destroy()
            });
        } else if (style === 'dust') {
            const sx = viewX + Phaser.Math.FloatBetween(-20, viewW + 60);
            const sy = viewY + Phaser.Math.FloatBetween(10, viewH * 0.62);
            const isLeaf = Math.random() < 0.42;
            const tint = isLeaf ? Math.random() < 0.55 ? 0xe07a32 : 0xf2b149 : Math.random() < 0.6 ? 0xffe4ad : 0xd9a86c;
            const p = this.add.image(sx, sy, 'p_circle').setTint(tint).setScale(isLeaf ? Phaser.Math.FloatBetween(0.42, 0.64) : Phaser.Math.FloatBetween(0.16, 0.32), isLeaf ? Phaser.Math.FloatBetween(0.18, 0.28) : Phaser.Math.FloatBetween(0.16, 0.32)).setRotation(Phaser.Math.FloatBetween(-0.8, 0.8)).setAlpha(Phaser.Math.FloatBetween(0.42, 0.72)).setDepth(9);
            this.hudCam.ignore(p);
            this.tweens.add({
                targets: p,
                x: sx - Phaser.Math.Between(65, 155),
                y: sy + Phaser.Math.Between(80, 210),
                rotation: p.rotation + Phaser.Math.FloatBetween(-1.8, 1.8),
                alpha: 0,
                duration: Phaser.Math.Between(2600, 4200),
                ease: 'Sine.easeInOut',
                onComplete: ()=>p.destroy()
            });
        } else if (style === 'gold_motes') {
            const sx = viewX + Phaser.Math.FloatBetween(0, viewW);
            const sy = viewY + Phaser.Math.FloatBetween(viewH * 0.15, viewH * 0.95);
            const useStar = Math.random() < 0.25;
            const palette = [
                0xffe57f,
                0xffcc4d,
                0xfff5c2,
                0xffb84d
            ];
            const tint = palette[Math.floor(Math.random() * palette.length)];
            const p = this.add.image(sx, sy, useStar ? 'p_star' : 'p_circle').setTint(tint).setScale(useStar ? Phaser.Math.FloatBetween(0.18, 0.34) : Phaser.Math.FloatBetween(0.16, 0.34)).setAlpha(0).setDepth(9);
            this.hudCam.ignore(p);
            this.tweens.add({
                targets: p,
                x: sx + Phaser.Math.Between(-42, 42),
                y: sy - Phaser.Math.Between(70, 175),
                alpha: {
                    from: Phaser.Math.FloatBetween(0.58, 0.86),
                    to: 0
                },
                duration: Phaser.Math.Between(2000, 3400),
                ease: 'Sine.easeInOut',
                onComplete: ()=>p.destroy()
            });
        }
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
                    const p = 1 - this.slowmoRecoverTimer / TREASURE_SLOWMO_RECOVER;
                    const eased = p * p * (3 - 2 * p);
                    this.applyWorldTimeScale(Phaser.Math.Linear(TREASURE_SLOWMO_SCALE, 1, eased));
                }
            }
            return;
        }
        if (this.slowmoRecoverTimer > 0) {
            this.slowmoRecoverTimer = Math.max(0, this.slowmoRecoverTimer - rawDt);
            if (this.slowmoRecoverTimer <= 0) {
                this.applyWorldTimeScale(1);
            } else {
                const p = 1 - this.slowmoRecoverTimer / TREASURE_SLOWMO_RECOVER;
                const eased = p * p * (3 - 2 * p);
                this.applyWorldTimeScale(Phaser.Math.Linear(TREASURE_SLOWMO_SCALE, 1, eased));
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
            const mpTopPad = (this.level.theme.groundTexture ?? 'grass_tile') === 'grass_tile' ? 12 : 0;
            mp.visual.setPosition(newLeft, newTopY - mpTopPad);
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
        const kind = this.level.enemyKind;
        for (const enemy of this.patrolEnemies){
            if (!enemy.alive) continue;
            if (enemy.bounceCooldown > 0) {
                enemy.bounceCooldown = Math.max(0, enemy.bounceCooldown - dt);
            }
            enemy.sprite.x += enemy.dir * enemy.def.speed * dt;
            if (enemy.sprite.x <= enemy.def.minX) {
                enemy.sprite.x = enemy.def.minX;
                enemy.dir = 1;
            } else if (enemy.sprite.x >= enemy.def.maxX) {
                enemy.sprite.x = enemy.def.maxX;
                enemy.dir = -1;
            }
            if (this.iceBlocks.length > 0) {
                for (const block of this.iceBlocks){
                    if (block.melted) continue;
                    const b = block.def;
                    if (enemy.sprite.y > b.y && enemy.sprite.y - 84 < b.y + b.h) {
                        const pad = 26;
                        if (enemy.sprite.x + pad > b.x && enemy.sprite.x - pad < b.x + b.w) {
                            if (enemy.dir > 0) {
                                enemy.sprite.x = b.x - pad;
                                enemy.dir = -1;
                            } else {
                                enemy.sprite.x = b.x + b.w + pad;
                                enemy.dir = 1;
                            }
                        }
                    }
                }
            }
            if (kind === 'cone' || kind === 'chili' || kind === 'skewer' || kind === 'lotuspod' || kind === 'tanghulu' || kind === 'terra_soldier' || kind === 'river_lantern') {
                enemy.sprite.setFlipX(enemy.dir > 0);
                enemy.bobPhase += dt * (kind === 'chili' ? 10 : kind === 'skewer' ? 9.2 : kind === 'tanghulu' ? 9.0 : kind === 'terra_soldier' ? 8.6 : kind === 'river_lantern' ? 7.8 : kind === 'lotuspod' ? 8.4 : 9.5);
                enemy.sprite.setRotation(Math.sin(enemy.bobPhase) * (kind === 'chili' ? 0.07 : kind === 'skewer' ? 0.065 : 0.06));
            } else if (kind === 'hedgehog') {
                enemy.sprite.setFlipX(enemy.dir < 0);
            } else if (kind === 'scorpion') {
                enemy.sprite.setFlipX(enemy.dir > 0);
                enemy.bobPhase += dt * 11;
                enemy.sprite.setRotation(Math.sin(enemy.bobPhase) * 0.05);
            } else if (kind === 'mushroom') {
                enemy.bobPhase += dt * 7.5;
                if (enemy.bounceCooldown <= 0) {
                    const hop = Math.abs(Math.sin(enemy.bobPhase));
                    enemy.sprite.setScale(enemy.baseScale * (1 + (0.5 - hop) * 0.08), enemy.baseScale * (0.94 + hop * 0.10));
                }
            }
        }
    }
    updateHazards(dt) {
        if (this.fallingRocks.length === 0) return;
        for (const hr of this.fallingRocks){
            const def = hr.def;
            const r = def.radius ?? 26;
            hr.cycleTimer = (hr.cycleTimer + dt) % def.interval;
            const warnStart = def.interval - def.warnDuration - 0.45;
            const fallStart = def.interval - 0.45;
            if (hr.cycleTimer >= warnStart && hr.cycleTimer < fallStart) {
                const p = (hr.cycleTimer - warnStart) / Math.max(0.05, def.warnDuration);
                hr.shadow.setVisible(true).setScale(0.55 + p * 0.65).setAlpha(0.35 + p * 0.45);
                hr.warnRing.setVisible(true).setScale(1.3 - p * 0.35, (1.3 - p * 0.35) * 0.4).setAlpha(0.45 + Math.sin(p * Math.PI * 6) * 0.35);
                hr.rock.setVisible(false);
                hr.falling = false;
                hr.hasSplashed = false;
                hr.rockY = def.startY;
            } else if (hr.cycleTimer >= fallStart) {
                const p = Phaser.Math.Clamp((hr.cycleTimer - fallStart) / 0.36, 0, 1);
                const eased = p * p;
                hr.rockY = Phaser.Math.Linear(def.startY, def.floorY - r, eased);
                hr.falling = true;
                hr.shadow.setVisible(true).setScale(1.15).setAlpha(0.75);
                hr.warnRing.setVisible(false);
                hr.rock.setVisible(true).setPosition(def.x, hr.rockY).setRotation(p * 3.5);
                if (this.screenState === 'playing') {
                    const dist = Phaser.Math.Distance.Between(this.hero.x, this.hero.y - 36, def.x, hr.rockY);
                    if (dist < r + 24) {
                        this.damageHero(this.hero.x < def.x ? -1 : 1);
                    }
                }
                if (p >= 1 && !hr.hasSplashed) {
                    hr.hasSplashed = true;
                    this.spawnDustBurst(def.x, def.floorY, 8, 0xd9a05b);
                    if (Math.abs(this.hero.x - def.x) < 420) {
                        this.cameras.main.shake(90, 0.004);
                    }
                }
            } else {
                hr.shadow.setVisible(false);
                hr.warnRing.setVisible(false);
                hr.rock.setVisible(false);
                hr.falling = false;
                hr.hasSplashed = false;
            }
        }
    }
    onHeroPatrolOverlap(enemy) {
        if (!enemy.alive || this.screenState !== 'playing' && this.screenState !== 'boss') return;
        const heroBody = this.hero.body;
        const enemyBody = enemy.sprite.body;
        if (heroBody.velocity.y >= -30 && heroBody.bottom <= enemyBody.top + enemyBody.height * 0.72) {
            if (enemy.def.bouncy && enemy.bounceCooldown > 0) return;
            this.ridingPlatform = null;
            this.endDashIfActive();
            this.endGlideIfActive();
            this.endFlightIfActive();
            if (this.hasHighBounce) {
                heroBody.setVelocityY(HIGH_BOUNCE_VEL);
                this.jumpsRemaining = 0;
                soundManager.playSpringBounce();
                vibrate(22);
                this.spawnHighBounceEffect(enemy.sprite.x, enemy.sprite.y - 36);
                const hbColor = this.getActiveSkillColors().primaryColor;
                this.skillAfterimageTint = hbColor;
                this.skillAfterimageTimer = 0.30;
                this.skillAfterimageStep = 0.045;
                this.spawnHeroAfterimage(hbColor);
                const bounceBaseScale = this.getHeroBaseScale();
                this.tweens.killTweensOf(this.hero);
                this.hero.setScale(bounceBaseScale * 1.28, bounceBaseScale * 0.72);
                this.tweens.add({
                    targets: this.hero,
                    scaleX: bounceBaseScale * 0.80,
                    scaleY: bounceBaseScale * 1.24,
                    duration: 115,
                    yoyo: true,
                    onComplete: ()=>{
                        if (this.hero?.active) this.hero.setScale(this.getHeroBaseScale());
                    }
                });
            } else {
                const isClassicHop = this.level.enemyKind === 'hedgehog' || this.level.enemyKind === 'cone' || this.level.enemyKind === 'chili' || this.level.enemyKind === 'skewer' || this.level.enemyKind === 'lotuspod' || this.level.enemyKind === 'tanghulu' || this.level.enemyKind === 'terra_soldier' || this.level.enemyKind === 'river_lantern';
                heroBody.setVelocityY(isClassicHop ? -470 : NORMAL_STOMP_VEL);
                this.jumpsRemaining = this.hasDoubleJump ? 1 : 0;
                soundManager.playEnemyStomp();
                vibrate(18);
                this.spawnSparkleBurst(enemy.sprite.x, enemy.sprite.y - 30, 10, 0xffe042);
            }
            if (!enemy.scored) {
                enemy.scored = true;
                this.awardPoints(20, 'enemy');
            }
            if (enemy.def.bouncy) {
                enemy.bounceCooldown = 0.26;
                this.tweens.killTweensOf(enemy.sprite);
                enemy.sprite.setScale(enemy.baseScale * 1.38, enemy.baseScale * 0.45);
                this.tweens.add({
                    targets: enemy.sprite,
                    scaleX: enemy.baseScale,
                    scaleY: enemy.baseScale,
                    duration: 240,
                    ease: 'Back.easeOut'
                });
            } else {
                enemy.alive = false;
                enemyBody.enable = false;
                enemy.sprite.stop();
                if (this.level.enemyKind === 'chili' || this.level.enemyKind === 'skewer' || this.level.enemyKind === 'lotuspod' || this.level.enemyKind === 'tanghulu' || this.level.enemyKind === 'terra_soldier' || this.level.enemyKind === 'river_lantern') {
                    const dizzyTex = this.level.enemyKind === 'skewer' ? 'skewer_dizzy' : this.level.enemyKind === 'terra_soldier' ? 'terra_soldier_dizzy' : this.level.enemyKind === 'river_lantern' ? 'river_lantern_dizzy' : this.level.enemyKind === 'lotuspod' ? 'lotuspod_dizzy' : this.level.enemyKind === 'tanghulu' ? 'tanghulu_dizzy' : 'chili_dizzy';
                    const dizzyScale = this.level.enemyKind === 'lotuspod' ? enemy.baseScale * 1.12 : this.level.enemyKind === 'tanghulu' ? enemy.baseScale * 1.10 : this.level.enemyKind === 'river_lantern' ? enemy.baseScale * 1.02 : enemy.baseScale;
                    enemy.sprite.setTexture(dizzyTex);
                    enemy.sprite.setRotation(0);
                    enemy.sprite.setScale(dizzyScale * 1.05, dizzyScale * 0.92);
                    this.tweens.add({
                        targets: enemy.sprite,
                        delay: 200,
                        scaleX: dizzyScale * 1.32,
                        scaleY: dizzyScale * 0.32,
                        alpha: 0,
                        duration: 180,
                        ease: 'Quad.easeOut',
                        onComplete: ()=>{
                            enemy.sprite.setVisible(false);
                        }
                    });
                } else {
                    enemy.sprite.setTint(0xffffff).setTintMode(Phaser.TintModes.FILL);
                    this.tweens.add({
                        targets: enemy.sprite,
                        scaleX: enemy.baseScale * 1.35,
                        scaleY: enemy.baseScale * 0.35,
                        alpha: 0,
                        duration: 220,
                        ease: 'Quad.easeOut',
                        onComplete: ()=>{
                            enemy.sprite.setVisible(false);
                        }
                    });
                }
            }
            return;
        }
        if (enemy.bounceCooldown > 0) return;
        this.damageHero(this.hero.x < enemy.sprite.x ? -1 : 1);
    }
    updateCutscene(dt) {
        const gfStart = this.level.girlfriendCutsceneStart;
        const bossCfg = this.level.boss;
        this.cutsceneTimer += dt;
        if (Phaser.Input.Keyboard.JustDown(this.keySpace) || Phaser.Input.Keyboard.JustDown(this.keyEnter)) {
            this.skipCutscene();
            return;
        }
        if (this.cutsceneStage === 0) {
            this.boss.setVelocityX(-230);
            if (this.boss.x <= gfStart.x + 56 || this.cutsceneTimer >= 1.1) {
                this.boss.setVelocityX(0);
                this.cutsceneStage = 1;
                this.cutsceneTimer = 0;
                this.showSpeech(this.boss.x, this.boss.y - 160, bossCfg.cutsceneLine);
                soundManager.playBossRoll();
            }
        } else if (this.cutsceneStage === 1) {
            if (this.cutsceneTimer >= 0.95) {
                this.cutsceneStage = 2;
                this.cutsceneTimer = 0;
                if (bossCfg.kind === 'hedgehog') {
                    this.boss.setFlipX(false);
                    this.boss.play('boss_walk_anim');
                } else {
                    this.boss.setFlipX(true);
                }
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
                this.showSpeech(this.hero.x + 20, this.hero.y - 110, bossCfg.heroReplyLine);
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
        let gpDash = false;
        try {
            const pads = navigator.getGamepads ? navigator.getGamepads() : [];
            const pad = pads?.[0];
            if (pad) {
                if (pad.axes[0] < -0.3 || pad.buttons[14]?.pressed) moveX = -1;
                if (pad.axes[0] > 0.3 || pad.buttons[15]?.pressed) moveX = 1;
                if (pad.buttons[0]?.pressed || pad.buttons[1]?.pressed) gpJump = true;
                if (pad.buttons[2]?.pressed || pad.buttons[3]?.pressed) gpDash = true;
            }
        } catch  {}
        const kbJump = this.cursors.up.isDown || this.keyW.isDown || this.keySpace.isDown;
        const jumpPressed = kbJump || this.touchJumpHeld || gpJump;
        const jumpJustPressed = jumpPressed && !this.prevJumpPressed;
        const jumpJustReleased = !jumpPressed && this.prevJumpPressed;
        this.prevJumpPressed = jumpPressed;
        const kbDash = this.keyShift.isDown || this.keyK.isDown;
        const dashPressed = kbDash || this.touchDashHeld || gpDash;
        const dashJustPressed = dashPressed && !this.prevDashPressed;
        this.prevDashPressed = dashPressed;
        const starDashPressed = Boolean(this.keyJ?.isDown) || this.keyShift.isDown || this.touchDashHeld || gpDash;
        const starDashJustPressed = starDashPressed && !this.prevStarDashPressed;
        this.prevStarDashPressed = starDashPressed;
        const fireballPressed = Boolean(this.keyJ?.isDown) || kbDash || this.touchDashHeld || gpDash;
        const fireballJustPressed = fireballPressed && !this.prevFireballPressed;
        this.prevFireballPressed = fireballPressed;
        const ridePressed = Boolean(this.keyC?.isDown);
        const rideJustPressed = ridePressed && !this.prevRidePressed;
        this.prevRidePressed = ridePressed;
        return {
            moveX,
            jumpPressed,
            jumpJustPressed,
            jumpJustReleased,
            dashJustPressed,
            starDashJustPressed,
            fireballJustPressed,
            skillHeld: fireballPressed,
            rideJustPressed
        };
    }
    applyRidingState(riding, withFeedback) {
        if (riding) {
            this.endGlideIfActive();
        }
        this.isRiding = riding;
        this.rideVfxTimer = 0;
        this.tweens.killTweensOf(this.hero);
        if (this.hero.anims.isPlaying) {
            this.hero.stop();
        }
        this.hero.setTexture(riding ? 'hero_ride' : 'hero');
        this.hero.setScale(this.getHeroBaseScale());
        this.syncHeroHitbox();
        this.updateTouchRideVisual();
        if (this.touchDashBtn && (this.screenState === 'playing' || this.screenState === 'boss')) {
            this.touchDashBtn.setVisible(this.shouldShowSkillButton());
            this.updateTouchDashVisual();
        }
        if (withFeedback) {
            const baseScale = this.getHeroBaseScale();
            soundManager.playClick();
            this.spawnRideToggleEffect(this.hero.x, this.hero.y - 34, riding);
            this.tweens.add({
                targets: this.hero,
                scaleX: baseScale * 1.18,
                scaleY: baseScale * 0.86,
                duration: 85,
                yoyo: true,
                onComplete: ()=>{
                    if (this.hero?.active) this.hero.setScale(this.getHeroBaseScale());
                }
            });
            if (this.touchRideBtn && this.touchRideBtn.visible) {
                const compact = this.scale.height < 460 || this.scale.width < 640;
                const btnScale = compact ? 0.86 : 1.0;
                this.tweens.killTweensOf(this.touchRideBtn);
                this.touchRideBtn.setScale(btnScale);
                this.tweens.add({
                    targets: this.touchRideBtn,
                    scaleX: btnScale * 1.16,
                    scaleY: btnScale * 1.16,
                    duration: 80,
                    yoyo: true
                });
            }
        }
        this.syncStateSnapshot();
    }
    toggleRiding() {
        if (!isScooterUnlocked()) return false;
        if (this.screenState !== 'playing' && this.screenState !== 'boss') return false;
        this.applyRidingState(!this.isRiding, true);
        return this.isRiding;
    }
    endDashIfActive() {
        if (!this.isDashing) return;
        this.isDashing = false;
        this.dashTimer = 0;
        const body = this.hero.body;
        body.setAllowGravity(true);
        const maxSpeed = MOVE_SPEED * (this.isRiding ? this.getRideSpeedMult() : 1);
        body.setVelocityX(Phaser.Math.Clamp(body.velocity.x, -maxSpeed, maxSpeed));
    }
    endGlideIfActive() {
        if (!this.isGliding) return;
        this.isGliding = false;
        this.glideVfxTimer = 0;
        if (this.hero?.active) {
            this.hero.setRotation(0);
        }
        const body = this.hero?.body;
        if (body && !this.isDashing && !this.isFlying && this.screenState !== 'gameover') {
            body.setAllowGravity(true);
        }
    }
    endFlightIfActive() {
        if (!this.isFlying) return;
        this.isFlying = false;
        this.flightVfxTimer = 0;
        if (this.hero?.active) {
            this.hero.setRotation(0);
        }
        const body = this.hero?.body;
        if (body && !this.isDashing && !this.isGliding && this.screenState !== 'gameover') {
            body.setAllowGravity(true);
        }
    }
    triggerDash(dirOverride) {
        const isStarDash = this.hasStarflight && !this.hasDash;
        if (!this.hasDash && !this.hasStarflight || this.isDashing || this.dashCooldownTimer > 0 || this.hurtLockTimer > 0) {
            return false;
        }
        const body = this.hero.body;
        const onGround = body.blocked.down || body.touching.down;
        if (isStarDash && onGround) {
            return false;
        }
        this.endGlideIfActive();
        this.endFlightIfActive();
        this.ridingPlatform = null;
        this.isDashing = true;
        this.activeDashSpeed = isStarDash ? STARFLIGHT_DASH_SPEED : DASH_SPEED;
        this.dashTimer = isStarDash ? STARFLIGHT_DASH_DURATION : DASH_DURATION;
        this.dashCooldownTimer = DASH_COOLDOWN;
        this.dashDir = dirOverride && dirOverride !== 0 ? Math.sign(dirOverride) : this.hero.flipX ? -1 : 1;
        this.hero.setFlipX(this.dashDir < 0);
        this.dashAfterimageStep = 0;
        body.setAllowGravity(false);
        body.setVelocity(this.dashDir * this.activeDashSpeed, 0);
        soundManager.playDash();
        vibrate(18);
        this.spawnDashLaunchEffect(this.hero.x, this.hero.y - 34, this.dashDir);
        this.spawnHeroAfterimage(this.getActiveSkillColors().primaryColor);
        const dashBaseScale = this.getHeroBaseScale();
        this.tweens.killTweensOf(this.hero);
        this.hero.setScale(dashBaseScale);
        this.tweens.add({
            targets: this.hero,
            scaleX: dashBaseScale * 1.24,
            scaleY: dashBaseScale * 0.84,
            duration: 95,
            yoyo: true,
            onComplete: ()=>{
                if (this.hero?.active) this.hero.setScale(this.getHeroBaseScale());
            }
        });
        this.updateTouchDashVisual();
        this.syncStateSnapshot();
        return true;
    }
    triggerScooterDash(dirOverride) {
        if (!this.isRiding || getScooterTier() < 2 || this.isDashing || this.dashCooldownTimer > 0 || this.hurtLockTimer > 0) {
            return false;
        }
        const body = this.hero.body;
        this.endGlideIfActive();
        this.endFlightIfActive();
        this.ridingPlatform = null;
        this.isDashing = true;
        this.activeDashSpeed = SCOOTER_DASH_SPEED;
        this.dashTimer = SCOOTER_DASH_DURATION;
        this.dashCooldownTimer = DASH_COOLDOWN;
        this.dashDir = dirOverride && dirOverride !== 0 ? Math.sign(dirOverride) : this.hero.flipX ? -1 : 1;
        this.hero.setFlipX(this.dashDir < 0);
        this.dashAfterimageStep = 0;
        body.setAllowGravity(false);
        body.setVelocity(this.dashDir * this.activeDashSpeed, 0);
        soundManager.playDash();
        vibrate(16);
        this.spawnDashLaunchEffect(this.hero.x, this.hero.y - 34, this.dashDir);
        this.spawnHeroAfterimage(0x7ff5cc);
        const dashBaseScale = this.getHeroBaseScale();
        this.tweens.killTweensOf(this.hero);
        this.hero.setScale(dashBaseScale);
        this.tweens.add({
            targets: this.hero,
            scaleX: dashBaseScale * 1.22,
            scaleY: dashBaseScale * 0.86,
            duration: 90,
            yoyo: true,
            onComplete: ()=>{
                if (this.hero?.active) this.hero.setScale(this.getHeroBaseScale());
            }
        });
        this.updateTouchDashVisual();
        this.syncStateSnapshot();
        return true;
    }
    triggerFireball(dirOverride) {
        if (!this.hasFireball || this.fireballCooldownTimer > 0 || this.hurtLockTimer > 0) {
            return false;
        }
        if (this.screenState !== 'playing' && this.screenState !== 'boss') {
            return false;
        }
        const dir = dirOverride && dirOverride !== 0 ? Math.sign(dirOverride) : this.hero.flipX ? -1 : 1;
        this.fireballCooldownTimer = FIREBALL_COOLDOWN;
        this.fireballsFired += 1;
        const startX = this.hero.x + dir * 28;
        const startY = this.hero.y - 44;
        const visual = this.add.image(startX, startY, 'p_fireball').setOrigin(0.5).setScale(0.95).setDepth(15);
        this.hudCam.ignore(visual);
        this.fireballs.push({
            x: startX,
            y: startY,
            vx: dir * FIREBALL_SPEED,
            dir,
            traveled: 0,
            active: true,
            visual,
            trailTimer: 0
        });
        soundManager.playFireball();
        vibrate(12);
        this.spawnDustBurst(startX, startY, 4, 0xff9e1b);
        this.updateTouchDashVisual();
        this.syncStateSnapshot();
        return true;
    }
    updateFireballs(dt) {
        if (this.fireballs.length === 0) return;
        const arena = this.level.boss.arena;
        for(let i = this.fireballs.length - 1; i >= 0; i--){
            const fb = this.fireballs[i];
            if (!fb.active) continue;
            const dx = fb.vx * dt;
            fb.x += dx;
            fb.traveled += Math.abs(dx);
            fb.visual.setPosition(fb.x, fb.y);
            fb.visual.rotation += fb.dir * 14 * dt;
            fb.trailTimer += dt;
            if (fb.trailTimer >= 0.035) {
                fb.trailTimer = 0;
                const isStar = Math.random() < 0.3;
                const tint = isStar ? 0xfff08a : Math.random() < 0.55 ? 0xff6b24 : 0xffaa2b;
                const p = this.add.image(fb.x - fb.dir * 8, fb.y + Phaser.Math.Between(-5, 5), isStar ? 'p_star' : 'p_circle').setTint(tint).setScale(isStar ? 0.30 : 0.42, isStar ? 0.30 : 0.24).setAlpha(0.86).setDepth(14);
                this.hudCam.ignore(p);
                this.tweens.add({
                    targets: p,
                    x: p.x - fb.dir * Phaser.Math.Between(14, 30),
                    y: p.y + Phaser.Math.Between(-10, 10),
                    scaleX: 0.06,
                    scaleY: 0.06,
                    alpha: 0,
                    duration: 180,
                    ease: 'Quad.easeOut',
                    onComplete: ()=>p.destroy()
                });
            }
            let hitIce = false;
            for (const block of this.iceBlocks){
                if (block.melted) continue;
                const b = block.def;
                if (fb.x + 16 >= b.x && fb.x - 16 <= b.x + b.w && fb.y + 16 >= b.y && fb.y - 16 <= b.y + b.h) {
                    this.meltIceBlock(block);
                    hitIce = true;
                    break;
                }
            }
            if (hitIce) {
                fb.visual.destroy();
                fb.active = false;
                this.fireballs.splice(i, 1);
                continue;
            }
            if (this.bossActive && this.level.boss.kind === 'iceking' && this.bossPhase === 'shield_up') {
                if (Math.abs(fb.x - this.boss.x) <= 95 && fb.y >= this.boss.y - 205 && fb.y <= this.boss.y + 10) {
                    this.onFireballHitIceKingShield(fb.x, fb.y);
                    fb.visual.destroy();
                    fb.active = false;
                    this.fireballs.splice(i, 1);
                    continue;
                }
            }
            let hitWall = false;
            for (const p of this.level.platforms){
                if (fb.x + 10 >= p.x && fb.x - 10 <= p.x + p.width && fb.y + 10 >= p.y && fb.y - 10 <= p.y + p.height) {
                    hitWall = true;
                    break;
                }
            }
            const outOfBounds = fb.x <= 0 || fb.x >= this.level.worldWidth || this.bossActive && (fb.x <= arena.leftWallX + 16 || fb.x >= arena.rightWallX - 16);
            if (hitWall || outOfBounds || fb.traveled >= FIREBALL_RANGE) {
                this.spawnDustBurst(fb.x, fb.y, 5, 0xff7b29);
                fb.visual.destroy();
                fb.active = false;
                this.fireballs.splice(i, 1);
            }
        }
    }
    clearFireballs() {
        for (const fb of this.fireballs){
            if (fb.visual && fb.visual.active) {
                fb.visual.destroy();
            }
        }
        this.fireballs = [];
    }
    meltIceBlock(block) {
        if (block.melted) return;
        block.melted = true;
        const body = block.collider.body;
        if (body) {
            body.enable = false;
        }
        block.collider.destroy();
        const cx = block.def.x + block.def.w / 2;
        const cy = block.def.y + block.def.h / 2;
        soundManager.playIceMelt();
        vibrate(18);
        this.spawnIceMeltEffect(cx, cy, block.def.w, block.def.h);
        this.tweens.add({
            targets: [
                block.visual,
                block.overlay
            ],
            alpha: 0,
            scaleY: 0.25,
            duration: 140,
            ease: 'Quad.easeOut',
            onComplete: ()=>{
                if (block.visual?.active) block.visual.destroy();
                if (block.overlay?.active) block.overlay.destroy();
            }
        });
    }
    spawnIceMeltEffect(cx, cy, w, h) {
        const ring = this.add.circle(cx, cy, Math.max(w, h) * 0.38, 0xa8e8ff, 0.36).setStrokeStyle(3.5, 0xffffff, 0.92).setDepth(16);
        this.hudCam.ignore(ring);
        this.tweens.add({
            targets: ring,
            scale: 2.1,
            alpha: 0,
            duration: 260,
            ease: 'Cubic.easeOut',
            onComplete: ()=>ring.destroy()
        });
        const palette = [
            0xffffff,
            0x9be8ff,
            0x5cc8ff,
            0xffa94d
        ];
        for(let i = 0; i < 14; i++){
            const px = cx + Phaser.Math.FloatBetween(-w * 0.42, w * 0.42);
            const py = cy + Phaser.Math.FloatBetween(-h * 0.42, h * 0.42);
            const isStar = i % 3 === 0;
            const p = this.add.image(px, py, isStar ? 'p_star' : 'p_circle').setTint(palette[i % palette.length]).setScale(Phaser.Math.FloatBetween(0.28, 0.56)).setAlpha(0.92).setDepth(16);
            this.hudCam.ignore(p);
            this.tweens.add({
                targets: p,
                x: px + Phaser.Math.Between(-56, 56),
                y: py + Phaser.Math.Between(-64, 28),
                scale: 0.06,
                alpha: 0,
                duration: Phaser.Math.Between(260, 440),
                ease: 'Cubic.easeOut',
                onComplete: ()=>p.destroy()
            });
        }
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
        if (this.dashCooldownTimer > 0) {
            this.dashCooldownTimer = Math.max(0, this.dashCooldownTimer - dt);
            if (this.dashCooldownTimer === 0) {
                this.updateTouchDashVisual();
            }
        }
        if (this.fireballCooldownTimer > 0) {
            this.fireballCooldownTimer = Math.max(0, this.fireballCooldownTimer - dt);
            if (this.fireballCooldownTimer === 0) {
                this.updateTouchDashVisual();
            }
        }
        this.inMud = false;
        if (onGround && this.mudZones.length > 0) {
            for (const mz of this.mudZones){
                if (this.hero.x >= mz.x && this.hero.x <= mz.x + mz.width && Math.abs(body.bottom - mz.y) <= 22) {
                    this.inMud = true;
                    break;
                }
            }
        }
        if (this.inMud && Math.abs(body.velocity.x) > 30) {
            this.mudBubbleTimer += dt;
            if (this.mudBubbleTimer >= 0.14) {
                this.mudBubbleTimer = 0;
                this.spawnDustBurst(this.hero.x, this.hero.y, 2, 0xc77dff);
            }
        }
        const { moveX, jumpPressed, jumpJustPressed, jumpJustReleased, dashJustPressed, starDashJustPressed, fireballJustPressed, skillHeld, rideJustPressed } = this.readMovementInput();
        const glideInputHeld = jumpPressed || this.hasGlide && Boolean(this.keyK?.isDown);
        const starflightInputHeld = jumpPressed || this.hasStarflight && Boolean(this.keyK?.isDown);
        if (rideJustPressed && isScooterUnlocked()) {
            this.toggleRiding();
        }
        if (dashJustPressed && this.hasDash) {
            this.triggerDash(moveX);
        }
        if (starDashJustPressed && this.hasStarflight) {
            const airDashed = this.triggerDash(moveX);
            if (!airDashed && this.isRiding && getScooterTier() >= 2) {
                this.triggerScooterDash(moveX);
            }
        }
        if (fireballJustPressed && this.hasFireball) {
            this.triggerFireball();
        }
        if (fireballJustPressed && this.isRiding && getScooterTier() >= 2 && !this.hasDash && !this.hasFireball && !this.hasMagnet && !this.hasStarflight) {
            this.triggerScooterDash(moveX);
        }
        this.magnetActive = this.hasMagnet && this.activeSkill === 'magnet' && skillHeld && this.hurtLockTimer <= 0 && (this.screenState === 'playing' || this.screenState === 'boss');
        if (this.magnetActive) {
            this.magnetTrailTimer += dt;
            if (this.magnetTrailTimer >= 0.14) {
                this.magnetTrailTimer = 0;
                const ang = Phaser.Math.FloatBetween(0, Math.PI * 2);
                const dist = Phaser.Math.FloatBetween(54, 96);
                this.spawnMagnetMote(this.hero.x + Math.cos(ang) * dist, this.hero.y - 38 + Math.sin(ang) * dist * 0.65, this.hero.x, this.hero.y - 38, 0.22);
            }
        } else {
            this.magnetTrailTimer = 0;
        }
        if (this.isDashing) {
            this.endGlideIfActive();
            this.endFlightIfActive();
            this.dashTimer -= dt;
            body.setAllowGravity(false);
            body.setVelocity(this.dashDir * this.activeDashSpeed, 0);
            this.dashAfterimageStep -= dt;
            if (this.dashAfterimageStep <= 0) {
                this.dashAfterimageStep = 0.036;
                this.spawnHeroAfterimage(this.getActiveSkillColors().primaryColor);
                this.spawnDustBurst(this.hero.x - this.dashDir * 16, this.hero.y - 16, 2, 0xffd24c);
            }
            if (this.dashTimer <= 0 || this.dashDir < 0 && body.blocked.left || this.dashDir > 0 && body.blocked.right) {
                this.endDashIfActive();
            }
        } else {
            if (onGround) {
                this.endGlideIfActive();
                this.endFlightIfActive();
                if (this.coyoteTimer <= 0 && body.velocity.y >= 0) {
                    const landScale = this.getHeroBaseScale();
                    this.tweens.killTweensOf(this.hero);
                    this.hero.setScale(landScale);
                    this.tweens.add({
                        targets: this.hero,
                        scaleX: landScale * 1.14,
                        scaleY: landScale * 0.88,
                        duration: 65,
                        yoyo: true,
                        onComplete: ()=>{
                            if (this.hero?.active) this.hero.setScale(this.getHeroBaseScale());
                        }
                    });
                }
                this.coyoteTimer = COYOTE_TIME;
                this.jumpsRemaining = this.hasDoubleJump ? 2 : 1;
                this.airborneDebounce = 0;
            } else {
                this.coyoteTimer = Math.max(0, this.coyoteTimer - dt);
                this.airborneDebounce += dt;
            }
            if (jumpJustPressed || this.hasStarflight && onGround && Boolean(this.keyK?.isDown) && this.hurtLockTimer <= 0) {
                this.jumpBufferTimer = JUMP_BUFFER_TIME;
            } else {
                this.jumpBufferTimer = Math.max(0, this.jumpBufferTimer - dt);
            }
            const willCoyoteJump = this.jumpBufferTimer > 0 && this.coyoteTimer > 0 && this.hurtLockTimer <= 0;
            if (this.hasStarflight && !onGround && !willCoyoteJump && this.hurtLockTimer <= 0) {
                if (starflightInputHeld) {
                    this.isFlying = true;
                    if (body.velocity.y >= -STARFLIGHT_ASCEND_SPEED) {
                        body.setAllowGravity(false);
                        body.setVelocityY(-STARFLIGHT_ASCEND_SPEED);
                    } else {
                        body.setAllowGravity(true);
                    }
                    if (this.hero.y <= STARFLIGHT_MIN_Y || body.top <= 4) {
                        if (this.hero.y < STARFLIGHT_MIN_Y) {
                            this.hero.setY(STARFLIGHT_MIN_Y);
                        }
                        if (body.velocity.y < 0) {
                            body.setVelocityY(0);
                        }
                    }
                    this.flightVfxTimer += dt;
                    if (this.flightVfxTimer >= 0.055) {
                        this.flightVfxTimer = 0;
                        this.spawnStarflightParticles();
                    }
                } else {
                    this.isFlying = false;
                    this.flightVfxTimer = 0;
                    body.setAllowGravity(true);
                    if (body.velocity.y > STARFLIGHT_FALL_SPEED) {
                        body.setVelocityY(STARFLIGHT_FALL_SPEED);
                    }
                }
            } else if (!this.hasStarflight) {
                this.endFlightIfActive();
            }
            const scooterGlideHeld = this.isRiding && getScooterTier() >= 4 && jumpPressed;
            const skillGlideHeld = this.hasGlide && !this.isRiding && glideInputHeld;
            const canGlide = (skillGlideHeld || scooterGlideHeld) && !onGround && !willCoyoteJump && this.hurtLockTimer <= 0 && body.velocity.y > 0;
            if (canGlide) {
                const wasGliding = this.isGliding;
                this.isGliding = true;
                body.setAllowGravity(false);
                const clampedVy = Math.min(GLIDE_FALL_SPEED, body.velocity.y + GRAVITY * dt);
                body.setVelocityY(clampedVy);
                if (!wasGliding) {
                    this.glideVfxTimer = 0;
                    this.spawnGlideStartEffect(this.hero.x, this.hero.y - 44);
                }
                this.glideVfxTimer += dt;
                if (this.glideVfxTimer >= 0.065) {
                    this.glideVfxTimer = 0;
                    this.spawnGlideWingParticles();
                }
            } else {
                this.endGlideIfActive();
            }
            if (this.hurtLockTimer <= 0) {
                const rideMult = this.isRiding ? this.getRideSpeedMult() : 1;
                const glideMult = this.isGliding && !this.isRiding ? GLIDE_SPEED_MULT : 1;
                const speedMult = (this.inMud ? MUD_SPEED_MULT : 1) * rideMult * glideMult;
                const targetVx = moveX * MOVE_SPEED * speedMult;
                const baseAccel = onGround ? this.inMud ? 1550 : 2600 : this.isGliding ? 2100 : 1850;
                const accel = baseAccel * rideMult;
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
            if (this.isGliding) {
                this.hero.setRotation(this.hero.flipX ? -0.16 : 0.16);
            } else if (this.isFlying) {
                this.hero.setRotation(moveX !== 0 ? moveX < 0 ? -0.12 : 0.12 : 0);
            } else if (this.hero.rotation !== 0) {
                this.hero.setRotation(0);
            }
            if (this.jumpBufferTimer > 0 && this.hurtLockTimer <= 0) {
                if (this.coyoteTimer > 0) {
                    this.endGlideIfActive();
                    this.ridingPlatform = null;
                    const baseJumpVel = this.hasHighJump ? HIGH_JUMP_VEL : JUMP_VEL;
                    const scooterJumpMult = this.isRiding && getScooterTier() >= 3 ? SCOOTER_JUMP_MULT : 1;
                    const finalJumpVel = baseJumpVel * scooterJumpMult;
                    body.setVelocityY(this.inMud ? finalJumpVel * MUD_JUMP_MULT : finalJumpVel);
                    this.coyoteTimer = 0;
                    this.jumpBufferTimer = 0;
                    this.jumpsRemaining = this.hasDoubleJump ? 1 : 0;
                    const jumpBaseScale = this.getHeroBaseScale();
                    this.tweens.killTweensOf(this.hero);
                    this.hero.setScale(jumpBaseScale);
                    if (this.hasHighJump) {
                        soundManager.playBoing();
                        vibrate(14);
                        this.spawnSpringJumpEffect(this.hero.x, this.hero.y);
                        const hjColor = this.getActiveSkillColors().primaryColor;
                        this.skillAfterimageTint = hjColor;
                        this.skillAfterimageTimer = 0.22;
                        this.skillAfterimageStep = 0.048;
                        this.spawnHeroAfterimage(hjColor);
                        this.tweens.add({
                            targets: this.hero,
                            scaleX: jumpBaseScale * 0.80,
                            scaleY: jumpBaseScale * 1.24,
                            duration: 105,
                            yoyo: true,
                            onComplete: ()=>{
                                if (this.hero?.active) this.hero.setScale(this.getHeroBaseScale());
                            }
                        });
                    } else {
                        soundManager.playJump();
                        this.spawnDustBurst(this.hero.x, this.hero.y, 6, this.inMud ? 0xc77dff : 0xfff5d6);
                        this.tweens.add({
                            targets: this.hero,
                            scaleX: jumpBaseScale * 0.86,
                            scaleY: jumpBaseScale * 1.15,
                            duration: 85,
                            yoyo: true,
                            onComplete: ()=>{
                                if (this.hero?.active) this.hero.setScale(this.getHeroBaseScale());
                            }
                        });
                    }
                } else if (this.hasDoubleJump && this.jumpsRemaining > 0) {
                    this.ridingPlatform = null;
                    body.setVelocityY(DOUBLE_JUMP_VEL);
                    this.jumpBufferTimer = 0;
                    this.jumpsRemaining = 0;
                    soundManager.playDoubleJump();
                    vibrate(14);
                    this.spawnDoubleJumpWindRing(this.hero.x, this.hero.y - 4);
                    this.skillAfterimageTint = 0x6ffff0;
                    this.spawnHeroAfterimage(0x6ffff0);
                    this.skillAfterimageTimer = 0.24;
                    this.skillAfterimageStep = 0.048;
                    const djBaseScale = this.getHeroBaseScale();
                    this.tweens.killTweensOf(this.hero);
                    this.hero.setScale(djBaseScale);
                    this.tweens.add({
                        targets: this.hero,
                        scaleX: djBaseScale * 0.82,
                        scaleY: djBaseScale * 1.20,
                        duration: 95,
                        yoyo: true,
                        onComplete: ()=>{
                            if (this.hero?.active) this.hero.setScale(this.getHeroBaseScale());
                        }
                    });
                }
            }
            if (jumpJustReleased && body.velocity.y < -220) {
                body.setVelocityY(body.velocity.y * 0.56);
            }
            if (this.hasStarflight && this.hero.y < STARFLIGHT_MIN_Y) {
                this.hero.setY(STARFLIGHT_MIN_Y);
                if (body.velocity.y < 0) {
                    body.setVelocityY(0);
                }
            }
        }
        if (this.skillAfterimageTimer > 0) {
            this.skillAfterimageTimer -= dt;
            this.skillAfterimageStep -= dt;
            if (this.skillAfterimageStep <= 0) {
                this.skillAfterimageStep = 0.048;
                this.spawnHeroAfterimage(this.skillAfterimageTint);
            }
        }
        if (this.isRiding && onGround && Math.abs(body.velocity.x) > 80 && !this.isDashing) {
            this.rideVfxTimer += dt;
            if (this.rideVfxTimer >= 0.12) {
                this.rideVfxTimer = 0;
                this.spawnRideTrail(Math.sign(body.velocity.x), Math.abs(body.velocity.x));
            }
        } else {
            this.rideVfxTimer = 0;
        }
        if (this.isRiding) {
            if (this.hero.anims.isPlaying) {
                this.hero.stop();
            }
            if (this.hero.texture.key !== 'hero_ride') {
                this.hero.setTexture('hero_ride');
                this.hero.setScale(HERO_RIDE_SCALE);
                this.syncHeroHitbox();
            }
        } else if (this.isDashing || this.isGliding || this.isFlying) {
            this.hero.play('hero_jump_air', true);
        } else if (!onGround && this.airborneDebounce > 0.04) {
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
            const speedRatio = Phaser.Math.Clamp(Math.abs(body.velocity.x) / MOVE_SPEED, 0.55, 1.35);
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
        if (this.hero.y > this.level.deathY) {
            this.handlePitFall();
        }
    }
    checkTreasurePickup() {
        if (!this.treasureSprite || !this.treasureSprite.active) return;
        const dist = Phaser.Math.Distance.Between(this.hero.x, this.hero.y - 42, this.treasureSprite.x, this.treasureSprite.y);
        if (dist < 78) {
            this.collectTreasure();
        }
    }
    collectWindFruit() {
        if (this.level.treasure.skill === 'doubleJump') {
            this.collectTreasure();
        }
    }
    collectTreasure() {
        if (this.hasTreasure) return;
        const tr = this.level.treasure;
        this.hasTreasure = true;
        const isChest = tr.skill === 'chest';
        if (!isChest) {
            this.activeSkill = tr.skill;
            this.hasDoubleJump = tr.skill === 'doubleJump';
            this.hasHighJump = tr.skill === 'highJump';
            this.hasHighBounce = tr.skill === 'highBounce';
            this.hasDash = tr.skill === 'dash';
            this.hasGlide = tr.skill === 'glide';
            this.hasFireball = tr.skill === 'fireball';
            this.hasMagnet = tr.skill === 'magnet';
            this.hasStarflight = tr.skill === 'starflight';
            this.magnetActive = false;
            this.isFlying = false;
            this.isGliding = false;
            this.jumpsRemaining = this.hasDoubleJump ? 2 : 1;
        }
        const fx = this.treasureSprite?.x ?? this.hero.x;
        const fy = this.treasureSprite?.y ?? this.hero.y - 42;
        if (this.treasureSprite) {
            const label = this.treasureSprite.getData('label');
            label?.destroy();
            this.treasureSprite.destroy();
            this.treasureSprite = undefined;
        }
        this.treasureLabel = undefined;
        if (this.treasureGlow) {
            this.treasureGlow.destroy();
            this.treasureGlow = undefined;
        }
        if (this.treasureOuterGlow) {
            this.treasureOuterGlow.destroy();
            this.treasureOuterGlow = undefined;
        }
        if (this.treasureRing) {
            this.treasureRing.destroy();
            this.treasureRing = undefined;
        }
        for (const orb of this.treasureOrbiters){
            if (orb.active) orb.destroy();
        }
        this.treasureOrbiters = [];
        this.respawnPoint = {
            x: tr.respawnX,
            y: tr.respawnY
        };
        this.hitstopTimer = TREASURE_HITSTOP;
        this.slowmoPending = true;
        this.slowmoHoldTimer = 0;
        this.slowmoRecoverTimer = 0;
        this.physics.world.pause();
        if (this.anims) {
            this.anims.globalTimeScale = 0;
        }
        this.spawnTreasurePickupEffect(fx, fy);
        this.cameras.main.flash(180, tr.flashRgb[0], tr.flashRgb[1], tr.flashRgb[2], false);
        this.cameras.main.shake(140, 0.006);
        this.hero.setTint(tr.primaryColor).setTintMode(Phaser.TintModes.FILL);
        this.time.delayedCall(140, ()=>{
            if (this.hero && this.hero.active) {
                this.hero.clearTint().setTintMode(Phaser.TintModes.MULTIPLY);
            }
        });
        soundManager.playWindFruit();
        vibrate(30);
        if (isChest) {
            this.awardPoints(CHEST_REWARD_POINTS, 'chest');
            if (this.heroHp < this.heroMaxHp) {
                this.heroHp = Math.min(this.heroMaxHp, this.heroHp + 1);
                this.updateHpHud();
                this.spawnHeartBurst(fx, fy);
            }
        } else {
            this.syncActiveSkillVisuals(true);
            this.updateHeroTransformAura(0);
            if (!this.hudTitleDone && this.levelTitleContainer) {
                this.hudTitleDone = true;
                this.levelTitleContainer.setAlpha(0).setVisible(false);
            }
        }
        this.startLetterbox('treasure');
        this.syncStateSnapshot();
    }
    updateHeroTransformAura(dt) {
        if (!this.activeSkill) {
            this.heroAuraHalo.setVisible(false);
            this.heroOutlineGlow.setVisible(false);
            return;
        }
        const tr = this.getActiveSkillColors();
        const t = this.time.now;
        const pulse = Math.sin(t * 0.008) * 0.035;
        const ready = this.activeSkill === 'doubleJump' ? this.jumpsRemaining > 0 : this.activeSkill === 'dash' ? this.dashCooldownTimer <= 0 : this.activeSkill === 'fireball' ? this.fireballCooldownTimer <= 0 : true;
        const heroAlpha = this.hero.alpha;
        if (this.heroOutlineGlow.texture.key !== this.hero.texture.key || this.heroOutlineGlow.frame.name !== this.hero.frame.name) {
            this.heroOutlineGlow.setTexture(this.hero.texture.key, this.hero.frame.name);
        }
        this.heroOutlineGlow.setVisible(true).setPosition(this.hero.x, this.hero.y + 3).setFlipX(this.hero.flipX).setRotation(this.hero.rotation).setScale(this.hero.scaleX * (1.14 + pulse), this.hero.scaleY * (1.10 + pulse)).setTint(ready ? tr.primaryColor : tr.secondaryColor).setTintMode(Phaser.TintModes.FILL).setAlpha((ready ? 0.44 + Math.sin(t * 0.01) * 0.08 : 0.24) * heroAlpha);
        this.heroAuraHalo.setVisible(true).setPosition(this.hero.x, this.hero.y - 44).setScale((ready ? 1.0 : 0.84) + Math.sin(t * 0.0065) * 0.09).setAlpha((ready ? 0.24 : 0.12) * heroAlpha);
        if (dt <= 0) return;
        const body = this.hero.body;
        const speed = Math.hypot(body.velocity.x, body.velocity.y);
        const interval = speed > 45 ? 0.052 : 0.26;
        this.heroTrailTimer += dt;
        if (this.heroTrailTimer >= interval) {
            this.heroTrailTimer = 0;
            const behindDir = this.hero.flipX ? 1 : -1;
            const px = this.hero.x + (speed > 45 ? behindDir * Phaser.Math.Between(10, 22) : Phaser.Math.Between(-24, 24));
            const py = this.hero.y - Phaser.Math.Between(14, 68);
            const useStar = Math.random() < 0.28;
            const p = this.add.image(px, py, useStar ? 'p_star' : 'p_circle').setTint(useStar ? tr.badgeBorder : tr.primaryColor).setScale(useStar ? Phaser.Math.FloatBetween(0.24, 0.42) : Phaser.Math.FloatBetween(0.22, 0.40)).setAlpha(ready ? 0.82 : 0.48).setDepth(10);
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
    checkMilkTeaPickups() {
        for (const mt of this.milkTeas){
            if (mt.collected) continue;
            const dist = Phaser.Math.Distance.Between(this.hero.x, this.hero.y - 36, mt.def.x, mt.def.y);
            if (dist < 56) {
                mt.collected = true;
                mt.sprite.destroy();
                mt.glow.destroy();
                soundManager.playMilkTea();
                this.spawnHeartBurst(mt.def.x, mt.def.y);
                if (this.heroHp < this.heroMaxHp) {
                    this.heroHp = Math.min(this.heroMaxHp, this.heroHp + 1);
                    this.updateHpHud();
                    this.showToast('喝到女朋友的奶茶！', '恢复 1 颗爱心，元气满满！', 2.2, 0xd6336c);
                } else {
                    this.showToast('喝到女朋友的奶茶！', '元气满满，继续前进！', 2.0, 0xd6336c);
                }
            }
        }
    }
    checkCheckpoints() {
        for (const cp of this.checkpoints){
            if (cp.activated) continue;
            if (Math.abs(this.hero.x - cp.x) < 64 && Math.abs(this.hero.y - cp.y) < 115) {
                cp.activated = true;
                cp.flagSprite.clearTint();
                this.respawnPoint = {
                    x: cp.x,
                    y: cp.y - 16
                };
                this.heroHp = this.heroMaxHp;
                this.updateHpHud();
                soundManager.playCheckpoint();
                this.spawnSparkleBurst(cp.x, cp.y - 70, 12, 0xffe042);
                this.showToast('存档点已激活！', '生命值已回满，安心向前冲刺吧！', 2.2, 0xd97706);
            }
        }
    }
    checkBossTrigger() {
        if (this.bossActive || this.bossPhase === 'defeated') return;
        if (this.hero.x >= this.level.boss.arena.triggerX) {
            this.startBossFight();
        }
    }
    startBossFight() {
        const bossCfg = this.level.boss;
        this.bossActive = true;
        this.screenState = 'boss';
        this.bossPhase = 'intro';
        this.bossTimer = 1.35;
        this.bossHp = this.bossMaxHp;
        this.hotpotAttackIndex = 0;
        this.hotpotJumpsLeft = 0;
        this.hotpotJumpAirborne = false;
        this.hotpotJumpCooldown = 0;
        this.hotpotAirTime = 0;
        this.hotpotSteamTimer = 0;
        this.hotpotOilShotsLeft = 0;
        this.hotpotOilCooldown = 0;
        this.clearChiliProjectiles();
        this.bianlianShotsLeft = 0;
        this.bianlianShotCooldown = 0;
        this.bianlianMoveDir = -1;
        this.clearFanProjectiles();
        this.lotusShotsLeft = 0;
        this.lotusShotCooldown = 0;
        this.lotusMoveDir = -1;
        this.clearPetalProjectiles();
        this.iceKingShotsLeft = 0;
        this.iceKingShotCooldown = 0;
        this.iceKingMoveDir = -1;
        this.iceKingShieldHits = 0;
        this.clearSnowballProjectiles();
        this.clearIceKingShield();
        this.terraShotsLeft = 0;
        this.terraShotCooldown = 0;
        this.terraMoveDir = -1;
        this.terraChargeWinding = false;
        this.terraChargeDir = -1;
        this.terraChargeElapsed = 0;
        this.clearSpearProjectiles();
        this.dragonShotsLeft = 0;
        this.dragonShotCooldown = 0;
        this.dragonMoveDir = -1;
        this.dragonSwoopWinding = false;
        this.dragonSwoopDir = -1;
        this.dragonSwoopElapsed = 0;
        this.clearEmberProjectiles();
        this.arenaLeftGate.body.enable = true;
        this.arenaLeftGateVisual.setVisible(true);
        this.bossBarContainer.setVisible(true);
        this.redrawBossBar();
        this.respawnPoint = {
            x: this.level.preBossRespawn.x,
            y: this.level.preBossRespawn.y
        };
        soundManager.setBgmTempo(1.12);
        soundManager.playBossRoll();
        this.showSpeech(this.boss.x - 10, this.boss.y - 165, bossCfg.introLine);
        this.showToast(bossCfg.toastTitle, bossCfg.toastSub, 3.6, 0x7b2cbf);
        this.syncStateSnapshot();
    }
    updateBoss(dt) {
        if (!this.bossActive || this.bossPhase === 'waiting' || this.bossPhase === 'defeated') {
            return;
        }
        const kind = this.level.boss.kind;
        if (kind === 'hotpot') {
            this.updateHotpotBoss(dt);
        } else if (kind === 'bianlian') {
            this.updateBianlianBoss(dt);
        } else if (kind === 'lotusking') {
            this.updateLotusKingBoss(dt);
        } else if (kind === 'iceking') {
            this.updateIceKingBoss(dt);
        } else if (kind === 'terra_general') {
            this.updateTerraGeneralBoss(dt);
        } else if (kind === 'dragon') {
            this.updateDragonBoss(dt);
        } else if (kind === 'witch') {
            this.updateWitchBoss(dt);
        } else if (kind === 'scorpion') {
            this.updateScorpionBoss(dt);
        } else {
            this.updateHedgehogBoss(dt);
        }
    }
    updateHotpotBoss(dt) {
        const arena = this.level.boss.arena;
        const body = this.boss.body;
        this.bossTimer -= dt;
        if (this.bossPhase === 'intro') {
            body.setVelocityX(0);
            if (this.bossTimer <= 0) {
                this.hideSpeech();
                this.enterHotpotTelegraph();
            }
        } else if (this.bossPhase === 'telegraph') {
            body.setVelocityX(0);
            this.bossDir = this.hero.x < this.boss.x ? -1 : 1;
            this.boss.setFlipX(this.bossDir > 0);
            this.bossExclamation.setPosition(this.boss.x, this.boss.y - 188).setVisible(true);
            this.boss.setRotation(Math.sin(this.time.now * 0.065) * 0.12);
            const pulse = 1 + Math.sin(this.time.now * 0.045) * 0.05;
            this.boss.setScale(this.bossBaseScale * (2 - pulse), this.bossBaseScale * pulse);
            this.hotpotSteamTimer -= dt;
            if (this.hotpotSteamTimer <= 0) {
                this.hotpotSteamTimer = 0.13;
                this.spawnHotpotSteam(this.boss.x, this.boss.y - 155, 0xffffff);
            }
            if (this.bossTimer <= 0) {
                this.bossExclamation.setVisible(false);
                this.boss.setRotation(0);
                this.boss.setScale(this.bossBaseScale);
                const useJumpSlam = this.hotpotAttackIndex % 2 === 0;
                this.hotpotAttackIndex += 1;
                if (useJumpSlam) {
                    this.enterHotpotJumpSlam();
                } else {
                    this.enterHotpotOilSplash();
                }
            }
        } else if (this.bossPhase === 'jump_slam') {
            if (!this.hotpotJumpAirborne) {
                body.setVelocityX(0);
                this.hotpotJumpCooldown -= dt;
                if (this.hotpotJumpCooldown <= 0) {
                    if (this.hotpotJumpsLeft <= 0 || this.bossTimer <= 0) {
                        this.enterHotpotOverheated();
                        return;
                    }
                    const safeTargetX = Phaser.Math.Clamp(this.hero.x, arena.leftWallX + 100, arena.girlfriendBalconyX - 175);
                    const rawDx = safeTargetX - this.boss.x;
                    const clampedDx = Phaser.Math.Clamp(rawDx, -360, 360);
                    const dir = Math.sign(clampedDx || this.bossDir || -1);
                    const effectiveDx = Math.abs(clampedDx) < 90 ? dir * 130 : clampedDx;
                    const launchVy = -760;
                    const flightSec = 0.94;
                    const launchVx = Phaser.Math.Clamp(effectiveDx / flightSec, -380, 380);
                    this.bossDir = dir;
                    this.boss.setFlipX(dir > 0);
                    body.setVelocity(launchVx, launchVy);
                    this.hotpotJumpAirborne = true;
                    this.hotpotAirTime = 0;
                    this.hotpotJumpsLeft -= 1;
                    soundManager.playBossRoll();
                    this.spawnHotpotSteam(this.boss.x, this.boss.y - 145, 0xffd166);
                    this.tweens.add({
                        targets: this.boss,
                        scaleX: this.bossBaseScale * 0.86,
                        scaleY: this.bossBaseScale * 1.15,
                        duration: 120,
                        yoyo: true
                    });
                }
            } else {
                this.hotpotAirTime += dt;
                this.boss.setRotation(Math.sign(body.velocity.x || this.bossDir) * 0.08);
                if (body.blocked.left && body.velocity.x <= 0) {
                    body.setVelocityX(Math.abs(body.velocity.x) * 0.45 + 90);
                } else if ((body.blocked.right || this.boss.x >= arena.girlfriendBalconyX - 165) && body.velocity.x > 0) {
                    body.setVelocityX(-(Math.abs(body.velocity.x) * 0.45 + 90));
                }
                const landedOnGround = this.hotpotAirTime > 0.14 && (body.blocked.down || body.touching.down);
                const safetyTimeout = this.hotpotAirTime > 1.85 || this.bossTimer <= 0;
                if (landedOnGround || safetyTimeout) {
                    this.hotpotJumpAirborne = false;
                    this.hotpotAirTime = 0;
                    body.setVelocityX(0);
                    this.boss.setRotation(0);
                    this.cameras.main.shake(150, 0.008);
                    soundManager.playBossCrash();
                    this.spawnDustBurst(this.boss.x, arena.floorY, 12, 0xff7b29);
                    this.tweens.add({
                        targets: this.boss,
                        scaleX: this.bossBaseScale * 1.20,
                        scaleY: this.bossBaseScale * 0.82,
                        duration: 110,
                        yoyo: true
                    });
                    this.hotpotJumpCooldown = this.hotpotJumpsLeft > 0 ? 0.30 : 0.24;
                }
            }
        } else if (this.bossPhase === 'oil_splash') {
            body.setVelocityX(0);
            this.bossDir = this.hero.x < this.boss.x ? -1 : 1;
            this.boss.setFlipX(this.bossDir > 0);
            this.hotpotOilCooldown -= dt;
            if (this.hotpotOilShotsLeft > 0 && this.hotpotOilCooldown <= 0) {
                this.spawnChiliProjectile(this.hotpotOilShotsLeft);
                this.hotpotOilShotsLeft -= 1;
                this.hotpotOilCooldown = this.hotpotOilShotsLeft > 0 ? 0.42 : 0.55;
            } else if (this.hotpotOilShotsLeft <= 0 && this.hotpotOilCooldown <= 0 || this.bossTimer <= 0) {
                this.enterHotpotOverheated();
            }
        } else if (this.bossPhase === 'overheated') {
            body.setVelocityX(0);
            this.updateDizzyStars(this.boss.x, this.boss.y - 158);
            this.hotpotSteamTimer -= dt;
            if (this.hotpotSteamTimer <= 0) {
                this.hotpotSteamTimer = 0.24;
                this.spawnHotpotSteam(this.boss.x, this.boss.y - 135, 0xffe8cc);
            }
            if (!this.bossHasShownWeakHint) {
                this.bossHintContainer.setVisible(true);
            }
            if (this.bossTimer <= 0) {
                this.hideDizzyVisuals();
                this.boss.setTexture('hotpot');
                this.boss.setOrigin(0.5, 1);
                this.boss.setScale(this.bossBaseScale);
                this.boss.setRotation(0);
                this.syncBossHitbox('normal');
                this.enterHotpotTelegraph();
            }
        } else if (this.bossPhase === 'hurt') {
            body.setVelocityX(0);
            if (this.bossTimer <= 0) {
                this.boss.clearTint().setTintMode(Phaser.TintModes.MULTIPLY);
                this.boss.setTexture('hotpot');
                this.boss.setOrigin(0.5, 1);
                this.boss.setScale(this.bossBaseScale);
                this.boss.setRotation(0);
                this.syncBossHitbox('normal');
                this.enterHotpotTelegraph();
            }
        }
    }
    enterHotpotTelegraph() {
        this.bossPhase = 'telegraph';
        this.bossTimer = 0.72;
        this.hotpotSteamTimer = 0;
        this.bossDir = this.hero.x < this.boss.x ? -1 : 1;
        this.boss.setTexture('hotpot');
        this.boss.setOrigin(0.5, 1);
        this.boss.setScale(this.bossBaseScale);
        this.boss.setFlipX(this.bossDir > 0);
        this.boss.setRotation(0);
        this.syncBossHitbox('normal');
        soundManager.playSporeWarn();
    }
    enterHotpotJumpSlam() {
        this.bossPhase = 'jump_slam';
        this.hotpotJumpsLeft = this.bossHp <= 1 ? 3 : 2;
        this.hotpotJumpAirborne = false;
        this.hotpotJumpCooldown = 0.08;
        this.hotpotAirTime = 0;
        this.bossTimer = 6.0;
    }
    enterHotpotOilSplash() {
        this.bossPhase = 'oil_splash';
        this.hotpotOilShotsLeft = 3;
        this.hotpotOilCooldown = 0.16;
        this.bossTimer = 3.2;
    }
    spawnChiliProjectile(shotRemaining) {
        const arena = this.level.boss.arena;
        const startX = this.boss.x + this.bossDir * 24;
        const startY = this.boss.y - 125;
        const spread = (shotRemaining - 2) * 42;
        const targetX = Phaser.Math.Clamp(this.hero.x + spread, arena.leftWallX + 48, arena.rightWallX - 48);
        const vy0 = -580 - (3 - shotRemaining) * 25;
        const grav = 1180;
        const dy = Math.max(20, arena.floorY - startY);
        const flightT = (-vy0 + Math.sqrt(vy0 * vy0 + 2 * grav * dy)) / grav;
        const vx = Phaser.Math.Clamp((targetX - startX) / Math.max(0.4, flightT), -520, 520);
        const g = this.add.graphics().setDepth(15);
        g.fillStyle(0xff2a1f, 1);
        g.fillCircle(0, 0, 14);
        g.fillStyle(0xff8c1a, 0.95);
        g.fillCircle(-3, -3, 7);
        g.lineStyle(3, 0x6b0f0a, 1);
        g.strokeCircle(0, 0, 14);
        g.setPosition(startX, startY);
        this.hudCam.ignore(g);
        this.chiliProjectiles.push({
            x: startX,
            y: startY,
            vx,
            vy: vy0,
            active: true,
            visual: g,
            trailTimer: 0
        });
        soundManager.playOilSplash();
        this.tweens.add({
            targets: this.boss,
            scaleX: this.bossBaseScale * 1.14,
            scaleY: this.bossBaseScale * 0.88,
            duration: 95,
            yoyo: true
        });
    }
    updateChiliProjectiles(dt) {
        if (this.chiliProjectiles.length === 0) return;
        const arena = this.level.boss.arena;
        const grav = 1180;
        for(let i = this.chiliProjectiles.length - 1; i >= 0; i--){
            const proj = this.chiliProjectiles[i];
            if (!proj.active) continue;
            proj.vy += grav * dt;
            proj.x += proj.vx * dt;
            proj.y += proj.vy * dt;
            proj.visual.setPosition(proj.x, proj.y);
            proj.visual.setRotation(Math.atan2(proj.vy, proj.vx));
            proj.trailTimer += dt;
            if (proj.trailTimer >= 0.06) {
                proj.trailTimer = 0;
                const p = this.add.image(proj.x, proj.y, 'p_circle').setTint(0xff4d1a).setScale(0.32).setAlpha(0.75).setDepth(14);
                this.hudCam.ignore(p);
                this.tweens.add({
                    targets: p,
                    scale: 0.06,
                    alpha: 0,
                    duration: 180,
                    onComplete: ()=>p.destroy()
                });
            }
            if (this.bossActive && this.screenState === 'boss') {
                const dist = Phaser.Math.Distance.Between(this.hero.x, this.hero.y - 38, proj.x, proj.y);
                if (dist < 34) {
                    this.damageHero(this.hero.x < proj.x ? -1 : 1);
                    this.spawnDustBurst(proj.x, proj.y, 6, 0xff3b1f);
                    proj.visual.destroy();
                    proj.active = false;
                    this.chiliProjectiles.splice(i, 1);
                    continue;
                }
            }
            if (proj.y >= arena.floorY - 8 || proj.x <= arena.leftWallX + 12 || proj.x >= arena.rightWallX - 12) {
                this.spawnDustBurst(proj.x, Math.min(proj.y, arena.floorY), 6, 0xff451f);
                proj.visual.destroy();
                proj.active = false;
                this.chiliProjectiles.splice(i, 1);
            }
        }
    }
    clearChiliProjectiles() {
        for (const proj of this.chiliProjectiles){
            if (proj.visual && proj.visual.active) {
                proj.visual.destroy();
            }
        }
        this.chiliProjectiles = [];
    }
    enterHotpotOverheated() {
        this.bossPhase = 'overheated';
        this.bossTimer = 3.5;
        this.hotpotJumpAirborne = false;
        this.hotpotSteamTimer = 0;
        const body = this.boss.body;
        body.setVelocityX(0);
        this.boss.setTexture('hotpot_dizzy');
        this.boss.setOrigin(0.5, 1);
        this.boss.setScale(this.bossBaseScale);
        this.boss.setRotation(0);
        this.syncBossHitbox('dizzy');
        soundManager.playBossCrash();
        this.spawnHotpotSteam(this.boss.x, this.boss.y - 140, 0xfff0d4);
        this.spawnHotpotSteam(this.boss.x - 24, this.boss.y - 132, 0xffffff);
        this.spawnHotpotSteam(this.boss.x + 24, this.boss.y - 132, 0xffffff);
    }
    spawnHotpotSteam(x, y, tint) {
        const p = this.add.image(x + Phaser.Math.Between(-24, 24), y, 'p_circle').setTint(tint).setScale(Phaser.Math.FloatBetween(0.45, 0.85)).setAlpha(0.68).setDepth(15);
        this.hudCam.ignore(p);
        this.tweens.add({
            targets: p,
            x: p.x + Phaser.Math.Between(-22, 22),
            y: p.y - Phaser.Math.Between(48, 92),
            scale: 1.35,
            alpha: 0,
            duration: Phaser.Math.Between(360, 560),
            ease: 'Sine.easeOut',
            onComplete: ()=>p.destroy()
        });
    }
    updateBianlianBoss(dt) {
        const arena = this.level.boss.arena;
        const body = this.boss.body;
        this.bossTimer -= dt;
        const minBossX = arena.leftWallX + 95;
        const maxBossX = arena.girlfriendBalconyX - 180;
        if (this.bossPhase === 'intro') {
            body.setVelocityX(0);
            if (this.bossTimer <= 0) {
                this.hideSpeech();
                this.enterBianlianFanWave();
            }
        } else if (this.bossPhase === 'fan_wave') {
            this.bossDir = this.hero.x < this.boss.x ? -1 : 1;
            this.boss.setFlipX(this.bossDir > 0);
            const moveSpeed = 115 + (this.bossMaxHp - this.bossHp) * 20;
            if (this.boss.x <= minBossX && this.bianlianMoveDir < 0) {
                this.bianlianMoveDir = 1;
            } else if (this.boss.x >= maxBossX && this.bianlianMoveDir > 0) {
                this.bianlianMoveDir = -1;
            }
            if (body.blocked.left && this.bianlianMoveDir < 0) {
                this.bianlianMoveDir = 1;
            } else if (body.blocked.right && this.bianlianMoveDir > 0) {
                this.bianlianMoveDir = -1;
            }
            body.setVelocityX(this.bianlianShotsLeft > 0 ? this.bianlianMoveDir * moveSpeed : 0);
            this.boss.setRotation(Math.sin(this.time.now * 0.014) * 0.055);
            this.bianlianShotCooldown -= dt;
            if (this.bianlianShotsLeft > 0 && this.bianlianShotCooldown <= 0) {
                this.spawnFanWaveProjectile(this.bianlianShotsLeft);
                this.bianlianShotsLeft -= 1;
                this.bianlianShotCooldown = this.bianlianShotsLeft > 0 ? 0.46 : 0.58;
            } else if (this.bianlianShotsLeft <= 0 && this.bianlianShotCooldown <= 0 || this.bossTimer <= 0) {
                this.enterBianlianFaceChange();
            }
        } else if (this.bossPhase === 'face_change') {
            body.setVelocityX(0);
            this.updateDizzyStars(this.boss.x, this.boss.y - 150);
            if (!this.bossHasShownWeakHint) {
                this.bossHintContainer.setVisible(true);
            }
            if (this.bossTimer <= 0) {
                this.hideDizzyVisuals();
                this.boss.setTexture('bianlian');
                this.boss.setOrigin(0.5, 1);
                this.boss.setScale(this.bossBaseScale);
                this.boss.setRotation(0);
                this.syncBossHitbox('normal');
                this.enterBianlianFanWave();
            }
        } else if (this.bossPhase === 'hurt') {
            body.setVelocityX(0);
            if (this.bossTimer <= 0) {
                this.boss.clearTint().setTintMode(Phaser.TintModes.MULTIPLY);
                this.boss.setTexture('bianlian');
                this.boss.setOrigin(0.5, 1);
                this.boss.setScale(this.bossBaseScale);
                this.boss.setRotation(0);
                this.syncBossHitbox('normal');
                this.enterBianlianFanWave();
            }
        }
    }
    enterBianlianFanWave() {
        this.bossPhase = 'fan_wave';
        this.bianlianShotsLeft = this.bossHp >= 3 ? 2 : 3;
        this.bianlianShotCooldown = 0.40;
        this.bossTimer = 3.6;
        this.bossDir = this.hero.x < this.boss.x ? -1 : 1;
        this.bianlianMoveDir = this.boss.x > this.level.boss.arena.leftWallX + 420 ? -1 : 1;
        this.boss.setTexture('bianlian');
        this.boss.setOrigin(0.5, 1);
        this.boss.setScale(this.bossBaseScale);
        this.boss.setFlipX(this.bossDir > 0);
        this.boss.setRotation(0);
        this.syncBossHitbox('normal');
        soundManager.playSporeWarn();
    }
    enterBianlianFaceChange() {
        this.bossPhase = 'face_change';
        this.bossTimer = 2.5;
        this.bianlianShotsLeft = 0;
        const body = this.boss.body;
        body.setVelocityX(0);
        this.boss.setTexture('bianlian_dizzy');
        this.boss.setOrigin(0.5, 1);
        this.boss.setScale(this.bossBaseScale);
        this.boss.setRotation(0);
        this.syncBossHitbox('dizzy');
        soundManager.playBossCrash();
        this.spawnSparkleBurst(this.boss.x, this.boss.y - 118, 12, 0xe63946);
        this.spawnSparkleBurst(this.boss.x, this.boss.y - 108, 8, 0xffd166);
    }
    spawnFanWaveProjectile(shotRemaining) {
        const arena = this.level.boss.arena;
        const startX = this.boss.x + this.bossDir * 30;
        const startY = this.boss.y - 115;
        const spread = (shotRemaining - 2) * 58;
        const targetX = Phaser.Math.Clamp(this.hero.x + spread, arena.leftWallX + 48, arena.rightWallX - 48);
        const vy0 = -540 - (3 - shotRemaining) * 32;
        const grav = 1040;
        const dy = Math.max(20, arena.floorY - startY);
        const flightT = (-vy0 + Math.sqrt(vy0 * vy0 + 2 * grav * dy)) / grav;
        const vx = Phaser.Math.Clamp((targetX - startX) / Math.max(0.42, flightT), -520, 520);
        const visual = this.add.image(startX, startY, 'p_fan_wave').setOrigin(0.5).setScale(0.95).setDepth(15);
        this.hudCam.ignore(visual);
        this.fanProjectiles.push({
            x: startX,
            y: startY,
            vx,
            vy: vy0,
            active: true,
            visual,
            trailTimer: 0,
            spinSpeed: (vx >= 0 ? 1 : -1) * 9.5
        });
        soundManager.playDash();
        this.tweens.add({
            targets: this.boss,
            scaleX: this.bossBaseScale * 1.14,
            scaleY: this.bossBaseScale * 0.88,
            duration: 95,
            yoyo: true
        });
    }
    updateFanProjectiles(dt) {
        if (this.fanProjectiles.length === 0) return;
        const arena = this.level.boss.arena;
        const grav = 1040;
        for(let i = this.fanProjectiles.length - 1; i >= 0; i--){
            const proj = this.fanProjectiles[i];
            if (!proj.active) continue;
            proj.vy += grav * dt;
            proj.x += proj.vx * dt;
            proj.y += proj.vy * dt;
            proj.visual.setPosition(proj.x, proj.y);
            proj.visual.rotation += proj.spinSpeed * dt;
            proj.trailTimer += dt;
            if (proj.trailTimer >= 0.055) {
                proj.trailTimer = 0;
                const p = this.add.image(proj.x, proj.y, 'p_circle').setTint(i % 2 === 0 ? 0x8efae0 : 0xffd166).setScale(0.32, 0.18).setRotation(Math.atan2(proj.vy, proj.vx)).setAlpha(0.75).setDepth(14);
                this.hudCam.ignore(p);
                this.tweens.add({
                    targets: p,
                    scaleX: 0.06,
                    scaleY: 0.06,
                    alpha: 0,
                    duration: 180,
                    onComplete: ()=>p.destroy()
                });
            }
            if (this.bossActive && this.screenState === 'boss') {
                const dist = Phaser.Math.Distance.Between(this.hero.x, this.hero.y - 38, proj.x, proj.y);
                if (dist < 34) {
                    this.damageHero(this.hero.x < proj.x ? -1 : 1);
                    this.spawnDustBurst(proj.x, proj.y, 6, 0x8efae0);
                    proj.visual.destroy();
                    proj.active = false;
                    this.fanProjectiles.splice(i, 1);
                    continue;
                }
            }
            if (proj.y >= arena.floorY - 8 || proj.x <= arena.leftWallX + 12 || proj.x >= arena.rightWallX - 12) {
                this.spawnDustBurst(proj.x, Math.min(proj.y, arena.floorY), 6, 0xffd166);
                proj.visual.destroy();
                proj.active = false;
                this.fanProjectiles.splice(i, 1);
            }
        }
    }
    clearFanProjectiles() {
        for (const proj of this.fanProjectiles){
            if (proj.visual && proj.visual.active) {
                proj.visual.destroy();
            }
        }
        this.fanProjectiles = [];
    }
    updateLotusKingBoss(dt) {
        const arena = this.level.boss.arena;
        const body = this.boss.body;
        this.bossTimer -= dt;
        const minBossX = arena.leftWallX + 95;
        const maxBossX = arena.girlfriendBalconyX - 180;
        if (this.bossPhase === 'intro') {
            body.setVelocityX(0);
            if (this.bossTimer <= 0) {
                this.hideSpeech();
                this.enterLotusPetalBarrage();
            }
        } else if (this.bossPhase === 'petal_barrage') {
            this.bossDir = this.hero.x < this.boss.x ? -1 : 1;
            this.boss.setFlipX(this.bossDir > 0);
            const moveSpeed = 105 + (this.bossMaxHp - this.bossHp) * 20;
            if (this.boss.x <= minBossX && this.lotusMoveDir < 0) {
                this.lotusMoveDir = 1;
            } else if (this.boss.x >= maxBossX && this.lotusMoveDir > 0) {
                this.lotusMoveDir = -1;
            }
            if (body.blocked.left && this.lotusMoveDir < 0) {
                this.lotusMoveDir = 1;
            } else if (body.blocked.right && this.lotusMoveDir > 0) {
                this.lotusMoveDir = -1;
            }
            body.setVelocityX(this.lotusShotsLeft > 0 ? this.lotusMoveDir * moveSpeed : 0);
            this.boss.setRotation(Math.sin(this.time.now * 0.012) * 0.05);
            this.lotusShotCooldown -= dt;
            if (this.lotusShotsLeft > 0 && this.lotusShotCooldown <= 0) {
                this.spawnPetalProjectile(this.lotusShotsLeft);
                this.lotusShotsLeft -= 1;
                this.lotusShotCooldown = this.lotusShotsLeft > 0 ? 0.42 : 0.55;
            } else if (this.lotusShotsLeft <= 0 && this.lotusShotCooldown <= 0 || this.bossTimer <= 0) {
                this.enterLotusBloomOpen();
            }
        } else if (this.bossPhase === 'bloom_open') {
            body.setVelocityX(0);
            this.updateDizzyStars(this.boss.x, this.boss.y - 165);
            if (!this.bossHasShownWeakHint) {
                this.bossHintContainer.setVisible(true);
            }
            if (this.bossTimer <= 0) {
                this.hideDizzyVisuals();
                this.boss.setTexture('lotusking');
                this.boss.setOrigin(0.5, 1);
                this.boss.setScale(this.bossBaseScale);
                this.boss.setRotation(0);
                this.syncBossHitbox('normal');
                this.enterLotusPetalBarrage();
            }
        } else if (this.bossPhase === 'hurt') {
            body.setVelocityX(0);
            if (this.bossTimer <= 0) {
                this.boss.clearTint().setTintMode(Phaser.TintModes.MULTIPLY);
                this.boss.setTexture('lotusking');
                this.boss.setOrigin(0.5, 1);
                this.boss.setScale(this.bossBaseScale);
                this.boss.setRotation(0);
                this.syncBossHitbox('normal');
                this.enterLotusPetalBarrage();
            }
        }
    }
    enterLotusPetalBarrage() {
        this.bossPhase = 'petal_barrage';
        this.lotusShotsLeft = Phaser.Math.Clamp(3 + (this.bossMaxHp - this.bossHp), 3, 5);
        this.lotusShotCooldown = 0.38;
        this.bossTimer = 4.2;
        this.bossDir = this.hero.x < this.boss.x ? -1 : 1;
        this.lotusMoveDir = this.boss.x > this.level.boss.arena.leftWallX + 420 ? -1 : 1;
        this.boss.setTexture('lotusking');
        this.boss.setOrigin(0.5, 1);
        this.boss.setScale(this.bossBaseScale);
        this.boss.setFlipX(this.bossDir > 0);
        this.boss.setRotation(0);
        this.syncBossHitbox('normal');
        soundManager.playSporeWarn();
    }
    enterLotusBloomOpen() {
        this.bossPhase = 'bloom_open';
        this.bossTimer = 3.0;
        this.lotusShotsLeft = 0;
        const body = this.boss.body;
        body.setVelocityX(0);
        this.boss.setTexture('lotusking_dizzy');
        this.boss.setOrigin(0.5, 1);
        this.boss.setScale(this.bossBaseScale * 1.22);
        this.boss.setRotation(0);
        this.syncBossHitbox('dizzy');
        soundManager.playBossCrash();
        this.spawnSparkleBurst(this.boss.x, this.boss.y - 126, 12, 0xff9ec4);
        this.spawnSparkleBurst(this.boss.x, this.boss.y - 114, 8, 0xfff0f6);
    }
    spawnPetalProjectile(shotRemaining) {
        const arena = this.level.boss.arena;
        const totalShots = Phaser.Math.Clamp(3 + (this.bossMaxHp - this.bossHp), 3, 5);
        const shotIndex = totalShots - shotRemaining;
        const startX = this.boss.x + this.bossDir * 30;
        const startY = this.boss.y - 128;
        const spread = (shotIndex - (totalShots - 1) / 2) * 58;
        const targetX = Phaser.Math.Clamp(this.hero.x + spread, arena.leftWallX + 48, arena.rightWallX - 48);
        const vy0 = -530 - shotIndex % 3 * 32;
        const grav = 980;
        const dy = Math.max(20, arena.floorY - startY);
        const flightT = (-vy0 + Math.sqrt(vy0 * vy0 + 2 * grav * dy)) / grav;
        const vx = Phaser.Math.Clamp((targetX - startX) / Math.max(0.42, flightT), -520, 520);
        const visual = this.add.image(startX, startY, 'p_petal_orb').setOrigin(0.5).setScale(0.96).setDepth(15);
        this.hudCam.ignore(visual);
        this.petalProjectiles.push({
            x: startX,
            y: startY,
            vx,
            vy: vy0,
            active: true,
            visual,
            trailTimer: 0,
            spinSpeed: (vx >= 0 ? 1 : -1) * 7.5
        });
        soundManager.playOilSplash();
        this.tweens.add({
            targets: this.boss,
            scaleX: this.bossBaseScale * 1.13,
            scaleY: this.bossBaseScale * 0.89,
            duration: 95,
            yoyo: true
        });
    }
    updatePetalProjectiles(dt) {
        if (this.petalProjectiles.length === 0) return;
        const arena = this.level.boss.arena;
        const grav = 980;
        for(let i = this.petalProjectiles.length - 1; i >= 0; i--){
            const proj = this.petalProjectiles[i];
            if (!proj.active) continue;
            proj.vy += grav * dt;
            proj.x += proj.vx * dt;
            proj.y += proj.vy * dt;
            proj.visual.setPosition(proj.x, proj.y);
            proj.visual.rotation += proj.spinSpeed * dt;
            proj.trailTimer += dt;
            if (proj.trailTimer >= 0.06) {
                proj.trailTimer = 0;
                const p = this.add.image(proj.x, proj.y, 'p_circle').setTint(i % 2 === 0 ? 0xffb3cf : 0xfff0f6).setScale(0.32, 0.18).setRotation(Math.atan2(proj.vy, proj.vx)).setAlpha(0.75).setDepth(14);
                this.hudCam.ignore(p);
                this.tweens.add({
                    targets: p,
                    scaleX: 0.06,
                    scaleY: 0.06,
                    alpha: 0,
                    duration: 180,
                    onComplete: ()=>p.destroy()
                });
            }
            if (this.bossActive && this.screenState === 'boss') {
                const dist = Phaser.Math.Distance.Between(this.hero.x, this.hero.y - 38, proj.x, proj.y);
                if (dist < 34) {
                    this.damageHero(this.hero.x < proj.x ? -1 : 1);
                    this.spawnDustBurst(proj.x, proj.y, 6, 0xff9ec4);
                    proj.visual.destroy();
                    proj.active = false;
                    this.petalProjectiles.splice(i, 1);
                    continue;
                }
            }
            if (proj.y >= arena.floorY - 8 || proj.x <= arena.leftWallX + 12 || proj.x >= arena.rightWallX - 12) {
                this.spawnDustBurst(proj.x, Math.min(proj.y, arena.floorY), 6, 0xffc8dc);
                proj.visual.destroy();
                proj.active = false;
                this.petalProjectiles.splice(i, 1);
            }
        }
    }
    clearPetalProjectiles() {
        for (const proj of this.petalProjectiles){
            if (proj.visual && proj.visual.active) {
                proj.visual.destroy();
            }
        }
        this.petalProjectiles = [];
    }
    updateIceKingBoss(dt) {
        const arena = this.level.boss.arena;
        const body = this.boss.body;
        this.bossTimer -= dt;
        const minBossX = arena.leftWallX + 95;
        const maxBossX = arena.girlfriendBalconyX - 180;
        if (this.bossPhase === 'intro') {
            body.setVelocityX(0);
            if (this.bossTimer <= 0) {
                this.hideSpeech();
                this.enterIceKingSnowballBarrage();
            }
        } else if (this.bossPhase === 'snowball_barrage') {
            this.bossDir = this.hero.x < this.boss.x ? -1 : 1;
            this.boss.setFlipX(this.bossDir > 0);
            const moveSpeed = 105 + (this.bossMaxHp - this.bossHp) * 20;
            if (this.boss.x <= minBossX && this.iceKingMoveDir < 0) {
                this.iceKingMoveDir = 1;
            } else if (this.boss.x >= maxBossX && this.iceKingMoveDir > 0) {
                this.iceKingMoveDir = -1;
            }
            if (body.blocked.left && this.iceKingMoveDir < 0) {
                this.iceKingMoveDir = 1;
            } else if (body.blocked.right && this.iceKingMoveDir > 0) {
                this.iceKingMoveDir = -1;
            }
            body.setVelocityX(this.iceKingShotsLeft > 0 ? this.iceKingMoveDir * moveSpeed : 0);
            this.boss.setRotation(Math.sin(this.time.now * 0.012) * 0.05);
            this.iceKingShotCooldown -= dt;
            if (this.iceKingShotsLeft > 0 && this.iceKingShotCooldown <= 0) {
                this.spawnSnowballProjectile(this.iceKingShotsLeft);
                this.iceKingShotsLeft -= 1;
                this.iceKingShotCooldown = this.iceKingShotsLeft > 0 ? 0.42 : 0.55;
            } else if (this.iceKingShotsLeft <= 0 && this.iceKingShotCooldown <= 0 || this.bossTimer <= 0) {
                this.enterIceKingShieldUp();
            }
        } else if (this.bossPhase === 'shield_up') {
            this.bossDir = this.hero.x < this.boss.x ? -1 : 1;
            this.boss.setFlipX(this.bossDir > 0);
            body.setVelocityX(0);
            this.boss.setRotation(0);
            if (this.iceKingShieldGraphic && this.iceKingShieldGraphic.active) {
                this.iceKingShieldGraphic.setPosition(this.boss.x, this.boss.y - 98);
                const pulse = 1 + Math.sin(this.time.now * 0.008) * 0.03;
                this.iceKingShieldGraphic.setScale(pulse);
            }
            if (this.bossTimer <= 0) {
                this.clearIceKingShield();
                this.enterIceKingSnowballBarrage();
            }
        } else if (this.bossPhase === 'shield_down') {
            body.setVelocityX(0);
            this.updateDizzyStars(this.boss.x, this.boss.y - 168);
            if (!this.bossHasShownWeakHint) {
                this.bossHintContainer.setVisible(true);
            }
            if (this.bossTimer <= 0) {
                this.hideDizzyVisuals();
                this.boss.setTexture('iceking');
                this.boss.setOrigin(0.5, 1);
                this.boss.setScale(this.bossBaseScale);
                this.boss.setRotation(0);
                this.syncBossHitbox('normal');
                this.enterIceKingSnowballBarrage();
            }
        } else if (this.bossPhase === 'hurt') {
            body.setVelocityX(0);
            if (this.bossTimer <= 0) {
                this.boss.clearTint().setTintMode(Phaser.TintModes.MULTIPLY);
                this.boss.setTexture('iceking');
                this.boss.setOrigin(0.5, 1);
                this.boss.setScale(this.bossBaseScale);
                this.boss.setRotation(0);
                this.syncBossHitbox('normal');
                this.enterIceKingSnowballBarrage();
            }
        }
    }
    enterIceKingSnowballBarrage() {
        this.clearIceKingShield();
        this.bossPhase = 'snowball_barrage';
        this.iceKingShotsLeft = Phaser.Math.Clamp(3 + (this.bossMaxHp - this.bossHp), 3, 5);
        this.iceKingShotCooldown = 0.38;
        this.bossTimer = 4.2;
        this.bossDir = this.hero.x < this.boss.x ? -1 : 1;
        this.iceKingMoveDir = this.boss.x > this.level.boss.arena.leftWallX + 420 ? -1 : 1;
        this.boss.setTexture('iceking');
        this.boss.setOrigin(0.5, 1);
        this.boss.setScale(this.bossBaseScale);
        this.boss.setFlipX(this.bossDir > 0);
        this.boss.setRotation(0);
        this.syncBossHitbox('normal');
        soundManager.playSporeWarn();
    }
    enterIceKingShieldUp() {
        this.bossPhase = 'shield_up';
        this.bossTimer = 8.5;
        this.iceKingShotsLeft = 0;
        this.iceKingShieldHits = 0;
        const body = this.boss.body;
        body.setVelocityX(0);
        this.boss.setTexture('iceking');
        this.boss.setOrigin(0.5, 1);
        this.boss.setScale(this.bossBaseScale);
        this.boss.setRotation(0);
        this.syncBossHitbox('normal');
        this.drawIceKingShield(false);
        soundManager.playSporeWarn();
        this.spawnSparkleBurst(this.boss.x, this.boss.y - 100, 10, 0x9be8ff);
    }
    drawIceKingShield(cracked) {
        if (!this.iceKingShieldGraphic || !this.iceKingShieldGraphic.active) {
            this.iceKingShieldGraphic = this.add.graphics().setDepth(14);
            this.hudCam.ignore(this.iceKingShieldGraphic);
        }
        const g = this.iceKingShieldGraphic;
        g.clear();
        g.fillStyle(cracked ? 0x9be8ff : 0x6fd8ff, cracked ? 0.24 : 0.32);
        g.fillCircle(0, 0, 102);
        g.lineStyle(5, 0xe8fbff, 0.94);
        g.strokeCircle(0, 0, 102);
        g.lineStyle(3, 0x2b7aa8, 0.85);
        g.strokeCircle(0, 0, 96);
        g.fillStyle(0xffffff, 0.28);
        g.fillEllipse(-30, -48, 56, 26);
        if (cracked) {
            g.lineStyle(3.5, 0xffffff, 0.96);
            g.beginPath();
            g.moveTo(-42, -52);
            g.lineTo(-10, -8);
            g.lineTo(-34, 42);
            g.moveTo(-10, -8);
            g.lineTo(44, 16);
            g.moveTo(28, -56);
            g.lineTo(10, -14);
            g.strokePath();
        }
        g.setPosition(this.boss.x, this.boss.y - 98);
        g.setVisible(true);
    }
    clearIceKingShield() {
        if (this.iceKingShieldGraphic) {
            if (this.iceKingShieldGraphic.active) {
                this.iceKingShieldGraphic.destroy();
            }
            this.iceKingShieldGraphic = undefined;
        }
    }
    onFireballHitIceKingShield(hitX, hitY) {
        if (this.bossPhase !== 'shield_up') return;
        this.iceKingShieldHits += 1;
        soundManager.playIceMelt();
        this.spawnSparkleBurst(hitX, hitY, 10, 0x9be8ff);
        this.spawnDustBurst(hitX, hitY, 6, 0xff9e1b);
        if (this.iceKingShieldHits < ICEKING_SHIELD_HITS_REQUIRED) {
            this.drawIceKingShield(true);
            this.cameras.main.shake(100, 0.005);
            this.showToast('冰盾出现裂纹！', '再来 1 发火球即可击碎冰盾！', 1.8, 0x1b6ca8);
        } else {
            this.enterIceKingShieldDown();
        }
        this.syncStateSnapshot();
    }
    enterIceKingShieldDown() {
        this.clearIceKingShield();
        this.bossPhase = 'shield_down';
        this.bossTimer = 3.0;
        this.iceKingShotsLeft = 0;
        const body = this.boss.body;
        body.setVelocityX(0);
        this.boss.setTexture('iceking_dizzy');
        this.boss.setOrigin(0.5, 1);
        this.boss.setScale(this.bossBaseScale * 1.07);
        this.boss.setRotation(0);
        this.syncBossHitbox('dizzy');
        soundManager.playBossCrash();
        vibrate(28);
        this.cameras.main.shake(180, 0.01);
        this.spawnSparkleBurst(this.boss.x, this.boss.y - 120, 16, 0x9be8ff);
        this.spawnSparkleBurst(this.boss.x, this.boss.y - 108, 10, 0xffffff);
    }
    spawnSnowballProjectile(shotRemaining) {
        const arena = this.level.boss.arena;
        const totalShots = Phaser.Math.Clamp(3 + (this.bossMaxHp - this.bossHp), 3, 5);
        const shotIndex = totalShots - shotRemaining;
        const startX = this.boss.x + this.bossDir * 32;
        const startY = this.boss.y - 130;
        const spread = (shotIndex - (totalShots - 1) / 2) * 58;
        const targetX = Phaser.Math.Clamp(this.hero.x + spread, arena.leftWallX + 48, arena.rightWallX - 48);
        const vy0 = -530 - shotIndex % 3 * 32;
        const grav = 980;
        const dy = Math.max(20, arena.floorY - startY);
        const flightT = (-vy0 + Math.sqrt(vy0 * vy0 + 2 * grav * dy)) / grav;
        const vx = Phaser.Math.Clamp((targetX - startX) / Math.max(0.42, flightT), -520, 520);
        const visual = this.add.image(startX, startY, 'p_snowball').setOrigin(0.5).setScale(0.98).setDepth(15);
        this.hudCam.ignore(visual);
        this.snowballProjectiles.push({
            x: startX,
            y: startY,
            vx,
            vy: vy0,
            active: true,
            visual,
            trailTimer: 0,
            spinSpeed: (vx >= 0 ? 1 : -1) * 7.5
        });
        soundManager.playOilSplash();
        this.tweens.add({
            targets: this.boss,
            scaleX: this.bossBaseScale * 1.13,
            scaleY: this.bossBaseScale * 0.89,
            duration: 95,
            yoyo: true
        });
    }
    updateSnowballProjectiles(dt) {
        if (this.snowballProjectiles.length === 0) return;
        const arena = this.level.boss.arena;
        const grav = 980;
        for(let i = this.snowballProjectiles.length - 1; i >= 0; i--){
            const proj = this.snowballProjectiles[i];
            if (!proj.active) continue;
            proj.vy += grav * dt;
            proj.x += proj.vx * dt;
            proj.y += proj.vy * dt;
            proj.visual.setPosition(proj.x, proj.y);
            proj.visual.rotation += proj.spinSpeed * dt;
            proj.trailTimer += dt;
            if (proj.trailTimer >= 0.06) {
                proj.trailTimer = 0;
                const p = this.add.image(proj.x, proj.y, 'p_circle').setTint(i % 2 === 0 ? 0xa8e8ff : 0xffffff).setScale(0.30, 0.20).setRotation(Math.atan2(proj.vy, proj.vx)).setAlpha(0.76).setDepth(14);
                this.hudCam.ignore(p);
                this.tweens.add({
                    targets: p,
                    scaleX: 0.06,
                    scaleY: 0.06,
                    alpha: 0,
                    duration: 180,
                    onComplete: ()=>p.destroy()
                });
            }
            if (this.bossActive && this.screenState === 'boss') {
                const dist = Phaser.Math.Distance.Between(this.hero.x, this.hero.y - 38, proj.x, proj.y);
                if (dist < 34) {
                    this.damageHero(this.hero.x < proj.x ? -1 : 1);
                    this.spawnDustBurst(proj.x, proj.y, 6, 0xb8f0ff);
                    proj.visual.destroy();
                    proj.active = false;
                    this.snowballProjectiles.splice(i, 1);
                    continue;
                }
            }
            if (proj.y >= arena.floorY - 8 || proj.x <= arena.leftWallX + 12 || proj.x >= arena.rightWallX - 12) {
                this.spawnDustBurst(proj.x, Math.min(proj.y, arena.floorY), 6, 0xdcf6ff);
                proj.visual.destroy();
                proj.active = false;
                this.snowballProjectiles.splice(i, 1);
            }
        }
    }
    clearSnowballProjectiles() {
        for (const proj of this.snowballProjectiles){
            if (proj.visual && proj.visual.active) {
                proj.visual.destroy();
            }
        }
        this.snowballProjectiles = [];
    }
    updateTerraGeneralBoss(dt) {
        const arena = this.level.boss.arena;
        const body = this.boss.body;
        this.bossTimer -= dt;
        const minBossX = arena.leftWallX + 95;
        const maxBossX = arena.girlfriendBalconyX - 180;
        if (this.bossPhase === 'intro') {
            body.setVelocityX(0);
            if (this.bossTimer <= 0) {
                this.hideSpeech();
                this.enterTerraSpearVolley();
            }
        } else if (this.bossPhase === 'spear_volley') {
            this.bossDir = this.hero.x < this.boss.x ? -1 : 1;
            this.boss.setFlipX(this.bossDir > 0);
            const moveSpeed = 100 + (this.bossMaxHp - this.bossHp) * 18;
            if (this.boss.x <= minBossX && this.terraMoveDir < 0) {
                this.terraMoveDir = 1;
            } else if (this.boss.x >= maxBossX && this.terraMoveDir > 0) {
                this.terraMoveDir = -1;
            }
            if (body.blocked.left && this.terraMoveDir < 0) {
                this.terraMoveDir = 1;
            } else if (body.blocked.right && this.terraMoveDir > 0) {
                this.terraMoveDir = -1;
            }
            body.setVelocityX(this.terraShotsLeft > 0 ? this.terraMoveDir * moveSpeed : 0);
            this.boss.setRotation(Math.sin(this.time.now * 0.011) * 0.045);
            this.terraShotCooldown -= dt;
            if (this.terraShotsLeft > 0 && this.terraShotCooldown <= 0) {
                this.spawnSpearProjectile(this.terraShotsLeft);
                this.terraShotsLeft -= 1;
                this.terraShotCooldown = this.terraShotsLeft > 0 ? 0.46 : 0.56;
            } else if (this.terraShotsLeft <= 0 && this.terraShotCooldown <= 0 || this.bossTimer <= 0) {
                this.enterTerraCharge();
            }
        } else if (this.bossPhase === 'charge') {
            this.terraChargeElapsed += dt;
            if (this.terraChargeWinding) {
                body.setVelocityX(0);
                this.terraChargeDir = this.hero.x < this.boss.x ? -1 : 1;
                this.bossDir = this.terraChargeDir;
                this.boss.setFlipX(this.terraChargeDir > 0);
                this.bossExclamation.setPosition(this.boss.x, this.boss.y - 196).setVisible(true);
                this.boss.setRotation(Math.sin(this.time.now * 0.055) * 0.12);
                if (this.terraChargeElapsed >= TERRA_CHARGE_WINDUP) {
                    this.terraChargeWinding = false;
                    this.terraChargeElapsed = 0;
                    this.bossTimer = 4.0;
                    this.bossExclamation.setVisible(false);
                    this.boss.setRotation(this.terraChargeDir * 0.14);
                    soundManager.playBossRoll();
                    this.spawnDustBurst(this.boss.x, arena.floorY, 10, 0xd9a86c);
                }
            } else {
                const chargeSpeed = 480 + (this.bossMaxHp - this.bossHp) * 55;
                body.setVelocityX(this.terraChargeDir * chargeSpeed);
                this.boss.setFlipX(this.terraChargeDir > 0);
                this.boss.setRotation(this.terraChargeDir * 0.15);
                const hitWallLine = this.terraChargeDir < 0 && this.boss.x <= arena.leftWallX + 76 || this.terraChargeDir > 0 && this.boss.x >= arena.rightWallX - 76;
                const blockedByObstacle = this.terraChargeElapsed > 0.15 && (this.terraChargeDir > 0 && body.blocked.right || this.terraChargeDir < 0 && body.blocked.left);
                if (hitWallLine || blockedByObstacle || this.bossTimer <= 0) {
                    this.onTerraGeneralHitWall(this.terraChargeDir < 0 ? 'left' : 'right');
                }
            }
        } else if (this.bossPhase === 'dizzy') {
            body.setVelocityX(body.velocity.x * 0.88);
            this.updateDizzyStars(this.boss.x, this.boss.y - 182);
            if (!this.bossHasShownWeakHint) {
                this.bossHintContainer.setVisible(true);
            }
            if (this.bossTimer <= 0) {
                this.hideDizzyVisuals();
                this.boss.setTexture('terra_general');
                this.boss.setOrigin(0.5, 1);
                this.boss.setScale(this.bossBaseScale);
                this.boss.setRotation(0);
                this.syncBossHitbox('normal');
                this.enterTerraSpearVolley();
            }
        } else if (this.bossPhase === 'hurt') {
            body.setVelocityX(0);
            if (this.bossTimer <= 0) {
                this.boss.clearTint().setTintMode(Phaser.TintModes.MULTIPLY);
                this.boss.setTexture('terra_general');
                this.boss.setOrigin(0.5, 1);
                this.boss.setScale(this.bossBaseScale);
                this.boss.setRotation(0);
                this.syncBossHitbox('normal');
                this.enterTerraSpearVolley();
            }
        }
    }
    enterTerraSpearVolley() {
        this.bossPhase = 'spear_volley';
        this.terraShotsLeft = this.bossHp >= 3 ? 2 : 3;
        this.terraShotCooldown = 0.36;
        this.bossTimer = 3.8;
        this.bossDir = this.hero.x < this.boss.x ? -1 : 1;
        this.terraMoveDir = this.boss.x > this.level.boss.arena.leftWallX + 440 ? -1 : 1;
        this.boss.setTexture('terra_general');
        this.boss.setOrigin(0.5, 1);
        this.boss.setScale(this.bossBaseScale);
        this.boss.setFlipX(this.bossDir > 0);
        this.boss.setRotation(0);
        this.syncBossHitbox('normal');
        soundManager.playSporeWarn();
    }
    enterTerraCharge() {
        this.bossPhase = 'charge';
        this.terraShotsLeft = 0;
        this.terraChargeWinding = true;
        this.terraChargeElapsed = 0;
        this.terraChargeDir = this.hero.x < this.boss.x ? -1 : 1;
        this.bossDir = this.terraChargeDir;
        this.bossTimer = TERRA_CHARGE_WINDUP + 4.0;
        const body = this.boss.body;
        body.setVelocityX(0);
        this.boss.setTexture('terra_general');
        this.boss.setOrigin(0.5, 1);
        this.boss.setScale(this.bossBaseScale);
        this.boss.setFlipX(this.terraChargeDir > 0);
        this.boss.setRotation(0);
        this.syncBossHitbox('normal');
        soundManager.playSporeWarn();
    }
    onTerraGeneralHitWall(side) {
        if (this.level.boss.kind !== 'terra_general' || this.bossPhase !== 'charge' || this.terraChargeWinding) {
            return;
        }
        if (side === 'left' && this.terraChargeDir > 0 || side === 'right' && this.terraChargeDir < 0) {
            return;
        }
        const arena = this.level.boss.arena;
        this.bossPhase = 'dizzy';
        this.bossTimer = TERRA_DIZZY_SEC;
        this.terraChargeWinding = false;
        this.bossExclamation.setVisible(false);
        const body = this.boss.body;
        body.setVelocity(side === 'left' ? 115 : -115, -220);
        this.boss.setTexture('terra_general_dizzy');
        this.boss.setOrigin(0.5, 1);
        this.boss.setScale(this.bossBaseScale * 1.055);
        this.boss.setRotation(0);
        this.boss.setFlipX(side === 'right');
        this.boss.y = arena.floorY;
        this.syncBossHitbox('dizzy');
        soundManager.playBossCrash();
        vibrate(30);
        this.cameras.main.shake(220, 0.012);
        this.spawnDustBurst(side === 'left' ? arena.leftWallX + 24 : arena.rightWallX - 24, arena.floorY - 48, 14, 0xe8c796);
        this.spawnSparkleBurst(this.boss.x, this.boss.y - 120, 10, 0xffd24c);
    }
    spawnSpearProjectile(shotRemaining) {
        const arena = this.level.boss.arena;
        const totalShots = this.bossHp >= 3 ? 2 : 3;
        const shotIndex = totalShots - shotRemaining;
        const startX = this.boss.x + this.bossDir * 34;
        const startY = this.boss.y - 142;
        const spread = (shotIndex - (totalShots - 1) / 2) * 68;
        const targetX = Phaser.Math.Clamp(this.hero.x + spread, arena.leftWallX + 48, arena.rightWallX - 48);
        const vy0 = -500 - shotIndex % 3 * 34;
        const grav = TERRA_SPEAR_GRAVITY;
        const dy = Math.max(20, arena.floorY - startY);
        const flightT = (-vy0 + Math.sqrt(vy0 * vy0 + 2 * grav * dy)) / grav;
        const vx = Phaser.Math.Clamp((targetX - startX) / Math.max(0.42, flightT), -540, 540);
        const visual = this.add.image(startX, startY, 'p_spear').setOrigin(0.5).setScale(0.95).setRotation(Math.atan2(vy0, vx)).setDepth(15);
        this.hudCam.ignore(visual);
        this.spearProjectiles.push({
            x: startX,
            y: startY,
            vx,
            vy: vy0,
            active: true,
            visual,
            trailTimer: 0
        });
        soundManager.playDash();
        this.tweens.add({
            targets: this.boss,
            scaleX: this.bossBaseScale * 1.12,
            scaleY: this.bossBaseScale * 0.90,
            duration: 95,
            yoyo: true
        });
    }
    updateSpearProjectiles(dt) {
        if (this.spearProjectiles.length === 0) return;
        const arena = this.level.boss.arena;
        const grav = TERRA_SPEAR_GRAVITY;
        for(let i = this.spearProjectiles.length - 1; i >= 0; i--){
            const proj = this.spearProjectiles[i];
            if (!proj.active) continue;
            proj.vy += grav * dt;
            proj.x += proj.vx * dt;
            proj.y += proj.vy * dt;
            proj.visual.setPosition(proj.x, proj.y);
            proj.visual.setRotation(Math.atan2(proj.vy, proj.vx));
            proj.trailTimer += dt;
            if (proj.trailTimer >= 0.06) {
                proj.trailTimer = 0;
                const p = this.add.image(proj.x, proj.y, 'p_circle').setTint(i % 2 === 0 ? 0xd9a441 : 0xe05246).setScale(0.28, 0.16).setRotation(Math.atan2(proj.vy, proj.vx)).setAlpha(0.72).setDepth(14);
                this.hudCam.ignore(p);
                this.tweens.add({
                    targets: p,
                    scaleX: 0.06,
                    scaleY: 0.06,
                    alpha: 0,
                    duration: 180,
                    onComplete: ()=>p.destroy()
                });
            }
            if (this.bossActive && this.screenState === 'boss') {
                const dist = Phaser.Math.Distance.Between(this.hero.x, this.hero.y - 38, proj.x, proj.y);
                if (dist < 34) {
                    this.damageHero(this.hero.x < proj.x ? -1 : 1);
                    this.spawnDustBurst(proj.x, proj.y, 6, 0xd9a441);
                    proj.visual.destroy();
                    proj.active = false;
                    this.spearProjectiles.splice(i, 1);
                    continue;
                }
            }
            if (proj.y >= arena.floorY - 8 || proj.x <= arena.leftWallX + 12 || proj.x >= arena.rightWallX - 12) {
                this.spawnDustBurst(proj.x, Math.min(proj.y, arena.floorY), 6, 0xd9a86c);
                proj.visual.destroy();
                proj.active = false;
                this.spearProjectiles.splice(i, 1);
            }
        }
    }
    clearSpearProjectiles() {
        for (const proj of this.spearProjectiles){
            if (proj.visual && proj.visual.active) {
                proj.visual.destroy();
            }
        }
        this.spearProjectiles = [];
    }
    updateDragonBoss(dt) {
        const arena = this.level.boss.arena;
        const body = this.boss.body;
        body.setAllowGravity(false);
        this.bossTimer -= dt;
        const minBossX = arena.leftWallX + 165;
        const maxBossX = arena.rightWallX - 185;
        const hoverMaxX = arena.girlfriendBalconyX - 185;
        if (this.bossPhase === 'intro') {
            body.setVelocity(0, 0);
            this.boss.y = arena.floorY - 195 + Math.sin(this.time.now * 0.005) * 10;
            this.boss.x = Phaser.Math.Clamp(this.boss.x, minBossX, maxBossX);
            if (this.bossTimer <= 0) {
                this.hideSpeech();
                this.enterDragonEmberRain();
            }
        } else if (this.bossPhase === 'ember_rain') {
            body.setVelocity(0, 0);
            const hoverY = arena.floorY - 295 + Math.sin(this.time.now * 0.0065) * 16;
            this.boss.y = Phaser.Math.Linear(this.boss.y, hoverY, Math.min(1, dt * 5.5));
            const moveSpeed = 175 + (this.bossMaxHp - this.bossHp) * 18;
            this.boss.x += this.dragonMoveDir * moveSpeed * dt;
            if (this.boss.x <= minBossX) {
                this.boss.x = minBossX;
                this.dragonMoveDir = 1;
            } else if (this.boss.x >= hoverMaxX) {
                this.boss.x = hoverMaxX;
                this.dragonMoveDir = -1;
            }
            this.bossDir = this.hero.x < this.boss.x ? -1 : 1;
            this.boss.setFlipX(this.bossDir > 0);
            this.boss.setRotation(Math.sin(this.time.now * 0.01) * 0.05);
            this.dragonShotCooldown -= dt;
            if (this.dragonShotsLeft > 0 && this.dragonShotCooldown <= 0) {
                this.spawnEmberProjectile(this.dragonShotsLeft);
                this.dragonShotsLeft -= 1;
                const shotGap = this.bossHp <= 2 ? 0.36 : 0.42;
                this.dragonShotCooldown = this.dragonShotsLeft > 0 ? shotGap : 0.48;
            } else if (this.dragonShotsLeft <= 0 && this.dragonShotCooldown <= 0 || this.bossTimer <= 0) {
                this.enterDragonSwoop();
            }
        } else if (this.bossPhase === 'swoop') {
            body.setVelocity(0, 0);
            this.dragonSwoopElapsed += dt;
            if (this.dragonSwoopWinding) {
                this.dragonSwoopDir = this.hero.x < this.boss.x ? -1 : 1;
                this.bossDir = this.dragonSwoopDir;
                this.boss.setFlipX(this.dragonSwoopDir > 0);
                this.bossExclamation.setPosition(this.boss.x, this.boss.y - 175).setVisible(true);
                this.boss.setRotation(Math.sin(this.time.now * 0.055) * 0.10);
                const prepY = arena.floorY - 220;
                this.boss.y = Phaser.Math.Linear(this.boss.y, prepY, Math.min(1, dt * 6));
                this.boss.x = Phaser.Math.Clamp(this.boss.x, minBossX, maxBossX);
                if (this.dragonSwoopElapsed >= DRAGON_SWOOP_WINDUP) {
                    this.dragonSwoopWinding = false;
                    this.dragonSwoopElapsed = 0;
                    this.bossTimer = 2.6;
                    this.bossExclamation.setVisible(false);
                    this.boss.setRotation(this.dragonSwoopDir * 0.12);
                    soundManager.playBossRoll();
                    this.spawnSparkleBurst(this.boss.x, this.boss.y - 70, 8, 0xff7b29);
                }
            } else {
                const swoopSpeed = 520 + (this.bossMaxHp - this.bossHp) * 35;
                const lowSweepY = arena.floorY - 24;
                this.boss.y = Phaser.Math.Linear(this.boss.y, lowSweepY, Math.min(1, dt * 9));
                this.boss.x += this.dragonSwoopDir * swoopSpeed * dt;
                this.boss.setFlipX(this.dragonSwoopDir > 0);
                this.boss.setRotation(this.dragonSwoopDir * 0.10);
                const reachedEdge = this.dragonSwoopDir < 0 && this.boss.x <= minBossX || this.dragonSwoopDir > 0 && this.boss.x >= maxBossX;
                if (reachedEdge || this.bossTimer <= 0) {
                    this.boss.x = Phaser.Math.Clamp(this.boss.x, minBossX, maxBossX);
                    this.enterDragonLandDizzy();
                }
            }
        } else if (this.bossPhase === 'land_dizzy') {
            body.setVelocity(0, 0);
            this.boss.x = Phaser.Math.Clamp(this.boss.x, minBossX, maxBossX);
            this.boss.y = arena.floorY;
            this.updateDizzyStars(this.boss.x, this.boss.y - 165);
            if (!this.bossHasShownWeakHint) {
                this.bossHintContainer.setVisible(true);
            }
            if (this.bossTimer <= 0) {
                this.hideDizzyVisuals();
                this.boss.setTexture('dragon');
                this.boss.setOrigin(0.5, 1);
                this.boss.setScale(this.bossBaseScale);
                this.boss.setRotation(0);
                this.syncBossHitbox('normal');
                this.enterDragonEmberRain();
            }
        } else if (this.bossPhase === 'hurt') {
            body.setVelocity(0, 0);
            this.boss.x = Phaser.Math.Clamp(this.boss.x, minBossX, maxBossX);
            const retreatY = arena.floorY - 240;
            this.boss.y = Phaser.Math.Linear(this.boss.y, retreatY, Math.min(1, dt * 5.5));
            if (this.bossTimer <= 0) {
                this.boss.clearTint().setTintMode(Phaser.TintModes.MULTIPLY);
                this.boss.setTexture('dragon');
                this.boss.setOrigin(0.5, 1);
                this.boss.setScale(this.bossBaseScale);
                this.boss.setRotation(0);
                this.syncBossHitbox('normal');
                this.enterDragonEmberRain();
            }
        }
    }
    getDragonEmberCount() {
        if (this.bossHp <= 1) return 6;
        if (this.bossHp <= 3) return 5;
        return 4;
    }
    enterDragonEmberRain() {
        const arena = this.level.boss.arena;
        this.bossPhase = 'ember_rain';
        this.dragonShotsLeft = this.getDragonEmberCount();
        this.dragonShotCooldown = 0.38;
        this.bossTimer = 5.0;
        this.bossDir = this.hero.x < this.boss.x ? -1 : 1;
        this.dragonMoveDir = this.boss.x > (arena.leftWallX + arena.rightWallX) / 2 ? -1 : 1;
        this.boss.setTexture('dragon');
        this.boss.setOrigin(0.5, 1);
        this.boss.setScale(this.bossBaseScale);
        this.boss.setFlipX(this.bossDir > 0);
        this.boss.setRotation(0);
        this.syncBossHitbox('normal');
        soundManager.playSporeWarn();
    }
    enterDragonSwoop() {
        this.bossPhase = 'swoop';
        this.dragonShotsLeft = 0;
        this.dragonSwoopWinding = true;
        this.dragonSwoopElapsed = 0;
        this.dragonSwoopDir = this.hero.x < this.boss.x ? -1 : 1;
        this.bossDir = this.dragonSwoopDir;
        this.bossTimer = DRAGON_SWOOP_WINDUP + 2.6;
        const body = this.boss.body;
        body.setVelocity(0, 0);
        this.boss.setTexture('dragon');
        this.boss.setOrigin(0.5, 1);
        this.boss.setScale(this.bossBaseScale);
        this.boss.setFlipX(this.dragonSwoopDir > 0);
        this.boss.setRotation(0);
        this.syncBossHitbox('normal');
        soundManager.playSporeWarn();
    }
    enterDragonLandDizzy() {
        const arena = this.level.boss.arena;
        this.bossPhase = 'land_dizzy';
        this.bossTimer = DRAGON_DIZZY_SEC;
        this.dragonSwoopWinding = false;
        this.bossExclamation.setVisible(false);
        const body = this.boss.body;
        body.setVelocity(0, 0);
        this.boss.setTexture('dragon_dizzy');
        this.boss.setOrigin(0.5, 1);
        this.boss.setScale(this.bossBaseScale * 1.03);
        this.boss.setRotation(0);
        this.boss.y = arena.floorY;
        this.syncBossHitbox('dizzy');
        soundManager.playBossCrash();
        vibrate(32);
        this.cameras.main.shake(220, 0.012);
        this.spawnDustBurst(this.boss.x, arena.floorY, 16, 0xffa94d);
        this.spawnSparkleBurst(this.boss.x, this.boss.y - 110, 12, 0xffe066);
    }
    spawnEmberProjectile(shotRemaining) {
        const arena = this.level.boss.arena;
        const totalShots = this.getDragonEmberCount();
        const shotIndex = totalShots - shotRemaining;
        const startX = this.boss.x + this.bossDir * 68;
        const startY = this.boss.y - 72;
        const spread = (shotIndex - (totalShots - 1) / 2) * 76;
        const targetX = Phaser.Math.Clamp(this.hero.x + spread, arena.leftWallX + 56, arena.rightWallX - 56);
        const vy0 = -240 - shotIndex % 3 * 42;
        const grav = DRAGON_EMBER_GRAVITY;
        const dy = Math.max(40, arena.floorY - startY);
        const flightT = (-vy0 + Math.sqrt(vy0 * vy0 + 2 * grav * dy)) / grav;
        const vx = Phaser.Math.Clamp((targetX - startX) / Math.max(0.55, flightT), -460, 460);
        const visual = this.add.image(startX, startY, 'p_ember').setOrigin(0.5).setScale(0.95).setDepth(15);
        this.hudCam.ignore(visual);
        this.emberProjectiles.push({
            x: startX,
            y: startY,
            vx,
            vy: vy0,
            active: true,
            visual,
            trailTimer: 0,
            spinSpeed: (shotIndex % 2 === 0 ? 1 : -1) * 7.5
        });
        soundManager.playFireball();
        this.tweens.add({
            targets: this.boss,
            scaleX: this.bossBaseScale * 1.09,
            scaleY: this.bossBaseScale * 0.92,
            duration: 90,
            yoyo: true
        });
    }
    updateEmberProjectiles(dt) {
        if (this.emberProjectiles.length === 0) return;
        const arena = this.level.boss.arena;
        const grav = DRAGON_EMBER_GRAVITY;
        for(let i = this.emberProjectiles.length - 1; i >= 0; i--){
            const proj = this.emberProjectiles[i];
            if (!proj.active) continue;
            proj.vy += grav * dt;
            proj.x += proj.vx * dt;
            proj.y += proj.vy * dt;
            proj.visual.setPosition(proj.x, proj.y);
            proj.visual.rotation += proj.spinSpeed * dt;
            proj.trailTimer += dt;
            if (proj.trailTimer >= 0.055) {
                proj.trailTimer = 0;
                const p = this.add.image(proj.x, proj.y, i % 2 === 0 ? 'p_circle' : 'p_star').setTint(i % 2 === 0 ? 0xff7b29 : 0xffe066).setScale(0.26).setAlpha(0.76).setDepth(14);
                this.hudCam.ignore(p);
                this.tweens.add({
                    targets: p,
                    scale: 0.05,
                    alpha: 0,
                    duration: 190,
                    onComplete: ()=>p.destroy()
                });
            }
            if (this.bossActive && this.screenState === 'boss') {
                const dist = Phaser.Math.Distance.Between(this.hero.x, this.hero.y - 38, proj.x, proj.y);
                if (dist < 34) {
                    this.damageHero(this.hero.x < proj.x ? -1 : 1);
                    this.spawnDustBurst(proj.x, proj.y, 6, 0xff7b29);
                    proj.visual.destroy();
                    proj.active = false;
                    this.emberProjectiles.splice(i, 1);
                    continue;
                }
            }
            if (proj.y >= arena.floorY - 8 || proj.x <= arena.leftWallX + 12 || proj.x >= arena.rightWallX - 12) {
                this.spawnDustBurst(proj.x, Math.min(proj.y, arena.floorY), 6, 0xff9f2e);
                proj.visual.destroy();
                proj.active = false;
                this.emberProjectiles.splice(i, 1);
            }
        }
    }
    clearEmberProjectiles() {
        for (const proj of this.emberProjectiles){
            if (proj.visual && proj.visual.active) {
                proj.visual.destroy();
            }
        }
        this.emberProjectiles = [];
    }
    updateHedgehogBoss(dt) {
        const arena = this.level.boss.arena;
        const isCone = this.level.boss.kind === 'cone';
        const body = this.boss.body;
        this.bossTimer -= dt;
        if (this.bossPhase === 'intro') {
            body.setVelocityX(0);
            if (this.bossTimer <= 0) {
                this.hideSpeech();
                this.enterHedgehogTelegraph();
            }
        } else if (this.bossPhase === 'telegraph') {
            body.setVelocityX(0);
            this.bossExclamation.setPosition(this.boss.x, this.boss.y - (isCone ? 175 : 135)).setVisible(true);
            this.boss.setRotation(Math.sin(this.time.now * 0.05) * 0.14);
            if (this.bossTimer <= 0) {
                this.bossExclamation.setVisible(false);
                this.bossPhase = 'rolling';
                this.bossTimer = 4.0;
                soundManager.playBossRoll();
            }
        } else if (this.bossPhase === 'rolling') {
            const rollSpeed = isCone ? 430 + (this.bossMaxHp - this.bossHp) * 50 : 450 + (this.bossMaxHp - this.bossHp) * 55;
            body.setVelocityX(this.bossDir * rollSpeed);
            if (isCone) {
                this.boss.setFlipX(this.bossDir > 0);
                this.boss.setRotation(this.bossDir * 0.24);
            } else {
                this.boss.rotation += this.bossDir * 14 * dt;
            }
            const hitWallLine = this.bossDir < 0 && this.boss.x <= arena.leftWallX + 76 || this.bossDir > 0 && this.boss.x >= arena.rightWallX - 76;
            const blockedByObstacle = this.bossTimer < 3.85 && (this.bossDir > 0 && body.blocked.right || this.bossDir < 0 && body.blocked.left);
            if (hitWallLine || blockedByObstacle) {
                this.onBossHitWall(this.bossDir < 0 ? 'left' : 'right');
            }
        } else if (this.bossPhase === 'dizzy') {
            body.setVelocityX(body.velocity.x * 0.88);
            this.updateDizzyStars(this.boss.x, this.boss.y - (isCone ? 172 : 152));
            if (!this.bossHasShownWeakHint) {
                this.bossHintContainer.setVisible(true);
            }
            if (this.bossTimer <= 0) {
                this.hideDizzyVisuals();
                this.enterHedgehogTelegraph();
            }
        } else if (this.bossPhase === 'hurt') {
            body.setVelocityX(0);
            if (this.bossTimer <= 0) {
                this.boss.clearTint().setTintMode(Phaser.TintModes.MULTIPLY);
                if (isCone) {
                    this.boss.setTexture('cone');
                    this.boss.setScale(this.bossBaseScale);
                    this.boss.setRotation(0);
                }
                this.enterHedgehogTelegraph();
            }
        }
    }
    enterHedgehogTelegraph() {
        const arena = this.level.boss.arena;
        const isCone = this.level.boss.kind === 'cone';
        this.bossPhase = 'telegraph';
        this.bossTimer = 0.78;
        this.bossDir = this.hero.x < this.boss.x ? -1 : 1;
        this.boss.stop();
        if (isCone) {
            this.boss.setTexture('cone');
            this.boss.setOrigin(0.5, 1);
            this.boss.setScale(this.bossBaseScale);
            this.boss.setFlipX(this.bossDir > 0);
            this.boss.setRotation(0);
            this.boss.y = arena.floorY;
            this.syncBossHitbox('normal');
        } else {
            this.boss.setTexture('boss_roll');
            this.boss.setOrigin(0.5, 0.5);
            this.boss.setScale(BOSS_ROLL_SCALE);
            this.boss.y = arena.floorY - 48;
            this.syncBossHitbox('roll');
        }
        this.spawnDustBurst(this.boss.x, arena.floorY, 8, 0xe8d5b7);
        soundManager.playBossRoll();
    }
    onBossHitWall(side) {
        const kind = this.level.boss.kind;
        if (kind === 'terra_general' && this.bossPhase === 'charge' && !this.terraChargeWinding) {
            this.onTerraGeneralHitWall(side);
            return;
        }
        if (kind !== 'hedgehog' && kind !== 'cone' || this.bossPhase !== 'rolling') return;
        if (side === 'left' && this.bossDir > 0 || side === 'right' && this.bossDir < 0) return;
        const isCone = kind === 'cone';
        const arena = this.level.boss.arena;
        this.bossPhase = 'dizzy';
        this.bossTimer = isCone ? 4.4 : 4.2;
        const body = this.boss.body;
        body.setVelocity(side === 'left' ? 120 : -120, -240);
        this.boss.setTexture(isCone ? 'cone_dizzy' : 'boss_dizzy');
        this.boss.setOrigin(0.5, 1);
        this.boss.setScale(isCone ? this.bossBaseScale * 0.94 : this.bossBaseScale);
        this.boss.setRotation(0);
        this.boss.setFlipX(side === 'right');
        this.boss.y = arena.floorY;
        this.syncBossHitbox('dizzy');
        soundManager.playBossCrash();
        vibrate(30);
        this.cameras.main.shake(220, 0.012);
        this.spawnDustBurst(side === 'left' ? arena.leftWallX + 24 : arena.rightWallX - 24, arena.floorY - 40, 14, 0xfff0c9);
    }
    updateWitchBoss(dt) {
        const arena = this.level.boss.arena;
        const body = this.boss.body;
        body.setAllowGravity(false);
        this.bossTimer -= dt;
        if (this.bossPhase === 'intro') {
            body.setVelocity(0, 0);
            this.boss.y = arena.floorY - 190 + Math.sin(this.time.now * 0.005) * 10;
            if (this.bossTimer <= 0) {
                this.hideSpeech();
                this.enterWitchSporeWarn();
            }
        } else if (this.bossPhase === 'spore_warn') {
            const targetY = arena.floorY - 295;
            this.boss.y = Phaser.Math.Linear(this.boss.y, targetY, Math.min(1, dt * 6));
            this.boss.x += Math.sin(this.time.now * 0.004) * 55 * dt;
            this.boss.setFlipX(this.hero.x > this.boss.x);
            this.boss.setRotation(Math.sin(this.time.now * 0.025) * 0.08);
            body.setVelocity(0, 0);
            if (this.bossTimer <= 0) {
                this.bossPhase = 'spore_rain';
                this.bossTimer = 1.25;
                this.boss.setRotation(0);
            }
        } else if (this.bossPhase === 'spore_rain') {
            const targetY = arena.floorY - 280 + Math.sin(this.time.now * 0.007) * 14;
            this.boss.y = Phaser.Math.Linear(this.boss.y, targetY, Math.min(1, dt * 5));
            body.setVelocity(0, 0);
            if (this.bossTimer <= 0) {
                this.enterWitchSwoopWarn();
            }
        } else if (this.bossPhase === 'swoop_warn') {
            body.setVelocity(0, 0);
            this.bossExclamation.setPosition(this.boss.x, this.boss.y - 175).setVisible(true);
            this.boss.setFlipX(this.bossDir > 0);
            this.boss.setRotation(this.bossDir * 0.14);
            if (this.bossTimer <= 0) {
                this.bossExclamation.setVisible(false);
                this.bossPhase = 'swoop';
                this.bossTimer = 2.85;
                this.bossHintContainer.setVisible(true);
                soundManager.playBossRoll();
            }
        } else if (this.bossPhase === 'swoop') {
            const swoopSpeed = 235 + (this.bossMaxHp - this.bossHp) * 35;
            const targetY = arena.floorY - 72 + Math.sin(this.time.now * 0.009) * 18;
            this.boss.y = Phaser.Math.Linear(this.boss.y, targetY, Math.min(1, dt * 6.5));
            this.boss.x += this.bossDir * swoopSpeed * dt;
            this.boss.setFlipX(this.bossDir > 0);
            this.boss.setRotation(this.bossDir * 0.08);
            if (this.boss.x <= arena.leftWallX + 115) {
                this.boss.x = arena.leftWallX + 115;
                this.bossDir = 1;
            } else if (this.boss.x >= arena.rightWallX - 115) {
                this.boss.x = arena.rightWallX - 115;
                this.bossDir = -1;
            }
            body.setVelocity(0, 0);
            if (this.bossTimer <= 0) {
                this.bossHintContainer.setVisible(false);
                this.enterWitchSporeWarn();
            }
        } else if (this.bossPhase === 'hurt') {
            body.setVelocity(0, 0);
            const retreatY = arena.floorY - 260;
            this.boss.y = Phaser.Math.Linear(this.boss.y, retreatY, Math.min(1, dt * 5));
            if (this.bossTimer <= 0) {
                this.boss.clearTint().setTintMode(Phaser.TintModes.MULTIPLY);
                this.boss.setScale(this.bossBaseScale);
                this.enterWitchSporeWarn();
            }
        }
    }
    enterWitchSporeWarn() {
        const arena = this.level.boss.arena;
        this.bossPhase = 'spore_warn';
        this.bossTimer = 0.65;
        this.bossHintContainer.setVisible(false);
        soundManager.playSporeWarn();
        const count = 4 + (this.bossMaxHp - this.bossHp > 0 ? 1 : 0);
        const span = arena.rightWallX - arena.leftWallX - 170;
        const baseLeft = arena.leftWallX + 85;
        for(let i = 0; i < count; i++){
            const sx = baseLeft + span * (i + 0.5) / count + Phaser.Math.Between(-28, 28);
            const targetY = arena.floorY;
            const ring = this.add.circle(sx, targetY - 4, 28, 0x9dff4d, 0.22).setStrokeStyle(3, 0xb85cff, 0.95).setScale(1, 0.42).setDepth(8);
            const beam = this.add.rectangle(sx, targetY - 210, 6, 420, 0x9dff4d, 0.22).setDepth(7);
            const orb = this.add.circle(sx, targetY - 440, 18, 0x7aff3b, 0.95).setStrokeStyle(3.5, 0x56198f, 1).setDepth(14).setVisible(false);
            this.hudCam.ignore(ring);
            this.hudCam.ignore(beam);
            this.hudCam.ignore(orb);
            this.sporeDrops.push({
                x: sx,
                targetY,
                y: targetY - 440,
                warnTimer: 0.6,
                falling: false,
                active: true,
                ring,
                beam,
                orb
            });
        }
    }
    enterWitchSwoopWarn() {
        this.bossPhase = 'swoop_warn';
        this.bossTimer = 0.6;
        this.bossDir = this.hero.x < this.boss.x ? -1 : 1;
        soundManager.playSporeWarn();
    }
    updateSporeDrops(dt) {
        if (this.sporeDrops.length === 0) return;
        for(let i = this.sporeDrops.length - 1; i >= 0; i--){
            const sp = this.sporeDrops[i];
            if (!sp.active) continue;
            if (!sp.falling) {
                sp.warnTimer -= dt;
                const p = 1 - Phaser.Math.Clamp(sp.warnTimer / 0.6, 0, 1);
                sp.ring.setScale(0.7 + p * 0.55, (0.7 + p * 0.55) * 0.42);
                sp.ring.setAlpha(0.45 + Math.sin(p * Math.PI * 5) * 0.35);
                sp.beam.setAlpha(0.12 + p * 0.24);
                if (sp.warnTimer <= 0) {
                    sp.falling = true;
                    sp.beam.setVisible(false);
                    sp.orb.setVisible(true);
                }
            } else {
                sp.y += 560 * dt;
                sp.orb.setPosition(sp.x, sp.y);
                if (this.bossActive && this.screenState === 'boss') {
                    const dist = Phaser.Math.Distance.Between(this.hero.x, this.hero.y - 38, sp.x, sp.y);
                    if (dist < 38) {
                        this.damageHero(this.hero.x < sp.x ? -1 : 1);
                    }
                }
                if (sp.y >= sp.targetY - 14) {
                    this.spawnDustBurst(sp.x, sp.targetY, 6, 0x9dff4d);
                    sp.ring.destroy();
                    sp.beam.destroy();
                    sp.orb.destroy();
                    sp.active = false;
                    this.sporeDrops.splice(i, 1);
                }
            }
        }
    }
    clearSporeDrops() {
        for (const sp of this.sporeDrops){
            sp.ring.destroy();
            sp.beam.destroy();
            sp.orb.destroy();
        }
        this.sporeDrops = [];
    }
    updateScorpionBoss(dt) {
        const arena = this.level.boss.arena;
        const body = this.boss.body;
        this.bossTimer -= dt;
        if (this.bossPhase === 'intro') {
            body.setVelocityX(0);
            if (this.bossTimer <= 0) {
                this.hideSpeech();
                this.enterScorpionBurrow();
            }
        } else if (this.bossPhase === 'burrow') {
            body.setVelocityX(0);
            const p = 1 - Phaser.Math.Clamp(this.bossTimer / 0.55, 0, 1);
            this.boss.setScale(this.bossBaseScale * (1 + p * 0.12), this.bossBaseScale * Math.max(0.08, 1 - p));
            this.boss.setAlpha(Math.max(0, 1 - p * 1.15));
            if (this.bossTimer <= 0) {
                this.boss.setVisible(false);
                this.enterScorpionBurrowWarn();
            }
        } else if (this.bossPhase === 'burrow_warn') {
            body.setVelocityX(0);
            const p = 1 - Phaser.Math.Clamp(this.bossTimer / 0.6, 0, 1);
            if (this.burrowMound) {
                this.burrowMound.setScale(0.75 + p * 0.45, 0.7 + p * 0.45);
                this.burrowMound.setX(this.burrowTargetX + Math.sin(this.time.now * 0.06) * 4);
            }
            if (this.burrowRing) {
                this.burrowRing.setScale(0.8 + p * 0.5, (0.8 + p * 0.5) * 0.38);
                this.burrowRing.setAlpha(0.5 + Math.sin(p * Math.PI * 6) * 0.35);
            }
            if (this.bossTimer <= 0) {
                this.clearBurrowWarning();
                this.enterScorpionEmerge();
            }
        } else if (this.bossPhase === 'emerge') {
            body.setVelocityX(0);
            if (this.bossTimer <= 0) {
                this.enterScorpionTailWarn();
            }
        } else if (this.bossPhase === 'tail_warn') {
            body.setVelocityX(0);
            this.bossDir = this.hero.x < this.boss.x ? -1 : 1;
            this.boss.setFlipX(this.bossDir > 0);
            this.boss.setRotation(-this.bossDir * 0.12);
            this.bossExclamation.setPosition(this.boss.x, this.boss.y - 160).setVisible(true);
            if (this.bossTimer <= 0) {
                this.bossExclamation.setVisible(false);
                this.enterScorpionTailSwipe();
            }
        } else if (this.bossPhase === 'tail_swipe') {
            const swipeSpeed = 520 + (this.bossMaxHp - this.bossHp) * 45;
            body.setVelocityX(this.bossDir * swipeSpeed);
            this.boss.setRotation(this.bossDir * 0.14);
            if (this.tailSwipeArc) {
                this.tailSwipeArc.setPosition(this.boss.x + this.bossDir * 52, this.boss.y - 84);
            }
            const stingerX = this.boss.x + this.bossDir * 56;
            for (const pillar of this.arenaPillars){
                if (Math.abs(stingerX - pillar.def.x) <= 44) {
                    this.enterScorpionStuck(pillar.def.x);
                    return;
                }
            }
            if (this.bossDir < 0 && this.boss.x <= arena.leftWallX + 86 || this.bossDir > 0 && this.boss.x >= arena.rightWallX - 86 || this.bossTimer <= 0) {
                this.clearTailSwipeVisual();
                body.setVelocityX(0);
                this.boss.setRotation(0);
                this.enterScorpionBurrow();
            }
        } else if (this.bossPhase === 'stuck') {
            body.setVelocityX(0);
            this.boss.setRotation(this.bossDir * (0.20 + Math.sin(this.time.now * 0.03) * 0.05));
            this.updateDizzyStars(this.boss.x - this.bossDir * 12, this.boss.y - 155);
            this.bossHintContainer.setVisible(true);
            if (this.bossTimer <= 0) {
                this.hideDizzyVisuals();
                this.boss.setRotation(0);
                this.spawnDustBurst(this.scorpionStuckPillarX, arena.floorY - 60, 10, 0xf2c879);
                this.enterScorpionBurrow();
            }
        } else if (this.bossPhase === 'hurt') {
            body.setVelocityX(0);
            if (this.bossTimer <= 0) {
                this.boss.clearTint().setTintMode(Phaser.TintModes.MULTIPLY);
                this.boss.setRotation(0);
                this.enterScorpionBurrow();
            }
        }
    }
    enterScorpionBurrow() {
        const arena = this.level.boss.arena;
        this.bossPhase = 'burrow';
        this.bossTimer = 0.55;
        this.bossHintContainer.setVisible(false);
        this.clearTailSwipeVisual();
        soundManager.playBurrow();
        this.spawnDustBurst(this.boss.x, arena.floorY, 12, 0xe8b55d);
    }
    enterScorpionBurrowWarn() {
        const arena = this.level.boss.arena;
        this.bossPhase = 'burrow_warn';
        this.bossTimer = 0.6;
        this.burrowTargetX = Phaser.Math.Clamp(this.hero.x, arena.leftWallX + 110, arena.rightWallX - 110);
        this.burrowMound = this.add.graphics().setDepth(9);
        this.burrowMound.fillStyle(0xd99b43, 1);
        this.burrowMound.fillEllipse(0, -6, 86, 30);
        this.burrowMound.fillStyle(0xf5cf76, 0.9);
        this.burrowMound.fillEllipse(-8, -12, 42, 14);
        this.burrowMound.lineStyle(3, 0x6b350a, 1);
        this.burrowMound.strokeEllipse(0, -6, 86, 30);
        this.burrowMound.setPosition(this.burrowTargetX, arena.floorY);
        this.burrowRing = this.add.circle(this.burrowTargetX, arena.floorY - 4, 48, 0xff7b29, 0.22).setStrokeStyle(3.5, 0xff3b1f, 0.95).setScale(1, 0.38).setDepth(8);
        this.hudCam.ignore(this.burrowMound);
        this.hudCam.ignore(this.burrowRing);
        soundManager.playBurrow();
    }
    clearBurrowWarning() {
        if (this.burrowMound) {
            this.burrowMound.destroy();
            this.burrowMound = undefined;
        }
        if (this.burrowRing) {
            this.burrowRing.destroy();
            this.burrowRing = undefined;
        }
    }
    enterScorpionEmerge() {
        const arena = this.level.boss.arena;
        this.bossPhase = 'emerge';
        this.bossTimer = 0.62;
        this.bossDir = this.hero.x < this.burrowTargetX ? -1 : 1;
        this.boss.setVisible(true);
        this.boss.setAlpha(1);
        this.boss.setScale(this.bossBaseScale * 0.85, this.bossBaseScale * 1.18);
        this.boss.setFlipX(this.bossDir > 0);
        this.boss.setRotation(0);
        this.boss.setPosition(this.burrowTargetX, arena.floorY);
        this.syncBossHitbox('normal');
        this.tweens.add({
            targets: this.boss,
            scaleX: this.bossBaseScale,
            scaleY: this.bossBaseScale,
            duration: 240,
            ease: 'Back.easeOut'
        });
        soundManager.playBossRoll();
        this.cameras.main.shake(150, 0.008);
        this.spawnDustBurst(this.burrowTargetX, arena.floorY, 16, 0xf2c879);
    }
    enterScorpionTailWarn() {
        this.bossPhase = 'tail_warn';
        this.bossTimer = 0.62;
        this.bossDir = this.hero.x < this.boss.x ? -1 : 1;
        this.boss.setFlipX(this.bossDir > 0);
        soundManager.playSporeWarn();
    }
    enterScorpionTailSwipe() {
        this.bossPhase = 'tail_swipe';
        this.bossTimer = 0.72;
        soundManager.playDash();
        this.clearTailSwipeVisual();
        this.tailSwipeArc = this.add.graphics().setDepth(14);
        this.tailSwipeArc.fillStyle(0xa83cff, 0.36);
        this.tailSwipeArc.fillCircle(0, 0, 34);
        this.tailSwipeArc.lineStyle(4, 0xffd24c, 0.95);
        this.tailSwipeArc.strokeCircle(0, 0, 36);
        this.tailSwipeArc.setPosition(this.boss.x + this.bossDir * 52, this.boss.y - 84);
        this.hudCam.ignore(this.tailSwipeArc);
    }
    clearTailSwipeVisual() {
        if (this.tailSwipeArc) {
            this.tailSwipeArc.destroy();
            this.tailSwipeArc = undefined;
        }
    }
    enterScorpionStuck(pillarX) {
        const arena = this.level.boss.arena;
        this.clearTailSwipeVisual();
        this.bossPhase = 'stuck';
        this.bossTimer = 2.25;
        this.scorpionStuckPillarX = pillarX;
        const body = this.boss.body;
        body.setVelocity(0, 0);
        this.boss.x = pillarX - this.bossDir * 52;
        this.boss.y = arena.floorY;
        soundManager.playPillarJam();
        vibrate(32);
        this.cameras.main.shake(220, 0.013);
        this.spawnDustBurst(pillarX, arena.floorY - 76, 16, 0xf5d487);
        this.spawnSparkleBurst(pillarX, arena.floorY - 84, 10, 0xc77dff);
    }
    updateDizzyStars(cx, cy) {
        const t = this.time.now * 0.006;
        for(let i = 0; i < this.dizzyStars.length; i++){
            const angle = t + i * Math.PI * 2 / 3;
            this.dizzyStars[i].setVisible(true).setPosition(cx + Math.cos(angle) * 44, cy + Math.sin(angle) * 14);
        }
    }
    hideDizzyVisuals() {
        this.dizzyStars.forEach((s)=>s.setVisible(false));
        this.bossHintContainer.setVisible(false);
    }
    onHeroBossOverlap() {
        if (!this.bossActive || this.bossPhase === 'defeated' || this.bossPhase === 'intro') return;
        if (this.bossPhase === 'burrow' || this.bossPhase === 'burrow_warn' || this.bossPhase === 'hurt') return;
        const heroBody = this.hero.body;
        const bossBody = this.boss.body;
        const kind = this.level.boss.kind;
        if (kind === 'hedgehog' || kind === 'cone') {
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
            return;
        }
        if (kind === 'hotpot') {
            if (this.bossPhase === 'overheated') {
                const heroFeetY = heroBody.bottom;
                const bossMidY = bossBody.top + bossBody.height * 0.65;
                if (heroBody.velocity.y >= -40 && heroFeetY <= bossMidY + 28) {
                    this.stompBoss();
                }
                return;
            }
            if (this.bossPhase === 'telegraph' || this.bossPhase === 'jump_slam' || this.bossPhase === 'oil_splash') {
                this.damageHero(this.hero.x < this.boss.x ? -1 : 1);
            }
            return;
        }
        if (kind === 'bianlian') {
            if (this.bossPhase === 'face_change') {
                const heroFeetY = heroBody.bottom;
                const bossMidY = bossBody.top + bossBody.height * 0.65;
                if (heroBody.velocity.y >= -40 && heroFeetY <= bossMidY + 28) {
                    this.stompBoss();
                }
                return;
            }
            if (this.bossPhase === 'fan_wave') {
                this.damageHero(this.hero.x < this.boss.x ? -1 : 1);
            }
            return;
        }
        if (kind === 'lotusking') {
            if (this.bossPhase === 'bloom_open') {
                const heroFeetY = heroBody.bottom;
                const bossMidY = bossBody.top + bossBody.height * 0.65;
                if (heroBody.velocity.y >= -40 && heroFeetY <= bossMidY + 28) {
                    this.stompBoss();
                }
                return;
            }
            if (this.bossPhase === 'petal_barrage') {
                this.damageHero(this.hero.x < this.boss.x ? -1 : 1);
            }
            return;
        }
        if (kind === 'iceking') {
            if (this.bossPhase === 'shield_down') {
                const heroFeetY = heroBody.bottom;
                const bossMidY = bossBody.top + bossBody.height * 0.65;
                if (heroBody.velocity.y >= -40 && heroFeetY <= bossMidY + 28) {
                    this.stompBoss();
                }
                return;
            }
            if (this.bossPhase === 'shield_up') {
                const heroFeetY = heroBody.bottom;
                const bossMidY = bossBody.top + bossBody.height * 0.65;
                const pushDir = this.hero.x < this.boss.x ? -1 : 1;
                this.endDashIfActive();
                this.endGlideIfActive();
                if (heroBody.velocity.y >= -40 && heroFeetY <= bossMidY + 34) {
                    heroBody.setVelocity(pushDir * 220, -480);
                    soundManager.playClick();
                    this.spawnSparkleBurst(this.hero.x, this.hero.y, 8, 0x9be8ff);
                } else {
                    heroBody.setVelocity(pushDir * 240, -180);
                    this.spawnDustBurst(this.hero.x, this.hero.y - 36, 4, 0xb8f0ff);
                }
                return;
            }
            if (this.bossPhase === 'snowball_barrage') {
                this.damageHero(this.hero.x < this.boss.x ? -1 : 1);
            }
            return;
        }
        if (kind === 'terra_general') {
            if (this.bossPhase === 'dizzy') {
                const heroFeetY = heroBody.bottom;
                const bossMidY = bossBody.top + bossBody.height * 0.65;
                if (heroBody.velocity.y >= -40 && heroFeetY <= bossMidY + 28) {
                    this.stompBoss();
                }
                return;
            }
            if (this.bossPhase === 'spear_volley' || this.bossPhase === 'charge') {
                this.damageHero(this.hero.x < this.boss.x ? -1 : 1);
            }
            return;
        }
        if (kind === 'dragon') {
            if (this.bossPhase === 'land_dizzy') {
                const heroFeetY = heroBody.bottom;
                const bossCutY = bossBody.top + bossBody.height * 0.85;
                if (heroBody.velocity.y >= -60 && heroFeetY <= bossCutY + 34) {
                    this.stompBoss();
                }
                return;
            }
            if (this.bossPhase === 'ember_rain' || this.bossPhase === 'swoop') {
                this.damageHero(this.hero.x < this.boss.x ? -1 : 1);
            }
            return;
        }
        if (kind === 'witch') {
            const heroFeetY = heroBody.bottom;
            const hatCutoffY = bossBody.top + bossBody.height * 0.56;
            if (heroBody.velocity.y >= -50 && heroFeetY <= hatCutoffY + 24) {
                this.stompBoss();
                return;
            }
            this.damageHero(this.hero.x < this.boss.x ? -1 : 1);
            return;
        }
        if (kind === 'scorpion') {
            if (this.bossPhase === 'stuck') {
                const heroFeetY = heroBody.bottom;
                const bossMidY = bossBody.top + bossBody.height * 0.68;
                if (heroBody.velocity.y >= -50 && heroFeetY <= bossMidY + 30) {
                    this.stompBoss();
                }
                return;
            }
            if (this.bossPhase === 'emerge' || this.bossPhase === 'tail_swipe' || this.bossPhase === 'tail_warn') {
                this.damageHero(this.hero.x < this.boss.x ? -1 : 1);
            }
        }
    }
    stompBoss() {
        const bossCfg = this.level.boss;
        this.bossHasShownWeakHint = true;
        this.hideDizzyVisuals();
        this.endDashIfActive();
        this.endGlideIfActive();
        this.endFlightIfActive();
        this.bossHp = Math.max(0, this.bossHp - 1);
        this.awardPoints(50, 'boss');
        this.redrawBossBar();
        const heroBody = this.hero.body;
        if (this.hasHighBounce) {
            heroBody.setVelocityY(-760);
            soundManager.playSpringBounce();
            this.spawnHighBounceEffect(this.boss.x, this.boss.y - 110);
        } else {
            heroBody.setVelocityY(-580);
        }
        heroBody.setVelocityX(this.hero.x < this.boss.x ? -195 : 195);
        this.jumpsRemaining = this.hasDoubleJump ? 1 : 0;
        this.boss.setTint(0xffffff).setTintMode(Phaser.TintModes.FILL);
        const squashX = bossCfg.kind === 'witch' ? 1.46 : 1.25;
        const squashY = bossCfg.kind === 'witch' ? 0.46 : 0.72;
        this.tweens.add({
            targets: this.boss,
            scaleX: this.bossBaseScale * squashX,
            scaleY: this.bossBaseScale * squashY,
            duration: bossCfg.kind === 'witch' ? 180 : 110,
            yoyo: true
        });
        soundManager.playBossHit();
        vibrate(35);
        this.cameras.main.shake(180, 0.01);
        this.spawnSparkleBurst(this.boss.x, this.boss.y - 90, 16, 0xffe042);
        if (bossCfg.kind === 'witch') {
            this.clearSporeDrops();
        } else if (bossCfg.kind === 'hotpot') {
            this.clearChiliProjectiles();
        } else if (bossCfg.kind === 'bianlian') {
            this.clearFanProjectiles();
        } else if (bossCfg.kind === 'lotusking') {
            this.clearPetalProjectiles();
        } else if (bossCfg.kind === 'iceking') {
            this.clearSnowballProjectiles();
            this.clearIceKingShield();
        } else if (bossCfg.kind === 'terra_general') {
            this.clearSpearProjectiles();
        } else if (bossCfg.kind === 'dragon') {
            this.clearEmberProjectiles();
        }
        if (this.bossHp <= 0) {
            this.defeatBoss();
        } else {
            this.bossPhase = 'hurt';
            this.bossTimer = bossCfg.kind === 'witch' ? 0.85 : bossCfg.kind === 'dragon' ? 0.78 : 0.72;
            const hitTitle = bossCfg.kind === 'witch' ? `蘑菇帽被踩扁！还差 ${this.bossHp} 下！` : bossCfg.kind === 'hotpot' ? `锅盖被踩翻啦！还差 ${this.bossHp} 下！` : bossCfg.kind === 'bianlian' ? `面具被踩飞啦！还差 ${this.bossHp} 下！` : bossCfg.kind === 'lotusking' ? `莲花冠被踩扁啦！还差 ${this.bossHp} 下！` : bossCfg.kind === 'iceking' ? `冰冠被踩歪啦！还差 ${this.bossHp} 下！` : bossCfg.kind === 'terra_general' ? `陶甲震裂啦！还差 ${this.bossHp} 下！` : bossCfg.kind === 'dragon' ? `龙鳞震碎啦！还差 ${this.bossHp} 下！` : `漂亮！还差 ${this.bossHp} 下！`;
            this.showToast(hitTitle, bossCfg.hitToastSub, 2.2, 0xe86c1a);
        }
        this.syncStateSnapshot();
    }
    defeatBoss() {
        this.bossPhase = 'defeated';
        this.bossActive = false;
        this.awardPoints(200, 'bossDefeat');
        this.hideDizzyVisuals();
        this.clearSporeDrops();
        this.clearChiliProjectiles();
        this.clearFanProjectiles();
        this.clearPetalProjectiles();
        this.clearSnowballProjectiles();
        this.clearIceKingShield();
        this.clearSpearProjectiles();
        this.clearEmberProjectiles();
        this.clearFireballs();
        this.clearBurrowWarning();
        this.clearTailSwipeVisual();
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
        const arena = this.level.boss.arena;
        this.screenState = 'victory';
        this.endDashIfActive();
        this.endGlideIfActive();
        this.endFlightIfActive();
        this.magnetActive = false;
        this.setTouchControlsVisible(false);
        this.touchLeft = false;
        this.touchRight = false;
        this.touchJumpHeld = false;
        this.touchDashHeld = false;
        if (this.level.number === 2) {
            unlockScooterTier(1);
        } else if (this.level.number === 5) {
            unlockScooterTier(2);
        } else if (this.level.number === 8) {
            unlockScooterTier(3);
        } else if (this.level.number === 10) {
            unlockScooterTier(4);
            unlockSeason1Clear();
        }
        this.syncStateSnapshot();
        const heroBody = this.hero.body;
        heroBody.setVelocityX(0);
        soundManager.setBgmTempo(1.0);
        soundManager.fadeOutBgm(0.6);
        soundManager.playVictory();
        vibrate(40);
        const meetX = Phaser.Math.Clamp(this.hero.x + 88, arena.leftWallX + 160, arena.rightWallX - 110);
        this.hero.setFlipX(false);
        this.tweens.add({
            targets: this.girlfriend,
            x: meetX,
            y: arena.floorY,
            duration: 750,
            ease: 'Bounce.easeOut',
            onComplete: ()=>{
                this.girlfriend.setFlipX(true);
                this.girlfriend.play('girlfriend_cheer_anim');
                this.showSpeech((this.hero.x + this.girlfriend.x) / 2, arena.floorY - 125, '太棒啦！谢谢你来救我！');
                this.spawnHeartBurst((this.hero.x + this.girlfriend.x) / 2, arena.floorY - 80);
                if (this.level.victoryExtraLine) {
                    this.time.delayedCall(520, ()=>{
                        if (this.screenState !== 'victory') return;
                        this.showSpeech((this.hero.x + this.girlfriend.x) / 2, arena.floorY - 125, this.level.victoryExtraLine);
                    });
                }
            }
        });
        this.spawnConfettiWave();
        this.time.delayedCall(1300, ()=>{
            if (this.screenState !== 'victory') return;
            this.victoryShown = true;
            const stats = this.victoryOverlay.getByName('victoryStats');
            if (stats) {
                const secs = Math.max(1, Math.round(this.elapsedSeconds));
                stats.setText(`用时：${secs} 秒  ·  积分：${getPersistentPoints()}  ·  本局小费：${this.runCoins}`);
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
        const arena = this.level.boss.arena;
        const heroBody = this.hero.body;
        heroBody.setVelocityX(0);
        if (heroBody.blocked.down) {
            heroBody.setVelocityY(-260);
            if (!this.isRiding) {
                this.hero.play('hero_jump_up', true);
            }
        }
        this.confettiTimer += dt;
        if (this.confettiTimer >= 0.45) {
            this.confettiTimer = 0;
            this.spawnConfettiWave();
            this.spawnHeartBurst((this.hero.x + this.girlfriend.x) / 2, arena.floorY - 90);
        }
        void this.victoryShown;
    }
    damageHero(pushDir) {
        if (this.invulnTimer > 0 || this.screenState === 'gameover') return;
        this.endDashIfActive();
        this.endGlideIfActive();
        this.endFlightIfActive();
        this.magnetActive = false;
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
            this.handleHeartDepleted(false);
        } else {
            this.syncStateSnapshot();
        }
    }
    handlePitFall() {
        if (this.screenState === 'gameover') return;
        this.endDashIfActive();
        this.endGlideIfActive();
        this.endFlightIfActive();
        this.magnetActive = false;
        this.heroHp = Math.max(0, this.heroHp - 1);
        this.updateHpHud();
        if (this.heroHp <= 0) {
            this.handleHeartDepleted(true);
        } else {
            soundManager.playHurt();
            this.respawnHeroAtCheckpoint(true, false);
            this.syncStateSnapshot();
        }
    }
    handleHeartDepleted(fellInPit) {
        this.playerLives = Math.max(0, this.playerLives - 1);
        this.updateLivesHud();
        if (this.playerLives <= 0) {
            this.triggerGameOver();
            return;
        }
        this.heroHp = this.heroMaxHp;
        this.updateHpHud();
        soundManager.playLoseLife();
        this.respawnHeroAtCheckpoint(fellInPit, true);
        this.syncStateSnapshot();
    }
    triggerGameOver() {
        this.screenState = 'gameover';
        this.endDashIfActive();
        this.endGlideIfActive();
        this.endFlightIfActive();
        this.magnetActive = false;
        this.setTouchControlsVisible(false);
        this.touchLeft = false;
        this.touchRight = false;
        this.touchJumpHeld = false;
        this.touchDashHeld = false;
        this.hitstopTimer = 0;
        this.physics.world.resume();
        this.resetWorldTimeScale();
        this.ridingPlatform = null;
        const body = this.hero.body;
        body.setVelocity(0, 0);
        body.setAllowGravity(false);
        if (this.hero.y > this.level.deathY - 40) {
            this.hero.setPosition(this.respawnPoint.x, this.respawnPoint.y - 6);
        }
        this.hero.stop();
        this.hero.setTexture(this.isRiding ? 'hero_ride' : 'hero');
        this.hero.setScale(this.getHeroBaseScale());
        this.hero.setAlpha(0.85);
        this.toastTimer = 0;
        this.toastContainer.setVisible(false);
        soundManager.setBgmTempo(1.0);
        soundManager.fadeOutBgm(0.5);
        soundManager.playGameOver();
        vibrate(40);
        this.refreshGameOverOverlay();
        this.gameOverOverlay.setVisible(true);
        this.gameOverOverlay.setAlpha(0);
        this.tweens.add({
            targets: this.gameOverOverlay,
            alpha: 1,
            duration: 240
        });
        this.syncStateSnapshot();
    }
    continueWithPoints() {
        if (this.screenState !== 'gameover') return false;
        if (!spendPersistentPoints(CONTINUE_POINTS_COST)) {
            this.refreshGameOverOverlay();
            return false;
        }
        this.playerLives = INITIAL_LIVES;
        this.heroHp = this.heroMaxHp;
        this.updateHpHud();
        this.updateLivesHud();
        this.updatePointsHud();
        this.gameOverOverlay.setVisible(false);
        this.screenState = 'playing';
        this.setTouchControlsVisible(true);
        this.respawnHeroAtCheckpoint(false, true, true);
        soundManager.playBgm(this.level.bgmTrack, 1.0);
        soundManager.playContinueRevive();
        this.showToast('积分续命成功！', `消耗 ${CONTINUE_POINTS_COST} 积分，命数回满，从存档点继续！`, 2.6, 0x1f8f3e);
        this.syncStateSnapshot();
        return true;
    }
    restartFromBeginning() {
        if (this._restarting) return;
        this._restarting = true;
        this.gameOverOverlay.setVisible(false);
        this.loadLevel(0, false);
    }
    respawnHeroAtCheckpoint(fellInPit, lostLife = false, silentToast = false) {
        const arena = this.level.boss.arena;
        const bossCfg = this.level.boss;
        this.endDashIfActive();
        this.endGlideIfActive();
        this.endFlightIfActive();
        this.magnetActive = false;
        this.updateHpHud();
        this.invulnTimer = 1.2;
        this.hurtLockTimer = 0;
        this.hitstopTimer = 0;
        this.physics.world.resume();
        this.resetWorldTimeScale();
        this.ridingPlatform = null;
        this.skillAfterimageTimer = 0;
        this.dashCooldownTimer = 0;
        this.fireballCooldownTimer = 0;
        this.clearFireballs();
        this.coyoteTimer = 0;
        this.jumpBufferTimer = 0;
        this.airborneDebounce = 0;
        this.jumpsRemaining = this.hasDoubleJump ? 2 : 1;
        this.updateTouchDashVisual();
        this.isRiding = this.startedLevelRiding;
        this.rideVfxTimer = 0;
        this.tweens.killTweensOf(this.hero);
        this.hero.stop();
        this.hero.setTexture(this.isRiding ? 'hero_ride' : 'hero');
        this.hero.setScale(this.getHeroBaseScale());
        this.hero.setAlpha(1);
        this.hero.setFlipX(false);
        this.syncHeroHitbox();
        this.updateTouchRideVisual();
        if (this.touchDashBtn && (this.screenState === 'playing' || this.screenState === 'boss')) {
            this.touchDashBtn.setVisible(this.shouldShowSkillButton());
            this.updateTouchDashVisual();
        }
        const spawnX = this.respawnPoint.x;
        const spawnY = this.respawnPoint.y - 6;
        const body = this.hero.body;
        body.enable = true;
        body.setAllowGravity(true);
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
            this.clearSporeDrops();
            this.clearChiliProjectiles();
            this.clearFanProjectiles();
            this.clearPetalProjectiles();
            this.clearSnowballProjectiles();
            this.clearIceKingShield();
            this.clearSpearProjectiles();
            this.clearEmberProjectiles();
            this.hotpotJumpAirborne = false;
            this.hotpotJumpsLeft = 0;
            this.hotpotOilShotsLeft = 0;
            this.bianlianShotsLeft = 0;
            this.bianlianShotCooldown = 0;
            this.lotusShotsLeft = 0;
            this.lotusShotCooldown = 0;
            this.iceKingShotsLeft = 0;
            this.iceKingShotCooldown = 0;
            this.iceKingShieldHits = 0;
            this.terraShotsLeft = 0;
            this.terraShotCooldown = 0;
            this.terraMoveDir = -1;
            this.terraChargeWinding = false;
            this.terraChargeDir = -1;
            this.terraChargeElapsed = 0;
            this.dragonShotsLeft = 0;
            this.dragonShotCooldown = 0;
            this.dragonMoveDir = -1;
            this.dragonSwoopWinding = false;
            this.dragonSwoopDir = -1;
            this.dragonSwoopElapsed = 0;
            this.clearBurrowWarning();
            this.clearTailSwipeVisual();
            this.bossExclamation.setVisible(false);
            this.bossBarContainer.setVisible(false);
            this.arenaLeftGate.body.enable = false;
            this.arenaLeftGateVisual.setVisible(false);
            const bossBody = this.boss.body;
            this.boss.setTexture(bossCfg.texture).setOrigin(0.5, 1).setScale(this.bossBaseScale).setRotation(0).setFlipX(false).setVisible(true).setAlpha(1);
            this.boss.clearTint().setTintMode(Phaser.TintModes.MULTIPLY);
            if (bossCfg.kind === 'witch' || bossCfg.kind === 'dragon') {
                bossBody.setAllowGravity(false);
                this.boss.setPosition(arena.bossSpawnX, arena.floorY - 190);
            } else {
                bossBody.setAllowGravity(true);
                this.boss.setPosition(arena.bossSpawnX, arena.floorY);
            }
            this.boss.setVelocity(0, 0);
            this.syncBossHitbox('normal');
            this.cameras.main.startFollow(this.hero, true, 0.12, 0.11, -40, 35);
            soundManager.setBgmTempo(1.0);
        }
        if (!silentToast) {
            if (lostLife) {
                this.showToast('失去 1 条命！', `剩余 ${this.playerLives} 条命，已在最近存档点满血复活！`, 2.2, 0xd9534f);
            } else {
                this.showToast(fellInPit ? this.level.pitFallTitle : '重新振作！', '扣除 1 颗心，已在最近存档点复活！', 2.0, 0xd9534f);
            }
        }
    }
    updateHudPresentation(rawDt) {
        let heroNear = false;
        if (this.hero && this.hero.active && this.cameras?.main && (this.screenState === 'playing' || this.screenState === 'boss')) {
            const cam = this.cameras.main;
            const zoom = cam.zoom || 1;
            const camW = cam.width || this.scale.width;
            const camH = cam.height || this.scale.height;
            const heroWorldY = this.hero.y - 42;
            const sx = (this.hero.x - cam.scrollX - camW * 0.5) * zoom + camW * 0.5 + (cam.x || 0);
            const sy = (heroWorldY - cam.scrollY - camH * 0.5) * zoom + camH * 0.5 + (cam.y || 0);
            if (this.hudHeroNear) {
                heroNear = sx < HUD_DODGE_EXIT_X && sy < HUD_DODGE_EXIT_Y;
            } else {
                heroNear = sx < HUD_DODGE_ENTER_X && sy < HUD_DODGE_ENTER_Y;
            }
        }
        this.hudHeroNear = heroNear;
        const targetAlpha = this.hudHeroNear ? HUD_DODGE_ALPHA : 1;
        const step = HUD_DODGE_FADE_SPEED * rawDt;
        if (this.hudStatusAlpha < targetAlpha) {
            this.hudStatusAlpha = Math.min(targetAlpha, this.hudStatusAlpha + step);
        } else if (this.hudStatusAlpha > targetAlpha) {
            this.hudStatusAlpha = Math.max(targetAlpha, this.hudStatusAlpha - step);
        }
        if (this.statusGroup) {
            this.statusGroup.setAlpha(this.hudStatusAlpha);
        }
        if (this.skillBadgeContainer) {
            this.skillBadgeContainer.setAlpha(this.hudStatusAlpha);
        }
        if (!this.hudTitleDone && this.levelTitleContainer) {
            this.hudTitleElapsed += rawDt;
            if (this.hudTitleElapsed >= HUD_TITLE_HOLD_SEC + HUD_TITLE_FADE_SEC) {
                this.hudTitleDone = true;
                this.levelTitleContainer.setAlpha(0).setVisible(false);
            } else if (this.hudTitleElapsed > HUD_TITLE_HOLD_SEC) {
                const fadeRatio = 1 - (this.hudTitleElapsed - HUD_TITLE_HOLD_SEC) / HUD_TITLE_FADE_SEC;
                this.levelTitleContainer.setAlpha(Math.max(0, fadeRatio) * this.hudStatusAlpha);
            } else {
                this.levelTitleContainer.setAlpha(this.hudStatusAlpha);
            }
        }
    }
    updateHpHud() {
        this.hpText.setText('♥ '.repeat(this.heroHp).trim() || '♡');
    }
    updateLivesHud() {
        if (this.livesText && this.livesText.active) {
            this.livesText.setText(`×${this.playerLives}`);
        }
    }
    updatePointsHud() {
        if (this.hudPointsText && this.hudPointsText.active) {
            this.hudPointsText.setText(String(getPersistentPoints()));
        }
    }
    setLives(n) {
        this.playerLives = Math.max(0, Math.floor(Number.isFinite(n) ? n : 0));
        this.updateLivesHud();
        this.syncStateSnapshot();
        return this.playerLives;
    }
    spawnRideToggleEffect(x, y, mounted) {
        const tint = mounted ? 0x5ef2c0 : 0xffe6a3;
        const ring = this.add.circle(x, y, 16, tint, 0.28).setStrokeStyle(3, 0xffffff, 0.92).setDepth(15);
        this.hudCam.ignore(ring);
        this.tweens.add({
            targets: ring,
            scale: 2.9,
            alpha: 0,
            duration: 210,
            ease: 'Cubic.easeOut',
            onComplete: ()=>ring.destroy()
        });
        this.spawnDustBurst(x, y + 26, 5, tint);
    }
    spawnRideTrail(moveDir, speed) {
        const rearX = this.hero.x - moveDir * 28;
        const wheelY = this.hero.y - 5;
        const dustTint = this.inMud ? 0xc77dff : 0xf0f8f5;
        const puff = this.add.image(rearX + Phaser.Math.Between(-4, 4), wheelY, 'p_circle').setTint(dustTint).setScale(Phaser.Math.FloatBetween(0.18, 0.28)).setAlpha(0.48).setDepth(11);
        this.hudCam.ignore(puff);
        this.tweens.add({
            targets: puff,
            x: puff.x - moveDir * Phaser.Math.Between(14, 28),
            y: puff.y - Phaser.Math.Between(4, 14),
            scale: 0.06,
            alpha: 0,
            duration: Phaser.Math.Between(210, 290),
            ease: 'Quad.easeOut',
            onComplete: ()=>puff.destroy()
        });
        if (speed > 260 && Math.random() < 0.55) {
            const lineY = this.hero.y - Phaser.Math.Between(18, 56);
            const streak = this.add.rectangle(rearX - moveDir * 4, lineY, Phaser.Math.Between(12, 20), 2, 0xe6fff7, 0.42).setDepth(11);
            this.hudCam.ignore(streak);
            this.tweens.add({
                targets: streak,
                x: streak.x - moveDir * Phaser.Math.Between(22, 38),
                scaleX: 0.35,
                alpha: 0,
                duration: 170,
                ease: 'Quad.easeOut',
                onComplete: ()=>streak.destroy()
            });
        }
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
    spawnTreasurePickupEffect(x, y) {
        const tr = this.level.treasure;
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
        const ring1 = this.add.circle(x, y, 22, tr.primaryColor, 0).setStrokeStyle(6, 0xffffff, 0.96).setDepth(19);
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
            const ring2 = this.add.circle(x, y, 18, tr.secondaryColor, 0).setStrokeStyle(4.5, tr.primaryColor, 0.92).setDepth(19);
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
            tr.primaryColor,
            tr.secondaryColor,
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
    spawnSpringJumpEffect(x, y) {
        const coil = this.add.graphics().setDepth(13);
        coil.lineStyle(4, 0xffd166, 1);
        coil.beginPath();
        coil.moveTo(-14, 0);
        coil.lineTo(14, -7);
        coil.lineTo(-14, -14);
        coil.lineTo(14, -21);
        coil.lineTo(-12, -28);
        coil.lineTo(12, -34);
        coil.strokePath();
        coil.fillStyle(0xff5400, 1);
        coil.fillRoundedRect(-17, -3, 34, 6, 3);
        coil.fillRoundedRect(-15, -38, 30, 6, 3);
        coil.setPosition(x, y);
        coil.setScale(1.22, 0.35);
        this.hudCam.ignore(coil);
        this.tweens.add({
            targets: coil,
            scaleX: 0.78,
            scaleY: 1.65,
            alpha: 0,
            duration: 280,
            ease: 'Back.easeOut',
            onComplete: ()=>coil.destroy()
        });
        const ring = this.add.ellipse(x, y - 2, 32, 12, 0xffb703, 0.48).setStrokeStyle(3.5, 0xffffff, 0.95).setDepth(13);
        this.hudCam.ignore(ring);
        this.tweens.add({
            targets: ring,
            scaleX: 3.6,
            scaleY: 1.8,
            alpha: 0,
            duration: 260,
            ease: 'Cubic.easeOut',
            onComplete: ()=>ring.destroy()
        });
        this.spawnSparkleBurst(x, y - 8, 8, 0xffd166);
    }
    spawnHighBounceEffect(x, y) {
        const ring1 = this.add.ellipse(x, y, 36, 16, 0x9dff4d, 0.45).setStrokeStyle(4.5, 0xffffff, 0.96).setDepth(14);
        this.hudCam.ignore(ring1);
        this.tweens.add({
            targets: ring1,
            scaleX: 4.5,
            scaleY: 2.2,
            alpha: 0,
            duration: 340,
            ease: 'Cubic.easeOut',
            onComplete: ()=>ring1.destroy()
        });
        this.time.delayedCall(50, ()=>{
            const ring2 = this.add.ellipse(x, y - 10, 32, 14, 0xc26bff, 0).setStrokeStyle(3.5, 0xc26bff, 0.92).setDepth(14);
            this.hudCam.ignore(ring2);
            this.tweens.add({
                targets: ring2,
                scaleX: 5.2,
                scaleY: 2.6,
                alpha: 0,
                duration: 380,
                ease: 'Cubic.easeOut',
                onComplete: ()=>ring2.destroy()
            });
        });
        this.spawnSparkleBurst(x, y - 12, 14, 0x9dff4d);
    }
    spawnDashLaunchEffect(x, y, dir) {
        const ring = this.add.ellipse(x - dir * 10, y, 16, 42, 0xffcc3d, 0.48).setStrokeStyle(4, 0xffffff, 0.95).setDepth(14);
        this.hudCam.ignore(ring);
        this.tweens.add({
            targets: ring,
            scaleX: 2.6,
            scaleY: 2.4,
            alpha: 0,
            duration: 240,
            ease: 'Cubic.easeOut',
            onComplete: ()=>ring.destroy()
        });
        for(let i = 0; i < 12; i++){
            const p = this.add.image(x - dir * Phaser.Math.Between(4, 18), y + Phaser.Math.Between(-24, 24), 'p_circle').setTint(i % 2 === 0 ? 0xffd24c : 0xff851b).setScale(Phaser.Math.FloatBetween(0.45, 0.9), Phaser.Math.FloatBetween(0.18, 0.3)).setAlpha(0.92).setDepth(14);
            this.hudCam.ignore(p);
            this.tweens.add({
                targets: p,
                x: p.x - dir * Phaser.Math.Between(55, 130),
                y: p.y + Phaser.Math.Between(-18, 18),
                alpha: 0,
                scaleX: 0.1,
                duration: Phaser.Math.Between(220, 360),
                ease: 'Cubic.easeOut',
                onComplete: ()=>p.destroy()
            });
        }
    }
    spawnGlideStartEffect(x, y) {
        const ring = this.add.ellipse(x, y, 42, 16, 0x7ef5ff, 0.36).setStrokeStyle(3, 0xe8fdff, 0.92).setDepth(13);
        this.hudCam.ignore(ring);
        this.tweens.add({
            targets: ring,
            scaleX: 2.5,
            scaleY: 1.5,
            alpha: 0,
            duration: 240,
            ease: 'Cubic.easeOut',
            onComplete: ()=>ring.destroy()
        });
    }
    spawnGlideWingParticles() {
        const dir = this.hero.flipX ? 1 : -1;
        for(let i = 0; i < 2; i++){
            const sideOffsetY = i === 0 ? -54 : -42;
            const px = this.hero.x + dir * Phaser.Math.Between(12, 24);
            const py = this.hero.y + sideOffsetY + Phaser.Math.Between(-5, 5);
            const isStar = i === 0 && Math.random() < 0.4;
            const tint = i === 0 ? 0xaef9ff : 0xfff4c2;
            const p = this.add.image(px, py, isStar ? 'p_star' : 'p_circle').setTint(tint).setScale(isStar ? 0.34 : 0.44, isStar ? 0.34 : 0.20).setRotation(dir * 0.22).setAlpha(0.86).setDepth(11);
            this.hudCam.ignore(p);
            this.tweens.add({
                targets: p,
                x: px + dir * Phaser.Math.Between(26, 52),
                y: py - Phaser.Math.Between(8, 22),
                scaleX: 0.06,
                scaleY: 0.06,
                alpha: 0,
                duration: Phaser.Math.Between(240, 360),
                ease: 'Sine.easeOut',
                onComplete: ()=>p.destroy()
            });
        }
    }
    spawnStarflightParticles() {
        const behindDir = this.hero.flipX ? 1 : -1;
        const palette = [
            0xffe066,
            0xfff5b8,
            0x9be8ff,
            0xffb84d
        ];
        for(let i = 0; i < 2; i++){
            const px = this.hero.x + behindDir * Phaser.Math.Between(8, 22) + Phaser.Math.Between(-10, 10);
            const py = this.hero.y - Phaser.Math.Between(16, 56);
            const isStar = i === 0 || Math.random() < 0.55;
            const p = this.add.image(px, py, isStar ? 'p_star' : 'p_circle').setTint(palette[(i + Math.floor(Math.random() * palette.length)) % palette.length]).setScale(isStar ? 0.38 : 0.28).setAlpha(0.92).setDepth(11);
            this.hudCam.ignore(p);
            this.tweens.add({
                targets: p,
                x: px + behindDir * Phaser.Math.Between(14, 34),
                y: py + Phaser.Math.Between(12, 34),
                scale: 0.04,
                alpha: 0,
                duration: 300,
                ease: 'Sine.easeOut',
                onComplete: ()=>p.destroy()
            });
        }
    }
    spawnHeroAfterimage(tint = 0x6ffff0) {
        const ghost = this.add.image(this.hero.x, this.hero.y, this.hero.texture.key, this.hero.frame.name).setOrigin(0.5, 1).setScale(this.hero.scaleX, this.hero.scaleY).setFlipX(this.hero.flipX).setTint(tint).setTintMode(Phaser.TintModes.FILL).setAlpha(0.58).setDepth(11);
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
                y: this.level.boss.arena.floorY + 30,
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
        this.endDashIfActive();
        this.endGlideIfActive();
        this.endFlightIfActive();
        const body = this.hero.body;
        body.reset(x, y);
        body.updateFromGameObject();
        body.prev.copy(body.position);
        body.prevFrame.copy(body.position);
        this.syncStateSnapshot();
    }
    syncStateSnapshot() {
        const body = this.hero?.body;
        const muted = soundManager.isMuted();
        const bgm = soundManager.getCurrentBgm();
        const scooterTier = getScooterTier();
        updateGlobalState({
            screen: this.screenState,
            levelIndex: this.level.index,
            levelNumber: this.level.number,
            totalLevels: LEVELS.length,
            levelName: this.level.name,
            score: this.score,
            points: getPersistentPoints(),
            coins: this.runCoins,
            lives: this.playerLives,
            elapsedSeconds: Math.round(this.elapsedSeconds * 10) / 10,
            muted,
            scooterUnlocked: scooterTier >= 1,
            scooterTier,
            scooterName: getScooterName(scooterTier),
            skillChoice: getSkillChoice(),
            audio: {
                bgm,
                muted
            },
            player: {
                x: Math.round(this.hero?.x ?? 0),
                y: Math.round(this.hero?.y ?? 0),
                vx: Math.round(body?.velocity.x ?? 0),
                vy: Math.round(body?.velocity.y ?? 0),
                onGround: Boolean(body?.blocked.down || body?.touching.down),
                inMud: this.inMud,
                hasDoubleJump: this.hasDoubleJump,
                hasHighJump: this.hasHighJump,
                hasHighBounce: this.hasHighBounce,
                hasDash: this.hasDash,
                hasGlide: this.hasGlide,
                hasFireball: this.hasFireball,
                hasMagnet: this.hasMagnet,
                magnetActive: this.magnetActive,
                hasStarflight: this.hasStarflight,
                flying: this.isFlying,
                hasTreasure: this.hasTreasure,
                activeSkill: this.activeSkill,
                isDashing: this.isDashing,
                dashCooldown: Math.round(this.dashCooldownTimer * 100) / 100,
                gliding: this.isGliding,
                fireballsFired: this.fireballsFired,
                hp: this.heroHp,
                maxHp: this.heroMaxHp,
                lives: this.playerLives,
                riding: this.isRiding
            },
            boss: {
                active: this.bossActive,
                kind: this.level.boss.kind,
                name: this.level.boss.name,
                phase: this.bossPhase,
                hp: this.bossHp,
                maxHp: this.bossMaxHp,
                x: Math.round(this.boss?.x ?? 0),
                y: Math.round(this.boss?.y ?? 0)
            }
        });
    }
}

exports.GameScene = GameScene;
//# sourceURL=src/scenes/GameScene.ts
    },
    "src/main.ts": function(exports, module, __require) {
const Phaser = __require("phaser");
const { soundManager } = __require("src/audio.ts");
const { LEVELS } = __require("src/levelData.ts");
const { BootScene } = __require("src/scenes/BootScene.ts");
const { GameScene } = __require("src/scenes/GameScene.ts");
const { TitleScene } = __require("src/scenes/TitleScene.ts");
const { addPersistentPoints, INITIAL_LIVES, initPersistentPoints, initScooterUnlocked, initSeason1Clear, initSkillChoice, sharedGameState } = __require("src/stateBridge.ts");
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
void initPersistentPoints();
void initScooterUnlocked();
void initSeason1Clear();
void initSkillChoice();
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
            return;
        }
        this.startLevel(1);
    },
    startLevel (levelNumber) {
        const idx = Math.max(0, Math.min(LEVELS.length - 1, Math.floor(levelNumber) - 1));
        soundManager.unlock();
        const title = phaserGame.scene.getScene('TitleScene');
        if (title && phaserGame.scene.isActive('TitleScene')) {
            title.startLevel(idx + 1);
            return;
        }
        const gs = phaserGame.scene.getScene('GameScene');
        if (gs && phaserGame.scene.isActive('GameScene')) {
            gs.loadLevel(idx, true);
            return;
        }
        phaserGame.scene.start('GameScene', {
            levelIndex: idx,
            totalScore: 0,
            lives: sharedGameState.player.lives ?? INITIAL_LIVES,
            runCoins: sharedGameState.coins ?? 0
        });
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
    },
    giveTreasure () {
        const gs = phaserGame.scene.getScene('GameScene');
        if (gs && phaserGame.scene.isActive('GameScene')) {
            gs.collectTreasure();
        }
    },
    addPoints (n) {
        return addPersistentPoints(n);
    },
    setLives (n) {
        const safe = Math.max(0, Math.floor(Number.isFinite(n) ? n : 0));
        const gs = phaserGame.scene.getScene('GameScene');
        if (gs && phaserGame.scene.isActive('GameScene')) {
            return gs.setLives(safe);
        }
        sharedGameState.lives = safe;
        sharedGameState.player.lives = safe;
        return safe;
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
