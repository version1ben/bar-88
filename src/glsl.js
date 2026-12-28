// Shared shader snippets
export const NOISE=`
float h11(float p){p=fract(p*.1031);p*=p+33.33;p*=p+p;return fract(p);}
float h21(vec2 p){vec3 q=fract(vec3(p.xyx)*.1031);q+=dot(q,q.yzx+33.33);return fract((q.x+q.y)*q.z);}
vec2 h22(vec2 p){vec3 q=fract(vec3(p.xyx)*vec3(.1031,.1030,.0973));q+=dot(q,q.yzx+33.33);return fract((q.xx+q.yz)*q.zy);}
float vn(vec2 p){vec2 i=floor(p),f=fract(p);f=f*f*(3.-2.*f);return mix(mix(h21(i),h21(i+vec2(1,0)),f.x),mix(h21(i+vec2(0,1)),h21(i+vec2(1,1)),f.x),f.y);}
float fbm(vec2 p){float a=.5,s=0.;for(int i=0;i<4;i++){s+=a*vn(p);p=p*2.03+17.1;a*=.5;}return s;}
`;
// The blue neon haze. Everything outside fades into this so the city never ends.
export const HAZE=`
uniform float uT;
vec3 hazeCol(vec3 d){
  float h=d.y,az=atan(d.z,d.x);
  vec3 c=mix(vec3(.026,.092,.27),vec3(.007,.020,.062),smoothstep(-.02,.5,h));
  c=mix(c,vec3(.060,.215,.62),smoothstep(.06,-.8,h)*.75);
  float n=fbm(vec2(az*2.3+uT*.004,h*4.-uT*.006));
  c*=.62+.8*n;
  c+=vec3(.16,.018,.12)*smoothstep(.55,.8,fbm(vec2(az*1.7+9.,h*2.6)))*smoothstep(.35,-.1,h)*.55;
  c+=vec3(.02,.10,.24)*exp(-abs(h+.02)*9.)*.9;
  return c;
}
float hazeAmt(float dist,float y){return 1.-exp(-pow(dist*.0031*mix(1.25,.75,smoothstep(-200.,120.,y)),1.15));}
`;
