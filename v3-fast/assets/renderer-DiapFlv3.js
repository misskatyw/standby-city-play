import{n as e}from"./three.module-Bf0dUrV1.js";import{Ar as t,B as n,Dr as r,Er as i,Ft as a,Qn as o,V as s,Vn as c,_r as l,fr as u,pt as d,tr as f}from"./harbour-B6hcFqQj.js";import{n as p,t as m}from"./Pass-CZJetkjk.js";var h=Object.defineProperty,g=(e,t)=>{let n=Object.setPrototypeOf({},null);for(var r in e)h(n,r,{get:e[r],enumerable:!0});return t&1||h(n,Symbol.toStringTag,{value:`Module`}),t&2?n:Object.preventExtensions(n)},_={name:`CopyShader`,uniforms:{tDiffuse:{value:null},opacity:{value:1}},vertexShader:`

		varying vec2 vUv;

		void main() {

			vUv = uv;
			gl_Position = projectionMatrix * modelViewMatrix * vec4( position, 1.0 );

		}`,fragmentShader:`

		uniform float opacity;

		uniform sampler2D tDiffuse;

		varying vec2 vUv;

		void main() {

			vec4 texel = texture2D( tDiffuse, vUv );
			gl_FragColor = opacity * texel;


		}`},v=class extends p{constructor(e,t=`tDiffuse`){super(),this.textureID=t,this.uniforms=null,this.material=null,e instanceof f?(this.uniforms=e.uniforms,this.material=e):e&&(this.uniforms=l.clone(e.uniforms),this.material=new f({name:e.name===void 0?`unspecified`:e.name,defines:Object.assign({},e.defines),uniforms:this.uniforms,vertexShader:e.vertexShader,fragmentShader:e.fragmentShader})),this._fsQuad=new m(this.material)}render(e,t,n){this.uniforms[this.textureID]&&(this.uniforms[this.textureID].value=n.texture),this._fsQuad.material=this.material,this.renderToScreen?(e.setRenderTarget(null),this._fsQuad.render(e)):(e.setRenderTarget(t),this.clear&&e.clear(e.autoClearColor,e.autoClearDepth,e.autoClearStencil),this._fsQuad.render(e))}dispose(){this.material.dispose(),this._fsQuad.dispose()}},y=class extends p{constructor(e,t){super(),this.scene=e,this.camera=t,this.clear=!0,this.needsSwap=!1,this.inverse=!1}render(e,t,n){let r=e.getContext(),i=e.state;i.buffers.color.setMask(!1),i.buffers.depth.setMask(!1),i.buffers.color.setLocked(!0),i.buffers.depth.setLocked(!0);let a,o;this.inverse?(a=0,o=1):(a=1,o=0),i.buffers.stencil.setTest(!0),i.buffers.stencil.setOp(r.REPLACE,r.REPLACE,r.REPLACE),i.buffers.stencil.setFunc(r.ALWAYS,a,0xffffffff),i.buffers.stencil.setClear(o),i.buffers.stencil.setLocked(!0),e.setRenderTarget(n),this.clear&&e.clear(),e.render(this.scene,this.camera),e.setRenderTarget(t),this.clear&&e.clear(),e.render(this.scene,this.camera),i.buffers.color.setLocked(!1),i.buffers.depth.setLocked(!1),i.buffers.color.setMask(!0),i.buffers.depth.setMask(!0),i.buffers.stencil.setLocked(!1),i.buffers.stencil.setFunc(r.EQUAL,1,0xffffffff),i.buffers.stencil.setOp(r.KEEP,r.KEEP,r.KEEP),i.buffers.stencil.setLocked(!0)}},b=class extends p{constructor(){super(),this.needsSwap=!1}render(e){e.state.buffers.stencil.setLocked(!1),e.state.buffers.stencil.setTest(!1)}},x=class{constructor(e,n){if(this.renderer=e,this._pixelRatio=e.getPixelRatio(),n===void 0){let r=e.getSize(new i);this._width=r.width,this._height=r.height,n=new t(this._width*this._pixelRatio,this._height*this._pixelRatio,{type:d}),n.texture.name=`EffectComposer.rt1`}else this._width=n.width,this._height=n.height;this.renderTarget1=n,this.renderTarget2=n.clone(),this.renderTarget2.texture.name=`EffectComposer.rt2`,this.writeBuffer=this.renderTarget1,this.readBuffer=this.renderTarget2,this.renderToScreen=!0,this.passes=[],this.copyPass=new v(_),this.copyPass.material.blending=0,this.timer=new u}swapBuffers(){let e=this.readBuffer;this.readBuffer=this.writeBuffer,this.writeBuffer=e}addPass(e){this.passes.push(e),e.setSize(this._width*this._pixelRatio,this._height*this._pixelRatio)}insertPass(e,t){this.passes.splice(t,0,e),e.setSize(this._width*this._pixelRatio,this._height*this._pixelRatio)}removePass(e){let t=this.passes.indexOf(e);t!==-1&&this.passes.splice(t,1)}isLastEnabledPass(e){for(let t=e+1;t<this.passes.length;t++)if(this.passes[t].enabled)return!1;return!0}render(e){this.timer.update(),e===void 0&&(e=this.timer.getDelta());let t=this.renderer.getRenderTarget(),n=!1;for(let t=0,r=this.passes.length;t<r;t++){let r=this.passes[t];if(r.enabled!==!1){if(r.renderToScreen=this.renderToScreen&&this.isLastEnabledPass(t),r.render(this.renderer,this.writeBuffer,this.readBuffer,e,n),r.needsSwap){if(n){let t=this.renderer.getContext(),n=this.renderer.state.buffers.stencil;n.setFunc(t.NOTEQUAL,1,0xffffffff),this.copyPass.render(this.renderer,this.writeBuffer,this.readBuffer,e),n.setFunc(t.EQUAL,1,0xffffffff)}this.swapBuffers()}y!==void 0&&(r instanceof y?n=!0:r instanceof b&&(n=!1))}}this.renderer.setRenderTarget(t)}reset(e){if(e===void 0){let t=this.renderer.getSize(new i);this._pixelRatio=this.renderer.getPixelRatio(),this._width=t.width,this._height=t.height,e=this.renderTarget1.clone(),e.setSize(this._width*this._pixelRatio,this._height*this._pixelRatio)}this.renderTarget1.dispose(),this.renderTarget2.dispose(),this.renderTarget1=e,this.renderTarget2=e.clone(),this.writeBuffer=this.renderTarget1,this.readBuffer=this.renderTarget2}setSize(e,t){this._width=e,this._height=t;let n=this._width*this._pixelRatio,r=this._height*this._pixelRatio;this.renderTarget1.setSize(n,r),this.renderTarget2.setSize(n,r);for(let e=0;e<this.passes.length;e++)this.passes[e].setSize(n,r)}setPixelRatio(e){this._pixelRatio=e,this.setSize(this._width,this._height)}dispose(){this.renderTarget1.dispose(),this.renderTarget2.dispose(),this.copyPass.dispose()}},S=class extends p{constructor(e,t,r=null,i=null,a=null){super(),this.scene=e,this.camera=t,this.overrideMaterial=r,this.clearColor=i,this.clearAlpha=a,this.clear=!0,this.clearDepth=!1,this.needsSwap=!1,this.isRenderPass=!0,this._oldClearColor=new n}render(e,t,n){let r=e.autoClear;e.autoClear=!1;let i,a;this.overrideMaterial!==null&&(a=this.scene.overrideMaterial,this.scene.overrideMaterial=this.overrideMaterial),this.clearColor!==null&&(e.getClearColor(this._oldClearColor),e.setClearColor(this.clearColor,e.getClearAlpha())),this.clearAlpha!==null&&(i=e.getClearAlpha(),e.setClearAlpha(this.clearAlpha)),this.clearDepth==1&&e.clearDepth(),e.setRenderTarget(this.renderToScreen?null:n),this.clear===!0&&e.clear(e.autoClearColor,e.autoClearDepth,e.autoClearStencil),e.render(this.scene,this.camera),this.clearColor!==null&&e.setClearColor(this._oldClearColor),this.clearAlpha!==null&&e.setClearAlpha(i),this.overrideMaterial!==null&&(this.scene.overrideMaterial=a),e.autoClear=r}},C={name:`LuminosityHighPassShader`,uniforms:{tDiffuse:{value:null},luminosityThreshold:{value:1},smoothWidth:{value:1},defaultColor:{value:new n(0)},defaultOpacity:{value:0}},vertexShader:`

		varying vec2 vUv;

		void main() {

			vUv = uv;

			gl_Position = projectionMatrix * modelViewMatrix * vec4( position, 1.0 );

		}`,fragmentShader:`

		uniform sampler2D tDiffuse;
		uniform vec3 defaultColor;
		uniform float defaultOpacity;
		uniform float luminosityThreshold;
		uniform float smoothWidth;

		varying vec2 vUv;

		void main() {

			vec4 texel = texture2D( tDiffuse, vUv );

			float v = luminance( texel.xyz );

			vec4 outputColor = vec4( defaultColor.rgb, defaultOpacity );

			float alpha = smoothstep( luminosityThreshold, luminosityThreshold + smoothWidth, v );

			gl_FragColor = mix( outputColor, texel, alpha );

		}`},w=class e extends p{constructor(e,o=1,s,c){super(),this.strength=o,this.radius=s,this.threshold=c,this.resolution=e===void 0?new i(256,256):new i(e.x,e.y),this.clearColor=new n(0,0,0),this.needsSwap=!1,this.renderTargetsHorizontal=[],this.renderTargetsVertical=[],this.nMips=5;let u=Math.round(this.resolution.x/2),p=Math.round(this.resolution.y/2);this.renderTargetBright=new t(u,p,{type:d,depthBuffer:!1}),this.renderTargetBright.texture.name=`UnrealBloomPass.bright`,this.renderTargetBright.texture.generateMipmaps=!1;for(let e=0;e<this.nMips;e++){let n=new t(u,p,{type:d,depthBuffer:!1});n.texture.name=`UnrealBloomPass.h`+e,n.texture.generateMipmaps=!1,this.renderTargetsHorizontal.push(n);let r=new t(u,p,{type:d,depthBuffer:!1});r.texture.name=`UnrealBloomPass.v`+e,r.texture.generateMipmaps=!1,this.renderTargetsVertical.push(r),u=Math.round(u/2),p=Math.round(p/2)}let h=C;this.highPassUniforms=l.clone(h.uniforms),this.highPassUniforms.luminosityThreshold.value=c,this.highPassUniforms.smoothWidth.value=.01,this.materialHighPassFilter=new f({uniforms:this.highPassUniforms,vertexShader:h.vertexShader,fragmentShader:h.fragmentShader}),this.separableBlurMaterials=[];let g=[6,10,14,18,22];u=Math.round(this.resolution.x/2),p=Math.round(this.resolution.y/2);for(let e=0;e<this.nMips;e++)this.separableBlurMaterials.push(this._getSeparableBlurMaterial(g[e])),this.separableBlurMaterials[e].uniforms.invSize.value=new i(1/u,1/p),u=Math.round(u/2),p=Math.round(p/2);this.compositeMaterial=this._getCompositeMaterial(this.nMips),this.compositeMaterial.uniforms.blurTexture1.value=this.renderTargetsVertical[0].texture,this.compositeMaterial.uniforms.blurTexture2.value=this.renderTargetsVertical[1].texture,this.compositeMaterial.uniforms.blurTexture3.value=this.renderTargetsVertical[2].texture,this.compositeMaterial.uniforms.blurTexture4.value=this.renderTargetsVertical[3].texture,this.compositeMaterial.uniforms.blurTexture5.value=this.renderTargetsVertical[4].texture,this.compositeMaterial.uniforms.bloomStrength.value=o,this.compositeMaterial.uniforms.bloomRadius.value=.1;let v=[1,.8,.6,.4,.2];this.compositeMaterial.uniforms.bloomFactors.value=v,this.bloomTintColors=[new r(1,1,1),new r(1,1,1),new r(1,1,1),new r(1,1,1),new r(1,1,1)],this.compositeMaterial.uniforms.bloomTintColors.value=this.bloomTintColors,this.copyUniforms=l.clone(_.uniforms),this.blendMaterial=new f({uniforms:this.copyUniforms,vertexShader:_.vertexShader,fragmentShader:_.fragmentShader,premultipliedAlpha:!0,blending:2,depthTest:!1,depthWrite:!1,transparent:!0}),this._oldClearColor=new n,this._oldClearAlpha=1,this._basic=new a,this._fsQuad=new m(null)}dispose(){for(let e=0;e<this.renderTargetsHorizontal.length;e++)this.renderTargetsHorizontal[e].dispose();for(let e=0;e<this.renderTargetsVertical.length;e++)this.renderTargetsVertical[e].dispose();this.renderTargetBright.dispose();for(let e=0;e<this.separableBlurMaterials.length;e++)this.separableBlurMaterials[e].dispose();this.compositeMaterial.dispose(),this.blendMaterial.dispose(),this._basic.dispose(),this._fsQuad.dispose()}setSize(e,t){let n=Math.round(e/2),r=Math.round(t/2);this.renderTargetBright.setSize(n,r);for(let e=0;e<this.nMips;e++)this.renderTargetsHorizontal[e].setSize(n,r),this.renderTargetsVertical[e].setSize(n,r),this.separableBlurMaterials[e].uniforms.invSize.value=new i(1/n,1/r),n=Math.round(n/2),r=Math.round(r/2)}render(t,n,r,i,a){t.getClearColor(this._oldClearColor),this._oldClearAlpha=t.getClearAlpha();let o=t.autoClear;t.autoClear=!1,t.setClearColor(this.clearColor,0),a&&t.state.buffers.stencil.setTest(!1),this.renderToScreen&&(this._fsQuad.material=this._basic,this._basic.map=r.texture,t.setRenderTarget(null),t.clear(),this._fsQuad.render(t)),this.highPassUniforms.tDiffuse.value=r.texture,this.highPassUniforms.luminosityThreshold.value=this.threshold,this._fsQuad.material=this.materialHighPassFilter,t.setRenderTarget(this.renderTargetBright),t.clear(),this._fsQuad.render(t);let s=this.renderTargetBright;for(let n=0;n<this.nMips;n++)this._fsQuad.material=this.separableBlurMaterials[n],this.separableBlurMaterials[n].uniforms.colorTexture.value=s.texture,this.separableBlurMaterials[n].uniforms.direction.value=e.BlurDirectionX,t.setRenderTarget(this.renderTargetsHorizontal[n]),t.clear(),this._fsQuad.render(t),this.separableBlurMaterials[n].uniforms.colorTexture.value=this.renderTargetsHorizontal[n].texture,this.separableBlurMaterials[n].uniforms.direction.value=e.BlurDirectionY,t.setRenderTarget(this.renderTargetsVertical[n]),t.clear(),this._fsQuad.render(t),s=this.renderTargetsVertical[n];this._fsQuad.material=this.compositeMaterial,this.compositeMaterial.uniforms.bloomStrength.value=this.strength,this.compositeMaterial.uniforms.bloomRadius.value=this.radius,this.compositeMaterial.uniforms.bloomTintColors.value=this.bloomTintColors,t.setRenderTarget(this.renderTargetsHorizontal[0]),t.clear(),this._fsQuad.render(t),this._fsQuad.material=this.blendMaterial,this.copyUniforms.tDiffuse.value=this.renderTargetsHorizontal[0].texture,a&&t.state.buffers.stencil.setTest(!0),this.renderToScreen?(t.setRenderTarget(null),this._fsQuad.render(t)):(t.setRenderTarget(r),this._fsQuad.render(t)),t.setClearColor(this._oldClearColor,this._oldClearAlpha),t.autoClear=o}_getSeparableBlurMaterial(e){let t=[],n=e/3;for(let r=0;r<e;r++)t.push(.39894*Math.exp(-.5*r*r/(n*n))/n);let r=[],a=[];for(let n=1;n<e;n+=2){let i=t[n],o=n+1<e?t[n+1]:0,s=i+o;r.push((n*i+(n+1)*o)/s),a.push(s)}return new f({defines:{KERNEL_PAIRS:r.length},uniforms:{colorTexture:{value:null},invSize:{value:new i(.5,.5)},direction:{value:new i(.5,.5)},centerWeight:{value:t[0]},gaussianOffsets:{value:r},gaussianWeights:{value:a}},vertexShader:`

				varying vec2 vUv;

				void main() {

					vUv = uv;
					gl_Position = projectionMatrix * modelViewMatrix * vec4( position, 1.0 );

				}`,fragmentShader:`

				#include <common>

				varying vec2 vUv;

				uniform sampler2D colorTexture;
				uniform vec2 invSize;
				uniform vec2 direction;
				uniform float centerWeight;
				uniform float gaussianOffsets[KERNEL_PAIRS];
				uniform float gaussianWeights[KERNEL_PAIRS];

				void main() {

					vec3 diffuseSum = texture2D( colorTexture, vUv ).rgb * centerWeight;

					for ( int i = 0; i < KERNEL_PAIRS; i ++ ) {

						vec2 uvOffset = direction * invSize * gaussianOffsets[ i ];
						vec3 sample1 = texture2D( colorTexture, vUv + uvOffset ).rgb;
						vec3 sample2 = texture2D( colorTexture, vUv - uvOffset ).rgb;
						diffuseSum += ( sample1 + sample2 ) * gaussianWeights[ i ];

					}

					gl_FragColor = vec4( diffuseSum, 1.0 );

				}`})}_getCompositeMaterial(e){return new f({defines:{NUM_MIPS:e},uniforms:{blurTexture1:{value:null},blurTexture2:{value:null},blurTexture3:{value:null},blurTexture4:{value:null},blurTexture5:{value:null},bloomStrength:{value:1},bloomFactors:{value:null},bloomTintColors:{value:null},bloomRadius:{value:0}},vertexShader:`

				varying vec2 vUv;

				void main() {

					vUv = uv;
					gl_Position = projectionMatrix * modelViewMatrix * vec4( position, 1.0 );

				}`,fragmentShader:`

				varying vec2 vUv;

				uniform sampler2D blurTexture1;
				uniform sampler2D blurTexture2;
				uniform sampler2D blurTexture3;
				uniform sampler2D blurTexture4;
				uniform sampler2D blurTexture5;
				uniform float bloomStrength;
				uniform float bloomRadius;
				uniform float bloomFactors[NUM_MIPS];
				uniform vec3 bloomTintColors[NUM_MIPS];

				float lerpBloomFactor( const in float factor ) {

					float mirrorFactor = 1.2 - factor;
					return mix( factor, mirrorFactor, bloomRadius );

				}

				void main() {

					// 3.0 for backwards compatibility with previous alpha-based intensity
					vec3 bloom = 3.0 * bloomStrength * (
						lerpBloomFactor( bloomFactors[ 0 ] ) * bloomTintColors[ 0 ] * texture2D( blurTexture1, vUv ).rgb +
						lerpBloomFactor( bloomFactors[ 1 ] ) * bloomTintColors[ 1 ] * texture2D( blurTexture2, vUv ).rgb +
						lerpBloomFactor( bloomFactors[ 2 ] ) * bloomTintColors[ 2 ] * texture2D( blurTexture3, vUv ).rgb +
						lerpBloomFactor( bloomFactors[ 3 ] ) * bloomTintColors[ 3 ] * texture2D( blurTexture4, vUv ).rgb +
						lerpBloomFactor( bloomFactors[ 4 ] ) * bloomTintColors[ 4 ] * texture2D( blurTexture5, vUv ).rgb
					);

					float bloomAlpha = max( bloom.r, max( bloom.g, bloom.b ) );
					gl_FragColor = vec4( bloom, bloomAlpha );

				}`})}};w.BlurDirectionX=new i(1,0),w.BlurDirectionY=new i(0,1);var T={name:`OutputShader`,uniforms:{tDiffuse:{value:null},toneMappingExposure:{value:1}},vertexShader:`
		precision highp float;

		uniform mat4 modelViewMatrix;
		uniform mat4 projectionMatrix;

		attribute vec3 position;
		attribute vec2 uv;

		varying vec2 vUv;

		void main() {

			vUv = uv;
			gl_Position = projectionMatrix * modelViewMatrix * vec4( position, 1.0 );

		}`,fragmentShader:`

		precision highp float;

		uniform sampler2D tDiffuse;

		#include <tonemapping_pars_fragment>
		#include <colorspace_pars_fragment>

		varying vec2 vUv;

		void main() {

			gl_FragColor = texture2D( tDiffuse, vUv );

			// tone mapping

			#ifdef LINEAR_TONE_MAPPING

				gl_FragColor.rgb = LinearToneMapping( gl_FragColor.rgb );

			#elif defined( REINHARD_TONE_MAPPING )

				gl_FragColor.rgb = ReinhardToneMapping( gl_FragColor.rgb );

			#elif defined( CINEON_TONE_MAPPING )

				gl_FragColor.rgb = CineonToneMapping( gl_FragColor.rgb );

			#elif defined( ACES_FILMIC_TONE_MAPPING )

				gl_FragColor.rgb = ACESFilmicToneMapping( gl_FragColor.rgb );

			#elif defined( AGX_TONE_MAPPING )

				gl_FragColor.rgb = AgXToneMapping( gl_FragColor.rgb );

			#elif defined( NEUTRAL_TONE_MAPPING )

				gl_FragColor.rgb = NeutralToneMapping( gl_FragColor.rgb );

			#elif defined( CUSTOM_TONE_MAPPING )

				gl_FragColor.rgb = CustomToneMapping( gl_FragColor.rgb );

			#endif

			// color space

			#ifdef SRGB_TRANSFER

				gl_FragColor = sRGBTransferOETF( gl_FragColor );

			#endif

		}`},E=class extends p{constructor(){super(),this.isOutputPass=!0,this.uniforms=l.clone(T.uniforms),this.material=new c({name:T.name,uniforms:this.uniforms,vertexShader:T.vertexShader,fragmentShader:T.fragmentShader}),this._fsQuad=new m(this.material),this._outputColorSpace=null,this._toneMapping=null}render(e,t,n){this.uniforms.tDiffuse.value=n.texture,this.uniforms.toneMappingExposure.value=e.toneMappingExposure,(this._outputColorSpace!==e.outputColorSpace||this._toneMapping!==e.toneMapping)&&(this._outputColorSpace=e.outputColorSpace,this._toneMapping=e.toneMapping,this.material.defines={},s.getTransfer(this._outputColorSpace)===`srgb`&&(this.material.defines.SRGB_TRANSFER=``),this._toneMapping===1?this.material.defines.LINEAR_TONE_MAPPING=``:this._toneMapping===2?this.material.defines.REINHARD_TONE_MAPPING=``:this._toneMapping===3?this.material.defines.CINEON_TONE_MAPPING=``:this._toneMapping===4?this.material.defines.ACES_FILMIC_TONE_MAPPING=``:this._toneMapping===6?this.material.defines.AGX_TONE_MAPPING=``:this._toneMapping===7?this.material.defines.NEUTRAL_TONE_MAPPING=``:this._toneMapping===5&&(this.material.defines.CUSTOM_TONE_MAPPING=``),this.material.needsUpdate=!0),this.renderToScreen===!0?(e.setRenderTarget(null),this._fsQuad.render(e)):(e.setRenderTarget(t),this.clear&&e.clear(e.autoClearColor,e.autoClearDepth,e.autoClearStencil),this._fsQuad.render(e))}dispose(){this.material.dispose(),this._fsQuad.dispose()}},D={vignette:.34,grain:.028,contrast:.22,saturation:1.06,shadowTint:`#0f3a4a`,highTint:`#4a2a08`,aberration:0},O=`
uniform float uTime;
uniform vec2 uRes;
uniform float uVignette;
uniform float uGrain;
uniform float uContrast;
uniform float uSat;
uniform vec3 uShadowTint;
uniform vec3 uHighTint;
uniform float uCA;
float gradeHash(vec2 p) { return fract(sin(dot(p, vec2(12.9898, 78.233))) * 43758.5453); }
`,k=`
  {
    vec3 c = clamp(gl_FragColor.rgb, 0.0, 1.0);
    float l = dot(c, vec3(0.2126, 0.7152, 0.0722));
    c += uShadowTint * (1.0 - smoothstep(0.0, 0.42, l)) * 0.22;
    c += uHighTint * smoothstep(0.38, 1.0, l) * 0.22;
    c = mix(c, c * c * (3.0 - 2.0 * c), uContrast);
    float l2 = dot(c, vec3(0.2126, 0.7152, 0.0722));
    c = mix(vec3(l2), c, uSat);
    vec2 q = vUv - 0.5;
    q.x *= uRes.x / max(uRes.y, 1.0);
    float r = length(q * vec2(0.82, 1.0));
    c *= 1.0 - uVignette * smoothstep(0.32, 0.92, r);
    float n = gradeHash(floor(vUv * uRes) + fract(uTime * 7.31) * 113.0) - 0.5;
    c += n * uGrain * (1.0 - 0.6 * l2);
    gl_FragColor.rgb = clamp(c, 0.0, 1.0);
  }
`,A=`
  if (uCA > 0.0) {
    vec2 d = (vUv - 0.5) * uCA;
    vec4 base = texture2D( tDiffuse, vUv );
    gl_FragColor = vec4( texture2D( tDiffuse, vUv + d ).r, base.g, texture2D( tDiffuse, vUv - d ).b, base.a );
  } else {
    gl_FragColor = texture2D( tDiffuse, vUv );
  }
`;function j(){let e=T.fragmentShader;e=e.replace(`varying vec2 vUv;`,`varying vec2 vUv;\n${O}`),e=e.replace(`gl_FragColor = texture2D( tDiffuse, vUv );`,A);let t=e.lastIndexOf(`}`);return`${e.slice(0,t)}${k}\n}`}var M=class extends E{startedAt=performance.now();constructor(e=D){super();let t=this.uniforms;t.uTime={value:0},t.uRes={value:new i(1,1)},t.uVignette={value:0},t.uGrain={value:0},t.uContrast={value:0},t.uSat={value:1},t.uShadowTint={value:new n},t.uHighTint={value:new n},t.uCA={value:0};let r=this.material;r.fragmentShader=j(),r.needsUpdate=!0,this.set(e)}set(e){let t=this.uniforms;t.uVignette.value=e.vignette,t.uGrain.value=e.grain,t.uContrast.value=e.contrast,t.uSat.value=e.saturation,t.uShadowTint.value.set(e.shadowTint),t.uHighTint.value.set(e.highTint),t.uCA.value=e.aberration}render(e,t,n,r,i){let a=this.uniforms;a.uTime.value=(performance.now()-this.startedAt)/1e3,a.uRes.value.set(n.width,n.height),super.render(e,t,n,r,i)}},N=g({BRIGHTNESS_PRESETS:()=>F,QUALITY_PRESETS:()=>I,Renderer:()=>R,suggestQuality:()=>L}),P={uniforms:{tDiffuse:{value:null}},vertexShader:`varying vec2 vUv; void main() { vUv = uv; gl_Position = projectionMatrix * modelViewMatrix * vec4(position, 1.0); }`,fragmentShader:`uniform sampler2D tDiffuse; varying vec2 vUv;
    void main() {
      vec4 c = texture2D(tDiffuse, vUv);
      bvec3 bad = bvec3(isnan(c.r) || isinf(c.r), isnan(c.g) || isinf(c.g), isnan(c.b) || isinf(c.b));
      c.rgb = mix(c.rgb, vec3(0.0), bad);
      c.rgb = clamp(c.rgb, vec3(0.0), vec3(12.0));
      gl_FragColor = vec4(c.rgb, 1.0);
    }`},F=[{id:0,name:`第 1 檔｜深夜微光`,desc:`貼近深宵停電實感，最深沉低調`,exposure:.95,lowExposure:.86,bloom:.22,ambientMult:.72,hemiMult:.74,dirMult:.78},{id:1,name:`第 2 檔｜夜行標準`,desc:`保留停電氣氛，街道輪廓清晰`,exposure:1.25,lowExposure:1.12,bloom:.26,ambientMult:.95,hemiMult:.96,dirMult:.96},{id:2,name:`第 3 檔｜清晰夜街`,desc:`開局易睇又保留開燈前後強烈反差`,exposure:1.55,lowExposure:1.38,bloom:.29,ambientMult:1.22,hemiMult:1.22,dirMult:1.16},{id:3,name:`第 4 檔｜明亮舒適`,desc:`最光猛易讀，適合戶外強光或手機觀看`,exposure:1.85,lowExposure:1.66,bloom:.31,ambientMult:1.52,hemiMult:1.48,dirMult:1.38}],I={low:{pixelRatio:1,shadows:!1,shadowMap:512,bloomScale:0,antialias:!1,grain:!1,aberration:0,lights:16,shadowEvery:1},medium:{pixelRatio:1.5,shadows:!0,shadowMap:1024,bloomScale:.5,antialias:!0,grain:!0,aberration:0,lights:22,shadowEvery:2},high:{pixelRatio:2,shadows:!0,shadowMap:2048,bloomScale:1,antialias:!0,grain:!0,aberration:.0016,lights:30,shadowEvery:1}};function L(){let e=matchMedia(`(pointer: coarse)`).matches,t=navigator.hardwareConcurrency??4;return e||t<=4?`medium`:`high`}var R=class{canvas;gl;composer;finals=[];bloom;grade;gradeSettings={...D};preset;scene;camera;lowEnergy=!1;brightnessPreset=2;pixelScale=1;frame=0;onResize=()=>this.resize();constructor(t,n,r=2){this.canvas=t,this.preset=I[n],this.brightnessPreset=r,this.gl=new e({canvas:t,antialias:!1,powerPreference:`high-performance`}),this.gl.outputColorSpace=o,this.gl.toneMapping=4,this.gl.shadowMap.type=1,this.gl.shadowMap.autoUpdate=!1,this.gl.debug.checkShaderErrors=!1,this.applyBrightness(),this.applyQuality(n),window.addEventListener(`resize`,this.onResize)}get lightBudget(){return this.preset.lights}get shadowMapSize(){return this.preset.shadowMap}getBrightnessPreset(){return this.brightnessPreset}setBrightnessPreset(e){this.brightnessPreset=e,this.applyBrightness()}setGrade(e){this.gradeSettings={...this.gradeSettings,...e},this.grade?.set(this.effectiveGrade())}currentGrade(){return{...this.gradeSettings}}effectiveGrade(){return{...this.gradeSettings,grain:this.preset.grain?this.gradeSettings.grain:0,aberration:Math.max(this.preset.aberration,this.gradeSettings.aberration)}}setLowEnergyMode(e){this.lowEnergy=e,this.applyBrightness()}applyBrightness(){let e=F[this.brightnessPreset]??F[2];this.gl.toneMappingExposure=this.lowEnergy?e.lowExposure:e.exposure,this.bloom&&(this.bloom.strength=this.lowEnergy?e.bloom*.72:e.bloom)}applyQuality(e){this.preset=I[e],this.gl.shadowMap.enabled=this.preset.shadows,this.pixelScale=1,this.frame=0,this.gl.setPixelRatio(this.pixelRatio),this.bloom?.dispose(),this.grade?.dispose(),this.composer?.dispose(),this.composer=void 0,this.bloom=void 0,this.grade=void 0,this.resize()}get pixelRatio(){return Math.min(window.devicePixelRatio||1,this.preset.pixelRatio)*this.pixelScale}stepPixelsDown(){return this.pixelScale<.7||this.finals.length?!1:(this.pixelScale*=.8,this.gl.setPixelRatio(this.pixelRatio),this.composer?.setPixelRatio(this.pixelRatio),this.resize(),!0)}ensureComposer(e,n){if(this.composer&&this.scene===e&&this.camera===n)return this.composer;this.composer?.dispose(),this.bloom?.dispose(),this.grade?.dispose(),this.scene=e,this.camera=n;let r=this.gl.getSize(new i),a=this.gl.getPixelRatio(),o=F[this.brightnessPreset]??F[2],s=new t(r.x*a,r.y*a,{type:d,samples:this.preset.antialias?4:0});if(this.composer=new x(this.gl,s),this.composer.addPass(new S(e,n)),this.bloom=void 0,this.preset.bloomScale>0){this.composer.addPass(new v(P));let e=new i(r.x*this.preset.bloomScale,r.y*this.preset.bloomScale);this.bloom=new w(e,this.lowEnergy?o.bloom*.72:o.bloom,.55,.92),this.composer.addPass(this.bloom)}this.grade=new M(this.effectiveGrade()),this.composer.addPass(this.grade);for(let e of this.finals)this.composer.addPass(e);return this.composer.setSize(r.x,r.y),this.composer}setBloom(e,t,n){this.bloom&&(this.bloom.strength=e,this.bloom.radius=t,this.bloom.threshold=n)}insertPass(e){return this.composer?(this.composer.insertPass(e,this.composer.passes.length-1),!0):!1}addFinalPass(e){this.finals.includes(e)||(this.finals.push(e),this.composer?.addPass(e))}removeFinalPass(e){let t=this.finals.indexOf(e);t<0||(this.finals.splice(t,1),this.composer?.removePass(e))}resize(){let e=this.canvas.clientWidth||window.innerWidth,t=this.canvas.clientHeight||window.innerHeight;this.gl.setSize(e,t,!1),this.composer?.setSize(e,t),this.camera&&(this.camera.aspect=e/t,this.camera.updateProjectionMatrix())}render(e,t){let n=this.canvas.clientWidth||window.innerWidth,r=this.canvas.clientHeight||window.innerHeight;Math.abs(t.aspect-n/r)>.001&&(t.aspect=n/r,t.updateProjectionMatrix()),this.frame++%this.preset.shadowEvery===0&&(this.gl.shadowMap.needsUpdate=!0),this.ensureComposer(e,t).render()}async prepare(e,t){let n=this.ensureComposer(e,t);this.gl.setRenderTarget(n.readBuffer);let r=this.gl.compileAsync(e,t);this.gl.setRenderTarget(null),await Promise.race([r,new Promise(e=>setTimeout(e,6e3))])}dispose(){window.removeEventListener(`resize`,this.onResize),this.bloom?.dispose(),this.grade?.dispose(),this.composer?.dispose(),this.gl.dispose()}};export{_ as a,L as i,R as n,N as r,F as t};