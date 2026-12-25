// The lunchbox, live. Blender made the shapes; everything you see is lit and drawn here, in the browser.
// While something moves: one clean picture a frame. When it rests, more pictures are averaged with the lamp, the lens and
// the pixels nudged each time, so shadows go soft and edges clean. Then it stops, and costs nothing.
import * as THREE from './vendor/three.min.js'

const { sin, cos, exp, PI, min, max, sqrt, floor } = Math, clamp = (x, a = 0, b = 1) => min(b, max(a, x)), H = .62
const V = (x, y, z) => new THREE.Vector3(x, y, z)

/* ---------- one small noise picture feeds every surface ---------- */
function noisePicture(size = 256) {
  let s = 7; const r = () => (s = (s * 16807) % 2147483647) / 2147483647, d = new Uint8Array(size * size * 4)
  for (let c = 0; c < 4; c++) {
    const o = new Float32Array(size * size)
    for (let k = 0, n = 8, a = .5; k < 5; k++, n *= 2, a *= .55) {
      const g = Float32Array.from({ length: n * n }, r), q = (i, j) => g[(j % n) * n + i % n]
      for (let y = 0; y < size; y++) for (let x = 0; x < size; x++) { const X = x / size * n, Y = y / size * n, i = X | 0, j = Y | 0, u = X - i, v = Y - j, su = u * u * (3 - 2 * u), sv = v * v * (3 - 2 * v); o[y * size + x] += a * ((q(i, j) * (1 - su) + q(i + 1, j) * su) * (1 - sv) + (q(i, j + 1) * (1 - su) + q(i + 1, j + 1) * su) * sv - .5) }
    }
    for (let i = 0; i < o.length; i++) d[i * 4 + c] = clamp(127.5 + o[i] * 190, 0, 255)
  }
  const t = new THREE.DataTexture(d, size, size, THREE.RGBAFormat); t.wrapS = t.wrapT = THREE.RepeatWrapping; t.magFilter = THREE.LinearFilter; t.minFilter = THREE.LinearMipmapLinearFilter; t.generateMipmaps = true; t.needsUpdate = true; return t
}
const U = { uN: { value: null }, uBox: { value: Array.from({ length: 5 }, () => new THREE.Vector4(0, 0, 0, 0)) }, uMir: { value: null }, uRes: { value: new THREE.Vector2(1, 1) }, uMirOn: { value: 0 }, uSeed: { value: 0 }, uT: { value: 0 }, uLit: { value: new THREE.Vector4(0, 0, 0, 0) }, uHand: { value: new THREE.Vector4(0, 0, 0, 0) }, uTap: { value: new THREE.Vector4(0, 0, 0, 99) } }
/* ---------- surfaces: colour, roughness, height, as a function of where on the thing you are ---------- */
const N3 = 'uniform sampler2D uN; float n3(vec3 p){ p*=.125; vec2 a=p.xy+p.z*vec2(.37,.71), b=p.yz+p.x*vec2(.53,.29); return (texture2D(uN,a).r+texture2D(uN,b).g)*.5; }\n'
const NOISE = N3 + `varying vec3 vP; varying float vAO, vR;
vec3 lift(vec3 n, vec3 pos, float h, float face){ vec3 X=dFdx(pos), Y=dFdy(pos); vec3 R1=cross(Y,n), R2=cross(n,X); float d=dot(X,R1)*face; vec2 g=clamp(vec2(dFdx(h),dFdy(h)),-.02,.02); vec3 G=sign(d)*(g.x*R1+g.y*R2); return normalize(abs(d)*n-G+1e-9*n); }
`
const SURF = {
  'urushi black': [{ color: 0x030202, roughness: .16, clearcoat: 1, clearcoatRoughness: .05 }, 'rough=mix(.09,.22,n3(p*9.));h=.0009*n3(p*5.);'],
  'urushi red': [{ color: 0x7a0a05, roughness: .42, specularIntensity: .5 }, 'c*=mix(.86,1.1,n3(p*6.));rough=mix(.34,.52,n3(p*22.));'],
  gold: [{ color: 0xf2b85a, roughness: .3, metalness: .85, emissive: 0xff9a30, emissiveIntensity: .035 }, 'rough=mix(.2,.44,n3(p*30.));c*=mix(.8,1.12,n3(p*18.));'],
  rice: [{ color: 0xf3eee0, roughness: .34, clearcoat: .25, clearcoatRoughness: .25, glow: .16 }, 'c*=mix(.92,1.03,r);rough=mix(.24,.46,n3(p*60.));'],
  'rice under': [{ color: 0xd9d0b8, roughness: .8 }, 'c*=mix(.5,1.,n3(p*46.));h=.02*n3(p*46.);'],
  plum: [{ color: 0xa4110e, roughness: .3, clearcoat: .8, clearcoatRoughness: .14, glow: .12 }, 'float a=n3(p*16.);c=mix(vec3(.24,.006,.010),vec3(.62,.035,.022),smoothstep(.3,.7,a));h=.03*a+.006*n3(p*70.);rough=mix(.16,.42,n3(p*50.));'],
  roe: [{ color: 0xc92c02, roughness: .06, clearcoat: 1, clearcoatRoughness: .03, glow: .10, roe: 1 }, 'c*=mix(.82,1.1,r);'],
  egg: [{ color: 0xf2ae30, roughness: .42, clearcoat: .2, clearcoatRoughness: .3, glow: .14 }, 'float q=pow(pow(abs(p.x),3.)+pow(abs(p.y*1.45),3.),.3333);float u=fract(q*24.+atan(p.y*1.45,p.x)/6.2832+n3(p*9.)*.7);c=mix(vec3(.58,.22,.012),vec3(.92,.52,.045),smoothstep(0.,.16,u)*smoothstep(1.,.86,u));h=.004*u;rough=mix(.3,.56,n3(p*48.));'],
  bean: [{ color: 0x6fa81c, roughness: .3, clearcoat: .6, clearcoatRoughness: .14, glow: .14 }, 'c=mix(vec3(.13,.33,.018),vec3(.32,.54,.05),n3(p*9.+r*9.))*mix(.82,1.1,r);rough=mix(.2,.42,n3(p*55.));h=.0016*n3(p*50.);'],
  carrot: [{ color: 0xf0520c, roughness: .34, clearcoat: .45, clearcoatRoughness: .16, glow: .16 }, 'c=mix(vec3(.80,.11,.006),vec3(.97,.27,.03),n3(p*22.));h=.002*n3(p*50.);'],
  lotus: [{ color: 0xe6d3a2, roughness: .36, clearcoat: .4, clearcoatRoughness: .18, glow: .16 }, 'c*=mix(.84,1.05,n3(p*26.));h=.002*n3(p*40.);'],
  nori: [{ color: 0x0d150c, roughness: .45, clearcoat: .3, clearcoatRoughness: .3 }, 'float a=n3(p*30.);c=mix(vec3(.004,.009,.005),vec3(.028,.045,.02),a);h=.006*a;rough=mix(.3,.62,n3(p*80.));'],
  cucumber: [{ color: 0x7fb52c, roughness: .26, clearcoat: .5, clearcoatRoughness: .12, glow: .16 }, 'c=mix(vec3(.26,.50,.07),vec3(.50,.68,.20),n3(p*34.));'],
  baran: [{ color: 0x116a1a, roughness: .38, glow: .1, side: THREE.DoubleSide }, 'c*=mix(.7,1.2,n3(vec3(p.x*30.,p.y,p.z*3.)));'],
  sesame: [{ color: 0x0b0908, roughness: .4 }, ''],
  crumb: [{ color: 0x8a4a14, roughness: .7 }, 'c*=mix(.5,1.2,r);'],
  salmon: [{ color: 0xe85a18, roughness: .26, clearcoat: .7, clearcoatRoughness: .12, glow: .15 }, 'SALMON(1.)'],
  'salmon small': [{ color: 0xf2641e, roughness: .28, clearcoat: .5, clearcoatRoughness: .14, glow: .15 }, 'SALMON(3.2)'],
  tile: [{ color: 0xc92608, roughness: .2, clearcoat: 1, clearcoatRoughness: .06, specularIntensity: .7, floor: 1 }, 'c*=mix(vec3(.80,.66,.7),vec3(1.10,1.16,1.1),r);c*=mix(.93,1.05,n3(p*3.));rough=mix(mix(.22,.46,n3(p*5.)),.03,wet);c*=mix(1.,.62,wet);h=.006*n3(p*2.2+r*40.)*(1.-wet);'],
  wall: [{ color: 0xc42206, roughness: .2, clearcoat: 1, clearcoatRoughness: .07, specularIntensity: .7 }, 'c*=mix(vec3(.78,.62,.7),vec3(1.10,1.2,1.1),r);rough=mix(.10,.32,n3(p*5.));h=.010*n3(p*3.+r*40.);'],
  grout: [{ color: 0x47110b, roughness: .95, clearcoat: 1, clearcoatRoughness: .05, floor: 2 }, 'c*=mix(.7,1.2,n3(p*40.))*mix(1.,.5,wet);'],
}
const made = {}
function surface(name) {
  if (made[name]) return made[name]
  const [{ glow = 0, floor: fl = 0, roe = 0, ...par }, code] = SURF[name] ?? SURF['urushi black'], m = new THREE.MeshPhysicalMaterial(par)
  m.defaultAttributeValues = { ...m.defaultAttributeValues, aAO: [1], aR: [.5], aO: [0, 0, 99] }
  const body = code.replace(/SALMON\((.*?)\)/, (_, k) => `vec3 q=p*${k};float w=sin((q.x*1.05+q.y*.62)*46.+q.z*14.+7.*n3(q*7.)+2.4*n3(q*26.))*.5+.5;c=mix(vec3(.90,.155,.022),vec3(.98,.60,.34),smoothstep(.80,.985,w));c=mix(c,vec3(.93,.21,.04),.35*smoothstep(.4,.8,w)*step(w,.8));h=.0016*w;rough=mix(.16,.38,n3(p*50.));`)
  m.onBeforeCompile = (s) => {
    Object.assign(s.uniforms, U)
    s.vertexShader = s.vertexShader.replace('#include <common>', `#include <common>
      attribute float aAO, aR; attribute vec3 aO; uniform vec4 uHand, uTap; varying vec3 vP; varying float vAO, vR; varying vec3 vW;`).replace('#include <project_vertex>', `#include <project_vertex>
      vP=position; vAO=aAO; vR=aR; vec4 w_=vec4(transformed,1.);
      #ifdef USE_INSTANCING
      w_=instanceMatrix*w_;
      #endif
      vW=(modelMatrix*w_).xyz;
      ${glow || /nori|under|sesame/.test(name) ? `if(aO.z<50.){ vec3 o=(modelMatrix*vec4(aO,1.)).xyz, a=o-uHand.xyz, b=o-uTap.xyz; float e=length(b.xy), k=.62+.76*fract(aO.x*37.1+aO.y*17.7), H=uHand.w*exp(-dot(a.xy,a.xy)*13.)*exp(-a.z*a.z*9.)*k, T=.42*exp(-pow((e-2.1*uTap.w)*4.2,2.))*exp(-uTap.w*1.7)*exp(-b.z*b.z*9.)*k; vec3 off=vec3(0.,0.,H+T); vW+=off; mvPosition.xyz+=(viewMatrix*vec4(off,0.)).xyz; gl_Position=projectionMatrix*mvPosition; }` : ''}`)
    s.fragmentShader = s.fragmentShader.replace('#include <common>', '#include <common>\nvarying vec3 vW; uniform vec4 uLit; uniform vec4 uBox[5]; uniform sampler2D uMir; uniform vec2 uRes; uniform float uMirOn;\n' + NOISE + `
      float under(vec3 w){ float o=1.; for(int i=0;i<5;i++){ vec4 b=uBox[i]; if(b.w<.5) continue; vec2 q=abs(w.xy-b.xy)-.83; float d=length(max(q,0.))+min(max(q.x,q.y),0.)-.17, z=max(b.z,0.); o*=1.-.86*exp(-z*1.5)*(1.-smoothstep(-.12-z*.4,.10+.55+z*.9,d))*(d<0.?1.:exp(-max(d,0.)*2.6/(1.+z))); } return o; }`)
      .replace('#include <roughnessmap_fragment>', `float rough=roughness, h=0., wet=0.; ${fl ? 'wet=.35;' : ''} wetness=wet; { vec3 p=vP, c=diffuseColor.rgb; float r=vR; ${body} diffuseColor.rgb=c; bumpH=h; } float roughnessFactor=rough;`)
      .replace('void main() {', 'float bumpH=0., wetness=0.;\nvoid main() {')
      .replace('#include <normal_fragment_maps>', `${/h=/.test(body) ? 'normal=lift(normal,-vViewPosition,bumpH,faceDirection);' : ''}`)
      .replace('#include <aomap_fragment>', `
        float ao=vAO; ${fl ? 'ao*=under(vW);' : ''}
        float nv=saturate(dot(geometryNormal,geometryViewDir));
        bool lacquerSky=false; reflectedLight.indirectDiffuse*=ao; reflectedLight.indirectSpecular*=saturate(pow(nv+ao,2.)-1.+ao);  reflectedLight.directDiffuse*=mix(1.,ao,${fl ? .62 : .35});
        ${name === 'urushi black' || name === 'gold' ? `{ vec3 I=normalize(vW-cameraPosition), N=normalize((vec4(normal,0.)*viewMatrix).xyz), D=reflect(I,N); float tf=D.z<-.001?-vW.z/D.z:1e3, tw=D.y>.001?(4.5-vW.y)/D.y:1e3, tt=min(tf,tw); if(tt<60.){ vec3 q=vW+D*tt; bool F=tf<tw; vec2 g=F?vec2(q.x,q.y-.02)/1.36:vec2(q.x,q.z-.34)/.82; vec2 e=abs(fract(g+.5)-.5); if(!F&&q.z>2.4) { lacquerSky=true; } vec2 fw=min(fwidth(g),.25); float w=.012+.010*tt+.8*max(fw.x,fw.y); float line=smoothstep(.485-w,.485+w*.4,max(e.x,e.y)); vec3 hit=F?q:vec3(q.x,q.y,q.z); float lit=F?1.25/(1.+.030*dot(q.xy-vec2(-.6,-.6),q.xy-vec2(-.6,-.6))):.95/(1.+.05*dot(q.xz-vec2(-2.,2.),q.xz-vec2(-2.,2.))); float bev=smoothstep(.40,.47,max(e.x,e.y))*(1.-line); vec3 col=mix(vec3(.80,.045,.014)*(1.+.8*bev),vec3(.05,.008,.005),line)*lit*.8; if(lacquerSky) col=mix(vec3(.10,.03,.04),vec3(.02,.05,.08),smoothstep(2.4,7.,q.z)); float f=.045+.955*pow(1.-saturate(dot(-I,N)),5.);
          ${name === 'gold' ? 'reflectedLight.indirectSpecular=mix(reflectedLight.indirectSpecular,col*diffuseColor.rgb*1.1,.45*ao);' : `clearcoatSpecularIndirect=mix(clearcoatSpecularIndirect,col*1.5*f/max(material.clearcoat,.1),.94);`} } }` : ''}
        #ifdef USE_CLEARCOAT
        clearcoatSpecularIndirect*=mix(.25,1.,ao);
        #endif
        ${fl ? `if(uMirOn>.5){ vec2 uv=gl_FragCoord.xy/uRes; uv.x=1.-uv.x; vec3 vn=normalize((viewMatrix*vec4(0.,0.,1.,0.)).xyz); uv+=(normal-vn).xy*vec2(-.10,.16); vec4 m=texture2D(uMir,clamp(uv,.002,.998),mix(2.4,.0,wetness)); float f=mix(.05,.12,wetness)+.92*pow(1.-nv,5.); clearcoatSpecularIndirect=mix(clearcoatSpecularIndirect,m.rgb*f*1.3,m.a); } ${fl === 2 ? 'clearcoatSpecularIndirect*=wetness; clearcoatSpecularDirect*=wetness;' : ''}` : ''}
        ${glow ? `reflectedLight.indirectDiffuse+=diffuseColor.rgb*${glow.toFixed(3)}*ao;` : ''}
        ${roe ? 'float core=smoothstep(.55,1.,dot(normalize(normal+vec3(.28,.30,0.)),geometryViewDir)); reflectedLight.indirectDiffuse+=(vec3(.95,.14,.006)*(.04+.30*pow(nv,3.))+vec3(1.,.26,.03)*pow(1.-nv,2.)*.22)*ao; reflectedLight.indirectDiffuse*=mix(1.,.72,core);' : ''}`)
  }
  const old = m.onBeforeCompile; m.onBeforeCompile = (s) => { old(s); s.fragmentShader = s.fragmentShader.replace('#include <opaque_fragment>', `${fl ? '' : '{ float e=pow(1.-saturate(dot(normalize(normal),normalize(vViewPosition))),3.5); vec3 N=normalize((vec4(normal,0.)*viewMatrix).xyz); outgoingLight+=vec3(.10,.26,.34)*e*saturate(N.y*.7+.35)*vAO; }'}\n{ vec3 a=vW-uLit.xyz; float k=smoothstep(.66,.36,abs(a.z))*(1.-smoothstep(1.5,3.2,length(a.xy))); outgoingLight*=mix(vec3(1.),mix(vec3(.15,.115,.12),vec3(1.95,1.62,1.3),k),uLit.w); }\n#include <opaque_fragment>`) }
  m.customProgramCacheKey = () => name; m.userData.name = name
  return made[name] = m
}

/* ---------- unpack Blender's shapes ---------- */
const sphere = (a, b) => new THREE.SphereGeometry(1, a, b).rotateX(PI / 2)
function grainShape() { const g = new THREE.SphereGeometry(1, 6, 5).rotateX(PI / 2), p = g.attributes.position; for (let i = 0; i < p.count; i++) { const x = p.getZ(i), k = 1 - .12 * x, y = p.getX(i) * k, z = p.getY(i) * k; p.setXYZ(i, x * .0325, y * .0132 - .0025 * exp(-(((x - .75) / .2) ** 2)), z * .0122 - .0035 * x * x) } g.computeVertexNormals(); return g }
const beanShape = () => { const g = sphere(12, 9), p = g.attributes.position; for (let i = 0; i < p.count; i++) { const x = p.getX(i), y = p.getY(i), z = p.getZ(i); p.setXYZ(i, z * .098, x * .066 + .022 * z * z, y * .054) } g.computeVertexNormals(); return g }
const SHAPE = { grain: grainShape, ball: () => sphere(14, 10), bean: beanShape, seed: () => sphere(7, 5).scale(.0125, .0078, .0045) }
const LOW = { grain: () => { const g = new THREE.OctahedronGeometry(1, 0), p = g.attributes.position; for (let i = 0; i < p.count; i++) p.setXYZ(i, p.getX(i) * .036, p.getY(i) * .0165, p.getZ(i) * .0155 - .001); const q = p.clone(); g.deleteAttribute('uv'); for (let i = 0; i < q.count; i++) { const v = V(q.getX(i) / .036, q.getY(i) / .0165, q.getZ(i) / .0155).normalize(); g.attributes.normal.setXYZ(i, v.x, v.y, v.z) } return g }, ball: () => sphere(8, 6), bean: () => { const g = sphere(8, 6), p = g.attributes.position; for (let i = 0; i < p.count; i++) p.setXYZ(i, p.getZ(i) * .098, p.getX(i) * .066, p.getY(i) * .054); g.computeVertexNormals(); return g } }
function unpack(buf, light) {
  const n = new Uint32Array(buf, 0, 1)[0], head = JSON.parse(new TextDecoder().decode(new Uint8Array(buf, 4, n))), at = 4 + n, groups = {}
  for (const g of ['lid', 't1', 't2', 't3', 't4', 'piece', 'sticks']) groups[g] = new THREE.Group()
  const put = (m, g) => { m.castShadow = m.receiveShadow = true; m.frustumCulled = false; m.userData.gold = m.material.userData.name === 'gold'; m.userData.food = !/urushi|gold/.test(m.material.userData.name); groups[g].add(m) }
  for (const o of head.meshes) {
    const v = new Uint16Array(buf, at + o.v, o.n * 4), nn = new Int8Array(buf, at + o.nn, o.n * 4), P = new Float32Array(o.n * 3), A = new Float32Array(o.n)
    for (let i = 0; i < o.n; i++) { for (let k = 0; k < 3; k++) P[i * 3 + k] = o.lo[k] + v[i * 4 + k] / 65535 * o.sp[k]; A[i] = v[i * 4 + 3] / 65535 }
    const g = new THREE.BufferGeometry(); g.setAttribute('position', new THREE.BufferAttribute(P, 3)); g.setAttribute('normal', new THREE.BufferAttribute(nn, 4, true)); g.setAttribute('aAO', new THREE.BufferAttribute(A, 1)); g.setIndex(new THREE.BufferAttribute(o.w === 2 ? new Uint16Array(buf, at + o.i, o.t) : new Uint32Array(buf, at + o.i, o.t), 1))
    const mat = surface(o.m), M = o.at.map((a) => new THREE.Matrix4().fromArray(a)); let m
    if (M.length === 1) { m = new THREE.Mesh(g, mat); m.matrixAutoUpdate = false; m.matrix.copy(M[0]) } else { m = new THREE.InstancedMesh(g, mat, M.length); M.forEach((x, i) => m.setMatrixAt(i, x)); g.setAttribute('aR', new THREE.InstancedBufferAttribute(Float32Array.from(M, (_, i) => (i * .618) % 1), 1)) } if (o.g !== 'piece' && M[0].elements[12]) g.setAttribute('aO', new THREE.InstancedBufferAttribute(Float32Array.from(M.flatMap((x) => [x.elements[12], x.elements[13], .5])), 3)); if (M.length === 1 && M[0].elements[12]) { g.deleteAttribute('aO'); m = new THREE.InstancedMesh(g, mat, 1); m.setMatrixAt(0, M[0]); g.setAttribute('aO', new THREE.InstancedBufferAttribute(new Float32Array([M[0].elements[12], M[0].elements[13], .5]), 3)) }
    put(m, o.g); if (o.m === 'gold') m.castShadow = false
  }
  const q = new THREE.Quaternion(), p = V(), s = V(), X = new THREE.Matrix4()
  for (const o of head.grains) {
    if (o.m === 'roe core') continue
    const d = new DataView(buf, at + o.o, o.n * 16), g = SHAPE[o.shape](), m = new THREE.InstancedMesh(g, surface(o.m), o.n), A = new Float32Array(o.n), R = new Float32Array(o.n), O = new Float32Array(o.n * 3)
    for (let i = 0; i < o.n; i++) { const b = i * 16; p.set(...[0, 1, 2].map((k) => o.lo[k] + d.getUint16(b + k * 2, true) / 65535 * o.sp[k])); A[i] = d.getUint8(b + 6) / 255; s.setScalar(d.getUint8(b + 7) / 255 * o.sm); q.set(...[0, 1, 2, 3].map((k) => d.getInt16(b + 8 + k * 2, true) / 32767)); m.setMatrixAt(i, X.compose(p, q, s)); R[i] = (i * .61803) % 1; const c = o.g === 't3' ? [(floor(p.x / .4533) + .5) * .4533, (floor(p.y / .4533) + .5) * .4533] : o.g === 't4' ? [Math.round((p.x + .728) / .364) * .364 - .728, p.y > 0 ? .4625 : -.4625] : [p.x, p.y]; O.set([c[0], c[1], .5], i * 3) }
    if (o.shape === 'grain') for (let i = 0; i < o.n; i++) A[i] = clamp(A[i] * 1.25)
    g.setAttribute('aAO', new THREE.InstancedBufferAttribute(A, 1)); g.setAttribute('aR', new THREE.InstancedBufferAttribute(R, 1)); if (o.g !== 'piece') g.setAttribute('aO', new THREE.InstancedBufferAttribute(O, 3)); put(m, o.g); if (o.shape === 'grain' || o.shape === 'seed') m.castShadow = false
    // a plainer grain for when the camera is far away
    const far = (LOW[o.shape] ?? SHAPE[o.shape])(); for (const k of ['aAO', 'aR', 'aO']) if (g.attributes[k]) far.setAttribute(k, g.attributes[k]); m.userData.lod = [g, far]
  }
  return groups
}

/* ---------- the room: red tiles, floor and wall, and nothing else ---------- */
function room(scene) {
  let s = 31; const r = () => (s = (s * 16807) % 2147483647) / 2147483647, g = (k) => (r() + r() + r() - 1.5) * k * 2
  const slab = (p, gap, n, deep) => { const G = new THREE.PlaneGeometry(2, 2, n, n), a = G.attributes.position, w = (p - gap) / 2; for (let i = 0; i < a.count; i++) { const k = (t) => Math.sign(t) * (1 - (1 - Math.abs(t)) ** 1.8), x = k(a.getX(i)), y = k(a.getY(i)), e = clamp((1 - Math.abs(x) ** 9) * (1 - Math.abs(y) ** 9)) ** .42; a.setXYZ(i, x * w, y * w, deep * e - deep) } G.computeVertexNormals(); return G }
  const add = (G, mat, list) => { const m = new THREE.InstancedMesh(G, surface(mat), list.length); list.forEach((x, i) => m.setMatrixAt(i, x)); G.setAttribute('aR', new THREE.InstancedBufferAttribute(Float32Array.from(list, r), 1)); G.setAttribute('aAO', new THREE.InstancedBufferAttribute(new Float32Array(list.length).fill(1), 1)); m.receiveShadow = true; m.frustumCulled = false; scene.add(m); return m }
  const E = new THREE.Euler(), one = V(1, 1, 1), at = (x, y, z, a, b, c) => new THREE.Matrix4().compose(V(x, y, z), new THREE.Quaternion().setFromEuler(E.set(a, b, c)), one), F = [], L = []
  for (let a = -9; a <= 9; a++) for (let b = -8; b <= 3; b++) F.push(at(a * 1.36, b * 1.36 + .02, -.001, g(.0045), g(.0045), g(.003)))
  for (let a = -14; a <= 15; a++) for (let b = 0; b < 17; b++) L.push(at(a * .82, 4.5, .41 + b * .82, PI / 2 + g(.020), g(.020), g(.006)))
  const flat = (w, h, p, rx) => { const x = new THREE.Mesh(new THREE.PlaneGeometry(w, h), surface('grout')); x.position.set(...p); x.rotation.x = rx; x.receiveShadow = true; scene.add(x); return x }
  const under = [add(slab(1.36, .034, 10, .07), 'tile', F), flat(40, 24, [0, -5, -.05], 0)]; add(slab(.82, .03, 7, .085), 'wall', L); flat(40, 16, [0, 4.55, 7.5], PI / 2); return under
}
export async function lunchbox(canvas, { touch = false, calm = false, onprogress = () => {} } = {}) {
  let R; try { R = new THREE.WebGLRenderer({ canvas, antialias: false, powerPreference: 'high-performance' }) } catch { return null }
  const res = await fetch(new URL('box.json', import.meta.url)); if (!res.ok) return null
  const total = 2211271, parts = []; let got = 0; if (res.body?.getReader) { const rd = res.body.getReader(); for (;;) { const { done, value } = await rd.read(); if (done) break; parts.push(value); got += value.length; onprogress(min(.9, got / total * .9)) } }
  const text = atob((parts.length ? JSON.parse(await new Blob(parts).text()) : await res.json()).box), buf = new ArrayBuffer(text.length), byte = new Uint8Array(buf); for (let i = 0; i < text.length; i++) byte[i] = text.charCodeAt(i)
  R.shadowMap.enabled = true; R.shadowMap.type = THREE.PCFShadowMap; R.toneMapping = THREE.NoToneMapping; R.info.autoReset = false; U.uN.value = noisePicture()
  const scene = new THREE.Scene(), G = unpack(buf), all = new THREE.Group(); scene.background = new THREE.Color(.02, .02, .03); for (const k in G) { G[k].rotation.order = 'ZYX'; all.add(G[k]) } scene.add(all); U.uMir.value = null; const under = room(scene)

  // light: a warm lamp high on the left and a cool edge from behind
  const spot = (col, w, p, t, a, pen) => { const l = new THREE.SpotLight(new THREE.Color(...col), w, 0, a, pen, 2); l.position.set(...p); l.target.position.set(...t); scene.add(l, l.target); return l }
  const key = spot([1, .90, .78], 275, [-4.4, -2.2, 6.6], [.1, .2, .7], .62, 1), rim = spot([.62, .84, 1], 60, [4.6, 3.3, 4.2], [0, 0, 1.1], .6, .8), front = spot([1, .84, .70], 120, [2.2, -8, 4.2], [0, 0, 1], .6, 1)
  key.castShadow = true; Object.assign(key.shadow, { bias: -.0004, normalBias: .012, radius: 3.2, autoUpdate: false }); key.shadow.mapSize.set(touch ? 1024 : 1536, touch ? 1024 : 1536); key.shadow.camera.near = 2; key.shadow.camera.far = 16
  // the lamp is soft because it is in a few places at once. Each place keeps its own shadow picture, redrawn only when something moved
  const SETS = touch ? 4 : 8, sets = Array.from({ length: SETS + 1 }, (_, i) => ({ map: null, matrix: new THREE.Matrix4(), at: i ? [((i * .7549) % 1 - .5) * 1.8, ((i * .5698) % 1 - .5) * 1.8] : [0, 0], rev: -1 })); let rev = 0
  function lampAt(i) { const q = sets[i], sh = key.shadow; key.position.set(-4.4 + q.at[0], -2.2 + q.at[1], 6.6); sh.map = q.map; sh.radius = i ? 2 : 3.6; if (q.rev !== rev) { sh.needsUpdate = true; return () => { q.map = sh.map; q.matrix.copy(sh.matrix); q.rev = rev } } sh.matrix.copy(q.matrix); return () => {} }
  // what the lacquer sees: softboxes and a dim room, then the tiles themselves
  const env = new THREE.Scene(), panel = (w, h, p, t, c) => { const x = new THREE.Mesh(new THREE.PlaneGeometry(w, h), new THREE.MeshBasicMaterial({ color: new THREE.Color(...c), side: THREE.DoubleSide })); x.position.set(...p); x.up.set(0, 0, 1); x.lookAt(...t); env.add(x) }
  env.add(new THREE.Mesh(new THREE.SphereGeometry(40, 32, 16), new THREE.ShaderMaterial({ side: THREE.BackSide, depthWrite: false, vertexShader: 'varying vec3 d; void main(){ d=normalize(position); gl_Position=projectionMatrix*modelViewMatrix*vec4(position,1.); }', fragmentShader: 'varying vec3 d; void main(){ vec3 n=normalize(d); vec3 c=mix(vec3(.10,.05,.035),vec3(.085,.10,.15),smoothstep(-.2,.8,n.y)); c=mix(c,vec3(.12,.13,.16),smoothstep(.3,1.,n.z)); gl_FragColor=vec4(c,1.); }' })))
  panel(1.9, 1.9, [-4.4, -2.2, 6.6], [0, 0, .9], [30, 27, 24]); panel(.8, 2.6, [4.6, 3.3, 4.2], [0, 0, 1], [16, 15, 13]); panel(3.6, 3.6, [3.5, -8, 4.5], [0, 0, 1], [1.5, 1.6, 2.1]); panel(.5, .5, [-2.35, 2.35, 5.1], [-2.35, 2.35, 0], [60, 36, 16])
  const red = (w, h, p, rx, c) => { const m = new THREE.Mesh(new THREE.PlaneGeometry(w, h), new THREE.MeshBasicMaterial({ color: new THREE.Color(...c), side: THREE.DoubleSide })); m.position.set(...p); m.rotation.x = rx; env.add(m) }
  { const pm = new THREE.PMREMGenerator(R); red(60, 20, [0, -5.4, -.9], 0, [.26, .015, .008]); red(60, 3.4, [0, 4.6, .8], PI / 2, [.24, .012, .006]); scene.environment = pm.fromScene(env, 0, .1, 100, { size: 256, position: V(0, 0, 1.2) }).texture; pm.dispose() }
  scene.environmentIntensity = .85

  /* ---------- targets and the lab ---------- */
  const flt = R.getContext().getExtension('EXT_color_buffer_float') ? THREE.FloatType : THREE.HalfFloatType, T = (t, o = {}) => new THREE.WebGLRenderTarget(4, 4, { type: t, depthBuffer: false, ...o })
  const one = T(THREE.HalfFloatType, { depthBuffer: true, samples: 4 }), near = { minFilter: THREE.NearestFilter, magFilter: THREE.NearestFilter }; let acc = T(flt, near), nxt = T(flt, near)
  const mir = T(THREE.HalfFloatType, { depthBuffer: true, generateMipmaps: true, minFilter: THREE.LinearMipmapLinearFilter }), b1 = T(THREE.HalfFloatType), b2 = T(THREE.HalfFloatType), c1 = T(THREE.HalfFloatType), c2 = T(THREE.HalfFloatType)
  U.uMir.value = mir.texture
  const quad = new THREE.Mesh(new THREE.BufferGeometry().setAttribute('position', new THREE.Float32BufferAttribute([-1, -1, 0, 3, -1, 0, -1, 3, 0], 3))), qs = new THREE.Scene().add(quad), qc = new THREE.Camera(); quad.frustumCulled = false
  const pass = (fs, un) => new THREE.ShaderMaterial({ vertexShader: 'varying vec2 v; void main(){ v=position.xy*.5+.5; gl_Position=vec4(position.xy,0.,1.); }', fragmentShader: 'varying vec2 v;\n' + fs, uniforms: Object.fromEntries(Object.entries(un).map(([k, x]) => [k, { value: x }])), depthTest: false, depthWrite: false })
  const run = (m, to, u) => { for (const k in u) m.uniforms[k].value = u[k]; quad.material = m; R.setRenderTarget(to); R.render(qs, qc) }
  const mAdd = pass('uniform sampler2D a,b; uniform float n; void main(){ vec3 c=max(texture2D(b,v).rgb,0.); if(!(c.r+c.g+c.b<1e6)) c=vec3(0.); c*=min(1.,9./max(max(c.r,max(c.g,c.b)),1e-4)); gl_FragColor=vec4(mix(texture2D(a,v).rgb,c,1./n),1.); }', { a: null, b: null, n: 1 })
  const mHot = pass('uniform sampler2D a; uniform vec2 px; void main(){ vec3 s=vec3(0.); for(int i=0;i<4;i++) for(int j=0;j<4;j++){ vec3 c=min(texture2D(a,v+(vec2(float(i),float(j))-1.5)*px).rgb,vec3(7.)); s+=max(c-1.15,0.); } gl_FragColor=vec4(s/16.,1.); }', { a: null, px: new THREE.Vector2() })
  const mBlur = pass('uniform sampler2D a; uniform vec2 px; void main(){ vec3 s=vec3(0.); float w=0.; for(int i=-8;i<=8;i++){ float k=exp(-float(i*i)/22.); s+=texture2D(a,v+px*float(i)).rgb*k; w+=k; } gl_FragColor=vec4(s/w,1.); }', { a: null, px: new THREE.Vector2() })
  const mOut = pass(`uniform sampler2D a,b,c; uniform float seed,asp,ev,dim; float h(vec2 p){ vec3 q=fract(vec3(p.xyx)*.1031+seed); q+=dot(q,q.yzx+33.33); return fract((q.x+q.y)*q.z); }
    vec3 tone(vec3 c){ c=mat3(.59719,.076,.0284,.35458,.90834,.13383,.04823,.01566,.83777)*c; c=(c*(c+.0245786)-.000090537)/(c*(.983729*c+.4329510)+.238081); return mat3(1.60475,-.10208,-.00327,-.53108,1.10813,-.07276,-.07367,-.00605,1.07602)*c; }
    void main(){ vec3 x=texture2D(a,v).rgb*ev; x+=texture2D(b,v).rgb*.17+texture2D(c,v).rgb*vec3(.26,.20,.19); x*=1.95; vec2 d=v*2.-1.; x*=1.-.34*pow(clamp(d.x*d.x*.8+d.y*d.y*.7,0.,1.6),1.5); x*=dim;
      x=clamp(tone(x),0.,1.); vec3 s=mix(12.92*x,1.055*pow(max(x,1e-5),vec3(1./2.4))-.055,step(.0031308,x)); float l=dot(s,vec3(.333)); s+=(h(gl_FragCoord.xy)+h(gl_FragCoord.xy+71.)-1.)*.016*(1.-abs(2.*l-1.)*.6)+(h(gl_FragCoord.xy+13.)-.5)/255.; gl_FragColor=vec4(s,1.); }`, { a: null, b: null, c: null, seed: 0, asp: 1, ev: 1, dim: 1 })

  /* ---------- camera and pose, both plain numbers ---------- */
  const cam = new THREE.PerspectiveCamera(20, 1, .1, 90), eye = new THREE.PerspectiveCamera(20, 1, .1, 90), mc = new THREE.PerspectiveCamera(); cam.up.set(0, 0, 1); eye.matrixAutoUpdate = mc.matrixAutoUpdate = false
  let W = 1, HH = 1, view = { t: [0, 0, 1.27], d: 11.6, az: -30, el: 19, x: 0, y: 0, f: .012 }, dim = 1, ev = 1, spin = 0
  const phi = (() => { let x = 2; for (let i = 0; i < 40; i++) x = (1 + x) ** (1 / 10); return x })(), rd = (i, k) => (.5 + (phi ** -(k + 1) % 1) * (i + 1)) % 1
  const ORDER = ['lid', 't1', 't2', 't3', 't4'], food = Object.values(G).flatMap((g) => g.children.filter((m) => m.userData.food))
  let was = ''
  function place(p) {
    const now = JSON.stringify([ORDER.map((k) => p[k]), spin.toFixed(4)]); if (now !== was) { was = now; rev++ }
    for (const k in G) { const q = p[k]; G[k].visible = !!q; if (!q) continue; G[k].position.set(q[0], q[1], q[2]); G[k].rotation.set(q[3] ?? 0, q[4] ?? 0, q[5] ?? 0) }
    all.rotation.z = spin; const c = cos(spin), s = sin(spin);['t4', 't3', 't2', 't1', 'lid'].forEach((k, i) => { const q = p[k], b = U.uBox.value[i]; if (q) b.set(q[0] * c - q[1] * s, q[0] * s + q[1] * c, q[2], 1); else b.w = 0 })
    const over = (k) => { const q = p[k], i = ORDER.indexOf(k); return q && i > 0 && ORDER.slice(0, i).some((a) => { const u = p[a]; return u && !u[3] && !u[4] && Math.abs(u[0] - q[0]) + Math.abs(u[1] - q[1]) < .02 && u[2] - q[2] < H + .03 && u[2] > q[2] }) }
    for (const k of ORDER) { const hide = over(k); for (const m of G[k].children) if (m.userData.food) m.visible = !hide }
    if (p.view) view = { ...view, ...p.view }; const far = view.d > (touch ? 12 : 10) ? 1 : 0; for (const m of food) if (m.userData.lod && m.geometry !== m.userData.lod[far]) m.geometry = m.userData.lod[far]
  }
  const X = V(), Y = V(), Z = V(), at = V(), P = V()
  function sample(i, still) {
    const f = (k) => still ? rd(i, k) : .5, az = view.az * PI / 180, el = view.el * PI / 180; at.set(...view.t); cam.position.set(sin(az) * cos(el), -cos(az) * cos(el), sin(el)).multiplyScalar(view.d).add(at); cam.lookAt(at); cam.updateMatrixWorld(); cam.matrixWorld.extractBasis(X, Y, Z)
    const foc = max(.3, view.d - (view.d < 3 ? .1 : .3)), a = f(2) * 2 * PI, r = still ? sqrt(f(3)) * view.f * foc : 0, dx = r * cos(a), dy = r * sin(a)
    // fov is 2*atan(12/lens) of the film's 50 mm camera, kept constant on the short side
    const as = W / HH; eye.fov = view.fov ?? 22.9; eye.aspect = as; eye.updateProjectionMatrix(); const e = eye.projectionMatrix.elements; eye.matrix.copy(cam.matrixWorld).setPosition(P.copy(cam.position).addScaledVector(X, dx).addScaledVector(Y, dy)); eye.matrixWorldNeedsUpdate = true
    e[8] += -e[0] * -dx / foc * -1 - view.x * 2 + (f(0) - .5) * 2 / W; e[9] += -e[5] * -dy / foc * -1 - view.y * 2 + (f(1) - .5) * 2 / HH; eye.projectionMatrixInverse.copy(eye.projectionMatrix).invert()
    const kept = lampAt(still ? 1 + i % SETS : 0), due = key.shadow.needsUpdate; eye.updateMatrixWorld()
    // the shine on the floor: the same room seen from under it
    U.uMirOn.value = 0
    if (!low && view.el < 72) { eye.matrixWorld.extractBasis(X, Y, Z); P.setFromMatrixPosition(eye.matrixWorld); X.z *= -1; Y.z *= -1; Z.z *= -1; P.z = -P.z; mc.matrix.makeBasis(X.negate(), Y, Z).setPosition(P); mc.projectionMatrix.copy(eye.projectionMatrix); mc.projectionMatrix.elements[8] *= -1; mc.projectionMatrixInverse.copy(mc.projectionMatrix).invert(); mc.updateMatrixWorld(true)
      // nothing under the floor, and no food: from down there the trays hide it
      const off = due ? [] : food.filter((m) => m.visible), plain = due ? food.filter((m) => m.visible && m.userData.lod && m.geometry === m.userData.lod[0]) : []; for (const m of plain) m.geometry = m.userData.lod[1]; for (const o of under) o.visible = false; for (const m of off) m.visible = false; R.setRenderTarget(mir); R.render(scene, mc); for (const o of under) o.visible = true; for (const m of off) m.visible = true; for (const m of plain) m.geometry = m.userData.lod[0]; U.uMirOn.value = 1 }
    R.setRenderTarget(one); R.render(scene, eye); kept()
  }
  const bg = scene.background
  const show = (t, seed) => {
    run(mHot, b1, { a: t.texture, px: new THREE.Vector2(1 / W, 1 / HH) }); const bl = (s, q) => { run(mBlur, q, { a: s.texture, px: new THREE.Vector2(1 / s.width, 0) }); run(mBlur, s, { a: q.texture, px: new THREE.Vector2(0, 1 / s.height) }) }
    bl(b1, b2); run(mBlur, c1, { a: b1.texture, px: new THREE.Vector2(.5 / b1.width, 0) }); bl(c1, c2); run(mOut, null, { a: t.texture, b: b1.texture, c: c1.texture, seed, asp: W / HH, dim, ev: ev * (1 - .30 * clamp((view.el - 20) / 32) ) })
  }
  let low = touch, scale = 1, eff = 1, n = 0, slow = 16, want = touch ? 40 : 80
  function size() {
    const cw = canvas.clientWidth, ch = canvas.clientHeight; if (!cw || !ch) return false; const dpr = min(devicePixelRatio, 2) * eff, s = min(dpr, sqrt((touch ? .95e6 : 2.1e6) * eff / (cw * ch))), w = max(2, floor(cw * s)), h = max(2, floor(ch * s)); if (w === W && h === HH) return false
    W = w; HH = h; R.setPixelRatio(1); R.setSize(w, h, false); for (const t of [one, acc, nxt]) t.setSize(w, h); mir.setSize(w * .4 | 0 || 1, h * .4 | 0 || 1); for (const t of [b1, b2]) t.setSize(w >> 2 || 1, h >> 2 || 1); for (const t of [c1, c2]) t.setSize(w >> 4 || 1, h >> 4 || 1); U.uRes.value.set(w, h); n = 0; return true
  }
  size(); onprogress(.94); await R.compileAsync(scene, eye).catch(() => {}); onprogress(1)
  return {
    groups: G, camera: eye, size,
    /** Where a point on a group is on the page, 0 to 1. */
    find(g, x, y, z) { const p = V(x, y, z).applyMatrix4(G[g].matrixWorld).project(eye); return [p.x * .5 + .5, .5 - p.y * .5] },
    set(p, o = {}) { place(p); if (o.dim !== undefined) dim = o.dim; if (o.ev !== undefined) ev = o.ev; n = 0 },
    turn(a) { spin = a },
    /** Let time pass, for a touch to run its course. */
    tick(dt) { U.uTap.value.w += dt / 1000 },
    /** Light one place and let the rest go dark: a point, and how much. */
    lit(p, w) { U.uLit.value.set(p[0], p[1], p[2], w) },
    tap(p) { U.uTap.value.set(p[0], p[1], p[2], 0) }, hand(p, w) { if (p) U.uHand.value.set(p[0], p[1], p[2], w); else U.uHand.value.w = w },
    get busy() { return U.uTap.value.w < 1.6 || U.uHand.value.w > .004 },
    /** What is under this spot on the page? */
    hit(u, v) {
      const o = V(u * 2 - 1, 1 - v * 2, -1).unproject(eye), d = V(u * 2 - 1, 1 - v * 2, 1).unproject(eye).sub(o).normalize(), out = []
      for (const k of ORDER) { if (!G[k].visible) continue; const g = G[k].position, c = cos(spin), s = sin(spin), l = V(o.x * c + o.y * s - g.x, -o.x * s + o.y * c - g.y, o.z - g.z), e = V(d.x * c + d.y * s, -d.x * s + d.y * c, d.z), h = k === 'lid' ? .18 : H; let a = -1e9, b = 1e9; for (const [p, q, lo, hi] of [[l.x, e.x, -1, 1], [l.y, e.y, -1, 1], [l.z, e.z, 0, h]]) { const x = (lo - p) / q, y = (hi - p) / q; a = max(a, min(x, y)); b = min(b, max(x, y)) } if (a < b && a > 0) { const top = o.z + d.z * a > g.z + h - .02; out.push([a, k === 'lid' ? 'lid' : 'tier', k, top]) } }
      if (!out.length) return null; const h = out.sort((a, b) => a[0] - b[0])[0]; return { what: h[1], id: h[2], top: h[3], at: o.addScaledVector(d, h[0]).toArray() }
    },
    /** A moving frame. */
    move(now, dt) { if (eff !== scale) { eff = scale; size() } sample(0, false); run(mAdd, nxt, { a: acc.texture, b: one.texture, n: 1 });[acc, nxt] = [nxt, acc]; n = 1; show(acc, (now * .013) % 1)
      slow += (dt - slow) * .06; if (dt < 200 && slow > (touch ? 36 : 24)) { if (scale > .55) { scale = max(.55, scale * .82); slow = 16 } else low = true } },
    /** One more picture into the average. Returns false once there are enough. */
    rest(k = 2) { const full = max(scale, .85); if (eff !== full) { eff = full; size() } for (let i = 0; i < k && n < want; i++) { sample(n, true); n++; run(mAdd, nxt, { a: acc.texture, b: one.texture, n });[acc, nxt] = [nxt, acc] } show(acc, .37); return n < want },
    get count() { return n }, info: R.info, lost: () => R.getContext().isContextLost(),
  }
}
