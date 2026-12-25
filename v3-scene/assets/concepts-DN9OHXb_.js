import{$t as e,Br as t,Dn as n,Gt as r,Jr as i,Lr as a,Mn as o,Mr as s,On as c,Rn as l,Tn as u,Vt as d,Wt as f,cn as p,dn as m,dt as h,fn as g,gn as _,hn as v,ht as y,ii as b,jn as x,kn as S,kr as C,lt as w,ot as T,pn as E,pt as D,qt as O,ri as k,si as A,t as j,un as M,vn as N,vt as P,wr as F,wt as I,xn as L,yr as R,zr as z,zt as B}from"./harbour-D1dvdnxi.js";import{n as V,t as H}from"./Pass-Dkh-eyX5.js";import{a as U}from"./renderer-Dlcq94W6.js";import{n as W}from"./world-DeoEiLeE.js";import{z as ee}from"./main-JET179rN.js";var G={name:`AfterimageShader`,uniforms:{damp:{value:.96},tOld:{value:null},tNew:{value:null}},vertexShader:`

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

		}`},K=class extends V{constructor(e=.96){super(),this.uniforms=i.clone(G.uniforms),this.damp=e,this.compFsMaterial=new s({uniforms:this.uniforms,vertexShader:G.vertexShader,fragmentShader:G.fragmentShader}),this.copyFsMaterial=new s({uniforms:i.clone(U.uniforms),vertexShader:U.vertexShader,fragmentShader:U.fragmentShader,blending:0,depthTest:!1,depthWrite:!1}),this._textureComp=new A(window.innerWidth,window.innerHeight,{magFilter:N,type:r,depthBuffer:!1}),this._textureOld=new A(window.innerWidth,window.innerHeight,{magFilter:N,type:r,depthBuffer:!1}),this._compFsQuad=new H(this.compFsMaterial),this._copyFsQuad=new H(this.copyFsMaterial)}get damp(){return this.uniforms.damp.value}set damp(e){this.uniforms.damp.value=e}render(e,t,n){this.uniforms.tOld.value=this._textureOld.texture,this.uniforms.tNew.value=n.texture,e.setRenderTarget(this._textureComp),this._compFsQuad.render(e),this._copyFsQuad.material.uniforms.tDiffuse.value=this._textureComp.texture,this.renderToScreen?(e.setRenderTarget(null),this._copyFsQuad.render(e)):(e.setRenderTarget(t),this.clear&&e.clear(),this._copyFsQuad.render(e));let r=this._textureOld;this._textureOld=this._textureComp,this._textureComp=r}setSize(e,t){this._textureComp.setSize(e,t),this._textureOld.setSize(e,t)}dispose(){this._textureComp.dispose(),this._textureOld.dispose(),this.compFsMaterial.dispose(),this.copyFsMaterial.dispose(),this._compFsQuad.dispose(),this._copyFsQuad.dispose()}},q={name:`BokehShader`,defines:{DEPTH_PACKING:1,PERSPECTIVE_CAMERA:1},uniforms:{tColor:{value:null},tDepth:{value:null},focus:{value:1},aspect:{value:1},aperture:{value:.025},maxblur:{value:.01},nearClip:{value:1},farClip:{value:1e3}},vertexShader:`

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

		}`},J=class extends V{constructor(e,t,n){super(),this.scene=e,this.camera=t;let a=n.focus===void 0?1:n.focus,o=n.aperture===void 0?.025:n.aperture,c=n.maxblur===void 0?1:n.maxblur;this._renderTargetDepth=new A(1,1,{minFilter:N,magFilter:N,type:r}),this._renderTargetDepth.texture.name=`BokehPass.depth`,this._materialDepth=new E,this._materialDepth.depthPacking=l,this._materialDepth.blending=0;let u=i.clone(q.uniforms);u.tDepth.value=this._renderTargetDepth.texture,u.focus.value=a,u.aspect.value=t.aspect,u.aperture.value=o,u.maxblur.value=c,u.nearClip.value=t.near,u.farClip.value=t.far,this.materialBokeh=new s({defines:Object.assign({},q.defines),uniforms:u,vertexShader:q.vertexShader,fragmentShader:q.fragmentShader}),this.uniforms=u,this._fsQuad=new H(this.materialBokeh),this._oldClearColor=new P}render(e,t,n){this.scene.overrideMaterial=this._materialDepth,e.getClearColor(this._oldClearColor);let r=e.getClearAlpha(),i=e.autoClear;e.autoClear=!1,e.setClearColor(0xffffff),e.setClearAlpha(1),e.setRenderTarget(this._renderTargetDepth),e.clear(),e.render(this.scene,this.camera),this.uniforms.tColor.value=n.texture,this.uniforms.nearClip.value=this.camera.near,this.uniforms.farClip.value=this.camera.far,this.renderToScreen?(e.setRenderTarget(null),this._fsQuad.render(e)):(e.setRenderTarget(t),e.clear(),this._fsQuad.render(e)),this.scene.overrideMaterial=null,e.setClearColor(this._oldClearColor),e.setClearAlpha(r),e.autoClear=i}setSize(e,t){this.materialBokeh.uniforms.aspect.value=e/t,this._renderTargetDepth.setSize(e,t)}dispose(){this._renderTargetDepth.dispose(),this._materialDepth.dispose(),this.materialBokeh.dispose(),this._fsQuad.dispose()}},Y={1:{boy:[.6,13.6],face:[0,6],cam:[2.2,1.9,18.6],look:[-.8,3.2,6]},2:{boy:[6,-57.5],face:[j.x,j.z],cam:[-2.5,2.4,-52.5],look:[22,8.5,-64]}};function te(e,t,n,r){let i=Y[r]??Y[1],[a,o]=i.boy;e.player.teleport(new b(a,1.2,o)),e.player.facing=Math.atan2(-(i.face[0]-a),-(i.face[1]-o)),e.camOverride={pos:[...i.cam],look:[...i.look]};let s=e.world.scene,l=new b(...i.cam),u=l.distanceTo(new b(a,1.4,o));if(n===11)t.setBloom(.34,.5,.85),t.setGrade({vignette:.52,grain:.035,contrast:.38,saturation:1.08,shadowTint:`#0b3341`,highTint:`#5c3305`}),s.fog=new d(`#1b2331`,.011),e.camOverride.fov=48,t.insertPass(new J(s,e.viewCamera,{focus:u,aperture:.0016,maxblur:.007})),X(e,l);else if(n===12)t.setBloom(.6,.85,.62),t.setGrade({vignette:.22,grain:0,contrast:.06,saturation:.92,shadowTint:`#2a1d58`,highTint:`#5c3a4c`}),s.fog=new d(`#2c2858`,.012),e.camOverride.fov=55,t.insertPass(new J(s,e.viewCamera,{focus:u,aperture:.0025,maxblur:.01})),ne(e,l);else if(n===13){t.setBloom(.55,.75,.7),t.setGrade({vignette:.58,grain:.085,contrast:.46,saturation:1.45,shadowTint:`#0c4021`,highTint:`#701030`,aberration:.0035}),s.fog=new d(`#0d1f17`,.009);let n=new b(...i.cam).sub(new b(...i.look)).normalize(),a=l.clone().addScaledVector(n,4.5),o=new b(-n.z,0,n.x).normalize();e.camOverride={pos:[a.x,a.y,a.z],look:[...i.look],fov:36,roll:.12},t.insertPass(new K(.55));let u=r===2?[[`#ff2a55`,[2,3.5,-55]],[`#2bff7a`,[12,3,-61]]]:[[`#2bff7a`,[-3,3.2,10]],[`#ff2a55`,[4,3.5,12]]];for(let[e,t]of u){let n=new c(e,16,14,2);n.position.set(...t),s.add(n)}let f=e.camOverride;e.tickers.push((e,t)=>{let n=Math.sin(t*.9)*.45;f.pos=[a.x+o.x*n,a.y+Math.sin(t*.6)*.25,a.z+o.z*n]})}}function X(t,n){let r=[],i=[];for(let e=0;e<2600;e++){let e=n.x+(Math.random()-.5)*34,t=n.z+(Math.random()-.5)*34;if(Math.hypot(e-n.x,t-n.z)<5)continue;let a=Math.random()*14;r.push(e,a,t,e+.01,a-.28,t),i.push(a,a)}let a=new h;a.setAttribute(`position`,new B(r,3)),a.setAttribute(`seed`,new B(i,1));let o=new s({uniforms:{uTime:{value:0}},vertexShader:`
      attribute float seed;
      uniform float uTime;
      void main() {
        vec3 p = position;
        // both ends of a streak fall together (wrapping each end alone drew 14 m lines)
        p.y = mod(seed - uTime * 11.0, 14.0) + (position.y - seed);
        gl_Position = projectionMatrix * modelViewMatrix * vec4(p, 1.0);
      }`,fragmentShader:`
      void main() { gl_FragColor = vec4(vec3(0.55, 0.62, 0.72) * 0.22, 1.0); }`,blending:2,transparent:!0,depthWrite:!1});t.world.scene.add(new e(a,o)),t.tickers.push((e,t)=>{o.uniforms.uTime.value=t})}function ne(e,t){let n=[],r=[];for(let e=0;e<700;e++){let e=t.x+(Math.random()-.5)*50,i=t.z+(Math.random()-.5)*50-12;Math.hypot(e-t.x,i-t.z)<6||(n.push(e,Math.random()*16,i),r.push(Math.random()))}let i=new h;i.setAttribute(`position`,new B(n,3)),i.setAttribute(`seed`,new B(r,1));let a=new s({uniforms:{uTime:{value:0}},vertexShader:`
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
      }`,blending:2,transparent:!0,depthWrite:!1});e.world.scene.add(new S(i,a)),e.tickers.push((e,t)=>{a.uniforms.uTime.value=t})}async function re(e,t,n,r){t===20?ce(e):t===21?await le(e,n):t===22&&await ue(e,n)}var ie=390/760;function Z(e,...t){for(let n of t)e.world.scene.add(n)}function ae(e){e.player.teleport(new b(0,1.2,13.4)),e.player.root.visible=!1}async function oe(e,t,n,r){let i=await t.gltf(n,4e4),a=W(i.scene,r.height,{minRoughness:.6,maxMetalness:.15,emissiveDamp:.3});a.rotation.y=r.yaw,a.traverse(e=>{e.isSkinnedMesh&&(e.frustumCulled=!1)});let o=new f;o.add(a);let[s,c]=r.at;o.position.set(s,r.y??0,c),o.rotation.y=Math.atan2(-(r.face[0]-s),-(r.face[1]-c));let l=new T(a),u=i.animations.find(e=>e.name.toLowerCase().includes(r.clip))??i.animations[0];return u&&(l.clipAction(u).play(),l.setTime(r.t)),Z(e,o),{root:o,bone:e=>a.getObjectByName(e)}}function se(e,t,n=.08,r=.25){e.world.scene.traverse(e=>{if(t.has(e))return;let i=e;if(i.isMesh){let e=Array.isArray(i.material)?i.material:[i.material];for(let t of e)t&&`emissiveIntensity`in t&&!t.userData.mockDimmed&&(t.emissiveIntensity*=n,t.userData.mockDimmed=!0)}let a=e;(a.isPointLight||e.isSpotLight)&&(a.intensity*=r)})}function ce(e){ae(e);let t=new b(j.x-.4,j.hub+j.r-1.2,j.z+2.6),r=new b(-4,14,50),i=new u(62,ie,.1,2e3);i.position.copy(t),i.lookAt(r),i.updateMatrixWorld(!0);let a=(e,t,n)=>new b(e,t,n).applyMatrix4(i.matrixWorld),o=Math.tan(p.degToRad(31)),l=o*ie,d=new _({color:2566963,metalness:.7,roughness:.35}),h=new _({color:3811868,metalness:.2,roughness:.6}),v=new f,y=(e,t,n,r,i,a)=>{let o=new m(new w(e,t,.05),a);o.position.set(n,r,i),v.add(o)};y(.016,o*2.4,-l*.99,0,-1,d),y(.016,o*2.4,l*.99,0,-1,d),y(l*2.4,.016,0,o*.985,-1,d),y(l*2.4,o*.3,0,+-o,-.95,h),y(l*2.4,.02,0,-o*.84,-1,d),v.position.copy(t),v.quaternion.copy(i.quaternion);let x=new f;se(e,new Set);let S=new R,C=e.world.scene.children.filter(e=>e!==v&&e!==x),T=[],E=7,D=()=>(E=E*16807%0x7fffffff)/0x7fffffff;for(let e=0;e<400&&T.length<20;e++){S.setFromCamera(new k(D()*1.7-.85,D()*1.1-.35),i);let e=S.intersectObjects(C,!0)[0];if(!e||!e.face||e.point.y<5||e.distance>170)continue;let t=e.face.normal.clone().transformDirection(e.object.matrixWorld);Math.abs(t.y)>.3||T.some(t=>t.p.distanceTo(e.point)<7)||T.push({p:e.point.clone(),n:t,d:e.distance})}T.sort((e,t)=>e.d-t.d);let O=T.find(e=>e.d>55&&e.d<130&&e.p.y>14)??T[0],A=T.filter(e=>e!==O&&e.d>40).slice(0,3);for(let e of T){let t=e===O||A.includes(e),r=new m(new n(t?2.6:1.1,t?1.8:.8),new g({color:t?new P(2.4,1.55,.75):new P(.75,.9,1.35)}));if(r.position.copy(e.p).addScaledVector(e.n,.12),r.lookAt(e.p.clone().add(e.n)),x.add(r),e===O){let t=new c(0xffb070,30,9,2);t.position.copy(e.p).addScaledVector(e.n,1.6),x.add(t)}}if(O){let e=a(l*.45,-o*.55,-1.2),t=O.p.clone().addScaledVector(O.n,.5),n=e.distanceTo(t),r=new I(.04,1.9,n,32,1,!0);r.translate(0,-n/2,0);let i=new m(r,new s({transparent:!0,depthWrite:!1,blending:2,side:2,uniforms:{uLen:{value:n}},vertexShader:`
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
          }`}));i.position.copy(e),i.quaternion.setFromUnitVectors(new b(0,-1,0),t.clone().sub(e).normalize()),x.add(i)}Z(e,v,x),e.camOverride={pos:t.toArray(),look:r.toArray()}}async function le(e,t){ae(e),se(e,new Set,.35,.3);let n=[-9.5,-64.2],r=new R(new b(n[0],6,n[1]),new b(0,-1,0)).intersectObjects(e.world.scene.children,!0)[0]?.point.y??0,i=(e,t,n,i)=>{let a=new m(new w(t-e,.04,.1),i);return a.position.set((e+t)/2,r+.03,n),a},a=new _({color:2760726,emissive:new P(1,.66,.3),emissiveIntensity:3.2}),o=new _({color:1777186,roughness:.25,metalness:.4}),s=new f;for(let e of[-67.6,-60.9]){s.add(i(n[0]-.3,26,e,a),i(-26,n[0]-.3,e,o));for(let t=-24;t<=24;t+=1.5)if(t>n[0]-.4&&Math.round((t+24)/1.5)%4==0&&t<16){let n=new c(0xffa860,5,5.5,2);n.position.set(t,r+.45,e+(e<-64?.6:-.6)),s.add(n)}}Z(e,s),await oe(e,t,`./a3/hero_boy.glb`,{height:1.72,yaw:Math.PI/2,clip:`walk`,t:.42,at:n,face:[-24,-64.6],y:r}),e.camOverride={pos:[-15.6,1.1,-63.1],look:[-3,1.6,-65.4]}}async function ue(e,t){ae(e),se(e,new Set,.5,.45);let n=[];e.world.scene.traverse(e=>{let t=e;if(t.isInstancedMesh&&t.count===36){let e=t.material;e.emissive&&e.emissive.getHex()!==0&&n.push(t)}});let r=n.map(e=>{let t=e.material.clone();t.emissive.setRGB(0,0,0),t.color.set(`#6b7380`),t.roughness=.25;let n=new O(e.geometry,t,36);return n.frustumCulled=!1,e.parent?.add(n),n}),i=[];e.world.scene.traverse(e=>{let t=e;t.isInstancedMesh&&t.count===144&&t.material.type===`MeshBasicMaterial`&&i.push(t)});let s=new P(.03,.028,.025),c=new M().makeScale(0,0,0),l=new M;e.tickers.push(()=>{n.forEach((e,t)=>{let n=r[t];n.position.copy(e.position),n.quaternion.copy(e.quaternion);for(let t=0;t<36;t++){e.getMatrixAt(t,l);let r=t<18;n.setMatrixAt(t,r?c:l),r||e.setMatrixAt(t,c)}n.instanceMatrix.needsUpdate=!0,e.instanceMatrix.needsUpdate=!0});for(let e of i){for(let t=0;t<e.count;t++)t%72>=36&&e.setColorAt(t,s);e.instanceColor&&(e.instanceColor.needsUpdate=!0)}});let u=new f;e.world.scene.traverse(e=>{let t=e;if(!t.isInstancedMesh||t.name!==`prop_utility`||u.children.length)return;let n=new M;t.getMatrixAt(0,n);let r=new b;n.decompose(new b,new o,r);let i=new m(t.geometry,t.material);i.scale.copy(r).multiplyScalar(1.25),u.add(i)});let d=new _({color:9080726,metalness:.85,roughness:.3}),p=new m(new I(.035,.035,.85,12),d);p.geometry.translate(0,.42,0),p.position.set(.42,.95,0),p.rotation.z=-.55;let h=new m(new a(.075,20,14),new _({color:0xc01818,roughness:.35}));h.position.set(0,.85,0),p.add(h);let g=new m(new a(.05,16,10),new _({color:1060880,emissive:new P(.2,1,.3),emissiveIntensity:2.5}));g.position.set(-.15,1.42,.2),u.add(p,g),u.position.set(15.2,0,-50.2),u.rotation.y=.7,Z(e,u),await oe(e,t,`./a3/hero_boy.glb`,{height:1.72,yaw:Math.PI/2,clip:`idle`,t:.6,at:[14.2,-49.3],face:[26,-63.5]}),e.camOverride={pos:[10.6,1,-43.6],look:[23.5,10.5,-62]}}async function de(e,t,n,r){await document.fonts.load(`700 96px "Noto Sans HK"`).catch(()=>void 0),t>=20?await re(e,t,n,r):t>=10?te(e,r,t,Number(new URLSearchParams(location.search).get(`shot`)??1)):t===1?he(e):t===2?await ge(e,n):t===3&&await _e(e,n)}function Q(e=`rgba(255,255,255,1)`,t=`rgba(255,255,255,0)`){let n=document.createElement(`canvas`);n.width=n.height=128;let r=n.getContext(`2d`),i=r.createRadialGradient(64,64,0,64,64,64);i.addColorStop(0,e),i.addColorStop(.25,e.replace(/[\d.]+\)$/,`0.55)`)),i.addColorStop(1,t),r.fillStyle=i,r.fillRect(0,0,128,128);let a=new D(n);return a.colorSpace=C,a}function fe(e,t,n,r){let i=document.createElement(`canvas`),a=i.getContext(`2d`),o=`700 ${t}px "Noto Sans HK"`;a.font=o;let s=Math.round(t*.45);i.width=Math.ceil(a.measureText(e).width)+s*2,i.height=Math.round(t*1.3)+s*2,a.font=o,a.textAlign=`center`,a.textBaseline=`middle`,a.shadowColor=r,a.shadowBlur=t*.4,a.fillStyle=n;for(let t=0;t<2;t++)a.fillText(e,i.width/2,i.height/2);return a.shadowBlur=0,a.fillText(e,i.width/2,i.height/2),i}function pe(e){let t=new D(e);return t.colorSpace=C,t.anisotropy=4,t}function $(e,...t){for(let n of t)e.world.scene.add(n)}function me(e,t,n,r){let i=new h;i.setAttribute(`position`,new B(e.flatMap(e=>[e.x,e.y,e.z]),3)),i.setAttribute(`seed`,new B(e.map(()=>Math.random()),1));let a=new s({uniforms:{uTime:{value:0},uColor:{value:t},uSize:{value:n},uRise:{value:r}},vertexShader:`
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
      }`,blending:2,transparent:!0,depthWrite:!1});return{points:new S(i,a),mat:a}}function he(e){let t=[[-34,-50],[-27,-55],[-18,-59],[-8,-60],[1,-57],[9,-56],[16,-59],[22,-60],[25,-57.5]].map(([e,t])=>new b(e,.06,t)),r=new y(t,!1,`centripetal`),i=r.getLength(),a=.6,l=i*a,u=Math.ceil(i/.2),d=[],f=[],p=[];for(let e=0;e<=u;e++){let t=e/u,n=r.getPointAt(t),a=r.getTangentAt(t),o=new b(-a.z,0,a.x).normalize().multiplyScalar(.75);d.push(n.x-o.x,n.y,n.z-o.z,n.x+o.x,n.y,n.z+o.z),f.push(t*i,-1,t*i,1),e<u&&p.push(e*2,e*2+1,e*2+2,e*2+1,e*2+3,e*2+2)}let _=new h;_.setAttribute(`position`,new B(d,3)),_.setAttribute(`uv`,new B(f,2)),_.setIndex(p);let v=new s({uniforms:{uTime:{value:0},uHead:{value:l}},vertexShader:`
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
      }`,blending:2,transparent:!0,depthWrite:!1}),x=new m(_,v);x.renderOrder=2;let S=.72,C=Math.floor(l/S),w=new O(new n(.2,.34).rotateX(-Math.PI/2),new g({map:Q(`rgba(255,214,150,1)`),color:new P(2.6,1.7,.7),blending:2,transparent:!0,depthWrite:!1}),C),T=new M;for(let e=0;e<C;e++){let t=e*S/i,n=r.getPointAt(t),a=r.getTangentAt(t),s=new b(-a.z,0,a.x).normalize().multiplyScalar(e%2?.17:-.17);T.compose(n.clone().add(s).setY(.08),new o().setFromAxisAngle(new b(0,1,0),Math.atan2(a.x,a.z)),new b(1,1,1)),w.setMatrixAt(e,T)}let E=[];for(let e=0;e<420;e++){let e=Math.random()*l/i,t=r.getPointAt(e);E.push(t.add(new b((Math.random()-.5)*1.6,.1,(Math.random()-.5)*1.6)))}let D=me(E,new P(1,.7,.3),.5,2.6),k=[];for(let e=0;e<6;e++){let t=r.getPointAt(a*(e+.5)/6),n=new c(0xffb060,26,13,2);n.position.set(t.x,1.2,t.z),k.push(n)}$(e,x,w,D.points,...k);let A=r.getPointAt(a),j=r.getTangentAt(a);e.player.teleport(new b(A.x,1.2,A.z)),e.player.facing=Math.atan2(-j.x,-j.z),e.camOverride={pos:[-41,17,-47],look:[12,1,-60]},e.tickers.push((e,t)=>{v.uniforms.uTime.value=t,D.mat.uniforms.uTime.value=t})}async function ge(e,r){let i=ee.r,a=7.68,l=new m(new F(i-1.95,i+1.95,360,1).rotateX(-Math.PI/2),new s({uniforms:{uTime:{value:0},uR:{value:i}},vertexShader:`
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
        }`}));l.position.y=a;let u=new m(new F(i+1.98,i+2.22,360,1).rotateX(-Math.PI/2),new s({uniforms:{uTime:{value:0}},vertexShader:`
        varying vec2 vP;
        void main() { vP = (modelMatrix * vec4(position, 1.0)).xz; gl_Position = projectionMatrix * modelViewMatrix * vec4(position, 1.0); }`,fragmentShader:`
        uniform float uTime;
        varying vec2 vP;
        void main() {
          float a = atan(vP.y, vP.x) / 6.28318;
          float on = step(0.45, fract(a * 90.0 - uTime * 1.6));
          gl_FragColor = vec4(vec3(1.0, 0.2, 0.75) * on * 2.4, 1.0);
        }`,blending:2,transparent:!0,depthWrite:!1}));u.position.y=7.699999999999999;let d=new g({color:new P(2.2,2.2,2.2),toneMapped:!1}),h=new O(new w(.22,1,.22).translate(0,.5,0),d,140),v=new P;for(let e=0;e<140;e++)h.setColorAt(e,v.setHSL(.78-.28*(.5+.5*Math.sin(e/140*Math.PI*4)),.95,.55));let y=16.45,x=new b(8.2,y,4.6),S=p.degToRad(28),C=new b(Math.cos(S)*i,a,Math.sin(S)*i),E=new _({color:0xd7dbe2,metalness:1,roughness:.22}),D=new f,k=new m(new I(1.1,1.3,1,40),E);k.position.copy(x).add(new b(0,.5,0));let A=x.clone().add(new b(0,2.6,0)),j=C.clone().add(new b(0,1.4,0)),N=(e,t,n)=>{let r=t.clone().sub(e),i=new m(new I(n,n,r.length(),20),E);return i.position.copy(e).addScaledVector(r,.5),i.quaternion.setFromUnitVectors(new b(0,1,0),r.normalize()),i},L=new m(new w(1.6,.5,.9),E);L.position.copy(j),L.lookAt(A);let R=new z(new t({map:Q(`rgba(140,240,255,1)`),color:new P(3,3,3),blending:2,depthWrite:!1}));R.position.copy(C).add(new b(0,.25,0)),R.scale.setScalar(4.5),D.add(k,N(x.clone().add(new b(0,1,0)),A,.32),N(A,j,.22),L,N(j,C,.06),R);let B=fe(`你一定搞唔掂`,220,`#ff4f86`,`rgba(170,40,255,0.95)`),V=pe(B),H=B.width/B.height,U=new f,W=.64,G=new m(new n(6*H*W,6),new g({map:V,transparent:!0,depthWrite:!1,blending:2,color:new P(2.2,2.2,2.2)})),K=G.geometry.getAttribute(`uv`);for(let e=0;e<K.count;e++)K.setX(e,K.getX(e)*W);G.position.x=-(6*H*.36)/2,U.add(G);for(let[e,t]of[[-.12,new P(0,1.6,2)],[.12,new P(2,0,1.4)]]){let n=G.clone();n.material=new g({map:V,transparent:!0,depthWrite:!1,blending:2,color:t,opacity:.45}),n.position.x+=e,U.add(n)}let q=[],J=6*H;for(let e=0;e<10;e++)for(let t=0;t<6;t++){let r=W+.36*e/10,i=W+.36*(e+1)/10,a=t/6,o=(t+1)/6,s=new n(J*(i-r),6*(o-a)),c=s.getAttribute(`uv`);for(let e=0;e<c.count;e++)c.setXY(e,r+c.getX(e)*(i-r),a+c.getY(e)*(o-a));let l=new m(s,G.material),u=-J/2+J*(r+i)*.5,d=-3+6*(a+o)*.5;l.position.set(u,d,0),l.userData.home=l.position.clone();let f=(r-W)/.36;q.push({mesh:l,dir:new b(.8+Math.random()*2.5,(Math.random()-.4)*2.2,(Math.random()-.5)*2).multiplyScalar(.5+f*1.6),spin:new b(Math.random()-.5,Math.random()-.5,Math.random()-.5).multiplyScalar(2.4)}),U.add(l)}let Y=new b(27,25,36);U.position.set(-2,23.5,2),U.lookAt(Y);let te=me(Array.from({length:260},()=>new b(4+Math.random()*10,20+Math.random()*7,2+(Math.random()-.5)*4)),new P(1,.35,.75),.45,3),X=[new c(0xb05cff,60,22,2),new c(3199231,40,18,2)];X[0].position.set(2,20.45,1),X[1].position.set(-6,19.45,-2),$(e,l,u,h,D,U,te.points,...X);try{let t=await r.gltf(`./a3/c_dj.glb`,35e3),n=new T(t.scene),i=t.animations.find(e=>/idle/i.test(e.name))??t.animations[0];i&&n.clipAction(i).play(),t.scene.position.set(1.5,16.5,1.5),t.scene.lookAt(Y.x,y,Y.z),t.scene.scale.setScalar(1.6),$(e,t.scene),e.tickers.push(e=>n.update(e))}catch(e){console.warn(`concept dj:`,e)}e.player.teleport(new b(-14,1.2,14)),e.camOverride={pos:[Y.x,Y.y,Y.z],look:[-1,11,-2]};let ne=l.material,re=u.material;e.tickers.push((e,t)=>{ne.uniforms.uTime.value=t,re.uniforms.uTime.value=t,te.mat.uniforms.uTime.value=t;let n=new M;for(let e=0;e<140;e++){let r=e/140*Math.PI*2,s=.4+3.6*Math.abs(Math.sin(t*2.6+e*.37))*(.45+.55*Math.abs(Math.sin(e*.11+t*.9)));n.compose(new b(Math.cos(r)*(i+2.6),a,Math.sin(r)*(i+2.6)),new o,new b(1,s,1)),h.setMatrixAt(e,n)}h.instanceMatrix.needsUpdate=!0;let r=.75+.25*Math.sin(t*.8);for(let e of q){let t=e.mesh.userData.home;e.mesh.position.copy(t).addScaledVector(e.dir,r),e.mesh.rotation.set(e.spin.x*r,e.spin.y*r,e.spin.z*r)}})}async function _e(e,n){let r=new b(j.x,j.hub+j.r-.6,j.z-2.4),i=new b(j.x-26,j.hub+6,j.z-90),o=new L;o.position.copy(r),o.lookAt(i),o.rotateY(Math.PI),o.updateMatrixWorld(!0);let s=(e,t,n)=>new b(e,t,n).applyMatrix4(o.matrixWorld),l=p.degToRad(62),u=Math.tan(l/2),d=u*.5131578947368421,h=new _({color:2566963,metalness:.7,roughness:.35}),g=new _({color:3811868,metalness:.2,roughness:.6,emissive:new P(.18,.1,.04)}),y=new f,S=(e,t,n,r,i,a)=>{let o=new m(new w(e,t,.05),a);o.position.set(n,r,i),y.add(o)};S(.07,u*2.4,-d*.93,0,-1,h),S(.07,u*2.4,d*.93,0,-1,h),S(d*2.4,.07,0,u*.9,-1,h),S(d*2.4,u*.5,0,-u*.98,-.95,g),S(d*2.4,.03,0,-u*.72,-1,h),y.position.copy(r),y.quaternion.copy(o.quaternion);let C=[`我應該快啲好返`,`人哋得，點解我唔得`,`一定係我唔夠好`,`我唔可以停`,`冇人會明`],T=[[-1.2,2,-10,1.05],[1.1,-.3,-12.5,1.3],[-1,-1.55,-7.5,.78],[1.7,3.6,-15.5,.95],[-2.4,4.9,-19,.85]],E=new v({color:854806,roughness:.12,metalness:.1,clearcoat:1,clearcoatRoughness:.08,transparent:!0,opacity:.88}),D=Q(`rgba(150,120,255,0.9)`),O=new f,k=[];C.forEach((e,n)=>{let[r,i,o,c]=T[n],l=new f;l.position.copy(s(r,i,o));let u=new m(new a(c,40,24),E),d=new z(new t({map:D,color:new P(.7,.55,1.4),blending:2,depthWrite:!1,opacity:.6}));d.scale.setScalar(c*2.9);let p=fe(e,96,`#efeaff`,`rgba(120,80,255,0.9)`),h=new z(new t({map:pe(p),depthWrite:!1,depthTest:!1})),g=c*2.4;h.scale.set(g,g*p.height/p.width,1),h.renderOrder=5,l.add(d,u,h),O.add(l),k.push({o:l,y:l.position.y,k:Math.random()*6})});let A=Q(`rgba(255,220,150,1)`),M=[],N=[];[[s(.4,-1.4,-8.5),s(6,10,-42)],[s(-.2,.7,-11),s(-5,14,-50)],[s(2.6,1.8,-13),s(11,16,-58)]].forEach(([e,n],r)=>{let i=e.clone().lerp(n,.5).add(new b(0,4,0)),a=new x(e,i,n);for(let e=0;e<70;e++)N.push(a.getPoint(e/70).add(new b((Math.random()-.5)*.4,(Math.random()-.5)*.4,(Math.random()-.5)*.4)));let o=new z(new t({map:A,color:new P(3,2.2,1.2),blending:2,depthWrite:!1}));o.position.copy(a.getPoint(.18+r*.12)),o.scale.setScalar(1.6),M.push(o);let s=new z(new t({map:A,color:new P(4,3,1.6),blending:2,depthWrite:!1}));s.position.copy(n),s.scale.setScalar(4.5),M.push(s)});let F=me(N,new P(1,.75,.4),.35,.6),I=[];for(let e=0;e<90;e++)I.push(s((Math.random()-.5)*140,25+Math.random()*60,-110-Math.random()*60));let R=me(I,new P(1,.85,.6),2.6,.2);$(e,y,O,...M,F.points,R.points);let B=new c(0xffa860,1.2,3,2);B.position.copy(s(0,.3,.4)),$(e,B);try{let t=await n.gltf(`./a3/c_beast.glb`,35e3);t.scene.traverse(e=>{e.name.startsWith(`bubble`)&&(e.visible=!1)}),t.scene.position.copy(s(d*.95,-1.55,-2.3)),t.scene.lookAt(s(d*.4,-1.55,6)),t.scene.scale.setScalar(.8),$(e,t.scene)}catch(e){console.warn(`concept beast:`,e)}e.camOverride={pos:[r.x,r.y,r.z],look:[i.x,i.y,i.z]},e.tickers.push((e,t)=>{F.mat.uniforms.uTime.value=t,R.mat.uniforms.uTime.value=t*.1;for(let e of k)e.o.position.y=e.y+Math.sin(t*.7+e.k)*.18})}export{de as installConcept};