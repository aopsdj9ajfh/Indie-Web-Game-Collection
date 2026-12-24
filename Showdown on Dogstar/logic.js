        // 生成一只野狗（从左侧或右侧）
        function spawnDog() {
            const fromLeft = Math.random() < 0.5;
            const dog = {
                x: fromLeft ? -DOG_WIDTH : canvas.width + DOG_WIDTH,
                y: GROUND_Y,                  // 脚底贴地
                hp: Math.ceil(DOG_MAX_HP * difficultyMultiplier),
                direction: fromLeft ? 1 : -1, // 1向右走，-1向左走
                hitFlash: 0,                  // 受击闪白计时
                // 新增：撕咬状态
                isBiting: false,              // 是否正在撕咬
                biteTimer: 0,                 // 撕咬动画计时
                biteCooldown: 0,              // 撕咬冷却计时
                knockbackVx: 0,               // 被击退的水平速度
            };
            dogs.push(dog);
        }
        // 生成一只银狼（更强、更快、血更厚）
        function spawnWolf() {
            const fromLeft = Math.random() < 0.5;
            const wolf = {
                x: fromLeft ? -WOLF_WIDTH : canvas.width + WOLF_WIDTH,
                y: GROUND_Y,
                hp: Math.ceil(WOLF_MAX_HP * difficultyMultiplier),
                maxHp: Math.ceil(WOLF_MAX_HP * difficultyMultiplier),
                direction: fromLeft ? 1 : -1,
                hitFlash: 0,
                isBiting: false,
                biteTimer: 0,
                biteCooldown: 0,
                knockbackVx: 0,
                isWolf: true,              // 标记为银狼
            };
            dogs.push(wolf);
        }
         // 生成一只魔法狗（紫色，远程发射星星）
        function spawnMagicDog() {
            const fromLeft = Math.random() < 0.5;
            const m = {
                x: fromLeft ? -MAGIC_WIDTH : canvas.width + MAGIC_WIDTH,
                y: GROUND_Y,
                hp: Math.ceil(MAGIC_MAX_HP * difficultyMultiplier),
                maxHp: Math.ceil(MAGIC_MAX_HP * difficultyMultiplier),
                direction: fromLeft ? 1 : -1,
                hitFlash: 0,
                isBiting: false,
                biteTimer: 0,
                biteCooldown: 0,
                knockbackVx: 0,
                isMagic: true,
                chargeTimer: 0,        // 凝聚计时
                shootCooldown: 0,      // 射击冷却
            };
            dogs.push(m);
        }
        // 生成一只沙狗（第二章，生命10 攻击3）
        function spawnSandDog() {
            const fromLeft = Math.random() < 0.5;
            const s = {
                x: fromLeft ? -SAND_WIDTH : canvas.width + SAND_WIDTH,
                y: GROUND_Y,
                hp: Math.ceil(SAND_MAX_HP * difficultyMultiplier),
                maxHp: Math.ceil(SAND_MAX_HP * difficultyMultiplier),
                direction: fromLeft ? 1 : -1,
                hitFlash: 0,
                isBiting: false,
                biteTimer: 0,
                biteCooldown: 0,
                knockbackVx: 0,
                isSand: true,              // 标记沙狗
            };
            dogs.push(s);
        }
        //生成boss
        function spawnBoss() {
            boss = {
                x: canvas.width / 2,
                y: 140,                 // 空中
                baseY: 140,
                hp: BOSS_MAX_HP,
                maxHp: BOSS_MAX_HP,
                state: 'hover',         // hover | pounce | retreat
                stateTimer: 0,
                direction: 1,
                hitFlash: 0,
                pounceCooldown: 180,
                hitFlash: 0,
                pounceCooldown: 180,
            };
            bossRainTimer = 0;
            bossRainBullets = [];
        }
        function removeBoss() {
            boss = null;
            bossRainBullets = [];
        }
         // ---------- 升级卡牌定义 ----------
        const CARD_POOL = [
            {
                id: 'attackSpeed',
                name: '攻速提升',
                desc: '攻击冷却减少 20%',
                color: '#ff9f43',
                apply: () => {
                    attackState.attackCooldownMax = Math.max(6, Math.floor(attackState.attackCooldownMax * 0.8));
                },
            },
            {
                id: 'maxHp',
                name: '生命上限',
                desc: '生命上限 +3，并回复 3 点生命',
                color: '#4caf50',
                apply: () => {
                    player.maxHp += 3;
                    player.hp = Math.min(player.maxHp, player.hp + 3);
                },
            },
            {
                id: 'heal',
                name: '生命恢复',
                desc: '立即回复 5 点生命',
                color: '#e91e63',
                apply: () => {
                    player.hp = Math.min(player.maxHp, player.hp + 5);
                },
            },
            {
                id: 'attackPower',
                name: '攻击强化',
                desc: '攻击伤害 ×1.1',
                color: '#e74c3c',
                apply: () => {
                    attackDamageMultiplier *= 1.1;
                },
            },
            {
                id: 'expBoost',
                name: '经验加成',
                desc: '经验获取 ×1.5',
                color: '#9b59b6',
                apply: () => {
                    expMultiplier *= 1.5;
                },
            },
            {
                id: 'regen',
                name: '自然回血',
                desc: '回血间隔 10/层数 秒（可叠加）',
                color: '#27ae60',
                apply: () => {
                    regenStacks += 1;
                },
            },
        ];

        // 从卡池中随机抽 3 张（允许重复，肉鸽常见；如需不重复可加去重逻辑）
        function drawThreeCards() {
            const cards = [];
            for (let i = 0; i < 3; i++) {
                const idx = Math.floor(Math.random() * CARD_POOL.length);
                cards.push(CARD_POOL[idx]);
            }
            return cards;
        }

        // 卡牌矩形区域（用于点击检测与绘制）
        const CARD_W = 150;
        const CARD_H = 190;
        const CARD_GAP = 30;
        function getCardRects() {
            const totalW = CARD_W * 3 + CARD_GAP * 2;
            const startX = (canvas.width - totalW) / 2;
            const y = (canvas.height - CARD_H) / 2;
            return [0, 1, 2].map(i => ({
                x: startX + i * (CARD_W + CARD_GAP),
                y,
                w: CARD_W,
                h: CARD_H,
            }));
        }

        // 打开选牌界面
        function openCardSelection() {
            cardSelection = drawThreeCards();
            cardHoverIndex = -1;
        }

        // 应用卡牌效果并关闭选牌界面
        function applyCardAndClose(index) {
            if (!cardSelection) return;
            const card = cardSelection[index];
            if (!card) return;
            card.apply();
            cardSelection = null;
            cardHoverIndex = -1;
            // 如果还有排队升级，继续开下一轮
            if (pendingLevelUps > 0) {
                pendingLevelUps--;
                openCardSelection();
            }
        }

        // ---------- 重置角色状态 ----------
        function resetPlayer() {
            player.x = 400;
            player.y = GROUND_Y;
            player.vy = 0;
            player.isOnGround = true;
        }
        function resetFullGame() {
            resetPlayer();
            dogs = [];
            dogSpawnTimer = 0;
            attackState.isAttacking = false;
            attackState.attackTimer = 0;
            attackState.attackCooldown = 0;
            attackState.attackCooldownMax = 25;
            attackState.hitEnemies.clear();
            weapon.mode = 'idle';
            weapon.angle = 0;
            player.hp = player.maxHp;
            player.facing = 1;
            score = 0;
            killCount = 0;
            gameOver = false;
            gameOverTimer = 0;
            exp = 0;
            expToNext = 30;
            level = 1;
            expBarMax = expToNext;
            cardSelection = null;
            cardHoverIndex = -1;
            pendingLevelUps = 0;
            isPaused = false;
            wolfSpawnTimer = 0;
            difficultyMultiplier = 1;
            nextDifficultyKill = DIFFICULTY_STEP;
            attackDamageMultiplier = 1;
            expMultiplier = 1;
            regenStacks = 0;
            regenTimer = 0;
            document.getElementById('pauseOverlay').classList.add('hidden');
            // 新增：重置魔法狗、关卡目标、子弹与成就相关
            magicSpawnTimer = 0;
            magicSpawnUnlocked = false;
            level2Cleared = false;
            level3Cleared = false;
            wolfKillCount = 0;
            magicKillCount = 0;
            enemyBullets = [];
            rageTimer = 0;
            removeBoss();
            level4BossSpawned = false;
            if (document.getElementById('bagOverlay')) {
                document.getElementById('bagOverlay').classList.add('hidden');
            }
            sandSpawnTimer = 0;
            level5Cleared = false;
            sandKillCount = 0;
        }

        // 更新换肤按钮旁的名称文字
        const SKIN_NAMES = ['默认', '蓝衣', '绿衣', '紫衣'];
        function updateSkinName() {
            const el = document.getElementById('skinName');
            if (el) el.textContent = SKIN_NAMES[skinIndex] || '配色';
        }

        // ---------- 键盘事件 ----------
        function handleKeyDown(e) {
            const key = e.key;
            // 阻止空格滚动页面 / 方向键滚动
            if (key === ' ' || key === 'Space' || key === 'ArrowLeft' || key === 'ArrowRight') {
                e.preventDefault();
            }

            if (key === 'ArrowLeft' || key === 'a' || key === 'A') {
                keys.ArrowLeft = true;
            } else if (key === 'ArrowRight' || key === 'd' || key === 'D') {
                keys.ArrowRight = true;
            } else if (key === ' ' || key === 'Space') {
                keys.Space = true;
            } else if (key === 'j' || key === 'J') {
                keys.KeyJ = true;
            }
        }

        function handleKeyUp(e) {
            const key = e.key;
            if (key === ' ' || key === 'Space' || key === 'ArrowLeft' || key === 'ArrowRight') {
                e.preventDefault();
            }

            if (key === 'ArrowLeft' || key === 'a' || key === 'A') {
                keys.ArrowLeft = false;
            } else if (key === 'ArrowRight' || key === 'd' || key === 'D') {
                keys.ArrowRight = false;
            } else if (key === ' ' || key === 'Space') {
                keys.Space = false;
            } else if (key === 'j' || key === 'J') {
                keys.KeyJ = false;
            }
        }

        // 窗口失去焦点时重置按键状态 (避免卡方向)
        function resetKeys() {
            keys.ArrowLeft = false;
            keys.ArrowRight = false;
            keys.Space = false;
            keys.KeyJ = false;
        }

        // ---------- 更新逻辑 ----------
        function update() {
            // --- 水平移动 ---
            if (keys.ArrowLeft) {
                player.x -= MOVE_SPEED;
            }
            if (keys.ArrowRight) {
                player.x += MOVE_SPEED;
            }

            // 边界限制 (不让角色跑出画布)
            const halfWidth = CHAR_WIDTH / 2;
            // 左边界: 脚底中心x - 半宽 >= 0  => x >= halfWidth
            if (player.x < halfWidth) {
                player.x = halfWidth;
            }
            // 右边界: 脚底中心x + 半宽 <= canvas.width => x <= canvas.width - halfWidth
            if (player.x > canvas.width - halfWidth) {
                player.x = canvas.width - halfWidth;
            }

            // --- 跳跃与重力 ---
            // 如果在地面上且按下空格，起跳
            if (player.isOnGround && keys.Space) {
                player.vy = JUMP_FORCE;
                player.isOnGround = false;
            }

            // 应用重力，然后检查地面碰撞
            player.vy += GRAVITY;

            // 更新垂直位置
            player.y += player.vy;

            // 地面碰撞检测
            if (player.y >= GROUND_Y) {
                player.y = GROUND_Y;
                player.vy = 0;
                player.isOnGround = true;
            } else {
                player.isOnGround = false;
            }
        }
        const updateGame = function() {
            // 记录当前空格状态，用于边沿检测
            const spacePressed = keys.Space;
            // ---------- 菜单/未开始游戏时暂停 ----------
            if (!gameStarted) {
                return;
            }
            // ---------- 暂停状态暂停 ----------
            if (isPaused) {
                return;
            }

            // ---------- 选牌界面打开时：暂停游戏逻辑 ----------
            if (cardSelection) {
                return;
            }

            // ---------- 游戏结束状态：只推进倒地动画，不再处理输入 ----------
            if (gameOver) {
                if (gameOverTimer < GAME_OVER_DURATION) gameOverTimer++;
                // 敌人停止移动（可选：让狗原地不动）
                return;
            }

            // ---------- 主角死亡检测 ----------
            if (player.hp <= 0) {
                gameOver = true;
                gameOverTimer = 0;
                attackState.isAttacking = false;
                attackState.attackTimer = 0;
                attackState.attackCooldown = 0;
                attackState.hitEnemies.clear();
                weapon.mode = 'idle';
                weapon.angle = 0;
                return;
            }

            // --- 水平移动 ---
            if (keys.ArrowLeft) {
                player.x -= MOVE_SPEED;
                player.facing = -1;         // 新增：朝左
            }
            if (keys.ArrowRight) {
                player.x += MOVE_SPEED;
                player.facing = 1;          // 新增：朝右
            }

            // 边界限制
            const halfWidth = CHAR_WIDTH / 2;
            if (player.x < halfWidth) player.x = halfWidth;
            if (player.x > canvas.width - halfWidth) player.x = canvas.width - halfWidth;

            // --- 跳跃: 仅在按下空格的那一刻且在地面上才触发 ---
            if (spacePressed && !spaceWasPressed && player.isOnGround) {
                player.vy = JUMP_FORCE;
                player.isOnGround = false;
            }

            // 重力
            player.vy += GRAVITY;

            // 更新垂直位置
            player.y += player.vy;

            // 地面碰撞
            if (player.y >= GROUND_Y) {
                player.y = GROUND_Y;
                player.vy = 0;
                player.isOnGround = true;
            } else {
                player.isOnGround = false;
            }
            // ---------- 攻击输入（边沿触发 + 冷却） ----------
            if (keys.KeyJ && !attackState.isAttacking && attackState.attackCooldown <= 0) {
                attackState.isAttacking = true;
                attackState.attackTimer = 0;
                attackState.hitEnemies.clear();
                attackState.hitboxActive = false;
                weapon.mode = 'attack';
            }
            // 攻击冷却递减
            if (attackState.attackCooldown > 0) attackState.attackCooldown--;

            // 攻击动画推进
            if (attackState.isAttacking) {
                attackState.attackTimer++;
                const progress = attackState.attackTimer / attackState.attackDuration;
                // 木棍挥动角度：从 -60° 到 120°（半圆形前方）
                weapon.angle = -Math.PI / 3 + progress * (Math.PI * 1.0);
                // 命中判定窗口：动画前 60% 时间内有效
                attackState.hitboxActive = (progress > 0.1 && progress < 0.7);

                if (attackState.attackTimer >= attackState.attackDuration) {
                    attackState.isAttacking = false;
                    attackState.attackCooldown = attackState.attackCooldownMax;
                    weapon.mode = 'idle';
                    weapon.angle = 0;
                }
            }

            // ---------- 攻击命中判定（前方半圆范围） ----------
            if (attackState.isAttacking && attackState.hitboxActive) {
                const attackCenterX = player.x;
                const attackCenterY = player.y - 40;
                const wp = getWeapon();
                const attackRadius = wp.range;
                const attackHalfAngle = Math.PI / 3;

                for (const dog of dogs) {
                    const dogH = dog.isWolf ? WOLF_HEIGHT : DOG_HEIGHT;
                    if (attackState.hitEnemies.has(dog)) continue;
                    const dogCenterX = dog.x;
                    const dogCenterY = dog.y - dogH / 2;

                    const dx = dogCenterX - attackCenterX;
                    const dy = dogCenterY - attackCenterY;
                    const dist = Math.hypot(dx, dy);
                    if (dist > attackRadius) continue;

                    const angle = Math.atan2(dy, dx);
                    const facingAngle = player.facing === 1 ? 0 : Math.PI;
                    let diff = angle - facingAngle;
                    while (diff > Math.PI) diff -= Math.PI * 2;
                    while (diff < -Math.PI) diff += Math.PI * 2;
                    if (Math.abs(diff) > attackHalfAngle) continue;

                    // 命中：扣血、闪白
                    dog.hp -= getAttackDamage();
                    dog.hitFlash = 12;

                    if (dog.isBiting) {
                        dog.isBiting = false;
                        dog.biteTimer = 0;
                        dog.biteCooldown = 30;
                    }

                    const knockDir = dx >= 0 ? 1 : -1;
                    dog.knockbackVx = knockDir * 6;

                    attackState.hitEnemies.add(dog);
                }
            }
            // ---------- 野狗生成与更新 ----------
            // ---------- 敌人生成（按模式区分） ----------
            if (gameMode === 'level1') {
                dogSpawnTimer++;
                if (dogSpawnTimer >= DOG_SPAWN_INTERVAL) {
                    dogSpawnTimer = 0;
                    spawnDog();
                }
            } else if (gameMode === 'level2') {
                // 关卡二：普通狗 + 银狼，银狼为主
                dogSpawnTimer++;
                if (dogSpawnTimer >= DOG_SPAWN_INTERVAL) {
                    dogSpawnTimer = 0;
                    if (Math.random() < 0.35) spawnDog();
                    else spawnWolf();
                }
            } else if (gameMode === 'level3') {
                // 关卡三：普通狗 + 魔法狗，魔法狗为主
                dogSpawnTimer++;
                if (dogSpawnTimer >= DOG_SPAWN_INTERVAL) {
                    dogSpawnTimer = 0;
                    if (Math.random() < 0.35) spawnDog();
                    else spawnMagicDog();
                }
            } else if (gameMode === 'level4') {
                // 关卡四：源源不断的狼狗，击杀 100 只银狼时出现飞天狼王
                dogSpawnTimer++;
                if (dogSpawnTimer >= DOG_SPAWN_INTERVAL) {
                    dogSpawnTimer = 0;
                    if (Math.random() < 0.35) spawnDog();
                    else spawnWolf();
                }
                // 击杀 100 只银狼时召唤狼王（仅一次）
                if (!boss && wolfKillCount >= 100 && !level4BossSpawned) {
                    level4BossSpawned = true;
                    spawnBoss();
                }
            } else if (gameMode === 'level5') {
                // 第二章第一关：只刷沙狗
                dogSpawnTimer++;
                if (dogSpawnTimer >= SAND_SPAWN_INTERVAL) {
                    dogSpawnTimer = 0;
                    spawnSandDog();
                }
            }
            else if (gameMode === 'endless') {
                // 无尽：普通狗持续生成
                dogSpawnTimer++;
                if (dogSpawnTimer >= DOG_SPAWN_INTERVAL) {
                    dogSpawnTimer = 0;
                    spawnDog();
                }
                // 30 杀后解锁银狼，独立频率
                if (killCount >= 30) {
                    wolfSpawnTimer++;
                    if (wolfSpawnTimer >= WOLF_SPAWN_INTERVAL) {
                        wolfSpawnTimer = 0;
                        if (Math.random() < WOLF_SPAWN_CHANCE) spawnWolf();
                    }
                }
                // 60 杀后解锁魔法狗，独立频率
                if (killCount >= 60) {
                    magicSpawnTimer++;
                    if (magicSpawnTimer >= MAGIC_SPAWN_INTERVAL) {
                        magicSpawnTimer = 0;
                        if (Math.random() < 0.4) spawnMagicDog();
                    }
                }
                // 无尽：100 杀出现 Boss，之后每 100 杀刷一个
                if (killCount >= 100 && !boss && (killCount - 100) % 100 === 0) {
                    spawnBoss();
                }
            }

            for (let i = dogs.length - 1; i >= 0; i--) {
                const dog = dogs[i];
                
                // 新增：击退速度衰减并应用
                if (Math.abs(dog.knockbackVx) > 0.1) {
                    dog.x += dog.knockbackVx;
                    dog.knockbackVx *= 0.85;      // 每帧衰减
                } else {
                    dog.knockbackVx = 0;
                }

                // 新增：撕咬冷却递减
                if (dog.biteCooldown > 0) dog.biteCooldown--;

                // 新增：与主角的距离判定（撕咬逻辑）
                const dxToPlayer = player.x - dog.x;
                const distToPlayer = Math.abs(dxToPlayer);
                const dogW = dog.isWolf ? WOLF_WIDTH : (dog.isMagic ? MAGIC_WIDTH : (dog.isSand ? SAND_WIDTH : DOG_WIDTH));
                const dogH = dog.isWolf ? WOLF_HEIGHT : (dog.isMagic ? MAGIC_HEIGHT : (dog.isSand ? SAND_HEIGHT : DOG_HEIGHT));
                const dogSpeed = dog.isWolf ? WOLF_SPEED : (dog.isMagic ? MAGIC_SPEED : (dog.isSand ? SAND_SPEED : DOG_SPEED));
                const biteDmg = dog.isWolf ? WOLF_BITE_DAMAGE : (dog.isSand ? SAND_BITE_DAMAGE : 1);
                const biteRange = dog.isWolf ? 60 : (dog.isSand ? 52 : 48);

                // ---------- 魔法狗：远程射击 ----------
                if (dog.isMagic) {
                    if (dog.shootCooldown > 0) dog.shootCooldown--;
                    const dxToPlayer = player.x - dog.x;
                    const dist = Math.abs(dxToPlayer);
                    dog.direction = dxToPlayer >= 0 ? 1 : -1;

                    if (dist < MAGIC_SHOOT_RANGE && dist > 80 && dog.hp > 0) {
                        // 停住并凝聚
                        dog.chargeTimer++;
                        if (dog.chargeTimer >= MAGIC_CHARGE_FRAMES && dog.shootCooldown <= 0) {
                            dog.chargeTimer = 0;
                            dog.shootCooldown = MAGIC_SHOOT_COOLDOWN;
                            // 发射星星弹（朝主角方向，带一点上抛角度）
                            const bulletX = dog.x + dog.direction * 20;
                            const bulletY = dog.y - dogH * 0.6;
                            const targetX = player.x;
                            const targetY = player.y - 36;
                            const dx = targetX - bulletX;
                            const dy = targetY - bulletY;
                            const len = Math.hypot(dx, dy) || 1;
                            enemyBullets.push({
                                x: bulletX,
                                y: bulletY,
                                vx: (dx / len) * BULLET_SPEED,
                                vy: (dy / len) * BULLET_SPEED - 1.2, // 略微上抛，可跳跃躲
                                radius: BULLET_RADIUS,
                                starPhase: 0,
                            });
                        }
                    } else {
                        // 未到射击距离：正常移动
                        if (dog.shootCooldown <= 0) dog.chargeTimer = 0;
                        dog.x += dog.direction * dogSpeed;
                    }
                    // 魔法狗不近战撕咬，跳过下面的撕咬逻辑
                    if (dog.hitFlash > 0) dog.hitFlash--;
                    if (dog.x < -dogW * 2 || dog.x > canvas.width + dogW * 2) {
                        dogs.splice(i, 1);
                        continue;
                    }
                    if (dog.hp <= 0) {
                        // 死亡计分（魔法狗 15 分）
                        score += 15;
                        killCount += 1;
                        magicKillCount += 1;
                        exp += 15 * expMultiplier;
                        coins += 15 + Math.floor(Math.random() * 6); // 15~20 币
                        checkLevelClearAndAchievements();
                        handleLevelUpQueue();
                        dogs.splice(i, 1);
                    }
                    continue;
                }
                if (distToPlayer < biteRange && dog.hp > 0) {
                    // 靠近后停下并撕咬
                    dog.isBiting = true;
                    // 面向主角
                    dog.direction = dxToPlayer >= 0 ? 1 : -1;
                    // 撕咬计时与扣血（每 40 帧咬一口，扣 1 点）
                    dog.biteTimer++;
                    if (dog.biteCooldown <= 0 && dog.biteTimer >= 40) {
                        dog.biteTimer = 0;
                        dog.biteCooldown = 40;
                        applyPlayerDamage(biteDmg); // 主角扣血
                    }
                } else {
                    // 未进入撕咬范围：正常移动
                    dog.isBiting = false;
                    dog.biteTimer = 0;
                    dog.x += dog.direction * dogSpeed;
                }

                // 受击闪白递减
                if (dog.hitFlash > 0) dog.hitFlash--;

                // 边界移除
                if (dog.x < -dogW * 2 || dog.x > canvas.width + dogW * 2) {
                    dogs.splice(i, 1);
                    continue;
                }
                //死亡移除
                if (dog.hp <= 0) {
                    if (dog.isWolf) {
                        score += 25;
                        killCount += 1;
                        wolfKillCount += 1;
                        exp += 25 * expMultiplier;
                        coins += 10 + Math.floor(Math.random() * 6); // 10~15 币
                    } else if (dog.isSand) {
                        score += 30;
                        killCount += 1;
                        sandKillCount += 1;
                        exp += 30 * expMultiplier;
                        coins += 20 + Math.floor(Math.random() * 11); // 20~30 币
                    } else {
                        score += 10;
                        killCount += 1;
                        exp += 10 * expMultiplier;
                        coins += 3 + Math.floor(Math.random() * 3); // 3~5 币
                    }
                    // 无尽难度成长
                    if (gameMode === 'endless' && killCount >= nextDifficultyKill) {
                        nextDifficultyKill += DIFFICULTY_STEP;
                        difficultyMultiplier *= 1.2;
                    }
                    checkLevelClearAndAchievements();
                    handleLevelUpQueue();
                    dogs.splice(i, 1);
                    continue;
                }
            }
            // ---------- Boss 更新 ----------
            if (boss) {
                boss.stateTimer++;
                // 悬空漂浮
                if (boss.state === 'hover') {
                    boss.y = boss.baseY + Math.sin(boss.stateTimer * 0.05) * 12;
                }

                // 落雨（降魔法）冷却递减
                if (boss.rainCooldown > 0) boss.rainCooldown--;

                // 悬空时，每满冷却就降一轮魔法；满 3 次后转为扑击
                if (boss.state === 'hover') {
                    if (boss.rainCooldown <= 0 && boss.rainCount < 3) {
                        // 降一轮魔法
                        for (let k = 0; k < 6; k++) {
                            bossRainBullets.push({
                                x: 60 + Math.random() * (canvas.width - 120),
                                y: 0,
                                vy: 4.5,
                                radius: 10,
                            });
                        }
                        boss.rainCount++;
                        boss.rainCooldown = 90;   // 每轮降魔法间隔 1.5s
                    }
                    // 3 次降魔法完成 → 准备扑击
                    if (boss.rainCount >= 3) {
                        boss.state = 'pounce';
                        boss.stateTimer = 0;
                        boss.direction = player.x >= boss.x ? 1 : -1;
                    }
                } else if (boss.state === 'pounce') {
                    const targetY = GROUND_Y - BOSS_HEIGHT / 2;
                    boss.y += (targetY - boss.y) * 0.12;
                    boss.x += (player.x - boss.x) * 0.06;
                    if (boss.stateTimer > 40) {
                        if (Math.abs(player.x - boss.x) < 70) applyPlayerDamage(BOSS_POUNCE_DAMAGE);
                        boss.state = 'retreat';
                        boss.stateTimer = 0;
                    }
                } else if (boss.state === 'retreat') {
                    boss.y += (boss.baseY - boss.y) * 0.1;
                    if (boss.stateTimer > 30) {
                        boss.state = 'hover';
                        boss.stateTimer = 0;
                        boss.pounceCooldown = 180;
                        boss.rainCount = 0;        // 新一轮重新计数
                        boss.rainCooldown = 90;
                    }
                }

                // 被主角攻击
                if (attackState.isAttacking && attackState.hitboxActive) {
                    const dx = boss.x - player.x;
                    const dy = (boss.y) - (player.y - 40);
                    if (Math.hypot(dx, dy) < getWeapon().range + 30 && !attackState.hitEnemies.has(boss)) {
                        const facingAngle = player.facing === 1 ? 0 : Math.PI;
                        let diff = Math.atan2(dy, dx) - facingAngle;
                        while (diff > Math.PI) diff -= Math.PI * 2;
                        while (diff < -Math.PI) diff += Math.PI * 2;
                        if (Math.abs(diff) <= Math.PI / 3) {
                            boss.hp -= getAttackDamage();
                            boss.hitFlash = 12;
                            attackState.hitEnemies.add(boss);
                        }
                    }
                }
                if (boss.hitFlash > 0) boss.hitFlash--;

                // Boss 死亡
                if (boss.hp <= 0) {
                    score += 200;
                    coins += 100;
                    if (gameMode === 'level4') {
                        gameOver = true;
                        gameOverTimer = 0;
                    }
                    removeBoss();
                }
            }

            // ---------- Boss 落雨子弹更新 ----------
            for (let i = bossRainBullets.length - 1; i >= 0; i--) {
                const rb = bossRainBullets[i];
                rb.y += rb.vy;
                const dx = rb.x - player.x;
                const dy = rb.y - (player.y - 30);
                if (Math.hypot(dx, dy) < rb.radius + 16) {
                    applyPlayerDamage(BOSS_RAIN_DAMAGE);
                    bossRainBullets.splice(i, 1);
                    continue;
                }
                if (rb.y > canvas.height + 20) bossRainBullets.splice(i, 1);
            }
            // ---------- 敌人子弹更新 ----------
            for (let i = enemyBullets.length - 1; i >= 0; i--) {
                const b = enemyBullets[i];
                b.x += b.vx;
                b.y += b.vy;
                b.vy += 0.08;   // 轻微重力，弧线飞行
                b.starPhase += 0.25;

                // 命中主角（主角在跳跃时 y 变小，可躲过）
                const dx = b.x - player.x;
                const dy = b.y - (player.y - 36);
                if (Math.hypot(dx, dy) < b.radius + 16) {
                    applyPlayerDamage(1);   // 星星弹伤害 1
                    enemyBullets.splice(i, 1);
                    continue;
                }

                // 出界移除
                if (b.x < -40 || b.x > canvas.width + 40 || b.y > canvas.height + 40) {
                    enemyBullets.splice(i, 1);
                }
            }

            // ---------- 狂暴药水计时 ----------
            if (rageTimer > 0) rageTimer--;

            // ---------- 自然回血（每 10 秒 +1 * 层数） ----------
            // ---------- 自然回血：间隔 = 600 / regenStacks 帧（10/n 秒，n=层数），每触发回 1 血 ----------
            if (regenStacks > 0 && player.hp < player.maxHp) {
                regenTimer++;
                const currentInterval = Math.max(30, Math.floor(600 / regenStacks));
                if (regenTimer >= currentInterval) {
                    regenTimer = 0;
                    player.hp = Math.min(player.maxHp, player.hp + 1);
                }
            }
            spaceWasPressed = spacePressed;
        }
         // 关卡过关判定（在击杀处调用）
        function checkLevelClearAndAchievements() {
            // 关卡一
            if (gameMode === 'level1' && !level1Cleared && killCount >= LEVEL1_KILL_TARGET) {
                level1Cleared = true;
                gameOver = true;
                gameOverTimer = 0;
                attackState.isAttacking = false;
                weapon.mode = 'idle';
                unlockAchievement('level1Clear');
            }
            // 关卡二：击杀银狼 100
            if (gameMode === 'level2' && !level2Cleared && wolfKillCount >= LEVEL2_KILL_TARGET) {
                level2Cleared = true;
                gameOver = true;
                gameOverTimer = 0;
                attackState.isAttacking = false;
                weapon.mode = 'idle';
                unlockAchievement('level2Clear');
            }
            // 关卡三：击杀魔法狗 100
            if (gameMode === 'level3' && !level3Cleared && magicKillCount >= LEVEL3_KILL_TARGET) {
                level3Cleared = true;
                gameOver = true;
                gameOverTimer = 0;
                attackState.isAttacking = false;
                weapon.mode = 'idle';
                unlockAchievement('level3Clear');
            }
            // 关卡五（第二章第一关）：击杀沙狗 100
            if (gameMode === 'level5' && !level5Cleared && sandKillCount >= LEVEL5_KILL_TARGET) {
                level5Cleared = true;
                gameOver = true;
                gameOverTimer = 0;
                attackState.isAttacking = false;
                weapon.mode = 'idle';
            }
            // 成就检查
            if (killCount === 1) unlockAchievement('firstBlood');
            if (killCount >= 50) unlockAchievement('kill50');
            if (killCount >= 100) unlockAchievement('kill100');
            if (wolfKillCount >= 10) unlockAchievement('wolfSlayer');
            if (magicKillCount >= 10) unlockAchievement('mageHunter');
            if (gameMode === 'endless' && score >= 500) unlockAchievement('endless500');
            if (level >= 10) unlockAchievement('level10');
        }

        // 升级队列处理（原逻辑提取）
        function handleLevelUpQueue() {
            while (exp >= expToNext) {
                exp -= expToNext;
                level++;
                expToNext = Math.floor(expToNext * 1.3);
                expBarMax = expToNext;
                pendingLevelUps++;
            }
            if (pendingLevelUps > 0 && !cardSelection) {
                pendingLevelUps--;
                openCardSelection();
            }
        }