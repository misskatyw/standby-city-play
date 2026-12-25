import{An as e,Ar as t,Cn as n,Dn as r,Dr as i,En as a,Fr as o,Gt as s,Ht as c,In as l,Kr as u,Lr as d,Lt as f,Rr as p,Sr as m,St as h,Tn as g,Ut as _,Zt as v,_r as y,ai as b,cn as x,dn as S,dt as C,gn as w,gt as T,it as E,kn as D,ln as O,lt as k,mn as A,ni as j,on as M,pn as N,pt as P,st as F,t as I,ti as L,un as R,yn as z,zt as B}from"./harbour-owuUq0Kk.js";import{n as V,t as H}from"./Pass-WaJvFZCG.js";import{a as U}from"./renderer-CvqFrkQP.js";import{n as W}from"./world-DCHF1GFv.js";import{z as ee}from"./main-DTyUoxWZ.js";var G={name:`AfterimageShader`,uniforms:{damp:{value:.96},tOld:{value:null},tNew:{value:null}},vertexShader:`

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

		}`},K=class extends V{constructor(e=.96){super(),this.uniforms=u.clone(G.uniforms),this.damp=e,this.compFsMaterial=new t({uniforms:this.uniforms,vertexShader:G.vertexShader,fragmentShader:G.fragmentShader}),this.copyFsMaterial=new t({uniforms:u.clone(U.uniforms),vertexShader:U.vertexShader,fragmentShader:U.fragmentShader,blending:0,depthTest:!1,depthWrite:!1}),this._textureComp=new b(window.innerWidth,window.innerHeight,{magFilter:w,type:_,depthBuffer:!1}),this._textureOld=new b(window.innerWidth,window.innerHeight,{magFilter:w,type:_,depthBuffer:!1}),this._compFsQuad=new H(this.compFsMaterial),this._copyFsQuad=new H(this.copyFsMaterial)}get damp(){return this.uniforms.damp.value}set damp(e){this.uniforms.damp.value=e}render(e,t,n){this.uniforms.tOld.value=this._textureOld.texture,this.uniforms.tNew.value=n.texture,e.setRenderTarget(this._textureComp),this._compFsQuad.render(e),this._copyFsQuad.material.uniforms.tDiffuse.value=this._textureComp.texture,this.renderToScreen?(e.setRenderTarget(null),this._copyFsQuad.render(e)):(e.setRenderTarget(t),this.clear&&e.clear(),this._copyFsQuad.render(e));let r=this._textureOld;this._textureOld=this._textureComp,this._textureComp=r}setSize(e,t){this._textureComp.setSize(e,t),this._textureOld.setSize(e,t)}dispose(){this._textureComp.dispose(),this._textureOld.dispose(),this.compFsMaterial.dispose(),this.copyFsMaterial.dispose(),this._compFsQuad.dispose(),this._copyFsQuad.dispose()}},q={name:`BokehShader`,defines:{DEPTH_PACKING:1,PERSPECTIVE_CAMERA:1},uniforms:{tColor:{value:null},tDepth:{value:null},focus:{value:1},aspect:{value:1},aperture:{value:.025},maxblur:{value:.01},nearClip:{value:1},farClip:{value:1e3}},vertexShader:`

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

		}`},J=class extends V{constructor(e,n,r){super(),this.scene=e,this.camera=n;let i=r.focus===void 0?1:r.focus,a=r.aperture===void 0?.025:r.aperture,o=r.maxblur===void 0?1:r.maxblur;this._renderTargetDepth=new b(1,1,{minFilter:w,magFilter:w,type:_}),this._renderTargetDepth.texture.name=`BokehPass.depth`,this._materialDepth=new S,this._materialDepth.depthPacking=l,this._materialDepth.blending=0;let s=u.clone(q.uniforms);s.tDepth.value=this._renderTargetDepth.texture,s.focus.value=i,s.aspect.value=n.aspect,s.aperture.value=a,s.maxblur.value=o,s.nearClip.value=n.near,s.farClip.value=n.far,this.materialBokeh=new t({defines:Object.assign({},q.defines),uniforms:s,vertexShader:q.vertexShader,fragmentShader:q.fragmentShader}),this.uniforms=s,this._fsQuad=new H(this.materialBokeh),this._oldClearColor=new T}render(e,t,n){this.scene.overrideMaterial=this._materialDepth,e.getClearColor(this._oldClearColor);let r=e.getClearAlpha(),i=e.autoClear;e.autoClear=!1,e.setClearColor(0xffffff),e.setClearAlpha(1),e.setRenderTarget(this._renderTargetDepth),e.clear(),e.render(this.scene,this.camera),this.uniforms.tColor.value=n.texture,this.uniforms.nearClip.value=this.camera.near,this.uniforms.farClip.value=this.camera.far,this.renderToScreen?(e.setRenderTarget(null),this._fsQuad.render(e)):(e.setRenderTarget(t),e.clear(),this._fsQuad.render(e)),this.scene.overrideMaterial=null,e.setClearColor(this._oldClearColor),e.setClearAlpha(r),e.autoClear=i}setSize(e,t){this.materialBokeh.uniforms.aspect.value=e/t,this._renderTargetDepth.setSize(e,t)}dispose(){this._renderTargetDepth.dispose(),this._materialDepth.dispose(),this.materialBokeh.dispose(),this._fsQuad.dispose()}},Y={1:{boy:[.6,13.6],face:[0,6],cam:[2.2,1.9,18.6],look:[-.8,3.2,6]},2:{boy:[6,-57.5],face:[I.x,I.z],cam:[-2.5,2.4,-52.5],look:[22,8.5,-64]}};function te(e,t,n,r){let i=Y[r]??Y[1],[o,s]=i.boy;e.player.teleport(new j(o,1.2,s)),e.player.facing=Math.atan2(-(i.face[0]-o),-(i.face[1]-s)),e.camOverride={pos:[...i.cam],look:[...i.look]};let c=e.world.scene,l=new j(...i.cam),u=l.distanceTo(new j(o,1.4,s));if(n===11)t.setBloom(.34,.5,.85),t.setGrade({vignette:.52,grain:.035,contrast:.38,saturation:1.08,shadowTint:`#0b3341`,highTint:`#5c3305`}),c.fog=new B(`#1b2331`,.011),e.camOverride.fov=48,t.insertPass(new J(c,e.viewCamera,{focus:u,aperture:.0016,maxblur:.007})),X(e,l);else if(n===12)t.setBloom(.6,.85,.62),t.setGrade({vignette:.22,grain:0,contrast:.06,saturation:.92,shadowTint:`#2a1d58`,highTint:`#5c3a4c`}),c.fog=new B(`#2c2858`,.012),e.camOverride.fov=55,t.insertPass(new J(c,e.viewCamera,{focus:u,aperture:.0025,maxblur:.01})),ne(e,l);else if(n===13){t.setBloom(.55,.75,.7),t.setGrade({vignette:.58,grain:.085,contrast:.46,saturation:1.45,shadowTint:`#0c4021`,highTint:`#701030`,aberration:.0035}),c.fog=new B(`#0d1f17`,.009);let n=new j(...i.cam).sub(new j(...i.look)).normalize(),o=l.clone().addScaledVector(n,4.5),s=new j(-n.z,0,n.x).normalize();e.camOverride={pos:[o.x,o.y,o.z],look:[...i.look],fov:36,roll:.12},t.insertPass(new K(.55));let u=r===2?[[`#ff2a55`,[2,3.5,-55]],[`#2bff7a`,[12,3,-61]]]:[[`#2bff7a`,[-3,3.2,10]],[`#ff2a55`,[4,3.5,12]]];for(let[e,t]of u){let n=new a(e,16,14,2);n.position.set(...t),c.add(n)}let d=e.camOverride;e.tickers.push((e,t)=>{let n=Math.sin(t*.9)*.45;d.pos=[o.x+s.x*n,o.y+Math.sin(t*.6)*.25,o.z+s.z*n]})}}function X(e,n){let r=[],i=[];for(let e=0;e<2600;e++){let e=n.x+(Math.random()-.5)*34,t=n.z+(Math.random()-.5)*34;if(Math.hypot(e-n.x,t-n.z)<5)continue;let a=Math.random()*14;r.push(e,a,t,e+.01,a-.28,t),i.push(a,a)}let a=new k;a.setAttribute(`position`,new f(r,3)),a.setAttribute(`seed`,new f(i,1));let o=new t({uniforms:{uTime:{value:0}},vertexShader:`
      attribute float seed;
      uniform float uTime;
      void main() {
        vec3 p = position;
        // both ends of a streak fall together (wrapping each end alone drew 14 m lines)
        p.y = mod(seed - uTime * 11.0, 14.0) + (position.y - seed);
        gl_Position = projectionMatrix * modelViewMatrix * vec4(p, 1.0);
      }`,fragmentShader:`
      void main() { gl_FragColor = vec4(vec3(0.55, 0.62, 0.72) * 0.22, 1.0); }`,blending:2,transparent:!0,depthWrite:!1});e.world.scene.add(new v(a,o)),e.tickers.push((e,t)=>{o.uniforms.uTime.value=t})}function ne(e,n){let i=[],a=[];for(let e=0;e<700;e++){let e=n.x+(Math.random()-.5)*50,t=n.z+(Math.random()-.5)*50-12;Math.hypot(e-n.x,t-n.z)<6||(i.push(e,Math.random()*16,t),a.push(Math.random()))}let o=new k;o.setAttribute(`position`,new f(i,3)),o.setAttribute(`seed`,new f(a,1));let s=new t({uniforms:{uTime:{value:0}},vertexShader:`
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
      }`,blending:2,transparent:!0,depthWrite:!1});e.world.scene.add(new r(o,s)),e.tickers.push((e,t)=>{s.uniforms.uTime.value=t})}async function re(e,t,n,r){t===20?ce(e):t===21?await le(e,n):t===22&&await ue(e,n)}var ie=390/760;function Z(e,...t){for(let n of t)e.world.scene.add(n)}function ae(e){e.player.teleport(new j(0,1.2,13.4)),e.player.root.visible=!1}async function oe(e,t,n,r){let i=await t.gltf(n,4e4),a=W(i.scene,r.height,{minRoughness:.6,maxMetalness:.15,emissiveDamp:.3});a.rotation.y=r.yaw,a.traverse(e=>{e.isSkinnedMesh&&(e.frustumCulled=!1)});let o=new c;o.add(a);let[s,l]=r.at;o.position.set(s,r.y??0,l),o.rotation.y=Math.atan2(-(r.face[0]-s),-(r.face[1]-l));let u=new E(a),d=i.animations.find(e=>e.name.toLowerCase().includes(r.clip))??i.animations[0];return d&&(u.clipAction(d).play(),u.setTime(r.t)),Z(e,o),{root:o,bone:e=>a.getObjectByName(e)}}function se(e,t,n=.08,r=.25){e.world.scene.traverse(e=>{if(t.has(e))return;let i=e;if(i.isMesh){let e=Array.isArray(i.material)?i.material:[i.material];for(let t of e)t&&`emissiveIntensity`in t&&!t.userData.mockDimmed&&(t.emissiveIntensity*=n,t.userData.mockDimmed=!0)}let a=e;(a.isPointLight||e.isSpotLight)&&(a.intensity*=r)})}function ce(e){ae(e);let r=new j(I.x-.4,I.hub+I.r-1.2,I.z+2.6),i=new j(-4,14,50),o=new n(62,ie,.1,2e3);o.position.copy(r),o.lookAt(i),o.updateMatrixWorld(!0);let s=(e,t,n)=>new j(e,t,n).applyMatrix4(o.matrixWorld),l=Math.tan(M.degToRad(31)),u=l*ie,d=new A({color:2566963,metalness:.7,roughness:.35}),f=new A({color:3811868,metalness:.2,roughness:.6}),p=new c,m=(e,t,n,r,i,a)=>{let o=new O(new F(e,t,.05),a);o.position.set(n,r,i),p.add(o)};m(.016,l*2.4,-u*.99,0,-1,d),m(.016,l*2.4,u*.99,0,-1,d),m(u*2.4,.016,0,l*.985,-1,d),m(u*2.4,l*.3,0,+-l,-.95,f),m(u*2.4,.02,0,-l*.84,-1,d),p.position.copy(r),p.quaternion.copy(o.quaternion);let _=new c;se(e,new Set);let v=new y,b=e.world.scene.children.filter(e=>e!==p&&e!==_),x=[],S=7,C=()=>(S=S*16807%0x7fffffff)/0x7fffffff;for(let e=0;e<400&&x.length<20;e++){v.setFromCamera(new L(C()*1.7-.85,C()*1.1-.35),o);let e=v.intersectObjects(b,!0)[0];if(!e||!e.face||e.point.y<5||e.distance>170)continue;let t=e.face.normal.clone().transformDirection(e.object.matrixWorld);Math.abs(t.y)>.3||x.some(t=>t.p.distanceTo(e.point)<7)||x.push({p:e.point.clone(),n:t,d:e.distance})}x.sort((e,t)=>e.d-t.d);let w=x.find(e=>e.d>55&&e.d<130&&e.p.y>14)??x[0],E=x.filter(e=>e!==w&&e.d>40).slice(0,3);for(let e of x){let t=e===w||E.includes(e),n=new O(new g(t?2.6:1.1,t?1.8:.8),new R({color:t?new T(2.4,1.55,.75):new T(.75,.9,1.35)}));if(n.position.copy(e.p).addScaledVector(e.n,.12),n.lookAt(e.p.clone().add(e.n)),_.add(n),e===w){let t=new a(0xffb070,30,9,2);t.position.copy(e.p).addScaledVector(e.n,1.6),_.add(t)}}if(w){let e=s(u*.45,-l*.55,-1.2),n=w.p.clone().addScaledVector(w.n,.5),r=e.distanceTo(n),i=new h(.04,1.9,r,32,1,!0);i.translate(0,-r/2,0);let a=new O(i,new t({transparent:!0,depthWrite:!1,blending:2,side:2,uniforms:{uLen:{value:r}},vertexShader:`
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
          }`}));a.position.copy(e),a.quaternion.setFromUnitVectors(new j(0,-1,0),n.clone().sub(e).normalize()),_.add(a)}Z(e,p,_),e.camOverride={pos:r.toArray(),look:i.toArray()}}async function le(e,t){ae(e),se(e,new Set,.35,.3);let n=[-9.5,-64.2],r=new y(new j(n[0],6,n[1]),new j(0,-1,0)).intersectObjects(e.world.scene.children,!0)[0]?.point.y??0,i=(e,t,n,i)=>{let a=new O(new F(t-e,.04,.1),i);return a.position.set((e+t)/2,r+.03,n),a},o=new A({color:2760726,emissive:new T(1,.66,.3),emissiveIntensity:3.2}),s=new A({color:1777186,roughness:.25,metalness:.4}),l=new c;for(let e of[-67.6,-60.9]){l.add(i(n[0]-.3,26,e,o),i(-26,n[0]-.3,e,s));for(let t=-24;t<=24;t+=1.5)if(t>n[0]-.4&&Math.round((t+24)/1.5)%4==0&&t<16){let n=new a(0xffa860,5,5.5,2);n.position.set(t,r+.45,e+(e<-64?.6:-.6)),l.add(n)}}Z(e,l),await oe(e,t,`./a3/hero_boy.glb`,{height:1.72,yaw:Math.PI/2,clip:`walk`,t:.42,at:n,face:[-24,-64.6],y:r}),e.camOverride={pos:[-15.6,1.1,-63.1],look:[-3,1.6,-65.4]}}async function ue(t,n){ae(t),se(t,new Set,.5,.45);let r=[];t.world.scene.traverse(e=>{let t=e;if(t.isInstancedMesh&&t.count===36){let e=t.material;e.emissive&&e.emissive.getHex()!==0&&r.push(t)}});let i=r.map(e=>{let t=e.material.clone();t.emissive.setRGB(0,0,0),t.color.set(`#6b7380`),t.roughness=.25;let n=new s(e.geometry,t,36);return n.frustumCulled=!1,e.parent?.add(n),n}),a=[];t.world.scene.traverse(e=>{let t=e;t.isInstancedMesh&&t.count===144&&t.material.type===`MeshBasicMaterial`&&a.push(t)});let l=new T(.03,.028,.025),u=new x().makeScale(0,0,0),d=new x;t.tickers.push(()=>{r.forEach((e,t)=>{let n=i[t];n.position.copy(e.position),n.quaternion.copy(e.quaternion);for(let t=0;t<36;t++){e.getMatrixAt(t,d);let r=t<18;n.setMatrixAt(t,r?u:d),r||e.setMatrixAt(t,u)}n.instanceMatrix.needsUpdate=!0,e.instanceMatrix.needsUpdate=!0});for(let e of a){for(let t=0;t<e.count;t++)t%72>=36&&e.setColorAt(t,l);e.instanceColor&&(e.instanceColor.needsUpdate=!0)}});let f=new c;t.world.scene.traverse(t=>{let n=t;if(!n.isInstancedMesh||n.name!==`prop_utility`||f.children.length)return;let r=new x;n.getMatrixAt(0,r);let i=new j;r.decompose(new j,new e,i);let a=new O(n.geometry,n.material);a.scale.copy(i).multiplyScalar(1.25),f.add(a)});let p=new A({color:9080726,metalness:.85,roughness:.3}),m=new O(new h(.035,.035,.85,12),p);m.geometry.translate(0,.42,0),m.position.set(.42,.95,0),m.rotation.z=-.55;let g=new O(new o(.075,20,14),new A({color:0xc01818,roughness:.35}));g.position.set(0,.85,0),m.add(g);let _=new O(new o(.05,16,10),new A({color:1060880,emissive:new T(.2,1,.3),emissiveIntensity:2.5}));_.position.set(-.15,1.42,.2),f.add(m,_),f.position.set(15.2,0,-50.2),f.rotation.y=.7,Z(t,f),await oe(t,n,`./a3/hero_boy.glb`,{height:1.72,yaw:Math.PI/2,clip:`idle`,t:.6,at:[14.2,-49.3],face:[26,-63.5]}),t.camOverride={pos:[10.6,1,-43.6],look:[23.5,10.5,-62]}}async function de(e,t,n,r){await document.fonts.load(`700 96px "Noto Sans HK"`).catch(()=>void 0),t>=20?await re(e,t,n,r):t>=10?te(e,r,t,Number(new URLSearchParams(location.search).get(`shot`)??1)):t===1?he(e):t===2?await ge(e,n):t===3&&await _e(e,n)}function Q(e=`rgba(255,255,255,1)`,t=`rgba(255,255,255,0)`){let n=document.createElement(`canvas`);n.width=n.height=128;let r=n.getContext(`2d`),a=r.createRadialGradient(64,64,0,64,64,64);a.addColorStop(0,e),a.addColorStop(.25,e.replace(/[\d.]+\)$/,`0.55)`)),a.addColorStop(1,t),r.fillStyle=a,r.fillRect(0,0,128,128);let o=new C(n);return o.colorSpace=i,o}function fe(e,t,n,r){let i=document.createElement(`canvas`),a=i.getContext(`2d`),o=`700 ${t}px "Noto Sans HK"`;a.font=o;let s=Math.round(t*.45);i.width=Math.ceil(a.measureText(e).width)+s*2,i.height=Math.round(t*1.3)+s*2,a.font=o,a.textAlign=`center`,a.textBaseline=`middle`,a.shadowColor=r,a.shadowBlur=t*.4,a.fillStyle=n;for(let t=0;t<2;t++)a.fillText(e,i.width/2,i.height/2);return a.shadowBlur=0,a.fillText(e,i.width/2,i.height/2),i}function pe(e){let t=new C(e);return t.colorSpace=i,t.anisotropy=4,t}function $(e,...t){for(let n of t)e.world.scene.add(n)}function me(e,n,i,a){let o=new k;o.setAttribute(`position`,new f(e.flatMap(e=>[e.x,e.y,e.z]),3)),o.setAttribute(`seed`,new f(e.map(()=>Math.random()),1));let s=new t({uniforms:{uTime:{value:0},uColor:{value:n},uSize:{value:i},uRise:{value:a}},vertexShader:`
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
      }`,blending:2,transparent:!0,depthWrite:!1});return{points:new r(o,s),mat:s}}function he(n){let r=[[-34,-50],[-27,-55],[-18,-59],[-8,-60],[1,-57],[9,-56],[16,-59],[22,-60],[25,-57.5]].map(([e,t])=>new j(e,.06,t)),i=new P(r,!1,`centripetal`),o=i.getLength(),c=.6,l=o*c,u=Math.ceil(o/.2),d=[],p=[],m=[];for(let e=0;e<=u;e++){let t=e/u,n=i.getPointAt(t),r=i.getTangentAt(t),a=new j(-r.z,0,r.x).normalize().multiplyScalar(.75);d.push(n.x-a.x,n.y,n.z-a.z,n.x+a.x,n.y,n.z+a.z),p.push(t*o,-1,t*o,1),e<u&&m.push(e*2,e*2+1,e*2+2,e*2+1,e*2+3,e*2+2)}let h=new k;h.setAttribute(`position`,new f(d,3)),h.setAttribute(`uv`,new f(p,2)),h.setIndex(m);let _=new t({uniforms:{uTime:{value:0},uHead:{value:l}},vertexShader:`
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
      }`,blending:2,transparent:!0,depthWrite:!1}),v=new O(h,_);v.renderOrder=2;let y=.72,b=Math.floor(l/y),S=new s(new g(.2,.34).rotateX(-Math.PI/2),new R({map:Q(`rgba(255,214,150,1)`),color:new T(2.6,1.7,.7),blending:2,transparent:!0,depthWrite:!1}),b),C=new x;for(let t=0;t<b;t++){let n=t*y/o,r=i.getPointAt(n),a=i.getTangentAt(n),s=new j(-a.z,0,a.x).normalize().multiplyScalar(t%2?.17:-.17);C.compose(r.clone().add(s).setY(.08),new e().setFromAxisAngle(new j(0,1,0),Math.atan2(a.x,a.z)),new j(1,1,1)),S.setMatrixAt(t,C)}let w=[];for(let e=0;e<420;e++){let e=Math.random()*l/o,t=i.getPointAt(e);w.push(t.add(new j((Math.random()-.5)*1.6,.1,(Math.random()-.5)*1.6)))}let E=me(w,new T(1,.7,.3),.5,2.6),D=[];for(let e=0;e<6;e++){let t=i.getPointAt(c*(e+.5)/6),n=new a(0xffb060,26,13,2);n.position.set(t.x,1.2,t.z),D.push(n)}$(n,v,S,E.points,...D);let A=i.getPointAt(c),M=i.getTangentAt(c);n.player.teleport(new j(A.x,1.2,A.z)),n.player.facing=Math.atan2(-M.x,-M.z),n.camOverride={pos:[-41,17,-47],look:[12,1,-60]},n.tickers.push((e,t)=>{_.uniforms.uTime.value=t,E.mat.uniforms.uTime.value=t})}async function ge(n,r){let i=ee.r,o=7.68,l=new O(new m(i-1.95,i+1.95,360,1).rotateX(-Math.PI/2),new t({uniforms:{uTime:{value:0},uR:{value:i}},vertexShader:`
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
        }`}));l.position.y=o;let u=new O(new m(i+1.98,i+2.22,360,1).rotateX(-Math.PI/2),new t({uniforms:{uTime:{value:0}},vertexShader:`
        varying vec2 vP;
        void main() { vP = (modelMatrix * vec4(position, 1.0)).xz; gl_Position = projectionMatrix * modelViewMatrix * vec4(position, 1.0); }`,fragmentShader:`
        uniform float uTime;
        varying vec2 vP;
        void main() {
          float a = atan(vP.y, vP.x) / 6.28318;
          float on = step(0.45, fract(a * 90.0 - uTime * 1.6));
          gl_FragColor = vec4(vec3(1.0, 0.2, 0.75) * on * 2.4, 1.0);
        }`,blending:2,transparent:!0,depthWrite:!1}));u.position.y=7.699999999999999;let f=new R({color:new T(2.2,2.2,2.2),toneMapped:!1}),_=new s(new F(.22,1,.22).translate(0,.5,0),f,140),v=new T;for(let e=0;e<140;e++)_.setColorAt(e,v.setHSL(.78-.28*(.5+.5*Math.sin(e/140*Math.PI*4)),.95,.55));let y=16.45,b=new j(8.2,y,4.6),S=M.degToRad(28),C=new j(Math.cos(S)*i,o,Math.sin(S)*i),w=new A({color:0xd7dbe2,metalness:1,roughness:.22}),D=new c,k=new O(new h(1.1,1.3,1,40),w);k.position.copy(b).add(new j(0,.5,0));let N=b.clone().add(new j(0,2.6,0)),P=C.clone().add(new j(0,1.4,0)),I=(e,t,n)=>{let r=t.clone().sub(e),i=new O(new h(n,n,r.length(),20),w);return i.position.copy(e).addScaledVector(r,.5),i.quaternion.setFromUnitVectors(new j(0,1,0),r.normalize()),i},L=new O(new F(1.6,.5,.9),w);L.position.copy(P),L.lookAt(N);let z=new d(new p({map:Q(`rgba(140,240,255,1)`),color:new T(3,3,3),blending:2,depthWrite:!1}));z.position.copy(C).add(new j(0,.25,0)),z.scale.setScalar(4.5),D.add(k,I(b.clone().add(new j(0,1,0)),N,.32),I(N,P,.22),L,I(P,C,.06),z);let B=fe(`你一定搞唔掂`,220,`#ff4f86`,`rgba(170,40,255,0.95)`),V=pe(B),H=B.width/B.height,U=new c,W=.64,G=new O(new g(6*H*W,6),new R({map:V,transparent:!0,depthWrite:!1,blending:2,color:new T(2.2,2.2,2.2)})),K=G.geometry.getAttribute(`uv`);for(let e=0;e<K.count;e++)K.setX(e,K.getX(e)*W);G.position.x=-(6*H*.36)/2,U.add(G);for(let[e,t]of[[-.12,new T(0,1.6,2)],[.12,new T(2,0,1.4)]]){let n=G.clone();n.material=new R({map:V,transparent:!0,depthWrite:!1,blending:2,color:t,opacity:.45}),n.position.x+=e,U.add(n)}let q=[],J=6*H;for(let e=0;e<10;e++)for(let t=0;t<6;t++){let n=W+.36*e/10,r=W+.36*(e+1)/10,i=t/6,a=(t+1)/6,o=new g(J*(r-n),6*(a-i)),s=o.getAttribute(`uv`);for(let e=0;e<s.count;e++)s.setXY(e,n+s.getX(e)*(r-n),i+s.getY(e)*(a-i));let c=new O(o,G.material),l=-J/2+J*(n+r)*.5,u=-3+6*(i+a)*.5;c.position.set(l,u,0),c.userData.home=c.position.clone();let d=(n-W)/.36;q.push({mesh:c,dir:new j(.8+Math.random()*2.5,(Math.random()-.4)*2.2,(Math.random()-.5)*2).multiplyScalar(.5+d*1.6),spin:new j(Math.random()-.5,Math.random()-.5,Math.random()-.5).multiplyScalar(2.4)}),U.add(c)}let Y=new j(27,25,36);U.position.set(-2,23.5,2),U.lookAt(Y);let te=me(Array.from({length:260},()=>new j(4+Math.random()*10,20+Math.random()*7,2+(Math.random()-.5)*4)),new T(1,.35,.75),.45,3),X=[new a(0xb05cff,60,22,2),new a(3199231,40,18,2)];X[0].position.set(2,20.45,1),X[1].position.set(-6,19.45,-2),$(n,l,u,_,D,U,te.points,...X);try{let e=await r.gltf(`./a3/c_dj.glb`,35e3),t=new E(e.scene),i=e.animations.find(e=>/idle/i.test(e.name))??e.animations[0];i&&t.clipAction(i).play(),e.scene.position.set(1.5,16.5,1.5),e.scene.lookAt(Y.x,y,Y.z),e.scene.scale.setScalar(1.6),$(n,e.scene),n.tickers.push(e=>t.update(e))}catch(e){console.warn(`concept dj:`,e)}n.player.teleport(new j(-14,1.2,14)),n.camOverride={pos:[Y.x,Y.y,Y.z],look:[-1,11,-2]};let ne=l.material,re=u.material;n.tickers.push((t,n)=>{ne.uniforms.uTime.value=n,re.uniforms.uTime.value=n,te.mat.uniforms.uTime.value=n;let r=new x;for(let t=0;t<140;t++){let a=t/140*Math.PI*2,s=.4+3.6*Math.abs(Math.sin(n*2.6+t*.37))*(.45+.55*Math.abs(Math.sin(t*.11+n*.9)));r.compose(new j(Math.cos(a)*(i+2.6),o,Math.sin(a)*(i+2.6)),new e,new j(1,s,1)),_.setMatrixAt(t,r)}_.instanceMatrix.needsUpdate=!0;let a=.75+.25*Math.sin(n*.8);for(let e of q){let t=e.mesh.userData.home;e.mesh.position.copy(t).addScaledVector(e.dir,a),e.mesh.rotation.set(e.spin.x*a,e.spin.y*a,e.spin.z*a)}})}async function _e(e,t){let n=new j(I.x,I.hub+I.r-.6,I.z-2.4),r=new j(I.x-26,I.hub+6,I.z-90),i=new z;i.position.copy(n),i.lookAt(r),i.rotateY(Math.PI),i.updateMatrixWorld(!0);let s=(e,t,n)=>new j(e,t,n).applyMatrix4(i.matrixWorld),l=M.degToRad(62),u=Math.tan(l/2),f=u*.5131578947368421,m=new A({color:2566963,metalness:.7,roughness:.35}),h=new A({color:3811868,metalness:.2,roughness:.6,emissive:new T(.18,.1,.04)}),g=new c,_=(e,t,n,r,i,a)=>{let o=new O(new F(e,t,.05),a);o.position.set(n,r,i),g.add(o)};_(.07,u*2.4,-f*.93,0,-1,m),_(.07,u*2.4,f*.93,0,-1,m),_(f*2.4,.07,0,u*.9,-1,m),_(f*2.4,u*.5,0,-u*.98,-.95,h),_(f*2.4,.03,0,-u*.72,-1,m),g.position.copy(n),g.quaternion.copy(i.quaternion);let v=[`我應該快啲好返`,`人哋得，點解我唔得`,`一定係我唔夠好`,`我唔可以停`,`冇人會明`],y=[[-1.2,2,-10,1.05],[1.1,-.3,-12.5,1.3],[-1,-1.55,-7.5,.78],[1.7,3.6,-15.5,.95],[-2.4,4.9,-19,.85]],b=new N({color:854806,roughness:.12,metalness:.1,clearcoat:1,clearcoatRoughness:.08,transparent:!0,opacity:.88}),x=Q(`rgba(150,120,255,0.9)`),S=new c,C=[];v.forEach((e,t)=>{let[n,r,i,a]=y[t],l=new c;l.position.copy(s(n,r,i));let u=new O(new o(a,40,24),b),f=new d(new p({map:x,color:new T(.7,.55,1.4),blending:2,depthWrite:!1,opacity:.6}));f.scale.setScalar(a*2.9);let m=fe(e,96,`#efeaff`,`rgba(120,80,255,0.9)`),h=new d(new p({map:pe(m),depthWrite:!1,depthTest:!1})),g=a*2.4;h.scale.set(g,g*m.height/m.width,1),h.renderOrder=5,l.add(f,u,h),S.add(l),C.push({o:l,y:l.position.y,k:Math.random()*6})});let w=Q(`rgba(255,220,150,1)`),E=[],k=[];[[s(.4,-1.4,-8.5),s(6,10,-42)],[s(-.2,.7,-11),s(-5,14,-50)],[s(2.6,1.8,-13),s(11,16,-58)]].forEach(([e,t],n)=>{let r=e.clone().lerp(t,.5).add(new j(0,4,0)),i=new D(e,r,t);for(let e=0;e<70;e++)k.push(i.getPoint(e/70).add(new j((Math.random()-.5)*.4,(Math.random()-.5)*.4,(Math.random()-.5)*.4)));let a=new d(new p({map:w,color:new T(3,2.2,1.2),blending:2,depthWrite:!1}));a.position.copy(i.getPoint(.18+n*.12)),a.scale.setScalar(1.6),E.push(a);let o=new d(new p({map:w,color:new T(4,3,1.6),blending:2,depthWrite:!1}));o.position.copy(t),o.scale.setScalar(4.5),E.push(o)});let P=me(k,new T(1,.75,.4),.35,.6),L=[];for(let e=0;e<90;e++)L.push(s((Math.random()-.5)*140,25+Math.random()*60,-110-Math.random()*60));let R=me(L,new T(1,.85,.6),2.6,.2);$(e,g,S,...E,P.points,R.points);let B=new a(0xffa860,1.2,3,2);B.position.copy(s(0,.3,.4)),$(e,B);try{let n=await t.gltf(`./a3/c_beast.glb`,35e3);n.scene.traverse(e=>{e.name.startsWith(`bubble`)&&(e.visible=!1)}),n.scene.position.copy(s(f*.95,-1.55,-2.3)),n.scene.lookAt(s(f*.4,-1.55,6)),n.scene.scale.setScalar(.8),$(e,n.scene)}catch(e){console.warn(`concept beast:`,e)}e.camOverride={pos:[n.x,n.y,n.z],look:[r.x,r.y,r.z]},e.tickers.push((e,t)=>{P.mat.uniforms.uTime.value=t,R.mat.uniforms.uTime.value=t*.1;for(let e of C)e.o.position.y=e.y+Math.sin(t*.7+e.k)*.18})}export{de as installConcept};