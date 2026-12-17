import{U as e,wt as t,zn as n}from"./harbour-5l3XTufN.js";var r=t.prototype.onBeforeCompile,i=`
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
#ifdef WEATHER_WET
{
  // rain puddles on flat ground: dark, glassy, unperturbed — they pick up lamps and the night sky
  float pm = texture2D(uWDetail, vWPos.xz * 0.055 + vec2(0.37, 0.11)).g;
  float fine = texture2D(uWDetail, vWPos.xz * 0.29).g;
  wPud = smoothstep(0.57, 0.67, pm + (fine - 0.5) * 0.14) * smoothstep(0.6, 0.9, wN.y) * uWWet;
  diffuseColor.rgb *= 1.0 - 0.5 * wPud;
}
#endif
`,c=`
roughnessFactor = clamp(roughnessFactor + (wd.b - 0.5) * 0.32 * uWStrength + wGrime * 0.25, 0.04, 1.0);
#ifdef WEATHER_WET
roughnessFactor = mix(roughnessFactor, 0.14, wPud);
#endif
`,l=`
#ifdef WEATHER_BUMP
{
  float wh = wd.b * 0.85 * uWStrength * (1.0 - 0.8 * clamp(metalness, 0.0, 1.0));
  normal = weatherPerturb(-vViewPosition, normal, vec2(dFdx(wh), dFdy(wh)), faceDirection);
}
#endif
#ifdef WEATHER_WET
normal = normalize(mix(normal, nonPerturbedNormal, wPud));
#endif
`;function u(){let t=new e(new Uint8Array([128,110,128,255]),1,1);return t.needsUpdate=!0,t}function d(e,t){if(!t.isMeshStandardMaterial)return!1;let n=t;return!(n.transparent||n.opacity<1||(n.transmission??0)>0||n.userData.noWeather||e.userData.noWeather||n.onBeforeCompile!==r||n.emissiveMap||n.alphaMap)}function f(e,t={}){let r={uWDetail:{value:u()},uWScale:{value:1/(t.tileMetres??2.4)},uWStrength:{value:t.strength??1},uWGround:{value:t.groundY??0},uWWet:{value:t.wet??1}},f=new WeakSet,p=0;return e.traverse(e=>{let n=e;if(!n.isMesh||n.isSkinnedMesh)return;let u=Array.isArray(n.material)?n.material:[n.material];for(let e of u){if(!e||f.has(e)||(f.add(e),!d(n,e)))continue;let u=!e.map,m=u&&!e.normalMap&&!e.bumpMap&&(t.bump??!0);e.defines={...e.defines??{}},u&&(e.defines.WEATHER_DETAIL=``),m&&(e.defines.WEATHER_BUMP=``),e.userData.wet&&(e.defines.WEATHER_WET=``),e.onBeforeCompile=e=>{Object.assign(e.uniforms,r),e.vertexShader=e.vertexShader.replace(`#include <common>`,`#include <common>\n${i}`).replace(`#include <project_vertex>`,`#include <project_vertex>\n${a}`),e.fragmentShader=e.fragmentShader.replace(`#include <common>`,`#include <common>\n${o}`).replace(`#include <map_fragment>`,`#include <map_fragment>\n${s}`).replace(`#include <roughnessmap_fragment>`,`#include <roughnessmap_fragment>\n${c}`).replace(`#include <normal_fragment_maps>`,`#include <normal_fragment_maps>\n${l}`)},e.customProgramCacheKey=()=>`weather1`,e.needsUpdate=!0,p++}}),{patched:p,setDetailTexture(e){e.wrapS=e.wrapT=n,e.colorSpace=``,e.needsUpdate=!0,r.uWDetail.value=e},setStrength(e){r.uWStrength.value=e}}}export{f as applyWeathering};