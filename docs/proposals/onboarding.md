# Voorstel: Onboarding

> Status: **voorstel**. De backenddelen (§5) staan in de repo
> `pop-a-loon-backend`; de extensiedelen (§4) zijn nog niet gebouwd.

## 1. Het probleem

Nieuwe gebruikers installeren Pop-a-loon en zien daarna niets gebeuren. De
eerste ballon komt pas na 1 seconde tot 10 minuten, en niemand legt uit dat je
moet wachten. Gebruikers begrijpen niet wat de extensie doet en haken af.

Bron: feedback uit het echte leven. Er zijn nog geen cijfers en we meten dit
voorlopig niet.

## 2. Het idee in één zin

Direct na de installatie opent één welkomstpagina, die in een paar seconden
uitlegt wat Pop-a-loon is en de gebruiker meteen een echte ballon laat poppen,
die ook telt.

## 3. Hoe het voor de gebruiker voelt

1. **Installatie.** Er opent één tabblad met de welkomstpagina (alleen bij een
   nieuwe installatie, niet bij een update).
2. **Uitleg.** Eén zin: _"Balloons appear while you browse. Pop them!"_ en een
   knop **I'm ready**. Een kleine link **Skip** staat eronder, niet opvallend.
3. **Eerste ballon.** Na de klik stijgt een ballon traag op vanaf de onderkant
   en wiegt zachtjes. De gebruiker wacht even, net als later tijdens het
   surfen: "ballonnen komen naar jou toe".
4. **Pop.** De echte pop-animatie speelt, de teller gaat van 0 naar 1 en de
   badge op de werkbalk springt mee.
5. **Felicitatie.** _"Your first pop! The rest will find you while you
   browse."_ Daaronder, alles optioneel:
   - **Pin het icoon**, met een pijl naar de werkbalk, zodat de teller zichtbaar
     blijft;
   - **Naam voor het leaderboard**: één veld, ingevuld als er al een naam is.
     Negeren kost niets;
   - **Parties**: één regel met een verwijzing naar het tabblad Party in de
     popup.
6. **Tweede ballon.** Die komt binnen 30–90 seconden op een gewone website,
   zodat de gebruiker niet blijft denken "en nu?".

Taal: Engels, zoals de rest van de extensie.

### Waarom de eerste pop telt

Een oefenballon die niet telt, voelt als een demo die je vergeet. Een badge met
**1** voelt als een begin (_endowed progress effect_: wie al gestart is, gaat
eerder door).

### Waarom geen popup

- De popup openen via code (`action.openPopup()`) werkt niet betrouwbaar zonder
  klik van de gebruiker. Na een pop op een webpagina is dat nog onzekerder.
- Het actieve tabblad na de installatie is bijna altijd de store-pagina (Chrome
  Web Store, addons.mozilla.org). Daar mogen extensies geen scripts uitvoeren,
  dus daar kan geen ballon verschijnen.

De welkomstpagina is een pagina van de extensie zelf, dus daar werkt het altijd.

### Waarom geen nep +1

- **Alleen in de extensie**: de score van de server wint, dus bij de volgende
  synchronisatie springt de teller terug naar 0.
- **Op de server bij het aanmaken van de gebruiker**: dat is een punt voor een
  pop die nooit gebeurde, ook voor wie de onboarding overslaat. Het vertroebelt
  de pop-statistieken en de link "ik popte, ik kreeg een punt" verdwijnt.

## 4. Wijzigingen in de extensie

Geen nieuwe dependencies. Zoveel mogelijk bestaande code hergebruiken, zodat de
build klein blijft.

| Onderdeel           | Wijziging                                                                                                                                   |
| ------------------- | ------------------------------------------------------------------------------------------------------------------------------------------- |
| `webpack.config.js` | Nieuwe entry `welcome` met een eigen `HtmlWebpackPlugin` (zoals `popup`).                                                                   |
| `src/welcome/`      | De pagina zelf. Hergebruikt de Tailwind-stijl en UI-componenten van de popup en het formulier `UpdateUser`.                                 |
| Ballon en animatie  | De echte ballonklassen (`src/balloons`) en pop-animaties (`src/pop-animations`), zodat de onboarding-pop er net zo uitziet als een echte.   |
| `background.ts`     | Bij `onInstalled` met `reason === 'install'`: vlag `onboarding` zetten en `welcome.html` openen.                                            |
| `background.ts`     | Zolang `onboarding` aan staat: geen ballon spawnen op een willekeurig tabblad.                                                              |
| `background.ts`     | **I'm ready** vraagt de background om de ballon in het welkomsttabblad te spawnen, met het token dat al klaarstaat.                         |
| `background.ts`     | **Skip**, het tabblad sluiten of de pop zelf: vlag wissen. Sluit of skipt de gebruiker, dan verschijnt de ballon gewoon tijdens het surfen. |
| Badge en teller     | De bestaande flow via `incrementCount` werkt de badge al bij; de welkomstpagina luistert naar de nieuwe teller om de felicitatie te tonen.  |

### Speels, zonder extra gewicht

- Ballon die traag opstijgt en wiegt (CSS).
- Teller die van 0 naar 1 tikt (CSS).
- Een pijl naar de werkbalk voor het pinnen, in plaats van een blok tekst.
- Lichte, vrolijke teksten. Geen goedkoop ogende effecten en nooit een
  onderbreking.

### Randgevallen

| Geval                                                                    | Gedrag                                                                                                                                                                    |
| ------------------------------------------------------------------------ | ------------------------------------------------------------------------------------------------------------------------------------------------------------------------- |
| De server is nog niet bereikbaar of het account bestaat nog niet         | De pagina toont "Getting your first balloon ready…" en wacht op de background.                                                                                            |
| Het onboarding-token is verlopen (na 5 min)                              | De background haalt een nieuw schema op; de server geeft opnieuw een direct token (regel voor 0 pops).                                                                    |
| Te verifiëren: kan `spawn-balloon.js` op de extensiepagina zelf draaien? | `scripting.executeScript` werkt niet op extensiepagina's. De welkomstpagina moet de ballon zelf laden, of het script als `<script>` toevoegen. Uitzoeken tijdens de bouw. |

## 5. Wijzigingen in de backend

### 5.1 Spawn-schema op basis van het aantal pops

In `getOrCreateSpawnSchedule` (`api/utils.ts`), alleen bij het **aanmaken** van
een nieuw schema:

| Pops van de gebruiker | Ballon verschijnt         | Tijd om te poppen |
| --------------------- | ------------------------- | ----------------- |
| 0 (onboarding)        | meteen                    | 5 minuten         |
| 1 (tweede ballon)     | na 30–90 s                | 30 s, zoals nu    |
| 2 of meer             | na 1 s – 10 min, zoals nu | 30 s, zoals nu    |

- **Moeilijk te misbruiken.** Elke regel geldt één keer per account, want het
  aantal pops stijgt alleen.
- **De pop blijft echt.** Hetzelfde token en dezelfde `/count/increment`, dus
  score, leaderboard en parties hebben geen uitzonderingen nodig.
- **De spawn-rate-schuif** van de gebruiker blijft gelden voor de tweede ballon:
  die kan het alleen trager maken, nooit sneller.
- Bestaande gebruikers met 0 pops krijgen ook meteen een ballon. Dat is
  onschuldig, eerder een hulp.

**Kost.** Eén extra leesopdracht per schema (dus per ballon), niet per pop. De
telling stopt bij 2, dus voor de meeste gebruikers is het een kleine opzoeking.
De registratie van een pop (`/count/increment`) verandert niet.

### 5.2 Index op `CountHistory.user`

`CountHistory` heeft in de code geen index op `user`, alleen op `partyId`.
`getUserCount` draait bij **elke pop** en doorzoekt daardoor waarschijnlijk de
hele collectie. Dat bestond al, maar de nieuwe telling uit §5.1 zou er ook last
van hebben.

Oplossing: `schema.index({ user: 1, type: 1 })`. Die past bij de `$match` en de
`$group` van `getUserCount` en bij de nieuwe telling.

- Controleer in productie eerst `db.counthistories.getIndexes()`: misschien
  bestaat er al een index die met de hand is aangemaakt.
- Een index bouwen op een grote collectie duurt even. Deploy op een rustig
  moment.

## 6. Fasering

1. **Backend** (§5): index en spawn-regels. Werkt los van de extensie: ook
   zonder welkomstpagina krijgen nieuwe gebruikers hun eerste ballon meteen.
2. **Extensie** (§4): welkomstpagina en de `onboarding`-vlag.
3. **Later**: meten (bijvoorbeeld een uninstall-enquête of "eerste pop binnen
   X minuten").

## 7. Open punten

- De getallen (5 min om te poppen, 30–90 s voor de tweede ballon) zijn
  schattingen, niet getest.
- De tweede ballon komt niet vóór 30 s: Chrome-alarmen gaan nooit eerder af. Een
  kortere wachttijd zou het alarm later laten afgaan dan `spawnAt` en zo een
  deel van de 30 s om te poppen opeten.

### Waarom 5 minuten en niet 30

Mislukt een spawn (bijvoorbeeld op de store-pagina, waar extensies niets mogen
uitvoeren), dan probeert de huidige extensie het pas opnieuw als het token
verloopt (`refreshSpawnToken`). Met 30 minuten zou een nieuwe gebruiker zonder
welkomstpagina een half uur wachten, langer dan nu (1 s – 10 min). Met 5 minuten
komt de volgende poging snel, en wie langer op de welkomstpagina blijft, krijgt
gewoon een nieuw direct token.

Gevolg: een gebruiker met 0 pops die elke ballon negeert, krijgt ongeveer elke
5 minuten een ballon. Dat is vergelijkbaar met nu (gemiddeld ongeveer 5 min) en
stopt na de eerste pop.
