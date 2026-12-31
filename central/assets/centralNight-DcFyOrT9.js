import{Bt as e,Jt as t,Mr as n,Nn as r,Ot as i,Sr as a,Tt as o,X as s,dn as c,fn as l,ft as u,ii as d,jn as f,kn as p,ln as m,nn as h,pn as g,ri as _,tn as v,ut as y,w as b,yt as x}from"./mainline-7tB3L5re.js";function S(){let e=new Float32Array(262144),t=435,n=()=>(t=t*16807%0x7fffffff)/0x7fffffff,r=Float32Array.from({length:256},(e,t)=>Math.sin(t*2*Math.PI/256));for(let t=0;t<144;t++){let i=(n()-.5)*2.8+t%2*.75,a=3+n()**1.75*41,o=Math.round(Math.sin(i)*a),s=Math.round(Math.cos(i)*a),c=Math.floor(n()*256),l=.19/Math.sqrt(a);for(let n=0,i=t%2*2;n<256;n++)for(let t=0;t<256;t++,i+=4){let u=r[t*o+n*s+c&255]*l;e[i]+=u*o/a,e[i+1]+=u*s/a}}let o=new i(Uint8Array.from(e,e=>Math.min(255,Math.max(0,128+e*152))),256,256);return o.wrapS=o.wrapT=a,o.generateMipmaps=!0,o.minFilter=h,o.magFilter=v,o.needsUpdate=!0,o}function C(e){let t=S(),r=new n({uniforms:{...e.seaMat.uniforms,uSlopes:{value:t},uCentral:{value:s(`central-bib.webp`)},uBoat:{value:new _(-120,-215)}},toneMapped:!1,vertexShader:`uniform float uTime; varying vec3 P;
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
      }`});return r.addEventListener(`dispose`,()=>t.dispose()),r}function w(e,i){let a=new l(new p(350,159),new n({uniforms:{stone:{value:s(`plaza_c.jpg`)},tar:{value:s(`road_c.jpg`)},city:{value:s(`central-bib.webp`)}},vertexShader:`varying vec3 wp;void main(){vec4 w=modelMatrix*vec4(position,1.);wp=w.xyz;gl_Position=projectionMatrix*viewMatrix*w;}`,fragmentShader:`uniform sampler2D stone,tar,city;varying vec3 wp;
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
    }`}));a.rotation.x=-Math.PI/2,a.position.set(0,.115,33),e.add(a);for(let e of[-1,1]){i(0,.25,-31+e*7.58,320,.28,.34,`#716c64`);for(let t of[6.73,7.05])i(0,.127,-31+e*t,320,.02,.095,`#be8c35`);for(let t=-130;t<=130;t+=5)i(t,.13,-31+e*3.52,2.2,.02,.135,`#dad4b9`);for(let t=-120;t<=120;t+=12)i(t,3.38,-31+e*7.75,.105,6.55,.105,`#524f4f`),i(t,6.64,-31+e*6.94,.11,.12,1.8,`#736b60`),i(t,6.56,-31+e*6.09,.28,.12,.75,`#fff5b9`)}i(0,.21,-31,318,.19,.46,`#64615b`);let u=[],f=(e,t,n,i,a)=>{let s=new d(e,t,a+e*.16),c=new d(n,i,a+n*.16),l=c.clone().sub(s),f=new o(.106,.106,l.length(),6);f.applyQuaternion(new r().setFromUnitVectors(new d(0,1,0),l.normalize()));let p=s.lerp(c,.5);u.push(f.translate(p.x,p.y,p.z))};for(let e of[-1,1])for(let t=-69;t<43;t+=4){let n=-9+e*1.9;f(t,8,t+2,5.47,n),f(t+2,5.47,t+4,8,n)}e.add(new l(b(u),new g({color:`#596a7e`})));for(let e of[5.45,6,6.27,7.69,7.91])i(-12,e,-12.88,116,.07,.095,e===7.69?`#ffdda1`:`#7b8387`,-.159);for(let e=-68;e<43;e+=2)i(e,6.64,-10.95+.16*e,.048,2.42,.05,`#80919c`),i(e,5.51,-11.08+.16*e,2.05,.052,.075,`#eaa565`,-.159);let m=2148,h=()=>(m=m*16807%0x7fffffff)/0x7fffffff,_=[],v=[];for(let e=0;e<16;e++){let t=e*2.4,n=.84+h()*1.55,i=.9+h()*1.84,a=new d(Math.cos(t)*n,i,Math.sin(t)*n),s=new d(0,h(),0),c=a.clone().sub(s),l=new o(.026,.104,c.length(),5);l.applyQuaternion(new r().setFromUnitVectors(new d(0,1,0),c.normalize()));let u=s.lerp(a,.5);_.push(l.translate(u.x,u.y,u.z));for(let e=0;e<12;e++){let e=new p(2.4+h(),1.63+h()),t=e.attributes.uv;for(let e=0;e<4;e++)t.setXY(e,.16+t.getX(e)*.83,.527+t.getY(e)*.45);e.rotateX(h()*2.6-.87).rotateY(h()*6.28),v.push(e.translate(a.x+h()-.5,i+h()-.35,a.z+h()-.5))}}let y=new t(b(v),new n({side:2,uniforms:{leaves:{value:s(`tree_leaves.jpg`)}},vertexShader:`varying vec2 st; varying float sun;void main(){
      st=uv;sun=clamp(.27+.22*position.y+.18*normal.x,.15,1.);
      gl_Position=projectionMatrix*modelViewMatrix*instanceMatrix*vec4(position,1.);}`,fragmentShader:`uniform sampler2D leaves;varying vec2 st;varying float sun;
    void main(){
      vec3 leaf=texture2D(leaves,st,-.7).rgb;
      if(leaf.g<.013)discard;
      gl_FragColor=vec4(leaf*vec3(.38,.44,.39)*sun*sun+vec3(.002,.005,.006),1.);
      #include <colorspace_fragment>
    }`}),116),x=new t(b(_),new g({color:`#593d2a`}),116);for(let e=0;e<116;e++){let t=e%29*7.95-98+h()*4.7,n=[-42,-20,2,48][Math.floor(e/29)]+h()*1.5,r=e<29?.52+h()*.51:.69+h()*.56,a=e<29?1.32+h()*1.78:1.6+h()*2.1;i(t,a*.5,n,.26,a,.25,`#38281d`);let o=new c().makeRotationY(h()*6).scale(new d(r,r,r)).setPosition(t,a-.36,n);y.setMatrixAt(e,o),x.setMatrixAt(e,o)}e.add(x,y)}function T(r,i,a){let s=[];for(let i=0;i<4;i++){let a=i===3,c=[],l=[];function u(e,t){let n=new x(t);for(let t=0;t<e.attributes.position.count;t++){let r=e.attributes.normal,i=.55+.35*r.getY(t)+.1*r.getZ(t);l.push(n.r*i,n.g*i,n.b*i)}c.push(e)}function d(e,t,n,r,i,a,o){u(new y(r,i,a).translate(e,t,n),o)}let f=[`#cc1524`,`#8293a5`,`#e1dfd5`,`#fff1cf`][i],p=a?3.21:2.3,m=a?1.04:.9,h=a?2.53:1.49;d(0,.65,0,p*2,.72,m*2,f),d(p+.02,.69,0,.03,.24,.88,`#101319`),d(-p-.024,.59,0,.04,.18,.46,`#ffd165`),d(p+.038,.47,0,.04,.18,.46,`#ede0c9`),d(0,.35,0,2*p+.06,.16,m*2.03,`#232530`);let g=new y(2*p-.26,h-1,1.92*m),_=g.attributes.position;for(let e=0;e<_.count;e++){let t=+(_.getY(e)>0);_.setXYZ(e,_.getX(e)*(a?.991:.744)-(a?0:.16)-t*(a?.05:.28)*Math.sign(_.getX(e)),_.getY(e)+(h+1)/2,_.getZ(e)*(1-t*.12))}g.computeVertexNormals(),u(g,`#283950`);let v=a?p-.1:1.34;d(a?0:-.16,h,0,v*2,.105,1.76*m,a?`#c12822`:i?f:`#e0e4e8`),i===0&&d(.14,1.64,0,.31,.2,.68,`#ffffd3`);for(let e of[-1,1]){let t=e*m;for(let e of[-p*.62,p*.62])u(new o(.339,.339,.185,12).rotateX(Math.PI/2).translate(e,.341,t),`#101117`),u(new o(.196,.196,.018,12).rotateX(Math.PI/2).translate(e,.341,t*1.11),`#aab1be`);for(let e=0;e<(a?6:2);e++){let n=a?e-2.54:e*1.32-.9;d(n,(h+1)/2,t*.944,a?.89:1.15,h-1.19,.052,a?[`#45505d`,`#6f5b45`,`#394453`][e%3]:`#344b5d`),a&&(d(n,2.32,t*.978,.87,.046,.04,e===4?`#aa906e`:`#ffe5ae`),d(n,1.93,t*.981,.91,.036,.035,`#17202b`),d(n-.19,1.35,t*.982,.38,.46,.036,`#1c2330`),d(n+.29,1.59,t*.978,.04,.87,.04,`#948579`)),d(n,1.02,t,.99,.043,.035,`#c2c0ba`)}a&&(d(0,.84,t*1.01,6.4,.093,.035,`#9a1922`),d(0,.47,t*1.01,6.34,.07,.036,`#45424a`),d(2.41,1.4,t*1.023,.07,1.97,.035,`#1b2631`),d(.08,2.64,0,2.63,.16,1.38,`#98918b`)),d(p+.021,.79,t*.72,.055,.184,.38,`#fff9df`),d(-p-.021,.79,t*.71,.06,.21,.395,`#ff220e`),d(a?2.8:1.16,1.06,t*1.12,.16,.13,.2,f)}let S=b(c);S.setAttribute(`color`,new e(l,3));let C=new t(S,new n({vertexColors:!0,vertexShader:`varying vec3 paint;varying vec3 wp;varying vec3 N;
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
      }`}),14);C.frustumCulled=!1,r.add(C),s.push(C)}let l=new t(new p(5.3,2.5).rotateX(-Math.PI/2),new n({transparent:!0,depthWrite:!1,vertexShader:`varying vec2 st;void main(){st=uv;gl_Position=projectionMatrix*modelViewMatrix*instanceMatrix*vec4(position,1.);}`,fragmentShader:`varying vec2 st;void main(){vec2 d=abs(st-.5);gl_FragColor=vec4(.001,.002,.003,.85*(1.-smoothstep(.28,.5,max(d.x,d.y))));}`}),56);l.frustumCulled=!1,r.add(l);let u=new t(new p(1,1).rotateX(-Math.PI/2),new n({transparent:!0,depthWrite:!1,blending:2,vertexShader:`varying vec2 st;void main(){st=uv;gl_Position=projectionMatrix*modelViewMatrix*instanceMatrix*vec4(position,1.);}`,fragmentShader:`varying vec2 st;void main(){
      float d=abs(st.y-.5);float a=exp(-d*d*19.);
      vec3 glow=vec3(1.,.82,.54)*exp(-4.4*st.x)*a;
      gl_FragColor=vec4(glow,.56);}`}),56);u.frustumCulled=!1,r.add(u);let d=new c,f=new c().makeScale(8,1,3.2).setPosition(6.4,.03,0),m=0;return e=>{m+=e;for(let e=0;e<4;e++){let t=e%2?1:-1,n=e<2;for(let r=0;r<14;r++){let o=((r*20+e*37+Math.sin(r*31+e)*4+m*t*(7+e*1.25))%280+280)%280-140,c=(r+e)%4,p=(n?0:a(o))+(t<0?Math.PI:0);d.makeRotationY(p).setPosition(o,n?.14:6.94,(n?-31:i(o))+t*2.09),s[c].setMatrixAt(r,d),l.setMatrixAt(e*14+r,d),u.setMatrixAt(e*14+r,d.multiply(f))}}for(let e of[...s,u,l])e.instanceMatrix.needsUpdate=!0}}function E(e){let t=s(`central-bib.webp`),r=new p(1,1,320,110),i=r.attributes.position,a=r.attributes.uv;for(let e=0;e<i.count;e++){let t=a.getX(e),n=a.getY(e),r=(.5-t)*2.74,o=213-61*(1-m.smoothstep(n,.012,.196)),s=43+(n-.32)*o*.91;i.setXYZ(e,26+Math.sin(r)*o,s,-63.5+Math.cos(r)*o)}let o=new n({uniforms:{city:{value:t}},side:2,transparent:!0,depthWrite:!1,vertexShader:`varying vec2 st;
    void main(){st=uv;gl_Position=projectionMatrix*modelViewMatrix*vec4(position,1.);}`,fragmentShader:`varying vec2 st; uniform sampler2D city;
    void main(){
      vec3 c=texture2D(city,st,-.42).rgb;
      float bright=max(c.r,max(c.g,c.b));
      float a=smoothstep(.0,.045,min(st.x,1.-st.x));
      float haze=smoothstep(.65,1.,st.y)*(1.-smoothstep(.018,.12,bright));
      c*=vec3(.63,.64,.74)+.27*smoothstep(.12,.82,bright);
      gl_FragColor=vec4(c,a*(1.-haze)*(1.-smoothstep(.973,1.,st.y)));
      #include <colorspace_fragment>
    }`}),c=new l(r,o);return c.renderOrder=0,e.add(c),D(e)}function D(r){let i=s(`central-bib.webp`),a=[],o=[];function p(e,t,n,r,i,s,l,u=0){a.push(new c().makeRotationY(u).scale(new d(r,i,s)).setPosition(e,t,n)),o.push(new x(l))}let m=e=>21+9*Math.sin(e*.028)+52e-5*e*e,h=e=>-Math.atan(.252*Math.cos(e*.028)+.00104*e);for(let e=-142;e<=142;e+=4){let t=m(e),n=h(e);p(e,6.4,t,4.62,1.05,10,`#313039`,n);for(let r of[-1,1])p(e-r*Math.sin(n)*4.9,7.14,t-r*Math.cos(n)*4.9,4.6,.43,.16,`#796557`,n),p(e,6.25,t+r*5.1,4.6,.075,.08,`#ce7a3c`,n),p(e,6.95,t+r*2.28,1.74,.025,.09,`#ad9875`,n);(e%16==2||e%16==-14)&&(p(e,3,t,1.5,6,3.1,`#28212a`),p(e,9.05,t,.082,4.5,.08,`#ad7653`),p(e,11.3,t,.24,.11,2.36,`#ffd6a0`))}for(let e=0;e<23;e++){let t=-67+e*5,n=-9+.16*t;p(t,5.2,n,5.2,.55,4.2,`#554d47`,-.159),p(t,8,n,5.2,.27,4.6,`#293441`,-.159);for(let r=-2;r<=2;r++)p(t+r,6.61,n+.16*r-1.79,.975,2.13,.08,(e+r)%7?`#283242`:`#83674d`,-.159),p(t+r,7.54,n+.16*r-1.91,.98,.06,.12,`#ffdfad`,-.159);e%3==0&&p(t,2.58,n,.8,5.16,1.48,`#3d3540`)}let _=723,v=()=>(_=_*16807%0x7fffffff)/0x7fffffff,b=[],S=[];function C(e,t,n,r,i){let a=[.705,.809,.509,.249,.402,.869][Math.floor(v()*6)],o=.18+v()*.12,s=Math.min(1.4,n*.1),c=[[-n+s,-i],[n-s,-i],[n,-i+s],[n,i-s],[n-s,i],[-n+s,i],[-n,i-s],[-n,-i+s]];for(let n=0;n<8;n++){let i=c[n],s=c[(n+1)%8],l=Math.hypot(i[0]-s[0],i[1]-s[1]);for(let[n,c]of[[0,0],[1,0],[1,1],[1,1],[0,1],[0,0]]){let u=n?s:i;b.push(e+u[0],c*r,t+u[1]),S.push(a+n*l*.00152,o+c*r*.0047)}}let l=Math.abs(Math.round(e))%4;if(l===1||l===3)for(let a=-n+s;a<n-s;a+=l===1?1.32:2.31)p(e+a,r*.49,t-i-.18,.106,r*.98,.35,l===1?`#474656`:`#806859`);else for(let a=2.6;a<r-.5;a+=2.52)p(e,a,t-i-.18,2*(n-s),.14,.45,`#353745`);p(e,r,t,2*n+.18,.35,2*i+.18,`#414048`),p(e,r+.22,t,n*1.91,.32,i*1.88,`#222330`);let u=.4+v()*2.1;p(e-n*.29,r+u/2,t,n*.58,u,i*.83,`#37343b`),p(e-n*.29,r+u,t,n*.61,.15,i*.845,`#65616a`);for(let a of[-1,1])p(e,r+.33,t+i*a,2*n,.32,.17,`#484858`);u>1.5&&(p(e-n*.3,r+u+1.4,t,.072,3,.072,`#aaa3a1`),p(e-n*.3,r+u+2.9,t,.15,.14,.15,`#ff4723`));for(let i=0;i<2+l;i++){let a=t+(i-1.5)*1.32;p(e+n*.37,r+.72,a,n*.39,.79,1.1,`#383845`),p(e+n*.37,r+1.14,a,n*.35,.09,.92,`#171b25`);for(let t=-2;t<=2;t++)p(e+n*.37,r+1.2,a+t*.19,n*.34,.032,.036,`#615f5d`)}for(let a of[r-.3,2.2])p(e,a,t-i-.05,2*n-2*s,.085,.08,`#ffc87a`);for(let a of[-1,1])p(e+a*(n-s),r/2,t-i-.08,.15,r,.16,`#7c6b59`)}for(let e=0;e<23;e++){let t=-153+14*e,n=69+Math.sin(e*1.9)*9,r=4.7+v()*2,i=4+v()*12,a=4+v()*3;C(t,n,r,i,a),e%3==0&&C(t+1,n+1,r*.63,i+3+v()*7,a*.65)}for(let[e,t,n,r,i]of[[-63,4,13,14,8],[-26,43,18,9,6],[37,42,12,12,5],[71,12,11,18,8],[106,28,14,22,9]])C(e,t,n,r,i);let E=new u;E.setAttribute(`position`,new e(b,3)),E.setAttribute(`uv`,new e(S,2));let D=new n({side:2,uniforms:{city:{value:i}},vertexShader:`varying vec2 st;varying vec3 wp;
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
      }`});r.add(new l(E,D)),w(r,p);let O=[];for(let e=0;e<96;e++){let t=e*2.5-94;O.push(t,7.65,m(t)-5,t,1.8,49),e%5==0&&O.push(Math.round(t/12)*12,6.5,-37.1)}let k=new u;k.setAttribute(`position`,new e(O,3)),r.add(new f(k,new n({transparent:!0,blending:2,depthWrite:!1,vertexShader:`void main(){vec4 p=modelViewMatrix*vec4(position,1.);gl_Position=projectionMatrix*p;gl_PointSize=clamp(850./-p.z,5.,18.);}`,fragmentShader:`void main(){vec2 p=gl_PointCoord-.5;float d=dot(p,p);gl_FragColor=vec4(vec3(1.,.49,.13)*exp(-17.*d)*.46+vec3(1.,.84,.54)*exp(-126.*d),1.);}`})));let A=new t(new y,new g({fog:!1}),a.length);return a.forEach((e,t)=>{A.setMatrixAt(t,e),A.setColorAt(t,o[t])}),r.add(A),T(r,m,h)}export{S as i,D as n,C as r,E as t};