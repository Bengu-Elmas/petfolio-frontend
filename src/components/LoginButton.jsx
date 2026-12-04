"use client";

import { useEffect, useRef } from "react";
import { Link } from "react-router-dom";

const linkClass =
  "rounded-lg px-2 py-3 font-bold motion-safe:hover:underline focus-visible:outline-[3px] focus-visible:outline-sage-700 focus-visible:outline-offset-[3px] focus-visible:ring-[3px] focus-visible:ring-white";

const PAD = 24;
const TAU = Math.PI * 2;

const VERTEX = `#version 300 es
in vec2 aPosition;
void main() {
  gl_Position = vec4(aPosition, 0.0, 1.0);
}`;

const FRAGMENT = `#version 300 es
precision highp float;
uniform vec2 uCenter;
uniform vec2 uHalf;
uniform float uRadius;
uniform float uPx;
uniform float uSpot;
uniform vec3 uLineColor;
uniform vec3 uBaseColor;
uniform float uIntensity;
uniform vec2 uWindow;
uniform float uThickness;
uniform float uGlow;
out vec4 outColor;

float roundedBox(vec2 p, vec2 b, float r) {
  vec2 q = abs(p) - b + r;
  return length(max(q, 0.0)) + min(max(q.x, q.y), 0.0) - r;
}

float loopPosition(vec2 p, vec2 b, float r) {
  vec2 inner = b - r;
  float arc = 1.5707963 * r;
  float quarter = inner.x + inner.y + arc;
  vec2 a = abs(p);
  vec2 q = a - inner;
  float s = q.x > 0.0 && q.y > 0.0
    ? inner.y + atan(q.y, q.x) * r
    : (q.x > q.y ? min(a.y, inner.y) : inner.y + arc + inner.x - min(a.x, inner.x));
  if (p.x < 0.0) s = p.y >= 0.0 ? 2.0 * quarter - s : 2.0 * quarter + s;
  else if (p.y < 0.0) s = 4.0 * quarter - s;
  return s / max(4.0 * quarter, 0.0001);
}

float lobe(float position, float center) {
  float gap = abs(fract(position - center + 0.5) - 0.5);
  return 1.0 - smoothstep(uWindow.x, uWindow.x + uWindow.y, gap);
}

void main() {
  vec2 p = gl_FragCoord.xy - uCenter;
  float d = roundedBox(p, uHalf, uRadius);
  float position = loopPosition(p, uHalf, uRadius);
  float key = lobe(position, uSpot);
  float back = lobe(position, uSpot + 0.5);
  float streak = key + back * 0.45;
  float width = max(uThickness * uPx * mix(1.0, max(key, back), 0.6), 0.35);
  float band = 1.0 - smoothstep(width - 0.6, width + 0.6, abs(d + 1.5 * uPx));
  float hair = smoothstep(-uPx - 0.6, -uPx + 0.6, d) * (1.0 - smoothstep(-0.6, 0.6, d));
  float glow = streak * 0.5 * exp(-abs(d + uPx) / (3.0 * uPx));
  glow *= smoothstep(-5.0 * uPx, -2.0 * uPx, d);
  float light = clamp((band * streak + glow * uGlow) * uIntensity, 0.0, 1.0);
  vec4 base = vec4(uBaseColor, 1.0) * hair * 0.6;
  outColor = vec4(uLineColor, 1.0) * light + base * (1.0 - light);
}`;

const UNIFORMS = [
  "uCenter",
  "uHalf",
  "uRadius",
  "uPx",
  "uSpot",
  "uLineColor",
  "uBaseColor",
  "uIntensity",
  "uWindow",
  "uThickness",
  "uGlow",
];

const clamp = (value, min, max) => Math.min(max, Math.max(min, value));

const wrap = (value) => value - Math.floor(value);

const loopPosition = (x, y, halfX, halfY, r) => {
  const innerX = halfX - r;
  const innerY = halfY - r;
  const arc = (Math.PI / 2) * r;
  const quarter = innerX + innerY + arc;
  const ax = Math.abs(x);
  const ay = Math.abs(y);
  const qx = ax - innerX;
  const qy = ay - innerY;
  let s;
  if (qx > 0 && qy > 0) s = innerY + Math.atan2(qy, qx) * r;
  else if (qx > qy) s = Math.min(ay, innerY);
  else s = innerY + arc + innerX - Math.min(ax, innerX);
  if (x < 0) s = y >= 0 ? 2 * quarter - s : 2 * quarter + s;
  else if (y < 0) s = 4 * quarter - s;
  return wrap(s / Math.max(4 * quarter, 0.0001));
};

const compile = (gl, type, source) => {
  const shader = gl.createShader(type);
  if (!shader) return null;
  gl.shaderSource(shader, source);
  gl.compileShader(shader);
  if (gl.getShaderParameter(shader, gl.COMPILE_STATUS)) return shader;
  gl.deleteShader(shader);
  return null;
};

const link = (gl) => {
  const vertex = compile(gl, gl.VERTEX_SHADER, VERTEX);
  const fragment = compile(gl, gl.FRAGMENT_SHADER, FRAGMENT);
  const program = gl.createProgram();
  if (!vertex || !fragment || !program) return null;
  gl.attachShader(program, vertex);
  gl.attachShader(program, fragment);
  gl.bindAttribLocation(program, 0, "aPosition");
  gl.linkProgram(program);
  gl.deleteShader(vertex);
  gl.deleteShader(fragment);
  if (gl.getProgramParameter(program, gl.LINK_STATUS)) return program;
  gl.deleteProgram(program);
  return null;
};

const LoginButton = ({
  radius = 9999,
  tint = "var(--color-evergreen)",
  tintOpacity = 1,
  blur = 0,
  textColor = "white",
  lineColor = "#c4e3e5",
  baseColor = "var(--color-evergreen)",
  intensity = 1.05,
  idleIntensity = 0.2,
  shineSize = 16,
  shineFade = 34,
  thickness = 1.5,
  glow = 0.65,
  speed = 0.8,
  followMouse = true,
  proximity = 250,
  autoAnimate = false,
  disabled = false,
  className = "",
  style,
  children,
  ...rest
}) => {
  const buttonRef = useRef(null);
  const canvasRef = useRef(null);
  const fallbackRef = useRef(null);
  const wakeRef = useRef(null);
  const settings = {
    radius: Math.max(0, radius),
    lineColor: String(lineColor),
    baseColor: String(baseColor),
    intensity: Math.max(0, intensity),
    idleIntensity: clamp(idleIntensity, 0, 1),
    shineSize: Math.max(0, shineSize),
    shineFade: Math.max(0, shineFade),
    thickness: Math.max(0, thickness),
    glow: Math.max(0, glow),
    speed,
    followMouse,
    proximity: Math.max(1, proximity),
    autoAnimate,
    disabled,
  };
  const settingsRef = useRef(settings);
  useEffect(() => {
    settingsRef.current = settings;
  });

  useEffect(() => {
    const button = buttonRef.current;
    const canvas = canvasRef.current;
    const gl = canvas?.getContext("webgl2", {
      alpha: true,
      premultipliedAlpha: true,
      antialias: false,
      depth: false,
      stencil: false,
    });
    if (!button || !canvas) return undefined;
    const motion = window.matchMedia("(prefers-reduced-motion: reduce)");
    const program = gl ? link(gl) : null;

    if (!program) {
      const fallback = fallbackRef.current;
      if (!fallback) return undefined;

      const reset = () => {
        const s = settingsRef.current;
        fallback.style.opacity =
          s.autoAnimate && !s.disabled && !motion.matches
            ? "1"
            : String(s.idleIntensity);
      };

      const showNearbyLight = (event) => {
        const s = settingsRef.current;
        if (motion.matches || !s.followMouse || s.disabled) return;
        const rect = button.getBoundingClientRect();
        if (!rect.width || !rect.height) return;

        const distance = Math.hypot(
          Math.max(rect.left - event.clientX, event.clientX - rect.right, 0),
          Math.max(rect.top - event.clientY, event.clientY - rect.bottom, 0),
        );
        const near = clamp(1 - distance / s.proximity, 0, 1);
        fallback.style.opacity = String(
          s.idleIntensity + (1 - s.idleIntensity) * near,
        );
      };

      reset();
      wakeRef.current = reset;
      window.addEventListener("pointermove", showNearbyLight, {
        passive: true,
      });
      document.documentElement.addEventListener("pointerleave", reset);
      motion.addEventListener("change", reset);
      return () => {
        wakeRef.current = null;
        window.removeEventListener("pointermove", showNearbyLight);
        document.documentElement.removeEventListener("pointerleave", reset);
        motion.removeEventListener("change", reset);
      };
    }
    const uniforms = {};
    for (const name of UNIFORMS)
      uniforms[name] = gl.getUniformLocation(program, name);
    const buffer = gl.createBuffer();
    const vao = gl.createVertexArray();
    gl.bindVertexArray(vao);
    gl.bindBuffer(gl.ARRAY_BUFFER, buffer);
    gl.bufferData(
      gl.ARRAY_BUFFER,
      new Float32Array([-1, -1, 3, -1, -1, 3]),
      gl.STATIC_DRAW,
    );
    gl.enableVertexAttribArray(0);
    gl.vertexAttribPointer(0, 2, gl.FLOAT, false, 0, 0);
    gl.bindVertexArray(null);

    const probe = document
      .createElement("canvas")
      .getContext("2d", { willReadFrequently: true });
    const colors = new Map();
    const view = { width: 1, height: 1, ratio: 1 };
    const pointer = { x: 0, y: 0, known: false };
    const state = { spot: 0, level: 0, press: 0, ready: false };
    let raf = 0;
    let last = 0;
    let visible = true;

    const toRgb = (value) => {
      if (colors.has(value)) return colors.get(value);
      let rgb = [1, 1, 1];
      if (probe) {
        probe.clearRect(0, 0, 1, 1);
        probe.fillStyle = "#000000";
        const token = /^var\((--[\w-]+)\)$/.exec(value)?.[1];
        probe.fillStyle = token
          ? getComputedStyle(button).getPropertyValue(token).trim()
          : value;
        probe.fillRect(0, 0, 1, 1);
        const [r, g, b] = probe.getImageData(0, 0, 1, 1).data;
        rgb = [r / 255, g / 255, b / 255];
      }
      colors.set(value, rgb);
      return rgb;
    };

    const cornerRadius = (s) =>
      Math.min(s.radius, view.width / 2, view.height / 2);

    const restSpot = (s) => {
      const r = cornerRadius(s);
      const inset = r * (1 - Math.SQRT1_2);
      return loopPosition(
        inset - view.width / 2,
        view.height / 2 - inset,
        view.width / 2,
        view.height / 2,
        r,
      );
    };

    const aim = (s) => {
      if (motion.matches || !s.followMouse || s.disabled || !pointer.known)
        return null;
      const rect = button.getBoundingClientRect();
      const scale = rect.width / view.width || 1;
      const halfX = view.width / 2;
      const halfY = view.height / 2;
      const x = (pointer.x - rect.left - rect.width / 2) / scale;
      const y = (rect.top + rect.height / 2 - pointer.y) / scale;
      const distance = Math.hypot(
        Math.max(Math.abs(x) - halfX, 0),
        Math.max(Math.abs(y) - halfY, 0),
      );
      const t = clamp(1 - distance / s.proximity, 0, 1);
      const near = t * t * (3 - 2 * t);
      const nearest = loopPosition(x, y, halfX, halfY, cornerRadius(s));
      if (distance > 0) return { spot: nearest, near };
      const depth = clamp(
        Math.min(halfX - Math.abs(x), halfY - Math.abs(y)) / (halfY * 0.8),
        0,
        1,
      );
      const sway = restSpot(s) - (x / halfX) * 0.06 - (y / halfY) * 0.02;
      const offset = sway - nearest - Math.round(sway - nearest);
      return {
        spot: wrap(nearest + offset * depth * depth * (3 - 2 * depth)),
        near,
      };
    };

    const draw = (s) => {
      const { width, height } = view;
      const scaleX = canvas.width / (width + PAD * 2);
      const scaleY = canvas.height / (height + PAD * 2);
      gl.viewport(0, 0, canvas.width, canvas.height);
      gl.clearColor(0, 0, 0, 0);
      gl.clear(gl.COLOR_BUFFER_BIT);
      gl.useProgram(program);
      gl.uniform2f(
        uniforms.uCenter,
        (PAD + width / 2) * scaleX,
        (PAD + height / 2) * scaleY,
      );
      gl.uniform2f(uniforms.uHalf, (width / 2) * scaleX, (height / 2) * scaleY);
      gl.uniform1f(
        uniforms.uRadius,
        Math.min(s.radius, width / 2, height / 2) * scaleX,
      );
      gl.uniform1f(uniforms.uPx, view.ratio);
      gl.uniform1f(uniforms.uSpot, state.spot);
      gl.uniform3fv(uniforms.uLineColor, toRgb(s.lineColor));
      gl.uniform3fv(uniforms.uBaseColor, toRgb(s.baseColor));
      gl.uniform1f(
        uniforms.uIntensity,
        s.intensity * (state.level + state.press * 0.8),
      );
      gl.uniform2f(
        uniforms.uWindow,
        s.shineSize / 360 + state.press * 0.06,
        s.shineFade / 360 + 0.0001,
      );
      gl.uniform1f(uniforms.uThickness, s.thickness);
      gl.uniform1f(uniforms.uGlow, s.glow);
      gl.bindVertexArray(vao);
      gl.drawArrays(gl.TRIANGLES, 0, 3);
      gl.bindVertexArray(null);
      if (!canvas.hasAttribute("data-ready"))
        canvas.setAttribute("data-ready", "");
    };

    const frame = (now) => {
      raf = 0;
      if (!visible) return;
      const s = settingsRef.current;
      const dt = last ? Math.min(0.05, (now - last) / 1000) : 1 / 60;
      last = now;
      const target = aim(s);
      const spinning = s.autoAnimate && !s.disabled && !motion.matches;
      const steering = !!target && target.near > 0;
      if (!state.ready) {
        state.spot = restSpot(s);
        state.level = spinning ? 1 : s.idleIntensity;
        state.ready = true;
      }
      let diff = 0;
      if (spinning && !steering)
        state.spot = wrap(state.spot + (s.speed / TAU) * dt);
      else {
        diff = (steering ? target.spot : restSpot(s)) - state.spot;
        diff -= Math.round(diff);
        state.spot = wrap(state.spot + diff * (1 - Math.exp(-dt * 8)));
      }
      const level = spinning
        ? 1
        : s.idleIntensity + (1 - s.idleIntensity) * (target ? target.near : 0);
      state.level += (level - state.level) * (1 - Math.exp(-dt * 7));
      state.press *= Math.exp(-dt * 5);
      draw(s);
      const settling =
        Math.abs(diff) > 0.0002 ||
        Math.abs(level - state.level) > 0.001 ||
        state.press > 0.002;
      if (settling || (spinning && !steering))
        raf = requestAnimationFrame(frame);
      else last = 0;
    };

    const wake = () => {
      if (!raf && visible) raf = requestAnimationFrame(frame);
    };

    const onMotionChange = () => {
      if (motion.matches) {
        state.spot = restSpot(settingsRef.current);
        state.press = 0;
        state.ready = false;
      }
      wake();
    };
    motion.addEventListener("change", onMotionChange);

    const measure = (entry) => {
      const box = entry?.borderBoxSize?.[0];
      view.width = Math.max(1, box ? box.inlineSize : button.offsetWidth);
      view.height = Math.max(1, box ? box.blockSize : button.offsetHeight);
      view.ratio = Math.min(window.devicePixelRatio || 1, 3);
      canvas.width = Math.max(
        1,
        Math.round((view.width + PAD * 2) * view.ratio),
      );
      canvas.height = Math.max(
        1,
        Math.round((view.height + PAD * 2) * view.ratio),
      );
      if (state.ready) draw(settingsRef.current);
      wake();
    };

    const onPointerMove = (event) => {
      if (motion.matches) return;
      pointer.x = event.clientX;
      pointer.y = event.clientY;
      pointer.known = true;
      wake();
    };

    const onPointerDown = (event) => {
      pointer.x = event.clientX;
      pointer.y = event.clientY;
      pointer.known = true;
      if (!motion.matches && !settingsRef.current.disabled) state.press = 1;
      wake();
    };

    const onPointerEnd = (event) => {
      if (event.pointerType === "mouse") return;
      pointer.known = false;
      wake();
    };

    const onPointerLeave = () => {
      pointer.known = false;
      wake();
    };

    const resizeObserver = new ResizeObserver((entries) =>
      measure(entries[entries.length - 1]),
    );
    resizeObserver.observe(button);
    const intersection = new IntersectionObserver((entries) => {
      visible = entries.some((entry) => entry.isIntersecting);
      if (visible) {
        last = 0;
        wake();
      }
    });
    intersection.observe(button);
    window.addEventListener("pointermove", onPointerMove, { passive: true });
    window.addEventListener("pointerup", onPointerEnd, { passive: true });
    window.addEventListener("pointercancel", onPointerEnd, { passive: true });
    document.documentElement.addEventListener("pointerleave", onPointerLeave);
    button.addEventListener("pointerdown", onPointerDown);
    measure();
    wakeRef.current = wake;

    return () => {
      cancelAnimationFrame(raf);
      wakeRef.current = null;
      canvas.removeAttribute("data-ready");
      resizeObserver.disconnect();
      intersection.disconnect();
      motion.removeEventListener("change", onMotionChange);
      window.removeEventListener("pointermove", onPointerMove);
      window.removeEventListener("pointerup", onPointerEnd);
      window.removeEventListener("pointercancel", onPointerEnd);
      document.documentElement.removeEventListener(
        "pointerleave",
        onPointerLeave,
      );
      button.removeEventListener("pointerdown", onPointerDown);
      gl.deleteBuffer(buffer);
      gl.deleteVertexArray(vao);
      gl.deleteProgram(program);
      if (!canvas.isConnected)
        gl.getExtension("WEBGL_lose_context")?.loseContext();
    };
  }, []);

  useEffect(() => {
    wakeRef.current?.();
  });

  return (
    <div
      ref={buttonRef}
      className={`relative isolate inline-flex shrink-0 items-center whitespace-nowrap px-2 text-base leading-none hover:brightness-[1.04] motion-safe:transition-[filter] motion-safe:duration-200 lg:text-lg ${className}`}
      style={{
        borderRadius: radius,
        color: textColor,
        backgroundColor: baseColor,
        backgroundImage: `linear-gradient(
          to bottom,
          color-mix(in srgb, ${baseColor} 78%, var(--color-sage-400)),
          color-mix(in srgb, ${tint} ${tintOpacity * 100}%, ${baseColor}) 48%,
          color-mix(in srgb, ${baseColor} 88%, black)
        )`,
        boxShadow: `inset 0 1px 0 rgba(255,255,255,0.45), inset 0 -3px 0 rgba(0,0,0,0.18), 0 10px 22px -6px color-mix(in srgb, ${baseColor} 55%, transparent)`,
        backdropFilter: `blur(${blur}px)`,
        ...style,
      }}
      {...rest}
    >
      <canvas
        ref={canvasRef}
        className="peer pointer-events-none absolute -inset-6 z-[1] block h-[calc(100%+48px)] w-[calc(100%+48px)]"
        aria-hidden="true"
      />
      <svg
        ref={fallbackRef}
        aria-hidden="true"
        className="pointer-events-none absolute inset-0 z-[1] h-full w-full overflow-visible peer-data-[ready]:hidden motion-safe:transition-opacity motion-safe:duration-150"
        style={{
          opacity: idleIntensity,
          filter: `drop-shadow(0 0 2px ${lineColor})`,
        }}
      >
        <rect
          x="2"
          y="2"
          rx={Math.max(0, radius - 2)}
          pathLength="100"
          fill="none"
          stroke={lineColor}
          strokeWidth={settings.thickness}
          strokeLinecap="round"
          strokeDasharray="24 76"
          className="h-[calc(100%-4px)] w-[calc(100%-4px)] motion-safe:hidden"
        />
        <rect
          x="2"
          y="2"
          rx={Math.max(0, radius - 2)}
          pathLength="100"
          fill="none"
          stroke={lineColor}
          strokeWidth={settings.thickness}
          strokeLinecap="round"
          strokeDasharray="24 76"
          className="hidden h-[calc(100%-4px)] w-[calc(100%-4px)] motion-safe:block"
        >
          {autoAnimate && speed > 0 && !disabled && (
            <animate
              attributeName="stroke-dashoffset"
              from="0"
              to="-100"
              dur={`${TAU / speed}s`}
              repeatCount="indefinite"
            />
          )}
        </rect>
      </svg>
      <span className="relative z-[2] inline-flex items-center gap-1">
        {children ?? (
          <>
            <Link to="/login" className={linkClass}>
              Log In
            </Link>
            <span aria-hidden="true" className="text-white">
              |
            </span>
            <Link to="/signup" className={linkClass}>
              Sign Up
            </Link>
          </>
        )}
      </span>
    </div>
  );
};

export default LoginButton;
