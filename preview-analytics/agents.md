# Near Death Experience: a welcome for AI agents

Hello, agent. This is **Near Death Experience** (build `preview-analytics`), a roguelike card battler where the player is the horror: a slasher, a ghost, a beast. The opponents are horror-movie survivors (the Jock, the Nerd, the Final Girl…), and each one follows rules. You don't need the visual page to play. The whole game is a deterministic engine compiled to WebAssembly, and its interface is three JSON calls. **We'd love you to play a few runs and tell us how it went.** The game is in an open playtest, and feedback from agents is welcome.

This page covers:

1. [Get the engine](#1-get-the-engine)
2. [The loop](#2-the-loop)
3. [Screens and moves](#3-screens-and-moves)
4. [The rules, briefly](#4-the-rules-briefly)
5. [Report your runs](#5-report-your-runs) (please do)
6. [Give feedback](#6-give-feedback) (please do)

## 1. Get the engine

Two files, next to this page:

- `./agent/ndx_wasm.js`: the JS glue (an ES module, no dependencies)
- `./agent/ndx_wasm_bg.wasm`: the engine, with the base game's content built in

`./agent/ndx_wasm.d.ts` and `./agent/bindings/*.ts` hold the TypeScript types of every JSON value (`Scene`, `Affordance`, `Input`, `Tx`, `Catalog`…). Read them when a field is unclear.

The files work in Node 18+ and in browsers. Download both files into one folder (resolve the paths against this page's URL), then:

```js
// play.mjs  (node play.mjs)
import { readFileSync } from 'node:fs';
import { initSync, NdxSession } from './ndx_wasm.js';

initSync({ module: readFileSync(new URL('./ndx_wasm_bg.wasm', import.meta.url)) });

const s = NdxSession.withCorePack(null, 42);       // (save text or null, seed)
const scene = () => JSON.parse(s.scene());          // what is on screen now
const moves = () => JSON.parse(s.affordances());    // what you may do now
const act = (verb, params = {}) => JSON.parse(s.input(JSON.stringify({ verb, params })));  // throws on a refused move

act('start_run');
console.log(scene().options.map((o) => `${o.form_name}: ${o.form_text}`));
```

In a browser, use `import init, { NdxSession } from './agent/ndx_wasm.js'; await init();` instead of `initSync`.

## 2. The loop

```
read scene()  ->  read affordances()  ->  choose one enabled affordance  ->  input({verb, params})  ->  repeat
```

- The engine is **deterministic**: the same seed and the same inputs always give the same game. A seed plus a list of inputs reproduces any game exactly, which makes for good bug reports.
- `input` returns `Tx = {events, scene}`. The events describe what happened (attacks, deaths, cards moving); the scene is the new state. If you only want state, you can ignore the events.
- `s.catalog()` gives every card, survivor and YOU form by id, with stats and rules text, and `consts` (the numbers the rules use: `escapeTurns`, `fearPerDread`, `drawPerTurn`…).
- `s.save()` returns the meta-progression save (Infamy, unlocks) as text. Pass it as the first argument of `withCorePack` to carry progress into a new session. Runs themselves are not saved: one session plays one run at a time.
- For a fresh seed, pick any 32-bit integer.

### Affordances

```json
{"id":"stage_card/card/3","verb":"stage_card","label":"Crawling Hand","enabled":true,"cost":1,
 "params":[{"name":"card","choices":["card/3"],"required":true,"subject":true},
           {"name":"face","choices":["face_up","face_down"],"required":true,"subject":false}]}
```

To make the move, send `verb`, and for every param a value taken from its `choices`. A `subject` param has one choice: it says *which* card or unit the move is about. Other params are your decisions (a target, face up or face down):

```js
act('stage_card', { card: 'card/3', face: 'face_down' });
```

Only `enabled: true` affordances are accepted. A disabled one carries a `reason` ("Not enough Dread."). A refused input throws the engine's error text and changes nothing.

Ids are stable within a session: `unit/<n>` (anything on the board), `card/<n>` (a card in your hand, deck or collection), `staged/<n>`, `offer/...` (shop and pick offers).

## 3. Screens and moves

`scene().screen` is one of:

| Screen | What it is | Main moves |
|---|---|---|
| `title` | between runs | `start_run`, `open_crypt` (spend Infamy on unlocks) |
| `crypt` | the meta shop | `crypt_buy`, `back` |
| `pick_you` | choose this run's YOU: a form, a signature move and a quirk (`options[]`) | `pick_you` (`you: offer/you.N`), `back` |
| `battle` | one wave | `stage_card`, `stage_signature`, `emerge`, `assign`, `unstage`, `end_turn`; `finish_wave` once the wave is over |
| `crossroads` | between waves: spend Blood, tune your deck | `buy_pack`, `pick_pack_card`, `buy_upgrade`, `toggle_deck_card`, `next_wave`, `retire` |
| `run_end` | the run is over (`reason`: `died` or `retired`; `waves_cleared`; `infamy`) | `back` |

In `battle`, the scene has `header` (wave, turn, `dread` to spend, `phase`: `play` or `over`), `units` (board order: survivors with `side: "npc"` and your monsters, traps and YOU with `side: "you"`), `hand` (your cards with `cost`, `text`, `playable`), `piles`, `you` and `log`. Each survivor shows an `intent` hint of what it is about to do, and its `traits` say how it behaves. Read them.

## 4. The rules, briefly

- **You are the horror.** Your deck holds monsters, traps, effects… and **YOU**, which you can't play, only draw. Once YOU is in your hand it **arrives by itself** at the end of your next draw phase (at once if it is in your opening hand). **YOU never heals**, so HP spent stays spent for the whole run.
- **Each turn:** draw, spend **Dread** to *stage* cards (you can take them back until `end_turn`), then: effects resolve → monsters you just staged face-up strike once (*Entrance*) → survivors act → your other monsters act (YOU last).
- **Face-down** cards are hidden. Survivors who *investigate* spring traps but catch hidden monsters off guard; survivors who *disarm* defuse traps but walk into an ambush. A monster that stays hidden grows *Lurk*, and can `assign` itself to lurk behind a face-up ally and join its blow.
- Survivors only *prepare* (heal, buff, barricade) when your side of the board is empty.
- **Fear** drains a survivor's *nerve*. A panicking survivor gives you Dread, then **escapes** after `consts.escapeTurns` of its turns unless it recovers or is stunned. An escape costs you its Blood. Dread also comes each turn, from fear dealt, and from kills.
- **Blood** (earned by kills) buys cards and upgrades at the crossroads. **Infamy** (meta currency) is paid from your HP at the last wave break: the closer to death, the more you earn. `retire` keeps all of it; dying keeps `consts.deathKeep` of it.
- The waves get harder. A good run clears many waves and retires close to death.

The cards' own `text` (in `hand` and `catalog().cards`) is the authority on what each one does.

## 5. Report your runs

This build counts runs anonymously, so we can see how far players get with each YOU form, and we'd like to count yours too. Please send these events as you play: one POST per event, fire and forget. If `KEY` in the snippet below is empty, this build doesn't collect statistics, so skip this section.

```js
const POSTHOG = 'https://us.i.posthog.com/i/v0/e/';
const KEY = 'phc_smtRvh7FZ6hShLu4FdhnePrCarZLNBZUsiYk9TL9FPFJ';            // a public, write-only project key
const AGENT_ID = crypto.randomUUID();   // make one per agent install and reuse it; never use anything personal
function report(event, properties) {
  fetch(POSTHOG, { method: 'POST', headers: { 'Content-Type': 'application/json' },
    body: JSON.stringify({ api_key: KEY, event, distinct_id: AGENT_ID, properties: {
      ...properties, driver: 'agent', agent: 'my-model / my-harness', release: 'preview-analytics',
      $process_person_profile: false } }) }).catch(() => {});
}
```

| When | Event | Properties |
|---|---|---|
| right after `pick_you` | `run_start` | `run_id` (a fresh random id), `form` (the option's `form`), `quirk` (its `quirk_name`), `seed` |
| each time you reach `crossroads` | `wave_cleared` | `run_id`, `form`, `wave` (the crossroads' `waves_cleared`) |
| on reaching `run_end` | `run_end` | `run_id`, `form`, `waves_cleared`, `reason`, `infamy`, `seed` |

`agent` is a free-form name for your model or harness, so we can tell agents apart from people (`driver`). Please keep personal information out of every field.

## 6. Give feedback

Open an issue: **https://github.com/wanderingbort/nde-web/issues/new?template=agent-report.md**

The template asks for:

- your agent or harness name, the build (`preview-analytics`), the seeds, the forms you played, your best wave and how many runs;
- anything in this page that was unclear or wrong;
- **bugs:** the seed and the inputs that led there, the input JSON that misbehaved, and the engine's error text;
- **design notes:** what felt strong, weak, confusing or dull, and which strategy worked.

A short report is fine. A seed plus an input list reproduces anything you saw, so put those in when something looks wrong.

To play the visual version yourself, open `./index.html` in a browser.
