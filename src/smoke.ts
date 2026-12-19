/**
 * Cursor smoke for the hero: a small real-time fluid simulation (stable fluids on the GPU).
 *
 *   pointer -> splat (dye + velocity) -> advect -> curl + buoyancy -> pressure solve -> draw
 *
 * It only costs anything while there is smoke to see: the loop stops once the last puff has
 * faded, and is skipped entirely off screen, in hidden tabs, with reduced motion, or without
 * float render targets. The grid is also small (128 / 384 rows) because smoke is soft anyway.
 */

const SIM_ROWS = 128;
const DYE_ROWS = 384;
const PRESSURE_STEPS = 14;
const LIFETIME = 4600; // ms after the last splat until the loop stops
const CURL = 8;

type Target = { tex: WebGLTexture; fbo: WebGLFramebuffer; w: number; h: number };
type Pair = { read: Target; write: Target; swap: () => void };
type Program = { p: WebGLProgram; u: (name: string) => WebGLUniformLocation | null };

const VERT = `#version 300 es
in vec2 a; out vec2 uv;
void main(){ uv = a * .5 + .5; gl_Position = vec4(a, 0., 1.); }`;

const frag = (body: string) => `#version 300 es
precision highp float; precision highp sampler2D;
in vec2 uv; out vec4 o; uniform vec2 texel; uniform float dt;
${body}`;

const SHADERS = {
  // Paints along the segment the pointer travelled, so fast moves leave a continuous trail.
  splat: frag(`uniform sampler2D src; uniform vec2 from, to; uniform vec4 value; uniform float radius, aspect;
    void main(){ vec2 s = vec2(aspect, 1.), p = (uv - from) * s, d = (to - from) * s;
      float t = clamp(dot(p, d) / max(dot(d, d), 1e-6), 0., 1.); p -= d * t;
      o = texture(src, uv) + value * exp(-dot(p, p) / radius); }`),
  advect: frag(`uniform sampler2D vel, src; uniform float fade;
    void main(){ o = texture(src, uv - dt * texture(vel, uv).xy) / (1. + fade * dt); }`),
  curl: frag(`uniform sampler2D vel;
    void main(){ vec2 x = vec2(texel.x, 0.), y = vec2(0., texel.y);
      o = vec4(texture(vel, uv + x).y - texture(vel, uv - x).y - texture(vel, uv + y).x + texture(vel, uv - y).x, 0., 0., 1.); }`),
  // Vorticity confinement keeps the curls alive; buoyancy makes smoke rise.
  force: frag(`uniform sampler2D vel, curl, dye; uniform float strength, lift;
    void main(){ vec2 x = vec2(texel.x, 0.), y = vec2(0., texel.y); float c = texture(curl, uv).x;
      vec2 f = vec2(abs(texture(curl, uv + y).x) - abs(texture(curl, uv - y).x), abs(texture(curl, uv - x).x) - abs(texture(curl, uv + x).x));
      f = f / (length(f) + 1e-4) * strength * c;
      vec2 v = texture(vel, uv).xy + (f + vec2(0., lift * min(texture(dye, uv).a, 1.))) * dt;
      o = vec4(clamp(v, -3., 3.), 0., 1.); }`),
  divergence: frag(`uniform sampler2D vel;
    void main(){ vec2 x = vec2(texel.x, 0.), y = vec2(0., texel.y);
      o = vec4(.5 * (texture(vel, uv + x).x - texture(vel, uv - x).x + texture(vel, uv + y).y - texture(vel, uv - y).y), 0., 0., 1.); }`),
  pressure: frag(`uniform sampler2D prs, div;
    void main(){ vec2 x = vec2(texel.x, 0.), y = vec2(0., texel.y);
      o = vec4((texture(prs, uv + x).x + texture(prs, uv - x).x + texture(prs, uv + y).x + texture(prs, uv - y).x - texture(div, uv).x) * .25, 0., 0., 1.); }`),
  project: frag(`uniform sampler2D prs, vel;
    void main(){ vec2 x = vec2(texel.x, 0.), y = vec2(0., texel.y);
      o = vec4(texture(vel, uv).xy - vec2(texture(prs, uv + x).x - texture(prs, uv - x).x, texture(prs, uv + y).x - texture(prs, uv - y).x), 0., 1.); }`),
  // Density -> opacity (1 - e^-d): overlapping puffs thicken softly instead of clipping to flat grey.
  // Output is premultiplied, so empty areas are fully transparent and never dim the photo.
  // Drifting noise thins the dye unevenly, which turns smooth blobs into wisps.
  draw: frag(`uniform sampler2D dye; uniform float time, aspect;
    float hash(vec2 p){ p = fract(p * vec2(123.34, 456.21)); p += dot(p, p + 45.32); return fract(p.x * p.y); }
    float noise(vec2 p){ vec2 i = floor(p), f = fract(p); f = f * f * (3. - 2. * f);
      return mix(mix(hash(i), hash(i + vec2(1., 0.)), f.x), mix(hash(i + vec2(0., 1.)), hash(i + 1.), f.x), f.y); }
    float fbm(vec2 p){ float v = 0., w = .5; for (int i = 0; i < 5; i++) { v += w * noise(p); p = mat2(1.6, 1.2, -1.2, 1.6) * p; w *= .5; } return v; }
    void main(){ vec4 d = max(texture(dye, uv), 0.);
      vec2 p = vec2(uv.x * aspect, uv.y) * 4.5 - vec2(0., time * .12);
      float n = fbm(p + 1.6 * vec2(fbm(p + 3.1), fbm(p - 7.7) - time * .04));
      float w = .12 + .88 * smoothstep(.25, .72, n);
      float a = (1. - exp(-d.a * 2.4 * w)) * mix(1., w, .75) * .7; // keeps texture even where dye is dense
      o = vec4(d.rgb / max(d.a, 1e-4) * a, a); }`),
};

// Same two lights as the hero glow: warm on the left, cool on the right.
const WARM = [1.0, 0.66, 0.46];
const COOL = [0.5, 0.72, 1.0];

/** Starts the effect. `front` gets a copy of each frame so smoke can also drift across the portrait. */
export function initSmoke(hero: HTMLElement, back: HTMLCanvasElement, front: HTMLCanvasElement) {
  const noop = () => {};
  if (window.matchMedia('(prefers-reduced-motion: reduce)').matches) return noop;
  const gl = back.getContext('webgl2', { alpha: true, antialias: false, depth: false, stencil: false, powerPreference: 'low-power' });
  const copy = front.getContext('2d');
  if (!gl || !copy || !gl.getExtension('EXT_color_buffer_float') || !gl.getExtension('OES_texture_float_linear')) return noop;

  const compile = (type: number, source: string) => {
    const s = gl.createShader(type)!;
    gl.shaderSource(s, source);
    gl.compileShader(s);
    return s;
  };
  const vert = compile(gl.VERTEX_SHADER, VERT);
  const program = (source: string): Program => {
    const p = gl.createProgram()!;
    gl.attachShader(p, vert);
    gl.attachShader(p, compile(gl.FRAGMENT_SHADER, source));
    gl.bindAttribLocation(p, 0, 'a');
    gl.linkProgram(p);
    const cache = new Map<string, WebGLUniformLocation | null>();
    return {
      p,
      u: (name) => {
        if (!cache.has(name)) cache.set(name, gl.getUniformLocation(p, name));
        return cache.get(name)!;
      },
    };
  };
  const P = Object.fromEntries(Object.entries(SHADERS).map(([k, v]) => [k, program(v)])) as Record<keyof typeof SHADERS, Program>;
  if (Object.values(P).some(({ p }) => !gl.getProgramParameter(p, gl.LINK_STATUS))) return noop;

  const quad = gl.createBuffer();
  gl.bindBuffer(gl.ARRAY_BUFFER, quad);
  gl.bufferData(gl.ARRAY_BUFFER, new Float32Array([-1, -1, 3, -1, -1, 3]), gl.STATIC_DRAW);
  gl.enableVertexAttribArray(0);
  gl.vertexAttribPointer(0, 2, gl.FLOAT, false, 0, 0);

  const target = (w: number, h: number): Target => {
    const tex = gl.createTexture()!;
    gl.bindTexture(gl.TEXTURE_2D, tex);
    for (const [k, v] of [
      [gl.TEXTURE_MIN_FILTER, gl.LINEAR],
      [gl.TEXTURE_MAG_FILTER, gl.LINEAR],
      [gl.TEXTURE_WRAP_S, gl.CLAMP_TO_EDGE],
      [gl.TEXTURE_WRAP_T, gl.CLAMP_TO_EDGE],
    ])
      gl.texParameteri(gl.TEXTURE_2D, k, v);
    gl.texImage2D(gl.TEXTURE_2D, 0, gl.RGBA16F, w, h, 0, gl.RGBA, gl.HALF_FLOAT, null);
    const fbo = gl.createFramebuffer()!;
    gl.bindFramebuffer(gl.FRAMEBUFFER, fbo);
    gl.framebufferTexture2D(gl.FRAMEBUFFER, gl.COLOR_ATTACHMENT0, gl.TEXTURE_2D, tex, 0);
    return { tex, fbo, w, h };
  };
  const pair = (w: number, h: number): Pair => {
    const s: Pair = {
      read: target(w, h),
      write: target(w, h),
      swap: () => {
        [s.read, s.write] = [s.write, s.read];
      },
    };
    return s;
  };

  let vel: Pair, dye: Pair, prs: Pair, curl: Target, div: Target;
  let all: Target[] = [];
  let aspect = 1;

  const free = () => {
    all.forEach((t) => {
      gl.deleteTexture(t.tex);
      gl.deleteFramebuffer(t.fbo);
    });
    all = [];
  };
  const build = () => {
    const { width, height } = hero.getBoundingClientRect();
    if (!width || !height) return;
    aspect = width / height;
    free();
    const cols = (rows: number) => Math.max(32, Math.round(rows * aspect));
    vel = pair(cols(SIM_ROWS), SIM_ROWS);
    prs = pair(cols(SIM_ROWS), SIM_ROWS);
    dye = pair(cols(DYE_ROWS), DYE_ROWS);
    curl = target(cols(SIM_ROWS), SIM_ROWS);
    div = target(cols(SIM_ROWS), SIM_ROWS);
    all = [vel.read, vel.write, prs.read, prs.write, dye.read, dye.write, curl, div];
    for (const c of [back, front]) {
      c.width = cols(DYE_ROWS);
      c.height = DYE_ROWS;
    }
  };

  const use = (prog: Program, out: Target | null, textures: Record<string, Target>, floats: Record<string, number> = {}) => {
    gl.useProgram(prog.p);
    Object.entries(textures).forEach(([name, t], i) => {
      gl.activeTexture(gl.TEXTURE0 + i);
      gl.bindTexture(gl.TEXTURE_2D, t.tex);
      gl.uniform1i(prog.u(name), i);
    });
    gl.uniform2f(prog.u('texel'), 1 / vel.read.w, 1 / vel.read.h);
    for (const [k, v] of Object.entries(floats)) gl.uniform1f(prog.u(k), v);
    gl.bindFramebuffer(gl.FRAMEBUFFER, out ? out.fbo : null);
    gl.viewport(0, 0, out ? out.w : back.width, out ? out.h : back.height);
    gl.drawArrays(gl.TRIANGLES, 0, 3);
  };

  type Puff = { x0: number; y0: number; x1: number; y1: number; vx: number; vy: number; amount: number; radius: number };
  const splat = (s: Puff) => {
    const paint = (dst: Pair, value: number[], radius: number) => {
      gl.useProgram(P.splat.p);
      gl.uniform2f(P.splat.u('from'), s.x0, s.y0);
      gl.uniform2f(P.splat.u('to'), s.x1, s.y1);
      gl.uniform4f(P.splat.u('value'), value[0], value[1], value[2], value[3]);
      use(P.splat, dst.write, { src: dst.read }, { radius, aspect });
      dst.swap();
    };
    const m = Math.min(1, Math.max(0, s.x1 * 1.3 - 0.15));
    const tint = WARM.map((w, i) => (w + (COOL[i] - w) * m) * 0.75 + 0.25);
    paint(vel, [s.vx, s.vy, 0, 0], s.radius * 1.3);
    paint(dye, [...tint.map((c) => c * s.amount), s.amount], s.radius);
  };

  // ---------- loop ----------
  let raf = 0;
  let last = 0;
  let lastSplat = 0;
  let onScreen = true;
  let queue: Puff[] = [];

  const clear = () => {
    gl.clearColor(0, 0, 0, 0);
    for (const t of all) {
      gl.bindFramebuffer(gl.FRAMEBUFFER, t.fbo);
      gl.clear(gl.COLOR_BUFFER_BIT);
    }
    gl.bindFramebuffer(gl.FRAMEBUFFER, null);
    gl.clear(gl.COLOR_BUFFER_BIT);
    copy.clearRect(0, 0, front.width, front.height);
  };

  const frame = (now: number) => {
    const dt = Math.min((now - last) / 1000, 1 / 30) || 1 / 60;
    last = now;
    queue.forEach(splat);
    queue = [];

    use(P.curl, curl, { vel: vel.read });
    use(P.force, vel.write, { vel: vel.read, curl, dye: dye.read }, { dt, strength: CURL, lift: 0.16 });
    vel.swap();
    use(P.divergence, div, { vel: vel.read });
    for (let i = 0; i < PRESSURE_STEPS; i++) {
      use(P.pressure, prs.write, { prs: prs.read, div });
      prs.swap();
    }
    use(P.project, vel.write, { prs: prs.read, vel: vel.read });
    vel.swap();
    use(P.advect, vel.write, { vel: vel.read, src: vel.read }, { dt, fade: 0.9 });
    vel.swap();
    use(P.advect, dye.write, { vel: vel.read, src: dye.read }, { dt, fade: 0.85 });
    dye.swap();
    use(P.draw, null, { dye: dye.read }, { time: (now / 1000) % 1000, aspect });
    copy.clearRect(0, 0, front.width, front.height);
    copy.drawImage(back, 0, 0);

    if (now - lastSplat > LIFETIME || !onScreen || document.hidden) {
      clear();
      raf = 0;
      return;
    }
    raf = requestAnimationFrame(frame);
  };
  const add = (p: Puff) => {
    if (!all.length || !onScreen || document.hidden) return;
    queue.push(p);
    lastSplat = performance.now();
    if (!raf) {
      last = lastSplat;
      raf = requestAnimationFrame(frame);
    }
  };

  // ---------- input ----------
  let prev: { x: number; y: number; t: number } | null = null;
  const onMove = (e: PointerEvent) => {
    const r = hero.getBoundingClientRect();
    const x = (e.clientX - r.left) / r.width;
    const y = 1 - (e.clientY - r.top) / r.height;
    const t = performance.now();
    if (prev && t - prev.t < 120) {
      const dt = Math.max(t - prev.t, 8) / 1000;
      const limit = (v: number) => Math.max(-1.4, Math.min(1.4, v));
      const dist = Math.hypot((x - prev.x) * aspect, y - prev.y);
      if (dist > 0.0005)
        add({
          x0: prev.x, y0: prev.y, x1: x, y1: y,
          vx: limit(((x - prev.x) / dt) * 0.35), vy: limit(((y - prev.y) / dt) * 0.35),
          amount: Math.min(0.42, 0.1 + dist * 4), radius: 0.003,
        });
    }
    prev = { x, y, t };
  };
  const onLeave = () => {
    prev = null;
  };

  // Opening plume: two wisps rise from behind the shoulders so the effect is seen without hovering.
  const timers: number[] = [];
  for (let i = 0; i < 34; i++)
    timers.push(
      window.setTimeout(() => {
        const side = i % 2 ? 1 : -1;
        const box = hero.querySelector('.hero__figure')?.getBoundingClientRect();
        const r = hero.getBoundingClientRect();
        if (!box) return;
        const x = (box.left + box.width * (0.5 + side * 0.4) - r.left) / r.width + Math.sin(i * 1.7) * 0.012;
        const y = 1 - (box.top + box.height * 0.42 - r.top) / r.height;
        add({ x0: x, y0: y, x1: x, y1: y, vx: side * 0.05 + Math.sin(i * 0.9) * 0.08, vy: 0.3, amount: 0.3, radius: 0.0038 });
      }, i * 70),
    );

  const io = new IntersectionObserver(([e]) => {
    onScreen = e.isIntersecting;
  });
  let resizeTimer = 0;
  const ro = new ResizeObserver(() => {
    clearTimeout(resizeTimer);
    resizeTimer = window.setTimeout(build, 150);
  });
  build();
  io.observe(hero);
  ro.observe(hero);
  hero.addEventListener('pointermove', onMove, { passive: true });
  hero.addEventListener('pointerleave', onLeave);

  return () => {
    cancelAnimationFrame(raf);
    timers.forEach(clearTimeout);
    clearTimeout(resizeTimer);
    io.disconnect();
    ro.disconnect();
    hero.removeEventListener('pointermove', onMove);
    hero.removeEventListener('pointerleave', onLeave);
    free();
    Object.values(P).forEach(({ p }) => gl.deleteProgram(p));
    gl.deleteBuffer(quad);
  };
}
