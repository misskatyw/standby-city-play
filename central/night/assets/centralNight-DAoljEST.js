import{Et as e,Fn as t,Fr as n,Nn as r,Tr as i,Vt as a,Xt as o,Z as s,bt as c,dn as l,dt as u,hn as d,in as f,jn as p,kt as m,mn as h,oi as g,pn as _,pt as v,rn as y,si as b,w as x}from"./mainline--C10GeE0.js";function S(){let e=new Float32Array(262144),t=435,n=()=>(t=t*16807%0x7fffffff)/0x7fffffff,r=Float32Array.from({length:256},(e,t)=>Math.sin(t*2*Math.PI/256));for(let t=0;t<144;t++){let i=(n()-.5)*2.8+t%2*.75,a=3+n()**1.75*41,o=Math.round(Math.sin(i)*a),s=Math.round(Math.cos(i)*a),c=Math.floor(n()*256),l=.19/Math.sqrt(a);for(let n=0,i=t%2*2;n<256;n++)for(let t=0;t<256;t++,i+=4){let u=r[t*o+n*s+c&255]*l;e[i]+=u*o/a,e[i+1]+=u*s/a}}let a=new m(Uint8Array.from(e,e=>Math.min(255,Math.max(0,128+e*152))),256,256);return a.wrapS=a.wrapT=i,a.generateMipmaps=!0,a.minFilter=f,a.magFilter=y,a.needsUpdate=!0,a}function C(e){let t=S(),r=new n({uniforms:{...e.seaMat.uniforms,uSlopes:{value:t},uCentral:{value:s(`central-bib.webp`)},uBoat:{value:new g(-120,-215)}},toneMapped:!1,vertexShader:`uniform float uTime; varying vec3 P;
      void main(){
        vec3 p=(modelMatrix*vec4(position,1.)).xyz;
        float h=.085*sin(dot(p.xz,vec2(.24,.38))+uTime*1.36)
               +.055*sin(dot(p.xz,vec2(-.38,.27))-uTime*1.58)
               +.04*cos(dot(p.xz,vec2(.13,.72))+uTime*2.05);
        p.y+=h;
        P=p;gl_Position=projectionMatrix*viewMatrix*vec4(p,1.);
      }`,fragmentShader:`uniform float uTime;uniform sampler2D uSlopes,uShore,uCentral;
      uniform vec2 uBoat;varying vec3 P;
      float bell(float x){return exp(-x*x);}
      void main(){
        vec3 eye=cameraPosition-P;
        float dist=length(eye);
        vec3 V=normalize(eye);
        vec2 p=P.xz;float t=uTime;
        vec2 wind=vec2(.59,.81);
        vec2 warp=texture2D(uSlopes,(p+wind*t)*.007).rg-.5;
        vec2 a=texture2D(uSlopes,(p+vec2(.59,.72)*t+warp*2.3)/48.).rg-.5;
        vec2 b=texture2D(uSlopes,(p+vec2(.43,-.48)*t+warp)/21.).ba-.5;
        vec2 c=texture2D(uSlopes,(p-vec2(.19,.35)*t+warp*.42)/7.7).rg-.5;
        vec2 d=texture2D(uSlopes,(p+vec2(.11,-.19)*t)/2.92).ba-.5;
        vec2 g=.24*a+.21*b+.19*c+.14*d;
        g+=.017*vec2(.6,1.)*cos(dot(p,vec2(.24,.38))+t*1.36)
          +.014*vec2(-1.,.75)*cos(dot(p,vec2(-.38,.27))-t*1.58);
        vec2 boat=p-uBoat;
        float aft=-boat.x;
        float trail=smoothstep(-6.,14.,aft)*(1.-smoothstep(19.,102.,aft));
        float edge=abs(boat.y)-max(0.,aft)*.232-2.1;
        float foam=trail*(.86*bell(edge/(1.25+.023*max(aft,0.)))+.6*bell(boat.y/4.1));
        g.y+=trail*bell(edge/5.)*sin(edge*2.6+warp.x*4.)*.081;
        vec3 N=normalize(vec3(-g.x,1.,-g.y));
        vec3 R=reflect(-V,N);
        float graze=pow(1.-clamp(dot(V,N),0.,1.),4.);
        float f=.14+.86*graze;
        vec3 sky=mix(vec3(.043,.098,.22),vec3(.002,.009,.04),smoothstep(.0,.73,abs(R.y)));
        vec3 col=vec3(.0018,.009,.017)+sky*f*(.56+.9*warp.y);
        vec2 q=p-vec2(26.,-68.);
        vec2 dir=normalize(R.xz+vec2(.0001));
        float b0=dot(q,dir);
        float reach=max(0.,sqrt(max(0.,b0*b0+152100.-dot(q,q)))-b0);
        vec2 hit=q+dir*reach;
        float u=.028+.944*fract(.5+atan(hit.x,-hit.y)*.47746483);
        float v=reach*abs(R.y)/max(.15,length(R.xz))/107.;
        vec3 city=texture2D(uShore,vec2(u,clamp(.018+v,.018,.84)),-1.1).rgb;
        vec3 pier=texture2D(uShore,vec2(u,.052+.092*a.y),-.9).rgb;
        float mask=1.-smoothstep(.38,.82,v);
        vec3 reflection=city*mask+pier*.35*exp(-v*2.8);
        if(R.z>.01){
          float s=(-63.5-P.z)/R.z;
          vec3 h=P+s*R;
          float theta=atan(dir.x,dir.y);
          float y=(abs(R.y)*max(0.,s)-5.)/72.;
          vec3 inland=texture2D(uCentral,vec2(clamp(.5-theta/2.74,.002,.998),clamp(.14+y,.06,.72)),-1.).rgb;
          float ring=abs(length(h.xy-vec2(26.,31.6))-28.2);
          vec3 wheel=vec3(1.,.016,.025)*bell(ring/1.24)+vec3(.94,.7,.5)*bell(length(h.xy-vec2(26.,31.6))/3.);
          reflection=mix(reflection,inland*.59+wheel,step(0.,s)*smoothstep(.2,.72,R.z));
        }
        col+=reflection*(.14+f*1.08)*smoothstep(-.09,.02,R.y);
        // Moving cabin lights and foaming wake, tied to the boat's transform.
        float along=dot(boat,dir);
        float across=dot(boat,vec2(dir.y,-dir.x));
        col+=vec3(1.,.39,.09)*bell(across/9.)*bell((along+6.)/18.)*smoothstep(-.04,.09,R.y)*(.14+g.y);
        col=mix(col,vec3(.26,.48,.54),foam*clamp(.34+a.x+b.y+c.x,0.,1.));
        col*=.91+.09*smoothstep(0.,15.,dist);
        gl_FragColor=vec4(col,1.);
        #include <colorspace_fragment>
      }`});return r.addEventListener(`dispose`,()=>t.dispose()),r}function w(r,i){let a=new h(new p(350,159),new n({uniforms:{stone:{value:s(`plaza_c.jpg`)},tar:{value:s(`road_c.jpg`)},city:{value:s(`central-bib.webp`)}},vertexShader:`varying vec3 wp;void main(){vec4 w=modelMatrix*vec4(position,1.);wp=w.xyz;gl_Position=projectionMatrix*viewMatrix*w;}`,fragmentShader:`uniform sampler2D stone,tar,city;varying vec3 wp;
    void main(){
      vec2 p=wp.xz;
      float z=p.y+31.;
      float asphalt=1.-smoothstep(7.4,7.56,abs(z));
      float coarse=texture2D(tar,p/10.).r;
      float paving=texture2D(stone,p/5.).r;
      float lx=mod(p.x+6.,12.)-6.;
      float pool=exp(-.039*lx*lx-.021*pow(abs(abs(z)-6.),2.));
      vec3 V=normalize(cameraPosition-wp);
      vec3 glint=texture2D(city,vec2(.46+V.x*.36+.02*coarse,.18+V.y*.35+coarse*.13),1.).rgb;
      vec3 c=mix(vec3(.035,.043,.057)*(.25+paving*1.45),vec3(.01,.012,.017)*(.6+coarse*2.),asphalt);
      c+=vec3(.21,.102,.026)*pool*(.18+coarse);
      c+=glint*(.12+.43*asphalt)*pow(1.-V.y,2.)*(.5+coarse);
      c*=1.-.5*exp(-.18*abs(p.y+9.-.16*p.x));
      gl_FragColor=vec4(c,1.);
      #include <colorspace_fragment>
    }`}));a.rotation.x=-Math.PI/2,a.position.set(0,.115,33),r.add(a);for(let e of[-1,1]){i(0,.25,-31+e*7.58,320,.28,.34,`#716c64`);for(let t of[6.73,7.05])i(0,.127,-31+e*t,320,.02,.095,`#be8c35`);for(let t=-130;t<=130;t+=5)i(t,.13,-31+e*3.52,2.2,.02,.135,`#dad4b9`);for(let t=-120;t<=120;t+=12)i(t,3.38,-31+e*7.75,.105,6.55,.105,`#524f4f`),i(t,6.64,-31+e*6.94,.11,.12,1.8,`#736b60`),i(t,6.56,-31+e*6.09,.28,.12,.75,`#fff5b9`)}i(0,.21,-31,318,.19,.46,`#64615b`);let c=[],l=(n,r,i,a,o)=>{let s=new b(n,r,o+n*.16),l=new b(i,a,o+i*.16),u=l.clone().sub(s),d=new e(.106,.106,u.length(),6);d.applyQuaternion(new t().setFromUnitVectors(new b(0,1,0),u.normalize()));let f=s.lerp(l,.5);c.push(d.translate(f.x,f.y,f.z))};for(let e of[-1,1])for(let t=-69;t<43;t+=4){let n=-9+e*1.9;l(t,8,t+2,5.47,n),l(t+2,5.47,t+4,8,n)}r.add(new h(x(c),new d({color:`#596a7e`})));for(let e of[5.45,6,6.27,7.69,7.91])i(-12,e,-12.88,116,.07,.095,e===7.69?`#ffdda1`:`#7b8387`,-.159);for(let e=-68;e<43;e+=2)i(e,6.64,-10.95+.16*e,.048,2.42,.05,`#80919c`),i(e,5.51,-11.08+.16*e,2.05,.052,.075,`#eaa565`,-.159);let u=2148,f=()=>(u=u*16807%0x7fffffff)/0x7fffffff,m=[],g=[];for(let n=0;n<16;n++){let r=n*2.4,i=.84+f()*1.55,a=.9+f()*1.84,o=new b(Math.cos(r)*i,a,Math.sin(r)*i),s=new b(0,f(),0),c=o.clone().sub(s),l=new e(.026,.104,c.length(),5);l.applyQuaternion(new t().setFromUnitVectors(new b(0,1,0),c.normalize()));let u=s.lerp(o,.5);m.push(l.translate(u.x,u.y,u.z));for(let e=0;e<12;e++){let e=new p(2.4+f(),1.63+f()),t=e.attributes.uv;for(let e=0;e<4;e++)t.setXY(e,.16+t.getX(e)*.83,.527+t.getY(e)*.45);e.rotateX(f()*2.6-.87).rotateY(f()*6.28),g.push(e.translate(o.x+f()-.5,a+f()-.35,o.z+f()-.5))}}let v=new o(x(g),new n({side:2,uniforms:{leaves:{value:s(`tree_leaves.jpg`)}},vertexShader:`varying vec2 st; varying float sun;void main(){
      st=uv;sun=clamp(.27+.22*position.y+.18*normal.x,.15,1.);
      gl_Position=projectionMatrix*modelViewMatrix*instanceMatrix*vec4(position,1.);}`,fragmentShader:`uniform sampler2D leaves;varying vec2 st;varying float sun;
    void main(){
      vec3 leaf=texture2D(leaves,st,-.7).rgb;
      if(leaf.g<.013)discard;
      gl_FragColor=vec4(leaf*vec3(.38,.44,.39)*sun*sun+vec3(.002,.005,.006),1.);
      #include <colorspace_fragment>
    }`}),116),y=new o(x(m),new d({color:`#593d2a`}),116);for(let e=0;e<116;e++){let t=e%29*7.95-98+f()*4.7,n=[-42,-20,2,48][Math.floor(e/29)]+f()*1.5,r=e<29?.52+f()*.51:.69+f()*.56,a=e<29?1.32+f()*1.78:1.6+f()*2.1;i(t,a*.5,n,.26,a,.25,`#38281d`);let o=new _().makeRotationY(f()*6).scale(new b(r,r,r)).setPosition(t,a-.36,n);v.setMatrixAt(e,o),y.setMatrixAt(e,o)}r.add(y,v)}function T(t,r,i){let s=[];for(let r=0;r<4;r++){let i=r===3,l=[],d=[];function f(e,t){let n=new c(t);for(let t=0;t<e.attributes.position.count;t++){let r=e.attributes.normal,i=.55+.35*r.getY(t)+.1*r.getZ(t);d.push(n.r*i,n.g*i,n.b*i)}l.push(e)}function p(e,t,n,r,i,a,o){f(new u(r,i,a).translate(e,t,n),o)}let m=[`#cc1524`,`#8293a5`,`#e1dfd5`,`#fff1cf`][r],h=i?3.21:2.3,g=i?1.04:.9,_=i?2.53:1.49;p(0,.65,0,h*2,.72,g*2,m),p(h+.02,.69,0,.03,.24,.88,`#101319`),p(-h-.024,.59,0,.04,.18,.46,`#ffd165`),p(h+.038,.47,0,.04,.18,.46,`#ede0c9`),p(0,.35,0,2*h+.06,.16,g*2.03,`#232530`);let v=new u(2*h-.26,_-1,1.92*g),y=v.attributes.position;for(let e=0;e<y.count;e++){let t=+(y.getY(e)>0);y.setXYZ(e,y.getX(e)*(i?.991:.744)-(i?0:.16)-t*(i?.05:.28)*Math.sign(y.getX(e)),y.getY(e)+(_+1)/2,y.getZ(e)*(1-t*.12))}v.computeVertexNormals(),f(v,`#283950`);let b=i?h-.1:1.34;p(i?0:-.16,_,0,b*2,.105,1.76*g,i?`#c12822`:r?m:`#e0e4e8`),r===0&&p(.14,1.64,0,.31,.2,.68,`#ffffd3`);for(let t of[-1,1]){let n=t*g;for(let t of[-h*.62,h*.62])f(new e(.339,.339,.185,12).rotateX(Math.PI/2).translate(t,.341,n),`#101117`),f(new e(.196,.196,.018,12).rotateX(Math.PI/2).translate(t,.341,n*1.11),`#aab1be`);for(let e=0;e<(i?6:2);e++){let t=i?e-2.54:e*1.32-.9;p(t,(_+1)/2,n*.944,i?.89:1.15,_-1.19,.052,i?[`#45505d`,`#6f5b45`,`#394453`][e%3]:`#344b5d`),i&&(p(t,2.32,n*.978,.87,.046,.04,e===4?`#aa906e`:`#ffe5ae`),p(t,1.93,n*.981,.91,.036,.035,`#17202b`),p(t-.19,1.35,n*.982,.38,.46,.036,`#1c2330`),p(t+.29,1.59,n*.978,.04,.87,.04,`#948579`)),p(t,1.02,n,.99,.043,.035,`#c2c0ba`)}i&&(p(0,.84,n*1.01,6.4,.093,.035,`#9a1922`),p(0,.47,n*1.01,6.34,.07,.036,`#45424a`),p(2.41,1.4,n*1.023,.07,1.97,.035,`#1b2631`),p(.08,2.64,0,2.63,.16,1.38,`#98918b`)),p(h+.021,.79,n*.72,.055,.184,.38,`#fff9df`),p(-h-.021,.79,n*.71,.06,.21,.395,`#ff220e`),p(i?2.8:1.16,1.06,n*1.12,.16,.13,.2,m)}let S=x(l);S.setAttribute(`color`,new a(d,3));let C=new o(S,new n({vertexColors:!0,vertexShader:`varying vec3 paint;varying vec3 wp;varying vec3 N;
      void main(){paint=color;wp=(modelMatrix*instanceMatrix*vec4(position,1.)).xyz;
        N=mat3(modelMatrix*instanceMatrix)*normal;
        gl_Position=projectionMatrix*viewMatrix*vec4(wp,1.);}`,fragmentShader:`varying vec3 paint;varying vec3 wp;varying vec3 N;
      void main(){
        float dx=mod(wp.x+6.,12.)-6.;
        float light=exp(-.11*dx*dx);
        vec3 r=reflect(normalize(wp-cameraPosition),normalize(N));
        vec3 col=paint*(vec3(.19,.23,.37)+vec3(.56,.38,.19)*light);
        col+=vec3(.14,.117,.084)*light*pow(max(0.,1.-abs(r.y+.24)),10.);
        col+=vec3(.06,.08,.12)*smoothstep(.14,.8,r.y);
        gl_FragColor=vec4(col,1.);
        #include <colorspace_fragment>
      }`}),14);C.frustumCulled=!1,t.add(C),s.push(C)}let l=new o(new p(5.3,2.5).rotateX(-Math.PI/2),new n({transparent:!0,depthWrite:!1,vertexShader:`varying vec2 st;void main(){st=uv;gl_Position=projectionMatrix*modelViewMatrix*instanceMatrix*vec4(position,1.);}`,fragmentShader:`varying vec2 st;void main(){vec2 d=abs(st-.5);gl_FragColor=vec4(.001,.002,.003,.85*(1.-smoothstep(.28,.5,max(d.x,d.y))));}`}),56);l.frustumCulled=!1,t.add(l);let d=new o(new p(1,1).rotateX(-Math.PI/2),new n({transparent:!0,depthWrite:!1,blending:2,vertexShader:`varying vec2 st;void main(){st=uv;gl_Position=projectionMatrix*modelViewMatrix*instanceMatrix*vec4(position,1.);}`,fragmentShader:`varying vec2 st;void main(){
      float d=abs(st.y-.5);float a=exp(-d*d*19.);
      vec3 glow=vec3(1.,.82,.54)*exp(-4.4*st.x)*a;
      gl_FragColor=vec4(glow,.56);}`}),56);d.frustumCulled=!1,t.add(d);let f=new _,m=new _().makeScale(8,1,3.2).setPosition(6.4,.03,0),h=0;return e=>{h+=e;for(let e=0;e<4;e++){let t=e%2?1:-1,n=e<2;for(let a=0;a<14;a++){let o=((a*20+e*37+Math.sin(a*31+e)*4+h*t*(7+e*1.25))%280+280)%280-140,c=(a+e)%4,u=(n?0:i(o))+(t<0?Math.PI:0);f.makeRotationY(u).setPosition(o,n?.14:6.94,(n?-31:r(o))+t*2.09),s[c].setMatrixAt(a,f),l.setMatrixAt(e*14+a,f),d.setMatrixAt(e*14+a,f.multiply(m))}}for(let e of[...s,d,l])e.instanceMatrix.needsUpdate=!0}}function E(e){let t=s(`central-bib.webp`),r=new p(1,1,320,110),i=r.attributes.position,a=r.attributes.uv;for(let e=0;e<i.count;e++){let t=a.getX(e),n=a.getY(e),r=(.5-t)*2.74,o=213-61*(1-l.smoothstep(n,.012,.196)),s=43+(n-.32)*o*.91;i.setXYZ(e,26+Math.sin(r)*o,s,-63.5+Math.cos(r)*o)}let o=new n({uniforms:{city:{value:t}},side:2,transparent:!0,depthWrite:!1,vertexShader:`varying vec2 st;
    void main(){st=uv;gl_Position=projectionMatrix*modelViewMatrix*vec4(position,1.);}`,fragmentShader:`varying vec2 st; uniform sampler2D city;
    void main(){
      vec3 c=texture2D(city,st,-.42).rgb;
      float bright=max(c.r,max(c.g,c.b));
      float a=smoothstep(.0,.045,min(st.x,1.-st.x));
      float haze=smoothstep(.65,1.,st.y)*(1.-smoothstep(.018,.12,bright));
      c*=vec3(.63,.64,.74)+.27*smoothstep(.12,.82,bright);
      gl_FragColor=vec4(c,a*(1.-haze)*(1.-smoothstep(.973,1.,st.y)));
      #include <colorspace_fragment>
    }`}),c=new h(r,o);return c.renderOrder=0,e.add(c),D(e)}function D(e){let t=s(`central-bib.webp`),i=[],l=[];function f(e,t,n,r,a,o,s,u=0){i.push(new _().makeRotationY(u).scale(new b(r,a,o)).setPosition(e,t,n)),l.push(new c(s))}let p=e=>21+9*Math.sin(e*.028)+52e-5*e*e,m=e=>-Math.atan(.252*Math.cos(e*.028)+.00104*e);for(let e=-142;e<=142;e+=4){let t=p(e),n=m(e);f(e,6.4,t,4.62,1.05,10,`#313039`,n);for(let r of[-1,1])f(e-r*Math.sin(n)*4.9,7.14,t-r*Math.cos(n)*4.9,4.6,.43,.16,`#796557`,n),f(e,6.25,t+r*5.1,4.6,.075,.08,`#ce7a3c`,n),f(e,6.95,t+r*2.28,1.74,.025,.09,`#ad9875`,n);(e%16==2||e%16==-14)&&(f(e,3,t,1.5,6,3.1,`#28212a`),f(e,9.05,t,.082,4.5,.08,`#ad7653`),f(e,11.3,t,.24,.11,2.36,`#ffd6a0`))}for(let e=0;e<23;e++){let t=-67+e*5,n=-9+.16*t;f(t,5.2,n,5.2,.55,4.2,`#554d47`,-.159),f(t,8,n,5.2,.27,4.6,`#293441`,-.159);for(let r=-2;r<=2;r++)f(t+r,6.61,n+.16*r-1.79,.975,2.13,.08,(e+r)%7?`#283242`:`#83674d`,-.159),f(t+r,7.54,n+.16*r-1.91,.98,.06,.12,`#ffdfad`,-.159);e%3==0&&f(t,2.58,n,.8,5.16,1.48,`#3d3540`)}let g=723,y=()=>(g=g*16807%0x7fffffff)/0x7fffffff,x=[],S=[];function C(e,t,n,r,i){let a=[.705,.809,.509,.249,.402,.869][Math.floor(y()*6)],o=.18+y()*.12,s=Math.min(1.4,n*.1),c=[[-n+s,-i],[n-s,-i],[n,-i+s],[n,i-s],[n-s,i],[-n+s,i],[-n,i-s],[-n,-i+s]];for(let n=0;n<8;n++){let i=c[n],s=c[(n+1)%8],l=Math.hypot(i[0]-s[0],i[1]-s[1]);for(let[n,c]of[[0,0],[1,0],[1,1],[1,1],[0,1],[0,0]]){let u=n?s:i;x.push(e+u[0],c*r,t+u[1]),S.push(a+n*l*.00152,o+c*r*.0047)}}let l=Math.abs(Math.round(e))%4;if(l===1||l===3)for(let a=-n+s;a<n-s;a+=l===1?1.32:2.31)f(e+a,r*.49,t-i-.18,.106,r*.98,.35,l===1?`#474656`:`#806859`);else for(let a=2.6;a<r-.5;a+=2.52)f(e,a,t-i-.18,2*(n-s),.14,.45,`#353745`);f(e,r,t,2*n+.18,.35,2*i+.18,`#414048`),f(e,r+.22,t,n*1.91,.32,i*1.88,`#222330`);let u=.4+y()*2.1;f(e-n*.29,r+u/2,t,n*.58,u,i*.83,`#37343b`),f(e-n*.29,r+u,t,n*.61,.15,i*.845,`#65616a`);for(let a of[-1,1])f(e,r+.33,t+i*a,2*n,.32,.17,`#484858`);u>1.5&&(f(e-n*.3,r+u+1.4,t,.072,3,.072,`#aaa3a1`),f(e-n*.3,r+u+2.9,t,.15,.14,.15,`#ff4723`));for(let i=0;i<2+l;i++){let a=t+(i-1.5)*1.32;f(e+n*.37,r+.72,a,n*.39,.79,1.1,`#383845`),f(e+n*.37,r+1.14,a,n*.35,.09,.92,`#171b25`);for(let t=-2;t<=2;t++)f(e+n*.37,r+1.2,a+t*.19,n*.34,.032,.036,`#615f5d`)}for(let a of[r-.3,2.2])f(e,a,t-i-.05,2*n-2*s,.085,.08,`#ffc87a`);for(let a of[-1,1])f(e+a*(n-s),r/2,t-i-.08,.15,r,.16,`#7c6b59`)}for(let e=0;e<23;e++){let t=-153+14*e,n=69+Math.sin(e*1.9)*9,r=4.7+y()*2,i=4+y()*12,a=4+y()*3;C(t,n,r,i,a),e%3==0&&C(t+1,n+1,r*.63,i+3+y()*7,a*.65)}for(let[e,t,n,r,i]of[[-63,4,13,14,8],[-26,43,18,9,6],[37,42,12,12,5],[71,12,11,18,8],[106,28,14,22,9]])C(e,t,n,r,i);let E=new v;E.setAttribute(`position`,new a(x,3)),E.setAttribute(`uv`,new a(S,2));let D=new n({side:2,uniforms:{city:{value:t}},vertexShader:`varying vec2 st;varying vec3 wp;
      void main(){st=uv;wp=position;gl_Position=projectionMatrix*modelViewMatrix*vec4(position,1.);}`,fragmentShader:`uniform sampler2D city;varying vec2 st;varying vec3 wp;
      float noise1(vec2 p){return fract(sin(dot(p,vec2(95.1,79.2)))*1151.79);}
      void main(){
        vec2 pane=vec2((wp.x+wp.z*.89)*.77,wp.y*.395);
        vec2 frame=abs(fract(pane)-.5);
        vec2 aa=clamp(fwidth(pane)*.42,.008,.21);
        vec2 glass=1.-smoothstep(vec2(.44,.35)-aa,vec2(.44,.35)+aa,frame);
        float room=noise1(floor(pane/vec2(3.,1.)));
        vec3 reflection=texture2D(city,st,-.6).rgb;
        vec3 inside=texture2D(city,vec2(.765+.044*fract(pane.x*.109),.32+.23*fract(pane.y*.18+room))).rgb;
        vec3 warm=mix(vec3(.58,.71,.93),vec3(1.,.68,.39),room);
        vec3 lit=warm*(.042+.81*inside)*smoothstep(.46,.9,room);
        vec3 colour=mix(vec3(.009,.012,.018),vec3(.006,.012,.025)+reflection*vec3(.19,.23,.30)+lit,glass.x*glass.y);
        gl_FragColor=vec4(colour,1.);
        #include <colorspace_fragment>
      }`});e.add(new h(E,D)),w(e,f);let O=[];for(let e=0;e<96;e++){let t=e*2.5-94;O.push(t,7.65,p(t)-5,t,1.8,49),e%5==0&&O.push(Math.round(t/12)*12,6.5,-37.1)}let k=new v;k.setAttribute(`position`,new a(O,3)),e.add(new r(k,new n({transparent:!0,blending:2,depthWrite:!1,vertexShader:`void main(){vec4 p=modelViewMatrix*vec4(position,1.);gl_Position=projectionMatrix*p;gl_PointSize=clamp(850./-p.z,5.,18.);}`,fragmentShader:`void main(){vec2 p=gl_PointCoord-.5;float d=dot(p,p);gl_FragColor=vec4(vec3(1.,.49,.13)*exp(-17.*d)*.46+vec3(1.,.84,.54)*exp(-126.*d),1.);}`})));let A=new o(new u,new d({fog:!1}),i.length);return i.forEach((e,t)=>{A.setMatrixAt(t,e),A.setColorAt(t,l[t])}),e.add(A),T(e,p,m)}export{S as i,D as n,C as r,E as t};