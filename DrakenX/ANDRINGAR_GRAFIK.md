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
- Kontrollerat: Märklins artikelnummer och teknik 1961; Harpsund ligger vid Harpsundssjön och ekan är en tradition från Erlanders tid; fem J 29 lämnade Sverige den 30 september 1961; alliansfria mötet hölls i Belgrad 1–6 september 1961 och kejsaren var där; Jaguar E-Type kom 1961; Hammarskjöld fick fredspriset 1961.
- Fritt påhittat eller förenklat: allt som rör prototypen, BALDER, tidsschemat för flygningen, Phantomplan över Europa 1961, antalet fönsterrutor på Amalienborg, Titos fest, palatsets inredning i Addis Abeba, Harpsunds planlösning och polislotteriet.
- Danskan hos Kampmann och de enstaka orden på serbokroatiska och amhariska är skrivna utan modersmålsgranskning.

### Kända begränsningar
- Allt är provspelat av en robot som klickar sig igenom varje kapitel i en webbläsare utan grafikkort (mjukvaru-WebGL), och jag har tittat på stillbilder av varje scen. Ingen människa har spelat igenom den här versionen, och rösterna (webbläsarens talsyntes) har jag inte kunnat lyssna på.
- Mellansekvenserna väntar ut sina bilder även om replikerna tar slut fort; det kan behöva justeras när man hör tempot med riktiga röster.
- Villans äldre pussel (badrummet, köket, mörkrummet, Bultens nummer) är orörda i sak.
