import{At as e,Gn as t,Y as n}from"./harbour-Cgm2U3Gu.js";var r=e.prototype.onBeforeCompile,i=`
varying vec3 vWPos;
varying vec3 vWNrm;
`,a=`
{
  vec4 wpW = vec4(transformed, 1.0);
  vec3 wnW = objectNormal;
  #ifdef USE_BATCHING
    wpW = batchingMatrix * wpW; wnW = mat3(batchingMatrix) * wnW;
  #endif
  #ifdef USE_INSTANCING
    wpW = instanceMatrix * wpW; wnW = mat3(instanceMatrix) * wnW;
  #endif
  wpW = modelMatrix * wpW;
  vWPos = wpW.xyz;
  vWNrm = mat3(modelMatrix) * wnW;
}
`,o=`
varying vec3 vWPos;
varying vec3 vWNrm;
uniform sampler2D uWDetail;
uniform float uWScale;
uniform float uWStrength;
uniform float uWGround;
uniform float uWWet;
vec3 weatherPerturb(vec3 surfPos, vec3 surfNorm, vec2 dHdxy, float faceDir) {
  vec3 sx = normalize(dFdx(surfPos));
  vec3 sy = normalize(dFdy(surfPos));
  vec3 r1 = cross(sy, surfNorm);
  vec3 r2 = cross(surfNorm, sx);
  float det = dot(sx, r1) * faceDir;
  vec3 grad = sign(det) * (dHdxy.x * r1 + dHdxy.y * r2);
  return normalize(abs(det) * surfNorm - grad);
}
`,s=`
vec3 wN = vWNrm / max(length(vWNrm), 1e-4);
vec3 wBw = pow(abs(wN), vec3(4.0));
wBw /= max(wBw.x + wBw.y + wBw.z, 1e-4);
vec3 wd = vec3(0.5);
#ifdef WEATHER_DETAIL
{
  vec3 wp = vWPos * uWScale;
  wd = texture2D(uWDetail, wp.zy).rgb * wBw.x
     + texture2D(uWDetail, wp.xz).rgb * wBw.y
     + texture2D(uWDetail, wp.xy).rgb * wBw.z;
  vec2 mUV = wBw.y > 0.5 ? vWPos.xz : vec2(vWPos.x + vWPos.z, vWPos.y);
  float macro = texture2D(uWDetail, mUV * 0.043).g;
  // painted/brushed metal keeps a finer, fainter grain than concrete
  float wk = uWStrength * (1.0 - 0.85 * clamp(metalness, 0.0, 1.0));
  diffuseColor.rgb *= mix(1.0 - 0.24 * wk, 1.0 + 0.12 * wk, wd.r)
                    * mix(1.0 - 0.14 * wk, 1.0 + 0.05 * wk, macro);
}
#endif
float wVert = 1.0 - abs(wN.y);
float wFoot = 1.0 - smoothstep(0.0, 1.4, vWPos.y - uWGround);
vec2 wsUV = vec2((abs(wN.x) > abs(wN.z) ? vWPos.z : vWPos.x) * 0.23, vWPos.y * 0.017);
float wStreak = smoothstep(0.5, 0.95, texture2D(uWDetail, wsUV).g) * smoothstep(2.2, 7.0, vWPos.y - uWGround);
float wGrime = wVert * (wFoot * 0.36 + wStreak * 0.2) * uWStrength;
diffuseColor.rgb *= 1.0 - wGrime;
float wPud = 0.0;
float wDamp = 0.0;
#ifdef WEATHER_WET
{
  // rain puddles on flat ground: dark, glassy, unperturbed — they pick up lamps and the night sky
  float pm = texture2D(uWDetail, vWPos.xz * 0.055 + vec2(0.37, 0.11)).g;
  float fine = texture2D(uWDetail, vWPos.xz * 0.29).g;
  float flatUp = smoothstep(0.6, 0.9, wN.y) * uWWet;
  float pd = pm + (fine - 0.5) * 0.22;
  // broad worn / patched tones break up the tiling, then a damp halo, then standing water
  float worn = texture2D(uWDetail, vWPos.xz * 0.017 + vec2(0.7, 0.2)).g * 0.6 + texture2D(uWDetail, vWPos.zx * 0.13).r * 0.4;
  #ifdef WEATHER_ROAD
  diffuseColor.rgb *= mix(0.74, 1.22, smoothstep(0.3, 0.7, worn));
  #else
  diffuseColor.rgb *= mix(0.94, 1.06, smoothstep(0.3, 0.7, worn));
  #endif
  wDamp = smoothstep(0.48, 0.62, pd) * flatUp;
  wPud = smoothstep(0.59, 0.70, pd) * flatUp;
  diffuseColor.rgb *= 1.0 - 0.38 * wDamp - 0.2 * wPud;
}
#endif
`,c=`
roughnessFactor = clamp(roughnessFactor + (wd.b - 0.5) * 0.32 * uWStrength + wGrime * 0.25, 0.04, 1.0);
#ifdef WEATHER_WET
roughnessFactor = mix(mix(roughnessFactor, 0.42, wDamp * 0.8), 0.1, wPud);
#endif
`,l=`
#ifdef WEATHER_BUMP
{
  float wh = wd.b * 0.2 * uWStrength * (1.0 - 0.8 * clamp(metalness, 0.0, 1.0));
  normal = weatherPerturb(-vViewPosition, normal, vec2(dFdx(wh), dFdy(wh)), faceDirection);
}
#endif
#ifdef WEATHER_WET
normal = normalize(mix(normal, nonPerturbedNormal, wPud));
#endif
`,u=`
#include <lights_fragment_end>
#ifdef WEATHER_WET
{
  vec3 gl = reflectedLight.directSpecular;
  float gp = max(gl.r, max(gl.g, gl.b));
  float wet = max(wPud, wDamp);
  reflectedLight.directSpecular = mix(gl, gl / (1.0 + gp * 1.6), wet);
  vec3 ge = reflectedLight.indirectSpecular;
  float gq = max(ge.r, max(ge.g, ge.b));
  reflectedLight.indirectSpecular = mix(ge, ge / (1.0 + gq * 2.4), wet);
}
#endif
`;function d(){let e=new n(new Uint8Array([128,110,128,255]),1,1);return e.needsUpdate=!0,e}function f(e,t){if(!t.isMeshStandardMaterial)return!1;let n=t;return!(n.transparent||n.opacity<1||(n.transmission??0)>0||n.userData.noWeather||e.userData.noWeather||n.onBeforeCompile!==r||n.emissiveMap||n.alphaMap)}function p(e,n={}){let r={uWDetail:{value:d()},uWScale:{value:1/(n.tileMetres??2.4)},uWStrength:{value:n.strength??1},uWGround:{value:n.groundY??0},uWWet:{value:n.wet??1}},p=new WeakSet,m=0;return e.traverse(e=>{let t=e;if(!t.isMesh||t.isSkinnedMesh)return;let d=Array.isArray(t.material)?t.material:[t.material];for(let e of d){if(!e||p.has(e)||(p.add(e),!f(t,e)))continue;let d=!e.map,h=d&&!e.normalMap&&!e.bumpMap&&(n.bump??!0);e.defines={...e.defines??{}},d&&(e.defines.WEATHER_DETAIL=``),h&&(e.defines.WEATHER_BUMP=``),e.userData.wet&&(e.defines.WEATHER_WET=``),e.userData.wet===`road`&&(e.defines.WEATHER_ROAD=``),e.onBeforeCompile=e=>{Object.assign(e.uniforms,r),e.vertexShader=e.vertexShader.replace(`#include <common>`,`#include <common>\n${i}`).replace(`#include <project_vertex>`,`#include <project_vertex>\n${a}`),e.fragmentShader=e.fragmentShader.replace(`#include <common>`,`#include <common>\n${o}`).replace(`#include <map_fragment>`,`#include <map_fragment>\n${s}`).replace(`#include <roughnessmap_fragment>`,`#include <roughnessmap_fragment>\n${c}`).replace(`#include <normal_fragment_maps>`,`#include <normal_fragment_maps>\n${l}`).replace(`#include <lights_fragment_end>`,u)},e.customProgramCacheKey=()=>`weather3`,e.needsUpdate=!0,m++}}),{patched:m,setDetailTexture(e){e.wrapS=e.wrapT=t,e.colorSpace=``,e.needsUpdate=!0,r.uWDetail.value=e},setStrength(e){r.uWStrength.value=e}}}export{p as applyWeathering};