import{A as e,Ar as t,D as n,Dr as r,Er as i,Ft as a,G as o,Hn as s,I as c,It as l,Jt as u,M as d,Nt as f,P as p,Pt as m,Qn as h,Qt as g,Rt as _,Vt as v,Wt as y,Xt as b,Zt as x,_r as S,cr as C,ct as w,dt as T,en as E,ft as D,jt as O,lr as k,mt as A,or as j,ot as M,qn as N,sn as P,t as F,tn as I,tr as L,xt as R,z,zt as B}from"./harbour-BkSvbAQO.js";import{n as V,t as H}from"./Pass-whhcI25Q.js";import{a as U}from"./renderer-DR1mYCfC.js";import{n as W}from"./world-DpD7quuM.js";import{q as ee}from"./main-DBiAU1Bm.js";var G={name:`AfterimageShader`,uniforms:{damp:{value:.96},tOld:{value:null},tNew:{value:null}},vertexShader:`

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

		}`},K=class extends V{constructor(e=.96){super(),this.uniforms=S.clone(G.uniforms),this.damp=e,this.compFsMaterial=new L({uniforms:this.uniforms,vertexShader:G.vertexShader,fragmentShader:G.fragmentShader}),this.copyFsMaterial=new L({uniforms:S.clone(U.uniforms),vertexShader:U.vertexShader,fragmentShader:U.fragmentShader,blending:0,depthTest:!1,depthWrite:!1}),this._textureComp=new t(window.innerWidth,window.innerHeight,{magFilter:v,type:D,depthBuffer:!1}),this._textureOld=new t(window.innerWidth,window.innerHeight,{magFilter:v,type:D,depthBuffer:!1}),this._compFsQuad=new H(this.compFsMaterial),this._copyFsQuad=new H(this.copyFsMaterial)}get damp(){return this.uniforms.damp.value}set damp(e){this.uniforms.damp.value=e}render(e,t,n){this.uniforms.tOld.value=this._textureOld.texture,this.uniforms.tNew.value=n.texture,e.setRenderTarget(this._textureComp),this._compFsQuad.render(e),this._copyFsQuad.material.uniforms.tDiffuse.value=this._textureComp.texture,this.renderToScreen?(e.setRenderTarget(null),this._copyFsQuad.render(e)):(e.setRenderTarget(t),this.clear&&e.clear(),this._copyFsQuad.render(e));let r=this._textureOld;this._textureOld=this._textureComp,this._textureComp=r}setSize(e,t){this._textureComp.setSize(e,t),this._textureOld.setSize(e,t)}dispose(){this._textureComp.dispose(),this._textureOld.dispose(),this.compFsMaterial.dispose(),this.copyFsMaterial.dispose(),this._compFsQuad.dispose(),this._copyFsQuad.dispose()}},q={name:`BokehShader`,defines:{DEPTH_PACKING:1,PERSPECTIVE_CAMERA:1},uniforms:{tColor:{value:null},tDepth:{value:null},focus:{value:1},aspect:{value:1},aperture:{value:.025},maxblur:{value:.01},nearClip:{value:1},farClip:{value:1e3}},vertexShader:`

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

		}`},J=class extends V{constructor(e,n,r){super(),this.scene=e,this.camera=n;let i=r.focus===void 0?1:r.focus,a=r.aperture===void 0?.025:r.aperture,o=r.maxblur===void 0?1:r.maxblur;this._renderTargetDepth=new t(1,1,{minFilter:v,magFilter:v,type:D}),this._renderTargetDepth.texture.name=`BokehPass.depth`,this._materialDepth=new l,this._materialDepth.depthPacking=P,this._materialDepth.blending=0;let s=S.clone(q.uniforms);s.tDepth.value=this._renderTargetDepth.texture,s.focus.value=i,s.aspect.value=n.aspect,s.aperture.value=a,s.maxblur.value=o,s.nearClip.value=n.near,s.farClip.value=n.far,this.materialBokeh=new L({defines:Object.assign({},q.defines),uniforms:s,vertexShader:q.vertexShader,fragmentShader:q.fragmentShader}),this.uniforms=s,this._fsQuad=new H(this.materialBokeh),this._oldClearColor=new z}render(e,t,n){this.scene.overrideMaterial=this._materialDepth,e.getClearColor(this._oldClearColor);let r=e.getClearAlpha(),i=e.autoClear;e.autoClear=!1,e.setClearColor(0xffffff),e.setClearAlpha(1),e.setRenderTarget(this._renderTargetDepth),e.clear(),e.render(this.scene,this.camera),this.uniforms.tColor.value=n.texture,this.uniforms.nearClip.value=this.camera.near,this.uniforms.farClip.value=this.camera.far,this.renderToScreen?(e.setRenderTarget(null),this._fsQuad.render(e)):(e.setRenderTarget(t),e.clear(),this._fsQuad.render(e)),this.scene.overrideMaterial=null,e.setClearColor(this._oldClearColor),e.setClearAlpha(r),e.autoClear=i}setSize(e,t){this.materialBokeh.uniforms.aspect.value=e/t,this._renderTargetDepth.setSize(e,t)}dispose(){this._renderTargetDepth.dispose(),this._materialDepth.dispose(),this.materialBokeh.dispose(),this._fsQuad.dispose()}},Y={1:{boy:[.6,13.6],face:[0,6],cam:[2.2,1.9,18.6],look:[-.8,3.2,6]},2:{boy:[6,-57.5],face:[F.x,F.z],cam:[-2.5,2.4,-52.5],look:[22,8.5,-64]}};function te(e,t,n,i){let a=Y[i]??Y[1],[o,s]=a.boy;e.player.teleport(new r(o,1.2,s)),e.player.facing=Math.atan2(-(a.face[0]-o),-(a.face[1]-s)),e.camOverride={pos:[...a.cam],look:[...a.look]};let c=e.world.scene,l=new r(...a.cam),u=l.distanceTo(new r(o,1.4,s));if(n===11)t.setBloom(.34,.5,.85),t.setGrade({vignette:.52,grain:.035,contrast:.38,saturation:1.08,shadowTint:`#0b3341`,highTint:`#5c3305`}),c.fog=new w(`#1b2331`,.011),e.camOverride.fov=48,t.insertPass(new J(c,e.viewCamera,{focus:u,aperture:.0016,maxblur:.007})),X(e,l);else if(n===12)t.setBloom(.6,.85,.62),t.setGrade({vignette:.22,grain:0,contrast:.06,saturation:.92,shadowTint:`#2a1d58`,highTint:`#5c3a4c`}),c.fog=new w(`#2c2858`,.012),e.camOverride.fov=55,t.insertPass(new J(c,e.viewCamera,{focus:u,aperture:.0025,maxblur:.01})),ne(e,l);else if(n===13){t.setBloom(.55,.75,.7),t.setGrade({vignette:.58,grain:.085,contrast:.46,saturation:1.45,shadowTint:`#0c4021`,highTint:`#701030`,aberration:.0035}),c.fog=new w(`#0d1f17`,.009);let n=new r(...a.cam).sub(new r(...a.look)).normalize(),o=l.clone().addScaledVector(n,4.5),s=new r(-n.z,0,n.x).normalize();e.camOverride={pos:[o.x,o.y,o.z],look:[...a.look],fov:36,roll:.12},t.insertPass(new K(.55));let u=i===2?[[`#ff2a55`,[2,3.5,-55]],[`#2bff7a`,[12,3,-61]]]:[[`#2bff7a`,[-3,3.2,10]],[`#ff2a55`,[4,3.5,12]]];for(let[e,t]of u){let n=new x(e,16,14,2);n.position.set(...t),c.add(n)}let d=e.camOverride;e.tickers.push((e,t)=>{let n=Math.sin(t*.9)*.45;d.pos=[o.x+s.x*n,o.y+Math.sin(t*.6)*.25,o.z+s.z*n]})}}function X(e,t){let n=[],r=[];for(let e=0;e<2600;e++){let e=t.x+(Math.random()-.5)*34,i=t.z+(Math.random()-.5)*34;if(Math.hypot(e-t.x,i-t.z)<5)continue;let a=Math.random()*14;n.push(e,a,i,e+.01,a-.28,i),r.push(a,a)}let i=new d;i.setAttribute(`position`,new M(n,3)),i.setAttribute(`seed`,new M(r,1));let a=new L({uniforms:{uTime:{value:0}},vertexShader:`
      attribute float seed;
      uniform float uTime;
      void main() {
        vec3 p = position;
        // both ends of a streak fall together (wrapping each end alone drew 14 m lines)
        p.y = mod(seed - uTime * 11.0, 14.0) + (position.y - seed);
        gl_Position = projectionMatrix * modelViewMatrix * vec4(p, 1.0);
      }`,fragmentShader:`
      void main() { gl_FragColor = vec4(vec3(0.55, 0.62, 0.72) * 0.22, 1.0); }`,blending:2,transparent:!0,depthWrite:!1});e.world.scene.add(new R(i,a)),e.tickers.push((e,t)=>{a.uniforms.uTime.value=t})}function ne(e,t){let n=[],r=[];for(let e=0;e<700;e++){let e=t.x+(Math.random()-.5)*50,i=t.z+(Math.random()-.5)*50-12;Math.hypot(e-t.x,i-t.z)<6||(n.push(e,Math.random()*16,i),r.push(Math.random()))}let i=new d;i.setAttribute(`position`,new M(n,3)),i.setAttribute(`seed`,new M(r,1));let a=new L({uniforms:{uTime:{value:0}},vertexShader:`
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
      }`,blending:2,transparent:!0,depthWrite:!1});e.world.scene.add(new g(i,a)),e.tickers.push((e,t)=>{a.uniforms.uTime.value=t})}async function re(e,t,n,r){t===20?ce(e):t===21?await le(e,n):t===22&&await ue(e,n)}var ie=390/760;function Z(e,...t){for(let n of t)e.world.scene.add(n)}function ae(e){e.player.teleport(new r(0,1.2,13.4)),e.player.root.visible=!1}async function oe(e,t,r,i){let a=await t.gltf(r,4e4),o=W(a.scene,i.height,{minRoughness:.6,maxMetalness:.15,emissiveDamp:.3});o.rotation.y=i.yaw,o.traverse(e=>{e.isSkinnedMesh&&(e.frustumCulled=!1)});let s=new T;s.add(o);let[c,l]=i.at;s.position.set(c,i.y??0,l),s.rotation.y=Math.atan2(-(i.face[0]-c),-(i.face[1]-l));let u=new n(o),d=a.animations.find(e=>e.name.toLowerCase().includes(i.clip))??a.animations[0];return d&&(u.clipAction(d).play(),u.setTime(i.t)),Z(e,s),{root:s,bone:e=>o.getObjectByName(e)}}function se(e,t,n=.08,r=.25){e.world.scene.traverse(e=>{if(t.has(e))return;let i=e;if(i.isMesh){let e=Array.isArray(i.material)?i.material:[i.material];for(let t of e)t&&`emissiveIntensity`in t&&!t.userData.mockDimmed&&(t.emissiveIntensity*=n,t.userData.mockDimmed=!0)}let a=e;(a.isPointLight||e.isSpotLight)&&(a.intensity*=r)})}function ce(t){ae(t);let n=new r(F.x-.4,F.hub+F.r-1.2,F.z+2.6),c=new r(-4,14,50),l=new u(62,ie,.1,2e3);l.position.copy(n),l.lookAt(c),l.updateMatrixWorld(!0);let d=(e,t,n)=>new r(e,t,n).applyMatrix4(l.matrixWorld),f=Math.tan(O.degToRad(31)),p=f*ie,h=new B({color:2566963,metalness:.7,roughness:.35}),g=new B({color:3811868,metalness:.2,roughness:.6}),_=new T,v=(t,n,r,i,a,o)=>{let s=new m(new e(t,n,.05),o);s.position.set(r,i,a),_.add(s)};v(.016,f*2.4,-p*.99,0,-1,h),v(.016,f*2.4,p*.99,0,-1,h),v(p*2.4,.016,0,f*.985,-1,h),v(p*2.4,f*.3,0,+-f,-.95,g),v(p*2.4,.02,0,-f*.84,-1,h),_.position.copy(n),_.quaternion.copy(l.quaternion);let y=new T;se(t,new Set);let S=new s,C=t.world.scene.children.filter(e=>e!==_&&e!==y),w=[],E=7,D=()=>(E=E*16807%0x7fffffff)/0x7fffffff;for(let e=0;e<400&&w.length<20;e++){S.setFromCamera(new i(D()*1.7-.85,D()*1.1-.35),l);let e=S.intersectObjects(C,!0)[0];if(!e||!e.face||e.point.y<5||e.distance>170)continue;let t=e.face.normal.clone().transformDirection(e.object.matrixWorld);Math.abs(t.y)>.3||w.some(t=>t.p.distanceTo(e.point)<7)||w.push({p:e.point.clone(),n:t,d:e.distance})}w.sort((e,t)=>e.d-t.d);let k=w.find(e=>e.d>55&&e.d<130&&e.p.y>14)??w[0],A=w.filter(e=>e!==k&&e.d>40).slice(0,3);for(let e of w){let t=e===k||A.includes(e),n=new m(new b(t?2.6:1.1,t?1.8:.8),new a({color:t?new z(2.4,1.55,.75):new z(.75,.9,1.35)}));if(n.position.copy(e.p).addScaledVector(e.n,.12),n.lookAt(e.p.clone().add(e.n)),y.add(n),e===k){let t=new x(0xffb070,30,9,2);t.position.copy(e.p).addScaledVector(e.n,1.6),y.add(t)}}if(k){let e=d(p*.45,-f*.55,-1.2),t=k.p.clone().addScaledVector(k.n,.5),n=e.distanceTo(t),i=new o(.04,1.9,n,32,1,!0);i.translate(0,-n/2,0);let a=new m(i,new L({transparent:!0,depthWrite:!1,blending:2,side:2,uniforms:{uLen:{value:n}},vertexShader:`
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
          }`}));a.position.copy(e),a.quaternion.setFromUnitVectors(new r(0,-1,0),t.clone().sub(e).normalize()),y.add(a)}Z(t,_,y),t.camOverride={pos:n.toArray(),look:c.toArray()}}async function le(t,n){ae(t),se(t,new Set,.35,.3);let i=[-9.5,-64.2],a=new s(new r(i[0],6,i[1]),new r(0,-1,0)).intersectObjects(t.world.scene.children,!0)[0]?.point.y??0,o=(t,n,r,i)=>{let o=new m(new e(n-t,.04,.1),i);return o.position.set((t+n)/2,a+.03,r),o},c=new B({color:2760726,emissive:new z(1,.66,.3),emissiveIntensity:3.2}),l=new B({color:1777186,roughness:.25,metalness:.4}),u=new T;for(let e of[-67.6,-60.9]){u.add(o(i[0]-.3,26,e,c),o(-26,i[0]-.3,e,l));for(let t=-24;t<=24;t+=1.5)if(t>i[0]-.4&&Math.round((t+24)/1.5)%4==0&&t<16){let n=new x(0xffa860,5,5.5,2);n.position.set(t,a+.45,e+(e<-64?.6:-.6)),u.add(n)}}Z(t,u),await oe(t,n,`./a3/hero_boy.glb`,{height:1.72,yaw:Math.PI/2,clip:`walk`,t:.42,at:i,face:[-24,-64.6],y:a}),t.camOverride={pos:[-15.6,1.1,-63.1],look:[-3,1.6,-65.4]}}async function ue(e,t){ae(e),se(e,new Set,.5,.45);let n=[];e.world.scene.traverse(e=>{let t=e;if(t.isInstancedMesh&&t.count===36){let e=t.material;e.emissive&&e.emissive.getHex()!==0&&n.push(t)}});let i=n.map(e=>{let t=e.material.clone();t.emissive.setRGB(0,0,0),t.color.set(`#6b7380`),t.roughness=.25;let n=new A(e.geometry,t,36);return n.frustumCulled=!1,e.parent?.add(n),n}),a=[];e.world.scene.traverse(e=>{let t=e;t.isInstancedMesh&&t.count===144&&t.material.type===`MeshBasicMaterial`&&a.push(t)});let s=new z(.03,.028,.025),c=new f().makeScale(0,0,0),l=new f;e.tickers.push(()=>{n.forEach((e,t)=>{let n=i[t];n.position.copy(e.position),n.quaternion.copy(e.quaternion);for(let t=0;t<36;t++){e.getMatrixAt(t,l);let r=t<18;n.setMatrixAt(t,r?c:l),r||e.setMatrixAt(t,c)}n.instanceMatrix.needsUpdate=!0,e.instanceMatrix.needsUpdate=!0});for(let e of a){for(let t=0;t<e.count;t++)t%72>=36&&e.setColorAt(t,s);e.instanceColor&&(e.instanceColor.needsUpdate=!0)}});let u=new T;e.world.scene.traverse(e=>{let t=e;if(!t.isInstancedMesh||t.name!==`prop_utility`||u.children.length)return;let n=new f;t.getMatrixAt(0,n);let i=new r;n.decompose(new r,new I,i);let a=new m(t.geometry,t.material);a.scale.copy(i).multiplyScalar(1.25),u.add(a)});let d=new B({color:9080726,metalness:.85,roughness:.3}),p=new m(new o(.035,.035,.85,12),d);p.geometry.translate(0,.42,0),p.position.set(.42,.95,0),p.rotation.z=-.55;let h=new m(new j(.075,20,14),new B({color:0xc01818,roughness:.35}));h.position.set(0,.85,0),p.add(h);let g=new m(new j(.05,16,10),new B({color:1060880,emissive:new z(.2,1,.3),emissiveIntensity:2.5}));g.position.set(-.15,1.42,.2),u.add(p,g),u.position.set(15.2,0,-50.2),u.rotation.y=.7,Z(e,u),await oe(e,t,`./a3/hero_boy.glb`,{height:1.72,yaw:Math.PI/2,clip:`idle`,t:.6,at:[14.2,-49.3],face:[26,-63.5]}),e.camOverride={pos:[10.6,1,-43.6],look:[23.5,10.5,-62]}}async function de(e,t,n,r){await document.fonts.load(`700 96px "Noto Sans HK"`).catch(()=>void 0),t>=20?await re(e,t,n,r):t>=10?te(e,r,t,Number(new URLSearchParams(location.search).get(`shot`)??1)):t===1?he(e):t===2?await ge(e,n):t===3&&await _e(e,n)}function Q(e=`rgba(255,255,255,1)`,t=`rgba(255,255,255,0)`){let n=document.createElement(`canvas`);n.width=n.height=128;let r=n.getContext(`2d`),i=r.createRadialGradient(64,64,0,64,64,64);i.addColorStop(0,e),i.addColorStop(.25,e.replace(/[\d.]+\)$/,`0.55)`)),i.addColorStop(1,t),r.fillStyle=i,r.fillRect(0,0,128,128);let a=new p(n);return a.colorSpace=h,a}function fe(e,t,n,r){let i=document.createElement(`canvas`),a=i.getContext(`2d`),o=`700 ${t}px "Noto Sans HK"`;a.font=o;let s=Math.round(t*.45);i.width=Math.ceil(a.measureText(e).width)+s*2,i.height=Math.round(t*1.3)+s*2,a.font=o,a.textAlign=`center`,a.textBaseline=`middle`,a.shadowColor=r,a.shadowBlur=t*.4,a.fillStyle=n;for(let t=0;t<2;t++)a.fillText(e,i.width/2,i.height/2);return a.shadowBlur=0,a.fillText(e,i.width/2,i.height/2),i}function pe(e){let t=new p(e);return t.colorSpace=h,t.anisotropy=4,t}function $(e,...t){for(let n of t)e.world.scene.add(n)}function me(e,t,n,r){let i=new d;i.setAttribute(`position`,new M(e.flatMap(e=>[e.x,e.y,e.z]),3)),i.setAttribute(`seed`,new M(e.map(()=>Math.random()),1));let a=new L({uniforms:{uTime:{value:0},uColor:{value:t},uSize:{value:n},uRise:{value:r}},vertexShader:`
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
      }`,blending:2,transparent:!0,depthWrite:!1});return{points:new g(i,a),mat:a}}function he(e){let t=[[-34,-50],[-27,-55],[-18,-59],[-8,-60],[1,-57],[9,-56],[16,-59],[22,-60],[25,-57.5]].map(([e,t])=>new r(e,.06,t)),n=new c(t,!1,`centripetal`),i=n.getLength(),o=.6,s=i*o,l=Math.ceil(i/.2),u=[],p=[],h=[];for(let e=0;e<=l;e++){let t=e/l,a=n.getPointAt(t),o=n.getTangentAt(t),s=new r(-o.z,0,o.x).normalize().multiplyScalar(.75);u.push(a.x-s.x,a.y,a.z-s.z,a.x+s.x,a.y,a.z+s.z),p.push(t*i,-1,t*i,1),e<l&&h.push(e*2,e*2+1,e*2+2,e*2+1,e*2+3,e*2+2)}let g=new d;g.setAttribute(`position`,new M(u,3)),g.setAttribute(`uv`,new M(p,2)),g.setIndex(h);let _=new L({uniforms:{uTime:{value:0},uHead:{value:s}},vertexShader:`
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
      }`,blending:2,transparent:!0,depthWrite:!1}),v=new m(g,_);v.renderOrder=2;let y=.72,S=Math.floor(s/y),C=new A(new b(.2,.34).rotateX(-Math.PI/2),new a({map:Q(`rgba(255,214,150,1)`),color:new z(2.6,1.7,.7),blending:2,transparent:!0,depthWrite:!1}),S),w=new f;for(let e=0;e<S;e++){let t=e*y/i,a=n.getPointAt(t),o=n.getTangentAt(t),s=new r(-o.z,0,o.x).normalize().multiplyScalar(e%2?.17:-.17);w.compose(a.clone().add(s).setY(.08),new I().setFromAxisAngle(new r(0,1,0),Math.atan2(o.x,o.z)),new r(1,1,1)),C.setMatrixAt(e,w)}let T=[];for(let e=0;e<420;e++){let e=Math.random()*s/i,t=n.getPointAt(e);T.push(t.add(new r((Math.random()-.5)*1.6,.1,(Math.random()-.5)*1.6)))}let E=me(T,new z(1,.7,.3),.5,2.6),D=[];for(let e=0;e<6;e++){let t=n.getPointAt(o*(e+.5)/6),r=new x(0xffb060,26,13,2);r.position.set(t.x,1.2,t.z),D.push(r)}$(e,v,C,E.points,...D);let O=n.getPointAt(o),k=n.getTangentAt(o);e.player.teleport(new r(O.x,1.2,O.z)),e.player.facing=Math.atan2(-k.x,-k.z),e.camOverride={pos:[-41,17,-47],look:[12,1,-60]},e.tickers.push((e,t)=>{_.uniforms.uTime.value=t,E.mat.uniforms.uTime.value=t})}async function ge(t,i){let s=ee.r,c=7.68,l=new m(new N(s-1.95,s+1.95,360,1).rotateX(-Math.PI/2),new L({uniforms:{uTime:{value:0},uR:{value:s}},vertexShader:`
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
        }`}));l.position.y=c;let u=new m(new N(s+1.98,s+2.22,360,1).rotateX(-Math.PI/2),new L({uniforms:{uTime:{value:0}},vertexShader:`
        varying vec2 vP;
        void main() { vP = (modelMatrix * vec4(position, 1.0)).xz; gl_Position = projectionMatrix * modelViewMatrix * vec4(position, 1.0); }`,fragmentShader:`
        uniform float uTime;
        varying vec2 vP;
        void main() {
          float a = atan(vP.y, vP.x) / 6.28318;
          float on = step(0.45, fract(a * 90.0 - uTime * 1.6));
          gl_FragColor = vec4(vec3(1.0, 0.2, 0.75) * on * 2.4, 1.0);
        }`,blending:2,transparent:!0,depthWrite:!1}));u.position.y=7.699999999999999;let d=new a({color:new z(2.2,2.2,2.2),toneMapped:!1}),p=new A(new e(.22,1,.22).translate(0,.5,0),d,140),h=new z;for(let e=0;e<140;e++)p.setColorAt(e,h.setHSL(.78-.28*(.5+.5*Math.sin(e/140*Math.PI*4)),.95,.55));let g=16.45,_=new r(8.2,g,4.6),v=O.degToRad(28),y=new r(Math.cos(v)*s,c,Math.sin(v)*s),S=new B({color:0xd7dbe2,metalness:1,roughness:.22}),w=new T,E=new m(new o(1.1,1.3,1,40),S);E.position.copy(_).add(new r(0,.5,0));let D=_.clone().add(new r(0,2.6,0)),j=y.clone().add(new r(0,1.4,0)),M=(e,t,n)=>{let i=t.clone().sub(e),a=new m(new o(n,n,i.length(),20),S);return a.position.copy(e).addScaledVector(i,.5),a.quaternion.setFromUnitVectors(new r(0,1,0),i.normalize()),a},P=new m(new e(1.6,.5,.9),S);P.position.copy(j),P.lookAt(D);let F=new C(new k({map:Q(`rgba(140,240,255,1)`),color:new z(3,3,3),blending:2,depthWrite:!1}));F.position.copy(y).add(new r(0,.25,0)),F.scale.setScalar(4.5),w.add(E,M(_.clone().add(new r(0,1,0)),D,.32),M(D,j,.22),P,M(j,y,.06),F);let R=fe(`你一定搞唔掂`,220,`#ff4f86`,`rgba(170,40,255,0.95)`),V=pe(R),H=R.width/R.height,U=new T,W=.64,G=new m(new b(6*H*W,6),new a({map:V,transparent:!0,depthWrite:!1,blending:2,color:new z(2.2,2.2,2.2)})),K=G.geometry.getAttribute(`uv`);for(let e=0;e<K.count;e++)K.setX(e,K.getX(e)*W);G.position.x=-(6*H*.36)/2,U.add(G);for(let[e,t]of[[-.12,new z(0,1.6,2)],[.12,new z(2,0,1.4)]]){let n=G.clone();n.material=new a({map:V,transparent:!0,depthWrite:!1,blending:2,color:t,opacity:.45}),n.position.x+=e,U.add(n)}let q=[],J=6*H;for(let e=0;e<10;e++)for(let t=0;t<6;t++){let n=W+.36*e/10,i=W+.36*(e+1)/10,a=t/6,o=(t+1)/6,s=new b(J*(i-n),6*(o-a)),c=s.getAttribute(`uv`);for(let e=0;e<c.count;e++)c.setXY(e,n+c.getX(e)*(i-n),a+c.getY(e)*(o-a));let l=new m(s,G.material),u=-J/2+J*(n+i)*.5,d=-3+6*(a+o)*.5;l.position.set(u,d,0),l.userData.home=l.position.clone();let f=(n-W)/.36;q.push({mesh:l,dir:new r(.8+Math.random()*2.5,(Math.random()-.4)*2.2,(Math.random()-.5)*2).multiplyScalar(.5+f*1.6),spin:new r(Math.random()-.5,Math.random()-.5,Math.random()-.5).multiplyScalar(2.4)}),U.add(l)}let Y=new r(27,25,36);U.position.set(-2,23.5,2),U.lookAt(Y);let te=me(Array.from({length:260},()=>new r(4+Math.random()*10,20+Math.random()*7,2+(Math.random()-.5)*4)),new z(1,.35,.75),.45,3),X=[new x(0xb05cff,60,22,2),new x(3199231,40,18,2)];X[0].position.set(2,20.45,1),X[1].position.set(-6,19.45,-2),$(t,l,u,p,w,U,te.points,...X);try{let e=await i.gltf(`./a3/c_dj.glb`,35e3),r=new n(e.scene),a=e.animations.find(e=>/idle/i.test(e.name))??e.animations[0];a&&r.clipAction(a).play(),e.scene.position.set(1.5,16.5,1.5),e.scene.lookAt(Y.x,g,Y.z),e.scene.scale.setScalar(1.6),$(t,e.scene),t.tickers.push(e=>r.update(e))}catch(e){console.warn(`concept dj:`,e)}t.player.teleport(new r(-14,1.2,14)),t.camOverride={pos:[Y.x,Y.y,Y.z],look:[-1,11,-2]};let ne=l.material,re=u.material;t.tickers.push((e,t)=>{ne.uniforms.uTime.value=t,re.uniforms.uTime.value=t,te.mat.uniforms.uTime.value=t;let n=new f;for(let e=0;e<140;e++){let i=e/140*Math.PI*2,a=.4+3.6*Math.abs(Math.sin(t*2.6+e*.37))*(.45+.55*Math.abs(Math.sin(e*.11+t*.9)));n.compose(new r(Math.cos(i)*(s+2.6),c,Math.sin(i)*(s+2.6)),new I,new r(1,a,1)),p.setMatrixAt(e,n)}p.instanceMatrix.needsUpdate=!0;let i=.75+.25*Math.sin(t*.8);for(let e of q){let t=e.mesh.userData.home;e.mesh.position.copy(t).addScaledVector(e.dir,i),e.mesh.rotation.set(e.spin.x*i,e.spin.y*i,e.spin.z*i)}})}async function _e(t,n){let i=new r(F.x,F.hub+F.r-.6,F.z-2.4),a=new r(F.x-26,F.hub+6,F.z-90),o=new y;o.position.copy(i),o.lookAt(a),o.rotateY(Math.PI),o.updateMatrixWorld(!0);let s=(e,t,n)=>new r(e,t,n).applyMatrix4(o.matrixWorld),c=O.degToRad(62),l=Math.tan(c/2),u=l*.5131578947368421,d=new B({color:2566963,metalness:.7,roughness:.35}),f=new B({color:3811868,metalness:.2,roughness:.6,emissive:new z(.18,.1,.04)}),p=new T,h=(t,n,r,i,a,o)=>{let s=new m(new e(t,n,.05),o);s.position.set(r,i,a),p.add(s)};h(.07,l*2.4,-u*.93,0,-1,d),h(.07,l*2.4,u*.93,0,-1,d),h(u*2.4,.07,0,l*.9,-1,d),h(u*2.4,l*.5,0,-l*.98,-.95,f),h(u*2.4,.03,0,-l*.72,-1,d),p.position.copy(i),p.quaternion.copy(o.quaternion);let g=[`我應該快啲好返`,`人哋得，點解我唔得`,`一定係我唔夠好`,`我唔可以停`,`冇人會明`],v=[[-1.2,2,-10,1.05],[1.1,-.3,-12.5,1.3],[-1,-1.55,-7.5,.78],[1.7,3.6,-15.5,.95],[-2.4,4.9,-19,.85]],b=new _({color:854806,roughness:.12,metalness:.1,clearcoat:1,clearcoatRoughness:.08,transparent:!0,opacity:.88}),S=Q(`rgba(150,120,255,0.9)`),w=new T,D=[];g.forEach((e,t)=>{let[n,r,i,a]=v[t],o=new T;o.position.copy(s(n,r,i));let c=new m(new j(a,40,24),b),l=new C(new k({map:S,color:new z(.7,.55,1.4),blending:2,depthWrite:!1,opacity:.6}));l.scale.setScalar(a*2.9);let u=fe(e,96,`#efeaff`,`rgba(120,80,255,0.9)`),d=new C(new k({map:pe(u),depthWrite:!1,depthTest:!1})),f=a*2.4;d.scale.set(f,f*u.height/u.width,1),d.renderOrder=5,o.add(l,c,d),w.add(o),D.push({o,y:o.position.y,k:Math.random()*6})});let A=Q(`rgba(255,220,150,1)`),M=[],N=[];[[s(.4,-1.4,-8.5),s(6,10,-42)],[s(-.2,.7,-11),s(-5,14,-50)],[s(2.6,1.8,-13),s(11,16,-58)]].forEach(([e,t],n)=>{let i=e.clone().lerp(t,.5).add(new r(0,4,0)),a=new E(e,i,t);for(let e=0;e<70;e++)N.push(a.getPoint(e/70).add(new r((Math.random()-.5)*.4,(Math.random()-.5)*.4,(Math.random()-.5)*.4)));let o=new C(new k({map:A,color:new z(3,2.2,1.2),blending:2,depthWrite:!1}));o.position.copy(a.getPoint(.18+n*.12)),o.scale.setScalar(1.6),M.push(o);let s=new C(new k({map:A,color:new z(4,3,1.6),blending:2,depthWrite:!1}));s.position.copy(t),s.scale.setScalar(4.5),M.push(s)});let P=me(N,new z(1,.75,.4),.35,.6),I=[];for(let e=0;e<90;e++)I.push(s((Math.random()-.5)*140,25+Math.random()*60,-110-Math.random()*60));let L=me(I,new z(1,.85,.6),2.6,.2);$(t,p,w,...M,P.points,L.points);let R=new x(0xffa860,1.2,3,2);R.position.copy(s(0,.3,.4)),$(t,R);try{let e=await n.gltf(`./a3/c_beast.glb`,35e3);e.scene.traverse(e=>{e.name.startsWith(`bubble`)&&(e.visible=!1)}),e.scene.position.copy(s(u*.95,-1.55,-2.3)),e.scene.lookAt(s(u*.4,-1.55,6)),e.scene.scale.setScalar(.8),$(t,e.scene)}catch(e){console.warn(`concept beast:`,e)}t.camOverride={pos:[i.x,i.y,i.z],look:[a.x,a.y,a.z]},t.tickers.push((e,t)=>{P.mat.uniforms.uTime.value=t,L.mat.uniforms.uTime.value=t*.1;for(let e of D)e.o.position.y=e.y+Math.sin(t*.7+e.k)*.18})}export{de as installConcept};