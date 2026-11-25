import { useEffect, useState } from "react";

/** Camera used by every scene (fallback images are rendered with it too). */
export const CAMERA_Z = 6;
export const CAMERA_FOV = 30;

let webgl: boolean | undefined;
function hasWebGL() {
  if (webgl !== undefined) return webgl;
  try {
    const c = document.createElement("canvas");
    webgl = !!(c.getContext("webgl2") ?? c.getContext("webgl"));
  } catch {
    webgl = false;
  }
  return webgl;
}

/** Small, low-power device: 4 cores or fewer on a small screen. */
function lowEnd() {
  const cores = navigator.hardwareConcurrency ?? 8;
  const small = Math.min(window.innerWidth, window.screen?.width ?? window.innerWidth) < 768;
  return cores <= 4 && small;
}

/**
 * Whether real-time 3D may run. False during SSR and the first client render
 * (so markup matches), then false again for reduced motion, missing WebGL, or
 * a small low-power device. Follows reduced-motion changes live.
 */
export function use3DSupport() {
  const [ok, setOk] = useState(false);
  useEffect(() => {
    const mq = window.matchMedia("(prefers-reduced-motion: reduce)");
    const update = () => setOk(!mq.matches && hasWebGL() && !lowEnd());
    update();
    mq.addEventListener("change", update);
    return () => mq.removeEventListener("change", update);
  }, []);
  return ok;
}
