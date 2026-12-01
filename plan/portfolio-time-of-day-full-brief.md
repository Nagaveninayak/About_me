# Portfolio "Time-of-Day Sky": Full Brief for the Agent

> One file with everything: the goal, the conversation history, every decision, the 7 requirements, and reference code.
> **Read Part 1 for context, Part 2 for what to build, and the Appendices for reference code and data.**

---

# Part 1: Context and conversation history

## Goal in one paragraph
The owner's portfolio (https://about-me-nav.vercel.app/, repo `Nagaveninayak/About_me`) has one static Genshin-style Mondstadt background (`public/images/mondstadt.jpg`, 1920x1080, a **night** scene). The site should look like the **real time of day in India (IST)**, with a moving sun and moon, a sidebar journey trail, and a skills constellation. Fonts, borders and cards also change colour with the time of day.

## Timeline: what was asked and what was decided

| # | The owner asked | What was done or decided |
|---|---|---|
| 1 | Reference sites for day-to-night sky, a scroll journey trail, and a dynamic sky. The background should shift by IST (5pm = orange sun-light). The static image can't change, so how? Fonts, colours and borders must adapt too. | Explained the approach: drive everything from the clock with a **keyframe table + CSS variables**, interpolated between keyframes. Built a first prototype with a code-drawn sky, sun, moon and a time slider. |
| 2 | Do **not** replace the artwork. Keep the Genshin Mondstadt image and adapt it, either with extra images per time or some other way. | Compared three options: CSS filters only, separate images per time, or a hybrid. Chose the **hybrid**: crossfade real images plus a subtle colour tint. |
| 3 | Shared the raw GitHub image URL. | Downloaded and inspected it. It is a **night** scene (teal sky, crescent moon, stars, lit windows). Generated `day.webp` and `sunset.webp` from it (colour grading, stars and moon removed, window lights removed in the day version). The original became `night.webp`. |
| 4 | Can the sun go left to right on sunset, and the moon the same way? Would that mean 6 to 8 images? | **No.** Keep 3 images and make the **sun and moon separate moving elements**. The crescent was cut out of the original as `moon.png` and **removed from `night.webp`**. |
| 5 | Write a markdown file the agent can follow: 3 images (moon removed), sun and moon follow the clock (always live), a playable demo at the page end, and fonts that adapt. | First version of the spec. |
| 6 | Add the glow-in-the-dark animation. | Added requirement 5 (windows, lantern, fireflies glow at night and are off in the day). |
| 7 | Add a left sidebar journey trail like the webdevpuneet snippet, for: About me 1, Projects 2, Skills 3, Resume 4, Contact 5 (Contact is a card with an email). | Built a winding SVG trail in the demo, with a traveler orb. |
| 8 | Pasted the reference snippet's code. Wants the **same design**, text on the right in cards, labels **below each circle** (not between circles 1 and 2), and the link in the md. | Added requirement 6 and Appendix A (the pasted code), plus two fixes to the snippet (see requirement 6). **This replaces the winding trail from step 7.** |
| 9 | Add an Obsidian-like constellation graph (https://algont-ier.com/en/graph) in the Skills section, using the owner's skill list. | Built a force-directed skills graph in the demo. |
| 10 | No bouncy animation. Make it **still** like the reference link. Show connections only **after a click**. | Graph is now **static** (pre-settled, deterministic layout, no animation). **Click** shows connections. Added requirement 7 and Appendix B. |
| 11 | One single md file with all the conversation and updates. | This file. |

## Decisions and corrections to remember
- **Only 3 background images** (day, sunset, night). The sunset image is also used for sunrise. A separate morning image can be added later by replacing a file, with no code change.
- **The moon is removed from every background image.** It is only a moving sprite.
- **Everything is driven by IST**, for every visitor, and is **Live by default**.
- **Name:** the demo uses "Nagaveni", guessed from the GitHub username. An earlier "Puneet" was a mistake (it is the tutorial site's author). **Confirm the real name.**
- **Placeholders still to replace:** email (`you@example.com`), project cards and text, skill intro text, resume download link, About me text.
- The reference trail page and the dynamic-sky page could not be opened by the assistant. The trail snippet was supplied by the owner (Appendix A). The constellation page was readable.

## Current state of the reference demo (`bg-cycle.html`)
Working reference page: https://claude.ai/artifact/AgcKQP4xPLRc6QBAc9Yuvb (the file `bg-cycle.html` is delivered next to this md).

| Feature | In the demo? |
|---|---|
| IST clock, live every 30 s, slider, Live, Play | Yes |
| 3-layer crossfade (day / sunset / night) + subtle tint | Yes |
| Sun and moon moving left to right | Yes |
| Fonts, borders and cards adapt | Yes |
| 5-section page with Contact email card | Yes |
| Skills constellation (static, click to connect) | Yes |
| Winding SVG trail | Yes, but **must be replaced** by the straight-rail trail from requirement 6 |
| Glow-in-the-dark light spots (requirement 5) | **Not built yet** (only a `--glow` variable exists) |
| Accent colours `--accent` and `--accent2` | **Not built yet** |

---

# Part 2: What to build

## The 7 requirements

### 1. Three background images (same artwork, same size)
All three must be **1920x1080 and pixel-aligned**, so they can crossfade with no visible shift.

| File | Look | Used for |
|---|---|---|
| `day.webp` | Blue sky, bright haze, green shadows. Moon, stars and window lights removed. | ~08:00 to 16:00 |
| `sunset.webp` | Purple-to-orange sky, warm shadows, windows still glowing. Moon and stars removed. | Sunrise (~05:00 to 08:00) and sunset (~16:00 to 20:30) |
| `night.webp` | Original teal night, stars and lit windows kept. **The moon is removed completely** (repainted into sky). | ~20:30 to 05:00 |

Rules:
- **Remove the baked-in moon from every image.** The moon is a separate moving sprite (see 2).
- Keep everything else in the artwork the same: castle, cliffs, trees, clouds, water.
- If better versions are made later (Photoshop or an AI editor), replace only the file. **No code changes needed.**
- Export as WebP, quality ~82, each under ~400 KB. Preload all three.

Crossfade by stacking three full-screen layers: day at the bottom, sunset above it, night on top. Set only **opacity** from the clock. Weights `[hour, day, sunset, night]`, linearly interpolated with smoothstep easing:

```js
const W = [
  [0,0,0,1],[5,0,0,1],[6.3,0,1,0],[8,1,0,0],
  [16,1,0,0],[17.8,0,1,0],[19.2,0,.8,.2],[20.6,0,0,1],[24,0,0,1]
];
// stacked opacity: day = 1, sunset = s/(d+s), night = n
```

### 2. Sun and moon move with the clock (always live)
Sun and moon are **separate elements on top of the background layers**, not part of the images.

- **Clock:** always use **IST**, regardless of the visitor's timezone:
  ```js
  new Intl.DateTimeFormat("en-GB",{timeZone:"Asia/Kolkata",hour:"2-digit",minute:"2-digit",hour12:false})
  ```
- **Live by default:** read the time on load and again every 30 seconds.
- **Sun:** 06:00 to 18:30. Moves **left to right** along an arc.
  - `p = (hour - 6) / 12.5`
  - `left = 6 + 88*p` (%), `top = 40 - sin(PI*p)*28` (%)
  - Pale yellow and small at noon. **Turns orange and scales up ~1.45x** when low (sunrise and sunset).
  - Opacity `min(1, sin(PI*p)*5)`, so it fades in and out at the horizon. Hidden when `p < 0` or `p > 1`.
  - Style: cream disc plus a soft glow (`radial-gradient` + `box-shadow`).
- **Moon:** 18:30 to 06:00 (the next morning). Same arc, same fade rules.
  - `p = (hour >= 18.5 ? hour - 18.5 : hour + 5.5) / 11.5`
  - Use the extracted crescent sprite `moon.png` (transparent PNG cut from the original artwork) with a soft white `drop-shadow`.
- **Known limitation:** sun and moon draw *in front of* the background, so near the horizon they can overlap clouds and hills. Fade them out near the ends. *Optional upgrade:* add a transparent foreground cutout (hills and clouds) above the sun and moon so they set behind the landscape.

### 3. "Playable" demo at the end of the page
At the **bottom of the page** (a footer section, or a small floating pill), add a time simulator so anyone can try the effect:
- **Time slider** from 00:00 to 23:59, showing the time as `HH:MM IST`.
- Dragging the slider switches to **manual mode** and updates everything instantly: background, sun, moon, fonts, borders.
- **Live** button: back to real IST time and auto-updating.
- Optional **Play** button: auto-runs 24 hours in ~30 seconds.
- Default state is always **Live**. Manual mode is never saved.

### 4. Fonts, borders and UI adapt too
Use CSS variables on `:root`, set by JS from a keyframe table and **interpolated between keyframes** (no sudden flips). Everything in the UI uses only these variables:

| Variable | Used for |
|---|---|
| `--text` | Headings, body, nav links |
| `--muted` | Secondary text |
| `--border` | Nav, cards, buttons, inputs |
| `--card` | Glass background behind nav and cards |
| `--tint` | Subtle color overlay on the whole background |

Keyframes `[hour, tint, text, muted, border, card]`:

| Time | Text | Notes |
|---|---|---|
| Night (0 to 5, 20:30 to 24) | `#eef1ff` (cool white) | tint deep blue (very light), dark glass card |
| Sunrise (06:20) | `#fff4e6` (warm white) | tint faint orange |
| Day (08:30 to 16:00) | `#ffffff` with a dark soft `text-shadow` | tint none, card slightly dark for contrast |
| Golden hour (17:48) | `#fff1e0` | tint faint orange |
| Dusk (19:12) | `#ffeef2` | tint faint purple |

Also adapt:
- `text-shadow` on the main heading (stronger in daytime so white text stays readable).
- Border opacity (a bit stronger at day and sunset).
- The existing **glow animation** on the page should use `var(--tint)` / the sun colour, so it shifts warm and cool with the time.
- **Check readability** at 12:00 and 19:00. Those hours are the hardest for contrast. Aim for WCAG AA on the main text.

Tints must stay **subtle** (alpha about 0.06 to 0.13), because the images are already colour graded.

### 5. Glow-in-the-dark animation (lights come alive at night)
The artwork has small lights: cottage windows, a lantern, castle windows, fireflies, and their reflections in the water. At night they must **softly glow and pulse**. In the day they must be **off**. This keeps the glow animation the site already has, and ties it to the clock.

**How it works**
- Add a **glow layer** above the background images and below the tint. It is a set of small blurred light spots (`radial-gradient`, warm amber `#ffcf70`) placed on top of the lights in the artwork, with `mix-blend-mode: screen`.
- One variable controls it all: `--glow` (0 to 1), set by JS from the same image weights as section 1:
  ```js
  // d, s, n = day, sunset, night weights at this hour
  const glow = Math.min(1, n + 0.6 * s);   // night = full, sunset = partial, day = 0
  root.style.setProperty("--glow", glow.toFixed(2));
  ```
  The layer's opacity is `var(--glow)`, so lights **fade in at dusk and fade out at dawn** on their own.
- **Pulse:** each spot runs a slow loop (3 to 5 s, `ease-in-out`, alternate): opacity 0.65 to 1 and scale 1 to 1.15. Give each spot a different `animation-delay` so they don't pulse together.
- **Fireflies:** a few tiny dots that drift a few pixels and blink (6 to 9 s loops). They appear only at night (`--glow` above 0.5).
- **Moon glow:** the moon sprite's `drop-shadow` also scales with `--glow`.
- **UI glow:** at night the main heading and nav borders get a faint glow (`text-shadow: 0 0 14px rgba(255,207,112, calc(var(--glow) * .35))`, `box-shadow` on nav). At day the effect is zero.

**Placement (important)**
Spots must stay stuck to the artwork at any screen size. Put them in a container that scales exactly like `background-size: cover`:
```css
.glow-layer{position:fixed;left:50%;top:50%;transform:translate(-50%,-50%);
  width:max(100vw,177.78vh);height:max(56.25vw,100vh);   /* 16:9 "cover" box */
  opacity:var(--glow);pointer-events:none;mix-blend-mode:screen}
.spot{position:absolute;width:5%;aspect-ratio:1;transform:translate(-50%,-50%);
  background:radial-gradient(circle,rgba(255,207,112,.9),rgba(255,170,60,.35) 40%,transparent 70%);
  animation:pulse 4s ease-in-out infinite alternate}
@keyframes pulse{from{opacity:.65;transform:translate(-50%,-50%) scale(1)}to{opacity:1;transform:translate(-50%,-50%) scale(1.15)}}
```
Spot positions in **% of the 1920x1080 image** (left, top). These are estimates from the original image. The agent must **view `night.webp` and fine-tune** each one so it sits exactly on its light:

| Light | left % | top % |
|---|---|---|
| Cottage window (left) | 78.2 | 84.2 |
| Cottage door | 82.1 | 85.8 |
| Cottage window (right) | 86.7 | 84.2 |
| Lantern on the post | 51.0 | 76.9 |
| Castle windows | 37.1 | 46.4 |
| Castle clock window | 41.6 | 42.7 |
| Tower window | 56.0 | 45.8 |
| Water reflections (2 spots) | 37 and 41.5 | 76.3 |
| Fireflies (about 5) | 6.9, 19.9, 70.7, 92.7, 95.5 | 75.7, 78.1, 84.2, 81.6, 83.4 |

**Rules**
- Subtle, not neon. Peak spot opacity about 0.9, and no spot larger than ~7% of the image width.
- The `night.webp` image already has the lights baked in. The glow layer only adds a soft bloom and the pulse on top.
- `prefers-reduced-motion`: keep the glow but **turn off the pulse and firefly drift**.
- Performance: animate only `opacity` and `transform`, and keep the spots to about 15 or fewer.

### 6. Left sidebar "journey trail" (recreate the reference snippet)
Reference to recreate: https://webdevpuneet.com/ui-snippets/scroll-progress-journey-trail/
A full copy of its code is in **Appendix A** at the end of this file. **Build it the same way** (a straight vertical rail, round numbered waypoints, a gradient line that fills as you scroll). Then apply the changes below. This **replaces** any winding or curvy SVG trail from earlier demos.

**Layout**
- Two columns: **left = trail** (about 120px wide, sticky, `top: 14vh`, height `72vh`) and **right = content blocks** (cards).
- The page background (sky, sun, moon) is fixed behind both columns.
- On phones (under ~720px): keep the trail but narrow, show the numbered circles only and hide the labels, or make the rail a slim strip on the left edge.

**5 waypoints, in this order**

| # | Label | Right-side block |
|---|---|---|
| 1 | About me | Intro card |
| 2 | Projects | Project cards |
| 3 | Skills | Skill chips |
| 4 | Resume | Resume card with a download button |
| 5 | Contact | A **card with the email** (`mailto:` button) |

Clicking a waypoint scrolls smoothly to its block.

**Waypoint design (important)**
- Each waypoint is a **vertical stack**: the numbered **circle on top, its label directly underneath it**, centered on that circle.
- The label belongs to **its own circle**. Never place a label in the gap between two circles (not halfway between 1 and 2). The only thing between two waypoints is the rail line.
- Circles are spaced evenly down the rail (`justify-content: space-between`).
- **Lit state** (once that block has been reached): the circle fills with the accent colour, the number turns dark, and it gets a **glow highlight** (`box-shadow: 0 0 16px accent`). The label under it turns bright.
- **Current block:** add a soft pulsing ring around the lit circle, so the active section is obvious.
- **Idle state:** dark glass circle, dim border, dim number and label.

**Behaviour**
- The line **fills continuously** as the user scrolls, top to bottom, and **un-fills when scrolling back up**.
- A waypoint lights when its block's top passes the **vertical centre of the viewport**.
- Fix to the reference snippet: it only ever *adds* `is-lit`, so waypoints never turn off again when scrolling up. Instead, **toggle the class on every scroll update** (`lit = block.top <= innerHeight / 2`), so everything dims in reverse.
- Make the fill reach each circle exactly when that circle lights (not just a rough percentage). Map the scroll position piecewise between circles:
  ```js
  // dots = waypoint circle elements, steps = right-side blocks
  const c = innerHeight / 2;
  let i = 0;
  while (i < steps.length - 1 && steps[i+1].getBoundingClientRect().top <= c) i++;
  const a = steps[i].getBoundingClientRect().top;
  const b = i < steps.length - 1 ? steps[i+1].getBoundingClientRect().top : a + steps[i].offsetHeight;
  const f = Math.min(1, Math.max(0, (c - a) / (b - a)));
  const y0 = dotCenterY(i), y1 = dotCenterY(Math.min(i+1, dots.length - 1));
  fill.style.height = (y0 + (y1 - y0) * f) + "px";   // dotCenterY = circle centre, measured from the top of the rail line
  ```
- Use `requestAnimationFrame` plus a passive scroll listener (like the reference).

**Adapt to the time of day (same variables as section 4)**
Replace every hard-coded colour in the reference CSS:

| Reference value | Use instead |
|---|---|
| Rail line `#1c2135` | `var(--border)` |
| Idle circle bg `#11131f` | `var(--card)` |
| Idle circle border `#2a3148` | `var(--border)` |
| Idle number `#565f80` | `var(--muted)` |
| Label `#6b7290` / lit `#c9d2f8` | `var(--muted)` / `var(--text)` |
| Fill gradient `#6366f1 to #22d3ee` | `var(--accent2)` to `var(--accent)` |
| Lit circle `#22d3ee` and its glow | `var(--accent)` |

Add `--accent` and `--accent2` to the keyframe table (interpolated like the others):

| Time | `--accent` | `--accent2` |
|---|---|---|
| Night | `#22d3ee` (cyan) | `#6366f1` (indigo) |
| Sunrise | `#ffb070` | `#ff7a5a` |
| Day | `#3b82f6` | `#22d3ee` |
| Golden hour / sunset | `#ff8a3c` | `#e0609a` |
| Dusk | `#e0609a` | `#6366f1` |

Scale the glow with `--glow`: stronger at night, softer in the day.

**Page order**
Intro (About me) > Projects > Skills > Resume > Contact > the playable time simulator from section 3 (a closing block with **no waypoint**).

### 7. Skills constellation (Obsidian-style graph, **static**)
Reference: https://algont-ier.com/en/graph (a graph where projects link to technologies, with search, category filters and click for details). Data and links are in **Appendix B**.

**Look**
- Lives in the **Skills** card (wide card, about 940px max). Canvas height `clamp(360px, 58vh, 500px)`, dark translucent panel with a thin border.
- **5 big glowing hub nodes** (categories) and **36 small stars** (skills). Each category has its own colour. Faint starfield behind.
- Lines between nodes are thin and subtle. Labels sit under every node (hubs bold and larger).

**It must be STILL (very important)**
- **No bouncy or continuous physics animation, no twinkle, no pulsing rings.** The owner explicitly does not want movement.
- Compute the layout **once**, then freeze it: run the force simulation for ~700 steps at start (and when first made visible), then stop. A force simulation is fine for computing positions, but it must never run on screen.
- Use a **seeded random generator** for the starting positions so the layout is the same on every load.
- On resize, just **scale the positions**, no re-simulation.
- Only redraw on interaction or theme change. The rest is a still image.

**Interaction**
- **Hover:** cursor becomes a pointer and a small ring appears on the node. **Do not show connections on hover.**
- **Click a node:** highlight that node and its connections (lines coloured with the category colour), **dim everything else**, and show a detail line under the graph: `Name · Category · linked to: ...`. Clicking a hub shows its category and skill count.
- **Click the same node, or empty space, clears the selection.**
- **Drag:** moves only that node. Other nodes do **not** react or bounce. Lines just stretch.
- **Search box** (matches skill names) and **category chips** (All, Languages, Frontend, Backend, Databases, DevOps & Cloud): non-matching nodes are dimmed.
- Touch screens: keep page scrolling working (`touch-action: pan-y`). Tap selects. Dragging nodes may be mouse-only.

**Theme**
- Label colour comes from `--text`, line colour from `--border`, and the node glow strength from `--glow` (stronger at night). Category colours stay fixed.
- Cap the canvas pixel ratio at 2, and **pause drawing when the section is off-screen**.

**Known small issue:** a few labels can overlap (for example "Query Optimization" and "Database Indexing"). Dragging fixes it, but an optional improvement is a short label-collision pass during the one-time layout.

---

## File layout
```
public/images/
  day.webp          # mid-day, no moon
  sunset.webp       # morning and evening warm light, no moon
  night.webp        # night, stars kept, no moon
  moon.png          # crescent sprite (transparent)
```

## Build steps for the agent
1. Add the 4 assets above to `public/images/` (keep the original `mondstadt.jpg` as a backup).
2. Replace the single static `background-image` with three stacked full-screen layers (`day`, `sunset`, `night`), each `background-size: cover; background-position: center`.
3. Add `#sun` and `#moon` elements above the layers and below the tint overlay.
4. Add `#tint` (full-screen overlay using `var(--tint)`) and a light vignette.
5. Add the JS: `istHour()`, the weight table `W`, the keyframe table `K`, `apply(hour)`, and `tick()`, which runs now and every 30 s while Live.
6. Replace hard-coded colours in the CSS with the CSS variables.
7. Add the glow layer (`.glow-layer` + `.spot` elements) and set `--glow` in `apply()`. Fine-tune spot positions against `night.webp`.
8. Build the left journey trail from Appendix A: two columns (trail on the left, cards on the right), 5 waypoints, labels under their own circles, colours from CSS variables, with the "toggle, don't just add" fix.
9. Build the static skills constellation from Appendix B inside the Skills card (requirement 7). Verify it does not move on its own.
10. Add the time simulator (slider, Live, optional Play) at the page end, after Contact.
11. Preload the 3 images so the first crossfade doesn't flash.
12. Respect `prefers-reduced-motion`: no continuous animation (still update on the 30 s tick).
13. Test with the slider at 05:30, 07:00, 12:00, 17:30, 19:00 and 22:00, and scroll the page top to bottom and back.

## Acceptance checklist
- [ ] No moon baked into any of the 3 images
- [ ] At 12:00 IST the page looks like daytime, and at 22:00 like night
- [ ] At 17:30 IST: orange sky, a large orange sun near the right horizon
- [ ] Sun moves left to right, moon moves left to right, both smoothly (no jumps)
- [ ] Opens in **Live** mode and uses IST for every visitor
- [ ] Fonts, borders and cards visibly change colour across the day and stay readable
- [ ] At 22:00 the windows, lantern and fireflies glow and pulse softly, and each spot sits exactly on its light
- [ ] The glow fades in around dusk (about 17:30 to 20:30), is partial at sunset, and is **fully off at 12:00**
- [ ] Glow spots stay aligned with the artwork when the window is resized (desktop and phone)
- [ ] Left trail has 5 numbered circles (About me, Projects, Skills, Resume, Contact), each label **directly under its own circle**
- [ ] Scrolling down fills the line and lights each circle with a glow. Scrolling up **dims and un-fills them in reverse**
- [ ] The current section's circle has a pulsing ring, and clicking a circle scrolls to its card
- [ ] Trail colours (line, circles, labels, glow) change with the time of day and stay readable
- [ ] Contact is a card with an email button
- [ ] Skills constellation: 5 hubs + 36 skills, **perfectly still** (nothing moves on its own)
- [ ] Clicking a skill highlights only its connections and shows its details. Clicking empty space clears it
- [ ] Search and category chips dim non-matching nodes
- [ ] Simulator at the page end works on desktop and mobile
- [ ] Total image weight is small and the page loads fast

## Reference
- Working demo (all of the above except the final page placement): https://claude.ai/artifact/AgcKQP4xPLRc6QBAc9Yuvb
- **Journey trail (recreate this, see requirement 6):** https://webdevpuneet.com/ui-snippets/scroll-progress-journey-trail/
- Day to night sky cycle (inspiration): https://webdevpuneet.com/ui-snippets/scroll-day-night-sky-cycle/
- Dynamic sky (inspiration): https://dynamic-sky.aakaashjois.com/
- Live site to update: https://about-me-nav.vercel.app/
- Constellation reference: https://algont-ier.com/en/graph

---

## Appendix A: Reference code for the journey trail
Copy of the snippet from https://webdevpuneet.com/ui-snippets/scroll-progress-journey-trail/ (pasted by the site owner). It is a **starting point**. Apply the changes from requirement 6 (5 waypoints, cards on the right, theme variables, toggle lit state on every update instead of only adding it).

```html
<!DOCTYPE html>
<html lang="en">
<head>
  <meta charset="UTF-8" />
  <meta name="viewport" content="width=device-width, initial-scale=1.0" />
  <title>Scroll Progress Journey Trail</title>
  <style>
    *{box-sizing:border-box;margin:0;padding:0}
    body{font-family:system-ui,-apple-system,sans-serif;background:#0a0b13;color:#fff}
    .jt-intro,.jt-outro{min-height:60vh;display:flex;flex-direction:column;justify-content:center;align-items:center;text-align:center;gap:10px;padding:24px}
    .jt-intro h1{font-size:clamp(30px,6vw,54px);letter-spacing:-.02em}
    .jt-intro p,.jt-outro p{color:#9aa0b8;font-size:16px;max-width:500px}
    .jt-layout{display:grid;grid-template-columns:120px 1fr;gap:clamp(20px,5vw,60px);max-width:900px;margin:0 auto;padding:0 24px}
    .jt-rail{position:sticky;top:14vh;align-self:start;height:72vh;display:flex;flex-direction:column;justify-content:space-between;align-items:center;padding:10px 0}
    .jt-rail-line{position:absolute;top:20px;bottom:20px;left:50%;width:3px;transform:translateX(-50%);background:#1c2135;border-radius:999px;overflow:hidden;z-index:0}
    .jt-rail-fill{position:absolute;top:0;left:0;width:100%;height:0%;background:linear-gradient(180deg,#6366f1,#22d3ee)}
    .jt-waypoint{position:relative;z-index:1;display:flex;flex-direction:column;align-items:center;gap:6px}
    .jt-dot{width:34px;height:34px;border-radius:50%;display:flex;align-items:center;justify-content:center;font-size:13px;font-weight:800;background:#11131f;border:2px solid #2a3148;color:#565f80;transition:background .35s,border-color .35s,color .35s,box-shadow .35s}
    .jt-dot.is-lit{background:#22d3ee;border-color:#22d3ee;color:#06111a;box-shadow:0 0 16px rgba(34,211,238,.7)}
    .jt-waypoint em{font-style:normal;font-size:11px;color:#6b7290;letter-spacing:.02em;transition:color .35s}
    .jt-waypoint.is-lit em{color:#c9d2f8}
    .jt-main{padding:8vh 0}
    .jt-step{min-height:60vh;display:flex;flex-direction:column;justify-content:center;gap:12px;border-top:1px solid #191d2c}
    .jt-step:first-child{border-top:none}
    .jt-step h2{font-size:clamp(24px,4vw,34px);letter-spacing:-.01em}
    .jt-step p{color:#a7adc4;font-size:16px;line-height:1.65;max-width:480px}
  </style>
</head>
<body>
  <section class="jt-intro"><h1>Scroll ↓</h1><p>A journey trail lights up sequentially as you pass each waypoint, with a connecting line that fills progressively between them.</p></section>
  <div class="jt-layout">
    <aside class="jt-rail" id="jtRail">
      <div class="jt-rail-line"><div class="jt-rail-fill" id="jtRailFill"></div></div>
      <div class="jt-waypoint" data-target="jtStep1"><span class="jt-dot">1</span><em>Sign up</em></div>
      <div class="jt-waypoint" data-target="jtStep2"><span class="jt-dot">2</span><em>Import data</em></div>
      <div class="jt-waypoint" data-target="jtStep3"><span class="jt-dot">3</span><em>Automate</em></div>
      <div class="jt-waypoint" data-target="jtStep4"><span class="jt-dot">4</span><em>Scale up</em></div>
    </aside>
    <main class="jt-main">
      <section class="jt-step" id="jtStep1"><h2>1. Sign up</h2><p>Create a workspace and invite your team — no credit card required to start exploring the product.</p></section>
      <section class="jt-step" id="jtStep2"><h2>2. Import your data</h2><p>Connect an existing spreadsheet or database and we'll map your fields automatically in seconds.</p></section>
      <section class="jt-step" id="jtStep3"><h2>3. Automate the busywork</h2><p>Set up rules once and let recurring tasks run themselves in the background, every single day.</p></section>
      <section class="jt-step" id="jtStep4"><h2>4. Scale with confidence</h2><p>Add seats, connect more sources, and lean on the same workflow as your team grows past the first hundred.</p></section>
    </main>
  </div>
  <section class="jt-outro"><p>Scroll back up — the trail dims and un-fills exactly in reverse.</p></section>
  <script>
    (function () {
      var steps = Array.prototype.slice.call(document.querySelectorAll('.jt-step'));
      var waypoints = Array.prototype.slice.call(document.querySelectorAll('.jt-waypoint'));
      var railFill = document.getElementById('jtRailFill');

      // Light each waypoint the first time its matching step scrolls past the
      // viewport's vertical center, using IntersectionObserver with a
      // rootMargin that shifts the effective trigger line to the middle.
      var observer = new IntersectionObserver(function (entries) {
        entries.forEach(function (entry) {
          var id = entry.target.id;
          var waypoint = waypoints.filter(function (w) { return w.getAttribute('data-target') === id; })[0];
          if (!waypoint) return;
          if (entry.isIntersecting) {
            waypoint.classList.add('is-lit');
            waypoint.querySelector('.jt-dot').classList.add('is-lit');
          }
        });
      }, { rootMargin: '-50% 0px -50% 0px' });

      steps.forEach(function (step) { observer.observe(step); });

      // The connecting line fills continuously from the overall scroll
      // fraction across the whole step sequence, not in discrete per-step
      // jumps, so it visually catches up smoothly between lit waypoints.
      var ticking = false;
      function updateRail() {
        ticking = false;
        var first = steps[0].getBoundingClientRect();
        var last = steps[steps.length - 1].getBoundingClientRect();
        var totalHeight = (last.top + last.height) - first.top;
        var viewportCenter = window.innerHeight / 2;
        var scrolledPast = viewportCenter - first.top;
        var progress = totalHeight > 0 ? scrolledPast / totalHeight : 0;
        progress = Math.max(0, Math.min(1, progress));
        railFill.style.height = (progress * 100) + '%';
      }
      function onScroll() {
        if (!ticking) {
          ticking = true;
          requestAnimationFrame(updateRail);
        }
      }
      window.addEventListener('scroll', onScroll, { passive: true });
      window.addEventListener('resize', onScroll);
      updateRail();
    })();
  </script>
</body>
</html>
```

---

## Appendix B: Skills constellation data

**Categories and skills (use these names exactly)**

| Category | Colour | Skills |
|---|---|---|
| Languages | `#f7c948` | JavaScript (ES6+), TypeScript |
| Frontend | `#5ab0ff` | HTML5, CSS3, React, Next, Angular, React Native, Redux, TanStack, SCSS, Bootstrap, Tailwind CSS |
| Backend | `#5fe3a1` | Node.js, Express.js, NestJS, Mongoose, REST APIs |
| Databases | `#ff8fa3` | MongoDB, PostgreSQL, MySQL, Redis, Azure Cosmos DB, Database Indexing, Query Optimization |
| DevOps & Cloud | `#c39bff` | Docker, Jenkins, CI/CD Pipelines, AWS (EC2, S3), AWS Deployment, Nginx, Linux, Linux Server Management, Git, GitHub, Bitbucket |

Every skill is linked to its category hub (spring length ~88).

**Extra cross-links between skills (spring length ~70).** These give the constellation shape. Edit freely.
```
JavaScript (ES6+) - TypeScript, React, Node.js
TypeScript - React, Next, Angular, NestJS
React - Next, React Native, Redux, TanStack
HTML5 - CSS3
CSS3 - SCSS, Bootstrap, Tailwind CSS
Node.js - Express.js, NestJS, Redis
Express.js - Mongoose, REST APIs
Mongoose - MongoDB
MongoDB - Azure Cosmos DB
PostgreSQL - Query Optimization
MySQL - Database Indexing
Database Indexing - Query Optimization
Docker - CI/CD Pipelines, AWS Deployment
Jenkins - CI/CD Pipelines
AWS (EC2, S3) - AWS Deployment
Nginx - Linux Server Management
Linux - Linux Server Management
Git - GitHub, Bitbucket
GitHub - CI/CD Pipelines
```

**Layout recipe (one-time, then frozen)**
- Start hubs on an ellipse around the canvas centre (radius ~36% of the smaller side). Start each skill near its hub, with seeded jitter.
- Forces: repulsion `6200 / distance^2` (ignore pairs farther than ~330px), link springs (strength 0.035), weak centre gravity, velocity damping 0.82, and keep nodes inside the canvas with a margin (about 50px horizontally, 30px vertically, so labels aren't clipped).
- Run ~700 steps with a cooling factor, **then stop forever**.
- The working implementation is in `bg-cycle.html` (search for "skills constellation").
