import{An as e,Bt as t,Cr as n,Ct as r,Dn as i,En as a,Ir as o,Kt as s,Ln as c,On as l,Or as u,Qt as d,Rr as f,Rt as p,Ut as m,Wt as h,_n as g,_t as _,at as v,bn as y,ct as b,dn as x,fn as S,ft as C,hn as w,jn as T,jr as E,ln as D,mn as O,mt as k,ni as A,oi as j,qr as M,ri as N,sn as ee,t as P,un as F,ut as I,vr as L,wn as R,zr as z}from"./harbour-MRl1xLUc.js";import{n as B,t as V}from"./Pass-Bnn6mg3y.js";import{a as H}from"./renderer-CYptBtj_.js";import{n as U}from"./world-ClwJR476.js";import{z as te}from"./main-7SJ9vY-y.js";var W={name:`AfterimageShader`,uniforms:{damp:{value:.96},tOld:{value:null},tNew:{value:null}},vertexShader:`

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

		}`},G=class extends B{constructor(e=.96){super(),this.uniforms=M.clone(W.uniforms),this.damp=e,this.compFsMaterial=new E({uniforms:this.uniforms,vertexShader:W.vertexShader,fragmentShader:W.fragmentShader}),this.copyFsMaterial=new E({uniforms:M.clone(H.uniforms),vertexShader:H.vertexShader,fragmentShader:H.fragmentShader,blending:0,depthTest:!1,depthWrite:!1}),this._textureComp=new j(window.innerWidth,window.innerHeight,{magFilter:g,type:h,depthBuffer:!1}),this._textureOld=new j(window.innerWidth,window.innerHeight,{magFilter:g,type:h,depthBuffer:!1}),this._compFsQuad=new V(this.compFsMaterial),this._copyFsQuad=new V(this.copyFsMaterial)}get damp(){return this.uniforms.damp.value}set damp(e){this.uniforms.damp.value=e}render(e,t,n){this.uniforms.tOld.value=this._textureOld.texture,this.uniforms.tNew.value=n.texture,e.setRenderTarget(this._textureComp),this._compFsQuad.render(e),this._copyFsQuad.material.uniforms.tDiffuse.value=this._textureComp.texture,this.renderToScreen?(e.setRenderTarget(null),this._copyFsQuad.render(e)):(e.setRenderTarget(t),this.clear&&e.clear(),this._copyFsQuad.render(e));let r=this._textureOld;this._textureOld=this._textureComp,this._textureComp=r}setSize(e,t){this._textureComp.setSize(e,t),this._textureOld.setSize(e,t)}dispose(){this._textureComp.dispose(),this._textureOld.dispose(),this.compFsMaterial.dispose(),this.copyFsMaterial.dispose(),this._compFsQuad.dispose(),this._copyFsQuad.dispose()}},K={name:`BokehShader`,defines:{DEPTH_PACKING:1,PERSPECTIVE_CAMERA:1},uniforms:{tColor:{value:null},tDepth:{value:null},focus:{value:1},aspect:{value:1},aperture:{value:.025},maxblur:{value:.01},nearClip:{value:1},farClip:{value:1e3}},vertexShader:`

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

		}`},q=class extends B{constructor(e,t,n){super(),this.scene=e,this.camera=t;let r=n.focus===void 0?1:n.focus,i=n.aperture===void 0?.025:n.aperture,a=n.maxblur===void 0?1:n.maxblur;this._renderTargetDepth=new j(1,1,{minFilter:g,magFilter:g,type:h}),this._renderTargetDepth.texture.name=`BokehPass.depth`,this._materialDepth=new S,this._materialDepth.depthPacking=c,this._materialDepth.blending=0;let o=M.clone(K.uniforms);o.tDepth.value=this._renderTargetDepth.texture,o.focus.value=r,o.aspect.value=t.aspect,o.aperture.value=i,o.maxblur.value=a,o.nearClip.value=t.near,o.farClip.value=t.far,this.materialBokeh=new E({defines:Object.assign({},K.defines),uniforms:o,vertexShader:K.vertexShader,fragmentShader:K.fragmentShader}),this.uniforms=o,this._fsQuad=new V(this.materialBokeh),this._oldClearColor=new _}render(e,t,n){this.scene.overrideMaterial=this._materialDepth,e.getClearColor(this._oldClearColor);let r=e.getClearAlpha(),i=e.autoClear;e.autoClear=!1,e.setClearColor(0xffffff),e.setClearAlpha(1),e.setRenderTarget(this._renderTargetDepth),e.clear(),e.render(this.scene,this.camera),this.uniforms.tColor.value=n.texture,this.uniforms.nearClip.value=this.camera.near,this.uniforms.farClip.value=this.camera.far,this.renderToScreen?(e.setRenderTarget(null),this._fsQuad.render(e)):(e.setRenderTarget(t),e.clear(),this._fsQuad.render(e)),this.scene.overrideMaterial=null,e.setClearColor(this._oldClearColor),e.setClearAlpha(r),e.autoClear=i}setSize(e,t){this.materialBokeh.uniforms.aspect.value=e/t,this._renderTargetDepth.setSize(e,t)}dispose(){this._renderTargetDepth.dispose(),this._materialDepth.dispose(),this.materialBokeh.dispose(),this._fsQuad.dispose()}},J={1:{boy:[.6,13.6],face:[0,6],cam:[2.2,1.9,18.6],look:[-.8,3.2,6]},2:{boy:[6,-57.5],face:[P.x,P.z],cam:[-2.5,2.4,-52.5],look:[22,8.5,-64]}};function ne(e,n,r,a){let o=J[a]??J[1],[s,c]=o.boy;e.player.teleport(new N(s,1.2,c)),e.player.facing=Math.atan2(-(o.face[0]-s),-(o.face[1]-c)),e.camOverride={pos:[...o.cam],look:[...o.look]};let l=e.world.scene,u=new N(...o.cam),d=u.distanceTo(new N(s,1.4,c));if(r===11)n.setBloom(.34,.5,.85),n.setGrade({vignette:.52,grain:.035,contrast:.38,saturation:1.08,shadowTint:`#0b3341`,highTint:`#5c3305`}),l.fog=new t(`#1b2331`,.011),e.camOverride.fov=48,n.insertPass(new q(l,e.viewCamera,{focus:d,aperture:.0016,maxblur:.007})),Y(e,u);else if(r===12)n.setBloom(.6,.85,.62),n.setGrade({vignette:.22,grain:0,contrast:.06,saturation:.92,shadowTint:`#2a1d58`,highTint:`#5c3a4c`}),l.fog=new t(`#2c2858`,.012),e.camOverride.fov=55,n.insertPass(new q(l,e.viewCamera,{focus:d,aperture:.0025,maxblur:.01})),re(e,u);else if(r===13){n.setBloom(.55,.75,.7),n.setGrade({vignette:.58,grain:.085,contrast:.46,saturation:1.45,shadowTint:`#0c4021`,highTint:`#701030`,aberration:.0035}),l.fog=new t(`#0d1f17`,.009);let r=new N(...o.cam).sub(new N(...o.look)).normalize(),s=u.clone().addScaledVector(r,4.5),c=new N(-r.z,0,r.x).normalize();e.camOverride={pos:[s.x,s.y,s.z],look:[...o.look],fov:36,roll:.12},n.insertPass(new G(.55));let d=a===2?[[`#ff2a55`,[2,3.5,-55]],[`#2bff7a`,[12,3,-61]]]:[[`#2bff7a`,[-3,3.2,10]],[`#ff2a55`,[4,3.5,12]]];for(let[e,t]of d){let n=new i(e,16,14,2);n.position.set(...t),l.add(n)}let f=e.camOverride;e.tickers.push((e,t)=>{let n=Math.sin(t*.9)*.45;f.pos=[s.x+c.x*n,s.y+Math.sin(t*.6)*.25,s.z+c.z*n]})}}function Y(e,t){let n=[],r=[];for(let e=0;e<2600;e++){let e=t.x+(Math.random()-.5)*34,i=t.z+(Math.random()-.5)*34;if(Math.hypot(e-t.x,i-t.z)<5)continue;let a=Math.random()*14;n.push(e,a,i,e+.01,a-.28,i),r.push(a,a)}let i=new I;i.setAttribute(`position`,new p(n,3)),i.setAttribute(`seed`,new p(r,1));let a=new E({uniforms:{uTime:{value:0}},vertexShader:`
      attribute float seed;
      uniform float uTime;
      void main() {
        vec3 p = position;
        // both ends of a streak fall together (wrapping each end alone drew 14 m lines)
        p.y = mod(seed - uTime * 11.0, 14.0) + (position.y - seed);
        gl_Position = projectionMatrix * modelViewMatrix * vec4(p, 1.0);
      }`,fragmentShader:`
      void main() { gl_FragColor = vec4(vec3(0.55, 0.62, 0.72) * 0.22, 1.0); }`,blending:2,transparent:!0,depthWrite:!1});e.world.scene.add(new d(i,a)),e.tickers.push((e,t)=>{a.uniforms.uTime.value=t})}function re(e,t){let n=[],r=[];for(let e=0;e<700;e++){let e=t.x+(Math.random()-.5)*50,i=t.z+(Math.random()-.5)*50-12;Math.hypot(e-t.x,i-t.z)<6||(n.push(e,Math.random()*16,i),r.push(Math.random()))}let i=new I;i.setAttribute(`position`,new p(n,3)),i.setAttribute(`seed`,new p(r,1));let a=new E({uniforms:{uTime:{value:0}},vertexShader:`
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
      }`,blending:2,transparent:!0,depthWrite:!1});e.world.scene.add(new l(i,a)),e.tickers.push((e,t)=>{a.uniforms.uTime.value=t})}async function ie(e,t,n,r){t===20?le(e):t===21?await ue(e,n):t===22&&await de(e,n)}var ae=390/760;function X(e,...t){for(let n of t)e.world.scene.add(n)}function oe(e){e.player.teleport(new N(0,1.2,13.4)),e.player.root.visible=!1}async function se(e,t,n,r){let i=await t.gltf(n,4e4),a=U(i.scene,r.height,{minRoughness:.6,maxMetalness:.15,emissiveDamp:.3});a.rotation.y=r.yaw,a.traverse(e=>{e.isSkinnedMesh&&(e.frustumCulled=!1)});let o=new m;o.add(a);let[s,c]=r.at;o.position.set(s,r.y??0,c),o.rotation.y=Math.atan2(-(r.face[0]-s),-(r.face[1]-c));let l=new v(a),u=i.animations.find(e=>e.name.toLowerCase().includes(r.clip))??i.animations[0];return u&&(l.clipAction(u).play(),l.setTime(r.t)),X(e,o),{root:o,bone:e=>a.getObjectByName(e)}}function ce(e,t,n=.08,r=.25){e.world.scene.traverse(e=>{if(t.has(e))return;let i=e;if(i.isMesh){let e=Array.isArray(i.material)?i.material:[i.material];for(let t of e)t&&`emissiveIntensity`in t&&!t.userData.mockDimmed&&(t.emissiveIntensity*=n,t.userData.mockDimmed=!0)}let a=e;(a.isPointLight||e.isSpotLight)&&(a.intensity*=r)})}function le(e){oe(e);let t=new N(P.x-.4,P.hub+P.r-1.2,P.z+2.6),n=new N(-4,14,50),o=new R(62,ae,.1,2e3);o.position.copy(t),o.lookAt(n),o.updateMatrixWorld(!0);let s=(e,t,n)=>new N(e,t,n).applyMatrix4(o.matrixWorld),c=Math.tan(ee.degToRad(31)),l=c*ae,u=new w({color:2566963,metalness:.7,roughness:.35}),d=new w({color:3811868,metalness:.2,roughness:.6}),f=new m,p=(e,t,n,r,i,a)=>{let o=new F(new b(e,t,.05),a);o.position.set(n,r,i),f.add(o)};p(.016,c*2.4,-l*.99,0,-1,u),p(.016,c*2.4,l*.99,0,-1,u),p(l*2.4,.016,0,c*.985,-1,u),p(l*2.4,c*.3,0,+-c,-.95,d),p(l*2.4,.02,0,-c*.84,-1,u),f.position.copy(t),f.quaternion.copy(o.quaternion);let h=new m;ce(e,new Set);let g=new L,v=e.world.scene.children.filter(e=>e!==f&&e!==h),y=[],S=7,C=()=>(S=S*16807%0x7fffffff)/0x7fffffff;for(let e=0;e<400&&y.length<20;e++){g.setFromCamera(new A(C()*1.7-.85,C()*1.1-.35),o);let e=g.intersectObjects(v,!0)[0];if(!e||!e.face||e.point.y<5||e.distance>170)continue;let t=e.face.normal.clone().transformDirection(e.object.matrixWorld);Math.abs(t.y)>.3||y.some(t=>t.p.distanceTo(e.point)<7)||y.push({p:e.point.clone(),n:t,d:e.distance})}y.sort((e,t)=>e.d-t.d);let T=y.find(e=>e.d>55&&e.d<130&&e.p.y>14)??y[0],D=y.filter(e=>e!==T&&e.d>40).slice(0,3);for(let e of y){let t=e===T||D.includes(e),n=new F(new a(t?2.6:1.1,t?1.8:.8),new x({color:t?new _(2.4,1.55,.75):new _(.75,.9,1.35)}));if(n.position.copy(e.p).addScaledVector(e.n,.12),n.lookAt(e.p.clone().add(e.n)),h.add(n),e===T){let t=new i(0xffb070,30,9,2);t.position.copy(e.p).addScaledVector(e.n,1.6),h.add(t)}}if(T){let e=s(l*.45,-c*.55,-1.2),t=T.p.clone().addScaledVector(T.n,.5),n=e.distanceTo(t),i=new r(.04,1.9,n,32,1,!0);i.translate(0,-n/2,0);let a=new F(i,new E({transparent:!0,depthWrite:!1,blending:2,side:2,uniforms:{uLen:{value:n}},vertexShader:`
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
          }`}));a.position.copy(e),a.quaternion.setFromUnitVectors(new N(0,-1,0),t.clone().sub(e).normalize()),h.add(a)}X(e,f,h),e.camOverride={pos:t.toArray(),look:n.toArray()}}async function ue(e,t){oe(e),ce(e,new Set,.35,.3);let n=[-9.5,-64.2],r=new L(new N(n[0],6,n[1]),new N(0,-1,0)).intersectObjects(e.world.scene.children,!0)[0]?.point.y??0,a=(e,t,n,i)=>{let a=new F(new b(t-e,.04,.1),i);return a.position.set((e+t)/2,r+.03,n),a},o=new w({color:2760726,emissive:new _(1,.66,.3),emissiveIntensity:3.2}),s=new w({color:1777186,roughness:.25,metalness:.4}),c=new m;for(let e of[-67.6,-60.9]){c.add(a(n[0]-.3,26,e,o),a(-26,n[0]-.3,e,s));for(let t=-24;t<=24;t+=1.5)if(t>n[0]-.4&&Math.round((t+24)/1.5)%4==0&&t<16){let n=new i(0xffa860,5,5.5,2);n.position.set(t,r+.45,e+(e<-64?.6:-.6)),c.add(n)}}X(e,c),await se(e,t,`./a3/hero_boy.glb`,{height:1.72,yaw:Math.PI/2,clip:`walk`,t:.42,at:n,face:[-24,-64.6],y:r}),e.camOverride={pos:[-15.6,1.1,-63.1],look:[-3,1.6,-65.4]}}async function de(e,t){oe(e),ce(e,new Set,.5,.45);let n=[];e.world.scene.traverse(e=>{let t=e;if(t.isInstancedMesh&&t.count===36){let e=t.material;e.emissive&&e.emissive.getHex()!==0&&n.push(t)}});let i=n.map(e=>{let t=e.material.clone();t.emissive.setRGB(0,0,0),t.color.set(`#6b7380`),t.roughness=.25;let n=new s(e.geometry,t,36);return n.frustumCulled=!1,e.parent?.add(n),n}),a=[];e.world.scene.traverse(e=>{let t=e;t.isInstancedMesh&&t.count===144&&t.material.type===`MeshBasicMaterial`&&a.push(t)});let c=new _(.03,.028,.025),l=new D().makeScale(0,0,0),u=new D;e.tickers.push(()=>{n.forEach((e,t)=>{let n=i[t];n.position.copy(e.position),n.quaternion.copy(e.quaternion);for(let t=0;t<36;t++){e.getMatrixAt(t,u);let r=t<18;n.setMatrixAt(t,r?l:u),r||e.setMatrixAt(t,l)}n.instanceMatrix.needsUpdate=!0,e.instanceMatrix.needsUpdate=!0});for(let e of a){for(let t=0;t<e.count;t++)t%72>=36&&e.setColorAt(t,c);e.instanceColor&&(e.instanceColor.needsUpdate=!0)}});let d=new m;e.world.scene.traverse(e=>{let t=e;if(!t.isInstancedMesh||t.name!==`prop_utility`||d.children.length)return;let n=new D;t.getMatrixAt(0,n);let r=new N;n.decompose(new N,new T,r);let i=new F(t.geometry,t.material);i.scale.copy(r).multiplyScalar(1.25),d.add(i)});let f=new w({color:9080726,metalness:.85,roughness:.3}),p=new F(new r(.035,.035,.85,12),f);p.geometry.translate(0,.42,0),p.position.set(.42,.95,0),p.rotation.z=-.55;let h=new F(new o(.075,20,14),new w({color:0xc01818,roughness:.35}));h.position.set(0,.85,0),p.add(h);let g=new F(new o(.05,16,10),new w({color:1060880,emissive:new _(.2,1,.3),emissiveIntensity:2.5}));g.position.set(-.15,1.42,.2),d.add(p,g),d.position.set(15.2,0,-50.2),d.rotation.y=.7,X(e,d),await se(e,t,`./a3/hero_boy.glb`,{height:1.72,yaw:Math.PI/2,clip:`idle`,t:.6,at:[14.2,-49.3],face:[26,-63.5]}),e.camOverride={pos:[10.6,1,-43.6],look:[23.5,10.5,-62]}}async function fe(e,t,n,r){await document.fonts.load(`700 96px "Noto Sans HK"`).catch(()=>void 0),t>=20?await ie(e,t,n,r):t>=10?ne(e,r,t,Number(new URLSearchParams(location.search).get(`shot`)??1)):t===1?he(e):t===2?await ge(e,n):t===3&&await _e(e,n)}function Z(e=`rgba(255,255,255,1)`,t=`rgba(255,255,255,0)`){let n=document.createElement(`canvas`);n.width=n.height=128;let r=n.getContext(`2d`),i=r.createRadialGradient(64,64,0,64,64,64);i.addColorStop(0,e),i.addColorStop(.25,e.replace(/[\d.]+\)$/,`0.55)`)),i.addColorStop(1,t),r.fillStyle=i,r.fillRect(0,0,128,128);let a=new C(n);return a.colorSpace=u,a}function pe(e,t,n,r){let i=document.createElement(`canvas`),a=i.getContext(`2d`),o=`700 ${t}px "Noto Sans HK"`;a.font=o;let s=Math.round(t*.45);i.width=Math.ceil(a.measureText(e).width)+s*2,i.height=Math.round(t*1.3)+s*2,a.font=o,a.textAlign=`center`,a.textBaseline=`middle`,a.shadowColor=r,a.shadowBlur=t*.4,a.fillStyle=n;for(let t=0;t<2;t++)a.fillText(e,i.width/2,i.height/2);return a.shadowBlur=0,a.fillText(e,i.width/2,i.height/2),i}function me(e){let t=new C(e);return t.colorSpace=u,t.anisotropy=4,t}function Q(e,...t){for(let n of t)e.world.scene.add(n)}function $(e,t,n,r){let i=new I;i.setAttribute(`position`,new p(e.flatMap(e=>[e.x,e.y,e.z]),3)),i.setAttribute(`seed`,new p(e.map(()=>Math.random()),1));let a=new E({uniforms:{uTime:{value:0},uColor:{value:t},uSize:{value:n},uRise:{value:r}},vertexShader:`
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
      }`,blending:2,transparent:!0,depthWrite:!1});return{points:new l(i,a),mat:a}}function he(e){let t=[[-34,-50],[-27,-55],[-18,-59],[-8,-60],[1,-57],[9,-56],[16,-59],[22,-60],[25,-57.5]].map(([e,t])=>new N(e,.06,t)),n=new k(t,!1,`centripetal`),r=n.getLength(),o=.6,c=r*o,l=Math.ceil(r/.2),u=[],d=[],f=[];for(let e=0;e<=l;e++){let t=e/l,i=n.getPointAt(t),a=n.getTangentAt(t),o=new N(-a.z,0,a.x).normalize().multiplyScalar(.75);u.push(i.x-o.x,i.y,i.z-o.z,i.x+o.x,i.y,i.z+o.z),d.push(t*r,-1,t*r,1),e<l&&f.push(e*2,e*2+1,e*2+2,e*2+1,e*2+3,e*2+2)}let m=new I;m.setAttribute(`position`,new p(u,3)),m.setAttribute(`uv`,new p(d,2)),m.setIndex(f);let h=new E({uniforms:{uTime:{value:0},uHead:{value:c}},vertexShader:`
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
      }`,blending:2,transparent:!0,depthWrite:!1}),g=new F(m,h);g.renderOrder=2;let v=.72,y=Math.floor(c/v),b=new s(new a(.2,.34).rotateX(-Math.PI/2),new x({map:Z(`rgba(255,214,150,1)`),color:new _(2.6,1.7,.7),blending:2,transparent:!0,depthWrite:!1}),y),S=new D;for(let e=0;e<y;e++){let t=e*v/r,i=n.getPointAt(t),a=n.getTangentAt(t),o=new N(-a.z,0,a.x).normalize().multiplyScalar(e%2?.17:-.17);S.compose(i.clone().add(o).setY(.08),new T().setFromAxisAngle(new N(0,1,0),Math.atan2(a.x,a.z)),new N(1,1,1)),b.setMatrixAt(e,S)}let C=[];for(let e=0;e<420;e++){let e=Math.random()*c/r,t=n.getPointAt(e);C.push(t.add(new N((Math.random()-.5)*1.6,.1,(Math.random()-.5)*1.6)))}let w=$(C,new _(1,.7,.3),.5,2.6),O=[];for(let e=0;e<6;e++){let t=n.getPointAt(o*(e+.5)/6),r=new i(0xffb060,26,13,2);r.position.set(t.x,1.2,t.z),O.push(r)}Q(e,g,b,w.points,...O);let A=n.getPointAt(o),j=n.getTangentAt(o);e.player.teleport(new N(A.x,1.2,A.z)),e.player.facing=Math.atan2(-j.x,-j.z),e.camOverride={pos:[-41,17,-47],look:[12,1,-60]},e.tickers.push((e,t)=>{h.uniforms.uTime.value=t,w.mat.uniforms.uTime.value=t})}async function ge(e,t){let o=te.r,c=7.68,l=new F(new n(o-1.95,o+1.95,360,1).rotateX(-Math.PI/2),new E({uniforms:{uTime:{value:0},uR:{value:o}},vertexShader:`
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
        }`}));l.position.y=c;let u=new F(new n(o+1.98,o+2.22,360,1).rotateX(-Math.PI/2),new E({uniforms:{uTime:{value:0}},vertexShader:`
        varying vec2 vP;
        void main() { vP = (modelMatrix * vec4(position, 1.0)).xz; gl_Position = projectionMatrix * modelViewMatrix * vec4(position, 1.0); }`,fragmentShader:`
        uniform float uTime;
        varying vec2 vP;
        void main() {
          float a = atan(vP.y, vP.x) / 6.28318;
          float on = step(0.45, fract(a * 90.0 - uTime * 1.6));
          gl_FragColor = vec4(vec3(1.0, 0.2, 0.75) * on * 2.4, 1.0);
        }`,blending:2,transparent:!0,depthWrite:!1}));u.position.y=7.699999999999999;let d=new x({color:new _(2.2,2.2,2.2),toneMapped:!1}),p=new s(new b(.22,1,.22).translate(0,.5,0),d,140),h=new _;for(let e=0;e<140;e++)p.setColorAt(e,h.setHSL(.78-.28*(.5+.5*Math.sin(e/140*Math.PI*4)),.95,.55));let g=16.45,y=new N(8.2,g,4.6),S=ee.degToRad(28),C=new N(Math.cos(S)*o,c,Math.sin(S)*o),O=new w({color:0xd7dbe2,metalness:1,roughness:.22}),k=new m,A=new F(new r(1.1,1.3,1,40),O);A.position.copy(y).add(new N(0,.5,0));let j=y.clone().add(new N(0,2.6,0)),M=C.clone().add(new N(0,1.4,0)),P=(e,t,n)=>{let i=t.clone().sub(e),a=new F(new r(n,n,i.length(),20),O);return a.position.copy(e).addScaledVector(i,.5),a.quaternion.setFromUnitVectors(new N(0,1,0),i.normalize()),a},I=new F(new b(1.6,.5,.9),O);I.position.copy(M),I.lookAt(j);let L=new f(new z({map:Z(`rgba(140,240,255,1)`),color:new _(3,3,3),blending:2,depthWrite:!1}));L.position.copy(C).add(new N(0,.25,0)),L.scale.setScalar(4.5),k.add(A,P(y.clone().add(new N(0,1,0)),j,.32),P(j,M,.22),I,P(M,C,.06),L);let R=pe(`你一定搞唔掂`,220,`#ff4f86`,`rgba(170,40,255,0.95)`),B=me(R),V=R.width/R.height,H=new m,U=.64,W=new F(new a(6*V*U,6),new x({map:B,transparent:!0,depthWrite:!1,blending:2,color:new _(2.2,2.2,2.2)})),G=W.geometry.getAttribute(`uv`);for(let e=0;e<G.count;e++)G.setX(e,G.getX(e)*U);W.position.x=-(6*V*.36)/2,H.add(W);for(let[e,t]of[[-.12,new _(0,1.6,2)],[.12,new _(2,0,1.4)]]){let n=W.clone();n.material=new x({map:B,transparent:!0,depthWrite:!1,blending:2,color:t,opacity:.45}),n.position.x+=e,H.add(n)}let K=[],q=6*V;for(let e=0;e<10;e++)for(let t=0;t<6;t++){let n=U+.36*e/10,r=U+.36*(e+1)/10,i=t/6,o=(t+1)/6,s=new a(q*(r-n),6*(o-i)),c=s.getAttribute(`uv`);for(let e=0;e<c.count;e++)c.setXY(e,n+c.getX(e)*(r-n),i+c.getY(e)*(o-i));let l=new F(s,W.material),u=-q/2+q*(n+r)*.5,d=-3+6*(i+o)*.5;l.position.set(u,d,0),l.userData.home=l.position.clone();let f=(n-U)/.36;K.push({mesh:l,dir:new N(.8+Math.random()*2.5,(Math.random()-.4)*2.2,(Math.random()-.5)*2).multiplyScalar(.5+f*1.6),spin:new N(Math.random()-.5,Math.random()-.5,Math.random()-.5).multiplyScalar(2.4)}),H.add(l)}let J=new N(27,25,36);H.position.set(-2,23.5,2),H.lookAt(J);let ne=$(Array.from({length:260},()=>new N(4+Math.random()*10,20+Math.random()*7,2+(Math.random()-.5)*4)),new _(1,.35,.75),.45,3),Y=[new i(0xb05cff,60,22,2),new i(3199231,40,18,2)];Y[0].position.set(2,20.45,1),Y[1].position.set(-6,19.45,-2),Q(e,l,u,p,k,H,ne.points,...Y);try{let n=await t.gltf(`./a3/c_dj.glb`,35e3),r=new v(n.scene),i=n.animations.find(e=>/idle/i.test(e.name))??n.animations[0];i&&r.clipAction(i).play(),n.scene.position.set(1.5,16.5,1.5),n.scene.lookAt(J.x,g,J.z),n.scene.scale.setScalar(1.6),Q(e,n.scene),e.tickers.push(e=>r.update(e))}catch(e){console.warn(`concept dj:`,e)}e.player.teleport(new N(-14,1.2,14)),e.camOverride={pos:[J.x,J.y,J.z],look:[-1,11,-2]};let re=l.material,ie=u.material;e.tickers.push((e,t)=>{re.uniforms.uTime.value=t,ie.uniforms.uTime.value=t,ne.mat.uniforms.uTime.value=t;let n=new D;for(let e=0;e<140;e++){let r=e/140*Math.PI*2,i=.4+3.6*Math.abs(Math.sin(t*2.6+e*.37))*(.45+.55*Math.abs(Math.sin(e*.11+t*.9)));n.compose(new N(Math.cos(r)*(o+2.6),c,Math.sin(r)*(o+2.6)),new T,new N(1,i,1)),p.setMatrixAt(e,n)}p.instanceMatrix.needsUpdate=!0;let r=.75+.25*Math.sin(t*.8);for(let e of K){let t=e.mesh.userData.home;e.mesh.position.copy(t).addScaledVector(e.dir,r),e.mesh.rotation.set(e.spin.x*r,e.spin.y*r,e.spin.z*r)}})}async function _e(t,n){let r=new N(P.x,P.hub+P.r-.6,P.z-2.4),a=new N(P.x-26,P.hub+6,P.z-90),s=new y;s.position.copy(r),s.lookAt(a),s.rotateY(Math.PI),s.updateMatrixWorld(!0);let c=(e,t,n)=>new N(e,t,n).applyMatrix4(s.matrixWorld),l=ee.degToRad(62),u=Math.tan(l/2),d=u*.5131578947368421,p=new w({color:2566963,metalness:.7,roughness:.35}),h=new w({color:3811868,metalness:.2,roughness:.6,emissive:new _(.18,.1,.04)}),g=new m,v=(e,t,n,r,i,a)=>{let o=new F(new b(e,t,.05),a);o.position.set(n,r,i),g.add(o)};v(.07,u*2.4,-d*.93,0,-1,p),v(.07,u*2.4,d*.93,0,-1,p),v(d*2.4,.07,0,u*.9,-1,p),v(d*2.4,u*.5,0,-u*.98,-.95,h),v(d*2.4,.03,0,-u*.72,-1,p),g.position.copy(r),g.quaternion.copy(s.quaternion);let x=[`我應該快啲好返`,`人哋得，點解我唔得`,`一定係我唔夠好`,`我唔可以停`,`冇人會明`],S=[[-1.2,2,-10,1.05],[1.1,-.3,-12.5,1.3],[-1,-1.55,-7.5,.78],[1.7,3.6,-15.5,.95],[-2.4,4.9,-19,.85]],C=new O({color:854806,roughness:.12,metalness:.1,clearcoat:1,clearcoatRoughness:.08,transparent:!0,opacity:.88}),T=Z(`rgba(150,120,255,0.9)`),E=new m,D=[];x.forEach((e,t)=>{let[n,r,i,a]=S[t],s=new m;s.position.copy(c(n,r,i));let l=new F(new o(a,40,24),C),u=new f(new z({map:T,color:new _(.7,.55,1.4),blending:2,depthWrite:!1,opacity:.6}));u.scale.setScalar(a*2.9);let d=pe(e,96,`#efeaff`,`rgba(120,80,255,0.9)`),p=new f(new z({map:me(d),depthWrite:!1,depthTest:!1})),h=a*2.4;p.scale.set(h,h*d.height/d.width,1),p.renderOrder=5,s.add(u,l,p),E.add(s),D.push({o:s,y:s.position.y,k:Math.random()*6})});let k=Z(`rgba(255,220,150,1)`),A=[],j=[];[[c(.4,-1.4,-8.5),c(6,10,-42)],[c(-.2,.7,-11),c(-5,14,-50)],[c(2.6,1.8,-13),c(11,16,-58)]].forEach(([t,n],r)=>{let i=t.clone().lerp(n,.5).add(new N(0,4,0)),a=new e(t,i,n);for(let e=0;e<70;e++)j.push(a.getPoint(e/70).add(new N((Math.random()-.5)*.4,(Math.random()-.5)*.4,(Math.random()-.5)*.4)));let o=new f(new z({map:k,color:new _(3,2.2,1.2),blending:2,depthWrite:!1}));o.position.copy(a.getPoint(.18+r*.12)),o.scale.setScalar(1.6),A.push(o);let s=new f(new z({map:k,color:new _(4,3,1.6),blending:2,depthWrite:!1}));s.position.copy(n),s.scale.setScalar(4.5),A.push(s)});let M=$(j,new _(1,.75,.4),.35,.6),I=[];for(let e=0;e<90;e++)I.push(c((Math.random()-.5)*140,25+Math.random()*60,-110-Math.random()*60));let L=$(I,new _(1,.85,.6),2.6,.2);Q(t,g,E,...A,M.points,L.points);let R=new i(0xffa860,1.2,3,2);R.position.copy(c(0,.3,.4)),Q(t,R);try{let e=await n.gltf(`./a3/c_beast.glb`,35e3);e.scene.traverse(e=>{e.name.startsWith(`bubble`)&&(e.visible=!1)}),e.scene.position.copy(c(d*.95,-1.55,-2.3)),e.scene.lookAt(c(d*.4,-1.55,6)),e.scene.scale.setScalar(.8),Q(t,e.scene)}catch(e){console.warn(`concept beast:`,e)}t.camOverride={pos:[r.x,r.y,r.z],look:[a.x,a.y,a.z]},t.tickers.push((e,t)=>{M.mat.uniforms.uTime.value=t,L.mat.uniforms.uTime.value=t*.1;for(let e of D)e.o.position.y=e.y+Math.sin(t*.7+e.k)*.18})}export{fe as installConcept};