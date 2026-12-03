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
}

interface ScrollVideoChapterProps {
  id: string;
  chapterTitle: string;
  framePrefix: string;
  frameExt?: string;
  totalFrames: number;
  posterUrl: string;
  phases: StoryPhase[];
  layout: "hero" | "zigzag-left" | "zigzag-right";
  cardAnchor?: "bottom-left" | "top-left" | "top-right" | "bottom-right";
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
  cardAnchor = "bottom-left",
  focalPoint = { x: 0.5, y: 0.5 },
  isHero = false,
  primaryCta,
  secondaryCta,
  optionalAudioVideoUrl,
  optionalAudioButtonLabel = "Watch With Audio",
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

  const isZigzag = layout !== "hero";
  const videoOnLeftDesktop = layout === "zigzag-right";

  const findNearestLoaded = useCallback(
    (target: number): HTMLImageElement | null => {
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
    },
    [totalFrames]
  );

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
      const coverScale = Math.max(targetW / iw, targetH / ih);
      const containScale = Math.min(targetW / iw, targetH / ih);
      const isPortraitHero = !isZigzag && targetW < targetH;
      const scale = isPortraitHero ? Math.min(coverScale, containScale * 1.48) : coverScale;

      const drawW = iw * scale;
      const drawH = ih * scale;
      const dx = (targetW - drawW) * focalPoint.x;
      const dy = isPortraitHero
        ? Math.max(0, (targetH - drawH) * 0.34)
        : (targetH - drawH) * focalPoint.y;

      ctx.fillStyle = "#09090B";
      ctx.fillRect(0, 0, targetW, targetH);
      ctx.drawImage(img, dx, dy, drawW, drawH);
      lastDrawnFrameRef.current = frameIndex;
      setHasCanvasFrame(true);
    },
    [findNearestLoaded, focalPoint.x, focalPoint.y, isZigzag]
  );

  const pruneCache = useCallback(
    (centerFrame: number) => {
      const cache = cacheRef.current;
      const maxEntries = 96;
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
    },
    [totalFrames]
  );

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
        if (
          Math.abs(index - currentTargetRef.current) <= 2 ||
          lastDrawnFrameRef.current === -1
        ) {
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

  // Preload initial keyframe anchors + first 18 frames
  useEffect(() => {
    for (let i = 0; i < Math.min(18, totalFrames); i++) {
      loadFrame(i);
    }
    loadFrame(totalFrames - 1);
    const step = Math.max(1, Math.floor(totalFrames / 12));
    for (let i = step; i < totalFrames; i += step) {
      loadFrame(i);
    }
  }, [loadFrame, totalFrames]);

  const scheduleWindowPrefetch = useCallback(
    (center: number) => {
      loadFrame(center);
      for (let d = 1; d <= 16; d++) {
        loadFrame(center + d);
        if (d <= 10) loadFrame(center - d);
      }
    },
    [loadFrame]
  );

  useEffect(() => {
    if (reducedMotion) return;

    let rafId = 0;

    const updateFromScroll = (forceRedraw = false) => {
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

      setProgress((prev) => (Math.abs(prev - clamped) > 0.002 ? clamped : prev));

      const frameIdx = Math.min(
        totalFrames - 1,
        Math.max(0, Math.round(clamped * (totalFrames - 1)))
      );
      currentTargetRef.current = frameIdx;
      scheduleWindowPrefetch(frameIdx);

      if (forceRedraw || frameIdx !== lastDrawnFrameRef.current) {
        drawFrame(frameIdx);
      }
    };

    const onScroll = () => {
      if (!rafId) {
        rafId = window.requestAnimationFrame(() => updateFromScroll(false));
      }
    };

    const onResize = () => {
      if (!rafId) {
        rafId = window.requestAnimationFrame(() => updateFromScroll(true));
      }
    };

    updateFromScroll(true);
    window.addEventListener("scroll", onScroll, { passive: true });
    window.addEventListener("resize", onResize, { passive: true });
    window.visualViewport?.addEventListener("resize", onResize);

    const ro = new ResizeObserver(onResize);
    if (trackRef.current) ro.observe(trackRef.current);
    if (canvasRef.current) ro.observe(canvasRef.current);

    return () => {
      if (rafId) window.cancelAnimationFrame(rafId);
      window.removeEventListener("scroll", onScroll);
      window.removeEventListener("resize", onResize);
      window.visualViewport?.removeEventListener("resize", onResize);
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

  const renderCard = (isCompactHero: boolean, displayPhase: StoryPhase | undefined) => (
    <div
      data-testid={`chapter-card-${id}`}
      className={`cinematic-glass-card w-full backdrop-blur-[1px] ${
        isCompactHero
          ? "max-w-[330px] p-3.5 sm:max-w-[315px] sm:p-4"
          : "p-4 sm:p-5 lg:p-6"
      }`}
    >
      <div className="mb-2 flex items-center justify-between gap-2">
        <span className="cinematic-text-shadow inline-flex items-center gap-1.5 whitespace-nowrap rounded-full border border-white/25 bg-white/[0.03] px-2.5 py-0.5 text-[10px] font-bold uppercase tracking-wider text-white">
          <span className="h-1.5 w-1.5 rounded-full bg-amber-400" />
          {displayPhase?.eyebrow}
        </span>
        {displayPhase?.badge && (
          <span className="cinematic-text-shadow hidden max-w-[140px] truncate rounded-full border border-white/15 bg-white/[0.02] px-2 py-0.5 text-[10px] font-medium text-zinc-100 sm:inline">
            {displayPhase.badge}
          </span>
        )}
      </div>

      {isHero ? (
        <h1 className="cinematic-text-shadow text-xl font-black leading-tight tracking-tight text-white sm:text-2xl">
          {displayPhase?.title}
        </h1>
      ) : (
        <h2
          className={`cinematic-text-shadow font-extrabold leading-tight tracking-tight text-white ${
            isCompactHero ? "text-lg sm:text-xl" : "text-xl sm:text-2xl lg:text-3xl"
          }`}
        >
          {displayPhase?.title}
        </h2>
      )}

      <p
        className={`cinematic-text-shadow mt-2 leading-relaxed text-zinc-100 ${
          isCompactHero ? "line-clamp-3 text-xs" : "text-xs sm:text-sm"
        }`}
      >
        {displayPhase?.body}
      </p>

      {(primaryCta || secondaryCta || optionalAudioVideoUrl) && (
        <div className="mt-3.5 flex flex-wrap items-center gap-2">
          {primaryCta && (
            <Link
              href={primaryCta.href}
              className="ch-gold-gradient inline-flex items-center justify-center rounded-lg px-4 py-2 text-xs font-extrabold text-black shadow-sm transition hover:brightness-105"
            >
              {primaryCta.label}
            </Link>
          )}
          {secondaryCta && (
            <Link
              href={secondaryCta.href}
              className="cinematic-text-shadow inline-flex items-center justify-center rounded-lg border border-white/30 bg-white/[0.03] px-3.5 py-2 text-xs font-semibold text-white transition hover:bg-white/15"
            >
              {secondaryCta.label}
            </Link>
          )}
          {optionalAudioVideoUrl && (
            <button
              type="button"
              onClick={() => setAudioModalOpen(true)}
              className="cinematic-text-shadow inline-flex items-center gap-1.5 rounded-lg border border-white/30 bg-white/[0.03] px-3 py-2 text-xs font-semibold text-white transition hover:bg-white/15"
            >
              <Volume2 className="h-3.5 w-3.5 text-amber-300" />
              {optionalAudioButtonLabel}
            </button>
          )}
        </div>
      )}

      {!reducedMotion && (
        <div className="mt-3.5 flex items-center gap-1.5" aria-label="Chapter story progress">
          {phases.map((p, idx) => (
            <span
              key={p.eyebrow}
              className={`h-1 rounded-full transition-all duration-300 ${
                idx === activePhaseIdx ? "w-6 bg-amber-400" : "w-1.5 bg-white/35"
              }`}
            />
          ))}
        </div>
      )}
    </div>
  );

  if (reducedMotion) {
    return (
      <section
        id={id}
        data-chapter={id}
        aria-label={chapterTitle}
        className={`relative border-b border-white/10 bg-[#09090B] ${isHero ? "pt-20 pb-12" : "py-14 lg:py-20"}`}
      >
        <div className="mx-auto grid max-w-7xl items-center gap-8 px-4 sm:px-6 lg:grid-cols-5 lg:gap-10 lg:px-8">
          <div
            data-testid={`chapter-video-${id}`}
            className={`${videoOnLeftDesktop ? "lg:order-1" : "lg:order-2"} lg:col-span-3`}
          >
            <div className="relative aspect-video overflow-hidden rounded-2xl border border-white/20 bg-black shadow-2xl lg:rounded-3xl">
              <img src={posterUrl} alt={chapterTitle} className="h-full w-full object-cover" />
            </div>
          </div>
          <div className={`${videoOnLeftDesktop ? "lg:order-2" : "lg:order-1"} lg:col-span-2`}>
            {renderCard(false, phases[0])}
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
    ? "min-h-[250vh] md:min-h-[290vh]"
    : phases.length >= 4
      ? "min-h-[270vh] md:min-h-[320vh]"
      : "min-h-[235vh] md:min-h-[270vh]";

  const stickyTopClass = isHero
    ? "top-0 h-[100dvh]"
    : "top-[68px] h-[calc(100dvh-68px)]";

  const heroAnchorClasses =
    cardAnchor === "top-left"
      ? "justify-end pb-6 md:justify-start md:items-start md:pt-5"
      : cardAnchor === "top-right"
        ? "justify-end pb-6 md:justify-start md:items-end md:pt-5"
        : cardAnchor === "bottom-right"
          ? "justify-end pb-6 md:justify-end md:items-end md:pb-8"
          : "justify-end pb-6 pt-20 md:justify-end md:items-start md:pb-8";

  return (
    <section
      id={id}
      ref={trackRef}
      data-chapter={id}
      data-progress={progress.toFixed(3)}
      aria-label={chapterTitle}
      className={`relative w-full bg-[#09090B] ${runwayClass}`}
    >
      <div className={`sticky ${stickyTopClass} w-full overflow-hidden bg-[#09090B]`}>
        {isZigzag ? (
          /* Alternating 60/40 Zigzag Layout (V2: Right Video / Left Text, V3: Left Video / Right Text) */
          <div className="mx-auto flex h-full max-w-7xl items-center px-4 py-4 sm:px-6 lg:px-8">
            <div className="grid w-full items-center gap-4 sm:gap-6 lg:grid-cols-5 lg:gap-10">
              {/* 60% Rounded Rectangular Scroll-Driven Media Frame Container */}
              <div
                data-testid={`chapter-video-${id}`}
                className={`relative aspect-video w-full overflow-hidden rounded-2xl border border-white/20 bg-[#0d0d12] shadow-2xl lg:rounded-3xl ${
                  videoOnLeftDesktop ? "lg:order-1 lg:col-span-3" : "lg:order-2 lg:col-span-3"
                }`}
              >
                <img
                  src={posterUrl}
                  alt={chapterTitle}
                  className="absolute inset-0 h-full w-full object-cover"
                  style={{
                    objectPosition: `${focalPoint.x * 100}% ${focalPoint.y * 100}%`,
                  }}
                />
                <canvas
                  ref={canvasRef}
                  aria-hidden="true"
                  className={`absolute inset-0 h-full w-full transition-opacity duration-150 ${
                    hasCanvasFrame ? "opacity-100" : "opacity-0"
                  }`}
                />
                <div className="absolute right-0 bottom-0 left-0 z-10 h-0.5 bg-white/10">
                  <div
                    className="h-full bg-gradient-to-r from-amber-400 via-yellow-300 to-red-500 transition-[width] duration-75"
                    style={{ width: `${Math.round(progress * 100)}%` }}
                  />
                </div>
              </div>

              {/* 40% Crystal-Clear Glass Content Column */}
              <div
                className={`w-full ${
                  videoOnLeftDesktop ? "lg:order-2 lg:col-span-2" : "lg:order-1 lg:col-span-2"
                }`}
              >
                {renderCard(false, activePhase)}
              </div>
            </div>
          </div>
        ) : (
          /* Full-Screen Hero Stage (V1) with Floating Compact Crystal-Clear Glass Card */
          <>
            <img
              src={posterUrl}
              alt={chapterTitle}
              className="absolute inset-0 h-full w-full object-contain object-[50%_34%] md:object-cover"
              style={{
                objectPosition: `${focalPoint.x * 100}% ${focalPoint.y * 100}%`,
              }}
            />

            <canvas
              ref={canvasRef}
              aria-hidden="true"
              className={`absolute inset-0 h-full w-full transition-opacity duration-150 ${
                hasCanvasFrame ? "opacity-100" : "opacity-0"
              }`}
            />

            <div
              className={`relative z-10 mx-auto flex h-full max-w-7xl flex-col px-3 sm:px-6 lg:px-8 ${heroAnchorClasses}`}
            >
              {renderCard(true, activePhase)}
            </div>

            <div className="absolute right-0 bottom-0 left-0 z-20 h-0.5 bg-white/10">
              <div
                className="h-full bg-gradient-to-r from-amber-400 via-yellow-300 to-red-500 transition-[width] duration-75"
                style={{ width: `${Math.round(progress * 100)}%` }}
              />
            </div>
          </>
        )}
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
