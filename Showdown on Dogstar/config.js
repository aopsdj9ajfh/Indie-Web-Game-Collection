        const canvas = document.getElementById('gameCanvas');
        const ctx = canvas.getContext('2d');

        // ---------- 固定尺寸参数 ----------
        const GROUND_Y = 340;          // 地面高度 (从画布顶部算起) 对应 y 坐标
        const GROUND_LINE = GROUND_Y;  // 地面线

        // ---------- 角色参数 ----------
        const CHAR_WIDTH = 48;          // 角色整体包围盒宽度 (用于碰撞/边界)
        const CHAR_HEIGHT = 72;         // 角色整体高度 (从脚底到头)

        // 角色初始位置 (包围盒左下角？更方便用脚底位置)
        // 使用脚底中心点坐标，便于绘制和跳跃计算
        let player = {
            x: 400,                 // 脚底中心X坐标 (画布水平中心)
            y: GROUND_Y,            // 脚底Y坐标 (地面)
            vy: 0,                  // 垂直速度
            vx: 0,                  // 水平速度 (用于平滑移动，但本示例直接用按键加减)
            isOnGround: true,
            facing: 1,              // 新增：1 朝右，-1 朝左
            hp: 10,                 // 新增：主角生命值
            maxHp: 10,              // 新增：生命值上限
        };
         // ---------- 得分与游戏结束状态 ----------
        let score = 0;                    // 当前得分（普通犬每只 10 分）
        let killCount = 0;                // 击杀普通狗数量
        let gameOver = false;             // 是否游戏结束
        let gameOverTimer = 0;            // 死亡动画计时
        const GAME_OVER_DURATION = 50;    // 倒地动画帧数
        // ---------- 经验值与升级状态 ----------
        let exp = 0;                      // 当前经验值
        let expToNext = 30;               // 升到下一级所需经验
        let level = 1;                    // 当前等级
        let expBarMax = expToNext;        // 经验条最大值（用于绘制）
        let cardSelection = null;         // 当前显示的三张卡牌（null 表示未在选牌）
        let cardHoverIndex = -1;          // 鼠标悬停的卡牌索引
        let pendingLevelUps = 0;          // 待处理的升级次数（连续升级时排队）
        // ---------- 攻击相关状态 ----------
        let attackState = {
            isAttacking: false,
            attackTimer: 0,          // 攻击动画计时
            attackDuration: 18,      // 攻击动画总帧数
            attackCooldown: 0,       // 冷却计时（防止连按）
            attackCooldownMax: 25,   // 冷却总帧数
            hitboxActive: false,     // 当前帧是否判定伤害
            hitEnemies: new Set(),   // 本次攻击已命中的敌人（防止重复伤害）
        };

        // 武器（木棍）状态
        let weapon = {
            mode: 'idle',            // 'idle' 待机 | 'attack' 攻击
            angle: 0,                // 当前挥舞角度（用于攻击动画）
        };

        // 移动速度 (每帧像素)
        const MOVE_SPEED = 4.5;
        // 跳跃初速度 (负值向上)
        const JUMP_FORCE = -9.5;
        // 重力加速度 (每帧增加的速度)
        const GRAVITY = 0.5;

        // ---------- 野狗（敌人）参数 ----------
        const DOG_WIDTH = 52;
        const DOG_HEIGHT = 36;
        const DOG_SPEED = 2.2;
        const DOG_MAX_HP = 3;

        let dogs = [];               // 敌人数组
        let dogSpawnTimer = 0;
        const DOG_SPAWN_INTERVAL = 90;   // 每90帧生成一只
        // ---------- 游戏模式与关卡状态 ----------
        let gameMode = 'menu';           // 'menu' | 'level1' | 'endless'
        let currentChapter = 1;
        let gameStarted = false;         // 是否已进入游戏（用于暂停逻辑）
        const LEVEL1_KILL_TARGET = 100;  // 关卡一过关击杀数
        let level1Cleared = false;       // 关卡一是否已过关

        // ---------- 角色配色方案（可循环切换） ----------
        const SKIN_SCHEMES = [
            { skin: '#f9d5b0', shirt: '#c44545', pants: '#3a5c8c' }, // 默认
            { skin: '#f2c79b', shirt: '#3a7bd5', pants: '#5c3a3a' }, // 蓝衣
            { skin: '#e0ac69', shirt: '#4caf50', pants: '#2c3e50' }, // 绿衣
            { skin: '#ffdbb5', shirt: '#9c27b0', pants: '#4e342e' }, // 紫衣
        ];
        let skinIndex = 0;               // 当前配色索引
        let attackDamageMultiplier = 1;   // 攻击伤害倍率
        let expMultiplier = 1;            // 经验获取倍率
        let isPaused = false;            // 是否暂停（菜单覆盖层显示中）

        // ---------- 银狼参数 ----------
        const WOLF_WIDTH = 70;
        const WOLF_HEIGHT = 48;
        const WOLF_SPEED = 3.0;
        const WOLF_MAX_HP = 5;
        const WOLF_BITE_DAMAGE = 2;      // 银狼撕咬伤害 2
        const WOLF_SPAWN_CHANCE = 0.25;  // 无尽模式中生成银狼的概率
        let wolfSpawnTimer = 0;
        const WOLF_SPAWN_INTERVAL = 240; // 银狼生成间隔帧数（约4秒）

         // ---------- 魔法狗参数 ----------
        const MAGIC_WIDTH = 52;
        const MAGIC_HEIGHT = 36;
        const MAGIC_SPEED = 2.0;
        const MAGIC_MAX_HP = 3;
        const MAGIC_SHOOT_RANGE = 260;     // 进入此距离开始凝聚
        const MAGIC_SHOOT_COOLDOWN = 90;   // 射击冷却帧数
        const MAGIC_CHARGE_FRAMES = 35;    // 凝聚星星帧数
        let magicSpawnTimer = 0;
        const MAGIC_SPAWN_INTERVAL = 200;  // 魔法狗生成间隔（无尽 60 杀后）
        let magicSpawnUnlocked = false;

        // ---------- 沙狗参数（第二章） ----------
        const SAND_WIDTH = 56;
        const SAND_HEIGHT = 38;
        const SAND_SPEED = 2.4;
        const SAND_MAX_HP = 10;
        const SAND_BITE_DAMAGE = 3;
        let sandSpawnTimer = 0;
        const SAND_SPAWN_INTERVAL = 80;
        const LEVEL5_KILL_TARGET = 100;
        let level5Cleared = false;
        let sandKillCount = 0;

        // 关卡目标（关卡二：击杀银狼数；关卡三：击杀魔法狗数）
        const LEVEL2_KILL_TARGET = 100;
        const LEVEL3_KILL_TARGET = 100;
        let level2Cleared = false;
        let level3Cleared = false;
        let wolfKillCount = 0;     // 银狼击杀计数（关卡二用）
        let magicKillCount = 0;    // 魔法狗击杀计数（关卡三用）

        // ---------- 敌人子弹 ----------
        let enemyBullets = [];     // { x, y, vx, vy, radius, starPhase }
        const BULLET_SPEED = 3.2;
        const BULLET_RADIUS = 8;

        // ---------- 商城 / 背包 / 装备系统 ----------
        let coins = 0;                     // 汪星币
        let healPotions = 0;               // 治疗药水数量
        let ragePotions = 0;               // 狂暴药水数量

        // 当前已拥有装备
        let ownedWeapons = ['wood'];       // 'wood' | 'iron' | 'silver' | 'god'
        let ownedArmors = ['none'];        // 'none' | 'wood' | 'iron' | 'gold'

        // 当前装备
        let equippedWeapon = 'wood';
        let equippedArmor = 'none';

        // 武器属性表
        const WEAPON_DATA = {
            wood:   { name: '木棍', color: '#8b5a2b', length: 38, width: 7,  dmg: 1,   range: 65 },
            iron:   { name: '铁棍', color: '#2c2c2c', length: 42, width: 8,  dmg: 1.3, range: 72 },
            silver: { name: '银棍', color: '#d4d8dc', length: 46, width: 8,  dmg: 1.7, range: 82 },
            god:    { name: '千钧棒', color: '#c44545', length: 52, width: 9, dmg: 2.2, range: 95 },
        };
        // 盔甲属性表
        const ARMOR_DATA = {
            none: { name: '无', color: null, reduction: 0 },
            wood: { name: '木制盔甲', color: '#a06a3a', reduction: 0.15 },
            iron: { name: '铁制盔甲', color: '#5a626a', reduction: 0.3 },
            gold: { name: '汪星金甲', color: '#d4af37', reduction: 0.45 },
        };
        // 药水效果状态
        let rageTimer = 0;                 // 狂暴药水剩余帧数（600帧 = 10s）
        const RAGE_DURATION = 600;
        const RAGE_MULTIPLIER = 1.5;

        // ---------- Boss（飞天狼王）参数 ----------
        const BOSS_WIDTH = 86;
        const BOSS_HEIGHT = 62;
        const BOSS_MAX_HP = 50;
        const BOSS_POUNCE_DAMAGE = 5;
        const BOSS_RAIN_DAMAGE = 2;
        let boss = null;                   // 当前 Boss 对象（存在时进入 Boss 战）
        let bossRainTimer = 0;             // 落雨计时
        const BOSS_RAIN_INTERVAL = 120;    // 每 2 秒一轮落雨
        let bossRainBullets = [];          // 落雨子弹数组
        let level4BossSpawned = false;

        // ---------- 成就系统 ----------
        let unlockedAchievements = new Set();
        const ACHIEVEMENTS = [
            { id: 'firstBlood', name: '初试牛刀', desc: '击杀第一只敌人' },
            { id: 'kill50', name: '小有名气', desc: '累计击杀 50 只敌人' },
            { id: 'kill100', name: '百人斩', desc: '累计击杀 100 只敌人' },
            { id: 'wolfSlayer', name: '猎狼者', desc: '击杀 10 只银狼' },
            { id: 'mageHunter', name: '破法者', desc: '击杀 10 只魔法狗' },
            { id: 'level1Clear', name: '初入汪星', desc: '通关关卡一' },
            { id: 'level2Clear', name: '狼族克星', desc: '通关关卡二' },
            { id: 'level3Clear', name: '魔法终结者', desc: '通关关卡三' },
            { id: 'endless500', name: '无尽强者', desc: '无尽模式得分达到 500' },
            { id: 'level10', name: '成长之路', desc: '达到 10 级' },
        ];

        // ---------- 无尽模式难度成长 ----------
        let difficultyMultiplier = 1;    // 敌人生命倍率
        const DIFFICULTY_STEP = 50;      // 每击杀50只，倍率*1.2
        let nextDifficultyKill = DIFFICULTY_STEP;
        
        // ---------- 自然回血（可叠加） ----------
        let regenStacks = 0;             // 回血叠加层数
        let regenTimer = 0;              // 回血计时（每10秒 +1*层数）
        const REGEN_INTERVAL = 600;      // 10秒 = 600帧（按60fps）
        
         // 获取当前装备的武器/盔甲数据
        function getWeapon() { return WEAPON_DATA[equippedWeapon] || WEAPON_DATA.wood; }
        function getArmor() { return ARMOR_DATA[equippedArmor] || ARMOR_DATA.none; }
        // 当前攻击伤害倍率（含武器与狂暴药水）
        function getAttackDamage() {
            let dmg = getWeapon().dmg * attackDamageMultiplier;
            if (rageTimer > 0) dmg *= RAGE_MULTIPLIER;
            return dmg;
        }
        // 受伤时的伤害减免
        function applyPlayerDamage(amount) {
            const armor = getArmor();
            const reduced = Math.max(1, Math.round(amount * (1 - armor.reduction)));
            player.hp = Math.max(0, player.hp - reduced);
        } 
        // 键盘状态
        const keys = {
            ArrowLeft: false,
            ArrowRight: false,
            Space: false,
            KeyJ: false,
        };
        let spaceWasPressed = false;