import{Ar as e,B as t,Dr as n,Er as r,F as i,Ft as a,Hn as o,It as s,Jt as c,K as l,L as u,N as d,Nt as f,O as p,Pt as m,Qn as h,Qt as g,Rt as _,Vt as v,Wt as y,Xt as b,Zt as x,_r as S,cr as C,en as w,ft as T,ht as E,j as D,jt as O,lr as k,lt as A,or as j,pt as M,qn as N,sn as P,st as F,t as I,tn as L,tr as R,xt as z,zt as B}from"./harbour-Chxhtkgv.js";import{n as V,t as H}from"./Pass-C6vqiqdM.js";import{a as U}from"./renderer-yLRzKarI.js";import{n as W}from"./world-D6Vi8mmg.js";import{et as ee}from"./main-v65IrGPv.js";var G={name:`AfterimageShader`,uniforms:{damp:{value:.96},tOld:{value:null},tNew:{value:null}},vertexShader:`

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

		}`},K=class extends V{constructor(t=.96){super(),this.uniforms=S.clone(G.uniforms),this.damp=t,this.compFsMaterial=new R({uniforms:this.uniforms,vertexShader:G.vertexShader,fragmentShader:G.fragmentShader}),this.copyFsMaterial=new R({uniforms:S.clone(U.uniforms),vertexShader:U.vertexShader,fragmentShader:U.fragmentShader,blending:0,depthTest:!1,depthWrite:!1}),this._textureComp=new e(window.innerWidth,window.innerHeight,{magFilter:v,type:M,depthBuffer:!1}),this._textureOld=new e(window.innerWidth,window.innerHeight,{magFilter:v,type:M,depthBuffer:!1}),this._compFsQuad=new H(this.compFsMaterial),this._copyFsQuad=new H(this.copyFsMaterial)}get damp(){return this.uniforms.damp.value}set damp(e){this.uniforms.damp.value=e}render(e,t,n){this.uniforms.tOld.value=this._textureOld.texture,this.uniforms.tNew.value=n.texture,e.setRenderTarget(this._textureComp),this._compFsQuad.render(e),this._copyFsQuad.material.uniforms.tDiffuse.value=this._textureComp.texture,this.renderToScreen?(e.setRenderTarget(null),this._copyFsQuad.render(e)):(e.setRenderTarget(t),this.clear&&e.clear(),this._copyFsQuad.render(e));let r=this._textureOld;this._textureOld=this._textureComp,this._textureComp=r}setSize(e,t){this._textureComp.setSize(e,t),this._textureOld.setSize(e,t)}dispose(){this._textureComp.dispose(),this._textureOld.dispose(),this.compFsMaterial.dispose(),this.copyFsMaterial.dispose(),this._compFsQuad.dispose(),this._copyFsQuad.dispose()}},q={name:`BokehShader`,defines:{DEPTH_PACKING:1,PERSPECTIVE_CAMERA:1},uniforms:{tColor:{value:null},tDepth:{value:null},focus:{value:1},aspect:{value:1},aperture:{value:.025},maxblur:{value:.01},nearClip:{value:1},farClip:{value:1e3}},vertexShader:`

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

		}`},J=class extends V{constructor(n,r,i){super(),this.scene=n,this.camera=r;let a=i.focus===void 0?1:i.focus,o=i.aperture===void 0?.025:i.aperture,c=i.maxblur===void 0?1:i.maxblur;this._renderTargetDepth=new e(1,1,{minFilter:v,magFilter:v,type:M}),this._renderTargetDepth.texture.name=`BokehPass.depth`,this._materialDepth=new s,this._materialDepth.depthPacking=P,this._materialDepth.blending=0;let l=S.clone(q.uniforms);l.tDepth.value=this._renderTargetDepth.texture,l.focus.value=a,l.aspect.value=r.aspect,l.aperture.value=o,l.maxblur.value=c,l.nearClip.value=r.near,l.farClip.value=r.far,this.materialBokeh=new R({defines:Object.assign({},q.defines),uniforms:l,vertexShader:q.vertexShader,fragmentShader:q.fragmentShader}),this.uniforms=l,this._fsQuad=new H(this.materialBokeh),this._oldClearColor=new t}render(e,t,n){this.scene.overrideMaterial=this._materialDepth,e.getClearColor(this._oldClearColor);let r=e.getClearAlpha(),i=e.autoClear;e.autoClear=!1,e.setClearColor(0xffffff),e.setClearAlpha(1),e.setRenderTarget(this._renderTargetDepth),e.clear(),e.render(this.scene,this.camera),this.uniforms.tColor.value=n.texture,this.uniforms.nearClip.value=this.camera.near,this.uniforms.farClip.value=this.camera.far,this.renderToScreen?(e.setRenderTarget(null),this._fsQuad.render(e)):(e.setRenderTarget(t),e.clear(),this._fsQuad.render(e)),this.scene.overrideMaterial=null,e.setClearColor(this._oldClearColor),e.setClearAlpha(r),e.autoClear=i}setSize(e,t){this.materialBokeh.uniforms.aspect.value=e/t,this._renderTargetDepth.setSize(e,t)}dispose(){this._renderTargetDepth.dispose(),this._materialDepth.dispose(),this.materialBokeh.dispose(),this._fsQuad.dispose()}},Y={1:{boy:[.6,13.6],face:[0,6],cam:[2.2,1.9,18.6],look:[-.8,3.2,6]},2:{boy:[6,-57.5],face:[I.x,I.z],cam:[-2.5,2.4,-52.5],look:[22,8.5,-64]}};function te(e,t,r,i){let a=Y[i]??Y[1],[o,s]=a.boy;e.player.teleport(new n(o,1.2,s)),e.player.facing=Math.atan2(-(a.face[0]-o),-(a.face[1]-s)),e.camOverride={pos:[...a.cam],look:[...a.look]};let c=e.world.scene,l=new n(...a.cam),u=l.distanceTo(new n(o,1.4,s));if(r===11)t.setBloom(.34,.5,.85),t.setGrade({vignette:.52,grain:.035,contrast:.38,saturation:1.08,shadowTint:`#0b3341`,highTint:`#5c3305`}),c.fog=new A(`#1b2331`,.011),e.camOverride.fov=48,t.insertPass(new J(c,e.viewCamera,{focus:u,aperture:.0016,maxblur:.007})),X(e,l);else if(r===12)t.setBloom(.6,.85,.62),t.setGrade({vignette:.22,grain:0,contrast:.06,saturation:.92,shadowTint:`#2a1d58`,highTint:`#5c3a4c`}),c.fog=new A(`#2c2858`,.012),e.camOverride.fov=55,t.insertPass(new J(c,e.viewCamera,{focus:u,aperture:.0025,maxblur:.01})),ne(e,l);else if(r===13){t.setBloom(.55,.75,.7),t.setGrade({vignette:.58,grain:.085,contrast:.46,saturation:1.45,shadowTint:`#0c4021`,highTint:`#701030`,aberration:.0035}),c.fog=new A(`#0d1f17`,.009);let r=new n(...a.cam).sub(new n(...a.look)).normalize(),o=l.clone().addScaledVector(r,4.5),s=new n(-r.z,0,r.x).normalize();e.camOverride={pos:[o.x,o.y,o.z],look:[...a.look],fov:36,roll:.12},t.insertPass(new K(.55));let u=i===2?[[`#ff2a55`,[2,3.5,-55]],[`#2bff7a`,[12,3,-61]]]:[[`#2bff7a`,[-3,3.2,10]],[`#ff2a55`,[4,3.5,12]]];for(let[e,t]of u){let n=new x(e,16,14,2);n.position.set(...t),c.add(n)}let d=e.camOverride;e.tickers.push((e,t)=>{let n=Math.sin(t*.9)*.45;d.pos=[o.x+s.x*n,o.y+Math.sin(t*.6)*.25,o.z+s.z*n]})}}function X(e,t){let n=[],r=[];for(let e=0;e<2600;e++){let e=t.x+(Math.random()-.5)*34,i=t.z+(Math.random()-.5)*34;if(Math.hypot(e-t.x,i-t.z)<5)continue;let a=Math.random()*14;n.push(e,a,i,e+.01,a-.28,i),r.push(a,a)}let i=new d;i.setAttribute(`position`,new F(n,3)),i.setAttribute(`seed`,new F(r,1));let a=new R({uniforms:{uTime:{value:0}},vertexShader:`
      attribute float seed;
      uniform float uTime;
      void main() {
        vec3 p = position;
        // both ends of a streak fall together (wrapping each end alone drew 14 m lines)
        p.y = mod(seed - uTime * 11.0, 14.0) + (position.y - seed);
        gl_Position = projectionMatrix * modelViewMatrix * vec4(p, 1.0);
      }`,fragmentShader:`
      void main() { gl_FragColor = vec4(vec3(0.55, 0.62, 0.72) * 0.22, 1.0); }`,blending:2,transparent:!0,depthWrite:!1});e.world.scene.add(new z(i,a)),e.tickers.push((e,t)=>{a.uniforms.uTime.value=t})}function ne(e,t){let n=[],r=[];for(let e=0;e<700;e++){let e=t.x+(Math.random()-.5)*50,i=t.z+(Math.random()-.5)*50-12;Math.hypot(e-t.x,i-t.z)<6||(n.push(e,Math.random()*16,i),r.push(Math.random()))}let i=new d;i.setAttribute(`position`,new F(n,3)),i.setAttribute(`seed`,new F(r,1));let a=new R({uniforms:{uTime:{value:0}},vertexShader:`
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
      }`,blending:2,transparent:!0,depthWrite:!1});e.world.scene.add(new g(i,a)),e.tickers.push((e,t)=>{a.uniforms.uTime.value=t})}async function re(e,t,n,r){t===20?ce(e):t===21?await le(e,n):t===22&&await ue(e,n)}var ie=390/760;function Z(e,...t){for(let n of t)e.world.scene.add(n)}function ae(e){e.player.teleport(new n(0,1.2,13.4)),e.player.root.visible=!1}async function oe(e,t,n,r){let i=await t.gltf(n,4e4),a=W(i.scene,r.height,{minRoughness:.6,maxMetalness:.15,emissiveDamp:.3});a.rotation.y=r.yaw,a.traverse(e=>{e.isSkinnedMesh&&(e.frustumCulled=!1)});let o=new T;o.add(a);let[s,c]=r.at;o.position.set(s,r.y??0,c),o.rotation.y=Math.atan2(-(r.face[0]-s),-(r.face[1]-c));let l=new p(a),u=i.animations.find(e=>e.name.toLowerCase().includes(r.clip))??i.animations[0];return u&&(l.clipAction(u).play(),l.setTime(r.t)),Z(e,o),{root:o,bone:e=>a.getObjectByName(e)}}function se(e,t,n=.08,r=.25){e.world.scene.traverse(e=>{if(t.has(e))return;let i=e;if(i.isMesh){let e=Array.isArray(i.material)?i.material:[i.material];for(let t of e)t&&`emissiveIntensity`in t&&!t.userData.mockDimmed&&(t.emissiveIntensity*=n,t.userData.mockDimmed=!0)}let a=e;(a.isPointLight||e.isSpotLight)&&(a.intensity*=r)})}function ce(e){ae(e);let i=new n(I.x-.4,I.hub+I.r-1.2,I.z+2.6),s=new n(-4,14,50),u=new c(62,ie,.1,2e3);u.position.copy(i),u.lookAt(s),u.updateMatrixWorld(!0);let d=(e,t,r)=>new n(e,t,r).applyMatrix4(u.matrixWorld),f=Math.tan(O.degToRad(31)),p=f*ie,h=new B({color:2566963,metalness:.7,roughness:.35}),g=new B({color:3811868,metalness:.2,roughness:.6}),_=new T,v=(e,t,n,r,i,a)=>{let o=new m(new D(e,t,.05),a);o.position.set(n,r,i),_.add(o)};v(.016,f*2.4,-p*.99,0,-1,h),v(.016,f*2.4,p*.99,0,-1,h),v(p*2.4,.016,0,f*.985,-1,h),v(p*2.4,f*.3,0,+-f,-.95,g),v(p*2.4,.02,0,-f*.84,-1,h),_.position.copy(i),_.quaternion.copy(u.quaternion);let y=new T;se(e,new Set);let S=new o,C=e.world.scene.children.filter(e=>e!==_&&e!==y),w=[],E=7,k=()=>(E=E*16807%0x7fffffff)/0x7fffffff;for(let e=0;e<400&&w.length<20;e++){S.setFromCamera(new r(k()*1.7-.85,k()*1.1-.35),u);let e=S.intersectObjects(C,!0)[0];if(!e||!e.face||e.point.y<5||e.distance>170)continue;let t=e.face.normal.clone().transformDirection(e.object.matrixWorld);Math.abs(t.y)>.3||w.some(t=>t.p.distanceTo(e.point)<7)||w.push({p:e.point.clone(),n:t,d:e.distance})}w.sort((e,t)=>e.d-t.d);let A=w.find(e=>e.d>55&&e.d<130&&e.p.y>14)??w[0],j=w.filter(e=>e!==A&&e.d>40).slice(0,3);for(let e of w){let n=e===A||j.includes(e),r=new m(new b(n?2.6:1.1,n?1.8:.8),new a({color:n?new t(2.4,1.55,.75):new t(.75,.9,1.35)}));if(r.position.copy(e.p).addScaledVector(e.n,.12),r.lookAt(e.p.clone().add(e.n)),y.add(r),e===A){let t=new x(0xffb070,30,9,2);t.position.copy(e.p).addScaledVector(e.n,1.6),y.add(t)}}if(A){let e=d(p*.45,-f*.55,-1.2),t=A.p.clone().addScaledVector(A.n,.5),r=e.distanceTo(t),i=new l(.04,1.9,r,32,1,!0);i.translate(0,-r/2,0);let a=new m(i,new R({transparent:!0,depthWrite:!1,blending:2,side:2,uniforms:{uLen:{value:r}},vertexShader:`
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
          }`}));a.position.copy(e),a.quaternion.setFromUnitVectors(new n(0,-1,0),t.clone().sub(e).normalize()),y.add(a)}Z(e,_,y),e.camOverride={pos:i.toArray(),look:s.toArray()}}async function le(e,r){ae(e),se(e,new Set,.35,.3);let i=[-9.5,-64.2],a=new o(new n(i[0],6,i[1]),new n(0,-1,0)).intersectObjects(e.world.scene.children,!0)[0]?.point.y??0,s=(e,t,n,r)=>{let i=new m(new D(t-e,.04,.1),r);return i.position.set((e+t)/2,a+.03,n),i},c=new B({color:2760726,emissive:new t(1,.66,.3),emissiveIntensity:3.2}),l=new B({color:1777186,roughness:.25,metalness:.4}),u=new T;for(let e of[-67.6,-60.9]){u.add(s(i[0]-.3,26,e,c),s(-26,i[0]-.3,e,l));for(let t=-24;t<=24;t+=1.5)if(t>i[0]-.4&&Math.round((t+24)/1.5)%4==0&&t<16){let n=new x(0xffa860,5,5.5,2);n.position.set(t,a+.45,e+(e<-64?.6:-.6)),u.add(n)}}Z(e,u),await oe(e,r,`./a3/hero_boy.glb`,{height:1.72,yaw:Math.PI/2,clip:`walk`,t:.42,at:i,face:[-24,-64.6],y:a}),e.camOverride={pos:[-15.6,1.1,-63.1],look:[-3,1.6,-65.4]}}async function ue(e,r){ae(e),se(e,new Set,.5,.45);let i=[];e.world.scene.traverse(e=>{let t=e;if(t.isInstancedMesh&&t.count===36){let e=t.material;e.emissive&&e.emissive.getHex()!==0&&i.push(t)}});let a=i.map(e=>{let t=e.material.clone();t.emissive.setRGB(0,0,0),t.color.set(`#6b7380`),t.roughness=.25;let n=new E(e.geometry,t,36);return n.frustumCulled=!1,e.parent?.add(n),n}),o=[];e.world.scene.traverse(e=>{let t=e;t.isInstancedMesh&&t.count===144&&t.material.type===`MeshBasicMaterial`&&o.push(t)});let s=new t(.03,.028,.025),c=new f().makeScale(0,0,0),u=new f;e.tickers.push(()=>{i.forEach((e,t)=>{let n=a[t];n.position.copy(e.position),n.quaternion.copy(e.quaternion);for(let t=0;t<36;t++){e.getMatrixAt(t,u);let r=t<18;n.setMatrixAt(t,r?c:u),r||e.setMatrixAt(t,c)}n.instanceMatrix.needsUpdate=!0,e.instanceMatrix.needsUpdate=!0});for(let e of o){for(let t=0;t<e.count;t++)t%72>=36&&e.setColorAt(t,s);e.instanceColor&&(e.instanceColor.needsUpdate=!0)}});let d=new T;e.world.scene.traverse(e=>{let t=e;if(!t.isInstancedMesh||t.name!==`prop_utility`||d.children.length)return;let r=new f;t.getMatrixAt(0,r);let i=new n;r.decompose(new n,new L,i);let a=new m(t.geometry,t.material);a.scale.copy(i).multiplyScalar(1.25),d.add(a)});let p=new B({color:9080726,metalness:.85,roughness:.3}),h=new m(new l(.035,.035,.85,12),p);h.geometry.translate(0,.42,0),h.position.set(.42,.95,0),h.rotation.z=-.55;let g=new m(new j(.075,20,14),new B({color:0xc01818,roughness:.35}));g.position.set(0,.85,0),h.add(g);let _=new m(new j(.05,16,10),new B({color:1060880,emissive:new t(.2,1,.3),emissiveIntensity:2.5}));_.position.set(-.15,1.42,.2),d.add(h,_),d.position.set(15.2,0,-50.2),d.rotation.y=.7,Z(e,d),await oe(e,r,`./a3/hero_boy.glb`,{height:1.72,yaw:Math.PI/2,clip:`idle`,t:.6,at:[14.2,-49.3],face:[26,-63.5]}),e.camOverride={pos:[10.6,1,-43.6],look:[23.5,10.5,-62]}}async function de(e,t,n,r){await document.fonts.load(`700 96px "Noto Sans HK"`).catch(()=>void 0),t>=20?await re(e,t,n,r):t>=10?te(e,r,t,Number(new URLSearchParams(location.search).get(`shot`)??1)):t===1?he(e):t===2?await ge(e,n):t===3&&await _e(e,n)}function Q(e=`rgba(255,255,255,1)`,t=`rgba(255,255,255,0)`){let n=document.createElement(`canvas`);n.width=n.height=128;let r=n.getContext(`2d`),a=r.createRadialGradient(64,64,0,64,64,64);a.addColorStop(0,e),a.addColorStop(.25,e.replace(/[\d.]+\)$/,`0.55)`)),a.addColorStop(1,t),r.fillStyle=a,r.fillRect(0,0,128,128);let o=new i(n);return o.colorSpace=h,o}function fe(e,t,n,r){let i=document.createElement(`canvas`),a=i.getContext(`2d`),o=`700 ${t}px "Noto Sans HK"`;a.font=o;let s=Math.round(t*.45);i.width=Math.ceil(a.measureText(e).width)+s*2,i.height=Math.round(t*1.3)+s*2,a.font=o,a.textAlign=`center`,a.textBaseline=`middle`,a.shadowColor=r,a.shadowBlur=t*.4,a.fillStyle=n;for(let t=0;t<2;t++)a.fillText(e,i.width/2,i.height/2);return a.shadowBlur=0,a.fillText(e,i.width/2,i.height/2),i}function pe(e){let t=new i(e);return t.colorSpace=h,t.anisotropy=4,t}function $(e,...t){for(let n of t)e.world.scene.add(n)}function me(e,t,n,r){let i=new d;i.setAttribute(`position`,new F(e.flatMap(e=>[e.x,e.y,e.z]),3)),i.setAttribute(`seed`,new F(e.map(()=>Math.random()),1));let a=new R({uniforms:{uTime:{value:0},uColor:{value:t},uSize:{value:n},uRise:{value:r}},vertexShader:`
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
      }`,blending:2,transparent:!0,depthWrite:!1});return{points:new g(i,a),mat:a}}function he(e){let r=[[-34,-50],[-27,-55],[-18,-59],[-8,-60],[1,-57],[9,-56],[16,-59],[22,-60],[25,-57.5]].map(([e,t])=>new n(e,.06,t)),i=new u(r,!1,`centripetal`),o=i.getLength(),s=.6,c=o*s,l=Math.ceil(o/.2),p=[],h=[],g=[];for(let e=0;e<=l;e++){let t=e/l,r=i.getPointAt(t),a=i.getTangentAt(t),s=new n(-a.z,0,a.x).normalize().multiplyScalar(.75);p.push(r.x-s.x,r.y,r.z-s.z,r.x+s.x,r.y,r.z+s.z),h.push(t*o,-1,t*o,1),e<l&&g.push(e*2,e*2+1,e*2+2,e*2+1,e*2+3,e*2+2)}let _=new d;_.setAttribute(`position`,new F(p,3)),_.setAttribute(`uv`,new F(h,2)),_.setIndex(g);let v=new R({uniforms:{uTime:{value:0},uHead:{value:c}},vertexShader:`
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
      }`,blending:2,transparent:!0,depthWrite:!1}),y=new m(_,v);y.renderOrder=2;let S=.72,C=Math.floor(c/S),w=new E(new b(.2,.34).rotateX(-Math.PI/2),new a({map:Q(`rgba(255,214,150,1)`),color:new t(2.6,1.7,.7),blending:2,transparent:!0,depthWrite:!1}),C),T=new f;for(let e=0;e<C;e++){let t=e*S/o,r=i.getPointAt(t),a=i.getTangentAt(t),s=new n(-a.z,0,a.x).normalize().multiplyScalar(e%2?.17:-.17);T.compose(r.clone().add(s).setY(.08),new L().setFromAxisAngle(new n(0,1,0),Math.atan2(a.x,a.z)),new n(1,1,1)),w.setMatrixAt(e,T)}let D=[];for(let e=0;e<420;e++){let e=Math.random()*c/o,t=i.getPointAt(e);D.push(t.add(new n((Math.random()-.5)*1.6,.1,(Math.random()-.5)*1.6)))}let O=me(D,new t(1,.7,.3),.5,2.6),k=[];for(let e=0;e<6;e++){let t=i.getPointAt(s*(e+.5)/6),n=new x(0xffb060,26,13,2);n.position.set(t.x,1.2,t.z),k.push(n)}$(e,y,w,O.points,...k);let A=i.getPointAt(s),j=i.getTangentAt(s);e.player.teleport(new n(A.x,1.2,A.z)),e.player.facing=Math.atan2(-j.x,-j.z),e.camOverride={pos:[-41,17,-47],look:[12,1,-60]},e.tickers.push((e,t)=>{v.uniforms.uTime.value=t,O.mat.uniforms.uTime.value=t})}async function ge(e,r){let i=ee.r,o=7.68,s=new m(new N(i-1.95,i+1.95,360,1).rotateX(-Math.PI/2),new R({uniforms:{uTime:{value:0},uR:{value:i}},vertexShader:`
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
        }`}));s.position.y=o;let c=new m(new N(i+1.98,i+2.22,360,1).rotateX(-Math.PI/2),new R({uniforms:{uTime:{value:0}},vertexShader:`
        varying vec2 vP;
        void main() { vP = (modelMatrix * vec4(position, 1.0)).xz; gl_Position = projectionMatrix * modelViewMatrix * vec4(position, 1.0); }`,fragmentShader:`
        uniform float uTime;
        varying vec2 vP;
        void main() {
          float a = atan(vP.y, vP.x) / 6.28318;
          float on = step(0.45, fract(a * 90.0 - uTime * 1.6));
          gl_FragColor = vec4(vec3(1.0, 0.2, 0.75) * on * 2.4, 1.0);
        }`,blending:2,transparent:!0,depthWrite:!1}));c.position.y=7.699999999999999;let u=new a({color:new t(2.2,2.2,2.2),toneMapped:!1}),d=new E(new D(.22,1,.22).translate(0,.5,0),u,140),h=new t;for(let e=0;e<140;e++)d.setColorAt(e,h.setHSL(.78-.28*(.5+.5*Math.sin(e/140*Math.PI*4)),.95,.55));let g=16.45,_=new n(8.2,g,4.6),v=O.degToRad(28),y=new n(Math.cos(v)*i,o,Math.sin(v)*i),S=new B({color:0xd7dbe2,metalness:1,roughness:.22}),w=new T,A=new m(new l(1.1,1.3,1,40),S);A.position.copy(_).add(new n(0,.5,0));let j=_.clone().add(new n(0,2.6,0)),M=y.clone().add(new n(0,1.4,0)),P=(e,t,r)=>{let i=t.clone().sub(e),a=new m(new l(r,r,i.length(),20),S);return a.position.copy(e).addScaledVector(i,.5),a.quaternion.setFromUnitVectors(new n(0,1,0),i.normalize()),a},F=new m(new D(1.6,.5,.9),S);F.position.copy(M),F.lookAt(j);let I=new C(new k({map:Q(`rgba(140,240,255,1)`),color:new t(3,3,3),blending:2,depthWrite:!1}));I.position.copy(y).add(new n(0,.25,0)),I.scale.setScalar(4.5),w.add(A,P(_.clone().add(new n(0,1,0)),j,.32),P(j,M,.22),F,P(M,y,.06),I);let z=fe(`你一定搞唔掂`,220,`#ff4f86`,`rgba(170,40,255,0.95)`),V=pe(z),H=z.width/z.height,U=new T,W=.64,G=new m(new b(6*H*W,6),new a({map:V,transparent:!0,depthWrite:!1,blending:2,color:new t(2.2,2.2,2.2)})),K=G.geometry.getAttribute(`uv`);for(let e=0;e<K.count;e++)K.setX(e,K.getX(e)*W);G.position.x=-(6*H*.36)/2,U.add(G);for(let[e,n]of[[-.12,new t(0,1.6,2)],[.12,new t(2,0,1.4)]]){let t=G.clone();t.material=new a({map:V,transparent:!0,depthWrite:!1,blending:2,color:n,opacity:.45}),t.position.x+=e,U.add(t)}let q=[],J=6*H;for(let e=0;e<10;e++)for(let t=0;t<6;t++){let r=W+.36*e/10,i=W+.36*(e+1)/10,a=t/6,o=(t+1)/6,s=new b(J*(i-r),6*(o-a)),c=s.getAttribute(`uv`);for(let e=0;e<c.count;e++)c.setXY(e,r+c.getX(e)*(i-r),a+c.getY(e)*(o-a));let l=new m(s,G.material),u=-J/2+J*(r+i)*.5,d=-3+6*(a+o)*.5;l.position.set(u,d,0),l.userData.home=l.position.clone();let f=(r-W)/.36;q.push({mesh:l,dir:new n(.8+Math.random()*2.5,(Math.random()-.4)*2.2,(Math.random()-.5)*2).multiplyScalar(.5+f*1.6),spin:new n(Math.random()-.5,Math.random()-.5,Math.random()-.5).multiplyScalar(2.4)}),U.add(l)}let Y=new n(27,25,36);U.position.set(-2,23.5,2),U.lookAt(Y);let te=me(Array.from({length:260},()=>new n(4+Math.random()*10,20+Math.random()*7,2+(Math.random()-.5)*4)),new t(1,.35,.75),.45,3),X=[new x(0xb05cff,60,22,2),new x(3199231,40,18,2)];X[0].position.set(2,20.45,1),X[1].position.set(-6,19.45,-2),$(e,s,c,d,w,U,te.points,...X);try{let t=await r.gltf(`./a3/c_dj.glb`,35e3),n=new p(t.scene),i=t.animations.find(e=>/idle/i.test(e.name))??t.animations[0];i&&n.clipAction(i).play(),t.scene.position.set(1.5,16.5,1.5),t.scene.lookAt(Y.x,g,Y.z),t.scene.scale.setScalar(1.6),$(e,t.scene),e.tickers.push(e=>n.update(e))}catch(e){console.warn(`concept dj:`,e)}e.player.teleport(new n(-14,1.2,14)),e.camOverride={pos:[Y.x,Y.y,Y.z],look:[-1,11,-2]};let ne=s.material,re=c.material;e.tickers.push((e,t)=>{ne.uniforms.uTime.value=t,re.uniforms.uTime.value=t,te.mat.uniforms.uTime.value=t;let r=new f;for(let e=0;e<140;e++){let a=e/140*Math.PI*2,s=.4+3.6*Math.abs(Math.sin(t*2.6+e*.37))*(.45+.55*Math.abs(Math.sin(e*.11+t*.9)));r.compose(new n(Math.cos(a)*(i+2.6),o,Math.sin(a)*(i+2.6)),new L,new n(1,s,1)),d.setMatrixAt(e,r)}d.instanceMatrix.needsUpdate=!0;let a=.75+.25*Math.sin(t*.8);for(let e of q){let t=e.mesh.userData.home;e.mesh.position.copy(t).addScaledVector(e.dir,a),e.mesh.rotation.set(e.spin.x*a,e.spin.y*a,e.spin.z*a)}})}async function _e(e,r){let i=new n(I.x,I.hub+I.r-.6,I.z-2.4),a=new n(I.x-26,I.hub+6,I.z-90),o=new y;o.position.copy(i),o.lookAt(a),o.rotateY(Math.PI),o.updateMatrixWorld(!0);let s=(e,t,r)=>new n(e,t,r).applyMatrix4(o.matrixWorld),c=O.degToRad(62),l=Math.tan(c/2),u=l*.5131578947368421,d=new B({color:2566963,metalness:.7,roughness:.35}),f=new B({color:3811868,metalness:.2,roughness:.6,emissive:new t(.18,.1,.04)}),p=new T,h=(e,t,n,r,i,a)=>{let o=new m(new D(e,t,.05),a);o.position.set(n,r,i),p.add(o)};h(.07,l*2.4,-u*.93,0,-1,d),h(.07,l*2.4,u*.93,0,-1,d),h(u*2.4,.07,0,l*.9,-1,d),h(u*2.4,l*.5,0,-l*.98,-.95,f),h(u*2.4,.03,0,-l*.72,-1,d),p.position.copy(i),p.quaternion.copy(o.quaternion);let g=[`我應該快啲好返`,`人哋得，點解我唔得`,`一定係我唔夠好`,`我唔可以停`,`冇人會明`],v=[[-1.2,2,-10,1.05],[1.1,-.3,-12.5,1.3],[-1,-1.55,-7.5,.78],[1.7,3.6,-15.5,.95],[-2.4,4.9,-19,.85]],b=new _({color:854806,roughness:.12,metalness:.1,clearcoat:1,clearcoatRoughness:.08,transparent:!0,opacity:.88}),S=Q(`rgba(150,120,255,0.9)`),E=new T,A=[];g.forEach((e,n)=>{let[r,i,a,o]=v[n],c=new T;c.position.copy(s(r,i,a));let l=new m(new j(o,40,24),b),u=new C(new k({map:S,color:new t(.7,.55,1.4),blending:2,depthWrite:!1,opacity:.6}));u.scale.setScalar(o*2.9);let d=fe(e,96,`#efeaff`,`rgba(120,80,255,0.9)`),f=new C(new k({map:pe(d),depthWrite:!1,depthTest:!1})),p=o*2.4;f.scale.set(p,p*d.height/d.width,1),f.renderOrder=5,c.add(u,l,f),E.add(c),A.push({o:c,y:c.position.y,k:Math.random()*6})});let M=Q(`rgba(255,220,150,1)`),N=[],P=[];[[s(.4,-1.4,-8.5),s(6,10,-42)],[s(-.2,.7,-11),s(-5,14,-50)],[s(2.6,1.8,-13),s(11,16,-58)]].forEach(([e,r],i)=>{let a=e.clone().lerp(r,.5).add(new n(0,4,0)),o=new w(e,a,r);for(let e=0;e<70;e++)P.push(o.getPoint(e/70).add(new n((Math.random()-.5)*.4,(Math.random()-.5)*.4,(Math.random()-.5)*.4)));let s=new C(new k({map:M,color:new t(3,2.2,1.2),blending:2,depthWrite:!1}));s.position.copy(o.getPoint(.18+i*.12)),s.scale.setScalar(1.6),N.push(s);let c=new C(new k({map:M,color:new t(4,3,1.6),blending:2,depthWrite:!1}));c.position.copy(r),c.scale.setScalar(4.5),N.push(c)});let F=me(P,new t(1,.75,.4),.35,.6),L=[];for(let e=0;e<90;e++)L.push(s((Math.random()-.5)*140,25+Math.random()*60,-110-Math.random()*60));let R=me(L,new t(1,.85,.6),2.6,.2);$(e,p,E,...N,F.points,R.points);let z=new x(0xffa860,1.2,3,2);z.position.copy(s(0,.3,.4)),$(e,z);try{let t=await r.gltf(`./a3/c_beast.glb`,35e3);t.scene.traverse(e=>{e.name.startsWith(`bubble`)&&(e.visible=!1)}),t.scene.position.copy(s(u*.95,-1.55,-2.3)),t.scene.lookAt(s(u*.4,-1.55,6)),t.scene.scale.setScalar(.8),$(e,t.scene)}catch(e){console.warn(`concept beast:`,e)}e.camOverride={pos:[i.x,i.y,i.z],look:[a.x,a.y,a.z]},e.tickers.push((e,t)=>{F.mat.uniforms.uTime.value=t,R.mat.uniforms.uTime.value=t*.1;for(let e of A)e.o.position.y=e.y+Math.sin(t*.7+e.k)*.18})}export{de as installConcept};