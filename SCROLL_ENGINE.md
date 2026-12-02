# Scroll Engine Architecture — Cheese Hut

## Overview
`src/components/cinematic/ScrollVideoChapter.tsx` powers all three cinematic storytelling chapters (`V1`, `V2`, `V3`) on `/`:
- **V1 (`#chapter-exterior`)**: Fullscreen hero chapter (`min-h-[260vh] md:min-h-[300vh]`). Scrubs 120 WebP frames from dusk exterior facade through the entrance into the dining hall.
- **V2 (`#chapter-kitchen`)**: Zigzag left-aligned editorial stage (`min-h-[310vh] md:min-h-[360vh]`). Maps 4 synchronized culinary phases across 120 frames: dough prep -> mozzarella sprinkle -> brick flame oven -> plated spread.
- **V3 (`#chapter-family`)**: Zigzag right-aligned editorial stage (`min-h-[250vh] md:min-h-[290vh]`). Scrubs muted across 120 frames; provides an explicit user-triggered `Watch Family Clip With Audio` modal (`family-dining.mp4`) so audio never autoplays while scrubbing.

## Deterministic Frame Mapping & Geometry
1. Native scroll is never hijacked (`wheel` and `touch` events remain untouched).
2. Each chapter wraps a sticky viewport stage (`top-0 h-[100dvh]` for Hero with `pt-24` clearance under sticky header; `top-[68px] h-[calc(100dvh-68px)]` for V2 & V3) inside a tall vertical runway.
3. On `scroll`, `resize`, `visualViewport.resize`, and `ResizeObserver` callbacks throttled via `requestAnimationFrame`:
   ```ts
   const scrollable = Math.max(1, rect.height - stageH);
   const raw = (headerOffset - rect.top) / scrollable;
   const progress = Math.min(1, Math.max(0, raw));
   const frameIdx = Math.round(progress * (totalFrames - 1));
   ```
4. Every frame `0..119` is reached deterministically forward (`0 -> 1`) and backward (`1 -> 0`) before the stage unpins.

## Progressive Loading, Caching & Fallback
- **Poster baseline**: `<img src={posterUrl} />` renders immediately beneath the `<canvas>` so stages are never blank on slow networks or failed frame loads.
- **LRU Frame Cache**: Holds up to ~84 decoded `HTMLImageElement`s in memory, evicting frames farthest from the active scroll frame while retaining frame `0` and `119`.
- **Priority Prefetch**: Preloads anchor frames (`0`, `119`, and every ~10% stride) immediately, plus a sliding window `[frameIdx - 8 .. frameIdx + 14]`. If the exact target frame is still decoding during a rapid flick, `findNearestLoaded()` draws the closest cached frame to prevent flicker.
- **Reduced Motion**: Under `prefers-reduced-motion: reduce`, tall sticky runways collapse into standard accessible side-by-side layout with static poster imagery and optional clip dialog.
- **Zero Debug Overlays**: Only a subtle bottom progress hairline and narrative phase dots appear; no FPS counters, `CH/FRAME` overlays, or timestamps are displayed.
