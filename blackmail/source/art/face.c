// noir portraits: a head built from soft shapes, one hard light, everything else in the dark
#include <stdio.h>
#include <stdlib.h>
#include <math.h>
typedef struct{float x,y,z;}V;
static V v(float x,float y,float z){V a={x,y,z};return a;}
static V add(V a,V b){return v(a.x+b.x,a.y+b.y,a.z+b.z);} static V sub(V a,V b){return v(a.x-b.x,a.y-b.y,a.z-b.z);} static V mul(V a,float s){return v(a.x*s,a.y*s,a.z*s);}
static float dot(V a,V b){return a.x*b.x+a.y*b.y+a.z*b.z;} static float len(V a){return sqrtf(dot(a,a));} static V nrm(V a){return mul(a,1/len(a));}
static float mn(float a,float b){return a<b?a:b;} static float mx(float a,float b){return a>b?a:b;} static float cl(float a,float l,float h){return a<l?l:a>h?h:a;}
static float smin(float a,float b,float k){float h=cl(.5f+.5f*(b-a)/k,0,1);return b+(a-b)*h-k*h*(1-h);} static float smax(float a,float b,float k){return -smin(-a,-b,k);}
static float ell(V p,V c,V r){V q=sub(p,c);V a=v(q.x/r.x,q.y/r.y,q.z/r.z);float k=len(a);V b=v(a.x/r.x,a.y/r.y,a.z/r.z);float m=len(b);return m<1e-5f?-mn(r.x,mn(r.y,r.z)):k*(k-1)/m;}
static float cap(V p,V a,V b,float r1,float r2){V pa=sub(p,a),ba=sub(b,a);float h=cl(dot(pa,ba)/dot(ba,ba),0,1);return len(sub(pa,mul(ba,h)))-(r1+(r2-r1)*h);}
static float hs(int x,int y,int z){unsigned h=x*374761393u+y*668265263u+z*2147483647u;h=(h^(h>>13))*1274126177u;return ((h^(h>>16))&0xffff)/65535.f;}
static float noise(V p){int x=floorf(p.x),y=floorf(p.y),z=floorf(p.z);float a=p.x-x,b=p.y-y,c=p.z-z;a=a*a*(3-2*a);b=b*b*(3-2*b);c=c*c*(3-2*c);float r=0;for(int i=0;i<8;i++)r+=hs(x+(i&1),y+(i>>1&1),z+(i>>2))*((i&1)?a:1-a)*((i>>1&1)?b:1-b)*((i>>2)?c:1-c);return r;}
static int W_;static float yaw,pit; static int mat;
static V rot(V p){float c=cosf(yaw),s=sinf(yaw);V q=v(p.x*c-p.z*s,p.y,p.x*s+p.z*c);c=cosf(pit);s=sinf(pit);return v(q.x,q.y*c-q.z*s,q.y*s+q.z*c);}
static float map(V w){
 V p=rot(w),a=v(fabsf(p.x),p.y,p.z);int g=W_;
 float gaunt=g==4?1:0,d=ell(p,v(0,.2,-.05),v(.76,.93,.9));
 d=smin(d,ell(p,v(0,-.5,.2),v(.5-.04f*gaunt,.55,.56)),.3);
 d=smin(d,ell(a,v(.25,.25,.72),v(.3,.09,.15)),.13);
 d=smin(d,ell(a,v(.42,-.14,.5),v(.2,.13,.2)),.26);
 d=smin(d,ell(p,v(0,-.86,.52),v(.2,.15,.2)),.18);
 if(gaunt)d=smax(d,-(len(sub(a,v(.58,-.45,.62)))-.24f),.2);
 d=smax(d,-(len(sub(a,v(.29,.06,.93)))-(.235f+.03f*gaunt)),.15);
 d=smin(d,cap(p,v(0,.16,.8),v(0,-.19,1.02),.06,.105),.09); d=smin(d,len(sub(a,v(.09,-.22,.93)))-.065f,.06);
 d=smin(d,ell(p,v(0,-.455,.8),v(.23,.05,.09)),.06); d=smin(d,ell(p,v(0,-.55,.79),v(.19,.055,.09)),.06); d=smax(d,-ell(p,v(0,-.502,.9),v(.25,.014,.14)),.03);
 d=smin(d,ell(a,v(.78,.02,-.05),v(.07,.21,.14)),.06);
 d=smin(d,cap(w,v(0,-.7,-.2),v(0,-1.8,-.3),.4,.46),.16);
 d+=(noise(mul(p,30))-.5f)*.0045f+(noise(mul(p,9))-.5f)*.008f; mat=0;
 float e=len(sub(a,v(.29,.06,.6)))-.135f; if(e<d){d=e;mat=1;}
 float s=smin(ell(w,v(0,-2.45,-.3),v(1.75,.95,.75)),cap(w,v(0,-1.45,-.25),v(0,-1.9,-.25),.5,.7),.3)+(noise(mul(w,4))-.5f)*.07f; if(s<d){d=s;mat=2;}
 float h=9;
 if(g==0){ h=ell(p,v(0,.2,-.12),v(.93,1.06,1.0)); h=smin(h,ell(v(fabsf(p.x),p.y,p.z),v(.62,-.95,-.1),v(.36,1.25,.5)),.25); h=smax(h,-ell(p,v(.05,-.25,.95),v(.55,.98,.75)),.08); h+=(noise(v(p.x*26,p.y*2.2f,p.z*26))-.5f)*.09f; }
 if(g==1){ h=ell(p,v(0,-.55,.27),v(.6,.62,.66)); h=smax(h,p.y+.12f+.35f*fabsf(p.x)*0-.0f,.1); h=smax(h,-(ell(p,v(0,-.3,1.0),v(.27,.2,.3))),.1); h+=(noise(mul(p,30))-.5f)*.11f; float t=smax(ell(p,v(0,.24,-.1),v(.81,.95,.95)),-(p.y-.62f+.3f*(p.z<0?p.z:0)),.05)+(noise(mul(p,34))-.5f)*.05f; h=mn(h,t);}
 if(g==2){ float o=ell(p,v(0,.12,-.2),v(1.12,1.32,1.2)); h=fabsf(o+.05f)-.05f; h=smax(h,-ell(p,v(0,-.12,1.05),v(.72,1.0,.95)),.09); h=smin(h,ell(w,v(0,-1.6,-.2),v(1.05,.45,.8)),.35); h+=(noise(mul(p,5))-.5f)*.09f; }
 if(g==3){ V q=p; q.y-=.62f+.10f*p.z-.12f*p.x*p.x; float r=sqrtf(q.x*q.x*.95f+q.z*q.z*.8f); float br=mx(r-1.38f,fabsf(q.y)-.025f)-.02f; float cr=ell(p,v(0,.82,-.06),v(.82,.75,.92)); cr=smax(cr,-ell(p,v(0,1.65,.1),v(.2,.35,.8)),.2); cr=smax(cr,.6f-p.y,.04); h=smin(br,cr,.05);}
 if(g==5){ h=d; h=mat==0?d-.045f+(sinf(p.y*70)*.004f):9; float sl=mx(fabsf(p.y-.07f)-.15f+.12f*fabsf(p.x)*0,fabsf(p.x)-.56f); if(sl<0&&p.z>0)h=smax(h,-sl*.9f+0,.02); if(p.y<-1.3f)h=9; }
 if(h<d){d=h;mat=g==0||g==1?3:g==5?5:4;}
 return d*.75f;}
static V nor(V p){float e=.0018f;float a=map(p);return nrm(v(map(v(p.x+e,p.y,p.z))-a,map(v(p.x,p.y+e,p.z))-a,map(v(p.x,p.y,p.z+e))-a));}
static float shd(V p,V l){float t=.04f,r=1;for(int i=0;i<70;i++){float h=map(add(p,mul(l,t)));if(h<.0015f)return 0;r=mn(r,14*h/t);t+=cl(h,.02f,.2f);if(t>6)break;}return r;}
int main(int c,char**a){W_=atoi(a[1]);int W=atoi(a[2]),H=atoi(a[3]);float cx=atof(a[4]),cy=atof(a[5]),zm=atof(a[6]);yaw=atof(a[7]);pit=atof(a[8]);V L=nrm(v(atof(a[9]),atof(a[10]),atof(a[11])));V R=nrm(v(-L.x*1.2f,.35f,-.75f));
 unsigned char*o=malloc(W*H);
 for(int y=0;y<H;y++)for(int x=0;x<W;x++){float acc=0;for(int q=0;q<4;q++){float u=((x+(q&1)*.5f+.25f)/W-.5f)*W/H*zm+cx,w=(.5f-(y+(q>>1)*.5f+.25f)/H)*zm+cy;V ro=v(cx*.4f,cy*.6f,9),rd=nrm(sub(v(u,w,0),ro));float t=6.5f;int hit=0;for(int i=0;i<110;i++){float d=map(add(ro,mul(rd,t)));if(d<.001f){hit=1;break;}t+=d;if(t>13)break;}
  float g=.0f; if(hit){V p=add(ro,mul(rd,t));map(p);int m=mat;V n=nor(p);float al[]={.62,.10,.045,.02,.035,.05};float df=mx(0,dot(n,L)),s=df>0?shd(add(p,mul(n,.01f)),L):0;V hv=nrm(sub(L,rd));float sp=powf(mx(0,dot(n,hv)),m==1?120:m==0?18:26)*(m==1?2.2f:m==0?.16f:.07f);
   float ao=cl(map(add(p,mul(n,.14f)))/.105f,0,1);
   if(m==1){V z=rot(p);float ex=fabsf(z.x)-.29f,ey=z.y-.05f,r=sqrtf(ex*ex+ey*ey);if(r<.075f)al[1]=.06;if(ey>.055f||ey<-.075f)al[1]=.3;}
   float rim=powf(1-mx(0,-dot(n,rd)),3)*mx(0,dot(n,R)+.25f)*shd(add(p,mul(n,.02f)),R); g=al[m]*df*s*1.5f+sp*s+al[m]*.007f*ao+rim*(W_==2?.5f:m==0?.3f:.22f);}
  else{float r=sqrtf((u-.3f)*(u-.3f)+(w-.2f)*(w-.2f));g=.012f*mx(0,1-r/3.2f);}
  acc+=g;}
  acc/=4;acc=acc/(1+acc*.35f);o[y*W+x]=(unsigned char)(255*powf(cl(acc,0,1),1/2.0f));}
 fwrite(o,1,W*H,stdout);}
