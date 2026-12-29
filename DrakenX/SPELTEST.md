# Draken X • Tors vrede

Den här provversionen bygger på julaftonsversionen med elva kapitel i `claude/akt2-till-8`. Starta i `DrakenX/index.html`. Berättelsen är en alternativhistoria med verkliga platser och påhittade händelser.

## Att spela

- **3D · Original** behåller flygningarna, träpanelen och de ritade föremålen på större skärmar. Välj **Utforska** för att se klickbara saker utan att behöva leta med muspekaren.
- **3D · Sparläge** begränsar upplösningen, stänger av skuggkartor och hoppar över den avancerade efterbehandlingen.
- **Radioäventyr** använder kapitelbilder och en lista med platser, personer och saker. De tre flygningarna och robotsekvensen berättas med vägval. Det här läget tar över om webbläsaren saknar WebGL. Alla lägen använder Three.js och kräver att skripten går att läsa in.
- På små skärmar visas separata knappar för verb, väska och dialog. Tryck på ett föremål för att välja det, sedan på målet. Välj **Gå till** för att avbryta valet.
- I **Fältbok** finns aktuellt mål, ledtrådar där sådana finns, senaste replikerna, ljudval och en väg tillbaka till startmenyn.

## Rösttest

Prologens fem berättartexter och TT-nyheten i villan har varsin AI-inspelning. På övriga ställen används enhetens talsyntes när en passande röst finns. Om du hör något märkligt, öppna Fältbok och skicka gärna replikens nummer, vad du hörde och vilken enhet du använde. Ett nummer identifierar samma replik även när filen byts ut.

- Undertexten kommer från scenen. I `js/tal/manus.js` matchas roll och text mot ett stabilt ID, språk och eventuell annan taltext. Ett tomt talfält markerar en stum handling. Dynamisk text utan träff går till den vanliga talsyntesen.
- `js/tal/inspelat.js` pekar ut grundinspelningarna. I `js/tal/extra.js` kan ett nytt paket lägga till eller ersätta enskilda filnamn. De är relativa till `assets/tal/`. Ge en ny tagning ett nytt filnamn så att webbläsaren hämtar rätt version.
- Lägg ihop posterna om flera paket importeras. Byt bara ut de ID:n som finns i det nya paketet. Ingen API-nyckel behövs i spelet.
- När en fil inte går att spela fortsätter repliken med talsyntes eller undertext. Tal kan stängas av även mitt i ett klipp.

## Prologen (december 2026)

- En ny bildsekvens i fem klipp ersätter den ursprungliga polygonprologen i alla tre spellägen.
- Berättarrösten följer bilderna. Spelaren kan läsa, hoppa till nästa replik, stänga av tal eller miljöljud, eller gå direkt till pojkrummet.
- Prologen gör ingen historisk utsaga om orsaken till olyckan. Den efterföljande berättelsen om de fyra misstänkta är uttryckligen fiktiv.
- Se [PROLOG.md](PROLOG.md) för källor och ändringar inför röstproduktionen.

## Karins Maskinservice

Lägg till `?dev=1&prov=karin` i speladressen för ett kort scenprov. Det har en egen sparning i `drakenx_karin_prov`. Efter provbänken kan du hoppa direkt till Nordsjön. Om du stannar kvar går det att göra hoppet genom att välja provbänken igen.

I hela äventyret ligger verkstaden bakom dörren längst till höger vid gillestugan. Verkstaden och nödläget före Bryssel använder klickbara målade närbilder i alla tre spelsätten. Det går att lämna bänken mitt i ett prov och att undersöka rummet redan innan man försöker ringa Bulten. En äldre sparning efter samtalet behöver ingen ny sladd.

Radioinslaget i hallen har en separat svensk uppläsningstext för webbläsaren. Provtagningen av nyhetsrösten är fristående och ingår inte i spelets ljud.

## Sparningar

Webbläsaren sparar lokalt på samma webbplats och i samma webbläsarprofil. Det finns ingen server eller synkning mellan telefoner. Om man öppnar spelet på en annan domän får det en annan lokal lagringsyta. Den äldre filen `drakenx_spar_v1` läses om en giltig `drakenx_spar_v2` saknas. Originalfilen lämnas kvar. Gamla sparningar kan redan innehålla föremål som tilldelades automatiskt i den tidigare versionen.

En sparning innehåller scenen, Lasses packning, de andra rollernas separata väskor, berättelsens flaggor, de senaste 32 replikerna och modelljärnvägens mekaniska tillstånd. Scenbyte och stabila ändringar ger nya sparpunkter. En pågående händelse kan behöva göras om. Flygningarna börjar om från aktuell scen. Enskilda bildrutor, ljudpositioner och gångvägar sparas inte.

För att hoppa direkt till en scen vid utveckling, lägg till `?dev=1` i speladressen och öppna fältboken. Testläget har en egen sparfil, `drakenx_test_v2`. Vid scenhopp kan det också fylla på packningen i vissa scener. Använd vanligt läge för att verifiera vad spelaren själv behövt hämta.

## Köra testerna

Kör från katalogen DrakenX med Node.js 20 eller senare. Testerna använder samma version av Three.js som spelet. Installera den lokalt för test om den saknas.

```sh
npm install --no-save --no-package-lock three@0.128.0
node tests/check.cjs
```

Alternativt kan miljövariabeln `THREE_PATH` peka på en lokal CommonJS-fil för Three.js r128. Kör `node tests/flights.cjs` för enbart flygningarna.

Testprogrammet laddar samma skript som spelet. Det bygger scenernas geometri med Three.js, använder synliga mål, flyttar figuren, väljer repliker och läser riktiga sparobjekt ur en simulerad webbläsarlagring. Det kör två hela vägar från prolog till epilog. Den ena vägen går via radioäventyret, flipperrekordet, komplimangen om Roxen och mässingsnyckeln. Den andra vägen går via skolväskan, mörkrumsfotot, spelets inbyggda automatiska provflygning, lerhjärtat och flaskan från Belgrad. Det provar även att återvända till tåget, hangaren och flera personbyten, ladda om vid båda dialogvalen i Bryssel och avbryta talet.

Klockan är accelererad och ljud, grafikdrivrutin och DOM ersätts i dessa tester. Manuell flygkänsla, verklig bildfrekvens, ljudkvalitet och layout på olika telefoner behöver bedömas på riktiga enheter. Två vägar täcker inte alla kombinationer av frivilliga pussel.
