
"use strict";

// ==========================================
// 世界の向こう側 - Game Engine
// ==========================================

const canvas = document.getElementById("game-canvas");
const ctx = canvas.getContext("2d");

const W = canvas.width;
const H = canvas.height;

const $ = id => document.getElementById(id);

const titleScreen = $("title-screen");
const gameScreen = $("game-screen");

const keys = {};
let gameState = "title";
let playerName = "旅人";
let stageIndex = 0;
let cameraX = 0;
let lastTime = 0;
let messageQueue = [];
let messageActive = false;
let interactHint = false;
let realityTimer = 0;
let realityMode = false;
let audioContext = null;
let masterGain = null;
let musicTimer = null;
let currentMusicOscillators = [];

const MAX_HP = 100;
const SAVE_KEY = "sekai_no_mukougawa_save";
const SAVE_SLOTS_KEY = "sekai_no_mukougawa_slots";
let selectedSaveSlot = 0;
let saveScreenReturnState = "title";
let saveScreenMode = "save";

const stages = [
    {
        name: "目覚め",
        width: 3000,
        sky: "#182533",
        ground: "#263a31",
        accent: "#8ba18a",
        enemies: 4,
        items: [
            { x: 700, type: "potion" },
            { x: 1450, type: "explore" },
            { x: 2200, type: "potion" }
        ],
        events: [
            {
                x: 250,
                messages: [
                    "……ここは、どこだろう。",
                    "記憶がない。",
                    "けれど、立ち止まっているわけにはいかない。"
                ]
            },
            {
                x: 2500,
                messages: [
                    "森の奥に、建物が見える。",
                    "あそこへ行けば、何か分かるかもしれない。"
                ]
            }
        ]
    },
    {
        name: "奇妙な村",
        width: 3400,
        sky: "#302a38",
        ground: "#34313b",
        accent: "#b29a83",
        enemies: 5,
        items: [
            { x: 600, type: "key" },
            { x: 1100, type: "explore" },
            { x: 1900, type: "potion" },
            { x: 2800, type: "explore" }
        ],
        
events: [
    {
        x: 300,
        messages: [
            "……ここが人間の街？",
            "建物はたくさんあるのに、誰もいない。",
            "それとも、どこかに隠れているのかな……。"
        ]
    },
    {
        x: 650,
        messages: [
            "……魔物だ！",
            "こっちを見ている……。",
            "でも、どうして襲ってこないんだろう？"
        ]
    },
    {
        x: 1000,
        messages: [
            "今、何か叫んでいたような……。",
            "何を言っているのか分からない。",
            "私に何か伝えようとしているの？"
        ]
    },
    {
        x: 1400,
        messages: [
            "あの魔物、手を振っていた……？",
            "まさか、私に向かって？",
            "……気のせいだよね。"
        ]
    },
    {
        x: 1800,
        reality: true,
        messages: [
            "……あれ？",
            "今、一瞬だけ違うものが見えた。",
            "あの人たちは……敵では、なかった？",
            "いや、そんなはずはない。"
        ]
    }
]

    },
    {
        name: "記憶",
        width: 3600,
        sky: "#292b3c",
        ground: "#353544",
        accent: "#aaa1bd",
        enemies: 5,
        items: [
            { x: 500, type: "explore" },
            { x: 1200, type: "key" },
            { x: 2000, type: "potion" },
            { x: 2900, type: "explore" }
        ],
        events: [
            {
                x: 400,
                messages: [
                    "この場所を知っている気がする。",
                    "初めて来たはずなのに。",
                    "どうして、懐かしいのだろう。"
                ]
            },
            {
                x: 2200,
                reality: true,
                messages: [
                    "声が聞こえる。",
                    "何かを伝えようとしている。",
                    "私には、まだ分からない。"
                ]
            }
        ]
    },
    {
        name: "真実",
        width: 3800,
        sky: "#38313b",
        ground: "#3c343a",
        accent: "#c3a9a0",
        enemies: 4,
        items: [
            { x: 500, type: "explore" },
            { x: 1300, type: "explore" },
            { x: 2100, type: "potion" },
            { x: 3000, type: "explore" }
        ],
        events: [
            {
                x: 350,
                messages: [
                    "ここは……。",
                    "見覚えがある。",
                    "忘れていた何かが、少しずつ戻ってくる。"
                ]
            },
            {
                x: 1800,
                reality: true,
                messages: [
                    "違う。",
                    "私が見ていたものは、本当の姿ではなかった。",
                    "あの人たちは、怪物ではなかった。"
                ]
            },
            {
                x: 3200,
                messages: [
                    "私は、何と戦っていたのだろう。",
                    "そして、これからどうすればいいのだろう。"
                ]
            }
        ]
    },
    {
        name: "世界",
        width: 4000,
        sky: "#282d3b",
        ground: "#353b45",
        accent: "#d0b9a0",
        enemies: 0,
        boss: true,
        items: [
            { x: 700, type: "explore" },
            { x: 1800, type: "potion" },
            { x: 2500, type: "explore" }
        ],
        events: [
            {
                x: 300,
                messages: [
                    "ここが、最後の場所。",
                    "もう、戻ることはできない。"
                ]
            },
            {
                x: 3600,
                messages: [
                    "すべてを知ったとしても、",
                    "答えが見つかるとは限らない。"
                ]
            }
        ]
    },
    {
        name: "残された記憶",
        width: 3600,
        sky: "#252b3a",
        ground: "#343747",
        accent: "#d6c19b",
        enemies: 2,
        items: [
            { x: 800, type: "potion" },
            { x: 1900, type: "explore" }
        ],
        events: [
            {
                x: 300,
                messages: [
                    "すべての記憶の欠片が、ここへ導いてくれた。",
                    "忘れていたことを、もう一度確かめよう。"
                ]
            },
            {
                x: 1500,
                reality: true,
                messages: [
                    "あの人たちは、ずっと私を心配していた。",
                    "怖かったのは、知らない世界ではなく、思い出せない自分だったのかもしれない。"
                ]
            },
            {
                x: 2900,
                messages: [
                    "ここから先は、私が選ぶ。",
                    "どんな答えを選んでも、これからの日々は続いていく。"
                ]
            }
        ]
    }
];

// 各章にひとつずつ、隠された記憶を配置する
const memoryItems = [
    { id: "memory-1", name: "記憶の欠片", x: 2300 },
    { id: "memory-2", name: "古い時計", x: 3200 },
    { id: "memory-3", name: "古い写真", x: 3200 },
    { id: "memory-4", name: "日記", x: 3400 },
    { id: "memory-5", name: "謎の鍵", x: 2750 }
];
memoryItems.forEach((memory, index) => {
    stages[index].items.push({ x: memory.x, type: "memory", id: memory.id, name: memory.name });
});

let player;
let enemies = [];
let items = [];
let platforms = [];
let particles = [];
let currentStage = null;
let boss = null;
let inventory = {
    potion: 0,
    key: 0,
    explore: 0
};
let eventIndex = 0;
let bossDefeated = false;
let collectedMemoryIds = [];
const ENDINGS_KEY = "sekai_no_mukougawa_endings";
const PROGRESS_KEY = "sekai_no_mukougawa_progress";
const BOSS_CLEAR_KEY = "sekai_no_mukougawa_boss_cleared";
let stageSelectReturnState = "title";

// ==========================================
// 主人公
// ==========================================

function readProgress() {
    try {
        const data = JSON.parse(localStorage.getItem(PROGRESS_KEY) || "{}");
        return {
            clearedStages: Array.isArray(data.clearedStages) ? data.clearedStages : [],
            collectedMemoryIds: Array.isArray(data.collectedMemoryIds) ? data.collectedMemoryIds : []
        };
    } catch (_) {
        return { clearedStages: [], collectedMemoryIds: [] };
    }
}

function writeProgress(progress) {
    localStorage.setItem(PROGRESS_KEY, JSON.stringify(progress));
}

function markStageCleared(index) {
    const progress = readProgress();
    if (!progress.clearedStages.includes(index)) progress.clearedStages.push(index);
    progress.clearedStages.sort((a, b) => a - b);
    progress.collectedMemoryIds = [...new Set([...progress.collectedMemoryIds, ...collectedMemoryIds])];
    writeProgress(progress);
}

function hasBossBeenCleared() {
    return localStorage.getItem(BOSS_CLEAR_KEY) === "true";
}

function openStageSelect() {
    stageSelectReturnState = gameState;
    renderStageSelect();
    $("stage-select-screen").classList.remove("hidden");
}

function closeStageSelect() {
    $("stage-select-screen").classList.add("hidden");
    gameState = stageSelectReturnState;
}

function renderStageSelect() {
    const list = $("stage-select-list");
    if (!list) return;
    const progress = readProgress();
    const memories = [...new Set([...progress.collectedMemoryIds, ...collectedMemoryIds])];
    const cleared = new Set(progress.clearedStages);
    list.innerHTML = "";

    stages.forEach((stage, index) => {
        const unlocked = index === 0 || cleared.has(index) || (index === 5 && memories.length >= 5);
        const row = document.createElement("div");
        row.className = "stage-select-entry";
        const button = document.createElement("button");
        button.textContent = `第${index + 1}章「${stage.name}」`;
        button.disabled = !unlocked;
        if (unlocked) button.addEventListener("click", () => beginSelectedStage(index));
        const status = document.createElement("span");
        status.className = "stage-select-status";
        status.textContent = unlocked ? "選択可能" : (index === 5 ? `🔒 記憶 ${memories.length}/5` : "🔒 未クリア");
        row.append(button, status);
        list.append(row);
    });
}

function beginSelectedStage(index) {
    const input = $("player-name").value.trim();
    playerName = input || playerName || "旅人";
    const progress = readProgress();
    collectedMemoryIds = [...new Set([...progress.collectedMemoryIds, ...collectedMemoryIds])];
    inventory = { potion: 0, key: 0, explore: 0 };
    $("stage-select-screen").classList.add("hidden");
    hideAllScreens();
    titleScreen.classList.add("hidden");
    gameScreen.classList.remove("hidden");
    $("player-display-name").textContent = playerName;
    loadStage(index, true);
    gameState = "playing";
    showMessage([`第${index + 1}章「${stages[index].name}」`, "この章から再開します。"]);
    startMusic();
}

function createPlayer() {
    return {
        x: 100,
        y: 300,
        w: 32,
        h: 48,
        vx: 0,
        vy: 0,
        hp: MAX_HP,
        facing: 1,
        grounded: false,
        attacking: false,
        attackTimer: 0,
        dodging: false,
        dodgeTimer: 0,
        invincible: 0,
        attackCooldown: 0,
        animation: 0
    };
}

// ==========================================
// ステージ初期化
// ==========================================

function loadStage(index, fromSave = false) {
    stageIndex = index;
    currentStage = stages[index];

    cameraX = 0;
    eventIndex = 0;
    realityMode = false;
    realityTimer = 0;
    bossDefeated = false;

    player = createPlayer();

    enemies = [];
    items = [];
    particles = [];
    platforms = [];

    // 地面
    platforms.push({
        x: 0,
        y: 470,
        w: currentStage.width,
        h: 100
    });

    // 足場
    for (let x = 450; x < currentStage.width - 250; x += 850) {
        platforms.push({
            x: x,
            y: 370 + Math.sin(x * 0.01) * 20,
            w: 150,
            h: 20
        });
    }

    // 敵
    for (let i = 0; i < currentStage.enemies; i++) {
        const x = 650 + i * 580;
        enemies.push({
            x,
            y: 420,
            w: 36,
            h: 46,
            hp: 3,
            maxHp: 3,
            speed: 0.8 + Math.random() * 0.5,
            direction: Math.random() < 0.5 ? -1 : 1,
            attackCooldown: 0,
            hitTimer: 0,
            alive: true
        });
    }

    // アイテム
    currentStage.items.forEach((item, i) => {
        items.push({
            ...item,
            y: 430,
            collected: item.type === "memory" && collectedMemoryIds.includes(item.id)
        });
    });

    // ボス
    if (currentStage.boss && hasBossBeenCleared()) {
        // 一度ボスを倒していれば、2周目以降はボス戦を自動でスキップ
        boss = null;
        bossDefeated = true;
    } else if (currentStage.boss) {
        boss = {
            x: 3200,
            y: 380,
            w: 100,
            h: 90,
            hp: 30,
            maxHp: 30,
            speed: 1.3,
            attackCooldown: 0,
            alive: true,
            hitTimer: 0
        };
    } else {
        boss = null;
    }

    updateHUD();
    if (!fromSave) saveGame();
}

// ==========================================
// ゲーム開始
// ==========================================

function startGame() {
    const input = $("player-name").value.trim();
    playerName = input || "旅人";

    inventory = {
        potion: 0,
        key: 0,
        explore: 0
    };
    collectedMemoryIds = [];

    hideAllScreens();
    gameScreen.classList.remove("hidden");

    $("player-display-name").textContent = playerName;

    selectedSaveSlot = 0;
    loadStage(0);
    gameState = "playing";

    showMessage([
        `${playerName}は、深い森の中で目を覚ました。`,
        "記憶は曖昧で、ここがどこなのかも分からない。",
        "それでも、生きるために歩き始める。"
    ]);

    startMusic();
}

function readSaveSlots() {
    try {
        const parsed = JSON.parse(localStorage.getItem(SAVE_SLOTS_KEY) || "[]");
        const slots = Array.isArray(parsed) ? parsed.slice(0, 3) : [];
        while (slots.length < 3) slots.push(null);
        // 旧バージョンの1枠セーブを最初のスロットへ移行
        if (!slots.some(Boolean)) {
            const legacy = localStorage.getItem(SAVE_KEY);
            if (legacy) {
                try { slots[0] = JSON.parse(legacy); } catch (_) {}
            }
        }
        return slots;
    } catch (_) {
        return [null, null, null];
    }
}

function writeSaveSlots(slots) {
    localStorage.setItem(SAVE_SLOTS_KEY, JSON.stringify(slots));
    const newest = slots.filter(Boolean).sort((a, b) => (b.savedAt || 0) - (a.savedAt || 0))[0];
    if (newest) localStorage.setItem(SAVE_KEY, JSON.stringify(newest));
    updateContinueButton();
}

function updateContinueButton() {
    const button = $("continue-game");
    if (!button) return;
    const hasSave = readSaveSlots().some(Boolean) || !!localStorage.getItem(SAVE_KEY);
    button.disabled = !hasSave;
    button.style.opacity = hasSave ? "1" : "0.4";
}

function continueGame() {
    openSaveScreen("load");
}

function saveGame(slotIndex = selectedSaveSlot) {
    if (!player || !currentStage) return false;
    const slots = readSaveSlots();
    const data = {
        playerName,
        stage: stageIndex,
        hp: player.hp,
        playerX: player.x,
        inventory: { ...inventory },
        collectedMemoryIds: [...collectedMemoryIds],
        savedAt: Date.now()
    };
    slots[slotIndex] = data;
    const progress = readProgress();
    progress.collectedMemoryIds = [...new Set([...progress.collectedMemoryIds, ...collectedMemoryIds])];
    writeProgress(progress);
    selectedSaveSlot = slotIndex;
    writeSaveSlots(slots);
    return true;
}

function loadFromSaveSlot(slotIndex) {
    const data = readSaveSlots()[slotIndex];
    if (!data) return;
    try {
        playerName = data.playerName || "旅人";
        inventory = data.inventory || { potion: 0, key: 0, explore: 0 };
        const progress = readProgress();
        collectedMemoryIds = [...new Set([
            ...(Array.isArray(data.collectedMemoryIds) ? data.collectedMemoryIds : []),
            ...progress.collectedMemoryIds
        ])];
        $("player-display-name").textContent = playerName;
        hideAllScreens();
        titleScreen.classList.add("hidden");
        gameScreen.classList.remove("hidden");
        const safeStage = Math.max(0, Math.min(Number(data.stage) || 0, stages.length - 1));
        loadStage(safeStage, true);
        player.hp = Math.max(1, Math.min(MAX_HP, Number(data.hp) || MAX_HP));
        player.x = Math.max(0, Math.min(Number(data.playerX) || 100, currentStage.width - player.w));
        selectedSaveSlot = slotIndex;
        updateHUD();
        gameState = "playing";
        startMusic();
    } catch (error) {
        alert("セーブデータを読み込めませんでした。");
    }
}

function openSaveScreen(mode = "save") {
    saveScreenMode = mode;
    saveScreenReturnState = gameState;
    gameState = "save-menu";
    $("save-screen").classList.remove("hidden");
    $("save-screen").classList.toggle("save-mode-load", mode === "load");
    $("save-screen-title").textContent = mode === "load" ? "LOAD DATA" : "SAVE DATA";
    renderSaveSlots();
}

function closeSaveScreen() {
    $("save-screen").classList.add("hidden");
    gameState = saveScreenReturnState;
}

function renderSaveSlots() {
    const list = $("save-slot-list");
    if (!list) return;
    const slots = readSaveSlots();
    list.innerHTML = "";
    slots.forEach((data, index) => {
        const card = document.createElement("div");
        card.className = "save-slot";
        const top = document.createElement("div");
        top.className = "save-slot-top";
        const name = document.createElement("strong");
        name.textContent = `SLOT ${index + 1}`;
        const status = document.createElement("span");
        status.textContent = data ? "保存済み" : "空きスロット";
        top.append(name, status);
        const detail = document.createElement("div");
        detail.className = "save-slot-detail";
        if (data) {
            const stageNo = Math.max(1, Math.min(stages.length, (Number(data.stage) || 0) + 1));
            const stageName = stages[stageNo - 1]?.name || "不明";
            const date = data.savedAt ? new Date(data.savedAt).toLocaleString("ja-JP") : "日時不明";
            detail.textContent = `${data.playerName || "旅人"} ／ 第${stageNo}章「${stageName}」\nHP：${data.hp ?? MAX_HP} / ${MAX_HP}　｜　記憶：${(data.collectedMemoryIds || []).length} / 5\n${date}`;
        } else {
            detail.textContent = "まだデータがありません。";
            detail.classList.add("save-empty");
        }
        const actions = document.createElement("div");
        actions.className = "save-slot-actions";
        if (saveScreenMode === "save") {
            const saveButton = document.createElement("button");
            saveButton.textContent = data ? "上書き保存" : "ここに保存";
            saveButton.addEventListener("click", () => {
                if (!player || !currentStage) {
                    alert("ゲームを開始してからセーブしてください。");
                    return;
                }
                if (data && !confirm(`スロット${index + 1}のデータに上書きしますか？`)) return;
                saveGame(index);
                renderSaveSlots();
                alert(`スロット${index + 1}に保存しました。`);
            });
            actions.append(saveButton);
        } else {
            const loadButton = document.createElement("button");
            loadButton.textContent = "ロード";
            loadButton.disabled = !data;
            loadButton.style.opacity = data ? "1" : "0.4";
            loadButton.addEventListener("click", () => loadFromSaveSlot(index));
            actions.append(loadButton);
        }
        card.append(top, detail, actions);
        list.append(card);
    });
}

function hideAllScreens() {
    [
        "title-screen",
        "gameover-screen",
        "ending-screen",
        "ending-choice-screen",
        "options-screen",
        "pause-screen",
        "save-screen",
        "stage-select-screen"
    ].forEach(id => $(id).classList.add("hidden"));
}

// ==========================================
// 入力
// ==========================================

window.addEventListener("keydown", event => {
    if (
        ["Space", "ArrowLeft", "ArrowRight", "Shift"].includes(event.code)
    ) {
        event.preventDefault();
    }

    if (event.code === "Escape") {
        if (gameState === "playing") {
            pauseGame();
            return;
        }

        if (gameState === "paused") {
            resumeGame();
            return;
        }
    }

    if (event.repeat) return;

    keys[event.code] = true;

    if (gameState !== "playing") return;

    if (event.code === "Space") jump();
    if (event.code === "KeyJ") attack();
    if (event.code === "ShiftLeft" || event.code === "ShiftRight") dodge();
    if (event.code === "KeyE") interact();
});

window.addEventListener("keyup", event => {
    keys[event.code] = false;
});

window.addEventListener("blur", () => {
    Object.keys(keys).forEach(key => keys[key] = false);
});

// ==========================================
// 主人公の操作
// ==========================================

function jump() {
    if (player.grounded && gameState === "playing") {
        player.vy = -11;
        player.grounded = false;
    }
}

function attack() {
    if (player.attackCooldown > 0 || gameState !== "playing") return;

    player.attacking = true;
    player.attackTimer = 15;
    player.attackCooldown = 28;

    playSound(220, 0.08);
}

function dodge() {
    if (player.dodging || !player.grounded) return;

    player.dodging = true;
    player.dodgeTimer = 16;
    player.invincible = 100;
    player.vx = player.facing * 9;
}

function updatePlayer(dt) {
    if (!player) return;

    const step = Math.min(dt / 16.67, 2);

    player.animation += step;

    if (keys["KeyA"] || keys["ArrowLeft"]) {
        player.vx = -3.5;
        player.facing = -1;
    } else if (keys["KeyD"] || keys["ArrowRight"]) {
        player.vx = 3.5;
        player.facing = 1;
    } else if (!player.dodging) {
        player.vx *= 0.75;
    }

    if (player.dodging) {
        player.dodgeTimer -= step;

        if (player.dodgeTimer <= 0) {
            player.dodging = false;
        }
    }

    player.x += player.vx * step;
    player.x = Math.max(0, Math.min(player.x, currentStage.width - player.w));

    player.vy += 0.55 * step;
    player.y += player.vy * step;

    player.grounded = false;

    for (const platform of platforms) {
        const horizontal =
            player.x + player.w > platform.x &&
            player.x < platform.x + platform.w;

        const crossing =
            player.y + player.h >= platform.y &&
            player.y + player.h - player.vy * step <= platform.y;

        if (horizontal && crossing && player.vy >= 0) {
            player.y = platform.y - player.h;
            player.vy = 0;
            player.grounded = true;
        }
    }

    if (player.y > H + 200) {
        damagePlayer(20);
        player.x = Math.max(0, player.x - 100);
        player.y = 250;
        player.vy = 0;
    }

    if (player.attackTimer > 0) {
        player.attackTimer -= step;

        if (player.attackTimer <= 0) {
            player.attacking = false;
        }
    }

    player.attackCooldown = Math.max(0, player.attackCooldown - step);
    player.invincible = Math.max(0, player.invincible - step);

    if (player.attacking) {
        attackEnemies();
    }

    cameraX = Math.max(
        0,
        Math.min(player.x - W / 2, currentStage.width - W)
    );
}

// ==========================================
// 敵
// ==========================================

function updateEnemies(dt) {
    const step = Math.min(dt / 16.67, 2);

    enemies.forEach(enemy => {
        if (!enemy.alive) return;

        // ノックバック中
if (enemy.knockbackTimer > 0) {
    enemy.x += enemy.knockbackVX * step;
    enemy.knockbackTimer -= step;

    if (enemy.knockbackTimer <= 0) {
        enemy.knockbackTimer = 0;
        enemy.knockbackVX = 0;
    }
} else {
    // 通常の移動
    enemy.x += enemy.direction * enemy.speed * step;
}

// ステージの範囲内に収める
enemy.x = Math.max(
    0,
    Math.min(enemy.x, currentStage.width - 40)
);

        if (enemy.x < 100 || enemy.x > currentStage.width - 100) {
            enemy.direction *= -1;
        }

        enemy.hitTimer = Math.max(0, enemy.hitTimer - step);

        if (enemy.attackCooldown > 0) {
            enemy.attackCooldown -= step;
        }

        const distance = Math.abs(
            player.x - enemy.x
        );

        if (
            distance < 55 &&
            enemy.attackCooldown <= 0 &&
            !player.dodging
        ) {
            damagePlayer(12);
            enemy.attackCooldown = 70;
        }
    });
}

// 四角形同士が重なっているか判定する
function rectCollision(a, b) {
    return (
        a.x < b.x + b.w &&
        a.x + a.w > b.x &&
        a.y < b.y + b.h &&
        a.y + a.h > b.y
    );
}
function attackEnemies() {
    const hitbox = {
        x: player.facing === 1
            ? player.x + player.w
            : player.x - 45,
        y: player.y + 5,
        w: 45,
        h: 40
    };

    enemies.forEach(enemy => {
        if (!enemy.alive || enemy.hitTimer > 0) return;

        if (rectCollision(hitbox, enemy)) {
            enemy.hp--;
            enemy.hitTimer = 25;
            // 敵を後ろに吹き飛ばす
            enemy.knockbackVX = player.facing * 9;
            enemy.knockbackTimer = 12;

            createParticles(enemy.x, enemy.y, "#d6b36d");

            if (enemy.hp <= 0) {
                enemy.alive = false;
                createParticles(enemy.x, enemy.y, "#b4a6c5");
            }
        }
    });

    if (boss && boss.alive && rectCollision(hitbox, boss)) {
        if (boss.hitTimer <= 0) {
            boss.hp--;
            boss.hitTimer = 20;

            if (boss.hp <= 0) {
                boss.alive = false;
                bossDefeated = true;
                localStorage.setItem(BOSS_CLEAR_KEY, "true");

                showMessage([
                    "長い戦いが終わった。",
                    "けれど、答えが見つかったわけではない。",
                    "この先に、何が待っているのだろう。"
                ]);
            }
        }
    }
}

// ==========================================
// ボス
// ==========================================

function updateBoss(dt) {
    if (!boss || !boss.alive) return;

    const step = Math.min(dt / 16.67, 2);

    boss.hitTimer = Math.max(0, boss.hitTimer - step);
    boss.attackCooldown -= step;

    const distance = player.x - boss.x;

    if (Math.abs(distance) > 100) {
        boss.x += Math.sign(distance) * boss.speed * step;
    }

    if (
        Math.abs(distance) < 120 &&
        boss.attackCooldown <= 0 &&
        !player.dodging
    ) {
        damagePlayer(20);
        boss.attackCooldown = 100;
    }
}

// ==========================================
// ダメージ
// ==========================================

function damagePlayer(amount) {
    if (player.invincible > 0 || player.dodging || gameState !== "playing") return;

    player.hp = Math.max(0, player.hp - amount);
    player.invincible = 45;

    updateHUD();
    playSound(90, 0.15);

    if (player.hp <= 0) {
        gameOver();
    }
}

// ==========================================
// アイテム
// ==========================================

function updateItems() {
    items.forEach(item => {
        if (item.collected) return;

        const distance = Math.abs(player.x - item.x);

        if (distance < 35 && Math.abs(player.y - item.y) < 70) {
            interactHint = true;
        }
    });

    $("interact-hint").classList.toggle("hidden", !interactHint);
}

function interact() {
    if (gameState !== "playing") return;

    let found = false;

    items.forEach(item => {
        if (item.collected) return;

        const distance = Math.abs(player.x - item.x);

        if (distance < 65 && Math.abs(player.y - item.y) < 90) {
            item.collected = true;
            found = true;

            if (item.type === "memory") {
                if (!collectedMemoryIds.includes(item.id)) collectedMemoryIds.push(item.id);
                const progress = readProgress();
                progress.collectedMemoryIds = [...new Set([...progress.collectedMemoryIds, ...collectedMemoryIds])];
                writeProgress(progress);
                showMessage([`${item.name}を見つけた。`, `記憶の欠片：${collectedMemoryIds.length} / 5`]);
                saveGame();
            } else if (item.type === "potion") {
                inventory.potion++;
                showMessage(["回復薬を手に入れた。"]);
            } else if (item.type === "key") {
                inventory.key++;
                showMessage(["古い鍵を手に入れた。"]);
            } else {
                inventory.explore++;
                showMessage([
                    "何かを見つけた。",
                    "この品物には、どこか見覚えがある。"
                ]);
            }

            updateHUD();
        }
    });

    if (!found && inventory.potion > 0) {
        inventory.potion--;
        player.hp = Math.min(MAX_HP, player.hp + 35);
        updateHUD();
        showMessage(["回復薬を使った。HPが回復した。"]);
    }
}

// ==========================================
// ステージイベント
// ==========================================

function updateEvents() {
    const events = currentStage.events;

    if (eventIndex >= events.length) return;

    const event = events[eventIndex];

    if (player.x >= event.x && !messageActive) {
        eventIndex++;

        if (event.reality) {
            realityMode = true;
            realityTimer = 240;
        }

        showMessage(event.messages);
    }
}

// ==========================================
// メッセージ
// ==========================================

function showMessage(messages) {
    if (!Array.isArray(messages)) {
        messages = [messages];
    }

    messageQueue = [...messages];
    messageActive = true;
    gameState = "message";

    $("message-box").classList.remove("hidden");
    $("message-text").textContent = messageQueue.shift();

    $("message-next").onclick = nextMessage;
}

function nextMessage() {
    if (messageQueue.length > 0) {
        $("message-text").textContent = messageQueue.shift();
    } else {
        $("message-box").classList.add("hidden");
        messageActive = false;

        if (stageIndex === 4 && bossDefeated) {
            finishFifthChapter();
        } else {
            gameState = "playing";
        }
    }
}

// ==========================================
// ステージ進行
// ==========================================

function updateStage() {
    if (player.x >= currentStage.width - 100) {
        if (stageIndex === 5) {
            showEndingChoice();
        } else if (stageIndex < 4) {
            markStageCleared(stageIndex);
            const nextStage = stageIndex + 1;
            loadStage(nextStage);
            player.x = 100;
            showMessage([
                `第${nextStage + 1}章：${currentStage.name}`,
                "新しい場所にたどり着いた。"
            ]);
        } else if (stageIndex === 4 && bossDefeated) {
            markStageCleared(4);
            finishFifthChapter();
        }
    }
}

// ==========================================
// HUD
// ==========================================

function updateHUD() {
    if (!player) return;

    $("hp-bar").style.width = `${player.hp}%`;
    $("hp-text").textContent = `${player.hp} / ${MAX_HP}`;

    $("chapter-label").textContent = `第${stageIndex + 1}章`;
    $("stage-name").textContent = currentStage.name;

    $("potion-count").textContent = `回復薬：${inventory.potion}`;
    $("key-count").textContent = `鍵：${inventory.key}`;
}

// ==========================================
// 描画
// ==========================================

function drawBackground() {
    const gradient = ctx.createLinearGradient(0, 0, 0, H);
    gradient.addColorStop(0, currentStage.sky);
    gradient.addColorStop(1, "#11151d");

    ctx.fillStyle = gradient;
    ctx.fillRect(0, 0, W, H);

    // 月
    ctx.fillStyle = "#e1d9c1";
    ctx.globalAlpha = 0.75;
    ctx.beginPath();
    ctx.arc(760 - cameraX * 0.05, 100, 35, 0, Math.PI * 2);
    ctx.fill();
    ctx.globalAlpha = 1;

    // 遠景の山
    ctx.fillStyle = "#202a32";

    for (let i = 0; i < 8; i++) {
        const x = i * 220 - cameraX * 0.2;

        ctx.beginPath();
        ctx.moveTo(x, 380);
        ctx.lineTo(x + 110, 180 + (i % 3) * 30);
        ctx.lineTo(x + 220, 380);
        ctx.fill();
    }

    // 星
    ctx.fillStyle = "#e9dfc2";

    for (let i = 0; i < 45; i++) {
        const x = (i * 137) % W;
        const y = (i * 67) % 280;

        ctx.globalAlpha = 0.3 + Math.sin(Date.now() * 0.002 + i) * 0.3;
        ctx.fillRect(x, y, 2, 2);
    }

    ctx.globalAlpha = 1;
}

function drawWorld() {
    drawBackground();

    // 地面
    ctx.fillStyle = currentStage.ground;

    platforms.forEach(platform => {
        const x = platform.x - cameraX;

        if (x + platform.w < 0 || x > W) return;

        ctx.fillRect(x, platform.y, platform.w, platform.h);

        ctx.fillStyle = currentStage.accent;
        ctx.fillRect(x, platform.y, platform.w, 4);

        ctx.fillStyle = currentStage.ground;
    });

    // 装飾の植物
    for (let x = 150; x < currentStage.width; x += 250) {
        const screenX = x - cameraX;

        if (screenX < -50 || screenX > W + 50) continue;

        ctx.fillStyle = "#17271f";
        ctx.fillRect(screenX, 420, 8, 50);
        ctx.fillRect(screenX - 14, 405, 36, 20);
    }

    // アイテム
    items.forEach(item => {
        if (item.collected) return;

        const x = item.x - cameraX;

        ctx.save();
        ctx.translate(x, item.y);
        ctx.fillStyle =
            item.type === "potion" ? "#dc5555" :
            item.type === "key" ? "#e4c46d" :
            item.type === "memory" ? "#e8d18a" : "#a9b6d0";

        ctx.beginPath();
        ctx.arc(0, 0, 10, 0, Math.PI * 2);
        ctx.fill();

        ctx.strokeStyle = "#fff4d5";
        ctx.stroke();
        ctx.restore();
    });

    // 敵
    enemies.forEach(enemy => {
        if (enemy.alive) drawEnemy(enemy);
    });

    if (boss && boss.alive) {
        drawBoss();
    }

    drawPlayer();

    // 現実の見え方
    if (realityMode) {
        ctx.fillStyle = "rgba(220,220,230,0.18)";
        ctx.fillRect(0, 0, W, H);
    }
}

function drawPlayer() {
    if (!player) return;

    const x = player.x - cameraX;
    const y = player.y;

    ctx.save();

    if (player.invincible > 0 && Math.floor(Date.now() / 80) % 2 === 0) {
        ctx.globalAlpha = 0.45;
    }

    // 頭
    ctx.fillStyle = "#e1c6a4";
    ctx.fillRect(x + 8, y, 18, 17);

    // 髪
    ctx.fillStyle = "#302a32";
    ctx.fillRect(x + 6, y, 22, 8);

    // 服
    ctx.fillStyle = "#303b53";
    ctx.fillRect(x + 5, y + 17, 24, 22);

    // マント
    ctx.fillStyle = "#6c303d";
    ctx.fillRect(x + 2, y + 20, 8, 24);

    // 足
    ctx.fillStyle = "#171c29";
    ctx.fillRect(x + 6, y + 39, 9, 9);
    ctx.fillRect(x + 20, y + 39, 9, 9);

    // 剣
    ctx.save();
    ctx.translate(
        x + (player.facing === 1 ? 28 : 4),
        y + 27
    );

    ctx.scale(player.facing, 1);

    ctx.fillStyle = "#d9dce3";

    if (player.attacking) {
        ctx.rotate(-0.9);
    }

    ctx.fillRect(0, -3, 35, 5);
    ctx.fillStyle = "#a77d45";
    ctx.fillRect(-3, -5, 7, 10);

    ctx.restore();
    ctx.restore();
}

function drawEnemy(enemy) {
    const x = enemy.x - cameraX;
    const y = enemy.y;

    ctx.fillStyle = enemy.hitTimer > 0 ? "#ffffff" : "#514252";
    ctx.fillRect(x + 5, y, 26, 38);

    ctx.fillStyle = "#b95b66";
    ctx.fillRect(x + 8, y + 10, 6, 5);
    ctx.fillRect(x + 22, y + 10, 6, 5);

    ctx.fillStyle = "#25212b";
    ctx.fillRect(x + 7, y + 36, 9, 10);
    ctx.fillRect(x + 22, y + 36, 9, 10);
}

function drawBoss() {
    const x = boss.x - cameraX;
    const y = boss.y;

    ctx.fillStyle = boss.hitTimer > 0 ? "#fff" : "#403847";
    ctx.fillRect(x, y, boss.w, boss.h);

    ctx.fillStyle = "#b94b66";
    ctx.fillRect(x + 20, y + 22, 15, 9);
    ctx.fillRect(x + 65, y + 22, 15, 9);

    ctx.fillStyle = "#b49a6a";
    ctx.fillRect(x + 15, y - 10, 70, 15);

    ctx.fillStyle = "#111";
    ctx.fillRect(300, 40, 360, 12);

    ctx.fillStyle = "#a33b4a";
    ctx.fillRect(300, 40, 360 * boss.hp / boss.maxHp, 12);

    ctx.strokeStyle = "#e2c68d";
    ctx.strokeRect(300, 40, 360, 12);
}

// ==========================================
// パーティクル
// ==========================================

function createParticles(x, y, color) {
    for (let i = 0; i < 12; i++) {
        particles.push({
            x,
            y,
            vx: (Math.random() - 0.5) * 5,
            vy: (Math.random() - 0.5) * 5,
            life: 30,
            color
        });
    }
}

function updateParticles(dt) {
    const step = Math.min(dt / 16.67, 2);

    particles.forEach(p => {
        p.x += p.vx * step;
        p.y += p.vy * step;
        p.life -= step;
    });

    particles = particles.filter(p => p.life > 0);
}

function drawParticles() {
    particles.forEach(p => {
        ctx.globalAlpha = p.life / 30;
        ctx.fillStyle = p.color;
        ctx.fillRect(p.x - cameraX, p.y, 5, 5);
    });

    ctx.globalAlpha = 1;
}

// ==========================================
// ゲームループ
// ==========================================

function update(dt) {
    if (gameState !== "playing") return;

    updatePlayer(dt);
    updateEnemies(dt);
    updateBoss(dt);
    updateItems();
    updateEvents();
    updateParticles(dt);
    updateStage();

    if (realityTimer > 0) {
        realityTimer -= dt / 16.67;

        if (realityTimer <= 0) {
            realityMode = false;
        }
    }

    updateHUD();
}

function draw() {
    if (!currentStage) return;

    ctx.clearRect(0, 0, W, H);

    drawWorld();
    drawParticles();
}

function gameLoop(timestamp) {
    const dt = lastTime
        ? Math.min(timestamp - lastTime, 50)
        : 16.67;

    lastTime = timestamp;

    update(dt);

    if (gameState !== "title") {
        draw();
    }

    requestAnimationFrame(gameLoop);
}

// ==========================================
// ポーズ・ゲームオーバー
// ==========================================

function pauseGame() {
    if (gameState !== "playing") return;

    gameState = "paused";
    $("pause-screen").classList.remove("hidden");
}

function resumeGame() {
    $("pause-screen").classList.add("hidden");
    gameState = "playing";
}

function gameOver() {
    gameState = "gameover";
    $("gameover-screen").classList.remove("hidden");
}

function retryGame() {
    $("gameover-screen").classList.add("hidden");

    const saved = localStorage.getItem(SAVE_KEY);

    if (saved) {
        const data = JSON.parse(saved);
        loadStage(data.stage || 0);
        player.hp = MAX_HP;
    } else {
        loadStage(0);
    }

    gameState = "playing";
}

// ==========================================
// エンディング
// ==========================================

function finishFifthChapter() {
    if (collectedMemoryIds.length >= 5) {
        loadStage(5);
        player.x = 100;
        gameState = "playing";
        saveGame();
        showMessage([
            "五つの記憶が、ひとつにつながった。",
            "地図にはない場所への道が開いている。",
            "第6章：残された記憶"
        ]);
    } else {
        showEnding();
    }
}

function readEndingRecords() {
    try {
        const data = JSON.parse(localStorage.getItem(ENDINGS_KEY) || "[]");
        return Array.isArray(data) ? data : [];
    } catch (_) {
        return [];
    }
}

function showEndingChoice() {
    markStageCleared(5);
    gameState = "ending-choice";
    $("ending-choice-screen").classList.remove("hidden");
}

function chooseEnding(kind) {
    const endings = {
        A: {
            title: "新しい日々",
            text: `私は町へ戻った。\n\n町の人たちは、私を責めなかった。少しずつ話をして、困ったときには助けを借りながら、一緒に暮らしていくことにした。\n\nすべてがすぐに解決するわけではない。それでも、ひとりで抱えなくていい。明日を、ここで迎えてみよう。`
        },
        B: {
            title: "終わらない戦い",
            text: `私は町を離れた。\n\n目の前の景色は、まだ時々ゆがんで見える。分かっていても、恐怖をすぐに消すことはできなかった。\n\n私は自分の見ている世界と向き合い続ける。いつか、誰かと同じ景色を見られる日が来ることを願いながら。`
        },
        C: {
            title: "まだ見ぬ答え",
            text: `私は旅に出ることにした。\n\nなぜ、あのように世界が見えていたのか。どうすれば、この症状と付き合っていけるのか。\n\n答えは、まだ分からない。専門家の力も借りながら、少しずつ探していこう。これは、終わりではなく始まりだ。`
        }
    };
    const selected = endings[kind];
    if (!selected) return;
    const records = readEndingRecords();
    if (!records.includes(kind)) records.push(kind);
    localStorage.setItem(ENDINGS_KEY, JSON.stringify(records));
    $("ending-choice-screen").classList.add("hidden");
    gameState = "ending";
    $("ending-text").textContent = `${selected.title}\n\n${selected.text}` +
        (records.length === 3 ? `\n\n三つの結末を見届けた。物語のさらに先が解き放たれた。` : `\n\n見たエンディング：${records.length} / 3`);
    $("ending-screen").classList.remove("hidden");
}

function showEnding() {
    gameState = "ending";

    $("ending-text").textContent =
        "世界は、何も変わっていなかった。\n\n" +
        "変わったのは、私の見ていた世界だった。\n\n" +
        "それでも、明日がどんな景色になるのかは、まだ分からない。";

    $("ending-screen").classList.remove("hidden");

    localStorage.removeItem(SAVE_KEY);
}

// ==========================================
// サウンド
// ==========================================

function initAudio() {
    if (audioContext) return;

    const AudioContextClass =
        window.AudioContext || window.webkitAudioContext;

    if (!AudioContextClass) return;

    audioContext = new AudioContextClass();
    masterGain = audioContext.createGain();
    masterGain.gain.value = 0.3;
    masterGain.connect(audioContext.destination);
}

function playSound(frequency, duration) {
    if (!audioContext) initAudio();
    if (!audioContext) return;

    if (audioContext.state === "suspended") {
        audioContext.resume();
    }

    const oscillator = audioContext.createOscillator();
    const gain = audioContext.createGain();

    oscillator.type = "sine";
    oscillator.frequency.value = frequency;

    gain.gain.setValueAtTime(0.12, audioContext.currentTime);
    gain.gain.exponentialRampToValueAtTime(
        0.001,
        audioContext.currentTime + duration
    );

    oscillator.connect(gain);
    gain.connect(masterGain);

    oscillator.start();
    oscillator.stop(audioContext.currentTime + duration);
}

function startMusic() {
    initAudio();

    if (!audioContext) return;

    if (audioContext.state === "suspended") {
        audioContext.resume();
    }

    stopMusic();

    const notes = [220, 261.63, 196, 174.61, 196, 146.83];
    let index = 0;

    musicTimer = setInterval(() => {
        if (gameState === "title" || gameState === "gameover") return;

        const oscillator = audioContext.createOscillator();
        const gain = audioContext.createGain();

        oscillator.type = "sine";
        oscillator.frequency.value = notes[index % notes.length];

        gain.gain.value =
            Number($("bgm-volume").value) / 100 * 0.035;

        oscillator.connect(gain);
        gain.connect(masterGain);

        oscillator.start();
        oscillator.stop(audioContext.currentTime + 1.5);

        index++;
    }, 1600);
}

function stopMusic() {
    if (musicTimer) {
        clearInterval(musicTimer);
        musicTimer = null;
    }
}

// ==========================================
// ボタン
// ==========================================

$("new-game").addEventListener("click", startGame);
$("continue-game").addEventListener("click", continueGame);

$("options-button").addEventListener("click", () => {
    $("options-screen").classList.remove("hidden");
});

$("options-close").addEventListener("click", () => {
    $("options-screen").classList.add("hidden");
});

$("resume-button").addEventListener("click", resumeGame);

$("save-button").addEventListener("click", () => openSaveScreen("save"));
$("title-save-button").addEventListener("click", () => openSaveScreen("load"));
$("save-screen-close").addEventListener("click", closeSaveScreen);
$("stage-select-button").addEventListener("click", openStageSelect);
$("stage-select-close").addEventListener("click", closeStageSelect);

$("title-button").addEventListener("click", returnTitle);
$("gameover-title-button").addEventListener("click", returnTitle);
$("ending-title-button").addEventListener("click", returnTitle);

$("retry-button").addEventListener("click", retryGame);
$("ending-a-button").addEventListener("click", () => chooseEnding("A"));
$("ending-b-button").addEventListener("click", () => chooseEnding("B"));
$("ending-c-button").addEventListener("click", () => chooseEnding("C"));

function returnTitle() {
    stopMusic();
    gameState = "title";

    hideAllScreens();
    gameScreen.classList.add("hidden");
    titleScreen.classList.remove("hidden");
}

// ==========================================
// 起動
// ==========================================

updateContinueButton();

requestAnimationFrame(gameLoop);
