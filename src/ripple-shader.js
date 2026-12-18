import { bins, capacity, cellsPerUnit, lifetime } from './ripples.mjs'

// Coordinates are on the lake, in the same basis as the sky reflection.
// Combine slopes before sampling that reflection once, even where waves meet.
// ink channels are the trough, the sky-facing lip, and white pin lights.
export const rippleShader = `
 const mat2 waterBasis=mat2(-.56,.83,.83,.56);
 uniform vec4 pulses[${capacity}];
 uniform int pulseCount;
 uniform int pulseX[${bins}],pulseZ[${bins}];
 int nearby(vec2 point){
   ivec2 cell=ivec2(clamp(point*${cellsPerUnit}.+${bins / 2}.,0.,${bins - 1}.));
   return pulseX[cell.x] & pulseZ[cell.y];
 }

 float stroke(float d,float width,float aa){
   return 1.-smoothstep(max(0.,width-aa),width+aa,abs(d));
 }

 // A drop flies up, stretches along its velocity and falls back to the surface.
 void bead(vec2 p,float t,vec2 landing,float height,float r,float aa,inout vec3 ink){
   if(t<0.||t>1.)return;
   vec2 v=landing+vec2(0.,4.*height*(1.-2.*t));
   vec2 d=p-landing*t-vec2(0.,4.*height*t*(1.-t));
   d-=v*dot(v,d)*(.62/(.49+dot(v,v)));
   float radius=r*(1.-.42*t);
   float outside=stroke(length(d),radius+aa*.5,aa);
   float inside=stroke(length(d-vec2(-.21,.26)*radius),radius*.72,aa);
   ink=max(ink,vec3(.5*outside,.96*outside,inside)*(1.-smoothstep(.82,1.,t)));
 }

 void waterDrops(vec2 q,float swell,float aa,int mask,inout vec2 bend,inout vec3 ink){
   for(int i=0;i<${capacity};++i){
     if(mask==0)break;
     bool present=(mask & 1)!=0;
     mask >>= 1;
     if(!present)continue;
     vec4 tap=pulses[i];
     vec2 p=q-waterBasis*tap.xy;
     float age=tap.z;
     float radius=.034+.69*age/(.83+.5*age);
     float bound=max(.36,radius+.15);
     if(dot(p,p)>bound*bound)continue;

     float phase=tap.w;
     vec2 lean=vec2(cos(phase),sin(phase));
     if(age<.69){
       float side=lean.x<0.?-1.:1.;
       vec2 fall=vec2(.075*lean.x,.013);
       bead(p,age/.44,fall,.264+.033*lean.y,.026,aa,ink);
       bead(p,age/.32,vec2(-.23*side,.047),.124+.027*lean.x,.017,aa,ink);
       bead(p,age/.36,vec2(.24*side,-.049),.181-.02*lean.y,.02,aa,ink);
       bead(p,(age-.05)/.23,vec2(-.104*side,-.094),.077,.012,aa,ink);
       // One last dimple when the central bead returns.
       float back=smoothstep(.39,.45,age)*(1.-smoothstep(.45,.69,age));
       vec2 delta=p-fall;
       float rim=length(delta)-.016-.51*max(0.,age-.43);
       float kiss=back*stroke(rim,.009,aa)*smoothstep(.004,.045,abs(delta.y+.45*delta.x));
       ink.xy+=vec2(.28*back*stroke(rim+.015,.012,aa),.8*kiss);
     }

     float echoAge=max(0.,age-.16);
     float echo=.02+.55*echoAge/(.83+.5*echoAge);
     float dist=length(p);
     if(dist>radius+.15||dist<echo-.11)continue;
     vec2 normal=p/max(.001,dist);
     float weight=1.-smoothstep(.2,${(lifetime / 1000).toFixed(3)},age);
     float follow=smoothstep(.16,.28,age)*.54;
     // Break a crest into tapered strokes along the existing lake current.
     float flow=dot(normal,lean);
     float grain=n((p*.37+normal*.18)*vec2(11.,16.)+lean*6.+age*.28);
     float brush=grain*.64+swell*.45+.11*flow;
     float split=smoothstep(.49,.83,brush);
     float catchLight=smoothstep(.16,.68,abs(normal.y-.31*flow));
     float ridge=dist-radius+(.012+.041*radius)*(brush-.63)+.015*age*flow;
     float trail=dist-echo+(.56-grain)*.03-.008*age*normal.x;
     float width=mix(.016,.006,smoothstep(0.,.95,age));
     float lip=stroke(ridge,width*(.32+split),aa);
     float inner=stroke(trail,width*.72,aa)*follow;
     float shade=stroke(ridge+.024,.016,aa)+follow*stroke(trail+.024,.014,aa);
     float facing=.34+.66*catchLight;
     float sky=lip*(.04+.98*split)+inner*(1.-.94*split);
     float flash=lip*smoothstep(.73,.92,brush)*facing+inner*(1.-smoothstep(.29,.57,brush))*.56;
     ink.xy+=weight*vec2(.45*shade*(.09+.91*split),sky*facing);
     ink.z=max(ink.z,min(1.,weight*flash));
     float slope=stroke(ridge-.012,.053,aa)-stroke(ridge+.04,.048,aa);
     slope+=follow*(stroke(trail,.04,aa)-stroke(trail+.033,.037,aa));
     bend+=normal*slope*weight*.137;
   }
 }
`
