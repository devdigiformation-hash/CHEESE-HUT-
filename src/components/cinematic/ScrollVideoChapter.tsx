"use client";

import React, { useCallback, useEffect, useMemo, useRef, useState, useSyncExternalStore } from "react";
import Link from "next/link";
import { Volume2, VolumeX, Play, Pause, X } from "lucide-react";

function subscribeReducedMotion(cb: () => void) {
  const mq = window.matchMedia("(prefers-reduced-motion: reduce)");
  mq.addEventListener("change", cb);
  return () => mq.removeEventListener("change", cb);
}

function getReducedMotionSnapshot() {
  return window.matchMedia("(prefers-reduced-motion: reduce)").matches;
}

export interface StoryPhase {
  start: number;
  end: number;
  eyebrow: string;
  title: string;
  body: string;
  badge?: string;
  align?: "left" | "right" | "bottom-left";
}

interface ScrollVideoChapterProps {
  id: string;
  chapterTitle: string;
  framePrefix: string; // e.g. "/media/v1/frame-"
  frameExt?: string; // e.g. ".webp"
  totalFrames: number;
  posterUrl: string;
  phases: StoryPhase[];
  layout: "hero" | "zigzag-left" | "zigzag-right";
  focalPoint?: { x: number; y: number };
  isHero?: boolean;
  primaryCta?: { label: string; href: string };
  secondaryCta?: { label: string; href: string };
  optionalAudioVideoUrl?: string;
  optionalAudioButtonLabel?: string;
}

function formatFrameUrl(prefix: string, indexZeroBased: number, ext: string): string {
  const num = String(indexZeroBased + 1).padStart(3, "0");
  return `${prefix}${num}${ext}`;
}

export function ScrollVideoChapter({
  id,
  chapterTitle,
  framePrefix,
  frameExt = ".webp",
  totalFrames,
  posterUrl,
  phases,
  layout,
  focalPoint = { x: 0.5, y: 0.5 },
  isHero = false,
  primaryCta,
  secondaryCta,
  optionalAudioVideoUrl,
  optionalAudioButtonLabel = "Watch Original Family Clip with Sound",
}: ScrollVideoChapterProps) {
  const trackRef = useRef<HTMLDivElement | null>(null);
  const canvasRef = useRef<HTMLCanvasElement | null>(null);
  const cacheRef = useRef<Map<number, HTMLImageElement>>(new Map());
  const loadingRef = useRef<Set<number>>(new Set());
  const lastDrawnFrameRef = useRef<number>(-1);
  const currentTargetRef = useRef<number>(0);

  const [progress, setProgress] = useState(0);
  const reducedMotion = useSyncExternalStore(
    subscribeReducedMotion,
    getReducedMotionSnapshot,
    () => false
  );
  const [hasCanvasFrame, setHasCanvasFrame] = useState(false);
  const [audioModalOpen, setAudioModalOpen] = useState(false);
  const [videoMuted, setVideoMuted] = useState(false);
  const [videoPlaying, setVideoPlaying] = useState(true);
  const modalVideoRef = useRef<HTMLVideoElement | null>(null);

  const findNearestLoaded = useCallback((target: number): HTMLImageElement | null => {
    const cache = cacheRef.current;
    const exact = cache.get(target);
    if (exact && exact.complete && exact.naturalWidth > 0) return exact;
    for (let offset = 1; offset < totalFrames; offset++) {
      const before = cache.get(target - offset);
      if (before && before.complete && before.naturalWidth > 0) return before;
      const after = cache.get(target + offset);
      if (after && after.complete && after.naturalWidth > 0) return after;
    }
    return null;
  }, [totalFrames]);

  const drawFrame = useCallback(
    (frameIndex: number) => {
      const canvas = canvasRef.current;
      if (!canvas) return;
      const img = findNearestLoaded(frameIndex);
      if (!img) return;

      const dpr = Math.min(window.devicePixelRatio || 1, 2);
      const rect = canvas.getBoundingClientRect();
      const targetW = Math.max(1, Math.round(rect.width * dpr));
      const targetH = Math.max(1, Math.round(rect.height * dpr));

      if (canvas.width !== targetW || canvas.height !== targetH) {
        canvas.width = targetW;
        canvas.height = targetH;
      }

      const ctx = canvas.getContext("2d");
      if (!ctx) return;

      const iw = img.naturalWidth;
      const ih = img.naturalHeight;
      const scale = Math.max(targetW / iw, targetH / ih);
      const drawW = iw * scale;
      const drawH = ih * scale;
      const dx = (targetW - drawW) * focalPoint.x;
      const dy = (targetH - drawH) * focalPoint.y;

      ctx.clearRect(0, 0, targetW, targetH);
      ctx.drawImage(img, dx, dy, drawW, drawH);
      lastDrawnFrameRef.current = frameIndex;
      setHasCanvasFrame(true);
    },
    [findNearestLoaded, focalPoint.x, focalPoint.y]
  );

  const pruneCache = useCallback((centerFrame: number) => {
    const cache = cacheRef.current;
    const maxEntries = 84;
    if (cache.size <= maxEntries) return;
    const keys = [...cache.keys()].sort(
      (a, b) => Math.abs(b - centerFrame) - Math.abs(a - centerFrame)
    );
    while (cache.size > maxEntries && keys.length > 0) {
      const k = keys.shift();
      if (k !== undefined && k !== 0 && k !== totalFrames - 1) {
        cache.delete(k);
      }
    }
  }, [totalFrames]);

  const loadFrame = useCallback(
    (index: number) => {
      if (index < 0 || index >= totalFrames) return;
      const cache = cacheRef.current;
      if (cache.has(index) || loadingRef.current.has(index)) return;
      loadingRef.current.add(index);

      const img = new Image();
      img.decoding = "async";
      img.onload = () => {
        loadingRef.current.delete(index);
        cache.set(index, img);
        pruneCache(currentTargetRef.current);
        if (Math.abs(index - currentTargetRef.current) <= 2 || lastDrawnFrameRef.current === -1) {
          drawFrame(currentTargetRef.current);
        }
      };
      img.onerror = () => {
        loadingRef.current.delete(index);
      };
      img.src = formatFrameUrl(framePrefix, index, frameExt);
    },
    [drawFrame, frameExt, framePrefix, pruneCache, totalFrames]
  );

  // Initial keyframe preload (first frame + sparse anchors)
  useEffect(() => {
    loadFrame(0);
    loadFrame(totalFrames - 1);
    const step = Math.max(1, Math.floor(totalFrames / 10));
    for (let i = step; i < totalFrames; i += step) {
      loadFrame(i);
    }
  }, [loadFrame, totalFrames]);

  const scheduleWindowPrefetch = useCallback(
    (center: number) => {
      loadFrame(center);
      for (let d = 1; d <= 14; d++) {
        loadFrame(center + d);
        if (d <= 8) loadFrame(center - d);
      }
    },
    [loadFrame]
  );

  // Deterministic scroll-to-frame sync + resize observer
  useEffect(() => {
    if (reducedMotion) return;

    let rafId = 0;

    const updateFromScroll = () => {
      rafId = 0;
      const track = trackRef.current;
      if (!track) return;

      const headerOffset = isHero ? 0 : 68;
      const viewportH = window.visualViewport?.height || window.innerHeight;
      const stageH = Math.max(320, viewportH - headerOffset);
      const rect = track.getBoundingClientRect();
      const scrollable = Math.max(1, rect.height - stageH);
      const raw = (headerOffset - rect.top) / scrollable;
      const clamped = Math.min(1, Math.max(0, raw));

      setProgress(clamped);

      const frameIdx = Math.min(
        totalFrames - 1,
        Math.max(0, Math.round(clamped * (totalFrames - 1)))
      );
      currentTargetRef.current = frameIdx;
      scheduleWindowPrefetch(frameIdx);
      drawFrame(frameIdx);
    };

    const onScrollOrResize = () => {
      if (!rafId) {
        rafId = window.requestAnimationFrame(updateFromScroll);
      }
    };

    updateFromScroll();
    window.addEventListener("scroll", onScrollOrResize, { passive: true });
    window.addEventListener("resize", onScrollOrResize, { passive: true });
    window.visualViewport?.addEventListener("resize", onScrollOrResize);

    const ro = new ResizeObserver(onScrollOrResize);
    if (trackRef.current) ro.observe(trackRef.current);

    return () => {
      if (rafId) window.cancelAnimationFrame(rafId);
      window.removeEventListener("scroll", onScrollOrResize);
      window.removeEventListener("resize", onScrollOrResize);
      window.visualViewport?.removeEventListener("resize", onScrollOrResize);
      ro.disconnect();
    };
  }, [drawFrame, isHero, reducedMotion, scheduleWindowPrefetch, totalFrames]);

  const activePhase = useMemo(() => {
    return (
      phases.find((p) => progress >= p.start && progress <= p.end) ??
      phases[phases.length - 1]
    );
  }, [phases, progress]);

  const activePhaseIdx = phases.indexOf(activePhase);

  // Reduced-motion fallback layout
  if (reducedMotion) {
    return (
      <section
        id={id}
        data-chapter={id}
        aria-label={chapterTitle}
        className={`relative border-b border-white/10 bg-[#09090B] ${isHero ? "pt-20 pb-14" : "py-16"}`}
      >
        <div className="mx-auto grid max-w-7xl items-center gap-8 px-4 sm:px-6 lg:grid-cols-12 lg:px-8">
          <div className={`${layout === "zigzag-right" ? "lg:order-2" : ""} lg:col-span-7`}>
            <div className="relative aspect-video overflow-hidden rounded-2xl border border-white/15 bg-black shadow-2xl">
              <img
                src={posterUrl}
                alt={chapterTitle}
                className="h-full w-full object-cover"
              />
            </div>
          </div>
          <div className={`${layout === "zigzag-right" ? "lg:order-1" : ""} space-y-4 lg:col-span-5`}>
            <span className="inline-flex items-center rounded-full border border-amber-400/35 bg-amber-400/10 px-3 py-1 text-xs font-semibold uppercase tracking-wider text-amber-300">
              {phases[0]?.eyebrow}
            </span>
            <h2 className="text-3xl font-extrabold tracking-tight text-white sm:text-4xl">
              {phases[0]?.title}
            </h2>
            <p className="text-base leading-relaxed text-zinc-300">{phases[0]?.body}</p>
            <div className="flex flex-wrap gap-3 pt-2">
              {primaryCta && (
                <Link
                  href={primaryCta.href}
                  className="ch-gold-gradient inline-flex items-center justify-center rounded-xl px-6 py-3 text-sm font-bold text-black shadow-lg"
                >
                  {primaryCta.label}
                </Link>
              )}
              {secondaryCta && (
                <Link
                  href={secondaryCta.href}
                  className="inline-flex items-center justify-center rounded-xl border border-white/20 bg-white/5 px-6 py-3 text-sm font-semibold text-white hover:bg-white/10"
                >
                  {secondaryCta.label}
                </Link>
              )}
              {optionalAudioVideoUrl && (
                <button
                  type="button"
                  onClick={() => setAudioModalOpen(true)}
                  className="inline-flex items-center gap-2 rounded-xl border border-amber-400/40 bg-amber-400/10 px-4 py-2.5 text-sm font-semibold text-amber-300 hover:bg-amber-400/20"
                >
                  <Volume2 className="h-4 w-4" />
                  {optionalAudioButtonLabel}
                </button>
              )}
            </div>
          </div>
        </div>
        {audioModalOpen && optionalAudioVideoUrl && (
          <AudioClipModal
            src={optionalAudioVideoUrl}
            title={chapterTitle}
            muted={videoMuted}
            playing={videoPlaying}
            videoRef={modalVideoRef}
            onToggleMute={() => setVideoMuted((m) => !m)}
            onTogglePlay={() => {
              const v = modalVideoRef.current;
              if (!v) return;
              if (v.paused) {
                void v.play();
                setVideoPlaying(true);
              } else {
                v.pause();
                setVideoPlaying(false);
              }
            }}
            onClose={() => setAudioModalOpen(false)}
          />
        )}
      </section>
    );
  }

  const runwayClass = isHero
    ? "min-h-[260vh] md:min-h-[300vh]"
    : phases.length >= 4
      ? "min-h-[310vh] md:min-h-[360vh]"
      : "min-h-[250vh] md:min-h-[290vh]";

  const stickyTopClass = isHero
    ? "top-0 h-[100dvh]"
    : "top-[68px] h-[calc(100dvh-68px)]";

  return (
    <section
      id={id}
      ref={trackRef}
      data-chapter={id}
      data-progress={progress.toFixed(3)}
      aria-label={chapterTitle}
      className={`relative w-full bg-[#09090B] ${runwayClass}`}
    >
      <div className={`sticky ${stickyTopClass} w-full overflow-hidden`}>
        {/* Instant Poster Baseline (never blank) */}
        <img
          src={posterUrl}
          alt={chapterTitle}
          className="absolute inset-0 h-full w-full object-cover"
          style={{ objectPosition: `${focalPoint.x * 100}% ${focalPoint.y * 100}%` }}
        />

        {/* Scroll-Scrubbed Canvas Stage */}
        <canvas
          ref={canvasRef}
          aria-hidden="true"
          className={`absolute inset-0 h-full w-full transition-opacity duration-200 ${
            hasCanvasFrame ? "opacity-100" : "opacity-0"
          }`}
        />

        {/* Editorial Contrast Scrim */}
        <div
          aria-hidden="true"
          className={
            isHero
              ? "absolute inset-0 bg-gradient-to-t from-black/90 via-black/35 to-black/60"
              : layout === "zigzag-left"
                ? "absolute inset-0 bg-gradient-to-r from-black/88 via-black/45 to-black/20"
                : "absolute inset-0 bg-gradient-to-l from-black/88 via-black/45 to-black/20"
          }
        />

        {/* Synchronized Story Copy Overlay */}
        <div
          className={`relative z-10 mx-auto flex h-full max-w-7xl flex-col px-4 sm:px-6 lg:px-8 ${
            isHero
              ? "justify-end pb-14 pt-24 md:pb-20"
              : layout === "zigzag-left"
                ? "justify-end pb-10 pt-8 md:justify-center md:items-start"
                : "justify-end pb-10 pt-8 md:justify-center md:items-end"
          }`}
        >
          <div
            className={`w-full max-w-xl rounded-2xl border border-white/15 bg-black/65 p-5 shadow-2xl backdrop-blur-md sm:p-7 ${
              isHero ? "md:max-w-2xl" : ""
            }`}
          >
            <div className="mb-3 flex items-center justify-between gap-3">
              <span className="inline-flex items-center gap-2 rounded-full border border-amber-400/40 bg-amber-400/15 px-3 py-1 text-xs font-semibold uppercase tracking-wider text-amber-300">
                <span className="h-1.5 w-1.5 rounded-full bg-amber-400" />
                {activePhase?.eyebrow}
              </span>
              {activePhase?.badge && (
                <span className="rounded-full bg-white/10 px-2.5 py-0.5 text-[11px] font-medium text-zinc-200">
                  {activePhase.badge}
                </span>
              )}
            </div>

            {isHero ? (
              <h1 className="text-3xl font-black tracking-tight text-white sm:text-5xl lg:text-6xl">
                {activePhase?.title}
              </h1>
            ) : (
              <h2 className="text-2xl font-extrabold tracking-tight text-white sm:text-4xl">
                {activePhase?.title}
              </h2>
            )}

            <p className="mt-3 text-sm leading-relaxed text-zinc-200 sm:text-base">
              {activePhase?.body}
            </p>

            {/* Primary Actions for Hero / Chapter */}
            {(primaryCta || secondaryCta || optionalAudioVideoUrl) && (
              <div className="mt-5 flex flex-wrap items-center gap-3">
                {primaryCta && (
                  <Link
                    href={primaryCta.href}
                    className="ch-gold-gradient inline-flex items-center justify-center rounded-xl px-5 py-2.5 text-sm font-bold text-black shadow-lg transition hover:brightness-105"
                  >
                    {primaryCta.label}
                  </Link>
                )}
                {secondaryCta && (
                  <Link
                    href={secondaryCta.href}
                    className="inline-flex items-center justify-center rounded-xl border border-white/25 bg-white/10 px-5 py-2.5 text-sm font-semibold text-white transition hover:bg-white/20"
                  >
                    {secondaryCta.label}
                  </Link>
                )}
                {optionalAudioVideoUrl && (
                  <button
                    type="button"
                    onClick={() => setAudioModalOpen(true)}
                    className="inline-flex items-center gap-2 rounded-xl border border-amber-400/40 bg-amber-400/15 px-4 py-2.5 text-xs font-semibold text-amber-200 transition hover:bg-amber-400/25 sm:text-sm"
                  >
                    <Volume2 className="h-4 w-4" />
                    {optionalAudioButtonLabel}
                  </button>
                )}
              </div>
            )}

            {/* Subtle Chapter Step Dots (Non-debug narrative progress) */}
            <div className="mt-5 flex items-center gap-2" aria-label="Chapter story progress">
              {phases.map((p, idx) => (
                <span
                  key={p.eyebrow}
                  className={`h-1.5 rounded-full transition-all duration-300 ${
                    idx === activePhaseIdx ? "w-8 bg-amber-400" : "w-2 bg-white/25"
                  }`}
                />
              ))}
            </div>
          </div>
        </div>

        {/* Hairline Scrub Progress Bar */}
        <div className="absolute bottom-0 left-0 right-0 z-20 h-1 bg-white/10">
          <div
            className="h-full bg-gradient-to-r from-amber-400 via-yellow-300 to-red-500 transition-[width] duration-75"
            style={{ width: `${Math.round(progress * 100)}%` }}
          />
        </div>
      </div>

      {/* User-Initiated Sound Clip Modal for V3 */}
      {audioModalOpen && optionalAudioVideoUrl && (
        <AudioClipModal
          src={optionalAudioVideoUrl}
          title={chapterTitle}
          muted={videoMuted}
          playing={videoPlaying}
          videoRef={modalVideoRef}
          onToggleMute={() => setVideoMuted((m) => !m)}
          onTogglePlay={() => {
            const v = modalVideoRef.current;
            if (!v) return;
            if (v.paused) {
              void v.play();
              setVideoPlaying(true);
            } else {
              v.pause();
              setVideoPlaying(false);
            }
          }}
          onClose={() => setAudioModalOpen(false)}
        />
      )}
    </section>
  );
}

function AudioClipModal({
  src,
  title,
  muted,
  playing,
  videoRef,
  onToggleMute,
  onTogglePlay,
  onClose,
}: {
  src: string;
  title: string;
  muted: boolean;
  playing: boolean;
  videoRef: React.RefObject<HTMLVideoElement | null>;
  onToggleMute: () => void;
  onTogglePlay: () => void;
  onClose: () => void;
}) {
  useEffect(() => {
    const onKey = (e: KeyboardEvent) => {
      if (e.key === "Escape") onClose();
    };
    window.addEventListener("keydown", onKey);
    return () => window.removeEventListener("keydown", onKey);
  }, [onClose]);

  return (
    <div
      role="dialog"
      aria-modal="true"
      aria-label={`${title} audio clip`}
      className="fixed inset-0 z-50 flex items-center justify-center bg-black/85 p-4 backdrop-blur-sm"
    >
      <div className="relative w-full max-w-3xl overflow-hidden rounded-2xl border border-white/15 bg-[#121217] shadow-2xl">
        <div className="flex items-center justify-between border-b border-white/10 px-4 py-3">
          <p className="text-sm font-semibold text-white">{title} — Original Clip</p>
          <div className="flex items-center gap-2">
            <button
              type="button"
              onClick={onTogglePlay}
              className="rounded-lg border border-white/15 bg-white/5 p-2 text-white hover:bg-white/15"
              aria-label={playing ? "Pause clip" : "Play clip"}
            >
              {playing ? <Pause className="h-4 w-4" /> : <Play className="h-4 w-4" />}
            </button>
            <button
              type="button"
              onClick={onToggleMute}
              className="rounded-lg border border-white/15 bg-white/5 p-2 text-white hover:bg-white/15"
              aria-label={muted ? "Unmute sound" : "Mute sound"}
            >
              {muted ? <VolumeX className="h-4 w-4" /> : <Volume2 className="h-4 w-4" />}
            </button>
            <button
              type="button"
              onClick={onClose}
              className="rounded-lg border border-white/15 bg-white/5 p-2 text-white hover:bg-white/15"
              aria-label="Close video dialog"
            >
              <X className="h-4 w-4" />
            </button>
          </div>
        </div>
        <video
          ref={videoRef}
          src={src}
          autoPlay
          playsInline
          muted={muted}
          controls
          className="aspect-video w-full bg-black"
        />
      </div>
    </div>
  );
}
