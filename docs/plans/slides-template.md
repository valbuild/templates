# Forslag: presentasjonsmal (`tanstack/slides`)

Status: **forslag, ikke godkjent.** Ingenting er bygget ennå.

En mal som lar `npm create @valbuild` lage en presentasjon som en Val-app.
Den bygger på det som virker i `val-software-factory-pres-2026-1`, men skal
passe alle slags foredrag, ikke bare ett.

## 1. Hvor malen bor

- **`tanstack/slides/`**, et eget prosjekt laget fra `tanstack/minimal`
  (samme Val-versjoner: `@valbuild/tanstack` 0.160.0, MCP, Studio på `/val`,
  `settings.val.ts` uendret som `{}`).
- Bruker **ingenting fra `shared/`**. Full-malens designsystem er laget for
  nettsider. En slide har andre mål (alt i `cqw`) og andre komponenter. Malen
  står ikke i `templates.json` og blir ikke berørt av `sync.mjs`.
- Ny oppføring i `catalog.json`: `id: "tanstack-slides"`, navn «Slides»,
  funksjonene `mcp` og `imageUploads` (samme filer som i Minimal), ikon og
  skjermbilder i `catalog/`.
- Ny CI-jobb i `.github/workflows/check.yml`, med de samme sjekkene som en
  Minimal-mal.

## 2. Innholdsmodellen: layouter med regioner, og blokker i regionene

Dagens deck har én fast slidetype per bruk (`cover`, `list`, `columns`,
`code`, `pricing`). Det gir pene slider, men hver ny slags slide krever kode.
Det motsatte, frie blokker overalt, gir redaktøren for mye å bestemme selv,
og slidene blir ujevne.

**Forslaget er begge deler, i to nivåer:**

1. **Layout** (`s.discriminatedUnion("layout", …)`) bestemmer hvordan sliden
   er delt opp: hvilke regioner den har, og hvor de står.
2. **Blokker** (`s.discriminatedUnion("type", …)`) er det som står i hver
   region. Det er de samme blokkene i alle layoutene.

Layoutene står for designet og blokkene for innholdet. Nye blokker virker i
alle layouter, og en ny layout får alle blokkene gratis.

### Layouter

| layout      | regioner                               | bruk                                 |
| ----------- | -------------------------------------- | ------------------------------------ |
| `title`     | `kicker`, `title`, `subtitle`, `body`  | forside, avslutning                  |
| `section`   | `kicker`, `title`                      | kapittelskille                       |
| `content`   | `title`, `body`                        | vanlig slide: overskrift + blokker   |
| `columns`   | `title`, `left`, `right`, `ratio`      | to kolonner, også sammenligning      |
| `media`     | `title?`, `media`, `caption?`, `fit`   | bilde eller video i full størrelse   |
| `statement` | `text`, `attribution?`                 | ett stort utsagn eller sitat         |

`title`, `kicker` og lignende er vanlige strengfelt. `body`, `left` og `right`
er `s.array(blockSchema)`.

### Blokker

| type     | felt                                                                          |
| -------- | ----------------------------------------------------------------------------- |
| `text`   | `s.richtext` (avsnitt, fet, kursiv, lenker, inline-kode)                      |
| `list`   | `style`: bullets / numbered / steps / cards, `items` (tittel, tekst, bilde?) |
| `image`  | `s.image(imagesVal)`, `fit`: contain / cover, bildetekst                      |
| `video`  | `s.video(videosVal)`, autoplay, loop, muted                                   |
| `code`   | `s.code()` med språk, linjer som skal fremheves                               |
| `quote`  | sitat, hvem som sa det, rolle                                                 |
| `table`  | kolonnetitler og rader (`.validate`: like mange celler i hver rad)           |
| `stat`   | stort tall, etikett og forklaring (for eksempel «23 %» og «færre feil»)      |

Prising (`pricing` i dag) blir `list` med `style: "cards"`, der et kort kan
markeres som «fremhevet». En sammenligning blir `columns` med for eksempel to
lister eller en tabell. Da trenger vi ikke egne slidetyper for dem.

### Felles felt på hver slide

- `slug`: `s.string().regexp(/^[a-z0-9-]+$/, "…")`. Unik i decket (`.validate`
  på arrayen, slugs lest med `val.raw()`, som i dag).
- `notes`: `s.richtext`, talernotater. Se punkt 5.
- `tone`: `default` / `inverted` / `accent`. Fargene kommer fra temaet.
- `background`: valgfritt bilde (`s.image`), med `overlay`: none / dim / tint.
- `hidden`: boolsk. Sliden blir i decket, men hoppes over når man presenterer.

### Hva redaktøren ser i Studio

- Decket er en liste med slider som kan dras. Hver rad viser slidens tittel
  (en `preview` på arrayen), slik at rekkefølgen er lett å se.
- Ny slide: velg layout i en nedtrekksliste. Bare feltene og regionene til den
  layouten vises.
- I en region: «Legg til» → velg blokktype. Blokkene i en region kan dras.
- Med `canvas=1` står sliden ved siden av skjemaet, og «Open Val Studio» på en
  slide åpner Studio på akkurat den sliden.
- To nivåer er det dypeste det blir: slide → region → blokk. En blokk
  inneholder aldri andre blokker.

## 3. Én eller flere presentasjoner per app

**Forslag: flere.** Et router-modul `src/routes/$deck.val.ts`
(`s.router(tanstackRouter, deckSchema)`) har én presentasjon per nøkkel
(`/min-tale`). Det er standard Val-måten å ha flere sider av samme slag, og
Studio viser presentasjonene som sider.

Ruter:

| rute                         | hva                                                        |
| ---------------------------- | ---------------------------------------------------------- |
| `/`                          | går rett til presentasjonen hvis det bare er én, ellers en liste |
| `/$deck`                     | første slide                                               |
| `/$deck/$slide`              | en slide etter slug                                        |
| `/$deck/presenter/$slide`    | presentasjonsvisningen: neste slide, notater, klokke       |
| `/$deck/print`               | alle slider etter hverandre, til utskrift og PDF           |

Malen kommer med én eksempelpresentasjon som viser alle layoutene og
blokkene. Hvis du heller vil ha én presentasjon per app, blir modulen et vanlig
objekt og rutene uten `$deck`. Det er en enkel endring nå, men vanskelig senere.

## 4. Tema: egen modul, ikke settings

`settings.val.ts` er for Studio (og må være et rent objekt, se AGENTS.md), så
utseendet går i **`src/content/theme.val.ts`**:

- farger: `background`, `foreground`, `accent`, `muted` (`#rrggbb`, med
  `.validate`), og `inverted` / `accent`-tonene regnes ut fra dem;
- fonter: `heading` og `body`, valgt fra en liste med systemfonter og
  noen få fonter som følger med malen (`public/fonts`), pluss `code`;
- `logo`: `s.image(imagesVal)`, valgfri, vises i et hjørne (`logoPosition`);
- `footer`: valgfri tekst, og om slidenummeret skal vises;
- `aspectRatio`: `16:9` (standard) eller `4:3`;
- `transition`: `none` (standard) eller `fade`.

Temaet blir CSS-variabler på `.stage`. Hver presentasjon kan overstyre
temaet med egne verdier (valgfritt felt `theme` i decket), slik at samme app
kan ha én presentasjon for kunde A og én for kunde B.

## 5. Talernotater

Val-moduler lastes som egne JavaScript-filer i nettleseren
(`ValModulesClient`), og innholdet ligger i repoet. **Notatene kan derfor ikke
gjøres virkelig hemmelige** uten innlogging, og det hører ikke hjemme i en mal.

Forslag:

- Notatene vises **bare i presentasjonsvisningen**, aldri på publikumssidene
  (heller ikke på mobil).
- README og AGENTS.md sier tydelig at notatene ikke er hemmelige: alle som
  leser kildekoden eller nettverkstrafikken kan finne dem.

## 6. Skalering, styring og synk (flyttes over fra dagens deck)

Dette virker, og flyttes over nesten som det er:

- `.stage` med `container-type: inline-size`, alle mål i `cqw`. Samme markup er
  fullskjerm, forhåndsvisning, miniatyr i oversikten og side i utskriften.
- Taster: piler, Space, Home og End; O = oversikt, N = notater (bare i
  presentasjonsvisningen), F = fullskjerm, P = presentasjonsvisning i eget vindu.
- Sveip på touch, kontrollene skjules når musa står stille, og
  `BroadcastChannel` holder åpne faner på samme slide.
- `<title>` og OG-tagger på serveren med `createServerFn`.
- CSS-reset med `:where(...)`, uten `hyphens: auto`.

## 7. Nytt

- **Punkt for punkt:** `list` får `reveal: boolean`. Frem-tasten viser neste
  punkt før den går til neste slide. Steget står i URL-en (`?step=2`), så
  synk og presentasjonsvisningen følger med. Oversikten, utskriften og
  forhåndsvisningen i Studio viser alltid alle punktene.
- **Overganger:** bare `fade`, med View Transitions der nettleseren har det. Ingen
  overgang med `prefers-reduced-motion: reduce`. Video spiller da heller ikke
  av seg selv.
- **Utskrift og PDF:** `/$deck/print` har én slide per side (`@page` i
  slidens størrelse). PDF lages med nettleserens «Skriv ut → Lagre som PDF».
  Ingen PDF-generering på serveren og ingen ekstra avhengigheter.
- **Tilgjengelighet:** hver slide er `<section aria-roledescription="slide"
  aria-label="3 av 23: …">`. En `aria-live`-region sier fra når sliden byttes.
  Kontrollene er ekte knapper med fokusmarkering. Alt-tekst kommer fra
  bildebiblioteket og kan overstyres. Kontrasten mellom tema-fargene sjekkes med
  `.validate` (WCAG AA for tekst).
- **Syntaksfarger:** `s.code()` blir aldri stega-kodet, så koden kan fargelegges
  trygt. Forslag: `shiki` på serveren, med et lite fast utvalg språk
  (ts, tsx, js, json, css, html, bash, python), slik at det ikke blir noe
  ekstra i nettleseren.

## 8. Filer (omtrent)

```
tanstack/slides/
  val.config.ts  val.modules.ts  settings.val.ts
  src/routes/
    __root.tsx  _site.tsx  index.tsx
    $deck.val.ts                  presentasjonene (router-modul)
    $deck.tsx  $deck.index.tsx  $deck.$slide.tsx
    $deck.presenter.$slide.tsx  $deck.print.tsx
    val/…  api/…                  som i Minimal
  src/content/theme.val.ts
  src/media/images.val.ts  videos.val.ts
  src/deck/                       schema, layouter, blokker, styring, synk, meta
  src/styles.css
```

## 9. Sjekket mot dagens deck (`val-software-factory-pres-2026-1`, `41bd40a`)

Hver slidetype i dag, og hvor den havner i den nye modellen:

| i dag                                                | i malen                                                        |
| ---------------------------------------------------- | -------------------------------------------------------------- |
| `cover` (kicker, title, tagline, text)               | layout `title`                                                 |
| `list` (style, items, intro, callout)                | layout `content` med blokkene `text`, `list` og `callout`      |
| `columns` (cards / rows, heading + items)            | layout `columns`, eller `list` med `style: "cards"`, der et kort har tittel og punkter |
| `code` (code, points, status)                        | layout `columns`: `code` til venstre, `list` til høyre         |
| `pricing` (amount + label, points, note)             | `stat`-blokker i `columns`, eller kort med pris                |

Endringer i forslaget etter sammenligningen:

- **Decket har `title` og `description`** øverst, som i dag. De brukes i
  `<title>` og OG-taggene, og på listen over presentasjoner.
- **Ny blokk `callout`** (`lead` og `text`), fordi `list.callout` brukes i dag.
- **`tagline` blir med i alle layouter** som et valgfritt felt under tittelen,
  slik som i `Frame` i dag.
- **Grenser på listene med `.validate`**, som `between(min, max)` i dag. En
  region får for eksempel høyst 4 blokker, og en liste høyst 9 punkter, slik
  at innholdet alltid får plass på sliden.
- **`notes` blir `s.string().multiline()`**, som i dag, og ikke rik tekst.
  Notatene er enklere å skrive og å lese i presentasjonsvisningen.
- **Fonter:** i dag lastes de fra Google Fonts i `_site.tsx`. Malen skal heller
  ha med fontfilene selv, slik at ingen tredjepart får vite hvem som ser
  presentasjonen, og slik at den virker uten nett.
- **Kode:** dagens fargelegging gjelder bare skall-kommandoer. `shiki`
  dekker de samme tilfellene gjennom `bash`.
- **Gjenbrukes nesten som de er:** `Deck.tsx`, med hookene `useKeyboard`,
  `useSync`, `useIdle`, `useSwipe` og `useElapsed`, `meta.ts` og CSS-en for
  `.stage`. Det eneste som endres er at notatene ikke lenger vises på mobil i
  stående format, og at navigasjonen tar med `$deck` og `?step`.

## Spørsmål

1. **Arkitektur:** Er du enig i «layouter med regioner + felles blokker»?
2. **Én eller flere presentasjoner per app?** Jeg foreslår flere
   (router-modul).
3. **Notater:** Holder det at de bare vises i presentasjonsvisningen, og at
   vi sier tydelig fra om at de ikke er hemmelige?
4. **Mirror og admin.val.build/new:** Skal malen bare tilbys i
   `npm create @valbuild` nå, eller også ha et mirror
   (`valbuild/template-tanstack-slides`)? Mirroret krever et nytt repo og
   tilgang til tokenet, og det må gjøres av dere.
5. **Navn og språk:** Malen heter «Slides» i katalogen. Skal eksempelinnholdet
   være på engelsk, slik de andre malene er?
6. **Syntaksfarger:** Er `shiki` på serveren greit som ny avhengighet?
