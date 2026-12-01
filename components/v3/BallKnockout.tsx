"use client";

import { useEffect, useRef, type CSSProperties, type RefObject } from "react";

/**
 * The ball's path through the July loop, measured from every frame (124 frames
 * at 29.97 fps) in pixels of the full 1280 x 720 frame. All the ball films are
 * cuts of that loop and share its timing: the white films are the whole frame,
 * the glass films a 1280 x 484 crop from row 236 (checked to within 0.6px).
 */
export type SphereTrack = {
  /** The frame the figures are measured in, in pixels. */
  width: number;
  height: number;
  /** The sphere's centre across, and its radius. */
  cx: number;
  r: number;
  /** The sphere's top edge in each frame of the loop. */
  tops: readonly number[];
  fps: number;
};

const JULY: SphereTrack = {
  width: 1280,
  height: 720,
  cx: 642.25,
  r: 140,
  fps: 30000 / 1001,
  // prettier-ignore
  tops: [
    291.9, 291.9, 291.7, 291.7, 291.7, 291.5, 291.5, 291.4, 291.3, 291.1, 291.1, 290.9, 290.6, 290.2, 289.9, 289.7,
    289.6, 289.4, 289.0, 288.4, 288.2, 288.0, 287.8, 287.6, 287.3, 287.1, 286.6, 286.1, 285.8, 285.5, 285.2, 284.3,
    283.8, 283.7, 283.3, 282.8, 282.0, 281.8, 281.5, 281.3, 280.7, 280.4, 279.8, 279.6, 279.5, 279.2, 278.7, 278.2,
    277.9, 277.8, 277.7, 277.7, 277.6, 277.6, 277.6, 277.6, 277.6, 277.6, 277.6, 277.6, 277.6, 277.7, 277.8, 277.9,
    278.1, 278.5, 278.8, 279.4, 279.6, 279.8, 280.0, 280.5, 281.0, 281.3, 281.7, 282.1, 282.8, 283.1, 283.5, 283.8,
    284.1, 284.6, 285.2, 285.6, 285.8, 286.2, 286.8, 287.3, 287.6, 287.8, 287.9, 288.4, 288.8, 289.1, 289.4, 289.6,
    289.7, 289.9, 290.1, 290.5, 290.9, 291.1, 291.2, 291.3, 291.4, 291.5, 291.5, 291.5, 291.6, 291.7, 291.7, 291.7,
    291.7, 291.8, 291.9, 291.9, 292.1, 292.1, 292.1, 292.1, 292.1, 292.1, 292.1, 292.1,
  ],
};

/** The same path in a crop of the frame (rows top .. top + height). */
export function cropTrack(track: SphereTrack, top: number, height: number): SphereTrack {
  return { ...track, height, tops: track.tops.map((t) => t - top) };
}

/** Each film's own track, by name, so a server component can pick one. */
export const FILMS = {
  /** selona-ball-glass-*.mp4: the hero's 1280 x 484 crop. */
  glass: cropTrack(JULY, 236, 484),
  /** selona-ball-white-*.mp4: the whole 1280 x 720 frame. */
  white: JULY,
} satisfies Record<string, SphereTrack>;

/**
 * A disc of paper behind a ball film's sphere, so squared paper under a film
 * that multiplies onto the page runs up to the glass and stops there, instead
 * of printing through it. It follows the sphere frame by frame (the video's
 * own frame clock; the playback clock in older browsers) and stays where the
 * sphere is when the film is paused.
 *
 * It sizes nothing itself: it sets three numbers on the disc, as shares of the
 * film frame, for the caller's CSS to place and size it over its film box:
 *   --ball-x  the sphere's centre across  (share of the frame's width)
 *   --ball-y  the sphere's centre down    (share of the frame's height; live)
 *   --ball-d  the sphere's diameter       (share of the frame's width)
 * e.g. width: calc(var(--film-w) * var(--ball-d) + 2px); aspect-ratio: 1;
 *      left: calc(var(--film-left) + var(--film-w) * var(--ball-x));
 *      top: calc(var(--film-top) + var(--film-h) * var(--ball-y));
 *      transform: translate(-50%, -50%); border-radius: 50%; background: #fff.
 * Render it before the film, in the film's stacking context, under the film.
 */
export function BallKnockout({
  film,
  track,
  video = "video",
  videoRef,
  className,
  style,
}: {
  /** Which ball film it sits under ("glass" or "white"). */
  film?: keyof typeof FILMS;
  /** Or a track of its own (from a client component). */
  track?: SphereTrack;
  /** The film: a selector, searched inside the disc's parent element ... */
  video?: string;
  /** ... or a ref to the video element. */
  videoRef?: RefObject<HTMLVideoElement | null>;
  className?: string;
  style?: CSSProperties;
}) {
  const t = track ?? FILMS[film ?? "glass"];
  const ref = useRef<HTMLSpanElement | null>(null);

  useEffect(() => {
    const disc = ref.current;
    const el = videoRef?.current ?? disc?.parentElement?.querySelector<HTMLVideoElement>(video) ?? null;
    if (!disc || !el) return;
    const place = (time: number) => {
      const f = Math.round(time * t.fps) % t.tops.length;
      disc.style.setProperty("--ball-y", ((t.tops[f] + t.r) / t.height).toFixed(4));
    };
    if (typeof el.requestVideoFrameCallback === "function") {
      let handle = 0;
      const onFrame: VideoFrameRequestCallback = (_now, meta) => {
        place(meta.mediaTime);
        handle = el.requestVideoFrameCallback(onFrame);
      };
      handle = el.requestVideoFrameCallback(onFrame);
      return () => el.cancelVideoFrameCallback(handle);
    }
    // Older browsers: follow the playback clock while it plays.
    let raf = 0;
    const tick = () => {
      place(el.currentTime);
      raf = window.requestAnimationFrame(tick);
    };
    const on = () => {
      window.cancelAnimationFrame(raf);
      raf = window.requestAnimationFrame(tick);
    };
    const off = () => {
      window.cancelAnimationFrame(raf);
      place(el.currentTime);
    };
    el.addEventListener("play", on);
    el.addEventListener("pause", off);
    el.addEventListener("seeked", off);
    if (!el.paused) on();
    return () => {
      window.cancelAnimationFrame(raf);
      el.removeEventListener("play", on);
      el.removeEventListener("pause", off);
      el.removeEventListener("seeked", off);
    };
  }, [t, video, videoRef]);

  // Where the sphere is in the poster frame (the loop's first), until the film plays.
  const vars = {
    "--ball-x": (t.cx / t.width).toFixed(5),
    "--ball-y": ((t.tops[0] + t.r) / t.height).toFixed(4),
    "--ball-d": ((2 * t.r) / t.width).toFixed(5),
  } as CSSProperties;
  return <span ref={ref} className={className} style={{ ...vars, ...style }} aria-hidden="true" />;
}
