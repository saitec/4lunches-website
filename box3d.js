// The lunchbox, live. Blender made the shapes; everything you see is lit and drawn here, in the browser.
// While the camera moves: one clean picture a frame. When it rests, the last few pictures are blended with the lamp,
// the lens and the pixels nudged each time, so shadows go soft and the lens blurs while the water keeps moving.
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
const U = { uN: { value: null }, uBox: { value: Array.from({ length: 5 }, () => new THREE.Vector4(0, 0, 0, 0)) }, uMir: { value: null }, uRes: { value: new THREE.Vector2(1, 1) }, uMirOn: { value: 0 }, uSeed: { value: 0 }, uT: { value: 0 }, uHand: { value: new THREE.Vector4(0, 0, 0, 0) }, uTap: { value: new THREE.Vector4(0, 0, 0, 99) }, uDrop: { value: Array.from({ length: 6 }, () => new THREE.Vector3(0, 0, 99)) },
  uGl: { value: [new THREE.Vector3(), new THREE.Vector3(), new THREE.Vector3()] }, uGc: { value: [new THREE.Vector3(), new THREE.Vector3(), new THREE.Vector3()] } }
const FLOOR = -.11, WATER = FLOOR - .07, BED = FLOOR - .5, EX = -2.04, EY = 2.06, inPool = (x, y) => x < EX || y > EY

/* ---------- surfaces: colour, roughness, height, as a function of where on the thing you are ---------- */
const N3 = 'uniform sampler2D uN; float n3(vec3 p){ p*=.125; vec2 a=p.xy+p.z*vec2(.37,.71), b=p.yz+p.x*vec2(.53,.29); return (texture2D(uN,a).r+texture2D(uN,b).g)*.5; }\n'
// fog thickens past the wall, drifts, and light from the neon and the lanterns scatters in it along the way to the eye
const AIR = `uniform float uT; uniform vec3 uGl[3], uGc[3];
vec3 air(vec3 c, vec3 w){ vec3 d=w-cameraPosition; float L=length(d); d/=L; float n=n3(vec3(w.x*.22+uT*.05,w.z*.5-uT*.012,w.y*.1)), y=max(0.,w.y-4.7);
  float f=(1.-exp(-y*.075*(.3+1.3*n)))*smoothstep(9.5,1.5,w.z-n*2.+y*.02); vec3 fog=mix(vec3(.085,.026,.034),vec3(.014,.040,.066),smoothstep(.5,5.,w.z)); fog*=.55+y*.085; /* the glow of the town, further back */ c=mix(c,fog,f);
  for(int i=0;i<3;i++){ vec3 q=cameraPosition-uGl[i]; float b=dot(d,q), s=inversesqrt(max(dot(q,q)-b*b,.05)); c+=uGc[i]*s*(atan((L+b)*s)-atan(b*s))*(.55+.9*n); } return c; }
`
// light bent by the water, drawn as bright threads where two moving folds cross
const CAUS = `float caus(vec2 p){ float a=texture2D(uN,p*.11+vec2(uT*.011,uT*.007)).r, b=texture2D(uN,p*.13-vec2(uT*.009,-uT*.012)+.4).g, c=texture2D(uN,p*.06+vec2(-uT*.006,uT*.010)).b; a=1.-abs(a*2.-1.); b=1.-abs(b*2.-1.); return pow(a*b,7.)*3.2+pow(a,16.)*.5*c; }
`
const NOISE = N3 + AIR + CAUS + `varying vec3 vP; varying float vAO, vR;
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
  wall: [{ color: 0xc42206, roughness: .2, clearcoat: 1, clearcoatRoughness: .07, specularIntensity: .7, ripple: 1 }, 'c*=mix(vec3(.78,.62,.7),vec3(1.10,1.2,1.1),r);rough=mix(.10,.32,n3(p*5.));h=.010*n3(p*3.+r*40.);'],
  grout: [{ color: 0x47110b, roughness: .95, clearcoat: 1, clearcoatRoughness: .05, floor: 2 }, 'c*=mix(.7,1.2,n3(p*40.))*mix(1.,.5,wet);'],
  bed: [{ color: 0xb01d08, roughness: .5, pool: 1 }, 'c*=mix(vec3(.74,.60,.7),vec3(1.12,1.2,1.1),r)*mix(.6,1.1,n3(p*4.));'],
  stone: [{ color: 0x8a8078, roughness: .45, pool: 1 }, 'float a=n3(p*7.+r*30.);c=mix(vec3(.10,.085,.08),vec3(.46,.40,.34),a*.7+r*.5)*mix(.7,1.1,n3(p*40.));h=.02*n3(p*18.);'],
  mortar: [{ color: 0x2a0b08, roughness: .9, pool: 1 }, ''],
  wood: [{ color: 0x8a5228, roughness: .55 }, 'vec3 q=vec3(p.x*1.6+r*31.,p.y*34.,p.z*30.+r*17.);float a=n3(q),b=n3(vec3(p.x*.9+r*9.,p.y*9.+.9*n3(vec3(p.x*2.,p.y*6.,r*20.)),r*5.));float ring=abs(fract(b*7.)-.5)*2.;float cut=smoothstep(.10,.0,ring);c=mix(vec3(.115,.048,.018),vec3(.40,.205,.082),a*.55+ring*.45)*mix(.75,1.12,r);c*=1.-.6*cut;h=.012*a+.016*ring-.02*cut;rough=mix(.34,.7,a);'],
}
const made = {}
function surface(name) {
  if (made[name]) return made[name]
  const [{ glow = 0, floor: fl = 0, roe = 0, pool = 0, ripple = 0, ...par }, code] = SURF[name] ?? SURF['urushi black'], m = new THREE.MeshPhysicalMaterial(par)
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
    s.fragmentShader = s.fragmentShader.replace('#include <common>', '#include <common>\nvarying vec3 vW; uniform vec4 uBox[5]; uniform sampler2D uMir; uniform vec2 uRes; uniform float uMirOn;\n' + NOISE + `
      float under(vec3 w){ float o=1.; for(int i=0;i<5;i++){ vec4 b=uBox[i]; if(b.w<.5) continue; vec2 q=abs(w.xy-b.xy)-.83; float d=length(max(q,0.))+min(max(q.x,q.y),0.)-.17, z=max(b.z,0.); o*=1.-.86*exp(-z*1.5)*(1.-smoothstep(-.12-z*.4,.10+.55+z*.9,d))*(d<0.?1.:exp(-max(d,0.)*2.6/(1.+z))); } return o; }`)
      .replace('#include <roughnessmap_fragment>', `float rough=roughness, h=0., wet=0.; ${fl ? 'wet=smoothstep(.50,.575,texture2D(uN,vW.xy*.085+.13).b+.10*(texture2D(uN,vW.xy*.4).r-.5));' : ''} wetness=wet; { vec3 p=vP, c=diffuseColor.rgb; float r=vR; ${body} diffuseColor.rgb=c; bumpH=h; } float roughnessFactor=rough;`)
      .replace('void main() {', 'float bumpH=0., wetness=0.;\nvoid main() {')
      .replace('#include <normal_fragment_maps>', `${/h=/.test(body) ? 'normal=lift(normal,-vViewPosition,bumpH,faceDirection);' : ''}`)
      .replace('#include <aomap_fragment>', `
        float ao=vAO; ${fl ? 'ao*=under(vW);' : ''}
        float nv=saturate(dot(geometryNormal,geometryViewDir));
        bool lacquerSky=false; reflectedLight.indirectDiffuse*=ao; reflectedLight.indirectSpecular*=saturate(pow(nv+ao,2.)-1.+ao); ${pool ? 'reflectedLight.directDiffuse*=.55+1.9*caus(vW.xy*1.15+vW.z); reflectedLight.indirectDiffuse*=.8; { float dep=saturate((-.18-vW.z)*2.6); vec3 tint=mix(vec3(1.),vec3(.50,.66,.74),dep); reflectedLight.directDiffuse*=tint; reflectedLight.indirectDiffuse*=tint; }' : ''}${ripple ? 'reflectedLight.indirectDiffuse+=diffuseColor.rgb*vec3(1.,.8,.62)*caus(vec2(vW.x*1.5,vW.z*2.6))*.62*exp(-max(vW.z,0.)*1.1);' : ''} reflectedLight.directDiffuse*=mix(1.,ao,${fl ? .62 : .35});
        ${name === 'urushi black' || name === 'gold' ? `{ vec3 I=normalize(vW-cameraPosition), N=normalize((vec4(normal,0.)*viewMatrix).xyz), D=reflect(I,N); float tf=D.z<-.001?-vW.z/D.z:1e3, tw=D.y>.001?(4.5-vW.y)/D.y:1e3, tt=min(tf,tw); if(tt<60.){ vec3 q=vW+D*tt; bool F=tf<tw; vec2 g=F?vec2(q.x,q.y-.02)/1.36:vec2(q.x,q.z-.34)/.82; vec2 e=abs(fract(g+.5)-.5); if(!F&&q.z>2.4) { lacquerSky=true; } vec2 fw=min(fwidth(g),.25); float w=.012+.010*tt+.8*max(fw.x,fw.y); float line=smoothstep(.485-w,.485+w*.4,max(e.x,e.y)); vec3 hit=F?q:vec3(q.x,q.y,q.z); float lit=F?1.25/(1.+.030*dot(q.xy-vec2(-.6,-.6),q.xy-vec2(-.6,-.6))):.95/(1.+.05*dot(q.xz-vec2(-2.,2.),q.xz-vec2(-2.,2.))); float bev=smoothstep(.40,.47,max(e.x,e.y))*(1.-line); vec3 col=mix(vec3(.80,.045,.014)*(1.+.8*bev),vec3(.05,.008,.005),line)*lit*.8; if(lacquerSky) col=mix(vec3(.10,.03,.04),vec3(.02,.05,.08),smoothstep(2.4,7.,q.z)); float f=.045+.955*pow(1.-saturate(dot(-I,N)),5.);
          ${name === 'gold' ? 'reflectedLight.indirectSpecular=mix(reflectedLight.indirectSpecular,col*diffuseColor.rgb*1.1,.45*ao);' : `clearcoatSpecularIndirect=mix(clearcoatSpecularIndirect,col*1.5*f/max(material.clearcoat,.1),.94);`} } }` : ''}
        #ifdef USE_CLEARCOAT
        clearcoatSpecularIndirect*=mix(.25,1.,ao);
        #endif
        ${fl ? `if(uMirOn>.5){ vec2 uv=gl_FragCoord.xy/uRes; uv.x=1.-uv.x; vec3 vn=normalize((viewMatrix*vec4(0.,0.,1.,0.)).xyz); uv+=(normal-vn).xy*vec2(-.10,.16); vec4 m=texture2D(uMir,clamp(uv,.002,.998),mix(2.4,.0,wetness)); float f=mix(.05,.12,wetness)+.92*pow(1.-nv,5.); clearcoatSpecularIndirect=mix(clearcoatSpecularIndirect,m.rgb*f*1.3,m.a); } ${fl === 2 ? 'clearcoatSpecularIndirect*=wetness; clearcoatSpecularDirect*=wetness;' : ''}` : ''}
        ${glow ? `reflectedLight.indirectDiffuse+=diffuseColor.rgb*${glow.toFixed(3)}*ao;` : ''}
        ${roe ? 'float core=smoothstep(.55,1.,dot(normalize(normal+vec3(.28,.30,0.)),geometryViewDir)); reflectedLight.indirectDiffuse+=(vec3(.95,.14,.006)*(.04+.30*pow(nv,3.))+vec3(1.,.26,.03)*pow(1.-nv,2.)*.22)*ao; reflectedLight.indirectDiffuse*=mix(1.,.72,core);' : ''}`)
  }
  const old = m.onBeforeCompile; m.onBeforeCompile = (s) => { old(s); s.fragmentShader = s.fragmentShader.replace('#include <opaque_fragment>', `${fl || pool || ripple ? '' : '{ float e=pow(1.-saturate(dot(normalize(normal),normalize(vViewPosition))),3.5); vec3 N=normalize((vec4(normal,0.)*viewMatrix).xyz); outgoingLight+=vec3(.10,.26,.34)*e*saturate(N.y*.7+.35)*vAO; }'} outgoingLight=air(outgoingLight,vW);\n#include <opaque_fragment>`) }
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

/* ---------- the courtyard: wet red tiles, a pool with stones in it, a low wall, lanterns, neon, rooftops in the fog ---------- */
async function room(scene, all) {
  let s = 31; const r = () => (s = (s * 16807) % 2147483647) / 2147483647, g = (k) => (r() + r() + r() - 1.5) * k * 2
  const slab = (p, gap, n, deep) => { const G = new THREE.PlaneGeometry(2, 2, n, n), a = G.attributes.position, w = (p - gap) / 2; for (let i = 0; i < a.count; i++) { const k = (t) => Math.sign(t) * (1 - (1 - Math.abs(t)) ** 1.8), x = k(a.getX(i)), y = k(a.getY(i)), e = clamp((1 - Math.abs(x) ** 9) * (1 - Math.abs(y) ** 9)) ** .42; a.setXYZ(i, x * w, y * w, deep * e - deep) } G.computeVertexNormals(); return G }
  const add = (G, mat, list, to = scene) => { const m = new THREE.InstancedMesh(G, surface(mat), list.length); list.forEach((x, i) => m.setMatrixAt(i, x)); G.setAttribute('aR', new THREE.InstancedBufferAttribute(Float32Array.from(list, r), 1)); G.setAttribute('aAO', new THREE.InstancedBufferAttribute(new Float32Array(list.length).fill(1), 1)); m.receiveShadow = true; m.frustumCulled = false; to.add(m); return m }
  const E = new THREE.Euler(), one = V(1, 1, 1), at = (x, y, z, a = 0, b = 0, c = 0, k = one) => new THREE.Matrix4().compose(V(x, y, z), new THREE.Quaternion().setFromEuler(E.set(a, b, c)), k), under = []
  const keep = (m) => { under.push(m); return m }
  const F = [], B = [], L = []
  for (let a = -9; a <= 9; a++) for (let b = -8; b <= 3; b++) { const x = a * 1.36, y = b * 1.36 + .02, p = inPool(x, y);(p ? B : F).push(at(x, y, p ? BED : FLOOR - .001, g(.0045), g(.0045), g(.003))) }
  for (let b = -8; b <= 1; b++) B.push(at(EX, b * 1.36 + .02, FLOOR - .25, PI / 2, -PI / 2, 0, V(1, .36, 1)))
  for (let a = -12; a <= 14; a++) for (let b = -1; b < 3; b++) L.push(at(a * .82, 4.5, FLOOR + .34 + b * .82, PI / 2 + g(.026), g(.026), g(.006)))
  const T = slab(1.36, .034, 8, .07); keep(add(T, 'tile', F)); keep(add(T.clone(), 'bed', B)); add(slab(.82, .03, 7, .085), 'wall', L)
  const flat = (w, h, p, rx, m) => { const x = new THREE.Mesh(new THREE.PlaneGeometry(w, h), surface(m)); x.position.set(...p); x.rotation.x = rx; x.receiveShadow = true; scene.add(x); return x }
  keep(flat(16, 16, [EX + 8, EY - 8, FLOOR - .05], 0, 'grout')); keep(flat(40, 24, [0, -5, BED - .05], 0, 'mortar')); flat(40, 3, [0, 4.55, .75], PI / 2, 'mortar')
  // pebbles in the pool
  const peb = new THREE.IcosahedronGeometry(1, 2); { const a = peb.attributes.position; for (let i = 0; i < a.count; i++) { const x = a.getX(i), y = a.getY(i), z = a.getZ(i), h = 1 + .16 * sin(x * 2.3 + y * 1.7) + .08 * sin(z * 4 + x * 3); a.setXYZ(i, x * h, y * h * .8, z * h * .55) } peb.computeVertexNormals() }
  const S = []; while (S.length < 150) { const x = -9 + r() * 17, y = -8 + r() * 12.2; if (!inPool(x - .2, y + .2) || !inPool(x + .25, y - .25)) continue; if (n2(x * .8, y * .8) < .42 && r() < .85) continue; const k = .07 + r() ** 2 * .2; S.push(at(x, y, BED + k * .4, g(.2), g(.2), r() * 6, V(k, k, k))) }
  function n2(x, y) { return .5 + .5 * sin(x * 2.1 + 1.3 * sin(y * 1.7)) * cos(y * 1.9 + .8 * sin(x * 1.1)) }
  keep(add(peb, 'stone', S))
  // the board it stands on: seven planks, which spread when the box is laid out
  const slat = new THREE.BoxGeometry(2.66, .355, .1, 1, 6, 2); { const a = slat.attributes.position; for (let i = 0; i < a.count; i++) { const y = a.getY(i), z = a.getZ(i); if (z > .04) a.setZ(i, z - .012 * (Math.abs(y) / .1775) ** 6) } slat.computeVertexNormals() }
  const deck = new THREE.Group(); scene.add(deck); const planks = add(slat, 'wood', Array.from({ length: 7 }, (_, i) => at(g(.012), (i - 3) * .378, -.052, 0, 0, g(.002))), deck); planks.castShadow = true
  // crumbs, a little spilt rice, some sesame
  const spill = (geo, mat, n, sx, sy, z, k) => { const l = []; while (l.length < n) { const x = g(sx), y = g(sy) - .8; if (max(Math.abs(x), Math.abs(y)) < 1.4 || inPool(x - .1, y + .1)) continue; const q = k * (.6 + r() * .9); l.push(at(x, y, FLOOR + z * q / k, g(.2), g(.2), r() * 6, V(q, q, q))) } return keep(add(geo, mat, l)) }
  spill(new THREE.IcosahedronGeometry(1, 0), 'crumb', 30, 2.4, 2, .016, .022); spill(grainShape(), 'rice', 18, 3, 2.6, .013, 1.25); spill(SHAPE.seed(), 'sesame', 26, 2.4, 1.8, .009, 2)

  const mat = (vs, fs, o = {}) => new THREE.ShaderMaterial({ uniforms: { ...U, ...(o.u ?? {}) }, vertexShader: vs, fragmentShader: '#define saturate(a) clamp(a,0.,1.)\n' + N3 + AIR + fs, side: o.side ?? THREE.FrontSide, transparent: !!o.clear, depthWrite: !o.clear })
  const VW = 'varying vec3 vW, vN; varying vec2 vU; attribute vec3 color; varying vec3 vC; void main(){ vec4 w=modelMatrix*vec4(position,1.); vW=w.xyz; vN=normalize(mat3(modelMatrix)*normal); vU=uv; vC=color; gl_Position=projectionMatrix*viewMatrix*w; }'
  // the water
  { const h = new THREE.Shape([[-14, -12], [EX + .02, -12], [EX + .02, EY - .02], [14, EY - .02], [14, 4.46], [-14, 4.46]].map((p) => new THREE.Vector2(...p))), m = new THREE.Mesh(new THREE.ShapeGeometry(h), mat(VW, `varying vec3 vW; uniform sampler2D uMir; uniform vec2 uRes; uniform float uMirOn; uniform vec3 uDrop[6];
      void main(){ vec2 p=vW.xy, n=vec2(0.); for(int i=0;i<4;i++){ float f=float(i); vec2 d=vec2(cos(f*2.1+.4),sin(f*2.1+.4)); float k=3.1+f*2.3; n+=d*cos(dot(p,d)*k+uT*(.9+.35*f)+f*1.7)*(.030-.005*f); } n+=(texture2D(uN,p*.35+uT*.013).rg-.5)*.06;
        for(int i=0;i<6;i++){ vec2 q=p-uDrop[i].xy; float a=uDrop[i].z, d=length(q)+1e-4, x=d-1.15*a; if(a<4.) n+=q/d*sin(x*20.)*exp(-x*x*22.)*exp(-a*1.05)*.55; }
        vec3 N=normalize(vec3(-n,1.)), I=normalize(vW-cameraPosition); float c=saturate(dot(-I,N)), f=.05+.95*pow(1.-c,4.2); vec2 uv=gl_FragCoord.xy/uRes; uv.x=1.-uv.x; uv+=n*vec2(.16,-.30);
        vec4 m=uMirOn>.5?texture2D(uMir,clamp(uv,.003,.997)):vec4(.05,.03,.04,1.); vec3 D=reflect(I,N), K=normalize(vec3(-4.4,-2.2,6.6)-vW); float sp=pow(saturate(dot(D,K)),420.)*6.+pow(saturate(dot(D,K)),40.)*.05; vec3 col=m.rgb*f*1.35+vec3(1.,.88,.72)*sp+vec3(.004,.010,.013); float a=saturate(f+.16);
        gl_FragColor=vec4(air(col/a,vW),a); }`, { clear: true })); m.position.z = WATER; m.frustumCulled = false; scene.add(keep(m)) }
  // night, and rooftops further and further into the fog
  const quadAt = (w, h, p) => { const q = new THREE.PlaneGeometry(w, h).rotateX(PI / 2); q.translate(...p); return q }
  const sky = new THREE.Mesh(quadAt(140, 50, [10, 40, 14]), mat(VW, `varying vec3 vW; void main(){ vec3 c=mix(vec3(.030,.040,.062),vec3(.006,.013,.026),smoothstep(3.,20.,vW.z)); vec2 m=vW.xz-vec2(12.6,6.5); float d=length(m); c+=vec3(.85,.72,.55)*smoothstep(1.75,1.66,d)*(.30+.30*texture2D(uN,m*.09).r)+vec3(.22,.14,.10)*exp(-max(d-1.7,0.)*.5); gl_FragColor=vec4(air(c,vec3(vW.x,13.,vW.z)),1.); }`)); sky.frustumCulled = false; scene.add(sky)
  { const P = [], C = [], tri = (a, b, c, col) => { P.push(...a, ...b, ...c); C.push(...col, ...col, ...col) }, quad = (x0, x1, z0, z1, y, col) => { tri([x0, y, z0], [x1, y, z0], [x1, y, z1], col); tri([x0, y, z0], [x1, y, z1], [x0, y, z1], col) }
    for (const [y, n, base, k] of [[27, 13, 2.4, 1.5], [20, 13, 1.7, 1.25], [14, 12, 1.0, 1], [9.4, 9, .2, .85]]) for (let i = 0; i < n; i++) {
      const w = (2.1 + r() * 1.7) * k, x = (i - n * .36) * 3.05 * k * (1 + y * .006) + g(.5), h = base + r() * 1.5 * k, wall = [.012, .009, .012], roof = [.010, .012, .018], fl = 1 + (r() * 2.4 | 0)
      for (let f = 0; f < fl; f++) { const W = w * (1 - f * .2), z = h + f * 1.05 * k; quad(x - W * .5, x + W * .5, f ? z - .1 : -3, z + .1, y + .02, wall)
        const N = 8, e = W * .78, up = .62 * k, prof = (t) => up * (1 - t) ** 1.55 + .16 * k * t ** 6; for (let q = 0; q < N; q++) for (const d of [-1, 1]) { const a = q / N, b = (q + 1) / N, A = [x + d * a * e, y, z + prof(a)], D = [x + d * b * e, y, z + prof(b)]; tri(A, D, [D[0], y, z + prof(b) * .3 - .02], roof); tri(A, [D[0], y, z + prof(b) * .3 - .02], [A[0], y, z + prof(a) * .3 - .02], roof) }
        for (let q = 0; q < 4; q++) if (r() < .62) { const c = r() < .8 ? [1.5, .62, .20] : [.35, .75, .85], b = .35 + r() * .9, X = x + (q - 1.5) * W * .22, Z = z - (f ? .02 : .62 * k); if (f && r() < .5) continue; quad(X - .075 * k, X + .075 * k, Z - .12 * k, Z + .10 * k, y - .02, c.map((v) => v * b)) } } }
    const G = new THREE.BufferGeometry().setAttribute('position', new THREE.Float32BufferAttribute(P, 3)).setAttribute('color', new THREE.Float32BufferAttribute(C, 3)); G.setAttribute('normal', new THREE.Float32BufferAttribute(new Float32Array(P.length), 3)); G.setAttribute('uv', new THREE.Float32BufferAttribute(new Float32Array(P.length / 3 * 2), 2))
    const m = new THREE.Mesh(G, mat(VW, 'varying vec3 vW, vC; void main(){ gl_FragColor=vec4(air(vC,vW),1.); }', { side: THREE.DoubleSide })); m.frustumCulled = false; scene.add(m) }
  // the neon: one bent tube a letter
  const neonAt = V(3.35, 4.36, 3.05), uOn = { value: 1 }
  { const line = (p) => new THREE.CatmullRomCurve3(p.map(([x, y]) => V((x - 1.55) * .7, 0, (y - .55) * .7)), false, 'catmullrom', .35), G = new THREE.Group()
    const M = mat(VW, 'varying vec3 vW,vN; uniform float uOn; void main(){ float k=saturate(dot(normalize(cameraPosition-vW),vN)); gl_FragColor=vec4(air(mix(vec3(3.4,.16,.42),vec3(9.,4.2,4.6),k*k)*uOn+vec3(.05,.03,.035),vW),1.); }', { u: { uOn } })
    for (const p of [[[0, 1], [.2, .06], [.42, .78], [.64, .06], [.86, 1]], [[1.02, 1.62], [1.0, .8], [1, .02]], [[1, .55], [1.18, .92], [1.42, .86], [1.48, .5], [1.47, .02]], [[1.68, .98], [1.74, .5], [1.92, .28], [2.1, .5], [2.2, .98]], [[2.2, .98], [2.14, .2], [2, -.36], [1.72, -.4]], [[2.44, 1.3], [2.6, 1.58], [2.88, 1.5], [2.9, 1.16], [2.7, .86], [2.67, .46]], [[2.66, .1], [2.67, .02]]]) { const m = new THREE.Mesh(new THREE.TubeGeometry(line(p), 28, .034, 8), M); G.add(m); const back = new THREE.Mesh(new THREE.TubeGeometry(line(p), 20, .05, 5), surface('sesame')); back.position.y = .1; G.add(back) }
    const bar = (w, x, z) => { const m = new THREE.Mesh(new THREE.BoxGeometry(w, .05, .05), surface('sesame')); m.position.set(x, .16, z); G.add(m) }; bar(2.5, 0, .1); bar(2.5, 0, -.36); for (const x of [-.95, .95]) { const m = new THREE.Mesh(new THREE.BoxGeometry(.06, .06, 1.6), surface('sesame')); m.position.set(x, .17, -.62); G.add(m) } G.position.copy(neonAt); scene.add(G) }
  // paper lanterns on a string
  const face = document.createElement('canvas'); face.width = 512; face.height = 256; { const c = face.getContext('2d'); try { await document.fonts.load('150px "Lunch Cut"', '4') } catch {} c.fillStyle = '#fff'; c.fillRect(0, 0, 512, 256); c.fillStyle = '#000'; c.font = '190px "Lunch Cut",Arial Black,sans-serif'; c.textAlign = 'center'; c.textBaseline = 'middle'; for (const x of [0, 256, 512]) c.fillText('4', x, 134) }
  const tx = new THREE.CanvasTexture(face); tx.wrapS = THREE.RepeatWrapping
  const paper = mat(VW, `varying vec3 vW,vN; varying vec2 vU; uniform sampler2D tF; void main(){ vec3 N=normalize(vN), D=normalize(cameraPosition-vW); float k=saturate(dot(N,D)), rib=abs(fract(vU.y*13.)-.5)*2., ink=1.-texture2D(tF,vU).r, h=vU.y;
      float body=pow(k,1.25)*(.35+.65*exp(-pow((h-.42)*2.6,2.))), fib=.82+.36*texture2D(uN,vU*vec2(5.,2.)).r; vec3 c=mix(vec3(.62,.030,.006),vec3(2.5,.72,.14),body)*fib; c*=mix(1.,.55,smoothstep(.72,1.,rib)); c*=mix(vec3(1.),vec3(.10,.035,.03),ink*.94); gl_FragColor=vec4(air(c,vW),1.); }`, { u: { tF: { value: tx } } })
  const bulb = new THREE.LatheGeometry(Array.from({ length: 53 }, (_, i) => { const t = i / 52, z = t * 2 - 1, rib = .985 + .015 * cos(t * 13 * 2 * PI); return new THREE.Vector2(.37 * (1 - Math.abs(z) ** 3.2) ** .5 * .86 * rib + .13, z * .43) }), 40).rotateX(PI / 2), cap = new THREE.CylinderGeometry(.15, .15, .07, 20).rotateX(PI / 2)
  const lamps = [[-3.35, 3.7, 3.35, 1], [.55, 4.1, 3.5, .82], [6.35, 3.9, 3.3, 1.05], [9.4, 4.3, 3.45, .8], [-6.6, 4.2, 3.4, .85]].map(([x, y, z, k], i) => { const G = new THREE.Group(), m = new THREE.Mesh(bulb, paper); m.position.z = -.62; m.rotation.z = .5 + i * .3; G.add(m); for (const q of [-.18, -1.06]) { const c = new THREE.Mesh(cap, surface('sesame')); c.position.z = q; G.add(c) } const w = new THREE.Mesh(new THREE.CylinderGeometry(.008, .008, .3, 5).rotateX(PI / 2), surface('sesame')); w.position.z = -.02; G.add(w); const t = new THREE.Mesh(new THREE.CylinderGeometry(.03, .045, .26, 8).rotateX(PI / 2), surface('plum')); t.position.z = -1.22; G.add(t); G.scale.setScalar(k); G.position.set(x, y, z); scene.add(G); return { G, k, a: [0, 0], v: [0, 0], at: V(x, y, z - .62 * k), ph: i * 1.7 } })
  { const p = lamps.map((l) => l.G.position).sort((a, b) => a.x - b.x), pts = []; for (let i = 0; i < p.length - 1; i++) for (let k = 0; k < 6; k++) { const t = k / 6, q = p[i].clone().lerp(p[i + 1], t); q.z += .12 - .9 * t * (1 - t) + (t ? 0 : 0); pts.push(q) } pts.push(p.at(-1).clone().setZ(p.at(-1).z + .12)); const m = new THREE.Mesh(new THREE.TubeGeometry(new THREE.CatmullRomCurve3(pts), 90, .012, 5), surface('sesame')); m.frustumCulled = false; scene.add(m) }

  let on = 1, seq = []
  return {
    under, neonAt, lamps,
    board(q, spin) { const [x, y, k] = q ?? [0, 0, 1], c = cos(spin), n = sin(spin); deck.position.set(x * c - y * n, x * n + y * c, 0); deck.rotation.z = spin; deck.scale.set(k, k, 1) },
    swing(i, v) { const l = lamps[i]; l.v[0] += v[0]; l.v[1] += v[1] }, flick() { on = on > .5 ? 0 : 1; seq = on ? [.7, .1, .9, .2, 1] : [.3, .9, .1, 0] },
    busy: () => lamps.some((l) => Math.abs(l.v[0]) + Math.abs(l.v[1]) > .25),
    tick(t, dt, push, { pink, warm, U }) {
      if (seq.length && (uOn.w = (uOn.w ?? 0) + dt) > .06) { uOn.w = 0; uOn.value = seq.shift() } const hum = uOn.value * (.96 + .04 * sin(t * 31) * sin(t * 7.3)); pink.intensity = 26 * hum
      for (const l of lamps) { for (const k of [0, 1]) { l.v[k] += (-l.a[k] * 7.5 - l.v[k] * .75 + (k ? 0 : push) + .10 * sin(t * .8 + l.ph + k * 2)) * dt; l.a[k] = clamp(l.a[k] + l.v[k] * dt, -.9, .9) } l.G.rotation.set(l.a[1], -l.a[0], 0); l.at.set(l.G.position.x - sin(l.a[0]) * .62 * l.k, l.G.position.y + sin(l.a[1]) * .62 * l.k, l.G.position.z - .62 * l.k) }
      warm.position.set(lamps[0].at.x + .3, lamps[0].at.y - .9, lamps[0].at.z - .3)
      const gl = U.uGl.value, gc = U.uGc.value; gl[0].copy(neonAt); gc[0].set(.040, .0034, .0085).multiplyScalar(hum); gl[1].copy(lamps[0].at); gc[1].set(.026, .0090, .0022); gl[2].copy(lamps[2].at); gc[2].set(.026, .0090, .0022)
    },
  }
}

export async function lunchbox(canvas, { touch = false, calm = false, onprogress = () => {} } = {}) {
  let R; try { R = new THREE.WebGLRenderer({ canvas, antialias: false, powerPreference: 'high-performance' }) } catch { return null }
  const res = await fetch(new URL('box.json', import.meta.url)); if (!res.ok) return null
  const total = 2211271, parts = []; let got = 0; if (res.body?.getReader) { const rd = res.body.getReader(); for (;;) { const { done, value } = await rd.read(); if (done) break; parts.push(value); got += value.length; onprogress(min(.9, got / total * .9)) } }
  const text = atob((parts.length ? JSON.parse(await new Blob(parts).text()) : await res.json()).box), buf = new ArrayBuffer(text.length), byte = new Uint8Array(buf); for (let i = 0; i < text.length; i++) byte[i] = text.charCodeAt(i)
  R.shadowMap.enabled = true; R.shadowMap.type = THREE.PCFShadowMap; R.toneMapping = THREE.NoToneMapping; R.info.autoReset = false; U.uN.value = noisePicture()
  const scene = new THREE.Scene(), G = unpack(buf), all = new THREE.Group(); scene.background = new THREE.Color(.02, .02, .03); for (const k in G) { G[k].rotation.order = 'ZYX'; all.add(G[k]) } scene.add(all); U.uMir.value = null; const yard = await room(scene, all, U)

  // light: a warm lamp high on the left, a cool edge from the night behind, and whatever the neon and lanterns throw
  const spot = (col, w, p, t, a, pen) => { const l = new THREE.SpotLight(new THREE.Color(...col), w, 0, a, pen, 2); l.position.set(...p); l.target.position.set(...t); scene.add(l, l.target); return l }
  const key = spot([1, .90, .78], 275, [-4.4, -2.2, 6.6], [.1, .2, .7], .62, 1), rim = spot([.62, .84, 1], 60, [4.6, 3.3, 4.2], [0, 0, 1.1], .6, .8), front = spot([1, .86, .76], 46, [3.5, -8, 4.5], [0, 0, 1], .6, 1)
  key.castShadow = true; Object.assign(key.shadow, { bias: -.0004, normalBias: .012, radius: 3.2, autoUpdate: false }); key.shadow.mapSize.set(touch ? 1024 : 1536, touch ? 1024 : 1536); key.shadow.camera.near = 2; key.shadow.camera.far = 16
  const pink = new THREE.PointLight(new THREE.Color(1, .10, .20), 26, 14, 2), warm = new THREE.PointLight(new THREE.Color(1, .42, .12), 20, 12, 2); pink.position.copy(yard.neonAt).setY(yard.neonAt.y - .5); warm.position.set(-3.1, 2.4, 2.5); scene.add(pink, warm)
  // the lamp is soft because it is in a few places at once. Each place keeps its own shadow picture, redrawn only when something moved
  const SETS = touch ? 4 : 8, sets = Array.from({ length: SETS + 1 }, (_, i) => ({ map: null, matrix: new THREE.Matrix4(), at: i ? [((i * .7549) % 1 - .5) * 1.8, ((i * .5698) % 1 - .5) * 1.8] : [0, 0], rev: -1 })); let rev = 0
  function lampAt(i) { const q = sets[i], sh = key.shadow; key.position.set(-4.4 + q.at[0], -2.2 + q.at[1], 6.6); sh.map = q.map; sh.radius = i ? 2 : 3.6; if (q.rev !== rev) { sh.needsUpdate = true; return () => { q.map = sh.map; q.matrix.copy(sh.matrix); q.rev = rev } } sh.matrix.copy(q.matrix); return () => {} }
  // what the lacquer sees: softboxes and a dim room, then the tiles themselves
  const env = new THREE.Scene(), panel = (w, h, p, t, c) => { const x = new THREE.Mesh(new THREE.PlaneGeometry(w, h), new THREE.MeshBasicMaterial({ color: new THREE.Color(...c), side: THREE.DoubleSide })); x.position.set(...p); x.up.set(0, 0, 1); x.lookAt(...t); env.add(x) }
  env.add(new THREE.Mesh(new THREE.SphereGeometry(40, 32, 16), new THREE.ShaderMaterial({ side: THREE.BackSide, depthWrite: false, vertexShader: 'varying vec3 d; void main(){ d=normalize(position); gl_Position=projectionMatrix*modelViewMatrix*vec4(position,1.); }', fragmentShader: 'varying vec3 d; void main(){ vec3 n=normalize(d); vec3 c=mix(vec3(.10,.05,.035),vec3(.085,.10,.15),smoothstep(-.2,.8,n.y)); c=mix(c,vec3(.12,.13,.16),smoothstep(.3,1.,n.z)); gl_FragColor=vec4(c,1.); }' })))
  panel(1.9, 1.9, [-4.4, -2.2, 6.6], [0, 0, .9], [30, 27, 24]); panel(.8, 2.6, [4.6, 3.3, 4.2], [0, 0, 1], [16, 15, 13]); panel(3.6, 3.6, [3.5, -8, 4.5], [0, 0, 1], [1.5, 1.6, 2.1]); panel(.5, .5, [-2.35, 2.35, 5.1], [-2.35, 2.35, 0], [60, 36, 16])
  for (const x of [-8.2, -6.9, -1.4, -.1, 5.2, 6.5]) for (const z of [3.6, 5]) panel(.3, .3, [x, -6.5, z], [x * .8, 4.6, 3], [34, 26, 17])
  const red = (w, h, p, rx, c) => { const m = new THREE.Mesh(new THREE.PlaneGeometry(w, h), new THREE.MeshBasicMaterial({ color: new THREE.Color(...c), side: THREE.DoubleSide })); m.position.set(...p); m.rotation.x = rx; env.add(m) }
  { const pm = new THREE.PMREMGenerator(R); red(60, 20, [0, -5.4, -.9], 0, [.26, .015, .008]); red(60, 3.4, [0, 4.6, .8], PI / 2, [.24, .012, .006]); panel(2.2, 1, [2.6, 4.4, 3.2], [0, 0, 1], [4.4, .5, .9]); scene.environment = pm.fromScene(env, 0, .1, 100, { size: 256, position: V(0, 0, 1.2) }).texture; pm.dispose() }
  scene.environmentIntensity = .62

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
    void main(){ vec3 x=texture2D(a,v).rgb*ev; x+=texture2D(b,v).rgb*.17+texture2D(c,v).rgb*vec3(.26,.20,.19); x*=1.62; vec2 d=v*2.-1.; x*=1.-.34*pow(clamp(d.x*d.x*.8+d.y*d.y*.7,0.,1.6),1.5); x*=dim;
      x=clamp(tone(x),0.,1.); vec3 s=mix(12.92*x,1.055*pow(max(x,1e-5),vec3(1./2.4))-.055,step(.0031308,x)); float l=dot(s,vec3(.333)); s+=(h(gl_FragCoord.xy)+h(gl_FragCoord.xy+71.)-1.)*.016*(1.-abs(2.*l-1.)*.6)+(h(gl_FragCoord.xy+13.)-.5)/255.; gl_FragColor=vec4(s,1.); }`, { a: null, b: null, c: null, seed: 0, asp: 1, ev: 1, dim: 1 })

  /* ---------- camera and pose, both plain numbers ---------- */
  const cam = new THREE.PerspectiveCamera(20, 1, .1, 90), eye = new THREE.PerspectiveCamera(20, 1, .1, 90), mc = new THREE.PerspectiveCamera(); cam.up.set(0, 0, 1); eye.matrixAutoUpdate = mc.matrixAutoUpdate = false
  let W = 1, HH = 1, view = { t: [0, 0, 1.27], d: 11.6, az: -30, el: 19, x: 0, y: 0, f: .012 }, dim = 1, ev = 1, spin = 0
  const phi = (() => { let x = 2; for (let i = 0; i < 40; i++) x = (1 + x) ** (1 / 10); return x })(), rd = (i, k) => (.5 + (phi ** -(k + 1) % 1) * (i + 1)) % 1
  const ORDER = ['lid', 't1', 't2', 't3', 't4'], food = Object.values(G).flatMap((g) => g.children.filter((m) => m.userData.food))
  let was = ''
  function place(p) {
    const now = JSON.stringify([ORDER.map((k) => p[k]), p.board, spin.toFixed(4)]); if (now !== was) { was = now; rev++ } yard.board(p.board, spin)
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
    // the water's reflection: the same courtyard seen from under the floor
    U.uMirOn.value = 0
    if (!low && view.el < 72) { eye.matrixWorld.extractBasis(X, Y, Z); P.setFromMatrixPosition(eye.matrixWorld); X.z *= -1; Y.z *= -1; Z.z *= -1; P.z = 2 * FLOOR - P.z; mc.matrix.makeBasis(X.negate(), Y, Z).setPosition(P); mc.projectionMatrix.copy(eye.projectionMatrix); mc.projectionMatrix.elements[8] *= -1; mc.projectionMatrixInverse.copy(mc.projectionMatrix).invert(); mc.updateMatrixWorld(true)
      // nothing under the floor, and no food: from down there the trays hide it
      const off = due ? [] : food.filter((m) => m.visible), plain = due ? food.filter((m) => m.visible && m.userData.lod && m.geometry === m.userData.lod[0]) : []; for (const m of plain) m.geometry = m.userData.lod[1]; for (const o of yard.under) o.visible = false; for (const m of off) m.visible = false; R.setRenderTarget(mir); R.render(scene, mc); for (const o of yard.under) o.visible = true; for (const m of off) m.visible = true; for (const m of plain) m.geometry = m.userData.lod[0]; U.uMirOn.value = 1 }
    R.setRenderTarget(one); R.render(scene, eye); kept()
  }
  const bg = scene.background
  const show = (t, seed) => {
    run(mHot, b1, { a: t.texture, px: new THREE.Vector2(1 / W, 1 / HH) }); const bl = (s, q) => { run(mBlur, q, { a: s.texture, px: new THREE.Vector2(1 / s.width, 0) }); run(mBlur, s, { a: q.texture, px: new THREE.Vector2(0, 1 / s.height) }) }
    bl(b1, b2); run(mBlur, c1, { a: b1.texture, px: new THREE.Vector2(.5 / b1.width, 0) }); bl(c1, c2); run(mOut, null, { a: t.texture, b: b1.texture, c: c1.texture, seed, asp: W / HH, dim, ev: ev * (1 - .30 * clamp((view.el - 20) / 32) ) })
  }
  let low = touch, scale = 1, eff = 1, n = 0, slow = 16, want = touch ? 40 : 80, live = 0, calm_ = null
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
    /** Let time pass: water, fog, lanterns, neon. */
    tick(t, dt, push) { U.uT.value = t; U.uTap.value.w += dt / 1000; for (const d of U.uDrop.value) d.z += dt / 1000; yard.tick(t, dt / 1000, push, { pink, warm, U }) },
    drop(x, y) { const d = U.uDrop.value.reduce((a, b) => b.z > a.z ? b : a); d.set(x, y, 0) },
    tap(p) { U.uTap.value.set(p[0], p[1], p[2], 0) }, hand(p, w) { if (p) U.uHand.value.set(p[0], p[1], p[2], w); else U.uHand.value.w = w },
    get busy() { return U.uTap.value.w < 1.6 || U.uHand.value.w > .004 || yard.busy() },
    /** Fewer pixels at rest, for slow machines. Returns false when there is nothing left to give. */
    lighter() { calm_ = (calm_ ?? max(scale, .85)) * .8; return calm_ > .42 }, lantern: (i, v) => yard.swing(i, v), neon: () => yard.flick(),
    /** What is under this spot on the page? */
    hit(u, v) {
      const o = V(u * 2 - 1, 1 - v * 2, -1).unproject(eye), d = V(u * 2 - 1, 1 - v * 2, 1).unproject(eye).sub(o).normalize(), out = []
      yard.lamps.forEach((l, i) => { const q = l.at.clone().sub(o), b = q.dot(d); if (q.lengthSq() - b * b < .2) out.push([b, 'lantern', i]) })
      { const t = (yard.neonAt.y - o.y) / d.y, x = o.x + d.x * t - yard.neonAt.x, z = o.z + d.z * t - yard.neonAt.z; if (Math.abs(x) < 1.3 && Math.abs(z) < .8) out.push([t, 'neon']) }
      for (const k of ORDER) { if (!G[k].visible) continue; const g = G[k].position, c = cos(spin), s = sin(spin), l = V(o.x * c + o.y * s - g.x, -o.x * s + o.y * c - g.y, o.z - g.z), e = V(d.x * c + d.y * s, -d.x * s + d.y * c, d.z), h = k === 'lid' ? .18 : H; let a = -1e9, b = 1e9; for (const [p, q, lo, hi] of [[l.x, e.x, -1, 1], [l.y, e.y, -1, 1], [l.z, e.z, 0, h]]) { const x = (lo - p) / q, y = (hi - p) / q; a = max(a, min(x, y)); b = min(b, max(x, y)) } if (a < b && a > 0) { const top = o.z + d.z * a > g.z + h - .02; out.push([a, k === 'lid' ? 'lid' : 'tier', k, top]) } }
      { const t = (WATER - o.z) / d.z, x = o.x + d.x * t, y = o.y + d.y * t; if (t > 0 && y < 4.4 && y > -14) out.push([t, inPool(x, y) ? 'water' : 'floor']) }
      if (!out.length) return null; const h = out.sort((a, b) => a[0] - b[0])[0]; return { what: h[1], id: h[2], top: h[3], at: o.addScaledVector(d, h[0]).toArray() }
    },
    /** At rest the water still moves: blend each new picture into the last few. */
    live(fast) { const full = calm_ ?? max(scale, .85); if (eff !== full) { eff = full; size() } live++; sample(live, true); n = min(n + 1, fast ? 2 : touch ? 8 : 12); run(mAdd, nxt, { a: acc.texture, b: one.texture, n });[acc, nxt] = [nxt, acc]; show(acc, (live * .617) % 1) },
    /** A moving frame. */
    move(now, dt) { if (eff !== scale) { eff = scale; size() } sample(0, false); run(mAdd, nxt, { a: acc.texture, b: one.texture, n: 1 });[acc, nxt] = [nxt, acc]; n = 1; show(acc, (now * .013) % 1)
      slow += (dt - slow) * .06; if (dt < 200 && slow > (touch ? 36 : 24)) { if (scale > .55) { scale = max(.55, scale * .82); slow = 16 } else low = true } },
    /** One more picture into the average. Returns false once there are enough. */
    rest(k = 2) { const full = max(scale, .85); if (eff !== full) { eff = full; size() } for (let i = 0; i < k && n < want; i++) { sample(n, true); n++; run(mAdd, nxt, { a: acc.texture, b: one.texture, n });[acc, nxt] = [nxt, acc] } show(acc, .37); return n < want },
    get count() { return n }, info: R.info, lost: () => R.getContext().isContextLost(),
  }
}
