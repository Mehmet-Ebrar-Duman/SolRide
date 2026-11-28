"use client";

import { useEffect, useRef } from "react";

const vertexSource = "attribute vec2 position; void main() { gl_Position = vec4(position, 0.0, 1.0); }";
const fragmentSource = `
precision mediump float;
uniform vec2 resolution;
uniform vec2 pointer;
uniform float time;

void main() {
  vec2 uv = gl_FragCoord.xy / resolution;
  vec2 p = vec2((uv.x - 0.55) * resolution.x / resolution.y, uv.y - 0.53);
  p += (pointer - 0.5) * 0.11;
  float across = p.y + 0.35 * p.x;
  float fold = sin(across * 3.8 - p.x * 1.1 + time * 0.23);
  float drift = sin(p.x * 3.4 + p.y * 2.6 - time * 0.18);
  float field = across * 1.7 + fold * 0.38 + drift * 0.23;
  float ridge = pow(0.5 + 0.5 * cos(field * 72.0), 9.0);
  float caustic = pow(0.5 + 0.5 * cos(field * 15.0 + drift), 4.0);
  float envelope = exp(-2.4 * abs(p.y + 0.19 * sin(p.x * 3.0)));
  vec3 ink = mix(vec3(0.05, 0.24, 0.23), vec3(0.62, 0.89, 0.79), caustic);
  float alpha = envelope * (0.035 + caustic * 0.12 + ridge * 0.26);
  gl_FragColor = vec4(ink, alpha);
}`;

function compile(gl: WebGLRenderingContext, type: number, source: string) {
  const shader = gl.createShader(type);
  if (!shader) return null;
  gl.shaderSource(shader, source);
  gl.compileShader(shader);
  if (gl.getShaderParameter(shader, gl.COMPILE_STATUS)) return shader;
  gl.deleteShader(shader);
  return null;
}

export function RouteLight({ className }: { className?: string }) {
  const ref = useRef<HTMLCanvasElement>(null);

  useEffect(() => {
    const canvas = ref.current;
    if (!canvas) return;
    const gl = canvas.getContext("webgl", { alpha: true, premultipliedAlpha: false, antialias: false, powerPreference: "low-power" });
    if (!gl) return;
    const vertex = compile(gl, gl.VERTEX_SHADER, vertexSource);
    const fragment = compile(gl, gl.FRAGMENT_SHADER, fragmentSource);
    const program = gl.createProgram();
    const buffer = gl.createBuffer();

    function dispose() {
      gl?.deleteBuffer(buffer);
      gl?.deleteProgram(program);
      gl?.deleteShader(vertex);
      gl?.deleteShader(fragment);
    }

    if (!vertex || !fragment || !program || !buffer) return dispose;
    gl.attachShader(program, vertex);
    gl.attachShader(program, fragment);
    gl.linkProgram(program);
    if (!gl.getProgramParameter(program, gl.LINK_STATUS)) return dispose;
    gl.useProgram(program);
    gl.bindBuffer(gl.ARRAY_BUFFER, buffer);
    gl.bufferData(gl.ARRAY_BUFFER, new Float32Array([-1, -1, 3, -1, -1, 3]), gl.STATIC_DRAW);
    const position = gl.getAttribLocation(program, "position");
    gl.enableVertexAttribArray(position);
    gl.vertexAttribPointer(position, 2, gl.FLOAT, false, 0, 0);
    const resolution = gl.getUniformLocation(program, "resolution");
    const pointer = gl.getUniformLocation(program, "pointer");
    const time = gl.getUniformLocation(program, "time");
    const reducedMotion = window.matchMedia("(prefers-reduced-motion: reduce)");
    let frame = 0;
    let lastDraw = 0;
    let inView = false;
    let x = 0.5;
    let y = 0.5;

    function draw(now: number) {
      if (!gl || !canvas || !canvas.width || !canvas.height || gl.isContextLost()) return;
      gl.viewport(0, 0, canvas.width, canvas.height);
      gl.uniform2f(resolution, canvas.width, canvas.height);
      gl.uniform2f(pointer, reducedMotion.matches ? 0.5 : x, reducedMotion.matches ? 0.5 : y);
      gl.uniform1f(time, reducedMotion.matches ? 0 : now / 1000);
      gl.drawArrays(gl.TRIANGLES, 0, 3);
    }

    function tick(now: number) {
      if (now - lastDraw > 32) {
        draw(now);
        lastDraw = now;
      }
      frame = requestAnimationFrame(tick);
    }

    function refresh() {
      cancelAnimationFrame(frame);
      if (document.hidden || !inView) return;
      draw(performance.now());
      if (!reducedMotion.matches) frame = requestAnimationFrame(tick);
    }

    const visibility = new IntersectionObserver(([entry]) => {
      inView = entry.isIntersecting;
      refresh();
    });
    const resize = new ResizeObserver(([entry]) => {
      const width = entry.contentRect.width;
      const height = entry.contentRect.height;
      if (!width || !height) return;
      const scale = Math.min(0.85, 640 / Math.max(width, height));
      canvas.width = Math.ceil(width * scale);
      canvas.height = Math.ceil(height * scale);
      refresh();
    });
    function move(event: PointerEvent) {
      x = event.clientX / window.innerWidth;
      y = 1 - event.clientY / window.innerHeight;
    }
    resize.observe(canvas);
    visibility.observe(canvas);
    window.addEventListener("pointermove", move, { passive: true });
    document.addEventListener("visibilitychange", refresh);
    reducedMotion.addEventListener("change", refresh);
    return () => {
      cancelAnimationFrame(frame);
      resize.disconnect();
      visibility.disconnect();
      window.removeEventListener("pointermove", move);
      document.removeEventListener("visibilitychange", refresh);
      reducedMotion.removeEventListener("change", refresh);
      dispose();
    };
  }, []);

  return <canvas ref={ref} className={className} aria-hidden="true" />;
}
