/**
 * ============================================================================
 * DRAKEN X: TORS VREDE (1961) - HELA VILLANS PLANLÖSNING v6.0 (scene1_house_map.js)
 * Nu är ALLA nyckelrum i hela 3-våningsvillan möblerade och sammanlänkade:
 *   - Bottenplan: Hall/Vardagsrum, Berså-Köket, Finrummet & Föräldrasovrummet!
 *   - Övre Plan: Övre Hall (Sybordet), TV-rummet (Tjock-TV & Ball Chair),
 *                Röda Arbetsrummet (Facit), Badrummet, Pojkrummet & Krypinet!
 *   - Källarplan: Gillestugan/Källargången, Mörkrummet, Pannrummet/Ritbordet
 *                 Hobbyrummet med Märklin-tågbanan och Karins verkstad.
 * ============================================================================
 */

window.HouseMap = {
    blockedDoors: {
        'to_altan': 'Det ösregnar på altanen och dörren är reglad för hösten. Inget intressant där ute!'
    },

    // Stämning (färggradering/exponering) per rum – se PostFX.DEFAULT_GRADE för alla nycklar
    moods: {
        villa_ovre_hall: { exposure: 1.4, bloom: 0.28 },
        villa_tvrum: { exposure: 1.5, saturation: 1.18, bloom: 0.34 },
        villa_mitt_sovrum: { exposure: 1.55, shadowTint: [0.92, 1.0, 1.05] },
        villa_bad_uppe: { exposure: 1.5, saturation: 1.0, shadowTint: [0.9, 1.0, 1.08], highTint: [1.0, 1.02, 1.0] },
        villa_krypin: { exposure: 1.75, saturation: 1.08, vignette: 0.38, highTint: [1.1, 1.0, 0.8] },
        villa_kok: { exposure: 1.45, saturation: 1.15 },
        villa_matsal: { exposure: 1.45, saturation: 1.12, highTint: [1.06, 1.02, 0.92] },
        villa_gastrum: { exposure: 1.6, shadowTint: [0.92, 0.98, 1.1] },
        villa_kallare_hall: { exposure: 1.85, bloom: 0.4, vignette: 0.38, highTint: [1.1, 1.0, 0.82] },
        villa_morkrum: { exposure: 2.3, bloom: 0.55, saturation: 1.25, vignette: 0.5, shadowTint: [1.1, 0.8, 0.8], highTint: [1.15, 0.9, 0.85] },
        villa_tvatt_pannrum: { exposure: 1.9, shadowTint: [0.9, 0.98, 1.08], vignette: 0.36 },
        villa_tagbana: { exposure: 1.75, bloom: 0.34, highTint: [1.08, 1.0, 0.88] }
    },

    rooms: {
        'villa_gastrum': {
            title: 'Bottenplan: Föräldrasovrum & Gästrum (Blått överkast & Ljuskrona)',
            wallColor: 0x526b7c, // Duvblå väggfärg från image_20dd06.jpg!
            floorColor: 0x6e4526,
            woodFloor: true,
            ambient: 0.58,
            intro: 'Sch… Nä, här är ingen. Lampan på nattduksbordet lyser än.',
            doors: [
                { id: 'to_hall', x: 5.8, label: 'Dörr tillbaka ut till Hallen', target: 'scene1_villa', walkX: 1100 }
            ]
        },
        'villa_kok': {
            title: 'Bottenplan: Berså-Köket (Tant Karin & Raketosten)',
            wallColor: 0xffffff,
            floorColor: 0x6e4526,
            woodFloor: true,
            wallpaperType: 'wp_bersa',
            ambient: 0.62,
            furnitureSet: 'kitchen',
            intro: 'Där står tant Karin vid diskbänken. Det luktar lingon ända ut i hallen.',
            doors: [
                { id: 'to_hall', x: -5.8, label: 'Dörr ut till Hallen & Vardagsrummet', target: 'scene1_villa', walkX: 180 },
                { id: 'to_matsal', x: 5.8, label: 'Serveringsgång till Finrum & Matsal', target: 'villa_matsal', walkX: 1100 }
            ]
        },
        'villa_matsal': {
            title: 'Bottenplan: Matsal & Finrum (Medaljongtapet & Bröstpanel)',
            wallColor: 0xffffff,
            floorColor: 0x6e4526,
            woodFloor: true,
            wallpaperType: 'wp_medaljong',
            wainscoting: true,
            ambient: 0.58,
            furnitureSet: 'finrum',
            intro: 'Finrummet och matsalen! Salviagrön medaljongtapet, Cado-vägghyllan i teak, soffgruppen vid moraklockan och ett dukat matsalsbord under Bubble-lamporna.',
            doors: [
                { id: 'to_hall', x: -6.2, label: 'Öppning mot Hallen & Vardagsrummet', target: 'scene1_villa', walkX: 150 },
                { id: 'to_altan', x: 6.2, label: 'Glasveranda mot Altanen (Reglad)', target: 'BLOCKED', walkX: 1120 }
            ]
        },
        'villa_ovre_hall': {
            title: 'Övre plan: Övre Hall (Nervbladstapet & Sybordet)',
            wallColor: 0xffffff,
            floorColor: 0x6e4526,
            woodFloor: true,
            wallpaperType: 'wp_nervblad',
            ambient: 0.58,
            intro: 'Övre trapphallen med den ljusa nervbladstapeten! Bredvid dörrarna står morsans antika sybord med uppfällt lock!',
            doors: [
                { id: 'to_bottenplan', x: -6.2, label: 'Trappan ner till Bottenplan (Hallen)', target: 'scene1_villa', walkX: 150 },
                { id: 'to_tvrum', x: -3.2, label: 'Dörr till TV-rummet (Tjock-TV & Ball Chair)', target: 'villa_tvrum', walkX: 390 },
                { id: 'to_bad_uppe', x: -0.6, label: 'Dörr till Badrummet (Muggen)', target: 'villa_bad_uppe', walkX: 590 },
                { id: 'to_mitt_sovrum', x: 3.4, label: 'Dörr till arbets- och jaktrummet (röda skrivbordet)', target: 'villa_mitt_sovrum', walkX: 900 },
                { id: 'to_pojkrum', x: 6.2, label: 'Dörr till "Mitt rum" (Pojkrummet med lutan)', target: 'scene1_boyroom', walkX: 1120 }
            ]
        },
        'villa_bad_uppe': {
            title: 'Övre plan: Badrummet (Blomtapeten & Muggen)',
            wallColor: 0xffffff,
            floorColor: 0x384a4c,
            floorType: 'tiles',
            wallpaperType: 'wp_blom_brun',
            ambient: 0.62,
            intro: 'Åh vilken lättnad efter den där ljumna pilsnern! Och kolla den stormönstrade bruna blomtapeten! Men vänta – på handfatskanten ligger farsans spår!',
            doors: [
                { id: 'to_ovre_hall', x: -4.8, label: 'Dörr ut till Övre Hallen', target: 'villa_ovre_hall', walkX: 250 },
                { id: 'handfat_treo_spår', x: 1.8, label: 'Handfat & Spegelskåp (Pappans kvarglömda spår)', target: 'BATHROOM_CLUE', walkX: 780 }
            ]
        },
        'villa_tvrum': {
            title: 'Övre plan: TV- & Musikrum (Tjock-TV, Philips & Ball Chair)',
            wallColor: 0xffffff,
            floorColor: 0x6e4526,
            woodFloor: true,
            wallpaperType: 'wp_droppar',
            ambient: 0.56,
            furnitureSet: 'tvrum',
            intro: 'TV- och musikrummet! Tjock-TV:n med den röda Philips-skivspelaren och den vita klotfåtöljen till vänster, och till höger pianot, dragspelet och farmors gamla tramporgel.',
            doors: [
                { id: 'to_ovre_hall', x: 5.8, label: 'Dörr ut till Övre Hallen', target: 'villa_ovre_hall', walkX: 1100 }
            ]
        },
        'villa_mitt_sovrum': {
            title: 'Övre plan: Arbets- & Jaktrummet (Facit & Troféer)',
            wallColor: 0x1b4d5e,
            floorColor: 0x8a8f86,
            woodFloor: false,
            floorType: 'carpet',
            ambient: 0.58,
            furnitureSet: 'red_study',
            intro: 'Arbetsrummet, som också är jaktrum. Det knallröda skrivbordet med Facit-skrivmaskinen står kvar i mitten, men resten av väggarna har älgen, rådjurshornen och bössorna tagit över.',
            doors: [
                { id: 'to_ovre_hall', x: -5.8, label: 'Dörr ut till Övre Hallen', target: 'villa_ovre_hall', walkX: 180 },
                { id: 'to_pojkrum', x: 5.8, label: 'Mellandörr till Pojkrummet ("Mitt rum")', target: 'scene1_boyroom', walkX: 1100 }
            ]
        },
        'villa_krypin': {
            title: 'Övre plan: "Mitt krypin" (Hobbybänken)',
            wallColor: 0x4a3f35,
            floorColor: 0x5c3c20,
            woodFloor: true,
            ambient: 0.48,
            intro: 'Lasses hemliga "Mitt krypin" under snedtaket med den slitna turkosmålade snickar- och modellbyggarbänken!',
            doors: [
                { id: 'to_pojkrum', x: -5.2, label: 'Låg dörr tillbaka till Pojkrummet', target: 'scene1_boyroom', walkX: 220 }
            ]
        },
        'villa_kallare_hall': {
            title: 'Källarplan: Gillestuga & Källargång (Elvis, Sifon & Strutlampa)',
            wallColor: 0x5c4632,
            floorColor: 0x2b2e33,
            ambient: 0.50,
            intro: 'Källarens gillestuga! Här nere står serveringsvagnen, den röda strutlampan, sodasifonerna och Elvis- och James Dean-affischerna mellan dörrarna. Längst till höger ligger Karins verkstad.',
            doors: [
                { id: 'to_bottenplan', x: -6.4, label: 'Källartrappan upp till Bottenplan (Hallen)', target: 'scene1_villa', walkX: 140 },
                { id: 'to_morkrum', x: -3.6, label: 'Ljustät dörr till Mörkrummet', target: 'villa_morkrum', walkX: 350 },
                { id: 'to_tvatt', x: -0.1, label: 'Dörr till Pannrummet & Konstruktörens Ritbord', target: 'villa_tvatt_pannrum', walkX: 630 },
                { id: 'to_tagbana', x: 3.3, label: 'Dörr till Hobbyrummet & "Min tågbana"', target: 'villa_tagbana', walkX: 900 },
                { id: 'to_verkstad', x: 6.2, label: 'Karins Maskinservice · Verkstaden', target: 'villa_verkstad', walkX: 1120 }
            ]
        },
        'villa_morkrum': {
            title: 'Källarplan: Mörkrummet (Fotolabb)',
            wallColor: 0x2b1111,
            floorColor: 0x1a1111,
            ambient: 0.34,
            redDarkroomLight: true,
            intro: 'Mörkrummet i källaren! I det röda skenet syns förstoringsapparaten, mörkrumsklockorna och den orangebruna våtbänken med framkallningsskålarna!',
            doors: [
                { id: 'to_kallare_hall', x: -5.8, label: 'Dörr ut till Gillestugan & Källargången', target: 'villa_kallare_hall', walkX: 180 }
            ]
        },
        'villa_tvatt_pannrum': {
            title: 'Källarplan: Pannrum & Konstruktörens Ritbord',
            wallColor: 0x383d3b,
            floorColor: 0x262928,
            ambient: 0.50,
            intro: 'Pannrummet och farsans hemliga källarkontor! Här står hans lutande ritbord på gjutjärnspelare bredvid det fastbultade SAAB-kassaskåpet, med oljepannan mullrande i ena hörnet och tvätten på tork i det andra.',
            doors: [
                { id: 'to_kallare_hall', x: -5.8, label: 'Dörr ut till Gillestugan & Källargången', target: 'villa_kallare_hall', walkX: 180 },
                { id: 'to_tagbana', x: 5.8, label: 'Genomgång till Hobbyrummet ("Min tågbana")', target: 'villa_tagbana', walkX: 1100 }
            ]
        },
        'villa_tagbana': {
            title: 'Källarplan: Hobbyrum & "Min tågbana" (Märklin!)',
            wallColor: 0x4a453b,
            floorColor: 0x2e332f,
            ambient: 0.56,
            furnitureSet: 'train_room',
            intro: 'Källarens stolthet: farsans Märklinbana. Station, vändskiva med lokstall, godsspår och en bergbana upp i alpkulissen. Uppifrån pallen når man hela ställverket.',
            doors: [
                { id: 'to_kallare_hall', x: -6.0, label: 'Dörr ut till Gillestugan & Källargången', target: 'villa_kallare_hall', walkX: 160 }
            ]
        }
    },

    registerAllRooms() {
        Object.keys(this.rooms).forEach(roomId => {
            const cfg = this.rooms[roomId];

            window.Engine.registerScene(roomId, {
                init() {
                    const R = window.Renderer;
                    const gs = window.GameState;
                    if (!R || !gs) return;

                    R.clearScene(0x12151a, 0.015, (window.HouseMap.moods[roomId] || {}));
                    gs.webgl.cameraMode = 'room_25d';

                    gs.player.x = 340;
                    gs.player.y = 625;
                    gs.player.direction = 'right';

                    gs.companion.x = 500;
                    gs.companion.y = 600;
                    gs.companion.direction = 'left';

                    R.buildStandardRoom({
                        wallColor: cfg.wallColor,
                        floorColor: cfg.floorColor,
                        woodFloor: !!cfg.woodFloor,
                        floorType: cfg.floorType || null,
                        wallpaper: !!cfg.wallpaperType,
                        wallpaperType: cfg.wallpaperType || null,
                        wainscoting: !!cfg.wainscoting,
                        ambientIntensity: cfg.ambient
                    });

                    window.HouseMap._buildBareCeilingBulb(R, cfg.redDarkroomLight);
                    window.HouseMap._buildBlueprintPlaque(R, cfg.title);

                    cfg.doors.forEach(d => window.HouseMap._buildDoor(R, d));
                    if (roomId === 'villa_tvatt_pannrum') window.HouseMap._buildPannrumExtras(R, gs);
                    if (roomId === 'villa_bad_uppe') window.HouseMap._buildBathroomFixtures(R);

                    if (window.FurniturePack1961 && cfg.furnitureSet) {
                        if (cfg.furnitureSet === 'kitchen') window.FurniturePack1961.buildKitchenAndMom(R);
                        if (cfg.furnitureSet === 'finrum') window.FurniturePack1961.buildFinrumFurniture(R);
                        if (cfg.furnitureSet === 'tvrum') window.FurniturePack1961.buildTvrumLoungeChairs(R);
                        if (cfg.furnitureSet === 'red_study') window.FurniturePack1961.buildRedStudyRoom(R);
                    }

                    if (window.TrainRoom1961 && cfg.furnitureSet === 'train_room') {
                        window.TrainRoom1961.buildTrainRoom(R, gs);
                    }

                    if (window.DarkroomPack1961) {
                        if (roomId === 'villa_morkrum') window.DarkroomPack1961.buildDarkroomInterior(R, gs);
                        if (roomId === 'villa_tvatt_pannrum') window.DarkroomPack1961.buildDraftingTableAndBoiler(R);
                        if (roomId === 'villa_ovre_hall') window.DarkroomPack1961.buildSewingTableInUpperHall(R);
                        if (roomId === 'villa_krypin') window.DarkroomPack1961.buildRusticKrypinBench(R);
                    }

                    // 4. De 8 nya bilderna: TV-elektroniken, Gillestugan, Föräldrasovrummet & Pollock-tavlan!
                    if (window.RetroLivingPack1961) {
                        if (roomId === 'villa_tvrum') window.RetroLivingPack1961.buildTvRoomElectronics(R, gs);
                        if (roomId === 'villa_kallare_hall') window.RetroLivingPack1961.buildBasementGillestuga(R);
                        if (roomId === 'villa_gastrum') window.RetroLivingPack1961.buildMasterBedroom(R);
                        if (roomId === 'villa_matsal') window.RetroLivingPack1961.buildFinrumArtAndCabinet(R);
                    }

                    // 5. Möbleringen: tak, fönster, mattor, tavlor och rummens nya prägel (jaktrum, musikrum)
                    if (window.Villa1961) window.Villa1961.furnish(R, roomId);

                    R.spawnMainActors(true);
                },

                update(dt, timestamp) {
                    if (cfg.furnitureSet === 'train_room' && window.TrainRoom1961) {
                        window.TrainRoom1961.updateTrain(dt, timestamp);
                    }
                },

                onEnter() {
                    const gs = window.GameState;
                    const visitedFlag = `visited_${roomId}`;
                    if (roomId === 'villa_bad_uppe') gs.setFlag('needsBathroom', false);
                    if (!gs.getFlag(visitedFlag)) {
                        gs.setFlag(visitedFlag, true);
                        window.VoiceEngine.speak('lasse', cfg.intro);
                    }
                },

                onInteract(hotspotId, verb, selectedItem) {
                    if (window.Villa1961 && window.Villa1961.handle(hotspotId, verb)) {
                        return true;
                    }
                    if (window.FurniturePack1961 && window.FurniturePack1961.handleFurnitureInteraction(hotspotId, verb)) {
                        return true;
                    }
                    if (cfg.furnitureSet === 'train_room' && window.TrainRoom1961 && window.TrainRoom1961.handleTrainInteraction(hotspotId, verb)) {
                        return true;
                    }
                    if (window.DarkroomPack1961 && window.DarkroomPack1961.handleDarkroomPackInteraction(hotspotId, verb, selectedItem)) {
                        return true;
                    }
                    if (window.RetroLivingPack1961 && window.RetroLivingPack1961.handleRetroLivingInteraction(hotspotId, verb)) {
                        return true;
                    }

                    if (roomId === 'villa_tvatt_pannrum' && window.HouseMap.handlePannrum(hotspotId, verb)) return true;

                    const door = cfg.doors.find(d => d.id === hotspotId);
                    if (door) {
                        if (door.target === 'villa_tvatt_pannrum' && !window.GameState.getFlag('pannrumOpen')) {
                            window.VoiceEngine.speakSequence([
                                { speaker: 'pappa', text: 'Är det du, Karin? Jag ska bara räkna färdigt på luftintagen. Jag kommer snart, jag lovar.' },
                                { speaker: 'conny', text: 'Gubben har låst inifrån. Dä finns bara en sak i hela världen som får ut honom: att nån kör hans tågbana fel.' }
                            ]);
                            return true;
                        }
                        if (door.id === 'to_bad_uppe' && !window.GameState.getFlag('needsBathroom')
                            && !window.GameState.getFlag('visited_villa_bad_uppe')) {
                            window.VoiceEngine.speak('lasse', 'Jag är inte ett dugg kissnödig än. Vi måste höra på radion och ta en styrketår ur väskan först!');
                            return true;
                        }
                        if (door.target === 'BATHROOM_CLUE') {
                            window.GameState.setFlag('bathroomClueFound', true);
                            window.VoiceEngine.speakSequence([
                                {
                                    speaker: 'lasse',
                                    text: 'Det ligger en fuktig lapp på handfatskanten. Det är din pappas stil, Conny. ”Mässingsnyckeln till J 35X Tors Vrede på virkade duken i hallen. Anmälan mot Bulten i Facit-maskinen på röda skrivbordet i arbetsrummet.”'
                                },
                                {
                                    speaker: 'conny',
                                    text: 'Vilken tur att du behövde gå på muggen efter mellanölen, Lasse! Nu vet vi exakt var vi ska leta!'
                                }
                            ]);
                            return true;
                        }
                        if (door.target === 'BLOCKED' || window.HouseMap.blockedDoors[door.id]) {
                            const msg = window.HouseMap.blockedDoors[door.id] || 'Inget intressant där inne just nu!';
                            window.VoiceEngine.speak('lasse', msg);
                            return true;
                        }
                        if (verb === 'TITTA PÅ') {
                            window.VoiceEngine.speak('lasse', `Det är ${door.label.toLowerCase()}.`);
                            return true;
                        }
                        if (verb === 'GÅ TILL' || verb === 'ÖPPNA' || verb === 'ANVÄND') {
                            window.Engine.loadScene(door.target);
                            return true;
                        }
                    }

                    if (hotspotId === 'blueprint_plaque') {
                        window.VoiceEngine.speak('conny', `Vi står i "${cfg.title}" enligt kåkens ritning!`);
                        return true;
                    }
                    return false;
                }
            });
        });
    },

    // Pannrummet: förarinstruktionen på ritbordet och almanackan på väggen (förstärkningsomgången)
    _buildPannrumExtras(R, gs) {
        const folder = new THREE.Mesh(new THREE.BoxGeometry(0.5, 0.05, 0.36), new THREE.MeshStandardMaterial({ color: 0x2a4a7a, roughness: 0.6 }));
        folder.position.set(-0.7, 0.03, 0.4);
        folder.rotation.y = 0.3;
        const stamp = new THREE.Mesh(new THREE.BoxGeometry(0.3, 0.052, 0.08), new THREE.MeshBasicMaterial({ color: 0xb81e1e }));
        stamp.position.set(0, 0.002, 0.08);
        folder.add(stamp);
        // Ligger på en pall framför ritbordet så att den syns och går att nå
        const stool = new THREE.Mesh(new THREE.CylinderGeometry(0.26, 0.22, 0.62, 14), new THREE.MeshStandardMaterial({ color: 0x6a4a2a, roughness: 0.7 }));
        stool.position.set(-2.2, 0.31, -1.9);
        stool.castShadow = true;
        R.roomGroup.add(stool);
        folder.position.set(-2.2, 0.65, -1.9);
        folder.visible = !gs.hasItem('sfi_j35x') && !gs.getFlag('sfiTaken');
        R.roomGroup.add(folder);
        this._sfiMesh = folder;
        R.registerInteractive(folder, { id: 'sfi_parm', name: 'Blå pärm märkt HEMLIG', walkX: 430, walkY: 600, lookAt: 'front' });

        const c = document.createElement('canvas'); c.width = 256; c.height = 320;
        const g = c.getContext('2d');
        g.fillStyle = '#f4efe0'; g.fillRect(0, 0, 256, 320);
        g.fillStyle = '#b81e1e'; g.fillRect(0, 0, 256, 54);
        g.fillStyle = '#fff'; g.font = 'bold 30px sans-serif'; g.textAlign = 'center'; g.fillText('SEPTEMBER 1961', 128, 37, 240);
        g.fillStyle = '#1a1a1a'; g.font = 'bold 22px sans-serif';
        for (let d = 1; d <= 30; d++) { const col = (d + 3) % 7, row = Math.floor((d + 3) / 7); g.fillText(String(d), 30 + col * 33, 92 + row * 44); }
        g.strokeStyle = '#b81e1e'; g.lineWidth = 4; g.beginPath(); g.arc(30 + 1 * 33, 84 + 3 * 44, 17, 0, 7); g.stroke();
        g.fillStyle = '#b81e1e'; g.font = 'bold 17px sans-serif'; g.fillText('04.15', 30 + 1 * 33 + 44, 84 + 3 * 44 + 30);
        const alm = new THREE.Mesh(new THREE.PlaneGeometry(0.62, 0.78), new THREE.MeshStandardMaterial({ map: new THREE.CanvasTexture(c), roughness: 0.9 }));
        alm.position.set(-3.6, 2.5, -3.42);
        R.roomGroup.add(alm);
        R.registerInteractive(alm, { id: 'pannrum_almanacka', name: 'Almanacka (september 1961)', walkX: 300, walkY: 585, lookAt: 'front' });
    },

    handlePannrum(hotspotId, verb) {
        const gs = window.GameState, V = window.VoiceEngine;
        if (hotspotId === 'sfi_parm') {
            if (verb === 'TITTA PÅ') {
                V.speak('lasse', 'En blå pärm med röd stämpel: HEMLIG. På ryggen står "SFI J 35X, utkast". Speciell förarinstruktion. Det är ju bruksanvisningen till Tors Vrede!');
                return true;
            }
            gs.addItem('sfi_j35x'); gs.setFlag('sfiTaken', true);
            if (this._sfiMesh) this._sfiMesh.visible = false;
            V.speakSequence([
                { speaker: 'lasse', text: 'Jag tar din farsas förarinstruktion. Kapitel ett: Start. Kapitel två: Flygning. Kapitel tre: Landning... "skrivs vid tillfälle".' },
                { speaker: 'conny', text: 'Då får vi helt enkelt låta bli å landa tills han skrivit klart. Stoppa ner pärmen, Lasse!' }
            ]);
            return true;
        }
        if (hotspotId === 'pannrum_almanacka') {
            V.speakSequence([
                { speaker: 'conny', text: 'Farsans almanacka. Tisdan den nittonde september ä inringad me rödpenna, å breve står bara ett klockslag: noll fyra femton.' },
                { speaker: 'lasse', text: 'Kvart över fyra i morgon bitti? Samma tid som väckarklockan i hallen står på. Vad ska din farsa upp och göra mitt i natten?' }
            ]);
            return true;
        }
        return false;
    },

    // Badrummet: kakelvägg, badkar, toalett, handfat och spegelskåp (handfatet är "farsans spår"-platsen)
    _buildBathroomFixtures(R) {
        if (R._ensureExtraTextures) R._ensureExtraTextures();
        const T = R.proceduralTextures;
        const porcelain = new THREE.MeshStandardMaterial({ color: 0xf2f4f0, roughness: 0.16, metalness: 0.04 });
        const chrome = new THREE.MeshStandardMaterial({ color: 0xdfe4e8, roughness: 0.12, metalness: 0.95 });
        const add = (m, x, y, z, ry = 0) => { m.position.set(x, y, z); m.rotation.y = ry; m.castShadow = true; m.userData.noContactParent = true; R.roomGroup.add(m); return m; };

        // Kakel upp till 1,7 m + list
        const tiles = new THREE.Mesh(new THREE.PlaneGeometry(26, 1.7), new THREE.MeshStandardMaterial({ map: T.tilesWall, roughness: 0.25, metalness: 0.03 }));
        tiles.position.set(0, 0.85, -3.455);
        tiles.receiveShadow = true;
        R.roomGroup.add(tiles);
        const trim = new THREE.Mesh(new THREE.BoxGeometry(26, 0.06, 0.06), new THREE.MeshStandardMaterial({ color: 0xcfd8d2, roughness: 0.3 }));
        trim.position.set(0, 1.73, -3.44);
        R.roomGroup.add(trim);

        // Badkar
        const tub = new THREE.Group();
        const shell = new THREE.Mesh(new THREE.BoxGeometry(2.5, 0.74, 1.05), porcelain);
        shell.position.y = 0.37;
        const basin = new THREE.Mesh(new THREE.BoxGeometry(2.2, 0.06, 0.78), new THREE.MeshStandardMaterial({ color: 0xcfe0e6, roughness: 0.08, metalness: 0.1 }));
        basin.position.y = 0.745;
        const rim = new THREE.Mesh(new THREE.BoxGeometry(2.52, 0.04, 1.07), porcelain);
        rim.position.y = 0.74;
        tub.add(shell, rim, basin);
        [-0.1, 0.1].forEach(dx => {
            const tap = new THREE.Mesh(new THREE.CylinderGeometry(0.025, 0.025, 0.22, 10), chrome);
            tap.rotation.z = Math.PI / 2;
            tap.position.set(-1.0 + dx * 0 + (dx > 0 ? 0.0 : 0.0), 1.05, -0.45 + (dx > 0 ? 0.1 : -0.1));
            tub.add(tap);
        });
        const spout = new THREE.Mesh(new THREE.CylinderGeometry(0.03, 0.03, 0.3, 10), chrome);
        spout.position.set(-1.0, 1.05, -0.5);
        spout.rotation.x = Math.PI / 2 - 0.4;
        tub.add(spout);
        add(tub, -1.95, 0, -2.85);

        // Handduk på krok
        const towel = new THREE.Mesh(new THREE.BoxGeometry(0.42, 0.9, 0.05), new THREE.MeshStandardMaterial({ color: 0xd9663f, roughness: 0.95, map: T.carpet }));
        towel.position.set(-3.55, 1.5, -3.38);
        R.roomGroup.add(towel);

        // Toalett
        const wc = new THREE.Group();
        const base = new THREE.Mesh(new THREE.CylinderGeometry(0.2, 0.26, 0.4, 20), porcelain);
        base.position.y = 0.2;
        const bowl = new THREE.Mesh(new THREE.SphereGeometry(0.28, 20, 14), porcelain);
        bowl.scale.set(0.95, 0.55, 1.35);
        bowl.position.set(0, 0.46, 0.12);
        const seat = new THREE.Mesh(new THREE.TorusGeometry(0.23, 0.035, 8, 24), new THREE.MeshStandardMaterial({ color: 0xe9d9a8, roughness: 0.35 }));
        seat.rotation.x = Math.PI / 2;
        seat.scale.set(0.95, 1.25, 1);
        seat.position.set(0, 0.62, 0.1);
        const tank = new THREE.Mesh(new THREE.BoxGeometry(0.62, 0.55, 0.22), porcelain);
        tank.position.set(0, 1.15, -0.2);
        const flush = new THREE.Mesh(new THREE.CylinderGeometry(0.03, 0.03, 0.05, 10), chrome);
        flush.position.set(0.18, 1.45, -0.2);
        wc.add(base, bowl, seat, tank, flush);
        add(wc, 0.45, 0, -3.1);

        // Handfat (hotspot: pappans spår)
        const sink = new THREE.Group();
        const ped = new THREE.Mesh(new THREE.CylinderGeometry(0.11, 0.15, 0.82, 16), porcelain);
        ped.position.y = 0.41;
        const bowlS = new THREE.Mesh(new THREE.BoxGeometry(0.78, 0.16, 0.5), porcelain);
        bowlS.position.y = 0.88;
        const bowlIn = new THREE.Mesh(new THREE.BoxGeometry(0.58, 0.05, 0.34), new THREE.MeshStandardMaterial({ color: 0xcfe0e6, roughness: 0.08 }));
        bowlIn.position.y = 0.955;
        const faucet = new THREE.Mesh(new THREE.CylinderGeometry(0.02, 0.02, 0.2, 10), chrome);
        faucet.position.set(0, 1.05, -0.17);
        const note = new THREE.Mesh(new THREE.BoxGeometry(0.15, 0.006, 0.19), new THREE.MeshStandardMaterial({ color: 0xffefbf, roughness: 0.65 }));
        note.position.set(-0.30, 0.086, 0.08);
        note.rotation.y = 0.16;
        bowlS.add(note);
        sink.add(ped, bowlS, bowlIn, faucet);
        add(sink, 1.8, 0, -3.05);

        // Spegelskåp med lampa
        const cabinet = new THREE.Group();
        const cab = new THREE.Mesh(new THREE.BoxGeometry(0.95, 1.2, 0.18), new THREE.MeshStandardMaterial({ color: 0xe9eee9, roughness: 0.4 }));
        const mirror = new THREE.Mesh(new THREE.PlaneGeometry(0.85, 1.1), new THREE.MeshStandardMaterial({ color: 0xcfdde6, metalness: 0.95, roughness: 0.06 }));
        mirror.position.z = 0.095;
        const lamp = new THREE.Mesh(new THREE.BoxGeometry(0.6, 0.07, 0.1), new THREE.MeshStandardMaterial({ color: 0xfff1c9, emissive: 0xffe3a0, emissiveIntensity: 0.9 }));
        lamp.position.set(0, 0.68, 0.06);
        cabinet.add(cab, mirror, lamp);
        add(cabinet, 1.8, 2.45, -3.35);
        const lampLight = new THREE.PointLight(0xfff0cc, 0.45, 5);
        lampLight.position.set(1.8, 3.0, -2.6);
        R.roomGroup.add(lampLight);

        // Badrumsmatta
        const mat = new THREE.Mesh(new THREE.PlaneGeometry(1.5, 0.8), new THREE.MeshStandardMaterial({ color: 0xc9573a, map: T.carpet, roughness: 1 }));
        mat.rotation.x = -Math.PI / 2;
        mat.position.set(0.8, 0.012, -1.6);
        mat.userData.noContact = true;
        R.roomGroup.add(mat);

        R.registerInteractive(bowlS, {
            id: 'handfat_treo_spår', name: 'Handfat & Spegelskåp (Pappans kvarglömda spår)',
            walkX: 780, walkY: 590, lookAt: 'front'
        });
        R.registerInteractive(ped, { id: 'handfat_treo_spår', name: 'Handfat & Spegelskåp (Pappans kvarglömda spår)', walkX: 780, walkY: 590, lookAt: 'front' });
        R.registerInteractive(cab, { id: 'handfat_treo_spår', name: 'Handfat & Spegelskåp (Pappans kvarglömda spår)', walkX: 780, walkY: 590, lookAt: 'front' });
    },

    _buildDoor(R, doorCfg) {
        // Handfatet i badrummet är ett föremål, inte en dörr (se _buildBathroomFixtures)
        if (doorCfg.id === 'handfat_treo_spår') return;
        const group = new THREE.Group();
        const frameMat = new THREE.MeshStandardMaterial({ color: 0xdedad2, roughness: 0.6 });
        const doorMat = new THREE.MeshStandardMaterial({ color: 0x6b4423, map: R.proceduralTextures.wood, roughness: 0.5 });
        const handleMat = new THREE.MeshStandardMaterial({ color: 0xd4af37, metalness: 0.8, roughness: 0.2 });

        const frame = new THREE.Mesh(new THREE.BoxGeometry(1.55, 3.25, 0.16), frameMat);
        frame.position.y = 1.62;
        const panel = new THREE.Mesh(new THREE.BoxGeometry(1.38, 3.10, 0.20), doorMat);
        panel.position.y = 1.55;
        panel.castShadow = true;

        const knob = new THREE.Mesh(new THREE.SphereGeometry(0.065, 10, 10), handleMat);
        knob.position.set(0.50, 1.45, 0.14);

        group.add(frame, panel, knob);
        if (doorCfg.target === 'villa_verkstad') {
            SceneKit.sign(panel, 'KARINS\nMASKINSERVICE', 1.22, .47, 0, .66, .113,
                { bg: '#154945', fg: '#ffedbf', border: '#e5c181' });
        }
        group.position.set(doorCfg.x, 0, -3.36);
        R.roomGroup.add(group);

        R.registerInteractive(panel, {
            id: doorCfg.id,
            name: doorCfg.label,
            walkX: doorCfg.walkX,
            walkY: 590,
            lookAt: 'front'
        });
    },

    _buildBareCeilingBulb(R, isRedDarkroom = false) {
        const bulbColor = isRedDarkroom ? 0xff2222 : 0xffe6a3;
        const light = new THREE.PointLight(bulbColor, isRedDarkroom ? 1.4 : 0.95, 14);
        light.position.set(0, 3.4, -1.2);
        light.castShadow = true;
        R.roomGroup.add(light);
    },

    _buildBlueprintPlaque(R, titleText) {
        const canvas = document.createElement('canvas');
        canvas.width = 512;
        canvas.height = 80;
        const ctx = canvas.getContext('2d');
        ctx.fillStyle = '#e8dec5';
        ctx.fillRect(0, 0, 512, 80);
        ctx.strokeStyle = '#8c2d19';
        ctx.lineWidth = 5;
        ctx.strokeRect(5, 5, 502, 70);
        ctx.fillStyle = '#1f1d1a';
        ctx.font = 'bold 22px monospace';
        ctx.textAlign = 'center';
        ctx.fillText(titleText.toUpperCase(), 256, 48);

        const plaque = new THREE.Mesh(
            new THREE.BoxGeometry(2.3, 0.38, 0.04),
            new THREE.MeshBasicMaterial({ map: new THREE.CanvasTexture(canvas) })
        );
        plaque.position.set(0, 3.35, -3.42);
        R.roomGroup.add(plaque);

        R.registerInteractive(plaque, {
            id: 'blueprint_plaque',
            name: `Ritningsmarkering (${titleText})`,
            walkX: 640,
            walkY: 585,
            lookAt: 'front'
        });
    },

    injectMainHallConnections(R) {
        const extraDoors = [
            { id: 'door_to_ovre_plan', x: -4.1, label: 'Trappa upp till Övre Plan (TV-rum, Arbetsrummet & Pojkrum)', walkX: 305 },
            { id: 'door_to_kok', x: 1.45, label: 'Dörr in till Berså-Köket (Tant Karin)', walkX: 745 },
            { id: 'door_to_matsal', x: 4.85, label: 'Öppning till Finrum & Matsal', walkX: 1010 },
            { id: 'door_to_gastrum', x: -7.5, label: 'Dörr till Föräldrasovrummet (Vänster flygel)', walkX: 60 }
        ];
        extraDoors.forEach(d => this._buildDoor(R, d));
    },

    handleMainHallDoorClick(hotspotId, verb) {
        if (this.blockedDoors[hotspotId]) {
            window.VoiceEngine.speak('lasse', this.blockedDoors[hotspotId]);
            return true;
        }
        if (verb !== 'GÅ TILL' && verb !== 'ÖPPNA' && verb !== 'ANVÄND') return false;

        const map = {
            'door_to_ovre_plan': 'villa_ovre_hall',
            'door_to_kok': 'villa_kok',
            'door_to_matsal': 'villa_matsal',
            'door_to_gastrum': 'villa_gastrum',
            'kallardorr': 'villa_kallare_hall'
        };
        if (map[hotspotId]) {
            window.Engine.loadScene(map[hotspotId]);
            return true;
        }
        return false;
    }
};

window.HouseMap.registerAllRooms();
