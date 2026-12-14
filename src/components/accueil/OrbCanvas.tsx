import { useEffect, useRef } from "react";

/**
 * A living orb of blue light (raw WebGL, one fragment shader, no library):
 * a sphere filled with swirling 3D noise "plasma", a bright rim, a soft core
 * behind the logo and a halo. Follows the pointer a little and swirls faster
 * on hover. Paused off screen; a still frame for reduced motion.
 */

const VERT = `attribute vec2 p; varying vec2 vUv; void main(){ vUv = p; gl_Position = vec4(p, 0.0, 1.0); }`;

const FRAG = `
precision highp float;
varying vec2 vUv;
uniform float uTime;
uniform vec2 uMouse;   // -1..1
uniform float uHover;  // 0..1
uniform float uAspect;

vec4 permute(vec4 x){return mod(((x*34.0)+1.0)*x, 289.0);}
vec4 taylorInvSqrt(vec4 r){return 1.79284291400159 - 0.85373472095314 * r;}
float snoise(vec3 v){
  const vec2 C = vec2(1.0/6.0, 1.0/3.0); const vec4 D = vec4(0.0, 0.5, 1.0, 2.0);
  vec3 i = floor(v + dot(v, C.yyy)); vec3 x0 = v - i + dot(i, C.xxx);
  vec3 g = step(x0.yzx, x0.xyz); vec3 l = 1.0 - g;
  vec3 i1 = min(g.xyz, l.zxy); vec3 i2 = max(g.xyz, l.zxy);
  vec3 x1 = x0 - i1 + C.xxx; vec3 x2 = x0 - i2 + 2.0 * C.xxx; vec3 x3 = x0 - 1.0 + 3.0 * C.xxx;
  i = mod(i, 289.0);
  vec4 p = permute(permute(permute(i.z + vec4(0.0, i1.z, i2.z, 1.0)) + i.y + vec4(0.0, i1.y, i2.y, 1.0)) + i.x + vec4(0.0, i1.x, i2.x, 1.0));
  float n_ = 1.0/7.0; vec3 ns = n_ * D.wyz - D.xzx;
  vec4 j = p - 49.0 * floor(p * ns.z * ns.z);
  vec4 x_ = floor(j * ns.z); vec4 y_ = floor(j - 7.0 * x_);
  vec4 x = x_ * ns.x + ns.yyyy; vec4 y = y_ * ns.x + ns.yyyy; vec4 h = 1.0 - abs(x) - abs(y);
  vec4 b0 = vec4(x.xy, y.xy); vec4 b1 = vec4(x.zw, y.zw);
  vec4 s0 = floor(b0)*2.0 + 1.0; vec4 s1 = floor(b1)*2.0 + 1.0; vec4 sh = -step(h, vec4(0.0));
  vec4 a0 = b0.xzyw + s0.xzyw*sh.xxyy; vec4 a1 = b1.xzyw + s1.xzyw*sh.zzww;
  vec3 p0 = vec3(a0.xy,h.x); vec3 p1 = vec3(a0.zw,h.y); vec3 p2 = vec3(a1.xy,h.z); vec3 p3 = vec3(a1.zw,h.w);
  vec4 norm = taylorInvSqrt(vec4(dot(p0,p0), dot(p1,p1), dot(p2,p2), dot(p3,p3)));
  p0 *= norm.x; p1 *= norm.y; p2 *= norm.z; p3 *= norm.w;
  vec4 m = max(0.6 - vec4(dot(x0,x0), dot(x1,x1), dot(x2,x2), dot(x3,x3)), 0.0); m = m * m;
  return 42.0 * dot(m*m, vec4(dot(p0,x0), dot(p1,x1), dot(p2,x2), dot(p3,x3)));
}
float fbm(vec3 p){
  float a = 0.5, s = 0.0;
  for (int i = 0; i < 4; i++){ s += a * snoise(p); p = p * 2.02 + 3.1; a *= 0.5; }
  return s;
}
mat3 rotY(float a){ float c=cos(a), s=sin(a); return mat3(c,0.,-s, 0.,1.,0., s,0.,c); }
mat3 rotX(float a){ float c=cos(a), s=sin(a); return mat3(1.,0.,0., 0.,c,s, 0.,-s,c); }

void main(){
  vec2 uv = vUv; uv.x *= uAspect;
  uv /= 0.78;                       // sphere radius in screen space
  float r = length(uv);
  vec3 deep = vec3(0.01, 0.03, 0.16);
  vec3 mid  = vec3(0.10, 0.32, 1.00);
  vec3 hi   = vec3(0.62, 0.80, 1.00);
  float t = uTime * (0.10 + 0.12 * uHover);

  // halo outside the sphere
  float halo = exp(-6.0 * max(r - 1.0, 0.0)) * smoothstep(1.6, 1.0, r);
  vec3 col = mid * halo * 0.55;
  float alpha = halo * 0.6;

  if (r < 1.0){
    vec3 n = vec3(uv, sqrt(1.0 - r*r));
    vec3 q = rotX(uMouse.y * 0.35) * rotY(uMouse.x * 0.45 + t * 1.6) * n;
    // domain-warped swirl
    vec3 w = vec3(fbm(q * 1.6 + t), fbm(q * 1.6 - t + 7.3), fbm(q * 1.6 + 2.0*t + 3.7));
    float f = fbm(q * 1.7 + w * 1.2);
    float filaments = smoothstep(0.15, 0.85, f * 0.5 + 0.5);
    filaments = pow(filaments, 2.2);
    vec3 plasma = mix(deep, mid, smoothstep(0.0, 0.7, filaments));
    plasma = mix(plasma, hi, smoothstep(0.62, 1.0, filaments));
    // core light behind the logo + rim
    float core = exp(-3.2 * r * r);
    float rim = pow(1.0 - n.z, 2.4);
    vec3 inside = plasma * (0.75 + 0.5 * core) + hi * core * (0.45 + 0.25 * uHover) + hi * rim * 0.75;
    // a soft specular from the top left
    vec3 L = normalize(vec3(-0.5, 0.6, 0.6));
    inside += pow(max(dot(reflect(-L, n), vec3(0.,0.,1.)), 0.0), 24.0) * 0.35;
    float edge = smoothstep(1.0, 0.985, r);
    col = mix(col, inside, edge);
    alpha = max(alpha, edge);
  }
  gl_FragColor = vec4(col, alpha);
}`;

export function OrbCanvas({ className }: { className?: string }) {
  const ref = useRef<HTMLCanvasElement>(null);

  useEffect(() => {
    const canvas = ref.current;
    if (!canvas) return;
    const gl = canvas.getContext("webgl", { premultipliedAlpha: false, alpha: true, antialias: true });
    if (!gl) return;
    const reduce = window.matchMedia("(prefers-reduced-motion: reduce)").matches;

    const sh = (type: number, src: string) => {
      const s = gl.createShader(type)!;
      gl.shaderSource(s, src);
      gl.compileShader(s);
      return s;
    };
    const prog = gl.createProgram()!;
    gl.attachShader(prog, sh(gl.VERTEX_SHADER, VERT));
    gl.attachShader(prog, sh(gl.FRAGMENT_SHADER, FRAG));
    gl.linkProgram(prog);
    if (!gl.getProgramParameter(prog, gl.LINK_STATUS)) return;
    gl.useProgram(prog);
    const buf = gl.createBuffer();
    gl.bindBuffer(gl.ARRAY_BUFFER, buf);
    gl.bufferData(gl.ARRAY_BUFFER, new Float32Array([-1, -1, 1, -1, -1, 1, 1, 1]), gl.STATIC_DRAW);
    const loc = gl.getAttribLocation(prog, "p");
    gl.enableVertexAttribArray(loc);
    gl.vertexAttribPointer(loc, 2, gl.FLOAT, false, 0, 0);
    gl.enable(gl.BLEND);
    gl.blendFunc(gl.SRC_ALPHA, gl.ONE_MINUS_SRC_ALPHA);
    const uTime = gl.getUniformLocation(prog, "uTime");
    const uMouse = gl.getUniformLocation(prog, "uMouse");
    const uHover = gl.getUniformLocation(prog, "uHover");
    const uAspect = gl.getUniformLocation(prog, "uAspect");

    const resize = () => {
      const dpr = Math.min(window.devicePixelRatio || 1, 1.5);
      const w = canvas.clientWidth;
      const h = canvas.clientHeight;
      canvas.width = Math.round(w * dpr);
      canvas.height = Math.round(h * dpr);
      gl.viewport(0, 0, canvas.width, canvas.height);
      gl.uniform1f(uAspect, w / Math.max(h, 1));
    };
    resize();
    const ro = new ResizeObserver(resize);
    ro.observe(canvas);

    let mx = 0,
      my = 0,
      tx = 0,
      ty = 0,
      hover = 0,
      hoverT = 0,
      raf = 0,
      visible = true;
    const t0 = performance.now();

    const onMove = (e: PointerEvent) => {
      const r = canvas.getBoundingClientRect();
      tx = Math.max(-1, Math.min(1, ((e.clientX - r.left) / r.width) * 2 - 1));
      ty = Math.max(-1, Math.min(1, ((e.clientY - r.top) / r.height) * 2 - 1));
      const dx = (e.clientX - (r.left + r.width / 2)) / (r.width / 2);
      const dy = (e.clientY - (r.top + r.height / 2)) / (r.height / 2);
      hoverT = Math.hypot(dx, dy) < 0.8 ? 1 : 0;
    };
    window.addEventListener("pointermove", onMove, { passive: true });

    const frame = (now: number) => {
      mx += (tx - mx) * 0.05;
      my += (ty - my) * 0.05;
      hover += (hoverT - hover) * 0.05;
      gl.clearColor(0, 0, 0, 0);
      gl.clear(gl.COLOR_BUFFER_BIT);
      gl.uniform1f(uTime, reduce ? 12 : (now - t0) / 1000);
      gl.uniform2f(uMouse, mx, my);
      gl.uniform1f(uHover, hover);
      gl.drawArrays(gl.TRIANGLE_STRIP, 0, 4);
      if (visible && !reduce) raf = requestAnimationFrame(frame);
    };
    const io = new IntersectionObserver(([e]) => {
      visible = !!e?.isIntersecting;
      cancelAnimationFrame(raf);
      if (visible) raf = requestAnimationFrame(frame);
    });
    io.observe(canvas);
    raf = requestAnimationFrame(frame);

    return () => {
      cancelAnimationFrame(raf);
      io.disconnect();
      ro.disconnect();
      window.removeEventListener("pointermove", onMove);
    };
  }, []);

  return <canvas ref={ref} className={className} aria-hidden />;
}
