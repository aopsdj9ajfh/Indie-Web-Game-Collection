function unlockAchievement(id) {
            if (!unlockedAchievements.has(id)) {
                unlockedAchievements.add(id);
                renderAchievements();
            }
        }

        function renderAchievements() {
            const list = document.getElementById('achieveList');
            if (!list) return;
            list.innerHTML = ACHIEVEMENTS.map(a => {
                const got = unlockedAchievements.has(a.id);
                return `<div class="achieve-item ${got ? '' : 'locked'}">
                    <div><div class="ach-name">${got ? '✅ ' : '🔒 '}${a.name}</div>
                    <div class="ach-desc">${a.desc}</div></div>
                    <div>${got ? '已解锁' : '未解锁'}</div>
                </div>`;
            }).join('');
        }
        // ---------- 背包 / 装备 / 商城 ----------
        function refreshBagUI() {
            const setText = (id, txt) => {
                const el = document.getElementById(id);
                if (el) el.textContent = txt;
            };
            setText('coinsDisplay', coins);
            setText('weaponName', getWeapon().name);
            setText('armorName', getArmor().name);
            setText('healCount', '×' + healPotions);
            setText('rageCount', '×' + ragePotions);
            drawBagPreview();
        }

        // 角色预览（带装备外观）
        function drawBagPreview() {
            const c = document.getElementById('bagPreview');
            if (!c) return;
            const pctx = c.getContext('2d');
            pctx.clearRect(0, 0, c.width, c.height);
            const scheme = SKIN_SCHEMES[skinIndex];
            const armor = getArmor();
            const wp = getWeapon();
            const cx = c.width / 2;
            const footY = c.height - 30;
            const scale = 1.9;
            pctx.save();
            pctx.translate(cx, footY);
            pctx.scale(scale, scale);
            // 腿
            pctx.fillStyle = scheme.pants;
            pctx.beginPath(); pctx.roundRect(-13, -20, 10, 20, 4); pctx.fill();
            pctx.beginPath(); pctx.roundRect(3, -20, 10, 20, 4); pctx.fill();
            // 鞋
            pctx.fillStyle = '#3d2b1f';
            pctx.beginPath(); pctx.roundRect(-15, -5, 14, 6, 3); pctx.fill();
            pctx.beginPath(); pctx.roundRect(1, -5, 14, 6, 3); pctx.fill();
            // 身体（盔甲覆盖）
            pctx.fillStyle = scheme.shirt;
            pctx.beginPath(); pctx.roundRect(-16, -50, 32, 30, 8); pctx.fill();
            if (armor.color) {
                pctx.fillStyle = armor.color;
                pctx.beginPath(); pctx.roundRect(-16, -50, 32, 30, 8); pctx.fill();
                pctx.fillStyle = 'rgba(255,255,255,0.25)';
                pctx.beginPath(); pctx.roundRect(-10, -46, 20, 8, 4); pctx.fill();
            }
            // 手臂
            pctx.fillStyle = armor.color || scheme.shirt;
            pctx.beginPath(); pctx.roundRect(-24, -44, 10, 16, 6); pctx.fill();
            pctx.beginPath(); pctx.roundRect(14, -44, 10, 16, 6); pctx.fill();
            // 手
            pctx.fillStyle = scheme.skin;
            pctx.beginPath(); pctx.arc(-21, -26, 6, 0, Math.PI * 2); pctx.fill();
            pctx.beginPath(); pctx.arc(19, -26, 6, 0, Math.PI * 2); pctx.fill();
            // 头
            pctx.fillStyle = scheme.skin;
            pctx.beginPath(); pctx.ellipse(0, -61, 18, 20, 0, 0, Math.PI * 2); pctx.fill();
            // 头发
            pctx.fillStyle = '#4a2e1e';
            pctx.beginPath(); pctx.ellipse(-8, -64, 8, 6, 0.2, 0, Math.PI * 2); pctx.fill();
            pctx.beginPath(); pctx.ellipse(8, -64, 8, 6, -0.2, 0, Math.PI * 2); pctx.fill();
            // 眼睛
            pctx.fillStyle = '#2c1e0e';
            pctx.beginPath(); pctx.arc(-8, -63, 3.5, 0, Math.PI * 2); pctx.fill();
            pctx.beginPath(); pctx.arc(8, -63, 3.5, 0, Math.PI * 2); pctx.fill();
            // 武器（右侧）
            pctx.save();
            pctx.translate(19, -26);
            pctx.rotate(-Math.PI / 6);
            pctx.fillStyle = wp.color;
            pctx.beginPath(); pctx.roundRect(0, -wp.width / 2, wp.length, wp.width, 3); pctx.fill();
            pctx.restore();
            pctx.restore();
        }

        // 购买
        function buyItem(type) {
            const prices = {
                heal: 50, rage: 50,
                iron: 200, silver: 500, god: 1000,
                woodArmor: 80, ironArmor: 250, goldArmor: 600,
            };
            const price = prices[type];
            if (coins < price) return false;
            if (type === 'heal') { healPotions++; }
            else if (type === 'rage') { ragePotions++; }
            else if (type === 'iron') { if (!ownedWeapons.includes('iron')) ownedWeapons.push('iron'); }
            else if (type === 'silver') { if (!ownedWeapons.includes('silver')) ownedWeapons.push('silver'); }
            else if (type === 'god') { if (!ownedWeapons.includes('god')) ownedWeapons.push('god'); }
            else if (type === 'woodArmor') { if (!ownedArmors.includes('wood')) ownedArmors.push('wood'); }
            else if (type === 'ironArmor') { if (!ownedArmors.includes('iron')) ownedArmors.push('iron'); }
            else if (type === 'goldArmor') { if (!ownedArmors.includes('gold')) ownedArmors.push('gold'); }
            coins -= price;
            refreshBagUI();
            return true;
        }

        // 循环切换已拥有装备
        function cycleEquipped(list, current, setter) {
            const idx = list.indexOf(current);
            const next = list[(idx + 1) % list.length];
            setter(next);
            refreshBagUI();
        }

        // ---------- 游戏循环 ----------
        function gameLoop() {
            updateGame();
            draw();
            requestAnimationFrame(gameLoop);
        }

        // ---------- 初始化事件绑定 ----------
        window.addEventListener('keydown', handleKeyDown);
        window.addEventListener('keyup', handleKeyUp);
        window.addEventListener('blur', resetKeys); // 防止切出页面按键卡住
        // ---------- 开始界面 / 关卡选择界面 ----------
        const startOverlay = document.getElementById('startOverlay');
        const levelOverlay = document.getElementById('levelOverlay');

        function showStartOverlay() {
            startOverlay.classList.remove('hidden');
            levelOverlay.classList.add('hidden');
            gameMode = 'menu';
            gameStarted = false;
        }
        function showLevelOverlay() {
            startOverlay.classList.add('hidden');
            levelOverlay.classList.remove('hidden');
            refreshChapterUI();   
        }
        function hideOverlays() {
            startOverlay.classList.add('hidden');
            levelOverlay.classList.add('hidden');
            gameStarted = true;
        }

        // 开始游戏 → 显示关卡选择
         // 主菜单四个入口
        document.getElementById('levelModeBtn').addEventListener('click', () => {
            showLevelOverlay();
        });
        document.getElementById('endlessBtn').addEventListener('click', () => {
            gameMode = 'endless';
            resetFullGame();
            hideOverlays();
        });
        document.getElementById('achievementBtn').addEventListener('click', () => {
            renderAchievements();
            document.getElementById('achievementOverlay').classList.remove('hidden');
        });
        document.getElementById('helpBtn').addEventListener('click', () => {
            document.getElementById('helpOverlay').classList.remove('hidden');
        });
        document.getElementById('achieveBackBtn').addEventListener('click', () => {
            document.getElementById('achievementOverlay').classList.add('hidden');
        });
        document.getElementById('helpBackBtn').addEventListener('click', () => {
            document.getElementById('helpOverlay').classList.add('hidden');
        });

        // 关卡进入
        document.getElementById('enterLevel1Btn').addEventListener('click', () => {
            gameMode = 'level1';
            level1Cleared = false;
            resetFullGame();
            hideOverlays();
        });
        document.getElementById('enterLevel2Btn').addEventListener('click', () => {
            gameMode = 'level2';
            level2Cleared = false;
            resetFullGame();
            hideOverlays();
        });
        document.getElementById('enterLevel3Btn').addEventListener('click', () => {
            gameMode = 'level3';
            level3Cleared = false;
            resetFullGame();
            hideOverlays();
        });

        document.getElementById('enterLevel4Btn').addEventListener('click', () => {
            gameMode = 'level4';
            resetFullGame();
            hideOverlays();
        });

        // 章节切换
        const prevChapterBtn = document.getElementById('prevChapterBtn');
        const nextChapterBtn = document.getElementById('nextChapterBtn');
        const chapterTitle = document.getElementById('chapterTitle');
        const chapter1Levels = document.getElementById('chapter1Levels');
        const chapter2Levels = document.getElementById('chapter2Levels');

        function refreshChapterUI() {
            if (currentChapter === 1) {
                chapterTitle.textContent = '第一章 · 汪星草原';
                chapter1Levels.classList.remove('hidden');
                chapter2Levels.classList.add('hidden');
            } else {
                chapterTitle.textContent = '第二章 · 汪星沙漠';
                chapter1Levels.classList.add('hidden');
                chapter2Levels.classList.remove('hidden');
            }
        }
        prevChapterBtn.addEventListener('click', () => {
            currentChapter = currentChapter === 1 ? 2 : 1;   // 只有两章，循环切换
            refreshChapterUI();
        });
        nextChapterBtn.addEventListener('click', () => {
            currentChapter = currentChapter === 1 ? 2 : 1;
            refreshChapterUI();
        });

        // 第二章第一关进入
        document.getElementById('enterLevel5Btn').addEventListener('click', () => {
            gameMode = 'level5';
            resetFullGame();
            hideOverlays();
        });

        // 背包入口
        document.getElementById('bagBtn').addEventListener('click', () => {
            refreshBagUI();
            document.getElementById('bagOverlay').classList.remove('hidden');
        });
        document.getElementById('bagBtnInGame').addEventListener('click', () => {
            isPaused = true;
            refreshBagUI();
            document.getElementById('bagOverlay').classList.remove('hidden');
        });
        document.getElementById('bagCloseBtn').addEventListener('click', () => {
            document.getElementById('bagOverlay').classList.add('hidden');
            if (gameStarted) isPaused = false;
        });

        // 装备切换
        document.getElementById('equipWeaponBtn').addEventListener('click', () => {
            cycleEquipped(ownedWeapons, equippedWeapon, v => equippedWeapon = v);
        });
        document.getElementById('equipArmorBtn').addEventListener('click', () => {
            cycleEquipped(ownedArmors, equippedArmor, v => equippedArmor = v);
        });

        // 药水使用（仅游戏内生效）
        document.getElementById('useHealBtn').addEventListener('click', () => {
            if (!gameStarted || healPotions <= 0) return;
            healPotions--;
            player.hp = Math.min(player.maxHp, player.hp + 10);
            refreshBagUI();
        });
        document.getElementById('useRageBtn').addEventListener('click', () => {
            if (!gameStarted || ragePotions <= 0) return;
            ragePotions--;
            rageTimer = RAGE_DURATION;
            refreshBagUI();
        });

        // 商城购买
        document.getElementById('buyHealBtn').addEventListener('click', () => buyItem('heal'));
        document.getElementById('buyRageBtn').addEventListener('click', () => buyItem('rage'));
        document.getElementById('buyIronStickBtn').addEventListener('click', () => buyItem('iron'));
        document.getElementById('buySilverStickBtn').addEventListener('click', () => buyItem('silver'));
        document.getElementById('buyGodStickBtn').addEventListener('click', () => buyItem('god'));
        document.getElementById('buyWoodArmorBtn').addEventListener('click', () => buyItem('woodArmor'));
        document.getElementById('buyIronArmorBtn').addEventListener('click', () => buyItem('ironArmor'));
        document.getElementById('buyGoldArmorBtn').addEventListener('click', () => buyItem('goldArmor'));

        // 返回开始界面
        document.getElementById('backToStartBtn').addEventListener('click', () => {
            showStartOverlay();
        });

        // 换肤按钮
         document.getElementById('skinBtn').addEventListener('click', () => {
            skinIndex = (skinIndex + 1) % SKIN_SCHEMES.length;
            updateSkinName();
            drawSkinPreview();
        });
        //菜单按钮（游戏内暂停）
        document.getElementById('menuBtn').addEventListener('click', () => {
            if (!gameStarted) return;
            isPaused = true;
            document.getElementById('pauseOverlay').classList.remove('hidden');
        });

        document.getElementById('resumeBtn').addEventListener('click', () => {
            isPaused = false;
            document.getElementById('pauseOverlay').classList.add('hidden');
        });

        document.getElementById('backToMainBtn').addEventListener('click', () => {
            isPaused = false;
            document.getElementById('pauseOverlay').classList.add('hidden');
            showStartOverlay();
        });
        // ---------- 鼠标事件（选牌界面交互） ----------
        canvas.addEventListener('mousemove', (e) => {
            if (!cardSelection) return;
            const rect = canvas.getBoundingClientRect();
            const scaleX = canvas.width / rect.width;
            const scaleY = canvas.height / rect.height;
            const mx = (e.clientX - rect.left) * scaleX;
            const my = (e.clientY - rect.top) * scaleY;
            const rects = getCardRects();
            cardHoverIndex = -1;
            for (let i = 0; i < 3; i++) {
                const r = rects[i];
                if (mx >= r.x && mx <= r.x + r.w && my >= r.y && my <= r.y + r.h) {
                    cardHoverIndex = i;
                    break;
                }
            }
        });

        canvas.addEventListener('click', (e) => {
            if (!cardSelection) return;
            const rect = canvas.getBoundingClientRect();
            const scaleX = canvas.width / rect.width;
            const scaleY = canvas.height / rect.height;
            const mx = (e.clientX - rect.left) * scaleX;
            const my = (e.clientY - rect.top) * scaleY;
            const rects = getCardRects();
            for (let i = 0; i < 3; i++) {
                const r = rects[i];
                if (mx >= r.x && mx <= r.x + r.w && my >= r.y && my <= r.y + r.h) {
                    applyCardAndClose(i);
                    break;
                }
            }
        });

        document.getElementById('resetBtn').addEventListener('click', () => {
            if (!gameStarted) return;
            resetFullGame();
        });
        // 初始化
        resetFullGame();      // 重置状态（此时 gameStarted = false，游戏不推进）
        showStartOverlay();   // 显示开始界面
        drawSkinPreview();
        updateSkinName();
        renderAchievements();
        refreshBagUI();
        gameLoop();           // 启动主循环