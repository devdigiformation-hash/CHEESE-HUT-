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

interface CinematicVideoChapterProps {
  id: string;
  chapterTitle: string;
  videoUrl: string;
  posterUrl: string;
  phases: StoryPhase[];
  layout: "hero" | "zigzag-left" | "zigzag-right";
  focalPoint?: { x: number; y: number };
  primaryCta?: { label: string; href: string };
  secondaryCta?: { label: string; href: string };
  optionalAudioVideoUrl?: string;
  optionalAudioButtonLabel?: string;
}

const ENTER_VISIBILITY_RATIO = 0.35;
const EXIT_VISIBILITY_RATIO = 0.12;

export function CinematicVideoChapter({
  id,
  chapterTitle,
  videoUrl,
  posterUrl,
  phases,
  layout,
  focalPoint = { x: 0.5, y: 0.5 },
  primaryCta,
  secondaryCta,
  optionalAudioVideoUrl,
  optionalAudioButtonLabel = "Audio",
}: CinematicVideoChapterProps) {
  const stageRef = useRef<HTMLDivElement | null>(null);
  const videoRef = useRef<HTMLVideoElement | null>(null);
  const modalVideoRef = useRef<HTMLVideoElement | null>(null);

  const isVisibleRef = useRef(false);
  const hasEndedInVisitRef = useRef(false);

  const reducedMotion = useSyncExternalStore(
    subscribeReducedMotion,
    getReducedMotionSnapshot,
    () => false
  );

  const [progress, setProgress] = useState(0);
  const [playbackState, setPlaybackState] = useState<"idle" | "playing" | "paused" | "ended">("idle");
  const [autoplayBlocked, setAutoplayBlocked] = useState(false);
  const [audioModalOpen, setAudioModalOpen] = useState(false);
  const [videoMuted, setVideoMuted] = useState(false);
  const [videoPlaying, setVideoPlaying] = useState(true);

  const isZigzag = layout !== "hero";
  const videoOnLeftDesktop = layout === "zigzag-right";

  const playFromBeginning = useCallback(() => {
    const video = videoRef.current;
    if (!video) return;
    video.muted = true;
    video.defaultMuted = true;
    video.playbackRate = 1;
    hasEndedInVisitRef.current = false;

    if (video.readyState >= 1) {
      video.currentTime = 0;
    }
    setProgress(0);

    const playPromise = video.play();
    if (playPromise !== undefined) {
      playPromise
        .then(() => {
          setAutoplayBlocked(false);
          setPlaybackState("playing");
        })
        .catch(() => {
          setAutoplayBlocked(true);
          setPlaybackState("paused");
        });
    } else {
      setPlaybackState("playing");
    }
  }, []);

  const pauseAndReset = useCallback(() => {
    const video = videoRef.current;
    if (!video) return;
    video.pause();
    if (video.readyState >= 1) {
      video.currentTime = 0;
    }
    hasEndedInVisitRef.current = false;
    setProgress(0);
    setPlaybackState("idle");
  }, []);

  // Ensure DOM muted flags match browser autoplay policy
  useEffect(() => {
    const video = videoRef.current;
    if (!video) return;
    video.muted = true;
    video.defaultMuted = true;
    video.playbackRate = 1;
  }, []);

  // Visibility-based automatic playback with enter/exit hysteresis
  useEffect(() => {
    const stageEl = stageRef.current;
    const video = videoRef.current;
    if (!stageEl || !video || reducedMotion) return;

    const handleIntersection = (entries: IntersectionObserverEntry[]) => {
      const entry = entries[0];
      if (!entry) return;
      const ratio = entry.intersectionRatio;

      if (!isVisibleRef.current) {
        if (entry.isIntersecting && ratio >= ENTER_VISIBILITY_RATIO) {
          isVisibleRef.current = true;
          playFromBeginning();
        }
      } else {
        if (!entry.isIntersecting || ratio <= EXIT_VISIBILITY_RATIO) {
          isVisibleRef.current = false;
          pauseAndReset();
        } else if (
          video.paused &&
          !hasEndedInVisitRef.current &&
          !audioModalOpen
        ) {
          video.muted = true;
          video.playbackRate = 1;
          void video.play().catch(() => setAutoplayBlocked(true));
        }
      }
    };

    const observer = new IntersectionObserver(handleIntersection, {
      threshold: [0, 0.05, 0.12, 0.25, 0.35, 0.5, 0.75, 1],
    });
    observer.observe(stageEl);

    return () => {
      observer.disconnect();
      video.pause();
    };
  }, [audioModalOpen, pauseAndReset, playFromBeginning, reducedMotion]);

  const handleTimeUpdate = useCallback(() => {
    const video = videoRef.current;
    if (!video || !Number.isFinite(video.duration) || video.duration <= 0) return;
    const nextProgress = Math.min(1, Math.max(0, video.currentTime / video.duration));
    setProgress(nextProgress);
  }, []);

  const handleEnded = useCallback(() => {
    hasEndedInVisitRef.current = true;
    setProgress(1);
    setPlaybackState("ended");
  }, []);

  const handleOpenAudioModal = useCallback(() => {
    const inlineVideo = videoRef.current;
    if (inlineVideo && !inlineVideo.paused) {
      inlineVideo.pause();
    }
    setAudioModalOpen(true);
    setVideoPlaying(true);
  }, []);

  const activePhase = useMemo(() => {
    return (
      phases.find((p) => progress >= p.start && progress <= p.end) ??
      phases[phases.length - 1]
    );
  }, [phases, progress]);

  const activePhaseIdx = phases.indexOf(activePhase);

  const objectPositionStyle = {
    objectPosition: `${focalPoint.x * 100}% ${focalPoint.y * 100}%`,
  };

  const renderZigzagCard = (displayPhase: StoryPhase | undefined) => (
    <div
      data-testid={`chapter-card-${id}`}
      className="cinematic-glass-card w-full p-4 backdrop-blur-[1px] sm:p-5 lg:p-6"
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

      <h2 className="cinematic-text-shadow text-xl font-extrabold leading-tight tracking-tight text-white sm:text-2xl lg:text-3xl">
        {displayPhase?.title}
      </h2>

      <p className="cinematic-text-shadow mt-2 text-xs leading-relaxed text-zinc-100 sm:text-sm">
        {displayPhase?.body}
      </p>

      {(primaryCta || secondaryCta || optionalAudioVideoUrl) && (
        <div className="mt-4 flex flex-wrap items-center gap-2">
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
              onClick={handleOpenAudioModal}
              className="cinematic-text-shadow inline-flex items-center gap-1.5 rounded-lg border border-white/30 bg-white/[0.03] px-3 py-2 text-xs font-semibold text-white transition hover:bg-white/15"
            >
              <Volume2 className="h-3.5 w-3.5 text-amber-300" />
              {optionalAudioButtonLabel}
            </button>
          )}
        </div>
      )}

      {!reducedMotion && (
        <div className="mt-4 flex items-center gap-1.5" aria-label="Chapter video timeline progress">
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

  const renderMediaElement = (isHeroStage: boolean) => {
    if (reducedMotion) {
      return (
        <img
          src={posterUrl}
          alt={chapterTitle}
          className="h-full w-full object-cover"
          style={objectPositionStyle}
        />
      );
    }

    return (
      <>
        <video
          ref={videoRef}
          autoPlay={isHeroStage}
          muted
          playsInline
          preload="auto"
          poster={posterUrl}
          disablePictureInPicture
          disableRemotePlayback
          onPlay={() => setPlaybackState("playing")}
          onPause={() => {
            if (!hasEndedInVisitRef.current && isVisibleRef.current) {
              setPlaybackState("paused");
            }
          }}
          onTimeUpdate={handleTimeUpdate}
          onEnded={handleEnded}
          aria-label={chapterTitle}
          className="h-full w-full object-cover"
          style={objectPositionStyle}
        >
          <source src={videoUrl} type="video/mp4" />
        </video>

        {autoplayBlocked && (
          <button
            type="button"
            onClick={playFromBeginning}
            aria-label={`Play ${chapterTitle}`}
            className="cinematic-glass-card absolute right-4 bottom-4 z-20 inline-flex items-center gap-1.5 px-3 py-1.5 text-xs font-bold text-white"
          >
            <Play className="h-3.5 w-3.5 fill-amber-400 text-amber-400" />
            Play
          </button>
        )}

        <div className="pointer-events-none absolute right-0 bottom-0 left-0 z-10 h-0.5 bg-white/10">
          <div
            className="h-full bg-gradient-to-r from-amber-400 via-yellow-300 to-red-500 transition-[width] duration-150"
            style={{ width: `${Math.round(progress * 100)}%` }}
          />
        </div>
      </>
    );
  };

  if (isZigzag) {
    return (
      <section
        id={id}
        data-chapter={id}
        data-playback-state={playbackState}
        data-progress={progress.toFixed(3)}
        aria-label={chapterTitle}
        className="relative w-full bg-[#09090B] py-14 sm:py-20 lg:py-24"
      >
        <div className="mx-auto max-w-7xl px-4 sm:px-6 lg:px-8">
          <div className="grid w-full items-center gap-6 sm:gap-8 lg:grid-cols-5 lg:gap-10">
            {/* 60% Rounded Rectangular Automatic Video Stage */}
            <div
              ref={stageRef}
              data-testid={`chapter-video-${id}`}
              className={`relative aspect-video w-full overflow-hidden rounded-2xl border border-white/20 bg-[#0d0d12] shadow-2xl lg:rounded-3xl ${
                videoOnLeftDesktop ? "lg:order-1 lg:col-span-3" : "lg:order-2 lg:col-span-3"
              }`}
            >
              {renderMediaElement(false)}
            </div>

            {/* 40% Crystal-Clear Glass Content Column */}
            <div
              className={`w-full ${
                videoOnLeftDesktop ? "lg:order-2 lg:col-span-2" : "lg:order-1 lg:col-span-2"
              }`}
            >
              {renderZigzagCard(reducedMotion ? phases[0] : activePhase)}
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

  return (
    <section
      id={id}
      data-chapter={id}
      data-playback-state={playbackState}
      data-progress={progress.toFixed(3)}
      aria-label={chapterTitle}
      className="relative w-full bg-[#09090B]"
    >
      {/* Full-Screen Hero Banner (Video 1 — automatic playback, free scrolling, zero text overlap) */}
      <div className="relative w-full pt-[68px] lg:pt-0">
        <div
          ref={stageRef}
          data-testid={`chapter-video-${id}`}
          className="relative aspect-video w-full overflow-hidden bg-[#09090B] lg:aspect-auto lg:h-[100dvh] lg:min-h-[540px]"
        >
          {renderMediaElement(true)}
        </div>
      </div>

      {/* Hero Editorial Crystal-Clear Glass Card positioned cleanly directly below Video 1 */}
      <div className="relative z-10 border-t border-white/10 bg-[#09090B] py-7 sm:py-9">
        <div className="mx-auto max-w-7xl px-4 sm:px-6 lg:px-8">
          <div
            data-testid={`chapter-card-${id}`}
            className="cinematic-glass-card flex flex-col gap-5 p-5 backdrop-blur-[1px] sm:p-7 lg:flex-row lg:items-center lg:justify-between lg:gap-10"
          >
            <div className="max-w-2xl">
              <div className="mb-2 flex items-center gap-2">
                <span className="cinematic-text-shadow inline-flex items-center gap-1.5 whitespace-nowrap rounded-full border border-white/25 bg-white/[0.03] px-2.5 py-0.5 text-[10px] font-bold uppercase tracking-wider text-white">
                  <span className="h-1.5 w-1.5 rounded-full bg-amber-400" />
                  {phases[0]?.eyebrow}
                </span>
                {phases[0]?.badge && (
                  <span className="cinematic-text-shadow hidden rounded-full border border-white/15 bg-white/[0.02] px-2 py-0.5 text-[10px] font-medium text-zinc-100 sm:inline">
                    {phases[0].badge}
                  </span>
                )}
              </div>
              <h1 className="cinematic-text-shadow text-2xl font-black tracking-tight text-white sm:text-3xl lg:text-4xl">
                {phases[0]?.title}
              </h1>
              <p className="cinematic-text-shadow mt-2 text-sm leading-relaxed text-zinc-200 sm:text-base">
                {phases[0]?.body}
              </p>
            </div>

            {(primaryCta || secondaryCta) && (
              <div className="flex shrink-0 flex-wrap items-center gap-3">
                {primaryCta && (
                  <Link
                    href={primaryCta.href}
                    className="ch-gold-gradient inline-flex items-center justify-center rounded-xl px-5 py-3 text-sm font-extrabold text-black shadow-sm transition hover:brightness-105"
                  >
                    {primaryCta.label}
                  </Link>
                )}
                {secondaryCta && (
                  <Link
                    href={secondaryCta.href}
                    className="cinematic-text-shadow inline-flex items-center justify-center rounded-xl border border-white/30 bg-white/[0.03] px-5 py-3 text-sm font-semibold text-white transition hover:bg-white/15"
                  >
                    {secondaryCta.label}
                  </Link>
                )}
              </div>
            )}
          </div>
        </div>
      </div>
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
