# Scroll Engine Architecture — Cheese Hut

## Overview
`src/components/cinematic/ScrollVideoChapter.tsx` powers all three cinematic storytelling chapters (`V1`, `V2`, `V3`) on `/`:
- **V1 (`#chapter-exterior`, Full-Screen Hero)**: Pinned fullscreen chapter (`min-h-[250vh] md:min-h-[290vh]`) scrubbing 120 WebP frames from dusk exterior facade through open glass doors into the dining hall with a compact floating crystal-clear glass overlay.
- **V2 (`#chapter-kitchen`, Zigzag Right Video / Left Card)**: Sticky `40% Left Card / 60% Right Rounded Video` 5-column desktop layout (`lg:grid-cols-5`, vertical stack `< lg`) inside `min-h-[270vh] md:min-h-[320vh]`. Synchronizes 4 culinary phases across 120 frames: dough prep -> mozzarella sprinkle -> brick flame oven -> hot pass plating.
- **V3 (`#chapter-family`, Zigzag Left Video / Right Card)**: Sticky `60% Left Rounded Video / 40% Right Card` mirrored layout (`min-h-[235vh] md:min-h-[270vh]`). Scrubs muted across 120 frames and includes a user-initiated `"Audio"` modal button (`family-dining.mp4`).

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

## Progressive Loading, Caching & Compact Anchored Cards
- **Poster baseline**: `<img src={posterUrl} />` renders immediately beneath the `<canvas>` (`object-contain object-[50%_34%] md:object-cover`) so stages never flash blank or clip mobile subjects.
- **LRU Frame Cache**: Holds up to ~96 decoded `HTMLImageElement`s in memory, evicting frames farthest from the active scroll frame while retaining frame `0` and `119`.
- **Priority Prefetch**: Preloads anchor frames (`0`, `119`, and every ~10% stride) plus first 18 frames immediately, alongside a sliding window `[frameIdx - 10 .. frameIdx + 16]` and `Math.abs(prev - clamped) > 0.002` render deduplication.
- **Crystal-Clear Neutral Glass Cards**: Overlay cards across all three chapters use `.cinematic-glass-card` (`background: rgba(255, 255, 255, 0.02)`, `backdrop-filter: blur(1px)`, `1px solid rgba(255, 255, 255, 0.2)`, `border-radius: 20px`) with `.cinematic-text-shadow` and zero stage-wide dark gradient scrims so cinematic footage remains sharp and unobstructed behind the panels on desktop, tablet, and mobile.
- **Subject-Clear Compact Overlay Cards**: Desktop overlay cards are compact (`max-w-[315px]`, `~3.8%–7.8%` of visible stage across `1366×768` to `1920×1080`) with per-chapter anchoring (`bottom-left` on V1, `top-left` on V2, `top-right` on V3) and narrow bottom-positioned mobile cards (`max-w-[330px]`) so cinematic footage remains dominant.
- **Smooth Native Scrubbing**: Removed global `html { scroll-behavior: smooth; }` override so wheel, touch, and programmatic scroll-scrubbing stay instant without interpolation lag.
- **Reduced Motion**: Under `prefers-reduced-motion: reduce`, tall sticky runways collapse into standard accessible side-by-side layout with static poster imagery and optional clip dialog.
- **Zero Debug Overlays**: Only a subtle bottom progress hairline and narrative phase dots appear; no FPS counters, `CH/FRAME` overlays, or timestamps are displayed.
