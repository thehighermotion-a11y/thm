'use client';
import React, { useEffect, useRef } from 'react';

interface ColorRGB { r: number; g: number; b: number; }

interface SplashCursorProps {
  SIM_RESOLUTION?: number;
  DYE_RESOLUTION?: number;
  DENSITY_DISSIPATION?: number;
  VELOCITY_DISSIPATION?: number;
  PRESSURE?: number;
  PRESSURE_ITERATIONS?: number;
  CURL?: number;
  SPLAT_RADIUS?: number;
  SPLAT_FORCE?: number;
  SHADING?: boolean;
}

// ── THM brand palette — muted so trail is translucent, not an opaque blob ────
function brandColor(): ColorRGB {
  const palette: ColorRGB[] = [
    { r: 0.48, g: 0.06, b: 0.02 },   // muted neon red
    { r: 0.40, g: 0.03, b: 0.01 },   // muted strong red
    { r: 0.32, g: 0.02, b: 0.01 },   // muted crimson
    { r: 0.24, g: 0.01, b: 0.00 },   // deep red, very subtle
    { r: 0.18, g: 0.00, b: 0.00 },   // near-black crimson
    { r: 0.55, g: 0.08, b: 0.02 },   // muted hot red
  ];
  const b = palette[Math.floor(Math.random() * palette.length)];
  return {
    r: Math.min(0.60, b.r + (Math.random() * 0.04 - 0.02)),
    g: Math.min(0.10, b.g + Math.random() * 0.02),
    b: Math.min(0.03, b.b + Math.random() * 0.01),
  };
}

export default function SplashCursor({
  SIM_RESOLUTION       = 128,
  DYE_RESOLUTION       = 1024,
  DENSITY_DISSIPATION  = 5.5,   // higher = fades faster
  VELOCITY_DISSIPATION = 3.0,   // higher = trails shorter
  PRESSURE             = 0.1,
  PRESSURE_ITERATIONS  = 20,
  CURL         = 3,
  SPLAT_RADIUS = 0.08,   // was 0.18 — much tighter splat
  SPLAT_FORCE  = 2800,   // was 4000 — gentler push
  SHADING      = true,
}: SplashCursorProps) {
  const canvasRef = useRef<HTMLCanvasElement>(null);
  const dotRef    = useRef<HTMLDivElement>(null);
  const mouseRef  = useRef({ x: -200, y: -200 });
  const shownRef  = useRef(false);

  // ── Precision dot — tracks cursor everywhere including above the navbar ───
  useEffect(() => {
    let raf = 0;
    const dot = dotRef.current;
    if (!dot) return;

    const show = (e: MouseEvent) => {
      mouseRef.current = { x: e.clientX, y: e.clientY };
      if (!shownRef.current) { shownRef.current = true; dot.style.visibility = 'visible'; }
    };
    const hide = () => { shownRef.current = false; dot.style.visibility = 'hidden'; };

    const tick = () => {
      dot.style.transform = `translate(${mouseRef.current.x}px,${mouseRef.current.y}px)`;
      raf = requestAnimationFrame(tick);
    };
    raf = requestAnimationFrame(tick);

    window.addEventListener('mousemove', show, { passive: true });
    document.addEventListener('mouseleave', hide);
    return () => {
      cancelAnimationFrame(raf);
      window.removeEventListener('mousemove', show);
      document.removeEventListener('mouseleave', hide);
    };
  }, []);

  // ── WebGL fluid sim ───────────────────────────────────────────────────────
  useEffect(() => {
    const canvas = canvasRef.current;
    if (!canvas) return;

    const ctxOpts = { alpha: true, depth: false, stencil: false, antialias: false, preserveDrawingBuffer: false };
    const gl = (canvas.getContext('webgl2', ctxOpts) ||
                canvas.getContext('webgl',  ctxOpts) ||
                canvas.getContext('experimental-webgl', ctxOpts)) as WebGLRenderingContext | null;
    if (!gl) return;

    const isGL2 = typeof WebGL2RenderingContext !== 'undefined' && gl instanceof WebGL2RenderingContext;

    // Extensions
    let halfFloatExt: any = null;
    let linearFloat = false;
    if (isGL2) {
      gl.getExtension('EXT_color_buffer_float');
      linearFloat = !!gl.getExtension('OES_texture_float_linear');
    } else {
      halfFloatExt = gl.getExtension('OES_texture_half_float');
      linearFloat  = !!gl.getExtension('OES_texture_half_float_linear');
    }
    const HALF_FLOAT_TYPE = isGL2
      ? (gl as any).HALF_FLOAT
      : (halfFloatExt ? halfFloatExt.HALF_FLOAT_OES : gl.UNSIGNED_BYTE);

    // Format probing
    function probeFBO(internalFormat: number, format: number) {
      const t = gl!.createTexture()!;
      gl!.bindTexture(gl!.TEXTURE_2D, t);
      gl!.texParameteri(gl!.TEXTURE_2D, gl!.TEXTURE_MIN_FILTER, gl!.NEAREST);
      gl!.texParameteri(gl!.TEXTURE_2D, gl!.TEXTURE_MAG_FILTER, gl!.NEAREST);
      gl!.texParameteri(gl!.TEXTURE_2D, gl!.TEXTURE_WRAP_S, gl!.CLAMP_TO_EDGE);
      gl!.texParameteri(gl!.TEXTURE_2D, gl!.TEXTURE_WRAP_T, gl!.CLAMP_TO_EDGE);
      gl!.texImage2D(gl!.TEXTURE_2D, 0, internalFormat, 4, 4, 0, format, HALF_FLOAT_TYPE, null);
      const fb = gl!.createFramebuffer()!;
      gl!.bindFramebuffer(gl!.FRAMEBUFFER, fb);
      gl!.framebufferTexture2D(gl!.FRAMEBUFFER, gl!.COLOR_ATTACHMENT0, gl!.TEXTURE_2D, t, 0);
      const ok = gl!.checkFramebufferStatus(gl!.FRAMEBUFFER) === gl!.FRAMEBUFFER_COMPLETE;
      gl!.bindFramebuffer(gl!.FRAMEBUFFER, null);
      gl!.deleteFramebuffer(fb);
      gl!.deleteTexture(t);
      return ok;
    }

    let fmtRGBA: { i: number; f: number };
    let fmtRG:   { i: number; f: number };
    let fmtR:    { i: number; f: number };

    if (isGL2) {
      const g2 = gl as any;
      fmtRGBA = probeFBO(g2.RGBA16F, gl.RGBA) ? { i: g2.RGBA16F, f: gl.RGBA } : { i: gl.RGBA, f: gl.RGBA };
      fmtRG   = probeFBO(g2.RG16F,   g2.RG)   ? { i: g2.RG16F,   f: g2.RG   } : fmtRGBA;
      fmtR    = probeFBO(g2.R16F,    g2.RED)  ? { i: g2.R16F,    f: g2.RED  } : fmtRGBA;
    } else {
      fmtRGBA = { i: gl.RGBA, f: gl.RGBA };
      fmtRG   = fmtRGBA;
      fmtR    = fmtRGBA;
      linearFloat = false;
    }
    const FILTER = linearFloat ? gl.LINEAR : gl.NEAREST;

    // ─── Shaders ─────────────────────────────────────────────────────────────
    // CRITICAL: All shaders use actual newlines (template literals), NOT \n inside
    // single-line strings. The DISPLAY shader uses a uniform bool instead of
    // #ifdef to avoid GLSL preprocessor issues with minified single-line code.

    const VS = `
      precision highp float;
      attribute vec2 aPos;
      varying vec2 vUv, vL, vR, vT, vB;
      uniform vec2 texel;
      void main() {
        vUv = aPos * 0.5 + 0.5;
        vL  = vUv - vec2(texel.x, 0.0);
        vR  = vUv + vec2(texel.x, 0.0);
        vT  = vUv + vec2(0.0, texel.y);
        vB  = vUv - vec2(0.0, texel.y);
        gl_Position = vec4(aPos, 0.0, 1.0);
      }
    `;

    const COPY_FS = `
      precision mediump float;
      uniform sampler2D uT;
      varying vec2 vUv;
      void main() { gl_FragColor = texture2D(uT, vUv); }
    `;

    const CLEAR_FS = `
      precision mediump float;
      uniform sampler2D uT;
      uniform float val;
      varying vec2 vUv;
      void main() { gl_FragColor = val * texture2D(uT, vUv); }
    `;

    // KEY FIX: use uniform bool uShading instead of #ifdef SHADING
    // #ifdef in a minified/single-line shader is unreliable — the preprocessor
    // needs real newlines which JS string \n does not guarantee in GLSL.
    const DISPLAY_FS = `
      precision highp float;
      uniform sampler2D uT;
      uniform vec2 texel;
      uniform bool uShading;
      varying vec2 vUv, vL, vR, vT, vB;
      void main() {
        vec3 c = texture2D(uT, vUv).rgb;
        if (uShading) {
          vec3 lc = texture2D(uT, vL).rgb;
          vec3 rc = texture2D(uT, vR).rgb;
          vec3 tc = texture2D(uT, vT).rgb;
          vec3 bc = texture2D(uT, vB).rgb;
          float dx = length(rc) - length(lc);
          float dy = length(tc) - length(bc);
          vec3 n = normalize(vec3(dx, dy, length(texel)));
          float shade = clamp(dot(n, vec3(0.0, 0.0, 1.0)) + 0.7, 0.7, 1.0);
          c *= shade;
        }
        float a = max(c.r, max(c.g, c.b));
        gl_FragColor = vec4(c, a);
      }
    `;

    const SPLAT_FS = `
      precision highp float;
      uniform sampler2D uT;
      uniform float aspect;
      uniform vec3 color;
      uniform vec2 point;
      uniform float radius;
      varying vec2 vUv;
      void main() {
        vec2 p = vUv - point;
        p.x *= aspect;
        vec3 splat = exp(-dot(p, p) / radius) * color;
        gl_FragColor = vec4(texture2D(uT, vUv).xyz + splat, 1.0);
      }
    `;

    const ADVECT_FS = `
      precision highp float;
      uniform sampler2D uVel, uSrc;
      uniform vec2 texel, dyeTexel;
      uniform float dt, diss;
      varying vec2 vUv;
      vec4 bilerp(sampler2D s, vec2 uv, vec2 ts) {
        vec2 st = uv / ts - 0.5;
        vec2 i = floor(st); vec2 f = fract(st);
        vec4 a = texture2D(s, (i + vec2(0.5, 0.5)) * ts);
        vec4 b = texture2D(s, (i + vec2(1.5, 0.5)) * ts);
        vec4 c = texture2D(s, (i + vec2(0.5, 1.5)) * ts);
        vec4 d = texture2D(s, (i + vec2(1.5, 1.5)) * ts);
        return mix(mix(a, b, f.x), mix(c, d, f.x), f.y);
      }
      void main() {
        vec2 coord = vUv - dt * bilerp(uVel, vUv, texel).xy * texel;
        gl_FragColor = bilerp(uSrc, coord, dyeTexel) / (1.0 + diss * dt);
      }
    `;

    const DIV_FS = `
      precision mediump float;
      uniform sampler2D uVel;
      varying vec2 vUv, vL, vR, vT, vB;
      void main() {
        float L = texture2D(uVel, vL).x;
        float R = texture2D(uVel, vR).x;
        float T = texture2D(uVel, vT).y;
        float B = texture2D(uVel, vB).y;
        vec2  C = texture2D(uVel, vUv).xy;
        if (vL.x < 0.0) L = -C.x;
        if (vR.x > 1.0) R = -C.x;
        if (vT.y > 1.0) T = -C.y;
        if (vB.y < 0.0) B = -C.y;
        gl_FragColor = vec4(0.5 * (R - L + T - B), 0.0, 0.0, 1.0);
      }
    `;

    const CURL_FS = `
      precision mediump float;
      uniform sampler2D uVel;
      varying vec2 vUv, vL, vR, vT, vB;
      void main() {
        float v = 0.5 * (
          texture2D(uVel, vR).y - texture2D(uVel, vL).y
          - texture2D(uVel, vT).x + texture2D(uVel, vB).x
        );
        gl_FragColor = vec4(v, 0.0, 0.0, 1.0);
      }
    `;

    const VORT_FS = `
      precision highp float;
      uniform sampler2D uVel, uCurl;
      uniform float curl, dt;
      varying vec2 vUv, vL, vR, vT, vB;
      void main() {
        float L = texture2D(uCurl, vL).x;
        float R = texture2D(uCurl, vR).x;
        float T = texture2D(uCurl, vT).x;
        float B = texture2D(uCurl, vB).x;
        float C = texture2D(uCurl, vUv).x;
        vec2 f = 0.5 * vec2(abs(T) - abs(B), abs(R) - abs(L));
        f /= length(f) + 1e-4;
        f *= curl * C;
        f.y *= -1.0;
        vec2 v = texture2D(uVel, vUv).xy + f * dt;
        gl_FragColor = vec4(clamp(v, -1000.0, 1000.0), 0.0, 1.0);
      }
    `;

    const PRESS_FS = `
      precision mediump float;
      uniform sampler2D uPress, uDiv;
      varying vec2 vUv, vL, vR, vT, vB;
      void main() {
        float L = texture2D(uPress, vL).x;
        float R = texture2D(uPress, vR).x;
        float T = texture2D(uPress, vT).x;
        float B = texture2D(uPress, vB).x;
        float d = texture2D(uDiv, vUv).x;
        gl_FragColor = vec4((L + R + B + T - d) * 0.25, 0.0, 0.0, 1.0);
      }
    `;

    const GRAD_FS = `
      precision mediump float;
      uniform sampler2D uPress, uVel;
      varying vec2 vUv, vL, vR, vT, vB;
      void main() {
        vec2 v = texture2D(uVel, vUv).xy;
        v -= vec2(
          texture2D(uPress, vR).x - texture2D(uPress, vL).x,
          texture2D(uPress, vT).x - texture2D(uPress, vB).x
        );
        gl_FragColor = vec4(v, 0.0, 1.0);
      }
    `;

    // ─── Compile helpers ──────────────────────────────────────────────────────
    function compileShader(type: number, src: string) {
      const s = gl!.createShader(type)!;
      gl!.shaderSource(s, src);
      gl!.compileShader(s);
      if (!gl!.getShaderParameter(s, gl!.COMPILE_STATUS)) {
        console.error('Shader error:', gl!.getShaderInfoLog(s));
      }
      return s;
    }
    function makeProgram(vsSrc: string, fsSrc: string) {
      const p = gl!.createProgram()!;
      gl!.attachShader(p, compileShader(gl!.VERTEX_SHADER,   vsSrc));
      gl!.attachShader(p, compileShader(gl!.FRAGMENT_SHADER, fsSrc));
      gl!.linkProgram(p);
      if (!gl!.getProgramParameter(p, gl!.LINK_STATUS)) {
        console.error('Program link error:', gl!.getProgramInfoLog(p));
      }
      // Collect all uniforms
      const u: Record<string, WebGLUniformLocation | null> = {};
      const n = gl!.getProgramParameter(p, gl!.ACTIVE_UNIFORMS);
      for (let i = 0; i < n; i++) {
        const info = gl!.getActiveUniform(p, i);
        if (info) u[info.name] = gl!.getUniformLocation(p, info.name);
      }
      return {
        p, u,
        use() { gl!.useProgram(p); },
      };
    }

    const copyP    = makeProgram(VS, COPY_FS);
    const clearP   = makeProgram(VS, CLEAR_FS);
    const displayP = makeProgram(VS, DISPLAY_FS);
    const splatP   = makeProgram(VS, SPLAT_FS);
    const advectP  = makeProgram(VS, ADVECT_FS);
    const divP     = makeProgram(VS, DIV_FS);
    const curlP    = makeProgram(VS, CURL_FS);
    const vortP    = makeProgram(VS, VORT_FS);
    const pressP   = makeProgram(VS, PRESS_FS);
    const gradP    = makeProgram(VS, GRAD_FS);

    // ─── Quad geometry ────────────────────────────────────────────────────────
    const quadVerts = new Float32Array([-1, -1,  -1, 1,  1, 1,  1, -1]);
    const quadIdx   = new Uint16Array([0, 1, 2,  0, 2, 3]);
    const vbo = gl.createBuffer()!;
    gl.bindBuffer(gl.ARRAY_BUFFER, vbo);
    gl.bufferData(gl.ARRAY_BUFFER, quadVerts, gl.STATIC_DRAW);
    const ibo = gl.createBuffer()!;
    gl.bindBuffer(gl.ELEMENT_ARRAY_BUFFER, ibo);
    gl.bufferData(gl.ELEMENT_ARRAY_BUFFER, quadIdx, gl.STATIC_DRAW);
    gl.vertexAttribPointer(0, 2, gl.FLOAT, false, 0, 0);
    gl.enableVertexAttribArray(0);

    // ─── FBO helpers ──────────────────────────────────────────────────────────
    function blit(target: any, doClear = false) {
      if (target) {
        gl!.bindFramebuffer(gl!.FRAMEBUFFER, target.fbo);
        gl!.viewport(0, 0, target.w, target.h);
      } else {
        gl!.bindFramebuffer(gl!.FRAMEBUFFER, null);
        gl!.viewport(0, 0, gl!.drawingBufferWidth, gl!.drawingBufferHeight);
      }
      if (doClear) { gl!.clearColor(0, 0, 0, 1); gl!.clear(gl!.COLOR_BUFFER_BIT); }
      gl!.drawElements(gl!.TRIANGLES, 6, gl!.UNSIGNED_SHORT, 0);
    }

    function makeFBO(w: number, h: number, iF: number, f: number, filter: number) {
      gl!.activeTexture(gl!.TEXTURE0);
      const tex = gl!.createTexture()!;
      gl!.bindTexture(gl!.TEXTURE_2D, tex);
      gl!.texParameteri(gl!.TEXTURE_2D, gl!.TEXTURE_MIN_FILTER, filter);
      gl!.texParameteri(gl!.TEXTURE_2D, gl!.TEXTURE_MAG_FILTER, filter);
      gl!.texParameteri(gl!.TEXTURE_2D, gl!.TEXTURE_WRAP_S, gl!.CLAMP_TO_EDGE);
      gl!.texParameteri(gl!.TEXTURE_2D, gl!.TEXTURE_WRAP_T, gl!.CLAMP_TO_EDGE);
      gl!.texImage2D(gl!.TEXTURE_2D, 0, iF, w, h, 0, f, HALF_FLOAT_TYPE, null);
      const fbo = gl!.createFramebuffer()!;
      gl!.bindFramebuffer(gl!.FRAMEBUFFER, fbo);
      gl!.framebufferTexture2D(gl!.FRAMEBUFFER, gl!.COLOR_ATTACHMENT0, gl!.TEXTURE_2D, tex, 0);
      gl!.viewport(0, 0, w, h);
      gl!.clear(gl!.COLOR_BUFFER_BIT);
      const sx = 1 / w, sy = 1 / h;
      return {
        tex, fbo, w, h, sx, sy,
        bind(id: number) {
          gl!.activeTexture(gl!.TEXTURE0 + id);
          gl!.bindTexture(gl!.TEXTURE_2D, tex);
          return id;
        },
      };
    }

    function makeDoubleFBO(w: number, h: number, iF: number, f: number, filter: number) {
      let a = makeFBO(w, h, iF, f, filter);
      let b = makeFBO(w, h, iF, f, filter);
      return {
        w, h, sx: a.sx, sy: a.sy,
        read:  a,
        write: b,
        swap() { [this.read, this.write] = [this.write, this.read]; },
      };
    }

    function getRes(res: number) {
      const W = gl!.drawingBufferWidth, H = gl!.drawingBufferHeight;
      const ar = Math.max(W, H) / Math.min(W, H);
      const lo = Math.round(res), hi = Math.round(res * ar);
      return W > H ? { w: hi, h: lo } : { w: lo, h: hi };
    }
    function dpr(v: number) { return Math.floor(v * (window.devicePixelRatio || 1)); }

    // Initial canvas size
    canvas.width  = dpr(canvas.clientWidth)  || 1;
    canvas.height = dpr(canvas.clientHeight) || 1;

    const sR = getRes(SIM_RESOLUTION);
    const dR = getRes(linearFloat ? DYE_RESOLUTION : 256);

    gl.disable(gl.BLEND);
    let dyeFBO  = makeDoubleFBO(dR.w, dR.h, fmtRGBA.i, fmtRGBA.f, FILTER);
    let velFBO  = makeDoubleFBO(sR.w, sR.h, fmtRG.i,   fmtRG.f,   FILTER);
    let divFBO  = makeFBO(sR.w, sR.h, fmtR.i, fmtR.f, gl.NEAREST);
    let curlFBO = makeFBO(sR.w, sR.h, fmtR.i, fmtR.f, gl.NEAREST);
    let prsFBO  = makeDoubleFBO(sR.w, sR.h, fmtR.i, fmtR.f, gl.NEAREST);

    // ─── Simulation step ──────────────────────────────────────────────────────
    function simStep(dt: number) {
      gl!.disable(gl!.BLEND);

      curlP.use();
      gl!.uniform2f(curlP.u['texel']!, velFBO.sx, velFBO.sy);
      gl!.uniform1i(curlP.u['uVel']!, velFBO.read.bind(0));
      blit(curlFBO);

      vortP.use();
      gl!.uniform2f(vortP.u['texel']!, velFBO.sx, velFBO.sy);
      gl!.uniform1i(vortP.u['uVel']!,  velFBO.read.bind(0));
      gl!.uniform1i(vortP.u['uCurl']!, curlFBO.bind(1));
      gl!.uniform1f(vortP.u['curl']!,  CURL);
      gl!.uniform1f(vortP.u['dt']!,    dt);
      blit(velFBO.write); velFBO.swap();

      divP.use();
      gl!.uniform2f(divP.u['texel']!, velFBO.sx, velFBO.sy);
      gl!.uniform1i(divP.u['uVel']!,  velFBO.read.bind(0));
      blit(divFBO);

      clearP.use();
      gl!.uniform1i(clearP.u['uT']!,  prsFBO.read.bind(0));
      gl!.uniform1f(clearP.u['val']!, PRESSURE);
      blit(prsFBO.write); prsFBO.swap();

      pressP.use();
      gl!.uniform2f(pressP.u['texel']!, velFBO.sx, velFBO.sy);
      gl!.uniform1i(pressP.u['uDiv']!,  divFBO.bind(0));
      for (let i = 0; i < PRESSURE_ITERATIONS; i++) {
        gl!.uniform1i(pressP.u['uPress']!, prsFBO.read.bind(1));
        blit(prsFBO.write); prsFBO.swap();
      }

      gradP.use();
      gl!.uniform2f(gradP.u['texel']!,  velFBO.sx, velFBO.sy);
      gl!.uniform1i(gradP.u['uPress']!, prsFBO.read.bind(0));
      gl!.uniform1i(gradP.u['uVel']!,   velFBO.read.bind(1));
      blit(velFBO.write); velFBO.swap();

      advectP.use();
      gl!.uniform2f(advectP.u['texel']!,    velFBO.sx, velFBO.sy);
      gl!.uniform2f(advectP.u['dyeTexel']!, velFBO.sx, velFBO.sy);
      gl!.uniform1i(advectP.u['uVel']!, velFBO.read.bind(0));
      gl!.uniform1i(advectP.u['uSrc']!, velFBO.read.bind(0));
      gl!.uniform1f(advectP.u['dt']!,   dt);
      gl!.uniform1f(advectP.u['diss']!, VELOCITY_DISSIPATION);
      blit(velFBO.write); velFBO.swap();

      gl!.uniform2f(advectP.u['dyeTexel']!, dyeFBO.sx, dyeFBO.sy);
      gl!.uniform1i(advectP.u['uVel']!, velFBO.read.bind(0));
      gl!.uniform1i(advectP.u['uSrc']!, dyeFBO.read.bind(1));
      gl!.uniform1f(advectP.u['diss']!, DENSITY_DISSIPATION);
      blit(dyeFBO.write); dyeFBO.swap();
    }

    // ─── Splat ────────────────────────────────────────────────────────────────
    function splat(x: number, y: number, dx: number, dy: number, c: ColorRGB) {
      const aspect = canvas!.width / canvas!.height;
      splatP.use();
      gl!.uniform1f(splatP.u['aspect']!, aspect);
      gl!.uniform2f(splatP.u['point']!,  x, y);
      let r = SPLAT_RADIUS / 100;
      if (aspect > 1) r *= aspect;
      gl!.uniform1f(splatP.u['radius']!, r);

      // Velocity splat
      gl!.uniform1i(splatP.u['uT']!,     velFBO.read.bind(0));
      gl!.uniform3f(splatP.u['color']!,  dx, dy, 0);
      blit(velFBO.write); velFBO.swap();

      // Dye splat — brand colors only
      gl!.uniform1i(splatP.u['uT']!,    dyeFBO.read.bind(0));
      gl!.uniform3f(splatP.u['color']!, c.r, c.g, c.b);
      blit(dyeFBO.write); dyeFBO.swap();
    }

    // ─── Render ───────────────────────────────────────────────────────────────
    function render() {
      gl!.blendFunc(gl!.ONE, gl!.ONE_MINUS_SRC_ALPHA);
      gl!.enable(gl!.BLEND);
      displayP.use();
      gl!.uniform2f(displayP.u['texel']!,    1 / gl!.drawingBufferWidth, 1 / gl!.drawingBufferHeight);
      gl!.uniform1i(displayP.u['uT']!,       dyeFBO.read.bind(0));
      gl!.uniform1i(displayP.u['uShading']!, SHADING ? 1 : 0);
      blit(null, false);
    }

    // ─── Coordinate conversion ────────────────────────────────────────────────
    function toUV(clientX: number, clientY: number) {
      const r = canvas!.getBoundingClientRect();
      return {
        x: (clientX - r.left) / r.width,
        y: 1.0 - (clientY - r.top)  / r.height,
      };
    }

    // ─── RAF loop ─────────────────────────────────────────────────────────────
    const ptr = { x: 0.5, y: 0.5, dx: 0, dy: 0, moved: false, color: brandColor() };
    let last = performance.now(), loopId = 0, colorTimer = 0, started = false;

    function loop(now: number) {
      const dt = Math.min((now - last) / 1000, 1 / 60); last = now;

      // Resize canvas if needed
      const W = dpr(canvas!.clientWidth), H = dpr(canvas!.clientHeight);
      if (canvas!.width !== W || canvas!.height !== H) {
        canvas!.width = W || 1;
        canvas!.height = H || 1;
      }

      // Color cycling — only reds
      colorTimer += dt * 6;
      if (colorTimer >= 1) { colorTimer = 0; ptr.color = brandColor(); }

      if (ptr.moved) {
        ptr.moved = false;
        const ar = canvas!.width / canvas!.height;
        splat(ptr.x, ptr.y, ptr.dx * SPLAT_FORCE, -(ptr.dy * SPLAT_FORCE * (ar > 1 ? 1 / ar : 1)), ptr.color);
      }

      simStep(dt);
      render();
      loopId = requestAnimationFrame(loop);
    }

    // ─── Input handlers ───────────────────────────────────────────────────────
    const onMouseMove = (e: MouseEvent) => {
      const { x, y } = toUV(e.clientX, e.clientY);
      ptr.dx = x - ptr.x; ptr.dy = y - ptr.y;
      ptr.x = x; ptr.y = y;
      ptr.moved = Math.abs(ptr.dx) > 0 || Math.abs(ptr.dy) > 0;
      if (!started) { started = true; loopId = requestAnimationFrame(loop); }
    };

    const onMouseDown = (e: MouseEvent) => {
      const { x, y } = toUV(e.clientX, e.clientY);
      ptr.x = x; ptr.y = y;
      const c = brandColor();
      // Modest boost — visible pop without blinding white-out
      c.r = Math.min(0.85, c.r * 3.5);
      c.g = Math.min(0.12, c.g * 2.5);
      c.b = Math.min(0.04, c.b * 2.0);
      splat(x, y, (Math.random() - 0.5) * 400, (Math.random() - 0.5) * 400, c);
    };

    const onTouchStart = (e: TouchEvent) => {
      const t = e.targetTouches[0];
      const { x, y } = toUV(t.clientX, t.clientY);
      ptr.x = x; ptr.y = y; ptr.color = brandColor();
    };

    const onTouchMove = (e: TouchEvent) => {
      // NO e.preventDefault() — that blocks native scroll on mobile
      const t = e.targetTouches[0];
      const { x, y } = toUV(t.clientX, t.clientY);
      ptr.dx = x - ptr.x; ptr.dy = y - ptr.y;
      ptr.x = x; ptr.y = y; ptr.moved = true;
      if (!started) { started = true; loopId = requestAnimationFrame(loop); }
    };

    window.addEventListener('mousemove',  onMouseMove, { passive: true });
    window.addEventListener('mousedown',  onMouseDown);
    window.addEventListener('touchstart', onTouchStart, { passive: true });
    window.addEventListener('touchmove',  onTouchMove,  { passive: true });

    return () => {
      cancelAnimationFrame(loopId);
      window.removeEventListener('mousemove',  onMouseMove);
      window.removeEventListener('mousedown',  onMouseDown);
      window.removeEventListener('touchstart', onTouchStart);
      window.removeEventListener('touchmove',  onTouchMove);
    };
  }, []);

  return (
    <>
      {/* Canvas — z:1, behind all UI */}
      <div style={{ position: 'fixed', inset: 0, zIndex: 1, pointerEvents: 'none' }}>
        <canvas ref={canvasRef} style={{ display: 'block', width: '100%', height: '100%' }} />
      </div>

      {/*
        Precision cursor dot — z:9999, above navbar and everything.
        Uses visibility (instant toggle, no CSS transition gap).
        14px ring + inner fill via box-shadow reads on any background.
      */}
      <div
        ref={dotRef}
        style={{
          position:     'fixed',
          top:          -7,
          left:         -7,
          width:        14,
          height:       14,
          borderRadius: '50%',
          pointerEvents:'none',
          zIndex:       9999,
          visibility:   'hidden',
          willChange:   'transform',
          border:       '1.5px solid rgba(242,31,12,0.85)',
          boxShadow:    'inset 0 0 0 3px #F21F0C, 0 0 8px 2px rgba(242,31,12,0.45)',
          background:   'transparent',
          boxSizing:    'border-box',
        }}
      />
    </>
  );
}