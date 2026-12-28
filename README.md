# Bar 88

![The Bar 88 logo over the rooftop pool and skyline, with the main controls along the bottom](screenshots/title-rooftop.png)

Bar 88 is a first-person 3D bar game set on the 88th floor of a cyberpunk tower where it never stops raining. You are the only waiter on shift. Take orders, mix drinks by hand, carry them across four floors, and keep everyone happy until closing time.

If you would rather not work, don't. You can also wander around, take any free seat and listen to the rain, or use the bar as a quiet place to study with a focus timer.

It runs in a desktop browser. There is nothing to install and no account to make.

**Jump to:** [Run it](#run-it) · [How to play](#how-to-play) · [Controls](#controls) · [The bar, floor by floor](#the-bar-floor-by-floor) · [Relax and study](#relax-and-study) · [Saves](#saves) · [How it was made](#how-it-was-made) · [Credits and licenses](#credits-and-licenses)

![Two guests at the long copper bar, with coloured bottles glowing behind it](screenshots/main-bar.jpg)

## Run it

The game loads its files with JavaScript modules, so opening `index.html` by double-clicking won't work. It needs a small local web server. If you have Python 3, run this in the project folder:

```bash
python3 -m http.server 8000
```

Then open <http://localhost:8000>. Any other static file server will do. There is no build step, and the game makes no requests to other sites.

You will need:

- a desktop or laptop with a keyboard and mouse (there are no touch controls)
- a recent browser with WebGL 2
- a reasonable graphics chip; the game lowers its resolution by itself if the frame rate drops
- a little patience on first load, since it fetches about 50 MB

It has been tested in a Chromium-based browser on a Mac. Other browsers and systems should work but have not been tested.

## How to play

Each night starts with the lift doors opening. You have a few minutes, four hearts and three goals.

**1. Take an order.** Guests who want something have an amber ring over their head. Walk up and click. Their drink appears on a ticket in the top left corner, with everything that goes in it.

![Nathan at the bar ordering a Blue Static, with the recipe on a ticket](screenshots/order.jpg)

**2. Make the drink.** Go behind the bar and pick up the mug or glass shown on the ticket. Click a bottle or machine to start pouring, then click again while the bar is inside the bright band. A clean stop is a perfect pour. Boba, mint and other dry ingredients take one click. Some drinks need shaking once the liquids and ice are in, and the garnish goes on last.

![Pouring Neon blue, with the gauge just reaching the bright band](screenshots/pour.jpg)

**3. Serve it.** Carry it back to the guest, who now has a blue ring, and click. Quick service and perfect pours mean better tips. If you make a mess of a drink, tip it away at the end of the bar and start again.

![A finished drink on the tray, ready to serve, with the recipe book open](screenshots/recipes.jpg)

![Nathan has been served: 32 tokens and a 21 token tip](screenshots/serve.jpg)

### What makes it harder

- **Hearts.** A guest who gives up waiting costs you a heart. A critic costs two. Run out and the bar closes early. You keep your tokens, but you have to try that night again.
- **Goals.** Every night has three, such as earning a set amount or serving someone on the rooftop. Each one is worth a star and some tokens, and stars raise your rank from "New on the floor" to "Nobody pours like you".
- **Rush hour.** Orders come faster in the middle of the night, and tips go up by half.
- **Surprises.** From the second night you may find loose tokens scattered around the bar, or someone may leave without paying. Catch them before they reach the lift. Critics and groups turn up from night three, and power cuts from night four.
- **Themed nights.** Every second night from night four has a twist, such as hidden recipes, impatient guests who pay more, or faster pours.
- **The zone.** String enough perfect pours together and for a short while pours get easier, you walk faster and tips go up.
- **It keeps climbing.** Guests get less patient, pours get quicker and the bright band gets smaller. From night seven, the band starts to move.

![The bar in the dark during a power cut, with a prompt to reset the fuse box](screenshots/power-cut.jpg)

*A power cut. Reset the fuse box beside the lift, or wait for the backup. (I set this one off early for the picture; they normally start on night four.)*

### Between nights

There are 21 drinks, from the three-part Neon Espresso to the eleven-part Halo Eighty-Eight. You start with four and get up to two more each night. Spend your tokens on 12 kinds of upgrade: a wider tray, faster machines, warmer seats, better tips, an extra heart, or a very expensive golden tray.

![The end of night one, showing earnings, goals and the upgrade shop](screenshots/end-of-night.jpg)

## Controls

| Input | What it does |
| --- | --- |
| `W` `A` `S` `D` | Walk |
| Mouse | Look around |
| Click | Take orders, pick up, pour, stop pouring, serve, sit, sip |
| `Shift` | Hurry |
| `Space` | Jump |
| `Q` | Switch between the drinks on your tray |
| `R` or `Tab` | Open or close the recipe book |
| `1` to `4` | Choose a floor while in the lift |
| `P` or `Esc` | Pause, change the volume and look speed, or see the credits |

The up and down arrow keys also walk, and left and right turn you. To climb a ladder, walk into it.

## The bar, floor by floor

You can take the stairs or the glass lift. The lift notices which floor you are on and comes to meet you. Inside, click a floor on the panel or press its number.

| | |
| --- | --- |
| ![The glass lift on the rooftop, lit in blue, between two fire bowls](screenshots/glass-lift.jpg) | ![The floor panel inside the lift, with the city behind the glass](screenshots/inside-the-lift.jpg) |

### Floor 88: the main bar

This is where you start. Around the bar are a lantern-lit main room, a balcony, and a covered terrace with a long couch and a counter facing the city. A bridge leads out to Platform 88, a round deck hanging over the drop.

| | |
| --- | --- |
| ![The main room, with paper lanterns over the stairwell](screenshots/main-room.jpg) | ![The view from behind the bar](screenshots/behind-the-bar.jpg) |
| ![The terrace in the rain, lit by neon signs](screenshots/rain-terrace.jpg) | ![A guest working on a laptop on the balcony](screenshots/balcony.jpg) |
| ![Platform 88 seen from the sky bridge](screenshots/platform-88.jpg) | ![The neon stairs up to the rooftop](screenshots/neon-stairs.jpg) |

### Floor 87: the Copper lounge

Copper pipes, warm lamps and glass on all four sides.

![The Copper lounge, with its staircase and city views](screenshots/copper-lounge.jpg)

### Floor 86: the Cloud loft

The quiet floor: an open fire, deep sofas, bookshelves and a row of desks by the window.

| | |
| --- | --- |
| ![The fire and sofas in the Cloud loft](screenshots/cloud-loft.jpg) | ![Guests at the window desks in the Cloud loft](screenshots/loft-desks.jpg) |

### The rooftop

Up the neon stairs there is a second full bar, so you can mix drinks for rooftop guests without going back down. There are also fire tables, strings of lights and an infinity pool.

![The rooftop, with string lights, a fire table and the skyline](screenshots/rooftop.jpg)

| | |
| --- | --- |
| ![The rooftop bar](screenshots/rooftop-bar.jpg) | ![An orange sofa and a fire table beside the pool](screenshots/rooftop-fire.jpg) |

![The infinity pool in front of the city](screenshots/infinity-pool.jpg)

### Somewhere else

There is one more place, and the lift doesn't go there. Skip these two pictures if you want to find it yourself.

<details>
<summary>Show the secret spot</summary>

Two chairs, an open book, a candle and the whole skyline. Guests never come up here. Look for a ladder behind a wooden screen at the far end of the rooftop bar.

![Two red chairs and a small table above the city](screenshots/secret-spot.jpg)

![The view from one of the chairs](screenshots/secret-spot-seat.jpg)

</details>

### The guests

Twelve different guests come and go. They sit in pairs or bring a laptop, chat with each other over their drinks, and have their own way of ordering.

| | |
| --- | --- |
| ![Vex at the bar with a laptop](screenshots/guest-vex.jpg) | ![Sophia at a candlelit table on Platform 88](screenshots/guest-sophia.jpg) |
| ![Leon Pang at a window table in the Copper lounge](screenshots/guest-leon-pang.jpg) | ![Carla and Nyx on the terrace couch](screenshots/guests-carla-nyx.jpg) |

## Relax and study

**Just relax** removes the clock, the orders and the hearts. Walk anywhere, sit in any free seat and sip something while people come and go around you.

**Study** gives you a seat and a focus timer. Choose how long to focus, how long to rest, how many rounds to do and which of six places to sit. It starts completely silent. The Sounds button has separate sliders for jazz, rain and trains, quiet voices, bar sounds and the timer bell.

![A study session at a loft desk, with 39:47 left on the timer](screenshots/study.jpg)

## Saves

The game saves by itself in your browser's local storage. It keeps your tokens, night, upgrades, stars, best night, settings, study plan, focus minutes for the day, and whether you have found the secret spot. The save stays on your computer and is never sent anywhere.

There is no save file in this repository, so everyone starts on night 1 with 0 tokens and no upgrades. Tokens are saved every time you serve a drink. A new night only counts once you reach closing time.

Your progress belongs to one browser and one web address, so it won't follow you to another device. To start over, clear the site data for the address you play on. You can also open the browser console on the game page, run this, and reload:

```js
localStorage.removeItem('halflight')
```

(`halflight` comes from an early working title.)

## How it was made

Bar 88 is written in plain JavaScript, HTML and CSS, with no game engine and no framework. It was built with [Claude Code](https://claude.com/claude-code), Anthropic's AI coding tool.

- **3D:** [three.js](https://threejs.org) r188 on WebGL 2, with custom shaders for materials, rain, haze, reflections and the final picture.
- **The building:** the rooms and furniture were modelled in code. The light bouncing around them was worked out ahead of time by a small path tracer written in C++, then stored with the geometry. That is why candlelight can look soft without slowing the game down.
- **The city:** towers, trains, signs and rain are generated when the game starts.
- **The guests:** third-party 3D models from Sketchfab, credited below. They were simplified, fitted to a shared skeleton, re-posed and lightly recoloured.
- **The sound:** there are no audio files. The jazz, rain, trains, voices and clinking glasses are all made live with the Web Audio API.
- **The text:** uses fonts already on your computer, so lettering can look a little different from the screenshots.

The files named `world-*.png`, `guests-0.png` and `waiter-0.png` look like coloured noise if you open them. They are 3D data packed as images, not pictures.

This repository holds the finished game. The scripts that modelled the building, baked the light and prepared the guests are not included.

```text
index.html      page, menus and styles
src/            the game itself
  main.js         start-up, menus and the frame loop
  game.js         guests, drinks, orders and the player
  fun.js          goals, hearts, events and themed nights
  relax.js        sitting down and relax mode
  study.js        the focus timer
  levels.js       floors, stairs, the lift and the ladder
  gfx.js, glsl.js, post.js   materials, lighting and image effects
  city.js, people.js, audio.js   the city, the guests and the sound
assets/         3D data and guest textures
vendor/         three.js and its license
screenshots/    the pictures on this page
```

## Credits and licenses

### Guest models

The guests are based on these models from Sketchfab. Each is licensed under [Creative Commons Attribution 4.0 (CC BY 4.0)](https://creativecommons.org/licenses/by/4.0/). Titles, artists and licenses were checked against the Sketchfab listings on 28 December 2026.

| In the game | Original model | Artist |
| --- | --- | --- |
| Mei | [Shang Hai Style Lady in glasses](https://sketchfab.com/3d-models/shang-hai-style-lady-in-glasses-2e4260a3cdd5402f954ed2d932536e7d) | aribb |
| Alina | [Alina Ip, realistic Asian woman (Animated)](https://sketchfab.com/3d-models/alina-ip-realistic-asian-woman-animated-600d4d4aa71c4181b2567a3605ce8c57) | Jungle Jim |
| Eric | [Eric Rigged 001 - Rigged 3D Business Man](https://sketchfab.com/3d-models/eric-rigged-001-rigged-3d-business-man-a46bc9f67aaa415bb4f3241eef900e7f) | Renderpeople |
| Leon Pang | [Cool Man](https://sketchfab.com/3d-models/cool-man-ad14b71697dd4ea7836c1f06c75e5f72) | ardhanaputra |
| Nathan | [Nathan Animated 003 - Walking 3D Man](https://sketchfab.com/3d-models/nathan-animated-003-walking-3d-man-143a2b1ea5eb4385ae90a73657aca3bc) | Renderpeople |
| Sophia | [Sophia Animated 003 - Animated 3D Woman](https://sketchfab.com/3d-models/sophia-animated-003-animated-3d-woman-dc448c3be0e74f96a55fb475a13433cf) | Renderpeople |
| Carla | [Carla Rigged 001 - Rigged 3D Business Women](https://sketchfab.com/3d-models/carla-rigged-001-rigged-3d-business-women-acf520f450d14dd799f98a6fede3edf5) | Renderpeople |
| Claudia | [Claudia Rigged 002 - 3D Rigged Business Women](https://sketchfab.com/3d-models/claudia-rigged-002-3d-rigged-business-women-c659bd0accab47c6bbe390cf822a2b92) | Renderpeople |
| Vex | [Cyberpunk Female Character Warrior Girl](https://sketchfab.com/3d-models/cyberpunk-female-character-warrior-girl-6910082f664e47688ac3286cc8972dc6) | 3dUVpro |
| Nyx | [Cyberpunk women](https://sketchfab.com/3d-models/cyberpunk-women-e332a41a98a94b19983b291c039696ca) | YØD |
| Joon | [Korean Male Model Avatar, Second Life 3D Scan](https://sketchfab.com/3d-models/korean-male-model-avatar-second-life-3d-scan-59d8ab732b8a43bda742d4e72ef5a876) | McNabbot |
| Dennis | [Dennis Posed 004 - Male Standing Business Model](https://sketchfab.com/3d-models/dennis-posed-004-male-standing-business-model-e211ffd52a96416e89c0cc415a388d61) | Renderpeople |

**Changes made:** the models were simplified, fitted to a shared skeleton, re-posed and lightly recoloured for this game. The names and lines the guests have in the game are fictional. The artists did not make or endorse Bar 88. The same credits are in the game, under Pause, then Credits. If you share or adapt these models, keep the credit, the license link and a note of what you changed.

### Code

[three.js](https://github.com/mrdoob/three.js) r188, copyright 2010-2026 three.js authors, is included unmodified under the MIT License. The full text is in [`vendor/THREE-LICENSE`](vendor/THREE-LICENSE).

### Everything else

No license has been chosen yet for the game's own code, rooms, writing and sound. Until one is added, please ask before reusing them. This does not change the licenses of the third-party work above.
