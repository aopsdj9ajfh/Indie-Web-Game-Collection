        // ---------- 绘制主菜单中的角色预览 ----------
        function drawSkinPreview() {
            const previewCanvas = document.getElementById('skinPreview');
            if (!previewCanvas) return;
            const pctx = previewCanvas.getContext('2d');
            pctx.clearRect(0, 0, previewCanvas.width, previewCanvas.height);

            const scheme = SKIN_SCHEMES[skinIndex];
            const armor = getArmor();
            const cx = previewCanvas.width / 2;
            const footY = previewCanvas.height - 30;

            // 缩放比例（预览画布 160x160，角色原高 72）
            const scale = 1.4;

            pctx.save();
            pctx.translate(cx, footY);
            pctx.scale(scale, scale);

            // 双腿
            pctx.fillStyle = scheme.pants;
            pctx.beginPath();
            pctx.roundRect(-8 - 5, -20, 10, 20, 4);
            pctx.fill();
            pctx.beginPath();
            pctx.roundRect(8 - 5, -20, 10, 20, 4);
            pctx.fill();

            // 鞋子
            pctx.fillStyle = '#3d2b1f';
            pctx.beginPath();
            pctx.roundRect(-8 - 7, -5, 14, 6, 3);
            pctx.fill();
            pctx.beginPath();
            pctx.roundRect(8 - 7, -5, 14, 6, 3);
            pctx.fill();

            // 身体
            pctx.fillStyle = scheme.shirt;
            pctx.beginPath();
            pctx.roundRect(-16, -50, 32, 30, 8);
            pctx.fill();

            // 手臂
            pctx.beginPath();
            pctx.roundRect(-16 - 8, -44, 10, 16, 6);
            pctx.fill();
            pctx.beginPath();
            pctx.roundRect(16 - 2, -44, 10, 16, 6);
            pctx.fill();

            // 手
            pctx.fillStyle = scheme.skin;
            pctx.beginPath();
            pctx.arc(-16 - 5, -26, 6, 0, Math.PI * 2);
            pctx.fill();
            pctx.beginPath();
            pctx.arc(16 + 3, -26, 6, 0, Math.PI * 2);
            pctx.fill();

            // 头部
            const headCenterY = -61;
            pctx.fillStyle = scheme.skin;
            pctx.beginPath();
            pctx.ellipse(0, headCenterY, 18, 20, 0, 0, Math.PI * 2);
            pctx.fill();

            // 头发
            pctx.fillStyle = '#4a2e1e';
            pctx.beginPath();
            pctx.ellipse(-8, -64, 8, 6, 0.2, 0, Math.PI * 2);
            pctx.fill();
            pctx.beginPath();
            pctx.ellipse(8, -64, 8, 6, -0.2, 0, Math.PI * 2);
            pctx.fill();

            // 眼睛
            pctx.fillStyle = '#2c1e0e';
            pctx.beginPath();
            pctx.arc(-8, headCenterY - 2, 3.5, 0, Math.PI * 2);
            pctx.fill();
            pctx.beginPath();
            pctx.arc(8, headCenterY - 2, 3.5, 0, Math.PI * 2);
            pctx.fill();

            // 嘴巴
            pctx.beginPath();
            pctx.strokeStyle = '#9b5e3c';
            pctx.lineWidth = 2;
            pctx.arc(0, headCenterY + 6, 7, 0.1, Math.PI - 0.1);
            pctx.stroke();

            pctx.restore();
        }
        // ---------- 绘制 ----------
        function draw() {
            // ---------- 地图背景：第二章（level5）用沙漠色 ----------
            const isDesert = (gameMode === 'level5');
            // 清空画布 (使用天空渐变 / 沙漠渐变)
            const skyGradient = ctx.createLinearGradient(0, 0, 0, canvas.height);
            if (isDesert) {
                skyGradient.addColorStop(0, '#f5d08a');
                skyGradient.addColorStop(0.7, '#fbe8c0');
            } else {
                skyGradient.addColorStop(0, '#b2e0f0');
                skyGradient.addColorStop(0.7, '#d4f0ff');
            }
            ctx.fillStyle = skyGradient;
            ctx.fillRect(0, 0, canvas.width, canvas.height);

            // 云（沙漠用淡黄云）
            ctx.fillStyle = isDesert ? 'rgba(255, 250, 230, 0.7)' : 'rgba(255, 255, 255, 0.8)';
            ctx.beginPath();
            ctx.arc(120, 70, 40, 0, Math.PI * 2);
            ctx.arc(170, 50, 35, 0, Math.PI * 2);
            ctx.arc(80, 50, 30, 0, Math.PI * 2);
            ctx.fill();
            ctx.beginPath();
            ctx.arc(620, 100, 45, 0, Math.PI * 2);
            ctx.arc(680, 80, 35, 0, Math.PI * 2);
            ctx.arc(570, 80, 30, 0, Math.PI * 2);
            ctx.fill();

            // 草地/地面（沙漠用沙色）
            ctx.fillStyle = isDesert ? '#e0b86a' : '#6b8c5c';
            ctx.fillRect(0, GROUND_Y - 5, canvas.width, 20);
            ctx.fillStyle = isDesert ? '#c9a04e' : '#4a6b3c';
            ctx.fillRect(0, GROUND_Y + 5, canvas.width, canvas.height - GROUND_Y + 20);

            // 地面纹理
            ctx.fillStyle = isDesert ? '#b8934e' : '#5a7a4a';
            for (let i = 0; i < canvas.width; i += 45) {
                ctx.beginPath();
                ctx.arc(i + 15, GROUND_Y - 2, 4, 0, Math.PI * 2);
                ctx.fill();
            }

            // 地面线
            ctx.beginPath();
            ctx.strokeStyle = isDesert ? '#a07a3a' : '#3a5a2a';
            ctx.lineWidth = 3;
            ctx.moveTo(0, GROUND_Y);
            ctx.lineTo(canvas.width, GROUND_Y);
            ctx.stroke();

            // ---------- 绘制角色 (头、身体、手臂、腿部) ----------
            // 角色基于脚底中心 (player.x, player.y) 绘制
            const footX = player.x;
            const footY = player.y;
            // 游戏结束倒地进度（用于遮罩与文字淡入）
            const deathProgress = gameOver? Math.min(1, gameOverTimer / GAME_OVER_DURATION): 0;

            // 身高比例: 总高72, 分配: 腿20, 身体30, 头22  (从下往上)
            const legHeight = 20;
            const bodyHeight = 30;
            const headHeight = 22;
            // 总高 = 20+30+22 = 72

            // 为了绘画方便，我们定义各部分的Y坐标（从脚底向上）
            // 脚底Y = footY
            // 腿顶部(身体底部) = footY - legHeight
            // 身体顶部 = footY - legHeight - bodyHeight
            // 头顶 = footY - legHeight - bodyHeight - headHeight (即 footY - 72)

            const bodyBottomY = footY - legHeight;        // 腿和身体交界
            const bodyTopY = bodyBottomY - bodyHeight;    // 身体顶部
            const headTopY = bodyTopY - headHeight;       // 头顶

            // 颜色
            const scheme = SKIN_SCHEMES[skinIndex];
            const skinColor = scheme.skin;
            const pantsColor = scheme.pants;
            const shirtColor = scheme.shirt;
            const shoeColor = '#3d2b1f';
            const eyeColor = '#2c1e0e';
            const armor = getArmor();

            // 根据移动方向轻微改变手臂/腿的位置? 可以简单些, 为了趣味让腿和手有摆动效果?
            // 但为了简洁，我们采用静态姿势。但为了显得不那么僵硬，我们根据水平速度轻微摆动?
            // 这次不做了，保持静态，但可以用左右键让角色稍微倾斜? 不做了。

            // ---- 双腿 (左右两腿) ----
            // 左腿: 从脚底中心向左偏移8像素
            const legOffset = 8;
            ctx.fillStyle = pantsColor;
            // 左腿
            ctx.beginPath();
            ctx.roundRect(footX - legOffset - 5, footY - legHeight, 10, legHeight, 4);
            ctx.fill();
            // 右腿
            ctx.beginPath();
            ctx.roundRect(footX + legOffset - 5, footY - legHeight, 10, legHeight, 4);
            ctx.fill();

            // 鞋子
            ctx.fillStyle = shoeColor;
            ctx.beginPath();
            ctx.roundRect(footX - legOffset - 7, footY - 5, 14, 6, 3);
            ctx.fill();
            ctx.beginPath();
            ctx.roundRect(footX + legOffset - 7, footY - 5, 14, 6, 3);
            ctx.fill();

            // ---- 身体 (躯干) ----
            ctx.fillStyle = armor.color || shirtColor;
            ctx.beginPath();
            ctx.roundRect(footX - 16, bodyTopY, 32, bodyHeight, 8);
            ctx.fill();

            // 盔甲高光（有盔甲时）
            if (armor.color) {
                ctx.fillStyle = 'rgba(255,255,255,0.25)';
                ctx.beginPath();
                ctx.roundRect(footX - 10, bodyTopY + 4, 20, 8, 4);
                ctx.fill();
            } else {
                // 无盔甲时的身体小细节
                ctx.fillStyle = '#a03030';
                ctx.beginPath();
                ctx.roundRect(footX - 8, bodyTopY + 8, 16, 6, 4);
                ctx.fill();
            }

            // ---- 手臂 ----
            ctx.fillStyle = armor.color || shirtColor;
            // 左手臂
            ctx.beginPath();
            ctx.roundRect(footX - 16 - 8, bodyTopY + 6, 10, 16, 6);
            ctx.fill();
            // 右手臂
            ctx.beginPath();
            ctx.roundRect(footX + 16 - 2, bodyTopY + 6, 10, 16, 6);
            ctx.fill();

            // 手 (皮肤色)
            ctx.fillStyle = skinColor;
            ctx.beginPath();
            ctx.arc(footX - 16 - 5, bodyTopY + 24, 6, 0, Math.PI * 2);
            ctx.fill();
            ctx.beginPath();
            ctx.arc(footX + 16 + 3, bodyTopY + 24, 6, 0, Math.PI * 2);
            ctx.fill();

            // ---- 头部 ----
            // 头部中心位置: 头顶 + headHeight/2
            const headCenterY = headTopY + headHeight / 2;
            ctx.fillStyle = skinColor;
            ctx.beginPath();
            ctx.ellipse(footX, headCenterY, 18, 20, 0, 0, Math.PI * 2);
            ctx.fill();

            // 头发 (小刘海)
            ctx.fillStyle = '#4a2e1e';
            ctx.beginPath();
            ctx.ellipse(footX - 8, headTopY + 8, 8, 6, 0.2, 0, Math.PI * 2);
            ctx.fill();
            ctx.beginPath();
            ctx.ellipse(footX + 8, headTopY + 8, 8, 6, -0.2, 0, Math.PI * 2);
            ctx.fill();

            // 眼睛
            ctx.fillStyle = eyeColor;
            ctx.beginPath();
            ctx.arc(footX - 8, headCenterY - 2, 3.5, 0, Math.PI * 2);
            ctx.fill();
            ctx.beginPath();
            ctx.arc(footX + 8, headCenterY - 2, 3.5, 0, Math.PI * 2);
            ctx.fill();

            // 眼珠高光
            ctx.fillStyle = 'white';
            ctx.beginPath();
            ctx.arc(footX - 9, headCenterY - 4, 1.2, 0, Math.PI * 2);
            ctx.fill();
            ctx.beginPath();
            ctx.arc(footX + 7, headCenterY - 4, 1.2, 0, Math.PI * 2);
            ctx.fill();

            // 嘴巴 (微笑)
            ctx.beginPath();
            ctx.strokeStyle = '#9b5e3c';
            ctx.lineWidth = 2;
            ctx.arc(footX, headCenterY + 6, 7, 0.1, Math.PI - 0.1);
            ctx.stroke();
            // ---------- 绘制主角血条（画布左上角） ----------
            const playerHpBarW = 120;
            const playerHpBarH = 14;
            const playerHpBarX = 20;
            const playerHpBarY = 20;
            // 背景
            ctx.fillStyle = '#333333';
            ctx.beginPath();
            ctx.roundRect(playerHpBarX, playerHpBarY, playerHpBarW, playerHpBarH, 5);
            ctx.fill();
            // 当前血量
            const playerHpRatio = Math.max(0, player.hp / player.maxHp);
            ctx.fillStyle = playerHpRatio > 0.6 ? '#4caf50' : (playerHpRatio > 0.3 ? '#ff9800' : '#f44336');
            ctx.beginPath();
            ctx.roundRect(playerHpBarX, playerHpBarY, playerHpBarW * playerHpRatio, playerHpBarH, 5);
            ctx.fill();
            // 文字
            ctx.fillStyle = '#ffffff';
            ctx.font = 'bold 11px system-ui';
            ctx.fillText(`HP ${player.hp}/${player.maxHp}`, playerHpBarX + 6, playerHpBarY + 11);
                        // ---------- 绘制经验条与等级（血条下方） ----------
            const expBarW = 120;
            const expBarH = 8;
            const expBarX = 20;
            const expBarY = 42;
            // 背景
            ctx.fillStyle = '#333333';
            ctx.beginPath();
            ctx.roundRect(expBarX, expBarY, expBarW, expBarH, 4);
            ctx.fill();
            // 当前经验
            const expRatio = Math.max(0, Math.min(1, exp / expBarMax));
            ctx.fillStyle = '#42a5f5';
            ctx.beginPath();
            ctx.roundRect(expBarX, expBarY, expBarW * expRatio, expBarH, 4);
            ctx.fill();
            // 等级文字
            ctx.fillStyle = '#ffffff';
            ctx.font = 'bold 11px system-ui';
            ctx.fillText(`Lv.${level}`, expBarX + expBarW + 8, expBarY + 8);
             // ---------- 得分击杀绘制 ----------
             if (gameMode === 'endless') {
                ctx.save();
                ctx.textAlign = 'right';
                ctx.font = 'bold 13px system-ui';
                ctx.fillStyle = '#ff9f43';
                ctx.fillText(`难度 ×${difficultyMultiplier.toFixed(2)}`, canvas.width - 20, 74);
                ctx.restore();
            }
            ctx.save();
            ctx.textAlign = 'right';
            ctx.font = 'bold 15px system-ui, "Segoe UI", sans-serif';
            ctx.fillStyle = '#ffffff';
            ctx.shadowColor = 'rgba(0,0,0,0.7)';
            ctx.shadowBlur = 4;
            ctx.fillText(`得分：${score}`, canvas.width - 20, 30);
            ctx.fillStyle = '#ffe066';
            ctx.fillText(`击杀：${killCount}`, canvas.width - 20, 52);
             ctx.fillStyle = '#ffd700';
            ctx.fillText(`汪星币：${coins}`, canvas.width - 20, 96);
            ctx.restore();

            // ---------- 绘制武器（木棍，随朝向翻转） ----------
            const wp = getWeapon();
            const stickLength = wp.length;
            const stickWidth = wp.width;
            // 持棍手的位置（根据朝向选择左手或右手）
            const handOffset = player.facing === 1 ? (16 + 3) : -(16 + 3);
            const handX = footX + handOffset;
            const handY = bodyTopY + 24;

            ctx.save();
            ctx.translate(handX, handY);
            // 朝左时整体水平翻转
            if (player.facing === -1) {
                ctx.scale(-1, 1);
            }

            if (weapon.mode === 'idle') {
                ctx.rotate(-Math.PI / 6);
                ctx.fillStyle = wp.color;
                ctx.beginPath();
                ctx.roundRect(0, -stickWidth / 2, stickLength, stickWidth, 3);
                ctx.fill();
                ctx.fillStyle = 'rgba(0,0,0,0.2)';
                ctx.fillRect(stickLength * 0.3, -stickWidth / 2, 4, stickWidth);
                ctx.fillRect(stickLength * 0.7, -stickWidth / 2, 4, stickWidth);
            } else {
                ctx.rotate(weapon.angle);
                ctx.fillStyle = wp.color;
                ctx.beginPath();
                ctx.roundRect(0, -stickWidth / 2, stickLength, stickWidth, 3);
                ctx.fill();
                ctx.fillStyle = 'rgba(0,0,0,0.2)';
                ctx.fillRect(stickLength * 0.3, -stickWidth / 2, 4, stickWidth);
                ctx.fillRect(stickLength * 0.7, -stickWidth / 2, 4, stickWidth);
                ctx.fillStyle = '#ffe0a0';
                ctx.beginPath();
                ctx.arc(stickLength, 0, 4, 0, Math.PI * 2);
                ctx.fill();
            }
            ctx.restore();

            // ---------- 攻击半圆特效（随朝向显示在前方） ----------
            if (attackState.isAttacking) {
                const progress = attackState.attackTimer / attackState.attackDuration;
                if (progress > 0.05 && progress < 0.85) {
                    ctx.save();
                    ctx.globalAlpha = 0.25;
                    ctx.fillStyle = '#ffdd88';
                    ctx.beginPath();
                    const centerX = player.x;
                    const centerY = player.y - 40;
                    const radius = getWeapon().range;
                    if (player.facing === 1) {
                        // 朝右：前方扇形（-60° 到 60°）
                        ctx.arc(centerX, centerY, radius, -Math.PI / 3, Math.PI / 3);
                    } else {
                        // 朝左：前方扇形（120° 到 240°）
                        ctx.arc(centerX, centerY, radius, Math.PI * 2 / 3, Math.PI * 4 / 3);
                    }
                    ctx.fill();
                    ctx.restore();
                }
            }

             // ---------- 野狗绘制（敌人） ----------
            for (const dog of dogs) {
                const isWolf = !!dog.isWolf;
                const isMagic = !!dog.isMagic;
                const isSand = !!dog.isSand;
                const dogW = isWolf ? WOLF_WIDTH : (isMagic ? MAGIC_WIDTH : (isSand ? SAND_WIDTH : DOG_WIDTH));
                const dogH = isWolf ? WOLF_HEIGHT : (isMagic ? MAGIC_HEIGHT : (isSand ? SAND_HEIGHT : DOG_HEIGHT));
                const bodyColor = isWolf ? '#b0b8c0' : (isMagic ? '#9b59b6' : (isSand ? '#d9b26a' : '#8b5a2b'));
                const headColor = isWolf ? '#c8d0d8' : (isMagic ? '#b07cd8' : (isSand ? '#e6c98a' : '#a06a3a'));
                const legColor = isWolf ? '#909aa4' : (isMagic ? '#6c3483' : (isSand ? '#b8934e' : '#6b3e1a'));
                const maxHp = isWolf ? WOLF_MAX_HP : (isMagic ? MAGIC_MAX_HP : (isSand ? SAND_MAX_HP : DOG_MAX_HP));

                const dogX = dog.x;
                const dogY = dog.y;
                const flash = dog.hitFlash > 0;
                const biteOffsetX = dog.isBiting ? dog.direction * 4 : 0;
                const drawDogX = dogX + biteOffsetX;

                // 狗身
                ctx.fillStyle = flash ? '#ffffff' : bodyColor;
                ctx.beginPath();
                ctx.ellipse(drawDogX, dogY - dogH / 2, dogW / 2, dogH / 2, 0, 0, Math.PI * 2);
                ctx.fill();

                // 狗头
                const headOffsetX = dog.direction * (dogW / 2 - 4);
                const headX = drawDogX + headOffsetX;
                const headY = dogY - dogH + 6;
                ctx.fillStyle = flash ? '#ffffff' : headColor;
                ctx.beginPath();
                ctx.arc(headX, headY, isWolf ? 15 : 12, 0, Math.PI * 2);
                ctx.fill();

                // 狗鼻
                const noseX = headX + dog.direction * 10;
                const noseY = headY + 2;
                ctx.fillStyle = flash ? '#cccccc' : '#2c1e0e';
                ctx.beginPath();
                ctx.arc(noseX, noseY, 4, 0, Math.PI * 2);
                ctx.fill();

                // 眼睛
                ctx.fillStyle = flash ? '#aaaaaa' : '#1e1e1e';
                ctx.beginPath();
                ctx.arc(headX + dog.direction * 4, headY - 4, 2.5, 0, Math.PI * 2);
                ctx.fill();

                // 耳朵
                ctx.fillStyle = flash ? '#ffffff' : legColor;
                ctx.beginPath();
                ctx.moveTo(headX - 5 + dog.direction * 2, headY - 10);
                ctx.lineTo(headX - 12 + dog.direction * 2, headY - 18);
                ctx.lineTo(headX + 2 + dog.direction * 2, headY - 12);
                ctx.closePath();
                ctx.fill();

                // 四条腿
                ctx.fillStyle = flash ? '#ffffff' : legColor;
                const legW = 6, legH = isWolf ? 16 : 12;
                ctx.beginPath();
                ctx.roundRect(drawDogX - dogW / 2 + 6, dogY - legH, legW, legH, 2);
                ctx.fill();
                ctx.beginPath();
                ctx.roundRect(drawDogX - dogW / 2 + 16, dogY - legH, legW, legH, 2);
                ctx.fill();
                ctx.beginPath();
                ctx.roundRect(drawDogX + dogW / 2 - 20, dogY - legH, legW, legH, 2);
                ctx.fill();
                ctx.beginPath();
                ctx.roundRect(drawDogX + dogW / 2 - 10, dogY - legH, legW, legH, 2);
                ctx.fill();

                // 尾巴
                ctx.strokeStyle = flash ? '#ffffff' : legColor;
                ctx.lineWidth = 4;
                ctx.beginPath();
                const tailBaseX = drawDogX - dog.direction * (dogW / 2 - 4);
                const tailBaseY = dogY - dogH + 6;
                ctx.moveTo(tailBaseX, tailBaseY);
                ctx.quadraticCurveTo(
                    tailBaseX - dog.direction * 12, tailBaseY - 14,
                    tailBaseX - dog.direction * 4, tailBaseY - 22
                );
                ctx.stroke();

                // 血条
                const hpBarW = 34;
                const hpBarH = 6;
                const hpBarX = dogX - hpBarW / 2;
                const hpBarY = dogY - dogH - 12;
                ctx.fillStyle = '#333333';
                ctx.beginPath();
                ctx.roundRect(hpBarX, hpBarY, hpBarW, hpBarH, 3);
                ctx.fill();
                const hpRatio = Math.max(0, dog.hp / maxHp);
                ctx.fillStyle = hpRatio > 0.6 ? '#4caf50' : (hpRatio > 0.3 ? '#ff9800' : '#f44336');
                ctx.beginPath();
                ctx.roundRect(hpBarX, hpBarY, hpBarW * hpRatio, hpBarH, 3);
                ctx.fill();

                // 魔法狗凝聚效果
                if (isMagic && dog.chargeTimer > 0) {
                    const cx = drawDogX;
                    const cy = dogY - dogH - 18;
                    const r = 4 + (dog.chargeTimer / MAGIC_CHARGE_FRAMES) * 8;
                    ctx.save();
                    ctx.globalAlpha = 0.7;
                    ctx.fillStyle = '#c084fc';
                    ctx.beginPath();
                    ctx.arc(cx, cy, r, 0, Math.PI * 2);
                    ctx.fill();
                    ctx.globalAlpha = 0.35;
                    ctx.fillStyle = '#e9d5ff';
                    ctx.beginPath();
                    ctx.arc(cx, cy, r + 6, 0, Math.PI * 2);
                    ctx.fill();
                    ctx.restore();
                }
            }

            // ---------- 敌人子弹绘制（紫色星星） ----------
            for (const b of enemyBullets) {
                ctx.save();
                ctx.translate(b.x, b.y);
                ctx.rotate(b.starPhase);
                ctx.fillStyle = '#c084fc';
                ctx.shadowColor = '#a855f7';
                ctx.shadowBlur = 10;
                // 五角星
                ctx.beginPath();
                for (let k = 0; k < 5; k++) {
                    const angle = (k * 2 * Math.PI / 5) - Math.PI / 2;
                    const rOuter = b.radius;
                    const rInner = b.radius * 0.45;
                    const x1 = Math.cos(angle) * rOuter;
                    const y1 = Math.sin(angle) * rOuter;
                    if (k === 0) ctx.moveTo(x1, y1);
                    else ctx.lineTo(x1, y1);
                    const innerAngle = angle + Math.PI / 5;
                    ctx.lineTo(Math.cos(innerAngle) * rInner, Math.sin(innerAngle) * rInner);
                }
                ctx.closePath();
                ctx.fill();
                ctx.restore();
            }
            
            // ---------- 绘制 Boss（飞天狼王，复用狗狗模型放大 + 银亮 + 翅膀） ----------
            if (boss) {
                const flash = boss.hitFlash > 0;
                // 尺寸：比银狼更大
                const bw = BOSS_WIDTH;          // 86
                const bh = BOSS_HEIGHT;         // 62
                const bx = boss.x;
                const by = boss.y;              // 中心 y（boss.y 是中心）
                const dir = boss.direction;

                // 银亮色系（受击闪白覆盖）
                const bodySilver  = flash ? '#ffffff' : '#dfe6ed';
                const headSilver  = flash ? '#ffffff' : '#eef3f8';
                const legSilver   = flash ? '#ffffff' : '#b9c3cd';
                const bellySilver = flash ? '#ffffff' : '#f5f9ff';

                ctx.save();

                // ---- 翅膀（画在身体后面，先画） ----
                ctx.fillStyle = flash ? '#ffffff' : '#9fb0c2';
                // 左翅
                ctx.beginPath();
                ctx.moveTo(bx - bw * 0.15, by - bh * 0.25);
                ctx.quadraticCurveTo(bx - bw * 0.75, by - bh * 0.95, bx - bw * 0.55, by - bh * 0.15);
                ctx.quadraticCurveTo(bx - bw * 0.45, by + bh * 0.05, bx - bw * 0.15, by - bh * 0.1);
                ctx.closePath();
                ctx.fill();
                // 右翅
                ctx.beginPath();
                ctx.moveTo(bx + bw * 0.15, by - bh * 0.25);
                ctx.quadraticCurveTo(bx + bw * 0.75, by - bh * 0.95, bx + bw * 0.55, by - bh * 0.15);
                ctx.quadraticCurveTo(bx + bw * 0.45, by + bh * 0.05, bx + bw * 0.15, by - bh * 0.1);
                ctx.closePath();
                ctx.fill();
                // 翅膀骨架线
                ctx.strokeStyle = flash ? '#ffffff' : '#7e8fa3';
                ctx.lineWidth = 2;
                ctx.beginPath();
                ctx.moveTo(bx - bw * 0.15, by - bh * 0.2);
                ctx.lineTo(bx - bw * 0.45, by - bh * 0.65);
                ctx.moveTo(bx + bw * 0.15, by - bh * 0.2);
                ctx.lineTo(bx + bw * 0.45, by - bh * 0.65);
                ctx.stroke();

                // ---- 四条腿（复用狗腿，银灰色，放大） ----
                ctx.fillStyle = legSilver;
                const legW = 10, legH = 24;
                const legY = by + bh / 2 - legH;   // 腿贴身体下缘
                ctx.beginPath(); ctx.roundRect(bx - bw / 2 + 10, legY, legW, legH, 3); ctx.fill();
                ctx.beginPath(); ctx.roundRect(bx - bw / 2 + 26, legY, legW, legH, 3); ctx.fill();
                ctx.beginPath(); ctx.roundRect(bx + bw / 2 - 36, legY, legW, legH, 3); ctx.fill();
                ctx.beginPath(); ctx.roundRect(bx + bw / 2 - 20, legY, legW, legH, 3); ctx.fill();

                // ---- 尾巴（复用狗尾，翘起弧线，银灰） ----
                ctx.strokeStyle = legSilver;
                ctx.lineWidth = 6;
                ctx.beginPath();
                const tailBaseX = bx - dir * (bw / 2 - 8);
                const tailBaseY = by - bh * 0.1;
                ctx.moveTo(tailBaseX, tailBaseY);
                ctx.quadraticCurveTo(
                    tailBaseX - dir * 22, tailBaseY - 22,
                    tailBaseX - dir * 8, tailBaseY - 40
                );
                ctx.stroke();

                // ---- 身体（椭圆，银亮） ----
                ctx.fillStyle = bodySilver;
                ctx.beginPath();
                ctx.ellipse(bx, by, bw / 2, bh / 2, 0, 0, Math.PI * 2);
                ctx.fill();
                // 肚皮高光
                ctx.fillStyle = bellySilver;
                ctx.beginPath();
                ctx.ellipse(bx, by + bh * 0.12, bw * 0.32, bh * 0.26, 0, 0, Math.PI * 2);
                ctx.fill();

                // ---- 头（在身体前方，按方向偏移，复用狗头放大） ----
                const headOffsetX = dir * (bw / 2 - 10);
                const headX = bx + headOffsetX;
                const headY = by - bh * 0.35;
                ctx.fillStyle = headSilver;
                ctx.beginPath();
                ctx.arc(headX, headY, 22, 0, Math.PI * 2);
                ctx.fill();

                // ---- 耳朵（复用狗耳三角，放大） ----
                ctx.fillStyle = legSilver;
                ctx.beginPath();
                ctx.moveTo(headX - 8 + dir * 3, headY - 18);
                ctx.lineTo(headX - 20 + dir * 3, headY - 32);
                ctx.lineTo(headX + 4 + dir * 3, headY - 22);
                ctx.closePath();
                ctx.fill();

                // ---- 鼻子（黑，放大） ----
                ctx.fillStyle = flash ? '#cccccc' : '#2c1e0e';
                ctx.beginPath();
                ctx.arc(headX + dir * 16, headY + 4, 6, 0, Math.PI * 2);
                ctx.fill();

                // ---- 眼睛（红，凶） ----
                ctx.fillStyle = flash ? '#aaaaaa' : '#e74c3c';
                ctx.beginPath();
                ctx.arc(headX + dir * 7, headY - 6, 4.5, 0, Math.PI * 2);
                ctx.fill();
                // 眼高光
                ctx.fillStyle = '#ffffff';
                ctx.beginPath();
                ctx.arc(headX + dir * 7 - 1, headY - 8, 1.6, 0, Math.PI * 2);
                ctx.fill();

                // ---- 王冠（标志狼王身份） ----
                ctx.fillStyle = flash ? '#ffffff' : '#ffd54a';
                const crownX = headX;
                const crownY = headY - 26;
                ctx.beginPath();
                ctx.moveTo(crownX - 12, crownY + 8);
                ctx.lineTo(crownX - 14, crownY - 4);
                ctx.lineTo(crownX - 6, crownY + 2);
                ctx.lineTo(crownX, crownY - 8);
                ctx.lineTo(crownX + 6, crownY + 2);
                ctx.lineTo(crownX + 14, crownY - 4);
                ctx.lineTo(crownX + 12, crownY + 8);
                ctx.closePath();
                ctx.fill();

                ctx.restore();

                // ---- 血条（顶部居中） ----
                const hpW = 180, hpH = 12;
                const hpX = canvas.width / 2 - hpW / 2;
                const hpY = 20;
                ctx.fillStyle = '#333333';
                ctx.beginPath();
                ctx.roundRect(hpX, hpY, hpW, hpH, 5);
                ctx.fill();
                const hpRatio = Math.max(0, boss.hp / boss.maxHp);
                ctx.fillStyle = hpRatio > 0.6 ? '#4caf50' : (hpRatio > 0.3 ? '#ff9800' : '#f44336');
                ctx.beginPath();
                ctx.roundRect(hpX, hpY, hpW * hpRatio, hpH, 5);
                ctx.fill();
                ctx.fillStyle = '#ffffff';
                ctx.font = 'bold 12px system-ui';
                ctx.textAlign = 'center';
                ctx.fillText('飞天狼王', canvas.width / 2, hpY + 10);
            }
            // 落雨绘制
            for (const rb of bossRainBullets) {
                ctx.fillStyle = '#7ec8ff';
                ctx.beginPath();
                ctx.arc(rb.x, rb.y, rb.radius, 0, Math.PI * 2);
                ctx.fill();
            }

            // 添加一点状态提示: 如果在地面就画个小阴影，空中稍微不同？可以省略
            // 地面阴影
            ctx.fillStyle = 'rgba(0, 0, 0, 0.2)';
            ctx.beginPath();
            ctx.ellipse(footX, GROUND_Y + 2, 28, 8, 0, 0, Math.PI * 2);
            ctx.fill();
            // ---------- 关卡进度显示（游戏进行中，独立于 gameOver 块） ----------
            if (gameMode === 'level1' && !level1Cleared && gameStarted && !gameOver) {
                ctx.save();
                ctx.textAlign = 'center';
                ctx.font = 'bold 16px system-ui';
                ctx.fillStyle = '#ffffff';
                ctx.shadowColor = 'rgba(0,0,0,0.7)';
                ctx.shadowBlur = 4;
                ctx.fillText(`关卡一 · 击杀 ${killCount} / ${LEVEL1_KILL_TARGET}`, canvas.width / 2, 30);
                ctx.restore();
            }
            if (gameMode === 'level2' && !level2Cleared && gameStarted && !gameOver) {
                ctx.save();
                ctx.textAlign = 'center';
                ctx.font = 'bold 16px system-ui';
                ctx.fillStyle = '#ffffff';
                ctx.shadowColor = 'rgba(0,0,0,0.7)';
                ctx.shadowBlur = 4;
                ctx.fillText(`关卡二 · 击杀银狼 ${wolfKillCount} / ${LEVEL2_KILL_TARGET}`, canvas.width / 2, 30);
                ctx.restore();
            }
            if (gameMode === 'level3' && !level3Cleared && gameStarted && !gameOver) {
                ctx.save();
                ctx.textAlign = 'center';
                ctx.font = 'bold 16px system-ui';
                ctx.fillStyle = '#ffffff';
                ctx.shadowColor = 'rgba(0,0,0,0.7)';
                ctx.shadowBlur = 4;
                ctx.fillText(`关卡三 · 击杀魔法狗 ${magicKillCount} / ${LEVEL3_KILL_TARGET}`, canvas.width / 2, 30);
                ctx.restore();
            }
            if (gameMode === 'level4' && !boss && !gameOver && gameStarted) {
                ctx.save();
                ctx.textAlign = 'center';
                ctx.font = 'bold 16px system-ui';
                ctx.fillStyle = '#ffffff';
                ctx.shadowColor = 'rgba(0,0,0,0.7)';
                ctx.shadowBlur = 4;
                ctx.fillText(`关卡四 · 击杀银狼 ${Math.min(wolfKillCount, 100)} / 100 召唤狼王`, canvas.width / 2, 30);
                ctx.restore();
            }
            if (gameMode === 'level5' && !level5Cleared && gameStarted && !gameOver) {
                ctx.save();
                ctx.textAlign = 'center';
                ctx.font = 'bold 16px system-ui';
                ctx.fillStyle = '#ffffff';
                ctx.shadowColor = 'rgba(0,0,0,0.7)';
                ctx.shadowBlur = 4;
                ctx.fillText(`第二章 关卡一 · 击杀沙狗 ${sandKillCount} / ${LEVEL5_KILL_TARGET}`, canvas.width / 2, 30);
                ctx.restore();
            }
             // ---------- 游戏结束：半红遮罩 + 结算文字 ----------
            if (gameOver) {
                // 半红遮罩（带一点淡入）
                const overlayAlpha = Math.min(0.55, deathProgress * 0.55);
                ctx.save();
                ctx.fillStyle = `rgba(180, 20, 20, ${overlayAlpha})`;
                ctx.fillRect(0, 0, canvas.width, canvas.height);
                ctx.restore();

                // 结算文字（淡入）
                const textAlpha = Math.min(1, deathProgress * 1.2);
                ctx.save();
                ctx.globalAlpha = textAlpha;
                ctx.textAlign = 'center';

                // 标题
                ctx.fillStyle = '#ffffff';
                ctx.font = 'bold 42px system-ui, "Segoe UI", sans-serif';
                ctx.shadowColor = 'rgba(0,0,0,0.8)';
                ctx.shadowBlur = 10;
                if (gameMode === 'level1' && level1Cleared) {
                    ctx.fillText('关卡一通过！小狗已清理', canvas.width / 2, 150);
                } else if (gameMode === 'level2' && level2Cleared) {
                    ctx.fillText('关卡二通过！狼族已击退', canvas.width / 2, 150);
                } else if (gameMode === 'level3' && level3Cleared) {
                    ctx.fillText('关卡三通过！魔法已破除', canvas.width / 2, 150);
                } else if (gameMode === 'level4' && !boss) {
                    ctx.fillText('狼王已被击杀！关卡通过', canvas.width / 2, 150);
                } else if (gameMode === 'level5' && level5Cleared) {
                    ctx.fillText('第二章第一关通过！沙狗已清理', canvas.width / 2, 150);
                } else {
                    ctx.fillText('你已阵亡，游戏结束', canvas.width / 2, 150);
                }

                // 得分
                ctx.font = 'bold 26px system-ui, "Segoe UI", sans-serif';
                ctx.fillStyle = '#ffe066';
                ctx.fillText(`得分：${score}`, canvas.width / 2, 210);
                ctx.fillStyle = '#ffd700';

                // 击杀数
                ctx.font = 'bold 22px system-ui, "Segoe UI", sans-serif';
                ctx.fillStyle = '#ffffff';
                ctx.fillText(`击杀总数：${killCount} 只`, canvas.width / 2, 250);
            
                // 评价
                let rating = '';
                if (score < 100) rating = '打狗萌新';
                else if (score < 400) rating = '打犬好手';
                else if (score < 1000) rating = '狂暴强人';
                else if (score < 2000) rating = '汪界强敌';
                else rating = '嗜汪魔头';

                ctx.font = 'bold 28px system-ui, "Segoe UI", sans-serif';
                ctx.fillStyle = '#ff9f43';
                ctx.fillText(`评价：${rating}`, canvas.width / 2, 300);

                ctx.restore();
            }
            // ---------- 选牌界面（升级时显示） ----------
            if (cardSelection) {
                // 半透明暗色背景遮罩
                ctx.save();
                ctx.fillStyle = 'rgba(0, 0, 0, 0.65)';
                ctx.fillRect(0, 0, canvas.width, canvas.height);

                // 标题
                ctx.textAlign = 'center';
                ctx.fillStyle = '#ffe066';
                ctx.font = 'bold 30px system-ui, "Segoe UI", sans-serif';
                ctx.shadowColor = 'rgba(0,0,0,0.8)';
                ctx.shadowBlur = 8;
                ctx.fillText('升级！选择一张卡牌', canvas.width / 2, 90);
                ctx.shadowBlur = 0;

                // 三张卡牌
                const rects = getCardRects();
                for (let i = 0; i < 3; i++) {
                    const r = rects[i];
                    const card = cardSelection[i];
                    const hover = (cardHoverIndex === i);

                    // 卡牌背景
                    ctx.fillStyle = hover ? '#3a4a5a' : '#2a3540';
                    ctx.beginPath();
                    ctx.roundRect(r.x, r.y, r.w, r.h, 12);
                    ctx.fill();
                    // 边框
                    ctx.strokeStyle = hover ? '#ffe066' : card.color;
                    ctx.lineWidth = hover ? 4 : 2;
                    ctx.beginPath();
                    ctx.roundRect(r.x, r.y, r.w, r.h, 12);
                    ctx.stroke();

                    // 卡牌顶部色条
                    ctx.fillStyle = card.color;
                    ctx.beginPath();
                    ctx.roundRect(r.x, r.y, r.w, 36, 12);
                    ctx.fill();

                    // 卡牌名称
                    ctx.fillStyle = '#ffffff';
                    ctx.font = 'bold 18px system-ui, "Segoe UI", sans-serif';
                    ctx.fillText(card.name, r.x + r.w / 2, r.y + 26);

                    // 卡牌描述（自动换行）
                    ctx.fillStyle = '#d4eaf0';
                    ctx.font = '14px system-ui, "Segoe UI", sans-serif';
                    let line = '';
                    let lineY = r.y + 70;
                    for (const ch of card.desc) {
                        if (ch === ' ') {
                            // 简单按空格分词换行
                            if ((line + ' ').length > 9) {
                                ctx.fillText(line, r.x + r.w / 2, lineY);
                                line = '';
                                lineY += 20;
                            } else {
                                line += ' ';
                            }
                        } else {
                            line += ch;
                            if (line.length > 9) {
                                ctx.fillText(line, r.x + r.w / 2, lineY);
                                line = '';
                                lineY += 20;
                            }
                        }
                    }
                    if (line) ctx.fillText(line, r.x + r.w / 2, lineY);

                    // 底部提示
                    ctx.fillStyle = '#ffe066';
                    ctx.font = 'bold 13px system-ui';
                    ctx.fillText('点击选择', r.x + r.w / 2, r.y + r.h - 16);
                }
                ctx.restore();
            }
        }
        // 添加 CanvasRenderingContext2D.roundRect 的 polyfill 以防旧浏览器不支持
        if (!CanvasRenderingContext2D.prototype.roundRect) {
            CanvasRenderingContext2D.prototype.roundRect = function(x, y, w, h, r) {
                if (w < 2 * r) r = w / 2;
                if (h < 2 * r) r = h / 2;
                this.moveTo(x + r, y);
                this.lineTo(x + w - r, y);
                this.quadraticCurveTo(x + w, y, x + w, y + r);
                this.lineTo(x + w, y + h - r);
                this.quadraticCurveTo(x + w, y + h, x + w - r, y + h);
                this.lineTo(x + r, y + h);
                this.quadraticCurveTo(x, y + h, x, y + h - r);
                this.lineTo(x, y + r);
                this.quadraticCurveTo(x, y, x + r, y);
                return this;
            };
        }