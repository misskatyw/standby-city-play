import{An as e,Ar as t,Br as n,Bt as r,En as i,Gt as a,Ht as o,Jt as s,Kt as c,Mn as l,Nn as u,Nr as d,On as f,Rr as p,Sn as m,Tr as h,Tt as g,Vr as _,Yr as v,_n as y,ai as b,br as x,ci as S,dn as C,en as w,fn as T,ft as E,gn as D,gt as O,ii as k,kn as A,ln as j,mn as M,mt as N,pn as P,st as F,t as I,ut as L,yn as R,yt as z,zn as B}from"./harbour-WBalX_gf.js";import{n as V,t as H}from"./Pass-B-8dvXv9.js";import{a as U}from"./renderer-BZDRdzln.js";import{n as W}from"./world-D47SaPC7.js";import{z as ee}from"./main-DuHg4WzZ.js";var G={name:`AfterimageShader`,uniforms:{damp:{value:.96},tOld:{value:null},tNew:{value:null}},vertexShader:`

		varying vec2 vUv;

		void main() {

			vUv = uv;
			gl_Position = projectionMatrix * modelViewMatrix * vec4( position, 1.0 );

		}`,fragmentShader:`

		uniform float damp;

		uniform sampler2D tOld;
		uniform sampler2D tNew;

		varying vec2 vUv;

		vec4 when_gt( vec4 x, float y ) {

			return max( sign( x - y ), 0.0 );

		}

		void main() {

			vec4 texelOld = texture2D( tOld, vUv );
			vec4 texelNew = texture2D( tNew, vUv );

			texelOld *= damp * when_gt( texelOld, 0.1 );

			gl_FragColor = max(texelNew, texelOld);

		}`},K=class extends V{constructor(e=.96){super(),this.uniforms=v.clone(G.uniforms),this.damp=e,this.compFsMaterial=new d({uniforms:this.uniforms,vertexShader:G.vertexShader,fragmentShader:G.fragmentShader}),this.copyFsMaterial=new d({uniforms:v.clone(U.uniforms),vertexShader:U.vertexShader,fragmentShader:U.fragmentShader,blending:0,depthTest:!1,depthWrite:!1}),this._textureComp=new S(window.innerWidth,window.innerHeight,{magFilter:R,type:c,depthBuffer:!1}),this._textureOld=new S(window.innerWidth,window.innerHeight,{magFilter:R,type:c,depthBuffer:!1}),this._compFsQuad=new H(this.compFsMaterial),this._copyFsQuad=new H(this.copyFsMaterial)}get damp(){return this.uniforms.damp.value}set damp(e){this.uniforms.damp.value=e}render(e,t,n){this.uniforms.tOld.value=this._textureOld.texture,this.uniforms.tNew.value=n.texture,e.setRenderTarget(this._textureComp),this._compFsQuad.render(e),this._copyFsQuad.material.uniforms.tDiffuse.value=this._textureComp.texture,this.renderToScreen?(e.setRenderTarget(null),this._copyFsQuad.render(e)):(e.setRenderTarget(t),this.clear&&e.clear(),this._copyFsQuad.render(e));let r=this._textureOld;this._textureOld=this._textureComp,this._textureComp=r}setSize(e,t){this._textureComp.setSize(e,t),this._textureOld.setSize(e,t)}dispose(){this._textureComp.dispose(),this._textureOld.dispose(),this.compFsMaterial.dispose(),this.copyFsMaterial.dispose(),this._compFsQuad.dispose(),this._copyFsQuad.dispose()}},q={name:`BokehShader`,defines:{DEPTH_PACKING:1,PERSPECTIVE_CAMERA:1},uniforms:{tColor:{value:null},tDepth:{value:null},focus:{value:1},aspect:{value:1},aperture:{value:.025},maxblur:{value:.01},nearClip:{value:1},farClip:{value:1e3}},vertexShader:`

		varying vec2 vUv;

		void main() {

			vUv = uv;
			gl_Position = projectionMatrix * modelViewMatrix * vec4( position, 1.0 );

		}`,fragmentShader:`

		#include <common>

		varying vec2 vUv;

		uniform sampler2D tColor;
		uniform sampler2D tDepth;

		uniform float maxblur; // max blur amount
		uniform float aperture; // aperture - bigger values for shallower depth of field

		uniform float nearClip;
		uniform float farClip;

		uniform float focus;
		uniform float aspect;

		#include <packing>

		float getDepth( const in vec2 screenPosition ) {
			#if DEPTH_PACKING == 1
			return unpackRGBAToDepth( texture2D( tDepth, screenPosition ) );
			#else
			return texture2D( tDepth, screenPosition ).x;
			#endif
		}

		float getViewZ( const in float depth ) {
			#if PERSPECTIVE_CAMERA == 1
			return perspectiveDepthToViewZ( depth, nearClip, farClip );
			#else
			return orthographicDepthToViewZ( depth, nearClip, farClip );
			#endif
		}


		void main() {

			vec2 aspectcorrect = vec2( 1.0, aspect );

			float viewZ = getViewZ( getDepth( vUv ) );

			float factor = ( focus + viewZ ); // viewZ is <= 0, so this is a difference equation

			vec2 dofblur = vec2 ( clamp( factor * aperture, -maxblur, maxblur ) );

			vec2 dofblur9 = dofblur * 0.9;
			vec2 dofblur7 = dofblur * 0.7;
			vec2 dofblur4 = dofblur * 0.4;

			vec4 col = vec4( 0.0 );

			col += texture2D( tColor, vUv.xy );
			col += texture2D( tColor, vUv.xy + ( vec2(  0.0,   0.4  ) * aspectcorrect ) * dofblur );
			col += texture2D( tColor, vUv.xy + ( vec2(  0.15,  0.37 ) * aspectcorrect ) * dofblur );
			col += texture2D( tColor, vUv.xy + ( vec2(  0.29,  0.29 ) * aspectcorrect ) * dofblur );
			col += texture2D( tColor, vUv.xy + ( vec2( -0.37,  0.15 ) * aspectcorrect ) * dofblur );
			col += texture2D( tColor, vUv.xy + ( vec2(  0.40,  0.0  ) * aspectcorrect ) * dofblur );
			col += texture2D( tColor, vUv.xy + ( vec2(  0.37, -0.15 ) * aspectcorrect ) * dofblur );
			col += texture2D( tColor, vUv.xy + ( vec2(  0.29, -0.29 ) * aspectcorrect ) * dofblur );
			col += texture2D( tColor, vUv.xy + ( vec2( -0.15, -0.37 ) * aspectcorrect ) * dofblur );
			col += texture2D( tColor, vUv.xy + ( vec2(  0.0,  -0.4  ) * aspectcorrect ) * dofblur );
			col += texture2D( tColor, vUv.xy + ( vec2( -0.15,  0.37 ) * aspectcorrect ) * dofblur );
			col += texture2D( tColor, vUv.xy + ( vec2( -0.29,  0.29 ) * aspectcorrect ) * dofblur );
			col += texture2D( tColor, vUv.xy + ( vec2(  0.37,  0.15 ) * aspectcorrect ) * dofblur );
			col += texture2D( tColor, vUv.xy + ( vec2( -0.4,   0.0  ) * aspectcorrect ) * dofblur );
			col += texture2D( tColor, vUv.xy + ( vec2( -0.37, -0.15 ) * aspectcorrect ) * dofblur );
			col += texture2D( tColor, vUv.xy + ( vec2( -0.29, -0.29 ) * aspectcorrect ) * dofblur );
			col += texture2D( tColor, vUv.xy + ( vec2(  0.15, -0.37 ) * aspectcorrect ) * dofblur );

			col += texture2D( tColor, vUv.xy + ( vec2(  0.15,  0.37 ) * aspectcorrect ) * dofblur9 );
			col += texture2D( tColor, vUv.xy + ( vec2( -0.37,  0.15 ) * aspectcorrect ) * dofblur9 );
			col += texture2D( tColor, vUv.xy + ( vec2(  0.37, -0.15 ) * aspectcorrect ) * dofblur9 );
			col += texture2D( tColor, vUv.xy + ( vec2( -0.15, -0.37 ) * aspectcorrect ) * dofblur9 );
			col += texture2D( tColor, vUv.xy + ( vec2( -0.15,  0.37 ) * aspectcorrect ) * dofblur9 );
			col += texture2D( tColor, vUv.xy + ( vec2(  0.37,  0.15 ) * aspectcorrect ) * dofblur9 );
			col += texture2D( tColor, vUv.xy + ( vec2( -0.37, -0.15 ) * aspectcorrect ) * dofblur9 );
			col += texture2D( tColor, vUv.xy + ( vec2(  0.15, -0.37 ) * aspectcorrect ) * dofblur9 );

			col += texture2D( tColor, vUv.xy + ( vec2(  0.29,  0.29 ) * aspectcorrect ) * dofblur7 );
			col += texture2D( tColor, vUv.xy + ( vec2(  0.40,  0.0  ) * aspectcorrect ) * dofblur7 );
			col += texture2D( tColor, vUv.xy + ( vec2(  0.29, -0.29 ) * aspectcorrect ) * dofblur7 );
			col += texture2D( tColor, vUv.xy + ( vec2(  0.0,  -0.4  ) * aspectcorrect ) * dofblur7 );
			col += texture2D( tColor, vUv.xy + ( vec2( -0.29,  0.29 ) * aspectcorrect ) * dofblur7 );
			col += texture2D( tColor, vUv.xy + ( vec2( -0.4,   0.0  ) * aspectcorrect ) * dofblur7 );
			col += texture2D( tColor, vUv.xy + ( vec2( -0.29, -0.29 ) * aspectcorrect ) * dofblur7 );
			col += texture2D( tColor, vUv.xy + ( vec2(  0.0,   0.4  ) * aspectcorrect ) * dofblur7 );

			col += texture2D( tColor, vUv.xy + ( vec2(  0.29,  0.29 ) * aspectcorrect ) * dofblur4 );
			col += texture2D( tColor, vUv.xy + ( vec2(  0.4,   0.0  ) * aspectcorrect ) * dofblur4 );
			col += texture2D( tColor, vUv.xy + ( vec2(  0.29, -0.29 ) * aspectcorrect ) * dofblur4 );
			col += texture2D( tColor, vUv.xy + ( vec2(  0.0,  -0.4  ) * aspectcorrect ) * dofblur4 );
			col += texture2D( tColor, vUv.xy + ( vec2( -0.29,  0.29 ) * aspectcorrect ) * dofblur4 );
			col += texture2D( tColor, vUv.xy + ( vec2( -0.4,   0.0  ) * aspectcorrect ) * dofblur4 );
			col += texture2D( tColor, vUv.xy + ( vec2( -0.29, -0.29 ) * aspectcorrect ) * dofblur4 );
			col += texture2D( tColor, vUv.xy + ( vec2(  0.0,   0.4  ) * aspectcorrect ) * dofblur4 );

			gl_FragColor = col / 41.0;
			gl_FragColor.a = 1.0;

		}`},J=class extends V{constructor(e,t,n){super(),this.scene=e,this.camera=t;let r=n.focus===void 0?1:n.focus,i=n.aperture===void 0?.025:n.aperture,a=n.maxblur===void 0?1:n.maxblur;this._renderTargetDepth=new S(1,1,{minFilter:R,magFilter:R,type:c}),this._renderTargetDepth.texture.name=`BokehPass.depth`,this._materialDepth=new M,this._materialDepth.depthPacking=B,this._materialDepth.blending=0;let o=v.clone(q.uniforms);o.tDepth.value=this._renderTargetDepth.texture,o.focus.value=r,o.aspect.value=t.aspect,o.aperture.value=i,o.maxblur.value=a,o.nearClip.value=t.near,o.farClip.value=t.far,this.materialBokeh=new d({defines:Object.assign({},q.defines),uniforms:o,vertexShader:q.vertexShader,fragmentShader:q.fragmentShader}),this.uniforms=o,this._fsQuad=new H(this.materialBokeh),this._oldClearColor=new z}render(e,t,n){this.scene.overrideMaterial=this._materialDepth,e.getClearColor(this._oldClearColor);let r=e.getClearAlpha(),i=e.autoClear;e.autoClear=!1,e.setClearColor(0xffffff),e.setClearAlpha(1),e.setRenderTarget(this._renderTargetDepth),e.clear(),e.render(this.scene,this.camera),this.uniforms.tColor.value=n.texture,this.uniforms.nearClip.value=this.camera.near,this.uniforms.farClip.value=this.camera.far,this.renderToScreen?(e.setRenderTarget(null),this._fsQuad.render(e)):(e.setRenderTarget(t),e.clear(),this._fsQuad.render(e)),this.scene.overrideMaterial=null,e.setClearColor(this._oldClearColor),e.setClearAlpha(r),e.autoClear=i}setSize(e,t){this.materialBokeh.uniforms.aspect.value=e/t,this._renderTargetDepth.setSize(e,t)}dispose(){this._renderTargetDepth.dispose(),this._materialDepth.dispose(),this.materialBokeh.dispose(),this._fsQuad.dispose()}},Y={1:{boy:[.6,13.6],face:[0,6],cam:[2.2,1.9,18.6],look:[-.8,3.2,6]},2:{boy:[6,-57.5],face:[I.x,I.z],cam:[-2.5,2.4,-52.5],look:[22,8.5,-64]}};function te(e,t,n,r){let i=Y[r]??Y[1],[a,s]=i.boy;e.player.teleport(new b(a,1.2,s)),e.player.facing=Math.atan2(-(i.face[0]-a),-(i.face[1]-s)),e.camOverride={pos:[...i.cam],look:[...i.look]};let c=e.world.scene,l=new b(...i.cam),u=l.distanceTo(new b(a,1.4,s));if(n===11)t.setBloom(.34,.5,.85),t.setGrade({vignette:.52,grain:.035,contrast:.38,saturation:1.08,shadowTint:`#0b3341`,highTint:`#5c3305`}),c.fog=new o(`#1b2331`,.011),e.camOverride.fov=48,t.insertPass(new J(c,e.viewCamera,{focus:u,aperture:.0016,maxblur:.007})),X(e,l);else if(n===12)t.setBloom(.6,.85,.62),t.setGrade({vignette:.22,grain:0,contrast:.06,saturation:.92,shadowTint:`#2a1d58`,highTint:`#5c3a4c`}),c.fog=new o(`#2c2858`,.012),e.camOverride.fov=55,t.insertPass(new J(c,e.viewCamera,{focus:u,aperture:.0025,maxblur:.01})),ne(e,l);else if(n===13){t.setBloom(.55,.75,.7),t.setGrade({vignette:.58,grain:.085,contrast:.46,saturation:1.45,shadowTint:`#0c4021`,highTint:`#701030`,aberration:.0035}),c.fog=new o(`#0d1f17`,.009);let n=new b(...i.cam).sub(new b(...i.look)).normalize(),a=l.clone().addScaledVector(n,4.5),s=new b(-n.z,0,n.x).normalize();e.camOverride={pos:[a.x,a.y,a.z],look:[...i.look],fov:36,roll:.12},t.insertPass(new K(.55));let u=r===2?[[`#ff2a55`,[2,3.5,-55]],[`#2bff7a`,[12,3,-61]]]:[[`#2bff7a`,[-3,3.2,10]],[`#ff2a55`,[4,3.5,12]]];for(let[e,t]of u){let n=new A(e,16,14,2);n.position.set(...t),c.add(n)}let d=e.camOverride;e.tickers.push((e,t)=>{let n=Math.sin(t*.9)*.45;d.pos=[a.x+s.x*n,a.y+Math.sin(t*.6)*.25,a.z+s.z*n]})}}function X(e,t){let n=[],i=[];for(let e=0;e<2600;e++){let e=t.x+(Math.random()-.5)*34,r=t.z+(Math.random()-.5)*34;if(Math.hypot(e-t.x,r-t.z)<5)continue;let a=Math.random()*14;n.push(e,a,r,e+.01,a-.28,r),i.push(a,a)}let a=new E;a.setAttribute(`position`,new r(n,3)),a.setAttribute(`seed`,new r(i,1));let o=new d({uniforms:{uTime:{value:0}},vertexShader:`
      attribute float seed;
      uniform float uTime;
      void main() {
        vec3 p = position;
        // both ends of a streak fall together (wrapping each end alone drew 14 m lines)
        p.y = mod(seed - uTime * 11.0, 14.0) + (position.y - seed);
        gl_Position = projectionMatrix * modelViewMatrix * vec4(p, 1.0);
      }`,fragmentShader:`
      void main() { gl_FragColor = vec4(vec3(0.55, 0.62, 0.72) * 0.22, 1.0); }`,blending:2,transparent:!0,depthWrite:!1});e.world.scene.add(new w(a,o)),e.tickers.push((e,t)=>{o.uniforms.uTime.value=t})}function ne(t,n){let i=[],a=[];for(let e=0;e<700;e++){let e=n.x+(Math.random()-.5)*50,t=n.z+(Math.random()-.5)*50-12;Math.hypot(e-n.x,t-n.z)<6||(i.push(e,Math.random()*16,t),a.push(Math.random()))}let o=new E;o.setAttribute(`position`,new r(i,3)),o.setAttribute(`seed`,new r(a,1));let s=new d({uniforms:{uTime:{value:0}},vertexShader:`
      attribute float seed;
      uniform float uTime;
      varying float vS;
      void main() {
        vS = seed;
        vec3 p = position + vec3(sin(uTime * 0.3 + seed * 20.0), sin(uTime * 0.4 + seed * 9.0) * 0.6, cos(uTime * 0.25 + seed * 13.0));
        vec4 mv = modelViewMatrix * vec4(p, 1.0);
        gl_PointSize = min((1.5 + seed * 3.5) * (220.0 / -mv.z), 16.0);
        gl_Position = projectionMatrix * mv;
      }`,fragmentShader:`
      varying float vS;
      void main() {
        float d = length(gl_PointCoord - 0.5);
        float a = smoothstep(0.5, 0.0, d);
        vec3 c = mix(vec3(1.0, 0.72, 0.42), vec3(0.55, 0.75, 1.0), step(0.6, vS));
        gl_FragColor = vec4(c * a * 1.1, 1.0);
      }`,blending:2,transparent:!0,depthWrite:!1});t.world.scene.add(new e(o,s)),t.tickers.push((e,t)=>{s.uniforms.uTime.value=t})}async function re(e,t,n,r){t===20?ce(e):t===21?await le(e,n):t===22&&await ue(e,n)}var ie=390/760;function Z(e,...t){for(let n of t)e.world.scene.add(n)}function ae(e){e.player.teleport(new b(0,1.2,13.4)),e.player.root.visible=!1}async function oe(e,t,n,r){let i=await t.gltf(n,4e4),o=W(i.scene,r.height,{minRoughness:.6,maxMetalness:.15,emissiveDamp:.3});o.rotation.y=r.yaw,o.traverse(e=>{e.isSkinnedMesh&&(e.frustumCulled=!1)});let s=new a;s.add(o);let[c,l]=r.at;s.position.set(c,r.y??0,l),s.rotation.y=Math.atan2(-(r.face[0]-c),-(r.face[1]-l));let u=new F(o),d=i.animations.find(e=>e.name.toLowerCase().includes(r.clip))??i.animations[0];return d&&(u.clipAction(d).play(),u.setTime(r.t)),Z(e,s),{root:s,bone:e=>o.getObjectByName(e)}}function se(e,t,n=.08,r=.25){e.world.scene.traverse(e=>{if(t.has(e))return;let i=e;if(i.isMesh){let e=Array.isArray(i.material)?i.material:[i.material];for(let t of e)t&&`emissiveIntensity`in t&&!t.userData.mockDimmed&&(t.emissiveIntensity*=n,t.userData.mockDimmed=!0)}let a=e;(a.isPointLight||e.isSpotLight)&&(a.intensity*=r)})}function ce(e){ae(e);let t=new b(I.x-.4,I.hub+I.r-1.2,I.z+2.6),n=new b(-4,14,50),r=new i(62,ie,.1,2e3);r.position.copy(t),r.lookAt(n),r.updateMatrixWorld(!0);let o=(e,t,n)=>new b(e,t,n).applyMatrix4(r.matrixWorld),s=Math.tan(j.degToRad(31)),c=s*ie,l=new y({color:2566963,metalness:.7,roughness:.35}),u=new y({color:3811868,metalness:.2,roughness:.6}),p=new a,m=(e,t,n,r,i,a)=>{let o=new T(new L(e,t,.05),a);o.position.set(n,r,i),p.add(o)};m(.016,s*2.4,-c*.99,0,-1,l),m(.016,s*2.4,c*.99,0,-1,l),m(c*2.4,.016,0,s*.985,-1,l),m(c*2.4,s*.3,0,+-s,-.95,u),m(c*2.4,.02,0,-s*.84,-1,l),p.position.copy(t),p.quaternion.copy(r.quaternion);let h=new a;se(e,new Set);let _=new x,v=e.world.scene.children.filter(e=>e!==p&&e!==h),S=[],C=7,w=()=>(C=C*16807%0x7fffffff)/0x7fffffff;for(let e=0;e<400&&S.length<20;e++){_.setFromCamera(new k(w()*1.7-.85,w()*1.1-.35),r);let e=_.intersectObjects(v,!0)[0];if(!e||!e.face||e.point.y<5||e.distance>170)continue;let t=e.face.normal.clone().transformDirection(e.object.matrixWorld);Math.abs(t.y)>.3||S.some(t=>t.p.distanceTo(e.point)<7)||S.push({p:e.point.clone(),n:t,d:e.distance})}S.sort((e,t)=>e.d-t.d);let E=S.find(e=>e.d>55&&e.d<130&&e.p.y>14)??S[0],D=S.filter(e=>e!==E&&e.d>40).slice(0,3);for(let e of S){let t=e===E||D.includes(e),n=new T(new f(t?2.6:1.1,t?1.8:.8),new P({color:t?new z(2.4,1.55,.75):new z(.75,.9,1.35)}));if(n.position.copy(e.p).addScaledVector(e.n,.12),n.lookAt(e.p.clone().add(e.n)),h.add(n),e===E){let t=new A(0xffb070,30,9,2);t.position.copy(e.p).addScaledVector(e.n,1.6),h.add(t)}}if(E){let e=o(c*.45,-s*.55,-1.2),t=E.p.clone().addScaledVector(E.n,.5),n=e.distanceTo(t),r=new g(.04,1.9,n,32,1,!0);r.translate(0,-n/2,0);let i=new T(r,new d({transparent:!0,depthWrite:!1,blending:2,side:2,uniforms:{uLen:{value:n}},vertexShader:`
          varying float vT; varying vec3 vN; varying vec3 vV;
          void main() {
            vT = -position.y;
            vN = normalize(normalMatrix * normal);
            vec4 mv = modelViewMatrix * vec4(position, 1.0);
            vV = normalize(-mv.xyz);
            gl_Position = projectionMatrix * mv;
          }`,fragmentShader:`
          uniform float uLen; varying float vT; varying vec3 vN; varying vec3 vV;
          void main() {
            float along = 1.0 - smoothstep(0.0, uLen, vT);
            float edge = pow(abs(dot(vN, vV)), 1.6);
            gl_FragColor = vec4(vec3(0.75, 0.82, 1.0) * along * edge * 0.42, 1.0);
          }`}));i.position.copy(e),i.quaternion.setFromUnitVectors(new b(0,-1,0),t.clone().sub(e).normalize()),h.add(i)}Z(e,p,h),e.camOverride={pos:t.toArray(),look:n.toArray()}}async function le(e,t){ae(e),se(e,new Set,.35,.3);let n=[-9.5,-64.2],r=new x(new b(n[0],6,n[1]),new b(0,-1,0)).intersectObjects(e.world.scene.children,!0)[0]?.point.y??0,i=(e,t,n,i)=>{let a=new T(new L(t-e,.04,.1),i);return a.position.set((e+t)/2,r+.03,n),a},o=new y({color:2760726,emissive:new z(1,.66,.3),emissiveIntensity:3.2}),s=new y({color:1777186,roughness:.25,metalness:.4}),c=new a;for(let e of[-67.6,-60.9]){c.add(i(n[0]-.3,26,e,o),i(-26,n[0]-.3,e,s));for(let t=-24;t<=24;t+=1.5)if(t>n[0]-.4&&Math.round((t+24)/1.5)%4==0&&t<16){let n=new A(0xffa860,5,5.5,2);n.position.set(t,r+.45,e+(e<-64?.6:-.6)),c.add(n)}}Z(e,c),await oe(e,t,`./a3/hero_boy.glb`,{height:1.72,yaw:Math.PI/2,clip:`walk`,t:.42,at:n,face:[-24,-64.6],y:r}),e.camOverride={pos:[-15.6,1.1,-63.1],look:[-3,1.6,-65.4]}}async function ue(e,t){ae(e),se(e,new Set,.5,.45);let n=[];e.world.scene.traverse(e=>{let t=e;if(t.isInstancedMesh&&t.count===36){let e=t.material;e.emissive&&e.emissive.getHex()!==0&&n.push(t)}});let r=n.map(e=>{let t=e.material.clone();t.emissive.setRGB(0,0,0),t.color.set(`#6b7380`),t.roughness=.25;let n=new s(e.geometry,t,36);return n.frustumCulled=!1,e.parent?.add(n),n}),i=[];e.world.scene.traverse(e=>{let t=e;t.isInstancedMesh&&t.count===144&&t.material.type===`MeshBasicMaterial`&&i.push(t)});let o=new z(.03,.028,.025),c=new C().makeScale(0,0,0),l=new C;e.tickers.push(()=>{n.forEach((e,t)=>{let n=r[t];n.position.copy(e.position),n.quaternion.copy(e.quaternion);for(let t=0;t<36;t++){e.getMatrixAt(t,l);let r=t<18;n.setMatrixAt(t,r?c:l),r||e.setMatrixAt(t,c)}n.instanceMatrix.needsUpdate=!0,e.instanceMatrix.needsUpdate=!0});for(let e of i){for(let t=0;t<e.count;t++)t%72>=36&&e.setColorAt(t,o);e.instanceColor&&(e.instanceColor.needsUpdate=!0)}});let d=new a;e.world.scene.traverse(e=>{let t=e;if(!t.isInstancedMesh||t.name!==`prop_utility`||d.children.length)return;let n=new C;t.getMatrixAt(0,n);let r=new b;n.decompose(new b,new u,r);let i=new T(t.geometry,t.material);i.scale.copy(r).multiplyScalar(1.25),d.add(i)});let f=new y({color:9080726,metalness:.85,roughness:.3}),m=new T(new g(.035,.035,.85,12),f);m.geometry.translate(0,.42,0),m.position.set(.42,.95,0),m.rotation.z=-.55;let h=new T(new p(.075,20,14),new y({color:0xc01818,roughness:.35}));h.position.set(0,.85,0),m.add(h);let _=new T(new p(.05,16,10),new y({color:1060880,emissive:new z(.2,1,.3),emissiveIntensity:2.5}));_.position.set(-.15,1.42,.2),d.add(m,_),d.position.set(15.2,0,-50.2),d.rotation.y=.7,Z(e,d),await oe(e,t,`./a3/hero_boy.glb`,{height:1.72,yaw:Math.PI/2,clip:`idle`,t:.6,at:[14.2,-49.3],face:[26,-63.5]}),e.camOverride={pos:[10.6,1,-43.6],look:[23.5,10.5,-62]}}async function de(e,t,n,r){await document.fonts.load(`700 96px "Noto Sans HK"`).catch(()=>void 0),t>=20?await re(e,t,n,r):t>=10?te(e,r,t,Number(new URLSearchParams(location.search).get(`shot`)??1)):t===1?he(e):t===2?await ge(e,n):t===3&&await _e(e,n)}function Q(e=`rgba(255,255,255,1)`,n=`rgba(255,255,255,0)`){let r=document.createElement(`canvas`);r.width=r.height=128;let i=r.getContext(`2d`),a=i.createRadialGradient(64,64,0,64,64,64);a.addColorStop(0,e),a.addColorStop(.25,e.replace(/[\d.]+\)$/,`0.55)`)),a.addColorStop(1,n),i.fillStyle=a,i.fillRect(0,0,128,128);let o=new N(r);return o.colorSpace=t,o}function fe(e,t,n,r){let i=document.createElement(`canvas`),a=i.getContext(`2d`),o=`700 ${t}px "Noto Sans HK"`;a.font=o;let s=Math.round(t*.45);i.width=Math.ceil(a.measureText(e).width)+s*2,i.height=Math.round(t*1.3)+s*2,a.font=o,a.textAlign=`center`,a.textBaseline=`middle`,a.shadowColor=r,a.shadowBlur=t*.4,a.fillStyle=n;for(let t=0;t<2;t++)a.fillText(e,i.width/2,i.height/2);return a.shadowBlur=0,a.fillText(e,i.width/2,i.height/2),i}function pe(e){let n=new N(e);return n.colorSpace=t,n.anisotropy=4,n}function $(e,...t){for(let n of t)e.world.scene.add(n)}function me(t,n,i,a){let o=new E;o.setAttribute(`position`,new r(t.flatMap(e=>[e.x,e.y,e.z]),3)),o.setAttribute(`seed`,new r(t.map(()=>Math.random()),1));let s=new d({uniforms:{uTime:{value:0},uColor:{value:n},uSize:{value:i},uRise:{value:a}},vertexShader:`
      attribute float seed;
      uniform float uTime, uSize, uRise;
      varying float vA;
      void main() {
        float k = fract(uTime * (0.18 + seed * 0.25) + seed * 7.0);
        vec3 p = position + vec3(sin(seed * 40.0 + uTime) * 0.25, k * uRise, cos(seed * 30.0 + uTime) * 0.25);
        vA = sin(k * 3.14159) * (0.5 + 0.5 * seed);
        vec4 mv = modelViewMatrix * vec4(p, 1.0);
        gl_PointSize = uSize * (0.6 + seed) * (300.0 / -mv.z);
        gl_Position = projectionMatrix * mv;
      }`,fragmentShader:`
      uniform vec3 uColor;
      varying float vA;
      void main() {
        float d = length(gl_PointCoord - 0.5);
        float a = smoothstep(0.5, 0.0, d);
        gl_FragColor = vec4(uColor * a * vA * 2.2, 1.0);
      }`,blending:2,transparent:!0,depthWrite:!1});return{points:new e(o,s),mat:s}}function he(e){let t=[[-34,-50],[-27,-55],[-18,-59],[-8,-60],[1,-57],[9,-56],[16,-59],[22,-60],[25,-57.5]].map(([e,t])=>new b(e,.06,t)),n=new O(t,!1,`centripetal`),i=n.getLength(),a=.6,o=i*a,c=Math.ceil(i/.2),l=[],p=[],m=[];for(let e=0;e<=c;e++){let t=e/c,r=n.getPointAt(t),a=n.getTangentAt(t),o=new b(-a.z,0,a.x).normalize().multiplyScalar(.75);l.push(r.x-o.x,r.y,r.z-o.z,r.x+o.x,r.y,r.z+o.z),p.push(t*i,-1,t*i,1),e<c&&m.push(e*2,e*2+1,e*2+2,e*2+1,e*2+3,e*2+2)}let h=new E;h.setAttribute(`position`,new r(l,3)),h.setAttribute(`uv`,new r(p,2)),h.setIndex(m);let g=new d({uniforms:{uTime:{value:0},uHead:{value:o}},vertexShader:`
      varying vec2 vUv;
      void main() { vUv = uv; gl_Position = projectionMatrix * modelViewMatrix * vec4(position, 1.0); }`,fragmentShader:`
      uniform float uTime, uHead;
      varying vec2 vUv;
      void main() {
        float d = vUv.x, v = vUv.y;
        float behind = step(d, uHead);
        float core = exp(-v * v * 9.0);
        float halo = exp(-v * v * 1.6) * 0.35;
        float pulse = 0.65 + 0.7 * smoothstep(0.8, 1.0, fract((d - uTime * 4.0) / 6.0));
        float young = 0.55 + 0.45 * smoothstep(uHead - 25.0, uHead, d);
        vec3 gold = vec3(1.0, 0.6, 0.18);
        vec3 lit = gold * (core * 1.7 + halo) * pulse * young;
        float dash = step(0.55, fract(d / 1.6 - uTime * 0.6)) * exp(-v * v * 14.0);
        vec3 ahead = vec3(0.55, 0.78, 1.0) * dash * 0.7;
        float head = exp(-pow((d - uHead) / 1.4, 2.0)) * core * 2.5;
        gl_FragColor = vec4(behind * lit + (1.0 - behind) * ahead + gold * head, 1.0);
      }`,blending:2,transparent:!0,depthWrite:!1}),_=new T(h,g);_.renderOrder=2;let v=.72,y=Math.floor(o/v),x=new s(new f(.2,.34).rotateX(-Math.PI/2),new P({map:Q(`rgba(255,214,150,1)`),color:new z(2.6,1.7,.7),blending:2,transparent:!0,depthWrite:!1}),y),S=new C;for(let e=0;e<y;e++){let t=e*v/i,r=n.getPointAt(t),a=n.getTangentAt(t),o=new b(-a.z,0,a.x).normalize().multiplyScalar(e%2?.17:-.17);S.compose(r.clone().add(o).setY(.08),new u().setFromAxisAngle(new b(0,1,0),Math.atan2(a.x,a.z)),new b(1,1,1)),x.setMatrixAt(e,S)}let w=[];for(let e=0;e<420;e++){let e=Math.random()*o/i,t=n.getPointAt(e);w.push(t.add(new b((Math.random()-.5)*1.6,.1,(Math.random()-.5)*1.6)))}let D=me(w,new z(1,.7,.3),.5,2.6),k=[];for(let e=0;e<6;e++){let t=n.getPointAt(a*(e+.5)/6),r=new A(0xffb060,26,13,2);r.position.set(t.x,1.2,t.z),k.push(r)}$(e,_,x,D.points,...k);let j=n.getPointAt(a),M=n.getTangentAt(a);e.player.teleport(new b(j.x,1.2,j.z)),e.player.facing=Math.atan2(-M.x,-M.z),e.camOverride={pos:[-41,17,-47],look:[12,1,-60]},e.tickers.push((e,t)=>{g.uniforms.uTime.value=t,D.mat.uniforms.uTime.value=t})}async function ge(e,t){let r=ee.r,i=7.68,o=new T(new h(r-1.95,r+1.95,360,1).rotateX(-Math.PI/2),new d({uniforms:{uTime:{value:0},uR:{value:r}},vertexShader:`
        varying vec2 vP;
        void main() { vP = (modelMatrix * vec4(position, 1.0)).xz; gl_Position = projectionMatrix * modelViewMatrix * vec4(position, 1.0); }`,fragmentShader:`
        uniform float uTime, uR;
        varying vec2 vP;
        void main() {
          float rr = length(vP);
          float a = atan(vP.y, vP.x);
          float g = pow(0.5 + 0.5 * sin(rr * 95.0), 5.0);
          vec3 base = vec3(0.012, 0.012, 0.018) + g * 0.05;
          float sheen = pow(max(0.0, cos(2.0 * (a - uTime * 0.7))), 26.0);
          vec3 hue = mix(vec3(0.62, 0.22, 1.0), vec3(0.1, 0.85, 1.0), 0.5 + 0.5 * sin(rr * 2.2));
          vec3 col = base + hue * sheen * (0.5 + g * 1.4) * 2.2;
          float edge = exp(-pow((rr - (uR - 1.9)) / 0.06, 2.0)) + exp(-pow((rr - (uR + 1.9)) / 0.06, 2.0));
          col += vec3(1.0, 0.25, 0.7) * edge * 2.0;
          gl_FragColor = vec4(col, 1.0);
        }`}));o.position.y=i;let c=new T(new h(r+1.98,r+2.22,360,1).rotateX(-Math.PI/2),new d({uniforms:{uTime:{value:0}},vertexShader:`
        varying vec2 vP;
        void main() { vP = (modelMatrix * vec4(position, 1.0)).xz; gl_Position = projectionMatrix * modelViewMatrix * vec4(position, 1.0); }`,fragmentShader:`
        uniform float uTime;
        varying vec2 vP;
        void main() {
          float a = atan(vP.y, vP.x) / 6.28318;
          float on = step(0.45, fract(a * 90.0 - uTime * 1.6));
          gl_FragColor = vec4(vec3(1.0, 0.2, 0.75) * on * 2.4, 1.0);
        }`,blending:2,transparent:!0,depthWrite:!1}));c.position.y=7.699999999999999;let l=new P({color:new z(2.2,2.2,2.2),toneMapped:!1}),p=new s(new L(.22,1,.22).translate(0,.5,0),l,140),m=new z;for(let e=0;e<140;e++)p.setColorAt(e,m.setHSL(.78-.28*(.5+.5*Math.sin(e/140*Math.PI*4)),.95,.55));let v=16.45,x=new b(8.2,v,4.6),S=j.degToRad(28),w=new b(Math.cos(S)*r,i,Math.sin(S)*r),E=new y({color:0xd7dbe2,metalness:1,roughness:.22}),D=new a,O=new T(new g(1.1,1.3,1,40),E);O.position.copy(x).add(new b(0,.5,0));let k=x.clone().add(new b(0,2.6,0)),M=w.clone().add(new b(0,1.4,0)),N=(e,t,n)=>{let r=t.clone().sub(e),i=new T(new g(n,n,r.length(),20),E);return i.position.copy(e).addScaledVector(r,.5),i.quaternion.setFromUnitVectors(new b(0,1,0),r.normalize()),i},I=new T(new L(1.6,.5,.9),E);I.position.copy(M),I.lookAt(k);let R=new n(new _({map:Q(`rgba(140,240,255,1)`),color:new z(3,3,3),blending:2,depthWrite:!1}));R.position.copy(w).add(new b(0,.25,0)),R.scale.setScalar(4.5),D.add(O,N(x.clone().add(new b(0,1,0)),k,.32),N(k,M,.22),I,N(M,w,.06),R);let B=fe(`你一定搞唔掂`,220,`#ff4f86`,`rgba(170,40,255,0.95)`),V=pe(B),H=B.width/B.height,U=new a,W=.64,G=new T(new f(6*H*W,6),new P({map:V,transparent:!0,depthWrite:!1,blending:2,color:new z(2.2,2.2,2.2)})),K=G.geometry.getAttribute(`uv`);for(let e=0;e<K.count;e++)K.setX(e,K.getX(e)*W);G.position.x=-(6*H*.36)/2,U.add(G);for(let[e,t]of[[-.12,new z(0,1.6,2)],[.12,new z(2,0,1.4)]]){let n=G.clone();n.material=new P({map:V,transparent:!0,depthWrite:!1,blending:2,color:t,opacity:.45}),n.position.x+=e,U.add(n)}let q=[],J=6*H;for(let e=0;e<10;e++)for(let t=0;t<6;t++){let n=W+.36*e/10,r=W+.36*(e+1)/10,i=t/6,a=(t+1)/6,o=new f(J*(r-n),6*(a-i)),s=o.getAttribute(`uv`);for(let e=0;e<s.count;e++)s.setXY(e,n+s.getX(e)*(r-n),i+s.getY(e)*(a-i));let c=new T(o,G.material),l=-J/2+J*(n+r)*.5,u=-3+6*(i+a)*.5;c.position.set(l,u,0),c.userData.home=c.position.clone();let d=(n-W)/.36;q.push({mesh:c,dir:new b(.8+Math.random()*2.5,(Math.random()-.4)*2.2,(Math.random()-.5)*2).multiplyScalar(.5+d*1.6),spin:new b(Math.random()-.5,Math.random()-.5,Math.random()-.5).multiplyScalar(2.4)}),U.add(c)}let Y=new b(27,25,36);U.position.set(-2,23.5,2),U.lookAt(Y);let te=me(Array.from({length:260},()=>new b(4+Math.random()*10,20+Math.random()*7,2+(Math.random()-.5)*4)),new z(1,.35,.75),.45,3),X=[new A(0xb05cff,60,22,2),new A(3199231,40,18,2)];X[0].position.set(2,20.45,1),X[1].position.set(-6,19.45,-2),$(e,o,c,p,D,U,te.points,...X);try{let n=await t.gltf(`./a3/c_dj.glb`,35e3),r=new F(n.scene),i=n.animations.find(e=>/idle/i.test(e.name))??n.animations[0];i&&r.clipAction(i).play(),n.scene.position.set(1.5,16.5,1.5),n.scene.lookAt(Y.x,v,Y.z),n.scene.scale.setScalar(1.6),$(e,n.scene),e.tickers.push(e=>r.update(e))}catch(e){console.warn(`concept dj:`,e)}e.player.teleport(new b(-14,1.2,14)),e.camOverride={pos:[Y.x,Y.y,Y.z],look:[-1,11,-2]};let ne=o.material,re=c.material;e.tickers.push((e,t)=>{ne.uniforms.uTime.value=t,re.uniforms.uTime.value=t,te.mat.uniforms.uTime.value=t;let n=new C;for(let e=0;e<140;e++){let a=e/140*Math.PI*2,o=.4+3.6*Math.abs(Math.sin(t*2.6+e*.37))*(.45+.55*Math.abs(Math.sin(e*.11+t*.9)));n.compose(new b(Math.cos(a)*(r+2.6),i,Math.sin(a)*(r+2.6)),new u,new b(1,o,1)),p.setMatrixAt(e,n)}p.instanceMatrix.needsUpdate=!0;let a=.75+.25*Math.sin(t*.8);for(let e of q){let t=e.mesh.userData.home;e.mesh.position.copy(t).addScaledVector(e.dir,a),e.mesh.rotation.set(e.spin.x*a,e.spin.y*a,e.spin.z*a)}})}async function _e(e,t){let r=new b(I.x,I.hub+I.r-.6,I.z-2.4),i=new b(I.x-26,I.hub+6,I.z-90),o=new m;o.position.copy(r),o.lookAt(i),o.rotateY(Math.PI),o.updateMatrixWorld(!0);let s=(e,t,n)=>new b(e,t,n).applyMatrix4(o.matrixWorld),c=j.degToRad(62),u=Math.tan(c/2),d=u*.5131578947368421,f=new y({color:2566963,metalness:.7,roughness:.35}),h=new y({color:3811868,metalness:.2,roughness:.6,emissive:new z(.18,.1,.04)}),g=new a,v=(e,t,n,r,i,a)=>{let o=new T(new L(e,t,.05),a);o.position.set(n,r,i),g.add(o)};v(.07,u*2.4,-d*.93,0,-1,f),v(.07,u*2.4,d*.93,0,-1,f),v(d*2.4,.07,0,u*.9,-1,f),v(d*2.4,u*.5,0,-u*.98,-.95,h),v(d*2.4,.03,0,-u*.72,-1,f),g.position.copy(r),g.quaternion.copy(o.quaternion);let x=[`我應該快啲好返`,`人哋得，點解我唔得`,`一定係我唔夠好`,`我唔可以停`,`冇人會明`],S=[[-1.2,2,-10,1.05],[1.1,-.3,-12.5,1.3],[-1,-1.55,-7.5,.78],[1.7,3.6,-15.5,.95],[-2.4,4.9,-19,.85]],C=new D({color:854806,roughness:.12,metalness:.1,clearcoat:1,clearcoatRoughness:.08,transparent:!0,opacity:.88}),w=Q(`rgba(150,120,255,0.9)`),E=new a,O=[];x.forEach((e,t)=>{let[r,i,o,c]=S[t],l=new a;l.position.copy(s(r,i,o));let u=new T(new p(c,40,24),C),d=new n(new _({map:w,color:new z(.7,.55,1.4),blending:2,depthWrite:!1,opacity:.6}));d.scale.setScalar(c*2.9);let f=fe(e,96,`#efeaff`,`rgba(120,80,255,0.9)`),m=new n(new _({map:pe(f),depthWrite:!1,depthTest:!1})),h=c*2.4;m.scale.set(h,h*f.height/f.width,1),m.renderOrder=5,l.add(d,u,m),E.add(l),O.push({o:l,y:l.position.y,k:Math.random()*6})});let k=Q(`rgba(255,220,150,1)`),M=[],N=[];[[s(.4,-1.4,-8.5),s(6,10,-42)],[s(-.2,.7,-11),s(-5,14,-50)],[s(2.6,1.8,-13),s(11,16,-58)]].forEach(([e,t],r)=>{let i=e.clone().lerp(t,.5).add(new b(0,4,0)),a=new l(e,i,t);for(let e=0;e<70;e++)N.push(a.getPoint(e/70).add(new b((Math.random()-.5)*.4,(Math.random()-.5)*.4,(Math.random()-.5)*.4)));let o=new n(new _({map:k,color:new z(3,2.2,1.2),blending:2,depthWrite:!1}));o.position.copy(a.getPoint(.18+r*.12)),o.scale.setScalar(1.6),M.push(o);let s=new n(new _({map:k,color:new z(4,3,1.6),blending:2,depthWrite:!1}));s.position.copy(t),s.scale.setScalar(4.5),M.push(s)});let P=me(N,new z(1,.75,.4),.35,.6),F=[];for(let e=0;e<90;e++)F.push(s((Math.random()-.5)*140,25+Math.random()*60,-110-Math.random()*60));let R=me(F,new z(1,.85,.6),2.6,.2);$(e,g,E,...M,P.points,R.points);let B=new A(0xffa860,1.2,3,2);B.position.copy(s(0,.3,.4)),$(e,B);try{let n=await t.gltf(`./a3/c_beast.glb`,35e3);n.scene.traverse(e=>{e.name.startsWith(`bubble`)&&(e.visible=!1)}),n.scene.position.copy(s(d*.95,-1.55,-2.3)),n.scene.lookAt(s(d*.4,-1.55,6)),n.scene.scale.setScalar(.8),$(e,n.scene)}catch(e){console.warn(`concept beast:`,e)}e.camOverride={pos:[r.x,r.y,r.z],look:[i.x,i.y,i.z]},e.tickers.push((e,t)=>{P.mat.uniforms.uTime.value=t,R.mat.uniforms.uTime.value=t*.1;for(let e of O)e.o.position.y=e.y+Math.sin(t*.7+e.k)*.18})}export{de as installConcept};