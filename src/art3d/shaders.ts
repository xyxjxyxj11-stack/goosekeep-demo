// The map and icons use exactly the same camera, pigments and lighting.
const light=`
const vec3 SUN=vec3(-0.5196,0.8020,0.2945);
vec3 sunSpace(vec3 p){
 vec3 x=normalize(vec3(SUN.z,0.,-SUN.x)), y=cross(SUN,x);
 return vec3(dot(x,p)*.092,dot(y,p)*.092,-dot(SUN,p)*.055);
}
`
export const vertex=`
precision highp float;
attribute vec3 pos,normal,color;
attribute float material;
uniform vec4 placement,rotation,view,frame;
uniform vec2 lens;
uniform float t;
uniform bool shadowPass;
varying vec3 world,nrm,base;
varying float kind;
`+light+`
void main(){
 vec3 a=pos,b=normal;
 if(material>8.5&&material<12.5){
  float side=sign(a.x);
  if(material<9.5||material>11.5){
   bool flying=material>11.5;
   float beat=flying?t*5.48+placement.y*2.28:t*8.95+placement.w*4.;
   float angle=flying?(.14+.754*sin(beat-.72*abs(a.x))):(.55+.505*sin(beat));
   vec2 pivot=flying?vec2(side*.072,0.):vec2(side*.25,.47);
   mat2 wing=mat2(cos(angle),side*sin(angle),-side*sin(angle),cos(angle));
   a.xy=pivot+wing*(a.xy-pivot);
   b.xy=wing*b.xy;
  }else if(material<10.5){
   float stride=t*8.95;
   a.z+=side*.142*sin(stride);
   a.y+=.095*max(0.,side*cos(stride));
  }else{
   float blink=smoothstep(.973,.999,cos(t*2.233+placement.w*8.));
   a.y=mix(a.y,.84,blink*.915);
  }
 }
 if(material>=3. && material<4.){
  float u=material-3.;
  a.z+=.163*sin(t*4.6-7.1*u)*u;
  a.y+=.066*cos(t*4.1-5.6*u)*u;
  b.x+=.51*cos(t*3.7-7.1*u)*u;
 }
 if(material>4.5&&material<5.5)a.y+=.068*sin(t*4.+13.*a.z+21.*a.x);
 mat2 rz=mat2(rotation.z,rotation.w,-rotation.w,rotation.z);
 mat2 ry=mat2(rotation.x,-rotation.y,rotation.y,rotation.x);
 a.xy=rz*a.xy;b.xy=rz*b.xy;
 a.xz=ry*a.xz;b.xz=ry*b.xz;
 vec3 p=a*placement.w+placement.xyz;
 world=p;nrm=b;base=color;kind=material;
 if(shadowPass)gl_Position=vec4(sunSpace(p),1.);
 else{
  float depth=p.x*view.x+p.z*view.y;
  float h=p.y-lens.y;
  vec2 proj=vec2(p.x*view.y-p.z*view.x,h*view.w-depth*view.z);
  float front=depth*view.w+h*view.z;
  float k=1.-front*lens.x;
  gl_Position=vec4(proj*frame.xy+frame.zw*k,lens.x>0.?1.02*k-.202:-front/48.,k);
 }
}`
export const depth=`
precision highp float;
void main(){
 float d=gl_FragCoord.z;
 float low=fract(d*255.);
 gl_FragColor=vec4(d-low/255.,low,0.,1.);
}`
export const fragment=`
precision highp float;
varying vec3 world,nrm,base;
varying float kind;
uniform vec4 view;
uniform float t;
uniform sampler2D shade,contact;
uniform vec3 eye;
uniform float alpha,dusk;
uniform vec3 torch,gate,school;
uniform vec4 moving[4];
float softShadow(vec2 point,vec4 actor){
 vec2 v=(point-actor.xy)*actor.z;
 return actor.w*max(0.,1.-dot(v,v));
}
uniform bool isolated;
`+light+`
float hash(vec2 p){
 vec3 q=fract(vec3(p.xyx)*vec3(.1031,.1030,.0973));
 q+=dot(q,q.yzx+33.33);return fract((q.x+q.y)*q.z);
}
float noise2d(vec2 p){
 vec2 a=floor(p),u=fract(p);
 u=u*u*(3.-2.*u);
 return mix(mix(hash(a),hash(a+vec2(1.,0.)),u.x),mix(hash(a+vec2(0.,1.)),hash(a+vec2(1.)),u.x),u.y);
}
float readShadow(vec2 uv,float z){
 vec4 v=texture2D(shade,uv);
 float depth=v.r+v.g/255.;
 return smoothstep(-.00032,.00032,z-depth);
}
float shadow(vec3 p,vec3 n,float cosine){
 if(isolated)return 0.;
 vec3 q=sunSpace(p+n*.016)*.5+.5;
 if(max(abs(q.x-.5),abs(q.y-.5))>.492)return 0.;
 float z=q.z-.00048-.00143*(1.-max(0.,cosine));
 vec2 uv=q.xy;
 float w=.00081;
 float penumbra=max(0.,q.z-dot(texture2D(shade,uv).rg,vec2(1.,.00392157)));
 w+=min(.0031,penumbra*.072);
 float r=readShadow(uv,z)*2.;
 r+=readShadow(uv+vec2(-.149,-.953)*w,z);
 r+=readShadow(uv+vec2(.887,.312)*w,z);
 r+=readShadow(uv+vec2(-.815,.474)*w,z);
 r+=readShadow(uv+vec2(.431,-.382)*w,z);
 r+=readShadow(uv+vec2(.218,.758)*w,z);
 r+=readShadow(uv+vec2(-.47,-.303)*w,z);
 if(r>.03&&r<7.96){
  r+=readShadow(uv+vec2(-.683,-.818)*w,z);
  r+=readShadow(uv+vec2(.668,.81)*w,z);
  r+=readShadow(uv+vec2(-.114,.354)*w,z);
  r+=readShadow(uv+vec2(.731,-.622)*w,z);
  r+=readShadow(uv+vec2(.02,-.346)*w,z);
  r+=readShadow(uv+vec2(.447,.08)*w,z);
  r+=readShadow(uv+vec2(-.671,.0)*w,z);
  r+=readShadow(uv+vec2(-.255,.897)*w,z);
  return r*.0625;
 }
 return r*.125;
}
float shore(vec2 p){
 p=abs(p)/5.07;
 vec2 q=p*p;q*=q;q*=q;
 return 5.07*(pow(q.x+q.y,.125)-1.);
}
float candle(vec3 pos,vec3 n){
 vec3 d=pos-world;
 float r=dot(d,d);
 return (.388+.735*max(dot(n,normalize(d)),0.))/(1.+2.7*r+1.25*r*r);
}
vec3 lake(vec3 p){
 vec2 q=p.xz;
 float d=shore(q);
 vec2 flow=vec2(t*.153,t*.096);
 float a=noise2d(q*1.183+flow),b=noise2d(q*vec2(2.37,8.6)-flow*1.344);
 float dist=d+.095*a+.071*b+.043*sin(7.*(q.x+q.y)+t*1.46);
 float depth=smoothstep(.12,6.2,dist+.85*a+.39*b);
 vec3 col=mix(vec3(.128,.844,.802),vec3(.034,.502,.735),depth);
 col=mix(col,vec3(.028,.365,.62),smoothstep(8.,17.,length(q)));
 col+=vec3(.122,.089,.054)*(a-.43)+vec3(.069,.078,.068)*(b-.5);
 float band=sin(12.5*d+1.9*a-1.46*t);
 float foam=(1.-smoothstep(.11,.241,dist))+
   .764*(1.-smoothstep(.012,.074,abs(dist-.389-.041*sin(2.2*t))))*smoothstep(.25,.574,a);
 col=mix(col,vec3(.764,1.,.958),min(.927,foam));
 col+=vec3(.041,.069,.054)*smoothstep(.59,1.,band)*(1.-smoothstep(.25,1.9,d));
 float glitter=noise2d(q*vec2(6.,14.)+vec2(t*.321,-t*.489));
 float glint=smoothstep(.718,.843,a*.287+b*.37+glitter*.343);
 col+=vec3(.452,.36,.334)*glint;
 // Two short ripples behind the yacht, projected on the horizontal water plane.
 vec2 wake=q-vec2(1.93+sin(t*.389)*1.17,7.21+cos(t*.389)*.431);
 float bow=length(vec2(wake.x*.682,wake.y-wake.x*.336));
 col+=vec3(.298,.302,.245)*(1.-smoothstep(.008,.048,abs(bow-.578-.043*sin(3.*t))))*smoothstep(.0,.37,b);
 col+=vec3(.163,.194,.165)*(1.-smoothstep(.01,.032,abs(bow-.763-.044*sin(3.*t-.748))))*smoothstep(.31,.69,a);
 float cloud=noise2d(q*.203-flow*.272);
 col+=vec3(.12,.16,.129)*smoothstep(.51,.946,cloud);
 return col;
}
void main(){
 vec3 n=normalize(nrm);
 float nl=dot(n,SUN);
 float occluded=shadow(world,n,nl);
 if(kind>6.5&&kind<7.5){
  vec3 water=lake(world);
  water*=1.-occluded*vec3(.48,.31,.165);
  vec3 moon=water*vec3(.229,.334,.589)+vec3(.015,.03,.087);
  moon+=vec3(.126,.226,.378)*smoothstep(.68,.865,water.r);
  vec3 horizon=mix(vec3(.647,.869,.937),vec3(.134,.247,.451),dusk);
  vec3 ocean=mix(water,moon,dusk);
  ocean=mix(ocean,horizon,smoothstep(13.,77.,length(world.xz)));
  ocean*=1.-.37*softShadow(world.xz,moving[3]);
  gl_FragColor=vec4(ocean,1.);return;
 }
 vec3 c=base;
 float ground=1.;
 if(!isolated&&max(abs(world.x),abs(world.z))<5.7){
  vec2 uv=world.xz/11.5+.5;
  float contactShade=texture2D(contact,uv).r;
  float ao=contactShade*(1.-smoothstep(.0,.61,world.y));
  ground*=1.-.56*ao;
  if(world.y<.136){
   float feet=softShadow(world.xz,moving[0])+softShadow(world.xz,moving[1])+softShadow(world.xz,moving[2]);
   ground*=1.-min(.411,feet);
  }
 }
 if(kind>5.5&&kind<6.5){
  float n1=noise2d(world.xz*2.87),n2=noise2d(world.xz*13.8);
  c*=.851+.143*n1+.075*n2;
  c+=vec3(.061,.029,-.02)*smoothstep(.43,.78,n1);
 }
 float light=max(0.,nl*.852+.148)*(1.-occluded*.965);
 vec3 sky=mix(vec3(.464,.348,.39),vec3(.561,.697,.834),.5+.5*n.y);
 vec3 bounce=vec3(.093,.069,.073)*(1.-max(n.y,0.));
 vec3 diff=sky+light*vec3(.609,.474,.337)+bounce;
 float metal=1.-step(.45,abs(kind-1.));
 float shine=max(dot(n,normalize(eye+SUN)),0.);
 vec3 col=c*diff;
 col+=vec3(1.,.971,.834)*(.086*pow(shine,18.)+.65*metal*pow(shine,39.))*(1.-occluded);
 float rim=pow(1.-clamp(dot(eye,n),0.,1.),3.)*max(n.y+.38,0.);
 col+=vec3(.132,.169,.19)*rim;
 col*=mix(vec3(.833,.867,.977),vec3(1.),1.-occluded);
 col*=ground;
 if(kind>1.5&&kind<2.5)col=mix(col,c*vec3(1.14,1.08,1.),.818);
 if(dusk>.0){
  vec3 moon=vec3(.271,.414,.731)*col+vec3(.041,.038,.117);
  moon+=vec3(.055,.091,.169)*rim;
  float pool=1.363*candle(torch,n)+1.32*candle(gate,n)+1.044*candle(school,n);
  moon+=(vec3(.839,.412,.118)*c+vec3(.356,.113,.026))*pool;
  if(kind>=12.98&&kind<14.){
   float burner=.76+.126*sin(2.8*t)+.056*sin(7.6*t);
   float fabric=.175+.849*smoothstep(.025,.683,kind-13.);
   moon+=vec3(1.49,.662,.173)*c*burner*fabric;
  }
  if(kind>7.5&&kind<8.5)moon=vec3(1.23,.637,.147)+c*.23;
  if(abs(kind-2.)<.49)moon=c.r>.812?vec3(1.53,1.14,.39):c*vec3(.73,.941,1.114);
  if(abs(kind-1.)<.49)moon+=vec3(.273,.117,.026)*c;
  col=mix(col,moon,dusk);
 }
 if(!isolated){
  float mist=smoothstep(6.91,18.,length(world.xz))*.45;
  col=mix(col,mix(vec3(.479,.869,.941),vec3(.119,.209,.486),dusk),mist);
  float distant=smoothstep(18.,52.,length(world.xz))*(1.-smoothstep(2.1,6.5,world.y));
  col=mix(col,mix(vec3(.608,.851,.924),vec3(.134,.247,.451),dusk),distant*.847);
 }
 // Roll off sunlit porcelain highlights before conversion to display RGB.
 vec3 high=max(vec3(0.),col-.846);
 col=min(col,vec3(.846))+.179*(1.-exp(-high*5.56));
 gl_FragColor=vec4(col,alpha);
}`
