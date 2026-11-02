"use client";

import { useEffect, useRef } from "react";
import {
  MASCOT_SVG,
  MASCOT_VIEWBOX,
  type MascotCharacter,
  type MascotPose,
} from "./mascot-data";
import { registerMascot } from "./mascot-tracker";

// Head and shoulders, for round avatars.
const AVATAR_VIEWBOX = "-100 -112 200 200";
const SCENE_RATIO = 270 / 344;

interface MascotProps {
  character: MascotCharacter;
  pose?: MascotPose;
  /** Width in px (height follows the framing). */
  size?: number;
  /** Square head-and-shoulders crop instead of the wide scene crop. */
  avatar?: boolean;
  animated?: boolean;
  /** Eyes and head follow the mouse (needs `animated`; off for reduced motion and touch). */
  follow?: boolean;
  /** Accessible name; omit when the mascot is decorative. */
  label?: string;
  className?: string;
}

/**
 * SVG mascot. Idle motion is CSS (see `.mascot-live` in globals.css); cursor
 * following is one shared, rAF-batched tracker (mascot-tracker.ts). Both only
 * touch transform/opacity.
 */
export default function Mascot({
  character,
  pose = "wave",
  size = 120,
  avatar = false,
  animated = true,
  follow = true,
  label,
  className = "",
}: MascotProps) {
  const ref = useRef<HTMLSpanElement>(null);
  const height = avatar ? size : Math.round(size * SCENE_RATIO);

  useEffect(() => {
    if (!animated || !follow || !ref.current) return;
    return registerMascot(ref.current);
  }, [animated, follow, character, pose, avatar]);

  return (
    <span
      ref={ref}
      className={`mascot mascot-${pose}${animated ? " mascot-live" : ""} ${className}`}
      style={{ width: size, height }}
      role={label ? "img" : undefined}
      aria-label={label}
      aria-hidden={label ? undefined : true}
    >
      <svg
        viewBox={avatar ? AVATAR_VIEWBOX : MASCOT_VIEWBOX}
        xmlns="http://www.w3.org/2000/svg"
        focusable="false"
        dangerouslySetInnerHTML={{ __html: MASCOT_SVG[character][pose] }}
      />
    </span>
  );
}
