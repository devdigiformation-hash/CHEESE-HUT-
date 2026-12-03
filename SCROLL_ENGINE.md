# Cinematic Playback Architecture — Cheese Hut

## Overview
`src/components/cinematic/CinematicVideoChapter.tsx` powers all three automatic visibility-driven HTML5 `<video>` storytelling chapters (`V1`, `V2`, `V3`) on `/`:
- **Free Page Scrolling**: Zero scroll-scrubbing, zero GSAP ScrollTrigger, zero `<canvas>` sequences, zero pinned `250vh–360vh` runways, and zero scroll-jacking. Users scroll freely from top to footer at any speed.
- **V1 (`#chapter-exterior`, Full-Screen Hero + Card Below Video)**: Displays `exterior-arrival.mp4` (`1280×720`, `24 fps`, `5.0s` cleaned exterior-to-dining walkthrough) fullscreen on desktop (`lg:h-[100dvh]`) and full-width on mobile without any text overlay colliding with illuminated signage. Directly below Video 1 sits the crystal-clear `.cinematic-glass-card` displaying `"Freshly Made. Happily Shared."` with `"Explore Menu"` and `"Order Now"` CTAs.
- **V2 (`#chapter-kitchen`, Zigzag 60% Right Video / 40% Left Card)**: Displays `kitchen-prep.mp4` (`1280×720`, `24 fps`, `10.0s`) inside a `rounded-2xl lg:rounded-3xl` container on the right (`lg:col-span-3`), synchronized via native `timeupdate` against 4 kitchen story phases inside the left crystal-clear glass card (`lg:col-span-2`). Stacks vertically cleanly on mobile and tablet (`< lg`).
- **V3 (`#chapter-family`, Zigzag 60% Left Video / 40% Right Card)**: Displays `family-dining.mp4` (`1280×720`, `24 fps`, `10.0s`) inside a `rounded-2xl lg:rounded-3xl` container on the left with a crystal-clear glass content card (`"Order Family Feast"` CTA + user-triggered `"Audio"` modal button) on the right.

## Visibility-Controlled Auto-Play Lifecycle (`IntersectionObserver` + Hysteresis)
Every chapter uses an `IntersectionObserver` attached to its video container with enter/exit hysteresis (`ENTER = 0.35`, `EXIT = 0.12`):
1. **Enters Viewport (`ratio >= 0.35`)**: Resets `currentTime = 0`, enforces `muted = true`, `defaultMuted = true`, `playbackRate = 1`, and starts natural playback cleanly (`video.play()`).
2. **Remains Visible**: Continues natural-speed playback independent of scroll velocity, stops, or direction, keeping active phases and progress bar synced via `onTimeUpdate`.
3. **Leaves Viewport (`ratio <= 0.12` or `!isIntersecting`)**: Pauses playback, resets `currentTime = 0`, and clears completion state so re-entry starts cleanly from `0s`.
4. **Reaches End (`onEnded`, no `loop`)**: Holds the final frame visibly without looping or auto-restarting while still inside the viewport; restarts from `0s` only after leaving and re-entering.
5. **Network & Mobile Efficiency**: Hero uses `preload="auto"`; below-the-fold chapters `V2`/`V3` use `preload="metadata"` with crisp `.webp` `poster` frames so offscreen video payloads are deferred until needed. Respects `prefers-reduced-motion: reduce` with static crisp posters and accessible modal playback.
