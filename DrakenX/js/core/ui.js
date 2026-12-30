/**
 * ============================================================================
 * DRAKEN X: TORS VREDE (1961) - 1961 TEAK & BAKELIT SCUMM HUD (ui.js)
 * Uppgraderad med:
 *   - Retina / 4K HiDPI-skalning (knivskarp text oavsett skärm)
 *   - Autentisk 1961 Teak-, Mässings- och Bakelitpanel (ersätter sci-fi-looken)
 *   - Detaljillustrerade föremålsikoner i inventariet
 * ============================================================================
 */

window.UI = {
    canvas: null,
    ctx: null,
    dpr: 1,
    verbs: ['GÅ TILL', 'TITTA PÅ', 'PLOCKA UPP', 'PRATA MED', 'ANVÄND', 'ÖPPNA'],
    verbBoxes: [],
    invBoxes: [],
    dialogueBoxes: [],
    hoveredVerb: null,
    hoveredInvSlot: -1,
    hoveredDialogueIdx: -1,
    invPage: 0,
    _lastInvLen: 0,
    _lastInvRef: null,
    arrowBoxes: [],
    hoveredArrow: 0,
    titleCard: null,

    /** Kapitelkort: stor titel som tonar in och ut över spelbilden. */
    showTitleCard(kicker, title) {
        this.titleCard = { kicker: kicker || '', title: title || '', start: performance.now(), dur: 5200 };
    },

    init() {
        this.canvas = document.getElementById('ui-canvas');
        if (!this.canvas) return;
        this.ctx = this.canvas.getContext('2d');

        // Stöd för Retina / 4K-skärmar utan att ändra de logiska koordinaterna (1280x1024)!
        this.dpr = window.GameState.settings.graphics === 'low' ? 1 : Math.min(window.devicePixelRatio || 1, 2);
        this.canvas.width = 1280 * this.dpr;
        this.canvas.height = 1024 * this.dpr;

        this._computeLayoutBoxes();
    },

    _computeLayoutBoxes() {
        this.verbBoxes = [];
        const startX = 28;
        const startY = 822;
        const btnW = 210;
        const btnH = 54;
        const gapX = 14;
        const gapY = 12;

        for (let i = 0; i < this.verbs.length; i++) {
            const col = i % 2;
            const row = Math.floor(i / 2);
            this.verbBoxes.push({
                verb: this.verbs[i],
                x: startX + col * (btnW + gapX),
                y: startY + row * (btnH + gapY),
                w: btnW,
                h: btnH
            });
        }

        this.invBoxes = [];
        const invStartX = 496;
        const invStartY = 822;
        const slotW = 170;
        const slotH = 86;
        const invGapX = 10;
        const invGapY = 14;

        for (let s = 0; s < 8; s++) {
            const col = s % 4;
            const row = Math.floor(s / 4);
            this.invBoxes.push({
                slot: s,
                x: invStartX + col * (slotW + invGapX),
                y: invStartY + row * (slotH + invGapY),
                w: slotW,
                h: slotH
            });
        }

        // Bläddringspilar till höger om facken (väskan rymmer mer än åtta saker)
        this.arrowBoxes = [
            { dir: -1, x: 1214, y: 822, w: 40, h: 86 },
            { dir: 1, x: 1214, y: 922, w: 40, h: 86 }
        ];
    },

    _pageCount(gs) { return Math.max(1, Math.ceil(gs.inventory.length / 8)); },

    render() {
        if (!this.ctx || !window.GameState) return;
        const ctx = this.ctx;
        const gs = window.GameState;

        ctx.save();
        ctx.scale(this.dpr, this.dpr);
        ctx.clearRect(0, 0, 1280, 1024);

        // Hoppa till sista sidan när något nytt hamnar i väskan, och till första när väskan byts
        if (this._lastInvRef !== gs.inventory) { this._lastInvRef = gs.inventory; this.invPage = 0; this._lastInvLen = gs.inventory.length; }
        if (gs.inventory.length > this._lastInvLen) this.invPage = this._pageCount(gs) - 1;
        this._lastInvLen = gs.inventory.length;
        if (this.invPage > this._pageCount(gs) - 1) this.invPage = this._pageCount(gs) - 1;

        // I luften: helbild med instrument i stället för träpanelen (se flyg.js)
        if (window.Flyg && window.Flyg.hud) {
            window.Flyg.draw(ctx, this);
            ctx.restore();
            return;
        }

        window.Engine.activeSceneObj?.drawPlate?.(ctx);
        this._drawTitleCard(ctx);
        if (window.Cabin?.compact) { ctx.restore(); return; }
        this._drawObjective(ctx, gs);

        if (gs.subtitle.active && gs.subtitle.text) {
            this._drawSubtitles(ctx, gs.subtitle);
        }

        this._draw1961TeakAndBakelitePanel(ctx);
        this._drawRadioDialSentenceBar(ctx, gs);

        if (gs.interaction.inDialogue && gs.interaction.activeDialogueTree) {
            this._drawDialogueChoices(ctx, gs.interaction.activeDialogueTree);
        } else {
            this._drawBakeliteVerbButtons(ctx, gs);
            this._drawInventoryGrid(ctx, gs);
        }

        ctx.restore();
    },

    _drawSubtitles(ctx, sub) {
        ctx.save();
        ctx.font = 'bold 22px "Courier Prime", monospace';
        const lines = this._wrapText(ctx, `"${sub.text}"`, 1040);

        const boxH = lines.length * 32 + 46;
        const boxY = 24;

        // Varm 1961-textruta med mässingsram
        ctx.fillStyle = 'rgba(22, 16, 12, 0.90)';
        ctx.strokeStyle = '#d4af37';
        ctx.lineWidth = 2;
        ctx.fillRect(100, boxY, 1080, boxH);
        ctx.strokeRect(100, boxY, 1080, boxH);

        ctx.font = '700 15px "Oswald", sans-serif';
        ctx.fillStyle = sub.color || '#ffcc55';
        ctx.textAlign = 'center';
        ctx.fillText(sub.speaker.toUpperCase(), 640, boxY + 23);

        ctx.font = 'bold 21px "Courier Prime", monospace';
        lines.forEach((line, i) => {
            const y = boxY + 52 + i * 30;
            ctx.fillStyle = '#000000';
            ctx.fillText(line, 642, y + 2);
            ctx.fillStyle = sub.color || '#fff8e7';
            ctx.fillText(line, 640, y);
        });

        ctx.restore();
    },

    _drawTitleCard(ctx) {
        const tc = this.titleCard;
        if (!tc) return;
        const k = (performance.now() - tc.start) / tc.dur;
        if (k >= 1) { this.titleCard = null; return; }
        const a = Math.min(1, k * 6) * Math.min(1, (1 - k) * 4);
        ctx.save();
        ctx.globalAlpha = a;
        const g = ctx.createLinearGradient(0, 250, 0, 470);
        g.addColorStop(0, 'rgba(10,8,6,0)'); g.addColorStop(0.2, 'rgba(10,8,6,0.82)');
        g.addColorStop(0.8, 'rgba(10,8,6,0.82)'); g.addColorStop(1, 'rgba(10,8,6,0)');
        ctx.fillStyle = g;
        ctx.fillRect(0, 250, 1280, 220);
        ctx.fillStyle = '#d4af37';
        ctx.fillRect(390 + (1 - a) * 120, 318, 500 - (1 - a) * 240, 2);
        ctx.fillRect(390 + (1 - a) * 120, 408, 500 - (1 - a) * 240, 2);
        ctx.textAlign = 'center';
        ctx.font = '700 19px "Oswald", sans-serif';
        ctx.fillStyle = '#d4af37';
        ctx.fillText(tc.kicker.toUpperCase().split('').join('\u200a'), 640, 306);
        ctx.font = '700 46px "Oswald", sans-serif';
        ctx.fillStyle = '#000';
        ctx.fillText(tc.title, 642, 381, 1100);
        ctx.fillStyle = '#fff3d6';
        ctx.fillText(tc.title, 640, 378, 1100);
        ctx.restore();
    },

    _drawObjective(ctx, gs) {
        if (!window.Objectives || gs.interaction.inDialogue) return;
        const txt = window.Objectives.current();
        if (!txt) return;
        ctx.save();
        ctx.font = 'bold 15px "Courier Prime", monospace';
        const w = Math.min(1180, ctx.measureText(txt).width + 78);
        ctx.fillStyle = 'rgba(18, 13, 9, 0.62)';
        ctx.fillRect(24, 728, w, 26);
        ctx.fillStyle = '#d4af37';
        ctx.font = '700 13px "Oswald", sans-serif';
        ctx.textAlign = 'left';
        ctx.fillText('MÅL', 34, 746);
        ctx.font = 'bold 15px "Courier Prime", monospace';
        ctx.fillStyle = '#f2e8d5';
        ctx.fillText(txt, 72, 746, 1120);
        ctx.restore();
    },

    _draw1961TeakAndBakelitePanel(ctx) {
        // 1. Varm ådrad Teak-bakgrund (Ersätter den kalla sci-fi-panelen!)
        const teakGrad = ctx.createLinearGradient(0, 760, 0, 1024);
        teakGrad.addColorStop(0, '#5e3214');
        teakGrad.addColorStop(0.5, '#4a250d');
        teakGrad.addColorStop(1, '#361a08');
        ctx.fillStyle = teakGrad;
        ctx.fillRect(0, 760, 1280, 264);

        // Subtila horisontella teak-ådringslinjer
        ctx.fillStyle = 'rgba(20, 8, 2, 0.18)';
        for (let y = 766; y < 1024; y += 6) {
            ctx.fillRect(0, y, 1280, 2);
        }

        // 2. Dubbel mässingslist i överkant (Som på en 1961 AGA-radiomöbel!)
        const brassGrad = ctx.createLinearGradient(0, 760, 1280, 760);
        brassGrad.addColorStop(0, '#a67c1e');
        brassGrad.addColorStop(0.5, '#ffd966');
        brassGrad.addColorStop(1, '#a67c1e');
        ctx.fillStyle = brassGrad;
        ctx.fillRect(0, 760, 1280, 5);

        // Infälld mörk bakelitram runt knappsatsen och inventariet
        ctx.fillStyle = 'rgba(18, 12, 8, 0.55)';
        ctx.strokeStyle = '#8c6222';
        ctx.lineWidth = 1.5;
        ctx.fillRect(18, 814, 456, 198);
        ctx.strokeRect(18, 814, 456, 198);
        ctx.fillRect(486, 814, 776, 198);
        ctx.strokeRect(486, 814, 776, 198);
    },

    _drawRadioDialSentenceBar(ctx, gs) {
        // Belyst 1961 AGA-radioskala som meningsrad!
        const dialGrad = ctx.createLinearGradient(28, 770, 28, 808);
        dialGrad.addColorStop(0, '#2b2114');
        dialGrad.addColorStop(0.5, '#3d2f1b');
        dialGrad.addColorStop(1, '#241b10');
        ctx.fillStyle = dialGrad;
        ctx.strokeStyle = '#d4af37';
        ctx.lineWidth = 2;
        ctx.fillRect(28, 771, 1224, 36);
        ctx.strokeRect(28, 771, 1224, 36);

        // Små frekvensstreck på sidorna av radioskalan
        ctx.strokeStyle = 'rgba(255, 215, 130, 0.25)';
        ctx.lineWidth = 1;
        for (let fx = 44; fx < 1240; fx += 18) {
            if (fx > 240 && fx < 1040) continue;
            ctx.beginPath();
            ctx.moveTo(fx, 774);
            ctx.lineTo(fx, 781);
            ctx.stroke();
        }

        ctx.font = '700 20px "Oswald", sans-serif';
        ctx.fillStyle = '#ffdd80';
        ctx.textAlign = 'center';
        ctx.fillText(gs.interaction.sentenceText.toUpperCase(), 640, 796);
    },

    _drawBakeliteVerbButtons(ctx, gs) {
        this.verbBoxes.forEach(b => {
            const isSelected = gs.interaction.currentVerb === b.verb;
            const isHovered = this.hoveredVerb === b.verb;

            // Blanksvarta eller varmröda 60-tals bakelitknappar med fasad mässingskant!
            const btnGrad = ctx.createLinearGradient(b.x, b.y, b.x, b.y + b.h);
            if (isSelected) {
                btnGrad.addColorStop(0, '#c93b1e');
                btnGrad.addColorStop(1, '#821c0a');
            } else if (isHovered) {
                btnGrad.addColorStop(0, '#3d3026');
                btnGrad.addColorStop(1, '#211914');
            } else {
                btnGrad.addColorStop(0, '#261e18');
                btnGrad.addColorStop(1, '#120e0b');
            }

            ctx.fillStyle = btnGrad;
            ctx.strokeStyle = isSelected ? '#ffdd77' : isHovered ? '#d4af37' : '#6e522b';
            ctx.lineWidth = isSelected ? 2.2 : 1.5;

            ctx.fillRect(b.x, b.y, b.w, b.h);
            ctx.strokeRect(b.x, b.y, b.w, b.h);

            // Liten blank bakelit-reflex i överkant
            ctx.fillStyle = 'rgba(255, 255, 255, 0.07)';
            ctx.fillRect(b.x + 3, b.y + 3, b.w - 6, 8);

            ctx.font = '700 20px "Oswald", sans-serif';
            ctx.fillStyle = isSelected ? '#fff8e7' : isHovered ? '#ffdd88' : '#e8dec5';
            ctx.textAlign = 'center';
            ctx.fillText(b.verb, b.x + b.w / 2, b.y + 35);
        });
    },

    _drawInventoryGrid(ctx, gs) {
        const pages = this._pageCount(gs);
        this.arrowBoxes.forEach(a => {
            const active = a.dir < 0 ? this.invPage > 0 : this.invPage < pages - 1;
            const hov = this.hoveredArrow === a.dir && active;
            ctx.fillStyle = hov ? '#3d3026' : '#1b140d';
            ctx.strokeStyle = active ? (hov ? '#ffdd77' : '#8c6222') : '#3a2c1a';
            ctx.lineWidth = 1.5;
            ctx.fillRect(a.x, a.y, a.w, a.h);
            ctx.strokeRect(a.x, a.y, a.w, a.h);
            ctx.fillStyle = active ? '#ffdd80' : '#4a3a24';
            ctx.beginPath();
            const cx = a.x + a.w / 2, cy = a.y + a.h / 2;
            if (a.dir < 0) { ctx.moveTo(cx, cy - 13); ctx.lineTo(cx + 12, cy + 9); ctx.lineTo(cx - 12, cy + 9); }
            else { ctx.moveTo(cx, cy + 13); ctx.lineTo(cx + 12, cy - 9); ctx.lineTo(cx - 12, cy - 9); }
            ctx.closePath(); ctx.fill();
        });
        if (pages > 1) {
            ctx.font = '700 12px "Oswald", sans-serif';
            ctx.fillStyle = '#c8a86a';
            ctx.textAlign = 'center';
            ctx.fillText((this.invPage + 1) + '/' + pages, 1234, 919);
        }

        this.invBoxes.forEach((box, idx) => {
            const itemId = gs.inventory[this.invPage * 8 + idx] || null;
            const isSelected = itemId && gs.interaction.selectedItem === itemId;
            const isHovered = this.hoveredInvSlot === idx && itemId;

            // Varmt sammets-/manilafodrat fack i teakpanelen
            ctx.fillStyle = isSelected
                ? '#4a3219'
                : isHovered ? '#2e2114' : '#1b140d';
            ctx.strokeStyle = isSelected
                ? '#ffdd77'
                : isHovered ? '#d4af37' : '#543d22';
            ctx.lineWidth = isSelected ? 2 : 1.5;

            ctx.fillRect(box.x, box.y, box.w, box.h);
            ctx.strokeRect(box.x, box.y, box.w, box.h);

            if (itemId && gs.itemCatalog[itemId]) {
                const item = gs.itemCatalog[itemId];
                this._drawDetailedItemIcon(ctx, item.icon, box.x + box.w / 2, box.y + 33);

                ctx.font = 'bold 13px "Courier Prime", monospace';
                ctx.fillStyle = isSelected ? '#ffea99' : '#f2e8d5';
                ctx.textAlign = 'center';
                ctx.fillText(item.name, box.x + box.w / 2, box.y + 75, box.w - 10);
            }
        });
    },

    // ========================================================================
    // DETALJILLUSTRERADE FÖREMÅLSIKONER (Ersätter de enkla rektanglarna!)
    // ========================================================================
    _drawDetailedItemIcon(ctx, iconType, cx, cy) {
        ctx.save();
        switch (iconType) {
            case 'key_brass':
                // Detaljerad mässingsbricka med nyckelring och tandad SAAB-nyckel!
                ctx.fillStyle = '#c88a28';
                ctx.strokeStyle = '#ffea88';
                ctx.lineWidth = 1.5;
                ctx.beginPath();
                ctx.roundRect ? ctx.roundRect(cx - 32, cy - 12, 34, 22, 5) : ctx.rect(cx - 32, cy - 12, 34, 22);
                ctx.fill(); ctx.stroke();
                ctx.fillStyle = '#221505';
                ctx.font = 'bold 9px monospace';
                ctx.textAlign = 'center';
                ctx.fillText('J35X', cx - 15, cy + 3);
                // Nyckelring + Tandat nyckelblad
                ctx.strokeStyle = '#e6c229';
                ctx.lineWidth = 2.5;
                ctx.beginPath(); ctx.arc(cx + 6, cy, 6, 0, Math.PI * 2); ctx.stroke();
                ctx.fillStyle = '#ffd700';
                ctx.fillRect(cx + 11, cy - 3, 22, 5);
                ctx.fillRect(cx + 22, cy + 2, 4, 5);
                ctx.fillRect(cx + 28, cy + 2, 4, 7);
                break;

            case 'sandwich_messmor':
                // Skogaholmslimpa med rundad skorpa och krämigt messmör + röd/gul tub!
                ctx.fillStyle = '#7a4216';
                ctx.beginPath();
                ctx.arc(cx - 4, cy + 2, 18, Math.PI, 0);
                ctx.lineTo(cx + 14, cy + 14);
                ctx.lineTo(cx - 22, cy + 14);
                ctx.closePath();
                ctx.fill();
                ctx.fillStyle = '#d99b52';
                ctx.fillRect(cx - 19, cy - 2, 30, 13);
                // Messmörslager med knivspår
                ctx.fillStyle = '#c47d2b';
                ctx.fillRect(cx - 17, cy - 6, 26, 7);
                break;

            case 'atlas_1954':
                // Inbunden Skolatlas med guldtryck, jordglob och Afrika-kontinent!
                ctx.fillStyle = '#1d4e89';
                ctx.fillRect(cx - 20, cy - 16, 40, 32);
                ctx.fillStyle = '#8c221b';
                ctx.fillRect(cx - 20, cy - 16, 7, 32);
                ctx.fillStyle = '#5da865';
                ctx.beginPath(); ctx.arc(cx + 3, cy, 11, 0, Math.PI * 2); ctx.fill();
                ctx.strokeStyle = '#ffd700';
                ctx.lineWidth = 1.5;
                ctx.stroke();
                break;

            case 'report_card':
                // Lasses starka trea i engelska
                ctx.fillStyle = '#f7eed7';
                ctx.fillRect(cx - 18, cy - 16, 36, 32);
                ctx.strokeStyle = '#8c7a5b';
                ctx.strokeRect(cx - 15, cy - 13, 30, 26);
                ctx.fillStyle = '#b52222';
                ctx.font = 'italic bold 14px serif';
                ctx.textAlign = 'center';
                ctx.fillText('3', cx, cy + 4);
                break;

            case 'bottle_pilsner':
                // Brun 60-tals pilsnerflaska med guldetikett och kapsyl
                ctx.fillStyle = '#5c2e0e';
                ctx.beginPath();
                ctx.moveTo(cx - 9, cy + 16);
                ctx.lineTo(cx - 9, cy - 2);
                ctx.lineTo(cx - 4, cy - 10);
                ctx.lineTo(cx - 4, cy - 18);
                ctx.lineTo(cx + 4, cy - 18);
                ctx.lineTo(cx + 4, cy - 10);
                ctx.lineTo(cx + 9, cy - 2);
                ctx.lineTo(cx + 9, cy + 16);
                ctx.closePath();
                ctx.fill();
                ctx.fillStyle = '#f2d98c';
                ctx.fillRect(cx - 7, cy + 1, 14, 10);
                ctx.fillStyle = '#c91e1e';
                ctx.fillRect(cx - 5, cy - 19, 10, 3);
                break;

            case 'phone_cord':
                ctx.lineWidth = 5;
                ctx.lineCap = 'round';
                for (const [color, width] of [['#281d15', 7], ['#cd9856', 4]]) {
                    ctx.strokeStyle = color;
                    ctx.lineWidth = width;
                    ctx.beginPath();
                    ctx.moveTo(cx - 28, cy + 14);
                    for (let i = -16; i <= 16; i += 8)
                        ctx.bezierCurveTo(cx+i+20, cy-28, cx+i-19, cy-28, cx+i, cy+10);
                    ctx.lineTo(cx+27,cy-8);
                    ctx.stroke();
                }
                ctx.fillStyle = '#e9c48b';
                ctx.fillRect(cx-34,cy+9,10,10);
                ctx.fillRect(cx+23,cy-14,10,10);
                break;
            case 'clay_heart':
                // Skevt handknådat lerhjärta med glans och inristat "L"
                ctx.fillStyle = '#b82424';
                ctx.beginPath();
                ctx.arc(cx - 8, cy - 5, 10, 0, Math.PI * 2);
                ctx.arc(cx + 8, cy - 4, 9, 0, Math.PI * 2);
                ctx.moveTo(cx - 17, cy - 2);
                ctx.lineTo(cx + 1, cy + 16);
                ctx.lineTo(cx + 16, cy - 2);
                ctx.fill();
                ctx.fillStyle = 'rgba(255,255,255,0.28)';
                ctx.beginPath(); ctx.arc(cx - 10, cy - 8, 3, 0, Math.PI * 2); ctx.fill();
                ctx.fillStyle = '#f5d6b8';
                ctx.font = 'bold 11px monospace';
                ctx.textAlign = 'center';
                ctx.fillText('L', cx + 1, cy + 6);
                break;

            case 'film_roll':
                // 35mm metallkassett med perforerad filmremsa som sticker ut!
                ctx.fillStyle = '#22262a';
                ctx.fillRect(cx - 8, cy - 8, 28, 16);
                ctx.fillStyle = '#e6ded0';
                for (let hx = cx - 4; hx < cx + 18; hx += 5) {
                    ctx.fillRect(hx, cy - 7, 3, 2);
                    ctx.fillRect(hx, cy + 5, 3, 2);
                }
                ctx.fillStyle = '#d99b26';
                ctx.fillRect(cx - 20, cy - 13, 16, 26);
                ctx.fillStyle = '#444b52';
                ctx.fillRect(cx - 16, cy - 16, 8, 3);
                break;

            case 'photo_bulten':
                // Nyframkallat svartvitt foto med vit kant & Bulten i förkläde!
                ctx.fillStyle = '#ffffff';
                ctx.fillRect(cx - 20, cy - 16, 40, 32);
                ctx.fillStyle = '#2b3036';
                ctx.fillRect(cx - 17, cy - 13, 34, 26);
                ctx.fillStyle = '#dcdcdc';
                ctx.beginPath(); ctx.arc(cx, cy - 4, 5, 0, Math.PI * 2); ctx.fill();
                ctx.fillStyle = '#f28585'; // Blommigt förkläde!
                ctx.fillRect(cx - 7, cy + 1, 14, 10);
                break;

            case 'champagne_tito':
                ctx.fillStyle = '#1f5a2c';
                ctx.beginPath();
                ctx.moveTo(cx - 9, cy + 18); ctx.lineTo(cx - 9, cy - 2); ctx.quadraticCurveTo(cx - 8, cy - 9, cx - 3, cy - 11);
                ctx.lineTo(cx - 3, cy - 20); ctx.lineTo(cx + 3, cy - 20); ctx.lineTo(cx + 3, cy - 11);
                ctx.quadraticCurveTo(cx + 8, cy - 9, cx + 9, cy - 2); ctx.lineTo(cx + 9, cy + 18); ctx.closePath(); ctx.fill();
                ctx.fillStyle = '#e6c229'; ctx.fillRect(cx - 4, cy - 22, 8, 7);
                ctx.fillStyle = '#f4e9c0'; ctx.fillRect(cx - 7, cy + 1, 14, 11);
                ctx.fillStyle = '#c0182a'; ctx.beginPath(); ctx.moveTo(cx, cy + 3); ctx.lineTo(cx + 3, cy + 9); ctx.lineTo(cx - 3, cy + 9); ctx.fill();
                break;

            case 'amulet_lion':
                ctx.strokeStyle = '#e6c229'; ctx.lineWidth = 2;
                ctx.beginPath(); ctx.arc(cx, cy - 12, 12, Math.PI * 0.1, Math.PI * 0.9, true); ctx.stroke();
                ctx.fillStyle = '#e6b422'; ctx.beginPath(); ctx.arc(cx, cy + 4, 13, 0, Math.PI * 2); ctx.fill();
                ctx.strokeStyle = '#8a6a10'; ctx.lineWidth = 1.5; ctx.stroke();
                ctx.fillStyle = '#7a5208';
                ctx.beginPath(); ctx.arc(cx - 1, cy + 3, 6, 0, Math.PI * 2); ctx.fill();          // man
                ctx.fillStyle = '#e6b422'; ctx.beginPath(); ctx.arc(cx - 1, cy + 4, 3.4, 0, Math.PI * 2); ctx.fill();
                ctx.fillStyle = '#7a5208'; ctx.fillRect(cx + 5, cy - 6, 2, 12); ctx.fillRect(cx + 3, cy - 6, 6, 2); // korsstav
                break;

            case 'manual':
                ctx.fillStyle = '#c9c2a8'; ctx.fillRect(cx - 18, cy - 17, 36, 34);
                ctx.fillStyle = '#2a4a7a'; ctx.fillRect(cx - 18, cy - 17, 36, 9);
                ctx.fillStyle = '#b81e1e'; ctx.font = 'bold 8px monospace'; ctx.textAlign = 'center';
                ctx.fillText('HEMLIG', cx, cy + 14);
                ctx.fillStyle = '#1b1b1b'; ctx.font = 'bold 10px monospace'; ctx.fillText('J 35X', cx, cy + 2);
                ctx.fillStyle = '#e8e2c8'; ctx.font = 'bold 7px monospace'; ctx.fillText('SFI', cx, cy - 10);
                break;

            case 'diploma':
                ctx.fillStyle = '#f7eed7'; ctx.fillRect(cx - 21, cy - 14, 42, 28);
                ctx.strokeStyle = '#c9a23a'; ctx.lineWidth = 2; ctx.strokeRect(cx - 18, cy - 11, 36, 22);
                ctx.fillStyle = '#151719'; ctx.fillRect(cx - 12, cy - 3, 14, 6); ctx.fillRect(cx - 9, cy - 7, 5, 4);
                ctx.fillStyle = '#b81e1e'; ctx.beginPath(); ctx.arc(cx + 11, cy + 4, 5, 0, Math.PI * 2); ctx.fill();
                break;

            case 'coin':
                ctx.fillStyle = '#c9ccd2'; ctx.beginPath(); ctx.arc(cx, cy, 14, 0, Math.PI * 2); ctx.fill();
                ctx.strokeStyle = '#7d828a'; ctx.lineWidth = 2; ctx.stroke();
                ctx.fillStyle = '#4a4e56'; ctx.font = 'bold 13px serif'; ctx.textAlign = 'center'; ctx.fillText('10', cx, cy + 3);
                ctx.font = 'bold 6px serif'; ctx.fillText('ÖRE', cx, cy + 10);
                break;

            case 'newspapers':
                ctx.fillStyle = '#d9d4c4'; ctx.fillRect(cx - 21, cy - 8, 42, 22);
                ctx.fillStyle = '#ece8da'; ctx.fillRect(cx - 21, cy - 13, 42, 8);
                ctx.fillStyle = '#222'; ctx.font = 'bold 7px serif'; ctx.textAlign = 'center'; ctx.fillText('CORREN', cx, cy - 7);
                ctx.fillStyle = 'rgba(0,0,0,0.25)'; for (let i = 0; i < 5; i++) ctx.fillRect(cx - 21, cy - 4 + i * 4, 42, 1);
                ctx.strokeStyle = '#8c5a2a'; ctx.lineWidth = 2;
                ctx.beginPath(); ctx.moveTo(cx - 6, cy - 14); ctx.lineTo(cx - 6, cy + 15); ctx.moveTo(cx - 22, cy + 2); ctx.lineTo(cx + 22, cy + 2); ctx.stroke();
                break;

            case 'crowbar':
                ctx.strokeStyle = '#b4202a'; ctx.lineWidth = 5; ctx.lineCap = 'round';
                ctx.beginPath(); ctx.moveTo(cx - 22, cy + 12); ctx.lineTo(cx + 14, cy - 10); ctx.quadraticCurveTo(cx + 24, cy - 16, cx + 22, cy - 4); ctx.stroke();
                ctx.strokeStyle = '#5a6068'; ctx.lineWidth = 5;
                ctx.beginPath(); ctx.moveTo(cx - 22, cy + 12); ctx.lineTo(cx - 14, cy + 7); ctx.stroke();
                break;

            case 'form':
                ctx.fillStyle = '#f4c9c0'; ctx.fillRect(cx - 14, cy - 13, 32, 30);
                ctx.fillStyle = '#f7e9a8'; ctx.fillRect(cx - 17, cy - 15, 32, 30);
                ctx.fillStyle = '#f7f3e6'; ctx.fillRect(cx - 20, cy - 17, 32, 30);
                ctx.fillStyle = '#1e3a6a'; ctx.font = 'bold 8px monospace'; ctx.textAlign = 'center'; ctx.fillText('R-7', cx - 4, cy - 8);
                ctx.fillStyle = 'rgba(0,0,0,0.3)'; for (let i = 0; i < 4; i++) ctx.fillRect(cx - 16, cy - 3 + i * 4, 24, 1);
                if (window.GameState && window.GameState.getFlag('belgradSigned')) {
                    ctx.strokeStyle = '#1a2a7a'; ctx.lineWidth = 1.5; ctx.beginPath();
                    ctx.moveTo(cx - 14, cy + 10); ctx.quadraticCurveTo(cx - 8, cy + 2, cx - 4, cy + 10); ctx.quadraticCurveTo(cx, cy + 4, cx + 8, cy + 9); ctx.stroke();
                }
                if (window.GameState && window.GameState.getFlag('belgradStamped')) {
                    ctx.fillStyle = 'rgba(200,40,20,0.85)'; ctx.beginPath(); ctx.arc(cx + 5, cy + 6, 6, 0, Math.PI * 2); ctx.fill();
                }
                break;

            case 'jar_red':
                ctx.fillStyle = '#c8281a'; ctx.fillRect(cx - 12, cy - 8, 24, 24);
                ctx.fillStyle = 'rgba(255,255,255,0.25)'; ctx.fillRect(cx - 10, cy - 6, 4, 20);
                ctx.fillStyle = '#d9c9a0'; ctx.fillRect(cx - 13, cy - 14, 26, 7);
                ctx.fillStyle = '#f7f1dc'; ctx.fillRect(cx - 10, cy, 20, 9);
                ctx.fillStyle = '#8a1a12'; ctx.font = 'bold 7px monospace'; ctx.textAlign = 'center'; ctx.fillText('LJUTI', cx, cy + 7);
                break;

            case 'spice_tin':
                ctx.fillStyle = '#b8860b'; ctx.fillRect(cx - 12, cy - 15, 24, 31);
                ctx.fillStyle = '#7a1a10'; ctx.fillRect(cx - 12, cy - 6, 24, 16);
                ctx.fillStyle = '#ffb020'; ctx.beginPath(); ctx.moveTo(cx, cy - 5); ctx.quadraticCurveTo(cx + 8, cy + 2, cx + 2, cy + 9);
                ctx.quadraticCurveTo(cx, cy + 4, cx - 3, cy + 9); ctx.quadraticCurveTo(cx - 8, cy + 2, cx, cy - 5); ctx.fill();
                ctx.fillStyle = '#e8d9a8'; ctx.fillRect(cx - 12, cy - 17, 24, 3);
                break;

            case 'biscuit':
                ctx.fillStyle = '#c99a5a';
                ctx.beginPath(); ctx.arc(cx - 12, cy - 4, 6, 0, Math.PI * 2); ctx.arc(cx - 12, cy + 4, 6, 0, Math.PI * 2);
                ctx.arc(cx + 12, cy - 4, 6, 0, Math.PI * 2); ctx.arc(cx + 12, cy + 4, 6, 0, Math.PI * 2); ctx.fill();
                ctx.fillRect(cx - 12, cy - 5, 24, 10);
                ctx.fillStyle = '#8a6230'; [-6, 0, 6].forEach(dx => { ctx.beginPath(); ctx.arc(cx + dx, cy, 1.5, 0, Math.PI * 2); ctx.fill(); });
                break;

            case 'shard':
                ctx.fillStyle = 'rgba(170,215,235,0.9)';
                ctx.beginPath(); ctx.moveTo(cx - 14, cy + 14); ctx.lineTo(cx - 6, cy - 16); ctx.lineTo(cx + 4, cy - 4); ctx.lineTo(cx + 15, cy - 9); ctx.lineTo(cx + 8, cy + 12); ctx.closePath(); ctx.fill();
                ctx.strokeStyle = '#ffffff'; ctx.lineWidth = 1.5; ctx.stroke();
                ctx.beginPath(); ctx.moveTo(cx - 6, cy - 16); ctx.lineTo(cx + 2, cy + 8); ctx.stroke();
                break;

            case 'blotter':
                ctx.fillStyle = '#e8b8c0'; ctx.fillRect(cx - 19, cy - 13, 38, 26);
                ctx.fillStyle = 'rgba(70,40,20,0.55)';
                ctx.beginPath(); ctx.ellipse(cx + 5, cy + 2, 9, 6, 0.4, 0, Math.PI * 2); ctx.fill();
                ctx.beginPath(); ctx.ellipse(cx - 9, cy - 5, 4, 3, 0, 0, Math.PI * 2); ctx.fill();
                break;

            case 'cigar':
                ctx.fillStyle = '#6a3a1a'; ctx.beginPath();
                ctx.moveTo(cx - 20, cy + 2); ctx.quadraticCurveTo(cx - 22, cy - 3, cx - 16, cy - 5); ctx.lineTo(cx + 14, cy - 5); ctx.lineTo(cx + 14, cy + 5); ctx.lineTo(cx - 16, cy + 5); ctx.closePath(); ctx.fill();
                ctx.fillStyle = '#d9a23a'; ctx.fillRect(cx - 6, cy - 5, 6, 10);
                ctx.fillStyle = '#b0b0b0'; ctx.fillRect(cx + 14, cy - 5, 5, 10);
                ctx.fillStyle = '#ff6a20'; ctx.fillRect(cx + 19, cy - 4, 2, 8);
                break;

            case 'knife':
                ctx.fillStyle = '#c9a26a'; ctx.fillRect(cx - 20, cy - 2, 20, 9);
                ctx.fillStyle = '#d9dee4'; ctx.beginPath(); ctx.moveTo(cx, cy - 2); ctx.lineTo(cx + 20, cy - 1); ctx.quadraticCurveTo(cx + 14, cy + 6, cx, cy + 5); ctx.closePath(); ctx.fill();
                ctx.fillStyle = '#8a8f96'; ctx.beginPath(); ctx.arc(cx - 1, cy + 2, 2.2, 0, Math.PI * 2); ctx.fill();
                break;

            case 'candy':
                ctx.fillStyle = '#f2ead2'; ctx.beginPath(); ctx.moveTo(cx - 14, cy - 14); ctx.lineTo(cx + 14, cy - 14); ctx.lineTo(cx + 17, cy + 15); ctx.lineTo(cx - 17, cy + 15); ctx.closePath(); ctx.fill();
                ['#5a2f14', '#d9a23a', '#f2f2f2', '#3a1f0e', '#c8502a'].forEach((col, i) => { ctx.fillStyle = col; ctx.beginPath(); ctx.arc(cx - 9 + (i % 3) * 9, cy - 2 + Math.floor(i / 3) * 9, 4.5, 0, Math.PI * 2); ctx.fill(); });
                break;

            case 'key_small':
                ctx.strokeStyle = '#cfd4da'; ctx.lineWidth = 3;
                ctx.beginPath(); ctx.arc(cx - 10, cy, 7, 0, Math.PI * 2); ctx.stroke();
                ctx.fillStyle = '#cfd4da'; ctx.fillRect(cx - 3, cy - 2, 22, 4); ctx.fillRect(cx + 11, cy + 2, 3, 5); ctx.fillRect(cx + 16, cy + 2, 3, 4);
                break;

            default:
                ctx.fillStyle = '#d4af37';
                ctx.beginPath(); ctx.arc(cx, cy, 14, 0, Math.PI * 2); ctx.fill();
                break;
        }
        ctx.restore();
    },

    _drawDialogueChoices(ctx, tree) {
        this.dialogueBoxes = [];
        const options = tree.options || [];
        const startX = 36;
        const startY = 820;
        const rowH = 44;

        options.forEach((opt, idx) => {
            const y = startY + idx * rowH;
            const isHovered = this.hoveredDialogueIdx === idx;

            const box = { idx, x: startX, y, w: 1208, h: 38, option: opt };
            this.dialogueBoxes.push(box);

            ctx.fillStyle = isHovered ? '#3d2814' : '#1c130b';
            ctx.strokeStyle = isHovered ? '#ffdd77' : '#6e4e26';
            ctx.lineWidth = 1.5;
            ctx.fillRect(box.x, box.y, box.w, box.h);
            ctx.strokeRect(box.x, box.y, box.w, box.h);

            ctx.font = 'bold 17px "Courier Prime", monospace';
            ctx.fillStyle = isHovered ? '#ffea99' : '#f2e8d5';
            ctx.textAlign = 'left';
            ctx.fillText(`▸ ${opt.text}`, box.x + 16, box.y + 25);
        });
    },

    handleMouseMove(x, y) {
        const gs = window.GameState;
        this.hoveredVerb = null;
        this.hoveredInvSlot = -1;
        this.hoveredDialogueIdx = -1;

        if (y < 760) return false;

        if (gs.interaction.inDialogue) {
            for (const b of this.dialogueBoxes) {
                if (x >= b.x && x <= b.x + b.w && y >= b.y && y <= b.y + b.h) {
                    this.hoveredDialogueIdx = b.idx;
                    break;
                }
            }
            return true;
        }

        for (const b of this.verbBoxes) {
            if (x >= b.x && x <= b.x + b.w && y >= b.y && y <= b.y + b.h) {
                this.hoveredVerb = b.verb;
                break;
            }
        }

        this.hoveredArrow = 0;
        for (const a of this.arrowBoxes) {
            if (x >= a.x && x <= a.x + a.w && y >= a.y && y <= a.y + a.h) this.hoveredArrow = a.dir;
        }

        for (const box of this.invBoxes) {
            if (x >= box.x && x <= box.x + box.w && y >= box.y && y <= box.y + box.h) {
                this.hoveredInvSlot = box.slot;
                const itemId = gs.inventory[this.invPage * 8 + box.slot];
                if (itemId && gs.itemCatalog[itemId]) {
                    gs.interaction.hoveredObject = {
                        id: itemId,
                        name: gs.itemCatalog[itemId].name,
                        isInventoryItem: true
                    };
                    gs.updateSentenceBar();
                }
                break;
            }
        }

        return true;
    },

    handleMouseClick(x, y) {
        const gs = window.GameState;

        if (gs.subtitle.active && y < 760) {
            if (window.VoiceEngine && window.VoiceEngine.skip()) return true;
        }

        if (window.VoiceEngine?.blocking) return true;
        if (y < 760) return false;

        if (gs.interaction.inDialogue) {
            for (const b of this.dialogueBoxes) {
                if (x >= b.x && x <= b.x + b.w && y >= b.y && y <= b.y + b.h) {
                    if (window.AudioEngine) window.AudioEngine.playSFX('ui_click');
                    if (typeof b.option.onSelect === 'function') {
                        b.option.onSelect();
                    }
                    return true;
                }
            }
            return true;
        }

        for (const b of this.verbBoxes) {
            if (x >= b.x && x <= b.x + b.w && y >= b.y && y <= b.y + b.h) {
                if (window.AudioEngine) window.AudioEngine.playSFX('ui_click');
                gs.interaction.currentVerb = b.verb;
                if (b.verb !== 'ANVÄND') {
                    gs.interaction.selectedItem = null;
                }
                gs.updateSentenceBar();
                return true;
            }
        }

        for (const a of this.arrowBoxes) {
            if (x >= a.x && x <= a.x + a.w && y >= a.y && y <= a.y + a.h) {
                const next = this.invPage + a.dir;
                if (next >= 0 && next < this._pageCount(gs)) {
                    this.invPage = next;
                    if (window.AudioEngine) window.AudioEngine.playSFX('ui_click');
                }
                return true;
            }
        }

        for (const box of this.invBoxes) {
            if (x >= box.x && x <= box.x + box.w && y >= box.y && y <= box.y + box.h) {
                const itemId = gs.inventory[this.invPage * 8 + box.slot];
                if (!itemId) return true;

                if (window.AudioEngine) window.AudioEngine.playSFX('ui_click');
                const item = gs.itemCatalog[itemId];

                if (gs.interaction.currentVerb === 'TITTA PÅ') {
                    window.VoiceEngine.speak(gs.playerSpeakerId || 'lasse', item.description);
                    gs.resetVerb();
                } else if (gs.interaction.currentVerb === 'ANVÄND' && gs.interaction.selectedItem && gs.interaction.selectedItem !== itemId) {
                    if (window.Engine && window.Engine.handleItemCombination) {
                        window.Engine.handleItemCombination(gs.interaction.selectedItem, itemId);
                    }
                    gs.resetVerb();
                } else {
                    gs.interaction.currentVerb = 'ANVÄND';
                    gs.interaction.selectedItem = itemId;
                    gs.updateSentenceBar();
                }
                return true;
            }
        }

        return true;
    },

    _wrapText(ctx, text, maxWidth) {
        const words = text.split(' ');
        const lines = [];
        let current = '';

        words.forEach(w => {
            const test = current ? `${current} ${w}` : w;
            if (ctx.measureText(test).width > maxWidth) {
                lines.push(current);
                current = w;
            } else {
                current = test;
            }
        });
        if (current) lines.push(current);
        return lines;
    }
};