// Proyección de piezas de papel en perspectiva. Unidades en píxeles del plano focal.
#include <algorithm>
#include <cstdio>
#include <cmath>
#include <vector>
#include <string>
#include <map>
#include <fstream>
#ifdef RPP_DISPATCH
#include <dispatch/dispatch.h>
#endif
using namespace std;
struct V {float x,y,z;
 V operator+(V o)const{return{x+o.x,y+o.y,z+o.z};}
 V operator-(V o)const{return{x-o.x,y-o.y,z-o.z};}
 V operator*(float s)const{return{x*s,y*s,z*s};}
 V rot(float a,float b,float c)const{a*=M_PI/180;b*=M_PI/180;c*=M_PI/180;
 float Y=y*cosf(a)-z*sinf(a),Z=z*cosf(a)+y*sinf(a),X=x*cosf(b)+Z*sinf(b);
 return{X*cosf(c)-Y*sinf(c),Y*cosf(c)+X*sinf(c),Z*cosf(b)-x*sinf(b)};}
 V cross(V o)const{return{y*o.z-z*o.y,z*o.x-x*o.z,x*o.y-y*o.x};}
 float dot(V o)const{return x*o.x+y*o.y+z*o.z;}
};
struct Pix{unsigned char r,g,b,a;};
struct Tex{int w,h;vector<Pix> p;};
map<string,vector<Tex>> images;
string folder;
vector<Tex>& texture(string id){
 auto &m=images[id]; if(!m.empty())return m;
 ifstream f(folder+"/"+id+".bin",ios::binary);int w=0,h=0;f.read((char*)&w,4);f.read((char*)&h,4); if(!w)abort();
 Tex t{w,h,vector<Pix>(w*h)};f.read((char*)t.p.data(),w*h*4);
 for(auto &p:t.p){p.r=p.r*p.a/255;p.g=p.g*p.a/255;p.b=p.b*p.a/255;}
 m.push_back(std::move(t));
 while(w>4&&h>4){
 int a=w/2,b=h/2;Tex sm{a,b,vector<Pix>(a*b)};auto src=(unsigned char*)m.back().p.data(),dst=(unsigned char*)sm.p.data();
 for(int j=0;j<b;j++)for(int i=0;i<a;i++)for(int k=0;k<4;k++){int n=(2*j*w+2*i)*4+k;*dst++=(src[n]+src[n+4]+src[n+4*w]+src[n+4*w+4]+2)/4;}
 m.push_back(std::move(sm));w=a;h=b;
 }
 return m;
}
int W,H;float S;vector<Pix> frame;
struct Part{Tex *tex,*next;float frac;V U,VV,N;int l,r,t,b;float opacity,shade,cut;bool logo;};
vector<Part> scene;
void add(string id,float x,float y,float z,float w,float h,float a,float b,float c,float alpha,float shade,float blur,float cut,V cam,V angle,float zoom,bool overlay){
 if(w<0.01||h<0.01||alpha<=0)return;
 auto &m=texture(id);
 auto trans=[&](V p){return overlay?p:p.rot(angle.x,angle.y,angle.z);};
 float focal=1510;
 V o=trans(V{x,y,z}-(overlay?V{}:cam)),u=trans(V{w,0,0}.rot(a,b,c)),v=trans(V{0,h,0}.rot(a,b,c));
 o.z-=overlay?focal:focal/zoom; o=o-u*.5f-v*.5f;
 auto proj=[&](V p)->V{return{p.x*S*focal-p.z*(W*.5f),p.y*S*focal-p.z*(H*.5f),-p.z};};
 o=proj(o);u=proj(u);v=proj(v);
 float X=W,Y=H,R=0,B=0;
 for(V p:{o,o+u,o+v,o+u+v}){if(p.z<50){X=0;Y=0;R=W;B=H;break;}X=min(X,p.x/p.z);Y=min(Y,p.y/p.z);R=max(R,p.x/p.z);B=max(B,p.y/p.z);}
 X=max(0.f,X);Y=max(0.f,Y); R=min(float(W),R); B=min(float(H),B); if(R<=X||B<=Y)return;
 float lvl=log2f(max(1.f,m[0].w*(o.z+.5f*(u.z+v.z))/(w*focal*S)*max(1.f,blur*S)));
 lvl=std::clamp(lvl-.23f,0.f,float(m.size()-1));int idx=(int)lvl;float frac=lvl-idx;
 float sign=u.cross(v).dot(o)>0?1:-1;scene.push_back({&m[idx],&m[min(idx+1,(int)m.size()-1)],frac,v.cross(o)*sign,o.cross(u)*sign,u.cross(v)*sign,int(X),min(W,int(R+1)),int(Y),min(H,int(B+1)),alpha,shade,cut,id=="logo"});
}
void line(void*,size_t j){
 Pix* row=frame.data()+j*W;float y=j+.5f;
 for(auto& s:scene){
 if(j<s.t||j>=s.b)continue;
 auto &im=*s.tex;
 float U=s.U.y*y+s.U.z,A=s.VV.y*y+s.VV.z,N=s.N.y*y+s.N.z;
 for(int i=s.l;i<s.r;i++){
 float x=i+.5f,k=1.f/(N+s.N.x*x),u=(U+s.U.x*x)*k,v=(A+s.VV.x*x)*k;
 if(!(k>0 && u>=0 && u<s.cut && v>=0 && v<1))continue;
 float xx=u*(im.w-1),yy=v*(im.h-1);int ix=min(im.w-2,int(xx)),iy=min(im.h-2,int(yy));
 auto* p=(unsigned char*)&im.p[iy*im.w+ix];int st=im.w*4;
 float fx=xx-ix,fy=yy-iy;
 auto interp=[&](int t){return (p[t]*(1-fx)+p[t+4]*fx)*(1-fy)+(p[st+t]*(1-fx)+p[st+t+4]*fx)*fy;};
 auto &n=*s.next;
 float xx2=u*(n.w-1),yy2=v*(n.h-1);int x2=min(n.w-2,int(xx2)),y2=min(n.h-2,int(yy2));float dx=xx2-x2,dy=yy2-y2;
 auto *q=(unsigned char*)&n.p[y2*n.w+x2];int st2=n.w*4;
 auto sample=[&](int t){float a=interp(t);if(s.frac<.01f)return a;float b=(q[t]*(1-dx)+q[t+4]*dx)*(1-dy)+(q[st2+t]*(1-dx)+q[st2+t+4]*dx)*dy;return a+(b-a)*s.frac;};
 float al=sample(3)*s.opacity;if(al<=0)continue;
 if(s.logo && al>0)row[i].a=0;float m=1-al*(1.f/255);auto *buf=(unsigned char*)&row[i];
 if(s.shade<0){buf[0]=buf[0]*m+al*.112f;buf[1]=buf[1]*m+al*.066f;buf[2]=buf[2]*m+al*.031f;}
 else for(int t=0;t<3;t++)buf[t]=min(255.f,buf[t]*m+sample(t)*s.opacity*s.shade+.5f);
 }}
 unsigned seed=7919*j+13;
 for(int i=0;i<W;i++){
 seed=1664525*seed+1013904223;
 float x=i*1.f/W-.45f,v=y/H-.38f;
 if(row[i].a==0){row[i].a=255;continue;}
 float gain=1.022f-.224f*(x*x+v*v),grain=((int)(seed>>24)-127)*.024f;
 for(int k=0;k<3;k++){auto &c=((unsigned char*)&row[i])[k];c=clamp(int(c*gain+grain+.5f),0,255);} row[i].a=255;
 }
}
int main(int argc,char**argv){
 folder=argv[1];W=atoi(argv[2]);H=argc>3?atoi(argv[3]):W*16/9;S=min(W,H)/1080.f;frame.resize(W*H);ifstream f(folder+"/plan");int frameid,n;V cam,angle;float zoom;
 vector<unsigned short> sum(W*H*4);int count=0;while(f>>frameid>>cam.x>>cam.y>>cam.z>>angle.x>>angle.y>>angle.z>>zoom>>n){
 scene.clear();std::fill(frame.begin(),frame.end(),Pix{235,224,203,255});
 for(int i=0;i<n;i++){string id;float x,y,z,w,h,a,b,c,opacity,shadow,cut,blur;int flat;
 f>>id>>x>>y>>z>>w>>h>>a>>b>>c>>opacity>>shadow>>cut>>blur>>flat;
 if(id=="logo")shadow=0;
 if(shadow>0){
 add(id,x+shadow*.63,y+shadow,z-.5,w,h,a,b,c,opacity*.32,-1,max(3.f,shadow*.68f),cut,cam,angle,zoom,flat);
 add(id,x+shadow*.24,y+shadow*.42,z-.2,w,h,a,b,c,opacity*.17,-1,max(2.f,shadow*.24f),cut,cam,angle,zoom,flat);}
 add(id,x,y,z,w,h,a,b,c,opacity,1,blur,cut,cam,angle,zoom,flat);
 }
#ifdef RPP_DISPATCH
 dispatch_apply(H,dispatch_get_global_queue(QOS_CLASS_USER_INITIATED,0),^(size_t j){line(nullptr,j);});
#else
 #ifdef _OPENMP
 #pragma omp parallel for schedule(static)
 #endif
 for(int j=0;j<H;++j)line(nullptr,j);
#endif
 if(frameid<0 || count>0){auto *src=(unsigned char*)frame.data();count++;
 if(frameid<0){for(int i=0;i<W*H*4;i++)sum[i]+=src[i];continue;}
 for(int i=0;i<W*H*4;i++){src[i]=(sum[i]+src[i]+count/2)/count;sum[i]=0;}count=0;}
 fwrite(frame.data(),4,W*H,stdout);
 }
}
