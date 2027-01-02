import{At as e,Dt as t,Er as n,Ht as r,In as i,Ir as a,Mn as o,Pn as s,Q as c,T as l,Zt as u,an as d,ci as f,fn as p,ft as m,gn as h,hn as g,in as _,mn as v,mt as y,si as b,xt as x}from"./preload-helper-Cj5up_oR.js";function S(){let t=new Float32Array(262144),r=435,i=()=>(r=r*16807%0x7fffffff)/0x7fffffff,a=Float32Array.from({length:256},(e,t)=>Math.sin(t*2*Math.PI/256));for(let e=0;e<144;e++){let n=(i()-.5)*2.8+e%2*.75,r=3+i()**1.75*41,o=Math.round(Math.sin(n)*r),s=Math.round(Math.cos(n)*r),c=Math.floor(i()*256),l=.19/Math.sqrt(r);for(let n=0,i=e%2*2;n<256;n++)for(let e=0;e<256;e++,i+=4){let u=a[e*o+n*s+c&255]*l;t[i]+=u*o/r,t[i+1]+=u*s/r}}let o=new e(Uint8Array.from(t,e=>Math.min(255,Math.max(0,128+e*152))),256,256);return o.wrapS=o.wrapT=n,o.generateMipmaps=!0,o.minFilter=d,o.magFilter=_,o.needsUpdate=!0,o}function C(e){let t=S(),n=new a({uniforms:{...e.seaMat.uniforms,uSlopes:{value:t},uCentral:{value:c(`central-bib.webp`)},uBoat:{value:new b(-120,-215)}},toneMapped:!1,vertexShader:`uniform float uTime; varying vec3 P;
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
      }`});return n.addEventListener(`dispose`,()=>t.dispose()),n}function w(e,n){let r=new g(new o(350,159),new a({uniforms:{stone:{value:c(`plaza_c.jpg`)},tar:{value:c(`road_c.jpg`)},city:{value:c(`central-bib.webp`)}},vertexShader:`varying vec3 wp;void main(){vec4 w=modelMatrix*vec4(position,1.);wp=w.xyz;gl_Position=projectionMatrix*viewMatrix*w;}`,fragmentShader:`uniform sampler2D stone,tar,city;varying vec3 wp;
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
    }`}));r.rotation.x=-Math.PI/2,r.position.set(0,.115,33),e.add(r);for(let e of[-1,1]){n(0,.25,-31+e*7.58,320,.28,.34,`#716c64`);for(let t of[6.73,7.05])n(0,.127,-31+e*t,320,.02,.095,`#be8c35`);for(let t=-130;t<=130;t+=5)n(t,.13,-31+e*3.52,2.2,.02,.135,`#dad4b9`);for(let t=-120;t<=120;t+=12)n(t,3.38,-31+e*7.75,.105,6.55,.105,`#524f4f`),n(t,6.64,-31+e*6.94,.11,.12,1.8,`#736b60`),n(t,6.56,-31+e*6.09,.28,.12,.75,`#fff5b9`)}n(0,.21,-31,318,.19,.46,`#64615b`);let s=[],d=(e,n,r,a,o)=>{let c=new f(e,n,o+e*.16),l=new f(r,a,o+r*.16),u=l.clone().sub(c),d=new t(.106,.106,u.length(),6);d.applyQuaternion(new i().setFromUnitVectors(new f(0,1,0),u.normalize()));let p=c.lerp(l,.5);s.push(d.translate(p.x,p.y,p.z))};for(let e of[-1,1])for(let t=-69;t<43;t+=4){let n=-9+e*1.9;d(t,8,t+2,5.47,n),d(t+2,5.47,t+4,8,n)}e.add(new g(l(s),new h({color:`#596a7e`})));for(let e of[5.45,6,6.27,7.69,7.91])n(-12,e,-12.88,116,.07,.095,e===7.69?`#ffdda1`:`#7b8387`,-.159);for(let e=-68;e<43;e+=2)n(e,6.64,-10.95+.16*e,.048,2.42,.05,`#80919c`),n(e,5.51,-11.08+.16*e,2.05,.052,.075,`#eaa565`,-.159);let p=2148,m=()=>(p=p*16807%0x7fffffff)/0x7fffffff,_=[],y=[];for(let e=0;e<16;e++){let n=e*2.4,r=.84+m()*1.55,a=.9+m()*1.84,s=new f(Math.cos(n)*r,a,Math.sin(n)*r),c=new f(0,m(),0),l=s.clone().sub(c),u=new t(.026,.104,l.length(),5);u.applyQuaternion(new i().setFromUnitVectors(new f(0,1,0),l.normalize()));let d=c.lerp(s,.5);_.push(u.translate(d.x,d.y,d.z));for(let e=0;e<12;e++){let e=new o(2.4+m(),1.63+m()),t=e.attributes.uv;for(let e=0;e<4;e++)t.setXY(e,.16+t.getX(e)*.83,.527+t.getY(e)*.45);e.rotateX(m()*2.6-.87).rotateY(m()*6.28),y.push(e.translate(s.x+m()-.5,a+m()-.35,s.z+m()-.5))}}let b=new u(l(y),new a({side:2,uniforms:{leaves:{value:c(`tree_leaves.jpg`)}},vertexShader:`varying vec2 st; varying float sun;void main(){
      st=uv;sun=clamp(.27+.22*position.y+.18*normal.x,.15,1.);
      gl_Position=projectionMatrix*modelViewMatrix*instanceMatrix*vec4(position,1.);}`,fragmentShader:`uniform sampler2D leaves;varying vec2 st;varying float sun;
    void main(){
      vec3 leaf=texture2D(leaves,st,-.7).rgb;
      if(leaf.g<.013)discard;
      gl_FragColor=vec4(leaf*vec3(.38,.44,.39)*sun*sun+vec3(.002,.005,.006),1.);
      #include <colorspace_fragment>
    }`}),116),x=new u(l(_),new h({color:`#593d2a`}),116);for(let e=0;e<116;e++){let t=e%29*7.95-98+m()*4.7,r=[-42,-20,2,48][Math.floor(e/29)]+m()*1.5,i=e<29?.52+m()*.51:.69+m()*.56,a=e<29?1.32+m()*1.78:1.6+m()*2.1;n(t,a*.5,r,.26,a,.25,`#38281d`);let o=new v().makeRotationY(m()*6).scale(new f(i,i,i)).setPosition(t,a-.36,r);b.setMatrixAt(e,o),x.setMatrixAt(e,o)}e.add(x,b)}function T(e,n,i){let s=[];for(let n=0;n<4;n++){let i=n===3,o=[],c=[];function d(e,t){let n=new x(t);for(let t=0;t<e.attributes.position.count;t++){let r=e.attributes.normal,i=.55+.35*r.getY(t)+.1*r.getZ(t);c.push(n.r*i,n.g*i,n.b*i)}o.push(e)}function f(e,t,n,r,i,a,o){d(new m(r,i,a).translate(e,t,n),o)}let p=[`#cc1524`,`#8293a5`,`#e1dfd5`,`#fff1cf`][n],h=i?3.21:2.3,g=i?1.04:.9,_=i?2.53:1.49;f(0,.65,0,h*2,.72,g*2,p),f(h+.02,.69,0,.03,.24,.88,`#101319`),f(-h-.024,.59,0,.04,.18,.46,`#ffd165`),f(h+.038,.47,0,.04,.18,.46,`#ede0c9`),f(0,.35,0,2*h+.06,.16,g*2.03,`#232530`);let v=new m(2*h-.26,_-1,1.92*g),y=v.attributes.position;for(let e=0;e<y.count;e++){let t=+(y.getY(e)>0);y.setXYZ(e,y.getX(e)*(i?.991:.744)-(i?0:.16)-t*(i?.05:.28)*Math.sign(y.getX(e)),y.getY(e)+(_+1)/2,y.getZ(e)*(1-t*.12))}v.computeVertexNormals(),d(v,`#283950`);let b=i?h-.1:1.34;f(i?0:-.16,_,0,b*2,.105,1.76*g,i?`#c12822`:n?p:`#e0e4e8`),n===0&&f(.14,1.64,0,.31,.2,.68,`#ffffd3`);for(let e of[-1,1]){let n=e*g;for(let e of[-h*.62,h*.62])d(new t(.339,.339,.185,12).rotateX(Math.PI/2).translate(e,.341,n),`#101117`),d(new t(.196,.196,.018,12).rotateX(Math.PI/2).translate(e,.341,n*1.11),`#aab1be`);for(let e=0;e<(i?6:2);e++){let t=i?e-2.54:e*1.32-.9;f(t,(_+1)/2,n*.944,i?.89:1.15,_-1.19,.052,i?[`#45505d`,`#6f5b45`,`#394453`][e%3]:`#344b5d`),i&&(f(t,2.32,n*.978,.87,.046,.04,e===4?`#aa906e`:`#ffe5ae`),f(t,1.93,n*.981,.91,.036,.035,`#17202b`),f(t-.19,1.35,n*.982,.38,.46,.036,`#1c2330`),f(t+.29,1.59,n*.978,.04,.87,.04,`#948579`)),f(t,1.02,n,.99,.043,.035,`#c2c0ba`)}i&&(f(0,.84,n*1.01,6.4,.093,.035,`#9a1922`),f(0,.47,n*1.01,6.34,.07,.036,`#45424a`),f(2.41,1.4,n*1.023,.07,1.97,.035,`#1b2631`),f(.08,2.64,0,2.63,.16,1.38,`#98918b`)),f(h+.021,.79,n*.72,.055,.184,.38,`#fff9df`),f(-h-.021,.79,n*.71,.06,.21,.395,`#ff220e`),f(i?2.8:1.16,1.06,n*1.12,.16,.13,.2,p)}let S=l(o);S.setAttribute(`color`,new r(c,3));let C=new u(S,new a({vertexColors:!0,vertexShader:`varying vec3 paint;varying vec3 wp;varying vec3 N;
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
      }`}),14);C.frustumCulled=!1,e.add(C),s.push(C)}let c=new u(new o(5.3,2.5).rotateX(-Math.PI/2),new a({transparent:!0,depthWrite:!1,vertexShader:`varying vec2 st;void main(){st=uv;gl_Position=projectionMatrix*modelViewMatrix*instanceMatrix*vec4(position,1.);}`,fragmentShader:`varying vec2 st;void main(){vec2 d=abs(st-.5);gl_FragColor=vec4(.001,.002,.003,.85*(1.-smoothstep(.28,.5,max(d.x,d.y))));}`}),56);c.frustumCulled=!1,e.add(c);let d=new u(new o(1,1).rotateX(-Math.PI/2),new a({transparent:!0,depthWrite:!1,blending:2,vertexShader:`varying vec2 st;void main(){st=uv;gl_Position=projectionMatrix*modelViewMatrix*instanceMatrix*vec4(position,1.);}`,fragmentShader:`varying vec2 st;void main(){
      float d=abs(st.y-.5);float a=exp(-d*d*19.);
      vec3 glow=vec3(1.,.82,.54)*exp(-4.4*st.x)*a;
      gl_FragColor=vec4(glow,.56);}`}),56);d.frustumCulled=!1,e.add(d);let f=new v,p=new v().makeScale(8,1,3.2).setPosition(6.4,.03,0),h=0;return e=>{h+=e;for(let e=0;e<4;e++){let t=e%2?1:-1,r=e<2;for(let a=0;a<14;a++){let o=((a*20+e*37+Math.sin(a*31+e)*4+h*t*(7+e*1.25))%280+280)%280-140,l=(a+e)%4,u=(r?0:i(o))+(t<0?Math.PI:0);f.makeRotationY(u).setPosition(o,r?.14:6.94,(r?-31:n(o))+t*2.09),s[l].setMatrixAt(a,f),c.setMatrixAt(e*14+a,f),d.setMatrixAt(e*14+a,f.multiply(p))}}for(let e of[...s,d,c])e.instanceMatrix.needsUpdate=!0}}function E(e){let t=c(`central-bib.webp`),n=new o(1,1,320,110),r=n.attributes.position,i=n.attributes.uv;for(let e=0;e<r.count;e++){let t=i.getX(e),n=i.getY(e),a=(.5-t)*2.74,o=213-61*(1-p.smoothstep(n,.012,.196)),s=43+(n-.32)*o*.91;r.setXYZ(e,26+Math.sin(a)*o,s,-63.5+Math.cos(a)*o)}let s=new a({uniforms:{city:{value:t}},side:2,transparent:!0,depthWrite:!1,vertexShader:`varying vec2 st;
    void main(){st=uv;gl_Position=projectionMatrix*modelViewMatrix*vec4(position,1.);}`,fragmentShader:`varying vec2 st; uniform sampler2D city;
    void main(){
      vec3 c=texture2D(city,st,-.42).rgb;
      float bright=max(c.r,max(c.g,c.b));
      float a=smoothstep(.0,.045,min(st.x,1.-st.x));
      float haze=smoothstep(.65,1.,st.y)*(1.-smoothstep(.018,.12,bright));
      c*=vec3(.63,.64,.74)+.27*smoothstep(.12,.82,bright);
      gl_FragColor=vec4(c,a*(1.-haze)*(1.-smoothstep(.973,1.,st.y)));
      #include <colorspace_fragment>
    }`}),l=new g(n,s);return l.renderOrder=0,e.add(l),D(e)}function D(e){let t=c(`central-bib.webp`),n=[],i=[];function o(e,t,r,a,o,s,c,l=0){n.push(new v().makeRotationY(l).scale(new f(a,o,s)).setPosition(e,t,r)),i.push(new x(c))}let l=e=>21+9*Math.sin(e*.028)+52e-5*e*e,d=e=>-Math.atan(.252*Math.cos(e*.028)+.00104*e);for(let e=-142;e<=142;e+=4){let t=l(e),n=d(e);o(e,6.4,t,4.62,1.05,10,`#313039`,n);for(let r of[-1,1])o(e-r*Math.sin(n)*4.9,7.14,t-r*Math.cos(n)*4.9,4.6,.43,.16,`#796557`,n),o(e,6.25,t+r*5.1,4.6,.075,.08,`#ce7a3c`,n),o(e,6.95,t+r*2.28,1.74,.025,.09,`#ad9875`,n);(e%16==2||e%16==-14)&&(o(e,3,t,1.5,6,3.1,`#28212a`),o(e,9.05,t,.082,4.5,.08,`#ad7653`),o(e,11.3,t,.24,.11,2.36,`#ffd6a0`))}for(let e=0;e<23;e++){let t=-67+e*5,n=-9+.16*t;o(t,5.2,n,5.2,.55,4.2,`#554d47`,-.159),o(t,8,n,5.2,.27,4.6,`#293441`,-.159);for(let r=-2;r<=2;r++)o(t+r,6.61,n+.16*r-1.79,.975,2.13,.08,(e+r)%7?`#283242`:`#83674d`,-.159),o(t+r,7.54,n+.16*r-1.91,.98,.06,.12,`#ffdfad`,-.159);e%3==0&&o(t,2.58,n,.8,5.16,1.48,`#3d3540`)}let p=723,_=()=>(p=p*16807%0x7fffffff)/0x7fffffff,b=[],S=[];function C(e,t,n,r,i){let a=[.705,.809,.509,.249,.402,.869][Math.floor(_()*6)],s=.18+_()*.12,c=Math.min(1.4,n*.1),l=[[-n+c,-i],[n-c,-i],[n,-i+c],[n,i-c],[n-c,i],[-n+c,i],[-n,i-c],[-n,-i+c]];for(let n=0;n<8;n++){let i=l[n],o=l[(n+1)%8],c=Math.hypot(i[0]-o[0],i[1]-o[1]);for(let[n,l]of[[0,0],[1,0],[1,1],[1,1],[0,1],[0,0]]){let u=n?o:i;b.push(e+u[0],l*r,t+u[1]),S.push(a+n*c*.00152,s+l*r*.0047)}}let u=Math.abs(Math.round(e))%4;if(u===1||u===3)for(let a=-n+c;a<n-c;a+=u===1?1.32:2.31)o(e+a,r*.49,t-i-.18,.106,r*.98,.35,u===1?`#474656`:`#806859`);else for(let a=2.6;a<r-.5;a+=2.52)o(e,a,t-i-.18,2*(n-c),.14,.45,`#353745`);o(e,r,t,2*n+.18,.35,2*i+.18,`#414048`),o(e,r+.22,t,n*1.91,.32,i*1.88,`#222330`);let d=.4+_()*2.1;o(e-n*.29,r+d/2,t,n*.58,d,i*.83,`#37343b`),o(e-n*.29,r+d,t,n*.61,.15,i*.845,`#65616a`);for(let a of[-1,1])o(e,r+.33,t+i*a,2*n,.32,.17,`#484858`);d>1.5&&(o(e-n*.3,r+d+1.4,t,.072,3,.072,`#aaa3a1`),o(e-n*.3,r+d+2.9,t,.15,.14,.15,`#ff4723`));for(let i=0;i<2+u;i++){let a=t+(i-1.5)*1.32;o(e+n*.37,r+.72,a,n*.39,.79,1.1,`#383845`),o(e+n*.37,r+1.14,a,n*.35,.09,.92,`#171b25`);for(let t=-2;t<=2;t++)o(e+n*.37,r+1.2,a+t*.19,n*.34,.032,.036,`#615f5d`)}for(let a of[r-.3,2.2])o(e,a,t-i-.05,2*n-2*c,.085,.08,`#ffc87a`);for(let a of[-1,1])o(e+a*(n-c),r/2,t-i-.08,.15,r,.16,`#7c6b59`)}for(let e=0;e<23;e++){let t=-153+14*e,n=69+Math.sin(e*1.9)*9,r=4.7+_()*2,i=4+_()*12,a=4+_()*3;C(t,n,r,i,a),e%3==0&&C(t+1,n+1,r*.63,i+3+_()*7,a*.65)}for(let[e,t,n,r,i]of[[-63,4,13,14,8],[-26,43,18,9,6],[37,42,12,12,5],[71,12,11,18,8],[106,28,14,22,9]])C(e,t,n,r,i);let E=new y;E.setAttribute(`position`,new r(b,3)),E.setAttribute(`uv`,new r(S,2));let D=new a({side:2,uniforms:{city:{value:t}},vertexShader:`varying vec2 st;varying vec3 wp;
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
      }`});e.add(new g(E,D)),w(e,o);let O=[];for(let e=0;e<96;e++){let t=e*2.5-94;O.push(t,7.65,l(t)-5,t,1.8,49),e%5==0&&O.push(Math.round(t/12)*12,6.5,-37.1)}let k=new y;k.setAttribute(`position`,new r(O,3)),e.add(new s(k,new a({transparent:!0,blending:2,depthWrite:!1,vertexShader:`void main(){vec4 p=modelViewMatrix*vec4(position,1.);gl_Position=projectionMatrix*p;gl_PointSize=clamp(850./-p.z,5.,18.);}`,fragmentShader:`void main(){vec2 p=gl_PointCoord-.5;float d=dot(p,p);gl_FragColor=vec4(vec3(1.,.49,.13)*exp(-17.*d)*.46+vec3(1.,.84,.54)*exp(-126.*d),1.);}`})));let A=new u(new m,new h({fog:!1}),n.length);return n.forEach((e,t)=>{A.setMatrixAt(t,e),A.setColorAt(t,i[t])}),e.add(A),T(e,l,d)}export{S as i,D as n,C as r,E as t};