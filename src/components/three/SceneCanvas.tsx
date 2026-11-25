import { useEffect, useRef, useState, type ReactNode } from "react";
import { Canvas } from "@react-three/fiber";
import { Lights } from "./Lights";
import { CAMERA_FOV, CAMERA_Z } from "./support";

/**
 * One <Canvas> per scene. Fills its (fixed-size) parent, renders only while on
 * screen and the tab is visible, caps the pixel ratio (1.5 mobile, 2 desktop).
 * No post-processing, no environment map, no shadow maps.
 * `capture` (dev tooling only): keeps the drawing buffer so a frame can be saved
 * as the static fallback image.
 */
export function SceneCanvas({
  children,
  capture = false,
}: {
  children: ReactNode;
  capture?: boolean | undefined;
}) {
  const host = useRef<HTMLDivElement>(null);
  const [onScreen, setOnScreen] = useState(false);
  const [tabVisible, setTabVisible] = useState(true);
  const [maxDpr] = useState(() => (window.matchMedia("(max-width: 767px)").matches ? 1.5 : 2));

  useEffect(() => {
    const el = host.current;
    if (!el) return;
    const io = new IntersectionObserver(([e]) => setOnScreen(!!e?.isIntersecting), {
      rootMargin: "100px",
    });
    io.observe(el);
    const onVis = () => setTabVisible(document.visibilityState === "visible");
    onVis();
    document.addEventListener("visibilitychange", onVis);
    return () => {
      io.disconnect();
      document.removeEventListener("visibilitychange", onVis);
    };
  }, []);

  return (
    <div ref={host} className="absolute inset-0">
      <Canvas
        frameloop={capture || (onScreen && tabVisible) ? "always" : "never"}
        dpr={capture ? 2 : [1, maxDpr]}
        // measure the layout box, not the transformed one (scale animations)
        resize={{ offsetSize: true }}
        flat
        gl={{
          antialias: true,
          alpha: true,
          powerPreference: "low-power",
          preserveDrawingBuffer: capture,
        }}
        camera={{ position: [0, 0, CAMERA_Z], fov: CAMERA_FOV, near: 0.1, far: 40 }}
        style={{ pointerEvents: "none" }}
        tabIndex={-1}
      >
        <Lights />
        {children}
      </Canvas>
    </div>
  );
}
