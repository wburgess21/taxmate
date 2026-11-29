# TaxMate video branding

Everything an agent needs to make TaxMate videos that look, sound and land like the launch film, the social cut and the 15-second cut. Read it all before writing a frame.

## The idea in one line

A UK tax calculator, presented with the total, unblinking gravity of a frontier-AI model launch, and cut like a Rockstar trailer. The humour comes from the contrast, so the film itself never winks. Nobody in the film knows it's funny.

## Working with the owner

- **No questions, no drafts.** Build from TaxMate's real assets and figures. Render it, verify it yourself (see Verification), and hand over only the finished files.
- **They like** the deadpan gravity, the hard-cut word runs on black, the silence before the logo, and small-print jokes. The favourite moment is the run of single words on black ("Take Home Pay." … "Every." "Penny.") into half a beat of silence, then the logo.
- **They don't want:**
  - 3D or three.js. A full three.js "luxury product reveal" was made and rejected, and a three.js figure built from primitives for "The Accountantless" was called "shit 3D like Roblox". If a piece needs characters and places, draw them as a flat 2D cartoon (see "Illustrated spots"). Hyper-real 3D would need real models, which the pipeline doesn't have.
  - The "Time to understand your tax bill" benchmark chart. It was removed from every film at their request; don't bring it back.
  - Fact-explainer spots. "Sixty" (the 60% band, played as a revelation) was made and discarded.
  - Rates dressed up as jokes, and slow narration. "Heist" (crew cards captioned with mileage and home office rates) and "Documentary" (a hushed wildlife narration) both missed.
  - A hard change in the music between the logo and the tag.
  - Type that moves while it's small.
- **What lands is the movie trailer.** "Trailer" (“Their own receipts.”, the spoof rating card, “Based on a true story. Yours.”) and "Sequel" (“31 January II”, “This time, it’s personal.” → “(Allowance.)”, “I should have started in April.” — Everyone) are the bar. They share trailer framing, fast slams, and a pun or twist reveal every few seconds, with the tax detail as the punchline rather than the content. A third batch ("World", "July", "Breakup": an "In a world…" frozen allowance, the 31 July payment on account as a summer blockbuster, a break-up with your shoebox over Making Tax Digital) was turned down and removed. Formula alone isn't enough: the joke has to be as strong as "Their own receipts."
- **The end card stays beige** (cream). A green end card with a white logo was tested and turned down.
- **The logo stays still.** The website's logo spin (`SpinCoins`) was tried on the end card (`coinMark()` in `kit.js`, `?logo=spin` in the 15-second cut) and not adopted. Keep the flat mark popping in.

## Voice and copy

**Tone.** Calm, grave, certain: the voice of an organisation announcing something historic. Then one deflating line, delivered just as gravely.

**Joke shapes that work.** Every joke must be true.

| Shape | Example |
| --- | --- |
| History, played straight | "London, 1799. Income tax is introduced to pay for a war with Napoleon." → "*It was meant to be temporary.*" |
| A scare quote with a label | "“Temporary.”" with the label "The plan at the time" |
| A dramatic number, then a shrug | "60%" → "*Yes, really.*" |
| A single word as a verdict | "Enough." |
| The callback tag | "Income tax was meant to be temporary." → "*The confusion can be.*" (in gold) |

**Hard rules for copy:**
- **Real figures only.** Take every rate and threshold from `lib/taxRules.ts` (2026/27 at the time of writing), and calculate examples with its functions, for example `takeHomePay({ salary: 45000, region: "rUK" })`. Update the figures each tax year. Say "England, Wales and Northern Ireland" when a figure is rUK-only.
- **Privacy claims** must match the site FAQ (`lib/content.ts`) word for word in meaning: "Your numbers never leave your device. No account. Nothing sent to us."
- **No invented quotes or attributions** to real people or organisations. Use labels ("The plan at the time") instead.
- **Third parties.** Never name or disparage competitors, and never use Anthropic's, HMRC's or any other organisation's name as an endorsement or logo. HMRC can be mentioned as a fact ("Limited by HMRC" was fine as an obvious joke; "HMRC-approved" never is).
- **No "free".** The app has paid features (TaxMate Plus), and claims about price need the owner's sign-off.
- **Platform line:** "On iPhone and iPad." or "Available today on iPhone and iPad." **Domain:** taxmate-app.com.

**Approved true facts:**
- Income tax was introduced in 1799 by William Pitt the Younger, to fund the wars with France.
- 2026 − 1799 = 227 years.
- Personal Allowance £12,570. Basic rate 20%. Higher rate 40% from £50,270. Additional rate 45% from £125,140.
- The allowance runs out at £125,140, so the effective income tax rate between £100,000 and £125,140 is 60% (62% with employee NI at 2%, rUK).
- Employee NI is 8% / 2%.
- £45,000 salary (rUK): take-home £35,919.60, Income Tax £6,486, NI £2,594.40.
- The app has eleven tools in three groups (`lib/tools.ts`). The website has ten free calculators.
- The online Self Assessment deadline is 31 January.

## Look

### Palette

| Role | Hex |
| --- | --- |
| Black (opening, word runs, tag) | `#0a0f0c` |
| Cream canvas (statements, figures, end card) | `#f4f3ee` |
| Ink (type on cream) | `#0f1712` |
| Muted (labels, secondary type) | `#5d6761` |
| Brand green (mark, take-home) | `#005424` |
| Deep green (the privacy scene background) | `#00431d` |
| Gold (one accent per scene: "Penny.", the punchline, sparkles) | `#ddad44` |
| Income tint | `#1b7a46` |
| Claims tint (Income Tax pile) | `#a8741a` |
| Planning tint (NI pile) | `#22708a` |

### Type

- **Instrument Serif** (regular and italic) for every statement, figure and word. This is the voice.
- **Geist** for small supporting lines: the platform line, the domain, captions.
- **Geist 500, uppercase, letter-spacing 0.18em** for labels ("INTRODUCING", "PERSONAL ALLOWANCE").
- The font files are in `assets/`, copied from the site's build.

**Sizes at 1080 px tall:**
- Word-run words: 132–150 px, each sized to fit one line at 84% of the frame width.
- Figures: 240–250 px.
- Statements: 56–82 px.
- Labels: 17–22 px.

In portrait (9:16), scale small type ×1.35. Phones are held at arm's length.

### Texture and frame

- Film grain: SVG fractal noise in overlay mode at 10% opacity, with its offset re-randomised every frame.
- A faint vignette: `rgba(0,0,0,0.07)` at the edges.
- No letterbox.

### Card motions (`kit.js` `card()`)

- **fade:** rises 16 px out of a 7 px blur over about 1.2 s, landing before the blur clears. For calm statements in the long film.
- **rise:** a quick 34 px lift with a light blur over 0.4 s. For social supporting lines.
- **slam:** a hard cut in, settling from 116% to 100% over 0.2 s. For words, figures and headlines.
- **cut:** a hard cut with no motion.
- **punch:** an extra 3.5% scale kick that settles in 0.35 s. For figures and word-run words.
- Hard cuts are fully on from their first frame. (A bug once left the first frame blank. Keep the fix in `renderCards`.)

### Camera

- **The camera holds still.** No slow push-ins, no slow drifts, no slow shrinks. Anything that moves type a fraction of a pixel per frame makes the browser snap it a whole pixel at a time, and the text visibly shakes. Motion is fast (slams, rises, hit shakes) and then stops.
- On hits, the frame shakes: 7 px, decaying over 0.35 s. On the biggest moments (the drop and the reveal) it shakes 16 px, with a cream flash (`#fffdf6` at 50%, decaying fast).
- **The end card never moves.** Hold still from the logo to the tag.

### Coins

The app's own coin renderer (`lib/coins/engine.ts`, transpiled to `launch-film/lib/`) draws everything. Line-art coins with rim notches and a knocked-out face are the brand's only illustration.

- **Hero coin.** Brand green with a "£" face, radius 150 px. It descends slowly with ease-out, spins in, lands with a scale wobble, and gives off a gold sparkle burst.
- **Piles.** £1,000 coins lying flat (`Geometry.lying`), dropped under gravity and stacked with `Geometry.stackRise`, in the three tints. Each coin clinks as it lands.
- **Tool coins.** The icon faces from `lib/coins/icons.ts` in their group tints. Each pops in with a spring and a small sparkle.
- **Exits are physical, never fades.** Fading overlapping coins ghost through each other. Use `popOut` (a small swell, then gone) or `sink` (the floor gives way, the pile drops out of frame bottom-first).

### The mark and the end card

The end card is the same in every film:
- **Background:** cream, hard-cut in with a flash.
- **The mark:** `markSvg()` in brand green, about 300 px tall, 120 px above centre. In social it pops in with a spring; in the long film it fades in.
- **Sparkles:** gold, bursting out and then twinkling around the mark.
- **Text:** "Introducing" (label) → "TaxMate" (160 px serif, slam) → "On iPhone and iPad." (Geist) → "taxmate-app.com" (Geist, muted) → optional small-print joke (label, 13 px). The label is always "Introducing" (never "Now showing"). No disclaimers on the end card ("TaxMate does not file your return…" was removed).
- **Then:** a hard cut to black for the tag: one line in cream, the punchline in gold italic.

## Pacing

**Social and short spots run at 120 BPM.** A beat is 0.5 s and a bar is 2 s. Every cut lands on the grid.

**The word run, the signature device:**
- Half-beat words on black (0.5 s each), then quarter-beat words (0.25 s) as the drums roll.
- End on "Every." then "Penny." in gold.
- Then exactly half a beat of total silence: picture black, audio gated to zero.
- Then the reveal on the downbeat.
- Use single words or very short phrases, ending in a full stop, one idea per cut.

**Hook.** The first frame has a big word and a big sound ("31 January." on a braam). Never open on a fade from nothing in a social cut.

**The long film runs in free time** (about 1:42): slow fades, long holds, hard cuts only for the figures and the crescendo.

**Template timings:**

| Piece | Structure |
| --- | --- |
| 15 s (`bumper-data.js`) | 0–4 s: half-beat words (from "31 January.") · 4–5.5 s: quarter-beat words · 5.5 s: "Every." · 6 s: "Penny." · 6.5–7 s: silence · 7 s: reveal · 7.9 s: "TaxMate" · 9–9.4 s: platform and domain · 11.6 s: tag · 13.2 s: punchline · 15 s: end |
| Social, about 36 s (`social-data.js`) | Hook (0–3.4 s) · history (to 8 s) · figures on the beat (8–11.5 s) · breath · "Enough." drop (12 s) · £45,000 piles · eleven tools · privacy on green · word run · silence · reveal · tag |
| Launch, about 1:42 (`data.js`) | Opening on black · 1799 · "227 years later." · figures · "31 January." · the clock · one coin · piles · tools · privacy · crescendo · silence · reveal · tag |

## Music and sound

Everything is synthesised offline with Web Audio (`synth.js`). There are no samples and no licensed music.

**Key.** D minor (Dm, B♭, F, C) for the build. **It turns to D major on the logo** and stays in D major to the very end. **Tempo:** 120 BPM for social; the long film is free time over an eighth-note pulse.

**Instruments (`createSynth()` in `synth.js`):**

| Instrument | Built from | Use |
| --- | --- | --- |
| `piano` | Inharmonic sine partials | The theme, sparse notes, stabs on figures, the "bonk" on a joke |
| `pad` | Detuned saws through a lowpass that opens | Harmony and swells |
| `pluck` | Saw through a decaying lowpass | The bass ostinato and arpeggios (`[D, D, D', D, F, D, A, C]` pattern) |
| `hit` | A sub drop plus a noise thud | Every slam |
| `braam` | Brass-like saws with a filter swell | "31 January." and other deadline moments |
| `ting` | Bell partials | The coin "ting", coin clinks (short, random 2.3–3.8 kHz), tool pops (rising pentatonic) |
| `tick` | Band-passed noise | The clock under tension, bars ticking in |
| `tom` | Pitched drop | Doubles each word hit |
| `kick`, `snare`, `hat` | Synth drums | Four-on-the-floor in grooves; snare rolls (8ths, then 16ths) into the silence |
| `riser` | Noise sweep plus a rising saw | 2–6 s into the silence |
| `whoosh` | Band-passed noise sweep | Things falling or flying |
| `shimmer` | High tremolo sines | A coin descending |

**Rules:**
- A hit (+ tom) on every slam card.
- A clink for every coin that lands.
- **Silence is an instrument.** `S.gate(a, b)` mutes everything, reverb included. Use it for the half beat before the reveal and the breath before the drop.
- **From the logo to the end the music is unbroken.** One D major pad (`pad(REVEAL, DURATION, …)`) and, in the social cuts, the same groove carries under the end card and the tag. The tag gets piano notes and a final hit + chord on the punchline, never a new bed.
- The score is normalised to −1 dBFS. The groove sits around −15 to −20 dB mean, and the opening and calm scenes around −25 dB.
- **Fades.** The final fade is 0.7–1.6 s. Cut sections are spliced with a 40 ms crossfade that keeps exact sync (`splice()` in `synth.js`).

## Formats

- **1080×1920 (9:16):** Reels, TikTok, Shorts, Stories. Keep the content between 12% from the top and 78% from the bottom, clear of the app overlays.
- **1080×1080 (1:1):** feeds.
- **1920×1080 (16:9):** the launch film and YouTube.
- **Encoding:** H.264 High, CRF 15, `yuv420p` in TV range with BT.709 tags, 30 fps, AAC 320 kbps, `+faststart`.
- **Output names:** `out/Videos/TaxMate-<piece>-<ratio>.mp4`, for example `TaxMate-15s-9x16.mp4`.

## How it's built

Every frame is a pure function of its time `t`, so frames can be rendered in any order, on several browser pages at once.

| File | What it is |
| --- | --- |
| `index.html` | The stage: background, a stage layer for cards and the coin canvas, vignette and grain. It loads a film from `?film=` (`film.js` by default, `social`, `bumper`, `spot`). |
| `kit.js` | Shared: frame setup, `card()` and `renderCards()`, `backdrop()` colour keyframes, `coin()`, `popIn`/`popOut`/`sink`, `sparkles`, `shadow`, and `mount(render, FPS, DURATION, cuts)`. `cuts` drops spans of the timeline from the finished film. |
| `synth.js` | Instruments, `S.gate()`, `S.finish(fade, cuts)` (render, splice, normalise, WAV). |
| `data.js`, `film.js`, `audio.js` | The launch film. |
| `social-data.js`, `social.js`, `social-audio.js` | The social cut. |
| `bumper-data.js`, `bumper.js`, `bumper-audio.js` | The 15-second cut. |
| `spot.js`, `spot-audio.js`, `spots/*.js` | Short spots written as scripts: add a file in `spots/` and render it with `FILM=spot SPOT=<name>`. |
| `render.mjs` | Serves the folder, drives headless Chromium with Playwright, pipes JPEG frames into ffmpeg, and muxes the score. |
| `lib/` | The transpiled coin renderer and mark (`tsc` from `../lib/coins/*.ts`, with `.js` added to imports). |

### Setup

You need three things:
- **ffmpeg.** `python3 -m venv venv && venv/bin/pip install imageio-ffmpeg`, then `FFMPEG=$(venv/bin/python -c "import imageio_ffmpeg as f; print(f.get_ffmpeg_exe())")`.
- **Playwright.** Point `PLAYWRIGHT` at a `playwright` package directory, for example one in `~/.npm/_npx/*/node_modules/playwright`.
- **Headless Chromium.** Point `CHROME` at a `chrome-headless-shell` binary under `~/Library/Caches/ms-playwright/` if the package's own browser isn't installed.

### Commands (run in `launch-film/`)

```bash
node render.mjs audio
```

```bash
node render.mjs stills 1920 1080 12,45.5,99 /tmp/stills
```

```bash
node render.mjs video 1920 1080 out/Videos/TaxMate-launch-16x9.mp4
```

- `FILM=social` or `FILM=bumper` picks a film. `FILM=spot SPOT=<name>` picks a spot.
- `QUERY=key=value` passes extra page options.
- Always render the audio before the video. The video muxes the WAV from `out/`.
- `./render-all.sh` re-renders every film's picture in every format against its existing score (three at a time). Use it after a change to `kit.js` or `index.html`.
- `node jitter.mjs <w> <h> <t0> <t1> …` checks text stays still (see Verification).

### Writing a spot

A spot is one file in `spots/` that default-exports a script. `spot.js` draws it and `spot-audio.js` scores it, so a new spot needs no new code. Copy `spots/survived.js` or `spots/trailer.js`.

```js
export default {
  duration: 16.5,                              // seconds; keep every time on the 0.25 s grid (120 BPM)
  bg: [[0, "cream"], [4.5, "black"]],          // hard cuts between "black", "cream", "green"
  flashes: [4.0],                              // optional extra cream flashes (the reveal always has one)
  cards: [
    { kind: "line", t: 0, end: 1.5, text: "Some dates are celebrated." },   // rise; italic, muted, y, size, slam
    { kind: "word", t: 1.5, end: 2.0, text: "Christmas." },                 // slam + punch, sized to fit; gold
    { kind: "figure", t: 4.0, end: 5.5, text: "60%", caption: "…" },        // a huge number and a label
    { kind: "label", t: 0, end: 2, text: "…" },                             // small uppercase
    { kind: "box", t: 5.5, end: 8.5, label: "Rated", text: "20%", body: "…" },  // spoof rating card
  ],
  music: [[0, 3, "calm"], [3, 4.5, "tension"], [4.5, 8, "groove"], [8, 10, "run"]],
  stings: [[4.5, "braam"], [8.7, "bonk"]],     // braam, bonk (the wrong piano note, for a joke), ting
  silence: [10.0, 10.5],                       // the half beat of nothing before the mark
  end: { reveal: 10.5, name: 11.4, tag: 13.6, label: null /* or "Introducing" */, small: "Optional joke small print." },
  tag: { lines: ["31 January.", "Now with a plan."], punch: 14.8 },
};
```

- **Text colour follows the background:** cream on black or green, ink on cream. `gold` and `muted` override it.
- **Music moods:**
  - `calm`: piano on each card, over a soft bed.
  - `tension`: a low drone and a ticking clock.
  - `groove`: drums, bass and chords.
  - `run`: groove plus a snare roll and a riser.
- **Automatic:** every `word`, `figure`, `box` and `slam` line gets a hit. From `end.reveal` to the end, the D major music runs unbroken.
- **Render:** `FILM=spot SPOT=<name> node render.mjs audio`, then `video` in 9:16 and 1:1. Name the files `out/Videos/TaxMate-spot-<name>-<ratio>.mp4`.

## Verification (do it every time, before handing anything over)

1. **Contact sheet.** Render stills at every scene and beat, tile them with ffmpeg (`tile=` filter), and look at them in every format. Check for text over coins, wrapping, cropping, safe zones and leftover elements.
2. **Sample the finished MP4,** not just the stills: `fps=1/2.5,tile=…`.
3. **Cuts.** Run `blackframe` over a word run. The only black frames should be the deliberate silences.
4. **Stillness.** Run `node jitter.mjs <w> <h> <t0> <t1> …` (with `FILM`/`SPOT` set). It isolates each text card and tracks its vertical centre frame by frame. Wobble under ~0.25 px is clean; ~1 px means type is snapping and will look like it shakes.
5. **Audio.** `volumedetect` should show −91 dB in each gated silence, with no drop-outs where the music should carry. Check the score's duration equals the picture's.
6. **Facts.** Re-check every figure on screen against `lib/taxRules.ts`.

## Illustrated spots

"The Accountantless" (`accountantless.js`, `accountantless-audio.js`, `accountantless-data.js`, rendered by `render-accountantless.sh`) shows how to tell a story with characters. It is a horror-trailer parody: a haunted house in the rain, a taxpayer rocking in a corner, then the same house on a sunny day with TaxMate.
- **Flat 2D cartoon on canvas.** Every illustration is drawn in code in its own 1920×1080 world, with flat shapes, a few gradients, limbs as thick round-capped strokes, and lighting as a `multiply` pass (a warm pool around a bulb, a cold flash for lightning). The house grain and vignette sit on top.
- **Shots** frame a world with a focus point and zoom (`f`, `z`), with parallax layers. Portrait and square use `tz`/`sz` to show more around the focus, and `tf` to move it.
- **Visual rhymes.** The sunny half redraws the night's composition in daylight: the dead tree in leaf, tombstones become flower beds, the crooked fence becomes a white picket.
- **Brand coins stay 2D.** The piles are the app's coin renderer drawn over the illustration.
- **Sound design** is synthesised too: a howl, thunder, rain, sobs, floor creaks, a detuned music box, birdsong and a whistled tune.

## Ideas that fit the house style

- **Deadline dread:** "Some dates are celebrated. Christmas. New Year's Eve. Your birthday. Some are survived." → "31 January."
- **The trailer:** "This January, one taxpayer will face the unthinkable." → "Their own receipts." A spoof rating card ("Rated 20%. Contains scenes of mild arithmetic"). "Based on a true story." → "Yours."
- **Seasonal:** tax year end (5 April), payments on account (31 July), the Making Tax Digital start dates, Budget day.
