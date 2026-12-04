# Ideas

Feature ideas for the site that fit its look: lamplit streets, fog, ink lamps, "It's all in your head", *Carpe noctem*.

## Mood and atmosphere

1. DONE **Lamp cursor glow.** On desktop, the mouse carries a faint warm pool of light that lights up the grain and fog under it, like walking under a street lamp. The rest of the page stays a bit darker. It's cheap to build (one radial gradient) and gives a lot of mood.
2. **Flickering hero lamp.** Every 20–40 seconds the hero lamp stutters, like a failing sodium bulb. It happens rarely enough that people catch it by accident.
3. **Night-aware page.** Between dusk and dawn in Banská Bystrica (worked out from the real sunset time), the site gets darker and foggier, and a small line appears: *"It is night in Banská Bystrica. Carpe noctem."* During the day it could say *"The lamps are off. Come back after dark."*
4. DONE **"It's all in your head" mode.** A hidden toggle, maybe triggered by typing `solipsism` or clicking the about quote, that takes you to easter egg page with a lamp.
   DONE **"Carpe noctem" mode.** A hidden toggle, that takes you to easter egg page with a rope
   DONE **"Carpe noctem" in footer mode.** A hidden toggle, that takes you to easter egg page with a mirror

## Music

5. **Lyrics drawer.** On each release, show lyrics in the serif with the ink rules as dividers, in both EN and SK. The existing i18n setup fits this well.
6. **Persistent mini-player.** A slim audio bar pinned at the bottom, so the music keeps playing while people scroll. Needs native audio files, because the Bandcamp iframe can't follow the scroll.

## Live

7. **Countdown to the next show.** A quiet "next show in 12 nights" (counted in nights, not days) above the live list, plus an "add to calendar" (.ics) link for each show.
8. **Past shows archive.** Split upcoming and past shows. Past shows link to their photo sets (e.g. `assets/img/release-show/`).

## Fan-facing

9. **Newsletter / "Light a lamp" signup.** A simple email signup, framed as lighting a lamp. Every subscriber adds a tiny lamp to a row of lights at the bottom of the page.
10. **Fan-drawn ink lamp generator.** Someone types their name and the site makes a shareable Instagram-story image in the ink style, e.g. *"[name] walks the lamplit streets."* More work to build.

## Small polish

11. DONE **Custom 404 page.** *"There is nothing here. There was never anything here."* with the fog and one lamp.
12. DONE **Console easter egg.** The ASCII logo and *Carpe noctem* printed in devtools.
13. **Reduced-motion and save-data respect.** If the visitor's device asks for less motion or less data, turn off the fog and grain animation.