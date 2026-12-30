# Skuggorna över Katanga — ny prolog

Den illustrerade öppningen ersätter 3D-modellen av dagbrottet och den tidigare animerade flygplansolyckan. Den använder fem originalgenererade WebP-bilder med långsamma kamerarörelser, toningar och miljöljud från den befintliga ljudmotorn. Bilderna är dramatiseringar, inte arkivfotografier eller rekonstruktioner. Bildväxlingen styrs av talmotorn; utan tal används den ordinarie texttiden. Spelaren kan även välja Nästa eller Hoppa över. Vid inställningen för minskad rörelse visas bilderna utan zoom och toning.

## Historisk gränsdragning

- FN:s generalsekreterare Dag Hammarskjöld och de övriga ombord på Albertina omkom till följd av haveriet vid Ndola den 18 september 1961.
- FN:s senaste utredningsrapport, A/80/815 (2026), förtecknar ett yttre angrepp/hot, sabotage och oavsiktligt mänskligt misstag som ännu möjliga förklaringar. Utredaren bedömer ett yttre angrepp/hot som plausibelt men har inte fastställt orsaken.
- Källa: [FN:s dokument A/80/815, sammanfattningen, s. 7–9](https://digitallibrary.un.org/record/4131863/files/A_80_815-EN.pdf#page=7).
- Pojkarnas misstankar och vrede är deras egna. Den påhittade FN-uppgiften om fyra vakter, den svenska rättsliga prövningen och gripandet förekommer endast i spelets alternativa historia. Ingen historisk person identifieras som skyldig till haveriet.

## För röstproduktionen

Det tidigare TTS-manuset hör till en äldre spelversion. De fyra gamla radioreplikerna från prologen ska utgå. Fem nya repliker för rollen **Berättaren** finns i `js/scenes/scene0_intro.js` i arrayen `shots`. Där finns även bildordning och ort.

Ändrade eller tillkommande repliker utanför introt finns i:

- `js/scenes/scene1_villa.js` – AGA-radion (radioröst) och Lasses reaktion
- `js/scenes/scene1_boyroom.js` – alternativet i samtalet med Conny om nedskjutningen
- `js/scenes/scene4_cockpit.js` – ny berättarreplik i Katanga om de fyra misstänkta
- `js/scenes/scene8_slut.js` – lotteriet, Gryms svar vid gripandet och berättarens två slutrepliker

Övriga röster och pussel är oförändrade. Exportera replikerna från den nya versionen inför slutlig inläsning, men återanvänd de redan valda röstprofilerna.

## För utvecklare

Prologen använder inte WebGL och spelar likadant i radioläget och båda 3D-lägena. Scenen går via ordinarie `Engine.loadScene` till pojkrummet; det är där ny sparning skrivs. Ljud och callback avbryts vid scenbyte. Alla bilder ligger lokalt i repot; ingen extern bildtjänst anropas under spelet.

`node tests/check.cjs` provar automatisk genomspelning och tidigt hopp över introt i båda lägena, kontroll av berättarens fem repliker, startföremål, radion och en giltig sparning. Det provar också båda tidigare kompletta spelvägarna. Testet ersätter DOM, uppspelning och grafikdrivrutin; visuell kontroll och faktisk röstuppspelning i webbläsare är separata från detta test.
