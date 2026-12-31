# Grusby

Ett fysikbaserat krigsspel i webbläsaren, byggt med Three.js (grafik) och Rapier (stelkroppsfysik). All grafik och allt ljud skapas i koden, så det finns inga bild- eller ljudfiler.

## Köra spelet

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
| `09-byggnader.js` | Stadshus med interiörer, stadsdelar (`rad`), brandstegar, kajer, broar, bärighet, sprickbildning och sovande hus |
| `10`–`12` | Rekvisita, växter och zonerna utanför byn |
| `13-mobler.js` | Möbler som läggs in när spelaren är nära ett hus |
| `14-sjalvkorande-bilar.js` | Bilar och trafik |
| `15-explosioner.js` | Tryckvågor och skador |
| `16`–`17` | Spelaren (klättring, sår, förband) och vapnen |
| `17-h-arsenal.js` | Alla vapen i förrådet: modeller och data. Nytt vapen: en modell i `MK` och en rad i `ARS` |
| `17-vapenmodeller.js` | Inventariet `W`, eldgivning, raketer, bakblås, omladdning |
| `18-soldater.js` | Soldatmodell, träffzoner, AI med stridspar och ställningar i hus, vägsökning, ragdoll och projektilmotorn. Synkon, hörsel och rök styr vad fienden vet |
| `19-korbara-stridsvagnar.js` | Stridsvagnar med modulära skador, kulspruta och jägarladdningar |
| `19-luftfart.js` | Fiendens pickuper, helikopter, luftvärn, stridsvagns-AI och JAS 39 Gripen |
| `20-fiendetyper.js` | Raketskyttar, motorcyklar, FPV-drönare, granatkastare och regissören `stepDir` |
| `20-krigslage.js` | Kompass, träffindikatorer, fjärran artilleri |
| `20-uppdrag.js` | Uppdraget: områden, fiendens placering och eldledning, vattentornet, minikarta |
| `22-efterbehandling.js` | Ambient occlusion, volymljus, TAA, färg, korn |
| `23-vapenforrad.js` | Vapenförrådet (G) |
| `24-spelslinga.js` | Kamera och huvudloop |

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
