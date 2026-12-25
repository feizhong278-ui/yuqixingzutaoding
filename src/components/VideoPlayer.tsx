import { useCallback, useEffect, useMemo, useRef, useState, type CSSProperties } from 'react';
import {
  Captions,
  LoaderCircle,
  Maximize2,
  Minimize2,
  Pause,
  Play,
  RotateCcw,
  Settings2,
  Volume2,
  VolumeX,
} from 'lucide-react';
import type { IpVideo } from '../types';

interface VideoPlayerProps {
  video: IpVideo;
  active: boolean;
  speakerName: string;
  artifactName: string;
}

function formatVideoTime(value: number): string {
  if (!Number.isFinite(value) || value < 0) return '00:00';
  const total = Math.floor(value);
  const minutes = Math.floor(total / 60);
  const seconds = total % 60;
  return `${String(minutes).padStart(2, '0')}:${String(seconds).padStart(2, '0')}`;
}

type WebkitVideo = HTMLVideoElement & { webkitEnterFullscreen?: () => void };
type WebkitElement = HTMLDivElement & { webkitRequestFullscreen?: () => Promise<void> | void };

/**
 * The digital IP player:
 * - renders the original video ratio without cropping a single pixel
 * - uses a paper screen + multiply blend so the white studio background belongs to the exhibition
 * - keeps a native-controls fallback and never autoplays with sound
 */
export function VideoPlayer({ video, active, speakerName, artifactName }: VideoPlayerProps) {
  const wrapperRef = useRef<HTMLDivElement>(null);
  const videoRef = useRef<HTMLVideoElement>(null);
  const [started, setStarted] = useState(false);
  const [playing, setPlaying] = useState(false);
  const [loading, setLoading] = useState(false);
  const [error, setError] = useState<string | null>(null);
  const [duration, setDuration] = useState(video.duration ?? 0);
  const [current, setCurrent] = useState(0);
  const [muted, setMuted] = useState(false);
  const [captionsOn, setCaptionsOn] = useState(false);
  const [nativeControls, setNativeControls] = useState(false);
  const [fullscreen, setFullscreen] = useState(false);
  const [canFullscreen, setCanFullscreen] = useState(false);
  const [aspect, setAspect] = useState(video.aspectRatio ?? '9 / 16');
  const captionsAvailable = Boolean(video.subtitles);

  useEffect(() => {
    const el = videoRef.current as WebkitVideo | null;
    const wrapper = wrapperRef.current as WebkitElement | null;
    setCanFullscreen(Boolean(el && (document.fullscreenEnabled || el.webkitEnterFullscreen) && wrapper));
  }, []);

  useEffect(() => {
    const onFullscreenChange = () => setFullscreen(Boolean(document.fullscreenElement));
    document.addEventListener('fullscreenchange', onFullscreenChange);
    return () => document.removeEventListener('fullscreenchange', onFullscreenChange);
  }, []);

  useEffect(() => {
    if (!active) videoRef.current?.pause();
  }, [active]);

  useEffect(() => {
    const el = videoRef.current;
    if (!el) return;
    const tracks = el.textTracks;
    for (let i = 0; i < tracks.length; i += 1) {
      tracks[i].mode = captionsOn ? 'showing' : 'disabled';
    }
  }, [captionsOn, started]);

  const play = useCallback(async () => {
    const el = videoRef.current;
    if (!el) return;
    setError(null);
    setLoading(true);
    try {
      await el.play();
      setStarted(true);
    } catch {
      setLoading(false);
      setError('讲解视频未能开始播放。请检查网络或切换系统控件后重试。');
    }
  }, []);

  const togglePlay = useCallback(() => {
    const el = videoRef.current;
    if (!el) return;
    if (!started) {
      void play();
      return;
    }
    if (el.paused) void play();
    else el.pause();
  }, [play, started]);

  const retry = useCallback(() => {
    const el = videoRef.current;
    if (!el) return;
    setError(null);
    setStarted(false);
    setCurrent(0);
    el.load();
    void play();
  }, [play]);

  const handleLoadedMetadata = () => {
    const el = videoRef.current;
    if (!el) return;
    if (Number.isFinite(el.duration)) setDuration(el.duration);
    if (el.videoWidth && el.videoHeight) setAspect(`${el.videoWidth} / ${el.videoHeight}`);
    for (let i = 0; i < el.textTracks.length; i += 1) {
      el.textTracks[i].mode = captionsOn ? 'showing' : 'disabled';
    }
  };

  const toggleFullscreen = async () => {
    const wrapper = wrapperRef.current as WebkitElement | null;
    const el = videoRef.current as WebkitVideo | null;
    if (!wrapper || !el) return;
    try {
      if (document.fullscreenElement) {
        await document.exitFullscreen();
      } else if (wrapper.requestFullscreen) {
        await wrapper.requestFullscreen();
      } else if (el.webkitEnterFullscreen) {
        el.webkitEnterFullscreen();
      }
    } catch {
      // Fullscreen refusal is non-fatal; the inline player remains usable.
    }
  };

  const progress = duration > 0 ? (current / duration) * 100 : 0;
  const rangeStyle = useMemo<CSSProperties>(
    () => ({ '--video-progress': `${Math.max(0, Math.min(100, progress))}%` }) as CSSProperties,
    [progress],
  );

  return (
    <div className={`video-player${fullscreen ? ' is-fullscreen' : ''}`} ref={wrapperRef}>
      <div className="ip-display">
        <div className="ip-display__screen" style={{ aspectRatio: aspect }}>
          <video
            ref={videoRef}
            className="ip-video"
            preload="metadata"
            playsInline
            poster={nativeControls ? video.poster : undefined}
            controls={nativeControls}
            aria-label={`${speakerName}讲解${artifactName}的数字人视频`}
            onPlay={() => {
              setPlaying(true);
              setStarted(true);
              setLoading(false);
            }}
            onPause={() => setPlaying(false)}
            onEnded={() => setPlaying(false)}
            onTimeUpdate={(event) => setCurrent(event.currentTarget.currentTime)}
            onLoadedMetadata={handleLoadedMetadata}
            onCanPlay={() => setLoading(false)}
            onWaiting={() => setLoading(true)}
            onPlaying={() => setLoading(false)}
            onVolumeChange={(event) => setMuted(event.currentTarget.muted)}
            onError={() => {
              setError('讲解视频加载失败。请稍后重试，或使用系统播放控件。');
              setLoading(false);
            }}
          >
            <source src={video.src} />
            {video.subtitles ? (
              <track kind="captions" label="中文讲解" srcLang="zh-CN" src={video.subtitles} />
            ) : null}
          </video>

          {!nativeControls && !started && !error ? (
            <button type="button" className="video-poster" onClick={play} aria-label={`播放${speakerName}的数字人讲解`}>
              <img className="video-poster__image" src={video.poster} alt="" aria-hidden="true" />
              <span className="video-poster__shade" aria-hidden="true" />
              <span className="video-play" aria-hidden="true">
                <Play size={20} strokeWidth={1.4} fill="currentColor" />
              </span>
              <span className="video-poster__caption">点击播放 · {speakerName}讲解</span>
            </button>
          ) : null}

          {loading ? (
            <div className="video-loading" role="status" aria-label="讲解视频加载中">
              <LoaderCircle size={22} strokeWidth={1.5} className="spin" />
            </div>
          ) : null}

          {error ? (
            <div className="video-error" role="alert">
              <p>{error}</p>
              <button type="button" className="video-retry" onClick={retry}>
                <RotateCcw size={14} strokeWidth={1.5} /> 重新加载
              </button>
            </div>
          ) : null}
        </div>

        {!nativeControls ? (
          <div className="video-controls">
            <div className="video-timeline">
              <span className="video-time">{formatVideoTime(current)}</span>
              <input
                className="video-range"
                type="range"
                min={0}
                max={duration > 0 ? duration : 1}
                step={0.05}
                value={Math.min(current, duration || 1)}
                onChange={(event) => {
                  const el = videoRef.current;
                  const next = Number(event.target.value);
                  if (!el) return;
                  el.currentTime = next;
                  setCurrent(next);
                  if (!started) {
                    setStarted(true);
                    void play();
                  }
                }}
                style={rangeStyle}
                aria-label="讲解视频播放进度"
                disabled={!duration}
              />
              <span className="video-time">{formatVideoTime(duration)}</span>
            </div>
            <div className="video-controls__row">
              <button
                type="button"
                className="video-control"
                onClick={togglePlay}
                aria-label={playing ? '暂停讲解' : '播放讲解'}
              >
                {playing ? <Pause size={18} strokeWidth={1.5} /> : <Play size={18} strokeWidth={1.5} fill="currentColor" />}
              </button>
              <button
                type="button"
                className="video-control"
                onClick={() => {
                  const el = videoRef.current;
                  if (!el) return;
                  el.muted = !el.muted;
                  setMuted(el.muted);
                }}
                aria-label={muted ? '取消静音' : '静音'}
                aria-pressed={muted}
              >
                {muted ? <VolumeX size={18} strokeWidth={1.5} /> : <Volume2 size={18} strokeWidth={1.5} />}
              </button>
              <span className="video-controls__spacer" />
              {captionsAvailable ? (
                <button
                  type="button"
                  className={`video-control${captionsOn ? ' is-active' : ''}`}
                  onClick={() => setCaptionsOn((value) => !value)}
                  aria-label={captionsOn ? '关闭字幕' : '显示字幕'}
                  aria-pressed={captionsOn}
                >
                  <Captions size={18} strokeWidth={1.5} />
                </button>
              ) : null}
              {canFullscreen ? (
                <button
                  type="button"
                  className="video-control"
                  onClick={() => void toggleFullscreen()}
                  aria-label={fullscreen ? '退出全屏' : '全屏观看'}
                >
                  {fullscreen ? (
                    <Minimize2 size={18} strokeWidth={1.5} />
                  ) : (
                    <Maximize2 size={18} strokeWidth={1.5} />
                  )}
                </button>
              ) : null}
            </div>
          </div>
        ) : null}
      </div>

      <div className="video-foot">
        <p>
          {video.captionNote && captionsAvailable
            ? captionsOn
              ? video.captionNote
              : '支持中文字幕，可在播放控制中开启。'
            : video.captionNote ?? '数字人讲解影像'}
        </p>
        <button
          type="button"
          className="video-native-toggle"
          onClick={() => setNativeControls((value) => !value)}
          aria-pressed={nativeControls}
        >
          <Settings2 size={13} strokeWidth={1.4} />
          {nativeControls ? '简洁控件' : '系统播放控件'}
        </button>
      </div>
    </div>
  );
}
