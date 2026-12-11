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
