// The lens in front of the film. The pictures are path traced; this adds what has to happen live, on the visitor's own screen:
// depth when the pointer moves, sunbeams and dust that know what they are behind, focus, a moving glint on the gold, sharpening and grain.
const QUAD = `#version 300 es
void main(){ vec2 p = vec2((gl_VertexID << 1) & 2, gl_VertexID & 2); gl_Position = vec4(p * 2.0 - 1.0, 0.0, 1.0); }`
const COMMON = `#version 300 es
precision highp float; precision highp int;
uniform sampler2D uA, uB, uNearA, uNearB; uniform vec2 uSize, uFilm, uAim; uniform float uPart, uTime, uBlur, uDim, uAir, uMean, uGlint;
float sat(float x){ return clamp(x, 0.0, 1.0); }
float ign(vec2 px){ return fract(52.9829189 * fract(dot(px, vec2(0.06711056, 0.00583715)))); }
vec2 cover(vec2 uv){ float s = uSize.x / uSize.y, f = uFilm.x / uFilm.y; uv -= 0.5; if (s > f) uv.y *= f / s; else uv.x *= s / f; return uv + 0.5; }   // object-fit: cover
float nearAt(vec2 f){ float a = textureLod(uNearA, f, 0.0).r, b = textureLod(uNearB, f, 0.0).r; float n = mix(a, b, uPart); return n * n; }                  // 2 / distance
vec2 shift(float n){ return uAim * vec2(0.0085, 0.0068) * clamp((n - uMean) / uMean, -0.7, 1.0); }
// Shafts of light, placed by hand. They come from the window behind the box, top right, where the film's own key light is.
float shafts(vec2 q){ float u = dot(q, normalize(vec2(0.80, -0.60))) , along = dot(q, normalize(vec2(0.60, 0.80))), t = uTime * 0.05, s = 0.0;
  s += exp(-pow((u - 0.34 - 0.02 * sin(t)) / 0.085, 2.0)) * 0.9; s += exp(-pow((u - 0.60 + 0.02 * sin(t * 1.3 + 1.0)) / 0.05, 2.0)) * 0.55; s += exp(-pow((u - 0.80) / 0.12, 2.0)) * 0.6; s += exp(-pow((u - 0.06 + 0.03 * sin(t * 0.8 + 2.0)) / 0.045, 2.0)) * 0.35;
  return s * smoothstep(-0.95, 0.75, along); }
`
const FILM = COMMON + `
out vec4 o;
vec3 pic(vec2 f){ return mix(textureLod(uA, f, 0.0).rgb, textureLod(uB, f, 0.0).rgb, uPart); }
vec3 soft(vec2 f, float lod){ return textureLod(uA, f, lod).rgb; }
void main(){
  vec2 uv = gl_FragCoord.xy / uSize; uv.y = 1.0 - uv.y; vec2 f = cover(uv); f = (f - 0.5) * 0.985 + 0.5;
  float n = nearAt(f + shift(nearAt(f))); f += shift(n); n = nearAt(f); vec3 c;
  if (uBlur > 0.004) {      // out of focus: a golden-angle spiral, bright points weigh more, as they do through glass
    float reach = uBlur * 0.05, turn = ign(gl_FragCoord.xy) * 6.2831853, w = 0.0, lod = max(log2(reach * uFilm.y * 0.19) , 0.0); c = vec3(0.0);
    for (int k = 0; k < TAPS; k++) { float r = sqrt((float(k) + 0.5) / float(TAPS)) * reach, t = turn + float(k) * 2.3999632; vec3 s = soft(f + vec2(cos(t) * uFilm.y / uFilm.x, sin(t)) * r, lod); s *= s; float g = 0.12 + dot(s, vec3(0.5)); c += s * g; w += g; }
    c = sqrt(c / w); c = mix(pic(f), c, smoothstep(0.004, 0.08, uBlur));
  } else {                  // in focus: put back what enlarging takes away, never past what is already there
    vec2 p = 1.0 / uFilm; c = pic(f); vec3 a = pic(f + vec2(p.x, 0.0)), b = pic(f - vec2(p.x, 0.0)), d = pic(f + vec2(0.0, p.y)), e = pic(f - vec2(0.0, p.y)), lo = min(c, min(min(a, b), min(d, e))), hi = max(c, max(max(a, b), max(d, e)));
    c = clamp(c + (c * 4.0 - a - b - d - e) * 0.24, lo - 0.02, hi + 0.02);
  }
  vec2 q = (uv * 2.0 - 1.0) * vec2(uSize.x / uSize.y, -1.0);
  float gr = c.g / max(c.r, 1e-3), br = c.b / max(c.r, 1e-3), gold = smoothstep(0.50, 0.62, gr) * (1.0 - smoothstep(0.84, 0.92, gr)) * (1.0 - smoothstep(0.55, 0.75, br)) * smoothstep(0.35, 0.75, c.r);
  float band = dot(q, vec2(0.80, 0.60)) - uAim.x * 1.1 + 0.25 * sin(uTime * 0.23); c += c * vec3(0.55, 0.50, 0.40) * gold * exp(-band * band * 9.0) * uGlint;
  float beam = 2.0 / max(uMean, 1e-3), dist = 2.0 / max(n, 1e-3), behind = smoothstep(0.80, 1.25, dist / beam);       // light in the air in front of a thing is less than in front of the far wall
  vec3 air = vec3(1.0, 0.50, 0.26) * shafts(q) * (0.035 + 0.13 * behind) * uAir; c = 1.0 - (1.0 - c) * (1.0 - air);
  c *= uDim; float l = dot(c, vec3(0.2126, 0.7152, 0.0722)), t = fract(uTime * 7.31);
  c += (ign(gl_FragCoord.xy + t * 961.0) + ign(gl_FragCoord.xy * 1.31 + t * 577.0) - 1.0) * 0.020 * (0.30 + 2.8 * l * (1.0 - l));
  o = vec4(c, 1.0);
}`
const DUST_V = COMMON + `
uniform float uScroll; out float vLight; out float vEdge;
float h(float k){ return fract(sin(k * 127.1 + 3.7) * 43758.5453); }
void main(){
  float k = float(gl_VertexID), rel = mix(0.42, 1.5, h(k)), z = 2.0 / uMean * rel, t = uTime * (0.010 + 0.014 * h(k + 9.0));
  vec2 p = vec2(h(k + 1.0) + 0.02 * sin(uTime * 0.21 + k), fract(h(k + 2.0) + t + uScroll * 0.22 / rel)); p.x = fract(p.x + t * 0.6 * (h(k + 4.0) - 0.4)); p += uAim * vec2(0.012, -0.010) * (1.0 / rel - 1.0);
  vec2 s = p * 2.0 - 1.0; gl_Position = vec4(s, 0.0, 1.0); vec2 f = cover(vec2(p.x, 1.0 - p.y));
  float px = uSize.y * 0.0011 * (0.7 + 0.8 * h(k + 5.0)) / rel, blur = uSize.y * 0.0085 * abs(1.0 / rel - 1.0) * (0.35 + uBlur * 2.0), r = max(px + blur, 0.9);
  gl_PointSize = r * 2.0 + 1.0; vEdge = r; float hidden = smoothstep(0.92, 1.0, z * nearAt(f) * 0.5);        // behind the box is behind the box
  vLight = (1.0 - hidden) * min(px * px * 5.0 / (r * r), 1.0) * (0.05 + 0.75 * shafts(s * vec2(uSize.x / uSize.y, 1.0))) * uAir * (0.7 + 0.3 * sin(uTime * 1.3 + k * 2.0)) * smoothstep(0.0, 0.08, p.y) * smoothstep(1.0, 0.92, p.y);
}`
const DUST_F = COMMON + `
in float vLight; in float vEdge; out vec4 o;
void main(){ float d = length(gl_PointCoord - 0.5) * (vEdge * 2.0 + 1.0); o = vec4(vec3(1.0, 0.74, 0.44) * vLight * pow(sat(1.0 - d / (vEdge + 0.5)), 1.4) * 1.5, 0.0); }`

/** Pixels, blur taps and dust for a good graphics card, a middling one and a phone. It steps down when frames run late. */
const TIERS = [{ pixels: 3.3e6, dust: 170 }, { pixels: 2.1e6, dust: 110 }, { pixels: .95e6, dust: 60 }], TAPS = 32

/** Null where there is no graphics chip to run it on: the page then shows the plain film. `?lens` in the address forces it, for testing. */
export function lens(canvas, { calm, touch }) {
  const gl = canvas.getContext('webgl2', { alpha: false, antialias: false, depth: false, stencil: false, powerPreference: 'high-performance', failIfMajorPerformanceCaveat: !location.search.includes('lens') }); if (!gl) return null
  if (!location.search.includes('lens') && /swiftshader|llvmpipe|software|basic render/i.test(gl.getParameter(gl.getExtension('WEBGL_debug_renderer_info')?.UNMASKED_RENDERER_WEBGL ?? gl.RENDERER))) { canvas.replaceWith(canvas.cloneNode()); return null }
  let tier = touch ? 1 : 0, film, dust, slots, late = 0, seen = 0, gone = false
  const program = (v, f) => { const p = gl.createProgram(); for (const [t, s] of [[gl.VERTEX_SHADER, v], [gl.FRAGMENT_SHADER, f]]) { const x = gl.createShader(t); gl.shaderSource(x, s); gl.compileShader(x); gl.attachShader(p, x) } gl.linkProgram(p); if (!gl.getProgramParameter(p, gl.LINK_STATUS)) throw Error(gl.getProgramInfoLog(p) || 'The lens did not compile')
    const u = {}; for (let i = gl.getProgramParameter(p, gl.ACTIVE_UNIFORMS) - 1; i >= 0; i--) { const n = gl.getActiveUniform(p, i).name; u[n] = gl.getUniformLocation(p, n) } return { p, u } }
  const texture = () => { const t = gl.createTexture(); gl.bindTexture(gl.TEXTURE_2D, t); for (const [k, v] of [[gl.TEXTURE_WRAP_S, gl.CLAMP_TO_EDGE], [gl.TEXTURE_WRAP_T, gl.CLAMP_TO_EDGE], [gl.TEXTURE_MAG_FILTER, gl.LINEAR], [gl.TEXTURE_MIN_FILTER, gl.LINEAR]]) gl.texParameteri(gl.TEXTURE_2D, k, v); return t }
  const build = () => { film = program(QUAD, FILM.replaceAll('TAPS', TAPS)); dust = program(DUST_V, DUST_F); slots = [0, 1].map(() => ({ key: null, mips: false, picture: texture(), near: texture(), mean: .15 })); gl.bindVertexArray(gl.createVertexArray()); gl.pixelStorei(gl.UNPACK_ALIGNMENT, 1) }
  try { build() } catch (e) { console.warn(e); return null }
  canvas.addEventListener('webglcontextlost', (e) => { e.preventDefault(); gone = true }); canvas.addEventListener('webglcontextrestored', () => { build(); gone = false })
  const put = (s, key, { picture, near, mean }) => { s.key = key; s.mean = mean; s.mips = false; for (const [t, m] of [[s.picture, picture], [s.near, near]]) { gl.bindTexture(gl.TEXTURE_2D, t); gl.texParameteri(gl.TEXTURE_2D, gl.TEXTURE_MIN_FILTER, gl.LINEAR); gl.texImage2D(gl.TEXTURE_2D, 0, gl.RGBA, gl.RGBA, gl.UNSIGNED_BYTE, m) } }
  const slot = (key, frame, keep) => { let s = slots.find((x) => x.key === key); if (!s) { s = slots.find((x) => x !== keep); put(s, key, frame) } return s }
  return {
    /** a, b: the two film frames around now, as [key, frame]. */
    draw(a, b, { part, time, aim, blur, dim, air, scroll, glint }) {
      if (gone) return
      const w = canvas.clientWidth, h = canvas.clientHeight, k = Math.min(devicePixelRatio, 2, Math.sqrt(TIERS[tier].pixels / (w * h))), W = Math.round(w * k), Hh = Math.round(h * k); if (canvas.width !== W || canvas.height !== Hh) { canvas.width = W; canvas.height = Hh }
      const sa = slot(a[0], a[1]), sb = b ? slot(b[0], b[1], sa) : sa, mean = sa.mean + (sb.mean - sa.mean) * part
      if (blur > .004 && !sa.mips) { gl.bindTexture(gl.TEXTURE_2D, sa.picture); gl.generateMipmap(gl.TEXTURE_2D); gl.texParameteri(gl.TEXTURE_2D, gl.TEXTURE_MIN_FILTER, gl.LINEAR_MIPMAP_LINEAR); sa.mips = true }
      ;[sa.picture, sb.picture, sa.near, sb.near].forEach((t, i) => { gl.activeTexture(gl.TEXTURE0 + i); gl.bindTexture(gl.TEXTURE_2D, t) }); gl.activeTexture(gl.TEXTURE0); gl.viewport(0, 0, W, Hh)
      for (const { p, u } of calm ? [film] : [film, dust]) {
        gl.useProgram(p); ['uA', 'uB', 'uNearA', 'uNearB'].forEach((n, i) => gl.uniform1i(u[n] ?? null, i)); gl.uniform2f(u.uSize ?? null, W, Hh); gl.uniform2f(u.uFilm ?? null, a[1].picture.width, a[1].picture.height); gl.uniform2f(u.uAim ?? null, aim[0], aim[1])
        for (const [n, v] of [['uPart', part], ['uTime', time], ['uBlur', blur], ['uDim', dim], ['uAir', air], ['uMean', mean], ['uScroll', scroll], ['uGlint', glint]]) if (u[n]) gl.uniform1f(u[n], v)
        if (p === film.p) { gl.disable(gl.BLEND); gl.drawArrays(gl.TRIANGLES, 0, 3) } else { gl.enable(gl.BLEND); gl.blendFunc(gl.ONE, gl.ONE); gl.drawArrays(gl.POINTS, 0, TIERS[tier].dust) }
      }
    },
    /** Tell it how long moving frames take. A second of late ones, and it asks less of the machine. */
    pace(ms) { seen++; if (ms > 24) late++; if (seen === 60) { if (late > 30 && tier < 2) tier++; seen = late = 0 } },
  }
}
