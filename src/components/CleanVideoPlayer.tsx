import {
  Maximize,
  Minimize,
  Pause,
  Play,
  RotateCcw,
  RotateCw,
  Square,
  Volume2,
  VolumeX,
} from 'lucide-react';
import { useEffect, useId, useRef, useState } from 'react';
import type { SkillItem, SkillStep } from '../types/academy';
import { SkillCoverVisual } from './SkillCoverVisual';

interface CleanVideoPlayerProps {
  videoId: string;
  skill: SkillItem;
  step: SkillStep;
  totalSteps: number;
  categoryName?: string;
  hasNextStep: boolean;
  onGoNextStep: () => void;
}

interface YTPlayerInstance {
  playVideo: () => void;
  pauseVideo: () => void;
  stopVideo: () => void;
  seekTo: (seconds: number, allowSeekAhead: boolean) => void;
  getCurrentTime: () => number;
  getDuration: () => number;
  mute: () => void;
  unMute: () => void;
  isMuted: () => boolean;
  setPlaybackRate: (rate: number) => void;
  destroy: () => void;
}

interface YTGlobal {
  Player: new (
    element: HTMLElement | string,
    options: {
      videoId: string;
      host?: string;
      playerVars?: Record<string, string | number>;
      events?: {
        onReady?: (event: { target: YTPlayerInstance }) => void;
        onStateChange?: (event: { data: number; target: YTPlayerInstance }) => void;
        onError?: (event: { data?: number }) => void;
      };
    },
  ) => YTPlayerInstance;
  PlayerState?: {
    ENDED: number;
    PLAYING: number;
    PAUSED: number;
    BUFFERING: number;
  };
}

declare global {
  interface Window {
    YT?: YTGlobal;
    onYouTubeIframeAPIReady?: () => void;
  }
}

let ytApiPromise: Promise<YTGlobal | null> | null = null;

function loadYouTubeIframeApi(): Promise<YTGlobal | null> {
  if (typeof window === 'undefined') return Promise.resolve(null);
  if (window.YT?.Player) return Promise.resolve(window.YT);
  if (ytApiPromise) return ytApiPromise;

  ytApiPromise = new Promise((resolve) => {
    const existingReady = window.onYouTubeIframeAPIReady;
    const timeout = window.setTimeout(() => {
      resolve(window.YT?.Player ? window.YT : null);
    }, 6000);

    window.onYouTubeIframeAPIReady = () => {
      window.clearTimeout(timeout);
      if (existingReady) existingReady();
      resolve(window.YT?.Player ? window.YT : null);
    };

    const existingScript = document.querySelector(
      'script[src="https://www.youtube.com/iframe_api"]',
    );
    if (!existingScript) {
      const script = document.createElement('script');
      script.src = 'https://www.youtube.com/iframe_api';
      script.async = true;
      script.onerror = () => {
        window.clearTimeout(timeout);
        resolve(null);
      };
      document.head.appendChild(script);
    }
  });

  return ytApiPromise;
}

function formatTime(sec: number): string {
  if (!Number.isFinite(sec) || sec < 0) return '00:00';
  const total = Math.floor(sec);
  const mins = Math.floor(total / 60);
  const secs = total % 60;
  return `${String(mins).padStart(2, '0')}:${String(secs).padStart(2, '0')}`;
}

export function CleanVideoPlayer({
  videoId,
  skill,
  step,
  totalSteps,
  categoryName,
  hasNextStep,
  onGoNextStep,
}: CleanVideoPlayerProps) {
  const playerContainerId = useId().replace(/:/g, '');
  const wrapperRef = useRef<HTMLDivElement | null>(null);
  const playerHostRef = useRef<HTMLDivElement | null>(null);
  const rawPlayerRef = useRef<YTPlayerInstance | null>(null);
  const playerRef = useRef<YTPlayerInstance | null>(null);

  const [started, setStarted] = useState(false);
  const [playerReady, setPlayerReady] = useState(false);
  const [isPlaying, setIsPlaying] = useState(false);
  const [isEnded, setIsEnded] = useState(false);
  const [isBuffering, setIsBuffering] = useState(false);
  const [isMuted, setIsMuted] = useState(false);
  const [playbackRate, setPlaybackRate] = useState<number>(1);
  const [currentTime, setCurrentTime] = useState(0);
  const [duration, setDuration] = useState(0);
  const [scrubValue, setScrubValue] = useState<number | null>(null);
  const [isFullscreen, setIsFullscreen] = useState(false);
  const [loadFailed, setLoadFailed] = useState(false);

  const safeDestroyPlayer = (instance: YTPlayerInstance | null) => {
    if (!instance || typeof instance.destroy !== 'function') return;
    try {
      instance.destroy();
    } catch {
      // Ignore cleanup errors
    }
  };

  // Reset player cleanly whenever step or video changes
  useEffect(() => {
    setStarted(false);
    setPlayerReady(false);
    setIsPlaying(false);
    setIsEnded(false);
    setIsBuffering(false);
    setCurrentTime(0);
    setDuration(0);
    setScrubValue(null);
    setLoadFailed(false);
    safeDestroyPlayer(rawPlayerRef.current || playerRef.current);
    rawPlayerRef.current = null;
    playerRef.current = null;
  }, [videoId, step.stepNumber, skill.id]);

  // Mount YouTube IFrame API player strictly with controls/branding disabled
  useEffect(() => {
    if (!started) return;
    let cancelled = false;

    setIsBuffering(true);
    setLoadFailed(false);

    void loadYouTubeIframeApi().then((YT) => {
      if (cancelled || !playerHostRef.current) return;
      if (!YT?.Player) {
        setLoadFailed(true);
        setIsBuffering(false);
        return;
      }

      playerHostRef.current.innerHTML = '';
      const mountNode = document.createElement('div');
      mountNode.id = `${playerContainerId}-${videoId}`;
      mountNode.style.width = '100%';
      mountNode.style.height = '100%';
      playerHostRef.current.appendChild(mountNode);

      const player = new YT.Player(mountNode, {
        videoId,
        host: 'https://www.youtube-nocookie.com',
        playerVars: {
          autoplay: 1,
          controls: 0,
          modestbranding: 1,
          rel: 0,
          iv_load_policy: 3,
          fs: 0,
          disablekb: 1,
          playsinline: 1,
          cc_load_policy: 0,
          origin: typeof window !== 'undefined' ? window.location.origin : '',
        },
        events: {
          onReady: (ev) => {
            if (cancelled) return;
            const target = ev?.target;
            playerRef.current = target;
            setPlayerReady(true);
            setIsBuffering(false);
            if (typeof target?.getDuration === 'function') {
              const total = target.getDuration();
              if (total > 0) setDuration(total);
            }
            if (typeof target?.playVideo === 'function') {
              target.playVideo();
            }
          },
          onStateChange: (ev) => {
            if (cancelled) return;
            const target = ev?.target;
            if (target && typeof target.playVideo === 'function') {
              playerRef.current = target;
            }
            // YT PlayerState: 0=ENDED, 1=PLAYING, 2=PAUSED, 3=BUFFERING
            if (ev.data === 1) {
              setIsPlaying(true);
              setIsEnded(false);
              setIsBuffering(false);
              if (typeof target?.getDuration === 'function') {
                const total = target.getDuration();
                if (total > 0) setDuration(total);
              }
            } else if (ev.data === 2) {
              setIsPlaying(false);
              setIsBuffering(false);
            } else if (ev.data === 3) {
              setIsBuffering(true);
            } else if (ev.data === 0) {
              setIsPlaying(false);
              setIsEnded(true);
              setIsBuffering(false);
            }
          },
          onError: () => {
            if (cancelled) return;
            setLoadFailed(true);
            setIsBuffering(false);
          },
        },
      });

      rawPlayerRef.current = player;
    });

    return () => {
      cancelled = true;
      safeDestroyPlayer(rawPlayerRef.current || playerRef.current);
      rawPlayerRef.current = null;
      playerRef.current = null;
    };
  }, [started, videoId, playerContainerId]);

  // Poll playback progress cleanly every 250ms while playing
  useEffect(() => {
    if (!started || !playerReady) return;
    const id = window.setInterval(() => {
      const p = playerRef.current;
      if (!p) return;
      try {
        if (typeof p.getCurrentTime === 'function') {
          const cur = p.getCurrentTime();
          if (Number.isFinite(cur)) setCurrentTime(cur);
        }
        if (typeof p.getDuration === 'function') {
          const dur = p.getDuration();
          if (Number.isFinite(dur) && dur > 0) setDuration(dur);
        }
      } catch {
        // Ignore transient bridge reads
      }
    }, 250);
    return () => window.clearInterval(id);
  }, [started, playerReady]);

  // Track fullscreen changes
  useEffect(() => {
    const onFsChange = () => {
      setIsFullscreen(Boolean(document.fullscreenElement));
    };
    document.addEventListener('fullscreenchange', onFsChange);
    return () => document.removeEventListener('fullscreenchange', onFsChange);
  }, []);

  const handleTogglePlay = () => {
    if (!started) {
      setStarted(true);
      return;
    }
    const p = playerRef.current;
    if (!p || !playerReady || typeof p.playVideo !== 'function') return;
    if (isEnded) {
      if (typeof p.seekTo === 'function') p.seekTo(0, true);
      p.playVideo();
      setIsEnded(false);
      return;
    }
    if (isPlaying) {
      if (typeof p.pauseVideo === 'function') p.pauseVideo();
    } else {
      p.playVideo();
    }
  };

  const handleStop = () => {
    const p = playerRef.current;
    if (p && typeof p.stopVideo === 'function') {
      try {
        p.stopVideo();
      } catch {
        // Ignore
      }
    }
    setStarted(false);
    setPlayerReady(false);
    setIsPlaying(false);
    setIsEnded(false);
    setCurrentTime(0);
    setScrubValue(null);
  };

  const handleSeek = (targetSec: number) => {
    const bounded = Math.max(0, Math.min(duration || 0, targetSec));
    setCurrentTime(bounded);
    const p = playerRef.current;
    if (p && typeof p.seekTo === 'function') {
      p.seekTo(bounded, true);
      if (isEnded) setIsEnded(false);
    }
  };

  const handleToggleMute = () => {
    const p = playerRef.current;
    if (!p) return;
    if (isMuted) {
      if (typeof p.unMute === 'function') {
        p.unMute();
        setIsMuted(false);
      }
    } else if (typeof p.mute === 'function') {
      p.mute();
      setIsMuted(true);
    }
  };

  const handleCycleSpeed = () => {
    const speeds = [1, 1.25, 1.5];
    const next = speeds[(speeds.indexOf(playbackRate) + 1) % speeds.length];
    setPlaybackRate(next);
    if (typeof playerRef.current?.setPlaybackRate === 'function') {
      playerRef.current.setPlaybackRate(next);
    }
  };

  const handleToggleFullscreen = async () => {
    if (!wrapperRef.current) return;
    try {
      if (document.fullscreenElement) {
        await document.exitFullscreen();
      } else {
        await wrapperRef.current.requestFullscreen();
      }
    } catch {
      // Fullscreen may be blocked in restricted iframes
    }
  };

  const displayTime = scrubValue !== null ? scrubValue : currentTime;
  const progressRatio = duration > 0 ? Math.min(100, (displayTime / duration) * 100) : 0;

  return (
    <div
      ref={wrapperRef}
      data-testid="clean-video-player"
      className="w-full bg-slate-950 select-none"
    >
      {/* 16:9 Viewport with Physical Top/Bottom Branding Cropping */}
      <div className="relative aspect-video w-full bg-slate-950 overflow-hidden">
        {!started ? (
          <div className="relative w-full h-full">
            <SkillCoverVisual
              skill={skill}
              categoryName={categoryName}
              stepNumber={step.stepNumber}
              durationLabel={step.durationLabel}
            />
            <div className="absolute inset-0 bg-slate-950/40 flex flex-col items-center justify-center text-center p-5 gap-3.5">
              <button
                type="button"
                data-testid="clean-player-start-btn"
                onClick={() => setStarted(true)}
                aria-label={`ক্লাস ভিডিও প্লে করুন: ${step.titleBn}`}
                className="inline-flex items-center gap-2.5 px-6 py-3 bg-emerald-600 hover:bg-emerald-500 text-white text-sm font-bold rounded-xl shadow-lg transition-transform hover:scale-[1.02]"
              >
                <Play className="w-5 h-5 fill-current" />
                ক্লাস ভিডিও প্লে করুন
              </button>
              <div className="space-y-1 max-w-md">
                <p className="text-xs sm:text-sm font-semibold text-white line-clamp-1">
                  {step.titleBn}
                </p>
                <p className="text-[11px] font-mono text-emerald-200">
                  ধাপ {step.stepNumber}/{totalSteps} · {skill.appName}
                </p>
              </div>
            </div>
          </div>
        ) : (
          <>
            {/* Cropped & Non-Interactive Iframe Host (blocks channel links, share, watch-later, and corner YT branding) */}
            <div
              ref={playerHostRef}
              className="absolute inset-x-0 -top-[68px] h-[calc(100%+136px)] pointer-events-none"
            />

            {/* Transparent Click Interceptor Layer */}
            <button
              type="button"
              onClick={handleTogglePlay}
              aria-label={isPlaying ? 'ভিডিও পজ করুন' : 'ভিডিও চালু করুন'}
              className="absolute inset-0 z-10 w-full h-full bg-transparent cursor-pointer focus:outline-none"
            />

            {/* Buffering / Loading Overlay */}
            {isBuffering && !loadFailed && (
              <div className="absolute inset-0 z-20 bg-slate-950/75 flex items-center justify-center pointer-events-none">
                <p className="text-xs font-mono text-emerald-300">ক্লাস লোড হচ্ছে...</p>
              </div>
            )}

            {/* Clean Paused Mask (hides YouTube's pause-state corner watermarks) */}
            {!isPlaying && !isBuffering && !isEnded && !loadFailed && playerReady && (
              <div
                onClick={handleTogglePlay}
                className="absolute inset-0 z-20 bg-slate-950/55 backdrop-blur-[2px] flex flex-col items-center justify-center gap-3 cursor-pointer"
              >
                <span className="w-14 h-14 rounded-full bg-emerald-600 text-white flex items-center justify-center shadow-lg">
                  <Play className="w-6 h-6 fill-current ml-0.5" />
                </span>
                <p className="text-xs font-semibold text-white bg-slate-900/80 px-3 py-1 rounded-md">
                  পজ করা আছে · চালিয়ে যেতে ক্লিক করুন
                </p>
              </div>
            )}

            {/* Clean Ended Mask (blocks YouTube end-screen recommendations completely) */}
            {isEnded && (
              <div className="absolute inset-0 z-20 bg-slate-950 flex flex-col items-center justify-center gap-4 p-6 text-center">
                <p className="text-sm sm:text-base font-bold text-white">
                  ধাপ {step.stepNumber} ক্লাস দেখা সম্পন্ন হয়েছে
                </p>
                <div className="flex flex-wrap items-center justify-center gap-3">
                  <button
                    type="button"
                    onClick={() => {
                      handleSeek(0);
                      handleTogglePlay();
                    }}
                    className="inline-flex items-center gap-1.5 px-4 py-2 bg-slate-800 hover:bg-slate-700 text-white text-xs font-semibold rounded-lg transition-colors"
                  >
                    <RotateCcw className="w-3.5 h-3.5" />
                    আবার দেখুন
                  </button>
                  {hasNextStep && (
                    <button
                      type="button"
                      onClick={onGoNextStep}
                      className="inline-flex items-center gap-1.5 px-4 py-2 bg-emerald-600 hover:bg-emerald-500 text-white text-xs font-semibold rounded-lg transition-colors"
                    >
                      পরের ধাপে যান →
                    </button>
                  )}
                </div>
              </div>
            )}

            {/* Offline / Blocked Error Fallback */}
            {loadFailed && (
              <div className="absolute inset-0 z-20 bg-slate-950 flex flex-col items-center justify-center gap-3 p-6 text-center">
                <p className="text-xs sm:text-sm text-slate-200 max-w-md">
                  এই মুহূর্তে ভিডিও স্ট্রিম লোড করা যায়নি। অনুগ্রহ করে ইন্টারনেট সংযোগ যাচাই করে আবার চেষ্টা করুন।
                </p>
                <button
                  type="button"
                  onClick={() => {
                    setStarted(false);
                    setTimeout(() => setStarted(true), 60);
                  }}
                  className="px-4 py-2 bg-emerald-600 hover:bg-emerald-500 text-white text-xs font-semibold rounded-lg"
                >
                  আবার চেষ্টা করুন
                </button>
              </div>
            )}
          </>
        )}
      </div>

      {/* Custom Native-App Control Bar: Play/Pause, Stop, Scrub/Seek Timeline, Mute, Speed, Fullscreen */}
      <div
        data-testid="clean-player-controls"
        className="bg-slate-950 text-slate-200 px-3.5 sm:px-4 py-2.5 border-t border-slate-800 space-y-2"
      >
        {/* Interactive Scrubbable Seek Bar ("টানা যাবে") */}
        <div className="flex items-center gap-2.5">
          <span className="font-mono text-[11px] text-slate-300 tabular-nums w-11 shrink-0">
            {formatTime(displayTime)}
          </span>
          <div className="relative flex-1 flex items-center h-5">
            <div className="w-full h-1.5 bg-slate-800 rounded-full overflow-hidden">
              <div
                className="h-full bg-emerald-500 transition-all duration-75"
                style={{ width: `${progressRatio}%` }}
              />
            </div>
            <input
              type="range"
              aria-label="ভিডিও টাইমলাইন টানুন"
              data-testid="clean-player-seek"
              min={0}
              max={duration > 0 ? duration : 100}
              step={0.5}
              value={displayTime}
              disabled={!started || duration <= 0}
              onChange={(e) => {
                const v = Number(e.target.value);
                setScrubValue(v);
                handleSeek(v);
              }}
              onPointerUp={(e) => {
                const v = Number((e.target as HTMLInputElement).value);
                setScrubValue(null);
                handleSeek(v);
              }}
              onTouchEnd={(e) => {
                const v = Number((e.target as HTMLInputElement).value);
                setScrubValue(null);
                handleSeek(v);
              }}
              className="absolute inset-0 w-full h-full opacity-0 cursor-pointer disabled:cursor-default"
            />
          </div>
          <span className="font-mono text-[11px] text-slate-400 tabular-nums w-11 text-right shrink-0">
            {duration > 0 ? formatTime(duration) : step.durationLabel}
          </span>
        </div>

        {/* Control Buttons Row */}
        <div className="flex items-center justify-between gap-2">
          <div className="flex items-center gap-1.5">
            <button
              type="button"
              data-testid="clean-player-play-toggle"
              disabled={started && !playerReady}
              onClick={handleTogglePlay}
              className="inline-flex items-center gap-1.5 px-3 py-1.5 bg-emerald-600 hover:bg-emerald-500 disabled:opacity-50 text-white text-xs font-semibold rounded-md transition-colors whitespace-nowrap"
            >
              {started && isPlaying ? (
                <>
                  <Pause className="w-3.5 h-3.5" />
                  পজ
                </>
              ) : (
                <>
                  <Play className="w-3.5 h-3.5 fill-current" />
                  প্লে
                </>
              )}
            </button>

            <button
              type="button"
              data-testid="clean-player-stop-btn"
              disabled={!started}
              onClick={handleStop}
              className="inline-flex items-center gap-1 px-2.5 py-1.5 bg-slate-800 hover:bg-slate-700 disabled:opacity-40 text-slate-200 text-xs font-medium rounded-md transition-colors whitespace-nowrap"
            >
              <Square className="w-3 h-3 fill-current" />
              স্টপ
            </button>

            <button
              type="button"
              disabled={!started || !playerReady || duration <= 0}
              onClick={() => handleSeek(currentTime - 10)}
              title="১০ সেকেন্ড পেছনে"
              className="hidden sm:inline-flex items-center gap-1 px-2 py-1.5 bg-slate-900 hover:bg-slate-800 disabled:opacity-40 text-slate-300 text-[11px] font-mono rounded-md transition-colors"
            >
              <RotateCcw className="w-3 h-3" />
              10s
            </button>

            <button
              type="button"
              disabled={!started || !playerReady || duration <= 0}
              onClick={() => handleSeek(currentTime + 10)}
              title="১০ সেকেন্ড সামনে"
              className="hidden sm:inline-flex items-center gap-1 px-2 py-1.5 bg-slate-900 hover:bg-slate-800 disabled:opacity-40 text-slate-300 text-[11px] font-mono rounded-md transition-colors"
            >
              10s
              <RotateCw className="w-3 h-3" />
            </button>
          </div>

          <div className="flex items-center gap-1.5">
            <button
              type="button"
              disabled={!started || !playerReady}
              onClick={handleToggleMute}
              aria-label={isMuted ? 'সাউন্ড চালু করুন' : 'মিউট করুন'}
              className="p-1.5 bg-slate-900 hover:bg-slate-800 disabled:opacity-40 text-slate-200 rounded-md transition-colors"
            >
              {isMuted ? <VolumeX className="w-3.5 h-3.5" /> : <Volume2 className="w-3.5 h-3.5" />}
            </button>

            <button
              type="button"
              disabled={!started || !playerReady}
              onClick={handleCycleSpeed}
              className="px-2 py-1 bg-slate-900 hover:bg-slate-800 disabled:opacity-40 text-slate-200 font-mono text-[11px] rounded-md transition-colors whitespace-nowrap"
            >
              {playbackRate}x
            </button>

            <button
              type="button"
              onClick={() => void handleToggleFullscreen()}
              aria-label={isFullscreen ? 'ফুলস্ক্রিন বন্ধ করুন' : 'ফুলস্ক্রিন করুন'}
              className="p-1.5 bg-slate-900 hover:bg-slate-800 text-slate-200 rounded-md transition-colors"
            >
              {isFullscreen ? (
                <Minimize className="w-3.5 h-3.5" />
              ) : (
                <Maximize className="w-3.5 h-3.5" />
              )}
            </button>
          </div>
        </div>
      </div>
    </div>
  );
}
