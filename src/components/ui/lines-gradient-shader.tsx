import React, { useEffect, useRef } from "react";

/* An animated background of fine flowing lines over a blue gradient, drawn by one small WebGL fragment shader (no packages).
   It sits behind a section's content; the parent keeps a plain CSS gradient as the fallback when WebGL is not available.
   It pauses when scrolled out of view or when the tab is hidden, draws one still frame for visitors who ask for reduced
   motion, and renders at a capped resolution so it stays light on phones. */

const VERT = `attribute vec2 p; void main() { gl_Position = vec4(p, 0.0, 1.0); }`;

const FRAG = `
precision mediump float;
uniform vec2 u_res;
uniform float u_t;

void main() {
  vec2 uv = gl_FragCoord.xy / u_res;
  vec2 p = vec2(uv.x * u_res.x / u_res.y, uv.y);
  float t = u_t * 0.3;

  // base sweep: brand blue to deep blue
  vec3 blue = vec3(0.133, 0.208, 0.839);
  vec3 deep = vec3(0.039, 0.067, 0.333);
  vec3 col = mix(blue, deep, clamp(uv.x * 0.55 + (1.0 - uv.y) * 0.5, 0.0, 1.0));

  // a gently waving field of lines
  float warp = sin(p.x * 2.2 + t * 2.0) * 0.17 + sin(p.x * 5.0 - t * 1.3 + p.y * 2.0) * 0.055;
  float v = (p.y + warp) * 15.0;
  float d = abs(fract(v) - 0.5);
  float line = smoothstep(0.455, 0.5, d);

  // a soft travelling glow decides where the lines show; a hint of cheese yellow rides the brightest part
  float glow = 0.5 + 0.5 * sin(p.x * 1.4 - t * 2.4 + (p.y + warp) * 3.0);
  glow = smoothstep(0.15, 1.0, glow);
  vec3 lineCol = mix(vec3(0.62, 0.71, 1.0), vec3(1.0, 0.77, 0.24), smoothstep(0.82, 1.0, glow) * 0.55);
  col += line * glow * 0.34 * lineCol;

  gl_FragColor = vec4(col, 1.0);
}
`;

function compile(gl: WebGLRenderingContext, type: number, src: string): WebGLShader | null {
  const sh = gl.createShader(type);
  if (!sh) return null;
  gl.shaderSource(sh, src);
  gl.compileShader(sh);
  return gl.getShaderParameter(sh, gl.COMPILE_STATUS) ? sh : null;
}

export const LinesGradientShader: React.FC<{ className?: string }> = ({ className }) => {
  const ref = useRef<HTMLCanvasElement>(null);

  useEffect(() => {
    const canvas = ref.current;
    if (!canvas) return;
    const gl = canvas.getContext("webgl", { antialias: false, alpha: false, powerPreference: "low-power" });
    if (!gl) return; // the parent's CSS gradient shows instead

    // if anything fails from here on, hide the canvas so the parent's CSS gradient shows instead of a blank layer
    const hide = () => {
      canvas.style.display = "none";
    };
    const vs = compile(gl, gl.VERTEX_SHADER, VERT);
    const fs = compile(gl, gl.FRAGMENT_SHADER, FRAG);
    const prog = gl.createProgram();
    if (!vs || !fs || !prog) return hide();
    gl.attachShader(prog, vs);
    gl.attachShader(prog, fs);
    gl.linkProgram(prog);
    if (!gl.getProgramParameter(prog, gl.LINK_STATUS)) return hide();
    gl.useProgram(prog);

    // one big triangle that covers the whole canvas
    const buf = gl.createBuffer();
    gl.bindBuffer(gl.ARRAY_BUFFER, buf);
    gl.bufferData(gl.ARRAY_BUFFER, new Float32Array([-1, -1, 3, -1, -1, 3]), gl.STATIC_DRAW);
    const loc = gl.getAttribLocation(prog, "p");
    gl.enableVertexAttribArray(loc);
    gl.vertexAttribPointer(loc, 2, gl.FLOAT, false, 0, 0);
    const uRes = gl.getUniformLocation(prog, "u_res");
    const uT = gl.getUniformLocation(prog, "u_t");

    const reduce = window.matchMedia("(prefers-reduced-motion: reduce)").matches;
    const start = performance.now();
    let raf = 0;
    let onScreen = true;

    const resize = () => {
      const dpr = Math.min(window.devicePixelRatio || 1, 1.5) * (window.innerWidth < 768 ? 0.75 : 1);
      const w = Math.max(1, Math.round(canvas.clientWidth * dpr));
      const h = Math.max(1, Math.round(canvas.clientHeight * dpr));
      if (canvas.width !== w || canvas.height !== h) {
        canvas.width = w;
        canvas.height = h;
      }
      gl.viewport(0, 0, w, h);
    };
    const draw = (now: number) => {
      gl.uniform2f(uRes, canvas.width, canvas.height);
      gl.uniform1f(uT, reduce ? 7 : (now - start) / 1000);
      gl.drawArrays(gl.TRIANGLES, 0, 3);
    };
    const loop = (now: number) => {
      draw(now);
      raf = requestAnimationFrame(loop);
    };
    const play = () => {
      if (!reduce && onScreen && !document.hidden && !raf) raf = requestAnimationFrame(loop);
    };
    const pause = () => {
      cancelAnimationFrame(raf);
      raf = 0;
    };

    const ro = new ResizeObserver(() => {
      resize();
      draw(performance.now());
    });
    ro.observe(canvas);
    const io = new IntersectionObserver(([e]) => {
      onScreen = e.isIntersecting;
      if (onScreen) play();
      else pause();
    });
    io.observe(canvas);
    const onVisibility = () => (document.hidden ? pause() : play());
    document.addEventListener("visibilitychange", onVisibility);
    const onLost = (e: Event) => {
      e.preventDefault();
      pause();
      hide();
    };
    canvas.addEventListener("webglcontextlost", onLost);

    resize();
    draw(performance.now());
    play();

    return () => {
      pause();
      ro.disconnect();
      io.disconnect();
      document.removeEventListener("visibilitychange", onVisibility);
      canvas.removeEventListener("webglcontextlost", onLost);
      gl.getExtension("WEBGL_lose_context")?.loseContext();
    };
  }, []);

  return <canvas ref={ref} aria-hidden className={className} />;
};
