import{Ir as e,Mn as t,hn as n,xt as r}from"./preload-helper-Cj5up_oR.js";var i=class{reduced=window.matchMedia(`(prefers-reduced-motion: reduce)`).matches;phase={value:0};strength={value:1};pane;constructor(i,a,o=1){let s=a===`wheel`,c=a===`bus`,l=new t(s?o*2:c?2.16:1.88,s?1.14:c?1:.93),u=new e({transparent:!0,depthWrite:!1,blending:2,uniforms:{phase:this.phase,strength:this.strength,tint:{value:new r(c?`#a1e3ff`:s?`#ffd49b`:`#ffbd68`)}},vertexShader:`
        varying vec2 v;
        void main(){
          v = uv;
          gl_Position = projectionMatrix * modelViewMatrix * vec4(position,1.);
        }`,fragmentShader:`
        varying vec2 v;
        uniform float phase, strength;
        uniform vec3 tint;
        void main(){
          vec2 p = v*2.-1.;
          float x = abs(p.x);
          float edge = smoothstep(.34,1.,x);
          float sweep = fract(phase)*2.6-1.3;
          float streak = abs(p.x-sweep+.14*p.y);
          float shine = (1.-smoothstep(.0,.28,streak))*.095;
          float trim = (1.-smoothstep(.0,.019,abs(p.y-.68-.18*x)))*smoothstep(.38,.85,x);
          float falloff = 1.-smoothstep(.91,1.,max(x,abs(p.y)));
          float warm = .5+.5*sin(phase*6.2831853);
          vec3 color = mix(tint,vec3(1.,.51,.18),warm*.46);
          gl_FragColor = vec4(color, strength*falloff*(.078*edge+.13*trim+shine*(.15+edge)));
        }`});this.pane=new n(l,u),s?this.pane.position.set(0,0,-1.02):c?(this.pane.rotation.y=-Math.PI/2,this.pane.position.set(-.035,3.49,0)):(this.pane.rotation.y=Math.PI,this.pane.position.set(0,.06,.774)),i.add(this.pane)}update(e,t){this.phase.value=this.reduced?.1:e,this.strength.value=t,this.pane.visible=t>.01}dispose(){this.pane.removeFromParent(),this.pane.geometry.dispose(),this.pane.material.dispose()}};export{i as t};