"use client";

import { useEffect, useRef } from "react";
import styles from "./landing.module.css";

const vertexSource = "attribute vec2 point; void main() { gl_Position = vec4(point, 0.0, 1.0); }";
const fragmentSource = `
precision mediump float;
uniform vec2 size;
uniform vec2 pointer;
uniform float time;

void main() {
  vec2 uv = gl_FragCoord.xy / size;
  float t = time * 0.33;
  float curve = uv.y - 0.36 - 0.24 * sin(3.8 * uv.x + 0.34 + t)
    - 0.058 * sin(9.0 * uv.x - t) - pointer.y * 0.07;
  vec2 drift = vec2(pointer.x * 0.07, pointer.y * 0.06);
  float sweep = exp(-5.0 * length((uv - vec2(0.74, 0.51) - drift) * vec2(1.0, 0.76)));
  float broad = exp(-15.0 * abs(curve));
  float fold = exp(-42.0 * abs(curve + 0.095 + 0.021 * sin(8.0 * uv.x + t)));
  float edge = exp(-85.0 * abs(curve - 0.03));
  vec3 paper = vec3(0.934, 0.957, 0.970);
  vec3 blue = vec3(0.57, 0.70, 0.78);
  vec3 color = mix(paper, blue, broad * 0.22 + sweep * 0.43);
  color = mix(color, vec3(0.99, 0.99, 1.0), fold * 0.68 + edge * 0.3);
  gl_FragColor = vec4(color, 1.0);
}
`;

function compile(gl: WebGLRenderingContext, kind: number, source: string) {
  const shader = gl.createShader(kind);
  if (!shader) return null;
  gl.shaderSource(shader, source);
  gl.compileShader(shader);
  if (gl.getShaderParameter(shader, gl.COMPILE_STATUS)) return shader;
  gl.deleteShader(shader);
  return null;
}

export function RouteShader() {
  const canvasRef = useRef<HTMLCanvasElement>(null);

  useEffect(() => {
    const canvas = canvasRef.current;
    const scene = canvas?.parentElement;
    const reducedMotion = window.matchMedia("(prefers-reduced-motion: reduce)");
    if (!canvas || !scene) return;

    function mount() {
      if (!canvas || !scene || reducedMotion.matches) return;
      const gl = canvas.getContext("webgl", { alpha: false, antialias: false, powerPreference: "low-power" });
      if (!gl) return;
      const vertex = compile(gl, gl.VERTEX_SHADER, vertexSource);
      const fragment = compile(gl, gl.FRAGMENT_SHADER, fragmentSource);
      const program = gl.createProgram();
      const buffer = gl.createBuffer();
      function release() {
        gl?.deleteShader(vertex);
        gl?.deleteShader(fragment);
        gl?.deleteBuffer(buffer);
        gl?.deleteProgram(program);
      }
      if (!vertex || !fragment || !program || !buffer) {
        release();
        return;
      }
      gl.attachShader(program, vertex);
      gl.attachShader(program, fragment);
      gl.linkProgram(program);
      if (!gl.getProgramParameter(program, gl.LINK_STATUS)) {
        release();
        return;
      }
      gl.useProgram(program);
      gl.bindBuffer(gl.ARRAY_BUFFER, buffer);
      gl.bufferData(gl.ARRAY_BUFFER, new Float32Array([-1, -1, 3, -1, -1, 3]), gl.STATIC_DRAW);
      const point = gl.getAttribLocation(program, "point");
      gl.enableVertexAttribArray(point);
      gl.vertexAttribPointer(point, 2, gl.FLOAT, false, 0, 0);
      const size = gl.getUniformLocation(program, "size");
      const pointer = gl.getUniformLocation(program, "pointer");
      const time = gl.getUniformLocation(program, "time");

      let frame = 0;
      let previousTime = 0;
      let elapsed = 0;
      let visible = false;
      let targetX = 0;
      let targetY = 0;
      let x = 0;
      let y = 0;
      function draw(now: number) {
        if (!gl || !canvas) return;
        elapsed += previousTime ? Math.min(now - previousTime, 48) / 1000 : 0;
        previousTime = now;
        x += (targetX - x) * 0.05;
        y += (targetY - y) * 0.05;
        gl.uniform2f(size, canvas.width, canvas.height);
        gl.uniform2f(pointer, x, y);
        gl.uniform1f(time, elapsed);
        gl.drawArrays(gl.TRIANGLES, 0, 3);
        if (!canvas.dataset.ready) canvas.dataset.ready = "true";
        frame = requestAnimationFrame(draw);
      }
      function syncAnimation() {
        cancelAnimationFrame(frame);
        previousTime = 0;
        if (visible && !document.hidden && !gl?.isContextLost()) frame = requestAnimationFrame(draw);
      }
      function resize() {
        if (!scene || !canvas || !gl) return;
        const scale = Math.min(1, 1100 / (scene.clientWidth || 1), 780 / (scene.clientHeight || 1));
        canvas.width = Math.max(1, Math.round(scene.clientWidth * scale));
        canvas.height = Math.max(1, Math.round(scene.clientHeight * scale));
        gl.viewport(0, 0, canvas.width, canvas.height);
      }
      function move(event: PointerEvent) {
        if (!scene || event.pointerType !== "mouse") return;
        const bounds = scene.getBoundingClientRect();
        targetX = (event.clientX - bounds.left) / bounds.width - 0.5;
        targetY = 0.5 - (event.clientY - bounds.top) / bounds.height;
      }
      function reset() { targetX = targetY = 0; }
      function lose(event: Event) {
        event.preventDefault();
        canvas?.removeAttribute("data-ready");
        syncAnimation();
      }

      resize();
      const dimensions = new ResizeObserver(resize);
      dimensions.observe(scene);
      const visibility = new IntersectionObserver(([entry]) => {
        visible = entry.isIntersecting;
        syncAnimation();
      });
      visibility.observe(scene);
      scene.addEventListener("pointermove", move, { passive: true });
      scene.addEventListener("pointerleave", reset);
      canvas.addEventListener("webglcontextlost", lose);
      document.addEventListener("visibilitychange", syncAnimation);

      return () => {
        cancelAnimationFrame(frame);
        visibility.disconnect();
        dimensions.disconnect();
        scene.removeEventListener("pointermove", move);
        scene.removeEventListener("pointerleave", reset);
        canvas.removeEventListener("webglcontextlost", lose);
        canvas.removeAttribute("data-ready");
        document.removeEventListener("visibilitychange", syncAnimation);
        release();
      };
    }

    let dispose = mount();
    function restart() {
      dispose?.();
      dispose = mount();
    }
    reducedMotion.addEventListener("change", restart);
    canvas.addEventListener("webglcontextrestored", restart);
    return () => {
      reducedMotion.removeEventListener("change", restart);
      canvas.removeEventListener("webglcontextrestored", restart);
      dispose?.();
    };
  }, []);

  return <canvas ref={canvasRef} className={styles.shader} aria-hidden="true" />;
}
