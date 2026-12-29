#version 300 es
// Anomaly, Blood v0.0.26, site/app/ex_hero_star.blood (MIT). See NOTICE.md.
precision highp float;
in vec2 v_uv;
out vec4 color;
uniform vec3 angles;
uniform vec4 pose;
uniform vec4 light;
mat2 turn(float a) { float c=cos(a), s=sin(a); return mat2(c,s,-s,c); }
vec3 local(vec3 p) {
  p.xy = turn(-angles.z)*p.xy;
  p.yz = turn(-angles.x)*p.yz;
  p.xz = turn(-angles.y)*p.xz;
  return p;
}
float jewel(vec3 p) {
  vec2 q = vec2(abs(p.x),p.y);
  const vec2 a = vec2(-.309017,-.951057), b = vec2(.809017,-.587785);
  q -= 2.*max(0.,dot(q,a))*a;
  q -= 2.*max(0.,dot(q,b))*b;
  q = vec2(sqrt(q.x*q.x+.0006),q.y-.935);
  const vec2 edge = vec2(.25,-.591);
  float d = length(q-edge*clamp(dot(q,edge)/dot(edge,edge),0.,1.))*sign(dot(q,vec2(.591,.25)));
  float crown = .13-.42*d-.065*dot(p.xy,p.xy);
  vec2 h = vec2(d,.88*(abs(p.z)-crown));
  return min(max(h.x,h.y),0.) + length(max(h,0.)) - .085;
}
float sq(float x) { return x*x; }
float highlight(vec3 v, vec3 dir, float shine) {
  return pow(max(0.,dot(v,normalize(dir))),shine);
}
vec3 ruby(vec3 p, vec3 n, float depth) {
  vec3 r = reflect(vec3(0,0,-1),n);
  float rim = pow(1.-clamp(n.z,0.,1.),2.);
  vec2 back = p.xy + depth*refract(vec3(0,0,-1),n,.67).xy;
  float caustic = exp(-22.*sq(length(back+vec2(-.13,.45))-.44));
  float red = .44 + .46*dot(n,normalize(vec3(-.7,.9,.5))) + .16*p.y;
  vec3 c = mix(vec3(.24,.001,.028),vec3(.99,.10,.19),clamp(red,0.,1.));
  c += vec3(.57,.047,.02)*caustic*(.76+.15*sin(light.x*2.3)+.35*light.y);
  c += vec3(.42,.036,.01)*highlight(n,vec3(.28,-.68,.65),9.);
  float strip = exp(-120.*sq(r.y-.29*r.x-.82))*smoothstep(.12,.6,-r.x);
  float edge = exp(-300.*sq(r.x+.24*r.y-.85))*smoothstep(-.65,.5,r.y);
  c += vec3(1.,.74,.67)*(strip+.82*edge+1.6*highlight(r,vec3(-.62,.58,.51),56.));
  c += vec3(1.,.32,.36)*(.78*rim+.31*highlight(r,vec3(.54,.89,.07),8.));
  c += vec3(1.,.84,.73)*light.z*(.14+exp(-24.*sq(p.x-.45*p.y+.12)));
  return c;
}
void main() {
  vec2 screen = v_uv * 2. - 1.;
  vec2 uv = screen*1.55;
  vec2 xy = (uv-pose.xy)/pose.z;
  mat3 basis = mat3(local(vec3(1,0,0)),local(vec3(0,1,0)),local(vec3(0,0,1)));
  vec3 origin = basis*vec3(xy,1.06), ray = -basis[2];
  color = vec4(0.);
  if (dot(xy,xy)<1.25) {
    float t = 0., closest = 1., hit = 0.;
    for (int i=0;i<36;i++) {
      float d = jewel(origin + ray*t);
      if (d<closest) { closest=d; hit=t; }
      if (d<.001 || t>2.12) break;
      t += d*.9;
    }
    float alpha = 1.-smoothstep(.001,pose.w,closest);
    if (alpha>0.) {
      vec3 p = origin + ray*hit;
      vec2 e = vec2(.009,0.);
      vec3 n = normalize(vec3(jewel(p+e.xyy)-jewel(p-e.xyy),
                              jewel(p+e.yxy)-jewel(p-e.yxy),
                              jewel(p+e.yyx)-jewel(p-e.yyx)))*basis;
      vec3 c = ruby(vec3(xy,1.06-hit),n,.22+abs(p.z));
      color = vec4(min(c,1.)*alpha,alpha);
    }
  }
  float f = light.w;
  if (f<1.) for (int i=0;i<5;i++) {
    float k = float(i);
    vec2 dir = turn(.84+k*1.02+.23*f)*vec2(1.,0.);
    vec2 v = uv-dir*(.57+(.87+.07*cos(k*3.))*(1.-sq(1.-f)));
    v.y += .42*f*f;
    float radius = (.069+.024*cos(k*3.))*sin(3.14159*pow(f,.63));
    float mask = 1.-smoothstep(radius-pose.w*.5,radius+pose.w*.5,length(v));
    vec3 bead = vec3(.95,.045,.12)+.86*exp(-1800.*dot(v+vec2(.02,-.023),v+vec2(.02,-.023)));
    color = mix(color,vec4(min(bead,1.),1.),mask*(1.-smoothstep(.75,1.,f)));
  }
}
