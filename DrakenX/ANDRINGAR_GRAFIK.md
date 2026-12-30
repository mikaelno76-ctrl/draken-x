# Grafikförbättringar (Claude)

- **Färghantering** (`js/core/colorspace.js`): rätt sRGB-färger i three.js r128, inga urblekta färger.
- **Efterbehandling** (`js/core/postfx.js`): bloom, filmisk färgton (ACES), gradering per rum, vinjett, korn. Faller tillbaka till vanlig rendering om webbläsaren inte stöder WebGL2.
- **Nya karaktärer** (`js/core/characters.js`): Lasse, Conny, Mamma, Polisen och legosoldater med leder, andning, blinkningar, ögonrörelser och pratande mun.
- **Atmosfär** (`js/core/atmosphere.js`): golvtexturer, kontaktskuggor, damm, ljus per rum.
- **Badrummet** fick riktig inredning (kar, toalett, handfat, spegelskåp).
- **Prologen** (Katanga/Ndola) byggd om: himmel, dagbrott, koboltådror, legosoldater, djungel, eld och rök.
- Allt testat i mjukvaru-WebGL (headless), inte på riktigt grafikkort.

## Akt II–VIII (första utkast)
Nya filer: `scenekit.js` (gemensamma byggklossar), `scene4_cockpit.js` (Nordsjön, Bryssel, Phantomplanen, Medelhavet, Katanga) och `scene4_akter.js` (Köpenhamn, Harpsund + epilog, Ovala rummet, Belgrad, Addis Abeba, Nordrhodesias gräns). Flöde: hangar → Köpenhamn → Harpsund → Nordsjön → Bryssel → Ovala → Phantomplanen → Belgrad → Medelhavet → Addis → Katanga → gränsen → epilog.

## Vardagskapitlet (efter hangaren)
Hangaren leder nu till tre spelbara vardagsscener (`scene5_vardag.js`): prinsessan på Amalienborg, Tage Erlander på Harpsund och JFK i Ovala rummet. Varje scen har fyra sysslor; när de är klara vänds världen upp och ner av grabbarnas flygplan. Cockpit-scenerna (Nordsjön, Bryssel, Phantomplanen) är nu rena mellansekvenser. Nästa spelbara kapitel börjar i Belgrad.

## Bryssel-kapitlet (ambassadörens flickvän)
`scene5_ambassad` (dag: fyra misslyckade muntrationsförsök på den cyniske, påhittade ambassadör Hale) och `scene5_brysselkvall` (kväll på Grand-Place: DAG skrivs på himlen, friarscen). Flöde: Nordsjön → ambassaden → cockpit över Bryssel → kvällen på stan → Ovala rummet.

## Förstärkningsomgången (december 2026)
Hela spelet är genomgånget från prolog till epilog. Berättelsen är densamma som i "Specialversionen med alla hinder"; skillnaden är att hindren i texten nu är spelbara pussel, att varje kapitel har fått egna miljöer och bifigurer, och att resan har ett slut. Utkastfilen `scene4_akter.js` är borttagen och ersatt.

### Nytt i motorn
- **Väskan** bläddrar (pilar till höger) och har fått 17 nya ikoner. Spelbara gäster (prinsessan, Erlander, June, Kennedy, Johansson) har egen väska.
- **Kapitelkort** mellan kapitlen och en **MÅL-rad** som alltid säger nästa steg. Texterna står i `js/scenes/mal.js` och är lätta att ändra.
- **Autospar** vid varje scenbyte och knappen "Fortsätt där du slutade" på startkortet.
- **Klick i golvet** går dit man pekar (strålen mot golvet räknas ut), så att stora rum kan ha egen kamera (hangaren, Grand-Place, flygfältet).
- Dolda figurer och föremål går inte längre att klicka på.
- **Figurer**: hattar, hjälmar, skägg, glasögon, långa klänningar, medaljer, rockar; sittande och knäböjande poser.
- **Ljud**: väckarklocka, ljudbang, glaskross, säkring, vev, plask, handbojor m.m. samt bakgrundsljud (regn, natt, fest, hetta).
- `scenekit.js` har en riktig Draken-modell (dubbeldelta, två hjälmar under huven), J 29 Tunnan, träd, möbler och en scenfabrik. `window.Vardag` (i `scene5_vardag.js`) har rumsbyggklossar: höga fönster vars rutor kan spricka, tapeter, parkett, kristallkronor, regn.

### Kapitel för kapitel
1. **Villan** – Väckarklockan står på nyckelringen och måste tystas med messmör på kläppen. Farsan har låst in sig i pannrummet med förarinstruktionen; det enda som får ut honom är att någon kör hans tågbana på 24 volt. Almanackan och klockan (04.15) är första ledtråden till epilogens avslöjande.
   **Tågbanan** är en Märklin H0-anläggning från 1961 i nördutgåva: M-skenor med punktkontakter, fem växlar, semafor med stoppsträcka, vändskiva med lokstall, ånglok 3000, Krokodilen 3015, V 200 och SJ Da, tillkoppling och avkoppling, backning med omkastarrelä. Uppe på pallen finns ett ställverk. Valfritt "lokförarprov" (Trafikorder nr 1) ger ett lokförarbevis.
2. **Linköping** – Grym jagas bort av Bulten, men nattvakten Evert står kvar och gallret har rostat fast. Kofoten lånas av Bulten om Conny slår hans flipperrekord (tioöring i telefonkiosken, rätt ordning på målen står på en lapp i verkstaden) eller om man visar skamfotot. Lasse spelar vilsen tidningspojke med returtidningar från torget; Evert är från Motala (vimpeln i kuren, eller fråga Korv-Olle).
3. **Hangaren** – Ombyggd: bergväggar, pansarportar, väggur som går mot 04.15. Dr Ragnarök har egen röst och figur. Nytt: portarna stannar halvvägs när porslinssäkringen smäller; folien från limpan lagar den. Mellansekvens: starten.
4. **Köpenhamn** – Prinsessans fem morgonsysslor, ljudbangen (rutorna spricker, Fido gömmer sig), efterspelet: Frøken Mortensen ska ur vägen, Fido lockas med ett kex till, och en glasskärva blir en solkatt till planet. Mellansekvens hos statsminister Kampmann.
5. **Harpsund** – Ute i regnet: ekan öses, äpplen plockas åt Aina, pipan, dagboken. Inne: luren når bara halvvägs eftersom äppelskålen står på sladden; överhörning (veva till Mellösa växel), sprakande (stäng fönstret), och skålen bänds undan med foten. Mellansekvens: vilse över Nordsjön.
6. **Bryssel** – June peppar Walter (en sammetsask i skrivbordslådan går att hitta). På Grand-Place skrivs D, A, G och June får honom att titta upp, bokstav för bokstav. Mellansekvens: loopen sedd från luften.
7. **Ovala rummet** – Fyra sysslor, sedan manschettknappen och kaffekannan. Efterspel: loss ur skrivbordet, läskpapper åt sekreterarna, en lugn cigarr, pilotradion i luren. Mellansekvens: Phantomplanen och läxförhöret.
8. **Belgrad** (tre platser) – Rekvisition R-7 av tankbilsföraren Dragan; skål ("Živeli!"); en burk "Ljuti ajvar" byts mot en skiva limpa hos kokerskan Milica; Conny äter tre matskedar; bubbelvinet försvinner medan alla tittar; Tito skriver under och stämplar med sigillringen doppad i ajvar.
9. **Medelhavet och Addis Abeba** – Syrgasslangen tätas med messmör. I palatset: guldtelefonen med Frederik IX, köket där "mild kokt potatis" blir Berbere Explosivo, trädgården med prinsessan, Roxen och amuletten (lerhjärtat från villan kan ges bort).
10. **Katanga** – BALDER II i läge nio (ledtråden står i förarinstruktionen och på Ragnaröks ritning), Cobran, mikrofonen som lagas med Titos flaska, tre varianter av ultimatumet, och Tunnorna som dyker upp i ryggen.
11. **Polislotteriet och gränsen** – Mellansekvens på Strandvägen och i Djursholm. Spelbart som kvarterspolis Johansson: nyckeln i byxfodret, fällkniven i ränseln, smält bridgeblandning. Kollegan är överkonstapel Grym.
- **Epilog** i sju bilder: landningen och det farsan visste, Kennedy och Erlander, snöskottningen på F 3, våren i Köpenhamn, postfacket på SAAB, limpan, och en rad om vad som är sant.

### Verkliga personer
Erlander, Aina Erlander, Kennedy, Kampmann, Tito, Haile Selassie, Frederik IX och Baudouin är framlidna och skildras som i berättelsen: det är situationerna som är komiska. Dag Hammarskjöld nämns bara med allvar. Den danska och den etiopiska prinsessan är påhittade och namnlösa. June, Walter Hale, Frøken Mortensen, Dragan, Milica, Miss Finch, Miss Gable, hovmästaren, kocken, Evert, Korv-Olle, Johansson med flera är påhittade.

### Fakta som är kontrollerade, och sådant som är fritt påhittat
- Kontrollerat mot källa: Märklins artikelnummer och teknik 1961; Harpsund ligger vid Harpsundssjön och ekan är en tradition från Erlanders tid; fem J 29 lämnade Sverige den 30 september 1961.
- Ur minnet, inte uppslaget: alliansfria mötet i Belgrad 1–6 september 1961 och att kejsaren var där; Jaguar E-Type 1961; Hammarskjölds fredspris 1961.
- Fritt påhittat eller förenklat: allt som rör prototypen, BALDER, tidsschemat för flygningen, Phantomplan över Europa 1961, antalet fönsterrutor på Amalienborg, Titos fest, palatsets inredning i Addis Abeba, Harpsunds planlösning och polislotteriet.
- Danskan hos Kampmann och de enstaka orden på serbokroatiska och amhariska är skrivna utan modersmålsgranskning.

### Kända begränsningar
- Provspelat av en robot som anropar scenernas egna klickfunktioner i en webbläsare utan grafikkort (mjukvaru-WebGL). Jag har tittat på en stillbild från varje scens början, men inte på alla lägen längre in i scenerna. Ingen människa har spelat igenom den här versionen, och rösterna (webbläsarens talsyntes) har jag inte kunnat lyssna på.
- Mellansekvenserna väntar ut sina bilder även om replikerna tar slut fort; det kan behöva justeras när man hör tempot med riktiga röster.
- Villans äldre pussel (badrummet, köket, mörkrummet, Bultens nummer) är orörda i sak.

## Flygavsnitten (julafton 2026)
Tre avsnitt där man själv spakar J 35X, och en ny upplösning på luftstriden som inte är någon strid. Filerna ligger i `js/flyg/`.

| Fil | Innehåll |
|---|---|
| `flyg.js` | Flygmotorn: spak, fart, tröghet, skevning, krockar, tillbakaspolning, instrument, radio, motorljud |
| `byggsats.js` | Städer, himmel, vatten, träd, rök och kollisioner |
| `kobenhavn.js` | `scene5_flyg_kobenhavn`: tio sevärdheter, sedan EBK och ljudbangen |
| `bryssel.js` | `scene5_flyg_bryssel`: sex sevärdheter, sedan DAG med tummen |
| `katanga.js` | `scene4_flyg_katanga`: ravinen, radarn och flygfältet |
| `kobra.js` | `scene4_robot`, `scene4_laserminne`, `scene4_laserskott` |

### Så spakar man
- **Pekskärm:** dra med tummen var som helst. **Mus:** håll nere och dra. **Tangenter:** pilar eller WASD, mellanslag = EBK, B = broms, V = cockpitvy.
- `SPAK: VANLIG/OMVÄND` byter upp och ner. Valet sparas.
- **Ingen kraschar.** Kör man in i något säger berättaren att det inte gick till så, och filmen spolas tillbaka fyra sekunder eller mer. Efter fyra missar i rad går Conny på känsla i sex sekunder.
- `LÅT CONNY FLYGA` finns alltid. Då flyger planet sin egen väg och man kan titta på utsikten.

### Lätt att ändra
- Svårighet: `assist` (styrhjälp 0–1), `base` (fart i m/s) och `turn` (svängförmåga) i varje avsnitts `F.begin({...})`.
- Sevärdheter och repliker: listan `SIGHTS` överst i `kobenhavn.js` och `bryssel.js`.
- Ravinen: `NEEDLES` (klippnålar), `ARCHES` (stenbroar), `STEPS` (pilotens klocka) i `katanga.js`.
- Rökskriften: `TIME` (sekunder per bokstav) i `bryssel.js`. Det spelaren skriver sparas i `flags.dagStreck` och är samma rök som hänger över Grand-Place.

### Ny ordning i berättelsen
- Hangaren → **flyg Köpenhamn** → Amalienborg. Bangen kommer först; sedan backas klockan till prinsessans fönster.
- Ambassaden → **flyg Bryssel** → Grand-Place → kungen i fönstret → Ovala rummet.
- Addis Abeba → **ravinen** → roboten och kort parad → dr Ragnaröks möte → Lasses skott → palatset i Katanga.

### Sant och påhittat i flygavsnitten
- Kontrollerat: tornhöjderna för Københavns Rådhus (105,6 m), Christiansborg (106 m), Vor Frelsers Kirke (ca 90 m) och Royal Hotel (69,6 m, 1960), Atomium (102 m, 1958), stadshuset (96 m) och basilikan i Bryssel (påbörjad 1905, färdig 1970); Lofoifallet i Kundelungu (uppgifterna går isär, omkring 340 m) som är tunt i torrtiden; att Katangas skolplan av typ Fouga Magister flög från Kolwezi; att manövern kallades *kort parad* i flygvapnet; radarremsor från 1943; den första lasern 1960.
- Ur minnet: kartlägena i städerna, tsar Peters ritt i Rundetårn, H.C. Andersens tre adresser i Nyhavn, kungabröllopet i katedralen i december 1960.
- Förenklat: Atomium, basilikan och triumfbågen ligger närmare centrum än i verkligheten, bågens valv är vidare och Lofoifallet är förkortat.
- Påhittat: ravinens form, flygfältet, piloten, roboten och strålkanonen. Piloten har inget med någon verklig person att göra.
- Den lilla havfrue nämns men visas inte, eftersom statyn är upphovsrättsskyddad.

### Rättat i samma veva
- **Klick på en replik** i en mellansekvens avbröt resten av samtalet, så att spelet blev stående. Nu går man vidare till nästa replik.
- **Breda skärmar** drog ut bilden så att alla blev breda. Kameran följer nu fönstrets form.
- Långa skyltar krymper i stället för att kapas.

## Villans möblering (nyår 2026)

Rummen i villan hade en möbel var mot en kal vägg. Nu är alla femton rum möblerade ut i hörnen, och två av dem har fått en egen prägel. Allt ligger i två nya filer: `js/scenes/scene1_mobelkit.js` (byggsatsen) och `js/scenes/scene1_mobler.js` (rummen och replikerna).

### Rum med ny prägel
- **Arbetsrummet är också jaktrum.** Gevärshylla med hagelbössa, älgstudsare och farfars mynningsladdare, skylten RÖR EJ, älghuvud, rådjurshorn, uppstoppad tjäder, lodenrockar, stövlar och Sputniks korg. Bössorna går att titta på men inte att röra: Conny säger ifrån, kortare för varje försök.
- **TV-rummet är också musikrum.** Piano (ANVÄND spelar ”Gubben Noak”), dragspel, skivskåp, gitarr och farmors tramporgel.

### Möbler som har flyttat
- Chefsskrivbordet i teak: från finrummet till källarkontoret i pannrummet. Finrummet har fått ett dukat matsalsbord med sex stolar i stället.
- Läderfåtöljen: från TV-rummet till jaktrummet, under älgen.
- Den skotskrutiga läsfåtöljen: från TV-rummet till en läshörna i övre hallen.
- Soffan i finrummet står kvar men har flyttats åt vänster och fått fåtölj, lampbord och ryamatta.

### I alla rum
Innertak med taklist (snedtak med takstolar och takfönster i krypinet, rör i källartaket), taklampor, fönster med gardiner och regnig kvällsutsikt, mattor, tavlor, bokhyllor, krukväxter. Köket har kylskåp, spis, överskåp, kökssoffa och skafferi, pannrummet har äntligen en panna, och gillestugan har hembar, darttavla och Karins hylla med inlämnade apparater.

### Pusslen är orörda
Klotfåtöljen, Cado-skåpet, Facit-maskinen, sybordet, handfatet och alla andra ledtrådar står där de stod. Ledtrådarnas ord (”TV-rummet”, ”Finrummet”, ”arbetsrummet”, ”röda skrivbordet”) stämmer fortfarande. De nya sakerna är 27 tittasaker med repliker, högst tre per rum, och de tre flyttade möblerna har fått nya repliker som stämmer med sin nya plats.

### Teknik
- Varje möbel byggs som en egen grupp, och när rummet är klart slås allt ihop per material. Skuggorna kastas av ett enda osynligt nät i stället för av varje del för sig. Uppmätt i testwebbläsaren kostar ett fullmöblerat rum 15–65 ritanrop mer per bild än förut (ungefär tio procent) och 15–60 procent fler trianglar.
- I de möblerade rummen flyttas kamerans närplan från 0,1 till 0,6. Scenbilden ritas med 16 bitars djup, och med närplanet så nära kameran räckte noggrannheten vid bakväggen bara till ett par centimeter, vilket gav flimmer mellan ytor som ligger tätt (spegelglas mot ram). `clearScene()` återställer värdet inför nästa scen.
- Alla nya bilder (tavlor, mattor, utsikter) ritas i koden. Inga verkliga konstverk är avbildade.

### Sant och påhittat
- Ur minnet, inte kontrollerat mot källa: Kvitt eller dubbelt, Teknikens Värld, Svensk Jakt, hushållsassistenten och bordshockeyspelet fanns 1961; ”Drömmen om Elin” är en Jularbovals; Sputnik sköts upp 1957; Sturefors och Roxen ligger vid Linköping.
- Påhittat: allt om familjens jakt, släktingen i Chicago och kyrkoherdens brödrost.

## Connys orderblock (nyår 2026)

Conny hjälper sin mamma i Karins Maskinservice, och han tar jobbet på större allvar än läget tål. Allt som brummar är en kund, även i en tronsal. Ordningen hålls i `js/scenes/maskinservice.js`: fru Linds dammsugare var nummer sjutton, så den första kunden under resan blir nummer arton, vem det än blir.

### Var det händer
- **Hemma, gillestugan** (hyllan med inlämnade apparater): Conny är firmans utesäljare, med provision i bullar.
- **Stora Torget** (valfritt, nytt samtalsval hos Korv-Olle): korvlådan susar.
- **Hangaren** (i huvudspåret, när vredet ställs i läge tre): Conny lägger ett visitkort på doktor Ragnaröks ritbord.
- **Belgrad** (valfritt, ny sak på terrassen): marskalkens filmprojektor stannar alltid före kyssen. Först skålar man, sen säljer man.
- **Addis Abeba** (i huvudspåret, efter grytan): hovets dammsugare. ”Vad gjorde Ers Majestät precis när den stannade?” – ”Jag regerade.”
- **Epilogen**: farsan har hittat visitkortet, Erlander läser ett brev från Linköping och skickar Harpsunds dammsugare, och paketen från Belgrad och Addis Abeba kommer till källaren. Vilka paket som nämns beror på vad Conny hann skriva upp.

### Verkliga personer
Det tafatta är Connys. Kejsaren svarar med värdighet, marskalken med gott humör och Erlander med värme. Ingen av dem görs löjlig.

### Sant och påhittat
- Påhittat: dammsugaren, projektorn, brevet och paketen.
- Ur minnet, inte kontrollerat mot källa: att Tito gärna såg film om kvällarna.

## Figurerna (nyår 2026, efter ChatGPT:s genomgång)

ChatGPT gick igenom grafik och rörelser och satte figurerna överst: ”De ser fortfarande ganska mycket ut som ledade dockor.” Det stämde. Axlarna var klot, bålen en tunna, och varje arm och ben bestod av två stela korvar med en mörk ring i leden. `js/core/characters.js` är därför ombyggd (Karaktärer v3). Allt som scenerna använder är kvar: samma `Characters.create` och `Characters.update`, samma fält på figuren och samma mått i skelettet, så sittande och knästående ställningar fungerar som förut.

### Kroppen
- **Armar och ben är hela stycken** som böjs mjukt i armbåge och knä. Leden syns inte längre som en skarv.
- **Bålen har axlar som sluttar, bröstkorg, midja och rygg.** Jackan går ner över byxlinningen, och axeln sitter i kroppen i stället för utanpå.
- **Smalare axlar, synlig hals och något mindre huvud.** Stilen är fortfarande tecknad, men proportionerna är en människas.
- **Kavaj** för den som bär slips (skjortbröst, slag, knappar). Pojkarna har blixtlåsjacka med mudd, och Conny har kragen uppfälld.
- **Byxan vilar på skon**, händerna har tumme och hänger med handflatan mot låret, och ögonbrynen är mörkare än håret så att de syns på den som är blond eller gråhårig.

### Gången
Höften pendlar, knät viker sig i steget, hälen sätts i först och foten skjuter ifrån på tårna. Det ben som bär kroppen står i golvet, i stället för att figuren gungar upp och ner efter en egen kurva. Den som går i lång klänning tar korta steg, så att benen stannar under kjolen.

### Var och en har sitt sätt
Tabellen `MANNER` styr hur någon står, går, gestikulerar och ser ut i ansiktet. Ett sätt väljs efter vem det är, och kan sättas direkt med `manner` i figurens stil.

| Vem | Sätt | Så syns det |
|---|---|---|
| Conny | `kaxig` | Vilar på ena benet med tummarna i fickorna, hakan upp, snett leende. Går med gung. Drar ibland handen genom luggen. |
| Lasse | `tankfull` | Står rakt med armarna hängande, små gester. Tar sig ibland om hakan och tittar upp. |
| Tage Erlander | `farbror` | Händerna på ryggen, lätt framåtlutad, lugna gester med en hand. Korta steg. |
| John F. Kennedy | `president` | Högra handen i kavajfickan. När han talar slår den andra handen takten. |
| Tito | `marskalk` | Händerna i sidan, bröstet fram. Talar med båda armarna. |
| Haile Selassie | `kejsare` | Händerna knäppta framför sig. Står nästan helt stilla och gör mycket små gester. |
| Karin | `husmor` | Händerna i sidan. |
| Konstaplar | `konstapel` | Händerna på ryggen, vaggar ibland på hälarna. |
| Damer | `dam` | Händerna knäppta framför sig, korta steg. |
| Soldater | `soldat` | Vilar på ena benet, sparsamma gester. |

Statsmännen har fått hållning, inte karikatyr. Det som skiljer dem åt är sådant som syns på fotografier av dem: handen i fickan, händerna på ryggen, stillheten.

### Ansiktet
Mungiporna är egna delar och bär grundminen (Connys sneda leende, konstapelns raka mun). Repliken styr resten: ett utropstecken lyfter ögonbrynen och spärrar upp ögonen, ett frågetecken lyfter ena brynet, och den som lyssnar är lite mer uppmärksam än den som bara står. `Renderer.renderFrame` skickar med replikens text och vem som lyssnar.

### Teknik
- Lemmarna är `SkinnedMesh` på riktiga ben (`Bone`). Scenernas kod vrider samma höft, knä, axel och armbåge som förut.
- I den här versionen av three.js kan ett material inte delas mellan en stel yta och en som böjs. Varje lem får därför en egen tvilling av tygets material (`skinTwin`).
- `Renderer.clearScene` frigör skeletten när en scen lämnas.
- Antalet ritanrop per bild är oförändrat eller något lägre (terrassen i Belgrad 1223 → 1121, tronsalen 1021 → 956), eftersom en arm nu är ett stycke i stället för två.

### Kontrollerat och inte kontrollerat
- Nytt prov i `tests/check.cjs`: ”Figurerna · hela lemmar, eget kroppsspråk, fötter i golvet och orörda sittställningar”.
- Sett i bild: pojkarna i vila, gång och samtal, Kennedy och prinsessan i gång, Erlander, Kennedy, Tito och Haile Selassie i vila och i samtal, Karin, konstapeln, doktor Ragnarök, en soldat, June, Connys pappa och Korv-Olle i vila, kejsaren på tronen, middagsgästerna i Belgrad, miss Finch på knä och besättningen i förarkabinen.
- Inte kontrollerat: bildfrekvens på en riktig telefon. Böjliga lemmar räknas ut på grafikkortet och borde inte märkas, men det är inte uppmätt.

## Berghangaren och starten 04.15 (nyår 2026, efter ChatGPT:s genomgång)

Andra punkten på ChatGPT:s lista: metallytor, reflexer, ljusstrålar genom portarna, värmedaller från motorn och en mer filmisk start. Allt ligger i `js/scenes/scene3_hangar.js`, utom värmedallret som är en ny del av efterbehandlingen (`js/core/postfx.js`). Pusslen, flaggorna, klickytorna och replikerna är orörda.

### Bergrummet (gäller både den spelbara scenen och startsekvensen)
- **Blank plåt och blankt stål.** Rummet har fått en spegelbild (`hangarEnv`): lampraderna i valvet, det kalla arbetsljuset och, när portarna står öppna, gryningen. Planet, balkarna, portbladen, skåpen och det slipade golvet blänker av den. Bilden byggs en gång per spel, i två utföranden (stängda och öppna portar).
- **Ljusstrålar genom portarna.** När portarna öppnas silar gryningen in genom dammet (`makeShafts`): två knippen genomskinliga ytor som tillsammans ser ut som en ljuskropp både framifrån och från sidan, med dammkorn som glimmar. Strålarna växer i takt med att portbladen går isär.
- **Gryningen kastar skuggorna.** Med öppna portar är det den låga solen som ger skuggor, så att planet och pojkarna får långa skuggor tvärs över golvet. Med stängda portar är det arbetsljuset, som förut.
- **Lamporna hänger i sina sladdar** och pendlar när portarna rör sig. Under varje lampa ligger en ljuspöl på golvet.
- **Banljusen** är en enda punktsvärm med mjuk glöd i stället för 66 klot (65 ritanrop färre).
- En glipa i bergväggen längst till vänster, där himlen lyste igenom, är igensatt.

### Starten 04.15
Den gamla sekvensen hade tre kamerabilder, varav den mittersta under ett par sekunder visade en tom vägg, och motorn tände innan Conny hunnit säga ”Då rör vi den”. Nu är den omklippt:

| Tagning | Vad som syns |
|---|---|
| 1 | Bergrummet i gryningsljus: planet i helfigur, strålarna genom portarna |
| 2 | Nosen och huven framifrån, två hjälmar |
| 3 | Rakt bakifrån medan motorn varvar upp: utloppet glöder, luften dallrar |
| 4 | Väggklockan: sekundvisaren når tolv och minutvisaren slår om till 04.15 |
| 5 | Efterbrännkammaren tänder: låga med stötdiamanter, damm i tryckvågen, lampor som pendlar |
| 6 | Vid portstolpen: planet rullar förbi och vingen sveper över kameran |
| 7 | Ute vid banan med lång brännvidd: planet kommer ur den upplysta porten rakt mot kameran |
| 8 | Från sidan: nosen lyfter, stället fälls in, Tors Vrede stiger mot gryningen |

- **Bilderna väntar in replikerna.** Tagning 1–3 pågår medan pojkarna läser checklistan. Tändningen kommer när berättaren säger ”Klockan fyra och femton”, och då slår klockan om i bild. Utan röst tänder motorn efter 6,5 sekunder. Därefter går filmen 16,4 sekunder på klockan (`minTime` kan nu vara en funktion i `scenekit.js`).
- **Värmedaller.** `PostFX.setHeat(punkt, kamera, storlek, styrka)` lägger en fläck i bilden där luften skälver. Den nollställs vid scenbyte. Sedd framifrån ligger hettan bakom planet, och då dallrar bara luften närmast banan.
- **Bergrummet är möblerat som pojkarna lämnade det**, med stegen lagd längs väggen och slangen upprullad.
- **Vingspetsarna går fria.** Förut skar vänster vingspets genom portstolpen (0,85 m mot stolpens 1,05). Planet rullar nu 35 cm längre åt höger.
- **Berget utifrån** har fått klippvägg, toppar som bildar horisontlinjen, tallar vid foten, ljus som faller ut ur porten och dimma över fältet.

### Kontrollerat och inte kontrollerat
- Nytt prov i `tests/check.cjs`: ”Bergrummet och starten 04.15 · strålar, skuggor, replikstyrd tändning, fria vingspetsar och lyft”.
- Alla 51 scener laddade och ritade i en riktig webbläsare utan fel.
- Inte kontrollerat: bildfrekvens på en riktig telefon (strålarna är genomskinliga ytor som ritas ovanpå varandra, och gryningens skuggkarta är 2048 punkter bred), och hur sekvensen känns med riktiga röster. Tiderna är provade med påhittade repliklängder.

### Kvar på ChatGPT:s lista
Ravinerna i Katanga, flygningen med Phantom-planen, Linköping i natten, tronsalen och trädgården i Addis Abeba, Harpsund i regnet, flygningarna till Köpenhamn och Bryssel, epilogen, villans material och ljus samt Sputniks och lejonens rörelser. Statsmännens hållning och kroppsspråk är gjorda (se Figurerna), deras miljöer är det inte.

## Katanga, Phantom-planen och Linköping i natten (nyår 2026, punkt 3–5 på ChatGPT:s lista)

### Ravinerna i Katanga (`js/flyg/katanga.js`)
ChatGPT: ”Mindre regelbundna klippformationer, realistisk vegetation, rinnande vatten, damm och atmosfäriskt djup.” Bara det som syns är ändrat. Det planet kan slå i (väggar, klippnålar, stenbroar, kantens höjd) räknas på samma funktioner som förut, och ett prov jämför dem mot värdena före ombyggnaden.

- **Klippan:** lagerföljden bugtar och förkastar sig längs ravinen i stället för att ligga som linjaler. Väggarna har ljusare och mörkare partier, mörka rinnmärken från kanten och nischer i den övre halvan (ovanför flyghöjden).
- **Högslätten:** mesor och klackar en bit in från kanten. Själva kanten ligger kvar på radarhöjden, så regeln ”håll er under kanten” ser ut som den räknas.
- **Nedrasade block** på rasbranten och ute på ravinbotten.
- **Växtligheten:** miombo på slätten, glesa och flatkroniga träd. I september slår miombons nya löv ut kopparröda, och det gör de här också. Vid floden galleriskog, palmer och gräs. Buskar på klipphyllorna. Allt ritas i sex anrop.
- **Vattnet rinner:** ljusa strömfåror driver nedströms ovanpå floden.
- **Djup och damm:** tätare dis mot fjärran, tunna slöjor tvärs över dalen (de syns bara nerifrån ravinen) och damm som rivs upp efter planet när det går lågt.

Sant och påhittat: miombo är den skog som täcker större delen av Katanga, och den slår ut i rött och guld några veckor före regnen. Ravinens form är fortfarande påhittad.

### Flygningen med Phantom-planen (`scene4_fantomer` i `js/scenes/scene4_cockpit.js`)
ChatGPT: ”Molnen och Alperna ser förenklade ut. Mer detaljerade flygplansmodeller och trovärdigare rörelser.”

- **Alperna** är terräng med snögräns och molnhav i dalarna, tre remsor som rullar under planen och byter plats utan skarv. Förut var de en platt bild med vita trianglar.
- **Molnen:** upptornade moln på avstånd, slöjmoln högt upp och kondensstrimmor efter alla tre planen.
- **Phantom-planen** är ombyggda som flottans F4H-1 så som den såg ut 1961: måsgrå ovansida, vit buk, svart nos, uppvinklade yttervingar, nedhängande stabilisatorer, två utlopp under stjärtbommen, luftintag, fälltankar, NAVY och stjärnan. Under huven sitter två man, och den främre har röd hjälm i det ena planet och gul i det andra (berättaren säger att Lasse kunde se färgen på hjälmarna).
- **Rörelserna:** planen glider in bakifrån och underifrån, lägger sig vid var sin vinge och håller platsen med små rättningar som aldrig är i takt. Amerikanen vickar på vingarna när han svarar på engelska. När Lasse har fått sitt glosord viker båda av åt var sitt håll.
- **Sex kamerabilder** växlar, bland annat över ryggen på en Phantom och rakt framifrån. Förut var det tre som stod stilla.
- Scenen väntar in repliken ”Afterburner. Det ska jag skriva upp.” och får sedan fem sekunder till.

Sant och påhittat: flottan fick sina första Phantom-plan den 30 december 1960, och flygvapnet sina först i november 1963, så det är flottans färger som gäller. Mötet över Alperna är påhittat.

### Linköping i natten (`js/scenes/nattgata.js`, ny fil)
ChatGPT: ”Blöt asfalt, gatlyktornas speglingar, tidstypiska fasader, bilarnas kromdetaljer, avgaser och strålkastare.” Verktygen ligger i `window.Nattgata` och delas av Stora Torget, Shell-macken och SAAB-grinden.

- **Det har regnat.** Asfalt och kullersten är blanka och speglar natten. Gatlyktor, neonskyltar och skyltfönster har sina speglingar utdragna mot betraktaren, och BIO-neonen flimrar också i gatan. Pölar blänker till i lyktskenet.
- **Lyktorna** har gloria, ett sken i den fuktiga luften och nattfjärilar.
- **Fasaderna på Stora Torget** är putsade stenhus från sekelskiftet: sockel, gördelgesimser, fönsterbänkar och överstycken, hörnkedjor, brutet plåttak med takkupor och skorstenar. Klockan är tre på natten, så de flesta fönster är släckta och speglar torget. Två kvarter till skymtar längre bort åt båda håll.
- **Bilarna** har krom som speglar gatan, grill, strålkastarringar, dörrhandtag, lister och svarta nummerskyltar med vita tecken och länsbokstaven E.
- **Chevan** står på tomgång vid macken med tända lyktor och avgaser. När Bulten river runt rondellen ryker däcken, och polisbilen tänder lyktorna när den sätter efter.

### Kontrollerat och inte kontrollerat
- Nytt prov i `tests/check.cjs`: ”Ravinen, Phantom-planen och nattgatan · bara bilden är ny, väggarna står kvar och replikerna styr”. 24 av 24 prov godkända.
- Ravinen flugen på autopilot i en riktig webbläsare, utan fel och utan missar.
- Samma klickytor nås med riktiga musklick före och efter i de tre nattscenerna.
- Inte kontrollerat: bildfrekvens på en riktig telefon. Nattscenerna har fler genomskinliga ytor än förut, och ravinen har fler träd och block. Ingen människa har flugit ravinen med de nya träden i vägen för blicken.

## Harpsund i regnet, Addis Abeba och djuren (nyår 2026, punkt 6–7 på ChatGPT:s lista)

Tre nya verktygsfiler som fler scener kan använda:

- `js/scenes/regn.js` (`window.Regn`): blöta ytor som speglar himlen, regn i tre djup, ringar efter droppar, stänk, pölar, takdropp, droppar och rännilar på glas, molntäcke, skogsrand i dis, rök som driver.
- `js/scenes/gronska.js` (`window.Gronska`): träd, buskar, vass och gräs. Lövverket är ett mörkt inre med hundratals lövkort utanpå, och vinden räknas i grafikkortet. SceneKits `tree()` och `bush()` lämnar över hit, så Harpsund, Addis Abeba, gränsposten och epilogen har fått nya träd. Arterna är lövträd, björk, gran, palm, akacia, eukalyptus, cypress och falsk banan.
- `js/scenes/djur.js` (`window.Djur`): lejon, liten sällskapshund och taxen Sputnik, med det som gör dem levande.

### Harpsund (`js/scenes/scene5_harpsund.js`)
ChatGPT: ”Krusningar på sjön, regndroppar i vattenpölar, blöta träytor, lövverk som rör sig i vinden och vattendroppar på fönstren”, och dessutom en eka som gungar, dropp från stuprännan och piprök som driver.

- **Sjön:** små vågkammar vandrar mot land, vindbyar drar över ytan, regnet slår ringar, och den andra stranden är en skogsrand i dis med vass i förgrunden.
- **Marken:** genomblöt gräsmatta, mörkt grus, pölar med oregelbunden kant som speglar himlen, och ringar i varje pöl.
- **Verandan:** hängrännan droppar på åtta ställen, stupröret rinner hela tiden, och dropparna slår ringar på stenläggningen. Golvet och räcket är blanka av väta. En lykta under taket ger varmt ljus mot den grå morgonen.
- **Lövverket** rör sig i vinden: äppelträdet, björkarna, lönnen, granen, buskarna, vassen och gräset. Det är september, så björkarna har börjat gulna, och det ligger fallfrukt och löv i gräset.
- **Ekan** häver sig, rullar och svänger i förtöjningen. Det regnar ringar i slagvattnet tills ekan är öst. Öskaret ligger på toften, som repliken säger.
- **Piprök:** en blågrå slinga som stiger och driver ut under verandataket när pipan är tänd.
- **Fönstren:** droppar och rännilar på rutorna ovanför verandataket. Inne i arbetsrummet syns regnet falla utanför, rännilarna rinner på glaset, och det droppar från fönsterbrädan tills fönstret är stängt.
- Bilden följer nu flaggorna vid omladdning: öst eka, plockade äpplen och tänd pipa syns när man kommer tillbaka.

### Tronsalen i Addis Abeba (`scene4_addis` i `js/scenes/scene7_addis.js`)
ChatGPT: ”Lejonen, kejsarens klädsel, palatsets utsmyckning, fontänen och den tropiska vegetationen.”

- **Lejonen** är ombyggda med kropp, tassar, ansikte och yvig mörk man. De ligger vända mot besökaren. De andas, ser sig omkring med ryck och pauser, blinkar, vrider på öronen, slår med svansen och gäspar ibland. Det vänstra gäspar när Lasse säger att det gäspar.
- **Kejsaren** bär mörk mantel med guldkant över axlarna, kedja över bröstet, kragspeglar, fyra rader släpspännen och två ordensstjärnor. Hållning, repliker och allt han gör är orört.
- **Salen:** ådrad och blankpolerad marmor, matta med guldbård och medaljonger, förgyllda pelarhuvuden och väggfält, sköldar med korslagda spjut, processionskors bakom tronen, snidad krönbåge, fotpall, och solstrålar som faller in genom de höga fönstren.
- **Flaggan** har fått ett riktigt Juda lejon med krona, korsstav och vimpel.
- **Lulu** på sammetskudden andas, blinkar och viftar.

### Palatsträdgården (`scene7_tradgard`)
- **Fontänen:** bassäng med profilerad kant, svarvad pelare, en skål som svämmar över i åtta strålar, och ett stenlejon som sprutar en båge ur gapet. Vattnet rinner i strålarna, slår ringar där det landar och bär jakarandablommor.
- **Växtligheten:** jakarandor i blom med blommor på marken under, eukalyptus mot kvällshimlen, cypresser, palmer, falsk banan, bougainvillea på palatsväggen och rabatter längs gången.
- **Palatset:** pilastrar, bågar med omfattning och balustrad.

### Djuren (`js/scenes/djur.js`)
ChatGPT ville att Sputnik och lejonen skulle röra sig trovärdigare.

- **Sputnik** är nu en strävhårig tax med lång rygg, korta ben, skägg och buskiga ögonbryn. Han travar diagonalt i takt med sträckan (ett steg per tretton centimeter), kommer upp i fart och saktar in, och vänder sig mjukt. När han stannar nosar han i golvet eller ser sig omkring. Klappar man honom tittar han upp och viftar.
- **Hunden på Amalienborg och Lulu** är samma lilla hund med ny kropp. Den darrar med svansen mellan benen när den är rädd.

### Sant och påhittat
- Lejonen i Addis Abebas djurpark härstammar från kejsarens egna, och hanarna är kända för sin mörka man som går ner över bröstet och buken. Det är så lejonen i tronsalen ser ut.
- Eukalyptusen kom till Addis Abeba 1895 på kejsar Menelik II:s initiativ och präglar staden än. Falsk banan (enset) är en av Etiopiens viktigaste grödor.
- Släpspännen bärs på vänster bröst. Förut satt de på höger sida på alla figurer med medaljer, och det är rättat.
- Sköldarna, korsen och tronens utsmyckning är fritt gjorda efter etiopisk tradition, inte efter fotografier av den riktiga tronsalen.

### Kontrollerat och inte kontrollerat
- Nytt prov i `tests/check.cjs`: ”Harpsund, Addis Abeba och djuren · regnet, vinden och lejonen lever, och klickytorna står kvar”. 25 av 25 prov godkända. Provet är provat mot avsiktligt trasig kod på tre ställen (steglängd, gäspning, ringar i öst eka) och larmar varje gång.
- Alla 51 scener laddade och ritade i en riktig webbläsare utan fel.
- Samma klickytor nås med riktiga musklick före och efter i sju scener: Harpsund ute och inne, tronsalen, trädgården, palatsköket, villans hall och Amalienborg.
- Ritanrop före och efter: Harpsund 580 → 577, tronsalen 956 → 1 174, trädgården 494 → 637, villans hall 633 → 664.
- Inte kontrollerat: bildfrekvens på en riktig telefon. Tronsalen och trädgården ritar en fjärdedel fler delar än förut. Vinden i lövverken bygger på ett tillägg i grafikkortets program, och det är bara provat i en webbläsare på en dator.
- Inte kontrollerat: gränsposten och epilogen har fått de nya träden på köpet. De ritas utan fel, men jag har bara sett en stillbild av vardera.
- Ingen människa har spelat.

### Kvar på ChatGPT:s lista
Flygningarna till Köpenhamn och Bryssel, statsmännens kroppsspråk utöver hållningen, epilogen samt villans material och ljus.
