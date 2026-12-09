import React, { useEffect, useRef } from 'react';
import { BackgroundBeams } from '../shared/ui/aceternity.tsx';
import { cn } from '../shared/lib/utils.ts';

interface AtmosphericHorizonShaderProps {
  className?: string;
}

/**
 * Lightweight WebGL2 atmospheric horizon shader in Decent Aviation navy, sky, and warm gold.
 * Automatically pauses offscreen via IntersectionObserver and honors prefers-reduced-motion.
 */
export function AtmosphericHorizonShader({ className }: AtmosphericHorizonShaderProps) {
  const canvasRef = useRef<HTMLCanvasElement>(null);
  const [retryNonce, setRetryNonce] = React.useState(0);

  useEffect(() => {
    const canvas = canvasRef.current;
    if (!canvas) return;
    const gl = canvas.getContext('webgl2', {
      alpha: true,
      antialias: false,
      powerPreference: 'low-power',
    });
    if (!gl || gl.isContextLost()) return;

    let raf = 0;
    let contextLost = false;

    const onContextLost = (e: Event) => {
      e.preventDefault();
      contextLost = true;
      cancelAnimationFrame(raf);
    };

    const onContextRestored = () => {
      setRetryNonce((n) => n + 1);
    };

    canvas.addEventListener('webglcontextlost', onContextLost, false);
    canvas.addEventListener('webglcontextrestored', onContextRestored, false);

    const vsSrc = `#version 300 es
      in vec2 aPos;
      out vec2 vUv;
      void main() {
        vUv = aPos * 0.5 + 0.5;
        gl_Position = vec4(aPos, 0.0, 1.0);
      }
    `;

    const fsSrc = `#version 300 es
      precision mediump float;
      in vec2 vUv;
      uniform float uTime;
      uniform vec2 uRes;
      out vec4 outColor;

      void main() {
        vec2 uv = (vUv - 0.5) * vec2(uRes.x / max(uRes.y, 1.0), 1.0);
        vec3 deepNavy = vec3(0.055, 0.149, 0.259);
        vec3 midnight = vec3(0.027, 0.086, 0.157);
        vec3 sky = vec3(0.333, 0.725, 0.91);
        vec3 gold = vec3(0.961, 0.722, 0.18);

        float wave1 = sin(uv.x * 2.6 - uTime * 0.38) * 0.08 + cos(uv.x * 1.4 + uTime * 0.22) * 0.04;
        float wave2 = sin(uv.x * 3.8 + uTime * 0.28) * 0.055 - 0.14;
        float ribbon1 = exp(-abs(uv.y - wave1) * 14.0);
        float ribbon2 = exp(-abs(uv.y - wave2) * 20.0);
        float horizonGlow = smoothstep(0.55, -0.4, uv.y);

        vec3 col = mix(deepNavy, midnight, clamp(vUv.y, 0.0, 1.0));
        col = mix(col, sky * 0.32, horizonGlow * 0.24);
        col += sky * ribbon1 * 0.18;
        col += gold * ribbon2 * 0.14;
        outColor = vec4(col, 1.0);
      }
    `;

    const compile = (type: number, src: string) => {
      if (gl.isContextLost()) return null;
      const s = gl.createShader(type);
      if (!s) return null;
      gl.shaderSource(s, src);
      gl.compileShader(s);
      if (!gl.getShaderParameter(s, gl.COMPILE_STATUS)) {
        gl.deleteShader(s);
        return null;
      }
      return s;
    };

    const vs = compile(gl.VERTEX_SHADER, vsSrc);
    const fs = compile(gl.FRAGMENT_SHADER, fsSrc);
    const prog = !gl.isContextLost() ? gl.createProgram() : null;
    if (!vs || !fs || !prog) {
      canvas.removeEventListener('webglcontextlost', onContextLost);
      canvas.removeEventListener('webglcontextrestored', onContextRestored);
      return;
    }

    gl.attachShader(prog, vs);
    gl.attachShader(prog, fs);
    gl.linkProgram(prog);
    if (!gl.getProgramParameter(prog, gl.LINK_STATUS)) {
      if (!gl.isContextLost()) {
        gl.deleteProgram(prog);
        gl.deleteShader(vs);
        gl.deleteShader(fs);
      }
      canvas.removeEventListener('webglcontextlost', onContextLost);
      canvas.removeEventListener('webglcontextrestored', onContextRestored);
      return;
    }
    gl.useProgram(prog);

    const buf = gl.createBuffer();
    gl.bindBuffer(gl.ARRAY_BUFFER, buf);
    gl.bufferData(gl.ARRAY_BUFFER, new Float32Array([-1, -1, 1, -1, -1, 1, 1, 1]), gl.STATIC_DRAW);

    const loc = gl.getAttribLocation(prog, 'aPos');
    gl.enableVertexAttribArray(loc);
    gl.vertexAttribPointer(loc, 2, gl.FLOAT, false, 0, 0);

    const uTime = gl.getUniformLocation(prog, 'uTime');
    const uRes = gl.getUniformLocation(prog, 'uRes');

    const resize = () => {
      if (contextLost || gl.isContextLost()) return;
      const rect = canvas.getBoundingClientRect();
      const dpr = Math.min(window.devicePixelRatio || 1, 1.25);
      canvas.width = Math.max(1, Math.floor(rect.width * dpr));
      canvas.height = Math.max(1, Math.floor(rect.height * dpr));
      gl.viewport(0, 0, canvas.width, canvas.height);
    };
    resize();

    const resizeObserver = new ResizeObserver(resize);
    resizeObserver.observe(canvas);

    let simTime = 0;
    let last = performance.now();
    let isVisible = true;
    const prefersReduced = window.matchMedia('(prefers-reduced-motion: reduce)').matches;

    const drawOnce = (now: number) => {
      if (contextLost || gl.isContextLost()) return;
      const dt = Math.min((now - last) / 1000, 0.05);
      last = now;
      simTime += dt;
      gl.uniform1f(uTime, simTime);
      gl.uniform2f(uRes, canvas.width, canvas.height);
      gl.drawArrays(gl.TRIANGLE_STRIP, 0, 4);
    };

    const loop = (now: number) => {
      if (!isVisible || document.hidden || contextLost || gl.isContextLost()) return;
      drawOnce(now);
      if (!prefersReduced && !contextLost && !gl.isContextLost()) {
        raf = requestAnimationFrame(loop);
      }
    };

    const resumeIfActive = () => {
      if (isVisible && !document.hidden && !prefersReduced && !contextLost && !gl.isContextLost()) {
        cancelAnimationFrame(raf);
        last = performance.now();
        raf = requestAnimationFrame(loop);
      } else {
        cancelAnimationFrame(raf);
      }
    };

    const observer = new IntersectionObserver(
      (entries) => {
        isVisible = entries.some((e) => e.isIntersecting);
        resumeIfActive();
      },
      { threshold: 0.05 }
    );
    observer.observe(canvas);
    document.addEventListener('visibilitychange', resumeIfActive);

    drawOnce(last);
    if (!prefersReduced && !document.hidden && !contextLost && !gl.isContextLost()) {
      raf = requestAnimationFrame(loop);
    }

    return () => {
      cancelAnimationFrame(raf);
      document.removeEventListener('visibilitychange', resumeIfActive);
      observer.disconnect();
      resizeObserver.disconnect();
      canvas.removeEventListener('webglcontextlost', onContextLost);
      canvas.removeEventListener('webglcontextrestored', onContextRestored);
      if (!gl.isContextLost()) {
        gl.deleteBuffer(buf);
        gl.deleteProgram(prog);
        gl.deleteShader(vs);
        gl.deleteShader(fs);
      }
    };
  }, [retryNonce]);

  return (
    <canvas
      ref={canvasRef}
      aria-hidden="true"
      className={cn('pointer-events-none absolute inset-0 w-full h-full', className)}
    />
  );
}

export function HeroBackdropEngine({ className }: { className?: string }) {
  const [enableShader, setEnableShader] = React.useState(false);

  React.useEffect(() => {
    if (typeof window === 'undefined') return;
    const prefersReduced = window.matchMedia('(prefers-reduced-motion: reduce)').matches;
    const isCoarse = window.matchMedia('(pointer: coarse)').matches;
    const isWide = window.innerWidth >= 768;
    const saveData = Boolean(
      (navigator as Navigator & { connection?: { saveData?: boolean } }).connection?.saveData
    );
    if (!prefersReduced && !isCoarse && isWide && !saveData) {
      setEnableShader(true);
    }
  }, []);

  return (
    <div
      aria-hidden="true"
      className={cn(
        'pointer-events-none absolute inset-0 overflow-hidden bg-[radial-gradient(ellipse_at_22%_80%,rgba(222,193,126,0.18),transparent_58%),radial-gradient(ellipse_at_78%_30%,rgba(222,193,126,0.12),transparent_52%),linear-gradient(180deg,#162636_0%,#0D1822_100%)]',
        className
      )}
    >
      {enableShader && <AtmosphericHorizonShader className="opacity-85" />}
      <BackgroundBeams className="opacity-55" />
    </div>
  );
}
