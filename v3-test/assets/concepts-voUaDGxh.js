import{At as e,B as t,D as n,Dt as r,Ft as i,Gt as a,Ht as o,In as s,Jt as c,Kn as l,Kt as u,Mt as d,Nt as f,Ot as p,P as m,Qn as h,Rt as g,S as _,Sr as v,T as y,Tt as b,Vn as x,Wt as S,Yn as C,Yt as w,er as T,ht as E,j as D,k as O,kt as k,lr as A,lt as j,ot as M,rt as N,st as P,t as F,tn as I,tr as L,tt as R,vr as z,yr as B}from"./harbour-5l3XTufN.js";import{n as V,t as H}from"./Pass-C4_B_hzv.js";import{a as U}from"./renderer-9GnVzZ0y.js";import{n as W}from"./world-BdFCk-b7.js";import{S as ee}from"./main-BQUixctY.js";var G={name:`AfterimageShader`,uniforms:{damp:{value:.96},tOld:{value:null},tNew:{value:null}},vertexShader:`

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

		}`},K=class extends V{constructor(e=.96){super(),this.uniforms=A.clone(G.uniforms),this.damp=e,this.compFsMaterial=new C({uniforms:this.uniforms,vertexShader:G.vertexShader,fragmentShader:G.fragmentShader}),this.copyFsMaterial=new C({uniforms:A.clone(U.uniforms),vertexShader:U.vertexShader,fragmentShader:U.fragmentShader,blending:0,depthTest:!1,depthWrite:!1}),this._textureComp=new v(window.innerWidth,window.innerHeight,{magFilter:i,type:P,depthBuffer:!1}),this._textureOld=new v(window.innerWidth,window.innerHeight,{magFilter:i,type:P,depthBuffer:!1}),this._compFsQuad=new H(this.compFsMaterial),this._copyFsQuad=new H(this.copyFsMaterial)}get damp(){return this.uniforms.damp.value}set damp(e){this.uniforms.damp.value=e}render(e,t,n){this.uniforms.tOld.value=this._textureOld.texture,this.uniforms.tNew.value=n.texture,e.setRenderTarget(this._textureComp),this._compFsQuad.render(e),this._copyFsQuad.material.uniforms.tDiffuse.value=this._textureComp.texture,this.renderToScreen?(e.setRenderTarget(null),this._copyFsQuad.render(e)):(e.setRenderTarget(t),this.clear&&e.clear(),this._copyFsQuad.render(e));let r=this._textureOld;this._textureOld=this._textureComp,this._textureComp=r}setSize(e,t){this._textureComp.setSize(e,t),this._textureOld.setSize(e,t)}dispose(){this._textureComp.dispose(),this._textureOld.dispose(),this.compFsMaterial.dispose(),this.copyFsMaterial.dispose(),this._compFsQuad.dispose(),this._copyFsQuad.dispose()}},q={name:`BokehShader`,defines:{DEPTH_PACKING:1,PERSPECTIVE_CAMERA:1},uniforms:{tColor:{value:null},tDepth:{value:null},focus:{value:1},aspect:{value:1},aperture:{value:.025},maxblur:{value:.01},nearClip:{value:1},farClip:{value:1e3}},vertexShader:`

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

		}`},J=class extends V{constructor(t,n,r){super(),this.scene=t,this.camera=n;let a=r.focus===void 0?1:r.focus,o=r.aperture===void 0?.025:r.aperture,s=r.maxblur===void 0?1:r.maxblur;this._renderTargetDepth=new v(1,1,{minFilter:i,magFilter:i,type:P}),this._renderTargetDepth.texture.name=`BokehPass.depth`,this._materialDepth=new e,this._materialDepth.depthPacking=I,this._materialDepth.blending=0;let c=A.clone(q.uniforms);c.tDepth.value=this._renderTargetDepth.texture,c.focus.value=a,c.aspect.value=n.aspect,c.aperture.value=o,c.maxblur.value=s,c.nearClip.value=n.near,c.farClip.value=n.far,this.materialBokeh=new C({defines:Object.assign({},q.defines),uniforms:c,vertexShader:q.vertexShader,fragmentShader:q.fragmentShader}),this.uniforms=c,this._fsQuad=new H(this.materialBokeh),this._oldClearColor=new m}render(e,t,n){this.scene.overrideMaterial=this._materialDepth,e.getClearColor(this._oldClearColor);let r=e.getClearAlpha(),i=e.autoClear;e.autoClear=!1,e.setClearColor(0xffffff),e.setClearAlpha(1),e.setRenderTarget(this._renderTargetDepth),e.clear(),e.render(this.scene,this.camera),this.uniforms.tColor.value=n.texture,this.uniforms.nearClip.value=this.camera.near,this.uniforms.farClip.value=this.camera.far,this.renderToScreen?(e.setRenderTarget(null),this._fsQuad.render(e)):(e.setRenderTarget(t),e.clear(),this._fsQuad.render(e)),this.scene.overrideMaterial=null,e.setClearColor(this._oldClearColor),e.setClearAlpha(r),e.autoClear=i}setSize(e,t){this.materialBokeh.uniforms.aspect.value=e/t,this._renderTargetDepth.setSize(e,t)}dispose(){this._renderTargetDepth.dispose(),this._materialDepth.dispose(),this.materialBokeh.dispose(),this._fsQuad.dispose()}},Y={1:{boy:[.6,13.6],face:[0,6],cam:[2.2,1.9,18.6],look:[-.8,3.2,6]},2:{boy:[6,-57.5],face:[F.x,F.z],cam:[-2.5,2.4,-52.5],look:[22,8.5,-64]}};function te(e,t,n,r){let i=Y[r]??Y[1],[o,s]=i.boy;e.player.teleport(new B(o,1.2,s)),e.player.facing=Math.atan2(-(i.face[0]-o),-(i.face[1]-s)),e.camOverride={pos:[...i.cam],look:[...i.look]};let c=e.world.scene,l=new B(...i.cam),u=l.distanceTo(new B(o,1.4,s));if(n===11)t.setBloom(.34,.5,.85),t.setGrade({vignette:.52,grain:.035,contrast:.38,saturation:1.08,shadowTint:`#0b3341`,highTint:`#5c3305`}),c.fog=new N(`#1b2331`,.011),e.camOverride.fov=48,t.insertPass(new J(c,e.viewCamera,{focus:u,aperture:.0016,maxblur:.007})),X(e,l);else if(n===12)t.setBloom(.6,.85,.62),t.setGrade({vignette:.22,grain:0,contrast:.06,saturation:.92,shadowTint:`#2a1d58`,highTint:`#5c3a4c`}),c.fog=new N(`#2c2858`,.012),e.camOverride.fov=55,t.insertPass(new J(c,e.viewCamera,{focus:u,aperture:.0025,maxblur:.01})),ne(e,l);else if(n===13){t.setBloom(.55,.75,.7),t.setGrade({vignette:.58,grain:.085,contrast:.46,saturation:1.45,shadowTint:`#0c4021`,highTint:`#701030`,aberration:.0035}),c.fog=new N(`#0d1f17`,.009);let n=new B(...i.cam).sub(new B(...i.look)).normalize(),o=l.clone().addScaledVector(n,4.5),s=new B(-n.z,0,n.x).normalize();e.camOverride={pos:[o.x,o.y,o.z],look:[...i.look],fov:36,roll:.12},t.insertPass(new K(.55));let u=r===2?[[`#ff2a55`,[2,3.5,-55]],[`#2bff7a`,[12,3,-61]]]:[[`#2bff7a`,[-3,3.2,10]],[`#ff2a55`,[4,3.5,12]]];for(let[e,t]of u){let n=new a(e,16,14,2);n.position.set(...t),c.add(n)}let d=e.camOverride;e.tickers.push((e,t)=>{let n=Math.sin(t*.9)*.45;d.pos=[o.x+s.x*n,o.y+Math.sin(t*.6)*.25,o.z+s.z*n]})}}function X(e,t){let r=[],i=[];for(let e=0;e<2600;e++){let e=t.x+(Math.random()-.5)*34,n=t.z+(Math.random()-.5)*34;if(Math.hypot(e-t.x,n-t.z)<5)continue;let a=Math.random()*14;r.push(e,a,n,e+.01,a-.28,n),i.push(a,a)}let a=new n;a.setAttribute(`position`,new R(r,3)),a.setAttribute(`seed`,new R(i,1));let o=new C({uniforms:{uTime:{value:0}},vertexShader:`
      attribute float seed;
      uniform float uTime;
      void main() {
        vec3 p = position;
        // both ends of a streak fall together (wrapping each end alone drew 14 m lines)
        p.y = mod(seed - uTime * 11.0, 14.0) + (position.y - seed);
        gl_Position = projectionMatrix * modelViewMatrix * vec4(p, 1.0);
      }`,fragmentShader:`
      void main() { gl_FragColor = vec4(vec3(0.55, 0.62, 0.72) * 0.22, 1.0); }`,blending:2,transparent:!0,depthWrite:!1});e.world.scene.add(new E(a,o)),e.tickers.push((e,t)=>{o.uniforms.uTime.value=t})}function ne(e,t){let r=[],i=[];for(let e=0;e<700;e++){let e=t.x+(Math.random()-.5)*50,n=t.z+(Math.random()-.5)*50-12;Math.hypot(e-t.x,n-t.z)<6||(r.push(e,Math.random()*16,n),i.push(Math.random()))}let a=new n;a.setAttribute(`position`,new R(r,3)),a.setAttribute(`seed`,new R(i,1));let o=new C({uniforms:{uTime:{value:0}},vertexShader:`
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
      }`,blending:2,transparent:!0,depthWrite:!1});e.world.scene.add(new u(a,o)),e.tickers.push((e,t)=>{o.uniforms.uTime.value=t})}async function re(e,t,n,r){t===20?ce(e):t===21?await le(e,n):t===22&&await ue(e,n)}var ie=390/760;function Z(e,...t){for(let n of t)e.world.scene.add(n)}function ae(e){e.player.teleport(new B(0,1.2,13.4)),e.player.root.visible=!1}async function oe(e,t,n,r){let i=await t.gltf(n,4e4),a=W(i.scene,r.height,{minRoughness:.6,maxMetalness:.15,emissiveDamp:.3});a.rotation.y=r.yaw,a.traverse(e=>{e.isSkinnedMesh&&(e.frustumCulled=!1)});let o=new M;o.add(a);let[s,c]=r.at;o.position.set(s,r.y??0,c),o.rotation.y=Math.atan2(-(r.face[0]-s),-(r.face[1]-c));let l=new _(a),u=i.animations.find(e=>e.name.toLowerCase().includes(r.clip))??i.animations[0];return u&&(l.clipAction(u).play(),l.setTime(r.t)),Z(e,o),{root:o,bone:e=>a.getObjectByName(e)}}function se(e,t,n=.08,r=.25){e.world.scene.traverse(e=>{if(t.has(e))return;let i=e;if(i.isMesh){let e=Array.isArray(i.material)?i.material:[i.material];for(let t of e)t&&`emissiveIntensity`in t&&!t.userData.mockDimmed&&(t.emissiveIntensity*=n,t.userData.mockDimmed=!0)}let a=e;(a.isPointLight||e.isSpotLight)&&(a.intensity*=r)})}function ce(e){ae(e);let n=new B(F.x-.4,F.hub+F.r-1.2,F.z+2.6),r=new B(-4,14,50),i=new o(62,ie,.1,2e3);i.position.copy(n),i.lookAt(r),i.updateMatrixWorld(!0);let c=(e,t,n)=>new B(e,t,n).applyMatrix4(i.matrixWorld),l=Math.tan(b.degToRad(31)),u=l*ie,d=new f({color:2566963,metalness:.7,roughness:.35}),h=new f({color:3811868,metalness:.2,roughness:.6}),g=new M,_=(e,t,n,r,i,a)=>{let o=new p(new y(e,t,.05),a);o.position.set(n,r,i),g.add(o)};_(.016,l*2.4,-u*.99,0,-1,d),_(.016,l*2.4,u*.99,0,-1,d),_(u*2.4,.016,0,l*.985,-1,d),_(u*2.4,l*.3,0,+-l,-.95,h),_(u*2.4,.02,0,-l*.84,-1,d),g.position.copy(n),g.quaternion.copy(i.quaternion);let v=new M;se(e,new Set);let x=new s,w=e.world.scene.children.filter(e=>e!==g&&e!==v),T=[],E=7,D=()=>(E=E*16807%0x7fffffff)/0x7fffffff;for(let e=0;e<400&&T.length<20;e++){x.setFromCamera(new z(D()*1.7-.85,D()*1.1-.35),i);let e=x.intersectObjects(w,!0)[0];if(!e||!e.face||e.point.y<5||e.distance>170)continue;let t=e.face.normal.clone().transformDirection(e.object.matrixWorld);Math.abs(t.y)>.3||T.some(t=>t.p.distanceTo(e.point)<7)||T.push({p:e.point.clone(),n:t,d:e.distance})}T.sort((e,t)=>e.d-t.d);let O=T.find(e=>e.d>55&&e.d<130&&e.p.y>14)??T[0],A=T.filter(e=>e!==O&&e.d>40).slice(0,3);for(let e of T){let t=e===O||A.includes(e),n=new p(new S(t?2.6:1.1,t?1.8:.8),new k({color:t?new m(2.4,1.55,.75):new m(.75,.9,1.35)}));if(n.position.copy(e.p).addScaledVector(e.n,.12),n.lookAt(e.p.clone().add(e.n)),v.add(n),e===O){let t=new a(0xffb070,30,9,2);t.position.copy(e.p).addScaledVector(e.n,1.6),v.add(t)}}if(O){let e=c(u*.45,-l*.55,-1.2),n=O.p.clone().addScaledVector(O.n,.5),r=e.distanceTo(n),i=new t(.04,1.9,r,32,1,!0);i.translate(0,-r/2,0);let a=new p(i,new C({transparent:!0,depthWrite:!1,blending:2,side:2,uniforms:{uLen:{value:r}},vertexShader:`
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
          }`}));a.position.copy(e),a.quaternion.setFromUnitVectors(new B(0,-1,0),n.clone().sub(e).normalize()),v.add(a)}Z(e,g,v),e.camOverride={pos:n.toArray(),look:r.toArray()}}async function le(e,t){ae(e),se(e,new Set,.35,.3);let n=[-9.5,-64.2],r=new s(new B(n[0],6,n[1]),new B(0,-1,0)).intersectObjects(e.world.scene.children,!0)[0]?.point.y??0,i=(e,t,n,i)=>{let a=new p(new y(t-e,.04,.1),i);return a.position.set((e+t)/2,r+.03,n),a},o=new f({color:2760726,emissive:new m(1,.66,.3),emissiveIntensity:3.2}),c=new f({color:1777186,roughness:.25,metalness:.4}),l=new M;for(let e of[-67.6,-60.9]){l.add(i(n[0]-.3,26,e,o),i(-26,n[0]-.3,e,c));for(let t=-24;t<=24;t+=1.5)if(t>n[0]-.4&&Math.round((t+24)/1.5)%4==0&&t<16){let n=new a(0xffa860,5,5.5,2);n.position.set(t,r+.45,e+(e<-64?.6:-.6)),l.add(n)}}Z(e,l),await oe(e,t,`./a3/hero_boy.glb`,{height:1.72,yaw:Math.PI/2,clip:`walk`,t:.42,at:n,face:[-24,-64.6],y:r}),e.camOverride={pos:[-15.6,1.1,-63.1],look:[-3,1.6,-65.4]}}async function ue(e,n){ae(e),se(e,new Set,.5,.45);let i=[];e.world.scene.traverse(e=>{let t=e;if(t.isInstancedMesh&&t.count===36){let e=t.material;e.emissive&&e.emissive.getHex()!==0&&i.push(t)}});let a=i.map(e=>{let t=e.material.clone();t.emissive.setRGB(0,0,0),t.color.set(`#6b7380`),t.roughness=.25;let n=new j(e.geometry,t,36);return n.frustumCulled=!1,e.parent?.add(n),n}),o=[];e.world.scene.traverse(e=>{let t=e;t.isInstancedMesh&&t.count===144&&t.material.type===`MeshBasicMaterial`&&o.push(t)});let s=new m(.03,.028,.025),c=new r().makeScale(0,0,0),l=new r;e.tickers.push(()=>{i.forEach((e,t)=>{let n=a[t];n.position.copy(e.position),n.quaternion.copy(e.quaternion);for(let t=0;t<36;t++){e.getMatrixAt(t,l);let r=t<18;n.setMatrixAt(t,r?c:l),r||e.setMatrixAt(t,c)}n.instanceMatrix.needsUpdate=!0,e.instanceMatrix.needsUpdate=!0});for(let e of o){for(let t=0;t<e.count;t++)t%72>=36&&e.setColorAt(t,s);e.instanceColor&&(e.instanceColor.needsUpdate=!0)}});let u=new M;e.world.scene.traverse(e=>{let t=e;if(!t.isInstancedMesh||t.name!==`prop_utility`||u.children.length)return;let n=new r;t.getMatrixAt(0,n);let i=new B;n.decompose(new B,new w,i);let a=new p(t.geometry,t.material);a.scale.copy(i).multiplyScalar(1.25),u.add(a)});let d=new f({color:9080726,metalness:.85,roughness:.3}),g=new p(new t(.035,.035,.85,12),d);g.geometry.translate(0,.42,0),g.position.set(.42,.95,0),g.rotation.z=-.55;let _=new p(new h(.075,20,14),new f({color:0xc01818,roughness:.35}));_.position.set(0,.85,0),g.add(_);let v=new p(new h(.05,16,10),new f({color:1060880,emissive:new m(.2,1,.3),emissiveIntensity:2.5}));v.position.set(-.15,1.42,.2),u.add(g,v),u.position.set(15.2,0,-50.2),u.rotation.y=.7,Z(e,u),await oe(e,n,`./a3/hero_boy.glb`,{height:1.72,yaw:Math.PI/2,clip:`idle`,t:.6,at:[14.2,-49.3],face:[26,-63.5]}),e.camOverride={pos:[10.6,1,-43.6],look:[23.5,10.5,-62]}}async function de(e,t,n,r){await document.fonts.load(`700 96px "Noto Sans HK"`).catch(()=>void 0),t>=20?await re(e,t,n,r):t>=10?te(e,r,t,Number(new URLSearchParams(location.search).get(`shot`)??1)):t===1?he(e):t===2?await ge(e,n):t===3&&await _e(e,n)}function Q(e=`rgba(255,255,255,1)`,t=`rgba(255,255,255,0)`){let n=document.createElement(`canvas`);n.width=n.height=128;let r=n.getContext(`2d`),i=r.createRadialGradient(64,64,0,64,64,64);i.addColorStop(0,e),i.addColorStop(.25,e.replace(/[\d.]+\)$/,`0.55)`)),i.addColorStop(1,t),r.fillStyle=i,r.fillRect(0,0,128,128);let a=new O(n);return a.colorSpace=l,a}function fe(e,t,n,r){let i=document.createElement(`canvas`),a=i.getContext(`2d`),o=`700 ${t}px "Noto Sans HK"`;a.font=o;let s=Math.round(t*.45);i.width=Math.ceil(a.measureText(e).width)+s*2,i.height=Math.round(t*1.3)+s*2,a.font=o,a.textAlign=`center`,a.textBaseline=`middle`,a.shadowColor=r,a.shadowBlur=t*.4,a.fillStyle=n;for(let t=0;t<2;t++)a.fillText(e,i.width/2,i.height/2);return a.shadowBlur=0,a.fillText(e,i.width/2,i.height/2),i}function pe(e){let t=new O(e);return t.colorSpace=l,t.anisotropy=4,t}function $(e,...t){for(let n of t)e.world.scene.add(n)}function me(e,t,r,i){let a=new n;a.setAttribute(`position`,new R(e.flatMap(e=>[e.x,e.y,e.z]),3)),a.setAttribute(`seed`,new R(e.map(()=>Math.random()),1));let o=new C({uniforms:{uTime:{value:0},uColor:{value:t},uSize:{value:r},uRise:{value:i}},vertexShader:`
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
      }`,blending:2,transparent:!0,depthWrite:!1});return{points:new u(a,o),mat:o}}function he(e){let t=[[-34,-50],[-27,-55],[-18,-59],[-8,-60],[1,-57],[9,-56],[16,-59],[22,-60],[25,-57.5]].map(([e,t])=>new B(e,.06,t)),i=new D(t,!1,`centripetal`),o=i.getLength(),s=.6,c=o*s,l=Math.ceil(o/.2),u=[],d=[],f=[];for(let e=0;e<=l;e++){let t=e/l,n=i.getPointAt(t),r=i.getTangentAt(t),a=new B(-r.z,0,r.x).normalize().multiplyScalar(.75);u.push(n.x-a.x,n.y,n.z-a.z,n.x+a.x,n.y,n.z+a.z),d.push(t*o,-1,t*o,1),e<l&&f.push(e*2,e*2+1,e*2+2,e*2+1,e*2+3,e*2+2)}let h=new n;h.setAttribute(`position`,new R(u,3)),h.setAttribute(`uv`,new R(d,2)),h.setIndex(f);let g=new C({uniforms:{uTime:{value:0},uHead:{value:c}},vertexShader:`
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
      }`,blending:2,transparent:!0,depthWrite:!1}),_=new p(h,g);_.renderOrder=2;let v=.72,y=Math.floor(c/v),b=new j(new S(.2,.34).rotateX(-Math.PI/2),new k({map:Q(`rgba(255,214,150,1)`),color:new m(2.6,1.7,.7),blending:2,transparent:!0,depthWrite:!1}),y),x=new r;for(let e=0;e<y;e++){let t=e*v/o,n=i.getPointAt(t),r=i.getTangentAt(t),a=new B(-r.z,0,r.x).normalize().multiplyScalar(e%2?.17:-.17);x.compose(n.clone().add(a).setY(.08),new w().setFromAxisAngle(new B(0,1,0),Math.atan2(r.x,r.z)),new B(1,1,1)),b.setMatrixAt(e,x)}let T=[];for(let e=0;e<420;e++){let e=Math.random()*c/o,t=i.getPointAt(e);T.push(t.add(new B((Math.random()-.5)*1.6,.1,(Math.random()-.5)*1.6)))}let E=me(T,new m(1,.7,.3),.5,2.6),O=[];for(let e=0;e<6;e++){let t=i.getPointAt(s*(e+.5)/6),n=new a(0xffb060,26,13,2);n.position.set(t.x,1.2,t.z),O.push(n)}$(e,_,b,E.points,...O);let A=i.getPointAt(s),M=i.getTangentAt(s);e.player.teleport(new B(A.x,1.2,A.z)),e.player.facing=Math.atan2(-M.x,-M.z),e.camOverride={pos:[-41,17,-47],look:[12,1,-60]},e.tickers.push((e,t)=>{g.uniforms.uTime.value=t,E.mat.uniforms.uTime.value=t})}async function ge(e,n){let i=ee.r,o=7.68,s=new p(new x(i-1.95,i+1.95,360,1).rotateX(-Math.PI/2),new C({uniforms:{uTime:{value:0},uR:{value:i}},vertexShader:`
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
        }`}));s.position.y=o;let c=new p(new x(i+1.98,i+2.22,360,1).rotateX(-Math.PI/2),new C({uniforms:{uTime:{value:0}},vertexShader:`
        varying vec2 vP;
        void main() { vP = (modelMatrix * vec4(position, 1.0)).xz; gl_Position = projectionMatrix * modelViewMatrix * vec4(position, 1.0); }`,fragmentShader:`
        uniform float uTime;
        varying vec2 vP;
        void main() {
          float a = atan(vP.y, vP.x) / 6.28318;
          float on = step(0.45, fract(a * 90.0 - uTime * 1.6));
          gl_FragColor = vec4(vec3(1.0, 0.2, 0.75) * on * 2.4, 1.0);
        }`,blending:2,transparent:!0,depthWrite:!1}));c.position.y=7.699999999999999;let l=new k({color:new m(2.2,2.2,2.2),toneMapped:!1}),u=new j(new y(.22,1,.22).translate(0,.5,0),l,140),d=new m;for(let e=0;e<140;e++)u.setColorAt(e,d.setHSL(.78-.28*(.5+.5*Math.sin(e/140*Math.PI*4)),.95,.55));let h=16.45,g=new B(8.2,h,4.6),v=b.degToRad(28),E=new B(Math.cos(v)*i,o,Math.sin(v)*i),D=new f({color:0xd7dbe2,metalness:1,roughness:.22}),O=new M,A=new p(new t(1.1,1.3,1,40),D);A.position.copy(g).add(new B(0,.5,0));let N=g.clone().add(new B(0,2.6,0)),P=E.clone().add(new B(0,1.4,0)),F=(e,n,r)=>{let i=n.clone().sub(e),a=new p(new t(r,r,i.length(),20),D);return a.position.copy(e).addScaledVector(i,.5),a.quaternion.setFromUnitVectors(new B(0,1,0),i.normalize()),a},I=new p(new y(1.6,.5,.9),D);I.position.copy(P),I.lookAt(N);let R=new T(new L({map:Q(`rgba(140,240,255,1)`),color:new m(3,3,3),blending:2,depthWrite:!1}));R.position.copy(E).add(new B(0,.25,0)),R.scale.setScalar(4.5),O.add(A,F(g.clone().add(new B(0,1,0)),N,.32),F(N,P,.22),I,F(P,E,.06),R);let z=fe(`你一定搞唔掂`,220,`#ff4f86`,`rgba(170,40,255,0.95)`),V=pe(z),H=z.width/z.height,U=new M,W=.64,G=new p(new S(6*H*W,6),new k({map:V,transparent:!0,depthWrite:!1,blending:2,color:new m(2.2,2.2,2.2)})),K=G.geometry.getAttribute(`uv`);for(let e=0;e<K.count;e++)K.setX(e,K.getX(e)*W);G.position.x=-(6*H*.36)/2,U.add(G);for(let[e,t]of[[-.12,new m(0,1.6,2)],[.12,new m(2,0,1.4)]]){let n=G.clone();n.material=new k({map:V,transparent:!0,depthWrite:!1,blending:2,color:t,opacity:.45}),n.position.x+=e,U.add(n)}let q=[],J=6*H;for(let e=0;e<10;e++)for(let t=0;t<6;t++){let n=W+.36*e/10,r=W+.36*(e+1)/10,i=t/6,a=(t+1)/6,o=new S(J*(r-n),6*(a-i)),s=o.getAttribute(`uv`);for(let e=0;e<s.count;e++)s.setXY(e,n+s.getX(e)*(r-n),i+s.getY(e)*(a-i));let c=new p(o,G.material),l=-J/2+J*(n+r)*.5,u=-3+6*(i+a)*.5;c.position.set(l,u,0),c.userData.home=c.position.clone();let d=(n-W)/.36;q.push({mesh:c,dir:new B(.8+Math.random()*2.5,(Math.random()-.4)*2.2,(Math.random()-.5)*2).multiplyScalar(.5+d*1.6),spin:new B(Math.random()-.5,Math.random()-.5,Math.random()-.5).multiplyScalar(2.4)}),U.add(c)}let Y=new B(27,25,36);U.position.set(-2,23.5,2),U.lookAt(Y);let te=me(Array.from({length:260},()=>new B(4+Math.random()*10,20+Math.random()*7,2+(Math.random()-.5)*4)),new m(1,.35,.75),.45,3),X=[new a(0xb05cff,60,22,2),new a(3199231,40,18,2)];X[0].position.set(2,20.45,1),X[1].position.set(-6,19.45,-2),$(e,s,c,u,O,U,te.points,...X);try{let t=await n.gltf(`./a3/c_dj.glb`,35e3),r=new _(t.scene),i=t.animations.find(e=>/idle/i.test(e.name))??t.animations[0];i&&r.clipAction(i).play(),t.scene.position.set(1.5,16.5,1.5),t.scene.lookAt(Y.x,h,Y.z),t.scene.scale.setScalar(1.6),$(e,t.scene),e.tickers.push(e=>r.update(e))}catch(e){console.warn(`concept dj:`,e)}e.player.teleport(new B(-14,1.2,14)),e.camOverride={pos:[Y.x,Y.y,Y.z],look:[-1,11,-2]};let ne=s.material,re=c.material;e.tickers.push((e,t)=>{ne.uniforms.uTime.value=t,re.uniforms.uTime.value=t,te.mat.uniforms.uTime.value=t;let n=new r;for(let e=0;e<140;e++){let r=e/140*Math.PI*2,a=.4+3.6*Math.abs(Math.sin(t*2.6+e*.37))*(.45+.55*Math.abs(Math.sin(e*.11+t*.9)));n.compose(new B(Math.cos(r)*(i+2.6),o,Math.sin(r)*(i+2.6)),new w,new B(1,a,1)),u.setMatrixAt(e,n)}u.instanceMatrix.needsUpdate=!0;let a=.75+.25*Math.sin(t*.8);for(let e of q){let t=e.mesh.userData.home;e.mesh.position.copy(t).addScaledVector(e.dir,a),e.mesh.rotation.set(e.spin.x*a,e.spin.y*a,e.spin.z*a)}})}async function _e(e,t){let n=new B(F.x,F.hub+F.r-.6,F.z-2.4),r=new B(F.x-26,F.hub+6,F.z-90),i=new g;i.position.copy(n),i.lookAt(r),i.rotateY(Math.PI),i.updateMatrixWorld(!0);let o=(e,t,n)=>new B(e,t,n).applyMatrix4(i.matrixWorld),s=b.degToRad(62),l=Math.tan(s/2),u=l*.5131578947368421,_=new f({color:2566963,metalness:.7,roughness:.35}),v=new f({color:3811868,metalness:.2,roughness:.6,emissive:new m(.18,.1,.04)}),x=new M,S=(e,t,n,r,i,a)=>{let o=new p(new y(e,t,.05),a);o.position.set(n,r,i),x.add(o)};S(.07,l*2.4,-u*.93,0,-1,_),S(.07,l*2.4,u*.93,0,-1,_),S(u*2.4,.07,0,l*.9,-1,_),S(u*2.4,l*.5,0,-l*.98,-.95,v),S(u*2.4,.03,0,-l*.72,-1,_),x.position.copy(n),x.quaternion.copy(i.quaternion);let C=[`我應該快啲好返`,`人哋得，點解我唔得`,`一定係我唔夠好`,`我唔可以停`,`冇人會明`],w=[[-1.2,2,-10,1.05],[1.1,-.3,-12.5,1.3],[-1,-1.55,-7.5,.78],[1.7,3.6,-15.5,.95],[-2.4,4.9,-19,.85]],E=new d({color:854806,roughness:.12,metalness:.1,clearcoat:1,clearcoatRoughness:.08,transparent:!0,opacity:.88}),D=Q(`rgba(150,120,255,0.9)`),O=new M,k=[];C.forEach((e,t)=>{let[n,r,i,a]=w[t],s=new M;s.position.copy(o(n,r,i));let c=new p(new h(a,40,24),E),l=new T(new L({map:D,color:new m(.7,.55,1.4),blending:2,depthWrite:!1,opacity:.6}));l.scale.setScalar(a*2.9);let u=fe(e,96,`#efeaff`,`rgba(120,80,255,0.9)`),d=new T(new L({map:pe(u),depthWrite:!1,depthTest:!1})),f=a*2.4;d.scale.set(f,f*u.height/u.width,1),d.renderOrder=5,s.add(l,c,d),O.add(s),k.push({o:s,y:s.position.y,k:Math.random()*6})});let A=Q(`rgba(255,220,150,1)`),j=[],N=[];[[o(.4,-1.4,-8.5),o(6,10,-42)],[o(-.2,.7,-11),o(-5,14,-50)],[o(2.6,1.8,-13),o(11,16,-58)]].forEach(([e,t],n)=>{let r=e.clone().lerp(t,.5).add(new B(0,4,0)),i=new c(e,r,t);for(let e=0;e<70;e++)N.push(i.getPoint(e/70).add(new B((Math.random()-.5)*.4,(Math.random()-.5)*.4,(Math.random()-.5)*.4)));let a=new T(new L({map:A,color:new m(3,2.2,1.2),blending:2,depthWrite:!1}));a.position.copy(i.getPoint(.18+n*.12)),a.scale.setScalar(1.6),j.push(a);let o=new T(new L({map:A,color:new m(4,3,1.6),blending:2,depthWrite:!1}));o.position.copy(t),o.scale.setScalar(4.5),j.push(o)});let P=me(N,new m(1,.75,.4),.35,.6),I=[];for(let e=0;e<90;e++)I.push(o((Math.random()-.5)*140,25+Math.random()*60,-110-Math.random()*60));let R=me(I,new m(1,.85,.6),2.6,.2);$(e,x,O,...j,P.points,R.points);let z=new a(0xffa860,1.2,3,2);z.position.copy(o(0,.3,.4)),$(e,z);try{let n=await t.gltf(`./a3/c_beast.glb`,35e3);n.scene.traverse(e=>{e.name.startsWith(`bubble`)&&(e.visible=!1)}),n.scene.position.copy(o(u*.95,-1.55,-2.3)),n.scene.lookAt(o(u*.4,-1.55,6)),n.scene.scale.setScalar(.8),$(e,n.scene)}catch(e){console.warn(`concept beast:`,e)}e.camOverride={pos:[n.x,n.y,n.z],look:[r.x,r.y,r.z]},e.tickers.push((e,t)=>{P.mat.uniforms.uTime.value=t,R.mat.uniforms.uTime.value=t*.1;for(let e of k)e.o.position.y=e.y+Math.sin(t*.7+e.k)*.18})}export{de as installConcept};