"use client";

import { useState, useEffect, useRef, useCallback } from "react";
import RawThreadLogo from "./RawThreadLogo";

type AnimationPhase =
  | "init"
  | "running-in"
  | "welcome"
  | "running-out"
  | "fade-out"
  | "finished";

// Right-facing running stride frames only (excludes backwards left-facing frames 5 & 7)
const RUNNING_FRAMES = [
  "/images/character/frames/running_frame_1.webp",
  "/images/character/frames/running_frame_2.webp",
  "/images/character/frames/running_frame_3.webp",
  "/images/character/frames/running_frame_4.webp",
  "/images/character/frames/running_frame_6.webp",
  "/images/character/frames/running_frame_8.webp",
];
const WELCOME_POSE_SRC = "/images/character/welcome_pose.webp";
const FRAME_INTERVAL_MS = 90;

// Sequence Timing Constants (Total duration: ~4.65s)
const RUN_IN_MS = 1350;       // Mascot runs from offscreen left to center
const WELCOME_HOLD_MS = 1600; // Welcome pose and board presentation hold
const RUN_OUT_MS = 1150;      // Mascot runs from center to offscreen right
const FADE_OUT_MS = 550;      // Intro overlay fades out to reveal hero

export default function RawThreadWelcomeAnimation() {
  const [phase, setPhase] = useState<AnimationPhase>("init");
  const [frameIndex, setFrameIndex] = useState(0);
  const timelineRef = useRef<ReturnType<typeof setTimeout> | null>(null);
  const rafRef = useRef<number | null>(null);

  // Helper: Immediately end intro, unlock scroll, clean up, and mark session as seen
  const finishIntro = useCallback(() => {
    if (rafRef.current !== null) {
      cancelAnimationFrame(rafRef.current);
      rafRef.current = null;
    }
    if (timelineRef.current) {
      clearTimeout(timelineRef.current);
      timelineRef.current = null;
    }

    try {
      sessionStorage.setItem("rawthread_intro_seen", "true");
    } catch {
      // Ignore sessionStorage restrictions (e.g. private browsing)
    }

    if (typeof document !== "undefined") {
      document.body.style.overflow = "";
      document.documentElement.classList.add("rt-intro-seen");
    }

    setPhase("finished");
  }, []);

  useEffect(() => {
    if (typeof window === "undefined") return;

    // 1. Session check & reduced-motion check inside rAF to avoid sync setState in effect
    rafRef.current = requestAnimationFrame(() => {
      try {
        const seen = sessionStorage.getItem("rawthread_intro_seen");
        if (seen === "true") {
          finishIntro();
          return;
        }
      } catch {
        // sessionStorage unavailable
      }

      const motionQuery = window.matchMedia("(prefers-reduced-motion: reduce)");
      if (motionQuery.matches) {
        finishIntro();
        return;
      }

      // Preload all right-facing run frames and welcome pose to eliminate swap flicker
      [...RUNNING_FRAMES, WELCOME_POSE_SRC].forEach((src) => {
        const img = new window.Image();
        img.src = src;
      });

      // Lock page scroll during intro
      document.body.style.overflow = "hidden";

      // Phase 1: Run from left to center
      setPhase("running-in");

      // Phase 2: Stop at center, show welcome pose & board presentation
      timelineRef.current = setTimeout(() => {
        setPhase("welcome");

        // Phase 3: Hide board and run from center to offscreen right
        timelineRef.current = setTimeout(() => {
          setPhase("running-out");

          // Phase 4: Fade out intro overlay, reveal hero
          timelineRef.current = setTimeout(() => {
            setPhase("fade-out");
            document.body.style.overflow = "";

            // Phase 5: Unmount component completely
            timelineRef.current = setTimeout(() => {
              finishIntro();
            }, FADE_OUT_MS);
          }, RUN_OUT_MS);
        }, WELCOME_HOLD_MS);
      }, RUN_IN_MS);
    });

    // Keyboard listener for ESC key to instantly skip
    const handleKeyDown = (e: KeyboardEvent) => {
      if (e.key === "Escape") {
        finishIntro();
      }
    };
    window.addEventListener("keydown", handleKeyDown);

    return () => {
      if (rafRef.current !== null) {
        cancelAnimationFrame(rafRef.current);
      }
      if (timelineRef.current) {
        clearTimeout(timelineRef.current);
      }
      window.removeEventListener("keydown", handleKeyDown);
      document.body.style.overflow = "";
    };
  }, [finishIntro]);

  const isInit = phase === "init";
  const isRunningIn = phase === "running-in";
  const isWelcome = phase === "welcome";
  const isRunningOut = phase === "running-out";
  const isFadingOut = phase === "fade-out";
  const isRunning = isInit || isRunningIn || isRunningOut || isFadingOut;

  // Cycle cleanly through right-facing run frames while running
  useEffect(() => {
    if (!isRunning) return;

    const timer = setInterval(() => {
      setFrameIndex((prev) => (prev + 1) % RUNNING_FRAMES.length);
    }, FRAME_INTERVAL_MS);

    return () => clearInterval(timer);
  }, [isRunning]);

  if (phase === "finished") {
    return null;
  }

  const trackAnimationClass = isInit
    ? "-translate-x-[calc(50vw+240px)] opacity-0"
    : isRunningIn
    ? "animate-mascot-run-in"
    : isRunningOut || isFadingOut
    ? "animate-mascot-run-out"
    : "animate-mascot-center";

  return (
    <>
      {/* Inline script to prevent flash of intro on subsequent page views within same session */}
      <script
        dangerouslySetInnerHTML={{
          __html: `try{if(sessionStorage.getItem('rawthread_intro_seen')==='true'){document.documentElement.classList.add('rt-intro-seen');}}catch(e){}`,
        }}
      />

      <div
        id="rawthread-intro-overlay"
        role="region"
        aria-label="RAW THREAD Welcome Intro"
        className={`fixed inset-0 z-50 overflow-hidden select-none flex items-center justify-center bg-zinc-950 transition-opacity duration-500 ease-out ${
          isFadingOut
            ? "opacity-0 pointer-events-none"
            : "opacity-100 pointer-events-auto"
        }`}
      >
        {/* Subtle Ambient Radial Saffron Glow in background */}
        <div className="absolute inset-0 bg-[radial-gradient(circle_at_50%_60%,rgba(249,115,22,0.12)_0%,rgba(9,9,11,0.95)_70%)] pointer-events-none" />

        {/* ── Top-Right Skip Button ── */}
        <div className="absolute top-6 right-6 sm:top-8 sm:right-8 z-30">
          <button
            onClick={finishIntro}
            className="group flex items-center gap-1.5 px-3.5 py-1.5 rounded-full bg-zinc-900/90 hover:bg-zinc-800 text-zinc-300 hover:text-white border border-zinc-700/80 text-xs font-mono tracking-wider backdrop-blur-md transition-all shadow-xl cursor-pointer"
            aria-label="Skip welcome intro"
          >
            <span>SKIP INTRO</span>
            <kbd className="hidden sm:inline-block px-1 py-0.2 bg-zinc-800 text-zinc-300 rounded text-[9px] border border-zinc-700">
              ESC
            </kbd>
          </button>
        </div>

        {/* ── Main Actor Stage (True viewport center) ── */}
        <div className="relative w-full h-full flex items-center justify-center px-4">
          {/*
            3D WELCOME BOARD
            Positioned independently so it never pushes the mascot off-center during run-in/run-out.
          */}
          <div
            role="dialog"
            aria-label="Welcome Board"
            className={`absolute z-20 w-[290px] sm:w-[320px] md:w-[360px] bg-zinc-900/95 backdrop-blur-2xl border-2 border-orange-500/80 rounded-2xl p-5 sm:p-6 shadow-[0_20px_60px_rgba(249,115,22,0.28)] text-white transition-all duration-400 ease-out
              -translate-y-[150px] sm:translate-y-0 sm:-translate-x-[155px] md:-translate-x-[185px]
              ${
                isWelcome
                  ? "opacity-100 scale-100"
                  : "opacity-0 scale-90 pointer-events-none"
              }`}
          >
            {/* Edition Tag */}
            <div className="flex items-center justify-between border-b border-zinc-800 pb-2.5 mb-3">
              <div className="flex items-center gap-2">
                <span className="w-2 h-2 rounded-full bg-orange-500 animate-ping" />
                <span className="text-[10px] sm:text-xs font-black tracking-widest text-orange-400 uppercase font-mono">
                  RAW THREAD • SS26
                </span>
              </div>
              <span className="text-[9px] uppercase tracking-wider font-mono text-zinc-400 bg-zinc-800/80 px-2 py-0.5 rounded border border-zinc-700/60">
                NEW DROP
              </span>
            </div>

            {/* RAW THREAD Logo Header */}
            <div className="mb-3">
              <RawThreadLogo
                size="sm"
                concept="S"
                variant="light"
                showTagline={false}
              />
            </div>

            {/* Headline */}
            <div className="space-y-1 mb-3">
              <h2 className="text-xl sm:text-2xl font-black tracking-wider text-white uppercase font-sans leading-tight">
                WELCOME TO<br />RAW THREAD
              </h2>
              <p className="text-xs sm:text-sm font-black tracking-[0.2em] text-orange-400 uppercase">
                WEAR YOUR IDENTITY.
              </p>
            </div>

            {/* Manifesto Subtitle */}
            <p className="text-zinc-400 text-xs leading-relaxed mb-4">
              Raw, uninhibited streetwear crafted with 240 GSM heavy combed cotton.
            </p>

            {/* Action Button */}
            <div className="pt-2 border-t border-zinc-800 flex items-center gap-2">
              <button
                onClick={finishIntro}
                className="flex-1 bg-gradient-to-r from-orange-500 to-amber-500 hover:from-orange-400 hover:to-amber-400 text-zinc-950 font-black text-xs tracking-widest uppercase py-2.5 px-4 rounded-lg shadow-md transition-all cursor-pointer text-center font-sans"
              >
                EXPLORE DROP →
              </button>
            </div>
          </div>

          {/*
            3D CHARACTER TRACK:
            Runs from offscreen left -> true center -> holds -> runs from center -> offscreen right
          */}
          <div className={`relative z-10 ${trackAnimationClass}`}>
            {/* Inner wrapper smoothly steps mascot slightly right on desktop during welcome board presentation */}
            <div
              className={`relative flex flex-col items-center transition-transform duration-400 ease-out ${
                isWelcome
                  ? "translate-y-[145px] sm:translate-y-0 sm:translate-x-[165px] md:translate-x-[185px]"
                  : isRunningOut || isFadingOut
                  ? "translate-y-0 sm:translate-x-[165px] md:translate-x-[185px]"
                  : "translate-y-0 translate-x-0"
              }`}
            >
              {/* Ground Shadow underneath character */}
              <div
                className={`absolute -bottom-2 left-1/2 -translate-x-1/2 bg-black/70 rounded-full blur-[4px] transition-all duration-300 pointer-events-none ${
                  isWelcome
                    ? "w-36 h-4 opacity-80"
                    : "w-28 h-3 opacity-50 animate-shadow-pulse"
                }`}
              />

              {/* Mascot Frame Container */}
              <div
                className={`relative select-none filter drop-shadow-[0_16px_32px_rgba(0,0,0,0.8)] ${
                  isRunning ? "animate-character-bob" : ""
                }`}
                style={{
                  width: isWelcome ? "210px" : "200px",
                  height: isWelcome ? "290px" : "300px",
                }}
              >
                <div className="w-full h-full relative">
                  {/* 1. Right-facing Running Stride Frames (Active during run-in & run-out) */}
                  {RUNNING_FRAMES.map((src, idx) => (
                    /* eslint-disable-next-line @next/next/no-img-element */
                    <img
                      key={src}
                      src={src}
                      alt={idx === 0 ? "RAW THREAD Mascot Running" : ""}
                      aria-hidden={idx !== 0}
                      className={`absolute inset-0 w-full h-full object-contain object-bottom ${
                        isRunning && frameIndex === idx
                          ? "opacity-100 visible"
                          : "opacity-0 pointer-events-none invisible"
                      }`}
                    />
                  ))}

                  {/* 2. Welcome Smiling 3D Pose WebP (Active during welcome hold) */}
                  {/* eslint-disable-next-line @next/next/no-img-element */}
                  <img
                    src={WELCOME_POSE_SRC}
                    alt="RAW THREAD Mascot Welcome"
                    className={`absolute inset-0 w-full h-full object-contain object-bottom transition-opacity duration-150 ${
                      isWelcome
                        ? "opacity-100 visible"
                        : "opacity-0 pointer-events-none invisible"
                    }`}
                  />
                </div>
              </div>
            </div>
          </div>
        </div>
      </div>
    </>
  );
}
