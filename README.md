# Stockholm - Total Invasion

Ett fysikbaserat krigsspel i webbläsaren, byggt med Three.js (grafik) och Rapier (stelkroppsfysik). Fototexturer och en del 3D-modeller hämtas från öppna källor när spelet startar. Resten av grafiken och allt ljud skapas i koden. Går en fil inte att hämta används en inbyggd ersättare.

## Spela i webbläsaren

https://vorrekutt-debug.github.io/grusby/

Sidan byggs om automatiskt när `main` ändras.

**Spela ihop:** tryck Skapa rum i menyn och skicka länken eller den koden på sju tecken till dina vänner (högst fyra spelare). Spelet går direkt mellan datorerna över WebRTC, utan egen server. Den som skapade rummet måste ha spelet öppet.

## Köra spelet på egen dator

Kräver Node 18 eller senare.

```
npm run dev
```

Kommandot bygger `index.html` och bygger om den när något i `src/` ändras. Öppna `index.html` i Chrome, Edge eller Firefox och ladda om sidan efter en ändring. Biblioteken hämtas från jsDelivr, så du behöver internet.

`index.html` ligger inte i repot. Ändra alltid i `src/`.

## Filerna

Filerna i `src/` sätts ihop i nummerordning till ett enda skript. Variabler är därför gemensamma, och en `const` måste ligga i en tidigare fil än koden som använder den vid start.

| Fil | Innehåll |
| --- | --- |
| `00-sida.html` | Meny, HUD och CSS |
| `01-militar-data.js` | Ammunition, vapen, fordon, material och ballistiska formler (ren data, inga beroenden) |
| `02`–`07` | Inställningar, himmel, texturer, partiklar, ljud |
| `07-vapenljud.js` | Vapenljud, explosioner och mekanik, beräknade vid start |
| `17-gevar.js` | AK-47 och PSG 90 efter riktiga mått, händer och modellverktyg |
| `08-fysikvarld-och-mark.js` | Höjder, granithällar, strömmen, vatten, kratrar, vägar |
| `04-himmel.js` | Himmel, moln, sol och måne, dygnets gång |
| `05-fototexturer.js` | Fotograferade PBR-texturer och lövverk, med beräknade som reserv |
| `08-geografi.js` | Gator, kvarter, vatten och höjder på kartan. `SPX` och `SPZ` är spelområdets gräns, utanför växer skog |
| `09-byggnader.js` | Stadshus med interiörer, stadsdelar (`rad`), brandstegar, kajer, broar, bärighet, sprickbildning och sovande hus |
| `10`–`12` | Rekvisita, växter och höghus, mack och Telefontornet |
| `13-mobler.js` | Möbler som läggs in när spelaren är nära ett hus |
| `09-z-kvarter.js` | Innerstadens kvarter, parker och markbeläggning runt de rivbara husen |
| `07-x-handgrepp.js` | Omladdning och handgrepp: stötar och glidningar genom resonatorbankar, egna för varje vapen |
| `17-a-kropp.js` | Händer, ärmar och kroppsdelar som mjuka nät ur avståndsfält |
| `13-z-arkitektur.js` | Hörntorn, burspråk, källare, vindar och båthus |
| `13-zz-landmarken.js` | Slottet, Gamla stans kyrkor, Riksdagshuset, Riddarholmskyrkan, Stadshuset, Centralstationen, Dramaten, Vasamuseet, af Chapman |
| `13-storstad.js` | Hus, broar, kajer, räls och landmärken utanför kärnan |
| `14-sjalvkorande-bilar.js` | Bilar och trafik |
| `15-explosioner.js` | Tryckvågor och skador |
| `16`–`17` | Spelaren (klättring, sår, förband) och vapnen |
| `17-h-arsenal.js` | Alla vapen i förrådet: modeller och data. Nytt vapen: en modell i `MK` och en rad i `ARS` |
| `17-vapenmodeller.js` | Inventariet `W`, eldgivning, raketer, bakblås, omladdning |
| `17-x-engangsvapen.js` | Pansarskott m/86 och Robot 57: handgrepp, kastade rör och robotens styrning längs förutsagd siktlinje |
| `17-y-projektiler.js` | Projektilerna till RPG-7, Carl Gustaf, pansarskott och Robot 57: bana, verkan, tempering och siktbilder. Ny projektil: en rad i `PROJ` |
| `17-z-laddning.js` | Omladdning i förstapersonsvyn, handgrepp för handgrepp |
| `20-bygge.js` | Sandsäckar, minor med olika utlösning (`BYGG`), kartan |
| `20-zz-karta.js` | Radiokartan, utsnitt och mål efter spelläge |
| `20-z-forsvar.js` | Gångbar mark vid Slottet och Centralen, Ksp 88, soldater som minerar, radio och eldledarkarta |
| `20-harry.js` | Harry B. James, rockbaren på Regeringsgatan |
| `23-z-tangenter.js` | Tangentlistan (Tab) och knapparna som visas i siktena |
| `23-z-snabb.js` | Färre ritanrop: egna material för instanser, små och skymda delar hoppas över |
| `24-a-marken.js` | Blå trianglar över egna soldater och fordon |
| `19-ras.js` | Husen utanför kärnan och landmärkena rasar av explosioner |
| `18-soldater.js` | Soldatmodell, träffzoner, AI med stridspar och ställningar i hus, vägsökning, ragdoll och projektilmotorn. Synkon, hörsel och rök styr vad fienden vet |
| `18-z-blod.js` | Blod: stänk på väggar och mark, pölar som växer och torkar |
| `19-utz-fasader.js` | Fönsteromfattningar, lister och gesimser i 3D på husen nära spelaren, kantsten |
| `19-sprang.js` | Gör husen i hela staden rivbara: byter fasadlådan mot riktiga byggdelar när ett hus träffas. Hesa Fredrik |
| `19-korbara-stridsvagnar.js` | Stridsvagnar med modulära skador, kulspruta och jägarladdningar |
| `19-vagnar.js` | Köra bil inifrån kupén |
| `19-ute.js` | Träd, lyktor och parkerade bilar runt spelaren, tågen |
| `19-z-batar.js` | Vågor, simning, dykning och båtar |
| `19-luftfart.js` | Fiendens pickuper, helikopter, luftvärn, stridsvagns-AI och JAS 39 Gripen |
| `20-fiendetyper.js` | Raketskyttar, motorcyklar, FPV-drönare, granatkastare och regissören `stepDir` |
| `20-krigslage.js` | Kompass, träffindikatorer, fjärran artilleri |
| `20-gatuliv.js` | Skyltar, linspända lampor, reklam, cyklar, vägspärrar, avspärrade gator och trafiken i den yttre staden |
| `18-z-ansikten.js` | Ansikten, hår, huvudbonader och utrustning per person |
| `20-prat.js` | Samtal (F), rop i strid, röster och vakter vid spärrarna |
| `20-sarade.js` | Svårt skadade soldater och civila, sjukvård (H), bärning och ambulanser |
| `20-skyar.js` | Stridsflyg, kondensstrimmor, luftvärn och front i fjärran |
| `13-zzz-sno.js` | Snö på mark, tak och träd, flingor och andedräkt |
| `20-zz-statistik.js` | Svårighet, medaljer, vågrapport och rekord |
| `20-vader.js` | Väder och ljus från menyn, regn, dis, strömavbrott och eko efter plats |
| `20-uppdrag.js` | Uppdraget: områden, fiendens placering och eldledning, vattentornet, minikarta |
| `20-faser.js` | Krigets fyra faser, luftvärn, gruppkommandon |
| `20-laser.js` | Laserutpekaren för Tomahawk: värmekamera, IR-laser, fem sekunders låsning och robotens bana |
| `22-efterbehandling.js` | Ambient occlusion, volymljus, TAA, färg, korn |
| `23-vapenforrad.js` | Vapenförrådet (J, eller F vid lastbilen): klasser, vapen, minor och utrustning |
| `24-spelslinga.js` | Kamera och huvudloop |
| `25-coop.js` | Co-op, värden bestämmer |
| `25-pvp.js` | Spelare mot spelare: zon, vapen på marken, poäng, ronder, lag |
| `25-x-markera.js` | Markera mål och platser för laget |
| `25-y-handelser.js` | Radar var femte sekund och händelser i flerspelarläge |
| `26-modeller.js` | Laddar glTF-modeller med reserv |

## Bra att veta

- **Röster:** replikerna läses av datorns svenska röst om en finns installerad. På Mac läggs den till under Systeminställningar → Hjälpmedel → Uppläst innehåll. Annars används en enkel talsyntes, och texten visas alltid.
- **Väder:** klar dag är grundläget. Dygn, duggregn och natt väljs i menyn.
- **Bara i eget spel:** sårade och sjukvård, vakter vid spärrarna och båtar. Co-op gäller läget Försvar.

## Externa filer

- Texturer och modeller från [Poly Haven](https://polyhaven.com), CC0.
- Ferrari 458 Italia av vicent091036, från three.js exempelmodeller. Modellen kräver att upphovspersonen anges.

## GitHub Desktop

1. File → Clone repository → fliken URL, klistra in `https://github.com/vorrekutt-debug/grusby`.
2. **Fetch origin / Pull origin** hämtar andras ändringar. Gör det innan du börjar.
3. Ändra i `src/`, skriv en kort beskrivning nere till vänster och tryck **Commit**.
4. **Push origin** skickar upp dina ändringar.

## Jobba flera samtidigt

1. Skapa en gren: `git switch -c mitt-namn/vad-jag-gor`
2. Ändra, testa i webbläsaren och committa.
3. Pusha och öppna en pull request mot `main`.

Dela gärna upp arbetet per fil, så slipper ni de flesta konflikter.
