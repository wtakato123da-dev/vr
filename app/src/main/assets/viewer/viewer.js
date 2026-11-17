var sr={LEFT:0,MIDDLE:1,RIGHT:2,ROTATE:0,DOLLY:1,PAN:2},rr={ROTATE:0,PAN:1,DOLLY_PAN:2,DOLLY_ROTATE:3},j0=0,jd=1,$0=2;var fl=1,Z0=2,Bo=3,Qi=0,rn=1,Mn=2,Ur=0,ko=1,es=2,$d=3,Zd=4,K0=5;var Dr=100,J0=101,Q0=102,eg=103,tg=104,ng=200,ig=201,sg=202,rg=203,Kd=204,Jd=205,og=206,ag=207,lg=208,cg=209,hg=210,ug=211,dg=212,fg=213,pg=214,Dc=0,Oc=1,Fc=2,So=3,Bc=4,kc=5,Hc=6,Vc=7,Qd=0,mg=1,gg=2,ts=0,ef=1,tf=2,nf=3,sf=4,rf=5,of=6,af=7,Bd="attached",_g="detached",lf=300,Or=301,Ho=302,oh=303,ah=304,Ii=1e3,fi=1001,bo=1002,Xt=1003,lh=1004;var Fr=1005;var tn=1006,Vo=1007;var _i=1008;var Zn=1009,cf=1010,hf=1011,zo=1012,ch=1013,Oi=1014,oi=1015,Fi=1016,hh=1017,uh=1018,Br=1020,uf=35902,df=35899,ff=1021,pf=1022,vi=1023,As=1026,Fs=1027,dh=1028,fh=1029,or=1030,ph=1031;var mh=1033,pl=33776,ml=33777,gl=33778,_l=33779,gh=35840,_h=35841,vh=35842,xh=35843,yh=36196,Mh=37492,Eh=37496,Sh=37488,bh=37489,vl=37490,Th=37491,wh=37808,Ah=37809,Rh=37810,Lh=37811,Ch=37812,Ih=37813,Ph=37814,Nh=37815,Uh=37816,Dh=37817,Oh=37818,Fh=37819,Bh=37820,kh=37821,Hh=36492,Vh=36494,zh=36495,Gh=36283,Wh=36284,xl=36285,Xh=36286,vg=2200,xg=2201,yg=2202,wr=2300,Ar=2301,Nc=2302,kd=2303,Sr=2400,br=2401,Ba=2402,qh=2500,Mg=2501,mf=0,yl=1,Go=2,Eg=3200;var Wo=0,Sg=1,Bs="",Nt="srgb",kn="srgb-linear",ka="linear",yt="srgb";var Uc=7680;var bg=519,Tg=512,wg=513,Ag=514,gf=515,Rg=516,Lg=517,_f=518,vf=519,xf=35044,yf=35048;var Mf="300 es",pi=2e3,To=2001;function By(n){for(let e=n.length-1;e>=0;--e)if(n[e]>=65535)return!0;return!1}function ky(n){return ArrayBuffer.isView(n)&&!(n instanceof DataView)}function wo(n){return document.createElementNS("http://www.w3.org/1999/xhtml",n)}function Cg(){let n=wo("canvas");return n.style.display="block",n}var s0={},Ao=null;function Ha(...n){let e="THREE."+n.shift();Ao?Ao("log",e,...n):console.log(e,...n)}function Ig(n){let e=n[0];if(typeof e=="string"&&e.startsWith("TSL:")){let t=n[1];t&&t.isStackTrace?n[0]+=" "+t.getLocation():n[1]='Stack trace not available. Enable "THREE.Node.captureStackTrace" to capture stack traces.'}return n}function Oe(...n){n=Ig(n);let e="THREE."+n.shift();if(Ao)Ao("warn",e,...n);else{let t=n[0];t&&t.isStackTrace?console.warn(t.getError(e)):console.warn(e,...n)}}function We(...n){n=Ig(n);let e="THREE."+n.shift();if(Ao)Ao("error",e,...n);else{let t=n[0];t&&t.isStackTrace?console.error(t.getError(e)):console.error(e,...n)}}function Tr(...n){let e=n.join(" ");e in s0||(s0[e]=!0,Oe(...n))}function Pg(n,e,t){return new Promise(function(i,s){function r(){switch(n.clientWaitSync(e,n.SYNC_FLUSH_COMMANDS_BIT,0)){case n.WAIT_FAILED:s();break;case n.TIMEOUT_EXPIRED:setTimeout(r,t);break;default:i()}}setTimeout(r,t)})}var Ng={[Dc]:Dc,[Fc]:Hc,[Bc]:Bc,[So]:kc,[Oc]:Oc,[Hc]:Fc,[Vc]:Vc,[kc]:So},mi=class{addEventListener(e,t){this._listeners===void 0&&(this._listeners={});let i=this._listeners;i[e]===void 0&&(i[e]=[]),i[e].indexOf(t)===-1&&i[e].push(t)}hasEventListener(e,t){let i=this._listeners;return i===void 0?!1:i[e]!==void 0&&i[e].indexOf(t)!==-1}removeEventListener(e,t){let i=this._listeners;if(i===void 0)return;let s=i[e];if(s!==void 0){let r=s.indexOf(t);r!==-1&&s.splice(r,1)}}dispatchEvent(e){let t=this._listeners;if(t===void 0)return;let i=t[e.type];if(i!==void 0){e.target=this;let s=i.slice(0);for(let r=0,o=s.length;r<o;r++)s[r].call(this,e);e.target=null}}},An=["00","01","02","03","04","05","06","07","08","09","0a","0b","0c","0d","0e","0f","10","11","12","13","14","15","16","17","18","19","1a","1b","1c","1d","1e","1f","20","21","22","23","24","25","26","27","28","29","2a","2b","2c","2d","2e","2f","30","31","32","33","34","35","36","37","38","39","3a","3b","3c","3d","3e","3f","40","41","42","43","44","45","46","47","48","49","4a","4b","4c","4d","4e","4f","50","51","52","53","54","55","56","57","58","59","5a","5b","5c","5d","5e","5f","60","61","62","63","64","65","66","67","68","69","6a","6b","6c","6d","6e","6f","70","71","72","73","74","75","76","77","78","79","7a","7b","7c","7d","7e","7f","80","81","82","83","84","85","86","87","88","89","8a","8b","8c","8d","8e","8f","90","91","92","93","94","95","96","97","98","99","9a","9b","9c","9d","9e","9f","a0","a1","a2","a3","a4","a5","a6","a7","a8","a9","aa","ab","ac","ad","ae","af","b0","b1","b2","b3","b4","b5","b6","b7","b8","b9","ba","bb","bc","bd","be","bf","c0","c1","c2","c3","c4","c5","c6","c7","c8","c9","ca","cb","cc","cd","ce","cf","d0","d1","d2","d3","d4","d5","d6","d7","d8","d9","da","db","dc","dd","de","df","e0","e1","e2","e3","e4","e5","e6","e7","e8","e9","ea","eb","ec","ed","ee","ef","f0","f1","f2","f3","f4","f5","f6","f7","f8","f9","fa","fb","fc","fd","fe","ff"],r0=1234567,Oa=Math.PI/180,Rr=180/Math.PI;function ns(){let n=Math.random()*4294967295|0,e=Math.random()*4294967295|0,t=Math.random()*4294967295|0,i=Math.random()*4294967295|0;return(An[n&255]+An[n>>8&255]+An[n>>16&255]+An[n>>24&255]+"-"+An[e&255]+An[e>>8&255]+"-"+An[e>>16&15|64]+An[e>>24&255]+"-"+An[t&63|128]+An[t>>8&255]+"-"+An[t>>16&255]+An[t>>24&255]+An[i&255]+An[i>>8&255]+An[i>>16&255]+An[i>>24&255]).toLowerCase()}function nt(n,e,t){return Math.max(e,Math.min(t,n))}function Ef(n,e){return(n%e+e)%e}function Hy(n,e,t,i,s){return i+(n-e)*(s-i)/(t-e)}function Vy(n,e,t){return n!==e?(t-n)/(e-n):0}function Fa(n,e,t){return(1-t)*n+t*e}function zy(n,e,t,i){return Fa(n,e,1-Math.exp(-t*i))}function Gy(n,e=1){return e-Math.abs(Ef(n,e*2)-e)}function Wy(n,e,t){return n<=e?0:n>=t?1:(n=(n-e)/(t-e),n*n*(3-2*n))}function Xy(n,e,t){return n<=e?0:n>=t?1:(n=(n-e)/(t-e),n*n*n*(n*(n*6-15)+10))}function qy(n,e){return n+Math.floor(Math.random()*(e-n+1))}function Yy(n,e){return n+Math.random()*(e-n)}function jy(n){return n*(.5-Math.random())}function $y(n){n!==void 0&&(r0=n);let e=r0+=1831565813;return e=Math.imul(e^e>>>15,e|1),e^=e+Math.imul(e^e>>>7,e|61),((e^e>>>14)>>>0)/4294967296}function Zy(n){return n*Oa}function Ky(n){return n*Rr}function Jy(n){return n>0&&Number.isInteger(n)&&2**Math.round(Math.log2(n))===n}function Qy(n){return Math.pow(2,Math.ceil(Math.log(n)/Math.LN2))}function Sf(n){return Math.pow(2,Math.floor(Math.log(n)/Math.LN2))}function eM(n,e,t,i,s){let r=Math.cos,o=Math.sin,a=r(t/2),l=o(t/2),c=r((e+i)/2),h=o((e+i)/2),d=r((e-i)/2),u=o((e-i)/2),f=r((i-e)/2),p=o((i-e)/2);switch(s){case"XYX":n.set(a*h,l*d,l*u,a*c);break;case"YZY":n.set(l*u,a*h,l*d,a*c);break;case"ZXZ":n.set(l*d,l*u,a*h,a*c);break;case"XZX":n.set(a*h,l*p,l*f,a*c);break;case"YXY":n.set(l*f,a*h,l*p,a*c);break;case"ZYZ":n.set(l*p,l*f,a*h,a*c);break;default:Oe("MathUtils: .setQuaternionFromProperEuler() encountered an unknown order: "+s)}}function Yh(n){switch(n.constructor){case Uint32Array:return 4294967295;case Uint16Array:return 65535;case Uint8Array:case Uint8ClampedArray:return 255;case Int32Array:return 2147483647;case Int16Array:return 32767;case Int8Array:return 127;default:return}}function bf(n,e){if(e.constructor===Float32Array)return n;let t=Yh(e);if(t===void 0)throw new Error("THREE.MathUtils: Invalid component type.");return Math.max(n/t,-1)}function Tf(n,e){if(e.constructor===Float32Array)return n;let t=Yh(e);if(t===void 0)throw new Error("THREE.MathUtils: Invalid component type.");return Math.round(n*t)}var ke={DEG2RAD:Oa,RAD2DEG:Rr,generateUUID:ns,clamp:nt,euclideanModulo:Ef,mapLinear:Hy,inverseLerp:Vy,lerp:Fa,damp:zy,pingpong:Gy,smoothstep:Wy,smootherstep:Xy,randInt:qy,randFloat:Yy,randFloatSpread:jy,seededRandom:$y,degToRad:Zy,radToDeg:Ky,isPowerOfTwo:Jy,ceilPowerOfTwo:Qy,floorPowerOfTwo:Sf,setQuaternionFromProperEuler:eM,normalize:Tf,denormalize:bf},Cf=class Cf{constructor(e=0,t=0){this.x=e,this.y=t}get width(){return this.x}set width(e){this.x=e}get height(){return this.y}set height(e){this.y=e}set(e,t){return this.x=e,this.y=t,this}setScalar(e){return this.x=e,this.y=e,this}setX(e){return this.x=e,this}setY(e){return this.y=e,this}setComponent(e,t){switch(e){case 0:this.x=t;break;case 1:this.y=t;break;default:throw new Error("THREE.Vector2: index is out of range: "+e)}return this}getComponent(e){switch(e){case 0:return this.x;case 1:return this.y;default:throw new Error("THREE.Vector2: index is out of range: "+e)}}clone(){return new this.constructor(this.x,this.y)}copy(e){return this.x=e.x,this.y=e.y,this}add(e){return this.x+=e.x,this.y+=e.y,this}addScalar(e){return this.x+=e,this.y+=e,this}addVectors(e,t){return this.x=e.x+t.x,this.y=e.y+t.y,this}addScaledVector(e,t){return this.x+=e.x*t,this.y+=e.y*t,this}sub(e){return this.x-=e.x,this.y-=e.y,this}subScalar(e){return this.x-=e,this.y-=e,this}subVectors(e,t){return this.x=e.x-t.x,this.y=e.y-t.y,this}multiply(e){return this.x*=e.x,this.y*=e.y,this}multiplyScalar(e){return this.x*=e,this.y*=e,this}divide(e){return this.x/=e.x,this.y/=e.y,this}divideScalar(e){return this.multiplyScalar(1/e)}applyMatrix3(e){let t=this.x,i=this.y,s=e.elements;return this.x=s[0]*t+s[3]*i+s[6],this.y=s[1]*t+s[4]*i+s[7],this}min(e){return this.x=Math.min(this.x,e.x),this.y=Math.min(this.y,e.y),this}max(e){return this.x=Math.max(this.x,e.x),this.y=Math.max(this.y,e.y),this}clamp(e,t){return this.x=nt(this.x,e.x,t.x),this.y=nt(this.y,e.y,t.y),this}clampScalar(e,t){return this.x=nt(this.x,e,t),this.y=nt(this.y,e,t),this}clampLength(e,t){let i=this.length();return this.divideScalar(i||1).multiplyScalar(nt(i,e,t))}floor(){return this.x=Math.floor(this.x),this.y=Math.floor(this.y),this}ceil(){return this.x=Math.ceil(this.x),this.y=Math.ceil(this.y),this}round(){return this.x=Math.round(this.x),this.y=Math.round(this.y),this}roundToZero(){return this.x=Math.trunc(this.x),this.y=Math.trunc(this.y),this}negate(){return this.x=-this.x,this.y=-this.y,this}dot(e){return this.x*e.x+this.y*e.y}cross(e){return this.x*e.y-this.y*e.x}lengthSq(){return this.x*this.x+this.y*this.y}length(){return Math.sqrt(this.x*this.x+this.y*this.y)}manhattanLength(){return Math.abs(this.x)+Math.abs(this.y)}normalize(){return this.divideScalar(this.length()||1)}angle(){return Math.atan2(-this.y,-this.x)+Math.PI}angleTo(e){let t=Math.sqrt(this.lengthSq()*e.lengthSq());if(t===0)return Math.PI/2;let i=this.dot(e)/t;return Math.acos(nt(i,-1,1))}distanceTo(e){return Math.sqrt(this.distanceToSquared(e))}distanceToSquared(e){let t=this.x-e.x,i=this.y-e.y;return t*t+i*i}manhattanDistanceTo(e){return Math.abs(this.x-e.x)+Math.abs(this.y-e.y)}setLength(e){return this.normalize().multiplyScalar(e)}lerp(e,t){return this.x+=(e.x-this.x)*t,this.y+=(e.y-this.y)*t,this}lerpVectors(e,t,i){return this.x=e.x+(t.x-e.x)*i,this.y=e.y+(t.y-e.y)*i,this}equals(e){return e.x===this.x&&e.y===this.y}fromArray(e,t=0){return this.x=e[t],this.y=e[t+1],this}toArray(e=[],t=0){return e[t]=this.x,e[t+1]=this.y,e}fromBufferAttribute(e,t){return this.x=e.getX(t),this.y=e.getY(t),this}rotateAround(e,t){let i=Math.cos(t),s=Math.sin(t),r=this.x-e.x,o=this.y-e.y;return this.x=r*i-o*s+e.x,this.y=r*s+o*i+e.y,this}random(){return this.x=Math.random(),this.y=Math.random(),this}*[Symbol.iterator](){yield this.x,yield this.y}};Cf.prototype.isVector2=!0;var ye=Cf,ie=class{constructor(e=0,t=0,i=0,s=1){this.isQuaternion=!0,this._x=e,this._y=t,this._z=i,this._w=s}static slerpFlat(e,t,i,s,r,o,a){let l=i[s+0],c=i[s+1],h=i[s+2],d=i[s+3],u=r[o+0],f=r[o+1],p=r[o+2],_=r[o+3];if(d!==_||l!==u||c!==f||h!==p){let m=l*u+c*f+h*p+d*_;m<0&&(u=-u,f=-f,p=-p,_=-_,m=-m);let g=1-a;if(m<.9995){let x=Math.acos(m),b=Math.sin(x);g=Math.sin(g*x)/b,a=Math.sin(a*x)/b,l=l*g+u*a,c=c*g+f*a,h=h*g+p*a,d=d*g+_*a}else{l=l*g+u*a,c=c*g+f*a,h=h*g+p*a,d=d*g+_*a;let x=1/Math.sqrt(l*l+c*c+h*h+d*d);l*=x,c*=x,h*=x,d*=x}}e[t]=l,e[t+1]=c,e[t+2]=h,e[t+3]=d}static multiplyQuaternionsFlat(e,t,i,s,r,o){let a=i[s],l=i[s+1],c=i[s+2],h=i[s+3],d=r[o],u=r[o+1],f=r[o+2],p=r[o+3];return e[t]=a*p+h*d+l*f-c*u,e[t+1]=l*p+h*u+c*d-a*f,e[t+2]=c*p+h*f+a*u-l*d,e[t+3]=h*p-a*d-l*u-c*f,e}get x(){return this._x}set x(e){this._x=e,this._onChangeCallback()}get y(){return this._y}set y(e){this._y=e,this._onChangeCallback()}get z(){return this._z}set z(e){this._z=e,this._onChangeCallback()}get w(){return this._w}set w(e){this._w=e,this._onChangeCallback()}set(e,t,i,s){return this._x=e,this._y=t,this._z=i,this._w=s,this._onChangeCallback(),this}clone(){return new this.constructor(this._x,this._y,this._z,this._w)}copy(e){return this._x=e.x,this._y=e.y,this._z=e.z,this._w=e.w,this._onChangeCallback(),this}setFromEuler(e,t=!0){let i=e._x,s=e._y,r=e._z,o=e._order,a=Math.cos,l=Math.sin,c=a(i/2),h=a(s/2),d=a(r/2),u=l(i/2),f=l(s/2),p=l(r/2);switch(o){case"XYZ":this._x=u*h*d+c*f*p,this._y=c*f*d-u*h*p,this._z=c*h*p+u*f*d,this._w=c*h*d-u*f*p;break;case"YXZ":this._x=u*h*d+c*f*p,this._y=c*f*d-u*h*p,this._z=c*h*p-u*f*d,this._w=c*h*d+u*f*p;break;case"ZXY":this._x=u*h*d-c*f*p,this._y=c*f*d+u*h*p,this._z=c*h*p+u*f*d,this._w=c*h*d-u*f*p;break;case"ZYX":this._x=u*h*d-c*f*p,this._y=c*f*d+u*h*p,this._z=c*h*p-u*f*d,this._w=c*h*d+u*f*p;break;case"YZX":this._x=u*h*d+c*f*p,this._y=c*f*d+u*h*p,this._z=c*h*p-u*f*d,this._w=c*h*d-u*f*p;break;case"XZY":this._x=u*h*d-c*f*p,this._y=c*f*d-u*h*p,this._z=c*h*p+u*f*d,this._w=c*h*d+u*f*p;break;default:Oe("Quaternion: .setFromEuler() encountered an unknown order: "+o)}return t===!0&&this._onChangeCallback(),this}setFromAxisAngle(e,t){let i=t/2,s=Math.sin(i);return this._x=e.x*s,this._y=e.y*s,this._z=e.z*s,this._w=Math.cos(i),this._onChangeCallback(),this}setFromRotationMatrix(e){let t=e.elements,i=t[0],s=t[4],r=t[8],o=t[1],a=t[5],l=t[9],c=t[2],h=t[6],d=t[10],u=i+a+d;if(u>0){let f=.5/Math.sqrt(u+1);this._w=.25/f,this._x=(h-l)*f,this._y=(r-c)*f,this._z=(o-s)*f}else if(i>a&&i>d){let f=2*Math.sqrt(1+i-a-d);this._w=(h-l)/f,this._x=.25*f,this._y=(s+o)/f,this._z=(r+c)/f}else if(a>d){let f=2*Math.sqrt(1+a-i-d);this._w=(r-c)/f,this._x=(s+o)/f,this._y=.25*f,this._z=(l+h)/f}else{let f=2*Math.sqrt(1+d-i-a);this._w=(o-s)/f,this._x=(r+c)/f,this._y=(l+h)/f,this._z=.25*f}return this._onChangeCallback(),this}setFromUnitVectors(e,t){let i=e.dot(t)+1;return i<1e-8?(i=0,Math.abs(e.x)>Math.abs(e.z)?(this._x=-e.y,this._y=e.x,this._z=0,this._w=i):(this._x=0,this._y=-e.z,this._z=e.y,this._w=i)):(this._x=e.y*t.z-e.z*t.y,this._y=e.z*t.x-e.x*t.z,this._z=e.x*t.y-e.y*t.x,this._w=i),this.normalize()}angleTo(e){return 2*Math.acos(Math.abs(nt(this.dot(e),-1,1)))}rotateTowards(e,t){let i=this.angleTo(e);if(i===0)return this;let s=Math.min(1,t/i);return this.slerp(e,s),this}identity(){return this.set(0,0,0,1)}invert(){return this.conjugate()}conjugate(){return this._x*=-1,this._y*=-1,this._z*=-1,this._onChangeCallback(),this}dot(e){return this._x*e._x+this._y*e._y+this._z*e._z+this._w*e._w}lengthSq(){return this._x*this._x+this._y*this._y+this._z*this._z+this._w*this._w}length(){return Math.sqrt(this._x*this._x+this._y*this._y+this._z*this._z+this._w*this._w)}normalize(){let e=this.length();return e===0?(this._x=0,this._y=0,this._z=0,this._w=1):(e=1/e,this._x=this._x*e,this._y=this._y*e,this._z=this._z*e,this._w=this._w*e),this._onChangeCallback(),this}multiply(e){return this.multiplyQuaternions(this,e)}premultiply(e){return this.multiplyQuaternions(e,this)}multiplyQuaternions(e,t){let i=e._x,s=e._y,r=e._z,o=e._w,a=t._x,l=t._y,c=t._z,h=t._w;return this._x=i*h+o*a+s*c-r*l,this._y=s*h+o*l+r*a-i*c,this._z=r*h+o*c+i*l-s*a,this._w=o*h-i*a-s*l-r*c,this._onChangeCallback(),this}slerp(e,t){let i=e._x,s=e._y,r=e._z,o=e._w,a=this.dot(e);a<0&&(i=-i,s=-s,r=-r,o=-o,a=-a);let l=1-t;if(a<.9995){let c=Math.acos(a),h=Math.sin(c);l=Math.sin(l*c)/h,t=Math.sin(t*c)/h,this._x=this._x*l+i*t,this._y=this._y*l+s*t,this._z=this._z*l+r*t,this._w=this._w*l+o*t,this._onChangeCallback()}else this._x=this._x*l+i*t,this._y=this._y*l+s*t,this._z=this._z*l+r*t,this._w=this._w*l+o*t,this.normalize();return this}slerpQuaternions(e,t,i){return this.copy(e).slerp(t,i)}random(){let e=2*Math.PI*Math.random(),t=2*Math.PI*Math.random(),i=Math.random(),s=Math.sqrt(1-i),r=Math.sqrt(i);return this.set(s*Math.sin(e),s*Math.cos(e),r*Math.sin(t),r*Math.cos(t))}equals(e){return e._x===this._x&&e._y===this._y&&e._z===this._z&&e._w===this._w}fromArray(e,t=0){return this._x=e[t],this._y=e[t+1],this._z=e[t+2],this._w=e[t+3],this._onChangeCallback(),this}toArray(e=[],t=0){return e[t]=this._x,e[t+1]=this._y,e[t+2]=this._z,e[t+3]=this._w,e}fromBufferAttribute(e,t){return this._x=e.getX(t),this._y=e.getY(t),this._z=e.getZ(t),this._w=e.getW(t),this._onChangeCallback(),this}toJSON(){return this.toArray()}_onChange(e){return this._onChangeCallback=e,this}_onChangeCallback(){}*[Symbol.iterator](){yield this._x,yield this._y,yield this._z,yield this._w}},If=class If{constructor(e=0,t=0,i=0){this.x=e,this.y=t,this.z=i}set(e,t,i){return i===void 0&&(i=this.z),this.x=e,this.y=t,this.z=i,this}setScalar(e){return this.x=e,this.y=e,this.z=e,this}setX(e){return this.x=e,this}setY(e){return this.y=e,this}setZ(e){return this.z=e,this}setComponent(e,t){switch(e){case 0:this.x=t;break;case 1:this.y=t;break;case 2:this.z=t;break;default:throw new Error("THREE.Vector3: index is out of range: "+e)}return this}getComponent(e){switch(e){case 0:return this.x;case 1:return this.y;case 2:return this.z;default:throw new Error("THREE.Vector3: index is out of range: "+e)}}clone(){return new this.constructor(this.x,this.y,this.z)}copy(e){return this.x=e.x,this.y=e.y,this.z=e.z,this}add(e){return this.x+=e.x,this.y+=e.y,this.z+=e.z,this}addScalar(e){return this.x+=e,this.y+=e,this.z+=e,this}addVectors(e,t){return this.x=e.x+t.x,this.y=e.y+t.y,this.z=e.z+t.z,this}addScaledVector(e,t){return this.x+=e.x*t,this.y+=e.y*t,this.z+=e.z*t,this}sub(e){return this.x-=e.x,this.y-=e.y,this.z-=e.z,this}subScalar(e){return this.x-=e,this.y-=e,this.z-=e,this}subVectors(e,t){return this.x=e.x-t.x,this.y=e.y-t.y,this.z=e.z-t.z,this}multiply(e){return this.x*=e.x,this.y*=e.y,this.z*=e.z,this}multiplyScalar(e){return this.x*=e,this.y*=e,this.z*=e,this}multiplyVectors(e,t){return this.x=e.x*t.x,this.y=e.y*t.y,this.z=e.z*t.z,this}applyEuler(e){return this.applyQuaternion(o0.setFromEuler(e))}applyAxisAngle(e,t){return this.applyQuaternion(o0.setFromAxisAngle(e,t))}applyMatrix3(e){let t=this.x,i=this.y,s=this.z,r=e.elements;return this.x=r[0]*t+r[3]*i+r[6]*s,this.y=r[1]*t+r[4]*i+r[7]*s,this.z=r[2]*t+r[5]*i+r[8]*s,this}applyNormalMatrix(e){return this.applyMatrix3(e).normalize()}applyMatrix4(e){let t=this.x,i=this.y,s=this.z,r=e.elements,o=1/(r[3]*t+r[7]*i+r[11]*s+r[15]);return this.x=(r[0]*t+r[4]*i+r[8]*s+r[12])*o,this.y=(r[1]*t+r[5]*i+r[9]*s+r[13])*o,this.z=(r[2]*t+r[6]*i+r[10]*s+r[14])*o,this}applyQuaternion(e){let t=this.x,i=this.y,s=this.z,r=e.x,o=e.y,a=e.z,l=e.w,c=2*(o*s-a*i),h=2*(a*t-r*s),d=2*(r*i-o*t);return this.x=t+l*c+o*d-a*h,this.y=i+l*h+a*c-r*d,this.z=s+l*d+r*h-o*c,this}project(e){return this.applyMatrix4(e.matrixWorldInverse).applyMatrix4(e.projectionMatrix)}unproject(e){return this.applyMatrix4(e.projectionMatrixInverse).applyMatrix4(e.matrixWorld)}transformDirection(e){let t=this.x,i=this.y,s=this.z,r=e.elements;return this.x=r[0]*t+r[4]*i+r[8]*s,this.y=r[1]*t+r[5]*i+r[9]*s,this.z=r[2]*t+r[6]*i+r[10]*s,this.normalize()}divide(e){return this.x/=e.x,this.y/=e.y,this.z/=e.z,this}divideScalar(e){return this.multiplyScalar(1/e)}min(e){return this.x=Math.min(this.x,e.x),this.y=Math.min(this.y,e.y),this.z=Math.min(this.z,e.z),this}max(e){return this.x=Math.max(this.x,e.x),this.y=Math.max(this.y,e.y),this.z=Math.max(this.z,e.z),this}clamp(e,t){return this.x=nt(this.x,e.x,t.x),this.y=nt(this.y,e.y,t.y),this.z=nt(this.z,e.z,t.z),this}clampScalar(e,t){return this.x=nt(this.x,e,t),this.y=nt(this.y,e,t),this.z=nt(this.z,e,t),this}clampLength(e,t){let i=this.length();return this.divideScalar(i||1).multiplyScalar(nt(i,e,t))}floor(){return this.x=Math.floor(this.x),this.y=Math.floor(this.y),this.z=Math.floor(this.z),this}ceil(){return this.x=Math.ceil(this.x),this.y=Math.ceil(this.y),this.z=Math.ceil(this.z),this}round(){return this.x=Math.round(this.x),this.y=Math.round(this.y),this.z=Math.round(this.z),this}roundToZero(){return this.x=Math.trunc(this.x),this.y=Math.trunc(this.y),this.z=Math.trunc(this.z),this}negate(){return this.x=-this.x,this.y=-this.y,this.z=-this.z,this}dot(e){return this.x*e.x+this.y*e.y+this.z*e.z}lengthSq(){return this.x*this.x+this.y*this.y+this.z*this.z}length(){return Math.sqrt(this.x*this.x+this.y*this.y+this.z*this.z)}manhattanLength(){return Math.abs(this.x)+Math.abs(this.y)+Math.abs(this.z)}normalize(){return this.divideScalar(this.length()||1)}setLength(e){return this.normalize().multiplyScalar(e)}lerp(e,t){return this.x+=(e.x-this.x)*t,this.y+=(e.y-this.y)*t,this.z+=(e.z-this.z)*t,this}lerpVectors(e,t,i){return this.x=e.x+(t.x-e.x)*i,this.y=e.y+(t.y-e.y)*i,this.z=e.z+(t.z-e.z)*i,this}cross(e){return this.crossVectors(this,e)}crossVectors(e,t){let i=e.x,s=e.y,r=e.z,o=t.x,a=t.y,l=t.z;return this.x=s*l-r*a,this.y=r*o-i*l,this.z=i*a-s*o,this}projectOnVector(e){let t=e.lengthSq();if(t===0)return this.set(0,0,0);let i=e.dot(this)/t;return this.copy(e).multiplyScalar(i)}projectOnPlane(e){return fd.copy(this).projectOnVector(e),this.sub(fd)}reflect(e){return this.sub(fd.copy(e).multiplyScalar(2*this.dot(e)))}angleTo(e){let t=Math.sqrt(this.lengthSq()*e.lengthSq());if(t===0)return Math.PI/2;let i=this.dot(e)/t;return Math.acos(nt(i,-1,1))}distanceTo(e){return Math.sqrt(this.distanceToSquared(e))}distanceToSquared(e){let t=this.x-e.x,i=this.y-e.y,s=this.z-e.z;return t*t+i*i+s*s}manhattanDistanceTo(e){return Math.abs(this.x-e.x)+Math.abs(this.y-e.y)+Math.abs(this.z-e.z)}setFromSpherical(e){return this.setFromSphericalCoords(e.radius,e.phi,e.theta)}setFromSphericalCoords(e,t,i){let s=Math.sin(t)*e;return this.x=s*Math.sin(i),this.y=Math.cos(t)*e,this.z=s*Math.cos(i),this}setFromCylindrical(e){return this.setFromCylindricalCoords(e.radius,e.theta,e.y)}setFromCylindricalCoords(e,t,i){return this.x=e*Math.sin(t),this.y=i,this.z=e*Math.cos(t),this}setFromMatrixPosition(e){let t=e.elements;return this.x=t[12],this.y=t[13],this.z=t[14],this}setFromMatrixScale(e){let t=this.setFromMatrixColumn(e,0).length(),i=this.setFromMatrixColumn(e,1).length(),s=this.setFromMatrixColumn(e,2).length();return this.x=t,this.y=i,this.z=s,this}setFromMatrixColumn(e,t){return this.fromArray(e.elements,t*4)}setFromMatrix3Column(e,t){return this.fromArray(e.elements,t*3)}setFromEuler(e){return this.x=e._x,this.y=e._y,this.z=e._z,this}setFromColor(e){return this.x=e.r,this.y=e.g,this.z=e.b,this}equals(e){return e.x===this.x&&e.y===this.y&&e.z===this.z}fromArray(e,t=0){return this.x=e[t],this.y=e[t+1],this.z=e[t+2],this}toArray(e=[],t=0){return e[t]=this.x,e[t+1]=this.y,e[t+2]=this.z,e}fromBufferAttribute(e,t){return this.x=e.getX(t),this.y=e.getY(t),this.z=e.getZ(t),this}random(){return this.x=Math.random(),this.y=Math.random(),this.z=Math.random(),this}randomDirection(){let e=Math.random()*Math.PI*2,t=Math.random()*2-1,i=Math.sqrt(1-t*t);return this.x=i*Math.cos(e),this.y=t,this.z=i*Math.sin(e),this}*[Symbol.iterator](){yield this.x,yield this.y,yield this.z}};If.prototype.isVector3=!0;var w=If,fd=new w,o0=new ie,Pf=class Pf{constructor(e,t,i,s,r,o,a,l,c){this.elements=[1,0,0,0,1,0,0,0,1],e!==void 0&&this.set(e,t,i,s,r,o,a,l,c)}set(e,t,i,s,r,o,a,l,c){let h=this.elements;return h[0]=e,h[1]=s,h[2]=a,h[3]=t,h[4]=r,h[5]=l,h[6]=i,h[7]=o,h[8]=c,this}identity(){return this.set(1,0,0,0,1,0,0,0,1),this}copy(e){let t=this.elements,i=e.elements;return t[0]=i[0],t[1]=i[1],t[2]=i[2],t[3]=i[3],t[4]=i[4],t[5]=i[5],t[6]=i[6],t[7]=i[7],t[8]=i[8],this}extractBasis(e,t,i){return e.setFromMatrix3Column(this,0),t.setFromMatrix3Column(this,1),i.setFromMatrix3Column(this,2),this}setFromMatrix4(e){let t=e.elements;return this.set(t[0],t[4],t[8],t[1],t[5],t[9],t[2],t[6],t[10]),this}multiply(e){return this.multiplyMatrices(this,e)}premultiply(e){return this.multiplyMatrices(e,this)}multiplyMatrices(e,t){let i=e.elements,s=t.elements,r=this.elements,o=i[0],a=i[3],l=i[6],c=i[1],h=i[4],d=i[7],u=i[2],f=i[5],p=i[8],_=s[0],m=s[3],g=s[6],x=s[1],b=s[4],M=s[7],A=s[2],T=s[5],v=s[8];return r[0]=o*_+a*x+l*A,r[3]=o*m+a*b+l*T,r[6]=o*g+a*M+l*v,r[1]=c*_+h*x+d*A,r[4]=c*m+h*b+d*T,r[7]=c*g+h*M+d*v,r[2]=u*_+f*x+p*A,r[5]=u*m+f*b+p*T,r[8]=u*g+f*M+p*v,this}multiplyScalar(e){let t=this.elements;return t[0]*=e,t[3]*=e,t[6]*=e,t[1]*=e,t[4]*=e,t[7]*=e,t[2]*=e,t[5]*=e,t[8]*=e,this}determinant(){let e=this.elements,t=e[0],i=e[1],s=e[2],r=e[3],o=e[4],a=e[5],l=e[6],c=e[7],h=e[8];return t*o*h-t*a*c-i*r*h+i*a*l+s*r*c-s*o*l}invert(){let e=this.elements,t=e[0],i=e[1],s=e[2],r=e[3],o=e[4],a=e[5],l=e[6],c=e[7],h=e[8],d=h*o-a*c,u=a*l-h*r,f=c*r-o*l,p=t*d+i*u+s*f;if(p===0)return this.set(0,0,0,0,0,0,0,0,0);let _=1/p;return e[0]=d*_,e[1]=(s*c-h*i)*_,e[2]=(a*i-s*o)*_,e[3]=u*_,e[4]=(h*t-s*l)*_,e[5]=(s*r-a*t)*_,e[6]=f*_,e[7]=(i*l-c*t)*_,e[8]=(o*t-i*r)*_,this}transpose(){let e,t=this.elements;return e=t[1],t[1]=t[3],t[3]=e,e=t[2],t[2]=t[6],t[6]=e,e=t[5],t[5]=t[7],t[7]=e,this}getNormalMatrix(e){return this.setFromMatrix4(e).invert().transpose()}transposeIntoArray(e){let t=this.elements;return e[0]=t[0],e[1]=t[3],e[2]=t[6],e[3]=t[1],e[4]=t[4],e[5]=t[7],e[6]=t[2],e[7]=t[5],e[8]=t[8],this}setUvTransform(e,t,i,s,r,o,a){let l=Math.cos(r),c=Math.sin(r);return this.set(i*l,i*c,-i*(l*o+c*a)+o+e,-s*c,s*l,-s*(-c*o+l*a)+a+t,0,0,1),this}scale(e,t){return Tr("Matrix3: .scale() is deprecated. Use .makeScale() instead."),this.premultiply(pd.makeScale(e,t)),this}rotate(e){return Tr("Matrix3: .rotate() is deprecated. Use .makeRotation() instead."),this.premultiply(pd.makeRotation(-e)),this}translate(e,t){return Tr("Matrix3: .translate() is deprecated. Use .makeTranslation() instead."),this.premultiply(pd.makeTranslation(e,t)),this}makeTranslation(e,t){return e.isVector2?this.set(1,0,e.x,0,1,e.y,0,0,1):this.set(1,0,e,0,1,t,0,0,1),this}makeRotation(e){let t=Math.cos(e),i=Math.sin(e);return this.set(t,-i,0,i,t,0,0,0,1),this}makeScale(e,t){return this.set(e,0,0,0,t,0,0,0,1),this}equals(e){let t=this.elements,i=e.elements;for(let s=0;s<9;s++)if(t[s]!==i[s])return!1;return!0}fromArray(e,t=0){for(let i=0;i<9;i++)this.elements[i]=e[i+t];return this}toArray(e=[],t=0){let i=this.elements;return e[t]=i[0],e[t+1]=i[1],e[t+2]=i[2],e[t+3]=i[3],e[t+4]=i[4],e[t+5]=i[5],e[t+6]=i[6],e[t+7]=i[7],e[t+8]=i[8],e}clone(){return new this.constructor().fromArray(this.elements)}};Pf.prototype.isMatrix3=!0;var Fe=Pf,pd=new Fe,a0=new Fe().set(.4123908,.3575843,.1804808,.212639,.7151687,.0721923,.0193308,.1191948,.9505322),l0=new Fe().set(3.2409699,-1.5373832,-.4986108,-.9692436,1.8759675,.0415551,.0556301,-.203977,1.0569715);function tM(){let n={enabled:!0,workingColorSpace:kn,spaces:{},convert:function(s,r,o){return this.enabled===!1||r===o||!r||!o||(this.spaces[r].transfer===yt&&(s.r=ws(s.r),s.g=ws(s.g),s.b=ws(s.b)),this.spaces[r].primaries!==this.spaces[o].primaries&&(s.applyMatrix3(this.spaces[r].toXYZ),s.applyMatrix3(this.spaces[o].fromXYZ)),this.spaces[o].transfer===yt&&(s.r=Eo(s.r),s.g=Eo(s.g),s.b=Eo(s.b))),s},workingToColorSpace:function(s,r){return this.convert(s,this.workingColorSpace,r)},colorSpaceToWorking:function(s,r){return this.convert(s,r,this.workingColorSpace)},getPrimaries:function(s){return this.spaces[s].primaries},getTransfer:function(s){return s===Bs?ka:this.spaces[s].transfer},getToneMappingMode:function(s){return this.spaces[s].outputColorSpaceConfig.toneMappingMode||"standard"},getLuminanceCoefficients:function(s,r=this.workingColorSpace){return s.fromArray(this.spaces[r].luminanceCoefficients)},define:function(s){Object.assign(this.spaces,s)},_getMatrix:function(s,r,o){return s.copy(this.spaces[o].fromXYZ).multiply(this.spaces[r].toXYZ)},_getDrawingBufferColorSpace:function(s){return this.spaces[s].outputColorSpaceConfig.drawingBufferColorSpace},_getUnpackColorSpace:function(s=this.workingColorSpace){return this.spaces[s].workingColorSpaceConfig.unpackColorSpace}},e=[.64,.33,.3,.6,.15,.06],t=[.2126,.7152,.0722],i=[.3127,.329];return n.define({[kn]:{primaries:e,whitePoint:i,transfer:ka,toXYZ:a0,fromXYZ:l0,luminanceCoefficients:t,workingColorSpaceConfig:{unpackColorSpace:Nt},outputColorSpaceConfig:{drawingBufferColorSpace:Nt}},[Nt]:{primaries:e,whitePoint:i,transfer:yt,toXYZ:a0,fromXYZ:l0,luminanceCoefficients:t,outputColorSpaceConfig:{drawingBufferColorSpace:Nt}}}),n}var tt=tM();function ws(n){return n<.04045?n*.0773993808:Math.pow(n*.9478672986+.0521327014,2.4)}function Eo(n){return n<.0031308?n*12.92:1.055*Math.pow(n,.41666)-.055}var io,zc=class{static getDataURL(e,t="image/png"){if(/^data:/i.test(e.src)||typeof HTMLCanvasElement>"u")return e.src;let i;if(e instanceof HTMLCanvasElement)i=e;else{io===void 0&&(io=wo("canvas")),io.width=e.width,io.height=e.height;let s=io.getContext("2d");e instanceof ImageData?s.putImageData(e,0,0):s.drawImage(e,0,0,e.width,e.height),i=io}return i.toDataURL(t)}static sRGBToLinear(e){if(typeof HTMLImageElement<"u"&&e instanceof HTMLImageElement||typeof HTMLCanvasElement<"u"&&e instanceof HTMLCanvasElement||typeof ImageBitmap<"u"&&e instanceof ImageBitmap){let t=wo("canvas");t.width=e.width,t.height=e.height;let i=t.getContext("2d");i.drawImage(e,0,0,e.width,e.height);let s=i.getImageData(0,0,e.width,e.height),r=s.data;for(let o=0;o<r.length;o++)r[o]=ws(r[o]/255)*255;return i.putImageData(s,0,0),t}else if(e.data){let t=e.data.slice(0);for(let i=0;i<t.length;i++)t instanceof Uint8Array||t instanceof Uint8ClampedArray?t[i]=Math.floor(ws(t[i]/255)*255):t[i]=ws(t[i]);return{data:t,width:e.width,height:e.height}}else return Oe("ImageUtils.sRGBToLinear(): Unsupported image type. No color space conversion applied."),e}},nM=0,Ro=class{constructor(e=null){this.isTextureSource=!0,Object.defineProperty(this,"id",{value:nM++}),this.uuid=ns(),this.data=e,this.dataReady=!0,this.version=0}getSize(e){let t=this.data;return typeof HTMLVideoElement<"u"&&t instanceof HTMLVideoElement?e.set(t.videoWidth,t.videoHeight,0):typeof VideoFrame<"u"&&t instanceof VideoFrame?e.set(t.displayWidth,t.displayHeight,0):t!==null?e.set(t.width||0,t.height||0,t.depth||0):e.set(0,0,0),e}set needsUpdate(e){e===!0&&this.version++}toJSON(e){let t=e===void 0||typeof e=="string";if(!t&&e.images[this.uuid]!==void 0)return e.images[this.uuid];let i={uuid:this.uuid,url:""},s=this.data;if(s!==null){let r;if(Array.isArray(s)){r=[];for(let o=0,a=s.length;o<a;o++)s[o].isDataTexture?r.push(md(s[o].image)):r.push(md(s[o]))}else r=md(s);i.url=r}return t||(e.images[this.uuid]=i),i}};function md(n){return typeof HTMLImageElement<"u"&&n instanceof HTMLImageElement||typeof HTMLCanvasElement<"u"&&n instanceof HTMLCanvasElement||typeof ImageBitmap<"u"&&n instanceof ImageBitmap?zc.getDataURL(n):n.data?{data:Array.from(n.data),width:n.width,height:n.height,type:n.data.constructor.name}:(Oe("Texture: Unable to serialize Texture."),{})}var iM=0,gd=new w,nn=class n extends mi{constructor(e=n.DEFAULT_IMAGE,t=n.DEFAULT_MAPPING,i=fi,s=fi,r=tn,o=_i,a=vi,l=Zn,c=n.DEFAULT_ANISOTROPY,h=Bs){super(),this.isTexture=!0,Object.defineProperty(this,"id",{value:iM++}),this.uuid=ns(),this.name="",this.source=new Ro(e),this.mipmaps=[],this.mapping=t,this.channel=0,this.wrapS=i,this.wrapT=s,this.magFilter=r,this.minFilter=o,this.anisotropy=c,this.format=a,this.internalFormat=null,this.type=l,this.offset=new ye(0,0),this.repeat=new ye(1,1),this.center=new ye(0,0),this.rotation=0,this.matrixAutoUpdate=!0,this.matrix=new Fe,this.generateMipmaps=!0,this.mipmapsAutoUpdate=!0,this.premultiplyAlpha=!1,this.flipY=!0,this.unpackAlignment=4,this.colorSpace=h,this.userData={},this.updateRanges=[],this.version=0,this.onUpdate=null,this.renderTarget=null,this.isRenderTargetTexture=!1,this.isArrayTexture=!!(e&&e.depth&&e.depth>1),this.pmremVersion=0,this.isPMREMTexture=!1,this.normalized=!1}get width(){return this.source.getSize(gd).x}get height(){return this.source.getSize(gd).y}get depth(){return this.source.getSize(gd).z}get image(){return this.source.data}set image(e){this.source.data=e}updateMatrix(){this.matrix.setUvTransform(this.offset.x,this.offset.y,this.repeat.x,this.repeat.y,this.rotation,this.center.x,this.center.y)}addUpdateRange(e,t){this.updateRanges.push({start:e,count:t})}clearUpdateRanges(){this.updateRanges.length=0}clone(){return new this.constructor().copy(this)}copy(e){return this.name=e.name,this.source=e.source,this.mipmaps=e.mipmaps.slice(0),this.mapping=e.mapping,this.channel=e.channel,this.wrapS=e.wrapS,this.wrapT=e.wrapT,this.magFilter=e.magFilter,this.minFilter=e.minFilter,this.anisotropy=e.anisotropy,this.format=e.format,this.internalFormat=e.internalFormat,this.type=e.type,this.normalized=e.normalized,this.offset.copy(e.offset),this.repeat.copy(e.repeat),this.center.copy(e.center),this.rotation=e.rotation,this.matrixAutoUpdate=e.matrixAutoUpdate,this.matrix.copy(e.matrix),this.generateMipmaps=e.generateMipmaps,this.mipmapsAutoUpdate=e.mipmapsAutoUpdate,this.premultiplyAlpha=e.premultiplyAlpha,this.flipY=e.flipY,this.unpackAlignment=e.unpackAlignment,this.colorSpace=e.colorSpace,this.renderTarget=e.renderTarget,this.isRenderTargetTexture=e.isRenderTargetTexture,this.isPMREMTexture=e.isPMREMTexture,this.isArrayTexture=e.isArrayTexture,this.userData=JSON.parse(JSON.stringify(e.userData)),this.needsUpdate=!0,this}setValues(e){for(let t in e){let i=e[t];if(i===void 0){Oe(`Texture.setValues(): parameter '${t}' has value of undefined.`);continue}let s=this[t];if(s===void 0){Oe(`Texture.setValues(): property '${t}' does not exist.`);continue}s&&i&&s.isVector2&&i.isVector2||s&&i&&s.isVector3&&i.isVector3||s&&i&&s.isMatrix3&&i.isMatrix3?s.copy(i):this[t]=i}}toJSON(e){let t=e===void 0||typeof e=="string";if(!t&&e.textures[this.uuid]!==void 0)return e.textures[this.uuid];let i={metadata:{version:4.7,type:"Texture",generator:"Texture.toJSON"},uuid:this.uuid,name:this.name,image:this.source.toJSON(e).uuid,mapping:this.mapping,channel:this.channel,repeat:[this.repeat.x,this.repeat.y],offset:[this.offset.x,this.offset.y],center:[this.center.x,this.center.y],rotation:this.rotation,wrap:[this.wrapS,this.wrapT],format:this.format,internalFormat:this.internalFormat,type:this.type,normalized:this.normalized,colorSpace:this.colorSpace,minFilter:this.minFilter,magFilter:this.magFilter,anisotropy:this.anisotropy,flipY:this.flipY,generateMipmaps:this.generateMipmaps,mipmapsAutoUpdate:this.mipmapsAutoUpdate,premultiplyAlpha:this.premultiplyAlpha,unpackAlignment:this.unpackAlignment};return Object.keys(this.userData).length>0&&(i.userData=this.userData),t||(e.textures[this.uuid]=i),i}dispose(){this.dispatchEvent({type:"dispose"})}transformUv(e){if(this.mapping!==lf)return e;if(e.applyMatrix3(this.matrix),e.x<0||e.x>1)switch(this.wrapS){case Ii:e.x=e.x-Math.floor(e.x);break;case fi:e.x=e.x<0?0:1;break;case bo:Math.abs(Math.floor(e.x)%2)===1?e.x=Math.ceil(e.x)-e.x:e.x=e.x-Math.floor(e.x);break}if(e.y<0||e.y>1)switch(this.wrapT){case Ii:e.y=e.y-Math.floor(e.y);break;case fi:e.y=e.y<0?0:1;break;case bo:Math.abs(Math.floor(e.y)%2)===1?e.y=Math.ceil(e.y)-e.y:e.y=e.y-Math.floor(e.y);break}return this.flipY&&(e.y=1-e.y),e}set needsUpdate(e){e===!0&&(this.version++,this.source.needsUpdate=!0)}set needsPMREMUpdate(e){e===!0&&this.pmremVersion++}};nn.DEFAULT_IMAGE=null;nn.DEFAULT_MAPPING=lf;nn.DEFAULT_ANISOTROPY=1;var Nf=class Nf{constructor(e=0,t=0,i=0,s=1){this.x=e,this.y=t,this.z=i,this.w=s}get width(){return this.z}set width(e){this.z=e}get height(){return this.w}set height(e){this.w=e}set(e,t,i,s){return this.x=e,this.y=t,this.z=i,this.w=s,this}setScalar(e){return this.x=e,this.y=e,this.z=e,this.w=e,this}setX(e){return this.x=e,this}setY(e){return this.y=e,this}setZ(e){return this.z=e,this}setW(e){return this.w=e,this}setComponent(e,t){switch(e){case 0:this.x=t;break;case 1:this.y=t;break;case 2:this.z=t;break;case 3:this.w=t;break;default:throw new Error("THREE.Vector4: index is out of range: "+e)}return this}getComponent(e){switch(e){case 0:return this.x;case 1:return this.y;case 2:return this.z;case 3:return this.w;default:throw new Error("THREE.Vector4: index is out of range: "+e)}}clone(){return new this.constructor(this.x,this.y,this.z,this.w)}copy(e){return this.x=e.x,this.y=e.y,this.z=e.z,this.w=e.w!==void 0?e.w:1,this}add(e){return this.x+=e.x,this.y+=e.y,this.z+=e.z,this.w+=e.w,this}addScalar(e){return this.x+=e,this.y+=e,this.z+=e,this.w+=e,this}addVectors(e,t){return this.x=e.x+t.x,this.y=e.y+t.y,this.z=e.z+t.z,this.w=e.w+t.w,this}addScaledVector(e,t){return this.x+=e.x*t,this.y+=e.y*t,this.z+=e.z*t,this.w+=e.w*t,this}sub(e){return this.x-=e.x,this.y-=e.y,this.z-=e.z,this.w-=e.w,this}subScalar(e){return this.x-=e,this.y-=e,this.z-=e,this.w-=e,this}subVectors(e,t){return this.x=e.x-t.x,this.y=e.y-t.y,this.z=e.z-t.z,this.w=e.w-t.w,this}multiply(e){return this.x*=e.x,this.y*=e.y,this.z*=e.z,this.w*=e.w,this}multiplyScalar(e){return this.x*=e,this.y*=e,this.z*=e,this.w*=e,this}applyMatrix4(e){let t=this.x,i=this.y,s=this.z,r=this.w,o=e.elements;return this.x=o[0]*t+o[4]*i+o[8]*s+o[12]*r,this.y=o[1]*t+o[5]*i+o[9]*s+o[13]*r,this.z=o[2]*t+o[6]*i+o[10]*s+o[14]*r,this.w=o[3]*t+o[7]*i+o[11]*s+o[15]*r,this}divide(e){return this.x/=e.x,this.y/=e.y,this.z/=e.z,this.w/=e.w,this}divideScalar(e){return this.multiplyScalar(1/e)}setAxisAngleFromQuaternion(e){this.w=2*Math.acos(e.w);let t=Math.sqrt(1-e.w*e.w);return t<1e-4?(this.x=1,this.y=0,this.z=0):(this.x=e.x/t,this.y=e.y/t,this.z=e.z/t),this}setAxisAngleFromRotationMatrix(e){let t,i,s,r,l=e.elements,c=l[0],h=l[4],d=l[8],u=l[1],f=l[5],p=l[9],_=l[2],m=l[6],g=l[10];if(Math.abs(h-u)<.01&&Math.abs(d-_)<.01&&Math.abs(p-m)<.01){if(Math.abs(h+u)<.1&&Math.abs(d+_)<.1&&Math.abs(p+m)<.1&&Math.abs(c+f+g-3)<.1)return this.set(1,0,0,0),this;t=Math.PI;let b=(c+1)/2,M=(f+1)/2,A=(g+1)/2,T=(h+u)/4,v=(d+_)/4,E=(p+m)/4;return b>M&&b>A?b<.01?(i=0,s=.707106781,r=.707106781):(i=Math.sqrt(b),s=T/i,r=v/i):M>A?M<.01?(i=.707106781,s=0,r=.707106781):(s=Math.sqrt(M),i=T/s,r=E/s):A<.01?(i=.707106781,s=.707106781,r=0):(r=Math.sqrt(A),i=v/r,s=E/r),this.set(i,s,r,t),this}let x=Math.sqrt((m-p)*(m-p)+(d-_)*(d-_)+(u-h)*(u-h));return Math.abs(x)<.001&&(x=1),this.x=(m-p)/x,this.y=(d-_)/x,this.z=(u-h)/x,this.w=Math.acos((c+f+g-1)/2),this}setFromMatrixPosition(e){let t=e.elements;return this.x=t[12],this.y=t[13],this.z=t[14],this.w=t[15],this}min(e){return this.x=Math.min(this.x,e.x),this.y=Math.min(this.y,e.y),this.z=Math.min(this.z,e.z),this.w=Math.min(this.w,e.w),this}max(e){return this.x=Math.max(this.x,e.x),this.y=Math.max(this.y,e.y),this.z=Math.max(this.z,e.z),this.w=Math.max(this.w,e.w),this}clamp(e,t){return this.x=nt(this.x,e.x,t.x),this.y=nt(this.y,e.y,t.y),this.z=nt(this.z,e.z,t.z),this.w=nt(this.w,e.w,t.w),this}clampScalar(e,t){return this.x=nt(this.x,e,t),this.y=nt(this.y,e,t),this.z=nt(this.z,e,t),this.w=nt(this.w,e,t),this}clampLength(e,t){let i=this.length();return this.divideScalar(i||1).multiplyScalar(nt(i,e,t))}floor(){return this.x=Math.floor(this.x),this.y=Math.floor(this.y),this.z=Math.floor(this.z),this.w=Math.floor(this.w),this}ceil(){return this.x=Math.ceil(this.x),this.y=Math.ceil(this.y),this.z=Math.ceil(this.z),this.w=Math.ceil(this.w),this}round(){return this.x=Math.round(this.x),this.y=Math.round(this.y),this.z=Math.round(this.z),this.w=Math.round(this.w),this}roundToZero(){return this.x=Math.trunc(this.x),this.y=Math.trunc(this.y),this.z=Math.trunc(this.z),this.w=Math.trunc(this.w),this}negate(){return this.x=-this.x,this.y=-this.y,this.z=-this.z,this.w=-this.w,this}dot(e){return this.x*e.x+this.y*e.y+this.z*e.z+this.w*e.w}lengthSq(){return this.x*this.x+this.y*this.y+this.z*this.z+this.w*this.w}length(){return Math.sqrt(this.x*this.x+this.y*this.y+this.z*this.z+this.w*this.w)}manhattanLength(){return Math.abs(this.x)+Math.abs(this.y)+Math.abs(this.z)+Math.abs(this.w)}normalize(){return this.divideScalar(this.length()||1)}setLength(e){return this.normalize().multiplyScalar(e)}lerp(e,t){return this.x+=(e.x-this.x)*t,this.y+=(e.y-this.y)*t,this.z+=(e.z-this.z)*t,this.w+=(e.w-this.w)*t,this}lerpVectors(e,t,i){return this.x=e.x+(t.x-e.x)*i,this.y=e.y+(t.y-e.y)*i,this.z=e.z+(t.z-e.z)*i,this.w=e.w+(t.w-e.w)*i,this}equals(e){return e.x===this.x&&e.y===this.y&&e.z===this.z&&e.w===this.w}fromArray(e,t=0){return this.x=e[t],this.y=e[t+1],this.z=e[t+2],this.w=e[t+3],this}toArray(e=[],t=0){return e[t]=this.x,e[t+1]=this.y,e[t+2]=this.z,e[t+3]=this.w,e}fromBufferAttribute(e,t){return this.x=e.getX(t),this.y=e.getY(t),this.z=e.getZ(t),this.w=e.getW(t),this}random(){return this.x=Math.random(),this.y=Math.random(),this.z=Math.random(),this.w=Math.random(),this}*[Symbol.iterator](){yield this.x,yield this.y,yield this.z,yield this.w}};Nf.prototype.isVector4=!0;var Et=Nf,Gc=class extends mi{constructor(e=1,t=1,i={}){super(),i=Object.assign({generateMipmaps:!1,internalFormat:null,minFilter:tn,depthBuffer:!0,stencilBuffer:!1,resolveColorBuffer:!0,resolveDepthBuffer:!0,resolveStencilBuffer:!0,storeMultisampledColorBuffer:!0,storeMultisampledDepthBuffer:!0,storeMultisampledStencilBuffer:!0,depthTexture:null,samples:0,count:1,depth:1,multiview:!1,useArrayDepthTexture:!1},i),this.isRenderTarget=!0,this.width=e,this.height=t,this.depth=i.depth,this.scissor=new Et(0,0,e,t),this.scissorTest=!1,this.viewport=new Et(0,0,e,t),this.textures=[];let s=i.count;for(let r=0;r<s;r++)this.textures[r]=new nn({width:e,height:t,depth:i.depth}),this.textures[r].isRenderTargetTexture=!0,this.textures[r].renderTarget=this;this._setTextureOptions(i),this.depthBuffer=i.depthBuffer,this.stencilBuffer=i.stencilBuffer,this.resolveColorBuffer=i.resolveColorBuffer,this.resolveDepthBuffer=i.resolveDepthBuffer,this.resolveStencilBuffer=i.resolveStencilBuffer,this.storeMultisampledColorBuffer=i.storeMultisampledColorBuffer,this.storeMultisampledDepthBuffer=i.storeMultisampledDepthBuffer,this.storeMultisampledStencilBuffer=i.storeMultisampledStencilBuffer,this._depthTexture=null,this.depthTexture=i.depthTexture,this.samples=i.samples,this.multiview=i.multiview,this.useArrayDepthTexture=i.useArrayDepthTexture}_setTextureOptions(e={}){let t={minFilter:tn,generateMipmaps:!1,flipY:!1,internalFormat:null};e.mapping!==void 0&&(t.mapping=e.mapping),e.wrapS!==void 0&&(t.wrapS=e.wrapS),e.wrapT!==void 0&&(t.wrapT=e.wrapT),e.wrapR!==void 0&&(t.wrapR=e.wrapR),e.magFilter!==void 0&&(t.magFilter=e.magFilter),e.minFilter!==void 0&&(t.minFilter=e.minFilter),e.format!==void 0&&(t.format=e.format),e.type!==void 0&&(t.type=e.type),e.anisotropy!==void 0&&(t.anisotropy=e.anisotropy),e.colorSpace!==void 0&&(t.colorSpace=e.colorSpace),e.flipY!==void 0&&(t.flipY=e.flipY),e.generateMipmaps!==void 0&&(t.generateMipmaps=e.generateMipmaps),e.mipmapsAutoUpdate!==void 0&&(t.mipmapsAutoUpdate=e.mipmapsAutoUpdate),e.internalFormat!==void 0&&(t.internalFormat=e.internalFormat);for(let i=0;i<this.textures.length;i++)this.textures[i].setValues(t)}get texture(){return this.textures[0]}set texture(e){this.textures[0]=e}set depthTexture(e){this._depthTexture!==null&&this._depthTexture.renderTarget===this&&(this._depthTexture.renderTarget=null),e!==null&&e.renderTarget===null&&(e.renderTarget=this),this._depthTexture=e}get depthTexture(){return this._depthTexture}setSize(e,t,i=1){if(this.width!==e||this.height!==t||this.depth!==i){this.width=e,this.height=t,this.depth=i;for(let s=0,r=this.textures.length;s<r;s++)this.textures[s].image.width=e,this.textures[s].image.height=t,this.textures[s].image.depth=i,this.textures[s].isData3DTexture!==!0&&(this.textures[s].isArrayTexture=this.textures[s].image.depth>1);this.dispose()}this.viewport.set(0,0,e,t),this.scissor.set(0,0,e,t)}clone(){return new this.constructor().copy(this)}copy(e){this.width=e.width,this.height=e.height,this.depth=e.depth,this.scissor.copy(e.scissor),this.scissorTest=e.scissorTest,this.viewport.copy(e.viewport),this.textures.length=0;for(let t=0,i=e.textures.length;t<i;t++){this.textures[t]=e.textures[t].clone(),this.textures[t].isRenderTargetTexture=!0,this.textures[t].renderTarget=this;let s=Object.assign({},e.textures[t].image);this.textures[t].source=new Ro(s)}if(this.depthBuffer=e.depthBuffer,this.stencilBuffer=e.stencilBuffer,this.resolveColorBuffer=e.resolveColorBuffer,this.resolveDepthBuffer=e.resolveDepthBuffer,this.resolveStencilBuffer=e.resolveStencilBuffer,this.storeMultisampledColorBuffer=e.storeMultisampledColorBuffer,this.storeMultisampledDepthBuffer=e.storeMultisampledDepthBuffer,this.storeMultisampledStencilBuffer=e.storeMultisampledStencilBuffer,e.depthTexture!==null)if(e.depthTexture.renderTarget===e){let t=e.depthTexture.clone();t.renderTarget=null,this.depthTexture=t}else this.depthTexture=e.depthTexture;else this.depthTexture=null;return this.samples=e.samples,this.multiview=e.multiview,this.useArrayDepthTexture=e.useArrayDepthTexture,this}dispose(){this.dispatchEvent({type:"dispose"})}},ii=class extends Gc{constructor(e=1,t=1,i={}){super(e,t,i),this.isWebGLRenderTarget=!0}},Va=class extends nn{constructor(e=null,t=1,i=1,s=1){super(null),this.isDataArrayTexture=!0,this.image={data:e,width:t,height:i,depth:s},this.magFilter=Xt,this.minFilter=Xt,this.wrapR=fi,this.generateMipmaps=!1,this.flipY=!1,this.unpackAlignment=1,this.layerUpdates=new Set}copy(e){return super.copy(e),this.wrapR=e.wrapR,this}addLayerUpdate(e){this.layerUpdates.add(e)}clearLayerUpdates(){this.layerUpdates.clear()}};var Wc=class extends nn{constructor(e=null,t=1,i=1,s=1){super(null),this.isData3DTexture=!0,this.image={data:e,width:t,height:i,depth:s},this.magFilter=Xt,this.minFilter=Xt,this.wrapR=fi,this.generateMipmaps=!1,this.flipY=!1,this.unpackAlignment=1}copy(e){return super.copy(e),this.wrapR=e.wrapR,this}};var rh=class rh{constructor(e,t,i,s,r,o,a,l,c,h,d,u,f,p,_,m){this.elements=[1,0,0,0,0,1,0,0,0,0,1,0,0,0,0,1],e!==void 0&&this.set(e,t,i,s,r,o,a,l,c,h,d,u,f,p,_,m)}set(e,t,i,s,r,o,a,l,c,h,d,u,f,p,_,m){let g=this.elements;return g[0]=e,g[4]=t,g[8]=i,g[12]=s,g[1]=r,g[5]=o,g[9]=a,g[13]=l,g[2]=c,g[6]=h,g[10]=d,g[14]=u,g[3]=f,g[7]=p,g[11]=_,g[15]=m,this}identity(){return this.set(1,0,0,0,0,1,0,0,0,0,1,0,0,0,0,1),this}clone(){return new rh().fromArray(this.elements)}copy(e){let t=this.elements,i=e.elements;return t[0]=i[0],t[1]=i[1],t[2]=i[2],t[3]=i[3],t[4]=i[4],t[5]=i[5],t[6]=i[6],t[7]=i[7],t[8]=i[8],t[9]=i[9],t[10]=i[10],t[11]=i[11],t[12]=i[12],t[13]=i[13],t[14]=i[14],t[15]=i[15],this}copyPosition(e){let t=this.elements,i=e.elements;return t[12]=i[12],t[13]=i[13],t[14]=i[14],this}setFromMatrix3(e){let t=e.elements;return this.set(t[0],t[3],t[6],0,t[1],t[4],t[7],0,t[2],t[5],t[8],0,0,0,0,1),this}extractBasis(e,t,i){return this.determinantAffine()===0?(e.set(1,0,0),t.set(0,1,0),i.set(0,0,1),this):(e.setFromMatrixColumn(this,0),t.setFromMatrixColumn(this,1),i.setFromMatrixColumn(this,2),this)}makeBasis(e,t,i){return this.set(e.x,t.x,i.x,0,e.y,t.y,i.y,0,e.z,t.z,i.z,0,0,0,0,1),this}extractRotation(e){if(e.determinantAffine()===0)return this.identity();let t=this.elements,i=e.elements,s=1/so.setFromMatrixColumn(e,0).length(),r=1/so.setFromMatrixColumn(e,1).length(),o=1/so.setFromMatrixColumn(e,2).length();return t[0]=i[0]*s,t[1]=i[1]*s,t[2]=i[2]*s,t[3]=0,t[4]=i[4]*r,t[5]=i[5]*r,t[6]=i[6]*r,t[7]=0,t[8]=i[8]*o,t[9]=i[9]*o,t[10]=i[10]*o,t[11]=0,t[12]=0,t[13]=0,t[14]=0,t[15]=1,this}makeRotationFromEuler(e){let t=this.elements,i=e.x,s=e.y,r=e.z,o=Math.cos(i),a=Math.sin(i),l=Math.cos(s),c=Math.sin(s),h=Math.cos(r),d=Math.sin(r);if(e.order==="XYZ"){let u=o*h,f=o*d,p=a*h,_=a*d;t[0]=l*h,t[4]=-l*d,t[8]=c,t[1]=f+p*c,t[5]=u-_*c,t[9]=-a*l,t[2]=_-u*c,t[6]=p+f*c,t[10]=o*l}else if(e.order==="YXZ"){let u=l*h,f=l*d,p=c*h,_=c*d;t[0]=u+_*a,t[4]=p*a-f,t[8]=o*c,t[1]=o*d,t[5]=o*h,t[9]=-a,t[2]=f*a-p,t[6]=_+u*a,t[10]=o*l}else if(e.order==="ZXY"){let u=l*h,f=l*d,p=c*h,_=c*d;t[0]=u-_*a,t[4]=-o*d,t[8]=p+f*a,t[1]=f+p*a,t[5]=o*h,t[9]=_-u*a,t[2]=-o*c,t[6]=a,t[10]=o*l}else if(e.order==="ZYX"){let u=o*h,f=o*d,p=a*h,_=a*d;t[0]=l*h,t[4]=p*c-f,t[8]=u*c+_,t[1]=l*d,t[5]=_*c+u,t[9]=f*c-p,t[2]=-c,t[6]=a*l,t[10]=o*l}else if(e.order==="YZX"){let u=o*l,f=o*c,p=a*l,_=a*c;t[0]=l*h,t[4]=_-u*d,t[8]=p*d+f,t[1]=d,t[5]=o*h,t[9]=-a*h,t[2]=-c*h,t[6]=f*d+p,t[10]=u-_*d}else if(e.order==="XZY"){let u=o*l,f=o*c,p=a*l,_=a*c;t[0]=l*h,t[4]=-d,t[8]=c*h,t[1]=u*d+_,t[5]=o*h,t[9]=f*d-p,t[2]=p*d-f,t[6]=a*h,t[10]=_*d+u}return t[3]=0,t[7]=0,t[11]=0,t[12]=0,t[13]=0,t[14]=0,t[15]=1,this}makeRotationFromQuaternion(e){return this.compose(sM,e,rM)}lookAt(e,t,i){let s=this.elements;return ei.subVectors(e,t),ei.lengthSq()===0&&(ei.z=1),ei.normalize(),qs.crossVectors(i,ei),qs.lengthSq()===0&&(Math.abs(i.z)===1?ei.x+=1e-4:ei.z+=1e-4,ei.normalize(),qs.crossVectors(i,ei)),qs.normalize(),rc.crossVectors(ei,qs),s[0]=qs.x,s[4]=rc.x,s[8]=ei.x,s[1]=qs.y,s[5]=rc.y,s[9]=ei.y,s[2]=qs.z,s[6]=rc.z,s[10]=ei.z,this}multiply(e){return this.multiplyMatrices(this,e)}premultiply(e){return this.multiplyMatrices(e,this)}multiplyMatrices(e,t){let i=e.elements,s=t.elements,r=this.elements,o=i[0],a=i[4],l=i[8],c=i[12],h=i[1],d=i[5],u=i[9],f=i[13],p=i[2],_=i[6],m=i[10],g=i[14],x=i[3],b=i[7],M=i[11],A=i[15],T=s[0],v=s[4],E=s[8],N=s[12],L=s[1],C=s[5],F=s[9],W=s[13],P=s[2],X=s[6],Y=s[10],z=s[14],se=s[3],G=s[7],K=s[11],ne=s[15];return r[0]=o*T+a*L+l*P+c*se,r[4]=o*v+a*C+l*X+c*G,r[8]=o*E+a*F+l*Y+c*K,r[12]=o*N+a*W+l*z+c*ne,r[1]=h*T+d*L+u*P+f*se,r[5]=h*v+d*C+u*X+f*G,r[9]=h*E+d*F+u*Y+f*K,r[13]=h*N+d*W+u*z+f*ne,r[2]=p*T+_*L+m*P+g*se,r[6]=p*v+_*C+m*X+g*G,r[10]=p*E+_*F+m*Y+g*K,r[14]=p*N+_*W+m*z+g*ne,r[3]=x*T+b*L+M*P+A*se,r[7]=x*v+b*C+M*X+A*G,r[11]=x*E+b*F+M*Y+A*K,r[15]=x*N+b*W+M*z+A*ne,this}multiplyScalar(e){let t=this.elements;return t[0]*=e,t[4]*=e,t[8]*=e,t[12]*=e,t[1]*=e,t[5]*=e,t[9]*=e,t[13]*=e,t[2]*=e,t[6]*=e,t[10]*=e,t[14]*=e,t[3]*=e,t[7]*=e,t[11]*=e,t[15]*=e,this}determinant(){let e=this.elements,t=e[0],i=e[4],s=e[8],r=e[12],o=e[1],a=e[5],l=e[9],c=e[13],h=e[2],d=e[6],u=e[10],f=e[14],p=e[3],_=e[7],m=e[11],g=e[15],x=l*f-c*u,b=a*f-c*d,M=a*u-l*d,A=o*f-c*h,T=o*u-l*h,v=o*d-a*h;return t*(_*x-m*b+g*M)-i*(p*x-m*A+g*T)+s*(p*b-_*A+g*v)-r*(p*M-_*T+m*v)}determinantAffine(){let e=this.elements,t=e[0],i=e[4],s=e[8],r=e[1],o=e[5],a=e[9],l=e[2],c=e[6],h=e[10];return t*(o*h-a*c)-i*(r*h-a*l)+s*(r*c-o*l)}transpose(){let e=this.elements,t;return t=e[1],e[1]=e[4],e[4]=t,t=e[2],e[2]=e[8],e[8]=t,t=e[6],e[6]=e[9],e[9]=t,t=e[3],e[3]=e[12],e[12]=t,t=e[7],e[7]=e[13],e[13]=t,t=e[11],e[11]=e[14],e[14]=t,this}setPosition(e,t,i){let s=this.elements;return e.isVector3?(s[12]=e.x,s[13]=e.y,s[14]=e.z):(s[12]=e,s[13]=t,s[14]=i),this}invert(){let e=this.elements,t=e[0],i=e[1],s=e[2],r=e[3],o=e[4],a=e[5],l=e[6],c=e[7],h=e[8],d=e[9],u=e[10],f=e[11],p=e[12],_=e[13],m=e[14],g=e[15],x=t*a-i*o,b=t*l-s*o,M=t*c-r*o,A=i*l-s*a,T=i*c-r*a,v=s*c-r*l,E=h*_-d*p,N=h*m-u*p,L=h*g-f*p,C=d*m-u*_,F=d*g-f*_,W=u*g-f*m,P=x*W-b*F+M*C+A*L-T*N+v*E;if(P===0)return this.set(0,0,0,0,0,0,0,0,0,0,0,0,0,0,0,0);let X=1/P;return e[0]=(a*W-l*F+c*C)*X,e[1]=(s*F-i*W-r*C)*X,e[2]=(_*v-m*T+g*A)*X,e[3]=(u*T-d*v-f*A)*X,e[4]=(l*L-o*W-c*N)*X,e[5]=(t*W-s*L+r*N)*X,e[6]=(m*M-p*v-g*b)*X,e[7]=(h*v-u*M+f*b)*X,e[8]=(o*F-a*L+c*E)*X,e[9]=(i*L-t*F-r*E)*X,e[10]=(p*T-_*M+g*x)*X,e[11]=(d*M-h*T-f*x)*X,e[12]=(a*N-o*C-l*E)*X,e[13]=(t*C-i*N+s*E)*X,e[14]=(_*b-p*A-m*x)*X,e[15]=(h*A-d*b+u*x)*X,this}scale(e){let t=this.elements,i=e.x,s=e.y,r=e.z;return t[0]*=i,t[4]*=s,t[8]*=r,t[1]*=i,t[5]*=s,t[9]*=r,t[2]*=i,t[6]*=s,t[10]*=r,t[3]*=i,t[7]*=s,t[11]*=r,this}getMaxScaleOnAxis(){let e=this.elements,t=e[0]*e[0]+e[1]*e[1]+e[2]*e[2],i=e[4]*e[4]+e[5]*e[5]+e[6]*e[6],s=e[8]*e[8]+e[9]*e[9]+e[10]*e[10];return Math.sqrt(Math.max(t,i,s))}makeTranslation(e,t,i){return e.isVector3?this.set(1,0,0,e.x,0,1,0,e.y,0,0,1,e.z,0,0,0,1):this.set(1,0,0,e,0,1,0,t,0,0,1,i,0,0,0,1),this}makeRotationX(e){let t=Math.cos(e),i=Math.sin(e);return this.set(1,0,0,0,0,t,-i,0,0,i,t,0,0,0,0,1),this}makeRotationY(e){let t=Math.cos(e),i=Math.sin(e);return this.set(t,0,i,0,0,1,0,0,-i,0,t,0,0,0,0,1),this}makeRotationZ(e){let t=Math.cos(e),i=Math.sin(e);return this.set(t,-i,0,0,i,t,0,0,0,0,1,0,0,0,0,1),this}makeRotationAxis(e,t){let i=Math.cos(t),s=Math.sin(t),r=1-i,o=e.x,a=e.y,l=e.z,c=r*o,h=r*a;return this.set(c*o+i,c*a-s*l,c*l+s*a,0,c*a+s*l,h*a+i,h*l-s*o,0,c*l-s*a,h*l+s*o,r*l*l+i,0,0,0,0,1),this}makeScale(e,t,i){return this.set(e,0,0,0,0,t,0,0,0,0,i,0,0,0,0,1),this}makeShear(e,t,i,s,r,o){return this.set(1,i,r,0,e,1,o,0,t,s,1,0,0,0,0,1),this}compose(e,t,i){let s=this.elements,r=t._x,o=t._y,a=t._z,l=t._w,c=r+r,h=o+o,d=a+a,u=r*c,f=r*h,p=r*d,_=o*h,m=o*d,g=a*d,x=l*c,b=l*h,M=l*d,A=i.x,T=i.y,v=i.z;return s[0]=(1-(_+g))*A,s[1]=(f+M)*A,s[2]=(p-b)*A,s[3]=0,s[4]=(f-M)*T,s[5]=(1-(u+g))*T,s[6]=(m+x)*T,s[7]=0,s[8]=(p+b)*v,s[9]=(m-x)*v,s[10]=(1-(u+_))*v,s[11]=0,s[12]=e.x,s[13]=e.y,s[14]=e.z,s[15]=1,this}decompose(e,t,i){let s=this.elements;e.x=s[12],e.y=s[13],e.z=s[14];let r=this.determinantAffine();if(r===0)return i.set(1,1,1),t.identity(),this;let o=so.set(s[0],s[1],s[2]).length(),a=so.set(s[4],s[5],s[6]).length(),l=so.set(s[8],s[9],s[10]).length();r<0&&(o=-o),Ri.copy(this);let c=1/o,h=1/a,d=1/l;return Ri.elements[0]*=c,Ri.elements[1]*=c,Ri.elements[2]*=c,Ri.elements[4]*=h,Ri.elements[5]*=h,Ri.elements[6]*=h,Ri.elements[8]*=d,Ri.elements[9]*=d,Ri.elements[10]*=d,t.setFromRotationMatrix(Ri),i.x=o,i.y=a,i.z=l,this}makePerspective(e,t,i,s,r,o,a=pi,l=!1){let c=this.elements,h=2*r/(t-e),d=2*r/(i-s),u=(t+e)/(t-e),f=(i+s)/(i-s),p,_;if(l)p=r/(o-r),_=o*r/(o-r);else if(a===pi)p=-(o+r)/(o-r),_=-2*o*r/(o-r);else if(a===To)p=-o/(o-r),_=-o*r/(o-r);else throw new Error("THREE.Matrix4.makePerspective(): Invalid coordinate system: "+a);return c[0]=h,c[4]=0,c[8]=u,c[12]=0,c[1]=0,c[5]=d,c[9]=f,c[13]=0,c[2]=0,c[6]=0,c[10]=p,c[14]=_,c[3]=0,c[7]=0,c[11]=-1,c[15]=0,this}makeOrthographic(e,t,i,s,r,o,a=pi,l=!1){let c=this.elements,h=2/(t-e),d=2/(i-s),u=-(t+e)/(t-e),f=-(i+s)/(i-s),p,_;if(l)p=1/(o-r),_=o/(o-r);else if(a===pi)p=-2/(o-r),_=-(o+r)/(o-r);else if(a===To)p=-1/(o-r),_=-r/(o-r);else throw new Error("THREE.Matrix4.makeOrthographic(): Invalid coordinate system: "+a);return c[0]=h,c[4]=0,c[8]=0,c[12]=u,c[1]=0,c[5]=d,c[9]=0,c[13]=f,c[2]=0,c[6]=0,c[10]=p,c[14]=_,c[3]=0,c[7]=0,c[11]=0,c[15]=1,this}equals(e){let t=this.elements,i=e.elements;for(let s=0;s<16;s++)if(t[s]!==i[s])return!1;return!0}fromArray(e,t=0){for(let i=0;i<16;i++)this.elements[i]=e[i+t];return this}toArray(e=[],t=0){let i=this.elements;return e[t]=i[0],e[t+1]=i[1],e[t+2]=i[2],e[t+3]=i[3],e[t+4]=i[4],e[t+5]=i[5],e[t+6]=i[6],e[t+7]=i[7],e[t+8]=i[8],e[t+9]=i[9],e[t+10]=i[10],e[t+11]=i[11],e[t+12]=i[12],e[t+13]=i[13],e[t+14]=i[14],e[t+15]=i[15],e}};rh.prototype.isMatrix4=!0;var Re=rh,so=new w,Ri=new Re,sM=new w(0,0,0),rM=new w(1,1,1),qs=new w,rc=new w,ei=new w,c0=new Re,h0=new ie,Ut=class n{constructor(e=0,t=0,i=0,s=n.DEFAULT_ORDER){this.isEuler=!0,this._x=e,this._y=t,this._z=i,this._order=s}get x(){return this._x}set x(e){this._x=e,this._onChangeCallback()}get y(){return this._y}set y(e){this._y=e,this._onChangeCallback()}get z(){return this._z}set z(e){this._z=e,this._onChangeCallback()}get order(){return this._order}set order(e){this._order=e,this._onChangeCallback()}set(e,t,i,s=this._order){return this._x=e,this._y=t,this._z=i,this._order=s,this._onChangeCallback(),this}clone(){return new this.constructor(this._x,this._y,this._z,this._order)}copy(e){return this._x=e._x,this._y=e._y,this._z=e._z,this._order=e._order,this._onChangeCallback(),this}setFromRotationMatrix(e,t=this._order,i=!0){let s=e.elements,r=s[0],o=s[4],a=s[8],l=s[1],c=s[5],h=s[9],d=s[2],u=s[6],f=s[10];switch(t){case"XYZ":this._y=Math.asin(nt(a,-1,1)),Math.abs(a)<.9999999?(this._x=Math.atan2(-h,f),this._z=Math.atan2(-o,r)):(this._x=Math.atan2(u,c),this._z=0);break;case"YXZ":this._x=Math.asin(-nt(h,-1,1)),Math.abs(h)<.9999999?(this._y=Math.atan2(a,f),this._z=Math.atan2(l,c)):(this._y=Math.atan2(-d,r),this._z=0);break;case"ZXY":this._x=Math.asin(nt(u,-1,1)),Math.abs(u)<.9999999?(this._y=Math.atan2(-d,f),this._z=Math.atan2(-o,c)):(this._y=0,this._z=Math.atan2(l,r));break;case"ZYX":this._y=Math.asin(-nt(d,-1,1)),Math.abs(d)<.9999999?(this._x=Math.atan2(u,f),this._z=Math.atan2(l,r)):(this._x=0,this._z=Math.atan2(-o,c));break;case"YZX":this._z=Math.asin(nt(l,-1,1)),Math.abs(l)<.9999999?(this._x=Math.atan2(-h,c),this._y=Math.atan2(-d,r)):(this._x=0,this._y=Math.atan2(a,f));break;case"XZY":this._z=Math.asin(-nt(o,-1,1)),Math.abs(o)<.9999999?(this._x=Math.atan2(u,c),this._y=Math.atan2(a,r)):(this._x=Math.atan2(-h,f),this._y=0);break;default:Oe("Euler: .setFromRotationMatrix() encountered an unknown order: "+t)}return this._order=t,i===!0&&this._onChangeCallback(),this}setFromQuaternion(e,t,i){return c0.makeRotationFromQuaternion(e),this.setFromRotationMatrix(c0,t,i)}setFromVector3(e,t=this._order){return this.set(e.x,e.y,e.z,t)}reorder(e){return h0.setFromEuler(this),this.setFromQuaternion(h0,e)}equals(e){return e._x===this._x&&e._y===this._y&&e._z===this._z&&e._order===this._order}fromArray(e){return this._x=e[0],this._y=e[1],this._z=e[2],e[3]!==void 0&&(this._order=e[3]),this._onChangeCallback(),this}toArray(e=[],t=0){return e[t]=this._x,e[t+1]=this._y,e[t+2]=this._z,e[t+3]=this._order,e}_onChange(e){return this._onChangeCallback=e,this}_onChangeCallback(){}*[Symbol.iterator](){yield this._x,yield this._y,yield this._z,yield this._order}};Ut.DEFAULT_ORDER="XYZ";var Lo=class{constructor(){this.mask=1}set(e){this.mask=(1<<e|0)>>>0}enable(e){this.mask|=1<<e|0}enableAll(){this.mask=-1}toggle(e){this.mask^=1<<e|0}disable(e){this.mask&=~(1<<e|0)}disableAll(){this.mask=0}test(e){return(this.mask&e.mask)!==0}isEnabled(e){return(this.mask&(1<<e|0))!==0}},oM=0,u0=new w,ro=new ie,xs=new Re,oc=new w,ba=new w,aM=new w,lM=new ie,d0=new w(1,0,0),f0=new w(0,1,0),p0=new w(0,0,1),m0={type:"added"},cM={type:"removed"},oo={type:"childadded",child:null},_d={type:"childremoved",child:null},lt=class n extends mi{constructor(){super(),this.isObject3D=!0,Object.defineProperty(this,"id",{value:oM++}),this.uuid=ns(),this.name="",this.type="Object3D",this.parent=null,this.children=[],this.up=n.DEFAULT_UP.clone();let e=new w,t=new Ut,i=new ie,s=new w(1,1,1);function r(){i.setFromEuler(t,!1)}function o(){t.setFromQuaternion(i,void 0,!1)}t._onChange(r),i._onChange(o),Object.defineProperties(this,{position:{configurable:!0,enumerable:!0,value:e},rotation:{configurable:!0,enumerable:!0,value:t},quaternion:{configurable:!0,enumerable:!0,value:i},scale:{configurable:!0,enumerable:!0,value:s},modelViewMatrix:{value:new Re},normalMatrix:{value:new Fe}}),this.matrix=new Re,this.matrixWorld=new Re,this.matrixAutoUpdate=n.DEFAULT_MATRIX_AUTO_UPDATE,this.matrixWorldAutoUpdate=n.DEFAULT_MATRIX_WORLD_AUTO_UPDATE,this.matrixWorldNeedsUpdate=!1,this.layers=new Lo,this.visible=!0,this.castShadow=!1,this.receiveShadow=!1,this.frustumCulled=!0,this.renderOrder=0,this.animations=[],this.customDepthMaterial=void 0,this.customDistanceMaterial=void 0,this.static=!1,this.userData={},this.pivot=null}onBeforeShadow(){}onAfterShadow(){}onBeforeRender(){}onAfterRender(){}applyMatrix4(e){this.matrixAutoUpdate&&this.updateMatrix(),this.matrix.premultiply(e),this.matrix.decompose(this.position,this.quaternion,this.scale),this.pivot!==null&&this.position.copy(this.pivot).applyMatrix4(this.matrix).sub(this.pivot)}applyQuaternion(e){return this.quaternion.premultiply(e),this}setRotationFromAxisAngle(e,t){this.quaternion.setFromAxisAngle(e,t)}setRotationFromEuler(e){this.quaternion.setFromEuler(e,!0)}setRotationFromMatrix(e){this.quaternion.setFromRotationMatrix(e)}setRotationFromQuaternion(e){this.quaternion.copy(e)}rotateOnAxis(e,t){return ro.setFromAxisAngle(e,t),this.quaternion.multiply(ro),this}rotateOnWorldAxis(e,t){return ro.setFromAxisAngle(e,t),this.quaternion.premultiply(ro),this}rotateX(e){return this.rotateOnAxis(d0,e)}rotateY(e){return this.rotateOnAxis(f0,e)}rotateZ(e){return this.rotateOnAxis(p0,e)}translateOnAxis(e,t){return u0.copy(e).applyQuaternion(this.quaternion),this.position.add(u0.multiplyScalar(t)),this}translateX(e){return this.translateOnAxis(d0,e)}translateY(e){return this.translateOnAxis(f0,e)}translateZ(e){return this.translateOnAxis(p0,e)}localToWorld(e){return this.updateWorldMatrix(!0,!1),e.applyMatrix4(this.matrixWorld)}worldToLocal(e){return this.updateWorldMatrix(!0,!1),e.applyMatrix4(xs.copy(this.matrixWorld).invert())}lookAt(e,t,i){e.isVector3?oc.copy(e):oc.set(e,t,i);let s=this.parent;this.updateWorldMatrix(!0,!1),ba.setFromMatrixPosition(this.matrixWorld),this.isCamera||this.isLight?xs.lookAt(ba,oc,this.up):xs.lookAt(oc,ba,this.up),this.quaternion.setFromRotationMatrix(xs),s&&(xs.extractRotation(s.matrixWorld),ro.setFromRotationMatrix(xs),this.quaternion.premultiply(ro.invert()))}add(e){if(arguments.length>1){for(let t=0;t<arguments.length;t++)this.add(arguments[t]);return this}return e===this?(We("Object3D.add: object can't be added as a child of itself.",e),this):(e&&e.isObject3D?(e.removeFromParent(),e.parent=this,this.children.push(e),e.dispatchEvent(m0),oo.child=e,this.dispatchEvent(oo),oo.child=null):We("Object3D.add: object not an instance of THREE.Object3D.",e),this)}remove(e){if(arguments.length>1){for(let i=0;i<arguments.length;i++)this.remove(arguments[i]);return this}let t=this.children.indexOf(e);return t!==-1&&(e.parent=null,this.children.splice(t,1),e.dispatchEvent(cM),_d.child=e,this.dispatchEvent(_d),_d.child=null),this}removeFromParent(){let e=this.parent;return e!==null&&e.remove(this),this}clear(){return this.remove(...this.children)}attach(e){return this.updateWorldMatrix(!0,!1),xs.copy(this.matrixWorld).invert(),e.parent!==null&&(e.parent.updateWorldMatrix(!0,!1),xs.multiply(e.parent.matrixWorld)),e.applyMatrix4(xs),e.removeFromParent(),e.parent=this,this.children.push(e),e.updateWorldMatrix(!1,!0),e.dispatchEvent(m0),oo.child=e,this.dispatchEvent(oo),oo.child=null,this}getObjectById(e){return this.getObjectByProperty("id",e)}getObjectByName(e){return this.getObjectByProperty("name",e)}getObjectByProperty(e,t){if(this[e]===t)return this;for(let i=0,s=this.children.length;i<s;i++){let o=this.children[i].getObjectByProperty(e,t);if(o!==void 0)return o}}getObjectsByProperty(e,t,i=[]){this[e]===t&&i.push(this);let s=this.children;for(let r=0,o=s.length;r<o;r++)s[r].getObjectsByProperty(e,t,i);return i}getWorldPosition(e){return this.updateWorldMatrix(!0,!1),e.setFromMatrixPosition(this.matrixWorld)}getWorldQuaternion(e){return this.updateWorldMatrix(!0,!1),this.matrixWorld.decompose(ba,e,aM),e}getWorldScale(e){return this.updateWorldMatrix(!0,!1),this.matrixWorld.decompose(ba,lM,e),e}getWorldDirection(e){this.updateWorldMatrix(!0,!1);let t=this.matrixWorld.elements;return e.set(t[8],t[9],t[10]).normalize()}raycast(){}intersectsFrustum(){return!0}traverse(e){e(this);let t=this.children;for(let i=0,s=t.length;i<s;i++)t[i].traverse(e)}traverseVisible(e){if(this.visible===!1)return;e(this);let t=this.children;for(let i=0,s=t.length;i<s;i++)t[i].traverseVisible(e)}traverseAncestors(e){let t=this.parent;t!==null&&(e(t),t.traverseAncestors(e))}updateMatrix(){this.matrix.compose(this.position,this.quaternion,this.scale);let e=this.pivot;if(e!==null){let t=e.x,i=e.y,s=e.z,r=this.matrix.elements;r[12]+=t-r[0]*t-r[4]*i-r[8]*s,r[13]+=i-r[1]*t-r[5]*i-r[9]*s,r[14]+=s-r[2]*t-r[6]*i-r[10]*s}this.matrixWorldNeedsUpdate=!0}updateMatrixWorld(e){this.matrixAutoUpdate&&this.updateMatrix(),(this.matrixWorldNeedsUpdate||e)&&(this.matrixWorldAutoUpdate===!0&&(this.parent===null?this.matrixWorld.copy(this.matrix):this.matrixWorld.multiplyMatrices(this.parent.matrixWorld,this.matrix)),this.matrixWorldNeedsUpdate=!1,e=!0);let t=this.children;for(let i=0,s=t.length;i<s;i++)t[i].updateMatrixWorld(e)}updateWorldMatrix(e,t,i=!1){let s=this.parent;if(e===!0&&s!==null&&s.updateWorldMatrix(!0,!1),this.matrixAutoUpdate&&this.updateMatrix(),(this.matrixWorldNeedsUpdate||i)&&(this.matrixWorldAutoUpdate===!0&&(this.parent===null?this.matrixWorld.copy(this.matrix):this.matrixWorld.multiplyMatrices(this.parent.matrixWorld,this.matrix)),this.matrixWorldNeedsUpdate=!1,i=!0),t===!0){let r=this.children;for(let o=0,a=r.length;o<a;o++)r[o].updateWorldMatrix(!1,!0,i)}}toJSON(e){let t=e===void 0||typeof e=="string",i={};t&&(e={geometries:{},materials:{},textures:{},images:{},shapes:{},skeletons:{},animations:{},nodes:{}},i.metadata={version:4.7,type:"Object",generator:"Object3D.toJSON"});let s={};s.uuid=this.uuid,s.type=this.type,s.name=this.name,s.castShadow=this.castShadow,s.receiveShadow=this.receiveShadow,s.visible=this.visible,s.frustumCulled=this.frustumCulled,s.renderOrder=this.renderOrder,s.static=this.static,s.matrixAutoUpdate=this.matrixAutoUpdate,Object.keys(this.userData).length>0&&(s.userData=this.userData),s.layers=this.layers.mask,s.matrix=this.matrix.toArray(),s.up=this.up.toArray(),this.pivot!==null&&(s.pivot=this.pivot.toArray()),this.morphTargetDictionary!==void 0&&(s.morphTargetDictionary=Object.assign({},this.morphTargetDictionary)),this.morphTargetInfluences!==void 0&&(s.morphTargetInfluences=this.morphTargetInfluences.slice()),this.isInstancedMesh&&(s.type="InstancedMesh",s.count=this.count,s.instanceMatrix=this.instanceMatrix.toJSON(),this.instanceColor!==null&&(s.instanceColor=this.instanceColor.toJSON())),this.isBatchedMesh&&(s.type="BatchedMesh",s.perObjectFrustumCulled=this.perObjectFrustumCulled,s.sortObjects=this.sortObjects,s.drawRanges=this._drawRanges,s.reservedRanges=this._reservedRanges,s.geometryInfo=this._geometryInfo.map(a=>({...a,boundingBox:a.boundingBox?a.boundingBox.toJSON():void 0,boundingSphere:a.boundingSphere?a.boundingSphere.toJSON():void 0})),s.instanceInfo=this._instanceInfo.map(a=>({...a})),s.availableInstanceIds=this._availableInstanceIds.slice(),s.availableGeometryIds=this._availableGeometryIds.slice(),s.nextIndexStart=this._nextIndexStart,s.nextVertexStart=this._nextVertexStart,s.geometryCount=this._geometryCount,s.maxInstanceCount=this._maxInstanceCount,s.maxVertexCount=this._maxVertexCount,s.maxIndexCount=this._maxIndexCount,s.geometryInitialized=this._geometryInitialized,s.matricesTexture=this._matricesTexture.toJSON(e),s.indirectTexture=this._indirectTexture.toJSON(e),this._colorsTexture!==null&&(s.colorsTexture=this._colorsTexture.toJSON(e)),this.boundingSphere!==null&&(s.boundingSphere=this.boundingSphere.toJSON()),this.boundingBox!==null&&(s.boundingBox=this.boundingBox.toJSON()));function r(a,l){return a[l.uuid]===void 0&&(a[l.uuid]=l.toJSON(e)),l.uuid}if(this.isScene)this.background&&(this.background.isColor?s.background=this.background.toJSON():this.background.isTexture&&(s.background=this.background.toJSON(e).uuid)),this.environment&&this.environment.isTexture&&this.environment.isRenderTargetTexture!==!0&&(s.environment=this.environment.toJSON(e).uuid);else if(this.isMesh||this.isLine||this.isPoints){s.geometry=r(e.geometries,this.geometry);let a=this.geometry.parameters;if(a!==void 0&&a.shapes!==void 0){let l=a.shapes;if(Array.isArray(l))for(let c=0,h=l.length;c<h;c++){let d=l[c];r(e.shapes,d)}else r(e.shapes,l)}}if(this.isSkinnedMesh&&(s.bindMode=this.bindMode,s.bindMatrix=this.bindMatrix.toArray(),this.skeleton!==void 0&&(r(e.skeletons,this.skeleton),s.skeleton=this.skeleton.uuid)),this.material!==void 0)if(Array.isArray(this.material)){let a=[];for(let l=0,c=this.material.length;l<c;l++)a.push(r(e.materials,this.material[l]));s.material=a}else s.material=r(e.materials,this.material);if(this.children.length>0){s.children=[];for(let a=0;a<this.children.length;a++)s.children.push(this.children[a].toJSON(e).object)}if(this.animations.length>0){s.animations=[];for(let a=0;a<this.animations.length;a++){let l=this.animations[a];s.animations.push(r(e.animations,l))}}if(t){let a=o(e.geometries),l=o(e.materials),c=o(e.textures),h=o(e.images),d=o(e.shapes),u=o(e.skeletons),f=o(e.animations),p=o(e.nodes);a.length>0&&(i.geometries=a),l.length>0&&(i.materials=l),c.length>0&&(i.textures=c),h.length>0&&(i.images=h),d.length>0&&(i.shapes=d),u.length>0&&(i.skeletons=u),f.length>0&&(i.animations=f),p.length>0&&(i.nodes=p)}return i.object=s,i;function o(a){let l=[];for(let c in a){let h=a[c];delete h.metadata,l.push(h)}return l}}clone(e){return new this.constructor().copy(this,e)}copy(e,t=!0){if(this.name=e.name,this.up.copy(e.up),this.position.copy(e.position),this.rotation.order=e.rotation.order,this.quaternion.copy(e.quaternion),this.scale.copy(e.scale),this.pivot=e.pivot!==null?e.pivot.clone():null,this.matrix.copy(e.matrix),this.matrixWorld.copy(e.matrixWorld),this.matrixAutoUpdate=e.matrixAutoUpdate,this.matrixWorldAutoUpdate=e.matrixWorldAutoUpdate,this.matrixWorldNeedsUpdate=e.matrixWorldNeedsUpdate,this.layers.mask=e.layers.mask,this.visible=e.visible,this.castShadow=e.castShadow,this.receiveShadow=e.receiveShadow,this.frustumCulled=e.frustumCulled,this.renderOrder=e.renderOrder,this.static=e.static,this.animations=e.animations.slice(),this.userData=JSON.parse(JSON.stringify(e.userData)),t===!0)for(let i=0;i<e.children.length;i++){let s=e.children[i];this.add(s.clone())}return this}dispose(){this.dispatchEvent({type:"dispose"})}};lt.DEFAULT_UP=new w(0,1,0);lt.DEFAULT_MATRIX_AUTO_UPDATE=!0;lt.DEFAULT_MATRIX_WORLD_AUTO_UPDATE=!0;var at=class extends lt{constructor(){super(),this.isGroup=!0,this.type="Group"}},hM={type:"move"},Co=class{constructor(){this._targetRay=null,this._grip=null,this._hand=null}getHandSpace(){return this._hand===null&&(this._hand=new at,this._hand.matrixAutoUpdate=!1,this._hand.visible=!1,this._hand.joints={},this._hand.inputState={pinching:!1}),this._hand}getTargetRaySpace(){return this._targetRay===null&&(this._targetRay=new at,this._targetRay.matrixAutoUpdate=!1,this._targetRay.visible=!1,this._targetRay.hasLinearVelocity=!1,this._targetRay.linearVelocity=new w,this._targetRay.hasAngularVelocity=!1,this._targetRay.angularVelocity=new w),this._targetRay}getGripSpace(){return this._grip===null&&(this._grip=new at,this._grip.matrixAutoUpdate=!1,this._grip.visible=!1,this._grip.hasLinearVelocity=!1,this._grip.linearVelocity=new w,this._grip.hasAngularVelocity=!1,this._grip.angularVelocity=new w,this._grip.eventsEnabled=!1),this._grip}dispatchEvent(e){return this._targetRay!==null&&this._targetRay.dispatchEvent(e),this._grip!==null&&this._grip.dispatchEvent(e),this._hand!==null&&this._hand.dispatchEvent(e),this}connect(e){if(e&&e.hand){let t=this._hand;if(t)for(let i of e.hand.values())this._getHandJoint(t,i)}return this.dispatchEvent({type:"connected",data:e}),this}disconnect(e){return this.dispatchEvent({type:"disconnected",data:e}),this._targetRay!==null&&(this._targetRay.visible=!1),this._grip!==null&&(this._grip.visible=!1),this._hand!==null&&(this._hand.visible=!1),this}update(e,t,i){let s=null,r=null,o=null,a=this._targetRay,l=this._grip,c=this._hand;if(e&&t.session.visibilityState!=="visible-blurred"){if(c&&e.hand){o=!0;for(let _ of e.hand.values()){let m=t.getJointPose(_,i),g=this._getHandJoint(c,_);m!==null&&(g.matrix.fromArray(m.transform.matrix),g.matrix.decompose(g.position,g.quaternion,g.scale),g.matrixWorldNeedsUpdate=!0,g.jointRadius=m.radius),g.visible=m!==null}let h=c.joints["index-finger-tip"],d=c.joints["thumb-tip"],u=h.position.distanceTo(d.position),f=.02,p=.005;c.inputState.pinching&&u>f+p?(c.inputState.pinching=!1,this.dispatchEvent({type:"pinchend",handedness:e.handedness,target:this})):!c.inputState.pinching&&u<=f-p&&(c.inputState.pinching=!0,this.dispatchEvent({type:"pinchstart",handedness:e.handedness,target:this}))}else l!==null&&e.gripSpace&&(r=t.getPose(e.gripSpace,i),r!==null&&(l.matrix.fromArray(r.transform.matrix),l.matrix.decompose(l.position,l.quaternion,l.scale),l.matrixWorldNeedsUpdate=!0,r.linearVelocity?(l.hasLinearVelocity=!0,l.linearVelocity.copy(r.linearVelocity)):l.hasLinearVelocity=!1,r.angularVelocity?(l.hasAngularVelocity=!0,l.angularVelocity.copy(r.angularVelocity)):l.hasAngularVelocity=!1,l.eventsEnabled&&l.dispatchEvent({type:"gripUpdated",data:e,target:this})));a!==null&&(s=t.getPose(e.targetRaySpace,i),s===null&&r!==null&&(s=r),s!==null&&(a.matrix.fromArray(s.transform.matrix),a.matrix.decompose(a.position,a.quaternion,a.scale),a.matrixWorldNeedsUpdate=!0,s.linearVelocity?(a.hasLinearVelocity=!0,a.linearVelocity.copy(s.linearVelocity)):a.hasLinearVelocity=!1,s.angularVelocity?(a.hasAngularVelocity=!0,a.angularVelocity.copy(s.angularVelocity)):a.hasAngularVelocity=!1,this.dispatchEvent(hM)))}return a!==null&&(a.visible=s!==null),l!==null&&(l.visible=r!==null),c!==null&&(c.visible=o!==null),this}_getHandJoint(e,t){if(e.joints[t.jointName]===void 0){let i=new at;i.matrixAutoUpdate=!1,i.visible=!1,e.joints[t.jointName]=i,e.add(i)}return e.joints[t.jointName]}},Ug={aliceblue:15792383,antiquewhite:16444375,aqua:65535,aquamarine:8388564,azure:15794175,beige:16119260,bisque:16770244,black:0,blanchedalmond:16772045,blue:255,blueviolet:9055202,brown:10824234,burlywood:14596231,cadetblue:6266528,chartreuse:8388352,chocolate:13789470,coral:16744272,cornflowerblue:6591981,cornsilk:16775388,crimson:14423100,cyan:65535,darkblue:139,darkcyan:35723,darkgoldenrod:12092939,darkgray:11119017,darkgreen:25600,darkgrey:11119017,darkkhaki:12433259,darkmagenta:9109643,darkolivegreen:5597999,darkorange:16747520,darkorchid:10040012,darkred:9109504,darksalmon:15308410,darkseagreen:9419919,darkslateblue:4734347,darkslategray:3100495,darkslategrey:3100495,darkturquoise:52945,darkviolet:9699539,deeppink:16716947,deepskyblue:49151,dimgray:6908265,dimgrey:6908265,dodgerblue:2003199,firebrick:11674146,floralwhite:16775920,forestgreen:2263842,fuchsia:16711935,gainsboro:14474460,ghostwhite:16316671,gold:16766720,goldenrod:14329120,gray:8421504,green:32768,greenyellow:11403055,grey:8421504,honeydew:15794160,hotpink:16738740,indianred:13458524,indigo:4915330,ivory:16777200,khaki:15787660,lavender:15132410,lavenderblush:16773365,lawngreen:8190976,lemonchiffon:16775885,lightblue:11393254,lightcoral:15761536,lightcyan:14745599,lightgoldenrodyellow:16448210,lightgray:13882323,lightgreen:9498256,lightgrey:13882323,lightpink:16758465,lightsalmon:16752762,lightseagreen:2142890,lightskyblue:8900346,lightslategray:7833753,lightslategrey:7833753,lightsteelblue:11584734,lightyellow:16777184,lime:65280,limegreen:3329330,linen:16445670,magenta:16711935,maroon:8388608,mediumaquamarine:6737322,mediumblue:205,mediumorchid:12211667,mediumpurple:9662683,mediumseagreen:3978097,mediumslateblue:8087790,mediumspringgreen:64154,mediumturquoise:4772300,mediumvioletred:13047173,midnightblue:1644912,mintcream:16121850,mistyrose:16770273,moccasin:16770229,navajowhite:16768685,navy:128,oldlace:16643558,olive:8421376,olivedrab:7048739,orange:16753920,orangered:16729344,orchid:14315734,palegoldenrod:15657130,palegreen:10025880,paleturquoise:11529966,palevioletred:14381203,papayawhip:16773077,peachpuff:16767673,peru:13468991,pink:16761035,plum:14524637,powderblue:11591910,purple:8388736,rebeccapurple:6697881,red:16711680,rosybrown:12357519,royalblue:4286945,saddlebrown:9127187,salmon:16416882,sandybrown:16032864,seagreen:3050327,seashell:16774638,sienna:10506797,silver:12632256,skyblue:8900331,slateblue:6970061,slategray:7372944,slategrey:7372944,snow:16775930,springgreen:65407,steelblue:4620980,tan:13808780,teal:32896,thistle:14204888,tomato:16737095,turquoise:4251856,violet:15631086,wheat:16113331,white:16777215,whitesmoke:16119285,yellow:16776960,yellowgreen:10145074},Ys={h:0,s:0,l:0},ac={h:0,s:0,l:0};function vd(n,e,t){return t<0&&(t+=1),t>1&&(t-=1),t<1/6?n+(e-n)*6*t:t<1/2?e:t<2/3?n+(e-n)*6*(2/3-t):n}var _e=class{constructor(e,t,i){return this.isColor=!0,this.r=1,this.g=1,this.b=1,this.set(e,t,i)}set(e,t,i){if(t===void 0&&i===void 0){let s=e;s&&s.isColor?this.copy(s):typeof s=="number"?this.setHex(s):typeof s=="string"&&this.setStyle(s)}else this.setRGB(e,t,i);return this}setScalar(e){return this.r=e,this.g=e,this.b=e,this}setHex(e,t=Nt){return e=Math.floor(e),this.r=(e>>16&255)/255,this.g=(e>>8&255)/255,this.b=(e&255)/255,tt.colorSpaceToWorking(this,t),this}setRGB(e,t,i,s=tt.workingColorSpace){return this.r=e,this.g=t,this.b=i,tt.colorSpaceToWorking(this,s),this}setHSL(e,t,i,s=tt.workingColorSpace){if(e=Ef(e,1),t=nt(t,0,1),i=nt(i,0,1),t===0)this.r=this.g=this.b=i;else{let r=i<=.5?i*(1+t):i+t-i*t,o=2*i-r;this.r=vd(o,r,e+1/3),this.g=vd(o,r,e),this.b=vd(o,r,e-1/3)}return tt.colorSpaceToWorking(this,s),this}setStyle(e,t=Nt){function i(r){r!==void 0&&parseFloat(r)<1&&Oe("Color: Alpha component of "+e+" will be ignored.")}let s;if(s=/^(\w+)\(([^\)]*)\)/.exec(e)){let r,o=s[1],a=s[2];switch(o){case"rgb":case"rgba":if(r=/^\s*(\d+)\s*,\s*(\d+)\s*,\s*(\d+)\s*(?:,\s*(\d+(?:\.\d+)?|\.\d+)\s*)?$/.exec(a))return i(r[4]),this.setRGB(Math.min(255,parseInt(r[1],10))/255,Math.min(255,parseInt(r[2],10))/255,Math.min(255,parseInt(r[3],10))/255,t);if(r=/^\s*(\d+(?:\.\d+)?|\.\d+)\%\s*,\s*(\d+(?:\.\d+)?|\.\d+)\%\s*,\s*(\d+(?:\.\d+)?|\.\d+)\%\s*(?:,\s*(\d+(?:\.\d+)?|\.\d+)\s*)?$/.exec(a))return i(r[4]),this.setRGB(Math.min(100,parseFloat(r[1]))/100,Math.min(100,parseFloat(r[2]))/100,Math.min(100,parseFloat(r[3]))/100,t);break;case"hsl":case"hsla":if(r=/^\s*([+-]?(?:\d+(?:\.\d+)?|\.\d+))\s*,\s*(\d+(?:\.\d+)?|\.\d+)\%\s*,\s*(\d+(?:\.\d+)?|\.\d+)\%\s*(?:,\s*(\d+(?:\.\d+)?|\.\d+)\s*)?$/.exec(a))return i(r[4]),this.setHSL(parseFloat(r[1])/360,parseFloat(r[2])/100,parseFloat(r[3])/100,t);break;default:Oe("Color: Unknown color model "+e)}}else if(s=/^\#([A-Fa-f\d]+)$/.exec(e)){let r=s[1],o=r.length;if(o===3)return this.setRGB(parseInt(r.charAt(0),16)/15,parseInt(r.charAt(1),16)/15,parseInt(r.charAt(2),16)/15,t);if(o===6)return this.setHex(parseInt(r,16),t);Oe("Color: Invalid hex color "+e)}else if(e&&e.length>0)return this.setColorName(e,t);return this}setColorName(e,t=Nt){let i=Ug[e.toLowerCase()];return i!==void 0?this.setHex(i,t):Oe("Color: Unknown color "+e),this}clone(){return new this.constructor(this.r,this.g,this.b)}copy(e){return this.r=e.r,this.g=e.g,this.b=e.b,this}copySRGBToLinear(e){return this.r=ws(e.r),this.g=ws(e.g),this.b=ws(e.b),this}copyLinearToSRGB(e){return this.r=Eo(e.r),this.g=Eo(e.g),this.b=Eo(e.b),this}convertSRGBToLinear(){return this.copySRGBToLinear(this),this}convertLinearToSRGB(){return this.copyLinearToSRGB(this),this}getHex(e=Nt){return tt.workingToColorSpace(Rn.copy(this),e),Math.round(nt(Rn.r*255,0,255))*65536+Math.round(nt(Rn.g*255,0,255))*256+Math.round(nt(Rn.b*255,0,255))}getHexString(e=Nt){return("000000"+this.getHex(e).toString(16)).slice(-6)}getHSL(e,t=tt.workingColorSpace){tt.workingToColorSpace(Rn.copy(this),t);let i=Rn.r,s=Rn.g,r=Rn.b,o=Math.max(i,s,r),a=Math.min(i,s,r),l,c,h=(a+o)/2;if(a===o)l=0,c=0;else{let d=o-a;switch(c=h<=.5?d/(o+a):d/(2-o-a),o){case i:l=(s-r)/d+(s<r?6:0);break;case s:l=(r-i)/d+2;break;case r:l=(i-s)/d+4;break}l/=6}return e.h=l,e.s=c,e.l=h,e}getRGB(e,t=tt.workingColorSpace){return tt.workingToColorSpace(Rn.copy(this),t),e.r=Rn.r,e.g=Rn.g,e.b=Rn.b,e}getStyle(e=Nt){tt.workingToColorSpace(Rn.copy(this),e);let t=Rn.r,i=Rn.g,s=Rn.b;return e!==Nt?`color(${e} ${t.toFixed(3)} ${i.toFixed(3)} ${s.toFixed(3)})`:`rgb(${Math.round(t*255)},${Math.round(i*255)},${Math.round(s*255)})`}offsetHSL(e,t,i){return this.getHSL(Ys),this.setHSL(Ys.h+e,Ys.s+t,Ys.l+i)}add(e){return this.r+=e.r,this.g+=e.g,this.b+=e.b,this}addColors(e,t){return this.r=e.r+t.r,this.g=e.g+t.g,this.b=e.b+t.b,this}addScalar(e){return this.r+=e,this.g+=e,this.b+=e,this}sub(e){return this.r=Math.max(0,this.r-e.r),this.g=Math.max(0,this.g-e.g),this.b=Math.max(0,this.b-e.b),this}multiply(e){return this.r*=e.r,this.g*=e.g,this.b*=e.b,this}multiplyScalar(e){return this.r*=e,this.g*=e,this.b*=e,this}lerp(e,t){return this.r+=(e.r-this.r)*t,this.g+=(e.g-this.g)*t,this.b+=(e.b-this.b)*t,this}lerpColors(e,t,i){return this.r=e.r+(t.r-e.r)*i,this.g=e.g+(t.g-e.g)*i,this.b=e.b+(t.b-e.b)*i,this}lerpHSL(e,t){this.getHSL(Ys),e.getHSL(ac);let i=Fa(Ys.h,ac.h,t),s=Fa(Ys.s,ac.s,t),r=Fa(Ys.l,ac.l,t);return this.setHSL(i,s,r),this}setFromVector3(e){return this.r=e.x,this.g=e.y,this.b=e.z,this}applyMatrix3(e){let t=this.r,i=this.g,s=this.b,r=e.elements;return this.r=r[0]*t+r[3]*i+r[6]*s,this.g=r[1]*t+r[4]*i+r[7]*s,this.b=r[2]*t+r[5]*i+r[8]*s,this}equals(e){return e.r===this.r&&e.g===this.g&&e.b===this.b}fromArray(e,t=0){return this.r=e[t],this.g=e[t+1],this.b=e[t+2],this}toArray(e=[],t=0){return e[t]=this.r,e[t+1]=this.g,e[t+2]=this.b,e}fromBufferAttribute(e,t){return this.r=e.getX(t),this.g=e.getY(t),this.b=e.getZ(t),this}toJSON(){return this.getHex()}*[Symbol.iterator](){yield this.r,yield this.g,yield this.b}},Rn=new _e;_e.NAMES=Ug;var za=class n{constructor(e,t=1,i=1e3){this.isFog=!0,this.name="",this.color=new _e(e),this.near=t,this.far=i}clone(){return new n(this.color,this.near,this.far)}toJSON(){return{type:"Fog",name:this.name,color:this.color.getHex(),near:this.near,far:this.far}}},Ga=class extends lt{constructor(){super(),this.isScene=!0,this.type="Scene",this.background=null,this.environment=null,this.fog=null,this.backgroundBlurriness=0,this.backgroundIntensity=1,this.backgroundRotation=new Ut,this.environmentIntensity=1,this.environmentRotation=new Ut,this.overrideMaterial=null,typeof __THREE_DEVTOOLS__<"u"&&__THREE_DEVTOOLS__.dispatchEvent(new CustomEvent("observe",{detail:this}))}copy(e,t){return super.copy(e,t),this.background=e.background!==null?e.background.clone():null,this.environment=e.environment!==null?e.environment.clone():null,this.fog=e.fog!==null?e.fog.clone():null,this.backgroundBlurriness=e.backgroundBlurriness,this.backgroundIntensity=e.backgroundIntensity,this.backgroundRotation.copy(e.backgroundRotation),this.environmentIntensity=e.environmentIntensity,this.environmentRotation.copy(e.environmentRotation),this.overrideMaterial=e.overrideMaterial!==null?e.overrideMaterial.clone():null,this.matrixAutoUpdate=e.matrixAutoUpdate,this}toJSON(e){let t=super.toJSON(e);return this.fog!==null&&(t.object.fog=this.fog.toJSON()),t.object.backgroundBlurriness=this.backgroundBlurriness,t.object.backgroundIntensity=this.backgroundIntensity,t.object.backgroundRotation=this.backgroundRotation.toArray(),t.object.environmentIntensity=this.environmentIntensity,t.object.environmentRotation=this.environmentRotation.toArray(),t}},Li=new w,ys=new w,xd=new w,Ms=new w,ao=new w,lo=new w,g0=new w,yd=new w,Md=new w,Ed=new w,Sd=new Et,bd=new Et,Td=new Et,Ts=class n{constructor(e=new w,t=new w,i=new w){this.a=e,this.b=t,this.c=i}static getNormal(e,t,i,s){s.subVectors(i,t),Li.subVectors(e,t),s.cross(Li);let r=s.lengthSq();return r>0?s.multiplyScalar(1/Math.sqrt(r)):s.set(0,0,0)}static getBarycoord(e,t,i,s,r){Li.subVectors(s,t),ys.subVectors(i,t),xd.subVectors(e,t);let o=Li.dot(Li),a=Li.dot(ys),l=Li.dot(xd),c=ys.dot(ys),h=ys.dot(xd),d=o*c-a*a;if(d===0)return r.set(0,0,0),null;let u=1/d,f=(c*l-a*h)*u,p=(o*h-a*l)*u;return r.set(1-f-p,p,f)}static containsPoint(e,t,i,s){return this.getBarycoord(e,t,i,s,Ms)===null?!1:Ms.x>=0&&Ms.y>=0&&Ms.x+Ms.y<=1}static getInterpolation(e,t,i,s,r,o,a,l){return this.getBarycoord(e,t,i,s,Ms)===null?(l.x=0,l.y=0,"z"in l&&(l.z=0),"w"in l&&(l.w=0),null):(l.setScalar(0),l.addScaledVector(r,Ms.x),l.addScaledVector(o,Ms.y),l.addScaledVector(a,Ms.z),l)}static getInterpolatedAttribute(e,t,i,s,r,o){return Sd.setScalar(0),bd.setScalar(0),Td.setScalar(0),Sd.fromBufferAttribute(e,t),bd.fromBufferAttribute(e,i),Td.fromBufferAttribute(e,s),o.setScalar(0),o.addScaledVector(Sd,r.x),o.addScaledVector(bd,r.y),o.addScaledVector(Td,r.z),o}static isFrontFacing(e,t,i,s){return Li.subVectors(i,t),ys.subVectors(e,t),Li.cross(ys).dot(s)<0}set(e,t,i){return this.a.copy(e),this.b.copy(t),this.c.copy(i),this}setFromPointsAndIndices(e,t,i,s){return this.a.copy(e[t]),this.b.copy(e[i]),this.c.copy(e[s]),this}setFromAttributeAndIndices(e,t,i,s){return this.a.fromBufferAttribute(e,t),this.b.fromBufferAttribute(e,i),this.c.fromBufferAttribute(e,s),this}clone(){return new this.constructor().copy(this)}copy(e){return this.a.copy(e.a),this.b.copy(e.b),this.c.copy(e.c),this}getArea(){return Li.subVectors(this.c,this.b),ys.subVectors(this.a,this.b),Li.cross(ys).length()*.5}getMidpoint(e){return e.addVectors(this.a,this.b).add(this.c).multiplyScalar(1/3)}getNormal(e){return n.getNormal(this.a,this.b,this.c,e)}getPlane(e){return e.setFromCoplanarPoints(this.a,this.b,this.c)}getBarycoord(e,t){return n.getBarycoord(e,this.a,this.b,this.c,t)}getInterpolation(e,t,i,s,r){return n.getInterpolation(e,this.a,this.b,this.c,t,i,s,r)}containsPoint(e){return n.containsPoint(e,this.a,this.b,this.c)}isFrontFacing(e){return n.isFrontFacing(this.a,this.b,this.c,e)}intersectsBox(e){return e.intersectsTriangle(this)}closestPointToPoint(e,t){let i=this.a,s=this.b,r=this.c,o,a;ao.subVectors(s,i),lo.subVectors(r,i),yd.subVectors(e,i);let l=ao.dot(yd),c=lo.dot(yd);if(l<=0&&c<=0)return t.copy(i);Md.subVectors(e,s);let h=ao.dot(Md),d=lo.dot(Md);if(h>=0&&d<=h)return t.copy(s);let u=l*d-h*c;if(u<=0&&l>=0&&h<=0&&l-h>0)return o=l/(l-h),t.copy(i).addScaledVector(ao,o);Ed.subVectors(e,r);let f=ao.dot(Ed),p=lo.dot(Ed);if(p>=0&&f<=p)return t.copy(r);let _=f*c-l*p;if(_<=0&&c>=0&&p<=0)return a=c/(c-p),t.copy(i).addScaledVector(lo,a);let m=h*p-f*d;if(m<=0&&d-h>=0&&f-p>=0)return g0.subVectors(r,s),a=(d-h)/(d-h+(f-p)),t.copy(s).addScaledVector(g0,a);let g=1/(m+_+u);return o=_*g,a=u*g,t.copy(i).addScaledVector(ao,o).addScaledVector(lo,a)}equals(e){return e.a.equals(this.a)&&e.b.equals(this.b)&&e.c.equals(this.c)}},Hn=class{constructor(e=new w(1/0,1/0,1/0),t=new w(-1/0,-1/0,-1/0)){this.isBox3=!0,this.min=e,this.max=t}set(e,t){return this.min.copy(e),this.max.copy(t),this}setFromArray(e){this.makeEmpty();for(let t=0,i=e.length;t<i;t+=3)this.expandByPoint(Ci.fromArray(e,t));return this}setFromBufferAttribute(e){this.makeEmpty();for(let t=0,i=e.count;t<i;t++)this.expandByPoint(Ci.fromBufferAttribute(e,t));return this}setFromPoints(e){this.makeEmpty();for(let t=0,i=e.length;t<i;t++)this.expandByPoint(e[t]);return this}setFromCenterAndSize(e,t){let i=Ci.copy(t).multiplyScalar(.5);return this.min.copy(e).sub(i),this.max.copy(e).add(i),this}setFromObject(e,t=!1){return this.makeEmpty(),this.expandByObject(e,t)}clone(){return new this.constructor().copy(this)}copy(e){return this.min.copy(e.min),this.max.copy(e.max),this}makeEmpty(){return this.min.x=this.min.y=this.min.z=1/0,this.max.x=this.max.y=this.max.z=-1/0,this}isEmpty(){return this.max.x<this.min.x||this.max.y<this.min.y||this.max.z<this.min.z}getCenter(e){return this.isEmpty()?e.set(0,0,0):e.addVectors(this.min,this.max).multiplyScalar(.5)}getSize(e){return this.isEmpty()?e.set(0,0,0):e.subVectors(this.max,this.min)}expandByPoint(e){return this.min.min(e),this.max.max(e),this}expandByVector(e){return this.min.sub(e),this.max.add(e),this}expandByScalar(e){return this.min.addScalar(-e),this.max.addScalar(e),this}expandByObject(e,t=!1){e.updateWorldMatrix(!1,!1);let i=e.geometry;if(i!==void 0){let r=i.getAttribute("position");if(t===!0&&r!==void 0&&e.isInstancedMesh!==!0&&e.isBatchedMesh!==!0)for(let o=0,a=r.count;o<a;o++)e.isMesh===!0?e.getVertexPosition(o,Ci):Ci.fromBufferAttribute(r,o),Ci.applyMatrix4(e.matrixWorld),this.expandByPoint(Ci);else e.boundingBox!==void 0?(e.boundingBox===null&&e.computeBoundingBox(),lc.copy(e.boundingBox)):(i.boundingBox===null&&i.computeBoundingBox(),lc.copy(i.boundingBox)),lc.applyMatrix4(e.matrixWorld),this.union(lc)}let s=e.children;for(let r=0,o=s.length;r<o;r++)this.expandByObject(s[r],t);return this}containsPoint(e){return e.x>=this.min.x&&e.x<=this.max.x&&e.y>=this.min.y&&e.y<=this.max.y&&e.z>=this.min.z&&e.z<=this.max.z}containsBox(e){return this.min.x<=e.min.x&&e.max.x<=this.max.x&&this.min.y<=e.min.y&&e.max.y<=this.max.y&&this.min.z<=e.min.z&&e.max.z<=this.max.z}getParameter(e,t){return t.set((e.x-this.min.x)/(this.max.x-this.min.x),(e.y-this.min.y)/(this.max.y-this.min.y),(e.z-this.min.z)/(this.max.z-this.min.z))}intersectsBox(e){return e.max.x>=this.min.x&&e.min.x<=this.max.x&&e.max.y>=this.min.y&&e.min.y<=this.max.y&&e.max.z>=this.min.z&&e.min.z<=this.max.z}intersectsSphere(e){return this.clampPoint(e.center,Ci),Ci.distanceToSquared(e.center)<=e.radius*e.radius}intersectsPlane(e){let t,i;return e.normal.x>0?(t=e.normal.x*this.min.x,i=e.normal.x*this.max.x):(t=e.normal.x*this.max.x,i=e.normal.x*this.min.x),e.normal.y>0?(t+=e.normal.y*this.min.y,i+=e.normal.y*this.max.y):(t+=e.normal.y*this.max.y,i+=e.normal.y*this.min.y),e.normal.z>0?(t+=e.normal.z*this.min.z,i+=e.normal.z*this.max.z):(t+=e.normal.z*this.max.z,i+=e.normal.z*this.min.z),t<=-e.constant&&i>=-e.constant}intersectsTriangle(e){if(this.isEmpty())return!1;this.getCenter(Ta),cc.subVectors(this.max,Ta),co.subVectors(e.a,Ta),ho.subVectors(e.b,Ta),uo.subVectors(e.c,Ta),js.subVectors(ho,co),$s.subVectors(uo,ho),xr.subVectors(co,uo);let t=[0,-js.z,js.y,0,-$s.z,$s.y,0,-xr.z,xr.y,js.z,0,-js.x,$s.z,0,-$s.x,xr.z,0,-xr.x,-js.y,js.x,0,-$s.y,$s.x,0,-xr.y,xr.x,0];return!wd(t,co,ho,uo,cc)||(t=[1,0,0,0,1,0,0,0,1],!wd(t,co,ho,uo,cc))?!1:(hc.crossVectors(js,$s),t=[hc.x,hc.y,hc.z],wd(t,co,ho,uo,cc))}clampPoint(e,t){return t.copy(e).clamp(this.min,this.max)}distanceToPoint(e){return this.clampPoint(e,Ci).distanceTo(e)}getBoundingSphere(e){return this.isEmpty()?e.makeEmpty():(this.getCenter(e.center),e.radius=this.getSize(Ci).length()*.5),e}intersect(e){return this.min.max(e.min),this.max.min(e.max),this.isEmpty()&&this.makeEmpty(),this}union(e){return this.min.min(e.min),this.max.max(e.max),this}applyMatrix4(e){return this.isEmpty()?this:(Es[0].set(this.min.x,this.min.y,this.min.z).applyMatrix4(e),Es[1].set(this.min.x,this.min.y,this.max.z).applyMatrix4(e),Es[2].set(this.min.x,this.max.y,this.min.z).applyMatrix4(e),Es[3].set(this.min.x,this.max.y,this.max.z).applyMatrix4(e),Es[4].set(this.max.x,this.min.y,this.min.z).applyMatrix4(e),Es[5].set(this.max.x,this.min.y,this.max.z).applyMatrix4(e),Es[6].set(this.max.x,this.max.y,this.min.z).applyMatrix4(e),Es[7].set(this.max.x,this.max.y,this.max.z).applyMatrix4(e),this.setFromPoints(Es),this)}translate(e){return this.min.add(e),this.max.add(e),this}equals(e){return e.min.equals(this.min)&&e.max.equals(this.max)}toJSON(){return{min:this.min.toArray(),max:this.max.toArray()}}fromJSON(e){return this.min.fromArray(e.min),this.max.fromArray(e.max),this}},Es=[new w,new w,new w,new w,new w,new w,new w,new w],Ci=new w,lc=new Hn,co=new w,ho=new w,uo=new w,js=new w,$s=new w,xr=new w,Ta=new w,cc=new w,hc=new w,yr=new w;function wd(n,e,t,i,s){for(let r=0,o=n.length-3;r<=o;r+=3){yr.fromArray(n,r);let a=s.x*Math.abs(yr.x)+s.y*Math.abs(yr.y)+s.z*Math.abs(yr.z),l=e.dot(yr),c=t.dot(yr),h=i.dot(yr);if(Math.max(-Math.max(l,c,h),Math.min(l,c,h))>a)return!1}return!0}var Kt=new w,uc=new ye,uM=0,qe=class extends mi{constructor(e,t,i=!1){if(super(),Array.isArray(e))throw new TypeError("THREE.BufferAttribute: array should be a Typed Array.");this.isBufferAttribute=!0,Object.defineProperty(this,"id",{value:uM++}),this.name="",this.array=e,this.itemSize=t,this.count=e!==void 0?e.length/t:0,this.normalized=i,this.usage=xf,this.updateRanges=[],this.gpuType=oi,this.version=0,this._normalizationScale=e!==void 0?Yh(e):void 0}onUploadCallback(){}set needsUpdate(e){e===!0&&this.version++}setUsage(e){return this.usage=e,this}addUpdateRange(e,t){this.updateRanges.push({start:e,count:t})}clearUpdateRanges(){this.updateRanges.length=0}copy(e){return this.name=e.name,this.array=new e.array.constructor(e.array),this.itemSize=e.itemSize,this.count=e.count,this.normalized=e.normalized,this.usage=e.usage,this.gpuType=e.gpuType,this._normalizationScale=e._normalizationScale,this}copyAt(e,t,i){e*=this.itemSize,i*=t.itemSize;for(let s=0,r=this.itemSize;s<r;s++)this.array[e+s]=t.array[i+s];return this}copyArray(e){return this.array.set(e),this}applyMatrix3(e){if(this.itemSize===2)for(let t=0,i=this.count;t<i;t++)uc.fromBufferAttribute(this,t),uc.applyMatrix3(e),this.setXY(t,uc.x,uc.y);else if(this.itemSize===3)for(let t=0,i=this.count;t<i;t++)Kt.fromBufferAttribute(this,t),Kt.applyMatrix3(e),this.setXYZ(t,Kt.x,Kt.y,Kt.z);return this}applyMatrix4(e){for(let t=0,i=this.count;t<i;t++)Kt.fromBufferAttribute(this,t),Kt.applyMatrix4(e),this.setXYZ(t,Kt.x,Kt.y,Kt.z);return this}applyNormalMatrix(e){for(let t=0,i=this.count;t<i;t++)Kt.fromBufferAttribute(this,t),Kt.applyNormalMatrix(e),this.setXYZ(t,Kt.x,Kt.y,Kt.z);return this}transformDirection(e){for(let t=0,i=this.count;t<i;t++)Kt.fromBufferAttribute(this,t),Kt.transformDirection(e),this.setXYZ(t,Kt.x,Kt.y,Kt.z);return this}set(e,t=0){return this.array.set(e,t),this}getComponent(e,t){let i=this.array[e*this.itemSize+t];return this.normalized&&(i=this._denormalize(i)),i}setComponent(e,t,i){return this.normalized&&(i=this._normalize(i)),this.array[e*this.itemSize+t]=i,this}getX(e){let t=this.array[e*this.itemSize];return this.normalized&&(t=this._denormalize(t)),t}setX(e,t){return this.normalized&&(t=this._normalize(t)),this.array[e*this.itemSize]=t,this}getY(e){let t=this.array[e*this.itemSize+1];return this.normalized&&(t=this._denormalize(t)),t}setY(e,t){return this.normalized&&(t=this._normalize(t)),this.array[e*this.itemSize+1]=t,this}getZ(e){let t=this.array[e*this.itemSize+2];return this.normalized&&(t=this._denormalize(t)),t}setZ(e,t){return this.normalized&&(t=this._normalize(t)),this.array[e*this.itemSize+2]=t,this}getW(e){let t=this.array[e*this.itemSize+3];return this.normalized&&(t=this._denormalize(t)),t}setW(e,t){return this.normalized&&(t=this._normalize(t)),this.array[e*this.itemSize+3]=t,this}setXY(e,t,i){return e*=this.itemSize,this.normalized&&(t=this._normalize(t),i=this._normalize(i)),this.array[e+0]=t,this.array[e+1]=i,this}setXYZ(e,t,i,s){return e*=this.itemSize,this.normalized&&(t=this._normalize(t),i=this._normalize(i),s=this._normalize(s)),this.array[e+0]=t,this.array[e+1]=i,this.array[e+2]=s,this}setXYZW(e,t,i,s,r){return e*=this.itemSize,this.normalized&&(t=this._normalize(t),i=this._normalize(i),s=this._normalize(s),r=this._normalize(r)),this.array[e+0]=t,this.array[e+1]=i,this.array[e+2]=s,this.array[e+3]=r,this}onUpload(e){return this.onUploadCallback=e,this}clone(){return new this.constructor(this.array,this.itemSize).copy(this)}toJSON(){let e={itemSize:this.itemSize,type:this.array.constructor.name,array:Array.from(this.array),normalized:this.normalized};return e.name=this.name,e.usage=this.usage,e.gpuType=this.gpuType,e}dispose(){this.dispatchEvent({type:"dispose"})}_denormalize(e){let t=this._normalizationScale;return t!==void 0?Math.max(e/t,-1):bf(e,this.array)}_normalize(e){let t=this._normalizationScale;return t!==void 0?Math.round(e*t):Tf(e,this.array)}};var Wa=class extends qe{constructor(e,t,i){super(new Uint16Array(e),t,i)}};var Xa=class extends qe{constructor(e,t,i){super(new Uint32Array(e),t,i)}};var gt=class extends qe{constructor(e,t,i){super(new Float32Array(e),t,i)}},dM=new Hn,wa=new w,Ad=new w,jn=class{constructor(e=new w,t=-1){this.isSphere=!0,this.center=e,this.radius=t}set(e,t){return this.center.copy(e),this.radius=t,this}setFromPoints(e,t){let i=this.center;t!==void 0?i.copy(t):dM.setFromPoints(e).getCenter(i);let s=0;for(let r=0,o=e.length;r<o;r++)s=Math.max(s,i.distanceToSquared(e[r]));return this.radius=Math.sqrt(s),this}copy(e){return this.center.copy(e.center),this.radius=e.radius,this}isEmpty(){return this.radius<0}makeEmpty(){return this.center.set(0,0,0),this.radius=-1,this}containsPoint(e){return e.distanceToSquared(this.center)<=this.radius*this.radius}distanceToPoint(e){return e.distanceTo(this.center)-this.radius}intersectsSphere(e){let t=this.radius+e.radius;return e.center.distanceToSquared(this.center)<=t*t}intersectsBox(e){return e.intersectsSphere(this)}intersectsPlane(e){return Math.abs(e.distanceToPoint(this.center))<=this.radius}clampPoint(e,t){let i=this.center.distanceToSquared(e);return t.copy(e),i>this.radius*this.radius&&(t.sub(this.center).normalize(),t.multiplyScalar(this.radius).add(this.center)),t}getBoundingBox(e){return this.isEmpty()?(e.makeEmpty(),e):(e.set(this.center,this.center),e.expandByScalar(this.radius),e)}applyMatrix4(e){return this.center.applyMatrix4(e),this.radius=this.radius*e.getMaxScaleOnAxis(),this}translate(e){return this.center.add(e),this}expandByPoint(e){if(this.isEmpty())return this.center.copy(e),this.radius=0,this;wa.subVectors(e,this.center);let t=wa.lengthSq();if(t>this.radius*this.radius){let i=Math.sqrt(t),s=(i-this.radius)*.5;this.center.addScaledVector(wa,s/i),this.radius+=s}return this}union(e){return e.isEmpty()?this:this.isEmpty()?(this.copy(e),this):(this.center.equals(e.center)===!0?this.radius=Math.max(this.radius,e.radius):(Ad.subVectors(e.center,this.center).setLength(e.radius),this.expandByPoint(wa.copy(e.center).add(Ad)),this.expandByPoint(wa.copy(e.center).sub(Ad))),this)}equals(e){return e.center.equals(this.center)&&e.radius===this.radius}clone(){return new this.constructor().copy(this)}toJSON(){return{radius:this.radius,center:this.center.toArray()}}fromJSON(e){return this.radius=e.radius,this.center.fromArray(e.center),this}},fM=0,di=new Re,Rd=new lt,fo=new w,ti=new Hn,Aa=new Hn,hn=new w,Ke=class n extends mi{constructor(){super(),this.isBufferGeometry=!0,Object.defineProperty(this,"id",{value:fM++}),this.uuid=ns(),this.name="",this.type="BufferGeometry",this.index=null,this.indirect=null,this.indirectOffset=0,this.attributes={},this.morphAttributes={},this.morphTargetsRelative=!1,this.groups=[],this.boundingBox=null,this.boundingSphere=null,this.drawRange={start:0,count:1/0},this.userData={},this._transformed=!1}getIndex(){return this.index}setIndex(e){return Array.isArray(e)?this.index=new(By(e)?Xa:Wa)(e,1):this.index=e,this}setIndirect(e,t=0){return this.indirect=e,this.indirectOffset=t,this}getIndirect(){return this.indirect}getAttribute(e){return this.attributes[e]}setAttribute(e,t){return this.attributes[e]=t,this}deleteAttribute(e){return delete this.attributes[e],this}hasAttribute(e){return this.attributes[e]!==void 0}addGroup(e,t,i=0){this.groups.push({start:e,count:t,materialIndex:i})}clearGroups(){this.groups=[]}setDrawRange(e,t){this.drawRange.start=e,this.drawRange.count=t}applyMatrix4(e){let t=this.attributes.position;t!==void 0&&(t.applyMatrix4(e),t.needsUpdate=!0);let i=this.attributes.normal;if(i!==void 0){let r=new Fe().getNormalMatrix(e);i.applyNormalMatrix(r),i.needsUpdate=!0}let s=this.attributes.tangent;return s!==void 0&&(s.transformDirection(e),s.needsUpdate=!0),this.boundingBox!==null&&this.computeBoundingBox(),this.boundingSphere!==null&&this.computeBoundingSphere(),this._transformed=!0,this}applyQuaternion(e){return di.makeRotationFromQuaternion(e),this.applyMatrix4(di),this}rotateX(e){return di.makeRotationX(e),this.applyMatrix4(di),this}rotateY(e){return di.makeRotationY(e),this.applyMatrix4(di),this}rotateZ(e){return di.makeRotationZ(e),this.applyMatrix4(di),this}translate(e,t,i){return di.makeTranslation(e,t,i),this.applyMatrix4(di),this}scale(e,t,i){return di.makeScale(e,t,i),this.applyMatrix4(di),this}lookAt(e){return Rd.lookAt(e),Rd.updateMatrix(),this.applyMatrix4(Rd.matrix),this}center(){return this.computeBoundingBox(),this.boundingBox.getCenter(fo).negate(),this.translate(fo.x,fo.y,fo.z),this}setFromPoints(e){let t=this.getAttribute("position");if(t===void 0){let i=[];for(let s=0,r=e.length;s<r;s++){let o=e[s];i.push(o.x,o.y,o.z||0)}this.setAttribute("position",new gt(i,3))}else{let i=Math.min(e.length,t.count);for(let s=0;s<i;s++){let r=e[s];t.setXYZ(s,r.x,r.y,r.z||0)}e.length>t.count&&Oe("BufferGeometry: Buffer size too small for points data. Use .dispose() and create a new geometry."),t.needsUpdate=!0}return this}computeBoundingBox(){this.boundingBox===null&&(this.boundingBox=new Hn);let e=this.attributes.position,t=this.morphAttributes.position;if(e&&e.isGLBufferAttribute){We("BufferGeometry.computeBoundingBox(): GLBufferAttribute requires a manual bounding box.",this),this.boundingBox.set(new w(-1/0,-1/0,-1/0),new w(1/0,1/0,1/0));return}if(e!==void 0){if(this.boundingBox.setFromBufferAttribute(e),t)for(let i=0,s=t.length;i<s;i++){let r=t[i];ti.setFromBufferAttribute(r),this.morphTargetsRelative?(hn.addVectors(this.boundingBox.min,ti.min),this.boundingBox.expandByPoint(hn),hn.addVectors(this.boundingBox.max,ti.max),this.boundingBox.expandByPoint(hn)):(this.boundingBox.expandByPoint(ti.min),this.boundingBox.expandByPoint(ti.max))}}else this.boundingBox.makeEmpty();(isNaN(this.boundingBox.min.x)||isNaN(this.boundingBox.min.y)||isNaN(this.boundingBox.min.z))&&We('BufferGeometry.computeBoundingBox(): Computed min/max have NaN values. The "position" attribute is likely to have NaN values.',this)}computeBoundingSphere(){this.boundingSphere===null&&(this.boundingSphere=new jn);let e=this.attributes.position,t=this.morphAttributes.position;if(e&&e.isGLBufferAttribute){We("BufferGeometry.computeBoundingSphere(): GLBufferAttribute requires a manual bounding sphere.",this),this.boundingSphere.set(new w,1/0);return}if(e){let i=this.boundingSphere.center;if(ti.setFromBufferAttribute(e),t)for(let r=0,o=t.length;r<o;r++){let a=t[r];Aa.setFromBufferAttribute(a),this.morphTargetsRelative?(hn.addVectors(ti.min,Aa.min),ti.expandByPoint(hn),hn.addVectors(ti.max,Aa.max),ti.expandByPoint(hn)):(ti.expandByPoint(Aa.min),ti.expandByPoint(Aa.max))}ti.getCenter(i);let s=0;for(let r=0,o=e.count;r<o;r++)hn.fromBufferAttribute(e,r),s=Math.max(s,i.distanceToSquared(hn));if(t)for(let r=0,o=t.length;r<o;r++){let a=t[r],l=this.morphTargetsRelative;for(let c=0,h=a.count;c<h;c++)hn.fromBufferAttribute(a,c),l&&(fo.fromBufferAttribute(e,c),hn.add(fo)),s=Math.max(s,i.distanceToSquared(hn))}this.boundingSphere.radius=Math.sqrt(s),isNaN(this.boundingSphere.radius)&&We('BufferGeometry.computeBoundingSphere(): Computed radius is NaN. The "position" attribute is likely to have NaN values.',this)}}computeTangents(){let e=this.index,t=this.attributes;if(e===null||t.position===void 0||t.normal===void 0||t.uv===void 0){We("BufferGeometry: .computeTangents() failed. Missing required attributes (index, position, normal or uv)");return}let i=t.position,s=t.normal,r=t.uv,o=this.getAttribute("tangent");(o===void 0||o.count!==i.count)&&(o=new qe(new Float32Array(4*i.count),4),this.setAttribute("tangent",o));let a=[],l=[],c=new Uint8Array(i.count);for(let N=0;N<i.count;N++)a[N]=new w,l[N]=new w;let h=new w,d=new w,u=new w,f=new ye,p=new ye,_=new ye,m=new w,g=new w;function x(N,L,C){c[N]=c[L]=c[C]=1,h.fromBufferAttribute(i,N),d.fromBufferAttribute(i,L),u.fromBufferAttribute(i,C),f.fromBufferAttribute(r,N),p.fromBufferAttribute(r,L),_.fromBufferAttribute(r,C),d.sub(h),u.sub(h),p.sub(f),_.sub(f);let F=1/(p.x*_.y-_.x*p.y);isFinite(F)&&(m.copy(d).multiplyScalar(_.y).addScaledVector(u,-p.y).multiplyScalar(F),g.copy(u).multiplyScalar(p.x).addScaledVector(d,-_.x).multiplyScalar(F),a[N].add(m),a[L].add(m),a[C].add(m),l[N].add(g),l[L].add(g),l[C].add(g))}let b=this.groups;b.length===0&&(b=[{start:0,count:e.count}]);for(let N=0,L=b.length;N<L;++N){let C=b[N],F=C.start,W=C.count;for(let P=F,X=F+W;P<X;P+=3)x(e.getX(P+0),e.getX(P+1),e.getX(P+2))}let M=new w,A=new w,T=new w,v=new w;function E(N){T.fromBufferAttribute(s,N),v.copy(T);let L=a[N];M.copy(L),M.sub(T.multiplyScalar(T.dot(L))).normalize(),A.crossVectors(v,L);let F=A.dot(l[N])<0?-1:1;o.setXYZW(N,M.x,M.y,M.z,F)}for(let N=0,L=i.count;N<L;++N)c[N]&&E(N);this._transformed=!0}computeVertexNormals(){let e=this.index,t=this.getAttribute("position");if(t!==void 0){let i=this.getAttribute("normal");if(i===void 0||i.count!==t.count)i=new qe(new Float32Array(t.count*3),3),this.setAttribute("normal",i);else for(let u=0,f=i.count;u<f;u++)i.setXYZ(u,0,0,0);let s=new w,r=new w,o=new w,a=new w,l=new w,c=new w,h=new w,d=new w;if(e)for(let u=0,f=e.count;u<f;u+=3){let p=e.getX(u+0),_=e.getX(u+1),m=e.getX(u+2);s.fromBufferAttribute(t,p),r.fromBufferAttribute(t,_),o.fromBufferAttribute(t,m),h.subVectors(o,r),d.subVectors(s,r),h.cross(d),a.fromBufferAttribute(i,p),l.fromBufferAttribute(i,_),c.fromBufferAttribute(i,m),a.add(h),l.add(h),c.add(h),i.setXYZ(p,a.x,a.y,a.z),i.setXYZ(_,l.x,l.y,l.z),i.setXYZ(m,c.x,c.y,c.z)}else for(let u=0,f=t.count;u<f;u+=3)s.fromBufferAttribute(t,u+0),r.fromBufferAttribute(t,u+1),o.fromBufferAttribute(t,u+2),h.subVectors(o,r),d.subVectors(s,r),h.cross(d),i.setXYZ(u+0,h.x,h.y,h.z),i.setXYZ(u+1,h.x,h.y,h.z),i.setXYZ(u+2,h.x,h.y,h.z);this.normalizeNormals(),i.needsUpdate=!0}}normalizeNormals(){let e=this.attributes.normal;for(let t=0,i=e.count;t<i;t++)hn.fromBufferAttribute(e,t),hn.normalize(),e.setXYZ(t,hn.x,hn.y,hn.z)}toNonIndexed(){function e(a,l){let c=a.array,h=a.itemSize,d=a.normalized,u=new c.constructor(l.length*h),f=0,p=0;for(let _=0,m=l.length;_<m;_++){a.isInterleavedBufferAttribute?f=l[_]*a.data.stride+a.offset:f=l[_]*h;for(let g=0;g<h;g++)u[p++]=c[f++]}return new qe(u,h,d)}if(this.index===null)return Oe("BufferGeometry.toNonIndexed(): BufferGeometry is already non-indexed."),this;let t=new n,i=this.index.array,s=this.attributes;for(let a in s){let l=s[a],c=e(l,i);t.setAttribute(a,c)}let r=this.morphAttributes;for(let a in r){let l=[],c=r[a];for(let h=0,d=c.length;h<d;h++){let u=c[h],f=e(u,i);l.push(f)}t.morphAttributes[a]=l}t.morphTargetsRelative=this.morphTargetsRelative;let o=this.groups;for(let a=0,l=o.length;a<l;a++){let c=o[a];t.addGroup(c.start,c.count,c.materialIndex)}return t}toJSON(){let e={metadata:{version:4.7,type:"BufferGeometry",generator:"BufferGeometry.toJSON"}};if(e.uuid=this.uuid,e.type=this.parameters!==void 0&&this._transformed===!0?"BufferGeometry":this.type,e.name=this.name,Object.keys(this.userData).length>0&&(e.userData=this.userData),this.parameters!==void 0&&this._transformed!==!0){let l=this.parameters;for(let c in l)l[c]!==void 0&&(e[c]=l[c]);return e}e.data={attributes:{}};let t=this.index;t!==null&&(e.data.index={type:t.array.constructor.name,array:Array.prototype.slice.call(t.array)});let i=this.attributes;for(let l in i){let c=i[l];e.data.attributes[l]=c.toJSON(e.data)}let s={},r=!1;for(let l in this.morphAttributes){let c=this.morphAttributes[l],h=[];for(let d=0,u=c.length;d<u;d++){let f=c[d];h.push(f.toJSON(e.data))}h.length>0&&(s[l]=h,r=!0)}r&&(e.data.morphAttributes=s,e.data.morphTargetsRelative=this.morphTargetsRelative);let o=this.groups;o.length>0&&(e.data.groups=JSON.parse(JSON.stringify(o)));let a=this.boundingSphere;return a!==null&&(e.data.boundingSphere=a.toJSON()),e}clone(){return new this.constructor().copy(this)}copy(e){this.index=null,this.attributes={},this.morphAttributes={},this.groups=[],this.boundingBox=null,this.boundingSphere=null;let t={};this.name=e.name;let i=e.index;i!==null&&this.setIndex(i.clone());let s=e.attributes;for(let c in s){let h=s[c];this.setAttribute(c,h.clone(t))}let r=e.morphAttributes;for(let c in r){let h=[],d=r[c];for(let u=0,f=d.length;u<f;u++)h.push(d[u].clone(t));this.morphAttributes[c]=h}this.morphTargetsRelative=e.morphTargetsRelative;let o=e.groups;for(let c=0,h=o.length;c<h;c++){let d=o[c];this.addGroup(d.start,d.count,d.materialIndex)}let a=e.boundingBox;a!==null&&(this.boundingBox=a.clone());let l=e.boundingSphere;return l!==null&&(this.boundingSphere=l.clone()),this.drawRange.start=e.drawRange.start,this.drawRange.count=e.drawRange.count,this.userData=e.userData,this._transformed=e._transformed,this}dispose(){this.dispatchEvent({type:"dispose"})}},ji=class{constructor(e,t){this.isInterleavedBuffer=!0,this.array=e,this.stride=t,this.count=e!==void 0?e.length/t:0,this.usage=xf,this.updateRanges=[],this.version=0,this.uuid=ns()}onUploadCallback(){}set needsUpdate(e){e===!0&&this.version++}setUsage(e){return this.usage=e,this}addUpdateRange(e,t){this.updateRanges.push({start:e,count:t})}clearUpdateRanges(){this.updateRanges.length=0}copy(e){return this.array=new e.array.constructor(e.array),this.count=e.count,this.stride=e.stride,this.usage=e.usage,this}copyAt(e,t,i){e*=this.stride,i*=t.stride;for(let s=0,r=this.stride;s<r;s++)this.array[e+s]=t.array[i+s];return this}set(e,t=0){return this.array.set(e,t),this}clone(e){e.arrayBuffers===void 0&&(e.arrayBuffers={});let t=_0(this.array);e.arrayBuffers[t]===void 0&&(e.arrayBuffers[t]=this.array.slice(0).buffer);let i=new this.array.constructor(e.arrayBuffers[t]),s=new this.constructor(i,this.stride);return s.setUsage(this.usage),s}onUpload(e){return this.onUploadCallback=e,this}toJSON(e){e.arrayBuffers===void 0&&(e.arrayBuffers={});let t=_0(this.array);e.arrayBuffers[t]===void 0&&(e.arrayBuffers[t]=Array.from(new Uint32Array(this.array.slice(0).buffer)));let i={uuid:this.uuid,buffer:t,type:this.array.constructor.name,stride:this.stride};return i.usage=this.usage,i}};function _0(n){return n.buffer._uuid===void 0&&(n.buffer._uuid=ns()),n.byteOffset===0&&n.byteLength===n.buffer.byteLength?n.buffer._uuid:n.buffer._uuid+":"+n.byteOffset+":"+n.byteLength}var Bn=new w,Pi=class n{constructor(e,t,i,s=!1){this.isInterleavedBufferAttribute=!0,this.name="",this.data=e,this.itemSize=t,this.offset=i,this.normalized=s,this._normalizationScale=e!==void 0?Yh(e.array):void 0}get count(){return this.data.count}get array(){return this.data.array}set needsUpdate(e){this.data.needsUpdate=e}applyMatrix4(e){for(let t=0,i=this.data.count;t<i;t++)Bn.fromBufferAttribute(this,t),Bn.applyMatrix4(e),this.setXYZ(t,Bn.x,Bn.y,Bn.z);return this}applyNormalMatrix(e){for(let t=0,i=this.count;t<i;t++)Bn.fromBufferAttribute(this,t),Bn.applyNormalMatrix(e),this.setXYZ(t,Bn.x,Bn.y,Bn.z);return this}transformDirection(e){for(let t=0,i=this.count;t<i;t++)Bn.fromBufferAttribute(this,t),Bn.transformDirection(e),this.setXYZ(t,Bn.x,Bn.y,Bn.z);return this}getComponent(e,t){let i=this.array[e*this.data.stride+this.offset+t];return this.normalized&&(i=this._denormalize(i)),i}setComponent(e,t,i){return this.normalized&&(i=this._normalize(i)),this.data.array[e*this.data.stride+this.offset+t]=i,this}setX(e,t){return this.normalized&&(t=this._normalize(t)),this.data.array[e*this.data.stride+this.offset]=t,this}setY(e,t){return this.normalized&&(t=this._normalize(t)),this.data.array[e*this.data.stride+this.offset+1]=t,this}setZ(e,t){return this.normalized&&(t=this._normalize(t)),this.data.array[e*this.data.stride+this.offset+2]=t,this}setW(e,t){return this.normalized&&(t=this._normalize(t)),this.data.array[e*this.data.stride+this.offset+3]=t,this}getX(e){let t=this.data.array[e*this.data.stride+this.offset];return this.normalized&&(t=this._denormalize(t)),t}getY(e){let t=this.data.array[e*this.data.stride+this.offset+1];return this.normalized&&(t=this._denormalize(t)),t}getZ(e){let t=this.data.array[e*this.data.stride+this.offset+2];return this.normalized&&(t=this._denormalize(t)),t}getW(e){let t=this.data.array[e*this.data.stride+this.offset+3];return this.normalized&&(t=this._denormalize(t)),t}setXY(e,t,i){return e=e*this.data.stride+this.offset,this.normalized&&(t=this._normalize(t),i=this._normalize(i)),this.data.array[e+0]=t,this.data.array[e+1]=i,this}setXYZ(e,t,i,s){return e=e*this.data.stride+this.offset,this.normalized&&(t=this._normalize(t),i=this._normalize(i),s=this._normalize(s)),this.data.array[e+0]=t,this.data.array[e+1]=i,this.data.array[e+2]=s,this}setXYZW(e,t,i,s,r){return e=e*this.data.stride+this.offset,this.normalized&&(t=this._normalize(t),i=this._normalize(i),s=this._normalize(s),r=this._normalize(r)),this.data.array[e+0]=t,this.data.array[e+1]=i,this.data.array[e+2]=s,this.data.array[e+3]=r,this}clone(e){if(e===void 0){Ha("InterleavedBufferAttribute.clone(): Cloning an interleaved buffer attribute will de-interleave buffer data.");let t=[];for(let i=0;i<this.count;i++){let s=i*this.data.stride+this.offset;for(let r=0;r<this.itemSize;r++)t.push(this.data.array[s+r])}return new qe(new this.array.constructor(t),this.itemSize,this.normalized)}else return e.interleavedBuffers===void 0&&(e.interleavedBuffers={}),e.interleavedBuffers[this.data.uuid]===void 0&&(e.interleavedBuffers[this.data.uuid]=this.data.clone(e)),new n(e.interleavedBuffers[this.data.uuid],this.itemSize,this.offset,this.normalized)}toJSON(e){if(e===void 0){Ha("InterleavedBufferAttribute.toJSON(): Serializing an interleaved buffer attribute will de-interleave buffer data.");let t=[];for(let i=0;i<this.count;i++){let s=i*this.data.stride+this.offset;for(let r=0;r<this.itemSize;r++)t.push(this.data.array[s+r])}return{itemSize:this.itemSize,type:this.array.constructor.name,array:t,normalized:this.normalized}}else return e.interleavedBuffers===void 0&&(e.interleavedBuffers={}),e.interleavedBuffers[this.data.uuid]===void 0&&(e.interleavedBuffers[this.data.uuid]=this.data.toJSON(e)),{isInterleavedBufferAttribute:!0,itemSize:this.itemSize,data:this.data.uuid,offset:this.offset,normalized:this.normalized}}_denormalize(e){let t=this._normalizationScale;return t!==void 0?Math.max(e/t,-1):bf(e,this.data.array)}_normalize(e){let t=this._normalizationScale;return t!==void 0?Math.round(e*t):Tf(e,this.data.array)}},Ld=new w,pM=new w,mM=new Fe,ni=class{constructor(e=new w(1,0,0),t=0){this.isPlane=!0,this.normal=e,this.constant=t}set(e,t){return this.normal.copy(e),this.constant=t,this}setComponents(e,t,i,s){return this.normal.set(e,t,i),this.constant=s,this}setFromNormalAndCoplanarPoint(e,t){return this.normal.copy(e),this.constant=-t.dot(this.normal),this}setFromCoplanarPoints(e,t,i){let s=Ld.subVectors(i,t).cross(pM.subVectors(e,t)).normalize();return this.setFromNormalAndCoplanarPoint(s,e),this}copy(e){return this.normal.copy(e.normal),this.constant=e.constant,this}normalize(){let e=1/this.normal.length();return this.normal.multiplyScalar(e),this.constant*=e,this}negate(){return this.constant*=-1,this.normal.negate(),this}distanceToPoint(e){return this.normal.dot(e)+this.constant}distanceToSphere(e){return this.distanceToPoint(e.center)-e.radius}projectPoint(e,t){return t.copy(e).addScaledVector(this.normal,-this.distanceToPoint(e))}intersectLine(e,t,i=!0){let s=e.delta(Ld),r=this.normal.dot(s);if(r===0)return this.distanceToPoint(e.start)===0?t.copy(e.start):null;let o=-(e.start.dot(this.normal)+this.constant)/r;return i===!0&&(o<0||o>1)?null:t.copy(e.start).addScaledVector(s,o)}intersectsLine(e){let t=this.distanceToPoint(e.start),i=this.distanceToPoint(e.end);return t<0&&i>0||i<0&&t>0}intersectsBox(e){return e.intersectsPlane(this)}intersectsSphere(e){return e.intersectsPlane(this)}coplanarPoint(e){return e.copy(this.normal).multiplyScalar(-this.constant)}applyMatrix4(e,t){let i=t||mM.getNormalMatrix(e),s=this.coplanarPoint(Ld).applyMatrix4(e),r=this.normal.applyMatrix3(i).normalize();return this.constant=-s.dot(r),this}translate(e){return this.constant-=e.dot(this.normal),this}equals(e){return e.normal.equals(this.normal)&&e.constant===this.constant}clone(){return new this.constructor().copy(this)}toJSON(){return{normal:this.normal.toArray(),constant:this.constant}}fromJSON(e){return this.normal.fromArray(e.normal),this.constant=e.constant,this}},gM=0,yn=class extends mi{constructor(){super(),this.isMaterial=!0,Object.defineProperty(this,"id",{value:gM++}),this.uuid=ns(),this.name="",this.type="Material",this.blending=ko,this.side=Qi,this.vertexColors=!1,this.opacity=1,this.transparent=!1,this.alphaHash=!1,this.blendSrc=Kd,this.blendDst=Jd,this.blendEquation=Dr,this.blendSrcAlpha=null,this.blendDstAlpha=null,this.blendEquationAlpha=null,this.blendColor=new _e(0,0,0),this.blendAlpha=0,this.depthFunc=So,this.depthTest=!0,this.depthWrite=!0,this.stencilWriteMask=255,this.stencilFunc=bg,this.stencilRef=0,this.stencilFuncMask=255,this.stencilFail=Uc,this.stencilZFail=Uc,this.stencilZPass=Uc,this.stencilWrite=!1,this.clippingPlanes=null,this.clipIntersection=!1,this.clipShadows=!1,this.shadowSide=null,this.colorWrite=!0,this.precision=null,this.polygonOffset=!1,this.polygonOffsetFactor=0,this.polygonOffsetUnits=0,this.dithering=!1,this.alphaToCoverage=!1,this.premultipliedAlpha=!1,this.forceSinglePass=!1,this.allowOverride=!0,this.visible=!0,this.toneMapped=!0,this.userData={},this.version=0,this._alphaTest=0}get alphaTest(){return this._alphaTest}set alphaTest(e){this._alphaTest>0!=e>0&&this.version++,this._alphaTest=e}onBeforeRender(){}onBeforeCompile(){}customProgramCacheKey(){return this.onBeforeCompile.toString()}setValues(e){if(e!==void 0)for(let t in e){let i=e[t];if(i===void 0){Oe(`Material: parameter '${t}' has value of undefined.`);continue}let s=this[t];if(s===void 0){Oe(`Material: '${t}' is not a property of THREE.${this.type}.`);continue}s&&s.isColor?s.set(i):s&&s.isVector2&&i&&i.isVector2||s&&s.isEuler&&i&&i.isEuler||s&&s.isVector3&&i&&i.isVector3?s.copy(i):this[t]=i}}toJSON(e){let t=e===void 0||typeof e=="string";t&&(e={textures:{},images:{}});let i={metadata:{version:4.7,type:"Material",generator:"Material.toJSON"}};i.uuid=this.uuid,i.type=this.type,i.blending=this.blending,i.side=this.side,i.shadowSide=this.shadowSide,i.vertexColors=this.vertexColors,i.opacity=this.opacity,i.transparent=this.transparent,i.blendSrc=this.blendSrc,i.blendDst=this.blendDst,i.blendEquation=this.blendEquation,i.blendSrcAlpha=this.blendSrcAlpha,i.blendDstAlpha=this.blendDstAlpha,i.blendEquationAlpha=this.blendEquationAlpha,i.blendColor=this.blendColor.getHex(),i.blendAlpha=this.blendAlpha,i.depthFunc=this.depthFunc,i.depthTest=this.depthTest,i.depthWrite=this.depthWrite,i.colorWrite=this.colorWrite,i.clipIntersection=this.clipIntersection,i.clipShadows=this.clipShadows,i.stencilWriteMask=this.stencilWriteMask,i.stencilFunc=this.stencilFunc,i.stencilRef=this.stencilRef,i.stencilFuncMask=this.stencilFuncMask,i.stencilFail=this.stencilFail,i.stencilZFail=this.stencilZFail,i.stencilZPass=this.stencilZPass,i.stencilWrite=this.stencilWrite,i.polygonOffset=this.polygonOffset,i.polygonOffsetFactor=this.polygonOffsetFactor,i.polygonOffsetUnits=this.polygonOffsetUnits,i.dithering=this.dithering,i.alphaTest=this.alphaTest,i.alphaHash=this.alphaHash,i.alphaToCoverage=this.alphaToCoverage,i.premultipliedAlpha=this.premultipliedAlpha,i.forceSinglePass=this.forceSinglePass,i.allowOverride=this.allowOverride,i.visible=this.visible,i.toneMapped=this.toneMapped,i.name=this.name,this.color&&this.color.isColor&&(i.color=this.color.getHex()),this.roughness!==void 0&&(i.roughness=this.roughness),this.metalness!==void 0&&(i.metalness=this.metalness),this.sheen!==void 0&&(i.sheen=this.sheen),this.sheenColor&&this.sheenColor.isColor&&(i.sheenColor=this.sheenColor.getHex()),this.sheenRoughness!==void 0&&(i.sheenRoughness=this.sheenRoughness),this.emissive&&this.emissive.isColor&&(i.emissive=this.emissive.getHex()),this.emissiveIntensity!==void 0&&(i.emissiveIntensity=this.emissiveIntensity),this.specular&&this.specular.isColor&&(i.specular=this.specular.getHex()),this.specularIntensity!==void 0&&(i.specularIntensity=this.specularIntensity),this.specularColor&&this.specularColor.isColor&&(i.specularColor=this.specularColor.getHex()),this.shininess!==void 0&&(i.shininess=this.shininess),this.clearcoat!==void 0&&(i.clearcoat=this.clearcoat),this.clearcoatRoughness!==void 0&&(i.clearcoatRoughness=this.clearcoatRoughness),this.diffuseRoughness!==void 0&&(i.diffuseRoughness=this.diffuseRoughness),this.diffuseRoughnessMap&&this.diffuseRoughnessMap.isTexture&&(i.diffuseRoughnessMap=this.diffuseRoughnessMap.toJSON(e).uuid),this.clearcoatMap&&this.clearcoatMap.isTexture&&(i.clearcoatMap=this.clearcoatMap.toJSON(e).uuid),this.clearcoatRoughnessMap&&this.clearcoatRoughnessMap.isTexture&&(i.clearcoatRoughnessMap=this.clearcoatRoughnessMap.toJSON(e).uuid),this.clearcoatNormalMap&&this.clearcoatNormalMap.isTexture&&(i.clearcoatNormalMap=this.clearcoatNormalMap.toJSON(e).uuid,i.clearcoatNormalScale=this.clearcoatNormalScale.toArray()),this.sheenColorMap&&this.sheenColorMap.isTexture&&(i.sheenColorMap=this.sheenColorMap.toJSON(e).uuid),this.sheenRoughnessMap&&this.sheenRoughnessMap.isTexture&&(i.sheenRoughnessMap=this.sheenRoughnessMap.toJSON(e).uuid),this.dispersion!==void 0&&(i.dispersion=this.dispersion),this.retroreflectivity!==void 0&&(i.retroreflectivity=this.retroreflectivity),this.iridescence!==void 0&&(i.iridescence=this.iridescence),this.iridescenceIOR!==void 0&&(i.iridescenceIOR=this.iridescenceIOR),this.iridescenceThicknessMinimum!==void 0&&(i.iridescenceThicknessMinimum=this.iridescenceThicknessMinimum),this.iridescenceThicknessMaximum!==void 0&&(i.iridescenceThicknessMaximum=this.iridescenceThicknessMaximum),this.iridescenceMap&&this.iridescenceMap.isTexture&&(i.iridescenceMap=this.iridescenceMap.toJSON(e).uuid),this.iridescenceThicknessMap&&this.iridescenceThicknessMap.isTexture&&(i.iridescenceThicknessMap=this.iridescenceThicknessMap.toJSON(e).uuid),this.anisotropy!==void 0&&(i.anisotropy=this.anisotropy),this.anisotropyRotation!==void 0&&(i.anisotropyRotation=this.anisotropyRotation),this.anisotropyMap&&this.anisotropyMap.isTexture&&(i.anisotropyMap=this.anisotropyMap.toJSON(e).uuid),this.map&&this.map.isTexture&&(i.map=this.map.toJSON(e).uuid),this.matcap&&this.matcap.isTexture&&(i.matcap=this.matcap.toJSON(e).uuid),this.alphaMap&&this.alphaMap.isTexture&&(i.alphaMap=this.alphaMap.toJSON(e).uuid),this.lightMap&&this.lightMap.isTexture&&(i.lightMap=this.lightMap.toJSON(e).uuid,i.lightMapIntensity=this.lightMapIntensity),this.aoMap&&this.aoMap.isTexture&&(i.aoMap=this.aoMap.toJSON(e).uuid,i.aoMapIntensity=this.aoMapIntensity),this.bumpMap&&this.bumpMap.isTexture&&(i.bumpMap=this.bumpMap.toJSON(e).uuid,i.bumpScale=this.bumpScale),this.normalMap&&this.normalMap.isTexture&&(i.normalMap=this.normalMap.toJSON(e).uuid,i.normalMapType=this.normalMapType,i.normalScale=this.normalScale.toArray()),this.displacementMap&&this.displacementMap.isTexture&&(i.displacementMap=this.displacementMap.toJSON(e).uuid,i.displacementScale=this.displacementScale,i.displacementBias=this.displacementBias),this.roughnessMap&&this.roughnessMap.isTexture&&(i.roughnessMap=this.roughnessMap.toJSON(e).uuid),this.metalnessMap&&this.metalnessMap.isTexture&&(i.metalnessMap=this.metalnessMap.toJSON(e).uuid),this.emissiveMap&&this.emissiveMap.isTexture&&(i.emissiveMap=this.emissiveMap.toJSON(e).uuid),this.specularMap&&this.specularMap.isTexture&&(i.specularMap=this.specularMap.toJSON(e).uuid),this.specularIntensityMap&&this.specularIntensityMap.isTexture&&(i.specularIntensityMap=this.specularIntensityMap.toJSON(e).uuid),this.specularColorMap&&this.specularColorMap.isTexture&&(i.specularColorMap=this.specularColorMap.toJSON(e).uuid),this.envMap&&this.envMap.isTexture&&(i.envMap=this.envMap.toJSON(e).uuid,this.combine!==void 0&&(i.combine=this.combine)),this.envMapRotation!==void 0&&(i.envMapRotation=this.envMapRotation.toArray()),this.envMapIntensity!==void 0&&(i.envMapIntensity=this.envMapIntensity),this.reflectivity!==void 0&&(i.reflectivity=this.reflectivity),this.refractionRatio!==void 0&&(i.refractionRatio=this.refractionRatio),this.gradientMap&&this.gradientMap.isTexture&&(i.gradientMap=this.gradientMap.toJSON(e).uuid),this.transmission!==void 0&&(i.transmission=this.transmission),this.transmissionMap&&this.transmissionMap.isTexture&&(i.transmissionMap=this.transmissionMap.toJSON(e).uuid),this.thickness!==void 0&&(i.thickness=this.thickness),this.thicknessMap&&this.thicknessMap.isTexture&&(i.thicknessMap=this.thicknessMap.toJSON(e).uuid),this.attenuationDistance!==void 0&&(i.attenuationDistance=this.attenuationDistance),this.attenuationColor!==void 0&&(i.attenuationColor=this.attenuationColor.getHex()),this.size!==void 0&&(i.size=this.size),this.sizeAttenuation!==void 0&&(i.sizeAttenuation=this.sizeAttenuation),Array.isArray(this.clippingPlanes)&&this.clippingPlanes.length>0&&(i.clippingPlanes=this.clippingPlanes.map(r=>r.toJSON())),this.rotation!==void 0&&(i.rotation=this.rotation),this.depthPacking!==void 0&&(i.depthPacking=this.depthPacking),this.linewidth!==void 0&&(i.linewidth=this.linewidth),this.linecap!==void 0&&(i.linecap=this.linecap),this.linejoin!==void 0&&(i.linejoin=this.linejoin),this.dashSize!==void 0&&(i.dashSize=this.dashSize),this.gapSize!==void 0&&(i.gapSize=this.gapSize),this.scale!==void 0&&(i.scale=this.scale),this.wireframe!==void 0&&(i.wireframe=this.wireframe),this.wireframeLinewidth!==void 0&&(i.wireframeLinewidth=this.wireframeLinewidth),this.wireframeLinecap!==void 0&&(i.wireframeLinecap=this.wireframeLinecap),this.wireframeLinejoin!==void 0&&(i.wireframeLinejoin=this.wireframeLinejoin),this.flatShading!==void 0&&(i.flatShading=this.flatShading),this.fog!==void 0&&(i.fog=this.fog),Object.keys(this.userData).length>0&&(i.userData=this.userData);function s(r){let o=[];for(let a in r){let l=r[a];delete l.metadata,o.push(l)}return o}if(t){let r=s(e.textures),o=s(e.images);r.length>0&&(i.textures=r),o.length>0&&(i.images=o)}return i}fromJSON(e,t){if(e.uuid!==void 0&&(this.uuid=e.uuid),e.name!==void 0&&(this.name=e.name),e.color!==void 0&&this.color!==void 0&&this.color.setHex(e.color),e.roughness!==void 0&&(this.roughness=e.roughness),e.metalness!==void 0&&(this.metalness=e.metalness),e.sheen!==void 0&&(this.sheen=e.sheen),e.sheenColor!==void 0&&(this.sheenColor=new _e().setHex(e.sheenColor)),e.sheenRoughness!==void 0&&(this.sheenRoughness=e.sheenRoughness),e.emissive!==void 0&&this.emissive!==void 0&&this.emissive.setHex(e.emissive),e.specular!==void 0&&this.specular!==void 0&&this.specular.setHex(e.specular),e.specularIntensity!==void 0&&(this.specularIntensity=e.specularIntensity),e.specularColor!==void 0&&this.specularColor!==void 0&&this.specularColor.setHex(e.specularColor),e.shininess!==void 0&&(this.shininess=e.shininess),e.clearcoat!==void 0&&(this.clearcoat=e.clearcoat),e.clearcoatRoughness!==void 0&&(this.clearcoatRoughness=e.clearcoatRoughness),e.diffuseRoughness!==void 0&&(this.diffuseRoughness=e.diffuseRoughness),e.dispersion!==void 0&&(this.dispersion=e.dispersion),e.retroreflectivity!==void 0&&(this.retroreflectivity=e.retroreflectivity),e.iridescence!==void 0&&(this.iridescence=e.iridescence),e.iridescenceIOR!==void 0&&(this.iridescenceIOR=e.iridescenceIOR),e.iridescenceThicknessMinimum!==void 0&&(this.iridescenceThicknessMinimum=e.iridescenceThicknessMinimum),e.iridescenceThicknessMaximum!==void 0&&(this.iridescenceThicknessMaximum=e.iridescenceThicknessMaximum),e.iridescenceThicknessRange!==void 0&&(this.iridescenceThicknessMinimum=e.iridescenceThicknessRange[0],this.iridescenceThicknessMaximum=e.iridescenceThicknessRange[1]),e.transmission!==void 0&&(this.transmission=e.transmission),e.thickness!==void 0&&(this.thickness=e.thickness),e.attenuationDistance!==void 0&&(this.attenuationDistance=e.attenuationDistance),e.attenuationColor!==void 0&&this.attenuationColor!==void 0&&this.attenuationColor.setHex(e.attenuationColor),e.anisotropy!==void 0&&(this.anisotropy=e.anisotropy),e.anisotropyRotation!==void 0&&(this.anisotropyRotation=e.anisotropyRotation),e.fog!==void 0&&(this.fog=e.fog),e.flatShading!==void 0&&(this.flatShading=e.flatShading),e.blending!==void 0&&(this.blending=e.blending),e.combine!==void 0&&(this.combine=e.combine),e.side!==void 0&&(this.side=e.side),e.shadowSide!==void 0&&(this.shadowSide=e.shadowSide),e.opacity!==void 0&&(this.opacity=e.opacity),e.transparent!==void 0&&(this.transparent=e.transparent),e.alphaTest!==void 0&&(this.alphaTest=e.alphaTest),e.alphaHash!==void 0&&(this.alphaHash=e.alphaHash),e.depthFunc!==void 0&&(this.depthFunc=e.depthFunc),e.depthTest!==void 0&&(this.depthTest=e.depthTest),e.depthWrite!==void 0&&(this.depthWrite=e.depthWrite),e.colorWrite!==void 0&&(this.colorWrite=e.colorWrite),e.clippingPlanes!==void 0&&(this.clippingPlanes=e.clippingPlanes.map(i=>new ni().fromJSON(i))),e.clipIntersection!==void 0&&(this.clipIntersection=e.clipIntersection),e.clipShadows!==void 0&&(this.clipShadows=e.clipShadows),e.depthPacking!==void 0&&(this.depthPacking=e.depthPacking),e.blendSrc!==void 0&&(this.blendSrc=e.blendSrc),e.blendDst!==void 0&&(this.blendDst=e.blendDst),e.blendEquation!==void 0&&(this.blendEquation=e.blendEquation),e.blendSrcAlpha!==void 0&&(this.blendSrcAlpha=e.blendSrcAlpha),e.blendDstAlpha!==void 0&&(this.blendDstAlpha=e.blendDstAlpha),e.blendEquationAlpha!==void 0&&(this.blendEquationAlpha=e.blendEquationAlpha),e.blendColor!==void 0&&this.blendColor!==void 0&&this.blendColor.setHex(e.blendColor),e.blendAlpha!==void 0&&(this.blendAlpha=e.blendAlpha),e.stencilWriteMask!==void 0&&(this.stencilWriteMask=e.stencilWriteMask),e.stencilFunc!==void 0&&(this.stencilFunc=e.stencilFunc),e.stencilRef!==void 0&&(this.stencilRef=e.stencilRef),e.stencilFuncMask!==void 0&&(this.stencilFuncMask=e.stencilFuncMask),e.stencilFail!==void 0&&(this.stencilFail=e.stencilFail),e.stencilZFail!==void 0&&(this.stencilZFail=e.stencilZFail),e.stencilZPass!==void 0&&(this.stencilZPass=e.stencilZPass),e.stencilWrite!==void 0&&(this.stencilWrite=e.stencilWrite),e.wireframe!==void 0&&(this.wireframe=e.wireframe),e.wireframeLinewidth!==void 0&&(this.wireframeLinewidth=e.wireframeLinewidth),e.wireframeLinecap!==void 0&&(this.wireframeLinecap=e.wireframeLinecap),e.wireframeLinejoin!==void 0&&(this.wireframeLinejoin=e.wireframeLinejoin),e.rotation!==void 0&&(this.rotation=e.rotation),e.linewidth!==void 0&&(this.linewidth=e.linewidth),e.linecap!==void 0&&(this.linecap=e.linecap),e.linejoin!==void 0&&(this.linejoin=e.linejoin),e.dashSize!==void 0&&(this.dashSize=e.dashSize),e.gapSize!==void 0&&(this.gapSize=e.gapSize),e.scale!==void 0&&(this.scale=e.scale),e.polygonOffset!==void 0&&(this.polygonOffset=e.polygonOffset),e.polygonOffsetFactor!==void 0&&(this.polygonOffsetFactor=e.polygonOffsetFactor),e.polygonOffsetUnits!==void 0&&(this.polygonOffsetUnits=e.polygonOffsetUnits),e.dithering!==void 0&&(this.dithering=e.dithering),e.alphaToCoverage!==void 0&&(this.alphaToCoverage=e.alphaToCoverage),e.premultipliedAlpha!==void 0&&(this.premultipliedAlpha=e.premultipliedAlpha),e.forceSinglePass!==void 0&&(this.forceSinglePass=e.forceSinglePass),e.allowOverride!==void 0&&(this.allowOverride=e.allowOverride),e.visible!==void 0&&(this.visible=e.visible),e.toneMapped!==void 0&&(this.toneMapped=e.toneMapped),e.userData!==void 0&&(this.userData=e.userData),e.vertexColors!==void 0&&(typeof e.vertexColors=="number"?this.vertexColors=e.vertexColors>0:this.vertexColors=e.vertexColors),e.size!==void 0&&(this.size=e.size),e.sizeAttenuation!==void 0&&(this.sizeAttenuation=e.sizeAttenuation),e.map!==void 0&&(this.map=t[e.map]||null),e.matcap!==void 0&&(this.matcap=t[e.matcap]||null),e.alphaMap!==void 0&&(this.alphaMap=t[e.alphaMap]||null),e.bumpMap!==void 0&&(this.bumpMap=t[e.bumpMap]||null),e.bumpScale!==void 0&&(this.bumpScale=e.bumpScale),e.normalMap!==void 0&&(this.normalMap=t[e.normalMap]||null),e.normalMapType!==void 0&&(this.normalMapType=e.normalMapType),e.normalScale!==void 0){let i=e.normalScale;Array.isArray(i)===!1&&(i=[i,i]),this.normalScale=new ye().fromArray(i)}return e.displacementMap!==void 0&&(this.displacementMap=t[e.displacementMap]||null),e.displacementScale!==void 0&&(this.displacementScale=e.displacementScale),e.displacementBias!==void 0&&(this.displacementBias=e.displacementBias),e.roughnessMap!==void 0&&(this.roughnessMap=t[e.roughnessMap]||null),e.metalnessMap!==void 0&&(this.metalnessMap=t[e.metalnessMap]||null),e.emissiveMap!==void 0&&(this.emissiveMap=t[e.emissiveMap]||null),e.emissiveIntensity!==void 0&&(this.emissiveIntensity=e.emissiveIntensity),e.specularMap!==void 0&&(this.specularMap=t[e.specularMap]||null),e.specularIntensityMap!==void 0&&(this.specularIntensityMap=t[e.specularIntensityMap]||null),e.specularColorMap!==void 0&&(this.specularColorMap=t[e.specularColorMap]||null),e.envMap!==void 0&&(this.envMap=t[e.envMap]||null),e.envMapRotation!==void 0&&this.envMapRotation.fromArray(e.envMapRotation),e.envMapIntensity!==void 0&&(this.envMapIntensity=e.envMapIntensity),e.reflectivity!==void 0&&(this.reflectivity=e.reflectivity),e.refractionRatio!==void 0&&(this.refractionRatio=e.refractionRatio),e.lightMap!==void 0&&(this.lightMap=t[e.lightMap]||null),e.lightMapIntensity!==void 0&&(this.lightMapIntensity=e.lightMapIntensity),e.aoMap!==void 0&&(this.aoMap=t[e.aoMap]||null),e.aoMapIntensity!==void 0&&(this.aoMapIntensity=e.aoMapIntensity),e.gradientMap!==void 0&&(this.gradientMap=t[e.gradientMap]||null),e.clearcoatMap!==void 0&&(this.clearcoatMap=t[e.clearcoatMap]||null),e.clearcoatRoughnessMap!==void 0&&(this.clearcoatRoughnessMap=t[e.clearcoatRoughnessMap]||null),e.clearcoatNormalMap!==void 0&&(this.clearcoatNormalMap=t[e.clearcoatNormalMap]||null),e.clearcoatNormalScale!==void 0&&(this.clearcoatNormalScale=new ye().fromArray(e.clearcoatNormalScale)),e.diffuseRoughnessMap!==void 0&&(this.diffuseRoughnessMap=t[e.diffuseRoughnessMap]||null),e.iridescenceMap!==void 0&&(this.iridescenceMap=t[e.iridescenceMap]||null),e.iridescenceThicknessMap!==void 0&&(this.iridescenceThicknessMap=t[e.iridescenceThicknessMap]||null),e.transmissionMap!==void 0&&(this.transmissionMap=t[e.transmissionMap]||null),e.thicknessMap!==void 0&&(this.thicknessMap=t[e.thicknessMap]||null),e.anisotropyMap!==void 0&&(this.anisotropyMap=t[e.anisotropyMap]||null),e.sheenColorMap!==void 0&&(this.sheenColorMap=t[e.sheenColorMap]||null),e.sheenRoughnessMap!==void 0&&(this.sheenRoughnessMap=t[e.sheenRoughnessMap]||null),this}clone(){return new this.constructor().copy(this)}copy(e){this.name=e.name,this.blending=e.blending,this.side=e.side,this.vertexColors=e.vertexColors,this.opacity=e.opacity,this.transparent=e.transparent,this.blendSrc=e.blendSrc,this.blendDst=e.blendDst,this.blendEquation=e.blendEquation,this.blendSrcAlpha=e.blendSrcAlpha,this.blendDstAlpha=e.blendDstAlpha,this.blendEquationAlpha=e.blendEquationAlpha,this.blendColor.copy(e.blendColor),this.blendAlpha=e.blendAlpha,this.depthFunc=e.depthFunc,this.depthTest=e.depthTest,this.depthWrite=e.depthWrite,this.stencilWriteMask=e.stencilWriteMask,this.stencilFunc=e.stencilFunc,this.stencilRef=e.stencilRef,this.stencilFuncMask=e.stencilFuncMask,this.stencilFail=e.stencilFail,this.stencilZFail=e.stencilZFail,this.stencilZPass=e.stencilZPass,this.stencilWrite=e.stencilWrite;let t=e.clippingPlanes,i=null;if(t!==null){let s=t.length;i=new Array(s);for(let r=0;r!==s;++r)i[r]=t[r].clone()}return this.clippingPlanes=i,this.clipIntersection=e.clipIntersection,this.clipShadows=e.clipShadows,this.shadowSide=e.shadowSide,this.colorWrite=e.colorWrite,this.precision=e.precision,this.polygonOffset=e.polygonOffset,this.polygonOffsetFactor=e.polygonOffsetFactor,this.polygonOffsetUnits=e.polygonOffsetUnits,this.dithering=e.dithering,this.alphaTest=e.alphaTest,this.alphaHash=e.alphaHash,this.alphaToCoverage=e.alphaToCoverage,this.premultipliedAlpha=e.premultipliedAlpha,this.forceSinglePass=e.forceSinglePass,this.allowOverride=e.allowOverride,this.visible=e.visible,this.toneMapped=e.toneMapped,this.userData=JSON.parse(JSON.stringify(e.userData)),this}dispose(){this.dispatchEvent({type:"dispose"})}set needsUpdate(e){e===!0&&this.version++}},Js=class extends yn{constructor(e){super(),this.isSpriteMaterial=!0,this.type="SpriteMaterial",this.color=new _e(16777215),this.map=null,this.alphaMap=null,this.rotation=0,this.sizeAttenuation=!0,this.transparent=!0,this.fog=!0,this.setValues(e)}copy(e){return super.copy(e),this.color.copy(e.color),this.map=e.map,this.alphaMap=e.alphaMap,this.rotation=e.rotation,this.sizeAttenuation=e.sizeAttenuation,this.fog=e.fog,this}},po,Ra=new w,mo=new w,go=new w,_o=new ye,La=new ye,Dg=new Re,dc=new w,Ca=new w,fc=new w,v0=new ye,Cd=new ye,x0=new ye,Lr=class extends lt{constructor(e=new Js){if(super(),this.isSprite=!0,this.type="Sprite",po===void 0){po=new Ke;let t=new Float32Array([-.5,-.5,0,0,0,.5,-.5,0,1,0,.5,.5,0,1,1,-.5,.5,0,0,1]),i=new ji(t,5);po.setIndex([0,1,2,0,2,3]),po.setAttribute("position",new Pi(i,3,0,!1)),po.setAttribute("uv",new Pi(i,2,3,!1))}this.geometry=po,this.material=e,this.center=new ye(.5,.5),this.count=1}intersectsFrustum(e){return e.intersectsSprite(this)}raycast(e,t){e.camera===null&&We('Sprite: "Raycaster.camera" needs to be set in order to raycast against sprites.'),mo.setFromMatrixScale(this.matrixWorld),Dg.copy(e.camera.matrixWorld),this.modelViewMatrix.multiplyMatrices(e.camera.matrixWorldInverse,this.matrixWorld),go.setFromMatrixPosition(this.modelViewMatrix),e.camera.isPerspectiveCamera&&this.material.sizeAttenuation===!1&&mo.multiplyScalar(-go.z);let i=this.material.rotation,s,r;i!==0&&(r=Math.cos(i),s=Math.sin(i));let o=this.center;pc(dc.set(-.5,-.5,0),go,o,mo,s,r),pc(Ca.set(.5,-.5,0),go,o,mo,s,r),pc(fc.set(.5,.5,0),go,o,mo,s,r),v0.set(0,0),Cd.set(1,0),x0.set(1,1);let a=e.ray.intersectTriangle(dc,Ca,fc,!1,Ra);if(a===null&&(pc(Ca.set(-.5,.5,0),go,o,mo,s,r),Cd.set(0,1),a=e.ray.intersectTriangle(dc,fc,Ca,!1,Ra),a===null))return;let l=e.ray.origin.distanceTo(Ra);l<e.near||l>e.far||t.push({distance:l,point:Ra.clone(),uv:Ts.getInterpolation(Ra,dc,Ca,fc,v0,Cd,x0,new ye),face:null,object:this})}copy(e,t){return super.copy(e,t),e.center!==void 0&&this.center.copy(e.center),this.material=e.material,this}toJSON(e){let t=super.toJSON(e);return t.object.center=this.center.toArray(),t}};function pc(n,e,t,i,s,r){_o.subVectors(n,t).addScalar(.5).multiply(i),s!==void 0?(La.x=r*_o.x-s*_o.y,La.y=s*_o.x+r*_o.y):La.copy(_o),n.copy(e),n.x+=La.x,n.y+=La.y,n.applyMatrix4(Dg)}var Ss=new w,Id=new w,mc=new w,gc=new w,$i=class{constructor(e=new w,t=new w(0,0,-1)){this.origin=e,this.direction=t}set(e,t){return this.origin.copy(e),this.direction.copy(t),this}copy(e){return this.origin.copy(e.origin),this.direction.copy(e.direction),this}at(e,t){return t.copy(this.origin).addScaledVector(this.direction,e)}lookAt(e){return this.direction.copy(e).sub(this.origin).normalize(),this}recast(e){return this.origin.copy(this.at(e,Ss)),this}closestPointToPoint(e,t){t.subVectors(e,this.origin);let i=t.dot(this.direction);return i<0?t.copy(this.origin):t.copy(this.origin).addScaledVector(this.direction,i)}distanceToPoint(e){return Math.sqrt(this.distanceSqToPoint(e))}distanceSqToPoint(e){let t=Ss.subVectors(e,this.origin).dot(this.direction);return t<0?this.origin.distanceToSquared(e):(Ss.copy(this.origin).addScaledVector(this.direction,t),Ss.distanceToSquared(e))}distanceSqToSegment(e,t,i,s){Id.copy(e).add(t).multiplyScalar(.5),mc.copy(t).sub(e).normalize(),gc.copy(this.origin).sub(Id);let r=e.distanceTo(t)*.5,o=-this.direction.dot(mc),a=gc.dot(this.direction),l=-gc.dot(mc),c=gc.lengthSq(),h=Math.abs(1-o*o),d,u,f,p;if(h>0)if(d=o*l-a,u=o*a-l,p=r*h,d>=0)if(u>=-p)if(u<=p){let _=1/h;d*=_,u*=_,f=d*(d+o*u+2*a)+u*(o*d+u+2*l)+c}else u=r,d=Math.max(0,-(o*u+a)),f=-d*d+u*(u+2*l)+c;else u=-r,d=Math.max(0,-(o*u+a)),f=-d*d+u*(u+2*l)+c;else u<=-p?(d=Math.max(0,-(-o*r+a)),u=d>0?-r:Math.min(Math.max(-r,-l),r),f=-d*d+u*(u+2*l)+c):u<=p?(d=0,u=Math.min(Math.max(-r,-l),r),f=u*(u+2*l)+c):(d=Math.max(0,-(o*r+a)),u=d>0?r:Math.min(Math.max(-r,-l),r),f=-d*d+u*(u+2*l)+c);else u=o>0?-r:r,d=Math.max(0,-(o*u+a)),f=-d*d+u*(u+2*l)+c;return i&&i.copy(this.origin).addScaledVector(this.direction,d),s&&s.copy(Id).addScaledVector(mc,u),f}intersectSphere(e,t){if(e.radius<0)return null;Ss.subVectors(e.center,this.origin);let i=Ss.dot(this.direction),s=Ss.dot(Ss)-i*i,r=e.radius*e.radius;if(s>r)return null;let o=Math.sqrt(r-s),a=i-o,l=i+o;return l<0?null:a<0?this.at(l,t):this.at(a,t)}intersectsSphere(e){return e.radius<0?!1:this.distanceSqToPoint(e.center)<=e.radius*e.radius}distanceToPlane(e){let t=e.normal.dot(this.direction);if(t===0)return e.distanceToPoint(this.origin)===0?0:null;let i=-(this.origin.dot(e.normal)+e.constant)/t;return i>=0?i:null}intersectPlane(e,t){let i=this.distanceToPlane(e);return i===null?null:this.at(i,t)}intersectsPlane(e){let t=e.distanceToPoint(this.origin);return t===0||e.normal.dot(this.direction)*t<0}intersectBox(e,t){let i,s,r,o,a,l,c=1/this.direction.x,h=1/this.direction.y,d=1/this.direction.z,u=this.origin;return c>=0?(i=(e.min.x-u.x)*c,s=(e.max.x-u.x)*c):(i=(e.max.x-u.x)*c,s=(e.min.x-u.x)*c),h>=0?(r=(e.min.y-u.y)*h,o=(e.max.y-u.y)*h):(r=(e.max.y-u.y)*h,o=(e.min.y-u.y)*h),i>o||r>s||((r>i||isNaN(i))&&(i=r),(o<s||isNaN(s))&&(s=o),d>=0?(a=(e.min.z-u.z)*d,l=(e.max.z-u.z)*d):(a=(e.max.z-u.z)*d,l=(e.min.z-u.z)*d),i>l||a>s)||((a>i||i!==i)&&(i=a),(l<s||s!==s)&&(s=l),s<0)?null:this.at(i>=0?i:s,t)}intersectsBox(e){return this.intersectBox(e,Ss)!==null}intersectTriangle(e,t,i,s,r){let o=this.origin,a=this.direction,l=a.x,c=a.y,h=a.z,d=e.x-o.x,u=e.y-o.y,f=e.z-o.z,p=t.x-o.x,_=t.y-o.y,m=t.z-o.z,g=i.x-o.x,x=i.y-o.y,b=i.z-o.z,M=Math.abs(l),A=Math.abs(c),T=Math.abs(h),v,E,N,L,C,F,W,P,X,Y,z,se;if(M>=A&&M>=T?(N=l,F=d,X=p,se=g,l>=0?(v=c,E=h,L=u,C=f,W=_,P=m,Y=x,z=b):(v=h,E=c,L=f,C=u,W=m,P=_,Y=b,z=x)):A>=T?(N=c,F=u,X=_,se=x,c>=0?(v=h,E=l,L=f,C=d,W=m,P=p,Y=b,z=g):(v=l,E=h,L=d,C=f,W=p,P=m,Y=g,z=b)):(N=h,F=f,X=m,se=b,h>=0?(v=l,E=c,L=d,C=u,W=p,P=_,Y=g,z=x):(v=c,E=l,L=u,C=d,W=_,P=p,Y=x,z=g)),N===0)return null;let G=v/N,K=E/N,ne=1/N,be=L-G*F,Ve=C-K*F,J=W-G*X,fe=P-K*X,Se=Y-G*se,De=z-K*se,ve=Se*fe-De*J,Ge=be*De-Ve*Se,Pt=J*Ve-fe*be;if(s){if(ve<0||Ge<0||Pt<0)return null}else if((ve<0||Ge<0||Pt<0)&&(ve>0||Ge>0||Pt>0))return null;let He=ve+Ge+Pt;if(He===0)return null;let ct=ne*(ve*F+Ge*X+Pt*se);return(He>0?ct<0:ct>0)?null:this.at(ct/He,r)}applyMatrix4(e){return this.origin.applyMatrix4(e),this.direction.transformDirection(e),this}equals(e){return e.origin.equals(this.origin)&&e.direction.equals(this.direction)}clone(){return new this.constructor().copy(this)}},bt=class extends yn{constructor(e){super(),this.isMeshBasicMaterial=!0,this.type="MeshBasicMaterial",this.color=new _e(16777215),this.map=null,this.lightMap=null,this.lightMapIntensity=1,this.aoMap=null,this.aoMapIntensity=1,this.specularMap=null,this.alphaMap=null,this.envMap=null,this.envMapRotation=new Ut,this.combine=Qd,this.reflectivity=1,this.refractionRatio=.98,this.wireframe=!1,this.wireframeLinewidth=1,this.wireframeLinecap="round",this.wireframeLinejoin="round",this.fog=!0,this.setValues(e)}copy(e){return super.copy(e),this.color.copy(e.color),this.map=e.map,this.lightMap=e.lightMap,this.lightMapIntensity=e.lightMapIntensity,this.aoMap=e.aoMap,this.aoMapIntensity=e.aoMapIntensity,this.specularMap=e.specularMap,this.alphaMap=e.alphaMap,this.envMap=e.envMap,this.envMapRotation.copy(e.envMapRotation),this.combine=e.combine,this.reflectivity=e.reflectivity,this.refractionRatio=e.refractionRatio,this.wireframe=e.wireframe,this.wireframeLinewidth=e.wireframeLinewidth,this.wireframeLinecap=e.wireframeLinecap,this.wireframeLinejoin=e.wireframeLinejoin,this.fog=e.fog,this}},y0=new Re,Mr=new $i,_c=new jn,M0=new w,vc=new w,xc=new w,yc=new w,Pd=new w,Mc=new w,E0=new w,Ec=new w,Ze=class extends lt{constructor(e=new Ke,t=new bt){super(),this.isMesh=!0,this.type="Mesh",this.geometry=e,this.material=t,this.morphTargetDictionary=void 0,this.morphTargetInfluences=void 0,this.count=1,this.updateMorphTargets()}copy(e,t){return super.copy(e,t),e.morphTargetInfluences!==void 0?this.morphTargetInfluences=e.morphTargetInfluences.slice():this.morphTargetInfluences=void 0,e.morphTargetDictionary!==void 0?this.morphTargetDictionary=Object.assign({},e.morphTargetDictionary):this.morphTargetDictionary=void 0,this.material=Array.isArray(e.material)?e.material.slice():e.material,this.geometry=e.geometry,this}updateMorphTargets(){let t=this.geometry.morphAttributes,i=Object.keys(t);if(i.length>0){let s=t[i[0]];if(s!==void 0){this.morphTargetInfluences=[],this.morphTargetDictionary={};for(let r=0,o=s.length;r<o;r++){let a=s[r].name||String(r);this.morphTargetInfluences.push(0),this.morphTargetDictionary[a]=r}}}}getVertexPosition(e,t){let i=this.geometry,s=i.attributes.position,r=i.morphAttributes.position,o=i.morphTargetsRelative;t.fromBufferAttribute(s,e);let a=this.morphTargetInfluences;if(r&&a){Mc.set(0,0,0);for(let l=0,c=r.length;l<c;l++){let h=a[l],d=r[l];h!==0&&(Pd.fromBufferAttribute(d,e),o?Mc.addScaledVector(Pd,h):Mc.addScaledVector(Pd.sub(t),h))}t.add(Mc)}return t}intersectsFrustum(e){return e.intersectsObject(this)}raycast(e,t){let i=this.geometry,s=this.material,r=this.matrixWorld;s!==void 0&&(i.boundingSphere===null&&i.computeBoundingSphere(),_c.copy(i.boundingSphere),_c.applyMatrix4(r),Mr.copy(e.ray).recast(e.near),!(_c.containsPoint(Mr.origin)===!1&&(Mr.intersectSphere(_c,M0)===null||Mr.origin.distanceToSquared(M0)>(e.far-e.near)**2))&&(y0.copy(r).invert(),Mr.copy(e.ray).applyMatrix4(y0),!(i.boundingBox!==null&&Mr.intersectsBox(i.boundingBox)===!1)&&this._computeIntersections(e,t,Mr)))}_computeIntersections(e,t,i){let s,r=this.geometry,o=this.material,a=r.index,l=r.attributes.position,c=r.attributes.uv,h=r.attributes.uv1,d=r.attributes.normal,u=r.groups,f=r.drawRange;if(a!==null)if(Array.isArray(o))for(let p=0,_=u.length;p<_;p++){let m=u[p],g=o[m.materialIndex],x=Math.max(m.start,f.start),b=Math.min(a.count,Math.min(m.start+m.count,f.start+f.count));for(let M=x,A=b;M<A;M+=3){let T=a.getX(M),v=a.getX(M+1),E=a.getX(M+2);s=Sc(this,g,e,i,c,h,d,T,v,E),s&&(s.faceIndex=Math.floor(M/3),s.face.materialIndex=m.materialIndex,t.push(s))}}else{let p=Math.max(0,f.start),_=Math.min(a.count,f.start+f.count);for(let m=p,g=_;m<g;m+=3){let x=a.getX(m),b=a.getX(m+1),M=a.getX(m+2);s=Sc(this,o,e,i,c,h,d,x,b,M),s&&(s.faceIndex=Math.floor(m/3),t.push(s))}}else if(l!==void 0)if(Array.isArray(o))for(let p=0,_=u.length;p<_;p++){let m=u[p],g=o[m.materialIndex],x=Math.max(m.start,f.start),b=Math.min(l.count,Math.min(m.start+m.count,f.start+f.count));for(let M=x,A=b;M<A;M+=3){let T=M,v=M+1,E=M+2;s=Sc(this,g,e,i,c,h,d,T,v,E),s&&(s.faceIndex=Math.floor(M/3),s.face.materialIndex=m.materialIndex,t.push(s))}}else{let p=Math.max(0,f.start),_=Math.min(l.count,f.start+f.count);for(let m=p,g=_;m<g;m+=3){let x=m,b=m+1,M=m+2;s=Sc(this,o,e,i,c,h,d,x,b,M),s&&(s.faceIndex=Math.floor(m/3),t.push(s))}}}};function _M(n,e,t,i,s,r,o,a){let l;if(e.side===rn?l=i.intersectTriangle(o,r,s,!0,a):l=i.intersectTriangle(s,r,o,e.side===Qi,a),l===null)return null;Ec.copy(a),Ec.applyMatrix4(n.matrixWorld);let c=t.ray.origin.distanceTo(Ec);return c<t.near||c>t.far?null:{distance:c,point:Ec.clone(),object:n}}function Sc(n,e,t,i,s,r,o,a,l,c){n.getVertexPosition(a,vc),n.getVertexPosition(l,xc),n.getVertexPosition(c,yc);let h=_M(n,e,t,i,vc,xc,yc,E0);if(h){let d=new w;Ts.getBarycoord(E0,vc,xc,yc,d),s&&(h.uv=Ts.getInterpolatedAttribute(s,a,l,c,d,new ye)),r&&(h.uv1=Ts.getInterpolatedAttribute(r,a,l,c,d,new ye)),o&&(h.normal=Ts.getInterpolatedAttribute(o,a,l,c,d,new w),h.normal.dot(i.direction)>0&&h.normal.multiplyScalar(-1));let u={a,b:l,c,normal:new w,materialIndex:0};Ts.getNormal(vc,xc,yc,u.normal),h.face=u,h.barycoord=d}return h}var Ia=new Et,S0=new Et,b0=new Et,vM=new Et,T0=new Re,bc=new w,Nd=new jn,w0=new Re,Ud=new $i,Rs=class extends Ze{constructor(e,t){super(e,t),this.isSkinnedMesh=!0,this.type="SkinnedMesh",this.bindMode=Bd,this.bindMatrix=new Re,this.bindMatrixInverse=new Re,this.boundingBox=null,this.boundingSphere=null}computeBoundingBox(){let e=this.geometry;this.boundingBox===null&&(this.boundingBox=new Hn),this.boundingBox.makeEmpty();let t=e.getAttribute("position");for(let i=0;i<t.count;i++)this.getVertexPosition(i,bc),this.boundingBox.expandByPoint(bc)}computeBoundingSphere(){let e=this.geometry;this.boundingSphere===null&&(this.boundingSphere=new jn),this.boundingSphere.makeEmpty();let t=e.getAttribute("position");for(let i=0;i<t.count;i++)this.getVertexPosition(i,bc),this.boundingSphere.expandByPoint(bc)}copy(e,t){return super.copy(e,t),this.bindMode=e.bindMode,this.bindMatrix.copy(e.bindMatrix),this.bindMatrixInverse.copy(e.bindMatrixInverse),this.skeleton=e.skeleton,this.boundingBox=e.boundingBox!==null?e.boundingBox.clone():null,this.boundingSphere=e.boundingSphere!==null?e.boundingSphere.clone():null,this}raycast(e,t){let i=this.material,s=this.matrixWorld;i!==void 0&&(this.boundingSphere===null&&this.computeBoundingSphere(),Nd.copy(this.boundingSphere),Nd.applyMatrix4(s),e.ray.intersectsSphere(Nd)!==!1&&(w0.copy(s).invert(),Ud.copy(e.ray).applyMatrix4(w0),!(this.boundingBox!==null&&Ud.intersectsBox(this.boundingBox)===!1)&&this._computeIntersections(e,t,Ud)))}getVertexPosition(e,t){return super.getVertexPosition(e,t),this.applyBoneTransform(e,t),t}bind(e,t){this.skeleton=e,t===void 0&&(this.updateMatrixWorld(!0),this.skeleton.calculateInverses(),t=this.matrixWorld),this.bindMatrix.copy(t),this.bindMatrixInverse.copy(t).invert()}pose(){this.skeleton.pose()}normalizeSkinWeights(){let e=new Et,t=this.geometry.attributes.skinWeight;for(let i=0,s=t.count;i<s;i++){e.fromBufferAttribute(t,i);let r=1/e.manhattanLength();r!==1/0?e.multiplyScalar(r):e.set(1,0,0,0),t.setXYZW(i,e.x,e.y,e.z,e.w)}}updateMatrixWorld(e){super.updateMatrixWorld(e),this.bindMode===Bd?this.bindMatrixInverse.copy(this.matrixWorld).invert():this.bindMode===_g?this.bindMatrixInverse.copy(this.bindMatrix).invert():Oe("SkinnedMesh: Unrecognized bindMode: "+this.bindMode)}applyBoneTransform(e,t){let i=this.skeleton,s=this.geometry;S0.fromBufferAttribute(s.attributes.skinIndex,e),b0.fromBufferAttribute(s.attributes.skinWeight,e),t.isVector4?(Ia.copy(t),t.set(0,0,0,0)):(Ia.set(t.x,t.y,t.z,1),t.set(0,0,0)),Ia.applyMatrix4(this.bindMatrix);for(let r=0;r<4;r++){let o=b0.getComponent(r);if(o!==0){let a=S0.getComponent(r);T0.multiplyMatrices(i.bones[a].matrixWorld,i.boneInverses[a]),t.addScaledVector(vM.copy(Ia).applyMatrix4(T0),o)}}return t.isVector4&&(t.w=Ia.w),t.applyMatrix4(this.bindMatrixInverse)}},Io=class extends lt{constructor(){super(),this.isBone=!0,this.type="Bone"}},Po=class extends nn{constructor(e=null,t=1,i=1,s,r,o,a,l,c=Xt,h=Xt,d,u){super(null,o,a,l,c,h,s,r,d,u),this.isDataTexture=!0,this.image={data:e,width:t,height:i},this.generateMipmaps=!1,this.flipY=!1,this.unpackAlignment=1}},A0=new Re,xM=new Re,si=class n{constructor(e=[],t=[]){this.uuid=ns(),this.bones=e.slice(0),this.boneInverses=t,this.boneMatrices=null,this.previousBoneMatrices=null,this.boneTexture=null,this.previousBoneTexture=null,this.init()}init(){let e=this.bones,t=this.boneInverses;if(this.boneMatrices=new Float32Array(e.length*16),t.length===0)this.calculateInverses();else if(e.length!==t.length){Oe("Skeleton: Number of inverse bone matrices does not match amount of bones."),this.boneInverses=[];for(let i=0,s=this.bones.length;i<s;i++)this.boneInverses.push(new Re)}}calculateInverses(){this.boneInverses.length=0;for(let e=0,t=this.bones.length;e<t;e++){let i=new Re;this.bones[e]&&i.copy(this.bones[e].matrixWorld).invert(),this.boneInverses.push(i)}}pose(){for(let e=0,t=this.bones.length;e<t;e++){let i=this.bones[e];i&&i.matrixWorld.copy(this.boneInverses[e]).invert()}for(let e=0,t=this.bones.length;e<t;e++){let i=this.bones[e];i&&(i.parent&&i.parent.isBone?(i.matrix.copy(i.parent.matrixWorld).invert(),i.matrix.multiply(i.matrixWorld)):i.matrix.copy(i.matrixWorld),i.matrix.decompose(i.position,i.quaternion,i.scale))}}update(){let e=this.bones,t=this.boneInverses,i=this.boneMatrices,s=this.boneTexture;for(let r=0,o=e.length;r<o;r++){let a=e[r]?e[r].matrixWorld:xM;A0.multiplyMatrices(a,t[r]),A0.toArray(i,r*16)}s!==null&&(s.needsUpdate=!0)}clone(){return new n(this.bones,this.boneInverses)}computeBoneTexture(){let e=Math.sqrt(this.bones.length*4);e=Math.ceil(e/4)*4,e=Math.max(e,4);let t=new Float32Array(e*e*4);t.set(this.boneMatrices);let i=new Po(t,e,e,vi,oi);return i.needsUpdate=!0,this.boneMatrices=t,this.boneTexture=i,this}getBoneByName(e){for(let t=0,i=this.bones.length;t<i;t++){let s=this.bones[t];if(s.name===e)return s}}dispose(){this.boneTexture!==null&&(this.boneTexture.dispose(),this.boneTexture=null),this.previousBoneTexture!==null&&(this.previousBoneTexture.dispose(),this.previousBoneTexture=null)}fromJSON(e,t){this.uuid=e.uuid;for(let i=0,s=e.bones.length;i<s;i++){let r=e.bones[i],o=t[r];o===void 0&&(Oe("Skeleton: No bone found with UUID:",r),o=new Io),this.bones.push(o),this.boneInverses.push(new Re().fromArray(e.boneInverses[i]))}return this.init(),this}toJSON(){let e={metadata:{version:4.7,type:"Skeleton",generator:"Skeleton.toJSON"},bones:[],boneInverses:[]};e.uuid=this.uuid;let t=this.bones,i=this.boneInverses;for(let s=0,r=t.length;s<r;s++){let o=t[s];e.bones.push(o.uuid);let a=i[s];e.boneInverses.push(a.toArray())}return e}},Ls=class extends qe{constructor(e,t,i,s=1){super(e,t,i),this.isInstancedBufferAttribute=!0,this.meshPerAttribute=s}copy(e){return super.copy(e),this.meshPerAttribute=e.meshPerAttribute,this}toJSON(){let e=super.toJSON();return e.meshPerAttribute=this.meshPerAttribute,e.isInstancedBufferAttribute=!0,e}},vo=new Re,R0=new Re,Tc=[],L0=new Hn,yM=new Re,Pa=new Ze,Na=new jn,qa=class extends Ze{constructor(e,t,i){super(e,t),this.isInstancedMesh=!0,this.instanceMatrix=new Ls(new Float32Array(i*16),16),this.instanceColor=null,this.morphTexture=null,this.count=i,this.boundingBox=null,this.boundingSphere=null;for(let s=0;s<i;s++)this.setMatrixAt(s,yM)}computeBoundingBox(){let e=this.geometry,t=this.count;this.boundingBox===null&&(this.boundingBox=new Hn),e.boundingBox===null&&e.computeBoundingBox(),this.boundingBox.makeEmpty();for(let i=0;i<t;i++)this.getMatrixAt(i,vo),L0.copy(e.boundingBox).applyMatrix4(vo),this.boundingBox.union(L0)}computeBoundingSphere(){let e=this.geometry,t=this.count;this.boundingSphere===null&&(this.boundingSphere=new jn),e.boundingSphere===null&&e.computeBoundingSphere(),this.boundingSphere.makeEmpty();for(let i=0;i<t;i++)this.getMatrixAt(i,vo),Na.copy(e.boundingSphere).applyMatrix4(vo),this.boundingSphere.union(Na)}copy(e,t){return super.copy(e,t),this.instanceMatrix.copy(e.instanceMatrix),this.morphTexture=e.morphTexture!==null?e.morphTexture.clone():null,this.instanceColor=e.instanceColor!==null?e.instanceColor.clone():null,this.count=e.count,this.boundingBox=e.boundingBox!==null?e.boundingBox.clone():null,this.boundingSphere=e.boundingSphere!==null?e.boundingSphere.clone():null,this}getColorAt(e,t){return this.instanceColor===null?t.setRGB(1,1,1):t.fromArray(this.instanceColor.array,e*3)}getMatrixAt(e,t){return t.fromArray(this.instanceMatrix.array,e*16)}getMorphAt(e,t){let i=t.morphTargetInfluences,s=this.morphTexture.source.data.data,r=i.length+1,o=e*r+1;for(let a=0;a<i.length;a++)i[a]=s[o+a]}raycast(e,t){let i=this.matrixWorld,s=this.count;if(Pa.geometry=this.geometry,Pa.material=this.material,Pa.material!==void 0&&(this.boundingSphere===null&&this.computeBoundingSphere(),Na.copy(this.boundingSphere),Na.applyMatrix4(i),e.ray.intersectsSphere(Na)!==!1))for(let r=0;r<s;r++){this.getMatrixAt(r,vo),R0.multiplyMatrices(i,vo),Pa.matrixWorld=R0,Pa.raycast(e,Tc);for(let o=0,a=Tc.length;o<a;o++){let l=Tc[o];l.instanceId=r,l.object=this,t.push(l)}Tc.length=0}}setColorAt(e,t){return this.instanceColor===null&&(this.instanceColor=new Ls(new Float32Array(this.instanceMatrix.count*3).fill(1),3)),t.toArray(this.instanceColor.array,e*3),this}setMatrixAt(e,t){return t.toArray(this.instanceMatrix.array,e*16),this}setMorphAt(e,t){let i=t.morphTargetInfluences,s=i.length+1;this.morphTexture===null&&(this.morphTexture=new Po(new Float32Array(s*this.count),s,this.count,dh,oi));let r=this.morphTexture.source.data.data,o=0;for(let c=0;c<i.length;c++)o+=i[c];let a=this.geometry.morphTargetsRelative?1:1-o,l=s*e;return r[l]=a,r.set(i,l+1),this}updateMorphTargets(){}dispose(){super.dispose(),this.instanceMatrix.dispose(),this.instanceColor!==null&&this.instanceColor.dispose(),this.morphTexture!==null&&(this.morphTexture.dispose(),this.morphTexture=null)}},Er=new jn,MM=new ye(.5,.5),wc=new w,Qs=class{constructor(e=new ni,t=new ni,i=new ni,s=new ni,r=new ni,o=new ni){this.planes=[e,t,i,s,r,o]}set(e,t,i,s,r,o){let a=this.planes;return a[0].copy(e),a[1].copy(t),a[2].copy(i),a[3].copy(s),a[4].copy(r),a[5].copy(o),this}copy(e){let t=this.planes;for(let i=0;i<6;i++)t[i].copy(e.planes[i]);return this}setFromProjectionMatrix(e,t=pi,i=!1){let s=this.planes,r=e.elements,o=r[0],a=r[1],l=r[2],c=r[3],h=r[4],d=r[5],u=r[6],f=r[7],p=r[8],_=r[9],m=r[10],g=r[11],x=r[12],b=r[13],M=r[14],A=r[15];if(s[0].setComponents(c-o,f-h,g-p,A-x).normalize(),s[1].setComponents(c+o,f+h,g+p,A+x).normalize(),s[2].setComponents(c+a,f+d,g+_,A+b).normalize(),s[3].setComponents(c-a,f-d,g-_,A-b).normalize(),i)s[4].setComponents(l,u,m,M).normalize(),s[5].setComponents(c-l,f-u,g-m,A-M).normalize();else if(s[4].setComponents(c-l,f-u,g-m,A-M).normalize(),t===pi)s[5].setComponents(c+l,f+u,g+m,A+M).normalize();else if(t===To)s[5].setComponents(l,u,m,M).normalize();else throw new Error("THREE.Frustum.setFromProjectionMatrix(): Invalid coordinate system: "+t);return this}intersectsObject(e){if(e.boundingSphere!==void 0)e.boundingSphere===null&&e.computeBoundingSphere(),Er.copy(e.boundingSphere).applyMatrix4(e.matrixWorld);else{let t=e.geometry;t.boundingSphere===null&&t.computeBoundingSphere(),Er.copy(t.boundingSphere).applyMatrix4(e.matrixWorld)}return this.intersectsSphere(Er)}intersectsSprite(e){Er.center.set(0,0,0);let t=MM.distanceTo(e.center);return Er.radius=.7071067811865476+t,Er.applyMatrix4(e.matrixWorld),this.intersectsSphere(Er)}intersectsSphere(e){let t=this.planes,i=e.center,s=-e.radius;for(let r=0;r<6;r++)if(t[r].distanceToPoint(i)<s)return!1;return!0}intersectsBox(e){let t=this.planes;for(let i=0;i<6;i++){let s=t[i];if(wc.x=s.normal.x>0?e.max.x:e.min.x,wc.y=s.normal.y>0?e.max.y:e.min.y,wc.z=s.normal.z>0?e.max.z:e.min.z,s.distanceToPoint(wc)<0)return!1}return!0}containsPoint(e){let t=this.planes;for(let i=0;i<6;i++)if(t[i].distanceToPoint(e)<0)return!1;return!0}clone(){return new this.constructor().copy(this)}},C0=new Re,Xc=class n{constructor(){this.coordinateSystem=pi,this._frustums=[],this._count=0}setFromArrayCamera(e){let t=e.cameras,i=this._frustums;for(let s=0;s<t.length;s++){let r=t[s];C0.multiplyMatrices(r.projectionMatrix,r.matrixWorldInverse),i[s]===void 0&&(i[s]=new Qs),i[s].setFromProjectionMatrix(C0,r.coordinateSystem,r.reversedDepth)}return this._count=t.length,this}getFrustum(e){return this._frustums[e]}intersectsObject(e){let t=this._frustums;for(let i=0;i<this._count;i++)if(t[i].intersectsObject(e))return!0;return!1}intersectsSprite(e){let t=this._frustums;for(let i=0;i<this._count;i++)if(t[i].intersectsSprite(e))return!0;return!1}intersectsSphere(e){let t=this._frustums;for(let i=0;i<this._count;i++)if(t[i].intersectsSphere(e))return!0;return!1}intersectsBox(e){let t=this._frustums;for(let i=0;i<this._count;i++)if(t[i].intersectsBox(e))return!0;return!1}containsPoint(e){let t=this._frustums;for(let i=0;i<this._count;i++)if(t[i].containsPoint(e))return!0;return!1}copy(e){this.coordinateSystem=e.coordinateSystem;let t=this._frustums,i=e._frustums;for(let s=0;s<e._count;s++)t[s]===void 0&&(t[s]=new Qs),t[s].copy(i[s]);return this._count=e._count,this}clone(){return new n().copy(this)}};var Ln=class extends yn{constructor(e){super(),this.isLineBasicMaterial=!0,this.type="LineBasicMaterial",this.color=new _e(16777215),this.map=null,this.linewidth=1,this.linecap="round",this.linejoin="round",this.fog=!0,this.setValues(e)}copy(e){return super.copy(e),this.color.copy(e.color),this.map=e.map,this.linewidth=e.linewidth,this.linecap=e.linecap,this.linejoin=e.linejoin,this.fog=e.fog,this}},qc=new w,Yc=new w,I0=new Re,Ua=new $i,Ac=new jn,Dd=new w,P0=new w,Cs=class extends lt{constructor(e=new Ke,t=new Ln){super(),this.isLine=!0,this.type="Line",this.geometry=e,this.material=t,this.morphTargetDictionary=void 0,this.morphTargetInfluences=void 0,this.updateMorphTargets()}copy(e,t){return super.copy(e,t),e.morphTargetInfluences!==void 0?this.morphTargetInfluences=e.morphTargetInfluences.slice():this.morphTargetInfluences=void 0,e.morphTargetDictionary!==void 0?this.morphTargetDictionary=Object.assign({},e.morphTargetDictionary):this.morphTargetDictionary=void 0,this.material=Array.isArray(e.material)?e.material.slice():e.material,this.geometry=e.geometry,this}computeLineDistances(){let e=this.geometry;if(e.index===null){let t=e.attributes.position,i=[0];for(let s=1,r=t.count;s<r;s++)qc.fromBufferAttribute(t,s-1),Yc.fromBufferAttribute(t,s),i[s]=i[s-1],i[s]+=qc.distanceTo(Yc);e.setAttribute("lineDistance",new gt(i,1))}else Oe("Line.computeLineDistances(): Computation only possible with non-indexed BufferGeometry.");return this}intersectsFrustum(e){return e.intersectsObject(this)}raycast(e,t){let i=this.geometry,s=this.matrixWorld,r=e.params.Line.threshold,o=i.drawRange;if(i.boundingSphere===null&&i.computeBoundingSphere(),Ac.copy(i.boundingSphere),Ac.applyMatrix4(s),Ac.radius+=r,e.ray.intersectsSphere(Ac)===!1)return;I0.copy(s).invert(),Ua.copy(e.ray).applyMatrix4(I0);let a=r/((this.scale.x+this.scale.y+this.scale.z)/3),l=a*a,c=this.isLineSegments?2:1,h=i.index,u=i.attributes.position;if(h!==null){let f=Math.max(0,o.start),p=Math.min(h.count,o.start+o.count);for(let _=f,m=p-1;_<m;_+=c){let g=h.getX(_),x=h.getX(_+1),b=Rc(this,e,Ua,l,g,x,_);b&&t.push(b)}if(this.isLineLoop){let _=h.getX(p-1),m=h.getX(f),g=Rc(this,e,Ua,l,_,m,p-1);g&&t.push(g)}}else{let f=Math.max(0,o.start),p=Math.min(u.count,o.start+o.count);for(let _=f,m=p-1;_<m;_+=c){let g=Rc(this,e,Ua,l,_,_+1,_);g&&t.push(g)}if(this.isLineLoop){let _=Rc(this,e,Ua,l,p-1,f,p-1);_&&t.push(_)}}}updateMorphTargets(){let t=this.geometry.morphAttributes,i=Object.keys(t);if(i.length>0){let s=t[i[0]];if(s!==void 0){this.morphTargetInfluences=[],this.morphTargetDictionary={};for(let r=0,o=s.length;r<o;r++){let a=s[r].name||String(r);this.morphTargetInfluences.push(0),this.morphTargetDictionary[a]=r}}}}};function Rc(n,e,t,i,s,r,o){let a=n.geometry.attributes.position;if(qc.fromBufferAttribute(a,s),Yc.fromBufferAttribute(a,r),t.distanceSqToSegment(qc,Yc,Dd,P0)>i)return;Dd.applyMatrix4(n.matrixWorld);let c=e.ray.origin.distanceTo(Dd);if(!(c<e.near||c>e.far))return{distance:c,point:P0.clone().applyMatrix4(n.matrixWorld),index:o,face:null,faceIndex:null,barycoord:null,object:n}}var N0=new w,U0=new w,ri=class extends Cs{constructor(e,t){super(e,t),this.isLineSegments=!0,this.type="LineSegments"}computeLineDistances(){let e=this.geometry;if(e.index===null){let t=e.attributes.position,i=[];for(let s=0,r=t.count;s<r;s+=2)N0.fromBufferAttribute(t,s),U0.fromBufferAttribute(t,s+1),i[s]=s===0?0:i[s-1],i[s+1]=i[s]+N0.distanceTo(U0);e.setAttribute("lineDistance",new gt(i,1))}else Oe("LineSegments.computeLineDistances(): Computation only possible with non-indexed BufferGeometry.");return this}},Ya=class extends Cs{constructor(e,t){super(e,t),this.isLineLoop=!0,this.type="LineLoop"}},er=class extends yn{constructor(e){super(),this.isPointsMaterial=!0,this.type="PointsMaterial",this.color=new _e(16777215),this.map=null,this.alphaMap=null,this.size=1,this.sizeAttenuation=!0,this.fog=!0,this.setValues(e)}copy(e){return super.copy(e),this.color.copy(e.color),this.map=e.map,this.alphaMap=e.alphaMap,this.size=e.size,this.sizeAttenuation=e.sizeAttenuation,this.fog=e.fog,this}},D0=new Re,Hd=new $i,Lc=new jn,Cc=new w,Cr=class extends lt{constructor(e=new Ke,t=new er){super(),this.isPoints=!0,this.type="Points",this.geometry=e,this.material=t,this.morphTargetDictionary=void 0,this.morphTargetInfluences=void 0,this.updateMorphTargets()}copy(e,t){return super.copy(e,t),e.morphTargetInfluences!==void 0?this.morphTargetInfluences=e.morphTargetInfluences.slice():this.morphTargetInfluences=void 0,e.morphTargetDictionary!==void 0?this.morphTargetDictionary=Object.assign({},e.morphTargetDictionary):this.morphTargetDictionary=void 0,this.material=Array.isArray(e.material)?e.material.slice():e.material,this.geometry=e.geometry,this}intersectsFrustum(e){return e.intersectsObject(this)}raycast(e,t){let i=this.geometry,s=this.matrixWorld,r=e.params.Points.threshold,o=i.drawRange;if(i.boundingSphere===null&&i.computeBoundingSphere(),Lc.copy(i.boundingSphere),Lc.applyMatrix4(s),Lc.radius+=r,e.ray.intersectsSphere(Lc)===!1)return;D0.copy(s).invert(),Hd.copy(e.ray).applyMatrix4(D0);let a=r/((this.scale.x+this.scale.y+this.scale.z)/3),l=a*a,c=i.index,d=i.attributes.position;if(c!==null){let u=Math.max(0,o.start),f=Math.min(c.count,o.start+o.count);for(let p=u,_=f;p<_;p++){let m=c.getX(p);Cc.fromBufferAttribute(d,m),O0(Cc,m,l,s,e,t,this)}}else{let u=Math.max(0,o.start),f=Math.min(d.count,o.start+o.count);for(let p=u,_=f;p<_;p++)Cc.fromBufferAttribute(d,p),O0(Cc,p,l,s,e,t,this)}}updateMorphTargets(){let t=this.geometry.morphAttributes,i=Object.keys(t);if(i.length>0){let s=t[i[0]];if(s!==void 0){this.morphTargetInfluences=[],this.morphTargetDictionary={};for(let r=0,o=s.length;r<o;r++){let a=s[r].name||String(r);this.morphTargetInfluences.push(0),this.morphTargetDictionary[a]=r}}}}};function O0(n,e,t,i,s,r,o){let a=Hd.distanceSqToPoint(n);if(a<t){let l=new w;Hd.closestPointToPoint(n,l),l.applyMatrix4(i);let c=s.ray.origin.distanceTo(l);if(c<s.near||c>s.far)return;r.push({distance:c,distanceToRay:Math.sqrt(a),point:l,index:e,face:null,faceIndex:null,barycoord:null,object:o})}}var ja=class extends nn{constructor(e=[],t=Or,i,s,r,o,a,l,c,h){super(e,t,i,s,r,o,a,l,c,h),this.isCubeTexture=!0,this.flipY=!1}get images(){return this.image}set images(e){this.image=e}},tr=class extends nn{constructor(e,t,i,s,r,o,a,l,c){super(e,t,i,s,r,o,a,l,c),this.isCanvasTexture=!0,this.needsUpdate=!0}};var Is=class extends nn{constructor(e,t,i=Oi,s,r,o,a=Xt,l=Xt,c,h=As,d=1){if(h!==As&&h!==Fs)throw new Error("THREE.DepthTexture: format must be either THREE.DepthFormat or THREE.DepthStencilFormat");let u={width:e,height:t,depth:d};super(u,s,r,o,a,l,h,i,c),this.isDepthTexture=!0,this.flipY=!1,this.generateMipmaps=!1,this.compareFunction=null}copy(e){return super.copy(e),this.source=new Ro(Object.assign({},e.image)),this.compareFunction=e.compareFunction,this}toJSON(e){let t=super.toJSON(e);return t.compareFunction=this.compareFunction,t}},$a=class extends Is{constructor(e,t=Oi,i=Or,s,r,o=Xt,a=Xt,l,c=As){let h={width:e,height:e,depth:1},d=[h,h,h,h,h,h];super(e,e,t,i,s,r,o,a,l,c),this.image=d,this.isCubeDepthTexture=!0,this.isCubeTexture=!0}get images(){return this.image}set images(e){this.image=e}},Za=class extends nn{constructor(e=null){super(),this.sourceTexture=e,this.isExternalTexture=!0}copy(e){return super.copy(e),this.sourceTexture=e.sourceTexture,this}},Vn=class n extends Ke{constructor(e=1,t=1,i=1,s=1,r=1,o=1){super(),this.type="BoxGeometry",this.parameters={width:e,height:t,depth:i,widthSegments:s,heightSegments:r,depthSegments:o};let a=this;s=Math.floor(s),r=Math.floor(r),o=Math.floor(o);let l=[],c=[],h=[],d=[],u=0,f=0;p("z","y","x",-1,-1,i,t,e,o,r,0),p("z","y","x",1,-1,i,t,-e,o,r,1),p("x","z","y",1,1,e,i,t,s,o,2),p("x","z","y",1,-1,e,i,-t,s,o,3),p("x","y","z",1,-1,e,t,i,s,r,4),p("x","y","z",-1,-1,e,t,-i,s,r,5),this.setIndex(l),this.setAttribute("position",new gt(c,3)),this.setAttribute("normal",new gt(h,3)),this.setAttribute("uv",new gt(d,2));function p(_,m,g,x,b,M,A,T,v,E,N){let L=M/v,C=A/E,F=M/2,W=A/2,P=T/2,X=v+1,Y=E+1,z=0,se=0,G=new w;for(let K=0;K<Y;K++){let ne=K*C-W;for(let be=0;be<X;be++){let Ve=be*L-F;G[_]=Ve*x,G[m]=ne*b,G[g]=P,c.push(G.x,G.y,G.z),G[_]=0,G[m]=0,G[g]=T>0?1:-1,h.push(G.x,G.y,G.z),d.push(be/v),d.push(1-K/E),z+=1}}for(let K=0;K<E;K++)for(let ne=0;ne<v;ne++){let be=u+ne+X*K,Ve=u+ne+X*(K+1),J=u+(ne+1)+X*(K+1),fe=u+(ne+1)+X*K;l.push(be,Ve,fe),l.push(Ve,J,fe),se+=6}a.addGroup(f,se,N),f+=se,u+=z}}copy(e){return super.copy(e),this.parameters=Object.assign({},e.parameters),this}static fromJSON(e){return new n(e.width,e.height,e.depth,e.widthSegments,e.heightSegments,e.depthSegments)}};var Ka=class n extends Ke{constructor(e=1,t=32,i=0,s=Math.PI*2){super(),this.type="CircleGeometry",this.parameters={radius:e,segments:t,thetaStart:i,thetaLength:s},t=Math.max(3,t);let r=[],o=[],a=[],l=[],c=new w,h=new ye;o.push(0,0,0),a.push(0,0,1),l.push(.5,.5);for(let d=0,u=3;d<=t;d++,u+=3){let f=i+d/t*s;c.x=e*Math.cos(f),c.y=e*Math.sin(f),o.push(c.x,c.y,c.z),a.push(0,0,1),h.x=(o[u]/e+1)/2,h.y=(o[u+1]/e+1)/2,l.push(h.x,h.y)}for(let d=1;d<=t;d++)r.push(d,d+1,0);this.setIndex(r),this.setAttribute("position",new gt(o,3)),this.setAttribute("normal",new gt(a,3)),this.setAttribute("uv",new gt(l,2))}copy(e){return super.copy(e),this.parameters=Object.assign({},e.parameters),this}static fromJSON(e){return new n(e.radius,e.segments,e.thetaStart,e.thetaLength)}},nr=class n extends Ke{constructor(e=1,t=1,i=1,s=32,r=1,o=!1,a=0,l=Math.PI*2){super(),this.type="CylinderGeometry",this.parameters={radiusTop:e,radiusBottom:t,height:i,radialSegments:s,heightSegments:r,openEnded:o,thetaStart:a,thetaLength:l};let c=this;s=Math.floor(s),r=Math.floor(r);let h=[],d=[],u=[],f=[],p=0,_=[],m=i/2,g=0;x(),o===!1&&(e>0&&b(!0),t>0&&b(!1)),this.setIndex(h),this.setAttribute("position",new gt(d,3)),this.setAttribute("normal",new gt(u,3)),this.setAttribute("uv",new gt(f,2));function x(){let M=new w,A=new w,T=0,v=(t-e)/i;for(let E=0;E<=r;E++){let N=[],L=E/r,C=L*(t-e)+e;for(let F=0;F<=s;F++){let W=F/s,P=W*l+a,X=Math.sin(P),Y=Math.cos(P);A.x=C*X,A.y=-L*i+m,A.z=C*Y,d.push(A.x,A.y,A.z),M.set(X,v,Y).normalize(),u.push(M.x,M.y,M.z),f.push(W,1-L),N.push(p++)}_.push(N)}for(let E=0;E<s;E++)for(let N=0;N<r;N++){let L=_[N][E],C=_[N+1][E],F=_[N+1][E+1],W=_[N][E+1];(e>0||N!==0)&&(h.push(L,C,W),T+=3),(t>0||N!==r-1)&&(h.push(C,F,W),T+=3)}c.addGroup(g,T,0),g+=T}function b(M){let A=p,T=new ye,v=new w,E=0,N=M===!0?e:t,L=M===!0?1:-1;for(let F=1;F<=s;F++)d.push(0,m*L,0),u.push(0,L,0),f.push(.5,.5),p++;let C=p;for(let F=0;F<=s;F++){let P=F/s*l+a,X=Math.cos(P),Y=Math.sin(P);v.x=N*Y,v.y=m*L,v.z=N*X,d.push(v.x,v.y,v.z),u.push(0,L,0),T.x=X*.5+.5,T.y=Y*.5*L+.5,f.push(T.x,T.y),p++}for(let F=0;F<s;F++){let W=A+F,P=C+F;M===!0?h.push(P,P+1,W):h.push(P+1,P,W),E+=3}c.addGroup(g,E,M===!0?1:2),g+=E}}copy(e){return super.copy(e),this.parameters=Object.assign({},e.parameters),this}static fromJSON(e){return new n(e.radiusTop,e.radiusBottom,e.height,e.radialSegments,e.heightSegments,e.openEnded,e.thetaStart,e.thetaLength)}};var Ni=class n extends Ke{constructor(e=1,t=1,i=1,s=1){super(),this.type="PlaneGeometry",this.parameters={width:e,height:t,widthSegments:i,heightSegments:s};let r=e/2,o=t/2,a=Math.floor(i),l=Math.floor(s),c=a+1,h=l+1,d=e/a,u=t/l,f=[],p=[],_=[],m=[];for(let g=0;g<h;g++){let x=g*u-o;for(let b=0;b<c;b++){let M=b*d-r;p.push(M,-x,0),_.push(0,0,1),m.push(b/a),m.push(1-g/l)}}for(let g=0;g<l;g++)for(let x=0;x<a;x++){let b=x+c*g,M=x+c*(g+1),A=x+1+c*(g+1),T=x+1+c*g;f.push(b,M,T),f.push(M,A,T)}this.setIndex(f),this.setAttribute("position",new gt(p,3)),this.setAttribute("normal",new gt(_,3)),this.setAttribute("uv",new gt(m,2))}copy(e){return super.copy(e),this.parameters=Object.assign({},e.parameters),this}static fromJSON(e){return new n(e.width,e.height,e.widthSegments,e.heightSegments)}},Ja=class n extends Ke{constructor(e=.5,t=1,i=32,s=1,r=0,o=Math.PI*2){super(),this.type="RingGeometry",this.parameters={innerRadius:e,outerRadius:t,thetaSegments:i,phiSegments:s,thetaStart:r,thetaLength:o},i=Math.max(3,i),s=Math.max(1,s);let a=[],l=[],c=[],h=[],d=e,u=(t-e)/s,f=new w,p=new ye;for(let _=0;_<=s;_++){for(let m=0;m<=i;m++){let g=r+m/i*o;f.x=d*Math.cos(g),f.y=d*Math.sin(g),l.push(f.x,f.y,f.z),c.push(0,0,1),p.x=(f.x/t+1)/2,p.y=(f.y/t+1)/2,h.push(p.x,p.y)}d+=u}for(let _=0;_<s;_++){let m=_*(i+1);for(let g=0;g<i;g++){let x=g+m,b=x,M=x+i+1,A=x+i+2,T=x+1;a.push(b,M,T),a.push(M,A,T)}}this.setIndex(a),this.setAttribute("position",new gt(l,3)),this.setAttribute("normal",new gt(c,3)),this.setAttribute("uv",new gt(h,2))}copy(e){return super.copy(e),this.parameters=Object.assign({},e.parameters),this}static fromJSON(e){return new n(e.innerRadius,e.outerRadius,e.thetaSegments,e.phiSegments,e.thetaStart,e.thetaLength)}};var Zi=class n extends Ke{constructor(e=1,t=32,i=16,s=0,r=Math.PI*2,o=0,a=Math.PI){super(),this.type="SphereGeometry",this.parameters={radius:e,widthSegments:t,heightSegments:i,phiStart:s,phiLength:r,thetaStart:o,thetaLength:a},t=Math.max(3,Math.floor(t)),i=Math.max(2,Math.floor(i));let l=Math.min(o+a,Math.PI),c=0,h=[],d=new w,u=new w,f=[],p=[],_=[],m=[];for(let g=0;g<=i;g++){let x=[],b=g/i,M=o+b*a,A=e*Math.cos(M),T=Math.sqrt(e*e-A*A),v=0;g===0&&o===0?v=.5/t:g===i&&l===Math.PI&&(v=-.5/t);for(let E=0;E<=t;E++){let N=E/t,L=s+N*r;d.x=-T*Math.cos(L),d.y=A,d.z=T*Math.sin(L),p.push(d.x,d.y,d.z),u.copy(d).normalize(),_.push(u.x,u.y,u.z),m.push(N+v,1-b),x.push(c++)}h.push(x)}for(let g=0;g<i;g++)for(let x=0;x<t;x++){let b=h[g][x+1],M=h[g][x],A=h[g+1][x],T=h[g+1][x+1];(g!==0||o>0)&&f.push(b,M,T),(g!==i-1||l<Math.PI)&&f.push(M,A,T)}this.setIndex(f),this.setAttribute("position",new gt(p,3)),this.setAttribute("normal",new gt(_,3)),this.setAttribute("uv",new gt(m,2))}copy(e){return super.copy(e),this.parameters=Object.assign({},e.parameters),this}static fromJSON(e){return new n(e.radius,e.widthSegments,e.heightSegments,e.phiStart,e.phiLength,e.thetaStart,e.thetaLength)}};function kr(n){let e={};for(let t in n){e[t]={};for(let i in n[t]){let s=n[t][i];if(F0(s))s.isRenderTargetTexture?(Oe("UniformsUtils: Textures of render targets cannot be cloned via cloneUniforms() or mergeUniforms()."),e[t][i]=null):e[t][i]=s.clone();else if(Array.isArray(s))if(F0(s[0])){let r=[];for(let o=0,a=s.length;o<a;o++)r[o]=s[o].clone();e[t][i]=r}else e[t][i]=s.slice();else e[t][i]=s}}return e}function Cn(n){let e={};for(let t=0;t<n.length;t++){let i=kr(n[t]);for(let s in i)e[s]=i[s]}return e}function F0(n){return n&&(n.isColor||n.isMatrix3||n.isMatrix4||n.isVector2||n.isVector3||n.isVector4||n.isTexture||n.isQuaternion)}function EM(n){let e=[];for(let t=0;t<n.length;t++)e.push(n[t].clone());return e}function wf(n){let e=n.getRenderTarget();return e===null?n.outputColorSpace:e.isXRRenderTarget===!0?e.texture.colorSpace:tt.workingColorSpace}var jh={clone:kr,merge:Cn},SM=`void main() {
	gl_Position = projectionMatrix * modelViewMatrix * vec4( position, 1.0 );
}`,bM=`void main() {
	gl_FragColor = vec4( 1.0, 0.0, 0.0, 1.0 );
}`,gi=class extends yn{constructor(e){super(),this.isShaderMaterial=!0,this.type="ShaderMaterial",this.defines={},this.uniforms={},this.uniformsGroups=[],this.vertexShader=SM,this.fragmentShader=bM,this.linewidth=1,this.wireframe=!1,this.wireframeLinewidth=1,this.fog=!1,this.lights=!1,this.clipping=!1,this.forceSinglePass=!0,this.extensions={clipCullDistance:!1,multiDraw:!1},this.defaultAttributeValues={color:[1,1,1],uv:[0,0],uv1:[0,0]},this.index0AttributeName=void 0,this.uniformsNeedUpdate=!1,this.glslVersion=null,e!==void 0&&this.setValues(e)}copy(e){return super.copy(e),this.fragmentShader=e.fragmentShader,this.vertexShader=e.vertexShader,this.uniforms=kr(e.uniforms),this.uniformsGroups=EM(e.uniformsGroups),this.defines=Object.assign({},e.defines),this.wireframe=e.wireframe,this.wireframeLinewidth=e.wireframeLinewidth,this.fog=e.fog,this.lights=e.lights,this.clipping=e.clipping,this.extensions=Object.assign({},e.extensions),this.glslVersion=e.glslVersion,this.defaultAttributeValues=Object.assign({},e.defaultAttributeValues),this.index0AttributeName=e.index0AttributeName,this.uniformsNeedUpdate=e.uniformsNeedUpdate,this}toJSON(e){let t=super.toJSON(e);t.glslVersion=this.glslVersion,t.uniforms={};for(let s in this.uniforms){let o=this.uniforms[s].value;o&&o.isTexture?t.uniforms[s]={type:"t",value:o.toJSON(e).uuid}:o&&o.isColor?t.uniforms[s]={type:"c",value:o.getHex()}:o&&o.isVector2?t.uniforms[s]={type:"v2",value:o.toArray()}:o&&o.isVector3?t.uniforms[s]={type:"v3",value:o.toArray()}:o&&o.isVector4?t.uniforms[s]={type:"v4",value:o.toArray()}:o&&o.isMatrix3?t.uniforms[s]={type:"m3",value:o.toArray()}:o&&o.isMatrix4?t.uniforms[s]={type:"m4",value:o.toArray()}:t.uniforms[s]={value:o}}Object.keys(this.defines).length>0&&(t.defines=this.defines),t.vertexShader=this.vertexShader,t.fragmentShader=this.fragmentShader,t.lights=this.lights,t.clipping=this.clipping;let i={};for(let s in this.extensions)this.extensions[s]===!0&&(i[s]=!0);return Object.keys(i).length>0&&(t.extensions=i),t}fromJSON(e,t){if(super.fromJSON(e,t),e.uniforms!==void 0)for(let i in e.uniforms){let s=e.uniforms[i];switch(this.uniforms[i]={},s.type){case"t":this.uniforms[i].value=t[s.value]||null;break;case"c":this.uniforms[i].value=new _e().setHex(s.value);break;case"v2":this.uniforms[i].value=new ye().fromArray(s.value);break;case"v3":this.uniforms[i].value=new w().fromArray(s.value);break;case"v4":this.uniforms[i].value=new Et().fromArray(s.value);break;case"m3":this.uniforms[i].value=new Fe().fromArray(s.value);break;case"m4":this.uniforms[i].value=new Re().fromArray(s.value);break;default:this.uniforms[i].value=s.value}}if(e.defines!==void 0&&(this.defines=e.defines),e.vertexShader!==void 0&&(this.vertexShader=e.vertexShader),e.fragmentShader!==void 0&&(this.fragmentShader=e.fragmentShader),e.glslVersion!==void 0&&(this.glslVersion=e.glslVersion),e.extensions!==void 0)for(let i in e.extensions)this.extensions[i]=e.extensions[i];return e.lights!==void 0&&(this.lights=e.lights),e.clipping!==void 0&&(this.clipping=e.clipping),this}},jc=class extends gi{constructor(e){super(e),this.isRawShaderMaterial=!0,this.type="RawShaderMaterial"}},sn=class extends yn{constructor(e){super(),this.isMeshStandardMaterial=!0,this.type="MeshStandardMaterial",this.defines={STANDARD:""},this.color=new _e(16777215),this.roughness=1,this.metalness=0,this.map=null,this.lightMap=null,this.lightMapIntensity=1,this.aoMap=null,this.aoMapIntensity=1,this.emissive=new _e(0),this.emissiveIntensity=1,this.emissiveMap=null,this.bumpMap=null,this.bumpScale=1,this.normalMap=null,this.normalMapType=Wo,this.normalScale=new ye(1,1),this.displacementMap=null,this.displacementScale=1,this.displacementBias=0,this.roughnessMap=null,this.metalnessMap=null,this.alphaMap=null,this.envMap=null,this.envMapRotation=new Ut,this.envMapIntensity=1,this.wireframe=!1,this.wireframeLinewidth=1,this.wireframeLinecap="round",this.wireframeLinejoin="round",this.flatShading=!1,this.fog=!0,this.setValues(e)}copy(e){return super.copy(e),this.defines={STANDARD:""},this.color.copy(e.color),this.roughness=e.roughness,this.metalness=e.metalness,this.map=e.map,this.lightMap=e.lightMap,this.lightMapIntensity=e.lightMapIntensity,this.aoMap=e.aoMap,this.aoMapIntensity=e.aoMapIntensity,this.emissive.copy(e.emissive),this.emissiveMap=e.emissiveMap,this.emissiveIntensity=e.emissiveIntensity,this.bumpMap=e.bumpMap,this.bumpScale=e.bumpScale,this.normalMap=e.normalMap,this.normalMapType=e.normalMapType,this.normalScale.copy(e.normalScale),this.displacementMap=e.displacementMap,this.displacementScale=e.displacementScale,this.displacementBias=e.displacementBias,this.roughnessMap=e.roughnessMap,this.metalnessMap=e.metalnessMap,this.alphaMap=e.alphaMap,this.envMap=e.envMap,this.envMapRotation.copy(e.envMapRotation),this.envMapIntensity=e.envMapIntensity,this.wireframe=e.wireframe,this.wireframeLinewidth=e.wireframeLinewidth,this.wireframeLinecap=e.wireframeLinecap,this.wireframeLinejoin=e.wireframeLinejoin,this.flatShading=e.flatShading,this.fog=e.fog,this}},zn=class extends sn{constructor(e){super(),this.isMeshPhysicalMaterial=!0,this.defines={STANDARD:"",PHYSICAL:""},this.type="MeshPhysicalMaterial",this.anisotropyRotation=0,this.anisotropyMap=null,this.clearcoatMap=null,this.clearcoatRoughness=0,this.clearcoatRoughnessMap=null,this.clearcoatNormalScale=new ye(1,1),this.clearcoatNormalMap=null,this.diffuseRoughnessMap=null,this.ior=1.5,Object.defineProperty(this,"reflectivity",{get:function(){return nt(2.5*(this.ior-1)/(this.ior+1),0,1)},set:function(t){this.ior=(1+.4*t)/(1-.4*t)}}),this.iridescenceMap=null,this.iridescenceIOR=1.3,this.iridescenceThicknessMinimum=100,this.iridescenceThicknessMaximum=400,this.iridescenceThicknessMap=null,this.sheenColor=new _e(0),this.sheenColorMap=null,this.sheenRoughness=1,this.sheenRoughnessMap=null,this.transmissionMap=null,this.thickness=0,this.thicknessMap=null,this.attenuationDistance=1/0,this.attenuationColor=new _e(1,1,1),this.specularIntensity=1,this.specularIntensityMap=null,this.specularColor=new _e(1,1,1),this.specularColorMap=null,this._anisotropy=0,this._clearcoat=0,this._diffuseRoughness=0,this._dispersion=0,this._iridescence=0,this._retroreflectivity=0,this._sheen=0,this._transmission=0,this.setValues(e)}get anisotropy(){return this._anisotropy}set anisotropy(e){this._anisotropy>0!=e>0&&this.version++,this._anisotropy=e}get clearcoat(){return this._clearcoat}set clearcoat(e){this._clearcoat>0!=e>0&&this.version++,this._clearcoat=e}get diffuseRoughness(){return this._diffuseRoughness}set diffuseRoughness(e){this._diffuseRoughness>0!=e>0&&this.version++,this._diffuseRoughness=e}get iridescence(){return this._iridescence}set iridescence(e){this._iridescence>0!=e>0&&this.version++,this._iridescence=e}get dispersion(){return this._dispersion}set dispersion(e){this._dispersion>0!=e>0&&this.version++,this._dispersion=e}get retroreflectivity(){return this._retroreflectivity}set retroreflectivity(e){this._retroreflectivity>0!=e>0&&this.version++,this._retroreflectivity=e}get sheen(){return this._sheen}set sheen(e){this._sheen>0!=e>0&&this.version++,this._sheen=e}get transmission(){return this._transmission}set transmission(e){this._transmission>0!=e>0&&this.version++,this._transmission=e}get iridescenceThicknessRange(){return Tr('MeshPhysicalMaterial: The "iridescenceThicknessRange" property has been replaced by "iridescenceThicknessMinimum" and "iridescenceThicknessMaximum".'),[this.iridescenceThicknessMinimum,this.iridescenceThicknessMaximum]}set iridescenceThicknessRange(e){Tr('MeshPhysicalMaterial: The "iridescenceThicknessRange" property has been replaced by "iridescenceThicknessMinimum" and "iridescenceThicknessMaximum".'),this.iridescenceThicknessMinimum=e[0],this.iridescenceThicknessMaximum=e[1]}copy(e){return super.copy(e),this.defines={STANDARD:"",PHYSICAL:""},this.anisotropy=e.anisotropy,this.anisotropyRotation=e.anisotropyRotation,this.anisotropyMap=e.anisotropyMap,this.clearcoat=e.clearcoat,this.clearcoatMap=e.clearcoatMap,this.clearcoatRoughness=e.clearcoatRoughness,this.clearcoatRoughnessMap=e.clearcoatRoughnessMap,this.clearcoatNormalMap=e.clearcoatNormalMap,this.clearcoatNormalScale.copy(e.clearcoatNormalScale),this.diffuseRoughness=e.diffuseRoughness,this.diffuseRoughnessMap=e.diffuseRoughnessMap,this.dispersion=e.dispersion,this.ior=e.ior,this.iridescence=e.iridescence,this.iridescenceMap=e.iridescenceMap,this.iridescenceIOR=e.iridescenceIOR,this.iridescenceThicknessMinimum=e.iridescenceThicknessMinimum,this.iridescenceThicknessMaximum=e.iridescenceThicknessMaximum,this.iridescenceThicknessMap=e.iridescenceThicknessMap,this.retroreflectivity=e.retroreflectivity,this.sheen=e.sheen,this.sheenColor.copy(e.sheenColor),this.sheenColorMap=e.sheenColorMap,this.sheenRoughness=e.sheenRoughness,this.sheenRoughnessMap=e.sheenRoughnessMap,this.transmission=e.transmission,this.transmissionMap=e.transmissionMap,this.thickness=e.thickness,this.thicknessMap=e.thicknessMap,this.attenuationDistance=e.attenuationDistance,this.attenuationColor.copy(e.attenuationColor),this.specularIntensity=e.specularIntensity,this.specularIntensityMap=e.specularIntensityMap,this.specularColor.copy(e.specularColor),this.specularColorMap=e.specularColorMap,this}};var $c=class extends yn{constructor(e){super(),this.isMeshDepthMaterial=!0,this.type="MeshDepthMaterial",this.depthPacking=Eg,this.map=null,this.alphaMap=null,this.displacementMap=null,this.displacementScale=1,this.displacementBias=0,this.wireframe=!1,this.wireframeLinewidth=1,this.setValues(e)}copy(e){return super.copy(e),this.depthPacking=e.depthPacking,this.map=e.map,this.alphaMap=e.alphaMap,this.displacementMap=e.displacementMap,this.displacementScale=e.displacementScale,this.displacementBias=e.displacementBias,this.wireframe=e.wireframe,this.wireframeLinewidth=e.wireframeLinewidth,this}},Zc=class extends yn{constructor(e){super(),this.isMeshDistanceMaterial=!0,this.type="MeshDistanceMaterial",this.map=null,this.alphaMap=null,this.displacementMap=null,this.displacementScale=1,this.displacementBias=0,this.setValues(e)}copy(e){return super.copy(e),this.map=e.map,this.alphaMap=e.alphaMap,this.displacementMap=e.displacementMap,this.displacementScale=e.displacementScale,this.displacementBias=e.displacementBias,this}};function Ks(n,e){return!n||n.constructor===e?n:typeof e.BYTES_PER_ELEMENT=="number"?new e(n):Array.prototype.slice.call(n)}function Da(n){return n!==void 0&&n.inTangents!==void 0&&n.outTangents!==void 0}function TM(n){function e(s,r){return n[s]-n[r]}let t=n.length,i=new Array(t);for(let s=0;s!==t;++s)i[s]=s;return i.sort(e),i}function B0(n,e,t){let i=n.length,s=new n.constructor(i);for(let r=0,o=0;o!==i;++r){let a=t[r]*e;for(let l=0;l!==e;++l)s[o++]=n[a+l]}return s}function wM(n,e,t,i){let s=1,r=n[0];for(;r!==void 0&&r[i]===void 0;)r=n[s++];if(r===void 0)return;let o=r[i];if(o!==void 0)if(Array.isArray(o))do o=r[i],o!==void 0&&(e.push(r.time),t.push(...o)),r=n[s++];while(r!==void 0);else if(o.toArray!==void 0)do o=r[i],o!==void 0&&(e.push(r.time),o.toArray(t,t.length)),r=n[s++];while(r!==void 0);else do o=r[i],o!==void 0&&(e.push(r.time),t.push(o)),r=n[s++];while(r!==void 0)}var Ki=class{constructor(e,t,i,s){this.parameterPositions=e,this._cachedIndex=0,this.resultBuffer=s!==void 0?s:new t.constructor(i),this.sampleValues=t,this.valueSize=i,this.settings=null,this.DefaultSettings_={}}evaluate(e){let t=this.parameterPositions,i=this._cachedIndex,s=t[i],r=t[i-1];e:{t:{let o;n:{i:if(!(e<s)){for(let a=i+2;;){if(s===void 0){if(e<r)break i;return i=t.length,this._cachedIndex=i,this.copySampleValue_(i-1)}if(i===a)break;if(r=s,s=t[++i],e<s)break t}o=t.length;break n}if(!(e>=r)){let a=t[1];e<a&&(i=2,r=a);for(let l=i-2;;){if(r===void 0)return this._cachedIndex=0,this.copySampleValue_(0);if(i===l)break;if(s=r,r=t[--i-1],e>=r)break t}o=i,i=0;break n}break e}for(;i<o;){let a=i+o>>>1;e<t[a]?o=a:i=a+1}if(s=t[i],r=t[i-1],r===void 0)return this._cachedIndex=0,this.copySampleValue_(0);if(s===void 0)return i=t.length,this._cachedIndex=i,this.copySampleValue_(i-1)}this._cachedIndex=i,this.intervalChanged_(i,r,s)}return this.interpolate_(i,r,e,s)}getSettings_(){return this.settings||this.DefaultSettings_}copySampleValue_(e){let t=this.resultBuffer,i=this.sampleValues,s=this.valueSize,r=e*s;for(let o=0;o!==s;++o)t[o]=i[r+o];return t}interpolate_(){throw new Error("THREE.Interpolant: Call to abstract method.")}intervalChanged_(){}},Kc=class extends Ki{constructor(e,t,i,s){super(e,t,i,s),this._weightPrev=-0,this._offsetPrev=-0,this._weightNext=-0,this._offsetNext=-0,this.DefaultSettings_={endingStart:Sr,endingEnd:Sr}}intervalChanged_(e,t,i){let s=this.parameterPositions,r=e-2,o=e+1,a=s[r],l=s[o];if(a===void 0)switch(this.getSettings_().endingStart){case br:r=e,a=2*t-i;break;case Ba:r=s.length-2,a=t+s[r]-s[r+1];break;default:r=e,a=i}if(l===void 0)switch(this.getSettings_().endingEnd){case br:o=e,l=2*i-t;break;case Ba:o=1,l=i+s[1]-s[0];break;default:o=e-1,l=t}let c=(i-t)*.5,h=this.valueSize;this._weightPrev=c/(t-a),this._weightNext=c/(l-i),this._offsetPrev=r*h,this._offsetNext=o*h}interpolate_(e,t,i,s){let r=this.resultBuffer,o=this.sampleValues,a=this.valueSize,l=e*a,c=l-a,h=this._offsetPrev,d=this._offsetNext,u=this._weightPrev,f=this._weightNext,p=(i-t)/(s-t),_=p*p,m=_*p,g=-u*m+2*u*_-u*p,x=(1+u)*m+(-1.5-2*u)*_+(-.5+u)*p+1,b=(-1-f)*m+(1.5+f)*_+.5*p,M=f*m-f*_;for(let A=0;A!==a;++A)r[A]=g*o[h+A]+x*o[c+A]+b*o[l+A]+M*o[d+A];return r}},Qa=class extends Ki{constructor(e,t,i,s){super(e,t,i,s)}interpolate_(e,t,i,s){let r=this.resultBuffer,o=this.sampleValues,a=this.valueSize,l=e*a,c=l-a,h=(i-t)/(s-t),d=1-h;for(let u=0;u!==a;++u)r[u]=o[c+u]*d+o[l+u]*h;return r}},Jc=class extends Ki{constructor(e,t,i,s){super(e,t,i,s)}interpolate_(e){return this.copySampleValue_(e-1)}},Qc=class extends Ki{interpolate_(e,t,i,s){let r=this.resultBuffer,o=this.sampleValues,a=this.valueSize,l=e*a,c=l-a,h=this.inTangents,d=this.outTangents;if(!h||!d){let p=(i-t)/(s-t),_=1-p;for(let m=0;m!==a;++m)r[m]=o[c+m]*_+o[l+m]*p;return r}let u=a*2,f=e-1;for(let p=0;p!==a;++p){let _=o[c+p],m=o[l+p],g=f*u+p*2,x=d[g],b=d[g+1],M=e*u+p*2,A=h[M],T=h[M+1],v=RM(i,t,x,A,s);r[p]=Og(v,_,b,T,m)}return r}};function Og(n,e,t,i,s){let r=1-n;return r*r*r*e+3*r*r*n*t+3*r*n*n*i+n*n*n*s}function AM(n,e,t,i,s){let r=1-n;return 3*r*r*(t-e)+6*r*n*(i-t)+3*n*n*(s-i)}function RM(n,e,t,i,s){let r=(n-e)/(s-e);for(let o=0;o<8;o++){let a=Og(r,e,t,i,s)-n;if(Math.abs(a)<1e-10)break;let l=AM(r,e,t,i,s);if(Math.abs(l)<1e-10)break;r=Math.max(0,Math.min(1,r-a/l))}return r}var $n=class{constructor(e,t,i,s){if(e===void 0)throw new Error("THREE.KeyframeTrack: track name is undefined");if(t===void 0||t.length===0)throw new Error("THREE.KeyframeTrack: no keyframes in track named "+e);this.name=e,this.times=Ks(t,this.TimeBufferType),this.values=Ks(i,this.ValueBufferType),this.setInterpolation(s||this.DefaultInterpolation)}static toJSON(e){let t=e.constructor,i;if(t.toJSON!==this.toJSON)i=t.toJSON(e);else{i={name:e.name,times:Ks(e.times,Array),values:Ks(e.values,Array)};let s=e.getInterpolation();s!==e.DefaultInterpolation&&(i.interpolation=s),Da(e.settings)&&(i.settings={inTangents:Ks(e.settings.inTangents,Array),outTangents:Ks(e.settings.outTangents,Array)})}return i.type=e.ValueTypeName,i}InterpolantFactoryMethodDiscrete(e){return new Jc(this.times,this.values,this.getValueSize(),e)}InterpolantFactoryMethodLinear(e){return new Qa(this.times,this.values,this.getValueSize(),e)}InterpolantFactoryMethodSmooth(e){return new Kc(this.times,this.values,this.getValueSize(),e)}InterpolantFactoryMethodBezier(e){let t=new Qc(this.times,this.values,this.getValueSize(),e);return this.settings&&(t.inTangents=this.settings.inTangents,t.outTangents=this.settings.outTangents),t}setInterpolation(e){let t;switch(e){case wr:t=this.InterpolantFactoryMethodDiscrete;break;case Ar:t=this.InterpolantFactoryMethodLinear;break;case Nc:t=this.InterpolantFactoryMethodSmooth;break;case kd:t=this.InterpolantFactoryMethodBezier;break}if(t===void 0){let i="unsupported interpolation for "+this.ValueTypeName+" keyframe track named "+this.name;if(this.createInterpolant===void 0)if(e!==this.DefaultInterpolation)this.setInterpolation(this.DefaultInterpolation);else throw new Error(i);return Oe("KeyframeTrack:",i),this}return this.createInterpolant=t,this}getInterpolation(){switch(this.createInterpolant){case this.InterpolantFactoryMethodDiscrete:return wr;case this.InterpolantFactoryMethodLinear:return Ar;case this.InterpolantFactoryMethodSmooth:return Nc;case this.InterpolantFactoryMethodBezier:return kd}}getValueSize(){return this.values.length/this.times.length}shift(e){if(e!==0){let t=this.times;for(let i=0,s=t.length;i!==s;++i)t[i]+=e;Da(this.settings)&&(k0(this.settings.inTangents,e),k0(this.settings.outTangents,e))}return this}scale(e){if(e!==1){let t=this.times;for(let i=0,s=t.length;i!==s;++i)t[i]*=e;Da(this.settings)&&(H0(this.settings.inTangents,e),H0(this.settings.outTangents,e))}return this}trim(e,t){let i=this.times,s=i.length,r=0,o=s-1;for(;r!==s&&i[r]<e;)++r;for(;o!==-1&&i[o]>t;)--o;if(++o,r!==0||o!==s){r>=o&&(o=Math.max(o,1),r=o-1);let a=this.getValueSize();this.times=i.slice(r,o),this.values=this.values.slice(r*a,o*a)}return this}validate(){let e=!0,t=this.getValueSize();t-Math.floor(t)!==0&&(We("KeyframeTrack: Invalid value size in track.",this),e=!1);let i=this.times,s=this.values,r=i.length;r===0&&(We("KeyframeTrack: Track is empty.",this),e=!1);let o=null;for(let a=0;a!==r;a++){let l=i[a];if(typeof l=="number"&&isNaN(l)){We("KeyframeTrack: Time is not a valid number.",this,a,l),e=!1;break}if(o!==null&&o>l){We("KeyframeTrack: Out of order keys.",this,a,l,o),e=!1;break}o=l}if(s!==void 0&&ky(s))for(let a=0,l=s.length;a!==l;++a){let c=s[a];if(isNaN(c)){We("KeyframeTrack: Value is not a valid number.",this,a,c),e=!1;break}}return e}optimize(){let e=this.times.slice(),t=this.values.slice(),i=this.getValueSize(),s=this.getInterpolation()===Nc,r=e.length-1,o=1;for(let a=1;a<r;++a){let l=!1,c=e[a],h=e[a+1];if(c!==h&&(a!==1||c!==e[0]))if(s)l=!0;else{let d=a*i,u=d-i,f=d+i;for(let p=0;p!==i;++p){let _=t[d+p];if(_!==t[u+p]||_!==t[f+p]){l=!0;break}}}if(l){if(a!==o){e[o]=e[a];let d=a*i,u=o*i;for(let f=0;f!==i;++f)t[u+f]=t[d+f]}++o}}if(r>0){e[o]=e[r];for(let a=r*i,l=o*i,c=0;c!==i;++c)t[l+c]=t[a+c];++o}return o!==e.length?(this.times=e.slice(0,o),this.values=t.slice(0,o*i)):(this.times=e,this.values=t),this}clone(){let e=this.times.slice(),t=this.values.slice(),i=this.constructor,s=new i(this.name,e,t);return s.createInterpolant=this.createInterpolant,Da(this.settings)&&(s.settings={inTangents:this.settings.inTangents.slice(),outTangents:this.settings.outTangents.slice()}),s}};function k0(n,e){for(let t=0,i=n.length;t!==i;t+=2)n[t]+=e}function H0(n,e){for(let t=0,i=n.length;t!==i;t+=2)n[t]*=e}$n.prototype.ValueTypeName="";$n.prototype.TimeBufferType=Float32Array;$n.prototype.ValueBufferType=Float32Array;$n.prototype.DefaultInterpolation=Ar;var Ps=class extends $n{constructor(e,t,i){super(e,t,i)}};Ps.prototype.ValueTypeName="bool";Ps.prototype.ValueBufferType=Array;Ps.prototype.DefaultInterpolation=wr;Ps.prototype.InterpolantFactoryMethodLinear=void 0;Ps.prototype.InterpolantFactoryMethodSmooth=void 0;var el=class extends $n{constructor(e,t,i,s){super(e,t,i,s)}};el.prototype.ValueTypeName="color";var Ui=class extends $n{constructor(e,t,i,s){super(e,t,i,s)}};Ui.prototype.ValueTypeName="number";var eh=class extends Ki{constructor(e,t,i,s){super(e,t,i,s)}interpolate_(e,t,i,s){let r=this.resultBuffer,o=this.sampleValues,a=this.valueSize,l=(i-t)/(s-t),c=e*a;for(let h=c+a;c!==h;c+=4)ie.slerpFlat(r,0,o,c-a,o,c,l);return r}},Di=class extends $n{constructor(e,t,i,s){super(e,t,i,s)}InterpolantFactoryMethodLinear(e){return new eh(this.times,this.values,this.getValueSize(),e)}};Di.prototype.ValueTypeName="quaternion";Di.prototype.InterpolantFactoryMethodSmooth=void 0;var Ns=class extends $n{constructor(e,t,i){super(e,t,i)}};Ns.prototype.ValueTypeName="string";Ns.prototype.ValueBufferType=Array;Ns.prototype.DefaultInterpolation=wr;Ns.prototype.InterpolantFactoryMethodLinear=void 0;Ns.prototype.InterpolantFactoryMethodSmooth=void 0;var ir=class extends $n{constructor(e,t,i,s){super(e,t,i,s)}};ir.prototype.ValueTypeName="vector";var Us=class{constructor(e="",t=-1,i=[],s=qh){this.name=e,this.tracks=i,this.duration=t,this.blendMode=s,this.uuid=ns(),this.userData={},this.duration<0&&this.resetDuration()}static parse(e){let t=[],i=e.tracks,s=1/(e.fps||1);for(let o=0,a=i.length;o!==a;++o)t.push(CM(i[o]).scale(s));let r=new this(e.name,e.duration,t,e.blendMode);return r.uuid=e.uuid,r.userData=JSON.parse(e.userData||"{}"),r}static toJSON(e){let t=[],i=e.tracks,s={name:e.name,duration:e.duration,tracks:t,uuid:e.uuid,blendMode:e.blendMode,userData:JSON.stringify(e.userData)};for(let r=0,o=i.length;r!==o;++r)t.push($n.toJSON(i[r]));return s}static CreateFromMorphTargetSequence(e,t,i,s){let r=t.length,o=[];for(let a=0;a<r;a++){let l=[],c=[];l.push((a+r-1)%r,a,(a+1)%r),c.push(0,1,0);let h=TM(l);l=B0(l,1,h),c=B0(c,1,h),!s&&l[0]===0&&(l.push(r),c.push(c[0])),o.push(new Ui(".morphTargetInfluences["+t[a].name+"]",l,c).scale(1/i))}return new this(e,-1,o)}static findByName(e,t){let i=e;if(!Array.isArray(e)){let s=e;i=s.geometry&&s.geometry.animations||s.animations}for(let s=0;s<i.length;s++)if(i[s].name===t)return i[s];return null}static CreateClipsFromMorphTargetSequences(e,t,i){let s={},r=/^([\w-]*?)([\d]+)$/;for(let a=0,l=e.length;a<l;a++){let c=e[a],h=c.name.match(r);if(h&&h.length>1){let d=h[1],u=s[d];u||(s[d]=u=[]),u.push(c)}}let o=[];for(let a in s)o.push(this.CreateFromMorphTargetSequence(a,s[a],t,i));return o}resetDuration(){let e=this.tracks,t=0;for(let i=0,s=e.length;i!==s;++i){let r=this.tracks[i];t=Math.max(t,r.times[r.times.length-1])}return this.duration=t,this}trim(){for(let e=0;e<this.tracks.length;e++)this.tracks[e].trim(0,this.duration);return this}validate(){let e=!0;for(let t=0;t<this.tracks.length;t++)e=e&&this.tracks[t].validate();return e}optimize(){for(let e=0;e<this.tracks.length;e++)this.tracks[e].optimize();return this}clone(){let e=[];for(let i=0;i<this.tracks.length;i++)e.push(this.tracks[i].clone());let t=new this.constructor(this.name,this.duration,e,this.blendMode);return t.userData=JSON.parse(JSON.stringify(this.userData)),t}toJSON(){return this.constructor.toJSON(this)}};function LM(n){switch(n.toLowerCase()){case"scalar":case"double":case"float":case"number":case"integer":return Ui;case"vector":case"vector2":case"vector3":case"vector4":return ir;case"color":return el;case"quaternion":return Di;case"bool":case"boolean":return Ps;case"string":return Ns}throw new Error("THREE.KeyframeTrack: Unsupported typeName: "+n)}function CM(n){if(n.type===void 0)throw new Error("THREE.KeyframeTrack: track type undefined, can not parse");let e=LM(n.type);if(n.times===void 0){let i=[],s=[];wM(n.keys,i,s,"value"),n.times=i,n.values=s}let t;return e.parse!==void 0?t=e.parse(n):t=new e(n.name,n.times,n.values,n.interpolation),Da(n.settings)&&(t.settings={inTangents:Ks(n.settings.inTangents,Float32Array),outTangents:Ks(n.settings.outTangents,Float32Array)}),t}var Yi={enabled:!1,files:{},add:function(n,e){this.enabled!==!1&&(V0(n)||(this.files[n]=e))},get:function(n){if(this.enabled!==!1&&!V0(n))return this.files[n]},remove:function(n){delete this.files[n]},clear:function(){this.files={}}};function V0(n){try{let e=n.slice(n.indexOf(":")+1);return new URL(e).protocol==="blob:"}catch{return!1}}var th=class{constructor(e,t,i){let s=this,r=!1,o=0,a=0,l,c=[];this.onStart=void 0,this.onLoad=e,this.onProgress=t,this.onError=i,this._abortController=null,this.itemStart=function(h){a++,r===!1&&s.onStart!==void 0&&s.onStart(h,o,a),r=!0},this.itemEnd=function(h){o++,s.onProgress!==void 0&&s.onProgress(h,o,a),o===a&&(r=!1,s.onLoad!==void 0&&s.onLoad())},this.itemError=function(h){s.onError!==void 0&&s.onError(h)},this.resolveURL=function(h){return h=h.normalize("NFC"),l?l(h):h},this.setURLModifier=function(h){return l=h,this},this.addHandler=function(h,d){return c.push(h,d),this},this.removeHandler=function(h){let d=c.indexOf(h);return d!==-1&&c.splice(d,2),this},this.getHandler=function(h){for(let d=0,u=c.length;d<u;d+=2){let f=c[d],p=c[d+1];if(f.global&&(f.lastIndex=0),f.test(h))return p}return null},this.abort=function(){return this.abortController.abort(),this._abortController=null,this}}get abortController(){return this._abortController||(this._abortController=new AbortController),this._abortController}},Fg=new th,Ji=class{constructor(e){this.manager=e!==void 0?e:Fg,this.crossOrigin="anonymous",this.withCredentials=!1,this.path="",this.resourcePath="",this.requestHeader={},this.priority="auto",this.cache="default",typeof __THREE_DEVTOOLS__<"u"&&__THREE_DEVTOOLS__.dispatchEvent(new CustomEvent("observe",{detail:this}))}load(){}loadAsync(e,t){let i=this;return new Promise(function(s,r){i.load(e,s,t,r)})}parse(){}setCrossOrigin(e){return this.crossOrigin=e,this}setWithCredentials(e){return this.withCredentials=e,this}setPath(e){return this.path=e,this}setResourcePath(e){return this.resourcePath=e,this}setRequestHeader(e){return this.requestHeader=e,this}setPriority(e){return this.priority=e,this}setCache(e){return this.cache=e,this}abort(){return this}};Ji.DEFAULT_MATERIAL_NAME="__DEFAULT";var bs={},Vd=class extends Error{constructor(e,t){super(e),this.response=t}},No=class extends Ji{constructor(e){super(e),this.mimeType="",this.responseType="",this._abortController=new AbortController}load(e,t,i,s){e===void 0&&(e=""),this.path!==void 0&&(e=this.path+e),e=this.manager.resolveURL(e);let r=Yi.get(`file:${e}`);if(r!==void 0){this.manager.itemStart(e),setTimeout(()=>{t&&t(r),this.manager.itemEnd(e)},0);return}if(bs[e]!==void 0){bs[e].push({onLoad:t,onProgress:i,onError:s});return}bs[e]=[],bs[e].push({onLoad:t,onProgress:i,onError:s});let o=new Request(e,{headers:new Headers(this.requestHeader),credentials:this.withCredentials?"include":"same-origin",priority:this.priority,cache:this.cache,signal:typeof AbortSignal.any=="function"?AbortSignal.any([this._abortController.signal,this.manager.abortController.signal]):this._abortController.signal}),a=this.mimeType,l=this.responseType;fetch(o).then(c=>{if(c.status===200||c.status===0){if(c.status===0&&Oe("FileLoader: HTTP Status 0 received."),typeof ReadableStream>"u"||c.body===void 0||c.body.getReader===void 0)return c;let h=bs[e],d=c.body.getReader(),u=c.headers.get("X-File-Size")||c.headers.get("Content-Length"),f=u?parseInt(u):0,p=f!==0,_=0,m=new ReadableStream({start(g){x();function x(){d.read().then(({done:b,value:M})=>{if(b)g.close();else{_+=M.byteLength;let A=new ProgressEvent("progress",{lengthComputable:p,loaded:_,total:f});for(let T=0,v=h.length;T<v;T++){let E=h[T];E.onProgress&&E.onProgress(A)}g.enqueue(M),x()}},b=>{g.error(b)})}}});return new Response(m)}else throw new Vd(`fetch for "${c.url}" responded with ${c.status}: ${c.statusText}`,c)}).then(c=>{switch(l){case"arraybuffer":return c.arrayBuffer();case"blob":return c.blob();case"document":return c.text().then(h=>new DOMParser().parseFromString(h,a));case"json":return c.json();default:if(a==="")return c.text();{let d=/charset="?([^;"\s]*)"?/i.exec(a),u=d&&d[1]?d[1].toLowerCase():void 0,f=new TextDecoder(u);return c.arrayBuffer().then(p=>f.decode(p))}}}).then(c=>{Yi.add(`file:${e}`,c);let h=bs[e];delete bs[e];for(let d=0,u=h.length;d<u;d++){let f=h[d];f.onLoad&&f.onLoad(c)}}).catch(c=>{let h=bs[e];if(h===void 0)throw this.manager.itemError(e),c;delete bs[e];for(let d=0,u=h.length;d<u;d++){let f=h[d];f.onError&&f.onError(c)}this.manager.itemError(e)}).finally(()=>{this.manager.itemEnd(e)}),this.manager.itemStart(e)}setResponseType(e){return this.responseType=e,this}setMimeType(e){return this.mimeType=e,this}abort(){return this._abortController.abort(),this._abortController=new AbortController,this}};var xo=new WeakMap,Uo=class extends Ji{constructor(e){super(e)}load(e,t,i,s){this.path!==void 0&&(e=this.path+e),e=this.manager.resolveURL(e);let r=this,o=Yi.get(`image:${e}`);if(o!==void 0){if(o.complete===!0)r.manager.itemStart(e),setTimeout(function(){t&&t(o),r.manager.itemEnd(e)},0);else{let d=xo.get(o);d===void 0&&(d=[],xo.set(o,d)),d.push({onLoad:t,onError:s})}return o}let a=wo("img");function l(){h(),t&&t(this);let d=xo.get(this)||[];for(let u=0;u<d.length;u++){let f=d[u];f.onLoad&&f.onLoad(this)}xo.delete(this),r.manager.itemEnd(e)}function c(d){h(),s&&s(d),Yi.remove(`image:${e}`);let u=xo.get(this)||[];for(let f=0;f<u.length;f++){let p=u[f];p.onError&&p.onError(d)}xo.delete(this),r.manager.itemError(e),r.manager.itemEnd(e)}function h(){a.removeEventListener("load",l,!1),a.removeEventListener("error",c,!1)}return a.addEventListener("load",l,!1),a.addEventListener("error",c,!1),e.slice(0,5)!=="data:"&&this.crossOrigin!==void 0&&(a.crossOrigin=this.crossOrigin),Yi.add(`image:${e}`,a),r.manager.itemStart(e),a.fetchPriority=this.priority,a.src=e,a}};var tl=class extends Ji{constructor(e){super(e)}load(e,t,i,s){let r=new nn,o=new Uo(this.manager);return o.setPriority(this.priority),o.setCache(this.cache),o.setCrossOrigin(this.crossOrigin),o.setPath(this.path),o.load(e,function(a){r.image=a,r.needsUpdate=!0,t!==void 0&&t(r)},i,s),r}},Ir=class extends lt{static registerNode(e){this.prototype._lightNode=e}constructor(e,t=1){super(),this.isLight=!0,this.type="Light",this.color=new _e(e),this.intensity=t}copy(e,t){return super.copy(e,t),this.color.copy(e.color),this.intensity=e.intensity,this}toJSON(e){let t=super.toJSON(e);return t.object.color=this.color.getHex(),t.object.intensity=this.intensity,t}},nl=class extends Ir{constructor(e,t,i){super(e,i),this.isHemisphereLight=!0,this.type="HemisphereLight",this.position.copy(lt.DEFAULT_UP),this.updateMatrix(),this.groundColor=new _e(t)}copy(e,t){return super.copy(e,t),this.groundColor.copy(e.groundColor),this}toJSON(e){let t=super.toJSON(e);return t.object.groundColor=this.groundColor.getHex(),t}},Od=new Re,z0=new w,G0=new w,Do=class{constructor(e){this.camera=e,this.intensity=1,this.bias=0,this.biasNode=null,this.normalBias=0,this.radius=1,this.blurSamples=8,this.mapSize=new ye(512,512),this.mapType=Zn,this.map=null,this.mapPass=null,this.matrix=new Re,this.autoUpdate=!0,this.needsUpdate=!1,this._frustum=new Qs,this._frameExtents=new ye(1,1),this._viewportCount=1,this._viewports=[new Et(0,0,1,1)]}getViewportCount(){return this._viewportCount}getCamera(){return this.camera}getFrustum(){return this._frustum}updateMatrices(e){let t=this.camera;z0.setFromMatrixPosition(e.matrixWorld),t.position.copy(z0),G0.setFromMatrixPosition(e.target.matrixWorld),t.lookAt(G0),t.updateMatrixWorld(),this._updateMatrix(t,this.matrix,this._frustum)}_updateMatrix(e,t,i,s){Od.multiplyMatrices(e.projectionMatrix,e.matrixWorldInverse),i.setFromProjectionMatrix(Od,e.coordinateSystem,e.reversedDepth);let r=this._frameExtents,o=s?s.z/r.x:1,a=s?s.w/r.y:1,l=s?s.x/r.x:0,c=s?s.y/r.y:0;e.coordinateSystem===To||e.reversedDepth?t.set(.5*o,0,0,.5*o+l,0,.5*a,0,.5*a+c,0,0,1,0,0,0,0,1):t.set(.5*o,0,0,.5*o+l,0,.5*a,0,.5*a+c,0,0,.5,.5,0,0,0,1),t.multiply(Od)}getViewport(e){return this._viewports[e]}getFrameExtents(){return this._frameExtents}dispose(){this.map&&this.map.dispose(),this.mapPass&&this.mapPass.dispose()}copy(e){return this.camera=e.camera.clone(),this.intensity=e.intensity,this.bias=e.bias,this.radius=e.radius,this.autoUpdate=e.autoUpdate,this.needsUpdate=e.needsUpdate,this.normalBias=e.normalBias,this.blurSamples=e.blurSamples,this.mapSize.copy(e.mapSize),this.mapType=e.mapType,this.biasNode=e.biasNode,this}clone(){return new this.constructor().copy(this)}toJSON(){let e={};return e.intensity=this.intensity,e.bias=this.bias,e.normalBias=this.normalBias,e.radius=this.radius,e.blurSamples=this.blurSamples,e.mapSize=this.mapSize.toArray(),e.mapType=this.mapType,e.camera=this.camera.toJSON(!1).object,delete e.camera.matrix,e}},Ic=new w,Pc=new ie,qi=new w,il=class extends lt{constructor(){super(),this.isCamera=!0,this.type="Camera",this.matrixWorldInverse=new Re,this.projectionMatrix=new Re,this.projectionMatrixInverse=new Re,this.coordinateSystem=pi,this._reversedDepth=!1}get reversedDepth(){return this._reversedDepth}copy(e,t){return super.copy(e,t),this.matrixWorldInverse.copy(e.matrixWorldInverse),this.projectionMatrix.copy(e.projectionMatrix),this.projectionMatrixInverse.copy(e.projectionMatrixInverse),this.coordinateSystem=e.coordinateSystem,this}getWorldDirection(e){return super.getWorldDirection(e).negate()}updateMatrixWorld(e){super.updateMatrixWorld(e),this.matrixWorld.decompose(Ic,Pc,qi),qi.x===1&&qi.y===1&&qi.z===1?this.matrixWorldInverse.copy(this.matrixWorld).invert():this.matrixWorldInverse.compose(Ic,Pc,qi.set(1,1,1)).invert()}updateWorldMatrix(e,t,i=!1){super.updateWorldMatrix(e,t,i),this.matrixWorld.decompose(Ic,Pc,qi),qi.x===1&&qi.y===1&&qi.z===1?this.matrixWorldInverse.copy(this.matrixWorld).invert():this.matrixWorldInverse.compose(Ic,Pc,qi.set(1,1,1)).invert()}clone(){return new this.constructor().copy(this)}},Zs=new w,W0=new ye,X0=new ye,en=class extends il{constructor(e=50,t=1,i=.1,s=2e3){super(),this.isPerspectiveCamera=!0,this.type="PerspectiveCamera",this.fov=e,this.zoom=1,this.near=i,this.far=s,this.focus=10,this.aspect=t,this.view=null,this.filmGauge=35,this.filmOffset=0,this.updateProjectionMatrix()}copy(e,t){return super.copy(e,t),this.fov=e.fov,this.zoom=e.zoom,this.near=e.near,this.far=e.far,this.focus=e.focus,this.aspect=e.aspect,this.view=e.view===null?null:Object.assign({},e.view),this.filmGauge=e.filmGauge,this.filmOffset=e.filmOffset,this}setFocalLength(e){let t=.5*this.getFilmHeight()/e;this.fov=Rr*2*Math.atan(t),this.updateProjectionMatrix()}getFocalLength(){let e=Math.tan(Oa*.5*this.fov);return .5*this.getFilmHeight()/e}getEffectiveFOV(){return Rr*2*Math.atan(Math.tan(Oa*.5*this.fov)/this.zoom)}getFilmWidth(){return this.filmGauge*Math.min(this.aspect,1)}getFilmHeight(){return this.filmGauge/Math.max(this.aspect,1)}getViewBounds(e,t,i){Zs.set(-1,-1,.5).applyMatrix4(this.projectionMatrixInverse),t.set(Zs.x,Zs.y).multiplyScalar(-e/Zs.z),Zs.set(1,1,.5).applyMatrix4(this.projectionMatrixInverse),i.set(Zs.x,Zs.y).multiplyScalar(-e/Zs.z)}getViewSize(e,t){return this.getViewBounds(e,W0,X0),t.subVectors(X0,W0)}setViewOffset(e,t,i,s,r,o){this.aspect=e/t,this.view===null&&(this.view={enabled:!0,fullWidth:1,fullHeight:1,offsetX:0,offsetY:0,width:1,height:1}),this.view.enabled=!0,this.view.fullWidth=e,this.view.fullHeight=t,this.view.offsetX=i,this.view.offsetY=s,this.view.width=r,this.view.height=o,this.updateProjectionMatrix()}clearViewOffset(){this.view!==null&&(this.view.enabled=!1),this.updateProjectionMatrix()}updateProjectionMatrix(){let e=this.near,t=e*Math.tan(Oa*.5*this.fov)/this.zoom,i=2*t,s=this.aspect*i,r=-.5*s,o=this.view;if(this.view!==null&&this.view.enabled){let l=o.fullWidth,c=o.fullHeight;r+=o.offsetX*s/l,t-=o.offsetY*i/c,s*=o.width/l,i*=o.height/c}let a=this.filmOffset;a!==0&&(r+=e*a/this.getFilmWidth()),this.projectionMatrix.makePerspective(r,r+s,t,t-i,e,this.far,this.coordinateSystem,this.reversedDepth),this.projectionMatrixInverse.copy(this.projectionMatrix).invert()}toJSON(e){let t=super.toJSON(e);return t.object.fov=this.fov,t.object.zoom=this.zoom,t.object.near=this.near,t.object.far=this.far,t.object.focus=this.focus,t.object.aspect=this.aspect,this.view!==null&&(t.object.view=Object.assign({},this.view)),t.object.filmGauge=this.filmGauge,t.object.filmOffset=this.filmOffset,t}},zd=class extends Do{constructor(){super(new en(50,1,.5,500)),this.isSpotLightShadow=!0,this.focus=1,this.aspect=1}updateMatrices(e){let t=this.camera,i=Rr*2*e.angle*this.focus,s=this.mapSize.width/this.mapSize.height*this.aspect,r=e.distance||t.far;(i!==t.fov||s!==t.aspect||r!==t.far)&&(t.fov=i,t.aspect=s,t.far=r,t.updateProjectionMatrix()),super.updateMatrices(e)}copy(e){return super.copy(e),this.focus=e.focus,this.aspect=e.aspect,this}toJSON(){let e=super.toJSON();return e.focus=this.focus,e.aspect=this.aspect,e}},sl=class extends Ir{constructor(e,t,i=0,s=Math.PI/3,r=0,o=2){super(e,t),this.isSpotLight=!0,this.type="SpotLight",this.position.copy(lt.DEFAULT_UP),this.updateMatrix(),this.target=new lt,this.distance=i,this.angle=s,this.penumbra=r,this.decay=o,this.map=null,this.shadow=new zd}get power(){return this.intensity*Math.PI}set power(e){this.intensity=e/Math.PI}dispose(){super.dispose(),this.shadow.dispose()}copy(e,t){return super.copy(e,t),this.distance=e.distance,this.angle=e.angle,this.penumbra=e.penumbra,this.decay=e.decay,this.target=e.target.clone(),this.map=e.map,this.shadow=e.shadow.clone(),this}toJSON(e){let t=super.toJSON(e);return t.object.distance=this.distance,t.object.angle=this.angle,t.object.decay=this.decay,t.object.penumbra=this.penumbra,t.object.target=this.target.uuid,this.map&&this.map.isTexture&&(t.object.map=this.map.toJSON(e).uuid),t.object.shadow=this.shadow.toJSON(),t}},Gd=class extends Do{constructor(){super(new en(90,1,.5,500)),this.isPointLightShadow=!0}},rl=class extends Ir{constructor(e,t,i=0,s=2){super(e,t),this.isPointLight=!0,this.type="PointLight",this.distance=i,this.decay=s,this.shadow=new Gd}get power(){return this.intensity*4*Math.PI}set power(e){this.intensity=e/(4*Math.PI)}dispose(){super.dispose(),this.shadow.dispose()}copy(e,t){return super.copy(e,t),this.distance=e.distance,this.decay=e.decay,this.shadow=e.shadow.clone(),this}toJSON(e){let t=super.toJSON(e);return t.object.distance=this.distance,t.object.decay=this.decay,t.object.shadow=this.shadow.toJSON(),t}},Pr=class extends il{constructor(e=-1,t=1,i=1,s=-1,r=.1,o=2e3){super(),this.isOrthographicCamera=!0,this.type="OrthographicCamera",this.zoom=1,this.view=null,this.left=e,this.right=t,this.top=i,this.bottom=s,this.near=r,this.far=o,this.updateProjectionMatrix()}copy(e,t){return super.copy(e,t),this.left=e.left,this.right=e.right,this.top=e.top,this.bottom=e.bottom,this.near=e.near,this.far=e.far,this.zoom=e.zoom,this.view=e.view===null?null:Object.assign({},e.view),this}setViewOffset(e,t,i,s,r,o){this.view===null&&(this.view={enabled:!0,fullWidth:1,fullHeight:1,offsetX:0,offsetY:0,width:1,height:1}),this.view.enabled=!0,this.view.fullWidth=e,this.view.fullHeight=t,this.view.offsetX=i,this.view.offsetY=s,this.view.width=r,this.view.height=o,this.updateProjectionMatrix()}clearViewOffset(){this.view!==null&&(this.view.enabled=!1),this.updateProjectionMatrix()}updateProjectionMatrix(){let e=(this.right-this.left)/(2*this.zoom),t=(this.top-this.bottom)/(2*this.zoom),i=(this.right+this.left)/2,s=(this.top+this.bottom)/2,r=i-e,o=i+e,a=s+t,l=s-t;if(this.view!==null&&this.view.enabled){let c=(this.right-this.left)/this.view.fullWidth/this.zoom,h=(this.top-this.bottom)/this.view.fullHeight/this.zoom;r+=c*this.view.offsetX,o=r+c*this.view.width,a-=h*this.view.offsetY,l=a-h*this.view.height}this.projectionMatrix.makeOrthographic(r,o,a,l,this.near,this.far,this.coordinateSystem,this.reversedDepth),this.projectionMatrixInverse.copy(this.projectionMatrix).invert()}toJSON(e){let t=super.toJSON(e);return t.object.zoom=this.zoom,t.object.left=this.left,t.object.right=this.right,t.object.top=this.top,t.object.bottom=this.bottom,t.object.near=this.near,t.object.far=this.far,this.view!==null&&(t.object.view=Object.assign({},this.view)),t}},Wd=class extends Do{constructor(){super(new Pr(-5,5,5,-5,.5,500)),this.isDirectionalLightShadow=!0}},Nr=class extends Ir{constructor(e,t){super(e,t),this.isDirectionalLight=!0,this.type="DirectionalLight",this.position.copy(lt.DEFAULT_UP),this.updateMatrix(),this.target=new lt,this.shadow=new Wd}dispose(){super.dispose(),this.shadow.dispose()}copy(e){return super.copy(e),this.target=e.target.clone(),this.shadow=e.shadow.clone(),this}toJSON(e){let t=super.toJSON(e);return t.object.shadow=this.shadow.toJSON(),t.object.target=this.target.uuid,t}};var Ds=class{static extractUrlBase(e){let t=e.lastIndexOf("/");return t===-1?"./":e.slice(0,t+1)}static resolveURL(e,t){return typeof e!="string"||e===""?"":(/^https?:\/\//i.test(t)&&/^\//.test(e)&&(t=t.replace(/(^https?:\/\/[^\/]+).*/i,"$1")),/^(https?:)?\/\//i.test(e)||/^data:.*,.*$/i.test(e)||/^blob:.*$/i.test(e)?e:t+e)}};var Fd=new WeakMap,ol=class extends Ji{constructor(e){super(e),this.isImageBitmapLoader=!0,typeof createImageBitmap>"u"&&Oe("ImageBitmapLoader: createImageBitmap() not supported."),typeof fetch>"u"&&Oe("ImageBitmapLoader: fetch() not supported."),this.options={premultiplyAlpha:"none"},this._abortController=new AbortController}setOptions(e){return this.options=e,this}load(e,t,i,s){e===void 0&&(e=""),this.path!==void 0&&(e=this.path+e),e=this.manager.resolveURL(e);let r=this,o=Yi.get(`image-bitmap:${e}`);if(o!==void 0){if(r.manager.itemStart(e),o.then){o.then(c=>{Fd.has(o)===!0?(s&&s(Fd.get(o)),r.manager.itemError(e),r.manager.itemEnd(e)):(t&&t(c),r.manager.itemEnd(e))});return}setTimeout(function(){t&&t(o),r.manager.itemEnd(e)},0);return}let a={};a.credentials=this.withCredentials||this.crossOrigin!=="anonymous"?"include":"same-origin",a.headers=this.requestHeader,a.priority=this.priority,a.cache=this.cache,a.signal=typeof AbortSignal.any=="function"?AbortSignal.any([this._abortController.signal,this.manager.abortController.signal]):this._abortController.signal;let l=fetch(e,a).then(function(c){return c.blob()}).then(function(c){return createImageBitmap(c,Object.assign({},r.options,{colorSpaceConversion:"none"}))}).then(function(c){return Yi.add(`image-bitmap:${e}`,c),t&&t(c),r.manager.itemEnd(e),c}).catch(function(c){s&&s(c),Fd.set(l,c),Yi.remove(`image-bitmap:${e}`),r.manager.itemError(e),r.manager.itemEnd(e)});Yi.add(`image-bitmap:${e}`,l),r.manager.itemStart(e)}abort(){return this._abortController.abort(),this._abortController=new AbortController,this}};var yo=-90,Mo=1,Oo=class extends lt{constructor(e,t,i){super(),this.type="CubeCamera",this.renderTarget=i,this.coordinateSystem=null,this.activeMipmapLevel=0;let s=new en(yo,Mo,e,t);s.layers=this.layers,this.add(s);let r=new en(yo,Mo,e,t);r.layers=this.layers,this.add(r);let o=new en(yo,Mo,e,t);o.layers=this.layers,this.add(o);let a=new en(yo,Mo,e,t);a.layers=this.layers,this.add(a);let l=new en(yo,Mo,e,t);l.layers=this.layers,this.add(l);let c=new en(yo,Mo,e,t);c.layers=this.layers,this.add(c)}updateCoordinateSystem(){let e=this.coordinateSystem,t=this.children.concat(),[i,s,r,o,a,l]=t;for(let c of t)this.remove(c);if(e===pi)i.up.set(0,1,0),i.lookAt(1,0,0),s.up.set(0,1,0),s.lookAt(-1,0,0),r.up.set(0,0,-1),r.lookAt(0,1,0),o.up.set(0,0,1),o.lookAt(0,-1,0),a.up.set(0,1,0),a.lookAt(0,0,1),l.up.set(0,1,0),l.lookAt(0,0,-1);else if(e===To)i.up.set(0,-1,0),i.lookAt(-1,0,0),s.up.set(0,-1,0),s.lookAt(1,0,0),r.up.set(0,0,1),r.lookAt(0,1,0),o.up.set(0,0,-1),o.lookAt(0,-1,0),a.up.set(0,-1,0),a.lookAt(0,0,1),l.up.set(0,-1,0),l.lookAt(0,0,-1);else throw new Error("THREE.CubeCamera.updateCoordinateSystem(): Invalid coordinate system: "+e);for(let c of t)this.add(c),c.updateMatrixWorld()}update(e,t){this.parent===null&&this.updateMatrixWorld();let{renderTarget:i,activeMipmapLevel:s}=this;this.coordinateSystem!==e.coordinateSystem&&(this.coordinateSystem=e.coordinateSystem,this.updateCoordinateSystem());let[r,o,a,l,c,h]=this.children,d=e.getRenderTarget(),u=e.getActiveCubeFace(),f=e.getActiveMipmapLevel(),p=e.xr.enabled;e.xr.enabled=!1;let _=i.texture.mipmapsAutoUpdate;i.texture.mipmapsAutoUpdate=!1;let m=!1;e.isWebGLRenderer===!0?m=e.state.buffers.depth.getReversed():m=e.reversedDepthBuffer,e.setRenderTarget(i,0,s),m&&e.autoClear===!1&&e.clearDepth(),e.render(t,r),e.setRenderTarget(i,1,s),m&&e.autoClear===!1&&e.clearDepth(),e.render(t,o),e.setRenderTarget(i,2,s),m&&e.autoClear===!1&&e.clearDepth(),e.render(t,a),e.setRenderTarget(i,3,s),m&&e.autoClear===!1&&e.clearDepth(),e.render(t,l),e.setRenderTarget(i,4,s),m&&e.autoClear===!1&&e.clearDepth(),e.render(t,c),i.texture.mipmapsAutoUpdate=_,e.setRenderTarget(i,5,s),m&&e.autoClear===!1&&e.clearDepth(),e.render(t,h),e.setRenderTarget(d,u,f),e.xr.enabled=p,i.texture.needsPMREMUpdate=!0}},nh=class extends en{constructor(e=[]){super(),this.isArrayCamera=!0,this.isMultiViewCamera=!1,this.cameras=e,this.perCameraFrustumCulled=!1}},al=class{constructor(){this._previousTime=0,this._currentTime=0,this._startTime=performance.now(),this._delta=0,this._elapsed=0,this._timescale=1,this._document=null,this._pageVisibilityHandler=null}connect(e){this._document=e,e.hidden!==void 0&&(this._pageVisibilityHandler=IM.bind(this),e.addEventListener("visibilitychange",this._pageVisibilityHandler,!1))}disconnect(){this._pageVisibilityHandler!==null&&(this._document.removeEventListener("visibilitychange",this._pageVisibilityHandler),this._pageVisibilityHandler=null),this._document=null}getDelta(){return this._delta/1e3}getElapsed(){return this._elapsed/1e3}getTimescale(){return this._timescale}setTimescale(e){return this._timescale=e,this}reset(){return this._currentTime=performance.now()-this._startTime,this}dispose(){this.disconnect()}update(e){return this._pageVisibilityHandler!==null&&this._document.hidden===!0?this._delta=0:(this._previousTime=this._currentTime,this._currentTime=(e!==void 0?e:performance.now())-this._startTime,this._delta=(this._currentTime-this._previousTime)*this._timescale,this._elapsed+=this._delta),this}};function IM(){this._document.hidden===!1&&this.reset()}var ih=class{constructor(e,t,i){this.binding=e,this.valueSize=i;let s,r,o;switch(t){case"quaternion":s=this._slerp,r=this._slerpAdditive,o=this._setAdditiveIdentityQuaternion,this.buffer=new Float64Array(i*6),this._workIndex=5;break;case"string":case"bool":s=this._select,r=this._select,o=this._setAdditiveIdentityOther,this.buffer=new Array(i*5);break;default:s=this._lerp,r=this._lerpAdditive,o=this._setAdditiveIdentityNumeric,this.buffer=new Float64Array(i*5)}this._mixBufferRegion=s,this._mixBufferRegionAdditive=r,this._setIdentity=o,this._origIndex=3,this._addIndex=4,this.cumulativeWeight=0,this.cumulativeWeightAdditive=0,this.useCount=0,this.referenceCount=0}accumulate(e,t){let i=this.buffer,s=this.valueSize,r=e*s+s,o=this.cumulativeWeight;if(o===0){for(let a=0;a!==s;++a)i[r+a]=i[a];o=t}else{o+=t;let a=t/o;this._mixBufferRegion(i,r,0,a,s)}this.cumulativeWeight=o}accumulateAdditive(e){let t=this.buffer,i=this.valueSize,s=i*this._addIndex;this.cumulativeWeightAdditive===0&&this._setIdentity(),this._mixBufferRegionAdditive(t,s,0,e,i),this.cumulativeWeightAdditive+=e}apply(e){let t=this.valueSize,i=this.buffer,s=e*t+t,r=this.cumulativeWeight,o=this.cumulativeWeightAdditive,a=this.binding;if(this.cumulativeWeight=0,this.cumulativeWeightAdditive=0,r<1){let l=t*this._origIndex;this._mixBufferRegion(i,s,l,1-r,t)}o>0&&this._mixBufferRegionAdditive(i,s,this._addIndex*t,1,t);for(let l=t,c=t+t;l!==c;++l)if(i[l]!==i[l+t]){a.setValue(i,s);break}}saveOriginalState(){let e=this.binding,t=this.buffer,i=this.valueSize,s=i*this._origIndex;e.getValue(t,s);for(let r=i,o=s;r!==o;++r)t[r]=t[s+r%i];this._setIdentity(),this.cumulativeWeight=0,this.cumulativeWeightAdditive=0}restoreOriginalState(){let e=this.valueSize*3;this.binding.setValue(this.buffer,e)}_setAdditiveIdentityNumeric(){let e=this._addIndex*this.valueSize,t=e+this.valueSize;for(let i=e;i<t;i++)this.buffer[i]=0}_setAdditiveIdentityQuaternion(){this._setAdditiveIdentityNumeric(),this.buffer[this._addIndex*this.valueSize+3]=1}_setAdditiveIdentityOther(){let e=this._origIndex*this.valueSize,t=this._addIndex*this.valueSize;for(let i=0;i<this.valueSize;i++)this.buffer[t+i]=this.buffer[e+i]}_select(e,t,i,s,r){if(s>=.5)for(let o=0;o!==r;++o)e[t+o]=e[i+o]}_slerp(e,t,i,s){ie.slerpFlat(e,t,e,t,e,i,s)}_slerpAdditive(e,t,i,s,r){let o=this._workIndex*r;ie.multiplyQuaternionsFlat(e,o,e,t,e,i),ie.slerpFlat(e,t,e,t,e,o,s)}_lerp(e,t,i,s,r){let o=1-s;for(let a=0;a!==r;++a){let l=t+a;e[l]=e[l]*o+e[i+a]*s}}_lerpAdditive(e,t,i,s,r){for(let o=0;o!==r;++o){let a=t+o;e[a]=e[a]+e[i+o]*s}}},Af="\\[\\]\\.:\\/",PM=new RegExp("["+Af+"]","g"),Rf="[^"+Af+"]",NM="[^"+Af.replace("\\.","")+"]",UM=/((?:WC+[\/:])*)/.source.replace("WC",Rf),DM=/(WCOD+)?/.source.replace("WCOD",NM),OM=/(?:\.(WC+)(?:\[(.+)\])?)?/.source.replace("WC",Rf),FM=/\.(WC+)(?:\[(.+)\])?/.source.replace("WC",Rf),BM=new RegExp("^"+UM+DM+OM+FM+"$"),kM=["material","materials","bones","map"],Xd=class{constructor(e,t,i){let s=i||St.parseTrackName(t);this._targetGroup=e,this._bindings=e.subscribe_(t,s)}getValue(e,t){this.bind();let i=this._targetGroup.nCachedObjects_,s=this._bindings[i];s!==void 0&&s.getValue(e,t)}setValue(e,t){let i=this._bindings;for(let s=this._targetGroup.nCachedObjects_,r=i.length;s!==r;++s)i[s].setValue(e,t)}bind(){let e=this._bindings;for(let t=this._targetGroup.nCachedObjects_,i=e.length;t!==i;++t)e[t].bind()}unbind(){let e=this._bindings;for(let t=this._targetGroup.nCachedObjects_,i=e.length;t!==i;++t)e[t].unbind()}},St=class n{constructor(e,t,i){this.path=t,this.parsedPath=i||n.parseTrackName(t),this.node=n.findNode(e,this.parsedPath.nodeName),this.rootNode=e,this.getValue=this._getValue_unbound,this.setValue=this._setValue_unbound}static create(e,t,i){return e&&e.isAnimationObjectGroup?new n.Composite(e,t,i):new n(e,t,i)}static sanitizeNodeName(e){return e.replace(/\s/g,"_").replace(PM,"")}static parseTrackName(e){let t=BM.exec(e);if(t===null)throw new Error("THREE.PropertyBinding: Cannot parse trackName: "+e);let i={nodeName:t[2],objectName:t[3],objectIndex:t[4],propertyName:t[5],propertyIndex:t[6]},s=i.nodeName&&i.nodeName.lastIndexOf(".");if(s!==void 0&&s!==-1){let r=i.nodeName.substring(s+1);kM.indexOf(r)!==-1&&(i.nodeName=i.nodeName.substring(0,s),i.objectName=r)}if(i.propertyName===null||i.propertyName.length===0)throw new Error("THREE.PropertyBinding: can not parse propertyName from trackName: "+e);return i}static findNode(e,t){if(t===void 0||t===""||t==="."||t===-1||t===e.name||t===e.uuid)return e;if(e.skeleton){let i=e.skeleton.getBoneByName(t);if(i!==void 0)return i}if(e.children){let i=function(r){for(let o=0;o<r.length;o++){let a=r[o];if(a.name===t||a.uuid===t)return a;let l=i(a.children);if(l)return l}return null},s=i(e.children);if(s)return s}return null}_getValue_unavailable(){}_setValue_unavailable(){}_getValue_direct(e,t){e[t]=this.targetObject[this.propertyName]}_getValue_array(e,t){let i=this.resolvedProperty;for(let s=0,r=i.length;s!==r;++s)e[t++]=i[s]}_getValue_arrayElement(e,t){e[t]=this.resolvedProperty[this.propertyIndex]}_getValue_toArray(e,t){this.resolvedProperty.toArray(e,t)}_setValue_direct(e,t){this.targetObject[this.propertyName]=e[t]}_setValue_direct_setNeedsUpdate(e,t){this.targetObject[this.propertyName]=e[t],this.targetObject.needsUpdate=!0}_setValue_direct_setMatrixWorldNeedsUpdate(e,t){this.targetObject[this.propertyName]=e[t],this.targetObject.matrixWorldNeedsUpdate=!0}_setValue_array(e,t){let i=this.resolvedProperty;for(let s=0,r=i.length;s!==r;++s)i[s]=e[t++]}_setValue_array_setNeedsUpdate(e,t){let i=this.resolvedProperty;for(let s=0,r=i.length;s!==r;++s)i[s]=e[t++];this.targetObject.needsUpdate=!0}_setValue_array_setMatrixWorldNeedsUpdate(e,t){let i=this.resolvedProperty;for(let s=0,r=i.length;s!==r;++s)i[s]=e[t++];this.targetObject.matrixWorldNeedsUpdate=!0}_setValue_arrayElement(e,t){this.resolvedProperty[this.propertyIndex]=e[t]}_setValue_arrayElement_setNeedsUpdate(e,t){this.resolvedProperty[this.propertyIndex]=e[t],this.targetObject.needsUpdate=!0}_setValue_arrayElement_setMatrixWorldNeedsUpdate(e,t){this.resolvedProperty[this.propertyIndex]=e[t],this.targetObject.matrixWorldNeedsUpdate=!0}_setValue_fromArray(e,t){this.resolvedProperty.fromArray(e,t)}_setValue_fromArray_setNeedsUpdate(e,t){this.resolvedProperty.fromArray(e,t),this.targetObject.needsUpdate=!0}_setValue_fromArray_setMatrixWorldNeedsUpdate(e,t){this.resolvedProperty.fromArray(e,t),this.targetObject.matrixWorldNeedsUpdate=!0}_getValue_unbound(e,t){this.bind(),this.getValue(e,t)}_setValue_unbound(e,t){this.bind(),this.setValue(e,t)}bind(){let e=this.node,t=this.parsedPath,i=t.objectName,s=t.propertyName,r=t.propertyIndex;if(e||(e=n.findNode(this.rootNode,t.nodeName),this.node=e),this.getValue=this._getValue_unavailable,this.setValue=this._setValue_unavailable,!e){Oe("PropertyBinding: No target node found for track: "+this.path+".");return}if(i){let c=t.objectIndex;switch(i){case"materials":if(!e.material){We("PropertyBinding: Can not bind to material as node does not have a material.",this);return}if(!e.material.materials){We("PropertyBinding: Can not bind to material.materials as node.material does not have a materials array.",this);return}e=e.material.materials;break;case"bones":if(!e.skeleton){We("PropertyBinding: Can not bind to bones as node does not have a skeleton.",this);return}e=e.skeleton.bones;for(let h=0;h<e.length;h++)if(e[h].name===c){c=h;break}break;case"map":if("map"in e){e=e.map;break}if(!e.material){We("PropertyBinding: Can not bind to material as node does not have a material.",this);return}if(!e.material.map){We("PropertyBinding: Can not bind to material.map as node.material does not have a map.",this);return}e=e.material.map;break;default:if(e[i]===void 0){We("PropertyBinding: Can not bind to objectName of node undefined.",this);return}e=e[i]}if(c!==void 0){if(e[c]===void 0){We("PropertyBinding: Trying to bind to objectIndex of objectName, but is undefined.",this,e);return}e=e[c]}}let o=e[s];if(o===void 0){let c=t.nodeName;We("PropertyBinding: Trying to update property for track: "+c+"."+s+" but it wasn't found.",e);return}let a=this.Versioning.None;this.targetObject=e,e.isMaterial===!0?a=this.Versioning.NeedsUpdate:e.isObject3D===!0&&(a=this.Versioning.MatrixWorldNeedsUpdate);let l=this.BindingType.Direct;if(r!==void 0){if(s==="morphTargetInfluences"){if(!e.geometry){We("PropertyBinding: Can not bind to morphTargetInfluences because node does not have a geometry.",this);return}if(!e.geometry.morphAttributes){We("PropertyBinding: Can not bind to morphTargetInfluences because node does not have a geometry.morphAttributes.",this);return}e.morphTargetDictionary[r]!==void 0&&(r=e.morphTargetDictionary[r])}l=this.BindingType.ArrayElement,this.resolvedProperty=o,this.propertyIndex=r}else o.fromArray!==void 0&&o.toArray!==void 0?(l=this.BindingType.HasFromToArray,this.resolvedProperty=o):Array.isArray(o)?(l=this.BindingType.EntireArray,this.resolvedProperty=o):this.propertyName=s;this.getValue=this.GetterByBindingType[l],this.setValue=this.SetterByBindingTypeAndVersioning[l][a]}unbind(){this.node=null,this.getValue=this._getValue_unbound,this.setValue=this._setValue_unbound}};St.Composite=Xd;St.prototype.BindingType={Direct:0,EntireArray:1,ArrayElement:2,HasFromToArray:3};St.prototype.Versioning={None:0,NeedsUpdate:1,MatrixWorldNeedsUpdate:2};St.prototype.GetterByBindingType=[St.prototype._getValue_direct,St.prototype._getValue_array,St.prototype._getValue_arrayElement,St.prototype._getValue_toArray];St.prototype.SetterByBindingTypeAndVersioning=[[St.prototype._setValue_direct,St.prototype._setValue_direct_setNeedsUpdate,St.prototype._setValue_direct_setMatrixWorldNeedsUpdate],[St.prototype._setValue_array,St.prototype._setValue_array_setNeedsUpdate,St.prototype._setValue_array_setMatrixWorldNeedsUpdate],[St.prototype._setValue_arrayElement,St.prototype._setValue_arrayElement_setNeedsUpdate,St.prototype._setValue_arrayElement_setMatrixWorldNeedsUpdate],[St.prototype._setValue_fromArray,St.prototype._setValue_fromArray_setNeedsUpdate,St.prototype._setValue_fromArray_setMatrixWorldNeedsUpdate]];var sh=class{constructor(e,t,i=null,s=t.blendMode){this._mixer=e,this._clip=t,this._localRoot=i,this.blendMode=s;let r=t.tracks,o=r.length,a=new Array(o),l={endingStart:Sr,endingEnd:Sr};for(let c=0;c!==o;++c){let h=r[c].createInterpolant(null);a[c]=h,h.settings=l}this._interpolantSettings=l,this._interpolants=a,this._propertyBindings=new Array(o),this._cacheIndex=null,this._byClipCacheIndex=null,this._timeScaleInterpolant=null,this._restoreTimeScale=null,this._weightInterpolant=null,this.loop=xg,this._loopCount=-1,this._startTime=null,this.time=0,this.timeScale=1,this._effectiveTimeScale=1,this.weight=1,this._effectiveWeight=1,this.repetitions=1/0,this.paused=!1,this.enabled=!0,this.clampWhenFinished=!1,this.zeroSlopeAtStart=!0,this.zeroSlopeAtEnd=!0}play(){return this._mixer._activateAction(this),this}stop(){return this._mixer._deactivateAction(this),this.reset()}reset(){return this.paused=!1,this.enabled=!0,this.time=0,this._loopCount=-1,this._startTime=null,this.stopFading().stopWarping()}isRunning(){return this.enabled&&!this.paused&&this.timeScale!==0&&this._startTime===null&&this._mixer._isActiveAction(this)}isScheduled(){return this._mixer._isActiveAction(this)}startAt(e){return this._startTime=e,this}setLoop(e,t){return this.loop=e,this.repetitions=t,this}setEffectiveWeight(e){return this.weight=e,this._effectiveWeight=this.enabled?e:0,this.stopFading()}getEffectiveWeight(){return this._effectiveWeight}fadeIn(e){return this._scheduleFading(e,0,1)}fadeOut(e){return this._scheduleFading(e,1,0)}crossFadeFrom(e,t,i=!1){if(e.fadeOut(t),this.fadeIn(t),i===!0){let s=this._clip.duration,r=e._clip.duration,o=r/s,a=s/r;e._restoreTimeScale=e.timeScale,this._restoreTimeScale=this.timeScale,e.warp(1,o,t),this.warp(a,1,t)}return this}crossFadeTo(e,t,i=!1){return e.crossFadeFrom(this,t,i)}stopFading(){let e=this._weightInterpolant;return e!==null&&(this._weightInterpolant=null,this._mixer._takeBackControlInterpolant(e)),this}setEffectiveTimeScale(e){return this.timeScale=e,this._effectiveTimeScale=this.paused?0:e,this.stopWarping()}getEffectiveTimeScale(){return this._effectiveTimeScale}setDuration(e){return this.timeScale=this._clip.duration/e,this.stopWarping()}syncWith(e){return this.time=e.time,this.timeScale=e.timeScale,this.stopWarping()}halt(e){return this.warp(this._effectiveTimeScale,0,e)}warp(e,t,i){let s=this._mixer,r=s.time,o=this.timeScale,a=this._timeScaleInterpolant;a===null&&(a=s._lendControlInterpolant(),this._timeScaleInterpolant=a);let l=a.parameterPositions,c=a.sampleValues;return l[0]=r,l[1]=r+i,c[0]=e/o,c[1]=t/o,this}stopWarping(){let e=this._timeScaleInterpolant;return e!==null&&(this._timeScaleInterpolant=null,this._mixer._takeBackControlInterpolant(e)),this._restoreTimeScale=null,this}getMixer(){return this._mixer}getClip(){return this._clip}getRoot(){return this._localRoot||this._mixer._root}_update(e,t,i,s){if(!this.enabled){this._updateWeight(e);return}let r=this._startTime;if(r!==null){let l=(e-r)*i;l<0||i===0?t=0:(this._startTime=null,t=i*l)}t*=this._updateTimeScale(e);let o=this._updateTime(t),a=this._updateWeight(e);if(a>0){let l=this._interpolants,c=this._propertyBindings;switch(this.blendMode){case Mg:for(let h=0,d=l.length;h!==d;++h)l[h].evaluate(o),c[h].accumulateAdditive(a);break;case qh:default:for(let h=0,d=l.length;h!==d;++h)l[h].evaluate(o),c[h].accumulate(s,a)}}}_updateWeight(e){let t=0;if(this.enabled){t=this.weight;let i=this._weightInterpolant;if(i!==null){let s=i.evaluate(e)[0];t*=s,e>i.parameterPositions[1]&&(this.stopFading(),s===0&&(this.enabled=!1))}}return this._effectiveWeight=t,t}_updateTimeScale(e){let t=0;if(!this.paused){t=this.timeScale;let i=this._timeScaleInterpolant;if(i!==null){let s=i.evaluate(e)[0];t*=s,e>i.parameterPositions[1]&&(t===0?this.paused=!0:(this._restoreTimeScale!==null&&(t=this._restoreTimeScale),this.timeScale=t),this.stopWarping())}}return this._effectiveTimeScale=t,t}_updateTime(e){let t=this._clip.duration,i=this.loop,s=this.time+e,r=this._loopCount,o=i===yg;if(e===0)return r===-1?s:o&&(r&1)===1?t-s:s;if(i===vg){r===-1&&(this._loopCount=0,this._setEndings(!0,!0,!1));e:{if(s>=t)s=t;else if(s<0)s=0;else{this.time=s;break e}this.clampWhenFinished?this.paused=!0:this.enabled=!1,this.time=s,this._mixer.dispatchEvent({type:"finished",action:this,direction:e<0?-1:1})}}else{if(r===-1&&(e>=0?(r=0,this._setEndings(!0,this.repetitions===0,o)):this._setEndings(this.repetitions===0,!0,o)),s>=t||s<0){let a=Math.floor(s/t);s-=t*a,r+=Math.abs(a);let l=this.repetitions-r;if(l<=0)this.clampWhenFinished?this.paused=!0:this.enabled=!1,s=e>0?t:0,this.time=s,this._mixer.dispatchEvent({type:"finished",action:this,direction:e>0?1:-1});else{if(l===1){let c=e<0;this._setEndings(c,!c,o)}else this._setEndings(!1,!1,o);this._loopCount=r,this.time=s,this._mixer.dispatchEvent({type:"loop",action:this,loopDelta:a})}}else this._loopCount=r,this.time=s;if(o&&(r&1)===1)return t-s}return s}_setEndings(e,t,i){let s=this._interpolantSettings;i?(s.endingStart=br,s.endingEnd=br):(e?s.endingStart=this.zeroSlopeAtStart?br:Sr:s.endingStart=Ba,t?s.endingEnd=this.zeroSlopeAtEnd?br:Sr:s.endingEnd=Ba)}_scheduleFading(e,t,i){let s=this._mixer,r=s.time,o=this._weightInterpolant;o===null&&(o=s._lendControlInterpolant(),this._weightInterpolant=o);let a=o.parameterPositions,l=o.sampleValues;return a[0]=r,l[0]=t,a[1]=r+e,l[1]=i,this}},HM=new Float32Array(1),ll=class extends mi{constructor(e){super(),this._root=e,this._initMemoryManager(),this._accuIndex=0,this.time=0,this.timeScale=1,typeof __THREE_DEVTOOLS__<"u"&&__THREE_DEVTOOLS__.dispatchEvent(new CustomEvent("observe",{detail:this}))}_bindAction(e,t){let i=e._localRoot||this._root,s=e._clip.tracks,r=s.length,o=e._propertyBindings,a=e._interpolants,l=i.uuid,c=this._bindingsByRootAndName,h=c[l];h===void 0&&(h={},c[l]=h);for(let d=0;d!==r;++d){let u=s[d],f=u.name,p=h[f];if(p!==void 0)++p.referenceCount,o[d]=p;else{if(p=o[d],p!==void 0){p._cacheIndex===null&&(++p.referenceCount,this._addInactiveBinding(p,l,f));continue}let _=t&&t._propertyBindings[d].binding.parsedPath;p=new ih(St.create(i,f,_),u.ValueTypeName,u.getValueSize()),++p.referenceCount,this._addInactiveBinding(p,l,f),o[d]=p}a[d].resultBuffer=p.buffer}}_activateAction(e){if(!this._isActiveAction(e)){if(e._cacheIndex===null){let i=(e._localRoot||this._root).uuid,s=e._clip.uuid,r=this._actionsByClip[s];this._bindAction(e,r&&r.knownActions[0]),this._addInactiveAction(e,s,i)}let t=e._propertyBindings;for(let i=0,s=t.length;i!==s;++i){let r=t[i];r.useCount++===0&&(this._lendBinding(r),r.saveOriginalState())}this._lendAction(e)}}_deactivateAction(e){if(this._isActiveAction(e)){let t=e._propertyBindings;for(let i=0,s=t.length;i!==s;++i){let r=t[i];--r.useCount===0&&(r.restoreOriginalState(),this._takeBackBinding(r))}this._takeBackAction(e)}}_initMemoryManager(){this._actions=[],this._nActiveActions=0,this._actionsByClip={},this._bindings=[],this._nActiveBindings=0,this._bindingsByRootAndName={},this._controlInterpolants=[],this._nActiveControlInterpolants=0;let e=this;this.stats={actions:{get total(){return e._actions.length},get inUse(){return e._nActiveActions}},bindings:{get total(){return e._bindings.length},get inUse(){return e._nActiveBindings}},controlInterpolants:{get total(){return e._controlInterpolants.length},get inUse(){return e._nActiveControlInterpolants}}}}_isActiveAction(e){let t=e._cacheIndex;return t!==null&&t<this._nActiveActions}_addInactiveAction(e,t,i){let s=this._actions,r=this._actionsByClip,o=r[t];if(o===void 0)o={knownActions:[e],actionByRoot:{}},e._byClipCacheIndex=0,r[t]=o;else{let a=o.knownActions;e._byClipCacheIndex=a.length,a.push(e)}e._cacheIndex=s.length,s.push(e),o.actionByRoot[i]=e}_removeInactiveAction(e){let t=this._actions,i=t[t.length-1],s=e._cacheIndex;i._cacheIndex=s,t[s]=i,t.pop(),e._cacheIndex=null;let r=e._clip.uuid,o=this._actionsByClip,a=o[r],l=a.knownActions,c=l[l.length-1],h=e._byClipCacheIndex;c._byClipCacheIndex=h,l[h]=c,l.pop(),e._byClipCacheIndex=null;let d=a.actionByRoot,u=(e._localRoot||this._root).uuid;delete d[u],l.length===0&&delete o[r],this._removeInactiveBindingsForAction(e)}_removeInactiveBindingsForAction(e){let t=e._propertyBindings;for(let i=0,s=t.length;i!==s;++i){let r=t[i];--r.referenceCount===0&&this._removeInactiveBinding(r)}}_lendAction(e){let t=this._actions,i=e._cacheIndex,s=this._nActiveActions++,r=t[s];e._cacheIndex=s,t[s]=e,r._cacheIndex=i,t[i]=r}_takeBackAction(e){let t=this._actions,i=e._cacheIndex,s=--this._nActiveActions,r=t[s];e._cacheIndex=s,t[s]=e,r._cacheIndex=i,t[i]=r}_addInactiveBinding(e,t,i){let s=this._bindingsByRootAndName,r=this._bindings,o=s[t];o===void 0&&(o={},s[t]=o),o[i]=e,e._cacheIndex=r.length,r.push(e)}_removeInactiveBinding(e){let t=this._bindings,i=e.binding,s=i.rootNode.uuid,r=i.path,o=this._bindingsByRootAndName,a=o[s],l=t[t.length-1],c=e._cacheIndex;l._cacheIndex=c,t[c]=l,t.pop(),delete a[r],Object.keys(a).length===0&&delete o[s]}_lendBinding(e){let t=this._bindings,i=e._cacheIndex,s=this._nActiveBindings++,r=t[s];e._cacheIndex=s,t[s]=e,r._cacheIndex=i,t[i]=r}_takeBackBinding(e){let t=this._bindings,i=e._cacheIndex,s=--this._nActiveBindings,r=t[s];e._cacheIndex=s,t[s]=e,r._cacheIndex=i,t[i]=r}_lendControlInterpolant(){let e=this._controlInterpolants,t=this._nActiveControlInterpolants++,i=e[t];return i===void 0&&(i=new Qa(new Float32Array(2),new Float32Array(2),1,HM),i.__cacheIndex=t,e[t]=i),i}_takeBackControlInterpolant(e){let t=this._controlInterpolants,i=e.__cacheIndex,s=--this._nActiveControlInterpolants,r=t[s];e.__cacheIndex=s,t[s]=e,r.__cacheIndex=i,t[i]=r}clipAction(e,t,i){let s=t||this._root,r=s.uuid,o=typeof e=="string"?Us.findByName(s,e):e,a=o!==null?o.uuid:e,l=this._actionsByClip[a],c=null;if(i===void 0&&(o!==null?i=o.blendMode:i=qh),l!==void 0){let d=l.actionByRoot[r];if(d!==void 0&&d.blendMode===i)return d;c=l.knownActions[0],o===null&&(o=c._clip)}if(o===null)return null;let h=new sh(this,o,t,i);return this._bindAction(h,c),this._addInactiveAction(h,a,r),h}existingAction(e,t){let i=t||this._root,s=i.uuid,r=typeof e=="string"?Us.findByName(i,e):e,o=r?r.uuid:e,a=this._actionsByClip[o];return a!==void 0&&a.actionByRoot[s]||null}stopAllAction(){let e=this._actions,t=this._nActiveActions;for(let i=t-1;i>=0;--i)e[i].stop();return this}update(e){e*=this.timeScale;let t=this._actions,i=this._nActiveActions,s=this.time+=e,r=Math.sign(e),o=this._accuIndex^=1;for(let c=0;c!==i;++c)t[c]._update(s,e,r,o);let a=this._bindings,l=this._nActiveBindings;for(let c=0;c!==l;++c)a[c].apply(o);return this}setTime(e){this.time=0;for(let t=0;t<this._actions.length;t++)this._actions[t].time=0;return this.update(e)}getRoot(){return this._root}uncacheClip(e){let t=this._actions,i=e.uuid,s=this._actionsByClip,r=s[i];if(r!==void 0){let o=r.knownActions;for(let a=0,l=o.length;a!==l;++a){let c=o[a];this._deactivateAction(c);let h=c._cacheIndex,d=t[t.length-1];c._cacheIndex=null,c._byClipCacheIndex=null,d._cacheIndex=h,t[h]=d,t.pop(),this._removeInactiveBindingsForAction(c)}delete s[i]}}uncacheRoot(e){let t=e.uuid,i=this._actionsByClip;for(let o in i){let a=i[o].actionByRoot,l=a[t];l!==void 0&&(this._deactivateAction(l),this._removeInactiveAction(l))}let s=this._bindingsByRootAndName,r=s[t];if(r!==void 0)for(let o in r){let a=r[o];a.restoreOriginalState(),this._removeInactiveBinding(a)}}uncacheAction(e,t){let i=this.existingAction(e,t);i!==null&&(this._deactivateAction(i),this._removeInactiveAction(i))}};var Os=class{constructor(e,t,i,s,r,o=!1){this.isGLBufferAttribute=!0,this.name="",this.buffer=e,this.type=t,this.itemSize=i,this.elementSize=s,this.count=r,this.normalized=o,this.version=0}set needsUpdate(e){e===!0&&this.version++}setBuffer(e){return this.buffer=e,this}setType(e,t){return this.type=e,this.elementSize=t,this}setItemSize(e){return this.itemSize=e,this}setCount(e){return this.count=e,this}},q0=new Re,cl=class{constructor(e,t,i=0,s=1/0){this.ray=new $i(e,t),this.near=i,this.far=s,this.camera=null,this.layers=new Lo,this.params={Mesh:{},Line:{threshold:1},LOD:{},Points:{threshold:1},Sprite:{}}}set(e,t){this.ray.set(e,t)}setFromCamera(e,t){t.isPerspectiveCamera?(this.ray.origin.setFromMatrixPosition(t.matrixWorld),this.ray.direction.set(e.x,e.y,.5).unproject(t).sub(this.ray.origin).normalize(),this.camera=t):t.isOrthographicCamera?(this.ray.origin.set(e.x,e.y,t.projectionMatrix.elements[14]).unproject(t),this.ray.direction.set(0,0,-1).transformDirection(t.matrixWorld),this.camera=t):We("Raycaster: Unsupported camera type: "+t.type)}setFromXRController(e){return q0.identity().extractRotation(e.matrixWorld),this.ray.origin.setFromMatrixPosition(e.matrixWorld),this.ray.direction.set(0,0,-1).applyMatrix4(q0),this}intersectObject(e,t=!0,i=[]){return qd(e,this,i,t),i.sort(Y0),i}intersectObjects(e,t=!0,i=[]){for(let s=0,r=e.length;s<r;s++)qd(e[s],this,i,t);return i.sort(Y0),i}};function Y0(n,e){return n.distance-e.distance}function qd(n,e,t,i){let s=!0;if(n.layers.test(e.layers)&&n.raycast(e,t)===!1&&(s=!1),s===!0&&i===!0){let r=n.children;for(let o=0,a=r.length;o<a;o++)qd(r[o],e,t,!0)}}var Fo=class{constructor(e=1,t=0,i=0){this.radius=e,this.phi=t,this.theta=i}set(e,t,i){return this.radius=e,this.phi=t,this.theta=i,this}copy(e){return this.radius=e.radius,this.phi=e.phi,this.theta=e.theta,this}makeSafe(){return this.phi=nt(this.phi,1e-6,Math.PI-1e-6),this}setFromVector3(e){return this.setFromCartesianCoords(e.x,e.y,e.z)}setFromCartesianCoords(e,t,i){return this.radius=Math.sqrt(e*e+t*t+i*i),this.radius===0?(this.theta=0,this.phi=0):(this.theta=Math.atan2(e,i),this.phi=Math.acos(nt(t/this.radius,-1,1))),this}clone(){return new this.constructor().copy(this)}};var Uf=class Uf{constructor(e,t,i,s){this.elements=[1,0,0,1],e!==void 0&&this.set(e,t,i,s)}identity(){return this.set(1,0,0,1),this}fromArray(e,t=0){for(let i=0;i<4;i++)this.elements[i]=e[i+t];return this}set(e,t,i,s){let r=this.elements;return r[0]=e,r[2]=t,r[1]=i,r[3]=s,this}};Uf.prototype.isMatrix2=!0;var Yd=Uf;var hl=class extends ri{constructor(e=10,t=10,i=4473924,s=8947848){i=new _e(i),s=new _e(s);let r=t/2,o=e/t,a=e/2,l=[],c=[];for(let u=0,f=0,p=-a;u<=t;u++,p+=o){l.push(-a,0,p,a,0,p),l.push(p,0,-a,p,0,a);let _=u===r?i:s;_.toArray(c,f),f+=3,_.toArray(c,f),f+=3,_.toArray(c,f),f+=3,_.toArray(c,f),f+=3}let h=new Ke;h.setAttribute("position",new gt(l,3)),h.setAttribute("color",new gt(c,3));let d=new Ln({vertexColors:!0,toneMapped:!1});super(h,d),this.type="GridHelper"}dispose(){super.dispose(),this.geometry.dispose(),this.material.dispose()}};var ul=class extends ri{constructor(e=1){let t=[0,0,0,e,0,0,0,0,0,0,e,0,0,0,0,0,0,e],i=[1,0,0,1,.6,0,0,1,0,.6,1,0,0,0,1,0,.6,1],s=new Ke;s.setAttribute("position",new gt(t,3)),s.setAttribute("color",new gt(i,3));let r=new Ln({vertexColors:!0,toneMapped:!1});super(s,r),this.type="AxesHelper"}setColors(e,t,i){let s=new _e,r=this.geometry.attributes.color.array;return s.set(e),s.toArray(r,0),s.toArray(r,3),s.set(t),s.toArray(r,6),s.toArray(r,9),s.set(i),s.toArray(r,12),s.toArray(r,15),this.geometry.attributes.color.needsUpdate=!0,this}dispose(){super.dispose(),this.geometry.dispose(),this.material.dispose()}};var dl=class extends mi{constructor(e,t=null){super(),this.object=e,this.domElement=t,this.enabled=!0,this.state=-1,this.keys={},this.mouseButtons={LEFT:null,MIDDLE:null,RIGHT:null},this.touches={ONE:null,TWO:null}}connect(e){this.domElement!==null&&this.disconnect(),this.domElement=e}disconnect(){}dispose(){}update(){}};function Lf(n,e,t,i){let s=VM(i);switch(t){case ff:return n*e;case dh:return n*e/s.components*s.byteLength;case fh:return n*e/s.components*s.byteLength;case or:return n*e*2/s.components*s.byteLength;case ph:return n*e*2/s.components*s.byteLength;case pf:return n*e*3/s.components*s.byteLength;case vi:return n*e*4/s.components*s.byteLength;case mh:return n*e*4/s.components*s.byteLength;case pl:case ml:return Math.floor((n+3)/4)*Math.floor((e+3)/4)*8;case gl:case _l:return Math.floor((n+3)/4)*Math.floor((e+3)/4)*16;case _h:case xh:return Math.max(n,16)*Math.max(e,8)/4;case gh:case vh:return Math.max(n,8)*Math.max(e,8)/2;case yh:case Mh:case Sh:case bh:return Math.floor((n+3)/4)*Math.floor((e+3)/4)*8;case Eh:case vl:case Th:return Math.floor((n+3)/4)*Math.floor((e+3)/4)*16;case wh:return Math.floor((n+3)/4)*Math.floor((e+3)/4)*16;case Ah:return Math.floor((n+4)/5)*Math.floor((e+3)/4)*16;case Rh:return Math.floor((n+4)/5)*Math.floor((e+4)/5)*16;case Lh:return Math.floor((n+5)/6)*Math.floor((e+4)/5)*16;case Ch:return Math.floor((n+5)/6)*Math.floor((e+5)/6)*16;case Ih:return Math.floor((n+7)/8)*Math.floor((e+4)/5)*16;case Ph:return Math.floor((n+7)/8)*Math.floor((e+5)/6)*16;case Nh:return Math.floor((n+7)/8)*Math.floor((e+7)/8)*16;case Uh:return Math.floor((n+9)/10)*Math.floor((e+4)/5)*16;case Dh:return Math.floor((n+9)/10)*Math.floor((e+5)/6)*16;case Oh:return Math.floor((n+9)/10)*Math.floor((e+7)/8)*16;case Fh:return Math.floor((n+9)/10)*Math.floor((e+9)/10)*16;case Bh:return Math.floor((n+11)/12)*Math.floor((e+9)/10)*16;case kh:return Math.floor((n+11)/12)*Math.floor((e+11)/12)*16;case Hh:case Vh:case zh:return Math.ceil(n/4)*Math.ceil(e/4)*16;case Gh:case Wh:return Math.ceil(n/4)*Math.ceil(e/4)*8;case xl:case Xh:return Math.ceil(n/4)*Math.ceil(e/4)*16}throw new Error(`Unable to determine texture byte length for ${t} format.`)}function VM(n){switch(n){case Zn:case cf:return{byteLength:1,components:1};case zo:case hf:case Fi:return{byteLength:2,components:1};case hh:case uh:return{byteLength:2,components:4};case Oi:case ch:case oi:return{byteLength:4,components:1};case uf:case df:return{byteLength:4,components:3}}throw new Error(`THREE.TextureUtils: Unknown texture type ${n}.`)}typeof __THREE_DEVTOOLS__<"u"&&__THREE_DEVTOOLS__.dispatchEvent(new CustomEvent("register",{detail:{revision:"187"}}));typeof window<"u"&&(window.__THREE__?Oe("WARNING: Multiple instances of Three.js being imported."):window.__THREE__="187");function r_(){let n=null,e=!1,t=null,i=null;function s(r,o){i=n.requestAnimationFrame(s),t(r,o)}return{start:function(){e!==!0&&t!==null&&n!==null&&(i=n.requestAnimationFrame(s),e=!0)},stop:function(){n!==null&&n.cancelAnimationFrame(i),e=!1},setAnimationLoop:function(r){t=r},setContext:function(r){n=r}}}function zM(n){let e=new WeakMap;function t(a,l){let c=a.array,h=a.usage,d=c.byteLength,u=n.createBuffer();n.bindBuffer(l,u),n.bufferData(l,c,h),a.onUploadCallback();let f;if(c instanceof Float32Array)f=n.FLOAT;else if(typeof Float16Array<"u"&&c instanceof Float16Array)f=n.HALF_FLOAT;else if(c instanceof Uint16Array)a.isFloat16BufferAttribute?f=n.HALF_FLOAT:f=n.UNSIGNED_SHORT;else if(c instanceof Int16Array)f=n.SHORT;else if(c instanceof Uint32Array)f=n.UNSIGNED_INT;else if(c instanceof Int32Array)f=n.INT;else if(c instanceof Int8Array)f=n.BYTE;else if(c instanceof Uint8Array)f=n.UNSIGNED_BYTE;else if(c instanceof Uint8ClampedArray)f=n.UNSIGNED_BYTE;else throw new Error("THREE.WebGLAttributes: Unsupported buffer data format: "+c);return{buffer:u,type:f,bytesPerElement:c.BYTES_PER_ELEMENT,version:a.version,size:d}}function i(a,l,c){let h=l.array,d=l.updateRanges;if(n.bindBuffer(c,a),d.length===0)n.bufferSubData(c,0,h);else{d.sort((f,p)=>f.start-p.start);let u=0;for(let f=1;f<d.length;f++){let p=d[u],_=d[f];_.start<=p.start+p.count+1?p.count=Math.max(p.count,_.start+_.count-p.start):(++u,d[u]=_)}d.length=u+1;for(let f=0,p=d.length;f<p;f++){let _=d[f];n.bufferSubData(c,_.start*h.BYTES_PER_ELEMENT,h,_.start,_.count)}l.clearUpdateRanges()}l.onUploadCallback()}function s(a){return a.isInterleavedBufferAttribute&&(a=a.data),e.get(a)}function r(a){a.isInterleavedBufferAttribute&&(a=a.data);let l=e.get(a);l&&(n.deleteBuffer(l.buffer),e.delete(a))}function o(a,l){if(a.isInterleavedBufferAttribute&&(a=a.data),a.isGLBufferAttribute){let h=e.get(a);(!h||h.version<a.version)&&e.set(a,{buffer:a.buffer,type:a.type,bytesPerElement:a.elementSize,version:a.version});return}let c=e.get(a);if(c===void 0)e.set(a,t(a,l));else if(c.version<a.version){if(c.size!==a.array.byteLength)throw new Error("THREE.WebGLAttributes: The size of the buffer attribute's array buffer does not match the original size. Resizing buffer attributes is not supported.");i(c.buffer,a,l),c.version=a.version}}return{get:s,remove:r,update:o}}var GM=`#ifdef USE_ALPHAHASH
	if ( diffuseColor.a < getAlphaHashThreshold( vPosition ) ) discard;
#endif`,WM=`#ifdef USE_ALPHAHASH
	const float ALPHA_HASH_SCALE = 0.05;
	float hash2D( vec2 value ) {
		return fract( 1.0e4 * sin( 17.0 * value.x + 0.1 * value.y ) * ( 0.1 + abs( sin( 13.0 * value.y + value.x ) ) ) );
	}
	float hash3D( vec3 value ) {
		return hash2D( vec2( hash2D( value.xy ), value.z ) );
	}
	float getAlphaHashThreshold( vec3 position ) {
		float maxDeriv = max(
			length( dFdx( position.xyz ) ),
			length( dFdy( position.xyz ) )
		);
		float pixScale = 1.0 / ( ALPHA_HASH_SCALE * maxDeriv );
		vec2 pixScales = vec2(
			exp2( floor( log2( pixScale ) ) ),
			exp2( ceil( log2( pixScale ) ) )
		);
		vec2 alpha = vec2(
			hash3D( floor( pixScales.x * position.xyz ) ),
			hash3D( floor( pixScales.y * position.xyz ) )
		);
		float lerpFactor = fract( log2( pixScale ) );
		float x = ( 1.0 - lerpFactor ) * alpha.x + lerpFactor * alpha.y;
		float a = min( lerpFactor, 1.0 - lerpFactor );
		vec3 cases = vec3(
			x * x / ( 2.0 * a * ( 1.0 - a ) ),
			( x - 0.5 * a ) / ( 1.0 - a ),
			1.0 - ( ( 1.0 - x ) * ( 1.0 - x ) / ( 2.0 * a * ( 1.0 - a ) ) )
		);
		float threshold = ( x < ( 1.0 - a ) )
			? ( ( x < a ) ? cases.x : cases.y )
			: cases.z;
		return clamp( threshold , 1.0e-6, 1.0 );
	}
#endif`,XM=`#ifdef USE_ALPHAMAP
	diffuseColor.a *= texture2D( alphaMap, vAlphaMapUv ).g;
#endif`,qM=`#ifdef USE_ALPHAMAP
	uniform sampler2D alphaMap;
#endif`,YM=`#ifdef USE_ALPHATEST
	#ifdef ALPHA_TO_COVERAGE
	diffuseColor.a = smoothstep( alphaTest, alphaTest + fwidth( diffuseColor.a ), diffuseColor.a );
	if ( diffuseColor.a == 0.0 ) discard;
	#else
	if ( diffuseColor.a < alphaTest ) discard;
	#endif
#endif`,jM=`#ifdef USE_ALPHATEST
	uniform float alphaTest;
#endif`,$M=`#ifdef USE_AOMAP
	float ambientOcclusion = ( texture2D( aoMap, vAoMapUv ).r - 1.0 ) * aoMapIntensity + 1.0;
	reflectedLight.indirectDiffuse *= ambientOcclusion;
	#if defined( USE_CLEARCOAT ) 
		clearcoatSpecularIndirect *= ambientOcclusion;
	#endif
	#if defined( USE_SHEEN ) 
		sheenSpecularIndirect *= ambientOcclusion;
	#endif
	#if defined( USE_ENVMAP ) && defined( STANDARD )
		float dotNV = saturate( dot( geometryNormal, geometryViewDir ) );
		reflectedLight.indirectSpecular *= computeSpecularOcclusion( dotNV, ambientOcclusion, material.roughness );
	#endif
#endif`,ZM=`#ifdef USE_AOMAP
	uniform sampler2D aoMap;
	uniform float aoMapIntensity;
#endif`,KM=`#ifdef USE_BATCHING
	#if ! defined( GL_ANGLE_multi_draw )
	#define gl_DrawID _gl_DrawID
	uniform int _gl_DrawID;
	#endif
	uniform highp sampler2D batchingTexture;
	uniform highp usampler2D batchingIdTexture;
	mat4 getBatchingMatrix( const in float i ) {
		int size = textureSize( batchingTexture, 0 ).x;
		int j = int( i ) * 4;
		int x = j % size;
		int y = j / size;
		vec4 v1 = texelFetch( batchingTexture, ivec2( x, y ), 0 );
		vec4 v2 = texelFetch( batchingTexture, ivec2( x + 1, y ), 0 );
		vec4 v3 = texelFetch( batchingTexture, ivec2( x + 2, y ), 0 );
		vec4 v4 = texelFetch( batchingTexture, ivec2( x + 3, y ), 0 );
		return mat4( v1, v2, v3, v4 );
	}
	float getIndirectIndex( const in int i ) {
		int size = textureSize( batchingIdTexture, 0 ).x;
		int x = i % size;
		int y = i / size;
		return float( texelFetch( batchingIdTexture, ivec2( x, y ), 0 ).r );
	}
#endif
#ifdef USE_BATCHING_COLOR
	uniform sampler2D batchingColorTexture;
	vec4 getBatchingColor( const in float i ) {
		int size = textureSize( batchingColorTexture, 0 ).x;
		int j = int( i );
		int x = j % size;
		int y = j / size;
		return texelFetch( batchingColorTexture, ivec2( x, y ), 0 );
	}
#endif`,JM=`#ifdef USE_BATCHING
	mat4 batchingMatrix = getBatchingMatrix( getIndirectIndex( gl_DrawID ) );
#endif`,QM=`vec3 transformed = vec3( position );
#ifdef USE_ALPHAHASH
	vPosition = vec3( position );
#endif`,eE=`vec3 objectNormal = vec3( normal );
#ifdef USE_TANGENT
	vec3 objectTangent = vec3( tangent.xyz );
#endif`,tE=`float G_BlinnPhong_Implicit( ) {
	return 0.25;
}
float D_BlinnPhong( const in float shininess, const in float dotNH ) {
	return RECIPROCAL_PI * ( shininess * 0.5 + 1.0 ) * pow( dotNH, shininess );
}
vec3 BRDF_BlinnPhong( const in vec3 lightDir, const in vec3 viewDir, const in vec3 normal, const in vec3 specularColor, const in float shininess ) {
	vec3 halfDir = normalize( lightDir + viewDir );
	float dotNH = saturate( dot( normal, halfDir ) );
	float dotVH = saturate( dot( viewDir, halfDir ) );
	vec3 F = F_Schlick( specularColor, 1.0, dotVH );
	float G = G_BlinnPhong_Implicit( );
	float D = D_BlinnPhong( shininess, dotNH );
	return F * ( G * D );
} // validated`,nE=`#ifdef USE_IRIDESCENCE
	const mat3 XYZ_TO_REC709 = mat3(
		 3.2404542, -0.9692660,  0.0556434,
		-1.5371385,  1.8760108, -0.2040259,
		-0.4985314,  0.0415560,  1.0572252
	);
	vec3 Fresnel0ToIor( vec3 fresnel0 ) {
		vec3 sqrtF0 = sqrt( fresnel0 );
		return ( vec3( 1.0 ) + sqrtF0 ) / ( vec3( 1.0 ) - sqrtF0 );
	}
	vec3 IorToFresnel0( vec3 transmittedIor, float incidentIor ) {
		return pow2( ( transmittedIor - vec3( incidentIor ) ) / ( transmittedIor + vec3( incidentIor ) ) );
	}
	float IorToFresnel0( float transmittedIor, float incidentIor ) {
		return pow2( ( transmittedIor - incidentIor ) / ( transmittedIor + incidentIor ));
	}
	vec3 evalSensitivity( float OPD, vec3 shift ) {
		float phase = 2.0 * PI * OPD * 1.0e-9;
		vec3 val = vec3( 5.4856e-13, 4.4201e-13, 5.2481e-13 );
		vec3 pos = vec3( 1.6810e+06, 1.7953e+06, 2.2084e+06 );
		vec3 var = vec3( 4.3278e+09, 9.3046e+09, 6.6121e+09 );
		vec3 xyz = val * sqrt( 2.0 * PI * var ) * cos( pos * phase + shift ) * exp( - pow2( phase ) * var );
		xyz.x += 9.7470e-14 * sqrt( 2.0 * PI * 4.5282e+09 ) * cos( 2.2399e+06 * phase + shift[ 0 ] ) * exp( - 4.5282e+09 * pow2( phase ) );
		xyz /= 1.0685e-7;
		vec3 rgb = XYZ_TO_REC709 * xyz;
		return rgb;
	}
	vec3 evalIridescence( float outsideIOR, float eta2, float cosTheta1, float thinFilmThickness, vec3 baseF0 ) {
		vec3 I;
		float iridescenceIOR = mix( outsideIOR, eta2, smoothstep( 0.0, 0.03, thinFilmThickness ) );
		float sinTheta2Sq = pow2( outsideIOR / iridescenceIOR ) * ( 1.0 - pow2( cosTheta1 ) );
		float cosTheta2Sq = 1.0 - sinTheta2Sq;
		if ( cosTheta2Sq < 0.0 ) {
			return vec3( 1.0 );
		}
		float cosTheta2 = sqrt( cosTheta2Sq );
		float R0 = IorToFresnel0( iridescenceIOR, outsideIOR );
		float R12 = F_Schlick( R0, 1.0, cosTheta1 );
		float T121 = 1.0 - R12;
		float phi12 = 0.0;
		if ( iridescenceIOR < outsideIOR ) phi12 = PI;
		float phi21 = PI - phi12;
		vec3 baseIOR = Fresnel0ToIor( clamp( baseF0, 0.0, 0.9999 ) );		vec3 R1 = IorToFresnel0( baseIOR, iridescenceIOR );
		vec3 R23 = F_Schlick( R1, 1.0, cosTheta2 );
		vec3 phi23 = vec3( 0.0 );
		if ( baseIOR[ 0 ] < iridescenceIOR ) phi23[ 0 ] = PI;
		if ( baseIOR[ 1 ] < iridescenceIOR ) phi23[ 1 ] = PI;
		if ( baseIOR[ 2 ] < iridescenceIOR ) phi23[ 2 ] = PI;
		float OPD = 2.0 * iridescenceIOR * thinFilmThickness * cosTheta2;
		vec3 phi = vec3( phi21 ) + phi23;
		vec3 R123 = clamp( R12 * R23, 1e-5, 0.9999 );
		vec3 r123 = sqrt( R123 );
		vec3 Rs = pow2( T121 ) * R23 / ( vec3( 1.0 ) - R123 );
		vec3 C0 = R12 + Rs;
		I = C0;
		vec3 Cm = Rs - T121;
		for ( int m = 1; m <= 2; ++ m ) {
			Cm *= r123;
			vec3 Sm = 2.0 * evalSensitivity( float( m ) * OPD, float( m ) * phi );
			I += Cm * Sm;
		}
		return max( I, vec3( 0.0 ) );
	}
#endif`,iE=`#ifdef USE_BUMPMAP
	uniform sampler2D bumpMap;
	uniform float bumpScale;
	vec2 dHdxy_fwd() {
		vec2 dSTdx = dFdx( vBumpMapUv );
		vec2 dSTdy = dFdy( vBumpMapUv );
		float Hll = bumpScale * texture2D( bumpMap, vBumpMapUv ).x;
		float dBx = bumpScale * texture2D( bumpMap, vBumpMapUv + dSTdx ).x - Hll;
		float dBy = bumpScale * texture2D( bumpMap, vBumpMapUv + dSTdy ).x - Hll;
		return vec2( dBx, dBy );
	}
	vec3 perturbNormalArb( vec3 surf_pos, vec3 surf_norm, vec2 dHdxy, float faceDirection ) {
		vec3 vSigmaX = normalize( dFdx( surf_pos.xyz ) );
		vec3 vSigmaY = normalize( dFdy( surf_pos.xyz ) );
		vec3 vN = surf_norm;
		vec3 R1 = cross( vSigmaY, vN );
		vec3 R2 = cross( vN, vSigmaX );
		float fDet = dot( vSigmaX, R1 ) * faceDirection;
		vec3 vGrad = sign( fDet ) * ( dHdxy.x * R1 + dHdxy.y * R2 );
		return normalize( abs( fDet ) * surf_norm - vGrad );
	}
#endif`,sE=`#if NUM_CLIPPING_PLANES > 0
	vec4 plane;
	#ifdef ALPHA_TO_COVERAGE
		float distanceToPlane, distanceGradient;
		float clipOpacity = 1.0;
		#pragma unroll_loop_start
		for ( int i = 0; i < UNION_CLIPPING_PLANES; i ++ ) {
			plane = clippingPlanes[ i ];
			distanceToPlane = - dot( vClipPosition, plane.xyz ) + plane.w;
			distanceGradient = fwidth( distanceToPlane ) / 2.0;
			clipOpacity *= smoothstep( - distanceGradient, distanceGradient, distanceToPlane );
			if ( clipOpacity == 0.0 ) discard;
		}
		#pragma unroll_loop_end
		#if UNION_CLIPPING_PLANES < NUM_CLIPPING_PLANES
			float unionClipOpacity = 1.0;
			#pragma unroll_loop_start
			for ( int i = UNION_CLIPPING_PLANES; i < NUM_CLIPPING_PLANES; i ++ ) {
				plane = clippingPlanes[ i ];
				distanceToPlane = - dot( vClipPosition, plane.xyz ) + plane.w;
				distanceGradient = fwidth( distanceToPlane ) / 2.0;
				unionClipOpacity *= 1.0 - smoothstep( - distanceGradient, distanceGradient, distanceToPlane );
			}
			#pragma unroll_loop_end
			clipOpacity *= 1.0 - unionClipOpacity;
		#endif
		diffuseColor.a *= clipOpacity;
		if ( diffuseColor.a == 0.0 ) discard;
	#else
		#pragma unroll_loop_start
		for ( int i = 0; i < UNION_CLIPPING_PLANES; i ++ ) {
			plane = clippingPlanes[ i ];
			if ( dot( vClipPosition, plane.xyz ) > plane.w ) discard;
		}
		#pragma unroll_loop_end
		#if UNION_CLIPPING_PLANES < NUM_CLIPPING_PLANES
			bool clipped = true;
			#pragma unroll_loop_start
			for ( int i = UNION_CLIPPING_PLANES; i < NUM_CLIPPING_PLANES; i ++ ) {
				plane = clippingPlanes[ i ];
				clipped = ( dot( vClipPosition, plane.xyz ) > plane.w ) && clipped;
			}
			#pragma unroll_loop_end
			if ( clipped ) discard;
		#endif
	#endif
#endif`,rE=`#if NUM_CLIPPING_PLANES > 0
	varying vec3 vClipPosition;
	uniform vec4 clippingPlanes[ NUM_CLIPPING_PLANES ];
#endif`,oE=`#if NUM_CLIPPING_PLANES > 0
	varying vec3 vClipPosition;
#endif`,aE=`#if NUM_CLIPPING_PLANES > 0
	vClipPosition = - mvPosition.xyz;
#endif`,lE=`#if defined( USE_COLOR ) || defined( USE_COLOR_ALPHA )
	diffuseColor *= vColor;
#endif`,cE=`#if defined( USE_COLOR ) || defined( USE_COLOR_ALPHA )
	varying vec4 vColor;
#endif`,hE=`#if defined( USE_COLOR ) || defined( USE_COLOR_ALPHA ) || defined( USE_INSTANCING_COLOR ) || defined( USE_BATCHING_COLOR )
	varying vec4 vColor;
#endif`,uE=`#if defined( USE_COLOR ) || defined( USE_COLOR_ALPHA ) || defined( USE_INSTANCING_COLOR ) || defined( USE_BATCHING_COLOR )
	vColor = vec4( 1.0 );
#endif
#ifdef USE_COLOR_ALPHA
	vColor *= color;
#elif defined( USE_COLOR )
	vColor.rgb *= color;
#endif
#ifdef USE_INSTANCING_COLOR
	vColor.rgb *= instanceColor.rgb;
#endif
#ifdef USE_BATCHING_COLOR
	vColor *= getBatchingColor( getIndirectIndex( gl_DrawID ) );
#endif`,dE=`#define PI 3.141592653589793
#define PI2 6.283185307179586
#define PI_HALF 1.5707963267948966
#define RECIPROCAL_PI 0.3183098861837907
#define RECIPROCAL_PI2 0.15915494309189535
#define EPSILON 1e-6
#ifndef saturate
#define saturate( a ) clamp( a, 0.0, 1.0 )
#endif
#define whiteComplement( a ) ( 1.0 - saturate( a ) )
float pow2( const in float x ) { return x*x; }
vec3 pow2( const in vec3 x ) { return x*x; }
float pow3( const in float x ) { return x*x*x; }
float pow4( const in float x ) { float x2 = x*x; return x2*x2; }
float max3( const in vec3 v ) { return max( max( v.x, v.y ), v.z ); }
float average( const in vec3 v ) { return dot( v, vec3( 0.3333333 ) ); }
highp float rand( const in vec2 uv ) {
	const highp float a = 12.9898, b = 78.233, c = 43758.5453;
	highp float dt = dot( uv.xy, vec2( a,b ) ), sn = mod( dt, PI );
	return fract( sin( sn ) * c );
}
#ifdef HIGH_PRECISION
	float precisionSafeLength( vec3 v ) { return length( v ); }
#else
	float precisionSafeLength( vec3 v ) {
		float maxComponent = max3( abs( v ) );
		return length( v / maxComponent ) * maxComponent;
	}
#endif
struct IncidentLight {
	vec3 color;
	vec3 direction;
	bool visible;
};
struct ReflectedLight {
	vec3 directDiffuse;
	vec3 directSpecular;
	vec3 indirectDiffuse;
	vec3 indirectSpecular;
};
#ifdef USE_ALPHAHASH
	varying vec3 vPosition;
#endif
vec3 transformDirection( in vec3 dir, in mat4 matrix ) {
	return normalize( ( matrix * vec4( dir, 0.0 ) ).xyz );
}
#define inverseTransformDirection transformDirectionByInverseViewMatrix
vec3 transformNormalByInverseViewMatrix( in vec3 normal, in mat4 viewMatrix ) {
	return normalize( ( vec4( normal, 0.0 ) * viewMatrix ).xyz );
}
vec3 transformDirectionByInverseViewMatrix( in vec3 dir, in mat4 viewMatrix ) {
	return normalize( ( vec4( dir, 0.0 ) * viewMatrix ).xyz );
}
bool isPerspectiveMatrix( mat4 m ) {
	return m[ 2 ][ 3 ] == - 1.0;
}
vec2 equirectUv( in vec3 dir ) {
	float u = atan( dir.z, dir.x ) * RECIPROCAL_PI2 + 0.5;
	float v = asin( clamp( dir.y, - 1.0, 1.0 ) ) * RECIPROCAL_PI + 0.5;
	return vec2( u, v );
}
vec3 BRDF_Lambert( const in vec3 diffuseColor ) {
	return RECIPROCAL_PI * diffuseColor;
}
vec3 F_Schlick( const in vec3 f0, const in float f90, const in float dotVH ) {
	float fresnel = exp2( ( - 5.55473 * dotVH - 6.98316 ) * dotVH );
	return f0 * ( 1.0 - fresnel ) + ( f90 * fresnel );
}
float F_Schlick( const in float f0, const in float f90, const in float dotVH ) {
	float fresnel = exp2( ( - 5.55473 * dotVH - 6.98316 ) * dotVH );
	return f0 * ( 1.0 - fresnel ) + ( f90 * fresnel );
} // validated`,fE=`vec3 transformedNormal = objectNormal;
#ifdef USE_TANGENT
	vec3 transformedTangent = objectTangent;
#endif
#ifdef USE_BATCHING
	mat3 bm = mat3( batchingMatrix );
	transformedNormal /= vec3( dot( bm[ 0 ], bm[ 0 ] ), dot( bm[ 1 ], bm[ 1 ] ), dot( bm[ 2 ], bm[ 2 ] ) );
	transformedNormal = bm * transformedNormal;
	#ifdef USE_TANGENT
		transformedTangent = bm * transformedTangent;
	#endif
#endif
#ifdef USE_INSTANCING
	mat3 im = mat3( instanceMatrix );
	transformedNormal /= vec3( dot( im[ 0 ], im[ 0 ] ), dot( im[ 1 ], im[ 1 ] ), dot( im[ 2 ], im[ 2 ] ) );
	transformedNormal = im * transformedNormal;
	#ifdef USE_TANGENT
		transformedTangent = im * transformedTangent;
	#endif
#endif
transformedNormal = normalMatrix * transformedNormal;
#ifdef FLIP_SIDED
	transformedNormal = - transformedNormal;
#endif
#ifdef USE_TANGENT
	transformedTangent = ( modelViewMatrix * vec4( transformedTangent, 0.0 ) ).xyz;
#endif`,pE=`#ifdef USE_DISPLACEMENTMAP
	uniform sampler2D displacementMap;
	uniform float displacementScale;
	uniform float displacementBias;
#endif`,mE=`#ifdef USE_DISPLACEMENTMAP
	transformed += normalize( objectNormal ) * ( texture2D( displacementMap, vDisplacementMapUv ).x * displacementScale + displacementBias );
#endif`,gE=`#ifdef USE_EMISSIVEMAP
	vec4 emissiveColor = texture2D( emissiveMap, vEmissiveMapUv );
	#ifdef DECODE_VIDEO_TEXTURE_EMISSIVE
		emissiveColor = sRGBTransferEOTF( emissiveColor );
	#endif
	totalEmissiveRadiance *= emissiveColor.rgb;
#endif`,_E=`#ifdef USE_EMISSIVEMAP
	uniform sampler2D emissiveMap;
#endif`,vE="gl_FragColor = linearToOutputTexel( gl_FragColor );",xE=`vec4 LinearTransferOETF( in vec4 value ) {
	return value;
}
vec4 sRGBTransferEOTF( in vec4 value ) {
	return vec4( mix( pow( value.rgb * 0.9478672986 + vec3( 0.0521327014 ), vec3( 2.4 ) ), value.rgb * 0.0773993808, vec3( lessThanEqual( value.rgb, vec3( 0.04045 ) ) ) ), value.a );
}
vec4 sRGBTransferOETF( in vec4 value ) {
	return vec4( mix( pow( value.rgb, vec3( 0.41666 ) ) * 1.055 - vec3( 0.055 ), value.rgb * 12.92, vec3( lessThanEqual( value.rgb, vec3( 0.0031308 ) ) ) ), value.a );
}`,yE=`#ifdef USE_ENVMAP
	#ifdef ENV_WORLDPOS
		vec3 cameraToFrag;
		if ( isOrthographic ) {
			cameraToFrag = normalize( vec3( - viewMatrix[ 0 ][ 2 ], - viewMatrix[ 1 ][ 2 ], - viewMatrix[ 2 ][ 2 ] ) );
		} else {
			cameraToFrag = normalize( vWorldPosition - cameraPosition );
		}
		vec3 worldNormal = transformNormalByInverseViewMatrix( normal, viewMatrix );
		#ifdef ENVMAP_MODE_REFLECTION
			vec3 reflectVec = reflect( cameraToFrag, worldNormal );
		#else
			vec3 reflectVec = refract( cameraToFrag, worldNormal, refractionRatio );
		#endif
	#else
		vec3 reflectVec = vReflect;
	#endif
	#ifdef ENVMAP_TYPE_CUBE
		vec4 envColor = textureCube( envMap, envMapRotation * reflectVec );
		#ifdef ENVMAP_BLENDING_MULTIPLY
			outgoingLight = mix( outgoingLight, outgoingLight * envColor.xyz, specularStrength * reflectivity );
		#elif defined( ENVMAP_BLENDING_MIX )
			outgoingLight = mix( outgoingLight, envColor.xyz, specularStrength * reflectivity );
		#elif defined( ENVMAP_BLENDING_ADD )
			outgoingLight += envColor.xyz * specularStrength * reflectivity;
		#endif
	#endif
#endif`,ME=`#ifdef USE_ENVMAP
	uniform float envMapIntensity;
	uniform mat3 envMapRotation;
	uniform samplerCube envMap;
	#ifdef ENVMAP_TYPE_PMREM
		float roughnessToMip( const in float roughness ) {
			float r = clamp( roughness, 0.0, 1.0 );
			return ENVMAP_MAX_LOD * r * ( 2.0 - r );
		}
	#endif
#endif`,EE=`#ifdef USE_ENVMAP
	uniform float reflectivity;
	#if defined( USE_BUMPMAP ) || defined( USE_NORMALMAP ) || defined( PHONG ) || defined( LAMBERT )
		#define ENV_WORLDPOS
	#endif
	#ifdef ENV_WORLDPOS
		varying vec3 vWorldPosition;
		uniform float refractionRatio;
	#else
		varying vec3 vReflect;
	#endif
#endif`,SE=`#ifdef USE_ENVMAP
	#if defined( USE_BUMPMAP ) || defined( USE_NORMALMAP ) || defined( PHONG ) || defined( LAMBERT )
		#define ENV_WORLDPOS
	#endif
	#ifdef ENV_WORLDPOS
		
		varying vec3 vWorldPosition;
	#else
		varying vec3 vReflect;
		uniform float refractionRatio;
	#endif
#endif`,bE=`#ifdef USE_ENVMAP
	#ifdef ENV_WORLDPOS
		vWorldPosition = worldPosition.xyz;
	#else
		vec3 cameraToVertex;
		if ( isOrthographic ) {
			cameraToVertex = normalize( vec3( - viewMatrix[ 0 ][ 2 ], - viewMatrix[ 1 ][ 2 ], - viewMatrix[ 2 ][ 2 ] ) );
		} else {
			cameraToVertex = normalize( worldPosition.xyz - cameraPosition );
		}
		vec3 worldNormal = transformNormalByInverseViewMatrix( transformedNormal, viewMatrix );
		#ifdef ENVMAP_MODE_REFLECTION
			vReflect = reflect( cameraToVertex, worldNormal );
		#else
			vReflect = refract( cameraToVertex, worldNormal, refractionRatio );
		#endif
	#endif
#endif`,TE=`#ifdef USE_FOG
	vFogDepth = - mvPosition.z;
#endif`,wE=`#ifdef USE_FOG
	varying float vFogDepth;
#endif`,AE=`#ifdef USE_FOG
	#ifdef FOG_EXP2
		float fogFactor = 1.0 - exp( - fogDensity * fogDensity * vFogDepth * vFogDepth );
	#else
		float fogFactor = smoothstep( fogNear, fogFar, vFogDepth );
	#endif
	gl_FragColor.rgb = mix( gl_FragColor.rgb, fogColor, fogFactor );
#endif`,RE=`#ifdef USE_FOG
	uniform vec3 fogColor;
	varying float vFogDepth;
	#ifdef FOG_EXP2
		uniform float fogDensity;
	#else
		uniform float fogNear;
		uniform float fogFar;
	#endif
#endif`,LE=`#ifdef USE_GRADIENTMAP
	uniform sampler2D gradientMap;
#endif
vec3 getGradientIrradiance( vec3 normal, vec3 lightDirection ) {
	float dotNL = dot( normal, lightDirection );
	vec2 coord = vec2( dotNL * 0.5 + 0.5, 0.0 );
	#ifdef USE_GRADIENTMAP
		return vec3( texture2D( gradientMap, coord ).r );
	#else
		vec2 fw = fwidth( coord ) * 0.5;
		return mix( vec3( 0.7 ), vec3( 1.0 ), smoothstep( 0.7 - fw.x, 0.7 + fw.x, coord.x ) );
	#endif
}`,CE=`#ifdef USE_LIGHTMAP
	uniform sampler2D lightMap;
	uniform float lightMapIntensity;
#endif`,IE=`LambertMaterial material;
material.diffuseColor = diffuseColor.rgb;
material.specularStrength = specularStrength;`,PE=`varying vec3 vViewPosition;
struct LambertMaterial {
	vec3 diffuseColor;
	float specularStrength;
};
void RE_Direct_Lambert( const in IncidentLight directLight, const in vec3 geometryPosition, const in vec3 geometryNormal, const in vec3 geometryViewDir, const in vec3 geometryClearcoatNormal, const in LambertMaterial material, inout ReflectedLight reflectedLight ) {
	float dotNL = saturate( dot( geometryNormal, directLight.direction ) );
	vec3 irradiance = dotNL * directLight.color;
	reflectedLight.directDiffuse += irradiance * BRDF_Lambert( material.diffuseColor );
}
void RE_IndirectDiffuse_Lambert( const in vec3 irradiance, const in vec3 geometryPosition, const in vec3 geometryNormal, const in vec3 geometryViewDir, const in vec3 geometryClearcoatNormal, const in LambertMaterial material, inout ReflectedLight reflectedLight ) {
	reflectedLight.indirectDiffuse += irradiance * BRDF_Lambert( material.diffuseColor );
}
#define RE_Direct				RE_Direct_Lambert
#define RE_IndirectDiffuse		RE_IndirectDiffuse_Lambert`,NE=`uniform bool receiveShadow;
uniform vec3 ambientLightColor;
#if defined( USE_LIGHT_PROBES )
	uniform vec3 lightProbe[ 9 ];
#endif
vec3 shGetIrradianceAt( in vec3 normal, in vec3 shCoefficients[ 9 ] ) {
	float x = normal.x, y = normal.y, z = normal.z;
	vec3 result = shCoefficients[ 0 ] * 0.886227;
	result += shCoefficients[ 1 ] * 2.0 * 0.511664 * y;
	result += shCoefficients[ 2 ] * 2.0 * 0.511664 * z;
	result += shCoefficients[ 3 ] * 2.0 * 0.511664 * x;
	result += shCoefficients[ 4 ] * 2.0 * 0.429043 * x * y;
	result += shCoefficients[ 5 ] * 2.0 * 0.429043 * y * z;
	result += shCoefficients[ 6 ] * ( 0.743125 * z * z - 0.247708 );
	result += shCoefficients[ 7 ] * 2.0 * 0.429043 * x * z;
	result += shCoefficients[ 8 ] * 0.429043 * ( x * x - y * y );
	return result;
}
vec3 getLightProbeIrradiance( const in vec3 lightProbe[ 9 ], const in vec3 normal ) {
	vec3 worldNormal = transformNormalByInverseViewMatrix( normal, viewMatrix );
	vec3 irradiance = shGetIrradianceAt( worldNormal, lightProbe );
	return irradiance;
}
vec3 getAmbientLightIrradiance( const in vec3 ambientLightColor ) {
	vec3 irradiance = ambientLightColor;
	return irradiance;
}
float getDistanceAttenuation( const in float lightDistance, const in float cutoffDistance, const in float decayExponent ) {
	float distanceFalloff = 1.0 / max( pow( lightDistance, decayExponent ), 0.01 );
	if ( cutoffDistance > 0.0 ) {
		distanceFalloff *= pow2( saturate( 1.0 - pow4( lightDistance / cutoffDistance ) ) );
	}
	return distanceFalloff;
}
float getSpotAttenuation( const in float coneCosine, const in float penumbraCosine, const in float angleCosine ) {
	return smoothstep( coneCosine, penumbraCosine, angleCosine );
}
#if NUM_SUN_LIGHTS > 0
	struct SunLight {
		vec3 direction;
		vec3 color;
	};
	uniform SunLight sunLights[ NUM_SUN_LIGHTS ];
	void getSunLightInfo( const in SunLight sunLight, out IncidentLight light ) {
		light.color = sunLight.color;
		light.direction = sunLight.direction;
		light.visible = true;
	}
#endif
#if NUM_DIR_LIGHTS > 0
	struct DirectionalLight {
		vec3 direction;
		vec3 color;
	};
	uniform DirectionalLight directionalLights[ NUM_DIR_LIGHTS ];
	void getDirectionalLightInfo( const in DirectionalLight directionalLight, out IncidentLight light ) {
		light.color = directionalLight.color;
		light.direction = directionalLight.direction;
		light.visible = true;
	}
#endif
#if NUM_POINT_LIGHTS > 0
	struct PointLight {
		vec3 position;
		vec3 color;
		float distance;
		float decay;
	};
	uniform PointLight pointLights[ NUM_POINT_LIGHTS ];
	void getPointLightInfo( const in PointLight pointLight, const in vec3 geometryPosition, out IncidentLight light ) {
		vec3 lVector = pointLight.position - geometryPosition;
		light.direction = normalize( lVector );
		float lightDistance = length( lVector );
		light.color = pointLight.color;
		light.color *= getDistanceAttenuation( lightDistance, pointLight.distance, pointLight.decay );
		light.visible = ( light.color != vec3( 0.0 ) );
	}
#endif
#if NUM_SPOT_LIGHTS > 0
	struct SpotLight {
		vec3 position;
		vec3 direction;
		vec3 color;
		float distance;
		float decay;
		float coneCos;
		float penumbraCos;
	};
	uniform SpotLight spotLights[ NUM_SPOT_LIGHTS ];
	void getSpotLightInfo( const in SpotLight spotLight, const in vec3 geometryPosition, out IncidentLight light ) {
		vec3 lVector = spotLight.position - geometryPosition;
		light.direction = normalize( lVector );
		float angleCos = dot( light.direction, spotLight.direction );
		float spotAttenuation = getSpotAttenuation( spotLight.coneCos, spotLight.penumbraCos, angleCos );
		if ( spotAttenuation > 0.0 ) {
			float lightDistance = length( lVector );
			light.color = spotLight.color * spotAttenuation;
			light.color *= getDistanceAttenuation( lightDistance, spotLight.distance, spotLight.decay );
			light.visible = ( light.color != vec3( 0.0 ) );
		} else {
			light.color = vec3( 0.0 );
			light.visible = false;
		}
	}
#endif
#if NUM_RECT_AREA_LIGHTS > 0
	struct RectAreaLight {
		vec3 color;
		vec3 position;
		vec3 halfWidth;
		vec3 halfHeight;
	};
	uniform sampler2D ltc_1;	uniform sampler2D ltc_2;
	uniform RectAreaLight rectAreaLights[ NUM_RECT_AREA_LIGHTS ];
#endif
#if NUM_HEMI_LIGHTS > 0
	struct HemisphereLight {
		vec3 direction;
		vec3 skyColor;
		vec3 groundColor;
	};
	uniform HemisphereLight hemisphereLights[ NUM_HEMI_LIGHTS ];
	vec3 getHemisphereLightIrradiance( const in HemisphereLight hemiLight, const in vec3 normal ) {
		float dotNL = dot( normal, hemiLight.direction );
		float hemiDiffuseWeight = 0.5 * dotNL + 0.5;
		vec3 irradiance = mix( hemiLight.groundColor, hemiLight.skyColor, hemiDiffuseWeight );
		return irradiance;
	}
#endif
#include <lightprobes_pars_fragment>`,UE=`#ifdef USE_ENVMAP
	vec3 getIBLIrradiance( const in vec3 normal ) {
		#ifdef ENVMAP_TYPE_PMREM
			vec3 worldNormal = transformNormalByInverseViewMatrix( normal, viewMatrix );
			vec4 envMapColor = textureLod( envMap, envMapRotation * worldNormal, ENVMAP_MAX_LOD );
			return PI * envMapColor.rgb * envMapIntensity;
		#else
			return vec3( 0.0 );
		#endif
	}
	vec3 getIBLRadiance( const in vec3 viewDir, const in vec3 normal, const in float roughness ) {
		#ifdef ENVMAP_TYPE_PMREM
			vec3 reflectVec = reflect( - viewDir, normal );
			reflectVec = normalize( mix( reflectVec, normal, pow4( roughness ) ) );
			reflectVec = transformDirectionByInverseViewMatrix( reflectVec, viewMatrix );
			vec4 envMapColor = textureLod( envMap, envMapRotation * reflectVec, roughnessToMip( roughness ) );
			return envMapColor.rgb * envMapIntensity;
		#else
			return vec3( 0.0 );
		#endif
	}
	#ifdef USE_RETROREFLECTION
		vec3 getIBLRetroRadiance( const in vec3 viewDir, const in vec3 normal, const in float roughness ) {
			#ifdef ENVMAP_TYPE_PMREM
				vec3 retroVec = normalize( mix( viewDir, normal, pow4( roughness ) ) );
				retroVec = transformDirectionByInverseViewMatrix( retroVec, viewMatrix );
				vec4 envMapColor = textureLod( envMap, envMapRotation * retroVec, roughnessToMip( roughness ) );
				return envMapColor.rgb * envMapIntensity;
			#else
				return vec3( 0.0 );
			#endif
		}
	#endif
	#ifdef USE_ANISOTROPY
		vec3 getIBLAnisotropyRadiance( const in vec3 viewDir, const in vec3 normal, const in float roughness, const in vec3 bitangent, const in float anisotropy ) {
			#ifdef ENVMAP_TYPE_PMREM
				vec3 bentNormal = cross( bitangent, viewDir );
				bentNormal = normalize( cross( bentNormal, bitangent ) );
				bentNormal = normalize( mix( bentNormal, normal, pow2( pow2( 1.0 - anisotropy * ( 1.0 - roughness ) ) ) ) );
				return getIBLRadiance( viewDir, bentNormal, roughness );
			#else
				return vec3( 0.0 );
			#endif
		}
		#ifdef USE_RETROREFLECTION
			vec3 getIBLAnisotropyRetroRadiance( const in vec3 viewDir, const in vec3 normal, const in float roughness, const in vec3 bitangent, const in float anisotropy ) {
				#ifdef ENVMAP_TYPE_PMREM
					vec3 bentNormal = cross( bitangent, viewDir );
					bentNormal = normalize( cross( bentNormal, bitangent ) );
					bentNormal = normalize( mix( bentNormal, normal, pow2( pow2( 1.0 - anisotropy * ( 1.0 - roughness ) ) ) ) );
					return getIBLRetroRadiance( viewDir, bentNormal, roughness );
				#else
					return vec3( 0.0 );
				#endif
			}
		#endif
	#endif
#endif`,DE=`ToonMaterial material;
material.diffuseColor = diffuseColor.rgb;`,OE=`varying vec3 vViewPosition;
struct ToonMaterial {
	vec3 diffuseColor;
};
void RE_Direct_Toon( const in IncidentLight directLight, const in vec3 geometryPosition, const in vec3 geometryNormal, const in vec3 geometryViewDir, const in vec3 geometryClearcoatNormal, const in ToonMaterial material, inout ReflectedLight reflectedLight ) {
	vec3 irradiance = getGradientIrradiance( geometryNormal, directLight.direction ) * directLight.color;
	reflectedLight.directDiffuse += irradiance * BRDF_Lambert( material.diffuseColor );
}
void RE_IndirectDiffuse_Toon( const in vec3 irradiance, const in vec3 geometryPosition, const in vec3 geometryNormal, const in vec3 geometryViewDir, const in vec3 geometryClearcoatNormal, const in ToonMaterial material, inout ReflectedLight reflectedLight ) {
	reflectedLight.indirectDiffuse += irradiance * BRDF_Lambert( material.diffuseColor );
}
#define RE_Direct				RE_Direct_Toon
#define RE_IndirectDiffuse		RE_IndirectDiffuse_Toon`,FE=`BlinnPhongMaterial material;
material.diffuseColor = diffuseColor.rgb;
material.specularColor = specular;
material.specularShininess = shininess;
material.specularStrength = specularStrength;`,BE=`varying vec3 vViewPosition;
struct BlinnPhongMaterial {
	vec3 diffuseColor;
	vec3 specularColor;
	float specularShininess;
	float specularStrength;
};
void RE_Direct_BlinnPhong( const in IncidentLight directLight, const in vec3 geometryPosition, const in vec3 geometryNormal, const in vec3 geometryViewDir, const in vec3 geometryClearcoatNormal, const in BlinnPhongMaterial material, inout ReflectedLight reflectedLight ) {
	float dotNL = saturate( dot( geometryNormal, directLight.direction ) );
	vec3 irradiance = dotNL * directLight.color;
	reflectedLight.directDiffuse += irradiance * BRDF_Lambert( material.diffuseColor );
	reflectedLight.directSpecular += irradiance * BRDF_BlinnPhong( directLight.direction, geometryViewDir, geometryNormal, material.specularColor, material.specularShininess ) * material.specularStrength;
}
void RE_IndirectDiffuse_BlinnPhong( const in vec3 irradiance, const in vec3 geometryPosition, const in vec3 geometryNormal, const in vec3 geometryViewDir, const in vec3 geometryClearcoatNormal, const in BlinnPhongMaterial material, inout ReflectedLight reflectedLight ) {
	reflectedLight.indirectDiffuse += irradiance * BRDF_Lambert( material.diffuseColor );
}
#define RE_Direct				RE_Direct_BlinnPhong
#define RE_IndirectDiffuse		RE_IndirectDiffuse_BlinnPhong`,kE=`PhysicalMaterial material;
material.diffuseColor = diffuseColor.rgb;
material.diffuseContribution = diffuseColor.rgb * ( 1.0 - metalnessFactor );
material.metalness = metalnessFactor;
vec3 dxy = max( abs( dFdx( nonPerturbedNormal ) ), abs( dFdy( nonPerturbedNormal ) ) );
float geometryRoughness = max( max( dxy.x, dxy.y ), dxy.z );
material.roughness = max( roughnessFactor, 0.045 );
material.roughness += geometryRoughness;
material.roughness = min( material.roughness, 1.0 );
#ifdef USE_DIFFUSE_ROUGHNESS
	float diffuseRoughnessFactor = diffuseRoughness;
	#ifdef USE_DIFFUSE_ROUGHNESSMAP
		diffuseRoughnessFactor *= texture2D( diffuseRoughnessMap, vDiffuseRoughnessMapUv ).r;
	#endif
	material.diffuseRoughness = saturate( diffuseRoughnessFactor );
#endif
#ifdef IOR
	material.ior = ior;
	#ifdef USE_SPECULAR
		float specularIntensityFactor = specularIntensity;
		vec3 specularColorFactor = specularColor;
		#ifdef USE_SPECULAR_COLORMAP
			specularColorFactor *= texture2D( specularColorMap, vSpecularColorMapUv ).rgb;
		#endif
		#ifdef USE_SPECULAR_INTENSITYMAP
			specularIntensityFactor *= texture2D( specularIntensityMap, vSpecularIntensityMapUv ).a;
		#endif
		material.specularF90 = mix( specularIntensityFactor, 1.0, metalnessFactor );
	#else
		float specularIntensityFactor = 1.0;
		vec3 specularColorFactor = vec3( 1.0 );
		material.specularF90 = 1.0;
	#endif
	material.specularColor = min( pow2( ( material.ior - 1.0 ) / ( material.ior + 1.0 ) ) * specularColorFactor, vec3( 1.0 ) ) * specularIntensityFactor;
	material.specularColorBlended = mix( material.specularColor, diffuseColor.rgb, metalnessFactor );
#else
	material.specularColor = vec3( 0.04 );
	material.specularColorBlended = mix( material.specularColor, diffuseColor.rgb, metalnessFactor );
	material.specularF90 = 1.0;
#endif
#ifdef USE_CLEARCOAT
	material.clearcoat = clearcoat;
	material.clearcoatRoughness = clearcoatRoughness;
	material.clearcoatF0 = vec3( 0.04 );
	material.clearcoatF90 = 1.0;
	#ifdef USE_CLEARCOATMAP
		material.clearcoat *= texture2D( clearcoatMap, vClearcoatMapUv ).x;
	#endif
	#ifdef USE_CLEARCOAT_ROUGHNESSMAP
		material.clearcoatRoughness *= texture2D( clearcoatRoughnessMap, vClearcoatRoughnessMapUv ).y;
	#endif
	material.clearcoat = saturate( material.clearcoat );	material.clearcoatRoughness = max( material.clearcoatRoughness, 0.045 );
	material.clearcoatRoughness += geometryRoughness;
	material.clearcoatRoughness = min( material.clearcoatRoughness, 1.0 );
#endif
#ifdef USE_DISPERSION
	material.dispersion = dispersion;
#endif
#ifdef USE_RETROREFLECTION
	material.retroreflectivity = retroreflectivity;
#endif
#ifdef USE_IRIDESCENCE
	material.iridescence = iridescence;
	material.iridescenceIOR = iridescenceIOR;
	#ifdef USE_IRIDESCENCEMAP
		material.iridescence *= texture2D( iridescenceMap, vIridescenceMapUv ).r;
	#endif
	#ifdef USE_IRIDESCENCE_THICKNESSMAP
		material.iridescenceThickness = (iridescenceThicknessMaximum - iridescenceThicknessMinimum) * texture2D( iridescenceThicknessMap, vIridescenceThicknessMapUv ).g + iridescenceThicknessMinimum;
	#else
		material.iridescenceThickness = iridescenceThicknessMaximum;
	#endif
#endif
#ifdef USE_SHEEN
	material.sheenColor = sheenColor;
	#ifdef USE_SHEEN_COLORMAP
		material.sheenColor *= texture2D( sheenColorMap, vSheenColorMapUv ).rgb;
	#endif
	material.sheenRoughness = clamp( sheenRoughness, 0.0001, 1.0 );
	#ifdef USE_SHEEN_ROUGHNESSMAP
		material.sheenRoughness *= texture2D( sheenRoughnessMap, vSheenRoughnessMapUv ).a;
	#endif
#endif
#ifdef USE_ANISOTROPY
	#ifdef USE_ANISOTROPYMAP
		mat2 anisotropyMat = mat2( anisotropyVector.x, anisotropyVector.y, - anisotropyVector.y, anisotropyVector.x );
		vec3 anisotropyPolar = texture2D( anisotropyMap, vAnisotropyMapUv ).rgb;
		vec2 anisotropyV = anisotropyMat * normalize( 2.0 * anisotropyPolar.rg - vec2( 1.0 ) ) * anisotropyPolar.b;
	#else
		vec2 anisotropyV = anisotropyVector;
	#endif
	material.anisotropy = length( anisotropyV );
	if( material.anisotropy == 0.0 ) {
		anisotropyV = vec2( 1.0, 0.0 );
	} else {
		anisotropyV /= material.anisotropy;
		material.anisotropy = saturate( material.anisotropy );
	}
	material.alphaT = mix( pow2( material.roughness ), 1.0, pow2( material.anisotropy ) );
	material.anisotropyT = tbn[ 0 ] * anisotropyV.x + tbn[ 1 ] * anisotropyV.y;
	material.anisotropyB = tbn[ 1 ] * anisotropyV.x - tbn[ 0 ] * anisotropyV.y;
#endif`,HE=`uniform sampler2D dfgLUT;
struct PhysicalMaterial {
	vec3 diffuseColor;
	vec3 diffuseContribution;
	vec3 specularColor;
	vec3 specularColorBlended;
	float roughness;
	float metalness;
	float specularF90;
	float dispersion;
	vec2 dfg;
	vec3 multiScatteringCompensation;
	#ifdef USE_DIFFUSE_ROUGHNESS
		float diffuseRoughness;
	#endif
	#ifdef USE_RETROREFLECTION
		float retroreflectivity;
	#endif
	#ifdef USE_CLEARCOAT
		float clearcoat;
		float clearcoatRoughness;
		vec3 clearcoatF0;
		float clearcoatF90;
	#endif
	#ifdef USE_IRIDESCENCE
		float iridescence;
		float iridescenceIOR;
		float iridescenceThickness;
		vec3 iridescenceFresnel;
		vec3 iridescenceF0Dielectric;
		vec3 iridescenceF0Metallic;
	#endif
	#ifdef USE_SHEEN
		vec3 sheenColor;
		float sheenRoughness;
	#endif
	#ifdef IOR
		float ior;
	#endif
	#ifdef USE_TRANSMISSION
		float transmission;
		float transmissionAlpha;
		float thickness;
		float attenuationDistance;
		vec3 attenuationColor;
	#endif
	#ifdef USE_ANISOTROPY
		float anisotropy;
		float alphaT;
		vec3 anisotropyT;
		vec3 anisotropyB;
	#endif
};
vec3 clearcoatSpecularDirect = vec3( 0.0 );
vec3 clearcoatSpecularIndirect = vec3( 0.0 );
vec3 sheenSpecularDirect = vec3( 0.0 );
vec3 sheenSpecularIndirect = vec3(0.0 );
vec3 Schlick_to_F0( const in vec3 f, const in float f90, const in float dotVH ) {
    float x = clamp( 1.0 - dotVH, 0.0, 1.0 );
    float x2 = x * x;
    float x5 = clamp( x * x2 * x2, 0.0, 0.9999 );
    return ( f - vec3( f90 ) * x5 ) / ( 1.0 - x5 );
}
#ifdef USE_DIFFUSE_ROUGHNESS
	const float EON_EPSILON = 1e-7;
	float FON_DirectionalAlbedo( const in float mu, const in float roughness, const in float A ) {
		float muComp = 1.0 - mu;
		float gOverPi = muComp * ( 0.0571085289 + muComp * ( 0.491881867 + muComp * ( - 0.332181442 + muComp * 0.0714429953 ) ) );
		return A * ( 1.0 + roughness * gOverPi );
	}
	vec3 BRDF_EON( const in vec3 lightDir, const in vec3 viewDir, const in vec3 normal, const in vec3 diffuseColor, const in float roughness ) {
		vec3 rho = saturate( diffuseColor );
		if ( roughness <= EON_EPSILON ) return BRDF_Lambert( rho );
		float dotNL = saturate( dot( normal, lightDir ) );
		float dotNV = saturate( dot( normal, viewDir ) );
		float s = dot( lightDir, viewDir ) - dotNL * dotNV;
		float sOverT = ( s > 0.0 ) ? s / max( max( dotNL, dotNV ), EON_EPSILON ) : s;
		float A = 1.0 / ( 1.0 + ( 0.5 - 2.0 / ( 3.0 * PI ) ) * roughness );
		vec3 singleScatter = rho * RECIPROCAL_PI * A * ( 1.0 + roughness * sOverT );
		float averageAlbedo = A * ( 1.0 + ( 2.0 / 3.0 - 28.0 / ( 15.0 * PI ) ) * roughness );
		float albedoV = FON_DirectionalAlbedo( dotNV, roughness, A );
		float albedoL = FON_DirectionalAlbedo( dotNL, roughness, A );
		vec3 rhoMultiScatter = rho * rho * averageAlbedo / max( vec3( EON_EPSILON ), vec3( 1.0 ) - rho * ( 1.0 - averageAlbedo ) );
		vec3 multiScatter = rhoMultiScatter * RECIPROCAL_PI
			* max( EON_EPSILON, 1.0 - albedoV )
			* max( EON_EPSILON, 1.0 - albedoL )
			/ max( EON_EPSILON, 1.0 - averageAlbedo );
		return singleScatter + multiScatter;
	}
	vec3 EON_DirectionalAlbedo( const in vec3 diffuseColor, const in float roughness, const in float dotNV ) {
		vec3 rho = saturate( diffuseColor );
		if ( roughness <= EON_EPSILON ) return rho;
		float A = 1.0 / ( 1.0 + ( 0.5 - 2.0 / ( 3.0 * PI ) ) * roughness );
		float directionalAlbedo = FON_DirectionalAlbedo( dotNV, roughness, A );
		float averageAlbedo = A * ( 1.0 + ( 2.0 / 3.0 - 28.0 / ( 15.0 * PI ) ) * roughness );
		vec3 rhoMultiScatter = rho * rho * averageAlbedo / max( vec3( EON_EPSILON ), vec3( 1.0 ) - rho * ( 1.0 - averageAlbedo ) );
		return rho * directionalAlbedo + rhoMultiScatter * ( 1.0 - directionalAlbedo );
	}
#endif
float V_GGX_SmithCorrelated( const in float alpha, const in float dotNL, const in float dotNV ) {
	float a2 = pow2( alpha );
	float gv = dotNL * sqrt( a2 + ( 1.0 - a2 ) * pow2( dotNV ) );
	float gl = dotNV * sqrt( a2 + ( 1.0 - a2 ) * pow2( dotNL ) );
	return 0.5 / max( gv + gl, EPSILON );
}
float D_GGX( const in float alpha, const in float dotNH ) {
	float a2 = pow2( alpha );
	float denom = pow2( dotNH ) * ( a2 - 1.0 ) + 1.0;
	return RECIPROCAL_PI * a2 / pow2( denom );
}
#ifdef USE_ANISOTROPY
	float V_GGX_SmithCorrelated_Anisotropic( const in float alphaT, const in float alphaB, const in float dotTV, const in float dotBV, const in float dotTL, const in float dotBL, const in float dotNV, const in float dotNL ) {
		float gv = dotNL * length( vec3( alphaT * dotTV, alphaB * dotBV, dotNV ) );
		float gl = dotNV * length( vec3( alphaT * dotTL, alphaB * dotBL, dotNL ) );
		return 0.5 / max( gv + gl, EPSILON );
	}
	float D_GGX_Anisotropic( const in float alphaT, const in float alphaB, const in float dotNH, const in float dotTH, const in float dotBH ) {
		float a2 = alphaT * alphaB;
		highp vec3 v = vec3( alphaB * dotTH, alphaT * dotBH, a2 * dotNH );
		highp float v2 = dot( v, v );
		float w2 = a2 / v2;
		return RECIPROCAL_PI * a2 * pow2 ( w2 );
	}
#endif
#ifdef USE_CLEARCOAT
	vec3 BRDF_GGX_Clearcoat( const in vec3 lightDir, const in vec3 viewDir, const in vec3 normal, const in PhysicalMaterial material) {
		vec3 f0 = material.clearcoatF0;
		float f90 = material.clearcoatF90;
		float roughness = max( material.clearcoatRoughness, 0.045 );
		float alpha = pow2( roughness );
		vec3 halfDir = normalize( lightDir + viewDir );
		float dotNL = saturate( dot( normal, lightDir ) );
		float dotNV = saturate( dot( normal, viewDir ) );
		float dotNH = saturate( dot( normal, halfDir ) );
		float dotVH = saturate( dot( viewDir, halfDir ) );
		vec3 F = F_Schlick( f0, f90, dotVH );
		float V = V_GGX_SmithCorrelated( alpha, dotNL, dotNV );
		float D = D_GGX( alpha, dotNH );
		return F * ( V * D );
	}
#endif
vec3 BRDF_GGX( const in vec3 lightDir, const in vec3 viewDir, const in vec3 normal, const in PhysicalMaterial material ) {
	vec3 f0 = material.specularColorBlended;
	float f90 = material.specularF90;
	float roughness = max( material.roughness, 0.045 );
	float alpha = pow2( roughness );
	vec3 halfDir = normalize( lightDir + viewDir );
	float dotNL = saturate( dot( normal, lightDir ) );
	float dotNV = saturate( dot( normal, viewDir ) );
	float dotNH = saturate( dot( normal, halfDir ) );
	float dotVH = saturate( dot( viewDir, halfDir ) );
	vec3 F = F_Schlick( f0, f90, dotVH );
	#ifdef USE_IRIDESCENCE
		F = mix( F, material.iridescenceFresnel, material.iridescence );
	#endif
	#ifdef USE_ANISOTROPY
		float dotTL = dot( material.anisotropyT, lightDir );
		float dotTV = dot( material.anisotropyT, viewDir );
		float dotTH = dot( material.anisotropyT, halfDir );
		float dotBL = dot( material.anisotropyB, lightDir );
		float dotBV = dot( material.anisotropyB, viewDir );
		float dotBH = dot( material.anisotropyB, halfDir );
		float alphaT = max( material.alphaT, alpha );
		float V = V_GGX_SmithCorrelated_Anisotropic( alphaT, alpha, dotTV, dotBV, dotTL, dotBL, dotNV, dotNL );
		float D = D_GGX_Anisotropic( alphaT, alpha, dotNH, dotTH, dotBH );
	#else
		float V = V_GGX_SmithCorrelated( alpha, dotNL, dotNV );
		float D = D_GGX( alpha, dotNH );
	#endif
	return F * ( V * D );
}
vec2 LTC_Uv( const in vec3 N, const in vec3 V, const in float roughness ) {
	const float LUT_SIZE = 64.0;
	const float LUT_SCALE = ( LUT_SIZE - 1.0 ) / LUT_SIZE;
	const float LUT_BIAS = 0.5 / LUT_SIZE;
	float dotNV = saturate( dot( N, V ) );
	vec2 uv = vec2( roughness, sqrt( 1.0 - dotNV ) );
	uv = uv * LUT_SCALE + LUT_BIAS;
	return uv;
}
float LTC_ClippedSphereFormFactor( const in vec3 f ) {
	float l = length( f );
	return max( ( l * l + f.z ) / ( l + 1.0 ), 0.0 );
}
vec3 LTC_EdgeVectorFormFactor( const in vec3 v1, const in vec3 v2 ) {
	float x = dot( v1, v2 );
	float y = abs( x );
	float a = 0.8543985 + ( 0.4965155 + 0.0145206 * y ) * y;
	float b = 3.4175940 + ( 4.1616724 + y ) * y;
	float v = a / b;
	float theta_sintheta = ( x > 0.0 ) ? v : 0.5 * inversesqrt( max( 1.0 - x * x, 1e-7 ) ) - v;
	return cross( v1, v2 ) * theta_sintheta;
}
vec3 LTC_Evaluate( const in vec3 N, const in vec3 V, const in vec3 P, const in mat3 mInv, const in vec3 rectCoords[ 4 ] ) {
	vec3 v1 = rectCoords[ 1 ] - rectCoords[ 0 ];
	vec3 v2 = rectCoords[ 3 ] - rectCoords[ 0 ];
	vec3 lightNormal = cross( v1, v2 );
	if( dot( lightNormal, P - rectCoords[ 0 ] ) < 0.0 ) return vec3( 0.0 );
	vec3 T1, T2;
	T1 = normalize( V - N * dot( V, N ) );
	T2 = - cross( N, T1 );
	mat3 mat = mInv * transpose( mat3( T1, T2, N ) );
	vec3 coords[ 4 ];
	coords[ 0 ] = mat * ( rectCoords[ 0 ] - P );
	coords[ 1 ] = mat * ( rectCoords[ 1 ] - P );
	coords[ 2 ] = mat * ( rectCoords[ 2 ] - P );
	coords[ 3 ] = mat * ( rectCoords[ 3 ] - P );
	coords[ 0 ] = normalize( coords[ 0 ] );
	coords[ 1 ] = normalize( coords[ 1 ] );
	coords[ 2 ] = normalize( coords[ 2 ] );
	coords[ 3 ] = normalize( coords[ 3 ] );
	vec3 vectorFormFactor = vec3( 0.0 );
	vectorFormFactor += LTC_EdgeVectorFormFactor( coords[ 0 ], coords[ 1 ] );
	vectorFormFactor += LTC_EdgeVectorFormFactor( coords[ 1 ], coords[ 2 ] );
	vectorFormFactor += LTC_EdgeVectorFormFactor( coords[ 2 ], coords[ 3 ] );
	vectorFormFactor += LTC_EdgeVectorFormFactor( coords[ 3 ], coords[ 0 ] );
	float result = LTC_ClippedSphereFormFactor( vectorFormFactor );
	return vec3( result );
}
#if defined( USE_SHEEN )
float D_Charlie( float roughness, float dotNH ) {
	float alpha = pow2( roughness );
	float invAlpha = 1.0 / alpha;
	float cos2h = dotNH * dotNH;
	float sin2h = max( 1.0 - cos2h, 0.0078125 );
	return ( 2.0 + invAlpha ) * pow( sin2h, invAlpha * 0.5 ) / ( 2.0 * PI );
}
float V_Neubelt( float dotNV, float dotNL ) {
	return saturate( 1.0 / ( 4.0 * ( dotNL + dotNV - dotNL * dotNV ) ) );
}
vec3 BRDF_Sheen( const in vec3 lightDir, const in vec3 viewDir, const in vec3 normal, vec3 sheenColor, const in float sheenRoughness ) {
	vec3 halfDir = normalize( lightDir + viewDir );
	float dotNL = saturate( dot( normal, lightDir ) );
	float dotNV = saturate( dot( normal, viewDir ) );
	float dotNH = saturate( dot( normal, halfDir ) );
	float D = D_Charlie( sheenRoughness, dotNH );
	float V = V_Neubelt( dotNV, dotNL );
	return sheenColor * ( D * V );
}
#endif
float IBLSheenBRDF( const in vec3 normal, const in vec3 viewDir, const in float roughness ) {
	float dotNV = saturate( dot( normal, viewDir ) );
	float r2 = roughness * roughness;
	float rInv = 1.0 / ( roughness + 0.1 );
	float a = -1.9362 + 1.0678 * roughness + 0.4573 * r2 - 0.8469 * rInv;
	float b = -0.6014 + 0.5538 * roughness - 0.4670 * r2 - 0.1255 * rInv;
	float DG = exp( a * dotNV + b );
	return saturate( DG );
}
vec3 EnvironmentBRDF( const in vec3 normal, const in vec3 viewDir, const in vec3 specularColor, const in float specularF90, const in float roughness ) {
	float dotNV = saturate( dot( normal, viewDir ) );
	vec2 fab = texture2D( dfgLUT, vec2( roughness, dotNV ) ).rg;
	return specularColor * fab.x + specularF90 * fab.y;
}
#ifdef USE_IRIDESCENCE
void computeMultiscatteringIridescence( const in vec2 fab, const in vec3 specularColor, const in float specularF90, const in float iridescence, const in vec3 iridescenceF0, inout vec3 singleScatter, inout vec3 multiScatter ) {
#else
void computeMultiscattering( const in vec2 fab, const in vec3 specularColor, const in float specularF90, inout vec3 singleScatter, inout vec3 multiScatter ) {
#endif
	#ifdef USE_IRIDESCENCE
		vec3 Fr = mix( specularColor, iridescenceF0, iridescence );
	#else
		vec3 Fr = specularColor;
	#endif
	vec3 FssEss = Fr * fab.x + specularF90 * fab.y;
	float Ess = fab.x + fab.y;
	float Ems = 1.0 - Ess;
	vec3 Favg = Fr + ( 1.0 - Fr ) * 0.047619;	vec3 Fms = FssEss * Favg / ( 1.0 - Ems * Favg );
	singleScatter += FssEss;
	multiScatter += Fms * Ems;
}
#if NUM_RECT_AREA_LIGHTS > 0
	void RE_Direct_RectArea_Physical( const in RectAreaLight rectAreaLight, const in vec3 geometryPosition, const in vec3 geometryNormal, const in vec3 geometryViewDir, const in vec3 geometryClearcoatNormal, const in PhysicalMaterial material, inout ReflectedLight reflectedLight ) {
		vec3 normal = geometryNormal;
		vec3 viewDir = geometryViewDir;
		vec3 position = geometryPosition;
		vec3 lightPos = rectAreaLight.position;
		vec3 halfWidth = rectAreaLight.halfWidth;
		vec3 halfHeight = rectAreaLight.halfHeight;
		vec3 lightColor = rectAreaLight.color;
		float roughness = material.roughness;
		vec3 rectCoords[ 4 ];
		rectCoords[ 0 ] = lightPos + halfWidth - halfHeight;		rectCoords[ 1 ] = lightPos - halfWidth - halfHeight;
		rectCoords[ 2 ] = lightPos - halfWidth + halfHeight;
		rectCoords[ 3 ] = lightPos + halfWidth + halfHeight;
		vec2 uv = LTC_Uv( normal, viewDir, roughness );
		vec4 t1 = texture2D( ltc_1, uv );
		vec4 t2 = texture2D( ltc_2, uv );
		mat3 mInv = mat3(
			vec3( t1.x, 0, t1.y ),
			vec3(    0, 1,    0 ),
			vec3( t1.z, 0, t1.w )
		);
		vec3 fresnel = ( material.specularColorBlended * t2.x + ( material.specularF90 - material.specularColorBlended ) * t2.y );
		reflectedLight.directSpecular += lightColor * fresnel * LTC_Evaluate( normal, viewDir, position, mInv, rectCoords );
		reflectedLight.directDiffuse += lightColor * material.diffuseContribution * LTC_Evaluate( normal, viewDir, position, mat3( 1.0 ), rectCoords );
		#ifdef USE_CLEARCOAT
			vec3 Ncc = geometryClearcoatNormal;
			vec2 uvClearcoat = LTC_Uv( Ncc, viewDir, material.clearcoatRoughness );
			vec4 t1Clearcoat = texture2D( ltc_1, uvClearcoat );
			vec4 t2Clearcoat = texture2D( ltc_2, uvClearcoat );
			mat3 mInvClearcoat = mat3(
				vec3( t1Clearcoat.x, 0, t1Clearcoat.y ),
				vec3(             0, 1,             0 ),
				vec3( t1Clearcoat.z, 0, t1Clearcoat.w )
			);
			vec3 fresnelClearcoat = material.clearcoatF0 * t2Clearcoat.x + ( material.clearcoatF90 - material.clearcoatF0 ) * t2Clearcoat.y;
			clearcoatSpecularDirect += lightColor * fresnelClearcoat * LTC_Evaluate( Ncc, viewDir, position, mInvClearcoat, rectCoords );
		#endif
	}
#endif
void RE_Direct_Physical( const in IncidentLight directLight, const in vec3 geometryPosition, const in vec3 geometryNormal, const in vec3 geometryViewDir, const in vec3 geometryClearcoatNormal, const in PhysicalMaterial material, inout ReflectedLight reflectedLight ) {
	float dotNL = saturate( dot( geometryNormal, directLight.direction ) );
	vec3 irradiance = dotNL * directLight.color;
	#ifdef USE_CLEARCOAT
		float dotNLcc = saturate( dot( geometryClearcoatNormal, directLight.direction ) );
		vec3 ccIrradiance = dotNLcc * directLight.color;
		clearcoatSpecularDirect += ccIrradiance * BRDF_GGX_Clearcoat( directLight.direction, geometryViewDir, geometryClearcoatNormal, material );
	#endif
	#ifdef USE_SHEEN
 
 		sheenSpecularDirect += irradiance * BRDF_Sheen( directLight.direction, geometryViewDir, geometryNormal, material.sheenColor, material.sheenRoughness );
 
 		float sheenAlbedoV = IBLSheenBRDF( geometryNormal, geometryViewDir, material.sheenRoughness );
 		float sheenAlbedoL = IBLSheenBRDF( geometryNormal, directLight.direction, material.sheenRoughness );
 
 		float sheenEnergyComp = 1.0 - max3( material.sheenColor ) * max( sheenAlbedoV, sheenAlbedoL );
 
 		irradiance *= sheenEnergyComp;
 
 	#endif
	vec3 specularBRDF = BRDF_GGX( directLight.direction, geometryViewDir, geometryNormal, material );
	#ifdef USE_RETROREFLECTION
		vec3 retroViewDir = reflect( - geometryViewDir, geometryNormal );
		vec3 retroSpecularBRDF = BRDF_GGX( directLight.direction, retroViewDir, geometryNormal, material );
		specularBRDF = mix( specularBRDF, retroSpecularBRDF, saturate( material.retroreflectivity ) );
	#endif
	reflectedLight.directSpecular += irradiance * specularBRDF * material.multiScatteringCompensation;
	vec3 halfDir = normalize( directLight.direction + geometryViewDir );
	float dotVH = saturate( dot( geometryViewDir, halfDir ) );
	vec3 F = F_Schlick( material.specularColor, material.specularF90, dotVH );
	#ifdef USE_RETROREFLECTION
		vec3 retroHalfDir = normalize( directLight.direction + retroViewDir );
		float dotRetroVH = saturate( dot( retroViewDir, retroHalfDir ) );
		vec3 retroF = F_Schlick( material.specularColor, material.specularF90, dotRetroVH );
		F = mix( F, retroF, saturate( material.retroreflectivity ) );
	#endif
	#ifdef USE_DIFFUSE_ROUGHNESS
		vec3 diffuseBRDF = BRDF_EON( directLight.direction, geometryViewDir, geometryNormal, material.diffuseColor, material.diffuseRoughness ) * ( 1.0 - material.metalness );
	#else
		vec3 diffuseBRDF = BRDF_Lambert( material.diffuseContribution );
	#endif
	reflectedLight.directDiffuse += irradiance * diffuseBRDF * ( 1.0 - F );
}
void RE_IndirectDiffuse_Physical( const in vec3 irradiance, const in vec3 geometryPosition, const in vec3 geometryNormal, const in vec3 geometryViewDir, const in vec3 geometryClearcoatNormal, const in PhysicalMaterial material, inout ReflectedLight reflectedLight ) {
	vec3 singleScattering = vec3( 0.0 );
	vec3 multiScattering = vec3( 0.0 );
	#ifdef USE_IRIDESCENCE
		computeMultiscatteringIridescence( material.dfg, material.specularColor, material.specularF90, material.iridescence, material.iridescenceF0Dielectric, singleScattering, multiScattering );
	#else
		computeMultiscattering( material.dfg, material.specularColor, material.specularF90, singleScattering, multiScattering );
	#endif
	#ifdef USE_DIFFUSE_ROUGHNESS
		float dotNV = saturate( dot( geometryNormal, geometryViewDir ) );
		vec3 diffuseAlbedo = EON_DirectionalAlbedo( material.diffuseColor, material.diffuseRoughness, dotNV ) * ( 1.0 - material.metalness );
		vec3 diffuse = irradiance * RECIPROCAL_PI * diffuseAlbedo * ( 1.0 - singleScattering - multiScattering );
	#else
		vec3 diffuse = irradiance * BRDF_Lambert( material.diffuseContribution ) * ( 1.0 - singleScattering - multiScattering );
	#endif
	#ifdef USE_SHEEN
		float sheenAlbedo = IBLSheenBRDF( geometryNormal, geometryViewDir, material.sheenRoughness );
		sheenSpecularIndirect += irradiance * material.sheenColor * sheenAlbedo * RECIPROCAL_PI;
		float sheenEnergyComp = 1.0 - max3( material.sheenColor ) * sheenAlbedo;
		diffuse *= sheenEnergyComp;
	#endif
	reflectedLight.indirectDiffuse += diffuse;
}
void RE_IndirectSpecular_Physical( const in vec3 radiance, const in vec3 irradiance, const in vec3 clearcoatRadiance, const in vec3 geometryPosition, const in vec3 geometryNormal, const in vec3 geometryViewDir, const in vec3 geometryClearcoatNormal, const in PhysicalMaterial material, inout ReflectedLight reflectedLight) {
	#ifdef USE_CLEARCOAT
		clearcoatSpecularIndirect += clearcoatRadiance * EnvironmentBRDF( geometryClearcoatNormal, geometryViewDir, material.clearcoatF0, material.clearcoatF90, material.clearcoatRoughness );
	#endif
	#ifdef USE_SHEEN
		sheenSpecularIndirect += irradiance * material.sheenColor * IBLSheenBRDF( geometryNormal, geometryViewDir, material.sheenRoughness ) * RECIPROCAL_PI;
 	#endif
	vec3 singleScatteringDielectric = vec3( 0.0 );
	vec3 multiScatteringDielectric = vec3( 0.0 );
	vec3 singleScatteringMetallic = vec3( 0.0 );
	vec3 multiScatteringMetallic = vec3( 0.0 );
	#ifdef USE_IRIDESCENCE
		computeMultiscatteringIridescence( material.dfg, material.specularColor, material.specularF90, material.iridescence, material.iridescenceF0Dielectric, singleScatteringDielectric, multiScatteringDielectric );
		computeMultiscatteringIridescence( material.dfg, material.diffuseColor, material.specularF90, material.iridescence, material.iridescenceF0Metallic, singleScatteringMetallic, multiScatteringMetallic );
	#else
		computeMultiscattering( material.dfg, material.specularColor, material.specularF90, singleScatteringDielectric, multiScatteringDielectric );
		computeMultiscattering( material.dfg, material.diffuseColor, material.specularF90, singleScatteringMetallic, multiScatteringMetallic );
	#endif
	vec3 singleScattering = mix( singleScatteringDielectric, singleScatteringMetallic, material.metalness );
	vec3 multiScattering = mix( multiScatteringDielectric, multiScatteringMetallic, material.metalness );
	vec3 totalScatteringDielectric = singleScatteringDielectric + multiScatteringDielectric;
	#ifdef USE_DIFFUSE_ROUGHNESS
		float dotNV = saturate( dot( geometryNormal, geometryViewDir ) );
		vec3 diffuse = EON_DirectionalAlbedo( material.diffuseColor, material.diffuseRoughness, dotNV ) * ( 1.0 - material.metalness ) * ( 1.0 - totalScatteringDielectric );
	#else
		vec3 diffuse = material.diffuseContribution * ( 1.0 - totalScatteringDielectric );
	#endif
	vec3 cosineWeightedIrradiance = irradiance * RECIPROCAL_PI;
	vec3 indirectSpecular = radiance * singleScattering;
	indirectSpecular += multiScattering * cosineWeightedIrradiance;
	vec3 indirectDiffuse = diffuse * cosineWeightedIrradiance;
	#ifdef USE_SHEEN
		float sheenAlbedo = IBLSheenBRDF( geometryNormal, geometryViewDir, material.sheenRoughness );
		float sheenEnergyComp = 1.0 - max3( material.sheenColor ) * sheenAlbedo;
		indirectSpecular *= sheenEnergyComp;
		indirectDiffuse *= sheenEnergyComp;
	#endif
	reflectedLight.indirectSpecular += indirectSpecular;
	reflectedLight.indirectDiffuse += indirectDiffuse;
}
#define RE_Direct				RE_Direct_Physical
#define RE_Direct_RectArea		RE_Direct_RectArea_Physical
#define RE_IndirectDiffuse		RE_IndirectDiffuse_Physical
#define RE_IndirectSpecular		RE_IndirectSpecular_Physical
float computeSpecularOcclusion( const in float dotNV, const in float ambientOcclusion, const in float roughness ) {
	return saturate( pow( dotNV + ambientOcclusion, exp2( - 16.0 * roughness - 1.0 ) ) - 1.0 + ambientOcclusion );
}`,VE=`
vec3 geometryPosition = - vViewPosition;
vec3 geometryNormal = normal;
vec3 geometryViewDir = ( isOrthographic ) ? vec3( 0, 0, 1 ) : normalize( vViewPosition );
vec3 geometryClearcoatNormal = vec3( 0.0 );
#ifdef USE_CLEARCOAT
	geometryClearcoatNormal = clearcoatNormal;
#endif
#ifdef USE_IRIDESCENCE
	float dotNVi = saturate( dot( normal, geometryViewDir ) );
	if ( material.iridescenceThickness == 0.0 ) {
		material.iridescence = 0.0;
	} else {
		material.iridescence = saturate( material.iridescence );
	}
	if ( material.iridescence > 0.0 ) {
		vec3 iridescenceFresnelDielectric = evalIridescence( 1.0, material.iridescenceIOR, dotNVi, material.iridescenceThickness, material.specularColor );
		vec3 iridescenceFresnelMetallic = evalIridescence( 1.0, material.iridescenceIOR, dotNVi, material.iridescenceThickness, material.diffuseColor );
		material.iridescenceFresnel = mix( iridescenceFresnelDielectric, iridescenceFresnelMetallic, material.metalness );
		material.iridescenceF0Dielectric = Schlick_to_F0( iridescenceFresnelDielectric, 1.0, dotNVi );
		material.iridescenceF0Metallic = Schlick_to_F0( iridescenceFresnelMetallic, 1.0, dotNVi );
	}
#endif
#ifdef STANDARD
	float dotNVms = saturate( dot( geometryNormal, geometryViewDir ) );
	material.dfg = texture2D( dfgLUT, vec2( material.roughness, dotNVms ) ).rg;
	#if ( NUM_SUN_LIGHTS > 0 || NUM_DIR_LIGHTS > 0 || NUM_POINT_LIGHTS > 0 || NUM_SPOT_LIGHTS > 0 )
		float EssMs = material.dfg.x + material.dfg.y;
		material.multiScatteringCompensation = 1.0 + material.specularColorBlended * ( 1.0 / EssMs - 1.0 );
	#endif
#endif
IncidentLight directLight;
#if ( NUM_POINT_LIGHTS > 0 ) && defined( RE_Direct )
	PointLight pointLight;
	#if defined( USE_SHADOWMAP ) && NUM_POINT_LIGHT_SHADOWS > 0
	PointLightShadow pointLightShadow;
	#endif
	#pragma unroll_loop_start
	for ( int i = 0; i < NUM_POINT_LIGHTS; i ++ ) {
		pointLight = pointLights[ i ];
		getPointLightInfo( pointLight, geometryPosition, directLight );
		#if defined( USE_SHADOWMAP ) && ( UNROLLED_LOOP_INDEX < NUM_POINT_LIGHT_SHADOWS ) && ( defined( SHADOWMAP_TYPE_PCF ) || defined( SHADOWMAP_TYPE_BASIC ) )
		pointLightShadow = pointLightShadows[ i ];
		directLight.color *= ( directLight.visible && receiveShadow ) ? getPointShadow( pointShadowMap[ i ], pointLightShadow.shadowMapSize, pointLightShadow.shadowIntensity, pointLightShadow.shadowBias, pointLightShadow.shadowRadius, vPointShadowCoord[ i ], pointLightShadow.shadowCameraNear, pointLightShadow.shadowCameraFar ) : 1.0;
		#endif
		RE_Direct( directLight, geometryPosition, geometryNormal, geometryViewDir, geometryClearcoatNormal, material, reflectedLight );
	}
	#pragma unroll_loop_end
#endif
#if ( NUM_SPOT_LIGHTS > 0 ) && defined( RE_Direct )
	SpotLight spotLight;
	vec4 spotColor;
	vec3 spotLightCoord;
	bool inSpotLightMap;
	#if defined( USE_SHADOWMAP ) && NUM_SPOT_LIGHT_SHADOWS > 0
	SpotLightShadow spotLightShadow;
	#endif
	#pragma unroll_loop_start
	for ( int i = 0; i < NUM_SPOT_LIGHTS; i ++ ) {
		spotLight = spotLights[ i ];
		getSpotLightInfo( spotLight, geometryPosition, directLight );
		#if ( UNROLLED_LOOP_INDEX < NUM_SPOT_LIGHT_SHADOWS_WITH_MAPS )
		#define SPOT_LIGHT_MAP_INDEX UNROLLED_LOOP_INDEX
		#elif ( UNROLLED_LOOP_INDEX < NUM_SPOT_LIGHT_SHADOWS )
		#define SPOT_LIGHT_MAP_INDEX NUM_SPOT_LIGHT_MAPS
		#else
		#define SPOT_LIGHT_MAP_INDEX ( UNROLLED_LOOP_INDEX - NUM_SPOT_LIGHT_SHADOWS + NUM_SPOT_LIGHT_SHADOWS_WITH_MAPS )
		#endif
		#if ( SPOT_LIGHT_MAP_INDEX < NUM_SPOT_LIGHT_MAPS )
			spotLightCoord = vSpotLightCoord[ i ].xyz / vSpotLightCoord[ i ].w;
			inSpotLightMap = all( lessThan( abs( spotLightCoord * 2. - 1. ), vec3( 1.0 ) ) );
			spotColor = texture2D( spotLightMap[ SPOT_LIGHT_MAP_INDEX ], spotLightCoord.xy );
			directLight.color = inSpotLightMap ? directLight.color * spotColor.rgb : directLight.color;
		#endif
		#undef SPOT_LIGHT_MAP_INDEX
		#if defined( USE_SHADOWMAP ) && ( UNROLLED_LOOP_INDEX < NUM_SPOT_LIGHT_SHADOWS )
		spotLightShadow = spotLightShadows[ i ];
		directLight.color *= ( directLight.visible && receiveShadow ) ? getShadow( spotShadowMap[ i ], spotLightShadow.shadowMapSize, spotLightShadow.shadowIntensity, spotLightShadow.shadowBias, spotLightShadow.shadowRadius, vSpotLightCoord[ i ] ) : 1.0;
		#endif
		RE_Direct( directLight, geometryPosition, geometryNormal, geometryViewDir, geometryClearcoatNormal, material, reflectedLight );
	}
	#pragma unroll_loop_end
#endif
#if ( NUM_SUN_LIGHTS > 0 ) && defined( RE_Direct )
	SunLight sunLight;
	#if defined( USE_SHADOWMAP ) && NUM_SUN_LIGHT_SHADOWS > 0
	SunLightShadow sunLightShadow;
	#endif
	#pragma unroll_loop_start
	for ( int i = 0; i < NUM_SUN_LIGHTS; i ++ ) {
		sunLight = sunLights[ i ];
		getSunLightInfo( sunLight, directLight );
		#if defined( USE_SHADOWMAP ) && ( UNROLLED_LOOP_INDEX < NUM_SUN_LIGHT_SHADOWS )
		sunLightShadow = sunLightShadows[ i ];
		directLight.color *= ( directLight.visible && receiveShadow ) ? getSunShadow( sunShadowMap[ i ], sunLightShadow, UNROLLED_LOOP_INDEX ) : 1.0;
		#endif
		RE_Direct( directLight, geometryPosition, geometryNormal, geometryViewDir, geometryClearcoatNormal, material, reflectedLight );
	}
	#pragma unroll_loop_end
#endif
#if ( NUM_DIR_LIGHTS > 0 ) && defined( RE_Direct )
	DirectionalLight directionalLight;
	#if defined( USE_SHADOWMAP ) && NUM_DIR_LIGHT_SHADOWS > 0
	DirectionalLightShadow directionalLightShadow;
	#endif
	#pragma unroll_loop_start
	for ( int i = 0; i < NUM_DIR_LIGHTS; i ++ ) {
		directionalLight = directionalLights[ i ];
		getDirectionalLightInfo( directionalLight, directLight );
		#if defined( USE_SHADOWMAP ) && ( UNROLLED_LOOP_INDEX < NUM_DIR_LIGHT_SHADOWS )
		directionalLightShadow = directionalLightShadows[ i ];
		directLight.color *= ( directLight.visible && receiveShadow ) ? getShadow( directionalShadowMap[ i ], directionalLightShadow.shadowMapSize, directionalLightShadow.shadowIntensity, directionalLightShadow.shadowBias, directionalLightShadow.shadowRadius, vDirectionalShadowCoord[ i ] ) : 1.0;
		#endif
		RE_Direct( directLight, geometryPosition, geometryNormal, geometryViewDir, geometryClearcoatNormal, material, reflectedLight );
	}
	#pragma unroll_loop_end
#endif
#if ( NUM_RECT_AREA_LIGHTS > 0 ) && defined( RE_Direct_RectArea )
	RectAreaLight rectAreaLight;
	#pragma unroll_loop_start
	for ( int i = 0; i < NUM_RECT_AREA_LIGHTS; i ++ ) {
		rectAreaLight = rectAreaLights[ i ];
		RE_Direct_RectArea( rectAreaLight, geometryPosition, geometryNormal, geometryViewDir, geometryClearcoatNormal, material, reflectedLight );
	}
	#pragma unroll_loop_end
#endif
#if defined( RE_IndirectDiffuse )
	vec3 iblIrradiance = vec3( 0.0 );
	vec3 irradiance = getAmbientLightIrradiance( ambientLightColor );
	#if defined( USE_LIGHT_PROBES )
		irradiance += getLightProbeIrradiance( lightProbe, geometryNormal );
	#endif
	#if ( NUM_HEMI_LIGHTS > 0 )
		#pragma unroll_loop_start
		for ( int i = 0; i < NUM_HEMI_LIGHTS; i ++ ) {
			irradiance += getHemisphereLightIrradiance( hemisphereLights[ i ], geometryNormal );
		}
		#pragma unroll_loop_end
	#endif
	#if NUM_LIGHT_PROBE_GRIDS > 0
		vec3 probeWorldPos = ( ( vec4( geometryPosition, 1.0 ) - viewMatrix[ 3 ] ) * viewMatrix ).xyz;
		vec3 probeWorldNormal = transformNormalByInverseViewMatrix( geometryNormal, viewMatrix );
		int probeGrid = - 1;
		#pragma unroll_loop_start
		for ( int i = 0; i < NUM_LIGHT_PROBE_GRIDS; i ++ ) {
			if ( isInsideLightProbeGrid( probeWorldPos, probeWorldNormal, probesMin[ i ], probesMax[ i ], probesResolution[ i ] ) ) probeGrid = UNROLLED_LOOP_INDEX;
		}
		#pragma unroll_loop_end
		#pragma unroll_loop_start
		for ( int i = 0; i < NUM_LIGHT_PROBE_GRIDS; i ++ ) {
			if ( probeGrid == UNROLLED_LOOP_INDEX ) irradiance += getLightProbeGridIrradiance( probesSH[ i ], probesMin[ i ], probesMax[ i ], probesResolution[ i ], probeWorldPos, probeWorldNormal );
		}
		#pragma unroll_loop_end
	#endif
#endif
#if defined( RE_IndirectSpecular )
	vec3 radiance = vec3( 0.0 );
	vec3 clearcoatRadiance = vec3( 0.0 );
#endif`,zE=`#if defined( RE_IndirectDiffuse )
	#ifdef USE_LIGHTMAP
		vec4 lightMapTexel = texture2D( lightMap, vLightMapUv );
		vec3 lightMapIrradiance = lightMapTexel.rgb * lightMapIntensity;
		irradiance += lightMapIrradiance;
	#endif
	#if defined( USE_ENVMAP ) && defined( ENVMAP_TYPE_PMREM )
		#if defined( STANDARD ) || defined( LAMBERT ) || defined( PHONG )
			iblIrradiance += getIBLIrradiance( geometryNormal );
		#endif
	#endif
#endif
#if defined( USE_ENVMAP ) && defined( RE_IndirectSpecular )
	#ifdef USE_ANISOTROPY
		vec3 iblRadiance = getIBLAnisotropyRadiance( geometryViewDir, geometryNormal, material.roughness, material.anisotropyB, material.anisotropy );
	#else
		vec3 iblRadiance = getIBLRadiance( geometryViewDir, geometryNormal, material.roughness );
	#endif
	#ifdef USE_RETROREFLECTION
		#ifdef USE_ANISOTROPY
			vec3 retroIBLRadiance = getIBLAnisotropyRetroRadiance( geometryViewDir, geometryNormal, material.roughness, material.anisotropyB, material.anisotropy );
		#else
			vec3 retroIBLRadiance = getIBLRetroRadiance( geometryViewDir, geometryNormal, material.roughness );
		#endif
		iblRadiance = mix( iblRadiance, retroIBLRadiance, saturate( material.retroreflectivity ) );
	#endif
	radiance += iblRadiance;
	#ifdef USE_CLEARCOAT
		clearcoatRadiance += getIBLRadiance( geometryViewDir, geometryClearcoatNormal, material.clearcoatRoughness );
	#endif
#endif`,GE=`#if defined( RE_IndirectDiffuse )
	#if defined( LAMBERT ) || defined( PHONG )
		irradiance += iblIrradiance;
	#endif
	RE_IndirectDiffuse( irradiance, geometryPosition, geometryNormal, geometryViewDir, geometryClearcoatNormal, material, reflectedLight );
#endif
#if defined( RE_IndirectSpecular )
	RE_IndirectSpecular( radiance, iblIrradiance, clearcoatRadiance, geometryPosition, geometryNormal, geometryViewDir, geometryClearcoatNormal, material, reflectedLight );
#endif`,WE=`#if NUM_LIGHT_PROBE_GRIDS > 0
uniform highp sampler3D probesSH[ NUM_LIGHT_PROBE_GRIDS ];
uniform vec3 probesMin[ NUM_LIGHT_PROBE_GRIDS ];
uniform vec3 probesMax[ NUM_LIGHT_PROBE_GRIDS ];
uniform vec3 probesResolution[ NUM_LIGHT_PROBE_GRIDS ];
bool isInsideLightProbeGrid( vec3 worldPos, vec3 worldNormal, vec3 probesMin, vec3 probesMax, vec3 probesResolution ) {
	vec3 spacing = ( probesMax - probesMin ) / probesResolution;
	vec3 samplePos = worldPos + worldNormal * spacing * 0.5;
	vec3 margin = spacing * 0.01;
	return all( greaterThanEqual( samplePos, probesMin - margin ) ) && all( lessThanEqual( samplePos, probesMax + margin ) );
}
vec3 getLightProbeGridIrradiance( highp sampler3D probesSH, vec3 probesMin, vec3 probesMax, vec3 probesResolution, vec3 worldPos, vec3 worldNormal ) {
	vec3 res = probesResolution;
	vec3 gridRange = probesMax - probesMin;
	vec3 probeSpacing = gridRange / res;
	vec3 samplePos = worldPos + worldNormal * probeSpacing * 0.5;
	vec3 uvw = clamp( ( samplePos - probesMin ) / gridRange, 0.5 / res, 1.0 - 0.5 / res );
	float nz          = res.z;
	float paddedSlices = nz + 2.0;
	float atlasDepth  = 7.0 * paddedSlices;
	float uvZBase     = uvw.z * nz + 1.0;
	vec4 s0 = texture( probesSH, vec3( uvw.xy, ( uvZBase                       ) / atlasDepth ) );
	vec4 s1 = texture( probesSH, vec3( uvw.xy, ( uvZBase +       paddedSlices   ) / atlasDepth ) );
	vec4 s2 = texture( probesSH, vec3( uvw.xy, ( uvZBase + 2.0 * paddedSlices   ) / atlasDepth ) );
	vec4 s3 = texture( probesSH, vec3( uvw.xy, ( uvZBase + 3.0 * paddedSlices   ) / atlasDepth ) );
	vec4 s4 = texture( probesSH, vec3( uvw.xy, ( uvZBase + 4.0 * paddedSlices   ) / atlasDepth ) );
	vec4 s5 = texture( probesSH, vec3( uvw.xy, ( uvZBase + 5.0 * paddedSlices   ) / atlasDepth ) );
	vec4 s6 = texture( probesSH, vec3( uvw.xy, ( uvZBase + 6.0 * paddedSlices   ) / atlasDepth ) );
	vec3 c0 = s0.xyz;
	vec3 c1 = vec3( s0.w, s1.xy );
	vec3 c2 = vec3( s1.zw, s2.x );
	vec3 c3 = s2.yzw;
	vec3 c4 = s3.xyz;
	vec3 c5 = vec3( s3.w, s4.xy );
	vec3 c6 = vec3( s4.zw, s5.x );
	vec3 c7 = s5.yzw;
	vec3 c8 = s6.xyz;
	float x = worldNormal.x, y = worldNormal.y, z = worldNormal.z;
	vec3 result = c0 * 0.886227;
	result += c1 * 2.0 * 0.511664 * y;
	result += c2 * 2.0 * 0.511664 * z;
	result += c3 * 2.0 * 0.511664 * x;
	result += c4 * 2.0 * 0.429043 * x * y;
	result += c5 * 2.0 * 0.429043 * y * z;
	result += c6 * ( 0.743125 * z * z - 0.247708 );
	result += c7 * 2.0 * 0.429043 * x * z;
	result += c8 * 0.429043 * ( x * x - y * y );
	return max( result, vec3( 0.0 ) );
}
#endif`,XE=`#if defined( USE_LOGARITHMIC_DEPTH_BUFFER )
	gl_FragDepth = vIsPerspective == 0.0 ? gl_FragCoord.z : log2( vFragDepth ) * logDepthBufFC * 0.5;
#endif`,qE=`#if defined( USE_LOGARITHMIC_DEPTH_BUFFER )
	uniform float logDepthBufFC;
	varying float vFragDepth;
	varying float vIsPerspective;
#endif`,YE=`#ifdef USE_LOGARITHMIC_DEPTH_BUFFER
	varying float vFragDepth;
	varying float vIsPerspective;
#endif`,jE=`#ifdef USE_LOGARITHMIC_DEPTH_BUFFER
	vFragDepth = 1.0 + gl_Position.w;
	vIsPerspective = float( isPerspectiveMatrix( projectionMatrix ) );
#endif`,$E=`#ifdef USE_MAP
	vec4 sampledDiffuseColor = texture2D( map, vMapUv );
	#ifdef DECODE_VIDEO_TEXTURE
		sampledDiffuseColor = sRGBTransferEOTF( sampledDiffuseColor );
	#endif
	diffuseColor *= sampledDiffuseColor;
#endif`,ZE=`#ifdef USE_MAP
	uniform sampler2D map;
#endif`,KE=`#if defined( USE_MAP ) || defined( USE_ALPHAMAP )
	#if defined( USE_POINTS_UV )
		vec2 uv = vUv;
	#else
		vec2 uv = ( uvTransform * vec3( gl_PointCoord.x, 1.0 - gl_PointCoord.y, 1 ) ).xy;
	#endif
#endif
#ifdef USE_MAP
	diffuseColor *= texture2D( map, uv );
#endif
#ifdef USE_ALPHAMAP
	diffuseColor.a *= texture2D( alphaMap, uv ).g;
#endif`,JE=`#if defined( USE_POINTS_UV )
	varying vec2 vUv;
#else
	#if defined( USE_MAP ) || defined( USE_ALPHAMAP )
		uniform mat3 uvTransform;
	#endif
#endif
#ifdef USE_MAP
	uniform sampler2D map;
#endif
#ifdef USE_ALPHAMAP
	uniform sampler2D alphaMap;
#endif`,QE=`float metalnessFactor = metalness;
#ifdef USE_METALNESSMAP
	vec4 texelMetalness = texture2D( metalnessMap, vMetalnessMapUv );
	metalnessFactor *= texelMetalness.b;
#endif`,eS=`#ifdef USE_METALNESSMAP
	uniform sampler2D metalnessMap;
#endif`,tS=`#ifdef USE_INSTANCING_MORPH
	float morphTargetInfluences[ MORPHTARGETS_COUNT ];
	float morphTargetBaseInfluence = texelFetch( morphTexture, ivec2( 0, gl_InstanceID ), 0 ).r;
	for ( int i = 0; i < MORPHTARGETS_COUNT; i ++ ) {
		morphTargetInfluences[i] =  texelFetch( morphTexture, ivec2( i + 1, gl_InstanceID ), 0 ).r;
	}
#endif`,nS=`#if defined( USE_MORPHCOLORS )
	#if defined( USE_COLOR_ALPHA )
		vColor *= morphTargetBaseInfluence;
	#elif defined( USE_COLOR )
		vColor.rgb *= morphTargetBaseInfluence;
	#endif
	for ( int i = 0; i < MORPHTARGETS_COUNT; i ++ ) {
		#if defined( USE_COLOR_ALPHA )
			if ( morphTargetInfluences[ i ] != 0.0 ) vColor += getMorph( gl_VertexID, i, 2 ) * morphTargetInfluences[ i ];
		#elif defined( USE_COLOR )
			if ( morphTargetInfluences[ i ] != 0.0 ) vColor.rgb += getMorph( gl_VertexID, i, 2 ).rgb * morphTargetInfluences[ i ];
		#endif
	}
#endif`,iS=`#ifdef USE_MORPHNORMALS
	objectNormal *= morphTargetBaseInfluence;
	for ( int i = 0; i < MORPHTARGETS_COUNT; i ++ ) {
		if ( morphTargetInfluences[ i ] != 0.0 ) objectNormal += getMorph( gl_VertexID, i, 1 ).xyz * morphTargetInfluences[ i ];
	}
#endif`,sS=`#ifdef USE_MORPHTARGETS
	#ifndef USE_INSTANCING_MORPH
		uniform float morphTargetBaseInfluence;
		uniform float morphTargetInfluences[ MORPHTARGETS_COUNT ];
	#endif
	uniform sampler2DArray morphTargetsTexture;
	uniform ivec2 morphTargetsTextureSize;
	vec4 getMorph( const in int vertexIndex, const in int morphTargetIndex, const in int offset ) {
		int texelIndex = vertexIndex * MORPHTARGETS_TEXTURE_STRIDE + offset;
		int y = texelIndex / morphTargetsTextureSize.x;
		int x = texelIndex - y * morphTargetsTextureSize.x;
		ivec3 morphUV = ivec3( x, y, morphTargetIndex );
		return texelFetch( morphTargetsTexture, morphUV, 0 );
	}
#endif`,rS=`#ifdef USE_MORPHTARGETS
	transformed *= morphTargetBaseInfluence;
	for ( int i = 0; i < MORPHTARGETS_COUNT; i ++ ) {
		if ( morphTargetInfluences[ i ] != 0.0 ) transformed += getMorph( gl_VertexID, i, 0 ).xyz * morphTargetInfluences[ i ];
	}
#endif`,oS=`float faceDirection = gl_FrontFacing ? 1.0 : - 1.0;
#ifdef FLAT_SHADED
	vec3 fdx = dFdx( vViewPosition );
	vec3 fdy = dFdy( vViewPosition );
	vec3 normal = normalize( cross( fdx, fdy ) );
#else
	vec3 normal = normalize( vNormal );
	#ifdef DOUBLE_SIDED
		normal *= faceDirection;
	#endif
#endif
#if defined( USE_NORMALMAP_TANGENTSPACE ) || defined( USE_CLEARCOAT_NORMALMAP ) || defined( USE_ANISOTROPY )
	#ifdef USE_TANGENT
		mat3 tbn = mat3( normalize( vTangent ), normalize( vBitangent ), normal );
	#else
		mat3 tbn = getTangentFrame( - vViewPosition, normal,
		#if defined( USE_NORMALMAP )
			vNormalMapUv
		#elif defined( USE_CLEARCOAT_NORMALMAP )
			vClearcoatNormalMapUv
		#else
			vUv
		#endif
		);
	#endif
	#ifdef DOUBLE_SIDED
		tbn[0] *= faceDirection;
		tbn[1] *= faceDirection;
	#endif
#endif
#ifdef USE_CLEARCOAT_NORMALMAP
	#ifdef USE_TANGENT
		mat3 tbn2 = mat3( normalize( vTangent ), normalize( vBitangent ), normal );
	#else
		mat3 tbn2 = getTangentFrame( - vViewPosition, normal, vClearcoatNormalMapUv );
	#endif
	#ifdef DOUBLE_SIDED
		tbn2[0] *= faceDirection;
		tbn2[1] *= faceDirection;
	#endif
#endif
vec3 nonPerturbedNormal = normal;`,aS=`#ifdef USE_NORMALMAP_OBJECTSPACE
	normal = texture2D( normalMap, vNormalMapUv ).xyz * 2.0 - 1.0;
	#ifdef FLIP_SIDED
		normal = - normal;
	#endif
	#ifdef DOUBLE_SIDED
		normal = normal * faceDirection;
	#endif
	normal = normalize( normalMatrix * normal );
#elif defined( USE_NORMALMAP_TANGENTSPACE )
	vec3 mapN = texture2D( normalMap, vNormalMapUv ).xyz * 2.0 - 1.0;
	#if defined( USE_PACKED_NORMALMAP )
		mapN = vec3( mapN.xy, sqrt( saturate( 1.0 - dot( mapN.xy, mapN.xy ) ) ) );
	#endif
	mapN.xy *= normalScale;
	normal = normalize( tbn * mapN );
#elif defined( USE_BUMPMAP )
	normal = perturbNormalArb( - vViewPosition, normal, dHdxy_fwd(), faceDirection );
#endif`,lS=`#ifndef FLAT_SHADED
	varying vec3 vNormal;
	#ifdef USE_TANGENT
		varying vec3 vTangent;
		varying vec3 vBitangent;
	#endif
#endif`,cS=`#ifndef FLAT_SHADED
	varying vec3 vNormal;
	#ifdef USE_TANGENT
		varying vec3 vTangent;
		varying vec3 vBitangent;
	#endif
#endif`,hS=`#ifndef FLAT_SHADED
	vNormal = normalize( transformedNormal );
	#ifdef USE_TANGENT
		vTangent = normalize( transformedTangent );
		vBitangent = normalize( cross( vNormal, vTangent ) * tangent.w );
		#ifdef FLIP_SIDED
			vBitangent = - vBitangent;
		#endif
	#endif
#endif`,uS=`#ifdef USE_NORMALMAP
	uniform sampler2D normalMap;
	uniform vec2 normalScale;
#endif
#ifdef USE_NORMALMAP_OBJECTSPACE
	uniform mat3 normalMatrix;
#endif
#if ! defined ( USE_TANGENT ) && ( defined ( USE_NORMALMAP_TANGENTSPACE ) || defined ( USE_CLEARCOAT_NORMALMAP ) || defined( USE_ANISOTROPY ) )
	mat3 getTangentFrame( vec3 eye_pos, vec3 surf_norm, vec2 uv ) {
		vec3 q0 = dFdx( eye_pos.xyz );
		vec3 q1 = dFdy( eye_pos.xyz );
		vec2 st0 = dFdx( uv.st );
		vec2 st1 = dFdy( uv.st );
		vec3 N = surf_norm;
		vec3 q1perp = cross( q1, N );
		vec3 q0perp = cross( N, q0 );
		vec3 T = q1perp * st0.x + q0perp * st1.x;
		vec3 B = q1perp * st0.y + q0perp * st1.y;
		float det = max( dot( T, T ), dot( B, B ) );
		float scale = ( det == 0.0 ) ? 0.0 : inversesqrt( det );
		return mat3( T * scale, B * scale, N );
	}
#endif`,dS=`#ifdef USE_CLEARCOAT
	vec3 clearcoatNormal = nonPerturbedNormal;
#endif`,fS=`#ifdef USE_CLEARCOAT_NORMALMAP
	vec3 clearcoatMapN = texture2D( clearcoatNormalMap, vClearcoatNormalMapUv ).xyz * 2.0 - 1.0;
	clearcoatMapN.xy *= clearcoatNormalScale;
	clearcoatNormal = normalize( tbn2 * clearcoatMapN );
#endif`,pS=`#ifdef USE_CLEARCOATMAP
	uniform sampler2D clearcoatMap;
#endif
#ifdef USE_CLEARCOAT_NORMALMAP
	uniform sampler2D clearcoatNormalMap;
	uniform vec2 clearcoatNormalScale;
#endif
#ifdef USE_CLEARCOAT_ROUGHNESSMAP
	uniform sampler2D clearcoatRoughnessMap;
#endif`,mS=`#ifdef USE_IRIDESCENCEMAP
	uniform sampler2D iridescenceMap;
#endif
#ifdef USE_IRIDESCENCE_THICKNESSMAP
	uniform sampler2D iridescenceThicknessMap;
#endif`,gS=`#ifdef OPAQUE
diffuseColor.a = 1.0;
#endif
#ifdef USE_TRANSMISSION
diffuseColor.a *= material.transmissionAlpha;
#endif
gl_FragColor = vec4( outgoingLight, diffuseColor.a );`,_S=`vec3 packNormalToRGB( const in vec3 normal ) {
	return normalize( normal ) * 0.5 + 0.5;
}
vec3 unpackRGBToNormal( const in vec3 rgb ) {
	return 2.0 * rgb.xyz - 1.0;
}
const float PackUpscale = 256. / 255.;const float UnpackDownscale = 255. / 256.;const float ShiftRight8 = 1. / 256.;
const float Inv255 = 1. / 255.;
const vec4 PackFactors = vec4( 1.0, 256.0, 256.0 * 256.0, 256.0 * 256.0 * 256.0 );
const vec2 UnpackFactors2 = vec2( UnpackDownscale, 1.0 / PackFactors.g );
const vec3 UnpackFactors3 = vec3( UnpackDownscale / PackFactors.rg, 1.0 / PackFactors.b );
const vec4 UnpackFactors4 = vec4( UnpackDownscale / PackFactors.rgb, 1.0 / PackFactors.a );
vec4 packDepthToRGBA( const in float v ) {
	if( v <= 0.0 )
		return vec4( 0., 0., 0., 0. );
	if( v >= 1.0 )
		return vec4( 1., 1., 1., 1. );
	float vuf;
	float af = modf( v * PackFactors.a, vuf );
	float bf = modf( vuf * ShiftRight8, vuf );
	float gf = modf( vuf * ShiftRight8, vuf );
	return vec4( vuf * Inv255, gf * PackUpscale, bf * PackUpscale, af );
}
vec3 packDepthToRGB( const in float v ) {
	if( v <= 0.0 )
		return vec3( 0., 0., 0. );
	if( v >= 1.0 )
		return vec3( 1., 1., 1. );
	float vuf;
	float bf = modf( v * PackFactors.b, vuf );
	float gf = modf( vuf * ShiftRight8, vuf );
	return vec3( vuf * Inv255, gf * PackUpscale, bf );
}
vec2 packDepthToRG( const in float v ) {
	if( v <= 0.0 )
		return vec2( 0., 0. );
	if( v >= 1.0 )
		return vec2( 1., 1. );
	float vuf;
	float gf = modf( v * 256., vuf );
	return vec2( vuf * Inv255, gf );
}
float unpackRGBAToDepth( const in vec4 v ) {
	return dot( v, UnpackFactors4 );
}
float unpackRGBToDepth( const in vec3 v ) {
	return dot( v, UnpackFactors3 );
}
float unpackRGToDepth( const in vec2 v ) {
	return v.r * UnpackFactors2.r + v.g * UnpackFactors2.g;
}
vec4 pack2HalfToRGBA( const in vec2 v ) {
	vec4 r = vec4( v.x, fract( v.x * 255.0 ), v.y, fract( v.y * 255.0 ) );
	return vec4( r.x - r.y / 255.0, r.y, r.z - r.w / 255.0, r.w );
}
vec2 unpackRGBATo2Half( const in vec4 v ) {
	return vec2( v.x + ( v.y / 255.0 ), v.z + ( v.w / 255.0 ) );
}
float viewZToOrthographicDepth( const in float viewZ, const in float near, const in float far ) {
	return ( viewZ + near ) / ( near - far );
}
float orthographicDepthToViewZ( const in float depth, const in float near, const in float far ) {
	#ifdef USE_REVERSED_DEPTH_BUFFER
	
		return depth * ( far - near ) - far;
	#else
		return depth * ( near - far ) - near;
	#endif
}
float viewZToPerspectiveDepth( const in float viewZ, const in float near, const in float far ) {
	return ( ( near + viewZ ) * far ) / ( ( far - near ) * viewZ );
}
float perspectiveDepthToViewZ( const in float depth, const in float near, const in float far ) {
	
	#ifdef USE_REVERSED_DEPTH_BUFFER
		return ( near * far ) / ( ( near - far ) * depth - near );
	#else
		return ( near * far ) / ( ( far - near ) * depth - far );
	#endif
}`,vS=`#ifdef PREMULTIPLIED_ALPHA
	gl_FragColor.rgb *= gl_FragColor.a;
#endif`,xS=`vec4 mvPosition = vec4( transformed, 1.0 );
#ifdef USE_BATCHING
	mvPosition = batchingMatrix * mvPosition;
#endif
#ifdef USE_INSTANCING
	mvPosition = instanceMatrix * mvPosition;
#endif
mvPosition = modelViewMatrix * mvPosition;
gl_Position = projectionMatrix * mvPosition;`,yS=`#ifdef DITHERING
	gl_FragColor.rgb = dithering( gl_FragColor.rgb );
#endif`,MS=`#ifdef DITHERING
	vec3 dithering( vec3 color ) {
		float grid_position = rand( gl_FragCoord.xy );
		vec3 dither_shift_RGB = vec3( 0.25 / 255.0, -0.25 / 255.0, 0.25 / 255.0 );
		dither_shift_RGB = mix( 2.0 * dither_shift_RGB, -2.0 * dither_shift_RGB, grid_position );
		return color + dither_shift_RGB;
	}
#endif`,ES=`float roughnessFactor = roughness;
#ifdef USE_ROUGHNESSMAP
	vec4 texelRoughness = texture2D( roughnessMap, vRoughnessMapUv );
	roughnessFactor *= texelRoughness.g;
#endif`,SS=`#ifdef USE_ROUGHNESSMAP
	uniform sampler2D roughnessMap;
#endif`,bS=`#if NUM_SPOT_LIGHT_COORDS > 0
	varying vec4 vSpotLightCoord[ NUM_SPOT_LIGHT_COORDS ];
#endif
#if NUM_SPOT_LIGHT_MAPS > 0
	uniform sampler2D spotLightMap[ NUM_SPOT_LIGHT_MAPS ];
#endif
#ifdef USE_SHADOWMAP
	#if NUM_SUN_LIGHT_SHADOWS > 0
		#define SUN_LIGHT_CASCADES 2
		#if defined( SHADOWMAP_TYPE_PCF )
			uniform sampler2DShadow sunShadowMap[ NUM_SUN_LIGHT_SHADOWS ];
		#else
			uniform sampler2D sunShadowMap[ NUM_SUN_LIGHT_SHADOWS ];
		#endif
		uniform mat4 sunShadowMatrix[ NUM_SUN_LIGHT_SHADOWS * SUN_LIGHT_CASCADES ];
		uniform vec4 sunShadowCascade[ NUM_SUN_LIGHT_SHADOWS * SUN_LIGHT_CASCADES ];
		varying vec4 vSunShadowWorldPosition;
		varying vec3 vSunShadowWorldNormal;
		struct SunLightShadow {
			float shadowIntensity;
			float shadowBias;
			float shadowNormalBias;
			float shadowRadius;
			vec2 shadowMapSize;
		};
		uniform SunLightShadow sunLightShadows[ NUM_SUN_LIGHT_SHADOWS ];
	#endif
	#if NUM_DIR_LIGHT_SHADOWS > 0
		#if defined( SHADOWMAP_TYPE_PCF )
			uniform sampler2DShadow directionalShadowMap[ NUM_DIR_LIGHT_SHADOWS ];
		#else
			uniform sampler2D directionalShadowMap[ NUM_DIR_LIGHT_SHADOWS ];
		#endif
		varying vec4 vDirectionalShadowCoord[ NUM_DIR_LIGHT_SHADOWS ];
		struct DirectionalLightShadow {
			float shadowIntensity;
			float shadowBias;
			float shadowNormalBias;
			float shadowRadius;
			vec2 shadowMapSize;
		};
		uniform DirectionalLightShadow directionalLightShadows[ NUM_DIR_LIGHT_SHADOWS ];
	#endif
	#if NUM_SPOT_LIGHT_SHADOWS > 0
		#if defined( SHADOWMAP_TYPE_PCF )
			uniform sampler2DShadow spotShadowMap[ NUM_SPOT_LIGHT_SHADOWS ];
		#else
			uniform sampler2D spotShadowMap[ NUM_SPOT_LIGHT_SHADOWS ];
		#endif
		struct SpotLightShadow {
			float shadowIntensity;
			float shadowBias;
			float shadowNormalBias;
			float shadowRadius;
			vec2 shadowMapSize;
		};
		uniform SpotLightShadow spotLightShadows[ NUM_SPOT_LIGHT_SHADOWS ];
	#endif
	#if NUM_POINT_LIGHT_SHADOWS > 0
		#if defined( SHADOWMAP_TYPE_PCF )
			uniform samplerCubeShadow pointShadowMap[ NUM_POINT_LIGHT_SHADOWS ];
		#elif defined( SHADOWMAP_TYPE_BASIC )
			uniform samplerCube pointShadowMap[ NUM_POINT_LIGHT_SHADOWS ];
		#endif
		varying vec4 vPointShadowCoord[ NUM_POINT_LIGHT_SHADOWS ];
		struct PointLightShadow {
			float shadowIntensity;
			float shadowBias;
			float shadowNormalBias;
			float shadowRadius;
			vec2 shadowMapSize;
			float shadowCameraNear;
			float shadowCameraFar;
		};
		uniform PointLightShadow pointLightShadows[ NUM_POINT_LIGHT_SHADOWS ];
	#endif
	#if defined( SHADOWMAP_TYPE_PCF )
		float interleavedGradientNoise( vec2 position ) {
			return fract( 52.9829189 * fract( dot( position, vec2( 0.06711056, 0.00583715 ) ) ) );
		}
		vec2 vogelDiskSample( int sampleIndex, int samplesCount, float phi ) {
			const float goldenAngle = 2.399963229728653;
			float r = sqrt( ( float( sampleIndex ) + 0.5 ) / float( samplesCount ) );
			float theta = float( sampleIndex ) * goldenAngle + phi;
			return vec2( cos( theta ), sin( theta ) ) * r;
		}
	#endif
	#if defined( SHADOWMAP_TYPE_PCF )
		float getShadow( sampler2DShadow shadowMap, vec2 shadowMapSize, float shadowIntensity, float shadowBias, float shadowRadius, vec4 shadowCoord ) {
			float shadow = 1.0;
			shadowCoord.xyz /= shadowCoord.w;
			#ifdef USE_REVERSED_DEPTH_BUFFER
				shadowCoord.z -= shadowBias;
			#else
				shadowCoord.z += shadowBias;
			#endif
			bool inFrustum = shadowCoord.x >= 0.0 && shadowCoord.x <= 1.0 && shadowCoord.y >= 0.0 && shadowCoord.y <= 1.0;
			bool frustumTest = inFrustum && shadowCoord.z <= 1.0;
			if ( frustumTest ) {
				vec2 texelSize = vec2( 1.0 ) / shadowMapSize;
				vec2 radius = shadowRadius * texelSize;
				float phi = interleavedGradientNoise( gl_FragCoord.xy ) * PI2;
				shadow = (
					texture( shadowMap, vec3( shadowCoord.xy + vogelDiskSample( 0, 5, phi ) * radius, shadowCoord.z ) ) +
					texture( shadowMap, vec3( shadowCoord.xy + vogelDiskSample( 1, 5, phi ) * radius, shadowCoord.z ) ) +
					texture( shadowMap, vec3( shadowCoord.xy + vogelDiskSample( 2, 5, phi ) * radius, shadowCoord.z ) ) +
					texture( shadowMap, vec3( shadowCoord.xy + vogelDiskSample( 3, 5, phi ) * radius, shadowCoord.z ) ) +
					texture( shadowMap, vec3( shadowCoord.xy + vogelDiskSample( 4, 5, phi ) * radius, shadowCoord.z ) )
				) * 0.2;
			}
			return mix( 1.0, shadow, shadowIntensity );
		}
	#elif defined( SHADOWMAP_TYPE_VSM )
		float getShadow( sampler2D shadowMap, vec2 shadowMapSize, float shadowIntensity, float shadowBias, float shadowRadius, vec4 shadowCoord ) {
			float shadow = 1.0;
			shadowCoord.xyz /= shadowCoord.w;
			#ifdef USE_REVERSED_DEPTH_BUFFER
				shadowCoord.z -= shadowBias;
			#else
				shadowCoord.z += shadowBias;
			#endif
			bool inFrustum = shadowCoord.x >= 0.0 && shadowCoord.x <= 1.0 && shadowCoord.y >= 0.0 && shadowCoord.y <= 1.0;
			bool frustumTest = inFrustum && shadowCoord.z <= 1.0;
			if ( frustumTest ) {
				vec2 distribution = texture2D( shadowMap, shadowCoord.xy ).rg;
				float mean = distribution.x;
				float variance = distribution.y * distribution.y;
				#ifdef USE_REVERSED_DEPTH_BUFFER
					float hard_shadow = step( mean, shadowCoord.z );
				#else
					float hard_shadow = step( shadowCoord.z, mean );
				#endif
				
				if ( hard_shadow == 1.0 ) {
					shadow = 1.0;
				} else {
					variance = max( variance, 0.0000001 );
					float d = shadowCoord.z - mean;
					float p_max = variance / ( variance + d * d );
					p_max = clamp( ( p_max - 0.3 ) / 0.65, 0.0, 1.0 );
					shadow = max( hard_shadow, p_max );
				}
			}
			return mix( 1.0, shadow, shadowIntensity );
		}
	#else
		float getShadow( sampler2D shadowMap, vec2 shadowMapSize, float shadowIntensity, float shadowBias, float shadowRadius, vec4 shadowCoord ) {
			float shadow = 1.0;
			shadowCoord.xyz /= shadowCoord.w;
			#ifdef USE_REVERSED_DEPTH_BUFFER
				shadowCoord.z -= shadowBias;
			#else
				shadowCoord.z += shadowBias;
			#endif
			bool inFrustum = shadowCoord.x >= 0.0 && shadowCoord.x <= 1.0 && shadowCoord.y >= 0.0 && shadowCoord.y <= 1.0;
			bool frustumTest = inFrustum && shadowCoord.z <= 1.0;
			if ( frustumTest ) {
				float depth = texture2D( shadowMap, shadowCoord.xy ).r;
				#ifdef USE_REVERSED_DEPTH_BUFFER
					shadow = step( depth, shadowCoord.z );
				#else
					shadow = step( shadowCoord.z, depth );
				#endif
			}
			return mix( 1.0, shadow, shadowIntensity );
		}
	#endif
	#if NUM_SUN_LIGHT_SHADOWS > 0
		float getSunShadow(
			#if defined( SHADOWMAP_TYPE_PCF )
				sampler2DShadow shadowMap,
			#else
				sampler2D shadowMap,
			#endif
			SunLightShadow sunLightShadow,
			int shadowIndex
		) {
			vec4 shadowWorldPosition = vec4( vSunShadowWorldPosition.xyz + vSunShadowWorldNormal * sunLightShadow.shadowNormalBias, 1.0 );
			float viewDepth = vSunShadowWorldPosition.w;
			int cascadeOffset = shadowIndex * SUN_LIGHT_CASCADES;
			float shadow = 1.0;
			for ( int i = SUN_LIGHT_CASCADES - 1; i >= 0; i -- ) {
				vec4 cascade = sunShadowCascade[ cascadeOffset + i ];
				if ( viewDepth >= cascade.x && viewDepth < cascade.y ) {
					float cascadeShadow = getShadow(
						shadowMap,
						sunLightShadow.shadowMapSize,
						sunLightShadow.shadowIntensity,
						sunLightShadow.shadowBias,
						sunLightShadow.shadowRadius,
						sunShadowMatrix[ cascadeOffset + i ] * shadowWorldPosition
					);
					shadow = mix( cascadeShadow, shadow, smoothstep( cascade.z, cascade.y, viewDepth ) );
				}
			}
			return shadow;
		}
	#endif
	#if NUM_POINT_LIGHT_SHADOWS > 0
	#if defined( SHADOWMAP_TYPE_PCF )
	float getPointShadow( samplerCubeShadow shadowMap, vec2 shadowMapSize, float shadowIntensity, float shadowBias, float shadowRadius, vec4 shadowCoord, float shadowCameraNear, float shadowCameraFar ) {
		float shadow = 1.0;
		vec3 lightToPosition = shadowCoord.xyz;
		vec3 bd3D = normalize( lightToPosition );
		vec3 absVec = abs( lightToPosition );
		float viewSpaceZ = max( max( absVec.x, absVec.y ), absVec.z );
		if ( viewSpaceZ - shadowCameraFar <= 0.0 && viewSpaceZ - shadowCameraNear >= 0.0 ) {
			float lightDistance = length( lightToPosition );
			float depthRange = shadowCameraFar - shadowCameraNear;
			#ifdef USE_REVERSED_DEPTH_BUFFER
				float depthA = - shadowCameraNear / depthRange - shadowBias;
				float depthB = shadowCameraNear * shadowCameraFar / ( depthRange * lightDistance );
			#else
				float depthA = shadowCameraFar / depthRange + shadowBias;
				float depthB = - shadowCameraNear * shadowCameraFar / ( depthRange * lightDistance );
			#endif
			float texelSize = shadowRadius / shadowMapSize.x;
			vec3 absDir = abs( bd3D );
			vec3 tangent = absDir.x > absDir.z ? vec3( 0.0, 1.0, 0.0 ) : vec3( 1.0, 0.0, 0.0 );
			tangent = normalize( cross( bd3D, tangent ) );
			vec3 bitangent = cross( bd3D, tangent );
			float phi = interleavedGradientNoise( gl_FragCoord.xy ) * PI2;
			shadow = 0.0;
			for ( int i = 0; i < 5; i ++ ) {
				vec2 offset = vogelDiskSample( i, 5, phi );
				vec3 direction = bd3D + ( tangent * offset.x + bitangent * offset.y ) * texelSize;
				vec3 absDirection = abs( direction );
				float dp = depthA + depthB / max( max( absDirection.x, absDirection.y ), absDirection.z );
				shadow += texture( shadowMap, vec4( direction, dp ) );
			}
			shadow *= 0.2;
		}
		return mix( 1.0, shadow, shadowIntensity );
	}
	#elif defined( SHADOWMAP_TYPE_BASIC )
	float getPointShadow( samplerCube shadowMap, vec2 shadowMapSize, float shadowIntensity, float shadowBias, float shadowRadius, vec4 shadowCoord, float shadowCameraNear, float shadowCameraFar ) {
		float shadow = 1.0;
		vec3 lightToPosition = shadowCoord.xyz;
		vec3 absVec = abs( lightToPosition );
		float viewSpaceZ = max( max( absVec.x, absVec.y ), absVec.z );
		if ( viewSpaceZ - shadowCameraFar <= 0.0 && viewSpaceZ - shadowCameraNear >= 0.0 ) {
			float dp = ( shadowCameraFar * ( viewSpaceZ - shadowCameraNear ) ) / ( viewSpaceZ * ( shadowCameraFar - shadowCameraNear ) );
			dp += shadowBias;
			vec3 bd3D = normalize( lightToPosition );
			float depth = textureCube( shadowMap, bd3D ).r;
			#ifdef USE_REVERSED_DEPTH_BUFFER
				depth = 1.0 - depth;
			#endif
			shadow = step( dp, depth );
		}
		return mix( 1.0, shadow, shadowIntensity );
	}
	#endif
	#endif
#endif`,TS=`#if NUM_SPOT_LIGHT_COORDS > 0
	uniform mat4 spotLightMatrix[ NUM_SPOT_LIGHT_COORDS ];
	varying vec4 vSpotLightCoord[ NUM_SPOT_LIGHT_COORDS ];
#endif
#ifdef USE_SHADOWMAP
	#if NUM_SUN_LIGHT_SHADOWS > 0
		varying vec4 vSunShadowWorldPosition;
		varying vec3 vSunShadowWorldNormal;
	#endif
	#if NUM_DIR_LIGHT_SHADOWS > 0
		uniform mat4 directionalShadowMatrix[ NUM_DIR_LIGHT_SHADOWS ];
		varying vec4 vDirectionalShadowCoord[ NUM_DIR_LIGHT_SHADOWS ];
		struct DirectionalLightShadow {
			float shadowIntensity;
			float shadowBias;
			float shadowNormalBias;
			float shadowRadius;
			vec2 shadowMapSize;
		};
		uniform DirectionalLightShadow directionalLightShadows[ NUM_DIR_LIGHT_SHADOWS ];
	#endif
	#if NUM_SPOT_LIGHT_SHADOWS > 0
		struct SpotLightShadow {
			float shadowIntensity;
			float shadowBias;
			float shadowNormalBias;
			float shadowRadius;
			vec2 shadowMapSize;
		};
		uniform SpotLightShadow spotLightShadows[ NUM_SPOT_LIGHT_SHADOWS ];
	#endif
	#if NUM_POINT_LIGHT_SHADOWS > 0
		uniform mat4 pointShadowMatrix[ NUM_POINT_LIGHT_SHADOWS ];
		varying vec4 vPointShadowCoord[ NUM_POINT_LIGHT_SHADOWS ];
		struct PointLightShadow {
			float shadowIntensity;
			float shadowBias;
			float shadowNormalBias;
			float shadowRadius;
			vec2 shadowMapSize;
			float shadowCameraNear;
			float shadowCameraFar;
		};
		uniform PointLightShadow pointLightShadows[ NUM_POINT_LIGHT_SHADOWS ];
	#endif
#endif`,wS=`#if ( defined( USE_SHADOWMAP ) && ( NUM_DIR_LIGHT_SHADOWS > 0 || NUM_SUN_LIGHT_SHADOWS > 0 || NUM_POINT_LIGHT_SHADOWS > 0 ) ) || ( NUM_SPOT_LIGHT_COORDS > 0 )
	#ifdef HAS_NORMAL
		vec3 shadowWorldNormal = transformNormalByInverseViewMatrix( transformedNormal, viewMatrix );
	#else
		vec3 shadowWorldNormal = vec3( 0.0 );
	#endif
	vec4 shadowWorldPosition;
#endif
#if defined( USE_SHADOWMAP )
	#if NUM_SUN_LIGHT_SHADOWS > 0
		vSunShadowWorldPosition = vec4( worldPosition.xyz, - mvPosition.z );
		vSunShadowWorldNormal = shadowWorldNormal;
	#endif
	#if NUM_DIR_LIGHT_SHADOWS > 0
		#pragma unroll_loop_start
		for ( int i = 0; i < NUM_DIR_LIGHT_SHADOWS; i ++ ) {
			shadowWorldPosition = worldPosition + vec4( shadowWorldNormal * directionalLightShadows[ i ].shadowNormalBias, 0 );
			vDirectionalShadowCoord[ i ] = directionalShadowMatrix[ i ] * shadowWorldPosition;
		}
		#pragma unroll_loop_end
	#endif
	#if NUM_POINT_LIGHT_SHADOWS > 0
		#pragma unroll_loop_start
		for ( int i = 0; i < NUM_POINT_LIGHT_SHADOWS; i ++ ) {
			shadowWorldPosition = worldPosition + vec4( shadowWorldNormal * pointLightShadows[ i ].shadowNormalBias, 0 );
			vPointShadowCoord[ i ] = pointShadowMatrix[ i ] * shadowWorldPosition;
		}
		#pragma unroll_loop_end
	#endif
#endif
#if NUM_SPOT_LIGHT_COORDS > 0
	#pragma unroll_loop_start
	for ( int i = 0; i < NUM_SPOT_LIGHT_COORDS; i ++ ) {
		shadowWorldPosition = worldPosition;
		#if ( defined( USE_SHADOWMAP ) && UNROLLED_LOOP_INDEX < NUM_SPOT_LIGHT_SHADOWS )
			shadowWorldPosition.xyz += shadowWorldNormal * spotLightShadows[ i ].shadowNormalBias;
		#endif
		vSpotLightCoord[ i ] = spotLightMatrix[ i ] * shadowWorldPosition;
	}
	#pragma unroll_loop_end
#endif`,AS=`float getShadowMask() {
	float shadow = 1.0;
	#ifdef USE_SHADOWMAP
	#if NUM_SUN_LIGHT_SHADOWS > 0
	SunLightShadow sunLight;
	#pragma unroll_loop_start
	for ( int i = 0; i < NUM_SUN_LIGHT_SHADOWS; i ++ ) {
		sunLight = sunLightShadows[ i ];
		shadow *= receiveShadow ? getSunShadow( sunShadowMap[ i ], sunLight, UNROLLED_LOOP_INDEX ) : 1.0;
	}
	#pragma unroll_loop_end
	#endif
	#if NUM_DIR_LIGHT_SHADOWS > 0
	DirectionalLightShadow directionalLight;
	#pragma unroll_loop_start
	for ( int i = 0; i < NUM_DIR_LIGHT_SHADOWS; i ++ ) {
		directionalLight = directionalLightShadows[ i ];
		shadow *= receiveShadow ? getShadow( directionalShadowMap[ i ], directionalLight.shadowMapSize, directionalLight.shadowIntensity, directionalLight.shadowBias, directionalLight.shadowRadius, vDirectionalShadowCoord[ i ] ) : 1.0;
	}
	#pragma unroll_loop_end
	#endif
	#if NUM_SPOT_LIGHT_SHADOWS > 0
	SpotLightShadow spotLight;
	#pragma unroll_loop_start
	for ( int i = 0; i < NUM_SPOT_LIGHT_SHADOWS; i ++ ) {
		spotLight = spotLightShadows[ i ];
		shadow *= receiveShadow ? getShadow( spotShadowMap[ i ], spotLight.shadowMapSize, spotLight.shadowIntensity, spotLight.shadowBias, spotLight.shadowRadius, vSpotLightCoord[ i ] ) : 1.0;
	}
	#pragma unroll_loop_end
	#endif
	#if NUM_POINT_LIGHT_SHADOWS > 0 && ( defined( SHADOWMAP_TYPE_PCF ) || defined( SHADOWMAP_TYPE_BASIC ) )
	PointLightShadow pointLight;
	#pragma unroll_loop_start
	for ( int i = 0; i < NUM_POINT_LIGHT_SHADOWS; i ++ ) {
		pointLight = pointLightShadows[ i ];
		shadow *= receiveShadow ? getPointShadow( pointShadowMap[ i ], pointLight.shadowMapSize, pointLight.shadowIntensity, pointLight.shadowBias, pointLight.shadowRadius, vPointShadowCoord[ i ], pointLight.shadowCameraNear, pointLight.shadowCameraFar ) : 1.0;
	}
	#pragma unroll_loop_end
	#endif
	#endif
	return shadow;
}`,RS=`#ifdef USE_SKINNING
	mat4 boneMatX = getBoneMatrix( skinIndex.x );
	mat4 boneMatY = getBoneMatrix( skinIndex.y );
	mat4 boneMatZ = getBoneMatrix( skinIndex.z );
	mat4 boneMatW = getBoneMatrix( skinIndex.w );
#endif`,LS=`#ifdef USE_SKINNING
	uniform mat4 bindMatrix;
	uniform mat4 bindMatrixInverse;
	uniform highp sampler2D boneTexture;
	mat4 getBoneMatrix( const in float i ) {
		int size = textureSize( boneTexture, 0 ).x;
		int j = int( i ) * 4;
		int x = j % size;
		int y = j / size;
		vec4 v1 = texelFetch( boneTexture, ivec2( x, y ), 0 );
		vec4 v2 = texelFetch( boneTexture, ivec2( x + 1, y ), 0 );
		vec4 v3 = texelFetch( boneTexture, ivec2( x + 2, y ), 0 );
		vec4 v4 = texelFetch( boneTexture, ivec2( x + 3, y ), 0 );
		return mat4( v1, v2, v3, v4 );
	}
#endif`,CS=`#ifdef USE_SKINNING
	vec4 skinVertex = bindMatrix * vec4( transformed, 1.0 );
	vec4 skinned = vec4( 0.0 );
	skinned += boneMatX * skinVertex * skinWeight.x;
	skinned += boneMatY * skinVertex * skinWeight.y;
	skinned += boneMatZ * skinVertex * skinWeight.z;
	skinned += boneMatW * skinVertex * skinWeight.w;
	transformed = ( bindMatrixInverse * skinned ).xyz;
#endif`,IS=`#ifdef USE_SKINNING
	mat4 skinMatrix = mat4( 0.0 );
	skinMatrix += skinWeight.x * boneMatX;
	skinMatrix += skinWeight.y * boneMatY;
	skinMatrix += skinWeight.z * boneMatZ;
	skinMatrix += skinWeight.w * boneMatW;
	skinMatrix = bindMatrixInverse * skinMatrix * bindMatrix;
	objectNormal = vec4( skinMatrix * vec4( objectNormal, 0.0 ) ).xyz;
	#ifdef USE_TANGENT
		objectTangent = vec4( skinMatrix * vec4( objectTangent, 0.0 ) ).xyz;
	#endif
#endif`,PS=`float specularStrength;
#ifdef USE_SPECULARMAP
	vec4 texelSpecular = texture2D( specularMap, vSpecularMapUv );
	specularStrength = texelSpecular.r;
#else
	specularStrength = 1.0;
#endif`,NS=`#ifdef USE_SPECULARMAP
	uniform sampler2D specularMap;
#endif`,US=`#if defined( TONE_MAPPING )
	gl_FragColor.rgb = toneMapping( gl_FragColor.rgb );
#endif`,DS=`#ifndef saturate
#define saturate( a ) clamp( a, 0.0, 1.0 )
#endif
uniform float toneMappingExposure;
vec3 LinearToneMapping( vec3 color ) {
	return saturate( toneMappingExposure * color );
}
vec3 ReinhardToneMapping( vec3 color ) {
	color *= toneMappingExposure;
	return saturate( color / ( vec3( 1.0 ) + color ) );
}
vec3 CineonToneMapping( vec3 color ) {
	color *= toneMappingExposure;
	color = max( vec3( 0.0 ), color - 0.004 );
	return pow( ( color * ( 6.2 * color + 0.5 ) ) / ( color * ( 6.2 * color + 1.7 ) + 0.06 ), vec3( 2.2 ) );
}
vec3 RRTAndODTFit( vec3 v ) {
	vec3 a = v * ( v + 0.0245786 ) - 0.000090537;
	vec3 b = v * ( 0.983729 * v + 0.4329510 ) + 0.238081;
	return a / b;
}
vec3 ACESFilmicToneMapping( vec3 color ) {
	const mat3 ACESInputMat = mat3(
		vec3( 0.59719, 0.07600, 0.02840 ),		vec3( 0.35458, 0.90834, 0.13383 ),
		vec3( 0.04823, 0.01566, 0.83777 )
	);
	const mat3 ACESOutputMat = mat3(
		vec3(  1.60475, -0.10208, -0.00327 ),		vec3( -0.53108,  1.10813, -0.07276 ),
		vec3( -0.07367, -0.00605,  1.07602 )
	);
	color *= toneMappingExposure / 0.6;
	color = ACESInputMat * color;
	color = RRTAndODTFit( color );
	color = ACESOutputMat * color;
	return saturate( color );
}
const mat3 LINEAR_REC2020_TO_LINEAR_SRGB = mat3(
	vec3( 1.6605, - 0.1246, - 0.0182 ),
	vec3( - 0.5876, 1.1329, - 0.1006 ),
	vec3( - 0.0728, - 0.0083, 1.1187 )
);
const mat3 LINEAR_SRGB_TO_LINEAR_REC2020 = mat3(
	vec3( 0.6274, 0.0691, 0.0164 ),
	vec3( 0.3293, 0.9195, 0.0880 ),
	vec3( 0.0433, 0.0113, 0.8956 )
);
vec3 agxDefaultContrastApprox( vec3 x ) {
	vec3 x2 = x * x;
	vec3 x4 = x2 * x2;
	return + 15.5 * x4 * x2
		- 40.14 * x4 * x
		+ 31.96 * x4
		- 6.868 * x2 * x
		+ 0.4298 * x2
		+ 0.1191 * x
		- 0.00232;
}
vec3 AgXToneMapping( vec3 color ) {
	const mat3 AgXInsetMatrix = mat3(
		vec3( 0.856627153315983, 0.137318972929847, 0.11189821299995 ),
		vec3( 0.0951212405381588, 0.761241990602591, 0.0767994186031903 ),
		vec3( 0.0482516061458583, 0.101439036467562, 0.811302368396859 )
	);
	const mat3 AgXOutsetMatrix = mat3(
		vec3( 1.1271005818144368, - 0.1413297634984383, - 0.14132976349843826 ),
		vec3( - 0.11060664309660323, 1.157823702216272, - 0.11060664309660294 ),
		vec3( - 0.016493938717834573, - 0.016493938717834257, 1.2519364065950405 )
	);
	const float AgxMinEv = - 12.47393;	const float AgxMaxEv = 4.026069;
	color *= toneMappingExposure;
	color = LINEAR_SRGB_TO_LINEAR_REC2020 * color;
	color = AgXInsetMatrix * color;
	color = max( color, 1e-10 );	color = log2( color );
	color = ( color - AgxMinEv ) / ( AgxMaxEv - AgxMinEv );
	color = clamp( color, 0.0, 1.0 );
	color = agxDefaultContrastApprox( color );
	color = AgXOutsetMatrix * color;
	color = pow( max( vec3( 0.0 ), color ), vec3( 2.2 ) );
	color = LINEAR_REC2020_TO_LINEAR_SRGB * color;
	color = clamp( color, 0.0, 1.0 );
	return color;
}
vec3 NeutralToneMapping( vec3 color ) {
	const float StartCompression = 0.8 - 0.04;
	const float Desaturation = 0.15;
	color *= toneMappingExposure;
	float x = min( color.r, min( color.g, color.b ) );
	float offset = x < 0.08 ? x - 6.25 * x * x : 0.04;
	color -= offset;
	float peak = max( color.r, max( color.g, color.b ) );
	if ( peak < StartCompression ) return color;
	float d = 1. - StartCompression;
	float newPeak = 1. - d * d / ( peak + d - StartCompression );
	color *= newPeak / peak;
	float g = 1. - 1. / ( Desaturation * ( peak - newPeak ) + 1. );
	return mix( color, vec3( newPeak ), g );
}
vec3 CustomToneMapping( vec3 color ) { return color; }`,OS=`#ifdef USE_TRANSMISSION
	material.transmission = transmission;
	material.transmissionAlpha = 1.0;
	material.thickness = thickness;
	material.attenuationDistance = attenuationDistance;
	material.attenuationColor = attenuationColor;
	#ifdef USE_TRANSMISSIONMAP
		material.transmission *= texture2D( transmissionMap, vTransmissionMapUv ).r;
	#endif
	#ifdef USE_THICKNESSMAP
		material.thickness *= texture2D( thicknessMap, vThicknessMapUv ).g;
	#endif
	vec3 pos = vWorldPosition;
	vec3 v = normalize( cameraPosition - pos );
	vec3 n = transformNormalByInverseViewMatrix( normal, viewMatrix );
	vec4 transmitted = getIBLVolumeRefraction(
		n, v, material.roughness, material.diffuseContribution, material.specularColorBlended, material.specularF90,
		pos, modelMatrix, viewMatrix, projectionMatrix, material.dispersion, material.ior, material.thickness,
		material.attenuationColor, material.attenuationDistance );
	material.transmissionAlpha = mix( material.transmissionAlpha, transmitted.a, material.transmission );
	totalDiffuse = mix( totalDiffuse, transmitted.rgb, material.transmission );
#endif`,FS=`#ifdef USE_TRANSMISSION
	uniform float transmission;
	uniform float thickness;
	uniform float attenuationDistance;
	uniform vec3 attenuationColor;
	#ifdef USE_TRANSMISSIONMAP
		uniform sampler2D transmissionMap;
	#endif
	#ifdef USE_THICKNESSMAP
		uniform sampler2D thicknessMap;
	#endif
	uniform vec2 transmissionSamplerSize;
	uniform sampler2D transmissionSamplerMap;
	uniform mat4 modelMatrix;
	uniform mat4 projectionMatrix;
	varying vec3 vWorldPosition;
	float w0( float a ) {
		return ( 1.0 / 6.0 ) * ( a * ( a * ( - a + 3.0 ) - 3.0 ) + 1.0 );
	}
	float w1( float a ) {
		return ( 1.0 / 6.0 ) * ( a *  a * ( 3.0 * a - 6.0 ) + 4.0 );
	}
	float w2( float a ){
		return ( 1.0 / 6.0 ) * ( a * ( a * ( - 3.0 * a + 3.0 ) + 3.0 ) + 1.0 );
	}
	float w3( float a ) {
		return ( 1.0 / 6.0 ) * ( a * a * a );
	}
	float g0( float a ) {
		return w0( a ) + w1( a );
	}
	float g1( float a ) {
		return w2( a ) + w3( a );
	}
	float h0( float a ) {
		return - 1.0 + w1( a ) / ( w0( a ) + w1( a ) );
	}
	float h1( float a ) {
		return 1.0 + w3( a ) / ( w2( a ) + w3( a ) );
	}
	vec4 bicubic( sampler2D tex, vec2 uv, vec4 texelSize, float lod ) {
		uv = uv * texelSize.zw + 0.5;
		vec2 iuv = floor( uv );
		vec2 fuv = fract( uv );
		float g0x = g0( fuv.x );
		float g1x = g1( fuv.x );
		float h0x = h0( fuv.x );
		float h1x = h1( fuv.x );
		float h0y = h0( fuv.y );
		float h1y = h1( fuv.y );
		vec2 p0 = ( vec2( iuv.x + h0x, iuv.y + h0y ) - 0.5 ) * texelSize.xy;
		vec2 p1 = ( vec2( iuv.x + h1x, iuv.y + h0y ) - 0.5 ) * texelSize.xy;
		vec2 p2 = ( vec2( iuv.x + h0x, iuv.y + h1y ) - 0.5 ) * texelSize.xy;
		vec2 p3 = ( vec2( iuv.x + h1x, iuv.y + h1y ) - 0.5 ) * texelSize.xy;
		return g0( fuv.y ) * ( g0x * textureLod( tex, p0, lod ) + g1x * textureLod( tex, p1, lod ) ) +
			g1( fuv.y ) * ( g0x * textureLod( tex, p2, lod ) + g1x * textureLod( tex, p3, lod ) );
	}
	vec4 textureBicubic( sampler2D sampler, vec2 uv, float lod ) {
		vec2 fLodSize = vec2( textureSize( sampler, int( lod ) ) );
		vec2 cLodSize = vec2( textureSize( sampler, int( lod + 1.0 ) ) );
		vec2 fLodSizeInv = 1.0 / fLodSize;
		vec2 cLodSizeInv = 1.0 / cLodSize;
		vec4 fSample = bicubic( sampler, uv, vec4( fLodSizeInv, fLodSize ), floor( lod ) );
		vec4 cSample = bicubic( sampler, uv, vec4( cLodSizeInv, cLodSize ), ceil( lod ) );
		return mix( fSample, cSample, fract( lod ) );
	}
	vec3 getVolumeTransmissionRay( const in vec3 n, const in vec3 v, const in float thickness, const in float ior, const in mat4 modelMatrix ) {
		vec3 refractionVector = refract( - v, normalize( n ), 1.0 / ior );
		vec3 modelScale;
		modelScale.x = length( vec3( modelMatrix[ 0 ].xyz ) );
		modelScale.y = length( vec3( modelMatrix[ 1 ].xyz ) );
		modelScale.z = length( vec3( modelMatrix[ 2 ].xyz ) );
		return normalize( refractionVector ) * thickness * modelScale;
	}
	float applyIorToRoughness( const in float roughness, const in float ior ) {
		return roughness * clamp( ior * 2.0 - 2.0, 0.0, 1.0 );
	}
	vec4 getTransmissionSample( const in vec2 fragCoord, const in float roughness, const in float ior ) {
		float lod = log2( transmissionSamplerSize.x ) * applyIorToRoughness( roughness, ior );
		return textureBicubic( transmissionSamplerMap, fragCoord.xy, lod );
	}
	vec3 volumeAttenuation( const in float transmissionDistance, const in vec3 attenuationColor, const in float attenuationDistance ) {
		if ( isinf( attenuationDistance ) ) {
			return vec3( 1.0 );
		} else {
			vec3 attenuationCoefficient = -log( attenuationColor ) / attenuationDistance;
			vec3 transmittance = exp( - attenuationCoefficient * transmissionDistance );			return transmittance;
		}
	}
	vec4 getIBLVolumeRefraction( const in vec3 n, const in vec3 v, const in float roughness, const in vec3 diffuseColor,
		const in vec3 specularColor, const in float specularF90, const in vec3 position, const in mat4 modelMatrix,
		const in mat4 viewMatrix, const in mat4 projMatrix, const in float dispersion, const in float ior, const in float thickness,
		const in vec3 attenuationColor, const in float attenuationDistance ) {
		vec4 transmittedLight;
		vec3 transmittance;
		#ifdef USE_DISPERSION
			float halfSpread = ( ior - 1.0 ) * 0.025 * dispersion;
			vec3 iors = vec3( ior - halfSpread, ior, ior + halfSpread );
			for ( int i = 0; i < 3; i ++ ) {
				vec3 transmissionRay = getVolumeTransmissionRay( n, v, thickness, iors[ i ], modelMatrix );
				vec3 refractedRayExit = position + transmissionRay;
				vec4 ndcPos = projMatrix * viewMatrix * vec4( refractedRayExit, 1.0 );
				vec2 refractionCoords = ndcPos.xy / ndcPos.w;
				refractionCoords += 1.0;
				refractionCoords /= 2.0;
				vec4 transmissionSample = getTransmissionSample( refractionCoords, roughness, iors[ i ] );
				transmittedLight[ i ] = transmissionSample[ i ];
				transmittedLight.a += transmissionSample.a;
				transmittance[ i ] = diffuseColor[ i ] * volumeAttenuation( length( transmissionRay ), attenuationColor, attenuationDistance )[ i ];
			}
			transmittedLight.a /= 3.0;
		#else
			vec3 transmissionRay = getVolumeTransmissionRay( n, v, thickness, ior, modelMatrix );
			vec3 refractedRayExit = position + transmissionRay;
			vec4 ndcPos = projMatrix * viewMatrix * vec4( refractedRayExit, 1.0 );
			vec2 refractionCoords = ndcPos.xy / ndcPos.w;
			refractionCoords += 1.0;
			refractionCoords /= 2.0;
			transmittedLight = getTransmissionSample( refractionCoords, roughness, ior );
			transmittance = diffuseColor * volumeAttenuation( length( transmissionRay ), attenuationColor, attenuationDistance );
		#endif
		vec3 attenuatedColor = transmittance * transmittedLight.rgb;
		vec3 F = EnvironmentBRDF( n, v, specularColor, specularF90, roughness );
		float transmittanceFactor = ( transmittance.r + transmittance.g + transmittance.b ) / 3.0;
		return vec4( ( 1.0 - F ) * attenuatedColor, 1.0 - ( 1.0 - transmittedLight.a ) * transmittanceFactor );
	}
#endif`,BS=`#if defined( USE_UV ) || defined( USE_ANISOTROPY )
	varying vec2 vUv;
#endif
#ifdef USE_MAP
	varying vec2 vMapUv;
#endif
#ifdef USE_ALPHAMAP
	varying vec2 vAlphaMapUv;
#endif
#ifdef USE_LIGHTMAP
	varying vec2 vLightMapUv;
#endif
#ifdef USE_AOMAP
	varying vec2 vAoMapUv;
#endif
#ifdef USE_BUMPMAP
	varying vec2 vBumpMapUv;
#endif
#ifdef USE_NORMALMAP
	varying vec2 vNormalMapUv;
#endif
#ifdef USE_EMISSIVEMAP
	varying vec2 vEmissiveMapUv;
#endif
#ifdef USE_METALNESSMAP
	varying vec2 vMetalnessMapUv;
#endif
#ifdef USE_ROUGHNESSMAP
	varying vec2 vRoughnessMapUv;
#endif
#ifdef USE_DIFFUSE_ROUGHNESSMAP
	varying vec2 vDiffuseRoughnessMapUv;
#endif
#ifdef USE_ANISOTROPYMAP
	varying vec2 vAnisotropyMapUv;
#endif
#ifdef USE_CLEARCOATMAP
	varying vec2 vClearcoatMapUv;
#endif
#ifdef USE_CLEARCOAT_NORMALMAP
	varying vec2 vClearcoatNormalMapUv;
#endif
#ifdef USE_CLEARCOAT_ROUGHNESSMAP
	varying vec2 vClearcoatRoughnessMapUv;
#endif
#ifdef USE_IRIDESCENCEMAP
	varying vec2 vIridescenceMapUv;
#endif
#ifdef USE_IRIDESCENCE_THICKNESSMAP
	varying vec2 vIridescenceThicknessMapUv;
#endif
#ifdef USE_SHEEN_COLORMAP
	varying vec2 vSheenColorMapUv;
#endif
#ifdef USE_SHEEN_ROUGHNESSMAP
	varying vec2 vSheenRoughnessMapUv;
#endif
#ifdef USE_SPECULARMAP
	varying vec2 vSpecularMapUv;
#endif
#ifdef USE_SPECULAR_COLORMAP
	varying vec2 vSpecularColorMapUv;
#endif
#ifdef USE_SPECULAR_INTENSITYMAP
	varying vec2 vSpecularIntensityMapUv;
#endif
#ifdef USE_TRANSMISSIONMAP
	uniform mat3 transmissionMapTransform;
	varying vec2 vTransmissionMapUv;
#endif
#ifdef USE_THICKNESSMAP
	uniform mat3 thicknessMapTransform;
	varying vec2 vThicknessMapUv;
#endif`,kS=`#if defined( USE_UV ) || defined( USE_ANISOTROPY )
	varying vec2 vUv;
#endif
#ifdef USE_MAP
	uniform mat3 mapTransform;
	varying vec2 vMapUv;
#endif
#ifdef USE_ALPHAMAP
	uniform mat3 alphaMapTransform;
	varying vec2 vAlphaMapUv;
#endif
#ifdef USE_LIGHTMAP
	uniform mat3 lightMapTransform;
	varying vec2 vLightMapUv;
#endif
#ifdef USE_AOMAP
	uniform mat3 aoMapTransform;
	varying vec2 vAoMapUv;
#endif
#ifdef USE_BUMPMAP
	uniform mat3 bumpMapTransform;
	varying vec2 vBumpMapUv;
#endif
#ifdef USE_NORMALMAP
	uniform mat3 normalMapTransform;
	varying vec2 vNormalMapUv;
#endif
#ifdef USE_DISPLACEMENTMAP
	uniform mat3 displacementMapTransform;
	varying vec2 vDisplacementMapUv;
#endif
#ifdef USE_EMISSIVEMAP
	uniform mat3 emissiveMapTransform;
	varying vec2 vEmissiveMapUv;
#endif
#ifdef USE_METALNESSMAP
	uniform mat3 metalnessMapTransform;
	varying vec2 vMetalnessMapUv;
#endif
#ifdef USE_ROUGHNESSMAP
	uniform mat3 roughnessMapTransform;
	varying vec2 vRoughnessMapUv;
#endif
#ifdef USE_DIFFUSE_ROUGHNESSMAP
	uniform mat3 diffuseRoughnessMapTransform;
	varying vec2 vDiffuseRoughnessMapUv;
#endif
#ifdef USE_ANISOTROPYMAP
	uniform mat3 anisotropyMapTransform;
	varying vec2 vAnisotropyMapUv;
#endif
#ifdef USE_CLEARCOATMAP
	uniform mat3 clearcoatMapTransform;
	varying vec2 vClearcoatMapUv;
#endif
#ifdef USE_CLEARCOAT_NORMALMAP
	uniform mat3 clearcoatNormalMapTransform;
	varying vec2 vClearcoatNormalMapUv;
#endif
#ifdef USE_CLEARCOAT_ROUGHNESSMAP
	uniform mat3 clearcoatRoughnessMapTransform;
	varying vec2 vClearcoatRoughnessMapUv;
#endif
#ifdef USE_SHEEN_COLORMAP
	uniform mat3 sheenColorMapTransform;
	varying vec2 vSheenColorMapUv;
#endif
#ifdef USE_SHEEN_ROUGHNESSMAP
	uniform mat3 sheenRoughnessMapTransform;
	varying vec2 vSheenRoughnessMapUv;
#endif
#ifdef USE_IRIDESCENCEMAP
	uniform mat3 iridescenceMapTransform;
	varying vec2 vIridescenceMapUv;
#endif
#ifdef USE_IRIDESCENCE_THICKNESSMAP
	uniform mat3 iridescenceThicknessMapTransform;
	varying vec2 vIridescenceThicknessMapUv;
#endif
#ifdef USE_SPECULARMAP
	uniform mat3 specularMapTransform;
	varying vec2 vSpecularMapUv;
#endif
#ifdef USE_SPECULAR_COLORMAP
	uniform mat3 specularColorMapTransform;
	varying vec2 vSpecularColorMapUv;
#endif
#ifdef USE_SPECULAR_INTENSITYMAP
	uniform mat3 specularIntensityMapTransform;
	varying vec2 vSpecularIntensityMapUv;
#endif
#ifdef USE_TRANSMISSIONMAP
	uniform mat3 transmissionMapTransform;
	varying vec2 vTransmissionMapUv;
#endif
#ifdef USE_THICKNESSMAP
	uniform mat3 thicknessMapTransform;
	varying vec2 vThicknessMapUv;
#endif`,HS=`#if defined( USE_UV ) || defined( USE_ANISOTROPY )
	vUv = vec3( uv, 1 ).xy;
#endif
#ifdef USE_MAP
	vMapUv = ( mapTransform * vec3( MAP_UV, 1 ) ).xy;
#endif
#ifdef USE_ALPHAMAP
	vAlphaMapUv = ( alphaMapTransform * vec3( ALPHAMAP_UV, 1 ) ).xy;
#endif
#ifdef USE_LIGHTMAP
	vLightMapUv = ( lightMapTransform * vec3( LIGHTMAP_UV, 1 ) ).xy;
#endif
#ifdef USE_AOMAP
	vAoMapUv = ( aoMapTransform * vec3( AOMAP_UV, 1 ) ).xy;
#endif
#ifdef USE_BUMPMAP
	vBumpMapUv = ( bumpMapTransform * vec3( BUMPMAP_UV, 1 ) ).xy;
#endif
#ifdef USE_NORMALMAP
	vNormalMapUv = ( normalMapTransform * vec3( NORMALMAP_UV, 1 ) ).xy;
#endif
#ifdef USE_DISPLACEMENTMAP
	vDisplacementMapUv = ( displacementMapTransform * vec3( DISPLACEMENTMAP_UV, 1 ) ).xy;
#endif
#ifdef USE_EMISSIVEMAP
	vEmissiveMapUv = ( emissiveMapTransform * vec3( EMISSIVEMAP_UV, 1 ) ).xy;
#endif
#ifdef USE_METALNESSMAP
	vMetalnessMapUv = ( metalnessMapTransform * vec3( METALNESSMAP_UV, 1 ) ).xy;
#endif
#ifdef USE_ROUGHNESSMAP
	vRoughnessMapUv = ( roughnessMapTransform * vec3( ROUGHNESSMAP_UV, 1 ) ).xy;
#endif
#ifdef USE_DIFFUSE_ROUGHNESSMAP
	vDiffuseRoughnessMapUv = ( diffuseRoughnessMapTransform * vec3( DIFFUSE_ROUGHNESSMAP_UV, 1 ) ).xy;
#endif
#ifdef USE_ANISOTROPYMAP
	vAnisotropyMapUv = ( anisotropyMapTransform * vec3( ANISOTROPYMAP_UV, 1 ) ).xy;
#endif
#ifdef USE_CLEARCOATMAP
	vClearcoatMapUv = ( clearcoatMapTransform * vec3( CLEARCOATMAP_UV, 1 ) ).xy;
#endif
#ifdef USE_CLEARCOAT_NORMALMAP
	vClearcoatNormalMapUv = ( clearcoatNormalMapTransform * vec3( CLEARCOAT_NORMALMAP_UV, 1 ) ).xy;
#endif
#ifdef USE_CLEARCOAT_ROUGHNESSMAP
	vClearcoatRoughnessMapUv = ( clearcoatRoughnessMapTransform * vec3( CLEARCOAT_ROUGHNESSMAP_UV, 1 ) ).xy;
#endif
#ifdef USE_IRIDESCENCEMAP
	vIridescenceMapUv = ( iridescenceMapTransform * vec3( IRIDESCENCEMAP_UV, 1 ) ).xy;
#endif
#ifdef USE_IRIDESCENCE_THICKNESSMAP
	vIridescenceThicknessMapUv = ( iridescenceThicknessMapTransform * vec3( IRIDESCENCE_THICKNESSMAP_UV, 1 ) ).xy;
#endif
#ifdef USE_SHEEN_COLORMAP
	vSheenColorMapUv = ( sheenColorMapTransform * vec3( SHEEN_COLORMAP_UV, 1 ) ).xy;
#endif
#ifdef USE_SHEEN_ROUGHNESSMAP
	vSheenRoughnessMapUv = ( sheenRoughnessMapTransform * vec3( SHEEN_ROUGHNESSMAP_UV, 1 ) ).xy;
#endif
#ifdef USE_SPECULARMAP
	vSpecularMapUv = ( specularMapTransform * vec3( SPECULARMAP_UV, 1 ) ).xy;
#endif
#ifdef USE_SPECULAR_COLORMAP
	vSpecularColorMapUv = ( specularColorMapTransform * vec3( SPECULAR_COLORMAP_UV, 1 ) ).xy;
#endif
#ifdef USE_SPECULAR_INTENSITYMAP
	vSpecularIntensityMapUv = ( specularIntensityMapTransform * vec3( SPECULAR_INTENSITYMAP_UV, 1 ) ).xy;
#endif
#ifdef USE_TRANSMISSIONMAP
	vTransmissionMapUv = ( transmissionMapTransform * vec3( TRANSMISSIONMAP_UV, 1 ) ).xy;
#endif
#ifdef USE_THICKNESSMAP
	vThicknessMapUv = ( thicknessMapTransform * vec3( THICKNESSMAP_UV, 1 ) ).xy;
#endif`,VS=`#if defined( USE_ENVMAP ) || defined( DISTANCE ) || defined ( USE_SHADOWMAP ) || defined ( USE_TRANSMISSION ) || NUM_SPOT_LIGHT_COORDS > 0
	vec4 worldPosition = vec4( transformed, 1.0 );
	#ifdef USE_BATCHING
		worldPosition = batchingMatrix * worldPosition;
	#endif
	#ifdef USE_INSTANCING
		worldPosition = instanceMatrix * worldPosition;
	#endif
	worldPosition = modelMatrix * worldPosition;
#endif`,zS=`varying vec2 vUv;
uniform mat3 uvTransform;
void main() {
	vUv = ( uvTransform * vec3( uv, 1 ) ).xy;
	gl_Position = vec4( position.xy, 1.0, 1.0 );
}`,GS=`uniform sampler2D t2D;
uniform float backgroundIntensity;
varying vec2 vUv;
void main() {
	vec4 texColor = texture2D( t2D, vUv );
	#ifdef DECODE_VIDEO_TEXTURE
		texColor = vec4( mix( pow( texColor.rgb * 0.9478672986 + vec3( 0.0521327014 ), vec3( 2.4 ) ), texColor.rgb * 0.0773993808, vec3( lessThanEqual( texColor.rgb, vec3( 0.04045 ) ) ) ), texColor.w );
	#endif
	texColor.rgb *= backgroundIntensity;
	gl_FragColor = texColor;
	#include <tonemapping_fragment>
	#include <colorspace_fragment>
}`,WS=`varying vec3 vWorldDirection;
#include <common>
void main() {
	vWorldDirection = transformDirection( position, modelMatrix );
	#include <begin_vertex>
	#include <project_vertex>
	gl_Position.z = gl_Position.w;
}`,XS=`uniform float backgroundBlurriness;
uniform float backgroundIntensity;
uniform mat3 backgroundRotation;
varying vec3 vWorldDirection;
#include <envmap_common_pars_fragment>
void main() {
	#ifdef ENVMAP_TYPE_PMREM
		vec4 texColor = textureLod( envMap, backgroundRotation * vWorldDirection, roughnessToMip( backgroundBlurriness ) );
	#else
		vec4 texColor = textureCube( envMap, backgroundRotation * vWorldDirection );
	#endif
	texColor.rgb *= backgroundIntensity;
	gl_FragColor = texColor;
	#include <tonemapping_fragment>
	#include <colorspace_fragment>
}`,qS=`varying vec3 vWorldDirection;
#include <common>
void main() {
	vWorldDirection = transformDirection( position, modelMatrix );
	#include <begin_vertex>
	#include <project_vertex>
	gl_Position.z = gl_Position.w;
}`,YS=`uniform samplerCube tCube;
uniform float tFlip;
uniform float opacity;
varying vec3 vWorldDirection;
void main() {
	vec4 texColor = textureCube( tCube, vec3( tFlip * vWorldDirection.x, vWorldDirection.yz ) );
	gl_FragColor = texColor;
	gl_FragColor.a *= opacity;
	#include <tonemapping_fragment>
	#include <colorspace_fragment>
}`,jS=`#include <common>
#include <batching_pars_vertex>
#include <uv_pars_vertex>
#include <displacementmap_pars_vertex>
#include <morphtarget_pars_vertex>
#include <skinning_pars_vertex>
#include <logdepthbuf_pars_vertex>
#include <clipping_planes_pars_vertex>
varying vec2 vHighPrecisionZW;
void main() {
	#include <uv_vertex>
	#include <batching_vertex>
	#include <skinbase_vertex>
	#include <morphinstance_vertex>
	#ifdef USE_DISPLACEMENTMAP
		#include <beginnormal_vertex>
		#include <morphnormal_vertex>
		#include <skinnormal_vertex>
	#endif
	#include <begin_vertex>
	#include <morphtarget_vertex>
	#include <skinning_vertex>
	#include <displacementmap_vertex>
	#include <project_vertex>
	#include <logdepthbuf_vertex>
	#include <clipping_planes_vertex>
	vHighPrecisionZW = gl_Position.zw;
}`,$S=`#if DEPTH_PACKING == 3200
	uniform float opacity;
#endif
#include <common>
#include <packing>
#include <uv_pars_fragment>
#include <map_pars_fragment>
#include <alphamap_pars_fragment>
#include <alphatest_pars_fragment>
#include <alphahash_pars_fragment>
#include <logdepthbuf_pars_fragment>
#include <clipping_planes_pars_fragment>
varying vec2 vHighPrecisionZW;
void main() {
	vec4 diffuseColor = vec4( 1.0 );
	#include <clipping_planes_fragment>
	#if DEPTH_PACKING == 3200
		diffuseColor.a = opacity;
	#endif
	#include <map_fragment>
	#include <alphamap_fragment>
	#include <alphatest_fragment>
	#include <alphahash_fragment>
	#include <logdepthbuf_fragment>
	#ifdef USE_REVERSED_DEPTH_BUFFER
		float fragCoordZ = vHighPrecisionZW[ 0 ] / vHighPrecisionZW[ 1 ];
	#else
		float fragCoordZ = 0.5 * vHighPrecisionZW[ 0 ] / vHighPrecisionZW[ 1 ] + 0.5;
	#endif
	#if DEPTH_PACKING == 3200
		gl_FragColor = vec4( vec3( 1.0 - fragCoordZ ), opacity );
	#elif DEPTH_PACKING == 3201
		gl_FragColor = packDepthToRGBA( fragCoordZ );
	#elif DEPTH_PACKING == 3202
		gl_FragColor = vec4( packDepthToRGB( fragCoordZ ), 1.0 );
	#elif DEPTH_PACKING == 3203
		gl_FragColor = vec4( packDepthToRG( fragCoordZ ), 0.0, 1.0 );
	#endif
}`,ZS=`#define DISTANCE
varying vec3 vWorldPosition;
#include <common>
#include <batching_pars_vertex>
#include <uv_pars_vertex>
#include <displacementmap_pars_vertex>
#include <morphtarget_pars_vertex>
#include <skinning_pars_vertex>
#include <clipping_planes_pars_vertex>
void main() {
	#include <uv_vertex>
	#include <batching_vertex>
	#include <skinbase_vertex>
	#include <morphinstance_vertex>
	#ifdef USE_DISPLACEMENTMAP
		#include <beginnormal_vertex>
		#include <morphnormal_vertex>
		#include <skinnormal_vertex>
	#endif
	#include <begin_vertex>
	#include <morphtarget_vertex>
	#include <skinning_vertex>
	#include <displacementmap_vertex>
	#include <project_vertex>
	#include <worldpos_vertex>
	#include <clipping_planes_vertex>
	vWorldPosition = worldPosition.xyz;
}`,KS=`#define DISTANCE
uniform vec3 referencePosition;
uniform float nearDistance;
uniform float farDistance;
varying vec3 vWorldPosition;
#include <common>
#include <uv_pars_fragment>
#include <map_pars_fragment>
#include <alphamap_pars_fragment>
#include <alphatest_pars_fragment>
#include <alphahash_pars_fragment>
#include <clipping_planes_pars_fragment>
void main() {
	vec4 diffuseColor = vec4( 1.0 );
	#include <clipping_planes_fragment>
	#include <map_fragment>
	#include <alphamap_fragment>
	#include <alphatest_fragment>
	#include <alphahash_fragment>
	float dist = length( vWorldPosition - referencePosition );
	dist = ( dist - nearDistance ) / ( farDistance - nearDistance );
	dist = saturate( dist );
	gl_FragColor = vec4( dist, 0.0, 0.0, 1.0 );
}`,JS=`varying vec3 vWorldDirection;
#include <common>
void main() {
	vWorldDirection = transformDirection( position, modelMatrix );
	#include <begin_vertex>
	#include <project_vertex>
}`,QS=`uniform sampler2D tEquirect;
varying vec3 vWorldDirection;
#include <common>
void main() {
	vec3 direction = normalize( vWorldDirection );
	vec2 sampleUV = equirectUv( direction );
	gl_FragColor = texture2D( tEquirect, sampleUV );
	#include <tonemapping_fragment>
	#include <colorspace_fragment>
}`,eb=`uniform float scale;
attribute float lineDistance;
varying float vLineDistance;
#include <common>
#include <uv_pars_vertex>
#include <color_pars_vertex>
#include <fog_pars_vertex>
#include <morphtarget_pars_vertex>
#include <logdepthbuf_pars_vertex>
#include <clipping_planes_pars_vertex>
void main() {
	vLineDistance = scale * lineDistance;
	#include <uv_vertex>
	#include <color_vertex>
	#include <morphinstance_vertex>
	#include <morphcolor_vertex>
	#include <begin_vertex>
	#include <morphtarget_vertex>
	#include <project_vertex>
	#include <logdepthbuf_vertex>
	#include <clipping_planes_vertex>
	#include <fog_vertex>
}`,tb=`uniform vec3 diffuse;
uniform float opacity;
uniform float dashSize;
uniform float totalSize;
varying float vLineDistance;
#include <common>
#include <color_pars_fragment>
#include <uv_pars_fragment>
#include <map_pars_fragment>
#include <fog_pars_fragment>
#include <logdepthbuf_pars_fragment>
#include <clipping_planes_pars_fragment>
void main() {
	vec4 diffuseColor = vec4( diffuse, opacity );
	#include <clipping_planes_fragment>
	if ( mod( vLineDistance, totalSize ) > dashSize ) {
		discard;
	}
	vec3 outgoingLight = vec3( 0.0 );
	#include <logdepthbuf_fragment>
	#include <map_fragment>
	#include <color_fragment>
	outgoingLight = diffuseColor.rgb;
	#include <opaque_fragment>
	#include <tonemapping_fragment>
	#include <colorspace_fragment>
	#include <fog_fragment>
	#include <premultiplied_alpha_fragment>
}`,nb=`#include <common>
#include <batching_pars_vertex>
#include <uv_pars_vertex>
#include <envmap_pars_vertex>
#include <color_pars_vertex>
#include <fog_pars_vertex>
#include <morphtarget_pars_vertex>
#include <skinning_pars_vertex>
#include <logdepthbuf_pars_vertex>
#include <clipping_planes_pars_vertex>
void main() {
	#include <uv_vertex>
	#include <color_vertex>
	#include <morphinstance_vertex>
	#include <morphcolor_vertex>
	#include <batching_vertex>
	#if defined ( USE_ENVMAP ) || defined ( USE_SKINNING )
		#include <beginnormal_vertex>
		#include <morphnormal_vertex>
		#include <skinbase_vertex>
		#include <skinnormal_vertex>
		#include <defaultnormal_vertex>
	#endif
	#include <begin_vertex>
	#include <morphtarget_vertex>
	#include <skinning_vertex>
	#include <project_vertex>
	#include <logdepthbuf_vertex>
	#include <clipping_planes_vertex>
	#include <worldpos_vertex>
	#include <envmap_vertex>
	#include <fog_vertex>
}`,ib=`uniform vec3 diffuse;
uniform float opacity;
#ifndef FLAT_SHADED
	varying vec3 vNormal;
#endif
#include <common>
#include <dithering_pars_fragment>
#include <color_pars_fragment>
#include <uv_pars_fragment>
#include <map_pars_fragment>
#include <alphamap_pars_fragment>
#include <alphatest_pars_fragment>
#include <alphahash_pars_fragment>
#include <aomap_pars_fragment>
#include <lightmap_pars_fragment>
#include <envmap_common_pars_fragment>
#include <envmap_pars_fragment>
#include <fog_pars_fragment>
#include <specularmap_pars_fragment>
#include <logdepthbuf_pars_fragment>
#include <clipping_planes_pars_fragment>
void main() {
	vec4 diffuseColor = vec4( diffuse, opacity );
	#include <clipping_planes_fragment>
	#include <logdepthbuf_fragment>
	#include <map_fragment>
	#include <color_fragment>
	#include <alphamap_fragment>
	#include <alphatest_fragment>
	#include <alphahash_fragment>
	#include <specularmap_fragment>
	ReflectedLight reflectedLight = ReflectedLight( vec3( 0.0 ), vec3( 0.0 ), vec3( 0.0 ), vec3( 0.0 ) );
	#ifdef USE_LIGHTMAP
		vec4 lightMapTexel = texture2D( lightMap, vLightMapUv );
		reflectedLight.indirectDiffuse += lightMapTexel.rgb * lightMapIntensity * RECIPROCAL_PI;
	#else
		reflectedLight.indirectDiffuse += vec3( 1.0 );
	#endif
	#include <aomap_fragment>
	reflectedLight.indirectDiffuse *= diffuseColor.rgb;
	vec3 outgoingLight = reflectedLight.indirectDiffuse;
	#include <envmap_fragment>
	#include <opaque_fragment>
	#include <tonemapping_fragment>
	#include <colorspace_fragment>
	#include <fog_fragment>
	#include <premultiplied_alpha_fragment>
	#include <dithering_fragment>
}`,sb=`#define LAMBERT
varying vec3 vViewPosition;
#include <common>
#include <batching_pars_vertex>
#include <uv_pars_vertex>
#include <displacementmap_pars_vertex>
#include <envmap_pars_vertex>
#include <color_pars_vertex>
#include <fog_pars_vertex>
#include <normal_pars_vertex>
#include <morphtarget_pars_vertex>
#include <skinning_pars_vertex>
#include <shadowmap_pars_vertex>
#include <logdepthbuf_pars_vertex>
#include <clipping_planes_pars_vertex>
void main() {
	#include <uv_vertex>
	#include <color_vertex>
	#include <morphinstance_vertex>
	#include <morphcolor_vertex>
	#include <batching_vertex>
	#include <beginnormal_vertex>
	#include <morphnormal_vertex>
	#include <skinbase_vertex>
	#include <skinnormal_vertex>
	#include <defaultnormal_vertex>
	#include <normal_vertex>
	#include <begin_vertex>
	#include <morphtarget_vertex>
	#include <skinning_vertex>
	#include <displacementmap_vertex>
	#include <project_vertex>
	#include <logdepthbuf_vertex>
	#include <clipping_planes_vertex>
	vViewPosition = - mvPosition.xyz;
	#include <worldpos_vertex>
	#include <envmap_vertex>
	#include <shadowmap_vertex>
	#include <fog_vertex>
}`,rb=`#define LAMBERT
uniform vec3 diffuse;
uniform vec3 emissive;
uniform float opacity;
#include <common>
#include <dithering_pars_fragment>
#include <color_pars_fragment>
#include <uv_pars_fragment>
#include <map_pars_fragment>
#include <alphamap_pars_fragment>
#include <alphatest_pars_fragment>
#include <alphahash_pars_fragment>
#include <aomap_pars_fragment>
#include <lightmap_pars_fragment>
#include <emissivemap_pars_fragment>
#include <envmap_common_pars_fragment>
#include <envmap_pars_fragment>
#include <envmap_physical_pars_fragment>
#include <fog_pars_fragment>
#include <bsdfs>
#include <lights_pars_begin>
#include <normal_pars_fragment>
#include <lights_lambert_pars_fragment>
#include <shadowmap_pars_fragment>
#include <bumpmap_pars_fragment>
#include <normalmap_pars_fragment>
#include <specularmap_pars_fragment>
#include <logdepthbuf_pars_fragment>
#include <clipping_planes_pars_fragment>
void main() {
	vec4 diffuseColor = vec4( diffuse, opacity );
	#include <clipping_planes_fragment>
	ReflectedLight reflectedLight = ReflectedLight( vec3( 0.0 ), vec3( 0.0 ), vec3( 0.0 ), vec3( 0.0 ) );
	vec3 totalEmissiveRadiance = emissive;
	#include <logdepthbuf_fragment>
	#include <map_fragment>
	#include <color_fragment>
	#include <alphamap_fragment>
	#include <alphatest_fragment>
	#include <alphahash_fragment>
	#include <specularmap_fragment>
	#include <normal_fragment_begin>
	#include <normal_fragment_maps>
	#include <emissivemap_fragment>
	#include <lights_lambert_fragment>
	#include <lights_fragment_begin>
	#include <lights_fragment_maps>
	#include <lights_fragment_end>
	#include <aomap_fragment>
	vec3 outgoingLight = reflectedLight.directDiffuse + reflectedLight.indirectDiffuse + totalEmissiveRadiance;
	#include <envmap_fragment>
	#include <opaque_fragment>
	#include <tonemapping_fragment>
	#include <colorspace_fragment>
	#include <fog_fragment>
	#include <premultiplied_alpha_fragment>
	#include <dithering_fragment>
}`,ob=`#define MATCAP
varying vec3 vViewPosition;
#include <common>
#include <batching_pars_vertex>
#include <uv_pars_vertex>
#include <color_pars_vertex>
#include <displacementmap_pars_vertex>
#include <fog_pars_vertex>
#include <normal_pars_vertex>
#include <morphtarget_pars_vertex>
#include <skinning_pars_vertex>
#include <logdepthbuf_pars_vertex>
#include <clipping_planes_pars_vertex>
void main() {
	#include <uv_vertex>
	#include <color_vertex>
	#include <morphinstance_vertex>
	#include <morphcolor_vertex>
	#include <batching_vertex>
	#include <beginnormal_vertex>
	#include <morphnormal_vertex>
	#include <skinbase_vertex>
	#include <skinnormal_vertex>
	#include <defaultnormal_vertex>
	#include <normal_vertex>
	#include <begin_vertex>
	#include <morphtarget_vertex>
	#include <skinning_vertex>
	#include <displacementmap_vertex>
	#include <project_vertex>
	#include <logdepthbuf_vertex>
	#include <clipping_planes_vertex>
	#include <fog_vertex>
	vViewPosition = - mvPosition.xyz;
}`,ab=`#define MATCAP
uniform vec3 diffuse;
uniform float opacity;
uniform sampler2D matcap;
varying vec3 vViewPosition;
#include <common>
#include <dithering_pars_fragment>
#include <color_pars_fragment>
#include <uv_pars_fragment>
#include <map_pars_fragment>
#include <alphamap_pars_fragment>
#include <alphatest_pars_fragment>
#include <alphahash_pars_fragment>
#include <fog_pars_fragment>
#include <normal_pars_fragment>
#include <bumpmap_pars_fragment>
#include <normalmap_pars_fragment>
#include <logdepthbuf_pars_fragment>
#include <clipping_planes_pars_fragment>
void main() {
	vec4 diffuseColor = vec4( diffuse, opacity );
	#include <clipping_planes_fragment>
	#include <logdepthbuf_fragment>
	#include <map_fragment>
	#include <color_fragment>
	#include <alphamap_fragment>
	#include <alphatest_fragment>
	#include <alphahash_fragment>
	#include <normal_fragment_begin>
	#include <normal_fragment_maps>
	vec3 viewDir = normalize( vViewPosition );
	vec3 x = normalize( vec3( viewDir.z, 0.0, - viewDir.x ) );
	vec3 y = cross( viewDir, x );
	vec2 uv = vec2( dot( x, normal ), dot( y, normal ) ) * 0.495 + 0.5;
	#ifdef USE_MATCAP
		vec4 matcapColor = texture2D( matcap, uv );
	#else
		vec4 matcapColor = vec4( vec3( mix( 0.2, 0.8, uv.y ) ), 1.0 );
	#endif
	vec3 outgoingLight = diffuseColor.rgb * matcapColor.rgb;
	#include <opaque_fragment>
	#include <tonemapping_fragment>
	#include <colorspace_fragment>
	#include <fog_fragment>
	#include <premultiplied_alpha_fragment>
	#include <dithering_fragment>
}`,lb=`#define NORMAL
#if defined( FLAT_SHADED ) || defined( USE_BUMPMAP ) || defined( USE_NORMALMAP_TANGENTSPACE )
	varying vec3 vViewPosition;
#endif
#include <common>
#include <batching_pars_vertex>
#include <uv_pars_vertex>
#include <displacementmap_pars_vertex>
#include <normal_pars_vertex>
#include <morphtarget_pars_vertex>
#include <skinning_pars_vertex>
#include <logdepthbuf_pars_vertex>
#include <clipping_planes_pars_vertex>
void main() {
	#include <uv_vertex>
	#include <batching_vertex>
	#include <beginnormal_vertex>
	#include <morphinstance_vertex>
	#include <morphnormal_vertex>
	#include <skinbase_vertex>
	#include <skinnormal_vertex>
	#include <defaultnormal_vertex>
	#include <normal_vertex>
	#include <begin_vertex>
	#include <morphtarget_vertex>
	#include <skinning_vertex>
	#include <displacementmap_vertex>
	#include <project_vertex>
	#include <logdepthbuf_vertex>
	#include <clipping_planes_vertex>
#if defined( FLAT_SHADED ) || defined( USE_BUMPMAP ) || defined( USE_NORMALMAP_TANGENTSPACE )
	vViewPosition = - mvPosition.xyz;
#endif
}`,cb=`#define NORMAL
uniform float opacity;
#if defined( FLAT_SHADED ) || defined( USE_BUMPMAP ) || defined( USE_NORMALMAP_TANGENTSPACE )
	varying vec3 vViewPosition;
#endif
#include <uv_pars_fragment>
#include <normal_pars_fragment>
#include <bumpmap_pars_fragment>
#include <normalmap_pars_fragment>
#include <logdepthbuf_pars_fragment>
#include <clipping_planes_pars_fragment>
void main() {
	vec4 diffuseColor = vec4( 0.0, 0.0, 0.0, opacity );
	#include <clipping_planes_fragment>
	#include <logdepthbuf_fragment>
	#include <normal_fragment_begin>
	#include <normal_fragment_maps>
	gl_FragColor = vec4( normalize( normal ) * 0.5 + 0.5, diffuseColor.a );
	#ifdef OPAQUE
		gl_FragColor.a = 1.0;
	#endif
}`,hb=`#define PHONG
varying vec3 vViewPosition;
#include <common>
#include <batching_pars_vertex>
#include <uv_pars_vertex>
#include <displacementmap_pars_vertex>
#include <envmap_pars_vertex>
#include <color_pars_vertex>
#include <fog_pars_vertex>
#include <normal_pars_vertex>
#include <morphtarget_pars_vertex>
#include <skinning_pars_vertex>
#include <shadowmap_pars_vertex>
#include <logdepthbuf_pars_vertex>
#include <clipping_planes_pars_vertex>
void main() {
	#include <uv_vertex>
	#include <color_vertex>
	#include <morphcolor_vertex>
	#include <batching_vertex>
	#include <beginnormal_vertex>
	#include <morphinstance_vertex>
	#include <morphnormal_vertex>
	#include <skinbase_vertex>
	#include <skinnormal_vertex>
	#include <defaultnormal_vertex>
	#include <normal_vertex>
	#include <begin_vertex>
	#include <morphtarget_vertex>
	#include <skinning_vertex>
	#include <displacementmap_vertex>
	#include <project_vertex>
	#include <logdepthbuf_vertex>
	#include <clipping_planes_vertex>
	vViewPosition = - mvPosition.xyz;
	#include <worldpos_vertex>
	#include <envmap_vertex>
	#include <shadowmap_vertex>
	#include <fog_vertex>
}`,ub=`#define PHONG
uniform vec3 diffuse;
uniform vec3 emissive;
uniform vec3 specular;
uniform float shininess;
uniform float opacity;
#include <common>
#include <dithering_pars_fragment>
#include <color_pars_fragment>
#include <uv_pars_fragment>
#include <map_pars_fragment>
#include <alphamap_pars_fragment>
#include <alphatest_pars_fragment>
#include <alphahash_pars_fragment>
#include <aomap_pars_fragment>
#include <lightmap_pars_fragment>
#include <emissivemap_pars_fragment>
#include <envmap_common_pars_fragment>
#include <envmap_pars_fragment>
#include <envmap_physical_pars_fragment>
#include <fog_pars_fragment>
#include <bsdfs>
#include <lights_pars_begin>
#include <normal_pars_fragment>
#include <lights_phong_pars_fragment>
#include <shadowmap_pars_fragment>
#include <bumpmap_pars_fragment>
#include <normalmap_pars_fragment>
#include <specularmap_pars_fragment>
#include <logdepthbuf_pars_fragment>
#include <clipping_planes_pars_fragment>
void main() {
	vec4 diffuseColor = vec4( diffuse, opacity );
	#include <clipping_planes_fragment>
	ReflectedLight reflectedLight = ReflectedLight( vec3( 0.0 ), vec3( 0.0 ), vec3( 0.0 ), vec3( 0.0 ) );
	vec3 totalEmissiveRadiance = emissive;
	#include <logdepthbuf_fragment>
	#include <map_fragment>
	#include <color_fragment>
	#include <alphamap_fragment>
	#include <alphatest_fragment>
	#include <alphahash_fragment>
	#include <specularmap_fragment>
	#include <normal_fragment_begin>
	#include <normal_fragment_maps>
	#include <emissivemap_fragment>
	#include <lights_phong_fragment>
	#include <lights_fragment_begin>
	#include <lights_fragment_maps>
	#include <lights_fragment_end>
	#include <aomap_fragment>
	vec3 outgoingLight = reflectedLight.directDiffuse + reflectedLight.indirectDiffuse + reflectedLight.directSpecular + reflectedLight.indirectSpecular + totalEmissiveRadiance;
	#include <envmap_fragment>
	#include <opaque_fragment>
	#include <tonemapping_fragment>
	#include <colorspace_fragment>
	#include <fog_fragment>
	#include <premultiplied_alpha_fragment>
	#include <dithering_fragment>
}`,db=`#define STANDARD
varying vec3 vViewPosition;
#ifdef USE_TRANSMISSION
	varying vec3 vWorldPosition;
#endif
#include <common>
#include <batching_pars_vertex>
#include <uv_pars_vertex>
#include <displacementmap_pars_vertex>
#include <color_pars_vertex>
#include <fog_pars_vertex>
#include <normal_pars_vertex>
#include <morphtarget_pars_vertex>
#include <skinning_pars_vertex>
#include <shadowmap_pars_vertex>
#include <logdepthbuf_pars_vertex>
#include <clipping_planes_pars_vertex>
void main() {
	#include <uv_vertex>
	#include <color_vertex>
	#include <morphinstance_vertex>
	#include <morphcolor_vertex>
	#include <batching_vertex>
	#include <beginnormal_vertex>
	#include <morphnormal_vertex>
	#include <skinbase_vertex>
	#include <skinnormal_vertex>
	#include <defaultnormal_vertex>
	#include <normal_vertex>
	#include <begin_vertex>
	#include <morphtarget_vertex>
	#include <skinning_vertex>
	#include <displacementmap_vertex>
	#include <project_vertex>
	#include <logdepthbuf_vertex>
	#include <clipping_planes_vertex>
	vViewPosition = - mvPosition.xyz;
	#include <worldpos_vertex>
	#include <shadowmap_vertex>
	#include <fog_vertex>
#ifdef USE_TRANSMISSION
	vWorldPosition = worldPosition.xyz;
#endif
}`,fb=`#define STANDARD
#ifdef PHYSICAL
	#define IOR
	#define USE_SPECULAR
#endif
uniform vec3 diffuse;
uniform vec3 emissive;
uniform float roughness;
uniform float metalness;
uniform float opacity;
#ifdef IOR
	uniform float ior;
#endif
#ifdef USE_SPECULAR
	uniform float specularIntensity;
	uniform vec3 specularColor;
	#ifdef USE_SPECULAR_COLORMAP
		uniform sampler2D specularColorMap;
	#endif
	#ifdef USE_SPECULAR_INTENSITYMAP
		uniform sampler2D specularIntensityMap;
	#endif
#endif
#ifdef USE_CLEARCOAT
	uniform float clearcoat;
	uniform float clearcoatRoughness;
#endif
#ifdef USE_DIFFUSE_ROUGHNESS
	uniform float diffuseRoughness;
	#ifdef USE_DIFFUSE_ROUGHNESSMAP
		uniform sampler2D diffuseRoughnessMap;
	#endif
#endif
#ifdef USE_DISPERSION
	uniform float dispersion;
#endif
#ifdef USE_RETROREFLECTION
	uniform float retroreflectivity;
#endif
#ifdef USE_IRIDESCENCE
	uniform float iridescence;
	uniform float iridescenceIOR;
	uniform float iridescenceThicknessMinimum;
	uniform float iridescenceThicknessMaximum;
#endif
#ifdef USE_SHEEN
	uniform vec3 sheenColor;
	uniform float sheenRoughness;
	#ifdef USE_SHEEN_COLORMAP
		uniform sampler2D sheenColorMap;
	#endif
	#ifdef USE_SHEEN_ROUGHNESSMAP
		uniform sampler2D sheenRoughnessMap;
	#endif
#endif
#ifdef USE_ANISOTROPY
	uniform vec2 anisotropyVector;
	#ifdef USE_ANISOTROPYMAP
		uniform sampler2D anisotropyMap;
	#endif
#endif
varying vec3 vViewPosition;
#include <common>
#include <dithering_pars_fragment>
#include <color_pars_fragment>
#include <uv_pars_fragment>
#include <map_pars_fragment>
#include <alphamap_pars_fragment>
#include <alphatest_pars_fragment>
#include <alphahash_pars_fragment>
#include <aomap_pars_fragment>
#include <lightmap_pars_fragment>
#include <emissivemap_pars_fragment>
#include <iridescence_fragment>
#include <envmap_common_pars_fragment>
#include <envmap_physical_pars_fragment>
#include <fog_pars_fragment>
#include <lights_pars_begin>
#include <normal_pars_fragment>
#include <lights_physical_pars_fragment>
#include <transmission_pars_fragment>
#include <shadowmap_pars_fragment>
#include <bumpmap_pars_fragment>
#include <normalmap_pars_fragment>
#include <clearcoat_pars_fragment>
#include <iridescence_pars_fragment>
#include <roughnessmap_pars_fragment>
#include <metalnessmap_pars_fragment>
#include <logdepthbuf_pars_fragment>
#include <clipping_planes_pars_fragment>
void main() {
	vec4 diffuseColor = vec4( diffuse, opacity );
	#include <clipping_planes_fragment>
	ReflectedLight reflectedLight = ReflectedLight( vec3( 0.0 ), vec3( 0.0 ), vec3( 0.0 ), vec3( 0.0 ) );
	vec3 totalEmissiveRadiance = emissive;
	#include <logdepthbuf_fragment>
	#include <map_fragment>
	#include <color_fragment>
	#include <alphamap_fragment>
	#include <alphatest_fragment>
	#include <alphahash_fragment>
	#include <roughnessmap_fragment>
	#include <metalnessmap_fragment>
	#include <normal_fragment_begin>
	#include <normal_fragment_maps>
	#include <clearcoat_normal_fragment_begin>
	#include <clearcoat_normal_fragment_maps>
	#include <emissivemap_fragment>
	#include <lights_physical_fragment>
	#include <lights_fragment_begin>
	#include <lights_fragment_maps>
	#include <lights_fragment_end>
	#include <aomap_fragment>
	vec3 totalDiffuse = reflectedLight.directDiffuse + reflectedLight.indirectDiffuse;
	vec3 totalSpecular = reflectedLight.directSpecular + reflectedLight.indirectSpecular;
	#include <transmission_fragment>
	vec3 outgoingLight = totalDiffuse + totalSpecular + totalEmissiveRadiance;
	#ifdef USE_SHEEN
 
		outgoingLight = outgoingLight + sheenSpecularDirect + sheenSpecularIndirect;
 
 	#endif
	#ifdef USE_CLEARCOAT
		float dotNVcc = saturate( dot( geometryClearcoatNormal, geometryViewDir ) );
		vec3 Fcc = F_Schlick( material.clearcoatF0, material.clearcoatF90, dotNVcc );
		outgoingLight = outgoingLight * ( 1.0 - material.clearcoat * Fcc ) + ( clearcoatSpecularDirect + clearcoatSpecularIndirect ) * material.clearcoat;
	#endif
	#include <opaque_fragment>
	#include <tonemapping_fragment>
	#include <colorspace_fragment>
	#include <fog_fragment>
	#include <premultiplied_alpha_fragment>
	#include <dithering_fragment>
}`,pb=`#define TOON
varying vec3 vViewPosition;
#include <common>
#include <batching_pars_vertex>
#include <uv_pars_vertex>
#include <displacementmap_pars_vertex>
#include <color_pars_vertex>
#include <fog_pars_vertex>
#include <normal_pars_vertex>
#include <morphtarget_pars_vertex>
#include <skinning_pars_vertex>
#include <shadowmap_pars_vertex>
#include <logdepthbuf_pars_vertex>
#include <clipping_planes_pars_vertex>
void main() {
	#include <uv_vertex>
	#include <color_vertex>
	#include <morphinstance_vertex>
	#include <morphcolor_vertex>
	#include <batching_vertex>
	#include <beginnormal_vertex>
	#include <morphnormal_vertex>
	#include <skinbase_vertex>
	#include <skinnormal_vertex>
	#include <defaultnormal_vertex>
	#include <normal_vertex>
	#include <begin_vertex>
	#include <morphtarget_vertex>
	#include <skinning_vertex>
	#include <displacementmap_vertex>
	#include <project_vertex>
	#include <logdepthbuf_vertex>
	#include <clipping_planes_vertex>
	vViewPosition = - mvPosition.xyz;
	#include <worldpos_vertex>
	#include <shadowmap_vertex>
	#include <fog_vertex>
}`,mb=`#define TOON
uniform vec3 diffuse;
uniform vec3 emissive;
uniform float opacity;
#include <common>
#include <dithering_pars_fragment>
#include <color_pars_fragment>
#include <uv_pars_fragment>
#include <map_pars_fragment>
#include <alphamap_pars_fragment>
#include <alphatest_pars_fragment>
#include <alphahash_pars_fragment>
#include <aomap_pars_fragment>
#include <lightmap_pars_fragment>
#include <emissivemap_pars_fragment>
#include <gradientmap_pars_fragment>
#include <fog_pars_fragment>
#include <bsdfs>
#include <lights_pars_begin>
#include <normal_pars_fragment>
#include <lights_toon_pars_fragment>
#include <shadowmap_pars_fragment>
#include <bumpmap_pars_fragment>
#include <normalmap_pars_fragment>
#include <logdepthbuf_pars_fragment>
#include <clipping_planes_pars_fragment>
void main() {
	vec4 diffuseColor = vec4( diffuse, opacity );
	#include <clipping_planes_fragment>
	ReflectedLight reflectedLight = ReflectedLight( vec3( 0.0 ), vec3( 0.0 ), vec3( 0.0 ), vec3( 0.0 ) );
	vec3 totalEmissiveRadiance = emissive;
	#include <logdepthbuf_fragment>
	#include <map_fragment>
	#include <color_fragment>
	#include <alphamap_fragment>
	#include <alphatest_fragment>
	#include <alphahash_fragment>
	#include <normal_fragment_begin>
	#include <normal_fragment_maps>
	#include <emissivemap_fragment>
	#include <lights_toon_fragment>
	#include <lights_fragment_begin>
	#include <lights_fragment_maps>
	#include <lights_fragment_end>
	#include <aomap_fragment>
	vec3 outgoingLight = reflectedLight.directDiffuse + reflectedLight.indirectDiffuse + totalEmissiveRadiance;
	#include <opaque_fragment>
	#include <tonemapping_fragment>
	#include <colorspace_fragment>
	#include <fog_fragment>
	#include <premultiplied_alpha_fragment>
	#include <dithering_fragment>
}`,gb=`uniform float size;
uniform float scale;
#include <common>
#include <color_pars_vertex>
#include <fog_pars_vertex>
#include <morphtarget_pars_vertex>
#include <logdepthbuf_pars_vertex>
#include <clipping_planes_pars_vertex>
#ifdef USE_POINTS_UV
	varying vec2 vUv;
	uniform mat3 uvTransform;
#endif
void main() {
	#ifdef USE_POINTS_UV
		vUv = ( uvTransform * vec3( uv, 1 ) ).xy;
	#endif
	#include <color_vertex>
	#include <morphinstance_vertex>
	#include <morphcolor_vertex>
	#include <begin_vertex>
	#include <morphtarget_vertex>
	#include <project_vertex>
	gl_PointSize = size;
	#ifdef USE_SIZEATTENUATION
		bool isPerspective = isPerspectiveMatrix( projectionMatrix );
		if ( isPerspective ) gl_PointSize *= ( scale / - mvPosition.z );
	#endif
	#include <logdepthbuf_vertex>
	#include <clipping_planes_vertex>
	#include <worldpos_vertex>
	#include <fog_vertex>
}`,_b=`uniform vec3 diffuse;
uniform float opacity;
#include <common>
#include <color_pars_fragment>
#include <map_particle_pars_fragment>
#include <alphatest_pars_fragment>
#include <alphahash_pars_fragment>
#include <fog_pars_fragment>
#include <logdepthbuf_pars_fragment>
#include <clipping_planes_pars_fragment>
void main() {
	vec4 diffuseColor = vec4( diffuse, opacity );
	#include <clipping_planes_fragment>
	vec3 outgoingLight = vec3( 0.0 );
	#include <logdepthbuf_fragment>
	#include <map_particle_fragment>
	#include <color_fragment>
	#include <alphatest_fragment>
	#include <alphahash_fragment>
	outgoingLight = diffuseColor.rgb;
	#include <opaque_fragment>
	#include <tonemapping_fragment>
	#include <colorspace_fragment>
	#include <fog_fragment>
	#include <premultiplied_alpha_fragment>
}`,vb=`#include <common>
#include <batching_pars_vertex>
#include <fog_pars_vertex>
#include <morphtarget_pars_vertex>
#include <skinning_pars_vertex>
#include <logdepthbuf_pars_vertex>
#include <shadowmap_pars_vertex>
void main() {
	#include <batching_vertex>
	#include <beginnormal_vertex>
	#include <morphinstance_vertex>
	#include <morphnormal_vertex>
	#include <skinbase_vertex>
	#include <skinnormal_vertex>
	#include <defaultnormal_vertex>
	#include <begin_vertex>
	#include <morphtarget_vertex>
	#include <skinning_vertex>
	#include <project_vertex>
	#include <logdepthbuf_vertex>
	#include <worldpos_vertex>
	#include <shadowmap_vertex>
	#include <fog_vertex>
}`,xb=`uniform vec3 color;
uniform float opacity;
#include <common>
#include <fog_pars_fragment>
#include <bsdfs>
#include <lights_pars_begin>
#include <logdepthbuf_pars_fragment>
#include <shadowmap_pars_fragment>
#include <shadowmask_pars_fragment>
void main() {
	#include <logdepthbuf_fragment>
	gl_FragColor = vec4( color, opacity * ( 1.0 - getShadowMask() ) );
	#include <tonemapping_fragment>
	#include <colorspace_fragment>
	#include <fog_fragment>
	#include <premultiplied_alpha_fragment>
}`,yb=`uniform float rotation;
uniform vec2 center;
#include <common>
#include <uv_pars_vertex>
#include <fog_pars_vertex>
#include <logdepthbuf_pars_vertex>
#include <clipping_planes_pars_vertex>
void main() {
	#include <uv_vertex>
	vec4 mvPosition = modelViewMatrix[ 3 ];
	vec2 scale = vec2( length( modelMatrix[ 0 ].xyz ), length( modelMatrix[ 1 ].xyz ) );
	#ifndef USE_SIZEATTENUATION
		bool isPerspective = isPerspectiveMatrix( projectionMatrix );
		if ( isPerspective ) scale *= - mvPosition.z;
	#endif
	vec2 alignedPosition = ( position.xy - ( center - vec2( 0.5 ) ) ) * scale;
	vec2 rotatedPosition;
	rotatedPosition.x = cos( rotation ) * alignedPosition.x - sin( rotation ) * alignedPosition.y;
	rotatedPosition.y = sin( rotation ) * alignedPosition.x + cos( rotation ) * alignedPosition.y;
	mvPosition.xy += rotatedPosition;
	gl_Position = projectionMatrix * mvPosition;
	#include <logdepthbuf_vertex>
	#include <clipping_planes_vertex>
	#include <fog_vertex>
}`,Mb=`uniform vec3 diffuse;
uniform float opacity;
#include <common>
#include <uv_pars_fragment>
#include <map_pars_fragment>
#include <alphamap_pars_fragment>
#include <alphatest_pars_fragment>
#include <alphahash_pars_fragment>
#include <fog_pars_fragment>
#include <logdepthbuf_pars_fragment>
#include <clipping_planes_pars_fragment>
void main() {
	vec4 diffuseColor = vec4( diffuse, opacity );
	#include <clipping_planes_fragment>
	vec3 outgoingLight = vec3( 0.0 );
	#include <logdepthbuf_fragment>
	#include <map_fragment>
	#include <alphamap_fragment>
	#include <alphatest_fragment>
	#include <alphahash_fragment>
	outgoingLight = diffuseColor.rgb;
	#include <opaque_fragment>
	#include <tonemapping_fragment>
	#include <colorspace_fragment>
	#include <fog_fragment>
}`,Je={alphahash_fragment:GM,alphahash_pars_fragment:WM,alphamap_fragment:XM,alphamap_pars_fragment:qM,alphatest_fragment:YM,alphatest_pars_fragment:jM,aomap_fragment:$M,aomap_pars_fragment:ZM,batching_pars_vertex:KM,batching_vertex:JM,begin_vertex:QM,beginnormal_vertex:eE,bsdfs:tE,iridescence_fragment:nE,bumpmap_pars_fragment:iE,clipping_planes_fragment:sE,clipping_planes_pars_fragment:rE,clipping_planes_pars_vertex:oE,clipping_planes_vertex:aE,color_fragment:lE,color_pars_fragment:cE,color_pars_vertex:hE,color_vertex:uE,common:dE,defaultnormal_vertex:fE,displacementmap_pars_vertex:pE,displacementmap_vertex:mE,emissivemap_fragment:gE,emissivemap_pars_fragment:_E,colorspace_fragment:vE,colorspace_pars_fragment:xE,envmap_fragment:yE,envmap_common_pars_fragment:ME,envmap_pars_fragment:EE,envmap_pars_vertex:SE,envmap_physical_pars_fragment:UE,envmap_vertex:bE,fog_vertex:TE,fog_pars_vertex:wE,fog_fragment:AE,fog_pars_fragment:RE,gradientmap_pars_fragment:LE,lightmap_pars_fragment:CE,lights_lambert_fragment:IE,lights_lambert_pars_fragment:PE,lights_pars_begin:NE,lights_toon_fragment:DE,lights_toon_pars_fragment:OE,lights_phong_fragment:FE,lights_phong_pars_fragment:BE,lights_physical_fragment:kE,lights_physical_pars_fragment:HE,lights_fragment_begin:VE,lights_fragment_maps:zE,lights_fragment_end:GE,lightprobes_pars_fragment:WE,logdepthbuf_fragment:XE,logdepthbuf_pars_fragment:qE,logdepthbuf_pars_vertex:YE,logdepthbuf_vertex:jE,map_fragment:$E,map_pars_fragment:ZE,map_particle_fragment:KE,map_particle_pars_fragment:JE,metalnessmap_fragment:QE,metalnessmap_pars_fragment:eS,morphinstance_vertex:tS,morphcolor_vertex:nS,morphnormal_vertex:iS,morphtarget_pars_vertex:sS,morphtarget_vertex:rS,normal_fragment_begin:oS,normal_fragment_maps:aS,normal_pars_fragment:lS,normal_pars_vertex:cS,normal_vertex:hS,normalmap_pars_fragment:uS,clearcoat_normal_fragment_begin:dS,clearcoat_normal_fragment_maps:fS,clearcoat_pars_fragment:pS,iridescence_pars_fragment:mS,opaque_fragment:gS,packing:_S,premultiplied_alpha_fragment:vS,project_vertex:xS,dithering_fragment:yS,dithering_pars_fragment:MS,roughnessmap_fragment:ES,roughnessmap_pars_fragment:SS,shadowmap_pars_fragment:bS,shadowmap_pars_vertex:TS,shadowmap_vertex:wS,shadowmask_pars_fragment:AS,skinbase_vertex:RS,skinning_pars_vertex:LS,skinning_vertex:CS,skinnormal_vertex:IS,specularmap_fragment:PS,specularmap_pars_fragment:NS,tonemapping_fragment:US,tonemapping_pars_fragment:DS,transmission_fragment:OS,transmission_pars_fragment:FS,uv_pars_fragment:BS,uv_pars_vertex:kS,uv_vertex:HS,worldpos_vertex:VS,background_vert:zS,background_frag:GS,backgroundCube_vert:WS,backgroundCube_frag:XS,cube_vert:qS,cube_frag:YS,depth_vert:jS,depth_frag:$S,distance_vert:ZS,distance_frag:KS,equirect_vert:JS,equirect_frag:QS,linedashed_vert:eb,linedashed_frag:tb,meshbasic_vert:nb,meshbasic_frag:ib,meshlambert_vert:sb,meshlambert_frag:rb,meshmatcap_vert:ob,meshmatcap_frag:ab,meshnormal_vert:lb,meshnormal_frag:cb,meshphong_vert:hb,meshphong_frag:ub,meshphysical_vert:db,meshphysical_frag:fb,meshtoon_vert:pb,meshtoon_frag:mb,points_vert:gb,points_frag:_b,shadow_vert:vb,shadow_frag:xb,sprite_vert:yb,sprite_frag:Mb},ge={common:{diffuse:{value:new _e(16777215)},opacity:{value:1},map:{value:null},mapTransform:{value:new Fe},alphaMap:{value:null},alphaMapTransform:{value:new Fe},alphaTest:{value:0}},specularmap:{specularMap:{value:null},specularMapTransform:{value:new Fe}},envmap:{envMap:{value:null},envMapRotation:{value:new Fe},reflectivity:{value:1},ior:{value:1.5},refractionRatio:{value:.98},dfgLUT:{value:null}},aomap:{aoMap:{value:null},aoMapIntensity:{value:1},aoMapTransform:{value:new Fe}},lightmap:{lightMap:{value:null},lightMapIntensity:{value:1},lightMapTransform:{value:new Fe}},bumpmap:{bumpMap:{value:null},bumpMapTransform:{value:new Fe},bumpScale:{value:1}},normalmap:{normalMap:{value:null},normalMapTransform:{value:new Fe},normalScale:{value:new ye(1,1)}},displacementmap:{displacementMap:{value:null},displacementMapTransform:{value:new Fe},displacementScale:{value:1},displacementBias:{value:0}},emissivemap:{emissiveMap:{value:null},emissiveMapTransform:{value:new Fe}},metalnessmap:{metalnessMap:{value:null},metalnessMapTransform:{value:new Fe}},roughnessmap:{roughnessMap:{value:null},roughnessMapTransform:{value:new Fe}},gradientmap:{gradientMap:{value:null}},fog:{fogDensity:{value:25e-5},fogNear:{value:1},fogFar:{value:2e3},fogColor:{value:new _e(16777215)}},lights:{ambientLightColor:{value:[]},lightProbe:{value:[]},sunLights:{value:[],properties:{direction:{},color:{}}},sunLightShadows:{value:[],properties:{shadowIntensity:1,shadowBias:{},shadowNormalBias:{},shadowRadius:{},shadowMapSize:{}}},sunShadowMatrix:{value:[]},sunShadowCascade:{value:[]},directionalLights:{value:[],properties:{direction:{},color:{}}},directionalLightShadows:{value:[],properties:{shadowIntensity:1,shadowBias:{},shadowNormalBias:{},shadowRadius:{},shadowMapSize:{}}},directionalShadowMatrix:{value:[]},spotLights:{value:[],properties:{color:{},position:{},direction:{},distance:{},coneCos:{},penumbraCos:{},decay:{}}},spotLightShadows:{value:[],properties:{shadowIntensity:1,shadowBias:{},shadowNormalBias:{},shadowRadius:{},shadowMapSize:{}}},spotLightMap:{value:[]},spotLightMatrix:{value:[]},pointLights:{value:[],properties:{color:{},position:{},decay:{},distance:{}}},pointLightShadows:{value:[],properties:{shadowIntensity:1,shadowBias:{},shadowNormalBias:{},shadowRadius:{},shadowMapSize:{},shadowCameraNear:{},shadowCameraFar:{}}},pointShadowMatrix:{value:[]},hemisphereLights:{value:[],properties:{direction:{},skyColor:{},groundColor:{}}},rectAreaLights:{value:[],properties:{color:{},position:{},width:{},height:{}}},ltc_1:{value:null},ltc_2:{value:null},probesSH:{value:[]},probesMin:{value:[]},probesMax:{value:[]},probesResolution:{value:[]}},points:{diffuse:{value:new _e(16777215)},opacity:{value:1},size:{value:1},scale:{value:1},map:{value:null},alphaMap:{value:null},alphaMapTransform:{value:new Fe},alphaTest:{value:0},uvTransform:{value:new Fe}},sprite:{diffuse:{value:new _e(16777215)},opacity:{value:1},center:{value:new ye(.5,.5)},rotation:{value:0},map:{value:null},mapTransform:{value:new Fe},alphaMap:{value:null},alphaMapTransform:{value:new Fe},alphaTest:{value:0}}},ss={basic:{uniforms:Cn([ge.common,ge.specularmap,ge.envmap,ge.aomap,ge.lightmap,ge.fog]),vertexShader:Je.meshbasic_vert,fragmentShader:Je.meshbasic_frag},lambert:{uniforms:Cn([ge.common,ge.specularmap,ge.envmap,ge.aomap,ge.lightmap,ge.emissivemap,ge.bumpmap,ge.normalmap,ge.displacementmap,ge.fog,ge.lights,{emissive:{value:new _e(0)},envMapIntensity:{value:1}}]),vertexShader:Je.meshlambert_vert,fragmentShader:Je.meshlambert_frag},phong:{uniforms:Cn([ge.common,ge.specularmap,ge.envmap,ge.aomap,ge.lightmap,ge.emissivemap,ge.bumpmap,ge.normalmap,ge.displacementmap,ge.fog,ge.lights,{emissive:{value:new _e(0)},specular:{value:new _e(1118481)},shininess:{value:30},envMapIntensity:{value:1}}]),vertexShader:Je.meshphong_vert,fragmentShader:Je.meshphong_frag},standard:{uniforms:Cn([ge.common,ge.envmap,ge.aomap,ge.lightmap,ge.emissivemap,ge.bumpmap,ge.normalmap,ge.displacementmap,ge.roughnessmap,ge.metalnessmap,ge.fog,ge.lights,{emissive:{value:new _e(0)},roughness:{value:1},metalness:{value:0},envMapIntensity:{value:1}}]),vertexShader:Je.meshphysical_vert,fragmentShader:Je.meshphysical_frag},toon:{uniforms:Cn([ge.common,ge.aomap,ge.lightmap,ge.emissivemap,ge.bumpmap,ge.normalmap,ge.displacementmap,ge.gradientmap,ge.fog,ge.lights,{emissive:{value:new _e(0)}}]),vertexShader:Je.meshtoon_vert,fragmentShader:Je.meshtoon_frag},matcap:{uniforms:Cn([ge.common,ge.bumpmap,ge.normalmap,ge.displacementmap,ge.fog,{matcap:{value:null}}]),vertexShader:Je.meshmatcap_vert,fragmentShader:Je.meshmatcap_frag},points:{uniforms:Cn([ge.points,ge.fog]),vertexShader:Je.points_vert,fragmentShader:Je.points_frag},dashed:{uniforms:Cn([ge.common,ge.fog,{scale:{value:1},dashSize:{value:1},totalSize:{value:2}}]),vertexShader:Je.linedashed_vert,fragmentShader:Je.linedashed_frag},depth:{uniforms:Cn([ge.common,ge.displacementmap]),vertexShader:Je.depth_vert,fragmentShader:Je.depth_frag},normal:{uniforms:Cn([ge.common,ge.bumpmap,ge.normalmap,ge.displacementmap,{opacity:{value:1}}]),vertexShader:Je.meshnormal_vert,fragmentShader:Je.meshnormal_frag},sprite:{uniforms:Cn([ge.sprite,ge.fog]),vertexShader:Je.sprite_vert,fragmentShader:Je.sprite_frag},background:{uniforms:{uvTransform:{value:new Fe},t2D:{value:null},backgroundIntensity:{value:1}},vertexShader:Je.background_vert,fragmentShader:Je.background_frag},backgroundCube:{uniforms:{envMap:{value:null},backgroundBlurriness:{value:0},backgroundIntensity:{value:1},backgroundRotation:{value:new Fe}},vertexShader:Je.backgroundCube_vert,fragmentShader:Je.backgroundCube_frag},cube:{uniforms:{tCube:{value:null},tFlip:{value:-1},opacity:{value:1}},vertexShader:Je.cube_vert,fragmentShader:Je.cube_frag},equirect:{uniforms:{tEquirect:{value:null}},vertexShader:Je.equirect_vert,fragmentShader:Je.equirect_frag},distance:{uniforms:Cn([ge.common,ge.displacementmap,{referencePosition:{value:new w},nearDistance:{value:1},farDistance:{value:1e3}}]),vertexShader:Je.distance_vert,fragmentShader:Je.distance_frag},shadow:{uniforms:Cn([ge.lights,ge.fog,{color:{value:new _e(0)},opacity:{value:1}}]),vertexShader:Je.shadow_vert,fragmentShader:Je.shadow_frag}};ss.physical={uniforms:Cn([ss.standard.uniforms,{clearcoat:{value:0},clearcoatMap:{value:null},clearcoatMapTransform:{value:new Fe},clearcoatNormalMap:{value:null},clearcoatNormalMapTransform:{value:new Fe},clearcoatNormalScale:{value:new ye(1,1)},clearcoatRoughness:{value:0},clearcoatRoughnessMap:{value:null},clearcoatRoughnessMapTransform:{value:new Fe},diffuseRoughness:{value:0},diffuseRoughnessMap:{value:null},diffuseRoughnessMapTransform:{value:new Fe},dispersion:{value:0},retroreflectivity:{value:0},iridescence:{value:0},iridescenceMap:{value:null},iridescenceMapTransform:{value:new Fe},iridescenceIOR:{value:1.3},iridescenceThicknessMinimum:{value:100},iridescenceThicknessMaximum:{value:400},iridescenceThicknessMap:{value:null},iridescenceThicknessMapTransform:{value:new Fe},sheen:{value:0},sheenColor:{value:new _e(0)},sheenColorMap:{value:null},sheenColorMapTransform:{value:new Fe},sheenRoughness:{value:1},sheenRoughnessMap:{value:null},sheenRoughnessMapTransform:{value:new Fe},transmission:{value:0},transmissionMap:{value:null},transmissionMapTransform:{value:new Fe},transmissionSamplerSize:{value:new ye},transmissionSamplerMap:{value:null},thickness:{value:0},thicknessMap:{value:null},thicknessMapTransform:{value:new Fe},attenuationDistance:{value:0},attenuationColor:{value:new _e(0)},specularColor:{value:new _e(1,1,1)},specularColorMap:{value:null},specularColorMapTransform:{value:new Fe},specularIntensity:{value:1},specularIntensityMap:{value:null},specularIntensityMapTransform:{value:new Fe},anisotropyVector:{value:new ye},anisotropyMap:{value:null},anisotropyMapTransform:{value:new Fe}}]),vertexShader:Je.meshphysical_vert,fragmentShader:Je.meshphysical_frag};var $h={r:0,b:0,g:0},Eb=new Re,o_=new Fe;o_.set(-1,0,0,0,1,0,0,0,1);function Sb(n,e,t,i,s,r){let o=new _e(0),a=s===!0?0:1,l,c,h=null,d=0,u=null;function f(x){let b=x.isScene===!0?x.background:null;if(b&&b.isTexture){let M=x.backgroundBlurriness>0;b=e.get(b,M)}return b}function p(x){let b=!1,M=f(x);M===null?m(o,a):M&&M.isColor&&(m(M,1),b=!0);let A=n.xr.getEnvironmentBlendMode();A==="additive"?t.buffers.color.setClear(0,0,0,1,r):A==="alpha-blend"&&t.buffers.color.setClear(0,0,0,0,r),(n.autoClear||b)&&(t.buffers.depth.setTest(!0),t.buffers.depth.setMask(!0),t.buffers.color.setMask(!0),n.clear(n.autoClearColor,n.autoClearDepth,n.autoClearStencil))}function _(x,b){let M=f(b);M&&M.isCubeTexture?(c===void 0&&(c=new Ze(new Vn(1,1,1),new gi({name:"BackgroundCubeMaterial",uniforms:kr(ss.backgroundCube.uniforms),vertexShader:ss.backgroundCube.vertexShader,fragmentShader:ss.backgroundCube.fragmentShader,side:rn,depthTest:!1,depthWrite:!1,fog:!1,allowOverride:!1})),c.geometry.deleteAttribute("normal"),c.geometry.deleteAttribute("uv"),c.onBeforeRender=function(A,T,v){this.matrixWorld.copyPosition(v.matrixWorld)},Object.defineProperty(c.material,"envMap",{get:function(){return this.uniforms.envMap.value}}),i.update(c)),c.material.uniforms.envMap.value=M,c.material.uniforms.backgroundBlurriness.value=b.backgroundBlurriness,c.material.uniforms.backgroundIntensity.value=b.backgroundIntensity,c.material.uniforms.backgroundRotation.value.setFromMatrix4(Eb.makeRotationFromEuler(b.backgroundRotation)).transpose(),M.isRenderTargetTexture===!1&&c.material.uniforms.backgroundRotation.value.premultiply(o_),c.material.toneMapped=tt.getTransfer(M.colorSpace)!==yt,(h!==M||d!==M.version||u!==n.toneMapping)&&(c.material.needsUpdate=!0,h=M,d=M.version,u=n.toneMapping),c.layers.enableAll(),x.unshift(c,c.geometry,c.material,0,0,null)):M&&M.isTexture&&(l===void 0&&(l=new Ze(new Ni(2,2),new gi({name:"BackgroundMaterial",uniforms:kr(ss.background.uniforms),vertexShader:ss.background.vertexShader,fragmentShader:ss.background.fragmentShader,side:Qi,depthTest:!1,depthWrite:!1,fog:!1,allowOverride:!1})),l.geometry.deleteAttribute("normal"),Object.defineProperty(l.material,"map",{get:function(){return this.uniforms.t2D.value}}),i.update(l)),l.material.uniforms.t2D.value=M,l.material.uniforms.backgroundIntensity.value=b.backgroundIntensity,l.material.toneMapped=tt.getTransfer(M.colorSpace)!==yt,M.matrixAutoUpdate===!0&&M.updateMatrix(),l.material.uniforms.uvTransform.value.copy(M.matrix),(h!==M||d!==M.version||u!==n.toneMapping)&&(l.material.needsUpdate=!0,h=M,d=M.version,u=n.toneMapping),l.layers.enableAll(),x.unshift(l,l.geometry,l.material,0,0,null))}function m(x,b){x.getRGB($h,wf(n)),t.buffers.color.setClear($h.r,$h.g,$h.b,b,r)}function g(){c!==void 0&&(c.geometry.dispose(),c.material.dispose(),c=void 0),l!==void 0&&(l.geometry.dispose(),l.material.dispose(),l=void 0)}return{getClearColor:function(){return o},setClearColor:function(x,b=1){o.set(x),a=b,m(o,a)},getClearAlpha:function(){return a},setClearAlpha:function(x){a=x,m(o,a)},render:p,addToRenderList:_,dispose:g}}function bb(n,e){let t=n.getParameter(n.MAX_VERTEX_ATTRIBS),i={},s=u(null),r=s,o=!1;function a(C,F,W,P,X){let Y=!1,z=d(C,P,W,F);r!==z&&(r=z,c(r.object)),Y=f(C,P,W,X),Y&&p(C,P,W,X),X!==null&&e.update(X,n.ELEMENT_ARRAY_BUFFER),(Y||o)&&(o=!1,M(C,F,W,P),X!==null&&n.bindBuffer(n.ELEMENT_ARRAY_BUFFER,e.get(X).buffer))}function l(){return n.createVertexArray()}function c(C){return n.bindVertexArray(C)}function h(C){return n.deleteVertexArray(C)}function d(C,F,W,P){let X=P.wireframe===!0,Y=i[F.id];Y===void 0&&(Y={},i[F.id]=Y);let z=C.isInstancedMesh===!0?C.id:0,se=Y[z];se===void 0&&(se={},Y[z]=se);let G=se[W.id];G===void 0&&(G={},se[W.id]=G);let K=G[X];return K===void 0&&(K=u(l()),G[X]=K),K}function u(C){let F=[],W=[],P=[];for(let X=0;X<t;X++)F[X]=0,W[X]=0,P[X]=0;return{geometry:null,program:null,wireframe:!1,newAttributes:F,enabledAttributes:W,attributeDivisors:P,object:C,attributes:{},index:null}}function f(C,F,W,P){let X=r.attributes,Y=F.attributes,z=0,se=W.getAttributes();for(let G in se)if(se[G].location>=0){let ne=X[G],be=Y[G];if(be===void 0&&(G==="instanceMatrix"&&C.instanceMatrix&&(be=C.instanceMatrix),G==="instanceColor"&&C.instanceColor&&(be=C.instanceColor)),ne===void 0||ne.attribute!==be||be&&ne.data!==be.data)return!0;z++}return r.attributesNum!==z||r.index!==P}function p(C,F,W,P){let X={},Y=F.attributes,z=0,se=W.getAttributes();for(let G in se)if(se[G].location>=0){let ne=Y[G];ne===void 0&&(G==="instanceMatrix"&&C.instanceMatrix&&(ne=C.instanceMatrix),G==="instanceColor"&&C.instanceColor&&(ne=C.instanceColor));let be={};be.attribute=ne,ne&&ne.data&&(be.data=ne.data),X[G]=be,z++}r.attributes=X,r.attributesNum=z,r.index=P}function _(){let C=r.newAttributes;for(let F=0,W=C.length;F<W;F++)C[F]=0}function m(C){g(C,0)}function g(C,F){let W=r.newAttributes,P=r.enabledAttributes,X=r.attributeDivisors;W[C]=1,P[C]===0&&(n.enableVertexAttribArray(C),P[C]=1),X[C]!==F&&(n.vertexAttribDivisor(C,F),X[C]=F)}function x(){let C=r.newAttributes,F=r.enabledAttributes;for(let W=0,P=F.length;W<P;W++)F[W]!==C[W]&&(n.disableVertexAttribArray(W),F[W]=0)}function b(C,F,W,P,X,Y,z){z===!0?n.vertexAttribIPointer(C,F,W,X,Y):n.vertexAttribPointer(C,F,W,P,X,Y)}function M(C,F,W,P){_();let X=P.attributes,Y=W.getAttributes(),z=F.defaultAttributeValues;for(let se in Y){let G=Y[se];if(G.location>=0){let K=X[se];if(K===void 0&&(se==="instanceMatrix"&&C.instanceMatrix&&(K=C.instanceMatrix),se==="instanceColor"&&C.instanceColor&&(K=C.instanceColor)),K!==void 0){let ne=K.normalized,be=K.itemSize,Ve=e.get(K);if(Ve===void 0)continue;let J=Ve.buffer,fe=Ve.type,Se=Ve.bytesPerElement,De=fe===n.INT||fe===n.UNSIGNED_INT||K.gpuType===ch;if(K.isInterleavedBufferAttribute){let ve=K.data,Ge=ve.isInterleavedBuffer===!0?ve.stride:ve.itemSize,Pt=K.offset;if(ve.isInstancedInterleavedBuffer||ve.isInstancedBufferAttribute){for(let He=0;He<G.locationSize;He++)g(G.location+He,ve.meshPerAttribute);C.isInstancedMesh!==!0&&P._maxInstanceCount===void 0&&(P._maxInstanceCount=ve.meshPerAttribute*ve.count)}else for(let He=0;He<G.locationSize;He++)m(G.location+He);n.bindBuffer(n.ARRAY_BUFFER,J);for(let He=0;He<G.locationSize;He++)b(G.location+He,be/G.locationSize,fe,ne,Ge*Se,(Pt+be/G.locationSize*He)*Se,De)}else{if(K.isInstancedBufferAttribute){for(let ve=0;ve<G.locationSize;ve++)g(G.location+ve,K.meshPerAttribute);C.isInstancedMesh!==!0&&P._maxInstanceCount===void 0&&(P._maxInstanceCount=K.meshPerAttribute*K.count)}else for(let ve=0;ve<G.locationSize;ve++)m(G.location+ve);n.bindBuffer(n.ARRAY_BUFFER,J);for(let ve=0;ve<G.locationSize;ve++)b(G.location+ve,be/G.locationSize,fe,ne,be*Se,be/G.locationSize*ve*Se,De)}}else if(z!==void 0){let ne=z[se];if(ne!==void 0)switch(ne.length){case 2:n.vertexAttrib2fv(G.location,ne);break;case 3:n.vertexAttrib3fv(G.location,ne);break;case 4:n.vertexAttrib4fv(G.location,ne);break;default:n.vertexAttrib1fv(G.location,ne)}}}}x()}function A(){N();for(let C in i){let F=i[C];for(let W in F){let P=F[W];for(let X in P){let Y=P[X];for(let z in Y)h(Y[z].object),delete Y[z];delete P[X]}}delete i[C]}}function T(C){if(i[C.id]===void 0)return;let F=i[C.id];for(let W in F){let P=F[W];for(let X in P){let Y=P[X];for(let z in Y)h(Y[z].object),delete Y[z];delete P[X]}}delete i[C.id]}function v(C){for(let F in i){let W=i[F];for(let P in W){let X=W[P];if(X[C.id]===void 0)continue;let Y=X[C.id];for(let z in Y)h(Y[z].object),delete Y[z];delete X[C.id]}}}function E(C){for(let F in i){let W=i[F],P=C.isInstancedMesh===!0?C.id:0,X=W[P];if(X!==void 0){for(let Y in X){let z=X[Y];for(let se in z)h(z[se].object),delete z[se];delete X[Y]}delete W[P],Object.keys(W).length===0&&delete i[F]}}}function N(){L(),o=!0,r!==s&&(r=s,c(r.object))}function L(){s.geometry=null,s.program=null,s.wireframe=!1}return{setup:a,reset:N,resetDefaultState:L,dispose:A,releaseStatesOfGeometry:T,releaseStatesOfObject:E,releaseStatesOfProgram:v,initAttributes:_,enableAttribute:m,disableUnusedAttributes:x}}function Tb(n,e,t){let i;function s(l){i=l}function r(l,c){n.drawArrays(i,l,c),t.update(c,i,1)}function o(l,c,h){h!==0&&(n.drawArraysInstanced(i,l,c,h),t.update(c,i,h))}function a(l,c,h){if(h===0)return;e.get("WEBGL_multi_draw").multiDrawArraysWEBGL(i,l,0,c,0,h);let u=0;for(let f=0;f<h;f++)u+=c[f];t.update(u,i,1)}this.setMode=s,this.render=r,this.renderInstances=o,this.renderMultiDraw=a}function wb(n,e,t,i){let s;function r(){if(s!==void 0)return s;if(e.has("EXT_texture_filter_anisotropic")===!0){let v=e.get("EXT_texture_filter_anisotropic");s=n.getParameter(v.MAX_TEXTURE_MAX_ANISOTROPY_EXT)}else s=0;return s}function o(v){return!(v!==vi&&i.convert(v)!==n.getParameter(n.IMPLEMENTATION_COLOR_READ_FORMAT))}function a(v){let E=v===Fi&&(e.has("EXT_color_buffer_half_float")||e.has("EXT_color_buffer_float"));return!(v!==Zn&&v!==oi&&!E&&i.convert(v)!==n.getParameter(n.IMPLEMENTATION_COLOR_READ_TYPE))}function l(v){if(v==="highp"){if(n.getShaderPrecisionFormat(n.VERTEX_SHADER,n.HIGH_FLOAT).precision>0&&n.getShaderPrecisionFormat(n.FRAGMENT_SHADER,n.HIGH_FLOAT).precision>0)return"highp";v="mediump"}return v==="mediump"&&n.getShaderPrecisionFormat(n.VERTEX_SHADER,n.MEDIUM_FLOAT).precision>0&&n.getShaderPrecisionFormat(n.FRAGMENT_SHADER,n.MEDIUM_FLOAT).precision>0?"mediump":"lowp"}let c=t.precision!==void 0?t.precision:"highp",h=l(c);h!==c&&(Oe("WebGLRenderer:",c,"not supported, using",h,"instead."),c=h);let d=t.reversedDepthBuffer===!0&&e.has("EXT_clip_control"),u=t.logarithmicDepthBuffer===!0&&d===!1;t.reversedDepthBuffer===!0&&d===!1&&Oe("WebGLRenderer: Unable to use reversed depth buffer due to missing EXT_clip_control extension. Fallback to default depth buffer."),t.logarithmicDepthBuffer===!0&&d===!0&&Oe("WebGLRenderer: Logarithmic depth buffer is ignored when reversed depth buffer is enabled.");let f=n.getParameter(n.MAX_TEXTURE_IMAGE_UNITS),p=n.getParameter(n.MAX_VERTEX_TEXTURE_IMAGE_UNITS),_=n.getParameter(n.MAX_TEXTURE_SIZE),m=n.getParameter(n.MAX_CUBE_MAP_TEXTURE_SIZE),g=n.getParameter(n.MAX_VERTEX_ATTRIBS),x=n.getParameter(n.MAX_VERTEX_UNIFORM_VECTORS),b=n.getParameter(n.MAX_VARYING_VECTORS),M=n.getParameter(n.MAX_FRAGMENT_UNIFORM_VECTORS),A=n.getParameter(n.MAX_SAMPLES),T=n.getParameter(n.SAMPLES);return{isWebGL2:!0,getMaxAnisotropy:r,getMaxPrecision:l,textureFormatReadable:o,textureTypeReadable:a,precision:c,logarithmicDepthBuffer:u,reversedDepthBuffer:d,maxTextures:f,maxVertexTextures:p,maxTextureSize:_,maxCubemapSize:m,maxAttributes:g,maxVertexUniforms:x,maxVaryings:b,maxFragmentUniforms:M,maxSamples:A,samples:T}}function Ab(n){let e=this,t=null,i=0,s=!1,r=!1,o=new ni,a=new Fe,l={value:null,needsUpdate:!1};this.uniform=l,this.numPlanes=0,this.numIntersection=0,this.init=function(d,u){let f=d.length!==0||u||i!==0||s;return s=u,i=d.length,f},this.beginShadows=function(){r=!0,h(null)},this.endShadows=function(){r=!1},this.setGlobalState=function(d,u){t=h(d,u,0)},this.setState=function(d,u,f){let p=d.clippingPlanes,_=d.clipIntersection,m=d.clipShadows,g=n.get(d);if(!s||p===null||p.length===0||r&&!m)r?h(null):c();else{let x=r?0:i,b=x*4,M=g.clippingState||null;l.value=M,M=h(p,u,b,f);for(let A=0;A!==b;++A)M[A]=t[A];g.clippingState=M,this.numIntersection=_?this.numPlanes:0,this.numPlanes+=x}};function c(){l.value!==t&&(l.value=t,l.needsUpdate=i>0),e.numPlanes=i,e.numIntersection=0}function h(d,u,f,p){let _=d!==null?d.length:0,m=null;if(_!==0){if(m=l.value,p!==!0||m===null){let g=f+_*4,x=u.matrixWorldInverse;a.getNormalMatrix(x),(m===null||m.length<g)&&(m=new Float32Array(g));for(let b=0,M=f;b!==_;++b,M+=4)o.copy(d[b]).applyMatrix4(x,a),o.normal.toArray(m,M),m[M+3]=o.constant}l.value=m,l.needsUpdate=!0}return e.numPlanes=_,e.numIntersection=0,m}}var Sl=class extends ii{constructor(e=1,t={}){super(e,e,t),this.isWebGLCubeRenderTarget=!0;let i={width:e,height:e,depth:1},s=[i,i,i,i,i,i];this.texture=new ja(s),this._setTextureOptions(t),this.texture.isRenderTargetTexture=!0}fromEquirectangularTexture(e,t){this.texture.type=t.type,this.texture.colorSpace=t.colorSpace,this.texture.generateMipmaps=t.generateMipmaps,this.texture.minFilter=t.minFilter,this.texture.magFilter=t.magFilter;let i={uniforms:{tEquirect:{value:null}},vertexShader:`

				varying vec3 vWorldDirection;

				vec3 transformDirection( in vec3 dir, in mat4 matrix ) {

					return normalize( ( matrix * vec4( dir, 0.0 ) ).xyz );

				}

				void main() {

					vWorldDirection = transformDirection( position, modelMatrix );

					#include <begin_vertex>
					#include <project_vertex>

				}
			`,fragmentShader:`

				uniform sampler2D tEquirect;

				varying vec3 vWorldDirection;

				#include <common>

				void main() {

					vec3 direction = normalize( vWorldDirection );

					vec2 sampleUV = equirectUv( direction );

					gl_FragColor = texture2D( tEquirect, sampleUV );

				}
			`},s=new Vn(5,5,5),r=new gi({name:"CubemapFromEquirect",uniforms:kr(i.uniforms),vertexShader:i.vertexShader,fragmentShader:i.fragmentShader,side:rn,blending:Ur});r.uniforms.tEquirect.value=t;let o=new Ze(s,r),a=t.minFilter;return t.minFilter===_i&&(t.minFilter=tn),new Oo(1,10,this).update(e,o),t.minFilter=a,o.geometry.dispose(),o.material.dispose(),this}clear(e,t=!0,i=!0,s=!0){let r=e.getRenderTarget();for(let o=0;o<6;o++)e.setRenderTarget(this,o),e.clear(t,i,s);e.setRenderTarget(r)}},Bg=256,Rb=3,Lb=20,a_=256,l_=16,Cb=3,Ib=new w,Pb=new _e,Kh=class n{constructor(e){this._renderer=e,this._cubeSize=0,this._sourceTarget=null,this._cubeCamera=new Oo(1,10,null),this._boxMesh=new Ze(new Vn(5,5,5),null),this._cubemapMaterial=null,this._equirectMaterial=null,this._blurMaterial=null,this._ggxMaterial=null,this._integrationMaterial=null}fromScene(e,t=0,i=.1,s=100,r={}){let{size:o=256,position:a=Ib}=r,l=this._renderer;this._setSize(o);let c=this._allocateTarget(),h=this._getSourceTarget(!0);t>0&&(h.texture.mipmapsAutoUpdate=!1);let d=l.autoClear,u=l.autoClearColor,f=l.autoClearDepth,p=l.autoClearStencil,_=e.background;l.autoClear=!0,l.autoClearColor=!0,l.autoClearDepth=!0,l.autoClearStencil=!0,_===null&&(e.background=l.getClearColor(Pb));let m=new Oo(i,s,h);return m.position.copy(a),m.update(l,e),l.autoClear=d,l.autoClearColor=u,l.autoClearDepth=f,l.autoClearStencil=p,e.background=_,t>0&&(h.texture.mipmapsAutoUpdate=!0,this._blur(c,t)),this._applyPMREM(c),c}fromEquirectangular(e,t=null){return this._fromTexture(e,t)}fromCubemap(e,t=null){return this._fromTexture(e,t)}compileCubemapShader(){this._cubemapMaterial===null&&(this._cubemapMaterial=Vg(),this._compileMaterial(this._cubemapMaterial))}compileEquirectangularShader(){this._equirectMaterial===null&&(this._equirectMaterial=Hg(),this._compileMaterial(this._equirectMaterial))}dispose(){this._sourceTarget!==null&&this._sourceTarget.dispose(),this._cubemapMaterial!==null&&this._cubemapMaterial.dispose(),this._equirectMaterial!==null&&this._equirectMaterial.dispose(),this._blurMaterial!==null&&this._blurMaterial.dispose(),this._ggxMaterial!==null&&this._ggxMaterial.dispose(),this._integrationMaterial!==null&&this._integrationMaterial.dispose(),this._boxMesh.geometry.dispose()}static lodToRoughness(e,t){return t>0?1-Math.sqrt(1-e/t):0}_setSize(e){this._cubeSize=Math.max(Bg,Sf(e))}_fromTexture(e,t){e.mapping===Or||e.mapping===Ho?this._setSize(e.image.length===0?Bg:e.image[0].width||e.image[0].image.width):this._setSize(e.image.width/4);let i=t||this._allocateTarget();return this._textureToCubemap(e),this._applyPMREM(i),i}_allocateTarget(){let e=this._cubeSize,t=kg(e,!1,!1),i=Math.log2(e)-Rb;for(let s=0;s<=i;s++)t.texture.mipmaps.push({width:e>>s,height:e>>s});return t.texture.name="PMREM",t.texture.isPMREMTexture=!0,t}_getSourceTarget(e=!1){let t=this._cubeSize,i=this._sourceTarget;return(i===null||i.width!==t||e&&i.depthBuffer===!1)&&(i!==null&&i.dispose(),this._sourceTarget=kg(t,!0,e)),this._sourceTarget}_compileMaterial(e){this._boxMesh.material=e,this._renderer.compile(this._boxMesh,this._cubeCamera.children[0])}_renderCube(e,t,i){let s=this._boxMesh,r=this._cubeCamera;s.material=i,r.renderTarget=e,r.activeMipmapLevel=t;let o=e.width>>t;e.viewport.set(0,0,o,o),r.update(this._renderer,s),e.viewport.set(0,0,e.width,e.height)}_textureToCubemap(e){let t;e.mapping===Or||e.mapping===Ho?(this._cubemapMaterial===null&&(this._cubemapMaterial=Vg()),t=this._cubemapMaterial,t.uniforms.flipEnvMap.value=e.isRenderTargetTexture===!1?-1:1):(this._equirectMaterial===null&&(this._equirectMaterial=Hg()),t=this._equirectMaterial),t.uniforms.envMap.value=e,this._renderCube(this._getSourceTarget(),0,t)}_applyPMREM(e){this._ggxMaterial===null&&(this._ggxMaterial=Nb(),this._integrationMaterial=Ub());let t=this._cubeSize,i=e.texture.mipmaps.length-1,s=this._ggxMaterial.uniforms;s.envMap.value=this._sourceTarget.texture;let r=this._integrationMaterial.uniforms;r.envMap.value=this._sourceTarget.texture,r.sourceLod.value=Math.log2(t/l_);for(let o=0;o<=i;o++){let a=n.lodToRoughness(o,i);if(o>i-Cb)r.roughness.value=a,this._renderCube(e,o,this._integrationMaterial);else{let l=a>0?Math.log2(t)+.5*Math.log2(6/(a_*Math.pow(a,4)))+.5:0;s.roughness.value=a,s.lodBias.value=l,this._renderCube(e,o,this._ggxMaterial)}}}_blur(e,t){this._blurMaterial===null&&(this._blurMaterial=Db());let i=this._blurMaterial,s=i.uniforms,r=this._sourceTarget;s.sigma.value=Math.min(t,Math.PI)/Math.SQRT2,s.envMap.value=r.texture,this._renderCube(e,0,i),s.envMap.value=e.texture,this._renderCube(r,0,i)}};function kg(n,e,t){return new Sl(n,{minFilter:_i,generateMipmaps:e,type:Fi,colorSpace:kn,depthBuffer:t})}function bl(n,e,t){return new gi({name:n,uniforms:e,vertexShader:Je.cube_vert,fragmentShader:t,side:rn,blending:Ur,depthTest:!1,depthWrite:!1})}function Nb(){return bl("PMREMGGXConvolution",{envMap:{value:null},roughness:{value:0},lodBias:{value:0}},`

		#define GGX_SAMPLES ${a_}u

		varying vec3 vWorldDirection;

		uniform samplerCube envMap;
		uniform float roughness;
		uniform float lodBias;

		#include <common>

		// Van der Corput radical inverse
		float radicalInverse_VdC( uint bits ) {

			bits = ( bits << 16u ) | ( bits >> 16u );
			bits = ( ( bits & 0x55555555u ) << 1u ) | ( ( bits & 0xAAAAAAAAu ) >> 1u );
			bits = ( ( bits & 0x33333333u ) << 2u ) | ( ( bits & 0xCCCCCCCCu ) >> 2u );
			bits = ( ( bits & 0x0F0F0F0Fu ) << 4u ) | ( ( bits & 0xF0F0F0F0u ) >> 4u );
			bits = ( ( bits & 0x00FF00FFu ) << 8u ) | ( ( bits & 0xFF00FF00u ) >> 8u );
			return float( bits ) * 2.3283064365386963e-10; // / 0x100000000

		}

		// Hammersley sequence
		vec2 hammersley( uint i, uint N ) {

			return vec2( float( i ) / float( N ), radicalInverse_VdC( i ) );

		}

		void main() {

			vec3 N = normalize( vWorldDirection );

			// For very low roughness, just sample the environment directly
			if ( roughness < 0.001 ) {

				gl_FragColor = vec4( textureLod( envMap, N, 0.0 ).rgb, 1.0 );
				return;

			}

			float alpha = roughness * roughness;
			float alpha2 = alpha * alpha;

			// Tangent space basis for VNDF sampling
			vec3 up = abs( N.z ) < 0.999 ? vec3( 0.0, 0.0, 1.0 ) : vec3( 1.0, 0.0, 0.0 );
			vec3 tangent = normalize( cross( up, N ) );
			vec3 bitangent = cross( N, tangent );

			vec3 prefilteredColor = vec3( 0.0 );
			float totalWeight = 0.0;

			for ( uint i = 0u; i < GGX_SAMPLES; i ++ ) {

				vec2 Xi = hammersley( i, GGX_SAMPLES );

				// With V = N, sample the reflected direction directly.
				float invQ = 1.0 / ( 1.0 - Xi.x + alpha2 * Xi.x );
				float NdotL = ( 1.0 - Xi.x - alpha2 * Xi.x ) * invQ;

				if ( NdotL > 0.0 ) {

					float phi = 2.0 * PI * Xi.y;
					float sinTheta = 2.0 * alpha * sqrt( Xi.x * ( 1.0 - Xi.x ) ) * invQ;
					vec3 L = N * NdotL + ( tangent * cos( phi ) + bitangent * sin( phi ) ) * sinTheta;

					// Match the source mip to the sample's solid angle. The terms
					// independent of the sample are precomputed in lodBias.
					float d = alpha2 * invQ;
					float lod = max( log2( d ) + lodBias, 0.0 );

					// Weight by NdotL for the split-sum approximation
					prefilteredColor += textureLod( envMap, L, lod ).rgb * NdotL;
					totalWeight += NdotL;

				}

			}

			gl_FragColor = vec4( prefilteredColor / totalWeight, 1.0 );

		}
	`)}function Ub(){return bl("PMREMGGXIntegration",{envMap:{value:null},roughness:{value:0},sourceLod:{value:0},sourceSize:{value:l_}},`

		varying vec3 vWorldDirection;

		uniform samplerCube envMap;
		uniform float roughness;
		uniform float sourceLod;
		uniform int sourceSize;

		void main() {

			vec3 N = normalize( vWorldDirection );

			float alpha = roughness * roughness;
			float alpha2 = alpha * alpha;

			float texelSize = 2.0 / float( sourceSize );

			vec3 prefilteredColor = vec3( 0.0 );
			float totalWeight = 0.0;

			// Pair opposite texels: only the one in N's hemisphere contributes.
			for ( int face = 0; face < 3; face ++ ) {

				for ( int y = 0; y < sourceSize; y ++ ) {

					for ( int x = 0; x < sourceSize; x ++ ) {

						vec2 uv = ( vec2( x, y ) + 0.5 ) * texelSize - 1.0;
						vec3 texelDirection = face == 0 ? vec3( 1.0, uv ) : ( face == 1 ? vec3( uv.x, 1.0, uv.y ) : vec3( uv, 1.0 ) );

						float invDistance = inversesqrt( 1.0 + dot( uv, uv ) );
						float NdotL = dot( N, texelDirection );
						texelDirection *= NdotL < 0.0 ? - 1.0 : 1.0;
						NdotL = abs( NdotL ) * invDistance;

						// With V = N, NdotH squared is ( 1 + NdotL ) / 2. Common factors
						// in the GGX distribution and texel solid angle cancel when normalized.
						float d = 1.0 + alpha2 + ( alpha2 - 1.0 ) * NdotL;
						float weight = NdotL * invDistance * invDistance * invDistance / ( d * d );

						prefilteredColor += textureLod( envMap, texelDirection, sourceLod ).rgb * weight;
						totalWeight += weight;

					}

				}

			}

			gl_FragColor = vec4( prefilteredColor / totalWeight, 1.0 );

		}
	`)}function Db(){return bl("PMREMSphericalGaussianBlur",{envMap:{value:null},sigma:{value:0}},`

		#define SAMPLES ${Lb}
		#define GOLDEN_ANGLE 2.39996322973

		varying vec3 vWorldDirection;

		uniform samplerCube envMap;
		uniform float sigma;

		#include <common>

		void main() {

			vec3 outputDirection = normalize( vWorldDirection );

			vec3 up = abs( outputDirection.z ) < 0.999 ? vec3( 0.0, 0.0, 1.0 ) : vec3( 1.0, 0.0, 0.0 );
			vec3 tangent = normalize( cross( up, outputDirection ) );
			vec3 bitangent = cross( outputDirection, tangent );

			// Truncate the kernel at three standard deviations or at the antipode.
			float thetaMax = min( 3.0 * sigma, PI );
			float truncation = 1.0 - exp( - 0.5 * thetaMax * thetaMax / ( sigma * sigma ) );

			vec3 accumColor = vec3( 0.0 );
			float accumWeight = 0.0;

			for ( int i = 0; i < SAMPLES; i ++ ) {

				// Stratified inverse-CDF sampling of the Gaussian, placed on a golden-angle spiral.
				float stratum = ( float( i ) + 0.5 ) / float( SAMPLES );
				float theta = sigma * sqrt( - 2.0 * log( 1.0 - stratum * truncation ) );
				float phi = float( i ) * GOLDEN_ANGLE;

				vec3 offset = cos( phi ) * tangent + sin( phi ) * bitangent;
				vec3 sampleDirection = cos( theta ) * outputDirection + sin( theta ) * offset;

				// Correct the planar sample density to solid angle.
				float weight = sin( theta ) / theta;

				accumColor += weight * textureLod( envMap, sampleDirection, 0.0 ).rgb;
				accumWeight += weight;

			}

			gl_FragColor = vec4( accumColor / accumWeight, 1.0 );

		}
	`)}function Hg(){return bl("PMREMEquirectangularToCubemap",{envMap:{value:null}},`

		varying vec3 vWorldDirection;

		uniform sampler2D envMap;

		#include <common>

		void main() {

			// Average four subpixel samples to preserve small, bright features.
			vec3 direction = normalize( vWorldDirection );
			vec3 dx = dFdx( direction ) * 0.25;
			vec3 dy = dFdy( direction ) * 0.25;

			vec3 color = textureLod( envMap, equirectUv( normalize( direction - dx - dy ) ), 0.0 ).rgb;
			color += textureLod( envMap, equirectUv( normalize( direction + dx - dy ) ), 0.0 ).rgb;
			color += textureLod( envMap, equirectUv( normalize( direction - dx + dy ) ), 0.0 ).rgb;
			color += textureLod( envMap, equirectUv( normalize( direction + dx + dy ) ), 0.0 ).rgb;
			gl_FragColor = vec4( color * 0.25, 1.0 );

		}
	`)}function Vg(){return bl("PMREMCubemapToCubemap",{envMap:{value:null},flipEnvMap:{value:-1}},`

		varying vec3 vWorldDirection;

		uniform samplerCube envMap;
		uniform float flipEnvMap;

		void main() {

			gl_FragColor = vec4( textureCube( envMap, vec3( flipEnvMap * vWorldDirection.x, vWorldDirection.yz ) ).rgb, 1.0 );

		}
	`)}function Ob(n){let e=new WeakMap,t=new WeakMap,i=null;function s(u,f=!1){return u==null?null:f?o(u):r(u)}function r(u){if(u&&u.isTexture){let f=u.mapping;if(f===oh||f===ah)if(e.has(u)){let p=e.get(u).texture;return a(p,u.mapping)}else{let p=u.image;if(p&&p.height>0){let _=new Sl(p.height);return _.fromEquirectangularTexture(n,u),e.set(u,_),u.addEventListener("dispose",c),a(_.texture,u.mapping)}else return null}}return u}function o(u){if(u&&u.isTexture&&u.isPMREMTexture!==!0){let f=u.mapping,p=f===oh||f===ah,_=f===Or||f===Ho;if(p||_){let m=t.get(u),g=m!==void 0?m.texture.pmremVersion:0;if(u.isRenderTargetTexture&&u.pmremVersion!==g)return i===null&&(i=new Kh(n)),m=p?i.fromEquirectangular(u,m):i.fromCubemap(u,m),m.texture.pmremVersion=u.pmremVersion,t.set(u,m),m.texture;if(m!==void 0)return m.texture;{let x=u.image;return p&&x&&x.height>0||_&&x&&l(x)?(i===null&&(i=new Kh(n)),m=p?i.fromEquirectangular(u):i.fromCubemap(u),m.texture.pmremVersion=u.pmremVersion,t.set(u,m),u.addEventListener("dispose",h),m.texture):null}}}return u}function a(u,f){return f===oh?u.mapping=Or:f===ah&&(u.mapping=Ho),u}function l(u){let f=0,p=6;for(let _=0;_<p;_++)u[_]!==void 0&&f++;return f===p}function c(u){let f=u.target;f.removeEventListener("dispose",c);let p=e.get(f);p!==void 0&&(e.delete(f),p.dispose())}function h(u){let f=u.target;f.removeEventListener("dispose",h);let p=t.get(f);p!==void 0&&(t.delete(f),p.dispose())}function d(){e=new WeakMap,t=new WeakMap,i!==null&&(i.dispose(),i=null)}return{get:s,dispose:d}}function Fb(n){let e={};function t(i){if(e[i]!==void 0)return e[i];let s=n.getExtension(i);return e[i]=s,s}return{has:function(i){return t(i)!==null},init:function(){t("EXT_color_buffer_float"),t("WEBGL_clip_cull_distance"),t("OES_texture_float_linear"),t("EXT_color_buffer_half_float"),t("WEBGL_multisampled_render_to_texture"),t("WEBGL_render_shared_exponent")},get:function(i){let s=t(i);return s===null&&Tr("WebGLRenderer: "+i+" extension not supported."),s}}}function Bb(n,e,t,i){let s={},r=new WeakMap,o=new FinalizationRegistry(p=>delete s[p]);function a(p){l(p.target)}function l(p){p.index!==null&&e.remove(p.index);for(let m in p.attributes)e.remove(p.attributes[m]);p.removeEventListener("dispose",a),delete s[p.id],o.unregister(p);let _=r.get(p);_&&(e.remove(_),r.delete(p)),i.releaseStatesOfGeometry(p),p.isInstancedBufferGeometry===!0&&delete p._maxInstanceCount,t.memory.geometries--}function c(p,_){return s[_.id]!==void 0||(_.addEventListener("dispose",a),s[_.id]=new WeakRef(_),o.register(_,_.id,_),t.memory.geometries++),_}function h(p){let _=p.attributes;for(let m in _)e.update(_[m],n.ARRAY_BUFFER)}function d(p){let _=p.index,m=p.attributes.position,g=0;if(m===void 0)return;let x=_!==null?_.array.length:m.array.length/3-1,b=m.count>=65535?Xa:Wa,M=new b(Math.ceil(x/3)*6,1),A=M.array;if(_!==null){let v=_.array;g=_.version;for(let E=0,N=0;E<x;E+=3){let L=v[E+0],C=v[E+1],F=v[E+2];A[N++]=L,A[N++]=C,A[N++]=C,A[N++]=F,A[N++]=F,A[N++]=L}}else{g=m.version;for(let v=0,E=0;v<x;v+=3){let N=v+0,L=v+1,C=v+2;A[E++]=N,A[E++]=L,A[E++]=L,A[E++]=C,A[E++]=C,A[E++]=N}}M.version=g;let T=r.get(p);T&&e.remove(T),r.set(p,M)}function u(p){let _=r.get(p);if(_){let m=p.index;m!==null&&_.version<m.version&&d(p)}else d(p);return r.get(p)}function f(){for(let p in s){let _=s[p].deref();_!==void 0&&l(_)}}return{get:c,update:h,getWireframeAttribute:u,dispose:f}}function kb(n,e,t){let i;function s(d){i=d}let r,o;function a(d){r=d.type,o=d.bytesPerElement}function l(d,u){n.drawElements(i,u,r,d*o),t.update(u,i,1)}function c(d,u,f){f!==0&&(n.drawElementsInstanced(i,u,r,d*o,f),t.update(u,i,f))}function h(d,u,f){if(f===0)return;e.get("WEBGL_multi_draw").multiDrawElementsWEBGL(i,u,0,r,d,0,f);let _=0;for(let m=0;m<f;m++)_+=u[m];t.update(_,i,1)}this.setMode=s,this.setIndex=a,this.render=l,this.renderInstances=c,this.renderMultiDraw=h}function Hb(n){let e={geometries:0,textures:0},t={frame:0,calls:0,triangles:0,points:0,lines:0};function i(r,o,a){switch(t.calls++,o){case n.TRIANGLES:t.triangles+=a*(r/3);break;case n.LINES:t.lines+=a*(r/2);break;case n.LINE_STRIP:t.lines+=a*(r-1);break;case n.LINE_LOOP:t.lines+=a*r;break;case n.POINTS:t.points+=a*r;break;default:We("WebGLInfo: Unknown draw mode:",o);break}}function s(){t.calls=0,t.triangles=0,t.points=0,t.lines=0}return{memory:e,render:t,programs:null,autoReset:!0,reset:s,update:i}}function Vb(n,e,t){let i=new WeakMap,s=new Et;function r(o,a,l){let c=o.morphTargetInfluences,h=a.morphAttributes.position||a.morphAttributes.normal||a.morphAttributes.color,d=h!==void 0?h.length:0,u=i.get(a);if(u===void 0||u.count!==d){let N=function(){v.dispose(),i.delete(a),a.removeEventListener("dispose",N)};u!==void 0&&u.texture.dispose();let f=a.morphAttributes.position!==void 0,p=a.morphAttributes.normal!==void 0,_=a.morphAttributes.color!==void 0,m=a.morphAttributes.position||[],g=a.morphAttributes.normal||[],x=a.morphAttributes.color||[],b=0;f===!0&&(b=1),p===!0&&(b=2),_===!0&&(b=3);let M=a.attributes.position.count*b,A=1;M>e.maxTextureSize&&(A=Math.ceil(M/e.maxTextureSize),M=e.maxTextureSize);let T=new Float32Array(M*A*4*d),v=new Va(T,M,A,d);v.type=oi,v.needsUpdate=!0;let E=b*4;for(let L=0;L<d;L++){let C=m[L],F=g[L],W=x[L],P=M*A*4*L;for(let X=0;X<C.count;X++){let Y=X*E;f===!0&&(s.fromBufferAttribute(C,X),T[P+Y+0]=s.x,T[P+Y+1]=s.y,T[P+Y+2]=s.z,T[P+Y+3]=0),p===!0&&(s.fromBufferAttribute(F,X),T[P+Y+4]=s.x,T[P+Y+5]=s.y,T[P+Y+6]=s.z,T[P+Y+7]=0),_===!0&&(s.fromBufferAttribute(W,X),T[P+Y+8]=s.x,T[P+Y+9]=s.y,T[P+Y+10]=s.z,T[P+Y+11]=W.itemSize===4?s.w:1)}}u={count:d,texture:v,size:new ye(M,A)},i.set(a,u),a.addEventListener("dispose",N)}if(o.isInstancedMesh===!0&&o.morphTexture!==null)l.getUniforms().setValue(n,"morphTexture",o.morphTexture,t);else{let f=0;for(let _=0;_<c.length;_++)f+=c[_];let p=a.morphTargetsRelative?1:1-f;l.getUniforms().setValue(n,"morphTargetBaseInfluence",p),l.getUniforms().setValue(n,"morphTargetInfluences",c)}l.getUniforms().setValue(n,"morphTargetsTexture",u.texture,t),l.getUniforms().setValue(n,"morphTargetsTextureSize",u.size)}return{update:r}}function zb(n,e,t,i,s){let r=new WeakMap;function o(c){let h=s.render.frame,d=c.geometry,u=e.get(c,d);if(r.get(u)!==h&&(e.update(u),r.set(u,h)),c.isInstancedMesh&&(c.hasEventListener("dispose",l)===!1&&c.addEventListener("dispose",l),r.get(c)!==h&&(t.update(c.instanceMatrix,n.ARRAY_BUFFER),c.instanceColor!==null&&t.update(c.instanceColor,n.ARRAY_BUFFER),r.set(c,h))),c.isSkinnedMesh){let f=c.skeleton;r.get(f)!==h&&(f.update(),r.set(f,h))}return u}function a(){r=new WeakMap}function l(c){let h=c.target;h.removeEventListener("dispose",l),i.releaseStatesOfObject(h),t.remove(h.instanceMatrix),h.instanceColor!==null&&t.remove(h.instanceColor)}return{update:o,dispose:a}}var Gb={[ef]:"LINEAR_TONE_MAPPING",[tf]:"REINHARD_TONE_MAPPING",[nf]:"CINEON_TONE_MAPPING",[sf]:"ACES_FILMIC_TONE_MAPPING",[of]:"AGX_TONE_MAPPING",[af]:"NEUTRAL_TONE_MAPPING",[rf]:"CUSTOM_TONE_MAPPING"};function Wb(n,e,t,i,s,r){let o=new ii(e,t,{type:n,depthBuffer:s,stencilBuffer:r,samples:i?4:0,storeMultisampledDepthBuffer:!1,storeMultisampledStencilBuffer:!1,resolveDepthBuffer:!1,resolveStencilBuffer:!1}),a=null,l=null,c=null,h=new Ke;h.setAttribute("position",new gt([-1,3,0,-1,-1,0,3,-1,0],3)),h.setAttribute("uv",new gt([0,2,0,0,2,0],2));let d=new jc({uniforms:{tDiffuse:{value:null}},vertexShader:`
			precision highp float;

			uniform mat4 modelViewMatrix;
			uniform mat4 projectionMatrix;

			attribute vec3 position;
			attribute vec2 uv;

			varying vec2 vUv;

			void main() {
				vUv = uv;
				gl_Position = projectionMatrix * modelViewMatrix * vec4( position, 1.0 );
			}`,fragmentShader:`
			precision highp float;

			uniform sampler2D tDiffuse;

			varying vec2 vUv;

			#include <tonemapping_pars_fragment>
			#include <colorspace_pars_fragment>

			void main() {
				gl_FragColor = texture2D( tDiffuse, vUv );

				#ifdef LINEAR_TONE_MAPPING
					gl_FragColor.rgb = LinearToneMapping( gl_FragColor.rgb );
				#elif defined( REINHARD_TONE_MAPPING )
					gl_FragColor.rgb = ReinhardToneMapping( gl_FragColor.rgb );
				#elif defined( CINEON_TONE_MAPPING )
					gl_FragColor.rgb = CineonToneMapping( gl_FragColor.rgb );
				#elif defined( ACES_FILMIC_TONE_MAPPING )
					gl_FragColor.rgb = ACESFilmicToneMapping( gl_FragColor.rgb );
				#elif defined( AGX_TONE_MAPPING )
					gl_FragColor.rgb = AgXToneMapping( gl_FragColor.rgb );
				#elif defined( NEUTRAL_TONE_MAPPING )
					gl_FragColor.rgb = NeutralToneMapping( gl_FragColor.rgb );
				#elif defined( CUSTOM_TONE_MAPPING )
					gl_FragColor.rgb = CustomToneMapping( gl_FragColor.rgb );
				#endif

				#ifdef SRGB_TRANSFER
					gl_FragColor = sRGBTransferOETF( gl_FragColor );
				#endif
			}`,depthTest:!1,depthWrite:!1}),u=new Ze(h,d),f=new Pr(-1,1,1,-1,0,1),p=null,_=null,m=!1,g,x=null,b=[],M=!1;this.setSize=function(A,T){o.setSize(A,T),a!==null&&a.setSize(A,T),l!==null&&l.setSize(A,T);for(let v=0;v<b.length;v++){let E=b[v];E.setSize&&E.setSize(A,T)}},this.setEffects=function(A){b=A,M=b.length>0&&b[0].isRenderPass===!0;let T=o.width,v=o.height;b.length>0&&a===null&&(a=new ii(T,v,{type:Fi,depthBuffer:!1,stencilBuffer:!1}),l=new ii(T,v,{type:Fi,depthBuffer:!1,stencilBuffer:!1}));let E=s===!0&&b.some(N=>N.needsDepthTexture===!0);E!==(o.depthTexture!==null)&&(E===!0&&c===null&&(c=new Is(T,v),r===!0&&(c.format=Fs,c.type=Br)),o.dispose(),o.depthTexture=E?c:null,o.resolveDepthBuffer=E,o.storeMultisampledDepthBuffer=E);for(let N=0;N<b.length;N++){let L=b[N];L.setSize&&L.setSize(T,v),E&&L.needsDepthTexture===!0&&L.setDepthTexture&&L.setDepthTexture(c)}},this.begin=function(A,T){if(m||A.toneMapping===ts&&b.length===0)return!1;if(x=T,T!==null){let v=T.width,E=T.height;(o.width!==v||o.height!==E)&&this.setSize(v,E)}return M===!1&&A.setRenderTarget(o),g=A.toneMapping,A.toneMapping=ts,!0},this.hasRenderPass=function(){return M},this.end=function(A,T){A.toneMapping=g,m=!0;let v=o,E=a;for(let N=0;N<b.length;N++){let L=b[N];L.enabled!==!1&&(L.render(A,E,v,T),L.needsSwap!==!1&&(v=E,E=E===a?l:a))}if(p!==A.outputColorSpace||_!==A.toneMapping){p=A.outputColorSpace,_=A.toneMapping,d.defines={},tt.getTransfer(p)===yt&&(d.defines.SRGB_TRANSFER="");let N=Gb[_];N&&(d.defines[N]=""),d.needsUpdate=!0}d.uniforms.tDiffuse.value=v.texture,A.setRenderTarget(x),A.render(u,f),x=null,m=!1},this.isCompositing=function(){return m},this.dispose=function(){o.dispose(),a!==null&&a.dispose(),l!==null&&l.dispose(),h.dispose(),d.dispose()}}var c_=new nn,h_=new Is(1,1),u_=new $a(1),d_=new Va,f_=new Wc,p_=new ja,zg=[],Gg=[],Wg=new Float32Array(16),Xg=new Float32Array(9),qg=new Float32Array(4);function Yo(n,e,t){let i=n[0];if(i<=0||i>0)return n;let s=e*t,r=zg[s];if(r===void 0&&(r=new Float32Array(s),zg[s]=r),e!==0){i.toArray(r,0);for(let o=1,a=0;o!==e;++o)a+=t,n[o].toArray(r,a)}return r}function on(n,e){if(n.length!==e.length)return!1;for(let t=0,i=n.length;t<i;t++)if(n[t]!==e[t])return!1;return!0}function an(n,e){for(let t=0,i=e.length;t<i;t++)n[t]=e[t]}function Qh(n,e){let t=Gg[e];t===void 0&&(t=new Int32Array(e),Gg[e]=t);for(let i=0;i!==e;++i)t[i]=n.allocateTextureUnit();return t}function Xb(n,e){let t=this.cache;t[0]!==e&&(n.uniform1f(this.addr,e),t[0]=e)}function qb(n,e){let t=this.cache;if(e.x!==void 0)(t[0]!==e.x||t[1]!==e.y)&&(n.uniform2f(this.addr,e.x,e.y),t[0]=e.x,t[1]=e.y);else{if(on(t,e))return;n.uniform2fv(this.addr,e),an(t,e)}}function Yb(n,e){let t=this.cache;if(e.x!==void 0)(t[0]!==e.x||t[1]!==e.y||t[2]!==e.z)&&(n.uniform3f(this.addr,e.x,e.y,e.z),t[0]=e.x,t[1]=e.y,t[2]=e.z);else if(e.r!==void 0)(t[0]!==e.r||t[1]!==e.g||t[2]!==e.b)&&(n.uniform3f(this.addr,e.r,e.g,e.b),t[0]=e.r,t[1]=e.g,t[2]=e.b);else{if(on(t,e))return;n.uniform3fv(this.addr,e),an(t,e)}}function jb(n,e){let t=this.cache;if(e.x!==void 0)(t[0]!==e.x||t[1]!==e.y||t[2]!==e.z||t[3]!==e.w)&&(n.uniform4f(this.addr,e.x,e.y,e.z,e.w),t[0]=e.x,t[1]=e.y,t[2]=e.z,t[3]=e.w);else{if(on(t,e))return;n.uniform4fv(this.addr,e),an(t,e)}}function $b(n,e){let t=this.cache,i=e.elements;if(i===void 0){if(on(t,e))return;n.uniformMatrix2fv(this.addr,!1,e),an(t,e)}else{if(on(t,i))return;qg.set(i),n.uniformMatrix2fv(this.addr,!1,qg),an(t,i)}}function Zb(n,e){let t=this.cache,i=e.elements;if(i===void 0){if(on(t,e))return;n.uniformMatrix3fv(this.addr,!1,e),an(t,e)}else{if(on(t,i))return;Xg.set(i),n.uniformMatrix3fv(this.addr,!1,Xg),an(t,i)}}function Kb(n,e){let t=this.cache,i=e.elements;if(i===void 0){if(on(t,e))return;n.uniformMatrix4fv(this.addr,!1,e),an(t,e)}else{if(on(t,i))return;Wg.set(i),n.uniformMatrix4fv(this.addr,!1,Wg),an(t,i)}}function Jb(n,e){let t=this.cache;t[0]!==e&&(n.uniform1i(this.addr,e),t[0]=e)}function Qb(n,e){let t=this.cache;if(e.x!==void 0)(t[0]!==e.x||t[1]!==e.y)&&(n.uniform2i(this.addr,e.x,e.y),t[0]=e.x,t[1]=e.y);else{if(on(t,e))return;n.uniform2iv(this.addr,e),an(t,e)}}function eT(n,e){let t=this.cache;if(e.x!==void 0)(t[0]!==e.x||t[1]!==e.y||t[2]!==e.z)&&(n.uniform3i(this.addr,e.x,e.y,e.z),t[0]=e.x,t[1]=e.y,t[2]=e.z);else{if(on(t,e))return;n.uniform3iv(this.addr,e),an(t,e)}}function tT(n,e){let t=this.cache;if(e.x!==void 0)(t[0]!==e.x||t[1]!==e.y||t[2]!==e.z||t[3]!==e.w)&&(n.uniform4i(this.addr,e.x,e.y,e.z,e.w),t[0]=e.x,t[1]=e.y,t[2]=e.z,t[3]=e.w);else{if(on(t,e))return;n.uniform4iv(this.addr,e),an(t,e)}}function nT(n,e){let t=this.cache;t[0]!==e&&(n.uniform1ui(this.addr,e),t[0]=e)}function iT(n,e){let t=this.cache;if(e.x!==void 0)(t[0]!==e.x||t[1]!==e.y)&&(n.uniform2ui(this.addr,e.x,e.y),t[0]=e.x,t[1]=e.y);else{if(on(t,e))return;n.uniform2uiv(this.addr,e),an(t,e)}}function sT(n,e){let t=this.cache;if(e.x!==void 0)(t[0]!==e.x||t[1]!==e.y||t[2]!==e.z)&&(n.uniform3ui(this.addr,e.x,e.y,e.z),t[0]=e.x,t[1]=e.y,t[2]=e.z);else{if(on(t,e))return;n.uniform3uiv(this.addr,e),an(t,e)}}function rT(n,e){let t=this.cache;if(e.x!==void 0)(t[0]!==e.x||t[1]!==e.y||t[2]!==e.z||t[3]!==e.w)&&(n.uniform4ui(this.addr,e.x,e.y,e.z,e.w),t[0]=e.x,t[1]=e.y,t[2]=e.z,t[3]=e.w);else{if(on(t,e))return;n.uniform4uiv(this.addr,e),an(t,e)}}function eu(n){return n.version===0&&(n.compareFunction=vf,n.needsUpdate=!0),n}function oT(n,e,t){let i=this.cache,s=t.allocateTextureUnit();i[0]!==s&&(n.uniform1i(this.addr,s),i[0]=s);let r;this.type===n.SAMPLER_2D_SHADOW?r=eu(h_):r=c_,t.setTexture2D(e||r,s)}function aT(n,e,t){let i=this.cache,s=t.allocateTextureUnit();i[0]!==s&&(n.uniform1i(this.addr,s),i[0]=s),t.setTexture3D(e||f_,s)}function lT(n,e,t){let i=this.cache,s=t.allocateTextureUnit();i[0]!==s&&(n.uniform1i(this.addr,s),i[0]=s);let r;this.type===n.SAMPLER_CUBE_SHADOW?r=eu(u_):r=p_,t.setTextureCube(e||r,s)}function cT(n,e,t){let i=this.cache,s=t.allocateTextureUnit();i[0]!==s&&(n.uniform1i(this.addr,s),i[0]=s),t.setTexture2DArray(e||d_,s)}function hT(n){switch(n){case 5126:return Xb;case 35664:return qb;case 35665:return Yb;case 35666:return jb;case 35674:return $b;case 35675:return Zb;case 35676:return Kb;case 5124:case 35670:return Jb;case 35667:case 35671:return Qb;case 35668:case 35672:return eT;case 35669:case 35673:return tT;case 5125:return nT;case 36294:return iT;case 36295:return sT;case 36296:return rT;case 35678:case 36198:case 36298:case 36306:case 35682:return oT;case 35679:case 36299:case 36307:return aT;case 35680:case 36300:case 36308:case 36293:return lT;case 36289:case 36303:case 36311:case 36292:return cT}}function uT(n,e){n.uniform1fv(this.addr,e)}function dT(n,e){let t=Yo(e,this.size,2);n.uniform2fv(this.addr,t)}function fT(n,e){let t=Yo(e,this.size,3);n.uniform3fv(this.addr,t)}function pT(n,e){let t=Yo(e,this.size,4);n.uniform4fv(this.addr,t)}function mT(n,e){let t=Yo(e,this.size,4);n.uniformMatrix2fv(this.addr,!1,t)}function gT(n,e){let t=Yo(e,this.size,9);n.uniformMatrix3fv(this.addr,!1,t)}function _T(n,e){let t=Yo(e,this.size,16);n.uniformMatrix4fv(this.addr,!1,t)}function vT(n,e){n.uniform1iv(this.addr,e)}function xT(n,e){n.uniform2iv(this.addr,e)}function yT(n,e){n.uniform3iv(this.addr,e)}function MT(n,e){n.uniform4iv(this.addr,e)}function ET(n,e){n.uniform1uiv(this.addr,e)}function ST(n,e){n.uniform2uiv(this.addr,e)}function bT(n,e){n.uniform3uiv(this.addr,e)}function TT(n,e){n.uniform4uiv(this.addr,e)}function wT(n,e,t){let i=this.cache,s=e.length,r=Qh(t,s);on(i,r)||(n.uniform1iv(this.addr,r),an(i,r));let o;this.type===n.SAMPLER_2D_SHADOW?o=eu(h_):o=c_;for(let a=0;a!==s;++a)t.setTexture2D(e[a]||o,r[a])}function AT(n,e,t){let i=this.cache,s=e.length,r=Qh(t,s);on(i,r)||(n.uniform1iv(this.addr,r),an(i,r));for(let o=0;o!==s;++o)t.setTexture3D(e[o]||f_,r[o])}function RT(n,e,t){let i=this.cache,s=e.length,r=Qh(t,s);on(i,r)||(n.uniform1iv(this.addr,r),an(i,r));let o;this.type===n.SAMPLER_CUBE_SHADOW?o=eu(u_):o=p_;for(let a=0;a!==s;++a)t.setTextureCube(e[a]||o,r[a])}function LT(n,e,t){let i=this.cache,s=e.length,r=Qh(t,s);on(i,r)||(n.uniform1iv(this.addr,r),an(i,r));for(let o=0;o!==s;++o)t.setTexture2DArray(e[o]||d_,r[o])}function CT(n){switch(n){case 5126:return uT;case 35664:return dT;case 35665:return fT;case 35666:return pT;case 35674:return mT;case 35675:return gT;case 35676:return _T;case 5124:case 35670:return vT;case 35667:case 35671:return xT;case 35668:case 35672:return yT;case 35669:case 35673:return MT;case 5125:return ET;case 36294:return ST;case 36295:return bT;case 36296:return TT;case 35678:case 36198:case 36298:case 36306:case 35682:return wT;case 35679:case 36299:case 36307:return AT;case 35680:case 36300:case 36308:case 36293:return RT;case 36289:case 36303:case 36311:case 36292:return LT}}var Ff=class{constructor(e,t,i){this.id=e,this.addr=i,this.cache=[],this.type=t.type,this.setValue=hT(t.type)}},Bf=class{constructor(e,t,i){this.id=e,this.addr=i,this.cache=[],this.type=t.type,this.size=t.size,this.setValue=CT(t.type)}},kf=class{constructor(e){this.id=e,this.seq=[],this.map={}}setValue(e,t,i){let s=this.seq;for(let r=0,o=s.length;r!==o;++r){let a=s[r];a.setValue(e,t[a.id],i)}}},Df=/(\w+)(\])?(\[|\.)?/g;function Yg(n,e){n.seq.push(e),n.map[e.id]=e}function IT(n,e,t){let i=n.name,s=i.length;for(Df.lastIndex=0;;){let r=Df.exec(i),o=Df.lastIndex,a=r[1],l=r[2]==="]",c=r[3];if(l&&(a=a|0),c===void 0||c==="["&&o+2===s){Yg(t,c===void 0?new Ff(a,n,e):new Bf(a,n,e));break}else{let d=t.map[a];d===void 0&&(d=new kf(a),Yg(t,d)),t=d}}}var Xo=class{constructor(e,t){this.seq=[],this.map={};let i=e.getProgramParameter(t,e.ACTIVE_UNIFORMS);for(let o=0;o<i;++o){let a=e.getActiveUniform(t,o),l=e.getUniformLocation(t,a.name);IT(a,l,this)}let s=[],r=[];for(let o of this.seq)o.type===e.SAMPLER_2D_SHADOW||o.type===e.SAMPLER_CUBE_SHADOW||o.type===e.SAMPLER_2D_ARRAY_SHADOW?s.push(o):r.push(o);s.length>0&&(this.seq=s.concat(r))}setValue(e,t,i,s){let r=this.map[t];r!==void 0&&r.setValue(e,i,s)}setOptional(e,t,i){let s=t[i];s!==void 0&&this.setValue(e,i,s)}static upload(e,t,i,s){for(let r=0,o=t.length;r!==o;++r){let a=t[r],l=i[a.id];l.needsUpdate!==!1&&a.setValue(e,l.value,s)}}static seqWithValue(e,t){let i=[];for(let s=0,r=e.length;s!==r;++s){let o=e[s];o.id in t&&i.push(o)}return i}};function jg(n,e,t){let i=n.createShader(e);return n.shaderSource(i,t),n.compileShader(i),i}var PT=37297,NT=0;function UT(n,e){let t=n.split(`
`),i=[],s=Math.max(e-6,0),r=Math.min(e+6,t.length);for(let o=s;o<r;o++){let a=o+1;i.push(`${a===e?">":" "} ${a}: ${t[o]}`)}return i.join(`
`)}var $g=new Fe;function DT(n){tt._getMatrix($g,tt.workingColorSpace,n);let e=`mat3( ${$g.elements.map(t=>t.toFixed(4))} )`;switch(tt.getTransfer(n)){case ka:return[e,"LinearTransferOETF"];case yt:return[e,"sRGBTransferOETF"];default:return Oe("WebGLProgram: Unsupported color space: ",n),[e,"LinearTransferOETF"]}}function Zg(n,e,t){let i=n.getShaderParameter(e,n.COMPILE_STATUS),r=(n.getShaderInfoLog(e)||"").trim();if(i&&r==="")return"";let o=/ERROR: 0:(\d+)/.exec(r);if(o){let a=parseInt(o[1]);return t.toUpperCase()+`

`+r+`

`+UT(n.getShaderSource(e),a)}else return r}function OT(n,e){let t=DT(e);return[`vec4 ${n}( vec4 value ) {`,`	return ${t[1]}( vec4( ${t[0]} * value.rgb, value.a ) );`,"}"].join(`
`)}var FT={[ef]:"Linear",[tf]:"Reinhard",[nf]:"Cineon",[sf]:"ACESFilmic",[of]:"AgX",[af]:"Neutral",[rf]:"Custom"};function BT(n,e){let t=FT[e];return t===void 0?(Oe("WebGLProgram: Unsupported toneMapping:",e),"vec3 "+n+"( vec3 color ) { return LinearToneMapping( color ); }"):"vec3 "+n+"( vec3 color ) { return "+t+"ToneMapping( color ); }"}var Zh=new w;function kT(){tt.getLuminanceCoefficients(Zh);let n=Zh.x.toFixed(4),e=Zh.y.toFixed(4),t=Zh.z.toFixed(4);return["float luminance( const in vec3 rgb ) {",`	const vec3 weights = vec3( ${n}, ${e}, ${t} );`,"	return dot( weights, rgb );","}"].join(`
`)}function HT(n){return[n.extensionClipCullDistance?"#extension GL_ANGLE_clip_cull_distance : require":"",n.extensionMultiDraw?"#extension GL_ANGLE_multi_draw : require":""].filter(El).join(`
`)}function VT(n){let e=[];for(let t in n){let i=n[t];i!==!1&&e.push("#define "+t+" "+i)}return e.join(`
`)}function zT(n,e){let t={},i=n.getProgramParameter(e,n.ACTIVE_ATTRIBUTES);for(let s=0;s<i;s++){let r=n.getActiveAttrib(e,s),o=r.name,a=1;r.type===n.FLOAT_MAT2&&(a=2),r.type===n.FLOAT_MAT3&&(a=3),r.type===n.FLOAT_MAT4&&(a=4),t[o]={type:r.type,location:n.getAttribLocation(e,o),locationSize:a}}return t}function El(n){return n!==""}function Kg(n,e){let t=e.numSpotLightShadows+e.numSpotLightMaps-e.numSpotLightShadowsWithMaps;return n.replace(/NUM_SUN_LIGHTS/g,e.numSunLights).replace(/NUM_DIR_LIGHTS/g,e.numDirLights).replace(/NUM_SPOT_LIGHTS/g,e.numSpotLights).replace(/NUM_SPOT_LIGHT_MAPS/g,e.numSpotLightMaps).replace(/NUM_SPOT_LIGHT_COORDS/g,t).replace(/NUM_RECT_AREA_LIGHTS/g,e.numRectAreaLights).replace(/NUM_POINT_LIGHTS/g,e.numPointLights).replace(/NUM_HEMI_LIGHTS/g,e.numHemiLights).replace(/NUM_SUN_LIGHT_SHADOWS/g,e.numSunLightShadows).replace(/NUM_DIR_LIGHT_SHADOWS/g,e.numDirLightShadows).replace(/NUM_SPOT_LIGHT_SHADOWS_WITH_MAPS/g,e.numSpotLightShadowsWithMaps).replace(/NUM_SPOT_LIGHT_SHADOWS/g,e.numSpotLightShadows).replace(/NUM_POINT_LIGHT_SHADOWS/g,e.numPointLightShadows).replace(/NUM_LIGHT_PROBE_GRIDS/g,e.numLightProbeGrids)}function Jg(n,e){return n.replace(/NUM_CLIPPING_PLANES/g,e.numClippingPlanes).replace(/UNION_CLIPPING_PLANES/g,e.numClippingPlanes-e.numClipIntersection)}var GT=/^[ \t]*#include +<([\w\d./]+)>/gm;function Hf(n){return n.replace(GT,WT)}function WT(n,e){let t=Je[e];if(t===void 0)throw new Error("THREE.WebGLProgram: Can not resolve #include <"+e+">");return Hf(t)}var XT=/#pragma unroll_loop_start\s+for\s*\(\s*int\s+i\s*=\s*(\d+)\s*;\s*i\s*<\s*(\d+)\s*;\s*i\s*\+\+\s*\)\s*{([\s\S]+?)}\s+#pragma unroll_loop_end/g;function Qg(n){return n.replace(XT,qT)}function qT(n,e,t,i){let s="";for(let r=parseInt(e);r<parseInt(t);r++)s+=i.replace(/\[\s*i\s*\]/g,"[ "+r+" ]").replace(/UNROLLED_LOOP_INDEX/g,r);return s}function e_(n){let e=`precision ${n.precision} float;
	precision ${n.precision} int;
	precision ${n.precision} sampler2D;
	precision ${n.precision} samplerCube;
	precision ${n.precision} sampler3D;
	precision ${n.precision} sampler2DArray;
	precision ${n.precision} sampler2DShadow;
	precision ${n.precision} samplerCubeShadow;
	precision ${n.precision} sampler2DArrayShadow;
	precision ${n.precision} isampler2D;
	precision ${n.precision} isampler3D;
	precision ${n.precision} isamplerCube;
	precision ${n.precision} isampler2DArray;
	precision ${n.precision} usampler2D;
	precision ${n.precision} usampler3D;
	precision ${n.precision} usamplerCube;
	precision ${n.precision} usampler2DArray;
	`;return n.precision==="highp"?e+=`
#define HIGH_PRECISION`:n.precision==="mediump"?e+=`
#define MEDIUM_PRECISION`:n.precision==="lowp"&&(e+=`
#define LOW_PRECISION`),e}var YT={[fl]:"SHADOWMAP_TYPE_PCF",[Bo]:"SHADOWMAP_TYPE_VSM"};function jT(n){return YT[n.shadowMapType]||"SHADOWMAP_TYPE_BASIC"}var $T={[Ho]:"ENVMAP_MODE_REFRACTION"};function ZT(n){return n.envMap===!1?"ENVMAP_MODE_REFLECTION":$T[n.envMapMode]||"ENVMAP_MODE_REFLECTION"}var KT={[Qd]:"ENVMAP_BLENDING_MULTIPLY",[mg]:"ENVMAP_BLENDING_MIX",[gg]:"ENVMAP_BLENDING_ADD"};function JT(n){return n.envMap===!1?"ENVMAP_BLENDING_NONE":KT[n.combine]||"ENVMAP_BLENDING_NONE"}function QT(n,e,t,i){let s=n.getContext(),r=t.defines,o=t.vertexShader,a=t.fragmentShader,l=jT(t),c=t.envMapPMREM===!0?"ENVMAP_TYPE_PMREM":"ENVMAP_TYPE_CUBE",h=ZT(t),d=JT(t),u=HT(t),f=VT(r),p=s.createProgram(),_,m,g=t.glslVersion?"#version "+t.glslVersion+`
`:"";t.isRawShaderMaterial?(_=["#define SHADER_TYPE "+t.shaderType,"#define SHADER_NAME "+t.shaderName,f].filter(El).join(`
`),_.length>0&&(_+=`
`),m=["#define SHADER_TYPE "+t.shaderType,"#define SHADER_NAME "+t.shaderName,f].filter(El).join(`
`),m.length>0&&(m+=`
`)):(_=[e_(t),"#define SHADER_TYPE "+t.shaderType,"#define SHADER_NAME "+t.shaderName,f,t.extensionClipCullDistance?"#define USE_CLIP_DISTANCE":"",t.batching?"#define USE_BATCHING":"",t.batchingColor?"#define USE_BATCHING_COLOR":"",t.instancing?"#define USE_INSTANCING":"",t.instancingColor?"#define USE_INSTANCING_COLOR":"",t.instancingMorph?"#define USE_INSTANCING_MORPH":"",t.useFog&&t.fog?"#define USE_FOG":"",t.useFog&&t.fogExp2?"#define FOG_EXP2":"",t.map?"#define USE_MAP":"",t.envMap?"#define USE_ENVMAP":"",t.envMap?"#define "+h:"",t.lightMap?"#define USE_LIGHTMAP":"",t.aoMap?"#define USE_AOMAP":"",t.bumpMap?"#define USE_BUMPMAP":"",t.normalMap?"#define USE_NORMALMAP":"",t.normalMapObjectSpace?"#define USE_NORMALMAP_OBJECTSPACE":"",t.normalMapTangentSpace?"#define USE_NORMALMAP_TANGENTSPACE":"",t.displacementMap?"#define USE_DISPLACEMENTMAP":"",t.emissiveMap?"#define USE_EMISSIVEMAP":"",t.anisotropy?"#define USE_ANISOTROPY":"",t.anisotropyMap?"#define USE_ANISOTROPYMAP":"",t.clearcoatMap?"#define USE_CLEARCOATMAP":"",t.clearcoatRoughnessMap?"#define USE_CLEARCOAT_ROUGHNESSMAP":"",t.clearcoatNormalMap?"#define USE_CLEARCOAT_NORMALMAP":"",t.diffuseRoughnessMap?"#define USE_DIFFUSE_ROUGHNESSMAP":"",t.iridescenceMap?"#define USE_IRIDESCENCEMAP":"",t.iridescenceThicknessMap?"#define USE_IRIDESCENCE_THICKNESSMAP":"",t.specularMap?"#define USE_SPECULARMAP":"",t.specularColorMap?"#define USE_SPECULAR_COLORMAP":"",t.specularIntensityMap?"#define USE_SPECULAR_INTENSITYMAP":"",t.roughnessMap?"#define USE_ROUGHNESSMAP":"",t.metalnessMap?"#define USE_METALNESSMAP":"",t.alphaMap?"#define USE_ALPHAMAP":"",t.alphaHash?"#define USE_ALPHAHASH":"",t.transmission?"#define USE_TRANSMISSION":"",t.transmissionMap?"#define USE_TRANSMISSIONMAP":"",t.thicknessMap?"#define USE_THICKNESSMAP":"",t.sheenColorMap?"#define USE_SHEEN_COLORMAP":"",t.sheenRoughnessMap?"#define USE_SHEEN_ROUGHNESSMAP":"",t.mapUv?"#define MAP_UV "+t.mapUv:"",t.alphaMapUv?"#define ALPHAMAP_UV "+t.alphaMapUv:"",t.lightMapUv?"#define LIGHTMAP_UV "+t.lightMapUv:"",t.aoMapUv?"#define AOMAP_UV "+t.aoMapUv:"",t.emissiveMapUv?"#define EMISSIVEMAP_UV "+t.emissiveMapUv:"",t.bumpMapUv?"#define BUMPMAP_UV "+t.bumpMapUv:"",t.normalMapUv?"#define NORMALMAP_UV "+t.normalMapUv:"",t.displacementMapUv?"#define DISPLACEMENTMAP_UV "+t.displacementMapUv:"",t.metalnessMapUv?"#define METALNESSMAP_UV "+t.metalnessMapUv:"",t.roughnessMapUv?"#define ROUGHNESSMAP_UV "+t.roughnessMapUv:"",t.anisotropyMapUv?"#define ANISOTROPYMAP_UV "+t.anisotropyMapUv:"",t.clearcoatMapUv?"#define CLEARCOATMAP_UV "+t.clearcoatMapUv:"",t.clearcoatNormalMapUv?"#define CLEARCOAT_NORMALMAP_UV "+t.clearcoatNormalMapUv:"",t.clearcoatRoughnessMapUv?"#define CLEARCOAT_ROUGHNESSMAP_UV "+t.clearcoatRoughnessMapUv:"",t.diffuseRoughnessMapUv?"#define DIFFUSE_ROUGHNESSMAP_UV "+t.diffuseRoughnessMapUv:"",t.iridescenceMapUv?"#define IRIDESCENCEMAP_UV "+t.iridescenceMapUv:"",t.iridescenceThicknessMapUv?"#define IRIDESCENCE_THICKNESSMAP_UV "+t.iridescenceThicknessMapUv:"",t.sheenColorMapUv?"#define SHEEN_COLORMAP_UV "+t.sheenColorMapUv:"",t.sheenRoughnessMapUv?"#define SHEEN_ROUGHNESSMAP_UV "+t.sheenRoughnessMapUv:"",t.specularMapUv?"#define SPECULARMAP_UV "+t.specularMapUv:"",t.specularColorMapUv?"#define SPECULAR_COLORMAP_UV "+t.specularColorMapUv:"",t.specularIntensityMapUv?"#define SPECULAR_INTENSITYMAP_UV "+t.specularIntensityMapUv:"",t.transmissionMapUv?"#define TRANSMISSIONMAP_UV "+t.transmissionMapUv:"",t.thicknessMapUv?"#define THICKNESSMAP_UV "+t.thicknessMapUv:"",t.vertexTangents&&t.flatShading===!1?"#define USE_TANGENT":"",t.vertexNormals?"#define HAS_NORMAL":"",t.vertexColors?"#define USE_COLOR":"",t.vertexAlphas?"#define USE_COLOR_ALPHA":"",t.vertexUv1s?"#define USE_UV1":"",t.vertexUv2s?"#define USE_UV2":"",t.vertexUv3s?"#define USE_UV3":"",t.pointsUvs?"#define USE_POINTS_UV":"",t.flatShading?"#define FLAT_SHADED":"",t.skinning?"#define USE_SKINNING":"",t.morphTargets?"#define USE_MORPHTARGETS":"",t.morphNormals&&t.flatShading===!1?"#define USE_MORPHNORMALS":"",t.morphColors?"#define USE_MORPHCOLORS":"",t.morphTargetsCount>0?"#define MORPHTARGETS_TEXTURE_STRIDE "+t.morphTextureStride:"",t.morphTargetsCount>0?"#define MORPHTARGETS_COUNT "+t.morphTargetsCount:"",t.doubleSided?"#define DOUBLE_SIDED":"",t.flipSided?"#define FLIP_SIDED":"",t.shadowMapEnabled?"#define USE_SHADOWMAP":"",t.shadowMapEnabled?"#define "+l:"",t.sizeAttenuation?"#define USE_SIZEATTENUATION":"",t.numLightProbes>0?"#define USE_LIGHT_PROBES":"",t.logarithmicDepthBuffer?"#define USE_LOGARITHMIC_DEPTH_BUFFER":"",t.reversedDepthBuffer?"#define USE_REVERSED_DEPTH_BUFFER":"","uniform mat4 modelMatrix;","uniform mat4 modelViewMatrix;","uniform mat4 projectionMatrix;","uniform mat4 viewMatrix;","uniform mat3 normalMatrix;","uniform vec3 cameraPosition;","uniform bool isOrthographic;","#ifdef USE_INSTANCING","	attribute mat4 instanceMatrix;","#endif","#ifdef USE_INSTANCING_COLOR","	attribute vec3 instanceColor;","#endif","#ifdef USE_INSTANCING_MORPH","	uniform sampler2D morphTexture;","#endif","attribute vec3 position;","attribute vec3 normal;","attribute vec2 uv;","#ifdef USE_UV1","	attribute vec2 uv1;","#endif","#ifdef USE_UV2","	attribute vec2 uv2;","#endif","#ifdef USE_UV3","	attribute vec2 uv3;","#endif","#ifdef USE_TANGENT","	attribute vec4 tangent;","#endif","#if defined( USE_COLOR_ALPHA )","	attribute vec4 color;","#elif defined( USE_COLOR )","	attribute vec3 color;","#endif","#ifdef USE_SKINNING","	attribute vec4 skinIndex;","	attribute vec4 skinWeight;","#endif",`
`].filter(El).join(`
`),m=[e_(t),"#define SHADER_TYPE "+t.shaderType,"#define SHADER_NAME "+t.shaderName,f,t.useFog&&t.fog?"#define USE_FOG":"",t.useFog&&t.fogExp2?"#define FOG_EXP2":"",t.alphaToCoverage?"#define ALPHA_TO_COVERAGE":"",t.map?"#define USE_MAP":"",t.matcap?"#define USE_MATCAP":"",t.envMap?"#define USE_ENVMAP":"",t.envMap?"#define "+c:"",t.envMap?"#define "+h:"",t.envMap?"#define "+d:"",t.envMapPMREM?"#define ENVMAP_MAX_LOD "+t.envMapMaxLod+".0":"",t.envMapPMREM?"#define ENVMAP_SIZE "+t.envMapSize+".0":"",t.lightMap?"#define USE_LIGHTMAP":"",t.aoMap?"#define USE_AOMAP":"",t.bumpMap?"#define USE_BUMPMAP":"",t.normalMap?"#define USE_NORMALMAP":"",t.normalMapObjectSpace?"#define USE_NORMALMAP_OBJECTSPACE":"",t.normalMapTangentSpace?"#define USE_NORMALMAP_TANGENTSPACE":"",t.packedNormalMap?"#define USE_PACKED_NORMALMAP":"",t.emissiveMap?"#define USE_EMISSIVEMAP":"",t.anisotropy?"#define USE_ANISOTROPY":"",t.anisotropyMap?"#define USE_ANISOTROPYMAP":"",t.clearcoat?"#define USE_CLEARCOAT":"",t.clearcoatMap?"#define USE_CLEARCOATMAP":"",t.clearcoatRoughnessMap?"#define USE_CLEARCOAT_ROUGHNESSMAP":"",t.clearcoatNormalMap?"#define USE_CLEARCOAT_NORMALMAP":"",t.diffuseRoughness?"#define USE_DIFFUSE_ROUGHNESS":"",t.diffuseRoughnessMap?"#define USE_DIFFUSE_ROUGHNESSMAP":"",t.dispersion?"#define USE_DISPERSION":"",t.retroreflection?"#define USE_RETROREFLECTION":"",t.iridescence?"#define USE_IRIDESCENCE":"",t.iridescenceMap?"#define USE_IRIDESCENCEMAP":"",t.iridescenceThicknessMap?"#define USE_IRIDESCENCE_THICKNESSMAP":"",t.specularMap?"#define USE_SPECULARMAP":"",t.specularColorMap?"#define USE_SPECULAR_COLORMAP":"",t.specularIntensityMap?"#define USE_SPECULAR_INTENSITYMAP":"",t.roughnessMap?"#define USE_ROUGHNESSMAP":"",t.metalnessMap?"#define USE_METALNESSMAP":"",t.alphaMap?"#define USE_ALPHAMAP":"",t.alphaTest?"#define USE_ALPHATEST":"",t.alphaHash?"#define USE_ALPHAHASH":"",t.sheen?"#define USE_SHEEN":"",t.sheenColorMap?"#define USE_SHEEN_COLORMAP":"",t.sheenRoughnessMap?"#define USE_SHEEN_ROUGHNESSMAP":"",t.transmission?"#define USE_TRANSMISSION":"",t.transmissionMap?"#define USE_TRANSMISSIONMAP":"",t.thicknessMap?"#define USE_THICKNESSMAP":"",t.vertexTangents&&t.flatShading===!1?"#define USE_TANGENT":"",t.vertexColors||t.instancingColor?"#define USE_COLOR":"",t.vertexAlphas||t.batchingColor?"#define USE_COLOR_ALPHA":"",t.vertexUv1s?"#define USE_UV1":"",t.vertexUv2s?"#define USE_UV2":"",t.vertexUv3s?"#define USE_UV3":"",t.pointsUvs?"#define USE_POINTS_UV":"",t.gradientMap?"#define USE_GRADIENTMAP":"",t.flatShading?"#define FLAT_SHADED":"",t.doubleSided?"#define DOUBLE_SIDED":"",t.flipSided?"#define FLIP_SIDED":"",t.shadowMapEnabled?"#define USE_SHADOWMAP":"",t.shadowMapEnabled?"#define "+l:"",t.premultipliedAlpha?"#define PREMULTIPLIED_ALPHA":"",t.numLightProbes>0?"#define USE_LIGHT_PROBES":"",t.decodeVideoTexture?"#define DECODE_VIDEO_TEXTURE":"",t.decodeVideoTextureEmissive?"#define DECODE_VIDEO_TEXTURE_EMISSIVE":"",t.logarithmicDepthBuffer?"#define USE_LOGARITHMIC_DEPTH_BUFFER":"",t.reversedDepthBuffer?"#define USE_REVERSED_DEPTH_BUFFER":"","uniform mat4 viewMatrix;","uniform vec3 cameraPosition;","uniform bool isOrthographic;",t.toneMapping!==ts?"#define TONE_MAPPING":"",t.toneMapping!==ts?Je.tonemapping_pars_fragment:"",t.toneMapping!==ts?BT("toneMapping",t.toneMapping):"",t.dithering?"#define DITHERING":"",t.opaque?"#define OPAQUE":"",Je.colorspace_pars_fragment,OT("linearToOutputTexel",t.outputColorSpace),kT(),t.useDepthPacking?"#define DEPTH_PACKING "+t.depthPacking:"",`
`].filter(El).join(`
`)),o=Hf(o),o=Kg(o,t),o=Jg(o,t),a=Hf(a),a=Kg(a,t),a=Jg(a,t),o=Qg(o),a=Qg(a),t.isRawShaderMaterial!==!0&&(g=`#version 300 es
`,_=[u,"#define attribute in","#define varying out","#define texture2D texture"].join(`
`)+`
`+_,m=["#define varying in",t.glslVersion===Mf?"":"layout(location = 0) out highp vec4 pc_fragColor;",t.glslVersion===Mf?"":"#define gl_FragColor pc_fragColor","#define gl_FragDepthEXT gl_FragDepth","#define texture2D texture","#define textureCube texture","#define texture2DProj textureProj","#define texture2DLodEXT textureLod","#define texture2DProjLodEXT textureProjLod","#define textureCubeLodEXT textureLod","#define texture2DGradEXT textureGrad","#define texture2DProjGradEXT textureProjGrad","#define textureCubeGradEXT textureGrad"].join(`
`)+`
`+m);let x=g+_+o,b=g+m+a,M=jg(s,s.VERTEX_SHADER,x),A=jg(s,s.FRAGMENT_SHADER,b);s.attachShader(p,M),s.attachShader(p,A),t.index0AttributeName!==void 0?s.bindAttribLocation(p,0,t.index0AttributeName):t.hasPositionAttribute===!0&&s.bindAttribLocation(p,0,"position"),s.linkProgram(p);function T(L){if(n.debug.checkShaderErrors){let C=s.getProgramInfoLog(p)||"",F=s.getShaderInfoLog(M)||"",W=s.getShaderInfoLog(A)||"",P=C.trim(),X=F.trim(),Y=W.trim(),z=!0,se=!0;if(s.getProgramParameter(p,s.LINK_STATUS)===!1)if(z=!1,typeof n.debug.onShaderError=="function")n.debug.onShaderError(s,p,M,A);else{let G=Zg(s,M,"vertex"),K=Zg(s,A,"fragment");We("WebGLProgram: Shader Error "+s.getError()+" - VALIDATE_STATUS "+s.getProgramParameter(p,s.VALIDATE_STATUS)+`

Material Name: `+L.name+`
Material Type: `+L.type+`

Program Info Log: `+P+`
`+G+`
`+K)}else P!==""?Oe("WebGLProgram: Program Info Log:",P):(X===""||Y==="")&&(se=!1);se&&(L.diagnostics={runnable:z,programLog:P,vertexShader:{log:X,prefix:_},fragmentShader:{log:Y,prefix:m}})}s.deleteShader(M),s.deleteShader(A),v=new Xo(s,p),E=zT(s,p)}let v;this.getUniforms=function(){return v===void 0&&T(this),v};let E;this.getAttributes=function(){return E===void 0&&T(this),E};let N=t.rendererExtensionParallelShaderCompile===!1;return this.isReady=function(){return N===!1&&(N=s.getProgramParameter(p,PT)),N},this.destroy=function(){i.releaseStatesOfProgram(this),s.deleteProgram(p),this.program=void 0},this.type=t.shaderType,this.name=t.shaderName,this.id=NT++,this.cacheKey=e,this.usedTimes=1,this.program=p,this.vertexShader=M,this.fragmentShader=A,this}var e1=0,Vf=class{constructor(){this.shaderCache=new Map,this.materialCache=new Map}update(e,t,i){let s=this._getShaderCacheForMaterial(e);return s.has(t)===!1&&(s.add(t),t.usedTimes++),s.has(i)===!1&&(s.add(i),i.usedTimes++),this}remove(e){let t=this.materialCache.get(e);for(let i of t)i.usedTimes--,i.usedTimes===0&&this.shaderCache.delete(i.code);return this.materialCache.delete(e),this}getVertexShaderStage(e){return this._getShaderStage(e.vertexShader)}getFragmentShaderStage(e){return this._getShaderStage(e.fragmentShader)}dispose(){this.shaderCache.clear(),this.materialCache.clear()}_getShaderCacheForMaterial(e){let t=this.materialCache,i=t.get(e);return i===void 0&&(i=new Set,t.set(e,i)),i}_getShaderStage(e){let t=this.shaderCache,i=t.get(e);return i===void 0&&(i=new zf(e),t.set(e,i)),i}},zf=class{constructor(e){this.id=e1++,this.code=e,this.usedTimes=0}};function t1(n){return n===or||n===vl||n===xl}function n1(n,e,t,i,s,r){let o=new Lo,a=new Vf,l=new Set,c=[],h=new Map,d=i.logarithmicDepthBuffer,u={MeshDepthMaterial:"depth",MeshDistanceMaterial:"distance",MeshNormalMaterial:"normal",MeshBasicMaterial:"basic",MeshLambertMaterial:"lambert",MeshPhongMaterial:"phong",MeshToonMaterial:"toon",MeshStandardMaterial:"physical",MeshPhysicalMaterial:"physical",MeshMatcapMaterial:"matcap",LineBasicMaterial:"basic",LineDashedMaterial:"dashed",PointsMaterial:"points",ShadowMaterial:"shadow",SpriteMaterial:"sprite"};function f(v){return l.add(v),v===0?"uv":`uv${v}`}function p(v,E,N,L,C,F){let W=L.fog,P=C.geometry,X=v.isMeshStandardMaterial||v.isMeshLambertMaterial||v.isMeshPhongMaterial?L.environment:null,Y=v.isMeshStandardMaterial||v.isMeshLambertMaterial&&!v.envMap||v.isMeshPhongMaterial&&!v.envMap,z=e.get(v.envMap||X,Y),se=u[v.type],G=i.precision;v.precision!==null&&(G=i.getMaxPrecision(v.precision),G!==v.precision&&Oe("WebGLProgram.getParameters:",v.precision,"not supported, using",G,"instead."));let K=P.morphAttributes.position||P.morphAttributes.normal||P.morphAttributes.color,ne=K!==void 0?K.length:0,be=0;P.morphAttributes.position!==void 0&&(be=1),P.morphAttributes.normal!==void 0&&(be=2),P.morphAttributes.color!==void 0&&(be=3);let Ve,J,fe,Se;if(se){let Me=ss[se];Ve=Me.vertexShader,J=Me.fragmentShader}else{Ve=v.vertexShader,J=v.fragmentShader;let Me=a.getVertexShaderStage(v),pt=a.getFragmentShaderStage(v);a.update(v,Me,pt),fe=Me.id,Se=pt.id}let De=n.getRenderTarget(),ve=n.state.buffers.depth.getReversed(),Ge=C.isInstancedMesh===!0,Pt=C.isBatchedMesh===!0,He=!!v.map,ct=!!v.matcap,ht=!!z,et=ht&&z.isPMREMTexture===!0,jt=!!v.aoMap,Vt=!!v.lightMap,vn=!!v.bumpMap&&v.wireframe===!1,Rt=!!v.normalMap,Jn=!!v.displacementMap,Gt=!!v.emissiveMap,Dn=!!v.metalnessMap,Qn=!!v.roughnessMap,Yn=v.anisotropy>0,O=v.clearcoat>0,On=v.diffuseRoughness>0,Lt=v.dispersion>0,Ct=v.retroreflectivity>0,xe=v.iridescence>0,Wt=v.sheen>0,Ne=v.transmission>0,Xe=Yn&&!!v.anisotropyMap,R=O&&!!v.clearcoatMap,y=O&&!!v.clearcoatNormalMap,k=O&&!!v.clearcoatRoughnessMap,re=On&&!!v.diffuseRoughnessMap,te=xe&&!!v.iridescenceMap,ce=xe&&!!v.iridescenceThicknessMap,de=Wt&&!!v.sheenColorMap,Z=Wt&&!!v.sheenRoughnessMap,ee=!!v.specularMap,he=!!v.specularColorMap,I=!!v.specularIntensityMap,Q=Ne&&!!v.transmissionMap,j=Ne&&!!v.thicknessMap,ue=!!v.gradientMap,ae=!!v.alphaMap,le=v.alphaTest>0,Ue=!!v.alphaHash,$e=!!v.extensions,oe=ts;v.toneMapped&&(De===null||De.isXRRenderTarget===!0)&&(oe=n.toneMapping);let Be=et?z.isCompressedCubeTexture?z.image[0].mipmaps:z.mipmaps:null,je={shaderID:se,shaderType:v.type,shaderName:v.name,vertexShader:Ve,fragmentShader:J,defines:v.defines,customVertexShaderID:fe,customFragmentShaderID:Se,isRawShaderMaterial:v.isRawShaderMaterial===!0,glslVersion:v.glslVersion,precision:G,batching:Pt,batchingColor:Pt&&C._colorsTexture!==null,instancing:Ge,instancingColor:Ge&&C.instanceColor!==null,instancingMorph:Ge&&C.morphTexture!==null,outputColorSpace:De===null?n.outputColorSpace:De.isXRRenderTarget===!0?De.texture.colorSpace:tt.workingColorSpace,alphaToCoverage:!!v.alphaToCoverage,map:He,matcap:ct,envMap:ht,envMapMode:ht&&z.mapping,envMapPMREM:et,envMapMaxLod:et?Be.length-1:null,envMapSize:et?Be[0].width:null,aoMap:jt,lightMap:Vt,bumpMap:vn,normalMap:Rt,displacementMap:Jn,emissiveMap:Gt,normalMapObjectSpace:Rt&&v.normalMapType===Sg,normalMapTangentSpace:Rt&&v.normalMapType===Wo,packedNormalMap:Rt&&v.normalMapType===Wo&&t1(v.normalMap.format),metalnessMap:Dn,roughnessMap:Qn,anisotropy:Yn,anisotropyMap:Xe,clearcoat:O,clearcoatMap:R,clearcoatNormalMap:y,clearcoatRoughnessMap:k,diffuseRoughness:On,diffuseRoughnessMap:re,dispersion:Lt,retroreflection:Ct,iridescence:xe,iridescenceMap:te,iridescenceThicknessMap:ce,sheen:Wt,sheenColorMap:de,sheenRoughnessMap:Z,specularMap:ee,specularColorMap:he,specularIntensityMap:I,transmission:Ne,transmissionMap:Q,thicknessMap:j,gradientMap:ue,opaque:v.transparent===!1&&v.blending===ko&&v.alphaToCoverage===!1,alphaMap:ae,alphaTest:le,alphaHash:Ue,combine:v.combine,mapUv:He&&f(v.map.channel),aoMapUv:jt&&f(v.aoMap.channel),lightMapUv:Vt&&f(v.lightMap.channel),bumpMapUv:vn&&f(v.bumpMap.channel),normalMapUv:Rt&&f(v.normalMap.channel),displacementMapUv:Jn&&f(v.displacementMap.channel),emissiveMapUv:Gt&&f(v.emissiveMap.channel),metalnessMapUv:Dn&&f(v.metalnessMap.channel),roughnessMapUv:Qn&&f(v.roughnessMap.channel),anisotropyMapUv:Xe&&f(v.anisotropyMap.channel),clearcoatMapUv:R&&f(v.clearcoatMap.channel),clearcoatNormalMapUv:y&&f(v.clearcoatNormalMap.channel),clearcoatRoughnessMapUv:k&&f(v.clearcoatRoughnessMap.channel),diffuseRoughnessMapUv:re&&f(v.diffuseRoughnessMap.channel),iridescenceMapUv:te&&f(v.iridescenceMap.channel),iridescenceThicknessMapUv:ce&&f(v.iridescenceThicknessMap.channel),sheenColorMapUv:de&&f(v.sheenColorMap.channel),sheenRoughnessMapUv:Z&&f(v.sheenRoughnessMap.channel),specularMapUv:ee&&f(v.specularMap.channel),specularColorMapUv:he&&f(v.specularColorMap.channel),specularIntensityMapUv:I&&f(v.specularIntensityMap.channel),transmissionMapUv:Q&&f(v.transmissionMap.channel),thicknessMapUv:j&&f(v.thicknessMap.channel),alphaMapUv:ae&&f(v.alphaMap.channel),vertexTangents:!!P.attributes.tangent&&(Rt||Yn),vertexNormals:!!P.attributes.normal,vertexColors:v.vertexColors,vertexAlphas:v.vertexColors===!0&&!!P.attributes.color&&P.attributes.color.itemSize===4,pointsUvs:C.isPoints===!0&&!!P.attributes.uv&&(He||ae),fog:!!W,useFog:v.fog===!0,fogExp2:!!W&&W.isFogExp2,flatShading:v.wireframe===!1&&(v.flatShading===!0||P.attributes.normal===void 0&&Rt===!1&&(v.isMeshLambertMaterial||v.isMeshPhongMaterial||v.isMeshStandardMaterial||v.isMeshPhysicalMaterial)),sizeAttenuation:v.sizeAttenuation===!0,logarithmicDepthBuffer:d,reversedDepthBuffer:ve,skinning:C.isSkinnedMesh===!0,hasPositionAttribute:P.attributes.position!==void 0,morphTargets:P.morphAttributes.position!==void 0,morphNormals:P.morphAttributes.normal!==void 0,morphColors:P.morphAttributes.color!==void 0,morphTargetsCount:ne,morphTextureStride:be,numSunLights:E.sun.length,numDirLights:E.directional.length,numPointLights:E.point.length,numSpotLights:E.spot.length,numSpotLightMaps:E.spotLightMap.length,numRectAreaLights:E.rectArea.length,numHemiLights:E.hemi.length,numSunLightShadows:E.sunShadowMap.length,numDirLightShadows:E.directionalShadowMap.length,numPointLightShadows:E.pointShadowMap.length,numSpotLightShadows:E.spotShadowMap.length,numSpotLightShadowsWithMaps:E.numSpotLightShadowsWithMaps,numLightProbes:E.numLightProbes,numLightProbeGrids:F.filter(Me=>Me.texture!==null).length,numClippingPlanes:r.numPlanes,numClipIntersection:r.numIntersection,dithering:v.dithering,shadowMapEnabled:n.shadowMap.enabled&&N.length>0,shadowMapType:n.shadowMap.type,toneMapping:oe,decodeVideoTexture:He&&v.map.isVideoTexture===!0&&tt.getTransfer(v.map.colorSpace)===yt,decodeVideoTextureEmissive:Gt&&v.emissiveMap.isVideoTexture===!0&&tt.getTransfer(v.emissiveMap.colorSpace)===yt,premultipliedAlpha:v.premultipliedAlpha,doubleSided:v.side===Mn,flipSided:v.side===rn,useDepthPacking:v.depthPacking>=0,depthPacking:v.depthPacking||0,index0AttributeName:v.index0AttributeName,extensionClipCullDistance:$e&&v.extensions.clipCullDistance===!0&&t.has("WEBGL_clip_cull_distance"),extensionMultiDraw:($e&&v.extensions.multiDraw===!0||Pt)&&t.has("WEBGL_multi_draw"),rendererExtensionParallelShaderCompile:t.has("KHR_parallel_shader_compile"),customProgramCacheKey:v.customProgramCacheKey()};return je.vertexUv1s=l.has(1),je.vertexUv2s=l.has(2),je.vertexUv3s=l.has(3),l.clear(),je}function _(v){let E=[];if(v.shaderID?E.push(v.shaderID):(E.push(v.customVertexShaderID),E.push(v.customFragmentShaderID)),v.defines!==void 0)for(let N in v.defines)E.push(N),E.push(v.defines[N]);return v.isRawShaderMaterial===!1&&(m(E,v),g(E,v),E.push(n.outputColorSpace)),E.push(v.customProgramCacheKey),E.join()}function m(v,E){v.push(E.precision),v.push(E.outputColorSpace),v.push(E.envMapMode),v.push(E.envMapPMREM),v.push(E.envMapMaxLod),v.push(E.envMapSize),v.push(E.mapUv),v.push(E.alphaMapUv),v.push(E.lightMapUv),v.push(E.aoMapUv),v.push(E.bumpMapUv),v.push(E.normalMapUv),v.push(E.displacementMapUv),v.push(E.emissiveMapUv),v.push(E.metalnessMapUv),v.push(E.roughnessMapUv),v.push(E.anisotropyMapUv),v.push(E.clearcoatMapUv),v.push(E.clearcoatNormalMapUv),v.push(E.clearcoatRoughnessMapUv),v.push(E.diffuseRoughnessMapUv),v.push(E.iridescenceMapUv),v.push(E.iridescenceThicknessMapUv),v.push(E.sheenColorMapUv),v.push(E.sheenRoughnessMapUv),v.push(E.specularMapUv),v.push(E.specularColorMapUv),v.push(E.specularIntensityMapUv),v.push(E.transmissionMapUv),v.push(E.thicknessMapUv),v.push(E.combine),v.push(E.fogExp2),v.push(E.sizeAttenuation),v.push(E.morphTargetsCount),v.push(E.numSunLights),v.push(E.numDirLights),v.push(E.numPointLights),v.push(E.numSpotLights),v.push(E.numSpotLightMaps),v.push(E.numHemiLights),v.push(E.numRectAreaLights),v.push(E.numSunLightShadows),v.push(E.numDirLightShadows),v.push(E.numPointLightShadows),v.push(E.numSpotLightShadows),v.push(E.numSpotLightShadowsWithMaps),v.push(E.numLightProbes),v.push(E.numLightProbeGrids),v.push(E.shadowMapType),v.push(E.toneMapping),v.push(E.numClippingPlanes),v.push(E.numClipIntersection),v.push(E.depthPacking)}function g(v,E){o.disableAll(),E.instancing&&o.enable(0),E.instancingColor&&o.enable(1),E.instancingMorph&&o.enable(2),E.matcap&&o.enable(3),E.envMap&&o.enable(4),E.normalMapObjectSpace&&o.enable(5),E.normalMapTangentSpace&&o.enable(6),E.clearcoat&&o.enable(7),E.iridescence&&o.enable(8),E.alphaTest&&o.enable(9),E.vertexColors&&o.enable(10),E.vertexAlphas&&o.enable(11),E.vertexUv1s&&o.enable(12),E.vertexUv2s&&o.enable(13),E.vertexUv3s&&o.enable(14),E.vertexTangents&&o.enable(15),E.anisotropy&&o.enable(16),E.alphaHash&&o.enable(17),E.batching&&o.enable(18),E.dispersion&&o.enable(19),E.retroreflection&&o.enable(24),E.diffuseRoughness&&o.enable(25),E.batchingColor&&o.enable(20),E.gradientMap&&o.enable(21),E.packedNormalMap&&o.enable(22),E.vertexNormals&&o.enable(23),v.push(o.mask),o.disableAll(),E.fog&&o.enable(0),E.useFog&&o.enable(1),E.flatShading&&o.enable(2),E.logarithmicDepthBuffer&&o.enable(3),E.reversedDepthBuffer&&o.enable(4),E.skinning&&o.enable(5),E.morphTargets&&o.enable(6),E.morphNormals&&o.enable(7),E.morphColors&&o.enable(8),E.premultipliedAlpha&&o.enable(9),E.shadowMapEnabled&&o.enable(10),E.doubleSided&&o.enable(11),E.flipSided&&o.enable(12),E.useDepthPacking&&o.enable(13),E.dithering&&o.enable(14),E.transmission&&o.enable(15),E.sheen&&o.enable(16),E.opaque&&o.enable(17),E.pointsUvs&&o.enable(18),E.decodeVideoTexture&&o.enable(19),E.decodeVideoTextureEmissive&&o.enable(20),E.alphaToCoverage&&o.enable(21),E.numLightProbeGrids>0&&o.enable(22),E.hasPositionAttribute&&o.enable(23),v.push(o.mask)}function x(v){let E=u[v.type],N;if(E){let L=ss[E];N=jh.clone(L.uniforms)}else N=v.uniforms;return N}function b(v,E){let N=h.get(E);return N!==void 0?++N.usedTimes:(N=new QT(n,E,v,s),c.push(N),h.set(E,N)),N}function M(v){if(--v.usedTimes===0){let E=c.indexOf(v);c[E]=c[c.length-1],c.pop(),h.delete(v.cacheKey),v.destroy()}}function A(v){a.remove(v)}function T(){a.dispose()}return{getParameters:p,getProgramCacheKey:_,getUniforms:x,acquireProgram:b,releaseProgram:M,releaseShaderCache:A,programs:c,dispose:T}}function i1(){let n=new WeakMap;function e(o){return n.has(o)}function t(o){let a=n.get(o);return a===void 0&&(a={},n.set(o,a)),a}function i(o){n.delete(o)}function s(o,a,l){n.get(o)[a]=l}function r(){n=new WeakMap}return{has:e,get:t,remove:i,update:s,dispose:r}}function s1(n,e){return n.groupOrder!==e.groupOrder?n.groupOrder-e.groupOrder:n.renderOrder!==e.renderOrder?n.renderOrder-e.renderOrder:n.material.id!==e.material.id?n.material.id-e.material.id:n.materialVariant!==e.materialVariant?n.materialVariant-e.materialVariant:n.z!==e.z?n.z-e.z:n.id-e.id}function t_(n,e){return n.groupOrder!==e.groupOrder?n.groupOrder-e.groupOrder:n.renderOrder!==e.renderOrder?n.renderOrder-e.renderOrder:n.z!==e.z?e.z-n.z:n.id-e.id}function n_(){let n=[],e=0,t=[],i=[],s=[];function r(){e=0,t.length=0,i.length=0,s.length=0}function o(u){let f=0;return u.isInstancedMesh&&(f+=2),u.isSkinnedMesh&&(f+=1),f}function a(u,f,p,_,m,g){let x=n[e];return x===void 0?(x={id:u.id,object:u,geometry:f,material:p,materialVariant:o(u),groupOrder:_,renderOrder:u.renderOrder,z:m,group:g},n[e]=x):(x.id=u.id,x.object=u,x.geometry=f,x.material=p,x.materialVariant=o(u),x.groupOrder=_,x.renderOrder=u.renderOrder,x.z=m,x.group=g),e++,x}function l(u,f,p,_,m,g,x){x.reversedDepth===!0&&(m=-m);let b=a(u,f,p,_,m,g);p.transmission>0?i.push(b):p.transparent===!0?s.push(b):t.push(b)}function c(u,f,p,_,m,g){let x=a(u,f,p,_,m,g);p.transmission>0?i.unshift(x):p.transparent===!0?s.unshift(x):t.unshift(x)}function h(u,f){t.length>1&&t.sort(u||s1),i.length>1&&i.sort(f||t_),s.length>1&&s.sort(f||t_)}function d(){for(let u=e,f=n.length;u<f;u++){let p=n[u];if(p.id===null)break;p.id=null,p.object=null,p.geometry=null,p.material=null,p.group=null}}return{opaque:t,transmissive:i,transparent:s,init:r,push:l,unshift:c,finish:d,sort:h}}function r1(){let n=new WeakMap;function e(i,s){let r=n.get(i),o;return r===void 0?(o=new n_,n.set(i,[o])):s>=r.length?(o=new n_,r.push(o)):o=r[s],o}function t(){n=new WeakMap}return{get:e,dispose:t}}function o1(){let n={};return{get:function(e){if(n[e.id]!==void 0)return n[e.id];let t;switch(e.type){case"SunLight":case"DirectionalLight":t={direction:new w,color:new _e};break;case"SpotLight":t={position:new w,direction:new w,color:new _e,distance:0,coneCos:0,penumbraCos:0,decay:0};break;case"PointLight":t={position:new w,color:new _e,distance:0,decay:0};break;case"HemisphereLight":t={direction:new w,skyColor:new _e,groundColor:new _e};break;case"RectAreaLight":t={color:new _e,position:new w,halfWidth:new w,halfHeight:new w};break}return n[e.id]=t,t}}}function a1(){let n={};return{get:function(e){if(n[e.id]!==void 0)return n[e.id];let t;switch(e.type){case"SunLight":case"DirectionalLight":t={shadowIntensity:1,shadowBias:0,shadowNormalBias:0,shadowRadius:1,shadowMapSize:new ye};break;case"SpotLight":t={shadowIntensity:1,shadowBias:0,shadowNormalBias:0,shadowRadius:1,shadowMapSize:new ye};break;case"PointLight":t={shadowIntensity:1,shadowBias:0,shadowNormalBias:0,shadowRadius:1,shadowMapSize:new ye,shadowCameraNear:1,shadowCameraFar:1e3};break}return n[e.id]=t,t}}}var l1=0;function c1(n,e){return(e.castShadow?2:0)-(n.castShadow?2:0)+(e.map?1:0)-(n.map?1:0)}function h1(n){let e=new o1,t=a1(),i={version:0,hash:{sunLength:-1,directionalLength:-1,pointLength:-1,spotLength:-1,rectAreaLength:-1,hemiLength:-1,numSunShadows:-1,numDirectionalShadows:-1,numPointShadows:-1,numSpotShadows:-1,numSpotMaps:-1,numLightProbes:-1},ambient:[0,0,0],probe:[],sun:[],sunShadow:[],sunShadowMap:[],sunShadowMatrix:[],sunShadowCascade:[],directional:[],directionalShadow:[],directionalShadowMap:[],directionalShadowMatrix:[],spot:[],spotLightMap:[],spotShadow:[],spotShadowMap:[],spotLightMatrix:[],rectArea:[],rectAreaLTC1:null,rectAreaLTC2:null,point:[],pointShadow:[],pointShadowMap:[],pointShadowMatrix:[],hemi:[],numSpotLightShadowsWithMaps:0,numLightProbes:0};for(let c=0;c<9;c++)i.probe.push(new w);let s=new w,r=new Re,o=new Re;function a(c){let h=0,d=0,u=0;for(let F=0;F<9;F++)i.probe[F].set(0,0,0);let f=0,p=0,_=0,m=0,g=0,x=0,b=0,M=0,A=0,T=0,v=0,E=0,N=0,L=0;c.sort(c1);for(let F=0,W=c.length;F<W;F++){let P=c[F],X=P.color,Y=P.intensity,z=P.distance,se=null;if(P.shadow&&P.shadow.map&&(P.shadow.map.texture.format===or?se=P.shadow.map.texture:se=P.shadow.map.depthTexture||P.shadow.map.texture),P.isAmbientLight)h+=X.r*Y,d+=X.g*Y,u+=X.b*Y;else if(P.isLightProbe){for(let G=0;G<9;G++)i.probe[G].addScaledVector(P.sh.coefficients[G],Y);L++}else if(P.isSunLight){let G=e.get(P);if(G.color.copy(P.color).multiplyScalar(P.intensity),P.castShadow){let K=P.shadow,ne=t.get(P);ne.shadowIntensity=K.intensity,ne.shadowBias=K.bias,ne.shadowNormalBias=K.normalBias,ne.shadowRadius=K.radius,ne.shadowMapSize.copy(K.mapSize).multiply(K.getFrameExtents()),i.sunShadow[p]=ne,i.sunShadowMap[p]=se;let be=K.getViewportCount();for(let Ve=0;Ve<be;Ve++)i.sunShadowMatrix[_+Ve]=K.getMatrix(Ve),i.sunShadowCascade[_+Ve]=K._cascadeData[Ve];_+=be,p++}i.sun[f]=G,f++}else if(P.isDirectionalLight){let G=e.get(P);if(G.color.copy(P.color).multiplyScalar(P.intensity),P.castShadow){let K=P.shadow,ne=t.get(P);ne.shadowIntensity=K.intensity,ne.shadowBias=K.bias,ne.shadowNormalBias=K.normalBias,ne.shadowRadius=K.radius,ne.shadowMapSize=K.mapSize,i.directionalShadow[m]=ne,i.directionalShadowMap[m]=se,i.directionalShadowMatrix[m]=P.shadow.matrix,A++}i.directional[m]=G,m++}else if(P.isSpotLight){let G=e.get(P);G.position.setFromMatrixPosition(P.matrixWorld),G.color.copy(X).multiplyScalar(Y),G.distance=z,G.coneCos=Math.cos(P.angle),G.penumbraCos=Math.cos(P.angle*(1-P.penumbra)),G.decay=P.decay,i.spot[x]=G;let K=P.shadow;if(P.map&&(i.spotLightMap[E]=P.map,E++,K.updateMatrices(P),P.castShadow&&N++),i.spotLightMatrix[x]=K.matrix,P.castShadow){let ne=t.get(P);ne.shadowIntensity=K.intensity,ne.shadowBias=K.bias,ne.shadowNormalBias=K.normalBias,ne.shadowRadius=K.radius,ne.shadowMapSize=K.mapSize,i.spotShadow[x]=ne,i.spotShadowMap[x]=se,v++}x++}else if(P.isRectAreaLight){let G=e.get(P);G.color.copy(X).multiplyScalar(Y),G.halfWidth.set(P.width*.5,0,0),G.halfHeight.set(0,P.height*.5,0),i.rectArea[b]=G,b++}else if(P.isPointLight){let G=e.get(P);if(G.color.copy(P.color).multiplyScalar(P.intensity),G.distance=P.distance,G.decay=P.decay,P.castShadow){let K=P.shadow,ne=t.get(P);ne.shadowIntensity=K.intensity,ne.shadowBias=K.bias,ne.shadowNormalBias=K.normalBias,ne.shadowRadius=K.radius,ne.shadowMapSize=K.mapSize,ne.shadowCameraNear=K.camera.near,ne.shadowCameraFar=K.camera.far,i.pointShadow[g]=ne,i.pointShadowMap[g]=se,i.pointShadowMatrix[g]=P.shadow.matrix,T++}i.point[g]=G,g++}else if(P.isHemisphereLight){let G=e.get(P);G.skyColor.copy(P.color).multiplyScalar(Y),G.groundColor.copy(P.groundColor).multiplyScalar(Y),i.hemi[M]=G,M++}}b>0&&(n.has("OES_texture_float_linear")===!0?(i.rectAreaLTC1=ge.LTC_FLOAT_1,i.rectAreaLTC2=ge.LTC_FLOAT_2):(i.rectAreaLTC1=ge.LTC_HALF_1,i.rectAreaLTC2=ge.LTC_HALF_2)),i.ambient[0]=h,i.ambient[1]=d,i.ambient[2]=u;let C=i.hash;(C.sunLength!==f||C.directionalLength!==m||C.pointLength!==g||C.spotLength!==x||C.rectAreaLength!==b||C.hemiLength!==M||C.numSunShadows!==p||C.numDirectionalShadows!==A||C.numPointShadows!==T||C.numSpotShadows!==v||C.numSpotMaps!==E||C.numLightProbes!==L)&&(i.sun.length=f,i.directional.length=m,i.spot.length=x,i.rectArea.length=b,i.point.length=g,i.hemi.length=M,i.sunShadow.length=p,i.sunShadowMap.length=p,i.sunShadowMatrix.length=_,i.sunShadowCascade.length=_,i.directionalShadow.length=A,i.directionalShadowMap.length=A,i.directionalShadowMatrix.length=A,i.pointShadow.length=T,i.pointShadowMap.length=T,i.pointShadowMatrix.length=T,i.spotShadow.length=v,i.spotShadowMap.length=v,i.spotLightMatrix.length=v+E-N,i.spotLightMap.length=E,i.numSpotLightShadowsWithMaps=N,i.numLightProbes=L,C.sunLength=f,C.directionalLength=m,C.pointLength=g,C.spotLength=x,C.rectAreaLength=b,C.hemiLength=M,C.numSunShadows=p,C.numDirectionalShadows=A,C.numPointShadows=T,C.numSpotShadows=v,C.numSpotMaps=E,C.numLightProbes=L,i.version=l1++)}function l(c,h){let d=0,u=0,f=0,p=0,_=0,m=0,g=h.matrixWorldInverse;for(let x=0,b=c.length;x<b;x++){let M=c[x];if(M.isSunLight){let A=i.sun[d];A.direction.setFromMatrixPosition(M.matrixWorld),A.direction.transformDirection(g),d++}else if(M.isDirectionalLight){let A=i.directional[u];A.direction.setFromMatrixPosition(M.matrixWorld),s.setFromMatrixPosition(M.target.matrixWorld),A.direction.sub(s),A.direction.transformDirection(g),u++}else if(M.isSpotLight){let A=i.spot[p];A.position.setFromMatrixPosition(M.matrixWorld),A.position.applyMatrix4(g),A.direction.setFromMatrixPosition(M.matrixWorld),s.setFromMatrixPosition(M.target.matrixWorld),A.direction.sub(s),A.direction.transformDirection(g),p++}else if(M.isRectAreaLight){let A=i.rectArea[_];A.position.setFromMatrixPosition(M.matrixWorld),A.position.applyMatrix4(g),o.identity(),r.copy(M.matrixWorld),r.premultiply(g),o.extractRotation(r),A.halfWidth.set(M.width*.5,0,0),A.halfHeight.set(0,M.height*.5,0),A.halfWidth.applyMatrix4(o),A.halfHeight.applyMatrix4(o),_++}else if(M.isPointLight){let A=i.point[f];A.position.setFromMatrixPosition(M.matrixWorld),A.position.applyMatrix4(g),f++}else if(M.isHemisphereLight){let A=i.hemi[m];A.direction.setFromMatrixPosition(M.matrixWorld),A.direction.transformDirection(g),m++}}}return{setup:a,setupView:l,state:i}}function i_(n){let e=new h1(n),t=[],i=[],s=[];function r(d){h.camera=d,t.length=0,i.length=0,s.length=0}function o(d){d.isLightProbeGrid?s.push(d):t.push(d)}function a(d){i.push(d)}function l(){e.setup(t),s.sort((d,u)=>d.priority-u.priority||d.id-u.id)}function c(d){e.setupView(t,d)}let h={lightsArray:t,shadowsArray:i,lightProbeGridArray:s,camera:null,lights:e,transmissionRenderTarget:{},textureUnits:0};return{init:r,state:h,setupLights:l,setupLightsView:c,pushLight:o,pushShadow:a}}function u1(n){let e=new WeakMap;function t(s,r=0){let o=e.get(s),a;return o===void 0?(a=new i_(n),e.set(s,[a])):r>=o.length?(a=new i_(n),o.push(a)):a=o[r],a}function i(){e=new WeakMap}return{get:t,dispose:i}}var d1=`void main() {
	gl_Position = vec4( position, 1.0 );
}`,f1=`uniform sampler2D shadow_pass;
uniform vec2 resolution;
uniform float radius;
void main() {
	const float samples = float( VSM_SAMPLES );
	float mean = 0.0;
	float squared_mean = 0.0;
	float uvStride = samples <= 1.0 ? 0.0 : 2.0 / ( samples - 1.0 );
	float uvStart = samples <= 1.0 ? 0.0 : - 1.0;
	for ( float i = 0.0; i < samples; i ++ ) {
		float uvOffset = uvStart + i * uvStride;
		#ifdef HORIZONTAL_PASS
			vec2 distribution = texture2D( shadow_pass, ( gl_FragCoord.xy + vec2( uvOffset, 0.0 ) * radius ) / resolution ).rg;
			mean += distribution.x;
			squared_mean += distribution.y * distribution.y + distribution.x * distribution.x;
		#else
			float depth = texture2D( shadow_pass, ( gl_FragCoord.xy + vec2( 0.0, uvOffset ) * radius ) / resolution ).r;
			mean += depth;
			squared_mean += depth * depth;
		#endif
	}
	mean = mean / samples;
	squared_mean = squared_mean / samples;
	float std_dev = sqrt( max( 0.0, squared_mean - mean * mean ) );
	gl_FragColor = vec4( mean, std_dev, 0.0, 1.0 );
}`,p1=[new w(1,0,0),new w(-1,0,0),new w(0,1,0),new w(0,-1,0),new w(0,0,1),new w(0,0,-1)],m1=[new w(0,-1,0),new w(0,-1,0),new w(0,0,1),new w(0,0,-1),new w(0,-1,0),new w(0,-1,0)],s_=new Re,Ml=new w,Of=new w;function g1(n,e,t){let i=new Qs,s=new ye,r=new ye,o=new Et,a=new $c,l=new Zc,c={},h=t.maxTextureSize,d={[Qi]:rn,[rn]:Qi,[Mn]:Mn},u=new gi({defines:{VSM_SAMPLES:8},uniforms:{shadow_pass:{value:null},resolution:{value:new ye},radius:{value:4}},vertexShader:d1,fragmentShader:f1}),f=u.clone();f.defines.HORIZONTAL_PASS=1;let p=new Ke;p.setAttribute("position",new qe(new Float32Array([-1,-1,.5,3,-1,.5,-1,3,.5]),3));let _=new Ze(p,u),m=this;this.enabled=!1,this.autoUpdate=!0,this.needsUpdate=!1,this.type=fl;let g=this.type;this.render=function(T,v,E){if(m.enabled===!1||m.autoUpdate===!1&&m.needsUpdate===!1||T.length===0)return;this.type===Z0&&(Oe("WebGLShadowMap: PCFSoftShadowMap has been removed. Using PCFShadowMap instead."),this.type=fl);let N=n.getRenderTarget(),L=n.getActiveCubeFace(),C=n.getActiveMipmapLevel(),F=n.state;F.setBlending(Ur),F.buffers.depth.getReversed()===!0?F.buffers.color.setClear(0,0,0,0):F.buffers.color.setClear(1,1,1,1),F.buffers.depth.setTest(!0),F.setScissorTest(!1);let W=g!==this.type;W&&v.traverse(function(P){P.material&&(Array.isArray(P.material)?P.material.forEach(X=>X.needsUpdate=!0):P.material.needsUpdate=!0)});for(let P=0,X=T.length;P<X;P++){let Y=T[P],z=Y.shadow;if(z===void 0){Oe("WebGLShadowMap:",Y,"has no shadow.");continue}if(z.autoUpdate===!1&&z.needsUpdate===!1)continue;s.copy(z.mapSize);let se=z.getFrameExtents();s.multiply(se),r.copy(z.mapSize),(s.x>h||s.y>h)&&(s.x>h&&(r.x=Math.floor(h/se.x),s.x=r.x*se.x,z.mapSize.x=r.x),s.y>h&&(r.y=Math.floor(h/se.y),s.y=r.y*se.y,z.mapSize.y=r.y));let G=n.state.buffers.depth.getReversed();if(z.camera._reversedDepth=G,z.map===null||W===!0){if(z.map!==null&&(z.map.depthTexture!==null&&(z.map.depthTexture.dispose(),z.map.depthTexture=null),z.map.dispose()),this.type===Bo){if(Y.isPointLight){Oe("WebGLShadowMap: VSM shadow maps are not supported for PointLights. Use PCF or BasicShadowMap instead.");continue}z.map=new ii(s.x,s.y,{format:or,type:Fi,minFilter:tn,magFilter:tn,generateMipmaps:!1}),z.map.texture.name=Y.name+".shadowMap",z.map.depthTexture=new Is(s.x,s.y,oi),z.map.depthTexture.name=Y.name+".shadowMapDepth",z.map.depthTexture.format=As,z.map.depthTexture.compareFunction=null,z.map.depthTexture.minFilter=Xt,z.map.depthTexture.magFilter=Xt}else Y.isPointLight?(z.map=new Sl(s.x),z.map.depthTexture=new $a(s.x,Oi)):(z.map=new ii(s.x,s.y),z.map.depthTexture=new Is(s.x,s.y,Oi)),z.map.depthTexture.name=Y.name+".shadowMap",z.map.depthTexture.format=As,this.type===fl?(z.map.depthTexture.compareFunction=G?_f:gf,z.map.depthTexture.minFilter=tn,z.map.depthTexture.magFilter=tn):(z.map.depthTexture.compareFunction=null,z.map.depthTexture.minFilter=Xt,z.map.depthTexture.magFilter=Xt);z.camera.updateProjectionMatrix()}z.map.isWebGLCubeRenderTarget!==!0&&(z.map.width!==s.x||z.map.height!==s.y)&&z.map.setSize(s.x,s.y);let K=z.map.isWebGLCubeRenderTarget?6:z.getViewportCount();Y.isPointLight!==!0&&z.updateMatrices(Y,E);let ne=(z.camera.layers.mask&4294967294)!==0?z.camera.layers:E.layers;for(let be=0;be<K;be++){let Ve=z.getCamera(be);if(Y.isPointLight){let J=z.camera,fe=z.matrix,Se=Y.distance||J.far;Se!==J.far&&(J.far=Se,J.updateProjectionMatrix()),Ml.setFromMatrixPosition(Y.matrixWorld),J.position.copy(Ml),Of.copy(J.position),Of.add(p1[be]),J.up.copy(m1[be]),J.lookAt(Of),J.updateMatrixWorld(),fe.makeTranslation(-Ml.x,-Ml.y,-Ml.z),s_.multiplyMatrices(J.projectionMatrix,J.matrixWorldInverse),z._frustum.setFromProjectionMatrix(s_,J.coordinateSystem,J.reversedDepth)}if(z.map.isWebGLCubeRenderTarget)n.setRenderTarget(z.map,be),n.clear();else{be===0&&(n.setRenderTarget(z.map),n.clear());let J=z.getViewport(be);o.set(r.x*J.x,r.y*J.y,r.x*J.z,r.y*J.w),F.viewport(o)}i=z.getFrustum(be),M(v,E,Ve,Y,ne,this.type)}z.isPointLightShadow!==!0&&this.type===Bo&&x(z,E),z.needsUpdate=!1}g=this.type,m.needsUpdate=!1,n.setRenderTarget(N,L,C)};function x(T,v){let E=e.update(_);u.defines.VSM_SAMPLES!==T.blurSamples&&(u.defines.VSM_SAMPLES=T.blurSamples,f.defines.VSM_SAMPLES=T.blurSamples,u.needsUpdate=!0,f.needsUpdate=!0),T.mapPass===null?T.mapPass=new ii(s.x,s.y,{format:or,type:Fi}):(T.mapPass.width!==T.map.width||T.mapPass.height!==T.map.height)&&T.mapPass.setSize(T.map.width,T.map.height),u.uniforms.shadow_pass.value=T.map.depthTexture,u.uniforms.resolution.value.set(T.map.width,T.map.height),u.uniforms.radius.value=T.radius,n.setRenderTarget(T.mapPass),n.clear(),n.renderBufferDirect(v,null,E,u,_,null),f.uniforms.shadow_pass.value=T.mapPass.texture,f.uniforms.resolution.value.set(T.map.width,T.map.height),f.uniforms.radius.value=T.radius,n.setRenderTarget(T.map),n.clear(),n.renderBufferDirect(v,null,E,f,_,null)}function b(T,v,E,N){let L=null,C=E.isPointLight===!0?T.customDistanceMaterial:T.customDepthMaterial;if(C!==void 0)L=C;else if(L=E.isPointLight===!0?l:a,n.localClippingEnabled&&v.clipShadows===!0&&Array.isArray(v.clippingPlanes)&&v.clippingPlanes.length!==0||v.displacementMap&&v.displacementScale!==0||v.alphaMap&&v.alphaTest>0||v.map&&v.alphaTest>0||v.alphaToCoverage===!0){let F=L.uuid,W=v.uuid,P=c[F];P===void 0&&(P={},c[F]=P);let X=P[W];X===void 0&&(X=L.clone(),P[W]=X,v.addEventListener("dispose",A)),L=X}if(L.visible=v.visible,L.wireframe=v.wireframe,N===Bo?L.side=v.shadowSide!==null?v.shadowSide:v.side:L.side=v.shadowSide!==null?v.shadowSide:d[v.side],L.alphaMap=v.alphaMap,L.alphaTest=v.alphaToCoverage===!0?.5:v.alphaTest,L.map=v.map,L.clipShadows=v.clipShadows,L.clippingPlanes=v.clippingPlanes,L.clipIntersection=v.clipIntersection,L.displacementMap=v.displacementMap,L.displacementScale=v.displacementScale,L.displacementBias=v.displacementBias,L.wireframeLinewidth=v.wireframeLinewidth,L.linewidth=v.linewidth,E.isPointLight===!0&&L.isMeshDistanceMaterial===!0){let F=n.properties.get(L);F.light=E}return L}function M(T,v,E,N,L,C){if(T.visible===!1)return;if(T.layers.test(L)&&(T.isMesh||T.isLine||T.isPoints)&&(T.castShadow||T.receiveShadow&&C===Bo)&&(!T.frustumCulled||T.intersectsFrustum(i))){T.modelViewMatrix.multiplyMatrices(E.matrixWorldInverse,T.matrixWorld);let P=e.update(T),X=T.material;if(Array.isArray(X)){let Y=P.groups;for(let z=0,se=Y.length;z<se;z++){let G=Y[z],K=X[G.materialIndex];if(K&&K.visible){let ne=b(T,K,N,C);T.onBeforeShadow(n,T,v,E,P,ne,G),n.renderBufferDirect(E,null,P,ne,T,G),T.onAfterShadow(n,T,v,E,P,ne,G)}}}else if(X.visible){let Y=b(T,X,N,C);T.onBeforeShadow(n,T,v,E,P,Y,null),n.renderBufferDirect(E,null,P,Y,T,null),T.onAfterShadow(n,T,v,E,P,Y,null)}}let W=T.children;for(let P=0,X=W.length;P<X;P++)M(W[P],v,E,N,L,C)}function A(T){T.target.removeEventListener("dispose",A);for(let E in c){let N=c[E],L=T.target.uuid;L in N&&(N[L].dispose(),delete N[L])}}}function _1(n,e){function t(){let I=!1,Q=new Et,j=null,ue=new Et(0,0,0,0);return{setMask:function(ae){j!==ae&&!I&&(n.colorMask(ae,ae,ae,ae),j=ae)},setLocked:function(ae){I=ae},setClear:function(ae,le,Ue,$e,oe){oe===!0&&(ae*=$e,le*=$e,Ue*=$e),Q.set(ae,le,Ue,$e),ue.equals(Q)===!1&&(n.clearColor(ae,le,Ue,$e),ue.copy(Q))},reset:function(){I=!1,j=null,ue.set(-1,0,0,0)}}}function i(){let I=!1,Q=!1,j=null,ue=null,ae=null;return{setReversed:function(le){if(Q!==le){let Ue=e.get("EXT_clip_control");le?Ue.clipControlEXT(Ue.LOWER_LEFT_EXT,Ue.ZERO_TO_ONE_EXT):Ue.clipControlEXT(Ue.LOWER_LEFT_EXT,Ue.NEGATIVE_ONE_TO_ONE_EXT),Q=le;let $e=ae;ae=null,this.setClear($e)}},getReversed:function(){return Q},setTest:function(le){le?ve(n.DEPTH_TEST):Ge(n.DEPTH_TEST)},setMask:function(le){j!==le&&!I&&(n.depthMask(le),j=le)},setFunc:function(le){if(Q&&(le=Ng[le]),ue!==le){switch(le){case Dc:n.depthFunc(n.NEVER);break;case Oc:n.depthFunc(n.ALWAYS);break;case Fc:n.depthFunc(n.LESS);break;case So:n.depthFunc(n.LEQUAL);break;case Bc:n.depthFunc(n.EQUAL);break;case kc:n.depthFunc(n.GEQUAL);break;case Hc:n.depthFunc(n.GREATER);break;case Vc:n.depthFunc(n.NOTEQUAL);break;default:n.depthFunc(n.LEQUAL)}ue=le}},setLocked:function(le){I=le},setClear:function(le){ae!==le&&(ae=le,Q&&(le=1-le),n.clearDepth(le))},reset:function(){I=!1,j=null,ue=null,ae=null,Q=!1}}}function s(){let I=!1,Q=null,j=null,ue=null,ae=null,le=null,Ue=null,$e=null,oe=null;return{setTest:function(Be){I||(Be?ve(n.STENCIL_TEST):Ge(n.STENCIL_TEST))},setMask:function(Be){Q!==Be&&!I&&(n.stencilMask(Be),Q=Be)},setFunc:function(Be,je,Me){(j!==Be||ue!==je||ae!==Me)&&(n.stencilFunc(Be,je,Me),j=Be,ue=je,ae=Me)},setOp:function(Be,je,Me){(le!==Be||Ue!==je||$e!==Me)&&(n.stencilOp(Be,je,Me),le=Be,Ue=je,$e=Me)},setLocked:function(Be){I=Be},setClear:function(Be){oe!==Be&&(n.clearStencil(Be),oe=Be)},reset:function(){I=!1,Q=null,j=null,ue=null,ae=null,le=null,Ue=null,$e=null,oe=null}}}let r=new t,o=new i,a=new s,l={},c=new WeakMap,h={},d={},u={},f=new WeakMap,p=[],_=null,m=!1,g=null,x=null,b=null,M=null,A=null,T=null,v=null,E=new _e(0,0,0),N=0,L=!1,C=null,F=null,W=null,P=null,X=null,Y=n.getParameter(n.MAX_COMBINED_TEXTURE_IMAGE_UNITS),z=!1,se=0,G=n.getParameter(n.VERSION);G.indexOf("WebGL")!==-1?(se=parseFloat(/^WebGL (\d)/.exec(G)[1]),z=se>=1):G.indexOf("OpenGL ES")!==-1&&(se=parseFloat(/^OpenGL ES (\d)/.exec(G)[1]),z=se>=2);let K=null,ne={},be=n.getParameter(n.SCISSOR_BOX),Ve=n.getParameter(n.VIEWPORT),J=new Et().fromArray(be),fe=new Et().fromArray(Ve);function Se(I,Q,j,ue){let ae=new Uint8Array(4),le=n.createTexture();n.bindTexture(I,le),n.texParameteri(I,n.TEXTURE_MIN_FILTER,n.NEAREST),n.texParameteri(I,n.TEXTURE_MAG_FILTER,n.NEAREST);for(let Ue=0;Ue<j;Ue++)I===n.TEXTURE_3D||I===n.TEXTURE_2D_ARRAY?n.texImage3D(Q,0,n.RGBA,1,1,ue,0,n.RGBA,n.UNSIGNED_BYTE,ae):n.texImage2D(Q+Ue,0,n.RGBA,1,1,0,n.RGBA,n.UNSIGNED_BYTE,ae);return le}let De={};De[n.TEXTURE_2D]=Se(n.TEXTURE_2D,n.TEXTURE_2D,1),De[n.TEXTURE_CUBE_MAP]=Se(n.TEXTURE_CUBE_MAP,n.TEXTURE_CUBE_MAP_POSITIVE_X,6),De[n.TEXTURE_2D_ARRAY]=Se(n.TEXTURE_2D_ARRAY,n.TEXTURE_2D_ARRAY,1,1),De[n.TEXTURE_3D]=Se(n.TEXTURE_3D,n.TEXTURE_3D,1,1),r.setClear(0,0,0,1),o.setClear(1),a.setClear(0),ve(n.DEPTH_TEST),o.setFunc(So),vn(!1),Rt(jd),ve(n.CULL_FACE),jt(Ur);function ve(I){h[I]!==!0&&(n.enable(I),h[I]=!0)}function Ge(I){h[I]!==!1&&(n.disable(I),h[I]=!1)}function Pt(I,Q){return u[I]!==Q?(n.bindFramebuffer(I,Q),u[I]=Q,I===n.DRAW_FRAMEBUFFER&&(u[n.FRAMEBUFFER]=Q),I===n.FRAMEBUFFER&&(u[n.DRAW_FRAMEBUFFER]=Q),!0):!1}function He(I,Q){let j=p,ue=!1;if(I){j=f.get(Q),j===void 0&&(j=[],f.set(Q,j));let ae=I.textures;if(j.length!==ae.length||j[0]!==n.COLOR_ATTACHMENT0){for(let le=0,Ue=ae.length;le<Ue;le++)j[le]=n.COLOR_ATTACHMENT0+le;j.length=ae.length,ue=!0}}else j[0]!==n.BACK&&(j[0]=n.BACK,ue=!0);ue&&n.drawBuffers(j)}function ct(I){return _!==I?(n.useProgram(I),_=I,!0):!1}let ht={[Dr]:n.FUNC_ADD,[J0]:n.FUNC_SUBTRACT,[Q0]:n.FUNC_REVERSE_SUBTRACT};ht[eg]=n.MIN,ht[tg]=n.MAX;let et={[ng]:n.ZERO,[ig]:n.ONE,[sg]:n.SRC_COLOR,[Kd]:n.SRC_ALPHA,[hg]:n.SRC_ALPHA_SATURATE,[lg]:n.DST_COLOR,[og]:n.DST_ALPHA,[rg]:n.ONE_MINUS_SRC_COLOR,[Jd]:n.ONE_MINUS_SRC_ALPHA,[cg]:n.ONE_MINUS_DST_COLOR,[ag]:n.ONE_MINUS_DST_ALPHA,[ug]:n.CONSTANT_COLOR,[dg]:n.ONE_MINUS_CONSTANT_COLOR,[fg]:n.CONSTANT_ALPHA,[pg]:n.ONE_MINUS_CONSTANT_ALPHA};function jt(I,Q,j,ue,ae,le,Ue,$e,oe,Be){if(I===Ur){m===!0&&(Ge(n.BLEND),m=!1);return}if(m===!1&&(ve(n.BLEND),m=!0),I!==K0){if(I!==g||Be!==L){if((x!==Dr||A!==Dr)&&(n.blendEquation(n.FUNC_ADD),x=Dr,A=Dr),Be)switch(I){case ko:n.blendFuncSeparate(n.ONE,n.ONE_MINUS_SRC_ALPHA,n.ONE,n.ONE_MINUS_SRC_ALPHA);break;case es:n.blendFunc(n.ONE,n.ONE);break;case $d:n.blendFuncSeparate(n.ZERO,n.ONE_MINUS_SRC_COLOR,n.ZERO,n.ONE);break;case Zd:n.blendFuncSeparate(n.DST_COLOR,n.ONE_MINUS_SRC_ALPHA,n.ZERO,n.ONE);break;default:We("WebGLState: Invalid blending: ",I);break}else switch(I){case ko:n.blendFuncSeparate(n.SRC_ALPHA,n.ONE_MINUS_SRC_ALPHA,n.ONE,n.ONE_MINUS_SRC_ALPHA);break;case es:n.blendFuncSeparate(n.SRC_ALPHA,n.ONE,n.ONE,n.ONE);break;case $d:We("WebGLState: SubtractiveBlending requires material.premultipliedAlpha = true");break;case Zd:We("WebGLState: MultiplyBlending requires material.premultipliedAlpha = true");break;default:We("WebGLState: Invalid blending: ",I);break}b=null,M=null,T=null,v=null,E.set(0,0,0),N=0,g=I,L=Be}return}ae=ae||Q,le=le||j,Ue=Ue||ue,(Q!==x||ae!==A)&&(n.blendEquationSeparate(ht[Q],ht[ae]),x=Q,A=ae),(j!==b||ue!==M||le!==T||Ue!==v)&&(n.blendFuncSeparate(et[j],et[ue],et[le],et[Ue]),b=j,M=ue,T=le,v=Ue),($e.equals(E)===!1||oe!==N)&&(n.blendColor($e.r,$e.g,$e.b,oe),E.copy($e),N=oe),g=I,L=!1}function Vt(I,Q){I.side===Mn?Ge(n.CULL_FACE):ve(n.CULL_FACE);let j=I.side===rn;Q&&(j=!j),vn(j),I.blending===ko&&I.transparent===!1?jt(Ur):jt(I.blending,I.blendEquation,I.blendSrc,I.blendDst,I.blendEquationAlpha,I.blendSrcAlpha,I.blendDstAlpha,I.blendColor,I.blendAlpha,I.premultipliedAlpha),o.setFunc(I.depthFunc),o.setTest(I.depthTest),o.setMask(I.depthWrite),r.setMask(I.colorWrite);let ue=I.stencilWrite;a.setTest(ue),ue&&(a.setMask(I.stencilWriteMask),a.setFunc(I.stencilFunc,I.stencilRef,I.stencilFuncMask),a.setOp(I.stencilFail,I.stencilZFail,I.stencilZPass)),Gt(I.polygonOffset,I.polygonOffsetFactor,I.polygonOffsetUnits),I.alphaToCoverage===!0?ve(n.SAMPLE_ALPHA_TO_COVERAGE):Ge(n.SAMPLE_ALPHA_TO_COVERAGE)}function vn(I){C!==I&&(I?n.frontFace(n.CW):n.frontFace(n.CCW),C=I)}function Rt(I){I!==j0?(ve(n.CULL_FACE),I!==F&&(I===jd?n.cullFace(n.BACK):I===$0?n.cullFace(n.FRONT):n.cullFace(n.FRONT_AND_BACK))):Ge(n.CULL_FACE),F=I}function Jn(I){I!==W&&(z&&n.lineWidth(I),W=I)}function Gt(I,Q,j){I?(ve(n.POLYGON_OFFSET_FILL),(P!==Q||X!==j)&&(P=Q,X=j,o.getReversed()&&(Q=-Q,j=-j),n.polygonOffset(Q,j))):Ge(n.POLYGON_OFFSET_FILL)}function Dn(I){I?ve(n.SCISSOR_TEST):Ge(n.SCISSOR_TEST)}function Qn(I){I===void 0&&(I=n.TEXTURE0+Y-1),K!==I&&(n.activeTexture(I),K=I)}function Yn(I,Q,j){j===void 0&&(K===null?j=n.TEXTURE0+Y-1:j=K);let ue=ne[j];ue===void 0&&(ue={type:void 0,texture:void 0},ne[j]=ue),(ue.type!==I||ue.texture!==Q)&&(K!==j&&(n.activeTexture(j),K=j),n.bindTexture(I,Q||De[I]),ue.type=I,ue.texture=Q)}function O(){let I=ne[K];I!==void 0&&I.type!==void 0&&(n.bindTexture(I.type,null),I.type=void 0,I.texture=void 0)}function On(){try{n.compressedTexImage2D(...arguments)}catch(I){We("WebGLState:",I)}}function Lt(){try{n.compressedTexImage3D(...arguments)}catch(I){We("WebGLState:",I)}}function Ct(){try{n.texSubImage2D(...arguments)}catch(I){We("WebGLState:",I)}}function xe(){try{n.texSubImage3D(...arguments)}catch(I){We("WebGLState:",I)}}function Wt(){try{n.compressedTexSubImage2D(...arguments)}catch(I){We("WebGLState:",I)}}function Ne(){try{n.compressedTexSubImage3D(...arguments)}catch(I){We("WebGLState:",I)}}function Xe(){try{n.texStorage2D(...arguments)}catch(I){We("WebGLState:",I)}}function R(){try{n.texStorage3D(...arguments)}catch(I){We("WebGLState:",I)}}function y(){try{n.texImage2D(...arguments)}catch(I){We("WebGLState:",I)}}function k(){try{n.texImage3D(...arguments)}catch(I){We("WebGLState:",I)}}function re(I){return d[I]!==void 0?d[I]:n.getParameter(I)}function te(I,Q){d[I]!==Q&&(n.pixelStorei(I,Q),d[I]=Q)}function ce(I){J.equals(I)===!1&&(n.scissor(I.x,I.y,I.z,I.w),J.copy(I))}function de(I){fe.equals(I)===!1&&(n.viewport(I.x,I.y,I.z,I.w),fe.copy(I))}function Z(I,Q){let j=c.get(Q);j===void 0&&(j=new WeakMap,c.set(Q,j));let ue=j.get(I);ue===void 0&&(ue=n.getUniformBlockIndex(Q,I.name),n.uniformBlockBinding(Q,ue,ue),j.set(I,ue))}function ee(I,Q,j){let ae=c.get(Q).get(I);l[ae]!==j&&(n.bindBufferBase(n.UNIFORM_BUFFER,ae,j),l[ae]=j)}function he(){n.disable(n.BLEND),n.disable(n.CULL_FACE),n.disable(n.DEPTH_TEST),n.disable(n.POLYGON_OFFSET_FILL),n.disable(n.SCISSOR_TEST),n.disable(n.STENCIL_TEST),n.disable(n.SAMPLE_ALPHA_TO_COVERAGE),n.blendEquation(n.FUNC_ADD),n.blendFunc(n.ONE,n.ZERO),n.blendFuncSeparate(n.ONE,n.ZERO,n.ONE,n.ZERO),n.blendColor(0,0,0,0),n.colorMask(!0,!0,!0,!0),n.clearColor(0,0,0,0),n.depthMask(!0),n.depthFunc(n.LESS),o.setReversed(!1),n.clearDepth(1),n.stencilMask(4294967295),n.stencilFunc(n.ALWAYS,0,4294967295),n.stencilOp(n.KEEP,n.KEEP,n.KEEP),n.clearStencil(0),n.cullFace(n.BACK),n.frontFace(n.CCW),n.polygonOffset(0,0),n.activeTexture(n.TEXTURE0),n.bindFramebuffer(n.FRAMEBUFFER,null),n.bindFramebuffer(n.DRAW_FRAMEBUFFER,null),n.bindFramebuffer(n.READ_FRAMEBUFFER,null),n.useProgram(null),n.lineWidth(1),n.scissor(0,0,n.canvas.width,n.canvas.height),n.viewport(0,0,n.canvas.width,n.canvas.height),n.pixelStorei(n.PACK_ALIGNMENT,4),n.pixelStorei(n.UNPACK_ALIGNMENT,4),n.pixelStorei(n.UNPACK_FLIP_Y_WEBGL,!1),n.pixelStorei(n.UNPACK_PREMULTIPLY_ALPHA_WEBGL,!1),n.pixelStorei(n.UNPACK_COLORSPACE_CONVERSION_WEBGL,n.BROWSER_DEFAULT_WEBGL),n.pixelStorei(n.PACK_ROW_LENGTH,0),n.pixelStorei(n.PACK_SKIP_PIXELS,0),n.pixelStorei(n.PACK_SKIP_ROWS,0),n.pixelStorei(n.UNPACK_ROW_LENGTH,0),n.pixelStorei(n.UNPACK_IMAGE_HEIGHT,0),n.pixelStorei(n.UNPACK_SKIP_PIXELS,0),n.pixelStorei(n.UNPACK_SKIP_ROWS,0),n.pixelStorei(n.UNPACK_SKIP_IMAGES,0),h={},d={},K=null,ne={},u={},l={},f=new WeakMap,p=[],_=null,m=!1,g=null,x=null,b=null,M=null,A=null,T=null,v=null,E=new _e(0,0,0),N=0,L=!1,C=null,F=null,W=null,P=null,X=null,J.set(0,0,n.canvas.width,n.canvas.height),fe.set(0,0,n.canvas.width,n.canvas.height),r.reset(),o.reset(),a.reset()}return{buffers:{color:r,depth:o,stencil:a},enable:ve,disable:Ge,bindFramebuffer:Pt,drawBuffers:He,useProgram:ct,setBlending:jt,setMaterial:Vt,setFlipSided:vn,setCullFace:Rt,setLineWidth:Jn,setPolygonOffset:Gt,setScissorTest:Dn,activeTexture:Qn,bindTexture:Yn,unbindTexture:O,compressedTexImage2D:On,compressedTexImage3D:Lt,texImage2D:y,texImage3D:k,pixelStorei:te,getParameter:re,updateUBOMapping:Z,uniformBlockBinding:ee,texStorage2D:Xe,texStorage3D:R,texSubImage2D:Ct,texSubImage3D:xe,compressedTexSubImage2D:Wt,compressedTexSubImage3D:Ne,scissor:ce,viewport:de,reset:he}}function v1(n,e,t,i,s,r,o){let a=e.has("WEBGL_multisampled_render_to_texture")?e.get("WEBGL_multisampled_render_to_texture"):null,l=typeof navigator>"u"?!1:/OculusBrowser/g.test(navigator.userAgent),c=new ye,h=new WeakMap,d=new Set,u,f=new WeakMap,p=new Set,_=new FinalizationRegistry(R=>p.delete(R)),m=!1;try{m=typeof OffscreenCanvas<"u"&&new OffscreenCanvas(1,1).getContext("2d")!==null}catch{}function g(R,y){return m?new OffscreenCanvas(R,y):wo("canvas")}function x(R,y,k){let re=1,te=Xe(R);if((te.width>k||te.height>k)&&(re=k/Math.max(te.width,te.height)),re<1)if(typeof HTMLImageElement<"u"&&R instanceof HTMLImageElement||typeof HTMLCanvasElement<"u"&&R instanceof HTMLCanvasElement||typeof ImageBitmap<"u"&&R instanceof ImageBitmap||typeof VideoFrame<"u"&&R instanceof VideoFrame){let ce=Math.floor(re*te.width),de=Math.floor(re*te.height);u===void 0&&(u=g(ce,de));let Z=y?g(ce,de):u;return Z.width=ce,Z.height=de,Z.getContext("2d").drawImage(R,0,0,ce,de),Oe("WebGLRenderer: Texture has been resized from ("+te.width+"x"+te.height+") to ("+ce+"x"+de+")."),Z}else return"data"in R&&Oe("WebGLRenderer: Image in DataTexture is too big ("+te.width+"x"+te.height+")."),R;return R}function b(R){return R.generateMipmaps}function M(R){n.generateMipmap(R)}function A(R){return R.isWebGLCubeRenderTarget?n.TEXTURE_CUBE_MAP:R.isWebGL3DRenderTarget?n.TEXTURE_3D:R.isWebGLArrayRenderTarget||R.isCompressedArrayTexture?n.TEXTURE_2D_ARRAY:n.TEXTURE_2D}function T(R,y,k,re,te,ce=!1){if(R!==null){if(n[R]!==void 0)return n[R];Oe("WebGLRenderer: Attempt to use non-existing WebGL internal format '"+R+"'")}let de;re&&(de=e.get("EXT_texture_norm16"),de||Oe("WebGLRenderer: Unable to use normalized textures without EXT_texture_norm16 extension"));let Z=y;if(y===n.RED&&(k===n.FLOAT&&(Z=n.R32F),k===n.HALF_FLOAT&&(Z=n.R16F),k===n.UNSIGNED_BYTE&&(Z=n.R8),k===n.UNSIGNED_SHORT&&de&&(Z=de.R16_EXT),k===n.SHORT&&de&&(Z=de.R16_SNORM_EXT)),y===n.RED_INTEGER&&(k===n.UNSIGNED_BYTE&&(Z=n.R8UI),k===n.UNSIGNED_SHORT&&(Z=n.R16UI),k===n.UNSIGNED_INT&&(Z=n.R32UI),k===n.BYTE&&(Z=n.R8I),k===n.SHORT&&(Z=n.R16I),k===n.INT&&(Z=n.R32I)),y===n.RG&&(k===n.FLOAT&&(Z=n.RG32F),k===n.HALF_FLOAT&&(Z=n.RG16F),k===n.UNSIGNED_BYTE&&(Z=n.RG8),k===n.UNSIGNED_SHORT&&de&&(Z=de.RG16_EXT),k===n.SHORT&&de&&(Z=de.RG16_SNORM_EXT)),y===n.RG_INTEGER&&(k===n.UNSIGNED_BYTE&&(Z=n.RG8UI),k===n.UNSIGNED_SHORT&&(Z=n.RG16UI),k===n.UNSIGNED_INT&&(Z=n.RG32UI),k===n.BYTE&&(Z=n.RG8I),k===n.SHORT&&(Z=n.RG16I),k===n.INT&&(Z=n.RG32I)),y===n.RGB_INTEGER&&(k===n.UNSIGNED_BYTE&&(Z=n.RGB8UI),k===n.UNSIGNED_SHORT&&(Z=n.RGB16UI),k===n.UNSIGNED_INT&&(Z=n.RGB32UI),k===n.BYTE&&(Z=n.RGB8I),k===n.SHORT&&(Z=n.RGB16I),k===n.INT&&(Z=n.RGB32I)),y===n.RGBA_INTEGER&&(k===n.UNSIGNED_BYTE&&(Z=n.RGBA8UI),k===n.UNSIGNED_SHORT&&(Z=n.RGBA16UI),k===n.UNSIGNED_INT&&(Z=n.RGBA32UI),k===n.BYTE&&(Z=n.RGBA8I),k===n.SHORT&&(Z=n.RGBA16I),k===n.INT&&(Z=n.RGBA32I)),y===n.RGB&&(k===n.UNSIGNED_SHORT&&de&&(Z=de.RGB16_EXT),k===n.SHORT&&de&&(Z=de.RGB16_SNORM_EXT),k===n.UNSIGNED_INT_5_9_9_9_REV&&(Z=n.RGB9_E5),k===n.UNSIGNED_INT_10F_11F_11F_REV&&(Z=n.R11F_G11F_B10F)),y===n.RGBA){let ee=ce?ka:tt.getTransfer(te);k===n.FLOAT&&(Z=n.RGBA32F),k===n.HALF_FLOAT&&(Z=n.RGBA16F),k===n.UNSIGNED_BYTE&&(Z=ee===yt?n.SRGB8_ALPHA8:n.RGBA8),k===n.UNSIGNED_SHORT&&de&&(Z=de.RGBA16_EXT),k===n.SHORT&&de&&(Z=de.RGBA16_SNORM_EXT),k===n.UNSIGNED_SHORT_4_4_4_4&&(Z=n.RGBA4),k===n.UNSIGNED_SHORT_5_5_5_1&&(Z=n.RGB5_A1)}return(Z===n.R16F||Z===n.R32F||Z===n.RG16F||Z===n.RG32F||Z===n.RGBA16F||Z===n.RGBA32F)&&e.get("EXT_color_buffer_float"),Z}function v(R,y){let k;return R?y===null||y===Oi||y===Br?k=n.DEPTH24_STENCIL8:y===oi?k=n.DEPTH32F_STENCIL8:y===zo&&(k=n.DEPTH24_STENCIL8,Oe("DepthTexture: 16 bit depth attachment is not supported with stencil. Using 24-bit attachment.")):y===null||y===Oi||y===Br?k=n.DEPTH_COMPONENT24:y===oi?k=n.DEPTH_COMPONENT32F:y===zo&&(k=n.DEPTH_COMPONENT16),k}function E(R,y){return b(R)===!0||R.isFramebufferTexture&&R.minFilter!==Xt&&R.minFilter!==tn?Math.log2(Math.max(y.width,y.height))+1:R.mipmaps.length>0?R.mipmaps.length:R.isCompressedTexture&&Array.isArray(R.image)?y.mipmaps.length:1}function N(R){let y=new WeakRef(R);i.get(R).__ref=y,p.add(y),_.register(R,y,y)}function L(R){let y=i.get(R).__ref;y!==void 0&&(p.delete(y),_.unregister(y))}function C(R){W(R.target)}function F(R){P(R.target)}function W(R){R.removeEventListener("dispose",C),L(R),Y(R),R.isVideoTexture&&h.delete(R),R.isHTMLTexture&&d.delete(R)}function P(R){R.removeEventListener("dispose",F),L(R),se(R)}function X(){for(let R of p){let y=R.deref();y!==void 0&&(y.isRenderTarget===!0?P(y):W(y))}p.clear(),d.clear()}function Y(R){let y=i.get(R);if(y.__webglInit===void 0)return;let k=R.source,re=f.get(k);if(re){let te=re[y.__cacheKey];te.usedTimes--,te.usedTimes===0&&z(R),Object.keys(re).length===0&&f.delete(k)}i.remove(R)}function z(R){let y=i.get(R);n.deleteTexture(y.__webglTexture);let k=R.source,re=f.get(k);delete re[y.__cacheKey],o.memory.textures--}function se(R){let y=i.get(R);y.__depthDisposeCallback&&y.__depthDisposeCallback();let k=R.depthTexture;if(k&&k.renderTarget===R&&W(k),R.isWebGLCubeRenderTarget)for(let te=0;te<6;te++){if(Array.isArray(y.__webglFramebuffer[te]))for(let ce=0;ce<y.__webglFramebuffer[te].length;ce++)n.deleteFramebuffer(y.__webglFramebuffer[te][ce]);else n.deleteFramebuffer(y.__webglFramebuffer[te]);y.__webglDepthbuffer&&n.deleteRenderbuffer(y.__webglDepthbuffer[te])}else{if(Array.isArray(y.__webglFramebuffer))for(let te=0;te<y.__webglFramebuffer.length;te++)n.deleteFramebuffer(y.__webglFramebuffer[te]);else n.deleteFramebuffer(y.__webglFramebuffer);if(y.__webglDepthbuffer&&n.deleteRenderbuffer(y.__webglDepthbuffer),y.__webglMultisampledFramebuffer&&n.deleteFramebuffer(y.__webglMultisampledFramebuffer),y.__webglColorRenderbuffer)for(let te=0;te<y.__webglColorRenderbuffer.length;te++)y.__webglColorRenderbuffer[te]&&n.deleteRenderbuffer(y.__webglColorRenderbuffer[te]);y.__webglDepthRenderbuffer&&n.deleteRenderbuffer(y.__webglDepthRenderbuffer)}let re=R.textures;for(let te=0,ce=re.length;te<ce;te++){let de=i.get(re[te]);de.__webglTexture&&(n.deleteTexture(de.__webglTexture),o.memory.textures--),i.remove(re[te])}i.remove(R)}let G=0;function K(){G=0}function ne(){return G}function be(R){G=R}function Ve(){let R=G;return R>=s.maxTextures&&Oe("WebGLTextures: Trying to use "+(R+1)+" texture units while this GPU supports only "+s.maxTextures),G+=1,R}function J(R){let y=[];return y.push(R.wrapS),y.push(R.wrapT),y.push(R.wrapR||0),y.push(R.magFilter),y.push(R.minFilter),y.push(R.anisotropy),y.push(R.internalFormat),y.push(R.format),y.push(R.type),y.push(R.generateMipmaps),y.push(R.mipmapsAutoUpdate),y.push(R.premultiplyAlpha),y.push(R.flipY),y.push(R.unpackAlignment),y.push(R.colorSpace),y.join()}function fe(R,y){let k=i.get(R);if(R.isVideoTexture&&Wt(R),R.isRenderTargetTexture===!1&&R.isExternalTexture!==!0&&R.version>0&&k.__version!==R.version){let re=R.image;if(re===null)Oe("WebGLRenderer: Texture marked for update but no image data found.");else if(re.complete===!1)Oe("WebGLRenderer: Texture marked for update but image is incomplete");else{Vt(k,R,y);return}}else R.isExternalTexture&&(k.__webglTexture=R.sourceTexture?R.sourceTexture:null);t.bindTexture(n.TEXTURE_2D,k.__webglTexture,n.TEXTURE0+y)}function Se(R,y){let k=i.get(R);if(R.isRenderTargetTexture===!1&&R.version>0&&k.__version!==R.version){Vt(k,R,y);return}else R.isExternalTexture&&(k.__webglTexture=R.sourceTexture?R.sourceTexture:null);t.bindTexture(n.TEXTURE_2D_ARRAY,k.__webglTexture,n.TEXTURE0+y)}function De(R,y){let k=i.get(R);if(R.isRenderTargetTexture===!1&&R.version>0&&k.__version!==R.version){Vt(k,R,y);return}t.bindTexture(n.TEXTURE_3D,k.__webglTexture,n.TEXTURE0+y)}function ve(R,y){let k=i.get(R);if(R.version>0&&k.__version!==R.version){vn(k,R,y);return}t.bindTexture(n.TEXTURE_CUBE_MAP,k.__webglTexture,n.TEXTURE0+y)}let Ge={[Ii]:n.REPEAT,[fi]:n.CLAMP_TO_EDGE,[bo]:n.MIRRORED_REPEAT},Pt={[Xt]:n.NEAREST,[lh]:n.NEAREST_MIPMAP_NEAREST,[Fr]:n.NEAREST_MIPMAP_LINEAR,[tn]:n.LINEAR,[Vo]:n.LINEAR_MIPMAP_NEAREST,[_i]:n.LINEAR_MIPMAP_LINEAR},He={[Tg]:n.NEVER,[vf]:n.ALWAYS,[wg]:n.LESS,[gf]:n.LEQUAL,[Ag]:n.EQUAL,[_f]:n.GEQUAL,[Rg]:n.GREATER,[Lg]:n.NOTEQUAL};function ct(R,y){if(y.type===oi&&e.has("OES_texture_float_linear")===!1&&(y.magFilter===tn||y.magFilter===Vo||y.magFilter===Fr||y.magFilter===_i||y.minFilter===tn||y.minFilter===Vo||y.minFilter===Fr||y.minFilter===_i)&&Oe("WebGLRenderer: Unable to use linear filtering with floating point textures. OES_texture_float_linear not supported on this device."),n.texParameteri(R,n.TEXTURE_WRAP_S,Ge[y.wrapS]),n.texParameteri(R,n.TEXTURE_WRAP_T,Ge[y.wrapT]),(R===n.TEXTURE_3D||R===n.TEXTURE_2D_ARRAY)&&n.texParameteri(R,n.TEXTURE_WRAP_R,Ge[y.wrapR]),n.texParameteri(R,n.TEXTURE_MAG_FILTER,Pt[y.magFilter]),n.texParameteri(R,n.TEXTURE_MIN_FILTER,Pt[y.minFilter]),y.compareFunction&&(n.texParameteri(R,n.TEXTURE_COMPARE_MODE,n.COMPARE_REF_TO_TEXTURE),n.texParameteri(R,n.TEXTURE_COMPARE_FUNC,He[y.compareFunction])),e.has("EXT_texture_filter_anisotropic")===!0){if(y.magFilter===Xt||y.minFilter!==Fr&&y.minFilter!==_i||y.type===oi&&e.has("OES_texture_float_linear")===!1)return;if(y.anisotropy>1||i.get(y).__currentAnisotropy){let k=e.get("EXT_texture_filter_anisotropic");n.texParameterf(R,k.TEXTURE_MAX_ANISOTROPY_EXT,Math.min(y.anisotropy,s.getMaxAnisotropy())),i.get(y).__currentAnisotropy=y.anisotropy}}}function ht(R,y){let k=!1;R.__webglInit===void 0&&(R.__webglInit=!0,y.addEventListener("dispose",C),N(y));let re=y.source,te=f.get(re);te===void 0&&(te={},f.set(re,te));let ce=J(y);if(ce!==R.__cacheKey){te[ce]===void 0&&(te[ce]={texture:n.createTexture(),usedTimes:0},o.memory.textures++,k=!0),te[ce].usedTimes++;let de=te[R.__cacheKey];de!==void 0&&(te[R.__cacheKey].usedTimes--,de.usedTimes===0&&z(y)),R.__cacheKey=ce,R.__webglTexture=te[ce].texture}return k}function et(R,y,k){return Math.floor(Math.floor(R/k)/y)}function jt(R,y,k,re){let ce=R.updateRanges;if(ce.length===0)t.texSubImage2D(n.TEXTURE_2D,0,0,0,y.width,y.height,k,re,y.data);else{ce.sort((I,Q)=>I.start-Q.start);let de=0;for(let I=1;I<ce.length;I++){let Q=ce[de],j=ce[I],ue=Q.start+Q.count,ae=et(j.start,y.width,4),le=et(Q.start,y.width,4);j.start<=ue+1&&ae===le&&et(j.start+j.count-1,y.width,4)===ae?Q.count=Math.max(Q.count,j.start+j.count-Q.start):(++de,ce[de]=j)}ce.length=de+1;let Z=t.getParameter(n.UNPACK_ROW_LENGTH),ee=t.getParameter(n.UNPACK_SKIP_PIXELS),he=t.getParameter(n.UNPACK_SKIP_ROWS);t.pixelStorei(n.UNPACK_ROW_LENGTH,y.width);for(let I=0,Q=ce.length;I<Q;I++){let j=ce[I],ue=Math.floor(j.start/4),ae=Math.ceil(j.count/4),le=ue%y.width,Ue=Math.floor(ue/y.width),$e=ae,oe=1;t.pixelStorei(n.UNPACK_SKIP_PIXELS,le),t.pixelStorei(n.UNPACK_SKIP_ROWS,Ue),t.texSubImage2D(n.TEXTURE_2D,0,le,Ue,$e,oe,k,re,y.data)}R.clearUpdateRanges(),t.pixelStorei(n.UNPACK_ROW_LENGTH,Z),t.pixelStorei(n.UNPACK_SKIP_PIXELS,ee),t.pixelStorei(n.UNPACK_SKIP_ROWS,he)}}function Vt(R,y,k){let re=n.TEXTURE_2D;(y.isDataArrayTexture||y.isCompressedArrayTexture)&&(re=n.TEXTURE_2D_ARRAY),y.isData3DTexture&&(re=n.TEXTURE_3D);let te=ht(R,y),ce=y.source;t.bindTexture(re,R.__webglTexture,n.TEXTURE0+k);let de=i.get(ce);if(ce.version!==de.__version||te===!0){if(t.activeTexture(n.TEXTURE0+k),(typeof ImageBitmap<"u"&&y.image instanceof ImageBitmap)===!1){let oe=tt.getPrimaries(tt.workingColorSpace),Be=y.colorSpace===Bs?null:tt.getPrimaries(y.colorSpace),je=y.colorSpace===Bs||oe===Be?n.NONE:n.BROWSER_DEFAULT_WEBGL;t.pixelStorei(n.UNPACK_FLIP_Y_WEBGL,y.flipY),t.pixelStorei(n.UNPACK_PREMULTIPLY_ALPHA_WEBGL,y.premultiplyAlpha),t.pixelStorei(n.UNPACK_COLORSPACE_CONVERSION_WEBGL,je)}t.pixelStorei(n.UNPACK_ALIGNMENT,y.unpackAlignment);let ee=x(y.image,!1,s.maxTextureSize);ee=Ne(y,ee);let he=r.convert(y.format,y.colorSpace),I=r.convert(y.type),Q=T(y.internalFormat,he,I,y.normalized,y.colorSpace,y.isVideoTexture);ct(re,y);let j,ue=y.mipmaps,ae=y.isVideoTexture!==!0,le=de.__version===void 0||te===!0,Ue=ce.dataReady,$e=E(y,ee);if(y.isDepthTexture)Q=v(y.format===Fs,y.type),le&&(ae?t.texStorage2D(n.TEXTURE_2D,1,Q,ee.width,ee.height):t.texImage2D(n.TEXTURE_2D,0,Q,ee.width,ee.height,0,he,I,null));else if(y.isDataTexture)if(ue.length>0){ae&&le&&t.texStorage2D(n.TEXTURE_2D,$e,Q,ue[0].width,ue[0].height);for(let oe=0,Be=ue.length;oe<Be;oe++)j=ue[oe],ae?Ue&&t.texSubImage2D(n.TEXTURE_2D,oe,0,0,j.width,j.height,he,I,j.data):t.texImage2D(n.TEXTURE_2D,oe,Q,j.width,j.height,0,he,I,j.data);y.generateMipmaps=!1}else ae?(le&&t.texStorage2D(n.TEXTURE_2D,$e,Q,ee.width,ee.height),Ue&&jt(y,ee,he,I)):t.texImage2D(n.TEXTURE_2D,0,Q,ee.width,ee.height,0,he,I,ee.data);else if(y.isCompressedTexture)if(y.isCompressedArrayTexture){ae&&le&&t.texStorage3D(n.TEXTURE_2D_ARRAY,$e,Q,ue[0].width,ue[0].height,ee.depth);for(let oe=0,Be=ue.length;oe<Be;oe++)if(j=ue[oe],y.format!==vi)if(he!==null)if(ae){if(Ue)if(y.layerUpdates.size>0){let je=Lf(j.width,j.height,y.format,y.type);for(let Me of y.layerUpdates){let pt=j.data.subarray(Me*je/j.data.BYTES_PER_ELEMENT,(Me+1)*je/j.data.BYTES_PER_ELEMENT);t.compressedTexSubImage3D(n.TEXTURE_2D_ARRAY,oe,0,0,Me,j.width,j.height,1,he,pt)}}else t.compressedTexSubImage3D(n.TEXTURE_2D_ARRAY,oe,0,0,0,j.width,j.height,ee.depth,he,j.data)}else t.compressedTexImage3D(n.TEXTURE_2D_ARRAY,oe,Q,j.width,j.height,ee.depth,0,j.data,0,0);else Oe("WebGLRenderer: Attempt to load unsupported compressed texture format in .uploadTexture()");else ae?Ue&&t.texSubImage3D(n.TEXTURE_2D_ARRAY,oe,0,0,0,j.width,j.height,ee.depth,he,I,j.data):t.texImage3D(n.TEXTURE_2D_ARRAY,oe,Q,j.width,j.height,ee.depth,0,he,I,j.data);y.layerUpdates.size>0&&y.clearLayerUpdates()}else{ae&&le&&t.texStorage2D(n.TEXTURE_2D,$e,Q,ue[0].width,ue[0].height);for(let oe=0,Be=ue.length;oe<Be;oe++)j=ue[oe],y.format!==vi?he!==null?ae?Ue&&t.compressedTexSubImage2D(n.TEXTURE_2D,oe,0,0,j.width,j.height,he,j.data):t.compressedTexImage2D(n.TEXTURE_2D,oe,Q,j.width,j.height,0,j.data):Oe("WebGLRenderer: Attempt to load unsupported compressed texture format in .uploadTexture()"):ae?Ue&&t.texSubImage2D(n.TEXTURE_2D,oe,0,0,j.width,j.height,he,I,j.data):t.texImage2D(n.TEXTURE_2D,oe,Q,j.width,j.height,0,he,I,j.data)}else if(y.isDataArrayTexture)if(ae){if(le&&t.texStorage3D(n.TEXTURE_2D_ARRAY,$e,Q,ee.width,ee.height,ee.depth),Ue)if(y.layerUpdates.size>0){let oe=Lf(ee.width,ee.height,y.format,y.type);for(let Be of y.layerUpdates){let je=ee.data.subarray(Be*oe/ee.data.BYTES_PER_ELEMENT,(Be+1)*oe/ee.data.BYTES_PER_ELEMENT);t.texSubImage3D(n.TEXTURE_2D_ARRAY,0,0,0,Be,ee.width,ee.height,1,he,I,je)}y.clearLayerUpdates()}else t.texSubImage3D(n.TEXTURE_2D_ARRAY,0,0,0,0,ee.width,ee.height,ee.depth,he,I,ee.data)}else t.texImage3D(n.TEXTURE_2D_ARRAY,0,Q,ee.width,ee.height,ee.depth,0,he,I,ee.data);else if(y.isData3DTexture)ae?(le&&t.texStorage3D(n.TEXTURE_3D,$e,Q,ee.width,ee.height,ee.depth),Ue&&t.texSubImage3D(n.TEXTURE_3D,0,0,0,0,ee.width,ee.height,ee.depth,he,I,ee.data)):t.texImage3D(n.TEXTURE_3D,0,Q,ee.width,ee.height,ee.depth,0,he,I,ee.data);else if(y.isFramebufferTexture){if(le)if(ae)t.texStorage2D(n.TEXTURE_2D,$e,Q,ee.width,ee.height);else{let oe=ee.width,Be=ee.height;for(let je=0;je<$e;je++)t.texImage2D(n.TEXTURE_2D,je,Q,oe,Be,0,he,I,null),oe>>=1,Be>>=1}}else if(y.isHTMLTexture){if("texElementImage2D"in n){let oe=n.canvas;if(oe.hasAttribute("layoutsubtree")||oe.setAttribute("layoutsubtree","true"),ee.parentNode!==oe){oe.appendChild(ee),d.add(y),oe.onpaint=Be=>{let je=Be.changedElements;for(let Me of d)je.includes(Me.image)&&(Me.needsUpdate=!0)},oe.requestPaint();return}if(n.texElementImage2D.length===3)n.texElementImage2D(n.TEXTURE_2D,n.RGBA8,ee);else{let je=n.RGBA,Me=n.RGBA,pt=n.UNSIGNED_BYTE;n.texElementImage2D(n.TEXTURE_2D,0,je,Me,pt,ee)}n.texParameteri(n.TEXTURE_2D,n.TEXTURE_MIN_FILTER,n.LINEAR),n.texParameteri(n.TEXTURE_2D,n.TEXTURE_WRAP_S,n.CLAMP_TO_EDGE),n.texParameteri(n.TEXTURE_2D,n.TEXTURE_WRAP_T,n.CLAMP_TO_EDGE)}}else if(ue.length>0){if(ae&&le){let oe=Xe(ue[0]);t.texStorage2D(n.TEXTURE_2D,$e,Q,oe.width,oe.height)}for(let oe=0,Be=ue.length;oe<Be;oe++)j=ue[oe],ae?Ue&&t.texSubImage2D(n.TEXTURE_2D,oe,0,0,he,I,j):t.texImage2D(n.TEXTURE_2D,oe,Q,he,I,j);y.generateMipmaps=!1}else if(ae){if(le){let oe=Xe(ee);t.texStorage2D(n.TEXTURE_2D,$e,Q,oe.width,oe.height)}Ue&&t.texSubImage2D(n.TEXTURE_2D,0,0,0,he,I,ee)}else t.texImage2D(n.TEXTURE_2D,0,Q,he,I,ee);b(y)&&y.mipmapsAutoUpdate===!0&&M(re),de.__version=ce.version,y.onUpdate&&y.onUpdate(y)}R.__version=y.version}function vn(R,y,k){if(y.image.length!==6)return;let re=ht(R,y),te=y.source;t.bindTexture(n.TEXTURE_CUBE_MAP,R.__webglTexture,n.TEXTURE0+k);let ce=i.get(te);if(te.version!==ce.__version||re===!0){t.activeTexture(n.TEXTURE0+k);let de=tt.getPrimaries(tt.workingColorSpace),Z=y.colorSpace===Bs?null:tt.getPrimaries(y.colorSpace),ee=y.colorSpace===Bs||de===Z?n.NONE:n.BROWSER_DEFAULT_WEBGL;t.pixelStorei(n.UNPACK_FLIP_Y_WEBGL,y.flipY),t.pixelStorei(n.UNPACK_PREMULTIPLY_ALPHA_WEBGL,y.premultiplyAlpha),t.pixelStorei(n.UNPACK_ALIGNMENT,y.unpackAlignment),t.pixelStorei(n.UNPACK_COLORSPACE_CONVERSION_WEBGL,ee);let he=y.isCompressedTexture||y.image[0].isCompressedTexture,I=y.image[0]&&y.image[0].isDataTexture,Q=[];for(let Me=0;Me<6;Me++)!he&&!I?Q[Me]=x(y.image[Me],!0,s.maxCubemapSize):Q[Me]=I?y.image[Me].image:y.image[Me],Q[Me]=Ne(y,Q[Me]);let j=Q[0],ue=r.convert(y.format,y.colorSpace),ae=r.convert(y.type),le=T(y.internalFormat,ue,ae,y.normalized,y.colorSpace),Ue=y.isVideoTexture!==!0,$e=ce.__version===void 0||re===!0,oe=te.dataReady,Be=E(y,j);ct(n.TEXTURE_CUBE_MAP,y);let je;if(y.isDepthTexture){if(le=v(y.format===Fs,y.type),$e)if(Ue)t.texStorage2D(n.TEXTURE_CUBE_MAP,1,le,j.width,j.height);else for(let Me=0;Me<6;Me++)t.texImage2D(n.TEXTURE_CUBE_MAP_POSITIVE_X+Me,0,le,j.width,j.height,0,ue,ae,null)}else if(he){Ue&&$e&&t.texStorage2D(n.TEXTURE_CUBE_MAP,Be,le,j.width,j.height);for(let Me=0;Me<6;Me++){je=Q[Me].mipmaps;for(let pt=0;pt<je.length;pt++){let $t=je[pt];y.format!==vi?ue!==null?Ue?oe&&t.compressedTexSubImage2D(n.TEXTURE_CUBE_MAP_POSITIVE_X+Me,pt,0,0,$t.width,$t.height,ue,$t.data):t.compressedTexImage2D(n.TEXTURE_CUBE_MAP_POSITIVE_X+Me,pt,le,$t.width,$t.height,0,$t.data):Oe("WebGLRenderer: Attempt to load unsupported compressed texture format in .setTextureCube()"):Ue?oe&&t.texSubImage2D(n.TEXTURE_CUBE_MAP_POSITIVE_X+Me,pt,0,0,$t.width,$t.height,ue,ae,$t.data):t.texImage2D(n.TEXTURE_CUBE_MAP_POSITIVE_X+Me,pt,le,$t.width,$t.height,0,ue,ae,$t.data)}}}else{if(je=y.mipmaps,Ue&&$e){je.length>0&&Be++;let Me=Xe(Q[0]);t.texStorage2D(n.TEXTURE_CUBE_MAP,Be,le,Me.width,Me.height)}for(let Me=0;Me<6;Me++)if(I){Ue?oe&&t.texSubImage2D(n.TEXTURE_CUBE_MAP_POSITIVE_X+Me,0,0,0,Q[Me].width,Q[Me].height,ue,ae,Q[Me].data):t.texImage2D(n.TEXTURE_CUBE_MAP_POSITIVE_X+Me,0,le,Q[Me].width,Q[Me].height,0,ue,ae,Q[Me].data);for(let pt=0;pt<je.length;pt++){let Xi=je[pt].image[Me].image;Ue?oe&&t.texSubImage2D(n.TEXTURE_CUBE_MAP_POSITIVE_X+Me,pt+1,0,0,Xi.width,Xi.height,ue,ae,Xi.data):t.texImage2D(n.TEXTURE_CUBE_MAP_POSITIVE_X+Me,pt+1,le,Xi.width,Xi.height,0,ue,ae,Xi.data)}}else{Ue?oe&&t.texSubImage2D(n.TEXTURE_CUBE_MAP_POSITIVE_X+Me,0,0,0,ue,ae,Q[Me]):t.texImage2D(n.TEXTURE_CUBE_MAP_POSITIVE_X+Me,0,le,ue,ae,Q[Me]);for(let pt=0;pt<je.length;pt++){let $t=je[pt];Ue?oe&&t.texSubImage2D(n.TEXTURE_CUBE_MAP_POSITIVE_X+Me,pt+1,0,0,ue,ae,$t.image[Me]):t.texImage2D(n.TEXTURE_CUBE_MAP_POSITIVE_X+Me,pt+1,le,ue,ae,$t.image[Me])}}}b(y)&&y.mipmapsAutoUpdate===!0&&M(n.TEXTURE_CUBE_MAP),ce.__version=te.version,y.onUpdate&&y.onUpdate(y)}R.__version=y.version}function Rt(R,y,k,re,te,ce){let de=r.convert(k.format,k.colorSpace),Z=r.convert(k.type),ee=T(k.internalFormat,de,Z,k.normalized,k.colorSpace),he=i.get(y),I=i.get(k);if(I.__renderTarget=y,!he.__hasExternalTextures){let Q=Math.max(1,y.width>>ce),j=Math.max(1,y.height>>ce);te===n.TEXTURE_3D||te===n.TEXTURE_2D_ARRAY?t.texImage3D(te,ce,ee,Q,j,y.depth,0,de,Z,null):t.texImage2D(te,ce,ee,Q,j,0,de,Z,null)}t.bindFramebuffer(n.FRAMEBUFFER,R),xe(y)?a.framebufferTexture2DMultisampleEXT(n.FRAMEBUFFER,re,te,I.__webglTexture,0,Ct(y)):(te===n.TEXTURE_2D||te>=n.TEXTURE_CUBE_MAP_POSITIVE_X&&te<=n.TEXTURE_CUBE_MAP_NEGATIVE_Z)&&n.framebufferTexture2D(n.FRAMEBUFFER,re,te,I.__webglTexture,ce),t.bindFramebuffer(n.FRAMEBUFFER,null)}function Jn(R,y,k){if(n.bindRenderbuffer(n.RENDERBUFFER,R),y.depthBuffer){let re=y.depthTexture,te=re&&re.isDepthTexture?re.type:null,ce=v(y.stencilBuffer,te),de=y.stencilBuffer?n.DEPTH_STENCIL_ATTACHMENT:n.DEPTH_ATTACHMENT;xe(y)?a.renderbufferStorageMultisampleEXT(n.RENDERBUFFER,Ct(y),ce,y.width,y.height):k?n.renderbufferStorageMultisample(n.RENDERBUFFER,Ct(y),ce,y.width,y.height):n.renderbufferStorage(n.RENDERBUFFER,ce,y.width,y.height),n.framebufferRenderbuffer(n.FRAMEBUFFER,de,n.RENDERBUFFER,R)}else{let re=y.textures;for(let te=0;te<re.length;te++){let ce=re[te],de=r.convert(ce.format,ce.colorSpace),Z=r.convert(ce.type),ee=T(ce.internalFormat,de,Z,ce.normalized,ce.colorSpace);xe(y)?a.renderbufferStorageMultisampleEXT(n.RENDERBUFFER,Ct(y),ee,y.width,y.height):k?n.renderbufferStorageMultisample(n.RENDERBUFFER,Ct(y),ee,y.width,y.height):n.renderbufferStorage(n.RENDERBUFFER,ee,y.width,y.height)}}n.bindRenderbuffer(n.RENDERBUFFER,null)}function Gt(R,y,k){let re=y.isWebGLCubeRenderTarget===!0;if(t.bindFramebuffer(n.FRAMEBUFFER,R),!(y.depthTexture&&y.depthTexture.isDepthTexture))throw new Error("THREE.WebGLTextures: renderTarget.depthTexture must be an instance of THREE.DepthTexture.");let te=i.get(y.depthTexture);te.__renderTarget=y;let ce=re?y.depthTexture.image[0]:y.depthTexture.image;(!te.__webglTexture||ce.width!==y.width||ce.height!==y.height)&&(ce.width=y.width,ce.height=y.height,y.depthTexture.needsUpdate=!0),re?ve(y.depthTexture,0):fe(y.depthTexture,0);let de=te.__webglTexture,Z=Ct(y),ee=re?n.TEXTURE_CUBE_MAP_POSITIVE_X+k:n.TEXTURE_2D,he=y.depthTexture.format===Fs?n.DEPTH_STENCIL_ATTACHMENT:n.DEPTH_ATTACHMENT;if(y.depthTexture.format===As)xe(y)?a.framebufferTexture2DMultisampleEXT(n.FRAMEBUFFER,he,ee,de,0,Z):n.framebufferTexture2D(n.FRAMEBUFFER,he,ee,de,0);else if(y.depthTexture.format===Fs)xe(y)?a.framebufferTexture2DMultisampleEXT(n.FRAMEBUFFER,he,ee,de,0,Z):n.framebufferTexture2D(n.FRAMEBUFFER,he,ee,de,0);else throw new Error("THREE.WebGLTextures: Unknown depthTexture format.")}function Dn(R){let y=i.get(R),k=R.isWebGLCubeRenderTarget===!0;if(y.__boundDepthTexture!==R.depthTexture){let re=R.depthTexture;if(y.__depthDisposeCallback&&y.__depthDisposeCallback(),re){let te=()=>{delete y.__boundDepthTexture,delete y.__depthDisposeCallback,re.removeEventListener("dispose",te)};re.addEventListener("dispose",te),y.__depthDisposeCallback=te}y.__boundDepthTexture=re}if(R.depthTexture&&!y.__autoAllocateDepthBuffer)if(k)for(let re=0;re<6;re++)Gt(y.__webglFramebuffer[re],R,re);else R.texture.mipmaps.length>0?Gt(y.__webglFramebuffer[0],R,0):Gt(y.__webglFramebuffer,R,0);else if(k){y.__webglDepthbuffer=[];for(let re=0;re<6;re++)if(t.bindFramebuffer(n.FRAMEBUFFER,y.__webglFramebuffer[re]),y.__webglDepthbuffer[re]===void 0)y.__webglDepthbuffer[re]=n.createRenderbuffer(),Jn(y.__webglDepthbuffer[re],R,!1);else{let te=R.stencilBuffer?n.DEPTH_STENCIL_ATTACHMENT:n.DEPTH_ATTACHMENT,ce=y.__webglDepthbuffer[re];n.bindRenderbuffer(n.RENDERBUFFER,ce),n.framebufferRenderbuffer(n.FRAMEBUFFER,te,n.RENDERBUFFER,ce)}}else if(R.texture.mipmaps.length>0?t.bindFramebuffer(n.FRAMEBUFFER,y.__webglFramebuffer[0]):t.bindFramebuffer(n.FRAMEBUFFER,y.__webglFramebuffer),y.__webglDepthbuffer===void 0)y.__webglDepthbuffer=n.createRenderbuffer(),Jn(y.__webglDepthbuffer,R,!1);else{let te=R.stencilBuffer?n.DEPTH_STENCIL_ATTACHMENT:n.DEPTH_ATTACHMENT,ce=y.__webglDepthbuffer;n.bindRenderbuffer(n.RENDERBUFFER,ce),n.framebufferRenderbuffer(n.FRAMEBUFFER,te,n.RENDERBUFFER,ce)}t.bindFramebuffer(n.FRAMEBUFFER,null)}function Qn(R,y,k){let re=i.get(R);y!==void 0&&Rt(re.__webglFramebuffer,R,R.texture,n.COLOR_ATTACHMENT0,n.TEXTURE_2D,0),k!==void 0&&Dn(R)}function Yn(R){let y=R.texture,k=i.get(R),re=i.get(y);R.addEventListener("dispose",F),N(R);let te=R.textures,ce=R.isWebGLCubeRenderTarget===!0,de=te.length>1;if(de||(re.__webglTexture===void 0&&(re.__webglTexture=n.createTexture()),re.__version=y.version,o.memory.textures++),ce){k.__webglFramebuffer=[];for(let Z=0;Z<6;Z++)if(y.mipmaps.length>0){k.__webglFramebuffer[Z]=[];for(let ee=0;ee<y.mipmaps.length;ee++)k.__webglFramebuffer[Z][ee]=n.createFramebuffer()}else k.__webglFramebuffer[Z]=n.createFramebuffer()}else{if(y.mipmaps.length>0){k.__webglFramebuffer=[];for(let Z=0;Z<y.mipmaps.length;Z++)k.__webglFramebuffer[Z]=n.createFramebuffer()}else k.__webglFramebuffer=n.createFramebuffer();if(de)for(let Z=0,ee=te.length;Z<ee;Z++){let he=i.get(te[Z]);he.__webglTexture===void 0&&(he.__webglTexture=n.createTexture(),o.memory.textures++)}if(R.samples>0&&xe(R)===!1){k.__webglMultisampledFramebuffer=n.createFramebuffer(),k.__webglColorRenderbuffer=[],t.bindFramebuffer(n.FRAMEBUFFER,k.__webglMultisampledFramebuffer);for(let Z=0;Z<te.length;Z++){let ee=te[Z];k.__webglColorRenderbuffer[Z]=n.createRenderbuffer(),n.bindRenderbuffer(n.RENDERBUFFER,k.__webglColorRenderbuffer[Z]);let he=r.convert(ee.format,ee.colorSpace),I=r.convert(ee.type),Q=T(ee.internalFormat,he,I,ee.normalized,ee.colorSpace,R.isXRRenderTarget===!0),j=Ct(R);n.renderbufferStorageMultisample(n.RENDERBUFFER,j,Q,R.width,R.height),n.framebufferRenderbuffer(n.FRAMEBUFFER,n.COLOR_ATTACHMENT0+Z,n.RENDERBUFFER,k.__webglColorRenderbuffer[Z])}n.bindRenderbuffer(n.RENDERBUFFER,null),R.depthBuffer&&(k.__webglDepthRenderbuffer=n.createRenderbuffer(),Jn(k.__webglDepthRenderbuffer,R,!0)),t.bindFramebuffer(n.FRAMEBUFFER,null)}}if(ce){t.bindTexture(n.TEXTURE_CUBE_MAP,re.__webglTexture),ct(n.TEXTURE_CUBE_MAP,y);for(let Z=0;Z<6;Z++)if(y.mipmaps.length>0)for(let ee=0;ee<y.mipmaps.length;ee++)Rt(k.__webglFramebuffer[Z][ee],R,y,n.COLOR_ATTACHMENT0,n.TEXTURE_CUBE_MAP_POSITIVE_X+Z,ee);else Rt(k.__webglFramebuffer[Z],R,y,n.COLOR_ATTACHMENT0,n.TEXTURE_CUBE_MAP_POSITIVE_X+Z,0);b(y)?M(n.TEXTURE_CUBE_MAP):y.mipmaps.length>0&&n.texParameteri(n.TEXTURE_CUBE_MAP,n.TEXTURE_MAX_LEVEL,y.mipmaps.length-1),t.unbindTexture()}else if(de){for(let Z=0,ee=te.length;Z<ee;Z++){let he=te[Z],I=i.get(he),Q=n.TEXTURE_2D;(R.isWebGL3DRenderTarget||R.isWebGLArrayRenderTarget)&&(Q=R.isWebGL3DRenderTarget?n.TEXTURE_3D:n.TEXTURE_2D_ARRAY),t.bindTexture(Q,I.__webglTexture),ct(Q,he),Rt(k.__webglFramebuffer,R,he,n.COLOR_ATTACHMENT0+Z,Q,0),b(he)&&M(Q)}t.unbindTexture()}else{let Z=n.TEXTURE_2D;if((R.isWebGL3DRenderTarget||R.isWebGLArrayRenderTarget)&&(Z=R.isWebGL3DRenderTarget?n.TEXTURE_3D:n.TEXTURE_2D_ARRAY),t.bindTexture(Z,re.__webglTexture),ct(Z,y),y.mipmaps.length>0)for(let ee=0;ee<y.mipmaps.length;ee++)Rt(k.__webglFramebuffer[ee],R,y,n.COLOR_ATTACHMENT0,Z,ee);else Rt(k.__webglFramebuffer,R,y,n.COLOR_ATTACHMENT0,Z,0);b(y)?M(Z):y.mipmaps.length>0&&n.texParameteri(Z,n.TEXTURE_MAX_LEVEL,y.mipmaps.length-1),t.unbindTexture()}R.depthBuffer&&Dn(R)}function O(R){let y=R.textures;for(let k=0,re=y.length;k<re;k++){let te=y[k];if(b(te)&&te.mipmapsAutoUpdate===!0){let ce=A(R),de=i.get(te).__webglTexture;t.bindTexture(ce,de),M(ce),t.unbindTexture()}}}let On=[];function Lt(R){if(R.samples>0){if(xe(R)===!1){let y=R.textures,k=R.width,re=R.height,te=n.COLOR_BUFFER_BIT,ce=R.stencilBuffer?n.DEPTH_STENCIL_ATTACHMENT:n.DEPTH_ATTACHMENT,de=i.get(R),Z=y.length>1;if(Z)for(let he=0;he<y.length;he++)t.bindFramebuffer(n.FRAMEBUFFER,de.__webglMultisampledFramebuffer),n.framebufferRenderbuffer(n.FRAMEBUFFER,n.COLOR_ATTACHMENT0+he,n.RENDERBUFFER,null),t.bindFramebuffer(n.FRAMEBUFFER,de.__webglFramebuffer),n.framebufferTexture2D(n.DRAW_FRAMEBUFFER,n.COLOR_ATTACHMENT0+he,n.TEXTURE_2D,null,0);t.bindFramebuffer(n.READ_FRAMEBUFFER,de.__webglMultisampledFramebuffer),R.texture.mipmaps.length>0?t.bindFramebuffer(n.DRAW_FRAMEBUFFER,de.__webglFramebuffer[0]):t.bindFramebuffer(n.DRAW_FRAMEBUFFER,de.__webglFramebuffer);for(let he=0;he<y.length;he++){if(R.resolveDepthBuffer&&(R.depthBuffer&&(te|=n.DEPTH_BUFFER_BIT),R.stencilBuffer&&R.resolveStencilBuffer&&(te|=n.STENCIL_BUFFER_BIT)),Z){n.framebufferRenderbuffer(n.READ_FRAMEBUFFER,n.COLOR_ATTACHMENT0,n.RENDERBUFFER,de.__webglColorRenderbuffer[he]);let I=i.get(y[he]).__webglTexture;n.framebufferTexture2D(n.DRAW_FRAMEBUFFER,n.COLOR_ATTACHMENT0,n.TEXTURE_2D,I,0)}n.blitFramebuffer(0,0,k,re,0,0,k,re,te,n.NEAREST),l===!0&&(On.length=0,On.push(n.COLOR_ATTACHMENT0+he),R.depthBuffer&&R.storeMultisampledDepthBuffer===!1&&On.push(ce),n.invalidateFramebuffer(n.READ_FRAMEBUFFER,On))}if(t.bindFramebuffer(n.READ_FRAMEBUFFER,null),t.bindFramebuffer(n.DRAW_FRAMEBUFFER,null),Z)for(let he=0;he<y.length;he++){t.bindFramebuffer(n.FRAMEBUFFER,de.__webglMultisampledFramebuffer),n.framebufferRenderbuffer(n.FRAMEBUFFER,n.COLOR_ATTACHMENT0+he,n.RENDERBUFFER,de.__webglColorRenderbuffer[he]);let I=i.get(y[he]).__webglTexture;t.bindFramebuffer(n.FRAMEBUFFER,de.__webglFramebuffer),n.framebufferTexture2D(n.DRAW_FRAMEBUFFER,n.COLOR_ATTACHMENT0+he,n.TEXTURE_2D,I,0)}t.bindFramebuffer(n.DRAW_FRAMEBUFFER,de.__webglMultisampledFramebuffer)}else if(R.depthBuffer&&R.storeMultisampledDepthBuffer===!1&&l){let y=R.stencilBuffer?n.DEPTH_STENCIL_ATTACHMENT:n.DEPTH_ATTACHMENT;n.invalidateFramebuffer(n.DRAW_FRAMEBUFFER,[y])}}}function Ct(R){return Math.min(s.maxSamples,R.samples)}function xe(R){let y=i.get(R);return R.samples>0&&e.has("WEBGL_multisampled_render_to_texture")===!0&&y.__useRenderToTexture!==!1}function Wt(R){let y=o.render.frame;h.get(R)!==y&&(h.set(R,y),R.update())}function Ne(R,y){let k=R.colorSpace,re=R.format,te=R.type;return R.isCompressedTexture===!0||R.isVideoTexture===!0||k!==kn&&k!==Bs&&(tt.getTransfer(k)===yt?(re!==vi||te!==Zn)&&Oe("WebGLTextures: sRGB encoded textures have to use RGBAFormat and UnsignedByteType."):We("WebGLTextures: Unsupported texture color space:",k)),y}function Xe(R){return typeof HTMLImageElement<"u"&&R instanceof HTMLImageElement?(c.width=R.naturalWidth||R.width,c.height=R.naturalHeight||R.height):typeof VideoFrame<"u"&&R instanceof VideoFrame?(c.width=R.displayWidth,c.height=R.displayHeight):(c.width=R.width,c.height=R.height),c}this.allocateTextureUnit=Ve,this.resetTextureUnits=K,this.getTextureUnits=ne,this.setTextureUnits=be,this.setTexture2D=fe,this.setTexture2DArray=Se,this.setTexture3D=De,this.setTextureCube=ve,this.rebindTextures=Qn,this.setupRenderTarget=Yn,this.updateRenderTargetMipmap=O,this.updateMultisampleRenderTarget=Lt,this.setupDepthRenderbuffer=Dn,this.setupFrameBufferTexture=Rt,this.useMultisampledRTT=xe,this.dispose=X}function x1(n,e){function t(i,s=Bs){let r,o=tt.getTransfer(s);if(i===Zn)return n.UNSIGNED_BYTE;if(i===hh)return n.UNSIGNED_SHORT_4_4_4_4;if(i===uh)return n.UNSIGNED_SHORT_5_5_5_1;if(i===uf)return n.UNSIGNED_INT_5_9_9_9_REV;if(i===df)return n.UNSIGNED_INT_10F_11F_11F_REV;if(i===cf)return n.BYTE;if(i===hf)return n.SHORT;if(i===zo)return n.UNSIGNED_SHORT;if(i===ch)return n.INT;if(i===Oi)return n.UNSIGNED_INT;if(i===oi)return n.FLOAT;if(i===Fi)return n.HALF_FLOAT;if(i===ff)return n.ALPHA;if(i===pf)return n.RGB;if(i===vi)return n.RGBA;if(i===As)return n.DEPTH_COMPONENT;if(i===Fs)return n.DEPTH_STENCIL;if(i===dh)return n.RED;if(i===fh)return n.RED_INTEGER;if(i===or)return n.RG;if(i===ph)return n.RG_INTEGER;if(i===mh)return n.RGBA_INTEGER;if(i===pl||i===ml||i===gl||i===_l)if(o===yt)if(r=e.get("WEBGL_compressed_texture_s3tc_srgb"),r!==null){if(i===pl)return r.COMPRESSED_SRGB_S3TC_DXT1_EXT;if(i===ml)return r.COMPRESSED_SRGB_ALPHA_S3TC_DXT1_EXT;if(i===gl)return r.COMPRESSED_SRGB_ALPHA_S3TC_DXT3_EXT;if(i===_l)return r.COMPRESSED_SRGB_ALPHA_S3TC_DXT5_EXT}else return null;else if(r=e.get("WEBGL_compressed_texture_s3tc"),r!==null){if(i===pl)return r.COMPRESSED_RGB_S3TC_DXT1_EXT;if(i===ml)return r.COMPRESSED_RGBA_S3TC_DXT1_EXT;if(i===gl)return r.COMPRESSED_RGBA_S3TC_DXT3_EXT;if(i===_l)return r.COMPRESSED_RGBA_S3TC_DXT5_EXT}else return null;if(i===gh||i===_h||i===vh||i===xh)if(r=e.get("WEBGL_compressed_texture_pvrtc"),r!==null){if(i===gh)return r.COMPRESSED_RGB_PVRTC_4BPPV1_IMG;if(i===_h)return r.COMPRESSED_RGB_PVRTC_2BPPV1_IMG;if(i===vh)return r.COMPRESSED_RGBA_PVRTC_4BPPV1_IMG;if(i===xh)return r.COMPRESSED_RGBA_PVRTC_2BPPV1_IMG}else return null;if(i===yh||i===Mh||i===Eh||i===Sh||i===bh||i===vl||i===Th)if(r=e.get("WEBGL_compressed_texture_etc"),r!==null){if(i===yh||i===Mh)return o===yt?r.COMPRESSED_SRGB8_ETC2:r.COMPRESSED_RGB8_ETC2;if(i===Eh)return o===yt?r.COMPRESSED_SRGB8_ALPHA8_ETC2_EAC:r.COMPRESSED_RGBA8_ETC2_EAC;if(i===Sh)return r.COMPRESSED_R11_EAC;if(i===bh)return r.COMPRESSED_SIGNED_R11_EAC;if(i===vl)return r.COMPRESSED_RG11_EAC;if(i===Th)return r.COMPRESSED_SIGNED_RG11_EAC}else return null;if(i===wh||i===Ah||i===Rh||i===Lh||i===Ch||i===Ih||i===Ph||i===Nh||i===Uh||i===Dh||i===Oh||i===Fh||i===Bh||i===kh)if(r=e.get("WEBGL_compressed_texture_astc"),r!==null){if(i===wh)return o===yt?r.COMPRESSED_SRGB8_ALPHA8_ASTC_4x4_KHR:r.COMPRESSED_RGBA_ASTC_4x4_KHR;if(i===Ah)return o===yt?r.COMPRESSED_SRGB8_ALPHA8_ASTC_5x4_KHR:r.COMPRESSED_RGBA_ASTC_5x4_KHR;if(i===Rh)return o===yt?r.COMPRESSED_SRGB8_ALPHA8_ASTC_5x5_KHR:r.COMPRESSED_RGBA_ASTC_5x5_KHR;if(i===Lh)return o===yt?r.COMPRESSED_SRGB8_ALPHA8_ASTC_6x5_KHR:r.COMPRESSED_RGBA_ASTC_6x5_KHR;if(i===Ch)return o===yt?r.COMPRESSED_SRGB8_ALPHA8_ASTC_6x6_KHR:r.COMPRESSED_RGBA_ASTC_6x6_KHR;if(i===Ih)return o===yt?r.COMPRESSED_SRGB8_ALPHA8_ASTC_8x5_KHR:r.COMPRESSED_RGBA_ASTC_8x5_KHR;if(i===Ph)return o===yt?r.COMPRESSED_SRGB8_ALPHA8_ASTC_8x6_KHR:r.COMPRESSED_RGBA_ASTC_8x6_KHR;if(i===Nh)return o===yt?r.COMPRESSED_SRGB8_ALPHA8_ASTC_8x8_KHR:r.COMPRESSED_RGBA_ASTC_8x8_KHR;if(i===Uh)return o===yt?r.COMPRESSED_SRGB8_ALPHA8_ASTC_10x5_KHR:r.COMPRESSED_RGBA_ASTC_10x5_KHR;if(i===Dh)return o===yt?r.COMPRESSED_SRGB8_ALPHA8_ASTC_10x6_KHR:r.COMPRESSED_RGBA_ASTC_10x6_KHR;if(i===Oh)return o===yt?r.COMPRESSED_SRGB8_ALPHA8_ASTC_10x8_KHR:r.COMPRESSED_RGBA_ASTC_10x8_KHR;if(i===Fh)return o===yt?r.COMPRESSED_SRGB8_ALPHA8_ASTC_10x10_KHR:r.COMPRESSED_RGBA_ASTC_10x10_KHR;if(i===Bh)return o===yt?r.COMPRESSED_SRGB8_ALPHA8_ASTC_12x10_KHR:r.COMPRESSED_RGBA_ASTC_12x10_KHR;if(i===kh)return o===yt?r.COMPRESSED_SRGB8_ALPHA8_ASTC_12x12_KHR:r.COMPRESSED_RGBA_ASTC_12x12_KHR}else return null;if(i===Hh||i===Vh||i===zh)if(r=e.get("EXT_texture_compression_bptc"),r!==null){if(i===Hh)return o===yt?r.COMPRESSED_SRGB_ALPHA_BPTC_UNORM_EXT:r.COMPRESSED_RGBA_BPTC_UNORM_EXT;if(i===Vh)return r.COMPRESSED_RGB_BPTC_SIGNED_FLOAT_EXT;if(i===zh)return r.COMPRESSED_RGB_BPTC_UNSIGNED_FLOAT_EXT}else return null;if(i===Gh||i===Wh||i===xl||i===Xh)if(r=e.get("EXT_texture_compression_rgtc"),r!==null){if(i===Gh)return r.COMPRESSED_RED_RGTC1_EXT;if(i===Wh)return r.COMPRESSED_SIGNED_RED_RGTC1_EXT;if(i===xl)return r.COMPRESSED_RED_GREEN_RGTC2_EXT;if(i===Xh)return r.COMPRESSED_SIGNED_RED_GREEN_RGTC2_EXT}else return null;return i===Br?n.UNSIGNED_INT_24_8:n[i]!==void 0?n[i]:null}return{convert:t}}var y1=`
void main() {

	gl_Position = vec4( position, 1.0 );

}`,M1=`
uniform sampler2DArray depthColor;
uniform float depthWidth;
uniform float depthHeight;

void main() {

	vec2 coord = vec2( gl_FragCoord.x / depthWidth, gl_FragCoord.y / depthHeight );

	if ( coord.x >= 1.0 ) {

		gl_FragDepth = texture( depthColor, vec3( coord.x - 1.0, coord.y, 1 ) ).r;

	} else {

		gl_FragDepth = texture( depthColor, vec3( coord.x, coord.y, 0 ) ).r;

	}

}`,Gf=class{constructor(){this.texture=null,this.mesh=null,this.depthNear=0,this.depthFar=0}init(e,t){if(this.texture===null){let i=new Za(e.texture);(e.depthNear!==t.depthNear||e.depthFar!==t.depthFar)&&(this.depthNear=e.depthNear,this.depthFar=e.depthFar),this.texture=i}}getMesh(e){if(this.texture!==null&&this.mesh===null){let t=e.cameras[0].viewport,i=new gi({vertexShader:y1,fragmentShader:M1,uniforms:{depthColor:{value:this.texture},depthWidth:{value:t.z},depthHeight:{value:t.w}}});this.mesh=new Ze(new Ni(20,20),i)}return this.mesh}reset(){this.texture=null,this.mesh=null}getDepthTexture(){return this.texture}},Wf=class extends mi{constructor(e,t){super();let i=this,s=null,r=1,o=null,a="local-floor",l=1,c=null,h=null,d=null,u=null,f=null,p=null,_=typeof XRWebGLBinding<"u",m=new Gf,g={},x=t.getContextAttributes(),b=null,M=null,A=[],T=[],v=new ye,E=null,N=null,L=new en;L.viewport=new Et;let C=new en;C.viewport=new Et;let F=[L,C],W=new nh,P=null,X=null;this.cameraAutoUpdate=!0,this.enabled=!1,this.isPresenting=!1,this.getController=function(J){let fe=A[J];return fe===void 0&&(fe=new Co,A[J]=fe),fe.getTargetRaySpace()},this.getControllerGrip=function(J){let fe=A[J];return fe===void 0&&(fe=new Co,A[J]=fe),fe.getGripSpace()},this.getHand=function(J){let fe=A[J];return fe===void 0&&(fe=new Co,A[J]=fe),fe.getHandSpace()};function Y(J){let fe=T.indexOf(J.inputSource);if(fe===-1)return;let Se=A[fe];Se!==void 0&&(Se.update(J.inputSource,J.frame,c||o),Se.dispatchEvent({type:J.type,data:J.inputSource}))}function z(){s.removeEventListener("select",Y),s.removeEventListener("selectstart",Y),s.removeEventListener("selectend",Y),s.removeEventListener("squeeze",Y),s.removeEventListener("squeezestart",Y),s.removeEventListener("squeezeend",Y),s.removeEventListener("end",z),s.removeEventListener("inputsourceschange",se);for(let J=0;J<A.length;J++){let fe=T[J];fe!==null&&(T[J]=null,A[J].disconnect(fe))}P=null,X=null,m.reset();for(let J in g)delete g[J];if(e.setRenderTarget(b),f=null,u=null,d=null,s=null,M=null,Ve.stop(),i.isPresenting=!1,e.setPixelRatio(E),e.setSize(v.width,v.height,!1),N!==null){let J=N.camera;J.fov=N.fov,J.zoom=N.zoom,J.updateProjectionMatrix(),N=null}i.dispatchEvent({type:"sessionend"})}this.setFramebufferScaleFactor=function(J){r=J,i.isPresenting===!0&&Oe("WebXRManager: Cannot change framebuffer scale while presenting.")},this.setReferenceSpaceType=function(J){a=J,i.isPresenting===!0&&Oe("WebXRManager: Cannot change reference space type while presenting.")},this.getReferenceSpace=function(){return c||o},this.setReferenceSpace=function(J){c=J},this.getBaseLayer=function(){return u!==null?u:f},this.getBinding=function(){return d===null&&_&&(d=new XRWebGLBinding(s,t)),d},this.getFrame=function(){return p},this.getSession=function(){return s},this.setSession=async function(J){if(s=J,s!==null){if(b=e.getRenderTarget(),s.addEventListener("select",Y),s.addEventListener("selectstart",Y),s.addEventListener("selectend",Y),s.addEventListener("squeeze",Y),s.addEventListener("squeezestart",Y),s.addEventListener("squeezeend",Y),s.addEventListener("end",z),s.addEventListener("inputsourceschange",se),x.xrCompatible!==!0&&await t.makeXRCompatible(),E=e.getPixelRatio(),e.getSize(v),_&&"createProjectionLayer"in XRWebGLBinding.prototype){let Se=null,De=null,ve=null;x.depth&&(ve=x.stencil?t.DEPTH24_STENCIL8:t.DEPTH_COMPONENT24,Se=x.stencil?Fs:As,De=x.stencil?Br:Oi);let Ge={colorFormat:t.RGBA8,depthFormat:ve,scaleFactor:r};d=this.getBinding(),u=d.createProjectionLayer(Ge),s.updateRenderState({layers:[u]}),e.setPixelRatio(1),e.setSize(u.textureWidth,u.textureHeight,!1),M=new ii(u.textureWidth,u.textureHeight,{format:vi,type:Zn,depthTexture:new Is(u.textureWidth,u.textureHeight,De,void 0,void 0,void 0,void 0,void 0,void 0,Se),stencilBuffer:x.stencil,colorSpace:e.outputColorSpace,samples:x.antialias?4:0,resolveDepthBuffer:u.ignoreDepthValues===!1,resolveStencilBuffer:u.ignoreDepthValues===!1,storeMultisampledDepthBuffer:u.ignoreDepthValues===!1,storeMultisampledStencilBuffer:u.ignoreDepthValues===!1})}else{let Se={antialias:x.antialias,alpha:!0,depth:x.depth,stencil:x.stencil,framebufferScaleFactor:r};f=new XRWebGLLayer(s,t,Se),s.updateRenderState({baseLayer:f}),e.setPixelRatio(1),e.setSize(f.framebufferWidth,f.framebufferHeight,!1),M=new ii(f.framebufferWidth,f.framebufferHeight,{format:vi,type:Zn,colorSpace:e.outputColorSpace,stencilBuffer:x.stencil,resolveDepthBuffer:f.ignoreDepthValues===!1,resolveStencilBuffer:f.ignoreDepthValues===!1,storeMultisampledDepthBuffer:f.ignoreDepthValues===!1,storeMultisampledStencilBuffer:f.ignoreDepthValues===!1})}M.isXRRenderTarget=!0,this.setFoveation(l),c=null,o=await s.requestReferenceSpace(a),Ve.setContext(s),Ve.start(),i.isPresenting=!0,i.dispatchEvent({type:"sessionstart"})}},this.getEnvironmentBlendMode=function(){if(s!==null)return s.environmentBlendMode},this.getDepthTexture=function(){return m.getDepthTexture()};function se(J){for(let fe=0;fe<J.removed.length;fe++){let Se=J.removed[fe],De=T.indexOf(Se);De>=0&&(T[De]=null,A[De].disconnect(Se))}for(let fe=0;fe<J.added.length;fe++){let Se=J.added[fe],De=T.indexOf(Se);if(De===-1){for(let Ge=0;Ge<A.length;Ge++)if(Ge>=T.length){T.push(Se),De=Ge;break}else if(T[Ge]===null){T[Ge]=Se,De=Ge;break}if(De===-1)break}let ve=A[De];ve&&ve.connect(Se)}}function G(J,fe){fe===null?J.matrixWorld.copy(J.matrix):J.matrixWorld.multiplyMatrices(fe.matrixWorld,J.matrix),J.matrixWorldInverse.copy(J.matrixWorld).invert()}this.updateCamera=function(J){if(s===null)return;let fe=J.near,Se=J.far;m.texture!==null&&(m.depthNear>0&&(fe=m.depthNear),m.depthFar>0&&(Se=m.depthFar)),W.near=C.near=L.near=fe,W.far=C.far=L.far=Se,(P!==W.near||X!==W.far)&&(s.updateRenderState({depthNear:W.near,depthFar:W.far}),P=W.near,X=W.far),W.layers.mask=J.layers.mask|6,L.layers.mask=W.layers.mask&-5,C.layers.mask=W.layers.mask&-3;let De=J.parent,ve=W.cameras;G(W,De);for(let Ge=0;Ge<ve.length;Ge++)G(ve[Ge],De);W.projectionMatrix.copy(L.projectionMatrix),W.projectionMatrixInverse.copy(L.projectionMatrixInverse),N===null&&J.isPerspectiveCamera&&(N={camera:J,fov:J.fov,zoom:J.zoom}),K(J,W,De)};function K(J,fe,Se){Se===null?J.matrix.copy(fe.matrixWorld):(J.matrix.copy(Se.matrixWorld),J.matrix.invert(),J.matrix.multiply(fe.matrixWorld)),J.matrix.decompose(J.position,J.quaternion,J.scale),J.updateMatrixWorld(!0),J.projectionMatrix.copy(fe.projectionMatrix),J.projectionMatrixInverse.copy(fe.projectionMatrixInverse),J.isPerspectiveCamera&&(J.fov=Rr*2*Math.atan(1/J.projectionMatrix.elements[5]),J.zoom=1)}this.getCamera=function(){return W},this.getFoveation=function(){if(!(u===null&&f===null))return l},this.setFoveation=function(J){l=J,u!==null&&(u.fixedFoveation=J),f!==null&&f.fixedFoveation!==void 0&&(f.fixedFoveation=J)},this.hasDepthSensing=function(){return m.texture!==null},this.getDepthSensingMesh=function(){return m.getMesh(W)},this.getCameraTexture=function(J){return g[J]};let ne=null;function be(J,fe){if(h=fe.getViewerPose(c||o),p=fe,h!==null){let Se=h.views;f!==null&&(e.setRenderTargetFramebuffer(M,f.framebuffer),e.setRenderTarget(M));let De=!1;Se.length!==W.cameras.length&&(W.cameras.length=0,De=!0);for(let He=0;He<Se.length;He++){let ct=Se[He],ht=null;if(f!==null)ht=f.getViewport(ct);else{let jt=d.getViewSubImage(u,ct);ht=jt.viewport,He===0&&(e.setRenderTargetTextures(M,jt.colorTexture,jt.depthStencilTexture),e.setRenderTarget(M))}let et=F[He];et===void 0&&(et=new en,et.layers.enable(He),et.viewport=new Et,F[He]=et),et.matrix.fromArray(ct.transform.matrix),et.matrix.decompose(et.position,et.quaternion,et.scale),et.projectionMatrix.fromArray(ct.projectionMatrix),et.projectionMatrixInverse.copy(et.projectionMatrix).invert(),et.viewport.set(ht.x,ht.y,ht.width,ht.height),He===0&&(W.matrix.copy(et.matrix),W.matrix.decompose(W.position,W.quaternion,W.scale)),De===!0&&W.cameras.push(et)}let ve=s.enabledFeatures;if(ve&&ve.includes("depth-sensing")&&s.depthUsage=="gpu-optimized"&&_){d=i.getBinding();let He=d.getDepthInformation(Se[0]);He&&He.isValid&&He.texture&&m.init(He,s.renderState)}if(ve&&ve.includes("camera-access")&&_){e.state.unbindTexture(),d=i.getBinding();for(let He=0;He<Se.length;He++){let ct=Se[He].camera;if(ct){let ht=g[ct];ht||(ht=new Za,g[ct]=ht);let et=d.getCameraImage(ct);ht.sourceTexture=et}}}}for(let Se=0;Se<A.length;Se++){let De=T[Se],ve=A[Se];De!==null&&ve!==void 0&&ve.update(De,fe,c||o)}ne&&ne(J,fe),fe.detectedPlanes&&i.dispatchEvent({type:"planesdetected",data:fe}),p=null}let Ve=new r_;Ve.setAnimationLoop(be),this.setAnimationLoop=function(J){ne=J},this.dispose=function(){}}},E1=new Re,m_=new Fe;m_.set(-1,0,0,0,1,0,0,0,1);function S1(n,e){function t(m,g){m.matrixAutoUpdate===!0&&m.updateMatrix(),g.value.copy(m.matrix)}function i(m,g){g.color.getRGB(m.fogColor.value,wf(n)),g.isFog?(m.fogNear.value=g.near,m.fogFar.value=g.far):g.isFogExp2&&(m.fogDensity.value=g.density)}function s(m,g,x,b,M){g.isNodeMaterial?g.uniformsNeedUpdate=!1:g.isMeshBasicMaterial?r(m,g):g.isMeshLambertMaterial?(r(m,g),g.envMap&&(m.envMapIntensity.value=g.envMapIntensity)):g.isMeshToonMaterial?(r(m,g),d(m,g)):g.isMeshPhongMaterial?(r(m,g),h(m,g),g.envMap&&(m.envMapIntensity.value=g.envMapIntensity)):g.isMeshStandardMaterial?(r(m,g),u(m,g),g.isMeshPhysicalMaterial&&f(m,g,M)):g.isMeshMatcapMaterial?(r(m,g),p(m,g)):g.isMeshDepthMaterial?r(m,g):g.isMeshDistanceMaterial?(r(m,g),_(m,g)):g.isMeshNormalMaterial?r(m,g):g.isLineBasicMaterial?(o(m,g),g.isLineDashedMaterial&&a(m,g)):g.isPointsMaterial?l(m,g,x,b):g.isSpriteMaterial?c(m,g):g.isShadowMaterial?(m.color.value.copy(g.color),m.opacity.value=g.opacity):g.isShaderMaterial&&(g.uniformsNeedUpdate=!1)}function r(m,g){m.opacity.value=g.opacity,g.color&&m.diffuse.value.copy(g.color),g.emissive&&m.emissive.value.copy(g.emissive).multiplyScalar(g.emissiveIntensity),g.map&&(m.map.value=g.map,t(g.map,m.mapTransform)),g.alphaMap&&(m.alphaMap.value=g.alphaMap,t(g.alphaMap,m.alphaMapTransform)),g.bumpMap&&(m.bumpMap.value=g.bumpMap,t(g.bumpMap,m.bumpMapTransform),m.bumpScale.value=g.bumpScale,g.side===rn&&(m.bumpScale.value*=-1)),g.normalMap&&(m.normalMap.value=g.normalMap,t(g.normalMap,m.normalMapTransform),m.normalScale.value.copy(g.normalScale),g.side===rn&&m.normalScale.value.negate()),g.displacementMap&&(m.displacementMap.value=g.displacementMap,t(g.displacementMap,m.displacementMapTransform),m.displacementScale.value=g.displacementScale,m.displacementBias.value=g.displacementBias),g.emissiveMap&&(m.emissiveMap.value=g.emissiveMap,t(g.emissiveMap,m.emissiveMapTransform)),g.specularMap&&(m.specularMap.value=g.specularMap,t(g.specularMap,m.specularMapTransform)),g.alphaTest>0&&(m.alphaTest.value=g.alphaTest);let x=e.get(g),b=x.envMap,M=x.envMapRotation;b&&(m.envMap.value=b,m.envMapRotation.value.setFromMatrix4(E1.makeRotationFromEuler(M)).transpose(),b.isCubeTexture&&b.isRenderTargetTexture===!1&&m.envMapRotation.value.premultiply(m_),m.reflectivity.value=g.reflectivity,m.ior.value=g.ior,m.refractionRatio.value=g.refractionRatio),g.lightMap&&(m.lightMap.value=g.lightMap,m.lightMapIntensity.value=g.lightMapIntensity,t(g.lightMap,m.lightMapTransform)),g.aoMap&&(m.aoMap.value=g.aoMap,m.aoMapIntensity.value=g.aoMapIntensity,t(g.aoMap,m.aoMapTransform))}function o(m,g){m.diffuse.value.copy(g.color),m.opacity.value=g.opacity,g.map&&(m.map.value=g.map,t(g.map,m.mapTransform))}function a(m,g){m.dashSize.value=g.dashSize,m.totalSize.value=g.dashSize+g.gapSize,m.scale.value=g.scale}function l(m,g,x,b){m.diffuse.value.copy(g.color),m.opacity.value=g.opacity,m.size.value=g.size*x,m.scale.value=b*.5,g.map&&(m.map.value=g.map,t(g.map,m.uvTransform)),g.alphaMap&&(m.alphaMap.value=g.alphaMap,t(g.alphaMap,m.alphaMapTransform)),g.alphaTest>0&&(m.alphaTest.value=g.alphaTest)}function c(m,g){m.diffuse.value.copy(g.color),m.opacity.value=g.opacity,m.rotation.value=g.rotation,g.map&&(m.map.value=g.map,t(g.map,m.mapTransform)),g.alphaMap&&(m.alphaMap.value=g.alphaMap,t(g.alphaMap,m.alphaMapTransform)),g.alphaTest>0&&(m.alphaTest.value=g.alphaTest)}function h(m,g){m.specular.value.copy(g.specular),m.shininess.value=Math.max(g.shininess,1e-4)}function d(m,g){g.gradientMap&&(m.gradientMap.value=g.gradientMap)}function u(m,g){m.metalness.value=g.metalness,g.metalnessMap&&(m.metalnessMap.value=g.metalnessMap,t(g.metalnessMap,m.metalnessMapTransform)),m.roughness.value=g.roughness,g.roughnessMap&&(m.roughnessMap.value=g.roughnessMap,t(g.roughnessMap,m.roughnessMapTransform)),g.envMap&&(m.envMapIntensity.value=g.envMapIntensity)}function f(m,g,x){m.ior.value=g.ior,g.diffuseRoughness>0&&(m.diffuseRoughness.value=g.diffuseRoughness,g.diffuseRoughnessMap&&(m.diffuseRoughnessMap.value=g.diffuseRoughnessMap,t(g.diffuseRoughnessMap,m.diffuseRoughnessMapTransform))),g.sheen>0&&(m.sheenColor.value.copy(g.sheenColor).multiplyScalar(g.sheen),m.sheenRoughness.value=g.sheenRoughness,g.sheenColorMap&&(m.sheenColorMap.value=g.sheenColorMap,t(g.sheenColorMap,m.sheenColorMapTransform)),g.sheenRoughnessMap&&(m.sheenRoughnessMap.value=g.sheenRoughnessMap,t(g.sheenRoughnessMap,m.sheenRoughnessMapTransform))),g.clearcoat>0&&(m.clearcoat.value=g.clearcoat,m.clearcoatRoughness.value=g.clearcoatRoughness,g.clearcoatMap&&(m.clearcoatMap.value=g.clearcoatMap,t(g.clearcoatMap,m.clearcoatMapTransform)),g.clearcoatRoughnessMap&&(m.clearcoatRoughnessMap.value=g.clearcoatRoughnessMap,t(g.clearcoatRoughnessMap,m.clearcoatRoughnessMapTransform)),g.clearcoatNormalMap&&(m.clearcoatNormalMap.value=g.clearcoatNormalMap,t(g.clearcoatNormalMap,m.clearcoatNormalMapTransform),m.clearcoatNormalScale.value.copy(g.clearcoatNormalScale),g.side===rn&&m.clearcoatNormalScale.value.negate())),g.dispersion>0&&(m.dispersion.value=g.dispersion),g.retroreflectivity>0&&(m.retroreflectivity.value=g.retroreflectivity),g.iridescence>0&&(m.iridescence.value=g.iridescence,m.iridescenceIOR.value=g.iridescenceIOR,m.iridescenceThicknessMinimum.value=g.iridescenceThicknessMinimum,m.iridescenceThicknessMaximum.value=g.iridescenceThicknessMaximum,g.iridescenceMap&&(m.iridescenceMap.value=g.iridescenceMap,t(g.iridescenceMap,m.iridescenceMapTransform)),g.iridescenceThicknessMap&&(m.iridescenceThicknessMap.value=g.iridescenceThicknessMap,t(g.iridescenceThicknessMap,m.iridescenceThicknessMapTransform))),g.transmission>0&&(m.transmission.value=g.transmission,m.transmissionSamplerMap.value=x.texture,m.transmissionSamplerSize.value.set(x.width,x.height),g.transmissionMap&&(m.transmissionMap.value=g.transmissionMap,t(g.transmissionMap,m.transmissionMapTransform)),m.thickness.value=g.thickness,g.thicknessMap&&(m.thicknessMap.value=g.thicknessMap,t(g.thicknessMap,m.thicknessMapTransform)),m.attenuationDistance.value=g.attenuationDistance,m.attenuationColor.value.copy(g.attenuationColor)),g.anisotropy>0&&(m.anisotropyVector.value.set(g.anisotropy*Math.cos(g.anisotropyRotation),g.anisotropy*Math.sin(g.anisotropyRotation)),g.anisotropyMap&&(m.anisotropyMap.value=g.anisotropyMap,t(g.anisotropyMap,m.anisotropyMapTransform))),m.specularIntensity.value=g.specularIntensity,m.specularColor.value.copy(g.specularColor),g.specularColorMap&&(m.specularColorMap.value=g.specularColorMap,t(g.specularColorMap,m.specularColorMapTransform)),g.specularIntensityMap&&(m.specularIntensityMap.value=g.specularIntensityMap,t(g.specularIntensityMap,m.specularIntensityMapTransform))}function p(m,g){g.matcap&&(m.matcap.value=g.matcap)}function _(m,g){let x=e.get(g).light;m.referencePosition.value.setFromMatrixPosition(x.matrixWorld),m.nearDistance.value=x.shadow.camera.near,m.farDistance.value=x.shadow.camera.far}return{refreshFogUniforms:i,refreshMaterialUniforms:s}}function b1(n,e,t,i){let s={},r={};function o(x,b){let M=b.program;i.uniformBlockBinding(x,M,s[x.id])}function a(x,b){let M=s[x.id];M===void 0&&(p(x),M=l(x),s[x.id]=M,x.addEventListener("dispose",m));let A=b.program;i.updateUBOMapping(x,A);let T=e.render.frame;r[x.id]!==T&&(c(x),r[x.id]=T)}function l(x){let b=n.createBuffer(),M=x.__size,A=x.usage;return n.bindBuffer(n.UNIFORM_BUFFER,b),n.bufferData(n.UNIFORM_BUFFER,M,A),n.bindBuffer(n.UNIFORM_BUFFER,null),b}function c(x){let b=s[x.id],M=x.uniforms,A=x.__cache;n.bindBuffer(n.UNIFORM_BUFFER,b);for(let T=0,v=M.length;T<v;T++){let E=M[T];if(Array.isArray(E))for(let N=0,L=E.length;N<L;N++)h(E[N],T,N,A);else h(E,T,0,A)}n.bindBuffer(n.UNIFORM_BUFFER,null)}function h(x,b,M,A){if(u(x,b,M,A)===!0){let T=x.__offset,v=x.value;if(Array.isArray(v)){let E=0;for(let N=0;N<v.length;N++){let L=v[N],C=_(L,!0);d(L,x.__data,E),E+=C.storage/Float32Array.BYTES_PER_ELEMENT}}else d(v,x.__data,0);n.bufferSubData(n.UNIFORM_BUFFER,T,x.__data)}}function d(x,b,M){typeof x=="number"||typeof x=="boolean"?b[M]=x:x.isMatrix3?(b[M]=x.elements[0],b[M+1]=x.elements[1],b[M+2]=x.elements[2],b[M+3]=0,b[M+4]=x.elements[3],b[M+5]=x.elements[4],b[M+6]=x.elements[5],b[M+7]=0,b[M+8]=x.elements[6],b[M+9]=x.elements[7],b[M+10]=x.elements[8],b[M+11]=0):ArrayBuffer.isView(x)?b.set(x.subarray(0,b.length-M),M):x.toArray(b,M)}function u(x,b,M,A){let T=x.value,v=b+"_"+M;if(Array.isArray(T)){A[v]===void 0&&(A[v]=[]);let E=A[v],N=!1;for(let L=0;L<T.length;L++)f(T[L],E,L)===!0&&(N=!0);return N}return f(T,A,v)}function f(x,b,M){if(b[M]===void 0)return typeof x=="number"||typeof x=="boolean"?b[M]=x:ArrayBuffer.isView(x)?b[M]=x.slice():b[M]=x.clone(),!0;{let A=b[M];if(typeof x=="number"||typeof x=="boolean"){if(A!==x)return b[M]=x,!0}else{if(ArrayBuffer.isView(x))return!0;if(A.equals(x)===!1)return A.copy(x),!0}}return!1}function p(x){let b=x.uniforms,M=0,A=16;for(let v=0,E=b.length;v<E;v++){let N=Array.isArray(b[v])?b[v]:[b[v]];for(let L=0,C=N.length;L<C;L++){let F=N[L],W=Array.isArray(F.value)?F.value:[F.value],P=Array.isArray(b[v])||Array.isArray(F.value),X=M;for(let z=0,se=W.length;z<se;z++){let G=W[z],K=_(G,P),ne=M%A,be=ne%K.boundary,Ve=ne+be;M+=be,Ve!==0&&A-Ve<K.storage&&(M+=A-Ve),z===0&&(X=M),M+=K.storage}let Y=F.type==="int"?Int32Array:F.type==="uint"?Uint32Array:Float32Array;F.__data=new Y((M-X)/Float32Array.BYTES_PER_ELEMENT),F.__offset=X}}let T=M%A;return T>0&&(M+=A-T),x.__size=M,x.__cache={},this}function _(x,b){let M={boundary:0,storage:0};return typeof x=="number"||typeof x=="boolean"?(M.boundary=4,M.storage=4):x.isVector2?(M.boundary=8,M.storage=8):x.isVector3||x.isColor?(M.boundary=16,M.storage=12):x.isVector4?(M.boundary=16,M.storage=16):x.isMatrix3?(M.boundary=16,M.storage=48):x.isMatrix4?(M.boundary=16,M.storage=64):x.isTexture?Oe("WebGLRenderer: Texture samplers can not be part of an uniforms group."):ArrayBuffer.isView(x)?(M.boundary=16,M.storage=x.byteLength):Oe("WebGLRenderer: Unsupported uniform value type.",x),b===!0&&(M.boundary=16,M.storage=Math.ceil(M.storage/16)*16),M}function m(x){let b=x.target;b.removeEventListener("dispose",m),n.deleteBuffer(s[b.id]),delete s[b.id],delete r[b.id]}function g(){for(let x in s)n.deleteBuffer(s[x]);s={},r={}}return{bind:o,update:a,dispose:g}}var T1=new Uint16Array([12469,15057,12620,14925,13266,14620,13807,14376,14323,13990,14545,13625,14713,13328,14840,12882,14931,12528,14996,12233,15039,11829,15066,11525,15080,11295,15085,10976,15082,10705,15073,10495,13880,14564,13898,14542,13977,14430,14158,14124,14393,13732,14556,13410,14702,12996,14814,12596,14891,12291,14937,11834,14957,11489,14958,11194,14943,10803,14921,10506,14893,10278,14858,9960,14484,14039,14487,14025,14499,13941,14524,13740,14574,13468,14654,13106,14743,12678,14818,12344,14867,11893,14889,11509,14893,11180,14881,10751,14852,10428,14812,10128,14765,9754,14712,9466,14764,13480,14764,13475,14766,13440,14766,13347,14769,13070,14786,12713,14816,12387,14844,11957,14860,11549,14868,11215,14855,10751,14825,10403,14782,10044,14729,9651,14666,9352,14599,9029,14967,12835,14966,12831,14963,12804,14954,12723,14936,12564,14917,12347,14900,11958,14886,11569,14878,11247,14859,10765,14828,10401,14784,10011,14727,9600,14660,9289,14586,8893,14508,8533,15111,12234,15110,12234,15104,12216,15092,12156,15067,12010,15028,11776,14981,11500,14942,11205,14902,10752,14861,10393,14812,9991,14752,9570,14682,9252,14603,8808,14519,8445,14431,8145,15209,11449,15208,11451,15202,11451,15190,11438,15163,11384,15117,11274,15055,10979,14994,10648,14932,10343,14871,9936,14803,9532,14729,9218,14645,8742,14556,8381,14461,8020,14365,7603,15273,10603,15272,10607,15267,10619,15256,10631,15231,10614,15182,10535,15118,10389,15042,10167,14963,9787,14883,9447,14800,9115,14710,8665,14615,8318,14514,7911,14411,7507,14279,7198,15314,9675,15313,9683,15309,9712,15298,9759,15277,9797,15229,9773,15166,9668,15084,9487,14995,9274,14898,8910,14800,8539,14697,8234,14590,7790,14479,7409,14367,7067,14178,6621,15337,8619,15337,8631,15333,8677,15325,8769,15305,8871,15264,8940,15202,8909,15119,8775,15022,8565,14916,8328,14804,8009,14688,7614,14569,7287,14448,6888,14321,6483,14088,6171,15350,7402,15350,7419,15347,7480,15340,7613,15322,7804,15287,7973,15229,8057,15148,8012,15046,7846,14933,7611,14810,7357,14682,7069,14552,6656,14421,6316,14251,5948,14007,5528,15356,5942,15356,5977,15353,6119,15348,6294,15332,6551,15302,6824,15249,7044,15171,7122,15070,7050,14949,6861,14818,6611,14679,6349,14538,6067,14398,5651,14189,5311,13935,4958,15359,4123,15359,4153,15356,4296,15353,4646,15338,5160,15311,5508,15263,5829,15188,6042,15088,6094,14966,6001,14826,5796,14678,5543,14527,5287,14377,4985,14133,4586,13869,4257,15360,1563,15360,1642,15358,2076,15354,2636,15341,3350,15317,4019,15273,4429,15203,4732,15105,4911,14981,4932,14836,4818,14679,4621,14517,4386,14359,4156,14083,3795,13808,3437,15360,122,15360,137,15358,285,15355,636,15344,1274,15322,2177,15281,2765,15215,3223,15120,3451,14995,3569,14846,3567,14681,3466,14511,3305,14344,3121,14037,2800,13753,2467,15360,0,15360,1,15359,21,15355,89,15346,253,15325,479,15287,796,15225,1148,15133,1492,15008,1749,14856,1882,14685,1886,14506,1783,14324,1608,13996,1398,13702,1183]),is=null;function w1(){return is===null&&(is=new Po(T1,16,16,or,Fi),is.name="DFG_LUT",is.minFilter=tn,is.magFilter=tn,is.wrapS=fi,is.wrapT=fi,is.generateMipmaps=!1,is.needsUpdate=!0),is}var Jh=class{constructor(e={}){let{canvas:t=Cg(),context:i=null,depth:s=!0,stencil:r=!1,alpha:o=!1,antialias:a=!1,premultipliedAlpha:l=!0,preserveDrawingBuffer:c=!1,powerPreference:h="default",failIfMajorPerformanceCaveat:d=!1,reversedDepthBuffer:u=!1,outputBufferType:f=Zn}=e;this.isWebGLRenderer=!0;let p;if(i!==null){if(typeof WebGLRenderingContext<"u"&&i instanceof WebGLRenderingContext)throw new Error("THREE.WebGLRenderer: WebGL 1 is not supported since r163.");p=i.getContextAttributes().alpha}else p=o;let _=f,m=new Set([mh,ph,fh]),g=new Set([Zn,Oi,zo,Br,hh,uh]),x=new Uint32Array(4),b=new Int32Array(4),M={textures:[],min:[],max:[],resolution:[]},A=null,T=null,v=[],E=[],N=null;this.domElement=t,this.debug={checkShaderErrors:!0,diagnostics:{keywords:!1},onShaderError:null},this.autoClear=!0,this.autoClearColor=!0,this.autoClearDepth=!0,this.autoClearStencil=!0,this.sortObjects=!0,this.clippingPlanes=[],this.localClippingEnabled=!1,this.toneMapping=ts,this.toneMappingExposure=1,this.transmissionResolutionScale=1;let L=this,C=!1,F=null,W=null,P=null,X=null;this._outputColorSpace=Nt;let Y=0,z=0,se=null,G=-1,K=null,ne=new Et,be=new Et,Ve=null,J=new _e(0),fe=0,Se=t.width,De=t.height,ve=1,Ge=null,Pt=null,He=new Et(0,0,Se,De),ct=new Et(0,0,Se,De),ht=!1,et=new Qs,jt=new Xc,Vt=!1,vn=!1,Rt=new Re,Jn=new w,Gt=new Et,Dn={background:null,fog:null,environment:null,overrideMaterial:null,isScene:!0},Qn=!1;function Yn(){return se===null?ve:1}let O=i;function On(S,U){return t.getContext(S,U)}let Lt,Ct,xe,Wt,Ne,Xe,R,y,k,re,te,ce,de,Z,ee,he,I,Q,j,ue,ae,le,Ue;try{let S={alpha:!0,depth:s,stencil:r,antialias:a,premultipliedAlpha:l,preserveDrawingBuffer:c,powerPreference:h,failIfMajorPerformanceCaveat:d};if("setAttribute"in t&&t.setAttribute("data-engine",`three.js r${"187"}`),t.addEventListener("webglcontextlost",Be,!1),t.addEventListener("webglcontextrestored",je,!1),t.addEventListener("webglcontextcreationerror",Me,!1),O===null){let U="webgl2";if(O=On(U,S),O===null)throw On(U)?new Error("THREE.WebGLRenderer: Error creating WebGL context with your selected attributes."):new Error("THREE.WebGLRenderer: Error creating WebGL context.")}$e()}catch(S){throw t.removeEventListener("webglcontextlost",Be,!1),t.removeEventListener("webglcontextrestored",je,!1),t.removeEventListener("webglcontextcreationerror",Me,!1),We("WebGLRenderer: "+S.message),S}function $e(){Lt=new Fb(O),Lt.init(),ae=new x1(O,Lt),Ct=new wb(O,Lt,e,ae),xe=new _1(O,Lt),Ct.reversedDepthBuffer&&u&&xe.buffers.depth.setReversed(!0),W=O.createFramebuffer(),P=O.createFramebuffer(),X=O.createFramebuffer(),Wt=new Hb(O),Ne=new i1,Xe=new v1(O,Lt,xe,Ne,Ct,ae,Wt),R=new Ob(L),y=new zM(O),le=new bb(O,y),k=new Bb(O,y,Wt,le),re=new zb(O,k,y,le,Wt),Q=new Vb(O,Ct,Xe),ee=new Ab(Ne),te=new n1(L,R,Lt,Ct,le,ee),ce=new S1(L,Ne),de=new r1,Z=new u1(Lt),I=new Sb(L,R,xe,re,p,l),he=new g1(L,re,Ct),Ue=new b1(O,Wt,Ct,xe),j=new Tb(O,Lt,Wt),ue=new kb(O,Lt,Wt),Wt.programs=te.programs,L.capabilities=Ct,L.extensions=Lt,L.properties=Ne,L.renderLists=de,L.shadowMap=he,L.state=xe,L.info=Wt}_!==Zn&&(N=new Wb(_,t.width,t.height,a,s,r));let oe=new Wf(L,O);this.xr=oe,this.getContext=function(){return O},this.getContextAttributes=function(){return O.getContextAttributes()},this.forceContextLoss=function(){let S=Lt.get("WEBGL_lose_context");S&&S.loseContext()},this.forceContextRestore=function(){let S=Lt.get("WEBGL_lose_context");S&&S.restoreContext()},this.getPixelRatio=function(){return ve},this.setPixelRatio=function(S){S!==void 0&&(ve=S,this.setSize(Se,De,!1))},this.getSize=function(S){return S.set(Se,De)},this.setSize=function(S,U,q=!0){if(oe.isPresenting){Oe("WebGLRenderer: Can't change size while VR device is presenting.");return}Se=S,De=U,t.width=Math.floor(S*ve),t.height=Math.floor(U*ve),q===!0&&(t.style.width=S+"px",t.style.height=U+"px"),N!==null&&N.setSize(t.width,t.height),this.setViewport(0,0,S,U)},this.getDrawingBufferSize=function(S){return S.set(Se*ve,De*ve).floor()},this.setDrawingBufferSize=function(S,U,q){Se=S,De=U,ve=q,t.width=Math.floor(S*q),t.height=Math.floor(U*q),this.setViewport(0,0,S,U)},this.setEffects=function(S){if(_===Zn){We("WebGLRenderer: setEffects() requires outputBufferType set to HalfFloatType or FloatType.");return}if(S){for(let U=0;U<S.length;U++)if(S[U].isOutputPass===!0){Oe("WebGLRenderer: OutputPass is not needed in setEffects(). Tone mapping and color space conversion are applied automatically.");break}}N.setEffects(S||[])},this.getCurrentViewport=function(S){return S.copy(ne)},this.getViewport=function(S){return S.copy(He)},this.setViewport=function(S,U,q,H){S.isVector4?He.set(S.x,S.y,S.z,S.w):He.set(S,U,q,H),xe.viewport(ne.copy(He).multiplyScalar(Yn()).round())},this.getScissor=function(S){return S.copy(ct)},this.setScissor=function(S,U,q,H){S.isVector4?ct.set(S.x,S.y,S.z,S.w):ct.set(S,U,q,H),xe.scissor(be.copy(ct).multiplyScalar(Yn()).round())},this.getScissorTest=function(){return ht},this.setScissorTest=function(S){xe.setScissorTest(ht=S)},this.setOpaqueSort=function(S){Ge=S},this.setTransparentSort=function(S){Pt=S},this.getClearColor=function(S){return S.copy(I.getClearColor())},this.setClearColor=function(){I.setClearColor(...arguments)},this.getClearAlpha=function(){return I.getClearAlpha()},this.setClearAlpha=function(){I.setClearAlpha(...arguments)},this.clear=function(S=!0,U=!0,q=!0){let H=0;if(S){let V=!1;if(se!==null){let me=se.texture.format;V=m.has(me)}if(V){let me=se.texture.type,Le=g.has(me),pe=I.getClearColor(),Ee=I.getClearAlpha(),Pe=pe.r,Ye=pe.g,rt=pe.b;Le?(x[0]=Pe,x[1]=Ye,x[2]=rt,x[3]=Ee,O.clearBufferuiv(O.COLOR,0,x)):(b[0]=Pe,b[1]=Ye,b[2]=rt,b[3]=Ee,O.clearBufferiv(O.COLOR,0,b))}else H|=O.COLOR_BUFFER_BIT}U&&(H|=O.DEPTH_BUFFER_BIT,this.state.buffers.depth.setMask(!0)),q&&(H|=O.STENCIL_BUFFER_BIT,this.state.buffers.stencil.setMask(4294967295)),H!==0&&O.clear(H)},this.clearColor=function(){this.clear(!0,!1,!1)},this.clearDepth=function(){this.clear(!1,!0,!1)},this.clearStencil=function(){this.clear(!1,!1,!0)},this.setNodesHandler=function(S){S.setRenderer(this),F=S},this.dispose=function(){t.removeEventListener("webglcontextlost",Be,!1),t.removeEventListener("webglcontextrestored",je,!1),t.removeEventListener("webglcontextcreationerror",Me,!1),I.dispose(),de.dispose(),Z.dispose(),Xe.dispose(),Ne.dispose(),R.dispose(),re.dispose(),k.dispose(),le.dispose(),Ue.dispose(),te.dispose(),oe.dispose(),oe.removeEventListener("sessionstart",Ql),oe.removeEventListener("sessionend",ud),gs.stop()};function Be(S){S.preventDefault(),Ha("WebGLRenderer: Context Lost."),C=!0}function je(){Ha("WebGLRenderer: Context Restored."),C=!1;let S=Wt.autoReset,U=he.enabled,q=he.autoUpdate,H=he.needsUpdate,V=he.type;$e(),Wt.autoReset=S,he.enabled=U,he.autoUpdate=q,he.needsUpdate=H,he.type=V}function Me(S){We("WebGLRenderer: A WebGL context could not be created. Reason: ",S.statusMessage)}function pt(S){let U=S.target;U.removeEventListener("dispose",pt),$t(U)}function $t(S){Xi(S),Ne.remove(S)}function Xi(S){let U=Ne.get(S).programs;U!==void 0&&(U.forEach(function(q){te.releaseProgram(q)}),S.isShaderMaterial&&te.releaseShaderCache(S))}this.renderBufferDirect=function(S,U,q,H,V,me){U===null&&(U=Dn);let Le=V.isMesh&&V.matrixWorld.determinantAffine()<0,pe=Dy(S,U,q,H,V);xe.setMaterial(H,Le);let Ee=q.index,Pe=1;if(H.wireframe===!0){if(Ee=k.getWireframeAttribute(q),Ee===void 0)return;Pe=2}let Ye=q.drawRange,rt=q.attributes.position,Ce=Ye.start*Pe,ot=(Ye.start+Ye.count)*Pe;me!==null&&(Ce=Math.max(Ce,me.start*Pe),ot=Math.min(ot,(me.start+me.count)*Pe)),Ee!==null?(Ce=Math.max(Ce,0),ot=Math.min(ot,Ee.count)):rt!=null&&(Ce=Math.max(Ce,0),ot=Math.min(ot,rt.count));let Zt=ot-Ce;if(Zt<0||Zt===1/0)return;le.setup(V,H,pe,q,Ee);let It,At=j;if(Ee!==null&&(It=y.get(Ee),At=ue,At.setIndex(It)),V.isMesh)H.wireframe===!0?(xe.setLineWidth(H.wireframeLinewidth*Yn()),At.setMode(O.LINES)):At.setMode(O.TRIANGLES);else if(V.isLine){let Tn=H.linewidth;Tn===void 0&&(Tn=1),xe.setLineWidth(Tn*Yn()),V.isLineSegments?At.setMode(O.LINES):V.isLineLoop?At.setMode(O.LINE_LOOP):At.setMode(O.LINE_STRIP)}else V.isPoints?At.setMode(O.POINTS):V.isSprite&&At.setMode(O.TRIANGLES);if(V.isBatchedMesh)if(Lt.get("WEBGL_multi_draw"))At.renderMultiDraw(V._multiDrawStarts,V._multiDrawCounts,V._multiDrawCount);else{let Tn=V._multiDrawStarts,Ie=V._multiDrawCounts,Fn=V._multiDrawCount,mt=Ee?y.get(Ee).bytesPerElement:1,_r=Ne.get(H).currentProgram.getUniforms();for(let wn=0;wn<Fn;wn++)_r.setValue(O,"_gl_DrawID",wn),At.render(Tn[wn]/mt,Ie[wn])}else if(V.isInstancedMesh)At.renderInstances(Ce,Zt,V.count);else if(q.isInstancedBufferGeometry){let Tn=q._maxInstanceCount!==void 0?q._maxInstanceCount:1/0,Ie=Math.min(q.instanceCount,Tn);At.renderInstances(Ce,Zt,Ie)}else At.render(Ce,Zt)};function eo(S,U,q,H){F!==null&&S.isNodeMaterial&&F.setObject(H,S),Vt===!0&&ee.setState(S,q,!1),S.transparent===!0&&S.side===Mn&&S.forceSinglePass===!1?(S.side=rn,S.needsUpdate=!0,Ws(S,U,H),S.side=Qi,S.needsUpdate=!0,Ws(S,U,H),S.side=Mn):Ws(S,U,H)}this.compile=function(S,U,q=null){q===null&&(q=S),F!==null&&F.renderStart(S,U,q),T=Z.get(q),T.init(U),E.push(T),q.traverseVisible(function(V){V.isLight&&V.layers.test(U.layers)&&(T.pushLight(V),V.castShadow&&T.pushShadow(V))}),S!==q&&S.traverseVisible(function(V){V.isLight&&V.layers.test(U.layers)&&(T.pushLight(V),V.castShadow&&T.pushShadow(V))}),T.setupLights(),F!==null&&F.updateLights(T.state.lightsArray),vn=this.localClippingEnabled,Vt=ee.init(this.clippingPlanes,vn),Vt===!0&&ee.setGlobalState(this.clippingPlanes,U),F!==null&&he.render(T.state.shadowsArray,q,U);let H=new Set;return S.traverse(function(V){if(!(V.isMesh||V.isPoints||V.isLine||V.isSprite))return;let me=V.material;if(me)if(Array.isArray(me))for(let Le=0;Le<me.length;Le++){let pe=me[Le];eo(pe,q,U,V),H.add(pe)}else eo(me,q,U,V),H.add(me)}),T=E.pop(),F!==null&&F.renderEnd(),H},this.compileAsync=function(S,U,q=null){let H=this.compile(S,U,q);return new Promise(V=>{function me(){if(H.forEach(function(Le){let Ee=Ne.get(Le).currentProgram;(Ee===void 0||Ee.isReady())&&H.delete(Le)}),H.size===0){V(S);return}setTimeout(me,10)}Lt.get("KHR_parallel_shader_compile")!==null?me():setTimeout(me,10)})};let to=null;function hd(S){to&&to(S)}function Ql(){gs.stop()}function ud(){gs.start()}let gs=new r_;gs.setAnimationLoop(hd),typeof self<"u"&&gs.setContext(self),this.setAnimationLoop=function(S){to=S,oe.setAnimationLoop(S),S===null?gs.stop():gs.start()},oe.addEventListener("sessionstart",Ql),oe.addEventListener("sessionend",ud),this.render=function(S,U){if(U!==void 0&&U.isCamera!==!0){We("WebGLRenderer.render: camera is not an instance of THREE.Camera.");return}if(C===!0)return;F!==null&&F.renderStart(S,U);let q=oe.enabled===!0&&oe.isPresenting===!0,H=N!==null&&(se===null||q)&&N.begin(L,se);if(S.matrixWorldAutoUpdate===!0&&S.updateMatrixWorld(),U.parent===null&&U.matrixWorldAutoUpdate===!0&&U.updateMatrixWorld(),oe.enabled===!0&&oe.isPresenting===!0&&(N===null||N.isCompositing()===!1)&&(oe.cameraAutoUpdate===!0&&oe.updateCamera(U),U=oe.getCamera()),S.isScene===!0&&S.onBeforeRender(L,S,U,se),T=Z.get(S,E.length),T.init(U),T.state.textureUnits=Xe.getTextureUnits(),E.push(T),Rt.multiplyMatrices(U.projectionMatrix,U.matrixWorldInverse),U.isArrayCamera?jt.setFromArrayCamera(U):et.setFromProjectionMatrix(Rt,pi,U.reversedDepth),vn=this.localClippingEnabled,Vt=ee.init(this.clippingPlanes,vn),A=de.get(S,v.length),A.init(),v.push(A),this.info.render.frame++,oe.enabled===!0&&oe.isPresenting===!0){let Le=L.xr.getDepthSensingMesh();Le!==null&&no(Le,U,-1/0,L.sortObjects)}no(S,U,0,L.sortObjects),A.finish(),F!==null&&F.updateLights(T.state.lightsArray),L.sortObjects===!0&&A.sort(Ge,Pt),Qn=oe.enabled===!1||oe.isPresenting===!1||oe.hasDepthSensing()===!1,Qn&&I.addToRenderList(A,S),this.info.autoReset===!0&&this.info.reset(),Vt===!0&&ee.beginShadows();let V=T.state.shadowsArray;if(he.render(V,S,U),Vt===!0&&ee.endShadows(),(H&&N.hasRenderPass())===!1){let Le=A.opaque,pe=A.transmissive;if(T.setupLights(),U.isArrayCamera){let Ee=U.cameras;if(pe.length>0)for(let Pe=0,Ye=Ee.length;Pe<Ye;Pe++){let rt=Ee[Pe];tc(Le,pe,S,rt)}Qn&&I.render(S);for(let Pe=0,Ye=Ee.length;Pe<Ye;Pe++){let rt=Ee[Pe];ec(A,S,rt,rt.viewport)}}else pe.length>0&&tc(Le,pe,S,U),Qn&&I.render(S),ec(A,S,U)}se!==null&&z===0&&(Xe.updateMultisampleRenderTarget(se),Xe.updateRenderTargetMipmap(se)),H&&N.end(L),S.isScene===!0&&S.onAfterRender(L,S,U),le.resetDefaultState(),G=-1,K=null,E.pop(),E.length>0?(T=E[E.length-1],Xe.setTextureUnits(T.state.textureUnits),Vt===!0&&ee.setGlobalState(L.clippingPlanes,T.state.camera)):T=null,v.pop(),v.length>0?A=v[v.length-1]:A=null,F!==null&&F.renderEnd()};function no(S,U,q,H){if(S.visible===!1)return;if(S.layers.test(U.layers)){if(S.isGroup)q=S.renderOrder;else if(S.isLOD)S.autoUpdate===!0&&S.update(U);else if(S.isLight)T.pushLight(S),S.castShadow&&T.pushShadow(S);else if(S.isSprite){let Le=U.isArrayCamera?jt:et;if(!S.frustumCulled||S.intersectsFrustum(Le)){H&&Gt.setFromMatrixPosition(S.matrixWorld).applyMatrix4(Rt);let pe=re.update(S),Ee=S.material;Ee.visible&&A.push(S,pe,Ee,q,Gt.z,null,U)}}else if(S.isMesh||S.isLine||S.isPoints){let Le=U.isArrayCamera?jt:et;if(!S.frustumCulled||S.intersectsFrustum(Le)){let pe=re.update(S),Ee=S.material;if(H&&(S.boundingSphere!==void 0?(S.boundingSphere===null&&S.computeBoundingSphere(),Gt.copy(S.boundingSphere.center)):(pe.boundingSphere===null&&pe.computeBoundingSphere(),Gt.copy(pe.boundingSphere.center)),Gt.applyMatrix4(S.matrixWorld).applyMatrix4(Rt)),Array.isArray(Ee)){let Pe=pe.groups;for(let Ye=0,rt=Pe.length;Ye<rt;Ye++){let Ce=Pe[Ye],ot=Ee[Ce.materialIndex];ot&&ot.visible&&A.push(S,pe,ot,q,Gt.z,Ce,U)}}else Ee.visible&&A.push(S,pe,Ee,q,Gt.z,null,U)}}}let me=S.children;for(let Le=0,pe=me.length;Le<pe;Le++)no(me[Le],U,q,H)}function ec(S,U,q,H){let{opaque:V,transmissive:me,transparent:Le}=S;T.setupLightsView(q),Vt===!0&&ee.setGlobalState(L.clippingPlanes,q),H&&xe.viewport(ne.copy(H)),V.length>0&&_s(V,U,q),me.length>0&&_s(me,U,q),Le.length>0&&_s(Le,U,q),xe.buffers.depth.setTest(!0),xe.buffers.depth.setMask(!0),xe.buffers.color.setMask(!0),xe.setPolygonOffset(!1)}function tc(S,U,q,H){if((q.isScene===!0?q.overrideMaterial:null)!==null)return;if(T.state.transmissionRenderTarget[H.id]===void 0){let Ce=Lt.has("EXT_color_buffer_half_float")||Lt.has("EXT_color_buffer_float");T.state.transmissionRenderTarget[H.id]=new ii(1,1,{generateMipmaps:!0,type:Ce?Fi:Zn,minFilter:_i,samples:Math.max(4,Ct.samples),stencilBuffer:r,resolveDepthBuffer:!1,resolveStencilBuffer:!1,storeMultisampledDepthBuffer:!1,storeMultisampledStencilBuffer:!1,colorSpace:tt.workingColorSpace})}let me=T.state.transmissionRenderTarget[H.id],Le=H.viewport||ne;me.setSize(Le.z*L.transmissionResolutionScale,Le.w*L.transmissionResolutionScale);let pe=L.getRenderTarget(),Ee=L.getActiveCubeFace(),Pe=L.getActiveMipmapLevel();L.setRenderTarget(me),L.getClearColor(J),fe=L.getClearAlpha(),fe<1&&L.setClearColor(16777215,.5),L.clear(),Qn&&I.render(q);let Ye=L.toneMapping;L.toneMapping=ts;let rt=H.viewport;if(H.viewport!==void 0&&(H.viewport=void 0),T.setupLightsView(H),Vt===!0&&ee.setGlobalState(L.clippingPlanes,H),_s(S,q,H),Xe.updateMultisampleRenderTarget(me),Xe.updateRenderTargetMipmap(me),Lt.has("WEBGL_multisampled_render_to_texture")===!1){let Ce=!1;for(let ot=0,Zt=U.length;ot<Zt;ot++){let It=U[ot],{object:At,geometry:Tn,material:Ie,group:Fn}=It;if(Ie.side===Mn&&At.layers.test(H.layers)){let mt=Ie.side;Ie.side=rn,Ie.needsUpdate=!0,nc(At,q,H,Tn,Ie,Fn),Ie.side=mt,Ie.needsUpdate=!0,Ce=!0}}Ce===!0&&(Xe.updateMultisampleRenderTarget(me),Xe.updateRenderTargetMipmap(me))}L.setRenderTarget(pe,Ee,Pe),L.setClearColor(J,fe),rt!==void 0&&(H.viewport=rt),L.toneMapping=Ye}function _s(S,U,q){let H=U.isScene===!0?U.overrideMaterial:null;for(let V=0,me=S.length;V<me;V++){let Le=S[V],{object:pe,geometry:Ee,group:Pe}=Le,Ye=Le.material;Ye.allowOverride===!0&&H!==null&&(Ye=H),pe.layers.test(q.layers)&&nc(pe,U,q,Ee,Ye,Pe)}}function nc(S,U,q,H,V,me){F!==null&&V.isNodeMaterial&&F.setObject(S,V),S.onBeforeRender(L,U,q,H,V,me),S.modelViewMatrix.multiplyMatrices(q.matrixWorldInverse,S.matrixWorld),S.normalMatrix.getNormalMatrix(S.modelViewMatrix),V.onBeforeRender(L,U,q,H,S,me),V.transparent===!0&&V.side===Mn&&V.forceSinglePass===!1?(V.side=rn,V.needsUpdate=!0,L.renderBufferDirect(q,U,H,V,S,me),V.side=Qi,V.needsUpdate=!0,L.renderBufferDirect(q,U,H,V,S,me),V.side=Mn):L.renderBufferDirect(q,U,H,V,S,me),S.onAfterRender(L,U,q,H,V,me)}function ic(S){let U=0;for(let q of S)q.texture!==null&&U++;return U}function Ws(S,U,q){U.isScene!==!0&&(U=Dn);let H=Ne.get(S),V=T.state.lights,me=T.state.shadowsArray,Le=V.state.version,pe=te.getParameters(S,V.state,me,U,q,T.state.lightProbeGridArray),Ee=te.getProgramCacheKey(pe),Pe=H.programs;H.environment=S.isMeshStandardMaterial||S.isMeshLambertMaterial||S.isMeshPhongMaterial?U.environment:null,H.fog=U.fog;let Ye=S.isMeshStandardMaterial||S.isMeshLambertMaterial&&!S.envMap||S.isMeshPhongMaterial&&!S.envMap;H.envMap=R.get(S.envMap||H.environment,Ye),H.envMapRotation=H.environment!==null&&S.envMap===null?U.environmentRotation:S.envMapRotation,Pe===void 0&&(S.addEventListener("dispose",pt),Pe=new Map,H.programs=Pe,H.programVariants=new Map);let rt=Pe.get(Ee);if(rt!==void 0){if(H.currentProgram===rt&&H.lightsStateVersion===Le)return t0(S,pe),rt}else pe.uniforms=te.getUniforms(S),F!==null&&S.isNodeMaterial&&F.build(S,q,pe),S.onBeforeCompile(pe,L),rt=te.acquireProgram(pe,Ee),Pe.set(Ee,rt),H.uniforms=pe.uniforms;let Ce=H.uniforms;return(!S.isShaderMaterial&&!S.isRawShaderMaterial||S.clipping===!0)&&(Ce.clippingPlanes=ee.uniform),t0(S,pe),H.needsLights=Fy(S),H.lightsStateVersion=Le,H.needsLights&&(Ce.ambientLightColor.value=V.state.ambient,Ce.lightProbe.value=V.state.probe,Ce.sunLights.value=V.state.sun,Ce.sunLightShadows.value=V.state.sunShadow,Ce.directionalLights.value=V.state.directional,Ce.directionalLightShadows.value=V.state.directionalShadow,Ce.spotLights.value=V.state.spot,Ce.spotLightShadows.value=V.state.spotShadow,Ce.rectAreaLights.value=V.state.rectArea,Ce.ltc_1.value=V.state.rectAreaLTC1,Ce.ltc_2.value=V.state.rectAreaLTC2,Ce.pointLights.value=V.state.point,Ce.pointLightShadows.value=V.state.pointShadow,Ce.hemisphereLights.value=V.state.hemi,Ce.sunShadowMatrix.value=V.state.sunShadowMatrix,Ce.sunShadowCascade.value=V.state.sunShadowCascade,Ce.directionalShadowMatrix.value=V.state.directionalShadowMatrix,Ce.spotLightMatrix.value=V.state.spotLightMatrix,Ce.spotLightMap.value=V.state.spotLightMap,Ce.pointShadowMatrix.value=V.state.pointShadowMatrix),H.numLightProbeGrids=ic(T.state.lightProbeGridArray),H.currentProgram=rt,H.uniformsList=null,rt}function dd(S,U,q,H,V){let me=Ne.get(S),Le=me.currentProgram.id+","+H+","+V,pe=me.programVariants.get(Le);return pe===void 0?(pe=Ws(S,U,q),me.programVariants.set(Le,pe)):(me.currentProgram=pe,me.uniformsList=null,me.outputColorSpace=H,me.toneMapping=V),pe}function e0(S){if(S.uniformsList===null){let U=S.currentProgram.getUniforms();S.uniformsList=Xo.seqWithValue(U.seq,S.uniforms)}return S.uniformsList}function t0(S,U){let q=Ne.get(S);q.outputColorSpace=U.outputColorSpace,q.batching=U.batching,q.batchingColor=U.batchingColor,q.instancing=U.instancing,q.instancingColor=U.instancingColor,q.instancingMorph=U.instancingMorph,q.skinning=U.skinning,q.morphTargets=U.morphTargets,q.morphNormals=U.morphNormals,q.morphColors=U.morphColors,q.morphTargetsCount=U.morphTargetsCount,q.numClippingPlanes=U.numClippingPlanes,q.numIntersection=U.numClipIntersection,q.vertexAlphas=U.vertexAlphas,q.vertexTangents=U.vertexTangents,q.toneMapping=U.toneMapping}function Dy(S,U,q,H,V){U.isScene!==!0&&(U=Dn),Xe.resetTextureUnits();let me=U.fog,Le=H.isMeshStandardMaterial||H.isMeshLambertMaterial||H.isMeshPhongMaterial?U.environment:null,pe=se===null?L.outputColorSpace:se.isXRRenderTarget===!0?se.texture.colorSpace:tt.workingColorSpace,Ee=H.isMeshStandardMaterial||H.isMeshLambertMaterial&&!H.envMap||H.isMeshPhongMaterial&&!H.envMap,Pe=R.get(H.envMap||Le,Ee),Ye=H.vertexColors===!0&&!!q.attributes.color&&q.attributes.color.itemSize===4,rt=!!q.attributes.tangent&&(!!H.normalMap||H.anisotropy>0),Ce=!!q.morphAttributes.position,ot=!!q.morphAttributes.normal,Zt=!!q.morphAttributes.color,It=ts;H.toneMapped&&(se===null||se.isXRRenderTarget===!0)&&(It=L.toneMapping);let At=q.morphAttributes.position||q.morphAttributes.normal||q.morphAttributes.color,Tn=At!==void 0?At.length:0,Ie=Ne.get(H),Fn=T.state.lights;if(Vt===!0&&(vn===!0||S!==K)){let Ft=S===K&&H.id===G;ee.setState(H,S,Ft)}let mt=!1,_r=!1;H.version===Ie.__version?Ie.needsLights&&Ie.lightsStateVersion!==Fn.state.version||V.isBatchedMesh&&Ie.batching===!1||!V.isBatchedMesh&&Ie.batching===!0||V.isBatchedMesh&&Ie.batchingColor===!0&&V._colorsTexture===null||V.isBatchedMesh&&Ie.batchingColor===!1&&V._colorsTexture!==null||V.isInstancedMesh&&Ie.instancing===!1||!V.isInstancedMesh&&Ie.instancing===!0||V.isSkinnedMesh&&Ie.skinning===!1||!V.isSkinnedMesh&&Ie.skinning===!0||V.isInstancedMesh&&Ie.instancingColor===!0&&V.instanceColor===null||V.isInstancedMesh&&Ie.instancingColor===!1&&V.instanceColor!==null||V.isInstancedMesh&&Ie.instancingMorph===!0&&V.morphTexture===null||V.isInstancedMesh&&Ie.instancingMorph===!1&&V.morphTexture!==null||Ie.envMap!==Pe||H.fog===!0&&Ie.fog!==me||Ie.numClippingPlanes!==void 0&&(Ie.numClippingPlanes!==ee.numPlanes||Ie.numIntersection!==ee.numIntersection)||Ie.vertexAlphas!==Ye||Ie.vertexTangents!==rt||Ie.morphTargets!==Ce||Ie.morphNormals!==ot||Ie.morphColors!==Zt||Ie.morphTargetsCount!==Tn||Ie.numLightProbeGrids!==ic(T.state.lightProbeGridArray)?mt=!0:(Ie.outputColorSpace!==pe||Ie.toneMapping!==It)&&(_r=!0):(mt=!0,Ie.__version=H.version);let wn=Ie.currentProgram;(mt===!0||_r===!0)&&(wn=_r===!0?dd(H,U,V,pe,It):Ws(H,U,V),F&&H.isNodeMaterial&&F.onUpdateProgram(H,wn,Ie));let sc=!1,Xs=!1,vr=!1,ut=wn.getUniforms(),xn=Ie.uniforms;if(xe.useProgram(wn.program)&&(sc=!0,Xs=!0,vr=!0),H.id!==G&&(G=H.id,Xs=!0),sc||K!==S){xe.buffers.depth.getReversed()&&S.reversedDepth!==!0&&(S._reversedDepth=!0,S.updateProjectionMatrix()),ut.setValue(O,"projectionMatrix",S.projectionMatrix),ut.setValue(O,"viewMatrix",S.matrixWorldInverse);let cn=ut.map.cameraPosition;cn!==void 0&&cn.setValue(O,Jn.setFromMatrixPosition(S.matrixWorld)),Ct.logarithmicDepthBuffer&&ut.setValue(O,"logDepthBufFC",2/(Math.log(S.far+1)/Math.LN2)),(H.isMeshPhongMaterial||H.isMeshToonMaterial||H.isMeshLambertMaterial||H.isMeshBasicMaterial||H.isMeshStandardMaterial||H.isShaderMaterial)&&ut.setValue(O,"isOrthographic",S.isOrthographicCamera===!0),K!==S&&(K=S,Xs=!0,vr=!0)}if(Ie.needsLights&&(Fn.state.sunShadowMap.length>0&&ut.setValue(O,"sunShadowMap",Fn.state.sunShadowMap,Xe),Fn.state.directionalShadowMap.length>0&&ut.setValue(O,"directionalShadowMap",Fn.state.directionalShadowMap,Xe),Fn.state.spotShadowMap.length>0&&ut.setValue(O,"spotShadowMap",Fn.state.spotShadowMap,Xe),Fn.state.pointShadowMap.length>0&&ut.setValue(O,"pointShadowMap",Fn.state.pointShadowMap,Xe)),V.isSkinnedMesh){ut.setOptional(O,V,"bindMatrix"),ut.setOptional(O,V,"bindMatrixInverse");let Ft=V.skeleton;Ft&&(Ft.boneTexture===null&&Ft.computeBoneTexture(),ut.setValue(O,"boneTexture",Ft.boneTexture,Xe))}V.isBatchedMesh&&(ut.setOptional(O,V,"batchingTexture"),ut.setValue(O,"batchingTexture",V._matricesTexture,Xe),ut.setOptional(O,V,"batchingIdTexture"),ut.setValue(O,"batchingIdTexture",V._indirectTexture,Xe),ut.setOptional(O,V,"batchingColorTexture"),V._colorsTexture!==null&&ut.setValue(O,"batchingColorTexture",V._colorsTexture,Xe));let Ai=q.morphAttributes;if((Ai.position!==void 0||Ai.normal!==void 0||Ai.color!==void 0)&&Q.update(V,q,wn),(Xs||Ie.receiveShadow!==V.receiveShadow)&&(Ie.receiveShadow=V.receiveShadow,ut.setValue(O,"receiveShadow",V.receiveShadow)),(H.isMeshStandardMaterial||H.isMeshLambertMaterial||H.isMeshPhongMaterial)&&H.envMap===null&&U.environment!==null&&(xn.envMapIntensity.value=U.environmentIntensity),xn.dfgLUT!==void 0&&(xn.dfgLUT.value=w1()),Xs){if(ut.setValue(O,"toneMappingExposure",L.toneMappingExposure),Ie.needsLights&&Oy(xn,vr),me&&H.fog===!0&&ce.refreshFogUniforms(xn,me),ce.refreshMaterialUniforms(xn,H,ve,De,T.state.transmissionRenderTarget[S.id]),Ie.needsLights&&Ie.numLightProbeGrids>0){let Ft=M,cn=0;for(let vs of T.state.lightProbeGridArray)vs.texture!==null&&(Ft.textures[cn]=vs.texture,Ft.min[cn]=vs.boundingBox.min,Ft.max[cn]=vs.boundingBox.max,Ft.resolution[cn]=vs.resolution,cn++);for(let vs in Ft)Ft[vs].length=cn;xn.probesSH.value=Ft.textures,xn.probesMin.value=Ft.min,xn.probesMax.value=Ft.max,xn.probesResolution.value=Ft.resolution}Xo.upload(O,e0(Ie),xn,Xe)}if(H.isShaderMaterial&&H.uniformsNeedUpdate===!0&&(Xo.upload(O,e0(Ie),xn,Xe),H.uniformsNeedUpdate=!1),H.isSpriteMaterial&&ut.setValue(O,"center",V.center),ut.setValue(O,"modelViewMatrix",V.modelViewMatrix),ut.setValue(O,"normalMatrix",V.normalMatrix),ut.setValue(O,"modelMatrix",V.matrixWorld),H.uniformsGroups!==void 0){let Ft=H.uniformsGroups;for(let cn=0,vs=Ft.length;cn<vs;cn++){let i0=Ft[cn];Ue.update(i0,wn),Ue.bind(i0,wn)}}return wn}function Oy(S,U){S.ambientLightColor.needsUpdate=U,S.lightProbe.needsUpdate=U,S.sunLights.needsUpdate=U,S.sunLightShadows.needsUpdate=U,S.directionalLights.needsUpdate=U,S.directionalLightShadows.needsUpdate=U,S.pointLights.needsUpdate=U,S.pointLightShadows.needsUpdate=U,S.spotLights.needsUpdate=U,S.spotLightShadows.needsUpdate=U,S.rectAreaLights.needsUpdate=U,S.hemisphereLights.needsUpdate=U}function Fy(S){return S.isMeshLambertMaterial||S.isMeshToonMaterial||S.isMeshPhongMaterial||S.isMeshStandardMaterial||S.isShadowMaterial||S.isShaderMaterial&&S.lights===!0}this.getActiveCubeFace=function(){return Y},this.getActiveMipmapLevel=function(){return z},this.getRenderTarget=function(){return se},this.setRenderTargetTextures=function(S,U,q){let H=Ne.get(S);H.__autoAllocateDepthBuffer=S.resolveDepthBuffer===!1,H.__autoAllocateDepthBuffer===!1&&(H.__useRenderToTexture=!1),Ne.get(S.texture).__webglTexture=U,Ne.get(S.depthTexture).__webglTexture=H.__autoAllocateDepthBuffer?void 0:q,H.__hasExternalTextures=!0},this.setRenderTargetFramebuffer=function(S,U){let q=Ne.get(S);q.__webglFramebuffer=U,q.__useDefaultFramebuffer=U===void 0},this.setRenderTarget=function(S,U=0,q=0){se=S,Y=U,z=q;let H=null,V=!1,me=!1;if(S){let pe=Ne.get(S);if(pe.__useDefaultFramebuffer!==void 0){xe.bindFramebuffer(O.FRAMEBUFFER,pe.__webglFramebuffer),ne.copy(S.viewport),be.copy(S.scissor),Ve=S.scissorTest,xe.viewport(ne),xe.scissor(be),xe.setScissorTest(Ve),G=-1;return}else if(pe.__webglFramebuffer===void 0)Xe.setupRenderTarget(S);else if(pe.__hasExternalTextures)Xe.rebindTextures(S,Ne.get(S.texture).__webglTexture,Ne.get(S.depthTexture).__webglTexture);else if(S.depthBuffer){let Ye=S.depthTexture;if(pe.__boundDepthTexture!==Ye){if(Ye!==null&&Ne.has(Ye)&&(S.width!==Ye.image.width||S.height!==Ye.image.height))throw new Error("THREE.WebGLRenderer: Attached DepthTexture is initialized to the incorrect size.");Xe.setupDepthRenderbuffer(S)}}let Ee=S.texture;(Ee.isData3DTexture||Ee.isDataArrayTexture||Ee.isCompressedArrayTexture)&&(me=!0);let Pe=Ne.get(S).__webglFramebuffer;S.isWebGLCubeRenderTarget?(Array.isArray(Pe[U])?H=Pe[U][q]:H=Pe[U],V=!0):S.samples>0&&Xe.useMultisampledRTT(S)===!1?H=Ne.get(S).__webglMultisampledFramebuffer:Array.isArray(Pe)?H=Pe[q]:H=Pe,ne.copy(S.viewport),be.copy(S.scissor),Ve=S.scissorTest}else ne.copy(He).multiplyScalar(ve).floor(),be.copy(ct).multiplyScalar(ve).floor(),Ve=ht;if(q!==0&&(H=W),xe.bindFramebuffer(O.FRAMEBUFFER,H)&&xe.drawBuffers(S,H),xe.viewport(ne),xe.scissor(be),xe.setScissorTest(Ve),V){let pe=Ne.get(S.texture);O.framebufferTexture2D(O.FRAMEBUFFER,O.COLOR_ATTACHMENT0,O.TEXTURE_CUBE_MAP_POSITIVE_X+U,pe.__webglTexture,q)}else if(me){let pe=U;for(let Ee=0;Ee<S.textures.length;Ee++){let Pe=Ne.get(S.textures[Ee]);O.framebufferTextureLayer(O.FRAMEBUFFER,O.COLOR_ATTACHMENT0+Ee,Pe.__webglTexture,q,pe)}}else if(S!==null&&q!==0){let pe=Ne.get(S.texture);O.framebufferTexture2D(O.FRAMEBUFFER,O.COLOR_ATTACHMENT0,O.TEXTURE_2D,pe.__webglTexture,q)}G=-1};function n0(S){let U=Ne.get(S);return(U.__readFormat!==S.format||U.__readType!==S.type)&&(U.__readFormat=S.format,U.__readType=S.type,U.__formatReadable=Ct.textureFormatReadable(S.format),U.__typeReadable=Ct.textureTypeReadable(S.type)),U}this.readRenderTargetPixels=function(S,U,q,H,V,me,Le,pe=0){if(!(S&&S.isWebGLRenderTarget)){We("WebGLRenderer.readRenderTargetPixels: renderTarget is not THREE.WebGLRenderTarget.");return}let Ee=Ne.get(S).__webglFramebuffer;if(S.isWebGLCubeRenderTarget&&Le!==void 0&&(Ee=Ee[Le],Array.isArray(Ee)&&(Ee=Ee[0])),Ee){xe.bindFramebuffer(O.FRAMEBUFFER,Ee);try{let Pe=S.textures[pe],Ye=Pe.format,rt=Pe.type;S.textures.length>1&&O.readBuffer(O.COLOR_ATTACHMENT0+pe);let Ce=n0(Pe);if(Ce.__formatReadable===!1){We("WebGLRenderer.readRenderTargetPixels: renderTarget is not in RGBA or implementation defined format.");return}if(Ce.__typeReadable===!1){We("WebGLRenderer.readRenderTargetPixels: renderTarget is not in UnsignedByteType or implementation defined type.");return}U>=0&&U<=S.width-H&&q>=0&&q<=S.height-V&&O.readPixels(U,q,H,V,ae.convert(Ye),ae.convert(rt),me)}finally{let Pe=se!==null?Ne.get(se).__webglFramebuffer:null;xe.bindFramebuffer(O.FRAMEBUFFER,Pe)}}},this.readRenderTargetPixelsAsync=async function(S,U,q,H,V,me,Le,pe=0){if(!(S&&S.isWebGLRenderTarget))throw new Error("THREE.WebGLRenderer.readRenderTargetPixels: renderTarget is not THREE.WebGLRenderTarget.");let Ee=Ne.get(S).__webglFramebuffer;if(S.isWebGLCubeRenderTarget&&Le!==void 0&&(Ee=Ee[Le],Array.isArray(Ee)&&(Ee=Ee[0])),Ee)if(U>=0&&U<=S.width-H&&q>=0&&q<=S.height-V){xe.bindFramebuffer(O.FRAMEBUFFER,Ee);let Pe=S.textures[pe],Ye=Pe.format,rt=Pe.type;S.textures.length>1&&O.readBuffer(O.COLOR_ATTACHMENT0+pe);let Ce=n0(Pe);if(Ce.__formatReadable===!1)throw new Error("THREE.WebGLRenderer.readRenderTargetPixelsAsync: renderTarget is not in RGBA or implementation defined format.");if(Ce.__typeReadable===!1)throw new Error("THREE.WebGLRenderer.readRenderTargetPixelsAsync: renderTarget is not in UnsignedByteType or implementation defined type.");let ot=O.createBuffer();O.bindBuffer(O.PIXEL_PACK_BUFFER,ot),O.bufferData(O.PIXEL_PACK_BUFFER,me.byteLength,O.STREAM_READ),O.readPixels(U,q,H,V,ae.convert(Ye),ae.convert(rt),0),O.bindBuffer(O.PIXEL_PACK_BUFFER,null);let Zt=se!==null?Ne.get(se).__webglFramebuffer:null;xe.bindFramebuffer(O.FRAMEBUFFER,Zt);let It=O.fenceSync(O.SYNC_GPU_COMMANDS_COMPLETE,0);return O.flush(),await Pg(O,It,4),O.bindBuffer(O.PIXEL_PACK_BUFFER,ot),O.getBufferSubData(O.PIXEL_PACK_BUFFER,0,me),O.bindBuffer(O.PIXEL_PACK_BUFFER,null),O.deleteBuffer(ot),O.deleteSync(It),me}else throw new Error("THREE.WebGLRenderer.readRenderTargetPixelsAsync: requested read bounds are out of range.")},this.copyFramebufferToTexture=function(S,U=null,q=0){let H=Math.pow(2,-q),V=Math.floor(S.image.width*H),me=Math.floor(S.image.height*H),Le=U!==null?U.x:0,pe=U!==null?U.y:0;Xe.setTexture2D(S,0),O.copyTexSubImage2D(O.TEXTURE_2D,q,0,0,Le,pe,V,me),xe.unbindTexture()},this.copyTextureToTexture=function(S,U,q=null,H=null,V=0,me=0){let Le,pe,Ee,Pe,Ye,rt,Ce,ot,Zt,It=S.isCompressedTexture?S.mipmaps[me]:S.image;if(q!==null)Le=q.max.x-q.min.x,pe=q.max.y-q.min.y,Ee=q.isBox3?q.max.z-q.min.z:1,Pe=q.min.x,Ye=q.min.y,rt=q.isBox3?q.min.z:0;else{let ut=Math.pow(2,-V);Le=Math.floor(It.width*ut),pe=Math.floor(It.height*ut),S.isDataArrayTexture?Ee=It.depth:S.isData3DTexture?Ee=Math.floor(It.depth*ut):Ee=1,Pe=0,Ye=0,rt=0}H!==null?(Ce=H.x,ot=H.y,Zt=H.z):(Ce=0,ot=0,Zt=0);let At=ae.convert(U.format),Tn=ae.convert(U.type),Ie;U.isData3DTexture?(Xe.setTexture3D(U,0),Ie=O.TEXTURE_3D):U.isDataArrayTexture||U.isCompressedArrayTexture?(Xe.setTexture2DArray(U,0),Ie=O.TEXTURE_2D_ARRAY):(Xe.setTexture2D(U,0),Ie=O.TEXTURE_2D),xe.activeTexture(O.TEXTURE0),xe.pixelStorei(O.UNPACK_FLIP_Y_WEBGL,U.flipY),xe.pixelStorei(O.UNPACK_PREMULTIPLY_ALPHA_WEBGL,U.premultiplyAlpha),xe.pixelStorei(O.UNPACK_ALIGNMENT,U.unpackAlignment);let Fn=xe.getParameter(O.UNPACK_ROW_LENGTH),mt=xe.getParameter(O.UNPACK_IMAGE_HEIGHT),_r=xe.getParameter(O.UNPACK_SKIP_PIXELS),wn=xe.getParameter(O.UNPACK_SKIP_ROWS),sc=xe.getParameter(O.UNPACK_SKIP_IMAGES);xe.pixelStorei(O.UNPACK_ROW_LENGTH,It.width),xe.pixelStorei(O.UNPACK_IMAGE_HEIGHT,It.height),xe.pixelStorei(O.UNPACK_SKIP_PIXELS,Pe),xe.pixelStorei(O.UNPACK_SKIP_ROWS,Ye),xe.pixelStorei(O.UNPACK_SKIP_IMAGES,rt);let Xs=S.isDataArrayTexture||S.isData3DTexture,vr=U.isDataArrayTexture||U.isData3DTexture;if(S.isDepthTexture){let ut=Ne.get(S),xn=Ne.get(U),Ai=Ne.get(ut.__renderTarget),Ft=Ne.get(xn.__renderTarget);xe.bindFramebuffer(O.READ_FRAMEBUFFER,Ai.__webglFramebuffer),xe.bindFramebuffer(O.DRAW_FRAMEBUFFER,Ft.__webglFramebuffer);for(let cn=0;cn<Ee;cn++)Xs&&(O.framebufferTextureLayer(O.READ_FRAMEBUFFER,O.COLOR_ATTACHMENT0,Ne.get(S).__webglTexture,V,rt+cn),O.framebufferTextureLayer(O.DRAW_FRAMEBUFFER,O.COLOR_ATTACHMENT0,Ne.get(U).__webglTexture,me,Zt+cn)),O.blitFramebuffer(Pe,Ye,Pe+Le,Ye+pe,Ce,ot,Ce+Le,ot+pe,O.DEPTH_BUFFER_BIT,O.NEAREST);xe.bindFramebuffer(O.READ_FRAMEBUFFER,null),xe.bindFramebuffer(O.DRAW_FRAMEBUFFER,null)}else if(V!==0||S.isRenderTargetTexture||Ne.has(S)){let ut=Ne.get(S),xn=Ne.get(U);xe.bindFramebuffer(O.READ_FRAMEBUFFER,P),xe.bindFramebuffer(O.DRAW_FRAMEBUFFER,X);for(let Ai=0;Ai<Ee;Ai++)Xs?O.framebufferTextureLayer(O.READ_FRAMEBUFFER,O.COLOR_ATTACHMENT0,ut.__webglTexture,V,rt+Ai):O.framebufferTexture2D(O.READ_FRAMEBUFFER,O.COLOR_ATTACHMENT0,O.TEXTURE_2D,ut.__webglTexture,V),vr?O.framebufferTextureLayer(O.DRAW_FRAMEBUFFER,O.COLOR_ATTACHMENT0,xn.__webglTexture,me,Zt+Ai):O.framebufferTexture2D(O.DRAW_FRAMEBUFFER,O.COLOR_ATTACHMENT0,O.TEXTURE_2D,xn.__webglTexture,me),V!==0?O.blitFramebuffer(Pe,Ye,Pe+Le,Ye+pe,Ce,ot,Ce+Le,ot+pe,O.COLOR_BUFFER_BIT,O.NEAREST):vr?O.copyTexSubImage3D(Ie,me,Ce,ot,Zt+Ai,Pe,Ye,Le,pe):O.copyTexSubImage2D(Ie,me,Ce,ot,Pe,Ye,Le,pe);xe.bindFramebuffer(O.READ_FRAMEBUFFER,null),xe.bindFramebuffer(O.DRAW_FRAMEBUFFER,null)}else vr?S.isDataTexture||S.isData3DTexture?O.texSubImage3D(Ie,me,Ce,ot,Zt,Le,pe,Ee,At,Tn,It.data):U.isCompressedArrayTexture?O.compressedTexSubImage3D(Ie,me,Ce,ot,Zt,Le,pe,Ee,At,It.data):O.texSubImage3D(Ie,me,Ce,ot,Zt,Le,pe,Ee,At,Tn,It):S.isDataTexture?O.texSubImage2D(O.TEXTURE_2D,me,Ce,ot,Le,pe,At,Tn,It.data):S.isCompressedTexture?O.compressedTexSubImage2D(O.TEXTURE_2D,me,Ce,ot,It.width,It.height,At,It.data):O.texSubImage2D(O.TEXTURE_2D,me,Ce,ot,Le,pe,At,Tn,It);xe.pixelStorei(O.UNPACK_ROW_LENGTH,Fn),xe.pixelStorei(O.UNPACK_IMAGE_HEIGHT,mt),xe.pixelStorei(O.UNPACK_SKIP_PIXELS,_r),xe.pixelStorei(O.UNPACK_SKIP_ROWS,wn),xe.pixelStorei(O.UNPACK_SKIP_IMAGES,sc),me===0&&U.generateMipmaps===!0&&U.mipmapsAutoUpdate===!0&&O.generateMipmap(Ie),xe.unbindTexture()},this.initRenderTarget=function(S){Ne.get(S).__webglFramebuffer===void 0&&Xe.setupRenderTarget(S)},this.initTexture=function(S){S.isCubeTexture?Xe.setTextureCube(S,0):S.isData3DTexture?Xe.setTexture3D(S,0):S.isDataArrayTexture||S.isCompressedArrayTexture?Xe.setTexture2DArray(S,0):Xe.setTexture2D(S,0),xe.unbindTexture()},this.resetState=function(){Y=0,z=0,se=null,xe.reset(),le.reset()},typeof __THREE_DEVTOOLS__<"u"&&__THREE_DEVTOOLS__.dispatchEvent(new CustomEvent("observe",{detail:this}))}get coordinateSystem(){return pi}get outputColorSpace(){return this._outputColorSpace}set outputColorSpace(e){this._outputColorSpace=e;let t=this.getContext();t.drawingBufferColorSpace=tt._getDrawingBufferColorSpace(e),t.unpackColorSpace=tt._getUnpackColorSpace()}};function Xf(n,e){if(e===mf)return console.warn("THREE.BufferGeometryUtils.toTrianglesDrawMode(): Geometry already defined as triangles."),n;if(e===Go||e===yl){let t=n.getIndex();if(t===null){let r=[],o=n.getAttribute("position");if(o!==void 0){for(let a=0;a<o.count;a++)r.push(a);n.setIndex(r),t=n.getIndex()}else return console.error("THREE.BufferGeometryUtils.toTrianglesDrawMode(): Undefined position attribute. Processing not possible."),n}let i=t.count-2,s=[];if(e===Go)for(let r=1;r<=i;r++)s.push(t.getX(0)),s.push(t.getX(r)),s.push(t.getX(r+1));else for(let r=0;r<i;r++)r%2===0?(s.push(t.getX(r)),s.push(t.getX(r+1)),s.push(t.getX(r+2))):(s.push(t.getX(r+2)),s.push(t.getX(r+1)),s.push(t.getX(r)));return s.length/3!==i&&console.error("THREE.BufferGeometryUtils.toTrianglesDrawMode(): Unable to generate correct amount of triangles."),n.setIndex(s),n.clearGroups(),n}else return console.error("THREE.BufferGeometryUtils.toTrianglesDrawMode(): Unknown draw mode:",e),n}function g_(n){let e=new Map,t=new Map,i=n.clone();return __(n,i,function(s,r){e.set(r,s),t.set(s,r)}),i.traverse(function(s){if(!s.isSkinnedMesh)return;let r=s,o=e.get(s),a=o.skeleton.bones;r.skeleton=o.skeleton.clone(),r.bindMatrix.copy(o.bindMatrix),r.skeleton.bones=a.map(function(l){return t.get(l)}),r.bind(r.skeleton,r.bindMatrix)}),i}function __(n,e,t){t(n,e);for(let i=0;i<n.children.length;i++)__(n.children[i],e.children[i],t)}var tu=class extends Ji{constructor(e){super(e),this.dracoLoader=null,this.ktx2Loader=null,this.meshoptDecoder=null,this.pluginCallbacks=[],this.register(function(t){return new Jf(t)}),this.register(function(t){return new Qf(t)}),this.register(function(t){return new ep(t)}),this.register(function(t){return new cp(t)}),this.register(function(t){return new hp(t)}),this.register(function(t){return new up(t)}),this.register(function(t){return new np(t)}),this.register(function(t){return new ip(t)}),this.register(function(t){return new sp(t)}),this.register(function(t){return new rp(t)}),this.register(function(t){return new Kf(t)}),this.register(function(t){return new op(t)}),this.register(function(t){return new tp(t)}),this.register(function(t){return new lp(t)}),this.register(function(t){return new ap(t)}),this.register(function(t){return new $f(t)}),this.register(function(t){return new nu(t,it.EXT_MESHOPT_COMPRESSION)}),this.register(function(t){return new nu(t,it.KHR_MESHOPT_COMPRESSION)}),this.register(function(t){return new dp(t)})}load(e,t,i,s){let r=this,o;if(this.resourcePath!=="")o=this.resourcePath;else if(this.path!==""){let c=Ds.extractUrlBase(e);o=Ds.resolveURL(c,this.path)}else o=Ds.extractUrlBase(e);this.manager.itemStart(e);let a=function(c){s?s(c):console.error(c),r.manager.itemError(e),r.manager.itemEnd(e)},l=new No(this.manager);l.setPriority(this.priority),l.setCache(this.cache),l.setPath(this.path),l.setResponseType("arraybuffer"),l.setRequestHeader(this.requestHeader),l.setWithCredentials(this.withCredentials),l.load(e,function(c){try{r.parse(c,o,function(h){t(h),r.manager.itemEnd(e)},a)}catch(h){a(h)}},i,a)}setDRACOLoader(e){return this.dracoLoader=e,this}setKTX2Loader(e){return this.ktx2Loader=e,this}setMeshoptDecoder(e){return this.meshoptDecoder=e,this}register(e){return this.pluginCallbacks.indexOf(e)===-1&&this.pluginCallbacks.push(e),this}unregister(e){return this.pluginCallbacks.indexOf(e)!==-1&&this.pluginCallbacks.splice(this.pluginCallbacks.indexOf(e),1),this}parse(e,t,i,s){let r,o={},a={},l=new TextDecoder;if(typeof e=="string")r=JSON.parse(e);else if(e instanceof ArrayBuffer)if(l.decode(new Uint8Array(e,0,4))===E_){try{o[it.KHR_BINARY_GLTF]=new fp(e)}catch(d){s&&s(d);return}r=JSON.parse(o[it.KHR_BINARY_GLTF].content)}else r=JSON.parse(l.decode(e));else r=e;if(r.asset===void 0||r.asset.version[0]<2){s&&s(new Error("THREE.GLTFLoader: Unsupported asset. glTF versions >=2.0 are supported."));return}let c=new yp(r,{path:t||this.resourcePath||"",crossOrigin:this.crossOrigin,priority:this.priority,cache:this.cache,withCredentials:this.withCredentials,requestHeader:this.requestHeader,manager:this.manager,ktx2Loader:this.ktx2Loader,meshoptDecoder:this.meshoptDecoder});c.fileLoader.setRequestHeader(this.requestHeader);for(let h=0;h<this.pluginCallbacks.length;h++){let d=this.pluginCallbacks[h](c);d.name||console.error("THREE.GLTFLoader: Invalid plugin found: missing name"),a[d.name]=d,o[d.name]=!0}if(r.extensionsUsed)for(let h=0;h<r.extensionsUsed.length;++h){let d=r.extensionsUsed[h],u=r.extensionsRequired||[];switch(d){case it.KHR_MATERIALS_UNLIT:o[d]=new Zf;break;case it.KHR_DRACO_MESH_COMPRESSION:o[d]=new pp(r,this.dracoLoader);break;case it.KHR_TEXTURE_TRANSFORM:o[d]=new mp;break;case it.KHR_MESH_QUANTIZATION:o[d]=new gp;break;default:u.indexOf(d)>=0&&a[d]===void 0&&console.warn('THREE.GLTFLoader: Unknown extension "'+d+'".')}}c.setExtensions(o),c.setPlugins(a),c.parse(i,s)}parseAsync(e,t){let i=this;return new Promise(function(s,r){i.parse(e,t,s,r)})}};function A1(){let n={};return{get:function(e){return n[e]},add:function(e,t){n[e]=t},remove:function(e){delete n[e]},removeAll:function(){n={}}}}function Bt(n,e,t){let i=n.json.materials[e];return i.extensions&&i.extensions[t]?i.extensions[t]:null}var it={KHR_BINARY_GLTF:"KHR_binary_glTF",KHR_DRACO_MESH_COMPRESSION:"KHR_draco_mesh_compression",KHR_LIGHTS_PUNCTUAL:"KHR_lights_punctual",KHR_MATERIALS_CLEARCOAT:"KHR_materials_clearcoat",KHR_MATERIALS_DIFFUSE_ROUGHNESS:"KHR_materials_diffuse_roughness",KHR_MATERIALS_DISPERSION:"KHR_materials_dispersion",KHR_MATERIALS_IOR:"KHR_materials_ior",KHR_MATERIALS_SHEEN:"KHR_materials_sheen",KHR_MATERIALS_SPECULAR:"KHR_materials_specular",KHR_MATERIALS_TRANSMISSION:"KHR_materials_transmission",KHR_MATERIALS_IRIDESCENCE:"KHR_materials_iridescence",KHR_MATERIALS_ANISOTROPY:"KHR_materials_anisotropy",KHR_MATERIALS_UNLIT:"KHR_materials_unlit",KHR_MATERIALS_VOLUME:"KHR_materials_volume",KHR_TEXTURE_BASISU:"KHR_texture_basisu",KHR_TEXTURE_TRANSFORM:"KHR_texture_transform",KHR_MESH_QUANTIZATION:"KHR_mesh_quantization",KHR_MATERIALS_EMISSIVE_STRENGTH:"KHR_materials_emissive_strength",EXT_MATERIALS_BUMP:"EXT_materials_bump",EXT_TEXTURE_WEBP:"EXT_texture_webp",EXT_TEXTURE_AVIF:"EXT_texture_avif",EXT_MESHOPT_COMPRESSION:"EXT_meshopt_compression",KHR_MESHOPT_COMPRESSION:"KHR_meshopt_compression",EXT_MESH_GPU_INSTANCING:"EXT_mesh_gpu_instancing"},$f=class{constructor(e){this.parser=e,this.name=it.KHR_LIGHTS_PUNCTUAL,this.cache={refs:{},uses:{}}}_markDefs(){let e=this.parser,t=this.parser.json.nodes||[];for(let i=0,s=t.length;i<s;i++){let r=t[i];r.extensions&&r.extensions[this.name]&&r.extensions[this.name].light!==void 0&&e._addNodeRef(this.cache,r.extensions[this.name].light)}}_loadLight(e){let t=this.parser,i="light:"+e,s=t.cache.get(i);if(s)return s;let r=t.json,l=((r.extensions&&r.extensions[this.name]||{}).lights||[])[e],c,h=new _e(16777215);l.color!==void 0&&h.setRGB(l.color[0],l.color[1],l.color[2],kn);let d=l.range!==void 0?l.range:0;switch(l.type){case"directional":c=new Nr(h),c.target.position.set(0,0,-1),c.add(c.target);break;case"point":c=new rl(h),c.distance=d;break;case"spot":c=new sl(h),c.distance=d,l.spot=l.spot||{},l.spot.innerConeAngle=l.spot.innerConeAngle!==void 0?l.spot.innerConeAngle:0,l.spot.outerConeAngle=l.spot.outerConeAngle!==void 0?l.spot.outerConeAngle:Math.PI/4,c.angle=l.spot.outerConeAngle,c.penumbra=1-l.spot.innerConeAngle/l.spot.outerConeAngle,c.target.position.set(0,0,-1),c.add(c.target);break;default:throw new Error("THREE.GLTFLoader: Unexpected light type: "+l.type)}return c.position.set(0,0,0),rs(c,l),l.intensity!==void 0&&(c.intensity=l.intensity),c.name=t.createUniqueName(l.name||"light_"+e),s=Promise.resolve(c),t.cache.add(i,s),s}getDependency(e,t){if(e==="light")return this._loadLight(t)}createNodeAttachment(e){let t=this,i=this.parser,r=i.json.nodes[e],a=(r.extensions&&r.extensions[this.name]||{}).light;return a===void 0?null:this._loadLight(a).then(function(l){return i._getNodeRef(t.cache,a,l)})}},Zf=class{constructor(){this.name=it.KHR_MATERIALS_UNLIT}getMaterialType(){return bt}extendParams(e,t,i){let s=[];e.color=new _e(1,1,1),e.opacity=1;let r=t.pbrMetallicRoughness;if(r){if(Array.isArray(r.baseColorFactor)){let o=r.baseColorFactor;e.color.setRGB(o[0],o[1],o[2],kn),e.opacity=o[3]}r.baseColorTexture!==void 0&&s.push(i.assignTexture(e,"map",r.baseColorTexture,Nt))}return Promise.all(s)}},Kf=class{constructor(e){this.parser=e,this.name=it.KHR_MATERIALS_EMISSIVE_STRENGTH}extendMaterialParams(e,t){let i=Bt(this.parser,e,this.name);return i===null||i.emissiveStrength!==void 0&&(t.emissiveIntensity=i.emissiveStrength),Promise.resolve()}},Jf=class{constructor(e){this.parser=e,this.name=it.KHR_MATERIALS_CLEARCOAT}getMaterialType(e){return Bt(this.parser,e,this.name)!==null?zn:null}extendMaterialParams(e,t){let i=Bt(this.parser,e,this.name);if(i===null)return Promise.resolve();let s=[];if(i.clearcoatFactor!==void 0&&(t.clearcoat=i.clearcoatFactor),i.clearcoatTexture!==void 0&&s.push(this.parser.assignTexture(t,"clearcoatMap",i.clearcoatTexture)),i.clearcoatRoughnessFactor!==void 0&&(t.clearcoatRoughness=i.clearcoatRoughnessFactor),i.clearcoatRoughnessTexture!==void 0&&s.push(this.parser.assignTexture(t,"clearcoatRoughnessMap",i.clearcoatRoughnessTexture)),i.clearcoatNormalTexture!==void 0&&(s.push(this.parser.assignTexture(t,"clearcoatNormalMap",i.clearcoatNormalTexture)),i.clearcoatNormalTexture.scale!==void 0)){let r=i.clearcoatNormalTexture.scale;t.clearcoatNormalScale=new ye(r,r)}return Promise.all(s)}},Qf=class{constructor(e){this.parser=e,this.name=it.KHR_MATERIALS_DIFFUSE_ROUGHNESS}getMaterialType(e){return Bt(this.parser,e,this.name)!==null?zn:null}extendMaterialParams(e,t){let i=Bt(this.parser,e,this.name);if(i===null)return Promise.resolve();let s=[];return t.diffuseRoughness=i.diffuseRoughnessFactor!==void 0?i.diffuseRoughnessFactor:0,i.diffuseRoughnessTexture!==void 0&&s.push(this.parser.assignTexture(t,"diffuseRoughnessMap",i.diffuseRoughnessTexture)),Promise.all(s)}},ep=class{constructor(e){this.parser=e,this.name=it.KHR_MATERIALS_DISPERSION}getMaterialType(e){return Bt(this.parser,e,this.name)!==null?zn:null}extendMaterialParams(e,t){let i=Bt(this.parser,e,this.name);return i===null||(t.dispersion=i.dispersion!==void 0?i.dispersion:0),Promise.resolve()}},tp=class{constructor(e){this.parser=e,this.name=it.KHR_MATERIALS_IRIDESCENCE}getMaterialType(e){return Bt(this.parser,e,this.name)!==null?zn:null}extendMaterialParams(e,t){let i=Bt(this.parser,e,this.name);if(i===null)return Promise.resolve();let s=[];return i.iridescenceFactor!==void 0&&(t.iridescence=i.iridescenceFactor),i.iridescenceTexture!==void 0&&s.push(this.parser.assignTexture(t,"iridescenceMap",i.iridescenceTexture)),i.iridescenceIor!==void 0&&(t.iridescenceIOR=i.iridescenceIor),i.iridescenceThicknessMinimum!==void 0&&(t.iridescenceThicknessMinimum=i.iridescenceThicknessMinimum),i.iridescenceThicknessMaximum!==void 0&&(t.iridescenceThicknessMaximum=i.iridescenceThicknessMaximum),i.iridescenceThicknessTexture!==void 0&&s.push(this.parser.assignTexture(t,"iridescenceThicknessMap",i.iridescenceThicknessTexture)),Promise.all(s)}},np=class{constructor(e){this.parser=e,this.name=it.KHR_MATERIALS_SHEEN}getMaterialType(e){return Bt(this.parser,e,this.name)!==null?zn:null}extendMaterialParams(e,t){let i=Bt(this.parser,e,this.name);if(i===null)return Promise.resolve();let s=[];if(t.sheenColor=new _e(0,0,0),t.sheenRoughness=0,t.sheen=1,i.sheenColorFactor!==void 0){let r=i.sheenColorFactor;t.sheenColor.setRGB(r[0],r[1],r[2],kn)}return i.sheenRoughnessFactor!==void 0&&(t.sheenRoughness=i.sheenRoughnessFactor),i.sheenColorTexture!==void 0&&s.push(this.parser.assignTexture(t,"sheenColorMap",i.sheenColorTexture,Nt)),i.sheenRoughnessTexture!==void 0&&s.push(this.parser.assignTexture(t,"sheenRoughnessMap",i.sheenRoughnessTexture)),Promise.all(s)}},ip=class{constructor(e){this.parser=e,this.name=it.KHR_MATERIALS_TRANSMISSION}getMaterialType(e){return Bt(this.parser,e,this.name)!==null?zn:null}extendMaterialParams(e,t){let i=Bt(this.parser,e,this.name);if(i===null)return Promise.resolve();let s=[];return i.transmissionFactor!==void 0&&(t.transmission=i.transmissionFactor),i.transmissionTexture!==void 0&&s.push(this.parser.assignTexture(t,"transmissionMap",i.transmissionTexture)),Promise.all(s)}},sp=class{constructor(e){this.parser=e,this.name=it.KHR_MATERIALS_VOLUME}getMaterialType(e){return Bt(this.parser,e,this.name)!==null?zn:null}extendMaterialParams(e,t){let i=Bt(this.parser,e,this.name);if(i===null)return Promise.resolve();let s=[];t.thickness=i.thicknessFactor!==void 0?i.thicknessFactor:0,i.thicknessTexture!==void 0&&s.push(this.parser.assignTexture(t,"thicknessMap",i.thicknessTexture)),t.attenuationDistance=i.attenuationDistance||1/0;let r=i.attenuationColor||[1,1,1];return t.attenuationColor=new _e().setRGB(r[0],r[1],r[2],kn),Promise.all(s)}},rp=class{constructor(e){this.parser=e,this.name=it.KHR_MATERIALS_IOR}getMaterialType(e){return Bt(this.parser,e,this.name)!==null?zn:null}extendMaterialParams(e,t){let i=Bt(this.parser,e,this.name);return i===null||(t.ior=i.ior!==void 0?i.ior:1.5,t.ior===0&&(t.ior=1e3)),Promise.resolve()}},op=class{constructor(e){this.parser=e,this.name=it.KHR_MATERIALS_SPECULAR}getMaterialType(e){return Bt(this.parser,e,this.name)!==null?zn:null}extendMaterialParams(e,t){let i=Bt(this.parser,e,this.name);if(i===null)return Promise.resolve();let s=[];t.specularIntensity=i.specularFactor!==void 0?i.specularFactor:1,i.specularTexture!==void 0&&s.push(this.parser.assignTexture(t,"specularIntensityMap",i.specularTexture));let r=i.specularColorFactor||[1,1,1];return t.specularColor=new _e().setRGB(r[0],r[1],r[2],kn),i.specularColorTexture!==void 0&&s.push(this.parser.assignTexture(t,"specularColorMap",i.specularColorTexture,Nt)),Promise.all(s)}},ap=class{constructor(e){this.parser=e,this.name=it.EXT_MATERIALS_BUMP}getMaterialType(e){return Bt(this.parser,e,this.name)!==null?zn:null}extendMaterialParams(e,t){let i=Bt(this.parser,e,this.name);if(i===null)return Promise.resolve();let s=[];return t.bumpScale=i.bumpFactor!==void 0?i.bumpFactor:1,i.bumpTexture!==void 0&&s.push(this.parser.assignTexture(t,"bumpMap",i.bumpTexture)),Promise.all(s)}},lp=class{constructor(e){this.parser=e,this.name=it.KHR_MATERIALS_ANISOTROPY}getMaterialType(e){return Bt(this.parser,e,this.name)!==null?zn:null}extendMaterialParams(e,t){let i=Bt(this.parser,e,this.name);if(i===null)return Promise.resolve();let s=[];return i.anisotropyStrength!==void 0&&(t.anisotropy=i.anisotropyStrength),i.anisotropyRotation!==void 0&&(t.anisotropyRotation=i.anisotropyRotation),i.anisotropyTexture!==void 0&&s.push(this.parser.assignTexture(t,"anisotropyMap",i.anisotropyTexture)),Promise.all(s)}},cp=class{constructor(e){this.parser=e,this.name=it.KHR_TEXTURE_BASISU}loadTexture(e){let t=this.parser,i=t.json,s=i.textures[e];if(!s.extensions||!s.extensions[this.name])return null;let r=s.extensions[this.name],o=t.options.ktx2Loader;if(!o){if(i.extensionsRequired&&i.extensionsRequired.indexOf(this.name)>=0)throw new Error("THREE.GLTFLoader: setKTX2Loader must be called before loading KTX2 textures");return null}return t.loadTextureImage(e,r.source,o)}},hp=class{constructor(e){this.parser=e,this.name=it.EXT_TEXTURE_WEBP}loadTexture(e){let t=this.name,i=this.parser,s=i.json,r=s.textures[e];if(!r.extensions||!r.extensions[t])return null;let o=r.extensions[t],a=s.images[o.source],l=i.textureLoader;if(a.uri){let c=i.options.manager.getHandler(a.uri);c!==null&&(l=c)}return i.loadTextureImage(e,o.source,l)}},up=class{constructor(e){this.parser=e,this.name=it.EXT_TEXTURE_AVIF}loadTexture(e){let t=this.name,i=this.parser,s=i.json,r=s.textures[e];if(!r.extensions||!r.extensions[t])return null;let o=r.extensions[t],a=s.images[o.source],l=i.textureLoader;if(a.uri){let c=i.options.manager.getHandler(a.uri);c!==null&&(l=c)}return i.loadTextureImage(e,o.source,l)}},nu=class{constructor(e,t){this.name=t,this.parser=e}loadBufferView(e){let t=this.parser.json,i=t.bufferViews[e];if(i.extensions&&i.extensions[this.name]){let s=i.extensions[this.name],r=this.parser.getDependency("buffer",s.buffer),o=this.parser.options.meshoptDecoder;if(!o||!o.supported){if(t.extensionsRequired&&t.extensionsRequired.indexOf(this.name)>=0)throw new Error("THREE.GLTFLoader: setMeshoptDecoder must be called before loading compressed files");return null}return r.then(function(a){let l=s.byteOffset||0,c=s.byteLength||0,h=s.count,d=s.byteStride,u=new Uint8Array(a,l,c);return o.decodeGltfBufferAsync?o.decodeGltfBufferAsync(h,d,u,s.mode,s.filter).then(function(f){return f.buffer}):o.ready.then(function(){let f=new ArrayBuffer(h*d);return o.decodeGltfBuffer(new Uint8Array(f),h,d,u,s.mode,s.filter),f})})}else return null}},dp=class{constructor(e){this.name=it.EXT_MESH_GPU_INSTANCING,this.parser=e}createNodeMesh(e){let t=this.parser.json,i=t.nodes[e];if(!i.extensions||!i.extensions[this.name]||i.mesh===void 0)return null;let s=t.meshes[i.mesh];for(let c of s.primitives)if(c.mode!==xi.TRIANGLES&&c.mode!==xi.TRIANGLE_STRIP&&c.mode!==xi.TRIANGLE_FAN&&c.mode!==void 0)return null;let o=i.extensions[this.name].attributes,a=[],l={};for(let c in o)a.push(this.parser.getDependency("accessor",o[c]).then(h=>(l[c]=h,l[c])));return a.length<1?null:(a.push(this.parser.createNodeMesh(e)),Promise.all(a).then(c=>{let h=c.pop(),d=h.isGroup?h.children:[h],u=c[0].count,f=[];for(let p of d){let _=new Re,m=new w,g=new ie,x=new w(1,1,1),b=new qa(p.geometry,p.material,u);for(let A=0;A<u;A++)l.TRANSLATION&&m.fromBufferAttribute(l.TRANSLATION,A),l.ROTATION&&g.fromBufferAttribute(l.ROTATION,A),l.SCALE&&x.fromBufferAttribute(l.SCALE,A),b.setMatrixAt(A,_.compose(m,g,x));let M=null;for(let A in l)if(A==="_COLOR_0"){let T=l[A];b.instanceColor=new Ls(T.array,T.itemSize,T.normalized)}else if(A!=="TRANSLATION"&&A!=="ROTATION"&&A!=="SCALE"){if(M===null){let v=b.geometry;M=new Ke,M.name=v.name;for(let E in v.attributes)M.setAttribute(E,v.attributes[E]);for(let E in v.morphAttributes)M.morphAttributes[E]=v.morphAttributes[E];v.index!==null&&M.setIndex(v.index),M.morphTargetsRelative=v.morphTargetsRelative;for(let E of v.groups)M.addGroup(E.start,E.count,E.materialIndex);v.boundingBox!==null&&(M.boundingBox=v.boundingBox.clone()),v.boundingSphere!==null&&(M.boundingSphere=v.boundingSphere.clone()),M.drawRange.start=v.drawRange.start,M.drawRange.count=v.drawRange.count,M.userData=Object.assign({},v.userData),b.geometry=M}let T=l[A];M.setAttribute(A,new Ls(T.array,T.itemSize,T.normalized))}lt.prototype.copy.call(b,p),this.parser.assignFinalMaterial(b),f.push(b)}return h.isGroup?(h.clear(),h.add(...f),h):f[0]}))}},E_="glTF",Tl=12,v_={JSON:1313821514,BIN:5130562},fp=class{constructor(e){this.name=it.KHR_BINARY_GLTF,this.content=null,this.body=null;let t=new DataView(e,0,Tl),i=new TextDecoder;if(this.header={magic:i.decode(new Uint8Array(e.slice(0,4))),version:t.getUint32(4,!0),length:t.getUint32(8,!0)},this.header.magic!==E_)throw new Error("THREE.GLTFLoader: Unsupported glTF-Binary header.");if(this.header.version<2)throw new Error("THREE.GLTFLoader: Legacy binary file detected.");let s=this.header.length-Tl,r=new DataView(e,Tl),o=0;for(;o<s;){let a=r.getUint32(o,!0);o+=4;let l=r.getUint32(o,!0);if(o+=4,l===v_.JSON){let c=new Uint8Array(e,Tl+o,a);this.content=i.decode(c)}else if(l===v_.BIN){let c=Tl+o;this.body=e.slice(c,c+a)}o+=a}if(this.content===null)throw new Error("THREE.GLTFLoader: JSON content not found.")}},pp=class{constructor(e,t){if(!t)throw new Error("THREE.GLTFLoader: No DRACOLoader instance provided.");this.name=it.KHR_DRACO_MESH_COMPRESSION,this.json=e,this.dracoLoader=t,this.dracoLoader.preload()}decodePrimitive(e,t){let i=this.json,s=this.dracoLoader,r=e.extensions[this.name].bufferView,o=e.extensions[this.name].attributes,a={},l={},c={};for(let h in o){let d=vp[h]||h.toLowerCase();a[d]=o[h]}for(let h in e.attributes){let d=vp[h]||h.toLowerCase();if(o[h]!==void 0){let u=i.accessors[e.attributes[h]],f=jo[u.componentType];c[d]=f.name,l[d]=u.normalized===!0}}return t.getDependency("bufferView",r).then(function(h){return new Promise(function(d,u){s.decodeDracoFile(h,function(f){for(let p in f.attributes){let _=f.attributes[p],m=l[p];m!==void 0&&(_.normalized=m)}d(f)},a,c,kn,u)})})}},mp=class{constructor(){this.name=it.KHR_TEXTURE_TRANSFORM}extendTexture(e,t){if((t.texCoord===void 0||t.texCoord===e.channel)&&t.offset===void 0&&t.rotation===void 0&&t.scale===void 0)return e;if(e=e.clone(),t.texCoord!==void 0&&(e.channel=t.texCoord),t.offset!==void 0&&e.offset.fromArray(t.offset),t.rotation!==void 0&&(e.rotation=t.rotation),t.scale!==void 0&&e.repeat.fromArray(t.scale),t.rotation!==void 0){let i=Math.cos(e.rotation),s=Math.sin(e.rotation);e.matrix.set(e.repeat.x*i,e.repeat.y*s,e.offset.x,-e.repeat.x*s,e.repeat.y*i,e.offset.y,0,0,1),e.matrixAutoUpdate=!1}return e.needsUpdate=!0,e}},gp=class{constructor(){this.name=it.KHR_MESH_QUANTIZATION}},iu=class extends Ki{constructor(e,t,i,s){super(e,t,i,s)}copySampleValue_(e){let t=this.resultBuffer,i=this.sampleValues,s=this.valueSize,r=e*s*3+s;for(let o=0;o!==s;o++)t[o]=i[r+o];return t}interpolate_(e,t,i,s){let r=this.resultBuffer,o=this.sampleValues,a=this.valueSize,l=a*2,c=a*3,h=s-t,d=(i-t)/h,u=d*d,f=u*d,p=e*c,_=p-c,m=-2*f+3*u,g=f-u,x=1-m,b=g-u+d;for(let M=0;M!==a;M++){let A=o[_+M+a],T=o[_+M+l]*h,v=o[p+M+a],E=o[p+M]*h;r[M]=x*A+b*T+m*v+g*E}return r}},R1=new ie,_p=class extends iu{interpolate_(e,t,i,s){let r=super.interpolate_(e,t,i,s);return R1.fromArray(r).normalize().toArray(r),r}},xi={FLOAT:5126,FLOAT_MAT3:35675,FLOAT_MAT4:35676,FLOAT_VEC2:35664,FLOAT_VEC3:35665,FLOAT_VEC4:35666,LINEAR:9729,REPEAT:10497,SAMPLER_2D:35678,POINTS:0,LINES:1,LINE_LOOP:2,LINE_STRIP:3,TRIANGLES:4,TRIANGLE_STRIP:5,TRIANGLE_FAN:6,UNSIGNED_BYTE:5121,UNSIGNED_SHORT:5123},jo={5120:Int8Array,5121:Uint8Array,5122:Int16Array,5123:Uint16Array,5125:Uint32Array,5126:Float32Array},x_={9728:Xt,9729:tn,9984:lh,9985:Vo,9986:Fr,9987:_i},y_={33071:fi,33648:bo,10497:Ii},qf={SCALAR:1,VEC2:2,VEC3:3,VEC4:4,MAT2:4,MAT3:9,MAT4:16},vp={POSITION:"position",NORMAL:"normal",TANGENT:"tangent",TEXCOORD_0:"uv",TEXCOORD_1:"uv1",TEXCOORD_2:"uv2",TEXCOORD_3:"uv3",COLOR_0:"color",WEIGHTS_0:"skinWeight",JOINTS_0:"skinIndex"},ar={scale:"scale",translation:"position",rotation:"quaternion",weights:"morphTargetInfluences"},L1={CUBICSPLINE:void 0,LINEAR:Ar,STEP:wr},Yf={OPAQUE:"OPAQUE",MASK:"MASK",BLEND:"BLEND"};function C1(n){return n.DefaultMaterial===void 0&&(n.DefaultMaterial=new sn({color:16777215,emissive:0,metalness:1,roughness:1,transparent:!1,depthTest:!0,side:Qi})),n.DefaultMaterial}function Hr(n,e,t){for(let i in t.extensions)n[i]===void 0&&(e.userData.gltfExtensions=e.userData.gltfExtensions||{},e.userData.gltfExtensions[i]=t.extensions[i])}function rs(n,e){e.extras!==void 0&&(typeof e.extras=="object"?Object.assign(n.userData,e.extras):console.warn("THREE.GLTFLoader: Ignoring primitive type .extras, "+e.extras))}function I1(n,e,t){let i=!1,s=!1,r=!1;for(let c=0,h=e.length;c<h;c++){let d=e[c];if(d.POSITION!==void 0&&(i=!0),d.NORMAL!==void 0&&(s=!0),d.COLOR_0!==void 0&&(r=!0),i&&s&&r)break}if(!i&&!s&&!r)return Promise.resolve(n);let o=[],a=[],l=[];for(let c=0,h=e.length;c<h;c++){let d=e[c];if(i){let u=d.POSITION!==void 0?t.getDependency("accessor",d.POSITION):n.attributes.position;o.push(u)}if(s){let u=d.NORMAL!==void 0?t.getDependency("accessor",d.NORMAL):n.attributes.normal;a.push(u)}if(r){let u=d.COLOR_0!==void 0?t.getDependency("accessor",d.COLOR_0):n.attributes.color;l.push(u)}}return Promise.all([Promise.all(o),Promise.all(a),Promise.all(l)]).then(function(c){let h=c[0],d=c[1],u=c[2];return i&&(n.morphAttributes.position=h),s&&(n.morphAttributes.normal=d),r&&(n.morphAttributes.color=u),n.morphTargetsRelative=!0,n})}function P1(n,e){if(n.updateMorphTargets(),e.weights!==void 0)for(let t=0,i=e.weights.length;t<i;t++)n.morphTargetInfluences[t]=e.weights[t];if(e.extras&&Array.isArray(e.extras.targetNames)){let t=e.extras.targetNames;if(n.morphTargetInfluences.length===t.length){n.morphTargetDictionary={};for(let i=0,s=t.length;i<s;i++)n.morphTargetDictionary[t[i]]=i}else console.warn("THREE.GLTFLoader: Invalid extras.targetNames length. Ignoring names.")}}function N1(n){let e,t=n.extensions&&n.extensions[it.KHR_DRACO_MESH_COMPRESSION];if(t?e="draco:"+t.bufferView+":"+t.indices+":"+jf(t.attributes):e=n.indices+":"+jf(n.attributes)+":"+n.mode,n.targets!==void 0)for(let i=0,s=n.targets.length;i<s;i++)e+=":"+jf(n.targets[i]);return e}function jf(n){let e="",t=Object.keys(n).sort();for(let i=0,s=t.length;i<s;i++)e+=t[i]+":"+n[t[i]]+";";return e}function xp(n){switch(n){case Int8Array:return 1/127;case Uint8Array:return 1/255;case Int16Array:return 1/32767;case Uint16Array:return 1/65535;default:throw new Error("THREE.GLTFLoader: Unsupported normalized accessor component type.")}}function U1(n){return n.search(/\.jpe?g($|\?)/i)>0||n.search(/^data\:image\/jpeg/)===0?"image/jpeg":n.search(/\.webp($|\?)/i)>0||n.search(/^data\:image\/webp/)===0?"image/webp":n.search(/\.ktx2($|\?)/i)>0||n.search(/^data\:image\/ktx2/)===0?"image/ktx2":"image/png"}var D1=new Re,yp=class{constructor(e={},t={}){this.json=e,this.extensions={},this.plugins={},this.options=t,this.cache=new A1,this.associations=new Map,this.primitiveCache={},this.nodeCache={},this.meshCache={refs:{},uses:{}},this.cameraCache={refs:{},uses:{}},this.lightCache={refs:{},uses:{}},this.sourceCache={},this.textureCache={},this.nodeNamesUsed={};let i=!1,s=-1,r=!1,o=-1;if(typeof navigator<"u"&&typeof navigator.userAgent<"u"){let a=navigator.userAgent;i=/^((?!chrome|android).)*safari/i.test(a)===!0;let l=a.match(/Version\/(\d+)/);s=i&&l?parseInt(l[1],10):-1,r=a.indexOf("Firefox")>-1,o=r?a.match(/Firefox\/([0-9]+)\./)[1]:-1}typeof createImageBitmap>"u"||i&&s<17||r&&o<98?(this.textureLoader=new tl(this.options.manager),this.textureLoader.setPriority(this.options.priority),this.textureLoader.setCache(this.options.cache)):(this.textureLoader=new ol(this.options.manager),this.textureLoader.setPriority(this.options.priority),this.textureLoader.setCache(this.options.cache)),this.textureLoader.setCrossOrigin(this.options.crossOrigin),this.textureLoader.setWithCredentials(this.options.withCredentials),this.textureLoader.setRequestHeader(this.options.requestHeader),this.fileLoader=new No(this.options.manager),this.fileLoader.setPriority(this.options.priority),this.fileLoader.setCache(this.options.cache),this.fileLoader.setResponseType("arraybuffer"),(this.options.withCredentials||this.options.crossOrigin==="use-credentials")&&this.fileLoader.setWithCredentials(!0)}setExtensions(e){this.extensions=e}setPlugins(e){this.plugins=e}parse(e,t){let i=this,s=this.json,r=this.extensions;this.cache.removeAll(),this.nodeCache={},this._invokeAll(function(o){return o._markDefs&&o._markDefs()}),Promise.all(this._invokeAll(function(o){return o.beforeRoot&&o.beforeRoot()})).then(function(){return Promise.all([i.getDependencies("scene"),i.getDependencies("animation"),i.getDependencies("camera")])}).then(function(o){let a={scene:o[0][s.scene||0],scenes:o[0],animations:o[1],cameras:o[2],asset:s.asset,parser:i,userData:{}};return Hr(r,a,s),rs(a,s),Promise.all(i._invokeAll(function(l){return l.afterRoot&&l.afterRoot(a)})).then(function(){for(let l of a.scenes)l.updateMatrixWorld();e(a)})}).catch(t)}_markDefs(){let e=this.json.nodes||[],t=this.json.skins||[],i=this.json.meshes||[];for(let s=0,r=t.length;s<r;s++){let o=t[s].joints;for(let a=0,l=o.length;a<l;a++)e[o[a]].isBone=!0}for(let s=0,r=e.length;s<r;s++){let o=e[s];o.mesh!==void 0&&(this._addNodeRef(this.meshCache,o.mesh),o.skin!==void 0&&(i[o.mesh].isSkinnedMesh=!0)),o.camera!==void 0&&this._addNodeRef(this.cameraCache,o.camera)}}_addNodeRef(e,t){t!==void 0&&(e.refs[t]===void 0&&(e.refs[t]=e.uses[t]=0),e.refs[t]++)}_getNodeRef(e,t,i){if(e.refs[t]<=1)return i;let s=i.clone(),r=(o,a)=>{let l=this.associations.get(o);l!=null&&this.associations.set(a,l);for(let[c,h]of o.children.entries())r(h,a.children[c])};return r(i,s),s.name+="_instance_"+e.uses[t]++,s}_invokeOne(e){let t=Object.values(this.plugins);t.push(this);for(let i=0;i<t.length;i++){let s=e(t[i]);if(s)return s}return null}_invokeAll(e){let t=Object.values(this.plugins);t.unshift(this);let i=[];for(let s=0;s<t.length;s++){let r=e(t[s]);r&&i.push(r)}return i}getDependency(e,t){let i=e+":"+t,s=this.cache.get(i);if(!s){switch(e){case"scene":s=this.loadScene(t);break;case"node":s=this._invokeOne(function(r){return r.loadNode&&r.loadNode(t)});break;case"mesh":s=this._invokeOne(function(r){return r.loadMesh&&r.loadMesh(t)});break;case"accessor":s=this.loadAccessor(t);break;case"bufferView":s=this._invokeOne(function(r){return r.loadBufferView&&r.loadBufferView(t)});break;case"buffer":s=this.loadBuffer(t);break;case"material":s=this._invokeOne(function(r){return r.loadMaterial&&r.loadMaterial(t)});break;case"texture":s=this._invokeOne(function(r){return r.loadTexture&&r.loadTexture(t)});break;case"skin":s=this.loadSkin(t);break;case"animation":s=this._invokeOne(function(r){return r.loadAnimation&&r.loadAnimation(t)});break;case"camera":s=this.loadCamera(t);break;default:if(s=this._invokeOne(function(r){return r!=this&&r.getDependency&&r.getDependency(e,t)}),!s)throw new Error("Unknown type: "+e);break}this.cache.add(i,s)}return s}getDependencies(e){let t=this.cache.get(e);if(!t){let i=this,s=this.json[e+(e==="mesh"?"es":"s")]||[];t=Promise.all(s.map(function(r,o){return i.getDependency(e,o)})),this.cache.add(e,t)}return t}loadBuffer(e){let t=this.json.buffers[e],i=this.fileLoader;if(t.type&&t.type!=="arraybuffer")throw new Error("THREE.GLTFLoader: "+t.type+" buffer type is not supported.");if(t.uri===void 0&&e===0)return Promise.resolve(this.extensions[it.KHR_BINARY_GLTF].body);let s=this.options;return new Promise(function(r,o){i.load(Ds.resolveURL(t.uri,s.path),r,void 0,function(){o(new Error('THREE.GLTFLoader: Failed to load buffer "'+t.uri+'".'))})})}loadBufferView(e){let t=this.json.bufferViews[e];return this.getDependency("buffer",t.buffer).then(function(i){let s=t.byteLength||0,r=t.byteOffset||0;return i.slice(r,r+s)})}loadAccessor(e){let t=this,i=this.json,s=this.json.accessors[e];if(s.bufferView===void 0&&s.sparse===void 0){let o=qf[s.type],a=jo[s.componentType],l=s.normalized===!0,c=new a(s.count*o);return Promise.resolve(new qe(c,o,l))}let r=[];return s.bufferView!==void 0?r.push(this.getDependency("bufferView",s.bufferView)):r.push(null),s.sparse!==void 0&&(r.push(this.getDependency("bufferView",s.sparse.indices.bufferView)),r.push(this.getDependency("bufferView",s.sparse.values.bufferView))),Promise.all(r).then(function(o){let a=o[0],l=qf[s.type],c=jo[s.componentType],h=c.BYTES_PER_ELEMENT,d=h*l,u=s.byteOffset||0,f=s.bufferView!==void 0?i.bufferViews[s.bufferView].byteStride:void 0,p=s.normalized===!0,_,m;if(f&&f!==d){let g=Math.floor(u/f),x="InterleavedBuffer:"+s.bufferView+":"+s.componentType+":"+g+":"+s.count,b=t.cache.get(x);b||(_=new c(a,g*f,s.count*f/h),b=new ji(_,f/h),t.cache.add(x,b)),m=new Pi(b,l,u%f/h,p)}else a===null?_=new c(s.count*l):_=new c(a,u,s.count*l),m=new qe(_,l,p);if(s.sparse!==void 0){let g=qf.SCALAR,x=jo[s.sparse.indices.componentType],b=s.sparse.indices.byteOffset||0,M=s.sparse.values.byteOffset||0,A=new x(o[1],b,s.sparse.count*g),T=new c(o[2],M,s.sparse.count*l);a!==null&&(m=new qe(m.array.slice(),m.itemSize,m.normalized)),m.normalized=!1;for(let v=0,E=A.length;v<E;v++){let N=A[v];if(m.setX(N,T[v*l]),l>=2&&m.setY(N,T[v*l+1]),l>=3&&m.setZ(N,T[v*l+2]),l>=4&&m.setW(N,T[v*l+3]),l>=5)throw new Error("THREE.GLTFLoader: Unsupported itemSize in sparse BufferAttribute.")}m.normalized=p}return m})}loadTexture(e){let t=this.json,i=this.options,r=t.textures[e].source,o=t.images[r],a=this.textureLoader;if(o.uri){let l=i.manager.getHandler(o.uri);l!==null&&(a=l)}return this.loadTextureImage(e,r,a)}loadTextureImage(e,t,i){let s=this,r=this.json,o=r.textures[e],a=r.images[t],l=(a.uri||a.bufferView)+":"+o.sampler;if(this.textureCache[l])return this.textureCache[l];let c=this.loadImageSource(t,i).then(function(h){h.flipY=!1,h.name=o.name||a.name||"",h.name===""&&typeof a.uri=="string"&&a.uri.startsWith("data:image/")===!1&&(h.name=a.uri);let u=(r.samplers||{})[o.sampler]||{};return h.magFilter=x_[u.magFilter]||tn,h.minFilter=x_[u.minFilter]||_i,h.wrapS=y_[u.wrapS]||Ii,h.wrapT=y_[u.wrapT]||Ii,h.generateMipmaps=!h.isCompressedTexture&&h.minFilter!==Xt&&h.minFilter!==tn,s.associations.set(h,{textures:e}),h}).catch(function(){return null});return this.textureCache[l]=c,c}loadImageSource(e,t){let i=this,s=this.json,r=this.options;if(this.sourceCache[e]!==void 0)return this.sourceCache[e].then(u=>u.clone());let o=s.images[e],a=self.URL||self.webkitURL,l=o.uri||"",c=!1,h;if(t.isKTX2Loader===!0&&o.bufferView!==void 0)h=i.getDependency("bufferView",o.bufferView).then(function(u){return new Promise(function(f,p){t.parse(u,f,p)})});else{if(o.bufferView!==void 0)l=i.getDependency("bufferView",o.bufferView).then(function(u){c=!0;let f=new Blob([u],{type:o.mimeType});return l=a.createObjectURL(f),l});else if(o.uri===void 0)throw new Error("THREE.GLTFLoader: Image "+e+" is missing URI and bufferView");h=Promise.resolve(l).then(function(u){return new Promise(function(f,p){let _=f;t.isImageBitmapLoader===!0&&(_=function(m){let g=new nn(m);g.needsUpdate=!0,f(g)}),t.load(Ds.resolveURL(u,r.path),_,void 0,p)})})}let d=h.then(function(u){return c===!0&&a.revokeObjectURL(l),rs(u,o),u.userData.mimeType=o.mimeType||U1(o.uri),u}).catch(function(u){throw console.error("THREE.GLTFLoader: Couldn't load texture",l),u});return this.sourceCache[e]=d,d}assignTexture(e,t,i,s){let r=this;return this.getDependency("texture",i.index).then(function(o){if(!o)return null;if(i.texCoord!==void 0&&i.texCoord>0&&(o=o.clone(),o.channel=i.texCoord),r.extensions[it.KHR_TEXTURE_TRANSFORM]){let a=i.extensions!==void 0?i.extensions[it.KHR_TEXTURE_TRANSFORM]:void 0;if(a){let l=r.associations.get(o);o=r.extensions[it.KHR_TEXTURE_TRANSFORM].extendTexture(o,a),r.associations.set(o,l)}}return s!==void 0&&(o.colorSpace=s),e[t]=o,o})}assignFinalMaterial(e){let t=e.geometry,i=e.material,s=t.attributes.tangent===void 0,r=t.attributes.color!==void 0,o=t.attributes.normal===void 0;if(e.isPoints){let a="PointsMaterial:"+i.uuid,l=this.cache.get(a);l||(l=new er,yn.prototype.copy.call(l,i),l.color.copy(i.color),l.map=i.map,l.sizeAttenuation=!1,this.cache.add(a,l)),i=l}else if(e.isLine){let a="LineBasicMaterial:"+i.uuid,l=this.cache.get(a);l||(l=new Ln,yn.prototype.copy.call(l,i),l.color.copy(i.color),l.map=i.map,this.cache.add(a,l)),i=l}if(s||r||o){let a="ClonedMaterial:"+i.uuid+":";s&&(a+="derivative-tangents:"),r&&(a+="vertex-colors:"),o&&(a+="flat-shading:");let l=this.cache.get(a);l||(l=i.clone(),r&&(l.vertexColors=!0),o&&(l.flatShading=!0),s&&(l.normalScale&&(l.normalScale.y*=-1),l.clearcoatNormalScale&&(l.clearcoatNormalScale.y*=-1)),this.cache.add(a,l),this.associations.set(l,this.associations.get(i))),i=l}e.material=i}getMaterialType(){return sn}loadMaterial(e){let t=this,i=this.json,s=this.extensions,r=i.materials[e],o,a={},l=r.extensions||{},c=[];if(l[it.KHR_MATERIALS_UNLIT]){let d=s[it.KHR_MATERIALS_UNLIT];o=d.getMaterialType(),c.push(d.extendParams(a,r,t))}else{let d=r.pbrMetallicRoughness||{};if(a.color=new _e(1,1,1),a.opacity=1,Array.isArray(d.baseColorFactor)){let u=d.baseColorFactor;a.color.setRGB(u[0],u[1],u[2],kn),a.opacity=u[3]}d.baseColorTexture!==void 0&&c.push(t.assignTexture(a,"map",d.baseColorTexture,Nt)),a.metalness=d.metallicFactor!==void 0?d.metallicFactor:1,a.roughness=d.roughnessFactor!==void 0?d.roughnessFactor:1,d.metallicRoughnessTexture!==void 0&&(c.push(t.assignTexture(a,"metalnessMap",d.metallicRoughnessTexture)),c.push(t.assignTexture(a,"roughnessMap",d.metallicRoughnessTexture))),o=this._invokeOne(function(u){return u.getMaterialType&&u.getMaterialType(e)}),c.push(Promise.all(this._invokeAll(function(u){return u.extendMaterialParams&&u.extendMaterialParams(e,a)})))}r.doubleSided===!0&&(a.side=Mn);let h=r.alphaMode||Yf.OPAQUE;if(h===Yf.BLEND?(a.transparent=!0,a.depthWrite=!1):(a.transparent=!1,h===Yf.MASK&&(a.alphaTest=r.alphaCutoff!==void 0?r.alphaCutoff:.5)),r.normalTexture!==void 0&&o!==bt&&(c.push(t.assignTexture(a,"normalMap",r.normalTexture)),a.normalScale=new ye(1,1),r.normalTexture.scale!==void 0)){let d=r.normalTexture.scale;a.normalScale.set(d,d)}if(r.occlusionTexture!==void 0&&o!==bt&&(c.push(t.assignTexture(a,"aoMap",r.occlusionTexture)),r.occlusionTexture.strength!==void 0&&(a.aoMapIntensity=r.occlusionTexture.strength)),r.emissiveFactor!==void 0&&o!==bt){let d=r.emissiveFactor;a.emissive=new _e().setRGB(d[0],d[1],d[2],kn)}return r.emissiveTexture!==void 0&&o!==bt&&c.push(t.assignTexture(a,"emissiveMap",r.emissiveTexture,Nt)),Promise.all(c).then(function(){let d=new o(a);return r.name&&(d.name=r.name),rs(d,r),t.associations.set(d,{materials:e}),r.extensions&&Hr(s,d,r),d})}createUniqueName(e){let t=St.sanitizeNodeName(e||"");return t in this.nodeNamesUsed?t+"_"+ ++this.nodeNamesUsed[t]:(this.nodeNamesUsed[t]=0,t)}loadGeometries(e){let t=this,i=this.extensions,s=this.primitiveCache;function r(a){return i[it.KHR_DRACO_MESH_COMPRESSION].decodePrimitive(a,t).then(function(l){return M_(l,a,t)})}let o=[];for(let a=0,l=e.length;a<l;a++){let c=e[a],h=N1(c),d=s[h];if(d)o.push(d.promise);else{let u;c.extensions&&c.extensions[it.KHR_DRACO_MESH_COMPRESSION]?u=r(c):u=M_(new Ke,c,t),c.mode===xi.TRIANGLE_STRIP?u=u.then(f=>Xf(f,yl)):c.mode===xi.TRIANGLE_FAN&&(u=u.then(f=>Xf(f,Go))),s[h]={primitive:c,promise:u},o.push(u)}}return Promise.all(o)}loadMesh(e){let t=this,i=this.json,s=this.extensions,r=i.meshes[e],o=r.primitives,a=[];for(let l=0,c=o.length;l<c;l++){let h=o[l].material===void 0?C1(this.cache):this.getDependency("material",o[l].material);a.push(h)}return a.push(t.loadGeometries(o)),Promise.all(a).then(async function(l){let c=l.slice(0,l.length-1),h=l[l.length-1],d=[];for(let f=0,p=h.length;f<p;f++){let _=h[f],m=o[f],g,x=c[f];if(m.mode===xi.TRIANGLES||m.mode===xi.TRIANGLE_STRIP||m.mode===xi.TRIANGLE_FAN||m.mode===void 0){let b=r.isSkinnedMesh===!0,M=_.hasAttribute("skinIndex")&&_.hasAttribute("skinWeight");b&&M===!1&&console.warn("THREE.GLTFLoader: Missing skinIndex or skinWeight attributes. Skinning disabled."),g=b&&M?new Rs(_,x):new Ze(_,x),g.isSkinnedMesh===!0&&g.normalizeSkinWeights()}else if(m.mode===xi.LINES)g=new ri(_,x);else if(m.mode===xi.LINE_STRIP)g=new Cs(_,x);else if(m.mode===xi.LINE_LOOP)g=new Ya(_,x);else if(m.mode===xi.POINTS)g=new Cr(_,x);else throw new Error("THREE.GLTFLoader: Primitive mode unsupported: "+m.mode);Object.keys(g.geometry.morphAttributes).length>0&&P1(g,r),g.name=t.createUniqueName(r.name||"mesh_"+e),rs(g,r),m.extensions&&Hr(s,g,m),t.assignFinalMaterial(g),d.push(g)}for(let f=0,p=d.length;f<p;f++)t.associations.set(d[f],{meshes:e,primitives:f});if(d.length===1)return r.extensions&&Hr(s,d[0],r),d[0];let u=new at;r.extensions&&Hr(s,u,r),t.associations.set(u,{meshes:e});for(let f=0,p=d.length;f<p;f++)u.add(d[f]);return u})}loadCamera(e){let t,i=this.json.cameras[e],s=i[i.type];if(!s){console.warn("THREE.GLTFLoader: Missing camera parameters.");return}return i.type==="perspective"?t=new en(ke.radToDeg(s.yfov),s.aspectRatio||1,s.znear||1,s.zfar||2e6):i.type==="orthographic"&&(t=new Pr(-s.xmag,s.xmag,s.ymag,-s.ymag,s.znear,s.zfar)),i.name&&(t.name=this.createUniqueName(i.name)),rs(t,i),Promise.resolve(t)}loadSkin(e){let t=this.json.skins[e],i=[];for(let s=0,r=t.joints.length;s<r;s++)i.push(this._loadNodeShallow(t.joints[s]));return t.inverseBindMatrices!==void 0?i.push(this.getDependency("accessor",t.inverseBindMatrices)):i.push(null),Promise.all(i).then(function(s){let r=s.pop(),o=s,a=[],l=[];for(let c=0,h=o.length;c<h;c++){let d=o[c];if(d){a.push(d);let u=new Re;r!==null&&u.fromArray(r.array,c*16),l.push(u)}else console.warn('THREE.GLTFLoader: Joint "%s" could not be found.',t.joints[c])}return new si(a,l)})}loadAnimation(e){let t=this.json,i=this,s=t.animations[e],r=s.name?s.name:"animation_"+e,o=[],a=[],l=[],c=[],h=[];for(let d=0,u=s.channels.length;d<u;d++){let f=s.channels[d],p=s.samplers[f.sampler],_=f.target,m=_.node,g=s.parameters!==void 0?s.parameters[p.input]:p.input,x=s.parameters!==void 0?s.parameters[p.output]:p.output;_.node!==void 0&&(o.push(this.getDependency("node",m)),a.push(this.getDependency("accessor",g)),l.push(this.getDependency("accessor",x)),c.push(p),h.push(_))}return Promise.all([Promise.all(o),Promise.all(a),Promise.all(l),Promise.all(c),Promise.all(h)]).then(function(d){let u=d[0],f=d[1],p=d[2],_=d[3],m=d[4],g=[];for(let b=0,M=u.length;b<M;b++){let A=u[b],T=f[b],v=p[b],E=_[b],N=m[b];if(A===void 0)continue;A.updateMatrix&&A.updateMatrix();let L=i._createAnimationTracks(A,T,v,E,N);if(L)for(let C=0;C<L.length;C++)g.push(L[C])}let x=new Us(r,void 0,g);return rs(x,s),x})}createNodeMesh(e){let t=this.json,i=this,s=t.nodes[e];return s.mesh===void 0?null:i.getDependency("mesh",s.mesh).then(function(r){let o=i._getNodeRef(i.meshCache,s.mesh,r);return s.weights!==void 0&&o.traverse(function(a){if(a.isMesh)for(let l=0,c=s.weights.length;l<c;l++)a.morphTargetInfluences[l]=s.weights[l]}),o})}loadNode(e){let t=this.json,i=this,s=t.nodes[e],r=i._loadNodeShallow(e),o=[],a=s.children||[];for(let c=0,h=a.length;c<h;c++)o.push(i.getDependency("node",a[c]));let l=s.skin===void 0?Promise.resolve(null):i.getDependency("skin",s.skin);return Promise.all([r,Promise.all(o),l]).then(function(c){let h=c[0],d=c[1],u=c[2];u!==null&&h.traverse(function(f){f.isSkinnedMesh&&f.bind(u,D1)});for(let f=0,p=d.length;f<p;f++)h.add(d[f]);if(h.userData.pivot!==void 0&&d.length>0){let f=h.userData.pivot,p=d[0];h.pivot=new w().fromArray(f),h.position.x-=f[0],h.position.y-=f[1],h.position.z-=f[2],p.position.set(0,0,0),delete h.userData.pivot}return h})}_loadNodeShallow(e){let t=this.json,i=this.extensions,s=this;if(this.nodeCache[e]!==void 0)return this.nodeCache[e];let r=t.nodes[e],o=r.name?s.createUniqueName(r.name):"",a=[],l=s._invokeOne(function(c){return c.createNodeMesh&&c.createNodeMesh(e)});return l&&a.push(l),r.camera!==void 0&&a.push(s.getDependency("camera",r.camera).then(function(c){return s._getNodeRef(s.cameraCache,r.camera,c)})),s._invokeAll(function(c){return c.createNodeAttachment&&c.createNodeAttachment(e)}).forEach(function(c){a.push(c)}),this.nodeCache[e]=Promise.all(a).then(function(c){let h;if(r.isBone===!0?h=new Io:c.length>1?h=new at:c.length===1?h=c[0]:h=new lt,h!==c[0])for(let d=0,u=c.length;d<u;d++)h.add(c[d]);if(r.name&&(h.userData.name=r.name,h.name=o),rs(h,r),r.extensions&&Hr(i,h,r),r.matrix!==void 0){let d=new Re;d.fromArray(r.matrix),h.applyMatrix4(d)}else r.translation!==void 0&&h.position.fromArray(r.translation),r.rotation!==void 0&&h.quaternion.fromArray(r.rotation),r.scale!==void 0&&h.scale.fromArray(r.scale);if(!s.associations.has(h))s.associations.set(h,{});else if(r.mesh!==void 0&&s.meshCache.refs[r.mesh]>1){let d=s.associations.get(h);s.associations.set(h,{...d})}return s.associations.get(h).nodes=e,h}),this.nodeCache[e]}loadScene(e){let t=this.extensions,i=this.json.scenes[e],s=this,r=new at;i.name&&(r.name=s.createUniqueName(i.name)),rs(r,i),i.extensions&&Hr(t,r,i);let o=i.nodes||[],a=[];for(let l=0,c=o.length;l<c;l++)a.push(s.getDependency("node",o[l]));return Promise.all(a).then(function(l){for(let h=0,d=l.length;h<d;h++){let u=l[h];u.parent!==null?r.add(g_(u)):r.add(u)}let c=h=>{let d=new Map;for(let[u,f]of s.associations)(u instanceof yn||u instanceof nn)&&d.set(u,f);return h.traverse(u=>{let f=s.associations.get(u);f!=null&&d.set(u,f)}),d};return s.associations=c(r),r})}_createAnimationTracks(e,t,i,s,r){let o=[],a=e.name?e.name:e.uuid,l=[];function c(f){f.morphTargetInfluences&&l.push(f.name?f.name:f.uuid)}ar[r.path]===ar.weights?(c(e),e.isGroup&&e.children.forEach(c)):l.push(a);let h;switch(ar[r.path]){case ar.weights:h=Ui;break;case ar.rotation:h=Di;break;case ar.translation:case ar.scale:h=ir;break;default:switch(i.itemSize){case 1:h=Ui;break;case 2:case 3:default:h=ir;break}break}let d=s.interpolation!==void 0?L1[s.interpolation]:Ar,u=this._getArrayFromAccessor(i);for(let f=0,p=l.length;f<p;f++){let _=new h(l[f]+"."+ar[r.path],t.array,u,d);s.interpolation==="CUBICSPLINE"&&this._createCubicSplineTrackInterpolant(_),o.push(_)}return o}_getArrayFromAccessor(e){let t=e.array;if(e.normalized){let i=xp(t.constructor),s=new Float32Array(t.length);for(let r=0,o=t.length;r<o;r++)s[r]=t[r]*i;t=s}return t}_createCubicSplineTrackInterpolant(e){e.createInterpolant=function(i){let s=this instanceof Di?_p:iu;return new s(this.times,this.values,this.getValueSize()/3,i)},e.createInterpolant.isInterpolantFactoryMethodGLTFCubicSpline=!0}};function O1(n,e,t){let i=e.attributes,s=new Hn;if(i.POSITION!==void 0){let a=t.json.accessors[i.POSITION],l=a.min,c=a.max;if(l!==void 0&&c!==void 0){if(s.set(new w(l[0],l[1],l[2]),new w(c[0],c[1],c[2])),a.normalized){let h=xp(jo[a.componentType]);s.min.multiplyScalar(h),s.max.multiplyScalar(h)}}else{console.warn("THREE.GLTFLoader: Missing min/max properties for accessor POSITION.");return}}else return;let r=e.targets;if(r!==void 0){let a=new w,l=new w;for(let c=0,h=r.length;c<h;c++){let d=r[c];if(d.POSITION!==void 0){let u=t.json.accessors[d.POSITION],f=u.min,p=u.max;if(f!==void 0&&p!==void 0){if(l.setX(Math.max(Math.abs(f[0]),Math.abs(p[0]))),l.setY(Math.max(Math.abs(f[1]),Math.abs(p[1]))),l.setZ(Math.max(Math.abs(f[2]),Math.abs(p[2]))),u.normalized){let _=xp(jo[u.componentType]);l.multiplyScalar(_)}a.max(l)}else console.warn("THREE.GLTFLoader: Missing min/max properties for accessor POSITION.")}}s.expandByVector(a)}n.boundingBox=s;let o=new jn;s.getCenter(o.center),o.radius=s.min.distanceTo(s.max)/2,n.boundingSphere=o}function M_(n,e,t){let i=e.attributes,s=[];function r(o,a){return t.getDependency("accessor",o).then(function(l){n.setAttribute(a,l)})}for(let o in i){let a=vp[o]||o.toLowerCase();a in n.attributes||s.push(r(i[o],a))}if(e.indices!==void 0&&!n.index){let o=t.getDependency("accessor",e.indices).then(function(a){n.setIndex(a)});s.push(o)}return tt.workingColorSpace!==kn&&"COLOR_0"in i&&console.warn(`THREE.GLTFLoader: Converting vertex colors from "srgb-linear" to "${tt.workingColorSpace}" not supported.`),rs(n,e),O1(n,e,t),Promise.all(s).then(function(){return e.targets!==void 0?I1(n,e.targets,t):n})}var S_={type:"change"},Ep={type:"start"},T_={type:"end"},su=new $i,b_=new ni,F1=Math.cos(70*ke.DEG2RAD),ln=new w,Kn=2*Math.PI,_t={NONE:-1,ROTATE:0,DOLLY:1,PAN:2,TOUCH_ROTATE:3,TOUCH_PAN:4,TOUCH_DOLLY_PAN:5,TOUCH_DOLLY_ROTATE:6},Mp=1e-6,ru=class extends dl{constructor(e,t=null){super(e,t),this.state=_t.NONE,this.target=new w,this.cursor=new w,this.minDistance=0,this.maxDistance=1/0,this.minZoom=0,this.maxZoom=1/0,this.minTargetRadius=0,this.maxTargetRadius=1/0,this.minPolarAngle=0,this.maxPolarAngle=Math.PI,this.minAzimuthAngle=-1/0,this.maxAzimuthAngle=1/0,this.enableDamping=!1,this.dampingFactor=.05,this.enableZoom=!0,this.zoomSpeed=1,this.enableRotate=!0,this.rotateSpeed=1,this.keyRotateSpeed=1,this.enablePan=!0,this.panSpeed=1,this.screenSpacePanning=!0,this.keyPanSpeed=7,this.zoomToCursor=!1,this.autoRotate=!1,this.autoRotateSpeed=2,this.keys={LEFT:"ArrowLeft",UP:"ArrowUp",RIGHT:"ArrowRight",BOTTOM:"ArrowDown"},this.mouseButtons={LEFT:sr.ROTATE,MIDDLE:sr.DOLLY,RIGHT:sr.PAN},this.touches={ONE:rr.ROTATE,TWO:rr.DOLLY_PAN},this.target0=this.target.clone(),this.position0=this.object.position.clone(),this.zoom0=this.object.zoom,this._cursorStyle="auto",this._domElementKeyEvents=null,this._lastPosition=new w,this._lastQuaternion=new ie,this._lastTargetPosition=new w,this._quat=new ie().setFromUnitVectors(e.up,new w(0,1,0)),this._quatInverse=this._quat.clone().invert(),this._spherical=new Fo,this._sphericalDelta=new Fo,this._scale=1,this._panOffset=new w,this._rotateStart=new ye,this._rotateEnd=new ye,this._rotateDelta=new ye,this._panStart=new ye,this._panEnd=new ye,this._panDelta=new ye,this._dollyStart=new ye,this._dollyEnd=new ye,this._dollyDelta=new ye,this._dollyDirection=new w,this._mouse=new ye,this._performCursorZoom=!1,this._pointers=[],this._pointerPositions={},this._controlActive=!1,this._onPointerMove=k1.bind(this),this._onPointerDown=B1.bind(this),this._onPointerUp=H1.bind(this),this._onContextMenu=Y1.bind(this),this._onMouseWheel=G1.bind(this),this._onKeyDown=W1.bind(this),this._onTouchStart=X1.bind(this),this._onTouchMove=q1.bind(this),this._onMouseDown=V1.bind(this),this._onMouseMove=z1.bind(this),this._interceptControlDown=j1.bind(this),this._interceptControlUp=$1.bind(this),this.domElement!==null&&this.connect(this.domElement),this.update()}set cursorStyle(e){this._cursorStyle=e,e==="grab"?this.domElement.style.cursor="grab":this.domElement.style.cursor="auto"}get cursorStyle(){return this._cursorStyle}connect(e){super.connect(e),this.domElement.addEventListener("pointerdown",this._onPointerDown),this.domElement.addEventListener("pointercancel",this._onPointerUp),this.domElement.addEventListener("contextmenu",this._onContextMenu),this.domElement.addEventListener("wheel",this._onMouseWheel,{passive:!1}),this.domElement.ownerDocument.addEventListener("keydown",this._interceptControlDown,{passive:!0,capture:!0}),this.domElement.style.touchAction="none"}disconnect(){this.state=_t.NONE,this.domElement.removeEventListener("pointerdown",this._onPointerDown),this.domElement.ownerDocument.removeEventListener("pointermove",this._onPointerMove),this.domElement.ownerDocument.removeEventListener("pointerup",this._onPointerUp),this.domElement.removeEventListener("pointercancel",this._onPointerUp),this.domElement.removeEventListener("wheel",this._onMouseWheel),this.domElement.removeEventListener("contextmenu",this._onContextMenu),this.stopListenToKeyEvents(),this.domElement.ownerDocument.removeEventListener("keydown",this._interceptControlDown,{capture:!0}),this.domElement.ownerDocument.removeEventListener("keyup",this._interceptControlUp,{capture:!0}),this._controlActive=!1,this._pointers.length=0,this._pointerPositions={},this.domElement.style.touchAction="",this.domElement.style.cursor="auto"}dispose(){this.disconnect()}getPolarAngle(){return this._spherical.phi}getAzimuthalAngle(){return this._spherical.theta}getDistance(){return this.object.position.distanceTo(this.target)}listenToKeyEvents(e){e.addEventListener("keydown",this._onKeyDown),this._domElementKeyEvents=e}stopListenToKeyEvents(){this._domElementKeyEvents!==null&&(this._domElementKeyEvents.removeEventListener("keydown",this._onKeyDown),this._domElementKeyEvents=null)}saveState(){this.target0.copy(this.target),this.position0.copy(this.object.position),this.zoom0=this.object.zoom}reset(){this.target.copy(this.target0),this.object.position.copy(this.position0),this.object.zoom=this.zoom0,this.object.updateProjectionMatrix(),this.dispatchEvent(S_),this.update(),this.state=_t.NONE}pan(e,t){this._pan(e,t),this.update()}dollyIn(e){this._dollyIn(e),this.update()}dollyOut(e){this._dollyOut(e),this.update()}rotateLeft(e){this._rotateLeft(e),this.update()}rotateUp(e){this._rotateUp(e),this.update()}update(e=null){let t=this.object.position;ln.copy(t).sub(this.target),ln.applyQuaternion(this._quat),this._spherical.setFromVector3(ln),this.autoRotate&&this.state===_t.NONE&&this._rotateLeft(this._getAutoRotationAngle(e)),this.enableDamping?(this._spherical.theta+=this._sphericalDelta.theta*this.dampingFactor,this._spherical.phi+=this._sphericalDelta.phi*this.dampingFactor):(this._spherical.theta+=this._sphericalDelta.theta,this._spherical.phi+=this._sphericalDelta.phi);let i=this.minAzimuthAngle,s=this.maxAzimuthAngle;isFinite(i)&&isFinite(s)&&(i<-Math.PI?i+=Kn:i>Math.PI&&(i-=Kn),s<-Math.PI?s+=Kn:s>Math.PI&&(s-=Kn),i<=s?this._spherical.theta=Math.max(i,Math.min(s,this._spherical.theta)):this._spherical.theta=this._spherical.theta>(i+s)/2?Math.max(i,this._spherical.theta):Math.min(s,this._spherical.theta)),this._spherical.phi=Math.max(this.minPolarAngle,Math.min(this.maxPolarAngle,this._spherical.phi)),this._spherical.makeSafe(),this.enableDamping===!0?this.target.addScaledVector(this._panOffset,this.dampingFactor):this.target.add(this._panOffset),this.target.sub(this.cursor),this.target.clampLength(this.minTargetRadius,this.maxTargetRadius),this.target.add(this.cursor);let r=!1;if(this.zoomToCursor&&this._performCursorZoom||this.object.isOrthographicCamera)this._spherical.radius=this._clampDistance(this._spherical.radius);else{let o=this._spherical.radius;this._spherical.radius=this._clampDistance(this._spherical.radius*this._scale),r=o!=this._spherical.radius}if(ln.setFromSpherical(this._spherical),ln.applyQuaternion(this._quatInverse),t.copy(this.target).add(ln),this.object.lookAt(this.target),this.enableDamping===!0?(this._sphericalDelta.theta*=1-this.dampingFactor,this._sphericalDelta.phi*=1-this.dampingFactor,this._panOffset.multiplyScalar(1-this.dampingFactor)):(this._sphericalDelta.set(0,0,0),this._panOffset.set(0,0,0)),this.zoomToCursor&&this._performCursorZoom){let o=null;if(this.object.isPerspectiveCamera){let a=ln.length();o=this._clampDistance(a*this._scale);let l=a-o;this.object.position.addScaledVector(this._dollyDirection,l),this.object.updateMatrixWorld(),r=!!l}else if(this.object.isOrthographicCamera){let a=new w(this._mouse.x,this._mouse.y,0);a.unproject(this.object);let l=this.object.zoom;this.object.zoom=Math.max(this.minZoom,Math.min(this.maxZoom,this.object.zoom/this._scale)),this.object.updateProjectionMatrix(),r=l!==this.object.zoom;let c=new w(this._mouse.x,this._mouse.y,0);c.unproject(this.object),this.object.position.sub(c).add(a),this.object.updateMatrixWorld(),o=ln.length()}else console.warn("WARNING: OrbitControls.js encountered an unknown camera type - zoom to cursor disabled."),this.zoomToCursor=!1;o!==null&&(this.screenSpacePanning?this.target.set(0,0,-1).transformDirection(this.object.matrix).multiplyScalar(o).add(this.object.position):(su.origin.copy(this.object.position),su.direction.set(0,0,-1).transformDirection(this.object.matrix),Math.abs(this.object.up.dot(su.direction))<F1?this.object.lookAt(this.target):(b_.setFromNormalAndCoplanarPoint(this.object.up,this.target),su.intersectPlane(b_,this.target))))}else if(this.object.isOrthographicCamera){let o=this.object.zoom;this.object.zoom=Math.max(this.minZoom,Math.min(this.maxZoom,this.object.zoom/this._scale)),o!==this.object.zoom&&(this.object.updateProjectionMatrix(),r=!0)}return this._scale=1,this._performCursorZoom=!1,r||this._lastPosition.distanceToSquared(this.object.position)>Mp||8*(1-this._lastQuaternion.dot(this.object.quaternion))>Mp||this._lastTargetPosition.distanceToSquared(this.target)>Mp?(this.dispatchEvent(S_),this._lastPosition.copy(this.object.position),this._lastQuaternion.copy(this.object.quaternion),this._lastTargetPosition.copy(this.target),!0):!1}_getAutoRotationAngle(e){return e!==null?Kn/60*this.autoRotateSpeed*e:Kn/60/60*this.autoRotateSpeed}_getZoomScale(e){let t=Math.abs(e*.01);return Math.pow(.95,this.zoomSpeed*t)}_rotateLeft(e){this._sphericalDelta.theta-=e}_rotateUp(e){this._sphericalDelta.phi-=e}_panLeft(e,t){ln.setFromMatrixColumn(t,0),ln.multiplyScalar(-e),this._panOffset.add(ln)}_panUp(e,t){this.screenSpacePanning===!0?ln.setFromMatrixColumn(t,1):(ln.setFromMatrixColumn(t,0),ln.crossVectors(this.object.up,ln)),ln.multiplyScalar(e),this._panOffset.add(ln)}_pan(e,t){let i=this.domElement;if(this.object.isPerspectiveCamera){let s=this.object.position;ln.copy(s).sub(this.target);let r=ln.length();r*=Math.tan(this.object.fov/2*Math.PI/180),this._panLeft(2*e*r/i.clientHeight,this.object.matrix),this._panUp(2*t*r/i.clientHeight,this.object.matrix)}else this.object.isOrthographicCamera?(this._panLeft(e*(this.object.right-this.object.left)/this.object.zoom/i.clientWidth,this.object.matrix),this._panUp(t*(this.object.top-this.object.bottom)/this.object.zoom/i.clientHeight,this.object.matrix)):(console.warn("WARNING: OrbitControls.js encountered an unknown camera type - pan disabled."),this.enablePan=!1)}_dollyOut(e){this.object.isPerspectiveCamera||this.object.isOrthographicCamera?this._scale/=e:(console.warn("WARNING: OrbitControls.js encountered an unknown camera type - dolly/zoom disabled."),this.enableZoom=!1)}_dollyIn(e){this.object.isPerspectiveCamera||this.object.isOrthographicCamera?this._scale*=e:(console.warn("WARNING: OrbitControls.js encountered an unknown camera type - dolly/zoom disabled."),this.enableZoom=!1)}_updateZoomParameters(e,t){if(!this.zoomToCursor)return;this._performCursorZoom=!0;let i=this.domElement.getBoundingClientRect(),s=e-i.left,r=t-i.top,o=i.width,a=i.height;this._mouse.x=s/o*2-1,this._mouse.y=-(r/a)*2+1,this._dollyDirection.set(this._mouse.x,this._mouse.y,1).unproject(this.object).sub(this.object.position).normalize()}_clampDistance(e){return Math.max(this.minDistance,Math.min(this.maxDistance,e))}_handleMouseDownRotate(e){this._rotateStart.set(e.clientX,e.clientY)}_handleMouseDownDolly(e){this._updateZoomParameters(e.clientX,e.clientY),this._dollyStart.set(e.clientX,e.clientY)}_handleMouseDownPan(e){this._panStart.set(e.clientX,e.clientY)}_handleMouseMoveRotate(e){this._rotateEnd.set(e.clientX,e.clientY),this._rotateDelta.subVectors(this._rotateEnd,this._rotateStart).multiplyScalar(this.rotateSpeed);let t=this.domElement;this._rotateLeft(Kn*this._rotateDelta.x/t.clientHeight),this._rotateUp(Kn*this._rotateDelta.y/t.clientHeight),this._rotateStart.copy(this._rotateEnd),this.update()}_handleMouseMoveDolly(e){this._dollyEnd.set(e.clientX,e.clientY),this._dollyDelta.subVectors(this._dollyEnd,this._dollyStart),this._dollyDelta.y>0?this._dollyOut(this._getZoomScale(this._dollyDelta.y)):this._dollyDelta.y<0&&this._dollyIn(this._getZoomScale(this._dollyDelta.y)),this._dollyStart.copy(this._dollyEnd),this.zoomToCursor&&(this._performCursorZoom=!0,this._dollyDirection.set(this._mouse.x,this._mouse.y,1).unproject(this.object).sub(this.object.position).normalize()),this.update()}_handleMouseMovePan(e){this._panEnd.set(e.clientX,e.clientY),this._panDelta.subVectors(this._panEnd,this._panStart).multiplyScalar(this.panSpeed),this._pan(this._panDelta.x,this._panDelta.y),this._panStart.copy(this._panEnd),this.update()}_handleMouseWheel(e){this._updateZoomParameters(e.clientX,e.clientY),e.deltaY<0?this._dollyIn(this._getZoomScale(e.deltaY)):e.deltaY>0&&this._dollyOut(this._getZoomScale(e.deltaY)),this.update()}_handleKeyDown(e){let t=!1;switch(e.code){case this.keys.UP:e.ctrlKey||e.metaKey||e.shiftKey?this.enableRotate&&this._rotateUp(Kn*this.keyRotateSpeed/this.domElement.clientHeight):this.enablePan&&this._pan(0,this.keyPanSpeed),t=!0;break;case this.keys.BOTTOM:e.ctrlKey||e.metaKey||e.shiftKey?this.enableRotate&&this._rotateUp(-Kn*this.keyRotateSpeed/this.domElement.clientHeight):this.enablePan&&this._pan(0,-this.keyPanSpeed),t=!0;break;case this.keys.LEFT:e.ctrlKey||e.metaKey||e.shiftKey?this.enableRotate&&this._rotateLeft(Kn*this.keyRotateSpeed/this.domElement.clientHeight):this.enablePan&&this._pan(this.keyPanSpeed,0),t=!0;break;case this.keys.RIGHT:e.ctrlKey||e.metaKey||e.shiftKey?this.enableRotate&&this._rotateLeft(-Kn*this.keyRotateSpeed/this.domElement.clientHeight):this.enablePan&&this._pan(-this.keyPanSpeed,0),t=!0;break}t&&(e.preventDefault(),this.update())}_handleTouchStartRotate(e){if(this._pointers.length===1)this._rotateStart.set(e.pageX,e.pageY);else{let t=this._getSecondPointerPosition(e),i=.5*(e.pageX+t.x),s=.5*(e.pageY+t.y);this._rotateStart.set(i,s)}}_handleTouchStartPan(e){if(this._pointers.length===1)this._panStart.set(e.pageX,e.pageY);else{let t=this._getSecondPointerPosition(e),i=.5*(e.pageX+t.x),s=.5*(e.pageY+t.y);this._panStart.set(i,s)}}_handleTouchStartDolly(e){let t=this._getSecondPointerPosition(e),i=e.pageX-t.x,s=e.pageY-t.y,r=Math.sqrt(i*i+s*s);this._dollyStart.set(0,r)}_handleTouchStartDollyPan(e){this.enableZoom&&this._handleTouchStartDolly(e),this.enablePan&&this._handleTouchStartPan(e)}_handleTouchStartDollyRotate(e){this.enableZoom&&this._handleTouchStartDolly(e),this.enableRotate&&this._handleTouchStartRotate(e)}_handleTouchMoveRotate(e){if(this._pointers.length==1)this._rotateEnd.set(e.pageX,e.pageY);else{let i=this._getSecondPointerPosition(e),s=.5*(e.pageX+i.x),r=.5*(e.pageY+i.y);this._rotateEnd.set(s,r)}this._rotateDelta.subVectors(this._rotateEnd,this._rotateStart).multiplyScalar(this.rotateSpeed);let t=this.domElement;this._rotateLeft(Kn*this._rotateDelta.x/t.clientHeight),this._rotateUp(Kn*this._rotateDelta.y/t.clientHeight),this._rotateStart.copy(this._rotateEnd)}_handleTouchMovePan(e){if(this._pointers.length===1)this._panEnd.set(e.pageX,e.pageY);else{let t=this._getSecondPointerPosition(e),i=.5*(e.pageX+t.x),s=.5*(e.pageY+t.y);this._panEnd.set(i,s)}this._panDelta.subVectors(this._panEnd,this._panStart).multiplyScalar(this.panSpeed),this._pan(this._panDelta.x,this._panDelta.y),this._panStart.copy(this._panEnd)}_handleTouchMoveDolly(e){let t=this._getSecondPointerPosition(e),i=e.pageX-t.x,s=e.pageY-t.y,r=Math.sqrt(i*i+s*s);this._dollyEnd.set(0,r),this._dollyDelta.set(0,Math.pow(this._dollyEnd.y/this._dollyStart.y,this.zoomSpeed)),this._dollyOut(this._dollyDelta.y),this._dollyStart.copy(this._dollyEnd);let o=(e.pageX+t.x)*.5,a=(e.pageY+t.y)*.5;this._updateZoomParameters(o,a)}_handleTouchMoveDollyPan(e){this.enableZoom&&this._handleTouchMoveDolly(e),this.enablePan&&this._handleTouchMovePan(e)}_handleTouchMoveDollyRotate(e){this.enableZoom&&this._handleTouchMoveDolly(e),this.enableRotate&&this._handleTouchMoveRotate(e)}_addPointer(e){this._pointers.push(e.pointerId)}_removePointer(e){delete this._pointerPositions[e.pointerId];for(let t=0;t<this._pointers.length;t++)if(this._pointers[t]==e.pointerId){this._pointers.splice(t,1);return}}_isTrackingPointer(e){for(let t=0;t<this._pointers.length;t++)if(this._pointers[t]==e.pointerId)return!0;return!1}_trackPointer(e){let t=this._pointerPositions[e.pointerId];t===void 0&&(t=new ye,this._pointerPositions[e.pointerId]=t),t.set(e.pageX,e.pageY)}_getSecondPointerPosition(e){let t=e.pointerId===this._pointers[0]?this._pointers[1]:this._pointers[0];return this._pointerPositions[t]}_customWheelEvent(e){let t=e.deltaMode,i={clientX:e.clientX,clientY:e.clientY,deltaY:e.deltaY};switch(t){case 1:i.deltaY*=16;break;case 2:i.deltaY*=100;break}return e.ctrlKey&&!this._controlActive&&(i.deltaY*=10),i}};function B1(n){this.enabled!==!1&&(this._pointers.length===0&&(this.domElement.setPointerCapture(n.pointerId),this.domElement.ownerDocument.addEventListener("pointermove",this._onPointerMove),this.domElement.ownerDocument.addEventListener("pointerup",this._onPointerUp)),!this._isTrackingPointer(n)&&(this._addPointer(n),n.pointerType==="touch"?this._onTouchStart(n):this._onMouseDown(n),this._cursorStyle==="grab"&&(this.domElement.style.cursor="grabbing")))}function k1(n){this.enabled!==!1&&(n.pointerType==="touch"?this._onTouchMove(n):this._onMouseMove(n))}function H1(n){switch(this._removePointer(n),this._pointers.length){case 0:this.domElement.releasePointerCapture(n.pointerId),this.domElement.ownerDocument.removeEventListener("pointermove",this._onPointerMove),this.domElement.ownerDocument.removeEventListener("pointerup",this._onPointerUp),this.dispatchEvent(T_),this.state=_t.NONE,this._cursorStyle==="grab"&&(this.domElement.style.cursor="grab");break;case 1:let e=this._pointers[0],t=this._pointerPositions[e];this._onTouchStart({pointerId:e,pageX:t.x,pageY:t.y});break}}function V1(n){let e;switch(n.button){case 0:e=this.mouseButtons.LEFT;break;case 1:e=this.mouseButtons.MIDDLE;break;case 2:e=this.mouseButtons.RIGHT;break;default:e=-1}switch(e){case sr.DOLLY:if(this.enableZoom===!1)return;this._handleMouseDownDolly(n),this.state=_t.DOLLY;break;case sr.ROTATE:if(n.ctrlKey||n.metaKey||n.shiftKey){if(this.enablePan===!1)return;this._handleMouseDownPan(n),this.state=_t.PAN}else{if(this.enableRotate===!1)return;this._handleMouseDownRotate(n),this.state=_t.ROTATE}break;case sr.PAN:if(n.ctrlKey||n.metaKey||n.shiftKey){if(this.enableRotate===!1)return;this._handleMouseDownRotate(n),this.state=_t.ROTATE}else{if(this.enablePan===!1)return;this._handleMouseDownPan(n),this.state=_t.PAN}break;default:this.state=_t.NONE}this.state!==_t.NONE&&this.dispatchEvent(Ep)}function z1(n){switch(this.state){case _t.ROTATE:if(this.enableRotate===!1)return;this._handleMouseMoveRotate(n);break;case _t.DOLLY:if(this.enableZoom===!1)return;this._handleMouseMoveDolly(n);break;case _t.PAN:if(this.enablePan===!1)return;this._handleMouseMovePan(n);break}}function G1(n){this.enabled===!1||this.enableZoom===!1||this.state!==_t.NONE||(n.preventDefault(),this.dispatchEvent(Ep),this._handleMouseWheel(this._customWheelEvent(n)),this.dispatchEvent(T_))}function W1(n){this.enabled!==!1&&this._handleKeyDown(n)}function X1(n){switch(this._trackPointer(n),this._pointers.length){case 1:switch(this.touches.ONE){case rr.ROTATE:if(this.enableRotate===!1){this.state=_t.NONE;break}this._handleTouchStartRotate(n),this.state=_t.TOUCH_ROTATE;break;case rr.PAN:if(this.enablePan===!1){this.state=_t.NONE;break}this._handleTouchStartPan(n),this.state=_t.TOUCH_PAN;break;default:this.state=_t.NONE}break;case 2:switch(this.touches.TWO){case rr.DOLLY_PAN:if(this.enableZoom===!1&&this.enablePan===!1)return;this._handleTouchStartDollyPan(n),this.state=_t.TOUCH_DOLLY_PAN;break;case rr.DOLLY_ROTATE:if(this.enableZoom===!1&&this.enableRotate===!1)return;this._handleTouchStartDollyRotate(n),this.state=_t.TOUCH_DOLLY_ROTATE;break;default:this.state=_t.NONE}break;default:this.state=_t.NONE}this.state!==_t.NONE&&this.dispatchEvent(Ep)}function q1(n){switch(this._trackPointer(n),this.state){case _t.TOUCH_ROTATE:if(this.enableRotate===!1)return;this._handleTouchMoveRotate(n),this.update();break;case _t.TOUCH_PAN:if(this.enablePan===!1)return;this._handleTouchMovePan(n),this.update();break;case _t.TOUCH_DOLLY_PAN:if(this.enableZoom===!1&&this.enablePan===!1)return;this._handleTouchMoveDollyPan(n),this.update();break;case _t.TOUCH_DOLLY_ROTATE:if(this.enableZoom===!1&&this.enableRotate===!1)return;this._handleTouchMoveDollyRotate(n),this.update();break;default:this.state=_t.NONE}}function Y1(n){this.enabled!==!1&&n.preventDefault()}function j1(n){n.key==="Control"&&(this._controlActive=!0,this.domElement.ownerDocument.addEventListener("keyup",this._interceptControlUp,{passive:!0,capture:!0}))}function $1(n){n.key==="Control"&&(this._controlActive=!1,this.domElement.ownerDocument.removeEventListener("keyup",this._interceptControlUp,{passive:!0,capture:!0}))}var ou=(n,e,t)=>new Promise((i,s)=>{var r=l=>{try{a(t.next(l))}catch(c){s(c)}},o=l=>{try{a(t.throw(l))}catch(c){s(c)}},a=l=>l.done?i(l.value):Promise.resolve(l.value).then(r,o);a((t=t.apply(n,e)).next())}),dt=(n,e,t)=>new Promise((i,s)=>{var r=l=>{try{a(t.next(l))}catch(c){s(c)}},o=l=>{try{a(t.throw(l))}catch(c){s(c)}},a=l=>l.done?i(l.value):Promise.resolve(l.value).then(r,o);a((t=t.apply(n,e)).next())}),w_=class extends lt{constructor(n){super(),this.weight=0,this.isBinary=!1,this.overrideBlink="none",this.overrideLookAt="none",this.overrideMouth="none",this._binds=[],this.name=`VRMExpression_${n}`,this.expressionName=n,this.type="VRMExpression",this.visible=!1}get binds(){return this._binds}get overrideBlinkAmount(){return this.overrideBlink==="block"?0<this.outputWeight?1:0:this.overrideBlink==="blend"?this.outputWeight:0}get overrideLookAtAmount(){return this.overrideLookAt==="block"?0<this.outputWeight?1:0:this.overrideLookAt==="blend"?this.outputWeight:0}get overrideMouthAmount(){return this.overrideMouth==="block"?0<this.outputWeight?1:0:this.overrideMouth==="blend"?this.outputWeight:0}get outputWeight(){return this.isBinary?this.weight>.5?1:0:this.weight}addBind(n){this._binds.push(n)}deleteBind(n){let e=this._binds.indexOf(n);e>=0&&this._binds.splice(e,1)}applyWeight(n){var e;let t=this.outputWeight;t*=(e=n==null?void 0:n.multiplier)!=null?e:1,this.isBinary&&t<1&&(t=0),this._binds.forEach(i=>i.applyWeight(t))}clearAppliedWeight(){this._binds.forEach(n=>n.clearAppliedWeight())}};function lv(n,e,t){var i,s;let r=n.parser.json,o=(i=r.nodes)==null?void 0:i[e];if(o==null)return console.warn(`extractPrimitivesInternal: Attempt to use nodes[${e}] of glTF but the node doesn't exist`),null;let a=o.mesh;if(a==null)return null;let l=(s=r.meshes)==null?void 0:s[a];if(l==null)return console.warn(`extractPrimitivesInternal: Attempt to use meshes[${a}] of glTF but the mesh doesn't exist`),null;let c=l.primitives.length,h=[];return t.traverse(d=>{h.length<c&&d.isMesh&&h.push(d)}),h}function A_(n,e){return dt(this,null,function*(){let t=yield n.parser.getDependency("node",e);return lv(n,e,t)})}function R_(n){return dt(this,null,function*(){let e=yield n.parser.getDependencies("node"),t=new Map;return e.forEach((i,s)=>{let r=lv(n,s,i);r!=null&&t.set(s,r)}),t})}var Dp={Aa:"aa",Ih:"ih",Ou:"ou",Ee:"ee",Oh:"oh",Blink:"blink",Happy:"happy",Angry:"angry",Sad:"sad",Relaxed:"relaxed",LookUp:"lookUp",Surprised:"surprised",LookDown:"lookDown",LookLeft:"lookLeft",LookRight:"lookRight",BlinkLeft:"blinkLeft",BlinkRight:"blinkRight",Neutral:"neutral"};function cv(n){return Math.max(Math.min(n,1),0)}var L_=class hv{constructor(){this.blinkExpressionNames=["blink","blinkLeft","blinkRight"],this.lookAtExpressionNames=["lookLeft","lookRight","lookUp","lookDown"],this.mouthExpressionNames=["aa","ee","ih","oh","ou"],this._expressions=[],this._expressionMap={}}get expressions(){return this._expressions.concat()}get expressionMap(){return Object.assign({},this._expressionMap)}get presetExpressionMap(){let e={},t=new Set(Object.values(Dp));return Object.entries(this._expressionMap).forEach(([i,s])=>{t.has(i)&&(e[i]=s)}),e}get customExpressionMap(){let e={},t=new Set(Object.values(Dp));return Object.entries(this._expressionMap).forEach(([i,s])=>{t.has(i)||(e[i]=s)}),e}copy(e){return this._expressions.concat().forEach(i=>{this.unregisterExpression(i)}),e._expressions.forEach(i=>{this.registerExpression(i)}),this.blinkExpressionNames=e.blinkExpressionNames.concat(),this.lookAtExpressionNames=e.lookAtExpressionNames.concat(),this.mouthExpressionNames=e.mouthExpressionNames.concat(),this}clone(){return new hv().copy(this)}getExpression(e){var t;return(t=this._expressionMap[e])!=null?t:null}registerExpression(e){this._expressions.push(e),this._expressionMap[e.expressionName]=e}unregisterExpression(e){let t=this._expressions.indexOf(e);t===-1&&console.warn("VRMExpressionManager: The specified expressions is not registered"),this._expressions.splice(t,1),delete this._expressionMap[e.expressionName]}getValue(e){var t;let i=this.getExpression(e);return(t=i==null?void 0:i.weight)!=null?t:null}setValue(e,t){let i=this.getExpression(e);i&&(i.weight=cv(t))}resetValues(){this._expressions.forEach(e=>{e.weight=0})}getExpressionTrackName(e){let t=this.getExpression(e);return t?`${t.name}.weight`:null}update(){let e=this._calculateWeightMultipliers();this._expressions.forEach(t=>{t.clearAppliedWeight()}),this._expressions.forEach(t=>{let i=1,s=t.expressionName;this.blinkExpressionNames.indexOf(s)!==-1&&(i*=e.blink),this.lookAtExpressionNames.indexOf(s)!==-1&&(i*=e.lookAt),this.mouthExpressionNames.indexOf(s)!==-1&&(i*=e.mouth),t.applyWeight({multiplier:i})})}_calculateWeightMultipliers(){let e=1,t=1,i=1;return this._expressions.forEach(s=>{e-=s.overrideBlinkAmount,t-=s.overrideLookAtAmount,i-=s.overrideMouthAmount}),e=Math.max(0,e),t=Math.max(0,t),i=Math.max(0,i),{blink:e,lookAt:t,mouth:i}}},wl={Color:"color",EmissionColor:"emissionColor",ShadeColor:"shadeColor",MatcapColor:"matcapColor",RimColor:"rimColor",OutlineColor:"outlineColor"},Z1={_Color:wl.Color,_EmissionColor:wl.EmissionColor,_ShadeColor:wl.ShadeColor,_RimColor:wl.RimColor,_OutlineColor:wl.OutlineColor},K1=new _e,uv=class dv{constructor({material:e,type:t,targetValue:i,targetAlpha:s}){this.material=e,this.type=t,this.targetValue=i,this.targetAlpha=s??1;let r=this._initColorBindState(),o=this._initAlphaBindState();this._state={color:r,alpha:o}}applyWeight(e){let{color:t,alpha:i}=this._state;if(t!=null){let{propertyName:s,deltaValue:r}=t,o=this.material[s];o!=null&&o.add(K1.copy(r).multiplyScalar(e))}if(i!=null){let{propertyName:s,deltaValue:r}=i;this.material[s]!=null&&(this.material[s]+=r*e)}}clearAppliedWeight(){let{color:e,alpha:t}=this._state;if(e!=null){let{propertyName:i,initialValue:s}=e,r=this.material[i];r!=null&&r.copy(s)}if(t!=null){let{propertyName:i,initialValue:s}=t;this.material[i]!=null&&(this.material[i]=s)}}_initColorBindState(){var e,t,i;let{material:s,type:r,targetValue:o}=this,a=this._getPropertyNameMap(),l=(t=(e=a==null?void 0:a[r])==null?void 0:e[0])!=null?t:null;if(l==null)return console.warn(`Tried to add a material color bind to the material ${(i=s.name)!=null?i:"(no name)"}, the type ${r} but the material or the type is not supported.`),null;let h=s[l].clone(),d=new _e(o.r-h.r,o.g-h.g,o.b-h.b);return{propertyName:l,initialValue:h,deltaValue:d}}_initAlphaBindState(){var e,t,i;let{material:s,type:r,targetAlpha:o}=this,a=this._getPropertyNameMap(),l=(t=(e=a==null?void 0:a[r])==null?void 0:e[1])!=null?t:null;if(l==null&&o!==1)return console.warn(`Tried to add a material alpha bind to the material ${(i=s.name)!=null?i:"(no name)"}, the type ${r} but the material or the type does not support alpha.`),null;if(l==null)return null;let c=s[l],h=o-c;return{propertyName:l,initialValue:c,deltaValue:h}}_getPropertyNameMap(){var e,t;return(t=(e=Object.entries(dv._propertyNameMapMap).find(([i])=>this.material[i]===!0))==null?void 0:e[1])!=null?t:null}};uv._propertyNameMapMap={isMeshStandardMaterial:{color:["color","opacity"],emissionColor:["emissive",null]},isMeshBasicMaterial:{color:["color","opacity"]},isMToonMaterial:{color:["color","opacity"],emissionColor:["emissive",null],outlineColor:["outlineColorFactor",null],matcapColor:["matcapFactor",null],rimColor:["parametricRimColorFactor",null],shadeColor:["shadeColorFactor",null]}};var C_=uv,fu=class{constructor({primitives:n,index:e,weight:t}){this.primitives=n,this.index=e,this.weight=t}applyWeight(n){this.primitives.forEach(e=>{var t;((t=e.morphTargetInfluences)==null?void 0:t[this.index])!=null&&(e.morphTargetInfluences[this.index]+=this.weight*n)})}clearAppliedWeight(){this.primitives.forEach(n=>{var e;((e=n.morphTargetInfluences)==null?void 0:e[this.index])!=null&&(n.morphTargetInfluences[this.index]=0)})}},I_=new ye,fv=class pv{constructor({material:e,scale:t,offset:i}){var s,r;this.material=e,this.scale=t,this.offset=i;let o=(s=Object.entries(pv._propertyNamesMap).find(([a])=>e[a]===!0))==null?void 0:s[1];o==null?(console.warn(`Tried to add a texture transform bind to the material ${(r=e.name)!=null?r:"(no name)"} but the material is not supported.`),this._properties=[]):(this._properties=[],o.forEach(a=>{var l;let c=(l=e[a])==null?void 0:l.clone();if(!c)return null;e[a]=c;let h=c.offset.clone(),d=c.repeat.clone(),u=i.clone().sub(h),f=t.clone().sub(d);this._properties.push({name:a,initialOffset:h,deltaOffset:u,initialScale:d,deltaScale:f})}))}applyWeight(e){this._properties.forEach(t=>{let i=this.material[t.name];i!==void 0&&(i.offset.add(I_.copy(t.deltaOffset).multiplyScalar(e)),i.repeat.add(I_.copy(t.deltaScale).multiplyScalar(e)))})}clearAppliedWeight(){this._properties.forEach(e=>{let t=this.material[e.name];t!==void 0&&(t.offset.copy(e.initialOffset),t.repeat.copy(e.initialScale))})}};fv._propertyNamesMap={isMeshStandardMaterial:["map","emissiveMap","bumpMap","normalMap","displacementMap","roughnessMap","metalnessMap","alphaMap"],isMeshBasicMaterial:["map","specularMap","alphaMap"],isMToonMaterial:["map","normalMap","emissiveMap","shadeMultiplyTexture","rimMultiplyTexture","outlineWidthMultiplyTexture","uvAnimationMaskTexture"]};var P_=fv,J1=new Set(["1.0","1.0-beta"]),mv=class gv{get name(){return"VRMExpressionLoaderPlugin"}constructor(e){this.parser=e}afterRoot(e){return dt(this,null,function*(){e.userData.vrmExpressionManager=yield this._import(e)})}_import(e){return dt(this,null,function*(){let t=yield this._v1Import(e);if(t)return t;let i=yield this._v0Import(e);return i||null})}_v1Import(e){return dt(this,null,function*(){var t,i;let s=this.parser.json;if(!(((t=s.extensionsUsed)==null?void 0:t.indexOf("VRMC_vrm"))!==-1))return null;let o=(i=s.extensions)==null?void 0:i.VRMC_vrm;if(!o)return null;let a=o.specVersion;if(!J1.has(a))return console.warn(`VRMExpressionLoaderPlugin: Unknown VRMC_vrm specVersion "${a}"`),null;let l=o.expressions;if(!l)return null;let c=new Set(Object.values(Dp)),h=new Map;l.preset!=null&&Object.entries(l.preset).forEach(([u,f])=>{if(f!=null){if(!c.has(u)){console.warn(`VRMExpressionLoaderPlugin: Unknown preset name "${u}" detected. Ignoring the expression`);return}h.set(u,f)}}),l.custom!=null&&Object.entries(l.custom).forEach(([u,f])=>{if(c.has(u)){console.warn(`VRMExpressionLoaderPlugin: Custom expression cannot have preset name "${u}". Ignoring the expression`);return}h.set(u,f)});let d=new L_;return yield Promise.all(Array.from(h.entries()).map(u=>dt(this,[u],function*([f,p]){var _,m,g,x,b,M,A;let T=new w_(f);if(e.scene.add(T),T.isBinary=(_=p.isBinary)!=null?_:!1,T.overrideBlink=(m=p.overrideBlink)!=null?m:"none",T.overrideLookAt=(g=p.overrideLookAt)!=null?g:"none",T.overrideMouth=(x=p.overrideMouth)!=null?x:"none",(b=p.morphTargetBinds)==null||b.forEach(v=>dt(this,null,function*(){var E;if(v.node===void 0||v.index===void 0)return;let N=yield A_(e,v.node),L=v.index;if(!N.every(C=>Array.isArray(C.morphTargetInfluences)&&L<C.morphTargetInfluences.length)){console.warn(`VRMExpressionLoaderPlugin: ${p.name} attempts to index morph #${L} but not found.`);return}T.addBind(new fu({primitives:N,index:L,weight:(E=v.weight)!=null?E:1}))})),p.materialColorBinds||p.textureTransformBinds){let v=[];e.scene.traverse(E=>{let N=E.material;N&&(Array.isArray(N)?v.push(...N):v.push(N))}),(M=p.materialColorBinds)==null||M.forEach(E=>dt(this,null,function*(){v.filter(L=>{var C;let F=(C=this.parser.associations.get(L))==null?void 0:C.materials;return E.material===F}).forEach(L=>{T.addBind(new C_({material:L,type:E.type,targetValue:new _e().fromArray(E.targetValue),targetAlpha:E.targetValue[3]}))})})),(A=p.textureTransformBinds)==null||A.forEach(E=>dt(this,null,function*(){v.filter(L=>{var C;let F=(C=this.parser.associations.get(L))==null?void 0:C.materials;return E.material===F}).forEach(L=>{var C,F;T.addBind(new P_({material:L,offset:new ye().fromArray((C=E.offset)!=null?C:[0,0]),scale:new ye().fromArray((F=E.scale)!=null?F:[1,1])}))})}))}d.registerExpression(T)}))),d})}_v0Import(e){return dt(this,null,function*(){var t;let i=this.parser.json,s=(t=i.extensions)==null?void 0:t.VRM;if(!s)return null;let r=s.blendShapeMaster;if(!r)return null;let o=new L_,a=r.blendShapeGroups;if(!a)return o;let l=new Set;return yield Promise.all(a.map(c=>dt(this,null,function*(){var h;let d=c.presetName,u=d!=null&&gv.v0v1PresetNameMap[d]||null,f=u??c.name;if(f==null){console.warn("VRMExpressionLoaderPlugin: One of custom expressions has no name. Ignoring the expression");return}if(l.has(f)){console.warn(`VRMExpressionLoaderPlugin: An expression preset ${d} has duplicated entries. Ignoring the expression`);return}l.add(f);let p=new w_(f);e.scene.add(p),p.isBinary=(h=c.isBinary)!=null?h:!1,c.binds&&c.binds.forEach(m=>dt(this,null,function*(){var g;if(m.mesh===void 0||m.index===void 0)return;let x=[];if((g=i.nodes)==null||g.forEach((M,A)=>{M.mesh===m.mesh&&x.push(A)}),x.length===0){console.warn(`VRMExpressionLoaderPlugin: ${c.name} attempts to bind a morph target to the mesh #${m.mesh} but the mesh is not found or not used in the scene. Ignoring the bind.`);return}let b=m.index;yield Promise.all(x.map(M=>dt(this,null,function*(){var A;let T=yield A_(e,M);if(!T.every(v=>Array.isArray(v.morphTargetInfluences)&&b<v.morphTargetInfluences.length)){console.warn(`VRMExpressionLoaderPlugin: ${c.name} attempts to index ${b}th morph but not found.`);return}p.addBind(new fu({primitives:T,index:b,weight:.01*((A=m.weight)!=null?A:100)}))})))}));let _=c.materialValues;_&&_.length!==0&&_.forEach(m=>{if(m.materialName===void 0||m.propertyName===void 0||m.targetValue===void 0)return;let g=[];e.scene.traverse(b=>{if(b.material){let M=b.material;Array.isArray(M)?g.push(...M.filter(A=>(A.name===m.materialName||A.name===m.materialName+" (Outline)")&&g.indexOf(A)===-1)):M.name===m.materialName&&g.indexOf(M)===-1&&g.push(M)}});let x=m.propertyName;g.forEach(b=>{if(x==="_MainTex_ST"){let A=new ye(m.targetValue[0],m.targetValue[1]),T=new ye(m.targetValue[2],m.targetValue[3]);T.y=1-T.y-A.y,p.addBind(new P_({material:b,scale:A,offset:T}));return}let M=Z1[x];if(M){p.addBind(new C_({material:b,type:M,targetValue:new _e().fromArray(m.targetValue),targetAlpha:m.targetValue[3]}));return}console.warn(x+" is not supported")})}),o.registerExpression(p)}))),o})}};mv.v0v1PresetNameMap={a:"aa",e:"ee",i:"ih",o:"oh",u:"ou",blink:"blink",joy:"happy",angry:"angry",sorrow:"sad",fun:"relaxed",lookup:"lookUp",lookdown:"lookDown",lookleft:"lookLeft",lookright:"lookRight",blink_l:"blinkLeft",blink_r:"blinkRight",neutral:"neutral"};var Q1=mv;var Vp=class Jo{constructor(e,t){this._firstPersonOnlyLayer=Jo.DEFAULT_FIRSTPERSON_ONLY_LAYER,this._thirdPersonOnlyLayer=Jo.DEFAULT_THIRDPERSON_ONLY_LAYER,this._initializedLayers=!1,this.humanoid=e,this.meshAnnotations=t}copy(e){if(this.humanoid!==e.humanoid)throw new Error("VRMFirstPerson: humanoid must be same in order to copy");return this.meshAnnotations=e.meshAnnotations.map(t=>({meshes:t.meshes.concat(),type:t.type})),this}clone(){return new Jo(this.humanoid,this.meshAnnotations).copy(this)}get firstPersonOnlyLayer(){return this._firstPersonOnlyLayer}get thirdPersonOnlyLayer(){return this._thirdPersonOnlyLayer}setup({firstPersonOnlyLayer:e=Jo.DEFAULT_FIRSTPERSON_ONLY_LAYER,thirdPersonOnlyLayer:t=Jo.DEFAULT_THIRDPERSON_ONLY_LAYER}={}){this._initializedLayers||(this._firstPersonOnlyLayer=e,this._thirdPersonOnlyLayer=t,this.meshAnnotations.forEach(i=>{i.meshes.forEach(s=>{i.type==="firstPersonOnly"?(s.layers.set(this._firstPersonOnlyLayer),s.traverse(r=>r.layers.set(this._firstPersonOnlyLayer))):i.type==="thirdPersonOnly"?(s.layers.set(this._thirdPersonOnlyLayer),s.traverse(r=>r.layers.set(this._thirdPersonOnlyLayer))):i.type==="auto"&&this._createHeadlessModel(s)})}),this._initializedLayers=!0)}_excludeTriangles(e,t,i,s){let r=0;if(t!=null&&t.length>0)for(let o=0;o<e.length;o+=3){let a=e[o],l=e[o+1],c=e[o+2],h=t[a],d=i[a];if(h[0]>0&&s.includes(d[0])||h[1]>0&&s.includes(d[1])||h[2]>0&&s.includes(d[2])||h[3]>0&&s.includes(d[3]))continue;let u=t[l],f=i[l];if(u[0]>0&&s.includes(f[0])||u[1]>0&&s.includes(f[1])||u[2]>0&&s.includes(f[2])||u[3]>0&&s.includes(f[3]))continue;let p=t[c],_=i[c];p[0]>0&&s.includes(_[0])||p[1]>0&&s.includes(_[1])||p[2]>0&&s.includes(_[2])||p[3]>0&&s.includes(_[3])||(e[r++]=a,e[r++]=l,e[r++]=c)}return r}_createErasedMesh(e,t){let i=new Rs(e.geometry.clone(),e.material);i.name=`${e.name}(erase)`,i.frustumCulled=e.frustumCulled,i.layers.set(this._firstPersonOnlyLayer);let s=i.geometry,r=s.getAttribute("skinIndex"),o=r instanceof Os?[]:r.array,a=[];for(let _=0;_<o.length;_+=4)a.push([o[_],o[_+1],o[_+2],o[_+3]]);let l=s.getAttribute("skinWeight"),c=l instanceof Os?[]:l.array,h=[];for(let _=0;_<c.length;_+=4)h.push([c[_],c[_+1],c[_+2],c[_+3]]);let d=s.getIndex();if(!d)throw new Error("The geometry doesn't have an index buffer");let u=Array.from(d.array),f=this._excludeTriangles(u,h,a,t),p=[];for(let _=0;_<f;_++)p[_]=u[_];return s.setIndex(p),e.onBeforeRender&&(i.onBeforeRender=e.onBeforeRender),i.bind(new si(e.skeleton.bones,e.skeleton.boneInverses),new Re),i}_createHeadlessModelForSkinnedMesh(e,t){let i=[];if(t.skeleton.bones.forEach((r,o)=>{this._isEraseTarget(r)&&i.push(o)}),!i.length){t.layers.enable(this._thirdPersonOnlyLayer),t.layers.enable(this._firstPersonOnlyLayer);return}t.layers.set(this._thirdPersonOnlyLayer);let s=this._createErasedMesh(t,i);e.add(s)}_createHeadlessModel(e){if(e.type==="Group")if(e.layers.set(this._thirdPersonOnlyLayer),this._isEraseTarget(e))e.traverse(t=>t.layers.set(this._thirdPersonOnlyLayer));else{let t=new at;t.name=`_headless_${e.name}`,t.layers.set(this._firstPersonOnlyLayer),e.parent.add(t),e.children.filter(i=>i.type==="SkinnedMesh").forEach(i=>{let s=i;this._createHeadlessModelForSkinnedMesh(t,s)})}else if(e.type==="SkinnedMesh"){let t=e;this._createHeadlessModelForSkinnedMesh(e.parent,t)}else this._isEraseTarget(e)&&(e.layers.set(this._thirdPersonOnlyLayer),e.traverse(t=>t.layers.set(this._thirdPersonOnlyLayer)))}_isEraseTarget(e){return e===this.humanoid.getRawBoneNode("head")?!0:e.parent?this._isEraseTarget(e.parent):!1}};Vp.DEFAULT_FIRSTPERSON_ONLY_LAYER=9;Vp.DEFAULT_THIRDPERSON_ONLY_LAYER=10;var N_=Vp,ew=new Set(["1.0","1.0-beta"]),tw=class{get name(){return"VRMFirstPersonLoaderPlugin"}constructor(n){this.parser=n}afterRoot(n){return dt(this,null,function*(){let e=n.userData.vrmHumanoid;if(e!==null){if(e===void 0)throw new Error("VRMFirstPersonLoaderPlugin: vrmHumanoid is undefined. VRMHumanoidLoaderPlugin have to be used first");n.userData.vrmFirstPerson=yield this._import(n,e)}})}_import(n,e){return dt(this,null,function*(){if(e==null)return null;let t=yield this._v1Import(n,e);if(t)return t;let i=yield this._v0Import(n,e);return i||null})}_v1Import(n,e){return dt(this,null,function*(){var t,i;let s=this.parser.json;if(!(((t=s.extensionsUsed)==null?void 0:t.indexOf("VRMC_vrm"))!==-1))return null;let o=(i=s.extensions)==null?void 0:i.VRMC_vrm;if(!o)return null;let a=o.specVersion;if(!ew.has(a))return console.warn(`VRMFirstPersonLoaderPlugin: Unknown VRMC_vrm specVersion "${a}"`),null;let l=o.firstPerson,c=[],h=yield R_(n);return Array.from(h.entries()).forEach(([d,u])=>{var f,p;let _=(f=l==null?void 0:l.meshAnnotations)==null?void 0:f.find(m=>m.node===d);c.push({meshes:u,type:(p=_==null?void 0:_.type)!=null?p:"auto"})}),new N_(e,c)})}_v0Import(n,e){return dt(this,null,function*(){var t;let i=this.parser.json,s=(t=i.extensions)==null?void 0:t.VRM;if(!s)return null;let r=s.firstPerson;if(!r)return null;let o=[],a=yield R_(n);return Array.from(a.entries()).forEach(([l,c])=>{let h=i.nodes[l],d=r.meshAnnotations?r.meshAnnotations.find(u=>u.mesh===h.mesh):void 0;o.push({meshes:c,type:this._convertV0FlagToV1Type(d==null?void 0:d.firstPersonFlag)})}),new N_(e,o)})}_convertV0FlagToV1Type(n){return n==="FirstPersonOnly"?"firstPersonOnly":n==="ThirdPersonOnly"?"thirdPersonOnly":n==="Both"?"both":"auto"}};var U_=new w,D_=new w,nw=new ie,O_=class extends at{constructor(n){super(),this.vrmHumanoid=n,this._boneAxesMap=new Map,Object.values(n.humanBones).forEach(e=>{let t=new ul(1);t.matrixAutoUpdate=!1,t.material.depthTest=!1,t.material.depthWrite=!1,this.add(t),this._boneAxesMap.set(e,t)})}dispose(){Array.from(this._boneAxesMap.values()).forEach(n=>{n.geometry.dispose(),n.material.dispose()})}updateMatrixWorld(n){Array.from(this._boneAxesMap.entries()).forEach(([e,t])=>{e.node.updateWorldMatrix(!0,!1),e.node.matrixWorld.decompose(U_,nw,D_);let i=U_.set(.1,.1,.1).divide(D_);t.matrix.copy(e.node.matrixWorld).scale(i)}),super.updateMatrixWorld(n)}},Sp=["hips","spine","chest","upperChest","neck","head","leftEye","rightEye","jaw","leftUpperLeg","leftLowerLeg","leftFoot","leftToes","rightUpperLeg","rightLowerLeg","rightFoot","rightToes","leftShoulder","leftUpperArm","leftLowerArm","leftHand","rightShoulder","rightUpperArm","rightLowerArm","rightHand","leftThumbMetacarpal","leftThumbProximal","leftThumbDistal","leftIndexProximal","leftIndexIntermediate","leftIndexDistal","leftMiddleProximal","leftMiddleIntermediate","leftMiddleDistal","leftRingProximal","leftRingIntermediate","leftRingDistal","leftLittleProximal","leftLittleIntermediate","leftLittleDistal","rightThumbMetacarpal","rightThumbProximal","rightThumbDistal","rightIndexProximal","rightIndexIntermediate","rightIndexDistal","rightMiddleProximal","rightMiddleIntermediate","rightMiddleDistal","rightRingProximal","rightRingIntermediate","rightRingDistal","rightLittleProximal","rightLittleIntermediate","rightLittleDistal"];var iw={hips:null,spine:"hips",chest:"spine",upperChest:"chest",neck:"upperChest",head:"neck",leftEye:"head",rightEye:"head",jaw:"head",leftUpperLeg:"hips",leftLowerLeg:"leftUpperLeg",leftFoot:"leftLowerLeg",leftToes:"leftFoot",rightUpperLeg:"hips",rightLowerLeg:"rightUpperLeg",rightFoot:"rightLowerLeg",rightToes:"rightFoot",leftShoulder:"upperChest",leftUpperArm:"leftShoulder",leftLowerArm:"leftUpperArm",leftHand:"leftLowerArm",rightShoulder:"upperChest",rightUpperArm:"rightShoulder",rightLowerArm:"rightUpperArm",rightHand:"rightLowerArm",leftThumbMetacarpal:"leftHand",leftThumbProximal:"leftThumbMetacarpal",leftThumbDistal:"leftThumbProximal",leftIndexProximal:"leftHand",leftIndexIntermediate:"leftIndexProximal",leftIndexDistal:"leftIndexIntermediate",leftMiddleProximal:"leftHand",leftMiddleIntermediate:"leftMiddleProximal",leftMiddleDistal:"leftMiddleIntermediate",leftRingProximal:"leftHand",leftRingIntermediate:"leftRingProximal",leftRingDistal:"leftRingIntermediate",leftLittleProximal:"leftHand",leftLittleIntermediate:"leftLittleProximal",leftLittleDistal:"leftLittleIntermediate",rightThumbMetacarpal:"rightHand",rightThumbProximal:"rightThumbMetacarpal",rightThumbDistal:"rightThumbProximal",rightIndexProximal:"rightHand",rightIndexIntermediate:"rightIndexProximal",rightIndexDistal:"rightIndexIntermediate",rightMiddleProximal:"rightHand",rightMiddleIntermediate:"rightMiddleProximal",rightMiddleDistal:"rightMiddleIntermediate",rightRingProximal:"rightHand",rightRingIntermediate:"rightRingProximal",rightRingDistal:"rightRingIntermediate",rightLittleProximal:"rightHand",rightLittleIntermediate:"rightLittleProximal",rightLittleDistal:"rightLittleIntermediate"};function _v(n){return n.invert?n.invert():n.inverse(),n}var Vr=new w,zr=new ie,Op=class{constructor(n){this.humanBones=n,this.restPose=this.getAbsolutePose()}getAbsolutePose(){let n={};return Object.keys(this.humanBones).forEach(e=>{let t=e,i=this.getBoneNode(t);i&&(Vr.copy(i.position),zr.copy(i.quaternion),n[t]={position:Vr.toArray(),rotation:zr.toArray()})}),n}getPose(){let n={};return Object.keys(this.humanBones).forEach(e=>{let t=e,i=this.getBoneNode(t);if(!i)return;Vr.set(0,0,0),zr.identity();let s=this.restPose[t];s!=null&&s.position&&Vr.fromArray(s.position).negate(),s!=null&&s.rotation&&_v(zr.fromArray(s.rotation)),Vr.add(i.position),zr.premultiply(i.quaternion),n[t]={position:Vr.toArray(),rotation:zr.toArray()}}),n}setPose(n){Object.entries(n).forEach(([e,t])=>{let i=e,s=this.getBoneNode(i);if(!s)return;let r=this.restPose[i];r&&(t!=null&&t.position&&(s.position.fromArray(t.position),r.position&&s.position.add(Vr.fromArray(r.position))),t!=null&&t.rotation&&(s.quaternion.fromArray(t.rotation),r.rotation&&s.quaternion.multiply(zr.fromArray(r.rotation))))})}resetPose(){Object.entries(this.restPose).forEach(([n,e])=>{let t=this.getBoneNode(n);t&&(e!=null&&e.position&&t.position.fromArray(e.position),e!=null&&e.rotation&&t.quaternion.fromArray(e.rotation))})}getBone(n){var e;return(e=this.humanBones[n])!=null?e:void 0}getBoneNode(n){var e,t;return(t=(e=this.humanBones[n])==null?void 0:e.node)!=null?t:null}},bp=new w,sw=new ie,rw=new w,F_=class vv extends Op{static _setupTransforms(e){let t=new lt;t.name="VRMHumanoidRig";let i={},s={},r={},o={};Sp.forEach(l=>{var c;let h=e.getBoneNode(l);if(h){let d=new w,u=new ie;h.updateWorldMatrix(!0,!1),h.matrixWorld.decompose(d,u,bp),i[l]=d,s[l]=u,r[l]=h.quaternion.clone();let f=new ie;(c=h.parent)==null||c.matrixWorld.decompose(bp,f,bp),o[l]=f}});let a={};return Sp.forEach(l=>{var c;let h=e.getBoneNode(l);if(h){let d=i[l],u=l,f;for(;f==null&&(u=iw[u],u!=null);)f=i[u];let p=new lt;p.name="Normalized_"+h.name,(u?(c=a[u])==null?void 0:c.node:t).add(p),p.position.copy(d),f&&p.position.sub(f),a[l]={node:p}}}),{rigBones:a,root:t,parentWorldRotations:o,boneRotations:r}}constructor(e){let{rigBones:t,root:i,parentWorldRotations:s,boneRotations:r}=vv._setupTransforms(e);super(t),this.original=e,this.root=i,this._parentWorldRotations=s,this._boneRotations=r}update(){Sp.forEach(e=>{let t=this.original.getBoneNode(e);if(t!=null){let i=this.getBoneNode(e),s=this._parentWorldRotations[e],r=sw.copy(s).invert(),o=this._boneRotations[e];if(t.quaternion.copy(i.quaternion).multiply(s).premultiply(r).multiply(o),e==="hips"){let a=i.getWorldPosition(rw);t.parent.updateWorldMatrix(!0,!1);let l=t.parent.matrixWorld,c=a.applyMatrix4(l.invert());t.position.copy(c)}}})}},B_=class xv{get restPose(){return console.warn("VRMHumanoid: restPose is deprecated. Use either rawRestPose or normalizedRestPose instead."),this.rawRestPose}get rawRestPose(){return this._rawHumanBones.restPose}get normalizedRestPose(){return this._normalizedHumanBones.restPose}get humanBones(){return this._rawHumanBones.humanBones}get rawHumanBones(){return this._rawHumanBones.humanBones}get normalizedHumanBones(){return this._normalizedHumanBones.humanBones}get normalizedHumanBonesRoot(){return this._normalizedHumanBones.root}constructor(e,t){var i;this.autoUpdateHumanBones=(i=t==null?void 0:t.autoUpdateHumanBones)!=null?i:!0,this._rawHumanBones=new Op(e),this._normalizedHumanBones=new F_(this._rawHumanBones)}copy(e){return this.autoUpdateHumanBones=e.autoUpdateHumanBones,this._rawHumanBones=new Op(e.humanBones),this._normalizedHumanBones=new F_(this._rawHumanBones),this}clone(){return new xv(this.humanBones,{autoUpdateHumanBones:this.autoUpdateHumanBones}).copy(this)}getAbsolutePose(){return console.warn("VRMHumanoid: getAbsolutePose() is deprecated. Use either getRawAbsolutePose() or getNormalizedAbsolutePose() instead."),this.getRawAbsolutePose()}getRawAbsolutePose(){return this._rawHumanBones.getAbsolutePose()}getNormalizedAbsolutePose(){return this._normalizedHumanBones.getAbsolutePose()}getPose(){return console.warn("VRMHumanoid: getPose() is deprecated. Use either getRawPose() or getNormalizedPose() instead."),this.getRawPose()}getRawPose(){return this._rawHumanBones.getPose()}getNormalizedPose(){return this._normalizedHumanBones.getPose()}setPose(e){return console.warn("VRMHumanoid: setPose() is deprecated. Use either setRawPose() or setNormalizedPose() instead."),this.setRawPose(e)}setRawPose(e){return this._rawHumanBones.setPose(e)}setNormalizedPose(e){return this._normalizedHumanBones.setPose(e)}resetPose(){return console.warn("VRMHumanoid: resetPose() is deprecated. Use either resetRawPose() or resetNormalizedPose() instead."),this.resetRawPose()}resetRawPose(){return this._rawHumanBones.resetPose()}resetNormalizedPose(){return this._normalizedHumanBones.resetPose()}getBone(e){return console.warn("VRMHumanoid: getBone() is deprecated. Use either getRawBone() or getNormalizedBone() instead."),this.getRawBone(e)}getRawBone(e){return this._rawHumanBones.getBone(e)}getNormalizedBone(e){return this._normalizedHumanBones.getBone(e)}getBoneNode(e){return console.warn("VRMHumanoid: getBoneNode() is deprecated. Use either getRawBoneNode() or getNormalizedBoneNode() instead."),this.getRawBoneNode(e)}getRawBoneNode(e){return this._rawHumanBones.getBoneNode(e)}getNormalizedBoneNode(e){return this._normalizedHumanBones.getBoneNode(e)}update(){this.autoUpdateHumanBones&&this._normalizedHumanBones.update()}},ow={Hips:"hips",Spine:"spine",Head:"head",LeftUpperLeg:"leftUpperLeg",LeftLowerLeg:"leftLowerLeg",LeftFoot:"leftFoot",RightUpperLeg:"rightUpperLeg",RightLowerLeg:"rightLowerLeg",RightFoot:"rightFoot",LeftUpperArm:"leftUpperArm",LeftLowerArm:"leftLowerArm",LeftHand:"leftHand",RightUpperArm:"rightUpperArm",RightLowerArm:"rightLowerArm",RightHand:"rightHand"},aw=new Set(["1.0","1.0-beta"]),k_={leftThumbProximal:"leftThumbMetacarpal",leftThumbIntermediate:"leftThumbProximal",rightThumbProximal:"rightThumbMetacarpal",rightThumbIntermediate:"rightThumbProximal"},lw=class{get name(){return"VRMHumanoidLoaderPlugin"}constructor(n,e){this.parser=n,this.helperRoot=e==null?void 0:e.helperRoot,this.autoUpdateHumanBones=e==null?void 0:e.autoUpdateHumanBones}afterRoot(n){return dt(this,null,function*(){n.userData.vrmHumanoid=yield this._import(n)})}_import(n){return dt(this,null,function*(){let e=yield this._v1Import(n);if(e)return e;let t=yield this._v0Import(n);return t||null})}_v1Import(n){return dt(this,null,function*(){var e,t;let i=this.parser.json;if(!(((e=i.extensionsUsed)==null?void 0:e.indexOf("VRMC_vrm"))!==-1))return null;let r=(t=i.extensions)==null?void 0:t.VRMC_vrm;if(!r)return null;let o=r.specVersion;if(!aw.has(o))return console.warn(`VRMHumanoidLoaderPlugin: Unknown VRMC_vrm specVersion "${o}"`),null;let a=r.humanoid;if(!a)return null;let l=a.humanBones.leftThumbIntermediate!=null||a.humanBones.rightThumbIntermediate!=null,c={};a.humanBones!=null&&(yield Promise.all(Object.entries(a.humanBones).map(d=>dt(this,[d],function*([u,f]){let p=u,_=f.node;if(l){let g=k_[p];g!=null&&(p=g)}let m=yield this.parser.getDependency("node",_);if(m==null){console.warn(`A glTF node bound to the humanoid bone ${p} (index = ${_}) does not exist`);return}c[p]={node:m}}))));let h=new B_(this._ensureRequiredBonesExist(c),{autoUpdateHumanBones:this.autoUpdateHumanBones});if(n.scene.add(h.normalizedHumanBonesRoot),this.helperRoot){let d=new O_(h);this.helperRoot.add(d),d.renderOrder=this.helperRoot.renderOrder}return h})}_v0Import(n){return dt(this,null,function*(){var e;let i=(e=this.parser.json.extensions)==null?void 0:e.VRM;if(!i)return null;let s=i.humanoid;if(!s)return null;let r={};s.humanBones!=null&&(yield Promise.all(s.humanBones.map(a=>dt(this,null,function*(){let l=a.bone,c=a.node;if(l==null||c==null)return;if(c<0){console.warn(`A glTF node index for the humanoid bone ${l} is negative (${c}), ignoring this bone.`);return}let h=yield this.parser.getDependency("node",c);if(h==null){console.warn(`A glTF node bound to the humanoid bone ${l} (index = ${c}) does not exist`);return}let d=k_[l],u=d??l;if(r[u]!=null){console.warn(`Multiple bone entries for ${u} detected (index = ${c}), ignoring duplicated entries.`);return}r[u]={node:h}}))));let o=new B_(this._ensureRequiredBonesExist(r),{autoUpdateHumanBones:this.autoUpdateHumanBones});if(n.scene.add(o.normalizedHumanBonesRoot),this.helperRoot){let a=new O_(o);this.helperRoot.add(a),a.renderOrder=this.helperRoot.renderOrder}return o})}_ensureRequiredBonesExist(n){let e=Object.values(ow).filter(t=>n[t]==null);if(e.length>0)throw new Error(`VRMHumanoidLoaderPlugin: These humanoid bones are required but not exist: ${e.join(", ")}`);return n}},H_=class extends Ke{constructor(){super(),this._currentTheta=0,this._currentRadius=0,this.theta=0,this.radius=0,this._currentTheta=0,this._currentRadius=0,this._attrPos=new qe(new Float32Array(195),3),this.setAttribute("position",this._attrPos),this._attrIndex=new qe(new Uint16Array(189),1),this.setIndex(this._attrIndex),this._buildIndex(),this.update()}update(){let n=!1;this._currentTheta!==this.theta&&(this._currentTheta=this.theta,n=!0),this._currentRadius!==this.radius&&(this._currentRadius=this.radius,n=!0),n&&this._buildPosition()}_buildPosition(){this._attrPos.setXYZ(0,0,0,0);for(let n=0;n<64;n++){let e=n/63*this._currentTheta;this._attrPos.setXYZ(n+1,this._currentRadius*Math.sin(e),0,this._currentRadius*Math.cos(e))}this._attrPos.needsUpdate=!0}_buildIndex(){for(let n=0;n<63;n++)this._attrIndex.setXYZ(n*3,0,n+1,n+2);this._attrIndex.needsUpdate=!0}},cw=class extends Ke{constructor(){super(),this.radius=0,this._currentRadius=0,this.tail=new w,this._currentTail=new w,this._attrPos=new qe(new Float32Array(294),3),this.setAttribute("position",this._attrPos),this._attrIndex=new qe(new Uint16Array(194),1),this.setIndex(this._attrIndex),this._buildIndex(),this.update()}update(){let n=!1;this._currentRadius!==this.radius&&(this._currentRadius=this.radius,n=!0),this._currentTail.equals(this.tail)||(this._currentTail.copy(this.tail),n=!0),n&&this._buildPosition()}_buildPosition(){for(let n=0;n<32;n++){let e=n/16*Math.PI;this._attrPos.setXYZ(n,Math.cos(e),Math.sin(e),0),this._attrPos.setXYZ(32+n,0,Math.cos(e),Math.sin(e)),this._attrPos.setXYZ(64+n,Math.sin(e),0,Math.cos(e))}this.scale(this._currentRadius,this._currentRadius,this._currentRadius),this.translate(this._currentTail.x,this._currentTail.y,this._currentTail.z),this._attrPos.setXYZ(96,0,0,0),this._attrPos.setXYZ(97,this._currentTail.x,this._currentTail.y,this._currentTail.z),this._attrPos.needsUpdate=!0}_buildIndex(){for(let n=0;n<32;n++){let e=(n+1)%32;this._attrIndex.setXY(n*2,n,e),this._attrIndex.setXY(64+n*2,32+n,32+e),this._attrIndex.setXY(128+n*2,64+n,64+e)}this._attrIndex.setXY(192,96,97),this._attrIndex.needsUpdate=!0}},au=new ie,V_=new ie,Al=new w,z_=new w,G_=Math.sqrt(2)/2,hw=new ie(0,0,-G_,G_),uw=new w(0,1,0),dw=class extends at{constructor(n){super(),this.matrixAutoUpdate=!1,this.vrmLookAt=n;{let e=new H_;e.radius=.5;let t=new bt({color:65280,transparent:!0,opacity:.5,side:Mn,depthTest:!1,depthWrite:!1});this._meshPitch=new Ze(e,t),this.add(this._meshPitch)}{let e=new H_;e.radius=.5;let t=new bt({color:16711680,transparent:!0,opacity:.5,side:Mn,depthTest:!1,depthWrite:!1});this._meshYaw=new Ze(e,t),this.add(this._meshYaw)}{let e=new cw;e.radius=.1;let t=new Ln({color:16777215,depthTest:!1,depthWrite:!1});this._lineTarget=new ri(e,t),this._lineTarget.frustumCulled=!1,this.add(this._lineTarget)}}dispose(){this._meshYaw.geometry.dispose(),this._meshYaw.material.dispose(),this._meshPitch.geometry.dispose(),this._meshPitch.material.dispose(),this._lineTarget.geometry.dispose(),this._lineTarget.material.dispose()}updateMatrixWorld(n){let e=ke.DEG2RAD*this.vrmLookAt.yaw;this._meshYaw.geometry.theta=e,this._meshYaw.geometry.update();let t=ke.DEG2RAD*this.vrmLookAt.pitch;this._meshPitch.geometry.theta=t,this._meshPitch.geometry.update(),this.vrmLookAt.getLookAtWorldPosition(Al),this.vrmLookAt.getLookAtWorldQuaternion(au),au.multiply(this.vrmLookAt.getFaceFrontQuaternion(V_)),this._meshYaw.position.copy(Al),this._meshYaw.quaternion.copy(au),this._meshPitch.position.copy(Al),this._meshPitch.quaternion.copy(au),this._meshPitch.quaternion.multiply(V_.setFromAxisAngle(uw,e)),this._meshPitch.quaternion.multiply(hw);let{target:i,autoUpdate:s}=this.vrmLookAt;i!=null&&s&&(i.getWorldPosition(z_).sub(Al),this._lineTarget.geometry.tail.copy(z_),this._lineTarget.geometry.update(),this._lineTarget.position.copy(Al)),super.updateMatrixWorld(n)}},fw=new w,pw=new w;function Fp(n,e){return n.matrixWorld.decompose(fw,e,pw),e}function hu(n){return[Math.atan2(-n.z,n.x),Math.atan2(n.y,Math.sqrt(n.x*n.x+n.z*n.z))]}function W_(n){let e=Math.round(n/2/Math.PI);return n-2*Math.PI*e}var X_=new w(0,0,1),mw=new w,gw=new w,_w=new w,vw=new ie,Tp=new ie,q_=new ie,xw=new ie,wp=new Ut,yv=class Mv{constructor(e,t){this.offsetFromHeadBone=new w,this.autoUpdate=!0,this.faceFront=new w(0,0,1),this.humanoid=e,this.applier=t,this._yaw=0,this._pitch=0,this._needsUpdate=!0,this._restHeadWorldQuaternion=this.getLookAtWorldQuaternion(new ie)}get yaw(){return this._yaw}set yaw(e){this._yaw=e,this._needsUpdate=!0}get pitch(){return this._pitch}set pitch(e){this._pitch=e,this._needsUpdate=!0}get euler(){return console.warn("VRMLookAt: euler is deprecated. use getEuler() instead."),this.getEuler(new Ut)}getEuler(e){return e.set(ke.DEG2RAD*this._pitch,ke.DEG2RAD*this._yaw,0,"YXZ")}copy(e){if(this.humanoid!==e.humanoid)throw new Error("VRMLookAt: humanoid must be same in order to copy");return this.offsetFromHeadBone.copy(e.offsetFromHeadBone),this.applier=e.applier,this.autoUpdate=e.autoUpdate,this.target=e.target,this.faceFront.copy(e.faceFront),this}clone(){return new Mv(this.humanoid,this.applier).copy(this)}reset(){this._yaw=0,this._pitch=0,this._needsUpdate=!0}getLookAtWorldPosition(e){let t=this.humanoid.getRawBoneNode("head");return e.copy(this.offsetFromHeadBone).applyMatrix4(t.matrixWorld)}getLookAtWorldQuaternion(e){let t=this.humanoid.getRawBoneNode("head");return Fp(t,e)}getFaceFrontQuaternion(e){if(this.faceFront.distanceToSquared(X_)<.01)return e.copy(this._restHeadWorldQuaternion).invert();let[t,i]=hu(this.faceFront);return wp.set(0,.5*Math.PI+t,i,"YZX"),e.setFromEuler(wp).premultiply(xw.copy(this._restHeadWorldQuaternion).invert())}getLookAtWorldDirection(e){return this.getLookAtWorldQuaternion(Tp),this.getFaceFrontQuaternion(q_),e.copy(X_).applyQuaternion(Tp).applyQuaternion(q_).applyEuler(this.getEuler(wp))}lookAt(e){let t=vw.copy(this._restHeadWorldQuaternion).multiply(_v(this.getLookAtWorldQuaternion(Tp))),i=this.getLookAtWorldPosition(gw),s=_w.copy(e).sub(i).applyQuaternion(t).normalize(),[r,o]=hu(this.faceFront),[a,l]=hu(s),c=W_(a-r),h=W_(o-l);this._yaw=ke.RAD2DEG*c,this._pitch=ke.RAD2DEG*h,this._needsUpdate=!0}update(e){this.target!=null&&this.autoUpdate&&this.lookAt(this.target.getWorldPosition(mw)),this._needsUpdate&&(this._needsUpdate=!1,this.applier.applyYawPitch(this._yaw,this._pitch))}};yv.EULER_ORDER="YXZ";var yw=yv,Mw=new w(0,0,1),os=new ie,$o=new ie,yi=new Ut(0,0,0,"YXZ"),uu=class{constructor(n,e,t,i,s){this.humanoid=n,this.rangeMapHorizontalInner=e,this.rangeMapHorizontalOuter=t,this.rangeMapVerticalDown=i,this.rangeMapVerticalUp=s,this.faceFront=new w(0,0,1),this._restQuatLeftEye=new ie,this._restQuatRightEye=new ie,this._restLeftEyeParentWorldQuat=new ie,this._restRightEyeParentWorldQuat=new ie;let r=this.humanoid.getRawBoneNode("leftEye"),o=this.humanoid.getRawBoneNode("rightEye");r&&(this._restQuatLeftEye.copy(r.quaternion),Fp(r.parent,this._restLeftEyeParentWorldQuat)),o&&(this._restQuatRightEye.copy(o.quaternion),Fp(o.parent,this._restRightEyeParentWorldQuat))}applyYawPitch(n,e){let t=this.humanoid.getRawBoneNode("leftEye"),i=this.humanoid.getRawBoneNode("rightEye"),s=this.humanoid.getNormalizedBoneNode("leftEye"),r=this.humanoid.getNormalizedBoneNode("rightEye");t&&(e<0?yi.x=-ke.DEG2RAD*this.rangeMapVerticalDown.map(-e):yi.x=ke.DEG2RAD*this.rangeMapVerticalUp.map(e),n<0?yi.y=-ke.DEG2RAD*this.rangeMapHorizontalInner.map(-n):yi.y=ke.DEG2RAD*this.rangeMapHorizontalOuter.map(n),os.setFromEuler(yi),this._getWorldFaceFrontQuat($o),s.quaternion.copy($o).multiply(os).multiply($o.invert()),os.copy(this._restLeftEyeParentWorldQuat),t.quaternion.copy(s.quaternion).multiply(os).premultiply(os.invert()).multiply(this._restQuatLeftEye)),i&&(e<0?yi.x=-ke.DEG2RAD*this.rangeMapVerticalDown.map(-e):yi.x=ke.DEG2RAD*this.rangeMapVerticalUp.map(e),n<0?yi.y=-ke.DEG2RAD*this.rangeMapHorizontalOuter.map(-n):yi.y=ke.DEG2RAD*this.rangeMapHorizontalInner.map(n),os.setFromEuler(yi),this._getWorldFaceFrontQuat($o),r.quaternion.copy($o).multiply(os).multiply($o.invert()),os.copy(this._restRightEyeParentWorldQuat),i.quaternion.copy(r.quaternion).multiply(os).premultiply(os.invert()).multiply(this._restQuatRightEye))}lookAt(n){console.warn("VRMLookAtBoneApplier: lookAt() is deprecated. use apply() instead.");let e=ke.RAD2DEG*n.y,t=ke.RAD2DEG*n.x;this.applyYawPitch(e,t)}_getWorldFaceFrontQuat(n){if(this.faceFront.distanceToSquared(Mw)<.01)return n.identity();let[e,t]=hu(this.faceFront);return yi.set(0,.5*Math.PI+e,t,"YZX"),n.setFromEuler(yi)}};uu.type="bone";var Bp=class{constructor(n,e,t,i,s){this.expressions=n,this.rangeMapHorizontalInner=e,this.rangeMapHorizontalOuter=t,this.rangeMapVerticalDown=i,this.rangeMapVerticalUp=s}applyYawPitch(n,e){e<0?(this.expressions.setValue("lookDown",0),this.expressions.setValue("lookUp",this.rangeMapVerticalUp.map(-e))):(this.expressions.setValue("lookUp",0),this.expressions.setValue("lookDown",this.rangeMapVerticalDown.map(e))),n<0?(this.expressions.setValue("lookLeft",0),this.expressions.setValue("lookRight",this.rangeMapHorizontalOuter.map(-n))):(this.expressions.setValue("lookRight",0),this.expressions.setValue("lookLeft",this.rangeMapHorizontalOuter.map(n)))}lookAt(n){console.warn("VRMLookAtBoneApplier: lookAt() is deprecated. use apply() instead.");let e=ke.RAD2DEG*n.y,t=ke.RAD2DEG*n.x;this.applyYawPitch(e,t)}};Bp.type="expression";var Y_=class{constructor(n,e){this.inputMaxValue=n,this.outputScale=e}map(n){return this.outputScale*cv(n/this.inputMaxValue)}},Ew=new Set(["1.0","1.0-beta"]),lu=.01,Sw=class{get name(){return"VRMLookAtLoaderPlugin"}constructor(n,e){this.parser=n,this.helperRoot=e==null?void 0:e.helperRoot}afterRoot(n){return dt(this,null,function*(){let e=n.userData.vrmHumanoid;if(e===null)return;if(e===void 0)throw new Error("VRMLookAtLoaderPlugin: vrmHumanoid is undefined. VRMHumanoidLoaderPlugin have to be used first");let t=n.userData.vrmExpressionManager;if(t!==null){if(t===void 0)throw new Error("VRMLookAtLoaderPlugin: vrmExpressionManager is undefined. VRMExpressionLoaderPlugin have to be used first");n.userData.vrmLookAt=yield this._import(n,e,t)}})}_import(n,e,t){return dt(this,null,function*(){if(e==null||t==null)return null;let i=yield this._v1Import(n,e,t);if(i)return i;let s=yield this._v0Import(n,e,t);return s||null})}_v1Import(n,e,t){return dt(this,null,function*(){var i,s,r;let o=this.parser.json;if(!(((i=o.extensionsUsed)==null?void 0:i.indexOf("VRMC_vrm"))!==-1))return null;let l=(s=o.extensions)==null?void 0:s.VRMC_vrm;if(!l)return null;let c=l.specVersion;if(!Ew.has(c))return console.warn(`VRMLookAtLoaderPlugin: Unknown VRMC_vrm specVersion "${c}"`),null;let h=l.lookAt;if(!h)return null;let d=h.type==="expression"?1:10,u=this._v1ImportRangeMap(h.rangeMapHorizontalInner,d),f=this._v1ImportRangeMap(h.rangeMapHorizontalOuter,d),p=this._v1ImportRangeMap(h.rangeMapVerticalDown,d),_=this._v1ImportRangeMap(h.rangeMapVerticalUp,d),m;h.type==="expression"?m=new Bp(t,u,f,p,_):m=new uu(e,u,f,p,_);let g=this._importLookAt(e,m);return g.offsetFromHeadBone.fromArray((r=h.offsetFromHeadBone)!=null?r:[0,.06,0]),g})}_v1ImportRangeMap(n,e){var t,i;let s=(t=n==null?void 0:n.inputMaxValue)!=null?t:90,r=(i=n==null?void 0:n.outputScale)!=null?i:e;return s<lu&&(console.warn("VRMLookAtLoaderPlugin: inputMaxValue of a range map is too small. Consider reviewing the range map!"),s=lu),new Y_(s,r)}_v0Import(n,e,t){return dt(this,null,function*(){var i,s,r,o;let l=(i=this.parser.json.extensions)==null?void 0:i.VRM;if(!l)return null;let c=l.firstPerson;if(!c)return null;let h=c.lookAtTypeName==="BlendShape"?1:10,d=this._v0ImportDegreeMap(c.lookAtHorizontalInner,h),u=this._v0ImportDegreeMap(c.lookAtHorizontalOuter,h),f=this._v0ImportDegreeMap(c.lookAtVerticalDown,h),p=this._v0ImportDegreeMap(c.lookAtVerticalUp,h),_;c.lookAtTypeName==="BlendShape"?_=new Bp(t,d,u,f,p):_=new uu(e,d,u,f,p);let m=this._importLookAt(e,_);return c.firstPersonBoneOffset?m.offsetFromHeadBone.set((s=c.firstPersonBoneOffset.x)!=null?s:0,(r=c.firstPersonBoneOffset.y)!=null?r:.06,-((o=c.firstPersonBoneOffset.z)!=null?o:0)):m.offsetFromHeadBone.set(0,.06,0),m.faceFront.set(0,0,-1),_ instanceof uu&&_.faceFront.set(0,0,-1),m})}_v0ImportDegreeMap(n,e){var t,i;let s=n==null?void 0:n.curve;JSON.stringify(s)!=="[0,0,0,1,1,1,1,0]"&&console.warn("Curves of LookAtDegreeMap defined in VRM 0.0 are not supported");let r=(t=n==null?void 0:n.xRange)!=null?t:90,o=(i=n==null?void 0:n.yRange)!=null?i:e;return r<lu&&(console.warn("VRMLookAtLoaderPlugin: xRange of a degree map is too small. Consider reviewing the degree map!"),r=lu),new Y_(r,o)}_importLookAt(n,e){let t=new yw(n,e);if(this.helperRoot){let i=new dw(t);this.helperRoot.add(i),i.renderOrder=this.helperRoot.renderOrder}return t}};function bw(n,e){return typeof n!="string"||n===""?"":(/^https?:\/\//i.test(e)&&/^\//.test(n)&&(e=e.replace(/(^https?:\/\/[^/]+).*/i,"$1")),/^(https?:)?\/\//i.test(n)||/^data:.*,.*$/i.test(n)||/^blob:.*$/i.test(n)?n:e+n)}var Tw=new Set(["1.0","1.0-beta"]),ww=class{get name(){return"VRMMetaLoaderPlugin"}constructor(n,e){var t,i,s;this.parser=n,this.needThumbnailImage=(t=e==null?void 0:e.needThumbnailImage)!=null?t:!1,this.acceptLicenseUrls=(i=e==null?void 0:e.acceptLicenseUrls)!=null?i:["https://vrm.dev/licenses/1.0/"],this.acceptV0Meta=(s=e==null?void 0:e.acceptV0Meta)!=null?s:!0}afterRoot(n){return dt(this,null,function*(){n.userData.vrmMeta=yield this._import(n)})}_import(n){return dt(this,null,function*(){let e=yield this._v1Import(n);if(e!=null)return e;let t=yield this._v0Import(n);return t??null})}_v1Import(n){return dt(this,null,function*(){var e,t,i;let s=this.parser.json;if(!(((e=s.extensionsUsed)==null?void 0:e.indexOf("VRMC_vrm"))!==-1))return null;let o=(t=s.extensions)==null?void 0:t.VRMC_vrm;if(o==null)return null;let a=o.specVersion;if(!Tw.has(a))return console.warn(`VRMMetaLoaderPlugin: Unknown VRMC_vrm specVersion "${a}"`),null;let l=o.meta;if(!l)return null;let c=l.licenseUrl;if(!new Set(this.acceptLicenseUrls).has(c))throw new Error(`VRMMetaLoaderPlugin: The license url "${c}" is not accepted`);let d;return this.needThumbnailImage&&l.thumbnailImage!=null&&(d=(i=yield this._extractGLTFImage(l.thumbnailImage))!=null?i:void 0),{metaVersion:"1",name:l.name,version:l.version,authors:l.authors,copyrightInformation:l.copyrightInformation,contactInformation:l.contactInformation,references:l.references,thirdPartyLicenses:l.thirdPartyLicenses,thumbnailImage:d,licenseUrl:l.licenseUrl,avatarPermission:l.avatarPermission,allowExcessivelyViolentUsage:l.allowExcessivelyViolentUsage,allowExcessivelySexualUsage:l.allowExcessivelySexualUsage,commercialUsage:l.commercialUsage,allowPoliticalOrReligiousUsage:l.allowPoliticalOrReligiousUsage,allowAntisocialOrHateUsage:l.allowAntisocialOrHateUsage,creditNotation:l.creditNotation,allowRedistribution:l.allowRedistribution,modification:l.modification,otherLicenseUrl:l.otherLicenseUrl}})}_v0Import(n){return dt(this,null,function*(){var e;let i=(e=this.parser.json.extensions)==null?void 0:e.VRM;if(!i)return null;let s=i.meta;if(!s)return null;if(!this.acceptV0Meta)throw new Error("VRMMetaLoaderPlugin: Attempted to load VRM0.0 meta but acceptV0Meta is false");let r;return this.needThumbnailImage&&s.texture!=null&&s.texture!==-1&&(r=yield this.parser.getDependency("texture",s.texture)),{metaVersion:"0",allowedUserName:s.allowedUserName,author:s.author,commercialUssageName:s.commercialUssageName,contactInformation:s.contactInformation,licenseName:s.licenseName,otherLicenseUrl:s.otherLicenseUrl,otherPermissionUrl:s.otherPermissionUrl,reference:s.reference,sexualUssageName:s.sexualUssageName,texture:r??void 0,title:s.title,version:s.version,violentUssageName:s.violentUssageName}})}_extractGLTFImage(n){return dt(this,null,function*(){var e;let i=(e=this.parser.json.images)==null?void 0:e[n];if(i==null)return console.warn(`VRMMetaLoaderPlugin: Attempt to use images[${n}] of glTF as a thumbnail but the image doesn't exist`),null;let s=i.uri;if(i.bufferView!=null){let o=yield this.parser.getDependency("bufferView",i.bufferView),a=new Blob([o],{type:i.mimeType});s=URL.createObjectURL(a)}return s==null?(console.warn(`VRMMetaLoaderPlugin: Attempt to use images[${n}] of glTF as a thumbnail but the image couldn't load properly`),null):yield new Uo().loadAsync(bw(s,this.parser.options.path)).catch(o=>(console.error(o),console.warn("VRMMetaLoaderPlugin: Failed to load a thumbnail image"),null))})}},Aw=class{constructor(n){this.scene=n.scene,this.meta=n.meta,this.humanoid=n.humanoid,this.expressionManager=n.expressionManager,this.firstPerson=n.firstPerson,this.lookAt=n.lookAt}update(n){this.humanoid.update(),this.lookAt&&this.lookAt.update(n),this.expressionManager&&this.expressionManager.update()}};var Rw=class extends Aw{constructor(n){super(n),this.materials=n.materials,this.springBoneManager=n.springBoneManager,this.nodeConstraintManager=n.nodeConstraintManager}update(n){super.update(n),this.nodeConstraintManager&&this.nodeConstraintManager.update(),this.springBoneManager&&this.springBoneManager.update(n),this.materials&&this.materials.forEach(e=>{e.update&&e.update(n)})}},Lw=Object.defineProperty,j_=Object.getOwnPropertySymbols,Cw=Object.prototype.hasOwnProperty,Iw=Object.prototype.propertyIsEnumerable,$_=(n,e,t)=>e in n?Lw(n,e,{enumerable:!0,configurable:!0,writable:!0,value:t}):n[e]=t,Z_=(n,e)=>{for(var t in e||(e={}))Cw.call(e,t)&&$_(n,t,e[t]);if(j_)for(var t of j_(e))Iw.call(e,t)&&$_(n,t,e[t]);return n},Wr=(n,e,t)=>new Promise((i,s)=>{var r=l=>{try{a(t.next(l))}catch(c){s(c)}},o=l=>{try{a(t.throw(l))}catch(c){s(c)}},a=l=>l.done?i(l.value):Promise.resolve(l.value).then(r,o);a((t=t.apply(n,e)).next())}),Pw={"":3e3,srgb:3001};function Nw(n,e){parseInt("187",10)>=152?n.colorSpace=e:n.encoding=Pw[e]}var Uw=class{get pending(){return Promise.all(this._pendings)}constructor(n,e){this._parser=n,this._materialParams=e,this._pendings=[]}assignPrimitive(n,e){e!=null&&(this._materialParams[n]=e)}assignColor(n,e,t){if(e!=null){let i=new _e().fromArray(e);t&&i.convertSRGBToLinear(),this._materialParams[n]=i}}assignTexture(n,e,t){return Wr(this,null,function*(){let i=Wr(this,null,function*(){if(e!=null){let s=yield this._parser.assignTexture(this._materialParams,n,e);if(s==null){console.warn("GLTFMToonMaterialParamsAssignHelper: Failed to load texture. The rendering result may be wrong");return}t&&Nw(s,"srgb")}});return this._pendings.push(i),i})}assignTextureByIndex(n,e,t){return Wr(this,null,function*(){return this.assignTexture(n,e!=null?{index:e}:void 0,t)})}},Dw=`// #define PHONG

varying vec3 vViewPosition;

#ifndef FLAT_SHADED
  varying vec3 vNormal;
#endif

#include <common>

// #include <uv_pars_vertex>
#ifdef MTOON_USE_UV
  varying vec2 vUv;

  // COMPAT: pre-r151 uses a common uvTransform
  #if THREE_VRM_THREE_REVISION < 151
    uniform mat3 uvTransform;
  #endif
#endif

// #include <uv2_pars_vertex>
// COMAPT: pre-r151 uses uv2 for lightMap and aoMap
#if THREE_VRM_THREE_REVISION < 151
  #if defined( USE_LIGHTMAP ) || defined( USE_AOMAP )
    attribute vec2 uv2;
    varying vec2 vUv2;
    uniform mat3 uv2Transform;
  #endif
#endif

// #include <displacementmap_pars_vertex>
// #include <envmap_pars_vertex>
#include <color_pars_vertex>
#include <fog_pars_vertex>
#include <morphtarget_pars_vertex>
#include <skinning_pars_vertex>
#include <shadowmap_pars_vertex>
#include <logdepthbuf_pars_vertex>
#include <clipping_planes_pars_vertex>

#ifdef USE_OUTLINEWIDTHMULTIPLYTEXTURE
  uniform sampler2D outlineWidthMultiplyTexture;
  uniform mat3 outlineWidthMultiplyTextureUvTransform;
#endif

uniform float outlineWidthFactor;

void main() {

  // #include <uv_vertex>
  #ifdef MTOON_USE_UV
    // COMPAT: pre-r151 uses a common uvTransform
    #if THREE_VRM_THREE_REVISION >= 151
      vUv = uv;
    #else
      vUv = ( uvTransform * vec3( uv, 1 ) ).xy;
    #endif
  #endif

  // #include <uv2_vertex>
  // COMAPT: pre-r151 uses uv2 for lightMap and aoMap
  #if THREE_VRM_THREE_REVISION < 151
    #if defined( USE_LIGHTMAP ) || defined( USE_AOMAP )
      vUv2 = ( uv2Transform * vec3( uv2, 1 ) ).xy;
    #endif
  #endif

  #include <color_vertex>

  #include <beginnormal_vertex>
  #include <morphnormal_vertex>
  #include <skinbase_vertex>
  #include <skinnormal_vertex>

  // we need this to compute the outline properly
  objectNormal = normalize( objectNormal );

  #include <defaultnormal_vertex>

  #ifndef FLAT_SHADED // Normal computed with derivatives when FLAT_SHADED
    vNormal = normalize( transformedNormal );
  #endif

  #include <begin_vertex>

  #include <morphtarget_vertex>
  #include <skinning_vertex>
  // #include <displacementmap_vertex>
  #include <project_vertex>
  #include <logdepthbuf_vertex>
  #include <clipping_planes_vertex>

  vViewPosition = - mvPosition.xyz;

  #ifdef OUTLINE
    float worldNormalLength = length( transformedNormal );
    vec3 outlineOffset = outlineWidthFactor * worldNormalLength * objectNormal;

    #ifdef USE_OUTLINEWIDTHMULTIPLYTEXTURE
      vec2 outlineWidthMultiplyTextureUv = ( outlineWidthMultiplyTextureUvTransform * vec3( vUv, 1 ) ).xy;
      float outlineTex = texture2D( outlineWidthMultiplyTexture, outlineWidthMultiplyTextureUv ).g;
      outlineOffset *= outlineTex;
    #endif

    #ifdef OUTLINE_WIDTH_SCREEN
      outlineOffset *= vViewPosition.z / projectionMatrix[ 1 ].y;
    #endif

    gl_Position = projectionMatrix * modelViewMatrix * vec4( outlineOffset + transformed, 1.0 );

    gl_Position.z += 1E-6 * gl_Position.w; // anti-artifact magic
  #endif

  #include <worldpos_vertex>
  // #include <envmap_vertex>
  #include <shadowmap_vertex>
  #include <fog_vertex>

}`,Ow=`// #define PHONG

uniform vec3 litFactor;

uniform float opacity;

uniform vec3 shadeColorFactor;
#ifdef USE_SHADEMULTIPLYTEXTURE
  uniform sampler2D shadeMultiplyTexture;
  uniform mat3 shadeMultiplyTextureUvTransform;
#endif

uniform float shadingShiftFactor;
uniform float shadingToonyFactor;

#ifdef USE_SHADINGSHIFTTEXTURE
  uniform sampler2D shadingShiftTexture;
  uniform mat3 shadingShiftTextureUvTransform;
  uniform float shadingShiftTextureScale;
#endif

uniform float giEqualizationFactor;

uniform vec3 parametricRimColorFactor;
#ifdef USE_RIMMULTIPLYTEXTURE
  uniform sampler2D rimMultiplyTexture;
  uniform mat3 rimMultiplyTextureUvTransform;
#endif
uniform float rimLightingMixFactor;
uniform float parametricRimFresnelPowerFactor;
uniform float parametricRimLiftFactor;

#ifdef USE_MATCAPTEXTURE
  uniform vec3 matcapFactor;
  uniform sampler2D matcapTexture;
  uniform mat3 matcapTextureUvTransform;
#endif

uniform vec3 emissive;
uniform float emissiveIntensity;

uniform vec3 outlineColorFactor;
uniform float outlineLightingMixFactor;

#ifdef USE_UVANIMATIONMASKTEXTURE
  uniform sampler2D uvAnimationMaskTexture;
  uniform mat3 uvAnimationMaskTextureUvTransform;
#endif

uniform float uvAnimationScrollXOffset;
uniform float uvAnimationScrollYOffset;
uniform float uvAnimationRotationPhase;

#include <common>
#include <packing>
#include <dithering_pars_fragment>
#include <color_pars_fragment>

// #include <uv_pars_fragment>
#if ( defined( MTOON_USE_UV ) && !defined( MTOON_UVS_VERTEX_ONLY ) )
  varying vec2 vUv;
#endif

// #include <uv2_pars_fragment>
// COMAPT: pre-r151 uses uv2 for lightMap and aoMap
#if THREE_VRM_THREE_REVISION < 151
  #if defined( USE_LIGHTMAP ) || defined( USE_AOMAP )
    varying vec2 vUv2;
  #endif
#endif

#include <map_pars_fragment>

#ifdef USE_MAP
  uniform mat3 mapUvTransform;
#endif

// #include <alphamap_pars_fragment>

#include <alphatest_pars_fragment>

#include <aomap_pars_fragment>
// #include <lightmap_pars_fragment>
#include <emissivemap_pars_fragment>

#ifdef USE_EMISSIVEMAP
  uniform mat3 emissiveMapUvTransform;
#endif

// #include <envmap_common_pars_fragment>
// #include <envmap_pars_fragment>
// #include <cube_uv_reflection_fragment>
#include <fog_pars_fragment>

// #include <bsdfs>
// COMPAT: pre-r151 doesn't have BRDF_Lambert in <common>
#if THREE_VRM_THREE_REVISION < 151
  vec3 BRDF_Lambert( const in vec3 diffuseColor ) {
    return RECIPROCAL_PI * diffuseColor;
  }
#endif

#include <lights_pars_begin>

#include <normal_pars_fragment>

// #include <lights_phong_pars_fragment>
varying vec3 vViewPosition;

struct MToonMaterial {
  vec3 diffuseColor;
  vec3 shadeColor;
  float shadingShift;
};

float linearstep( float a, float b, float t ) {
  return clamp( ( t - a ) / ( b - a ), 0.0, 1.0 );
}

/**
 * Convert NdotL into toon shading factor using shadingShift and shadingToony
 */
float getShading(
  const in float dotNL,
  const in float shadow,
  const in float shadingShift
) {
  float shading = dotNL;
  shading = shading + shadingShift;
  shading = linearstep( -1.0 + shadingToonyFactor, 1.0 - shadingToonyFactor, shading );
  shading *= shadow;
  return shading;
}

/**
 * Mix diffuseColor and shadeColor using shading factor and light color
 */
vec3 getDiffuse(
  const in MToonMaterial material,
  const in float shading,
  in vec3 lightColor
) {
  #ifdef DEBUG_LITSHADERATE
    return vec3( BRDF_Lambert( shading * lightColor ) );
  #endif

  vec3 col = lightColor * BRDF_Lambert( mix( material.shadeColor, material.diffuseColor, shading ) );

  // The "comment out if you want to PBR absolutely" line
  #ifdef V0_COMPAT_SHADE
    col = min( col, material.diffuseColor );
  #endif

  return col;
}

// COMPAT: pre-r156 uses a struct GeometricContext
#if THREE_VRM_THREE_REVISION >= 157
  void RE_Direct_MToon( const in IncidentLight directLight, const in vec3 geometryPosition, const in vec3 geometryNormal, const in vec3 geometryViewDir, const in vec3 geometryClearcoatNormal, const in MToonMaterial material, const in float shadow, inout ReflectedLight reflectedLight ) {
    float dotNL = clamp( dot( geometryNormal, directLight.direction ), -1.0, 1.0 );
    vec3 irradiance = directLight.color;

    // directSpecular will be used for rim lighting, not an actual specular
    reflectedLight.directSpecular += irradiance;

    irradiance *= dotNL;

    float shading = getShading( dotNL, shadow, material.shadingShift );

    // toon shaded diffuse
    reflectedLight.directDiffuse += getDiffuse( material, shading, directLight.color );
  }

  void RE_IndirectDiffuse_MToon( const in vec3 irradiance, const in vec3 geometryPosition, const in vec3 geometryNormal, const in vec3 geometryViewDir, const in vec3 geometryClearcoatNormal, const in MToonMaterial material, inout ReflectedLight reflectedLight ) {
    // indirect diffuse will use diffuseColor, no shadeColor involved
    reflectedLight.indirectDiffuse += irradiance * BRDF_Lambert( material.diffuseColor );

    // directSpecular will be used for rim lighting, not an actual specular
    reflectedLight.directSpecular += irradiance;
  }
#else
  void RE_Direct_MToon( const in IncidentLight directLight, const in GeometricContext geometry, const in MToonMaterial material, const in float shadow, inout ReflectedLight reflectedLight ) {
    float dotNL = clamp( dot( geometry.normal, directLight.direction ), -1.0, 1.0 );
    vec3 irradiance = directLight.color;

    // directSpecular will be used for rim lighting, not an actual specular
    reflectedLight.directSpecular += irradiance;

    irradiance *= dotNL;

    float shading = getShading( dotNL, shadow, material.shadingShift );

    // toon shaded diffuse
    reflectedLight.directDiffuse += getDiffuse( material, shading, directLight.color );
  }

  void RE_IndirectDiffuse_MToon( const in vec3 irradiance, const in GeometricContext geometry, const in MToonMaterial material, inout ReflectedLight reflectedLight ) {
    // indirect diffuse will use diffuseColor, no shadeColor involved
    reflectedLight.indirectDiffuse += irradiance * BRDF_Lambert( material.diffuseColor );

    // directSpecular will be used for rim lighting, not an actual specular
    reflectedLight.directSpecular += irradiance;
  }
#endif

#define RE_Direct RE_Direct_MToon
#define RE_IndirectDiffuse RE_IndirectDiffuse_MToon
#define Material_LightProbeLOD( material ) (0)

#include <shadowmap_pars_fragment>
// #include <bumpmap_pars_fragment>

// #include <normalmap_pars_fragment>
#ifdef USE_NORMALMAP

  uniform sampler2D normalMap;
  uniform mat3 normalMapUvTransform;
  uniform vec2 normalScale;

#endif

// COMPAT: pre-r151
// USE_NORMALMAP_OBJECTSPACE used to be OBJECTSPACE_NORMALMAP in pre-r151
#if defined( USE_NORMALMAP_OBJECTSPACE ) || defined( OBJECTSPACE_NORMALMAP )

  uniform mat3 normalMatrix;

#endif

// COMPAT: pre-r151
// USE_NORMALMAP_TANGENTSPACE used to be TANGENTSPACE_NORMALMAP in pre-r151
#if ! defined ( USE_TANGENT ) && ( defined ( USE_NORMALMAP_TANGENTSPACE ) || defined ( TANGENTSPACE_NORMALMAP ) )

  // Per-Pixel Tangent Space Normal Mapping
  // http://hacksoflife.blogspot.ch/2009/11/per-pixel-tangent-space-normal-mapping.html

  // three-vrm specific change: it requires \`uv\` as an input in order to support uv scrolls

  // Temporary compat against shader change @ Three.js r126, r151
  #if THREE_VRM_THREE_REVISION >= 151

    mat3 getTangentFrame( vec3 eye_pos, vec3 surf_norm, vec2 uv ) {

      vec3 q0 = dFdx( eye_pos.xyz );
      vec3 q1 = dFdy( eye_pos.xyz );
      vec2 st0 = dFdx( uv.st );
      vec2 st1 = dFdy( uv.st );

      vec3 N = surf_norm;

      vec3 q1perp = cross( q1, N );
      vec3 q0perp = cross( N, q0 );

      vec3 T = q1perp * st0.x + q0perp * st1.x;
      vec3 B = q1perp * st0.y + q0perp * st1.y;

      float det = max( dot( T, T ), dot( B, B ) );
      float scale = ( det == 0.0 ) ? 0.0 : inversesqrt( det );

      return mat3( T * scale, B * scale, N );

    }

  #else

    vec3 perturbNormal2Arb( vec2 uv, vec3 eye_pos, vec3 surf_norm, vec3 mapN, float faceDirection ) {

      vec3 q0 = vec3( dFdx( eye_pos.x ), dFdx( eye_pos.y ), dFdx( eye_pos.z ) );
      vec3 q1 = vec3( dFdy( eye_pos.x ), dFdy( eye_pos.y ), dFdy( eye_pos.z ) );
      vec2 st0 = dFdx( uv.st );
      vec2 st1 = dFdy( uv.st );

      vec3 N = normalize( surf_norm );

      vec3 q1perp = cross( q1, N );
      vec3 q0perp = cross( N, q0 );

      vec3 T = q1perp * st0.x + q0perp * st1.x;
      vec3 B = q1perp * st0.y + q0perp * st1.y;

      // three-vrm specific change: Workaround for the issue that happens when delta of uv = 0.0
      // TODO: Is this still required? Or shall I make a PR about it?
      if ( length( T ) == 0.0 || length( B ) == 0.0 ) {
        return surf_norm;
      }

      float det = max( dot( T, T ), dot( B, B ) );
      float scale = ( det == 0.0 ) ? 0.0 : faceDirection * inversesqrt( det );

      return normalize( T * ( mapN.x * scale ) + B * ( mapN.y * scale ) + N * mapN.z );

    }

  #endif

#endif

// #include <specularmap_pars_fragment>
#include <logdepthbuf_pars_fragment>
#include <clipping_planes_pars_fragment>

// == post correction ==========================================================
void postCorrection() {
  #include <tonemapping_fragment>
  #include <colorspace_fragment>
  #include <fog_fragment>
  #include <premultiplied_alpha_fragment>
  #include <dithering_fragment>
}

// == main procedure ===========================================================
void main() {
  #include <clipping_planes_fragment>

  vec2 uv = vec2(0.5, 0.5);

  #if ( defined( MTOON_USE_UV ) && !defined( MTOON_UVS_VERTEX_ONLY ) )
    uv = vUv;

    float uvAnimMask = 1.0;
    #ifdef USE_UVANIMATIONMASKTEXTURE
      vec2 uvAnimationMaskTextureUv = ( uvAnimationMaskTextureUvTransform * vec3( uv, 1 ) ).xy;
      uvAnimMask = texture2D( uvAnimationMaskTexture, uvAnimationMaskTextureUv ).b;
    #endif

    float uvRotCos = cos( uvAnimationRotationPhase * uvAnimMask );
    float uvRotSin = sin( uvAnimationRotationPhase * uvAnimMask );
    uv = mat2( uvRotCos, -uvRotSin, uvRotSin, uvRotCos ) * ( uv - 0.5 ) + 0.5;
    uv = uv + vec2( uvAnimationScrollXOffset, uvAnimationScrollYOffset ) * uvAnimMask;
  #endif

  #ifdef DEBUG_UV
    gl_FragColor = vec4( 0.0, 0.0, 0.0, 1.0 );
    #if ( defined( MTOON_USE_UV ) && !defined( MTOON_UVS_VERTEX_ONLY ) )
      gl_FragColor = vec4( uv, 0.0, 1.0 );
    #endif
    return;
  #endif

  vec4 diffuseColor = vec4( litFactor, opacity );
  ReflectedLight reflectedLight = ReflectedLight( vec3( 0.0 ), vec3( 0.0 ), vec3( 0.0 ), vec3( 0.0 ) );
  vec3 totalEmissiveRadiance = emissive * emissiveIntensity;

  #include <logdepthbuf_fragment>

  // #include <map_fragment>
  #ifdef USE_MAP
    vec2 mapUv = ( mapUvTransform * vec3( uv, 1 ) ).xy;
    vec4 sampledDiffuseColor = texture2D( map, mapUv );
    #ifdef DECODE_VIDEO_TEXTURE
      sampledDiffuseColor = vec4( mix( pow( sampledDiffuseColor.rgb * 0.9478672986 + vec3( 0.0521327014 ), vec3( 2.4 ) ), sampledDiffuseColor.rgb * 0.0773993808, vec3( lessThanEqual( sampledDiffuseColor.rgb, vec3( 0.04045 ) ) ) ), sampledDiffuseColor.w );
    #endif
    diffuseColor *= sampledDiffuseColor;
  #endif

  // #include <color_fragment>
  #if ( defined( USE_COLOR ) && !defined( IGNORE_VERTEX_COLOR ) )
    diffuseColor.rgb *= vColor;
  #endif

  // #include <alphamap_fragment>

  #include <alphatest_fragment>

  // #include <specularmap_fragment>

  // #include <normal_fragment_begin>
  float faceDirection = gl_FrontFacing ? 1.0 : -1.0;

  #ifdef FLAT_SHADED

    vec3 fdx = dFdx( vViewPosition );
    vec3 fdy = dFdy( vViewPosition );
    vec3 normal = normalize( cross( fdx, fdy ) );

  #else

    vec3 normal = normalize( vNormal );

    #ifdef DOUBLE_SIDED

      normal *= faceDirection;

    #endif

  #endif

  #ifdef USE_NORMALMAP

    vec2 normalMapUv = ( normalMapUvTransform * vec3( uv, 1 ) ).xy;

  #endif

  #ifdef USE_NORMALMAP_TANGENTSPACE

    #ifdef USE_TANGENT

      mat3 tbn = mat3( normalize( vTangent ), normalize( vBitangent ), normal );

    #else

      mat3 tbn = getTangentFrame( - vViewPosition, normal, normalMapUv );

    #endif

    #if defined( DOUBLE_SIDED ) && ! defined( FLAT_SHADED )

      tbn[0] *= faceDirection;
      tbn[1] *= faceDirection;

    #endif

  #endif

  #ifdef USE_CLEARCOAT_NORMALMAP

    #ifdef USE_TANGENT

      mat3 tbn2 = mat3( normalize( vTangent ), normalize( vBitangent ), normal );

    #else

      mat3 tbn2 = getTangentFrame( - vViewPosition, normal, vClearcoatNormalMapUv );

    #endif

    #if defined( DOUBLE_SIDED ) && ! defined( FLAT_SHADED )

      tbn2[0] *= faceDirection;
      tbn2[1] *= faceDirection;

    #endif

  #endif

  // non perturbed normal for clearcoat among others

  vec3 nonPerturbedNormal = normal;

  #ifdef OUTLINE
    normal *= -1.0;
  #endif

  // #include <normal_fragment_maps>

  // COMPAT: pre-r151
  // USE_NORMALMAP_OBJECTSPACE used to be OBJECTSPACE_NORMALMAP in pre-r151
  #if defined( USE_NORMALMAP_OBJECTSPACE ) || defined( OBJECTSPACE_NORMALMAP )

    normal = texture2D( normalMap, normalMapUv ).xyz * 2.0 - 1.0; // overrides both flatShading and attribute normals

    #ifdef FLIP_SIDED

      normal = - normal;

    #endif

    #ifdef DOUBLE_SIDED

      normal = normal * faceDirection;

    #endif

    normal = normalize( normalMatrix * normal );

  // COMPAT: pre-r151
  // USE_NORMALMAP_TANGENTSPACE used to be TANGENTSPACE_NORMALMAP in pre-r151
  #elif defined( USE_NORMALMAP_TANGENTSPACE ) || defined( TANGENTSPACE_NORMALMAP )

    vec3 mapN = texture2D( normalMap, normalMapUv ).xyz * 2.0 - 1.0;
    mapN.xy *= normalScale;

    // COMPAT: pre-r151
    #if THREE_VRM_THREE_REVISION >= 151 || defined( USE_TANGENT )

      normal = normalize( tbn * mapN );

    #else

      normal = perturbNormal2Arb( uv, -vViewPosition, normal, mapN, faceDirection );

    #endif

  #endif

  // #include <emissivemap_fragment>
  #ifdef USE_EMISSIVEMAP
    vec2 emissiveMapUv = ( emissiveMapUvTransform * vec3( uv, 1 ) ).xy;
    totalEmissiveRadiance *= texture2D( emissiveMap, emissiveMapUv ).rgb;
  #endif

  #ifdef DEBUG_NORMAL
    gl_FragColor = vec4( 0.5 + 0.5 * normal, 1.0 );
    return;
  #endif

  // -- MToon: lighting --------------------------------------------------------
  // accumulation
  // #include <lights_phong_fragment>
  MToonMaterial material;

  material.diffuseColor = diffuseColor.rgb;

  material.shadeColor = shadeColorFactor;
  #ifdef USE_SHADEMULTIPLYTEXTURE
    vec2 shadeMultiplyTextureUv = ( shadeMultiplyTextureUvTransform * vec3( uv, 1 ) ).xy;
    material.shadeColor *= texture2D( shadeMultiplyTexture, shadeMultiplyTextureUv ).rgb;
  #endif

  #if ( defined( USE_COLOR ) && !defined( IGNORE_VERTEX_COLOR ) )
    material.shadeColor.rgb *= vColor;
  #endif

  material.shadingShift = shadingShiftFactor;
  #ifdef USE_SHADINGSHIFTTEXTURE
    vec2 shadingShiftTextureUv = ( shadingShiftTextureUvTransform * vec3( uv, 1 ) ).xy;
    material.shadingShift += texture2D( shadingShiftTexture, shadingShiftTextureUv ).r * shadingShiftTextureScale;
  #endif

  // #include <lights_fragment_begin>

  // MToon Specific changes:
  // Since we want to take shadows into account of shading instead of irradiance,
  // we had to modify the codes that multiplies the results of shadowmap into color of direct lights.

  // COMPAT: pre-r156 uses a struct GeometricContext
  #if THREE_VRM_THREE_REVISION >= 157
    vec3 geometryPosition = - vViewPosition;
    vec3 geometryNormal = normal;
    vec3 geometryViewDir = ( isOrthographic ) ? vec3( 0, 0, 1 ) : normalize( vViewPosition );

    vec3 geometryClearcoatNormal;

    #ifdef USE_CLEARCOAT

      geometryClearcoatNormal = clearcoatNormal;

    #endif
  #else
    GeometricContext geometry;

    geometry.position = - vViewPosition;
    geometry.normal = normal;
    geometry.viewDir = ( isOrthographic ) ? vec3( 0, 0, 1 ) : normalize( vViewPosition );

    #ifdef USE_CLEARCOAT

      geometry.clearcoatNormal = clearcoatNormal;

    #endif
  #endif

  IncidentLight directLight;

  // since these variables will be used in unrolled loop, we have to define in prior
  float shadow;

  #if ( NUM_POINT_LIGHTS > 0 ) && defined( RE_Direct )

    PointLight pointLight;
    #if defined( USE_SHADOWMAP ) && NUM_POINT_LIGHT_SHADOWS > 0
    PointLightShadow pointLightShadow;
    #endif

    #pragma unroll_loop_start
    for ( int i = 0; i < NUM_POINT_LIGHTS; i ++ ) {

      pointLight = pointLights[ i ];

      // COMPAT: pre-r156 uses a struct GeometricContext
      #if THREE_VRM_THREE_REVISION >= 157
        getPointLightInfo( pointLight, geometryPosition, directLight );
      #else
        getPointLightInfo( pointLight, geometry, directLight );
      #endif

      shadow = 1.0;
      #if defined( USE_SHADOWMAP ) && ( UNROLLED_LOOP_INDEX < NUM_POINT_LIGHT_SHADOWS )
      pointLightShadow = pointLightShadows[ i ];
      // COMPAT: pre-r166
      // r166 introduced shadowIntensity
      #if THREE_VRM_THREE_REVISION >= 166
        shadow = all( bvec2( directLight.visible, receiveShadow ) ) ? getPointShadow( pointShadowMap[ i ], pointLightShadow.shadowMapSize, pointLightShadow.shadowIntensity, pointLightShadow.shadowBias, pointLightShadow.shadowRadius, vPointShadowCoord[ i ], pointLightShadow.shadowCameraNear, pointLightShadow.shadowCameraFar ) : 1.0;
      #else
        shadow = all( bvec2( directLight.visible, receiveShadow ) ) ? getPointShadow( pointShadowMap[ i ], pointLightShadow.shadowMapSize, pointLightShadow.shadowBias, pointLightShadow.shadowRadius, vPointShadowCoord[ i ], pointLightShadow.shadowCameraNear, pointLightShadow.shadowCameraFar ) : 1.0;
      #endif
      #endif

      // COMPAT: pre-r156 uses a struct GeometricContext
      #if THREE_VRM_THREE_REVISION >= 157
        RE_Direct( directLight, geometryPosition, geometryNormal, geometryViewDir, geometryClearcoatNormal, material, shadow, reflectedLight );
      #else
        RE_Direct( directLight, geometry, material, shadow, reflectedLight );
      #endif

    }
    #pragma unroll_loop_end

  #endif

  #if ( NUM_SPOT_LIGHTS > 0 ) && defined( RE_Direct )

    SpotLight spotLight;
    // COMPAT: pre-r144 uses NUM_SPOT_LIGHT_SHADOWS, r144+ uses NUM_SPOT_LIGHT_COORDS
    #if THREE_VRM_THREE_REVISION >= 144
      #if defined( USE_SHADOWMAP ) && NUM_SPOT_LIGHT_COORDS > 0
      SpotLightShadow spotLightShadow;
      #endif
    #elif defined( USE_SHADOWMAP ) && NUM_SPOT_LIGHT_SHADOWS > 0
    SpotLightShadow spotLightShadow;
    #endif

    #pragma unroll_loop_start
    for ( int i = 0; i < NUM_SPOT_LIGHTS; i ++ ) {

      spotLight = spotLights[ i ];

      // COMPAT: pre-r156 uses a struct GeometricContext
      #if THREE_VRM_THREE_REVISION >= 157
        getSpotLightInfo( spotLight, geometryPosition, directLight );
      #else
        getSpotLightInfo( spotLight, geometry, directLight );
      #endif

      shadow = 1.0;
      // COMPAT: pre-r144 uses NUM_SPOT_LIGHT_SHADOWS and vSpotShadowCoord, r144+ uses NUM_SPOT_LIGHT_COORDS and vSpotLightCoord
      // COMPAT: pre-r166 does not have shadowIntensity, r166+ has shadowIntensity
      #if THREE_VRM_THREE_REVISION >= 166
        #if defined( USE_SHADOWMAP ) && ( UNROLLED_LOOP_INDEX < NUM_SPOT_LIGHT_COORDS )
        spotLightShadow = spotLightShadows[ i ];
        shadow = all( bvec2( directLight.visible, receiveShadow ) ) ? getShadow( spotShadowMap[ i ], spotLightShadow.shadowMapSize, spotLightShadow.shadowIntensity, spotLightShadow.shadowBias, spotLightShadow.shadowRadius, vSpotLightCoord[ i ] ) : 1.0;
        #endif
      #elif THREE_VRM_THREE_REVISION >= 144
        #if defined( USE_SHADOWMAP ) && ( UNROLLED_LOOP_INDEX < NUM_SPOT_LIGHT_COORDS )
        spotLightShadow = spotLightShadows[ i ];
        shadow = all( bvec2( directLight.visible, receiveShadow ) ) ? getShadow( spotShadowMap[ i ], spotLightShadow.shadowMapSize, spotLightShadow.shadowBias, spotLightShadow.shadowRadius, vSpotLightCoord[ i ] ) : 1.0;
        #endif
      #elif defined( USE_SHADOWMAP ) && ( UNROLLED_LOOP_INDEX < NUM_SPOT_LIGHT_SHADOWS )
      spotLightShadow = spotLightShadows[ i ];
      shadow = all( bvec2( directLight.visible, receiveShadow ) ) ? getShadow( spotShadowMap[ i ], spotLightShadow.shadowMapSize, spotLightShadow.shadowBias, spotLightShadow.shadowRadius, vSpotShadowCoord[ i ] ) : 1.0;
      #endif

      // COMPAT: pre-r156 uses a struct GeometricContext
      #if THREE_VRM_THREE_REVISION >= 157
        RE_Direct( directLight, geometryPosition, geometryNormal, geometryViewDir, geometryClearcoatNormal, material, shadow, reflectedLight );
      #else
        RE_Direct( directLight, geometry, material, shadow, reflectedLight );
      #endif

    }
    #pragma unroll_loop_end

  #endif

  #if ( NUM_DIR_LIGHTS > 0 ) && defined( RE_Direct )

    DirectionalLight directionalLight;
    #if defined( USE_SHADOWMAP ) && NUM_DIR_LIGHT_SHADOWS > 0
    DirectionalLightShadow directionalLightShadow;
    #endif

    #pragma unroll_loop_start
    for ( int i = 0; i < NUM_DIR_LIGHTS; i ++ ) {

      directionalLight = directionalLights[ i ];

      // COMPAT: pre-r156 uses a struct GeometricContext
      #if THREE_VRM_THREE_REVISION >= 157
        getDirectionalLightInfo( directionalLight, directLight );
      #else
        getDirectionalLightInfo( directionalLight, geometry, directLight );
      #endif

      shadow = 1.0;
      #if defined( USE_SHADOWMAP ) && ( UNROLLED_LOOP_INDEX < NUM_DIR_LIGHT_SHADOWS )
      directionalLightShadow = directionalLightShadows[ i ];
      // COMPAT: pre-r166
      // r166 introduced shadowIntensity
      #if THREE_VRM_THREE_REVISION >= 166
        shadow = all( bvec2( directLight.visible, receiveShadow ) ) ? getShadow( directionalShadowMap[ i ], directionalLightShadow.shadowMapSize, directionalLightShadow.shadowIntensity, directionalLightShadow.shadowBias, directionalLightShadow.shadowRadius, vDirectionalShadowCoord[ i ] ) : 1.0;
      #else
        shadow = all( bvec2( directLight.visible, receiveShadow ) ) ? getShadow( directionalShadowMap[ i ], directionalLightShadow.shadowMapSize, directionalLightShadow.shadowBias, directionalLightShadow.shadowRadius, vDirectionalShadowCoord[ i ] ) : 1.0;
      #endif
      #endif

      // COMPAT: pre-r156 uses a struct GeometricContext
      #if THREE_VRM_THREE_REVISION >= 157
        RE_Direct( directLight, geometryPosition, geometryNormal, geometryViewDir, geometryClearcoatNormal, material, shadow, reflectedLight );
      #else
        RE_Direct( directLight, geometry, material, shadow, reflectedLight );
      #endif

    }
    #pragma unroll_loop_end

  #endif

  // #if ( NUM_RECT_AREA_LIGHTS > 0 ) && defined( RE_Direct_RectArea )

  //   RectAreaLight rectAreaLight;

  //   #pragma unroll_loop_start
  //   for ( int i = 0; i < NUM_RECT_AREA_LIGHTS; i ++ ) {

  //     rectAreaLight = rectAreaLights[ i ];
  //     RE_Direct_RectArea( rectAreaLight, geometry, material, reflectedLight );

  //   }
  //   #pragma unroll_loop_end

  // #endif

  #if defined( RE_IndirectDiffuse )

    vec3 iblIrradiance = vec3( 0.0 );

    vec3 irradiance = getAmbientLightIrradiance( ambientLightColor );

    // COMPAT: pre-r156 uses a struct GeometricContext
    // COMPAT: pre-r156 doesn't have a define USE_LIGHT_PROBES
    #if THREE_VRM_THREE_REVISION >= 157
      #if defined( USE_LIGHT_PROBES )
        irradiance += getLightProbeIrradiance( lightProbe, geometryNormal );
      #endif
    #else
      irradiance += getLightProbeIrradiance( lightProbe, geometry.normal );
    #endif

    #if ( NUM_HEMI_LIGHTS > 0 )

      #pragma unroll_loop_start
      for ( int i = 0; i < NUM_HEMI_LIGHTS; i ++ ) {

        // COMPAT: pre-r156 uses a struct GeometricContext
        #if THREE_VRM_THREE_REVISION >= 157
          irradiance += getHemisphereLightIrradiance( hemisphereLights[ i ], geometryNormal );
        #else
          irradiance += getHemisphereLightIrradiance( hemisphereLights[ i ], geometry.normal );
        #endif

      }
      #pragma unroll_loop_end

    #endif

  #endif

  // #if defined( RE_IndirectSpecular )

  //   vec3 radiance = vec3( 0.0 );
  //   vec3 clearcoatRadiance = vec3( 0.0 );

  // #endif

  #include <lights_fragment_maps>
  #include <lights_fragment_end>

  // modulation
  #include <aomap_fragment>

  vec3 col = reflectedLight.directDiffuse + reflectedLight.indirectDiffuse;

  #ifdef DEBUG_LITSHADERATE
    gl_FragColor = vec4( col, diffuseColor.a );
    postCorrection();
    return;
  #endif

  // -- MToon: rim lighting -----------------------------------------
  vec3 viewDir = normalize( vViewPosition );

  #ifndef PHYSICALLY_CORRECT_LIGHTS
    reflectedLight.directSpecular /= PI;
  #endif
  vec3 rimMix = mix( vec3( 1.0 ), reflectedLight.directSpecular, rimLightingMixFactor );

  vec3 rim = parametricRimColorFactor * pow( saturate( 1.0 - dot( viewDir, normal ) + parametricRimLiftFactor ), parametricRimFresnelPowerFactor );

  #ifdef USE_MATCAPTEXTURE
    {
      vec3 x = normalize( vec3( viewDir.z, 0.0, -viewDir.x ) );
      vec3 y = cross( viewDir, x ); // guaranteed to be normalized
      vec2 sphereUv = 0.5 + 0.5 * vec2( dot( x, normal ), -dot( y, normal ) );
      sphereUv = ( matcapTextureUvTransform * vec3( sphereUv, 1 ) ).xy;
      vec3 matcap = texture2D( matcapTexture, sphereUv ).rgb;
      rim += matcapFactor * matcap;
    }
  #endif

  #ifdef USE_RIMMULTIPLYTEXTURE
    vec2 rimMultiplyTextureUv = ( rimMultiplyTextureUvTransform * vec3( uv, 1 ) ).xy;
    rim *= texture2D( rimMultiplyTexture, rimMultiplyTextureUv ).rgb;
  #endif

  col += rimMix * rim;

  // -- MToon: Emission --------------------------------------------------------
  col += totalEmissiveRadiance;

  // #include <envmap_fragment>

  // -- Almost done! -----------------------------------------------------------
  #if defined( OUTLINE )
    col = outlineColorFactor.rgb * mix( vec3( 1.0 ), col, outlineLightingMixFactor );
  #endif

  #ifdef OPAQUE
    diffuseColor.a = 1.0;
  #endif

  gl_FragColor = vec4( col, diffuseColor.a );
  postCorrection();
}
`,Fw={None:"none",Normal:"normal",LitShadeRate:"litShadeRate",UV:"uv"},K_={None:"none",WorldCoordinates:"worldCoordinates",ScreenCoordinates:"screenCoordinates"},Bw={3e3:"",3001:"srgb"};function Ap(n){return parseInt("187",10)>=152?n.colorSpace:Bw[n.encoding]}var kw=class extends gi{constructor(n={}){var e;super({vertexShader:Dw,fragmentShader:Ow}),this.uvAnimationScrollXSpeedFactor=0,this.uvAnimationScrollYSpeedFactor=0,this.uvAnimationRotationSpeedFactor=0,this.fog=!0,this.normalMapType=Wo,this._ignoreVertexColor=!0,this._v0CompatShade=!1,this._debugMode=Fw.None,this._outlineWidthMode=K_.None,this._isOutline=!1,n.transparentWithZWrite&&(n.depthWrite=!0),delete n.transparentWithZWrite,n.fog=!0,n.lights=!0,n.clipping=!0,this.uniforms=jh.merge([ge.common,ge.normalmap,ge.emissivemap,ge.fog,ge.lights,{litFactor:{value:new _e(1,1,1)},mapUvTransform:{value:new Fe},colorAlpha:{value:1},normalMapUvTransform:{value:new Fe},shadeColorFactor:{value:new _e(0,0,0)},shadeMultiplyTexture:{value:null},shadeMultiplyTextureUvTransform:{value:new Fe},shadingShiftFactor:{value:0},shadingShiftTexture:{value:null},shadingShiftTextureUvTransform:{value:new Fe},shadingShiftTextureScale:{value:1},shadingToonyFactor:{value:.9},giEqualizationFactor:{value:.9},matcapFactor:{value:new _e(1,1,1)},matcapTexture:{value:null},matcapTextureUvTransform:{value:new Fe},parametricRimColorFactor:{value:new _e(0,0,0)},rimMultiplyTexture:{value:null},rimMultiplyTextureUvTransform:{value:new Fe},rimLightingMixFactor:{value:1},parametricRimFresnelPowerFactor:{value:5},parametricRimLiftFactor:{value:0},emissive:{value:new _e(0,0,0)},emissiveIntensity:{value:1},emissiveMapUvTransform:{value:new Fe},outlineWidthMultiplyTexture:{value:null},outlineWidthMultiplyTextureUvTransform:{value:new Fe},outlineWidthFactor:{value:0},outlineColorFactor:{value:new _e(0,0,0)},outlineLightingMixFactor:{value:1},uvAnimationMaskTexture:{value:null},uvAnimationMaskTextureUvTransform:{value:new Fe},uvAnimationScrollXOffset:{value:0},uvAnimationScrollYOffset:{value:0},uvAnimationRotationPhase:{value:0}},(e=n.uniforms)!=null?e:{}]),this.setValues(n),this._uploadUniformsWorkaround(),this.customProgramCacheKey=()=>[...Object.entries(this._generateDefines()).map(([t,i])=>`${t}:${i}`),this.matcapTexture?`matcapTextureColorSpace:${Ap(this.matcapTexture)}`:"",this.shadeMultiplyTexture?`shadeMultiplyTextureColorSpace:${Ap(this.shadeMultiplyTexture)}`:"",this.rimMultiplyTexture?`rimMultiplyTextureColorSpace:${Ap(this.rimMultiplyTexture)}`:""].join(","),this.onBeforeCompile=t=>{let i=parseInt("187",10),s=Object.entries(Z_(Z_({},this._generateDefines()),this.defines)).filter(([r,o])=>!!o).map(([r,o])=>`#define ${r} ${o}`).join(`
`)+`
`;t.vertexShader=s+t.vertexShader,t.fragmentShader=s+t.fragmentShader,i<154&&(t.fragmentShader=t.fragmentShader.replace("#include <colorspace_fragment>","#include <encodings_fragment>"))}}get color(){return this.uniforms.litFactor.value}set color(n){this.uniforms.litFactor.value=n}get map(){return this.uniforms.map.value}set map(n){this.uniforms.map.value=n}get normalMap(){return this.uniforms.normalMap.value}set normalMap(n){this.uniforms.normalMap.value=n}get normalScale(){return this.uniforms.normalScale.value}set normalScale(n){this.uniforms.normalScale.value=n}get emissive(){return this.uniforms.emissive.value}set emissive(n){this.uniforms.emissive.value=n}get emissiveIntensity(){return this.uniforms.emissiveIntensity.value}set emissiveIntensity(n){this.uniforms.emissiveIntensity.value=n}get emissiveMap(){return this.uniforms.emissiveMap.value}set emissiveMap(n){this.uniforms.emissiveMap.value=n}get shadeColorFactor(){return this.uniforms.shadeColorFactor.value}set shadeColorFactor(n){this.uniforms.shadeColorFactor.value=n}get shadeMultiplyTexture(){return this.uniforms.shadeMultiplyTexture.value}set shadeMultiplyTexture(n){this.uniforms.shadeMultiplyTexture.value=n}get shadingShiftFactor(){return this.uniforms.shadingShiftFactor.value}set shadingShiftFactor(n){this.uniforms.shadingShiftFactor.value=n}get shadingShiftTexture(){return this.uniforms.shadingShiftTexture.value}set shadingShiftTexture(n){this.uniforms.shadingShiftTexture.value=n}get shadingShiftTextureScale(){return this.uniforms.shadingShiftTextureScale.value}set shadingShiftTextureScale(n){this.uniforms.shadingShiftTextureScale.value=n}get shadingToonyFactor(){return this.uniforms.shadingToonyFactor.value}set shadingToonyFactor(n){this.uniforms.shadingToonyFactor.value=n}get giEqualizationFactor(){return this.uniforms.giEqualizationFactor.value}set giEqualizationFactor(n){this.uniforms.giEqualizationFactor.value=n}get matcapFactor(){return this.uniforms.matcapFactor.value}set matcapFactor(n){this.uniforms.matcapFactor.value=n}get matcapTexture(){return this.uniforms.matcapTexture.value}set matcapTexture(n){this.uniforms.matcapTexture.value=n}get parametricRimColorFactor(){return this.uniforms.parametricRimColorFactor.value}set parametricRimColorFactor(n){this.uniforms.parametricRimColorFactor.value=n}get rimMultiplyTexture(){return this.uniforms.rimMultiplyTexture.value}set rimMultiplyTexture(n){this.uniforms.rimMultiplyTexture.value=n}get rimLightingMixFactor(){return this.uniforms.rimLightingMixFactor.value}set rimLightingMixFactor(n){this.uniforms.rimLightingMixFactor.value=n}get parametricRimFresnelPowerFactor(){return this.uniforms.parametricRimFresnelPowerFactor.value}set parametricRimFresnelPowerFactor(n){this.uniforms.parametricRimFresnelPowerFactor.value=n}get parametricRimLiftFactor(){return this.uniforms.parametricRimLiftFactor.value}set parametricRimLiftFactor(n){this.uniforms.parametricRimLiftFactor.value=n}get outlineWidthMultiplyTexture(){return this.uniforms.outlineWidthMultiplyTexture.value}set outlineWidthMultiplyTexture(n){this.uniforms.outlineWidthMultiplyTexture.value=n}get outlineWidthFactor(){return this.uniforms.outlineWidthFactor.value}set outlineWidthFactor(n){this.uniforms.outlineWidthFactor.value=n}get outlineColorFactor(){return this.uniforms.outlineColorFactor.value}set outlineColorFactor(n){this.uniforms.outlineColorFactor.value=n}get outlineLightingMixFactor(){return this.uniforms.outlineLightingMixFactor.value}set outlineLightingMixFactor(n){this.uniforms.outlineLightingMixFactor.value=n}get uvAnimationMaskTexture(){return this.uniforms.uvAnimationMaskTexture.value}set uvAnimationMaskTexture(n){this.uniforms.uvAnimationMaskTexture.value=n}get uvAnimationScrollXOffset(){return this.uniforms.uvAnimationScrollXOffset.value}set uvAnimationScrollXOffset(n){this.uniforms.uvAnimationScrollXOffset.value=n}get uvAnimationScrollYOffset(){return this.uniforms.uvAnimationScrollYOffset.value}set uvAnimationScrollYOffset(n){this.uniforms.uvAnimationScrollYOffset.value=n}get uvAnimationRotationPhase(){return this.uniforms.uvAnimationRotationPhase.value}set uvAnimationRotationPhase(n){this.uniforms.uvAnimationRotationPhase.value=n}get ignoreVertexColor(){return this._ignoreVertexColor}set ignoreVertexColor(n){this._ignoreVertexColor=n,this.needsUpdate=!0}get v0CompatShade(){return this._v0CompatShade}set v0CompatShade(n){this._v0CompatShade=n,this.needsUpdate=!0}get debugMode(){return this._debugMode}set debugMode(n){this._debugMode=n,this.needsUpdate=!0}get outlineWidthMode(){return this._outlineWidthMode}set outlineWidthMode(n){this._outlineWidthMode=n,this.needsUpdate=!0}get isOutline(){return this._isOutline}set isOutline(n){this._isOutline=n,this.needsUpdate=!0}get isMToonMaterial(){return!0}update(n){this._uploadUniformsWorkaround(),this._updateUVAnimation(n)}copy(n){return super.copy(n),this.map=n.map,this.normalMap=n.normalMap,this.emissiveMap=n.emissiveMap,this.shadeMultiplyTexture=n.shadeMultiplyTexture,this.shadingShiftTexture=n.shadingShiftTexture,this.matcapTexture=n.matcapTexture,this.rimMultiplyTexture=n.rimMultiplyTexture,this.outlineWidthMultiplyTexture=n.outlineWidthMultiplyTexture,this.uvAnimationMaskTexture=n.uvAnimationMaskTexture,this.normalMapType=n.normalMapType,this.uvAnimationScrollXSpeedFactor=n.uvAnimationScrollXSpeedFactor,this.uvAnimationScrollYSpeedFactor=n.uvAnimationScrollYSpeedFactor,this.uvAnimationRotationSpeedFactor=n.uvAnimationRotationSpeedFactor,this.ignoreVertexColor=n.ignoreVertexColor,this.v0CompatShade=n.v0CompatShade,this.debugMode=n.debugMode,this.outlineWidthMode=n.outlineWidthMode,this.isOutline=n.isOutline,this.needsUpdate=!0,this}_updateUVAnimation(n){this.uniforms.uvAnimationScrollXOffset.value+=n*this.uvAnimationScrollXSpeedFactor,this.uniforms.uvAnimationScrollYOffset.value+=n*this.uvAnimationScrollYSpeedFactor,this.uniforms.uvAnimationRotationPhase.value+=n*this.uvAnimationRotationSpeedFactor,this.uniforms.alphaTest.value=this.alphaTest,this.uniformsNeedUpdate=!0}_uploadUniformsWorkaround(){this.uniforms.opacity.value=this.opacity,this._updateTextureMatrix(this.uniforms.map,this.uniforms.mapUvTransform),this._updateTextureMatrix(this.uniforms.normalMap,this.uniforms.normalMapUvTransform),this._updateTextureMatrix(this.uniforms.emissiveMap,this.uniforms.emissiveMapUvTransform),this._updateTextureMatrix(this.uniforms.shadeMultiplyTexture,this.uniforms.shadeMultiplyTextureUvTransform),this._updateTextureMatrix(this.uniforms.shadingShiftTexture,this.uniforms.shadingShiftTextureUvTransform),this._updateTextureMatrix(this.uniforms.matcapTexture,this.uniforms.matcapTextureUvTransform),this._updateTextureMatrix(this.uniforms.rimMultiplyTexture,this.uniforms.rimMultiplyTextureUvTransform),this._updateTextureMatrix(this.uniforms.outlineWidthMultiplyTexture,this.uniforms.outlineWidthMultiplyTextureUvTransform),this._updateTextureMatrix(this.uniforms.uvAnimationMaskTexture,this.uniforms.uvAnimationMaskTextureUvTransform),this.uniformsNeedUpdate=!0}_generateDefines(){let n=parseInt("187",10),e=this.outlineWidthMultiplyTexture!==null,t=this.map!==null||this.normalMap!==null||this.emissiveMap!==null||this.shadeMultiplyTexture!==null||this.shadingShiftTexture!==null||this.rimMultiplyTexture!==null||this.uvAnimationMaskTexture!==null;return{THREE_VRM_THREE_REVISION:n,OUTLINE:this._isOutline,MTOON_USE_UV:e||t,MTOON_UVS_VERTEX_ONLY:e&&!t,V0_COMPAT_SHADE:this._v0CompatShade,USE_SHADEMULTIPLYTEXTURE:this.shadeMultiplyTexture!==null,USE_SHADINGSHIFTTEXTURE:this.shadingShiftTexture!==null,USE_MATCAPTEXTURE:this.matcapTexture!==null,USE_RIMMULTIPLYTEXTURE:this.rimMultiplyTexture!==null,USE_OUTLINEWIDTHMULTIPLYTEXTURE:this._isOutline&&this.outlineWidthMultiplyTexture!==null,USE_UVANIMATIONMASKTEXTURE:this.uvAnimationMaskTexture!==null,IGNORE_VERTEX_COLOR:this._ignoreVertexColor===!0,DEBUG_NORMAL:this._debugMode==="normal",DEBUG_LITSHADERATE:this._debugMode==="litShadeRate",DEBUG_UV:this._debugMode==="uv",OUTLINE_WIDTH_SCREEN:this._isOutline&&this._outlineWidthMode===K_.ScreenCoordinates}}_updateTextureMatrix(n,e){n.value&&(n.value.matrixAutoUpdate&&n.value.updateMatrix(),e.value.copy(n.value.matrix))}},Hw=new Set(["1.0","1.0-beta"]),Ev=class du{get name(){return du.EXTENSION_NAME}constructor(e,t={}){var i,s,r,o;this.parser=e,this.materialType=(i=t.materialType)!=null?i:kw,this.renderOrderOffset=(s=t.renderOrderOffset)!=null?s:0,this.v0CompatShade=(r=t.v0CompatShade)!=null?r:!1,this.debugMode=(o=t.debugMode)!=null?o:"none",this._mToonMaterialSet=new Set}beforeRoot(){return Wr(this,null,function*(){this._removeUnlitExtensionIfMToonExists()})}afterRoot(e){return Wr(this,null,function*(){e.userData.vrmMToonMaterials=Array.from(this._mToonMaterialSet)})}getMaterialType(e){return this._getMToonExtension(e)?this.materialType:null}extendMaterialParams(e,t){let i=this._getMToonExtension(e);return i?this._extendMaterialParams(i,t):null}loadMesh(e){return Wr(this,null,function*(){var t;let i=this.parser,r=(t=i.json.meshes)==null?void 0:t[e];if(r==null)throw new Error(`MToonMaterialLoaderPlugin: Attempt to use meshes[${e}] of glTF but the mesh doesn't exist`);let o=r.primitives,a=yield i.loadMesh(e);if(o.length===1){let l=a,c=o[0].material;c!=null&&this._setupPrimitive(l,c)}else{let l=a;for(let c=0;c<o.length;c++){let h=l.children[c],d=o[c].material;d!=null&&this._setupPrimitive(h,d)}}return a})}_removeUnlitExtensionIfMToonExists(){let i=this.parser.json.materials;i==null||i.map((s,r)=>{var o;this._getMToonExtension(r)&&((o=s.extensions)!=null&&o.KHR_materials_unlit)&&delete s.extensions.KHR_materials_unlit})}_getMToonExtension(e){var t,i;let o=(t=this.parser.json.materials)==null?void 0:t[e];if(o==null){console.warn(`MToonMaterialLoaderPlugin: Attempt to use materials[${e}] of glTF but the material doesn't exist`);return}let a=(i=o.extensions)==null?void 0:i[du.EXTENSION_NAME];if(a==null)return;let l=a.specVersion;if(!Hw.has(l)){console.warn(`MToonMaterialLoaderPlugin: Unknown ${du.EXTENSION_NAME} specVersion "${l}"`);return}return a}_extendMaterialParams(e,t){return Wr(this,null,function*(){var i;delete t.metalness,delete t.roughness;let s=new Uw(this.parser,t);s.assignPrimitive("transparentWithZWrite",e.transparentWithZWrite),s.assignColor("shadeColorFactor",e.shadeColorFactor),s.assignTexture("shadeMultiplyTexture",e.shadeMultiplyTexture,!0),s.assignPrimitive("shadingShiftFactor",e.shadingShiftFactor),s.assignTexture("shadingShiftTexture",e.shadingShiftTexture,!0),s.assignPrimitive("shadingShiftTextureScale",(i=e.shadingShiftTexture)==null?void 0:i.scale),s.assignPrimitive("shadingToonyFactor",e.shadingToonyFactor),s.assignPrimitive("giEqualizationFactor",e.giEqualizationFactor),s.assignColor("matcapFactor",e.matcapFactor),s.assignTexture("matcapTexture",e.matcapTexture,!0),s.assignColor("parametricRimColorFactor",e.parametricRimColorFactor),s.assignTexture("rimMultiplyTexture",e.rimMultiplyTexture,!0),s.assignPrimitive("rimLightingMixFactor",e.rimLightingMixFactor),s.assignPrimitive("parametricRimFresnelPowerFactor",e.parametricRimFresnelPowerFactor),s.assignPrimitive("parametricRimLiftFactor",e.parametricRimLiftFactor),s.assignPrimitive("outlineWidthMode",e.outlineWidthMode),s.assignPrimitive("outlineWidthFactor",e.outlineWidthFactor),s.assignTexture("outlineWidthMultiplyTexture",e.outlineWidthMultiplyTexture,!1),s.assignColor("outlineColorFactor",e.outlineColorFactor),s.assignPrimitive("outlineLightingMixFactor",e.outlineLightingMixFactor),s.assignTexture("uvAnimationMaskTexture",e.uvAnimationMaskTexture,!1),s.assignPrimitive("uvAnimationScrollXSpeedFactor",e.uvAnimationScrollXSpeedFactor),s.assignPrimitive("uvAnimationScrollYSpeedFactor",e.uvAnimationScrollYSpeedFactor),s.assignPrimitive("uvAnimationRotationSpeedFactor",e.uvAnimationRotationSpeedFactor),s.assignPrimitive("v0CompatShade",this.v0CompatShade),s.assignPrimitive("debugMode",this.debugMode),yield s.pending})}_setupPrimitive(e,t){let i=this._getMToonExtension(t);if(i){let s=this._parseRenderOrder(i);e.renderOrder=s+this.renderOrderOffset,this._generateOutline(e),this._addToMaterialSet(e);return}}_shouldGenerateOutline(e){return typeof e.outlineWidthMode=="string"&&e.outlineWidthMode!=="none"&&typeof e.outlineWidthFactor=="number"&&e.outlineWidthFactor>0}_generateOutline(e){let t=e.material;if(!(t instanceof yn)||!this._shouldGenerateOutline(t))return;e.material=[t];let i=t.clone();i.name+=" (Outline)",i.isOutline=!0,i.side=rn,e.material.push(i);let s=e.geometry,r=s.index?s.index.count:s.attributes.position.count/3;s.addGroup(0,r,0),s.addGroup(0,r,1)}_addToMaterialSet(e){let t=e.material,i=new Set;Array.isArray(t)?t.forEach(s=>i.add(s)):i.add(t);for(let s of i)this._mToonMaterialSet.add(s)}_parseRenderOrder(e){var t;return(e.transparentWithZWrite?0:19)+((t=e.renderQueueOffsetNumber)!=null?t:0)}};Ev.EXTENSION_NAME="VRMC_materials_mtoon";var Vw=Ev,zw=(n,e,t)=>new Promise((i,s)=>{var r=l=>{try{a(t.next(l))}catch(c){s(c)}},o=l=>{try{a(t.throw(l))}catch(c){s(c)}},a=l=>l.done?i(l.value):Promise.resolve(l.value).then(r,o);a((t=t.apply(n,e)).next())}),Sv=class kp{get name(){return kp.EXTENSION_NAME}constructor(e){this.parser=e}extendMaterialParams(e,t){return zw(this,null,function*(){let i=this._getHDREmissiveMultiplierExtension(e);if(i==null)return;console.warn("VRMMaterialsHDREmissiveMultiplierLoaderPlugin: `VRMC_materials_hdr_emissiveMultiplier` is archived. Use `KHR_materials_emissive_strength` instead.");let s=i.emissiveMultiplier;t.emissiveIntensity=s})}_getHDREmissiveMultiplierExtension(e){var t,i;let o=(t=this.parser.json.materials)==null?void 0:t[e];if(o==null){console.warn(`VRMMaterialsHDREmissiveMultiplierLoaderPlugin: Attempt to use materials[${e}] of glTF but the material doesn't exist`);return}let a=(i=o.extensions)==null?void 0:i[kp.EXTENSION_NAME];if(a!=null)return a}};Sv.EXTENSION_NAME="VRMC_materials_hdr_emissiveMultiplier";var Gw=Sv,Ww=Object.defineProperty,Xw=Object.defineProperties,qw=Object.getOwnPropertyDescriptors,J_=Object.getOwnPropertySymbols,Yw=Object.prototype.hasOwnProperty,jw=Object.prototype.propertyIsEnumerable,Q_=(n,e,t)=>e in n?Ww(n,e,{enumerable:!0,configurable:!0,writable:!0,value:t}):n[e]=t,as=(n,e)=>{for(var t in e||(e={}))Yw.call(e,t)&&Q_(n,t,e[t]);if(J_)for(var t of J_(e))jw.call(e,t)&&Q_(n,t,e[t]);return n},ev=(n,e)=>Xw(n,qw(e)),$w=(n,e,t)=>new Promise((i,s)=>{var r=l=>{try{a(t.next(l))}catch(c){s(c)}},o=l=>{try{a(t.throw(l))}catch(c){s(c)}},a=l=>l.done?i(l.value):Promise.resolve(l.value).then(r,o);a((t=t.apply(n,e)).next())});function Zo(n){return Math.pow(n,2.2)}var Zw=class{get name(){return"VRMMaterialsV0CompatPlugin"}constructor(n){var e;this.parser=n,this._renderQueueMapTransparent=new Map,this._renderQueueMapTransparentZWrite=new Map;let t=this.parser.json;t.extensionsUsed=(e=t.extensionsUsed)!=null?e:[],t.extensionsUsed.indexOf("KHR_texture_transform")===-1&&t.extensionsUsed.push("KHR_texture_transform")}beforeRoot(){return $w(this,null,function*(){var n;let e=this.parser.json,t=(n=e.extensions)==null?void 0:n.VRM,i=t==null?void 0:t.materialProperties;i&&(this._populateRenderQueueMap(i),i.forEach((s,r)=>{var o,a;let l=(o=e.materials)==null?void 0:o[r];if(l==null){console.warn(`VRMMaterialsV0CompatPlugin: Attempt to use materials[${r}] of glTF but the material doesn't exist`);return}if(s.shader==="VRM/MToon"){let c=this._parseV0MToonProperties(s,l);e.materials[r]=c}else if((a=s.shader)!=null&&a.startsWith("VRM/Unlit")){let c=this._parseV0UnlitProperties(s,l);e.materials[r]=c}else s.shader==="VRM_USE_GLTFSHADER"||console.warn(`VRMMaterialsV0CompatPlugin: Unknown shader: ${s.shader}`)}))})}_parseV0MToonProperties(n,e){var t,i,s,r,o,a,l,c,h,d,u,f,p,_,m,g,x,b,M,A,T,v,E,N,L,C,F,W,P,X,Y,z,se,G,K,ne,be,Ve,J,fe,Se,De,ve,Ge,Pt,He,ct,ht,et,jt,Vt,vn,Rt,Jn,Gt;let Dn=(i=(t=n.keywordMap)==null?void 0:t._ALPHABLEND_ON)!=null?i:!1,Yn=((s=n.floatProperties)==null?void 0:s._ZWrite)===1&&Dn,O=this._v0ParseRenderQueue(n),On=(o=(r=n.keywordMap)==null?void 0:r._ALPHATEST_ON)!=null?o:!1,Lt=Dn?"BLEND":On?"MASK":"OPAQUE",Ct=On?(l=(a=n.floatProperties)==null?void 0:a._Cutoff)!=null?l:.5:void 0,Wt=((h=(c=n.floatProperties)==null?void 0:c._CullMode)!=null?h:2)===0,Ne=this._portTextureTransform(n),Xe=((u=(d=n.vectorProperties)==null?void 0:d._Color)!=null?u:[1,1,1,1]).map((Ws,dd)=>dd===3?Ws:Zo(Ws)),R=(f=n.textureProperties)==null?void 0:f._MainTex,y=R!=null?{index:R,extensions:as({},Ne)}:void 0,k=(_=(p=n.floatProperties)==null?void 0:p._BumpScale)!=null?_:1,re=(m=n.textureProperties)==null?void 0:m._BumpMap,te=re!=null?{index:re,scale:k,extensions:as({},Ne)}:void 0,ce=((x=(g=n.vectorProperties)==null?void 0:g._EmissionColor)!=null?x:[0,0,0,1]).map(Zo),de=(b=n.textureProperties)==null?void 0:b._EmissionMap,Z=de!=null?{index:de,extensions:as({},Ne)}:void 0,ee=((A=(M=n.vectorProperties)==null?void 0:M._ShadeColor)!=null?A:[.97,.81,.86,1]).map(Zo),he=(T=n.textureProperties)==null?void 0:T._ShadeTexture,I=he!=null?{index:he,extensions:as({},Ne)}:void 0,Q=(E=(v=n.floatProperties)==null?void 0:v._ShadeShift)!=null?E:0,j=(L=(N=n.floatProperties)==null?void 0:N._ShadeToony)!=null?L:.9;j=ke.lerp(j,1,.5+.5*Q),Q=-Q-(1-j);let ue=(F=(C=n.floatProperties)==null?void 0:C._IndirectLightIntensity)!=null?F:.1,ae=ue?1-ue:void 0,le=(W=n.textureProperties)==null?void 0:W._SphereAdd,Ue=le!=null?[1,1,1]:void 0,$e=le!=null?{index:le}:void 0,oe=(X=(P=n.floatProperties)==null?void 0:P._RimLightingMix)!=null?X:0,Be=(Y=n.textureProperties)==null?void 0:Y._RimTexture,je=Be!=null?{index:Be,extensions:as({},Ne)}:void 0,Me=((se=(z=n.vectorProperties)==null?void 0:z._RimColor)!=null?se:[0,0,0,1]).map(Zo),pt=(K=(G=n.floatProperties)==null?void 0:G._RimFresnelPower)!=null?K:1,$t=(be=(ne=n.floatProperties)==null?void 0:ne._RimLift)!=null?be:0,Xi=["none","worldCoordinates","screenCoordinates"][(J=(Ve=n.floatProperties)==null?void 0:Ve._OutlineWidthMode)!=null?J:0],eo=(Se=(fe=n.floatProperties)==null?void 0:fe._OutlineWidth)!=null?Se:0;eo=.01*eo;let to=(De=n.textureProperties)==null?void 0:De._OutlineWidthTexture,hd=to!=null?{index:to,extensions:as({},Ne)}:void 0,Ql=((Ge=(ve=n.vectorProperties)==null?void 0:ve._OutlineColor)!=null?Ge:[0,0,0]).map(Zo),gs=((He=(Pt=n.floatProperties)==null?void 0:Pt._OutlineColorMode)!=null?He:0)===1?(ht=(ct=n.floatProperties)==null?void 0:ct._OutlineLightingMix)!=null?ht:1:0,no=(et=n.textureProperties)==null?void 0:et._UvAnimMaskTexture,ec=no!=null?{index:no,extensions:as({},Ne)}:void 0,tc=(Vt=(jt=n.floatProperties)==null?void 0:jt._UvAnimScrollX)!=null?Vt:0,_s=(Rt=(vn=n.floatProperties)==null?void 0:vn._UvAnimScrollY)!=null?Rt:0;_s!=null&&(_s=-_s);let nc=(Gt=(Jn=n.floatProperties)==null?void 0:Jn._UvAnimRotation)!=null?Gt:0,ic={specVersion:"1.0",transparentWithZWrite:Yn,renderQueueOffsetNumber:O,shadeColorFactor:ee,shadeMultiplyTexture:I,shadingShiftFactor:Q,shadingToonyFactor:j,giEqualizationFactor:ae,matcapFactor:Ue,matcapTexture:$e,rimLightingMixFactor:oe,rimMultiplyTexture:je,parametricRimColorFactor:Me,parametricRimFresnelPowerFactor:pt,parametricRimLiftFactor:$t,outlineWidthMode:Xi,outlineWidthFactor:eo,outlineWidthMultiplyTexture:hd,outlineColorFactor:Ql,outlineLightingMixFactor:gs,uvAnimationMaskTexture:ec,uvAnimationScrollXSpeedFactor:tc,uvAnimationScrollYSpeedFactor:_s,uvAnimationRotationSpeedFactor:nc};return ev(as({},e),{pbrMetallicRoughness:{baseColorFactor:Xe,baseColorTexture:y},normalTexture:te,emissiveTexture:Z,emissiveFactor:ce,alphaMode:Lt,alphaCutoff:Ct,doubleSided:Wt,extensions:{VRMC_materials_mtoon:ic}})}_parseV0UnlitProperties(n,e){var t,i,s,r,o;let a=n.shader==="VRM/UnlitTransparentZWrite",l=n.shader==="VRM/UnlitTransparent"||a,c=this._v0ParseRenderQueue(n),h=n.shader==="VRM/UnlitCutout",d=l?"BLEND":h?"MASK":"OPAQUE",u=h?(i=(t=n.floatProperties)==null?void 0:t._Cutoff)!=null?i:.5:void 0,f=this._portTextureTransform(n),p=((r=(s=n.vectorProperties)==null?void 0:s._Color)!=null?r:[1,1,1,1]).map(Zo),_=(o=n.textureProperties)==null?void 0:o._MainTex,m=_!=null?{index:_,extensions:as({},f)}:void 0,g={specVersion:"1.0",transparentWithZWrite:a,renderQueueOffsetNumber:c,shadeColorFactor:p,shadeMultiplyTexture:m};return ev(as({},e),{pbrMetallicRoughness:{baseColorFactor:p,baseColorTexture:m},alphaMode:d,alphaCutoff:u,extensions:{VRMC_materials_mtoon:g}})}_portTextureTransform(n){var e,t,i,s,r;let o=(e=n.vectorProperties)==null?void 0:e._MainTex;if(o==null)return{};let a=[(t=o==null?void 0:o[0])!=null?t:0,(i=o==null?void 0:o[1])!=null?i:0],l=[(s=o==null?void 0:o[2])!=null?s:1,(r=o==null?void 0:o[3])!=null?r:1];return a[1]=1-l[1]-a[1],{KHR_texture_transform:{offset:a,scale:l}}}_v0ParseRenderQueue(n){var e,t;let i=n.shader==="VRM/UnlitTransparentZWrite",s=((e=n.keywordMap)==null?void 0:e._ALPHABLEND_ON)!=null||n.shader==="VRM/UnlitTransparent"||i,r=((t=n.floatProperties)==null?void 0:t._ZWrite)===1||i,o=0;if(s){let a=n.renderQueue;a!=null&&(r?o=this._renderQueueMapTransparentZWrite.get(a):o=this._renderQueueMapTransparent.get(a))}return o}_populateRenderQueueMap(n){let e=new Set,t=new Set;n.forEach(i=>{var s,r;let o=i.shader==="VRM/UnlitTransparentZWrite",a=((s=i.keywordMap)==null?void 0:s._ALPHABLEND_ON)!=null||i.shader==="VRM/UnlitTransparent"||o,l=((r=i.floatProperties)==null?void 0:r._ZWrite)===1||o;if(a){let c=i.renderQueue;c!=null&&(l?t.add(c):e.add(c))}}),e.size>10&&console.warn(`VRMMaterialsV0CompatPlugin: This VRM uses ${e.size} render queues for Transparent materials while VRM 1.0 only supports up to 10 render queues. The model might not be rendered correctly.`),t.size>10&&console.warn(`VRMMaterialsV0CompatPlugin: This VRM uses ${t.size} render queues for TransparentZWrite materials while VRM 1.0 only supports up to 10 render queues. The model might not be rendered correctly.`),Array.from(e).sort().forEach((i,s)=>{let r=Math.min(Math.max(s-e.size+1,-9),0);this._renderQueueMapTransparent.set(i,r)}),Array.from(t).sort().forEach((i,s)=>{let r=Math.min(Math.max(s,0),9);this._renderQueueMapTransparentZWrite.set(i,r)})}},tv=(n,e,t)=>new Promise((i,s)=>{var r=l=>{try{a(t.next(l))}catch(c){s(c)}},o=l=>{try{a(t.throw(l))}catch(c){s(c)}},a=l=>l.done?i(l.value):Promise.resolve(l.value).then(r,o);a((t=t.apply(n,e)).next())}),lr=new w,Rp=class extends at{constructor(n){super(),this._attrPosition=new qe(new Float32Array([0,0,0,0,0,0]),3),this._attrPosition.setUsage(yf);let e=new Ke;e.setAttribute("position",this._attrPosition);let t=new Ln({color:16711935,depthTest:!1,depthWrite:!1});this._line=new Cs(e,t),this.add(this._line),this.constraint=n}updateMatrixWorld(n){lr.setFromMatrixPosition(this.constraint.destination.matrixWorld),this._attrPosition.setXYZ(0,lr.x,lr.y,lr.z),this.constraint.source&&lr.setFromMatrixPosition(this.constraint.source.matrixWorld),this._attrPosition.setXYZ(1,lr.x,lr.y,lr.z),this._attrPosition.needsUpdate=!0,super.updateMatrixWorld(n)}};function nv(n,e){return e.set(n.elements[12],n.elements[13],n.elements[14])}var Kw=new w,Jw=new w;function Qw(n,e){return n.decompose(Kw,e,Jw),e}function pu(n){return n.invert?n.invert():n.inverse(),n}var zp=class{constructor(n,e){this.destination=n,this.source=e,this.weight=1}},eA=new w,tA=new w,nA=new w,iA=new ie,sA=new ie,rA=new ie,oA=class extends zp{get aimAxis(){return this._aimAxis}set aimAxis(n){this._aimAxis=n,this._v3AimAxis.set(n==="PositiveX"?1:n==="NegativeX"?-1:0,n==="PositiveY"?1:n==="NegativeY"?-1:0,n==="PositiveZ"?1:n==="NegativeZ"?-1:0)}get dependencies(){let n=new Set([this.source]);return this.destination.parent&&n.add(this.destination.parent),n}constructor(n,e){super(n,e),this._aimAxis="PositiveX",this._v3AimAxis=new w(1,0,0),this._dstRestQuat=new ie}setInitState(){this._dstRestQuat.copy(this.destination.quaternion)}update(){this.destination.updateWorldMatrix(!0,!1),this.source.updateWorldMatrix(!0,!1);let n=iA.identity(),e=sA.identity();this.destination.parent&&(Qw(this.destination.parent.matrixWorld,n),pu(e.copy(n)));let t=eA.copy(this._v3AimAxis).applyQuaternion(this._dstRestQuat).applyQuaternion(n),i=nv(this.source.matrixWorld,tA).sub(nv(this.destination.matrixWorld,nA)).normalize(),s=rA.setFromUnitVectors(t,i).premultiply(e).multiply(n).multiply(this._dstRestQuat);this.destination.quaternion.copy(this._dstRestQuat).slerp(s,this.weight)}};function aA(n,e){let t=[n],i=n.parent;for(;i!==null;)t.unshift(i),i=i.parent;t.forEach(s=>{e(s)})}var lA=class{constructor(){this._constraints=new Set,this._objectConstraintsMap=new Map}get constraints(){return this._constraints}addConstraint(n){this._constraints.add(n);let e=this._objectConstraintsMap.get(n.destination);e==null&&(e=new Set,this._objectConstraintsMap.set(n.destination,e)),e.add(n)}deleteConstraint(n){this._constraints.delete(n),this._objectConstraintsMap.get(n.destination).delete(n)}setInitState(){let n=new Set,e=new Set;for(let t of this._constraints)this._processConstraint(t,n,e,i=>i.setInitState())}update(){let n=new Set,e=new Set;for(let t of this._constraints)this._processConstraint(t,n,e,i=>i.update())}_processConstraint(n,e,t,i){if(t.has(n))return;if(e.has(n))throw new Error("VRMNodeConstraintManager: Circular dependency detected while updating constraints");e.add(n);let s=n.dependencies;for(let r of s)aA(r,o=>{let a=this._objectConstraintsMap.get(o);if(a)for(let l of a)this._processConstraint(l,e,t,i)});i(n),t.add(n)}},cA=new ie,hA=new ie,uA=class extends zp{get dependencies(){return new Set([this.source])}constructor(n,e){super(n,e),this._dstRestQuat=new ie,this._invSrcRestQuat=new ie}setInitState(){this._dstRestQuat.copy(this.destination.quaternion),pu(this._invSrcRestQuat.copy(this.source.quaternion))}update(){let n=cA.copy(this._invSrcRestQuat).multiply(this.source.quaternion),e=hA.copy(this._dstRestQuat).multiply(n);this.destination.quaternion.copy(this._dstRestQuat).slerp(e,this.weight)}},dA=new w,fA=new ie,pA=new ie,mA=class extends zp{get rollAxis(){return this._rollAxis}set rollAxis(n){this._rollAxis=n,this._v3RollAxis.set(n==="X"?1:0,n==="Y"?1:0,n==="Z"?1:0)}get dependencies(){return new Set([this.source])}constructor(n,e){super(n,e),this._rollAxis="X",this._v3RollAxis=new w(1,0,0),this._dstRestQuat=new ie,this._invDstRestQuat=new ie,this._invSrcRestQuatMulDstRestQuat=new ie}setInitState(){this._dstRestQuat.copy(this.destination.quaternion),pu(this._invDstRestQuat.copy(this._dstRestQuat)),pu(this._invSrcRestQuatMulDstRestQuat.copy(this.source.quaternion)).multiply(this._dstRestQuat)}update(){let n=fA.copy(this._invDstRestQuat).multiply(this.source.quaternion).multiply(this._invSrcRestQuatMulDstRestQuat),e=dA.copy(this._v3RollAxis).applyQuaternion(n),i=pA.setFromUnitVectors(e,this._v3RollAxis).premultiply(this._dstRestQuat).multiply(n);this.destination.quaternion.copy(this._dstRestQuat).slerp(i,this.weight)}},gA=new Set(["1.0","1.0-beta"]),bv=class Il{get name(){return Il.EXTENSION_NAME}constructor(e,t){this.parser=e,this.helperRoot=t==null?void 0:t.helperRoot}afterRoot(e){return tv(this,null,function*(){e.userData.vrmNodeConstraintManager=yield this._import(e)})}_import(e){return tv(this,null,function*(){var t;let i=this.parser.json;if(!(((t=i.extensionsUsed)==null?void 0:t.indexOf(Il.EXTENSION_NAME))!==-1))return null;let r=new lA,o=yield this.parser.getDependencies("node");return o.forEach((a,l)=>{var c;let h=i.nodes[l],d=(c=h==null?void 0:h.extensions)==null?void 0:c[Il.EXTENSION_NAME];if(d==null)return;let u=d.specVersion;if(!gA.has(u)){console.warn(`VRMNodeConstraintLoaderPlugin: Unknown ${Il.EXTENSION_NAME} specVersion "${u}"`);return}let f=d.constraint;if(f.roll!=null){let p=this._importRollConstraint(a,o,f.roll);r.addConstraint(p)}else if(f.aim!=null){let p=this._importAimConstraint(a,o,f.aim);r.addConstraint(p)}else if(f.rotation!=null){let p=this._importRotationConstraint(a,o,f.rotation);r.addConstraint(p)}}),e.scene.updateMatrixWorld(),r.setInitState(),r})}_importRollConstraint(e,t,i){let{source:s,rollAxis:r,weight:o}=i,a=t[s],l=new mA(e,a);if(r!=null&&(l.rollAxis=r),o!=null&&(l.weight=o),this.helperRoot){let c=new Rp(l);this.helperRoot.add(c)}return l}_importAimConstraint(e,t,i){let{source:s,aimAxis:r,weight:o}=i,a=t[s],l=new oA(e,a);if(r!=null&&(l.aimAxis=r),o!=null&&(l.weight=o),this.helperRoot){let c=new Rp(l);this.helperRoot.add(c)}return l}_importRotationConstraint(e,t,i){let{source:s,weight:r}=i,o=t[s],a=new uA(e,o);if(r!=null&&(a.weight=r),this.helperRoot){let l=new Rp(a);this.helperRoot.add(l)}return a}};bv.EXTENSION_NAME="VRMC_node_constraint";var _A=bv,cu=(n,e,t)=>new Promise((i,s)=>{var r=l=>{try{a(t.next(l))}catch(c){s(c)}},o=l=>{try{a(t.throw(l))}catch(c){s(c)}},a=l=>l.done?i(l.value):Promise.resolve(l.value).then(r,o);a((t=t.apply(n,e)).next())}),Gp=class{},Lp=new w,Gr=new w,Tv=class extends Gp{get type(){return"capsule"}constructor(n){var e,t,i,s;super(),this.offset=(e=n==null?void 0:n.offset)!=null?e:new w(0,0,0),this.tail=(t=n==null?void 0:n.tail)!=null?t:new w(0,0,0),this.radius=(i=n==null?void 0:n.radius)!=null?i:0,this.inside=(s=n==null?void 0:n.inside)!=null?s:!1}calculateCollision(n,e,t,i){Lp.setFromMatrixPosition(n),Gr.subVectors(this.tail,this.offset).applyMatrix4(n),Gr.sub(Lp);let s=Gr.lengthSq();i.copy(e).sub(Lp);let r=Gr.dot(i);r<=0||(s<=r||Gr.multiplyScalar(r/s),i.sub(Gr));let o=i.length(),a=this.inside?this.radius-t-o:o-t-this.radius;return a<0&&(i.multiplyScalar(1/o),this.inside&&i.negate()),a}},Cp=new w,iv=new Fe,wv=class extends Gp{get type(){return"plane"}constructor(n){var e,t;super(),this.offset=(e=n==null?void 0:n.offset)!=null?e:new w(0,0,0),this.normal=(t=n==null?void 0:n.normal)!=null?t:new w(0,0,1)}calculateCollision(n,e,t,i){i.setFromMatrixPosition(n),i.negate().add(e),iv.getNormalMatrix(n),Cp.copy(this.normal).applyNormalMatrix(iv).normalize();let s=i.dot(Cp)-t;return i.copy(Cp),s}},vA=new w,Av=class extends Gp{get type(){return"sphere"}constructor(n){var e,t,i;super(),this.offset=(e=n==null?void 0:n.offset)!=null?e:new w(0,0,0),this.radius=(t=n==null?void 0:n.radius)!=null?t:0,this.inside=(i=n==null?void 0:n.inside)!=null?i:!1}calculateCollision(n,e,t,i){i.subVectors(e,vA.setFromMatrixPosition(n));let s=i.length(),r=this.inside?this.radius-t-s:s-t-this.radius;return r<0&&(i.multiplyScalar(1/s),this.inside&&i.negate()),r}},ls=new w,xA=class extends Ke{constructor(n){super(),this.worldScale=1,this._currentRadius=0,this._currentOffset=new w,this._currentTail=new w,this._shape=n,this._attrPos=new qe(new Float32Array(396),3),this.setAttribute("position",this._attrPos),this._attrIndex=new qe(new Uint16Array(264),1),this.setIndex(this._attrIndex),this._buildIndex(),this.update()}update(){let n=!1,e=this._shape.radius/this.worldScale;this._currentRadius!==e&&(this._currentRadius=e,n=!0),this._currentOffset.equals(this._shape.offset)||(this._currentOffset.copy(this._shape.offset),n=!0);let t=ls.copy(this._shape.tail).divideScalar(this.worldScale);this._currentTail.distanceToSquared(t)>1e-10&&(this._currentTail.copy(t),n=!0),n&&this._buildPosition()}_buildPosition(){ls.copy(this._currentTail).sub(this._currentOffset);let n=ls.length()/this._currentRadius;for(let i=0;i<=16;i++){let s=i/16*Math.PI;this._attrPos.setXYZ(i,-Math.sin(s),-Math.cos(s),0),this._attrPos.setXYZ(17+i,n+Math.sin(s),Math.cos(s),0),this._attrPos.setXYZ(34+i,-Math.sin(s),0,-Math.cos(s)),this._attrPos.setXYZ(51+i,n+Math.sin(s),0,Math.cos(s))}for(let i=0;i<32;i++){let s=i/16*Math.PI;this._attrPos.setXYZ(68+i,0,Math.sin(s),Math.cos(s)),this._attrPos.setXYZ(100+i,n,Math.sin(s),Math.cos(s))}let e=Math.atan2(ls.y,Math.sqrt(ls.x*ls.x+ls.z*ls.z)),t=-Math.atan2(ls.z,ls.x);this.rotateZ(e),this.rotateY(t),this.scale(this._currentRadius,this._currentRadius,this._currentRadius),this.translate(this._currentOffset.x,this._currentOffset.y,this._currentOffset.z),this._attrPos.needsUpdate=!0}_buildIndex(){for(let n=0;n<34;n++){let e=(n+1)%34;this._attrIndex.setXY(n*2,n,e),this._attrIndex.setXY(68+n*2,34+n,34+e)}for(let n=0;n<32;n++){let e=(n+1)%32;this._attrIndex.setXY(136+n*2,68+n,68+e),this._attrIndex.setXY(200+n*2,100+n,100+e)}this._attrIndex.needsUpdate=!0}},yA=class extends Ke{constructor(n){super(),this.worldScale=1,this._currentOffset=new w,this._currentNormal=new w,this._shape=n,this._attrPos=new qe(new Float32Array(18),3),this.setAttribute("position",this._attrPos),this._attrIndex=new qe(new Uint16Array(10),1),this.setIndex(this._attrIndex),this._buildIndex(),this.update()}update(){let n=!1;this._currentOffset.equals(this._shape.offset)||(this._currentOffset.copy(this._shape.offset),n=!0),this._currentNormal.equals(this._shape.normal)||(this._currentNormal.copy(this._shape.normal),n=!0),n&&this._buildPosition()}_buildPosition(){this._attrPos.setXYZ(0,-.5,-.5,0),this._attrPos.setXYZ(1,.5,-.5,0),this._attrPos.setXYZ(2,.5,.5,0),this._attrPos.setXYZ(3,-.5,.5,0),this._attrPos.setXYZ(4,0,0,0),this._attrPos.setXYZ(5,0,0,.25),this.translate(this._currentOffset.x,this._currentOffset.y,this._currentOffset.z),this.lookAt(this._currentNormal),this._attrPos.needsUpdate=!0}_buildIndex(){this._attrIndex.setXY(0,0,1),this._attrIndex.setXY(2,1,2),this._attrIndex.setXY(4,2,3),this._attrIndex.setXY(6,3,0),this._attrIndex.setXY(8,4,5),this._attrIndex.needsUpdate=!0}},MA=class extends Ke{constructor(n){super(),this.worldScale=1,this._currentRadius=0,this._currentOffset=new w,this._shape=n,this._attrPos=new qe(new Float32Array(288),3),this.setAttribute("position",this._attrPos),this._attrIndex=new qe(new Uint16Array(192),1),this.setIndex(this._attrIndex),this._buildIndex(),this.update()}update(){let n=!1,e=this._shape.radius/this.worldScale;this._currentRadius!==e&&(this._currentRadius=e,n=!0),this._currentOffset.equals(this._shape.offset)||(this._currentOffset.copy(this._shape.offset),n=!0),n&&this._buildPosition()}_buildPosition(){for(let n=0;n<32;n++){let e=n/16*Math.PI;this._attrPos.setXYZ(n,Math.cos(e),Math.sin(e),0),this._attrPos.setXYZ(32+n,0,Math.cos(e),Math.sin(e)),this._attrPos.setXYZ(64+n,Math.sin(e),0,Math.cos(e))}this.scale(this._currentRadius,this._currentRadius,this._currentRadius),this.translate(this._currentOffset.x,this._currentOffset.y,this._currentOffset.z),this._attrPos.needsUpdate=!0}_buildIndex(){for(let n=0;n<32;n++){let e=(n+1)%32;this._attrIndex.setXY(n*2,n,e),this._attrIndex.setXY(64+n*2,32+n,32+e),this._attrIndex.setXY(128+n*2,64+n,64+e)}this._attrIndex.needsUpdate=!0}},EA=new w,Ip=class extends at{constructor(n){if(super(),this.matrixAutoUpdate=!1,this.collider=n,this.collider.shape instanceof Av)this._geometry=new MA(this.collider.shape);else if(this.collider.shape instanceof Tv)this._geometry=new xA(this.collider.shape);else if(this.collider.shape instanceof wv)this._geometry=new yA(this.collider.shape);else throw new Error("VRMSpringBoneColliderHelper: Unknown collider shape type detected");let e=new Ln({color:16711935,depthTest:!1,depthWrite:!1});this._line=new ri(this._geometry,e),this.add(this._line)}dispose(){this._geometry.dispose()}updateMatrixWorld(n){this.collider.updateWorldMatrix(!0,!1),this.matrix.copy(this.collider.matrixWorld);let e=this.matrix.elements;this._geometry.worldScale=EA.set(e[0],e[1],e[2]).length(),this._geometry.update(),super.updateMatrixWorld(n)}},SA=class extends Ke{constructor(n){super(),this.worldScale=1,this._currentRadius=0,this._currentTail=new w,this._springBone=n,this._attrPos=new qe(new Float32Array(294),3),this.setAttribute("position",this._attrPos),this._attrIndex=new qe(new Uint16Array(194),1),this.setIndex(this._attrIndex),this._buildIndex(),this.update()}update(){let n=!1,e=this._springBone.settings.hitRadius/this.worldScale;this._currentRadius!==e&&(this._currentRadius=e,n=!0),this._currentTail.equals(this._springBone.initialLocalChildPosition)||(this._currentTail.copy(this._springBone.initialLocalChildPosition),n=!0),n&&this._buildPosition()}_buildPosition(){for(let n=0;n<32;n++){let e=n/16*Math.PI;this._attrPos.setXYZ(n,Math.cos(e),Math.sin(e),0),this._attrPos.setXYZ(32+n,0,Math.cos(e),Math.sin(e)),this._attrPos.setXYZ(64+n,Math.sin(e),0,Math.cos(e))}this.scale(this._currentRadius,this._currentRadius,this._currentRadius),this.translate(this._currentTail.x,this._currentTail.y,this._currentTail.z),this._attrPos.setXYZ(96,0,0,0),this._attrPos.setXYZ(97,this._currentTail.x,this._currentTail.y,this._currentTail.z),this._attrPos.needsUpdate=!0}_buildIndex(){for(let n=0;n<32;n++){let e=(n+1)%32;this._attrIndex.setXY(n*2,n,e),this._attrIndex.setXY(64+n*2,32+n,32+e),this._attrIndex.setXY(128+n*2,64+n,64+e)}this._attrIndex.setXY(192,96,97),this._attrIndex.needsUpdate=!0}},bA=new w,TA=class extends at{constructor(n){super(),this.matrixAutoUpdate=!1,this.springBone=n,this._geometry=new SA(this.springBone);let e=new Ln({color:16776960,depthTest:!1,depthWrite:!1});this._line=new ri(this._geometry,e),this.add(this._line)}dispose(){this._geometry.dispose()}updateMatrixWorld(n){this.springBone.bone.updateWorldMatrix(!0,!1),this.matrix.copy(this.springBone.bone.matrixWorld);let e=this.matrix.elements;this._geometry.worldScale=bA.set(e[0],e[1],e[2]).length(),this._geometry.update(),super.updateMatrixWorld(n)}},Pp=class extends lt{constructor(n){super(),this.colliderMatrix=new Re,this.shape=n}updateWorldMatrix(n,e){super.updateWorldMatrix(n,e),wA(this.colliderMatrix,this.matrixWorld,this.shape.offset)}};function wA(n,e,t){let i=e.elements;n.copy(e),t&&(n.elements[12]=i[0]*t.x+i[4]*t.y+i[8]*t.z+i[12],n.elements[13]=i[1]*t.x+i[5]*t.y+i[9]*t.z+i[13],n.elements[14]=i[2]*t.x+i[6]*t.y+i[10]*t.z+i[14])}var AA=new Re;function RA(n){return n.invert?n.invert():n.getInverse(AA.copy(n)),n}var LA=class{constructor(n){this._inverseCache=new Re,this._shouldUpdateInverse=!0,this.matrix=n;let e={set:(t,i,s)=>(this._shouldUpdateInverse=!0,t[i]=s,!0)};this._originalElements=n.elements,n.elements=new Proxy(n.elements,e)}get inverse(){return this._shouldUpdateInverse&&(RA(this._inverseCache.copy(this.matrix)),this._shouldUpdateInverse=!1),this._inverseCache}revert(){this.matrix.elements=this._originalElements}},Np=new Re,Ko=new w,Rl=new w,Ll=new w,Cl=new w,CA=new Re,IA=class{constructor(n,e,t={},i=[]){this._currentTail=new w,this._prevTail=new w,this._boneAxis=new w,this._worldSpaceBoneLength=0,this._center=null,this._initialLocalMatrix=new Re,this._initialLocalRotation=new ie,this._initialLocalChildPosition=new w;var s,r,o,a,l,c;this.bone=n,this.bone.matrixAutoUpdate=!1,this.child=e,this.settings={hitRadius:(s=t.hitRadius)!=null?s:0,stiffness:(r=t.stiffness)!=null?r:1,gravityPower:(o=t.gravityPower)!=null?o:0,gravityDir:(l=(a=t.gravityDir)==null?void 0:a.clone())!=null?l:new w(0,-1,0),dragForce:(c=t.dragForce)!=null?c:.4},this.colliderGroups=i}get dependencies(){let n=new Set,e=this.bone.parent;e&&n.add(e);for(let t=0;t<this.colliderGroups.length;t++)for(let i=0;i<this.colliderGroups[t].colliders.length;i++)n.add(this.colliderGroups[t].colliders[i]);return n}get center(){return this._center}set center(n){var e;(e=this._center)!=null&&e.userData.inverseCacheProxy&&(this._center.userData.inverseCacheProxy.revert(),delete this._center.userData.inverseCacheProxy),this._center=n,this._center&&(this._center.userData.inverseCacheProxy||(this._center.userData.inverseCacheProxy=new LA(this._center.matrixWorld)))}get initialLocalChildPosition(){return this._initialLocalChildPosition}get _parentMatrixWorld(){return this.bone.parent?this.bone.parent.matrixWorld:Np}setInitState(){this._initialLocalMatrix.copy(this.bone.matrix),this._initialLocalRotation.copy(this.bone.quaternion),this.child?this._initialLocalChildPosition.copy(this.child.position):this._initialLocalChildPosition.copy(this.bone.position).normalize().multiplyScalar(.07);let n=this._getMatrixWorldToCenter();this.bone.localToWorld(this._currentTail.copy(this._initialLocalChildPosition)).applyMatrix4(n),this._prevTail.copy(this._currentTail),this._boneAxis.copy(this._initialLocalChildPosition).normalize()}reset(){this.bone.quaternion.copy(this._initialLocalRotation),this.bone.updateMatrix(),this.bone.matrixWorld.multiplyMatrices(this._parentMatrixWorld,this.bone.matrix);let n=this._getMatrixWorldToCenter();this.bone.localToWorld(this._currentTail.copy(this._initialLocalChildPosition)).applyMatrix4(n),this._prevTail.copy(this._currentTail)}update(n){if(n<=0)return;this._calcWorldSpaceBoneLength();let e=Rl.copy(this._boneAxis).transformDirection(this._initialLocalMatrix).transformDirection(this._parentMatrixWorld);Cl.copy(this._currentTail).add(Ko.subVectors(this._currentTail,this._prevTail).multiplyScalar(1-this.settings.dragForce)).applyMatrix4(this._getMatrixCenterToWorld()).addScaledVector(e,this.settings.stiffness*n).addScaledVector(this.settings.gravityDir,this.settings.gravityPower*n),Ll.setFromMatrixPosition(this.bone.matrixWorld),Cl.sub(Ll).normalize().multiplyScalar(this._worldSpaceBoneLength).add(Ll),this._collision(Cl),this._prevTail.copy(this._currentTail),this._currentTail.copy(Cl).applyMatrix4(this._getMatrixWorldToCenter());let t=CA.multiplyMatrices(this._parentMatrixWorld,this._initialLocalMatrix).invert();this.bone.quaternion.setFromUnitVectors(this._boneAxis,Ko.copy(Cl).applyMatrix4(t).normalize()).premultiply(this._initialLocalRotation),this.bone.updateMatrix(),this.bone.matrixWorld.multiplyMatrices(this._parentMatrixWorld,this.bone.matrix)}_collision(n){for(let e=0;e<this.colliderGroups.length;e++)for(let t=0;t<this.colliderGroups[e].colliders.length;t++){let i=this.colliderGroups[e].colliders[t],s=i.shape.calculateCollision(i.colliderMatrix,n,this.settings.hitRadius,Ko);if(s<0){n.addScaledVector(Ko,-s),n.sub(Ll);let r=n.length();n.multiplyScalar(this._worldSpaceBoneLength/r).add(Ll)}}}_calcWorldSpaceBoneLength(){Ko.setFromMatrixPosition(this.bone.matrixWorld),this.child?Rl.setFromMatrixPosition(this.child.matrixWorld):(Rl.copy(this._initialLocalChildPosition),Rl.applyMatrix4(this.bone.matrixWorld)),this._worldSpaceBoneLength=Ko.sub(Rl).length()}_getMatrixCenterToWorld(){return this._center?this._center.matrixWorld:Np}_getMatrixWorldToCenter(){return this._center?this._center.userData.inverseCacheProxy.inverse:Np}};function PA(n,e){let t=[],i=n;for(;i!==null;)t.unshift(i),i=i.parent;t.forEach(s=>{e(s)})}function Hp(n,e){n.children.forEach(t=>{e(t)||Hp(t,e)})}function NA(n){var e;let t=new Map;for(let i of n){let s=i;do{let r=((e=t.get(s))!=null?e:0)+1;if(r===n.size)return s;t.set(s,r),s=s.parent}while(s!==null)}return null}var sv=class{constructor(){this._joints=new Set,this._sortedJoints=[],this._hasWarnedCircularDependency=!1,this._ancestors=[],this._objectSpringBonesMap=new Map,this._isSortedJointsDirty=!1,this._relevantChildrenUpdated=this._relevantChildrenUpdated.bind(this)}get joints(){return this._joints}get springBones(){return console.warn("VRMSpringBoneManager: springBones is deprecated. use joints instead."),this._joints}get colliderGroups(){let n=new Set;return this._joints.forEach(e=>{e.colliderGroups.forEach(t=>{n.add(t)})}),Array.from(n)}get colliders(){let n=new Set;return this.colliderGroups.forEach(e=>{e.colliders.forEach(t=>{n.add(t)})}),Array.from(n)}addJoint(n){this._joints.add(n);let e=this._objectSpringBonesMap.get(n.bone);e==null&&(e=new Set,this._objectSpringBonesMap.set(n.bone,e)),e.add(n),this._isSortedJointsDirty=!0}addSpringBone(n){console.warn("VRMSpringBoneManager: addSpringBone() is deprecated. use addJoint() instead."),this.addJoint(n)}deleteJoint(n){this._joints.delete(n),this._objectSpringBonesMap.get(n.bone).delete(n),this._isSortedJointsDirty=!0}deleteSpringBone(n){console.warn("VRMSpringBoneManager: deleteSpringBone() is deprecated. use deleteJoint() instead."),this.deleteJoint(n)}setInitState(){this._sortJoints();for(let n=0;n<this._sortedJoints.length;n++){let e=this._sortedJoints[n];e.bone.updateMatrix(),e.bone.updateWorldMatrix(!1,!1),e.setInitState()}}reset(){this._sortJoints();for(let n=0;n<this._sortedJoints.length;n++){let e=this._sortedJoints[n];e.bone.updateMatrix(),e.bone.updateWorldMatrix(!1,!1),e.reset()}}update(n){this._sortJoints();for(let e=0;e<this._ancestors.length;e++)this._ancestors[e].updateWorldMatrix(e===0,!1);for(let e=0;e<this._sortedJoints.length;e++){let t=this._sortedJoints[e];t.bone.updateMatrix(),t.bone.updateWorldMatrix(!1,!1),t.update(n),Hp(t.bone,this._relevantChildrenUpdated)}}_sortJoints(){if(!this._isSortedJointsDirty)return;let n=[],e=new Set,t=new Set,i=new Set;for(let r of this._joints)this._insertJointSort(r,e,t,n,i);this._sortedJoints=n;let s=NA(i);this._ancestors=[],s&&(this._ancestors.push(s),Hp(s,r=>{var o,a;return((a=(o=this._objectSpringBonesMap.get(r))==null?void 0:o.size)!=null?a:0)>0?!0:(this._ancestors.push(r),!1)})),this._isSortedJointsDirty=!1}_insertJointSort(n,e,t,i,s){if(t.has(n))return;if(e.has(n)){this._hasWarnedCircularDependency||(console.warn("VRMSpringBoneManager: Circular dependency detected"),this._hasWarnedCircularDependency=!0);return}e.add(n);let r=n.dependencies;for(let o of r){let a=!1,l=null;PA(o,c=>{let h=this._objectSpringBonesMap.get(c);if(h)for(let d of h)a=!0,this._insertJointSort(d,e,t,i,s);else a||(l=c)}),l&&s.add(l)}i.push(n),t.add(n)}_relevantChildrenUpdated(n){var e,t;return((t=(e=this._objectSpringBonesMap.get(n))==null?void 0:e.size)!=null?t:0)>0?!0:(n.updateWorldMatrix(!1,!1),!1)}},rv="VRMC_springBone_extended_collider",UA=new Set(["1.0","1.0-beta"]),DA=new Set(["1.0"]),Rv=class Qo{get name(){return Qo.EXTENSION_NAME}constructor(e,t){var i;this.parser=e,this.jointHelperRoot=t==null?void 0:t.jointHelperRoot,this.colliderHelperRoot=t==null?void 0:t.colliderHelperRoot,this.useExtendedColliders=(i=t==null?void 0:t.useExtendedColliders)!=null?i:!0}afterRoot(e){return cu(this,null,function*(){e.userData.vrmSpringBoneManager=yield this._import(e)})}_import(e){return cu(this,null,function*(){let t=yield this._v1Import(e);if(t!=null)return t;let i=yield this._v0Import(e);return i??null})}_v1Import(e){return cu(this,null,function*(){var t,i,s,r,o;let a=e.parser.json;if(!(((t=a.extensionsUsed)==null?void 0:t.indexOf(Qo.EXTENSION_NAME))!==-1))return null;let c=new sv,h=yield e.parser.getDependencies("node"),d=(i=a.extensions)==null?void 0:i[Qo.EXTENSION_NAME];if(!d)return null;let u=d.specVersion;if(!UA.has(u))return console.warn(`VRMSpringBoneLoaderPlugin: Unknown ${Qo.EXTENSION_NAME} specVersion "${u}"`),null;let f=(s=d.colliders)==null?void 0:s.map((_,m)=>{var g,x,b,M,A,T,v,E,N,L,C,F,W,P,X;let Y=h[_.node];if(Y==null)return console.warn(`VRMSpringBoneLoaderPlugin: The collider #${m} attempted to reference a node #${_.node} but not found. Skipping the collider`),null;let z=_.shape,se=(g=_.extensions)==null?void 0:g[rv];if(this.useExtendedColliders&&se!=null){let G=se.specVersion;if(!DA.has(G))console.warn(`VRMSpringBoneLoaderPlugin: Unknown ${rv} specVersion "${G}". Fallbacking to the ${Qo.EXTENSION_NAME} definition`);else{let K=se.shape;if(K.sphere)return this._importSphereCollider(Y,{offset:new w().fromArray((x=K.sphere.offset)!=null?x:[0,0,0]),radius:(b=K.sphere.radius)!=null?b:0,inside:(M=K.sphere.inside)!=null?M:!1});if(K.capsule)return this._importCapsuleCollider(Y,{offset:new w().fromArray((A=K.capsule.offset)!=null?A:[0,0,0]),radius:(T=K.capsule.radius)!=null?T:0,tail:new w().fromArray((v=K.capsule.tail)!=null?v:[0,0,0]),inside:(E=K.capsule.inside)!=null?E:!1});if(K.plane)return this._importPlaneCollider(Y,{offset:new w().fromArray((N=K.plane.offset)!=null?N:[0,0,0]),normal:new w().fromArray((L=K.plane.normal)!=null?L:[0,0,1])})}}if(z.sphere)return this._importSphereCollider(Y,{offset:new w().fromArray((C=z.sphere.offset)!=null?C:[0,0,0]),radius:(F=z.sphere.radius)!=null?F:0,inside:!1});if(z.capsule)return this._importCapsuleCollider(Y,{offset:new w().fromArray((W=z.capsule.offset)!=null?W:[0,0,0]),radius:(P=z.capsule.radius)!=null?P:0,tail:new w().fromArray((X=z.capsule.tail)!=null?X:[0,0,0]),inside:!1});console.warn(`VRMSpringBoneLoaderPlugin: The collider #${m} has no valid shape. Skipping the collider`)}),p=(r=d.colliderGroups)==null?void 0:r.map((_,m)=>{var g;return{colliders:((g=_.colliders)!=null?g:[]).map(b=>{let M=f==null?void 0:f[b];return M??(console.warn(`VRMSpringBoneLoaderPlugin: The collider group #${m} attempted to reference a collider #${b} but not found. Skipping the collider`),null)}).filter(b=>b!=null),name:_.name}});return(o=d.springs)==null||o.forEach((_,m)=>{var g;let x=_.joints,b=(g=_.colliderGroups)==null?void 0:g.map(T=>{let v=p==null?void 0:p[T];return v??(console.warn(`VRMSpringBoneLoaderPlugin: The spring #${m} attempted to reference a collider group #${T} but not found. Skipping the collider group`),null)}).filter(T=>T!=null),M=_.center!=null?h[_.center]:void 0,A;x.forEach(T=>{if(A){let v=A.node,E=h[v],N=T.node,L=h[N],C={hitRadius:A.hitRadius,dragForce:A.dragForce,gravityPower:A.gravityPower,stiffness:A.stiffness,gravityDir:A.gravityDir!=null?new w().fromArray(A.gravityDir):void 0},F=this._importJoint(E,L,C,b);M&&(F.center=M),c.addJoint(F)}A=T})}),c.setInitState(),c})}_v0Import(e){return cu(this,null,function*(){var t,i,s;let r=e.parser.json;if(!(((t=r.extensionsUsed)==null?void 0:t.indexOf("VRM"))!==-1))return null;let a=(i=r.extensions)==null?void 0:i.VRM,l=a==null?void 0:a.secondaryAnimation;if(!l)return null;let c=l==null?void 0:l.boneGroups;if(!c)return null;let h=new sv,d=yield e.parser.getDependencies("node"),u=(s=l.colliderGroups)==null?void 0:s.map((f,p)=>{var _;let m=d[f.node];return m==null?(console.warn(`VRMSpringBoneLoaderPlugin: The collider group #${p} attempted to reference a node #${f.node} but not found. Skipping the collider group`),null):{colliders:((_=f.colliders)!=null?_:[]).map((x,b)=>{var M,A,T;let v=new w(0,0,0);return x.offset&&v.set((M=x.offset.x)!=null?M:0,(A=x.offset.y)!=null?A:0,x.offset.z?-x.offset.z:0),this._importSphereCollider(m,{offset:v,radius:(T=x.radius)!=null?T:0,inside:!1})})}});return c==null||c.forEach((f,p)=>{let _=f.bones;_&&_.forEach(m=>{var g,x,b,M;let A=d[m];if(A==null){console.warn(`VRMSpringBoneLoaderPlugin: The spring bone group #${p} attempted to reference a node #${m} but not found. Skipping the node`);return}let T=new w;f.gravityDir?T.set((g=f.gravityDir.x)!=null?g:0,(x=f.gravityDir.y)!=null?x:0,(b=f.gravityDir.z)!=null?b:0):T.set(0,-1,0);let v=f.center!=null?d[f.center]:void 0,E={hitRadius:f.hitRadius,dragForce:f.dragForce,gravityPower:f.gravityPower,stiffness:f.stiffiness,gravityDir:T},N=(M=f.colliderGroups)==null?void 0:M.map(L=>{let C=u==null?void 0:u[L];return C??(console.warn(`VRMSpringBoneLoaderPlugin: The spring #${p} attempted to reference a collider group #${L} but not found. Skipping the collider group`),null)}).filter(L=>L!=null);A.traverse(L=>{var C;let F=(C=L.children[0])!=null?C:null,W=this._importJoint(L,F,E,N);v&&(W.center=v),h.addJoint(W)})})}),e.scene.updateMatrixWorld(),h.setInitState(),h})}_importJoint(e,t,i,s){let r=new IA(e,t,i,s);if(this.jointHelperRoot){let o=new TA(r);this.jointHelperRoot.add(o),o.renderOrder=this.jointHelperRoot.renderOrder}return r}_importSphereCollider(e,t){let i=new Av(t),s=new Pp(i);if(e.add(s),this.colliderHelperRoot){let r=new Ip(s);this.colliderHelperRoot.add(r),r.renderOrder=this.colliderHelperRoot.renderOrder}return s}_importCapsuleCollider(e,t){let i=new Tv(t),s=new Pp(i);if(e.add(s),this.colliderHelperRoot){let r=new Ip(s);this.colliderHelperRoot.add(r),r.renderOrder=this.colliderHelperRoot.renderOrder}return s}_importPlaneCollider(e,t){let i=new wv(t),s=new Pp(i);if(e.add(s),this.colliderHelperRoot){let r=new Ip(s);this.colliderHelperRoot.add(r),r.renderOrder=this.colliderHelperRoot.renderOrder}return s}};Rv.EXTENSION_NAME="VRMC_springBone";var OA=Rv,Lv=class{get name(){return"VRMLoaderPlugin"}constructor(n,e){var t,i,s,r,o,a,l,c,h,d;this.parser=n;let u=e==null?void 0:e.helperRoot,f=e==null?void 0:e.autoUpdateHumanBones;this.expressionPlugin=(t=e==null?void 0:e.expressionPlugin)!=null?t:new Q1(n),this.firstPersonPlugin=(i=e==null?void 0:e.firstPersonPlugin)!=null?i:new tw(n),this.humanoidPlugin=(s=e==null?void 0:e.humanoidPlugin)!=null?s:new lw(n,{helperRoot:u,autoUpdateHumanBones:f}),this.lookAtPlugin=(r=e==null?void 0:e.lookAtPlugin)!=null?r:new Sw(n,{helperRoot:u}),this.metaPlugin=(o=e==null?void 0:e.metaPlugin)!=null?o:new ww(n),this.mtoonMaterialPlugin=(a=e==null?void 0:e.mtoonMaterialPlugin)!=null?a:new Vw(n),this.materialsHDREmissiveMultiplierPlugin=(l=e==null?void 0:e.materialsHDREmissiveMultiplierPlugin)!=null?l:new Gw(n),this.materialsV0CompatPlugin=(c=e==null?void 0:e.materialsV0CompatPlugin)!=null?c:new Zw(n),this.springBonePlugin=(h=e==null?void 0:e.springBonePlugin)!=null?h:new OA(n,{colliderHelperRoot:u,jointHelperRoot:u}),this.nodeConstraintPlugin=(d=e==null?void 0:e.nodeConstraintPlugin)!=null?d:new _A(n,{helperRoot:u})}beforeRoot(){return ou(this,null,function*(){yield this.materialsV0CompatPlugin.beforeRoot(),yield this.mtoonMaterialPlugin.beforeRoot()})}loadMesh(n){return ou(this,null,function*(){return yield this.mtoonMaterialPlugin.loadMesh(n)})}getMaterialType(n){let e=this.mtoonMaterialPlugin.getMaterialType(n);return e??null}extendMaterialParams(n,e){return ou(this,null,function*(){yield this.materialsHDREmissiveMultiplierPlugin.extendMaterialParams(n,e),yield this.mtoonMaterialPlugin.extendMaterialParams(n,e)})}afterRoot(n){return ou(this,null,function*(){yield this.metaPlugin.afterRoot(n),yield this.humanoidPlugin.afterRoot(n),yield this.expressionPlugin.afterRoot(n),yield this.lookAtPlugin.afterRoot(n),yield this.firstPersonPlugin.afterRoot(n),yield this.springBonePlugin.afterRoot(n),yield this.nodeConstraintPlugin.afterRoot(n),yield this.mtoonMaterialPlugin.afterRoot(n);let e=n.userData.vrmMeta,t=n.userData.vrmHumanoid;if(e&&t){let i=new Rw({scene:n.scene,expressionManager:n.userData.vrmExpressionManager,firstPerson:n.userData.vrmFirstPerson,humanoid:t,lookAt:n.userData.vrmLookAt,meta:e,materials:n.userData.vrmMToonMaterials,springBoneManager:n.userData.vrmSpringBoneManager,nodeConstraintManager:n.userData.vrmNodeConstraintManager});n.userData.vrm=i}})}};function FA(n){let e=new Set;return n.traverse(t=>{if(!t.isMesh)return;let i=t;e.add(i)}),e}function ov(n,e,t){if(e.size===1){let o=e.values().next().value;if(o.weight===1)return n[o.index]}let i=new Float32Array(n[0].count*3),s=0;if(t)s=1;else for(let o of e)s+=o.weight;for(let o of e){let a=n[o.index],l=o.weight/s;for(let c=0;c<a.count;c++)i[c*3+0]+=a.getX(c)*l,i[c*3+1]+=a.getY(c)*l,i[c*3+2]+=a.getZ(c)*l}return new qe(i,3)}function BA(n){var e;let t=FA(n.scene),i=new Map,s=(e=n.expressionManager)==null?void 0:e.expressionMap;if(s!=null)for(let[r,o]of Object.entries(s)){let a=new Set;for(let l of o.binds)if(l instanceof fu){if(l.weight!==0)for(let c of l.primitives){let h=i.get(c);h==null&&(h=new Map,i.set(c,h));let d=h.get(r);d==null&&(d=new Set,h.set(r,d)),d.add(l)}a.add(l)}for(let l of a)o.deleteBind(l)}for(let r of t){let o=i.get(r);if(o==null)continue;let a=r.geometry.morphAttributes;r.geometry.morphAttributes={};let l=r.geometry.clone();r.geometry=l;let c=l.morphTargetsRelative,h=a.position!=null,d=a.normal!=null,u={},f={},p=[];if(h||d){h&&(u.position=[]),d&&(u.normal=[]);let _=0;for(let[m,g]of o)h&&(u.position[_]=ov(a.position,g,c)),d&&(u.normal[_]=ov(a.normal,g,c)),s==null||s[m].addBind(new fu({index:_,weight:1,primitives:[r]})),f[m]=_,p.push(0),_++}l.morphAttributes=u,r.morphTargetDictionary=f,r.morphTargetInfluences=p}}function mu(n,e,t){if(n.getComponent)return n.getComponent(e,t);{let i=n.array[e*n.itemSize+t];return n.normalized&&(i=ke.denormalize(i,n.array)),i}}function Cv(n,e,t,i){n.setComponent?n.setComponent(e,t,i):(n.normalized&&(i=ke.normalize(i,n.array)),n.array[e*n.itemSize+t]=i)}function kA(n){var e;let t=HA(n),i=new Set;for(let d of t)i.has(d.geometry)&&(d.geometry=qA(d.geometry)),i.add(d.geometry);let s=new Map;for(let d of i){let u=d.getAttribute("skinIndex"),f=(e=s.get(u))!=null?e:new Map;s.set(u,f);let p=d.getAttribute("skinWeight"),_=VA(u,p);f.set(p,_)}let r=new Map;for(let d of t){let u=zA(d,s);r.set(d,u)}let o=[];for(let[d,u]of r){let f=!1;for(let p of o)if(GA(u,p.boneInverseMap)){f=!0,p.meshes.add(d);for(let[m,g]of u)p.boneInverseMap.set(m,g);break}f||o.push({boneInverseMap:u,meshes:new Set([d])})}let a=new Map,l=new Up,c=new Up,h=new Up;for(let d of o){let{boneInverseMap:u,meshes:f}=d,p=Array.from(u.keys()),_=Array.from(u.values()),m=new si(p,_),g=c.getOrCreate(m);for(let x of f){let b=x.geometry.getAttribute("skinIndex"),M=l.getOrCreate(b),A=x.skeleton.bones,T=A.map(N=>h.getOrCreate(N)).join(","),v=`${M};${g};${T}`,E=a.get(v);E==null&&(E=b.clone(),WA(E,A,p),a.set(v,E)),x.geometry.setAttribute("skinIndex",E)}for(let x of f)x.bind(m,new Re)}}function HA(n){let e=new Set;return n.traverse(t=>{if(!t.isSkinnedMesh)return;let i=t;e.add(i)}),e}function VA(n,e){let t=new Set;for(let i=0;i<n.count;i++)for(let s=0;s<n.itemSize;s++){let r=mu(n,i,s);mu(e,i,s)!==0&&t.add(r)}return t}function zA(n,e){let t=new Map,i=n.skeleton,s=n.geometry,r=s.getAttribute("skinIndex"),o=s.getAttribute("skinWeight"),a=e.get(r),l=a==null?void 0:a.get(o);if(!l)throw new Error("Unreachable. attributeUsedIndexSetMap does not know the skin index attribute or the skin weight attribute.");for(let c of l)t.set(i.bones[c],i.boneInverses[c]);return t}function GA(n,e){for(let[t,i]of n.entries()){let s=e.get(t);if(s!=null&&!XA(i,s))return!1}return!0}function WA(n,e,t){let i=new Map;for(let r of e)i.set(r,i.size);let s=new Map;for(let[r,o]of t.entries()){let a=i.get(o);s.set(a,r)}for(let r=0;r<n.count;r++)for(let o=0;o<n.itemSize;o++){let a=mu(n,r,o),l=s.get(a);Cv(n,r,o,l)}n.needsUpdate=!0}function XA(n,e,t){if(t=t||1e-4,n.elements.length!=e.elements.length)return!1;for(let i=0,s=n.elements.length;i<s;i++)if(Math.abs(n.elements[i]-e.elements[i])>t)return!1;return!0}var Up=class{constructor(){this._objectIndexMap=new Map,this._index=0}get(n){return this._objectIndexMap.get(n)}getOrCreate(n){let e=this._objectIndexMap.get(n);return e==null&&(e=this._index,this._objectIndexMap.set(n,e),this._index++),e}};function qA(n){var e,t,i,s;let r=new Ke;r.name=n.name,r.setIndex(n.index);for(let[o,a]of Object.entries(n.attributes))r.setAttribute(o,a);for(let[o,a]of Object.entries(n.morphAttributes)){let l=o;r.morphAttributes[l]=a.concat()}r.morphTargetsRelative=n.morphTargetsRelative,r.groups=[];for(let o of n.groups)r.addGroup(o.start,o.count,o.materialIndex);return r.boundingSphere=(t=(e=n.boundingSphere)==null?void 0:e.clone())!=null?t:null,r.boundingBox=(s=(i=n.boundingBox)==null?void 0:i.clone())!=null?s:null,r.drawRange.start=n.drawRange.start,r.drawRange.count=n.drawRange.count,r.userData=n.userData,r}function av(n){if(Object.values(n).forEach(e=>{e!=null&&e.isTexture&&e.dispose()}),n.isShaderMaterial){let e=n.uniforms;e&&Object.values(e).forEach(t=>{let i=t.value;i!=null&&i.isTexture&&i.dispose()})}n.dispose()}function YA(n){let e=n.geometry;e&&e.dispose();let t=n.skeleton;t&&t.dispose();let i=n.material;i&&(Array.isArray(i)?i.forEach(s=>av(s)):i&&av(i))}function jA(n){n.traverse(YA)}function $A(n,e){var t,i;console.warn("VRMUtils.removeUnnecessaryJoints: removeUnnecessaryJoints is deprecated. Use combineSkeletons instead. combineSkeletons contributes more to the performance improvement. This function will be removed in the next major version.");let s=(t=e==null?void 0:e.experimentalSameBoneCounts)!=null?t:!1,r=[];n.traverse(l=>{l.type==="SkinnedMesh"&&r.push(l)});let o=new Map,a=0;for(let l of r){let h=l.geometry.getAttribute("skinIndex");if(o.has(h))continue;let d=new Map,u=new Map;for(let f=0;f<h.count;f++)for(let p=0;p<h.itemSize;p++){let _=mu(h,f,p),m=d.get(_);m==null&&(m=d.size,d.set(_,m),u.set(m,_)),Cv(h,f,p,m)}h.needsUpdate=!0,o.set(h,u),a=Math.max(a,d.size)}for(let l of r){let h=l.geometry.getAttribute("skinIndex"),d=o.get(h),u=[],f=[],p=s?a:d.size;for(let m=0;m<p;m++){let g=(i=d.get(m))!=null?i:0;u.push(l.skeleton.bones[g]),f.push(l.skeleton.boneInverses[g])}let _=new si(u,f);l.bind(_,new Re)}}function ZA(n,e){let t=n.position.count,i=new Array(t),s=0,r=e.array;for(let o=0;o<r.length;o++){let a=r[o];i[a]||(i[a]=!0,s++)}return{isVertexUsed:i,vertexCount:t,verticesUsed:s}}function KA(n){let e=[],t=[],i=0;for(let s=0;s<n.length;s++)if(n[s]){let r=i++;e[s]=r,t[r]=s}return{originalIndexNewIndexMap:e,newIndexOriginalIndexMap:t}}function JA(n,e){var t,i,s,r;e.name=n.name,e.morphTargetsRelative=n.morphTargetsRelative,n.groups.forEach(o=>{e.addGroup(o.start,o.count,o.materialIndex)}),e.boundingBox=(i=(t=n.boundingBox)==null?void 0:t.clone())!=null?i:null,e.boundingSphere=(r=(s=n.boundingSphere)==null?void 0:s.clone())!=null?r:null,e.setDrawRange(n.drawRange.start,n.drawRange.count),e.userData=n.userData}function QA(n,e,t){let i=e.array,s=new i.constructor(i.length);for(let r=0;r<i.length;r++){let o=i[r];s[r]=t[o]}n.setIndex(new qe(s,e.itemSize,e.normalized))}function gu(n,e,t){let i=n.constructor,s=new i(e.length*t),r=!0;for(let o=0;o<e.length;o++){let l=e[o]*t,c=o*t;for(let h=0;h<t;h++){let d=n[l+h];s[c+h]=d,r=r&&d===0}}return[s,r]}function eR(n){var e;let t=new Map,i=[];for(let[s,r]of Object.entries(n))if(r.isInterleavedBufferAttribute){let o=r,a=o.data,l=(e=t.get(a))!=null?e:[];t.set(a,l),l.push([s,o])}else{let o=r;i.push([s,o])}return[t,i]}function tR(n,e,t){let[i,s]=eR(e);for(let[r,o]of i){let a=r.array,{stride:l}=r,[c,h]=gu(a,t,l),d=new ji(c,l);d.setUsage(r.usage);for(let[u,f]of o){let{itemSize:p,offset:_,normalized:m}=f,g=new Pi(d,p,_,m);n.setAttribute(u,g)}}for(let[r,o]of s){let a=o.array,{itemSize:l,normalized:c}=o,[h,d]=gu(a,t,l);n.setAttribute(r,new qe(h,l,c))}}function nR(n){var e;let t=new Map,i=[];for(let[s,r]of Object.entries(n)){let o=s;for(let a=0;a<r.length;a++){let l=r[a];if(l.isInterleavedBufferAttribute){let c=l,h=c.data,d=(e=t.get(h))!=null?e:[];t.set(h,d),d.push([o,a,c])}else{let c=l;i.push([o,a,c])}}}return[t,i]}function iR(n,e,t){var i,s;let r=!0,[o,a]=nR(e),l={};for(let[c,h]of o){let d=c.array,{stride:u}=c,[f,p]=gu(d,t,u);r=r&&p;let _=new ji(f,u);_.setUsage(c.usage);for(let[m,g,x]of h){let{itemSize:b,offset:M,normalized:A}=x,T=new Pi(_,b,M,A);(i=l[m])!=null||(l[m]=[]),l[m][g]=T}}for(let[c,h,d]of a){let u=d,f=u.array,{itemSize:p,normalized:_}=u,[m,g]=gu(f,t,p);r=r&&g,(s=l[c])!=null||(l[c]=[]),l[c][h]=new qe(m,p,_)}n.morphAttributes=r?{}:l}function sR(n){let e=new Map;n.traverse(t=>{if(!t.isMesh)return;let i=t,s=i.geometry,r=s.index;if(r==null)return;let o=e.get(s);if(o!=null){i.geometry=o;return}let{isVertexUsed:a,vertexCount:l,verticesUsed:c}=ZA(s.attributes,r);if(c===l)return;let{originalIndexNewIndexMap:h,newIndexOriginalIndexMap:d}=KA(a),u=new Ke;JA(s,u),e.set(s,u),QA(u,r,h),tR(u,s.attributes,d),iR(u,s.morphAttributes,d),i.geometry=u}),Array.from(e.keys()).forEach(t=>{t.dispose()})}function rR(n){var e;((e=n.meta)==null?void 0:e.metaVersion)==="0"&&(n.scene.rotation.y=Math.PI)}var In=class{constructor(){}};In.combineMorphs=BA;In.combineSkeletons=kA;In.deepDispose=jA;In.removeUnnecessaryJoints=$A;In.removeUnnecessaryVertices=sR;In.rotateVRM0=rR;var Iv=(n,e,t)=>new Promise((i,s)=>{var r=l=>{try{a(t.next(l))}catch(c){s(c)}},o=l=>{try{a(t.throw(l))}catch(c){s(c)}},a=l=>l.done?i(l.value):Promise.resolve(l.value).then(r,o);a((t=t.apply(n,e)).next())}),Ei=(n,e,t)=>new Promise((i,s)=>{var r=l=>{try{a(t.next(l))}catch(c){s(c)}},o=l=>{try{a(t.throw(l))}catch(c){s(c)}},a=l=>l.done?i(l.value):Promise.resolve(l.value).then(r,o);a((t=t.apply(n,e)).next())}),Pv=class extends lt{constructor(n){super(),this.weight=0,this.isBinary=!1,this.overrideBlink="none",this.overrideLookAt="none",this.overrideMouth="none",this._binds=[],this.name=`VRMExpression_${n}`,this.expressionName=n,this.type="VRMExpression",this.visible=!1}get binds(){return this._binds}get overrideBlinkAmount(){return this.overrideBlink==="block"?0<this.outputWeight?1:0:this.overrideBlink==="blend"?this.outputWeight:0}get overrideLookAtAmount(){return this.overrideLookAt==="block"?0<this.outputWeight?1:0:this.overrideLookAt==="blend"?this.outputWeight:0}get overrideMouthAmount(){return this.overrideMouth==="block"?0<this.outputWeight?1:0:this.overrideMouth==="blend"?this.outputWeight:0}get outputWeight(){return this.isBinary?this.weight>.5?1:0:this.weight}addBind(n){this._binds.push(n)}deleteBind(n){let e=this._binds.indexOf(n);e>=0&&this._binds.splice(e,1)}applyWeight(n){var e;let t=this.outputWeight;t*=(e=n==null?void 0:n.multiplier)!=null?e:1,this.isBinary&&t<1&&(t=0),this._binds.forEach(i=>i.applyWeight(t))}clearAppliedWeight(){this._binds.forEach(n=>n.clearAppliedWeight())}};function oR(n,e,t){var i,s;let r=n.parser.json,o=(i=r.nodes)==null?void 0:i[e];if(o==null)return console.warn(`extractPrimitivesInternal: Attempt to use nodes[${e}] of glTF but the node doesn't exist`),null;let a=o.mesh;if(a==null)return null;let l=(s=r.meshes)==null?void 0:s[a];if(l==null)return console.warn(`extractPrimitivesInternal: Attempt to use meshes[${a}] of glTF but the mesh doesn't exist`),null;let c=l.primitives.length,h=[];return t.traverse(d=>{h.length<c&&d.isMesh&&h.push(d)}),h}function Nv(n,e){return Ei(this,null,function*(){let t=yield n.parser.getDependency("node",e);return oR(n,e,t)})}var vu={Aa:"aa",Ih:"ih",Ou:"ou",Ee:"ee",Oh:"oh",Blink:"blink",Happy:"happy",Angry:"angry",Sad:"sad",Relaxed:"relaxed",LookUp:"lookUp",Surprised:"surprised",LookDown:"lookDown",LookLeft:"lookLeft",LookRight:"lookRight",BlinkLeft:"blinkLeft",BlinkRight:"blinkRight",Neutral:"neutral"};function aR(n){return Math.max(Math.min(n,1),0)}var Uv=class Yv{constructor(){this.blinkExpressionNames=["blink","blinkLeft","blinkRight"],this.lookAtExpressionNames=["lookLeft","lookRight","lookUp","lookDown"],this.mouthExpressionNames=["aa","ee","ih","oh","ou"],this._expressions=[],this._expressionMap={}}get expressions(){return this._expressions.concat()}get expressionMap(){return Object.assign({},this._expressionMap)}get presetExpressionMap(){let e={},t=new Set(Object.values(vu));return Object.entries(this._expressionMap).forEach(([i,s])=>{t.has(i)&&(e[i]=s)}),e}get customExpressionMap(){let e={},t=new Set(Object.values(vu));return Object.entries(this._expressionMap).forEach(([i,s])=>{t.has(i)||(e[i]=s)}),e}copy(e){return this._expressions.concat().forEach(i=>{this.unregisterExpression(i)}),e._expressions.forEach(i=>{this.registerExpression(i)}),this.blinkExpressionNames=e.blinkExpressionNames.concat(),this.lookAtExpressionNames=e.lookAtExpressionNames.concat(),this.mouthExpressionNames=e.mouthExpressionNames.concat(),this}clone(){return new Yv().copy(this)}getExpression(e){var t;return(t=this._expressionMap[e])!=null?t:null}registerExpression(e){this._expressions.push(e),this._expressionMap[e.expressionName]=e}unregisterExpression(e){let t=this._expressions.indexOf(e);t===-1&&console.warn("VRMExpressionManager: The specified expressions is not registered"),this._expressions.splice(t,1),delete this._expressionMap[e.expressionName]}getValue(e){var t;let i=this.getExpression(e);return(t=i==null?void 0:i.weight)!=null?t:null}setValue(e,t){let i=this.getExpression(e);i&&(i.weight=aR(t))}resetValues(){this._expressions.forEach(e=>{e.weight=0})}getExpressionTrackName(e){let t=this.getExpression(e);return t?`${t.name}.weight`:null}update(){let e=this._calculateWeightMultipliers();this._expressions.forEach(t=>{t.clearAppliedWeight()}),this._expressions.forEach(t=>{let i=1,s=t.expressionName;this.blinkExpressionNames.indexOf(s)!==-1&&(i*=e.blink),this.lookAtExpressionNames.indexOf(s)!==-1&&(i*=e.lookAt),this.mouthExpressionNames.indexOf(s)!==-1&&(i*=e.mouth),t.applyWeight({multiplier:i})})}_calculateWeightMultipliers(){let e=1,t=1,i=1;return this._expressions.forEach(s=>{e-=s.overrideBlinkAmount,t-=s.overrideLookAtAmount,i-=s.overrideMouthAmount}),e=Math.max(0,e),t=Math.max(0,t),i=Math.max(0,i),{blink:e,lookAt:t,mouth:i}}},Pl={Color:"color",EmissionColor:"emissionColor",ShadeColor:"shadeColor",MatcapColor:"matcapColor",RimColor:"rimColor",OutlineColor:"outlineColor"},lR={_Color:Pl.Color,_EmissionColor:Pl.EmissionColor,_ShadeColor:Pl.ShadeColor,_RimColor:Pl.RimColor,_OutlineColor:Pl.OutlineColor},cR=new _e,jv=class $v{constructor({material:e,type:t,targetValue:i,targetAlpha:s}){this.material=e,this.type=t,this.targetValue=i,this.targetAlpha=s??1;let r=this._initColorBindState(),o=this._initAlphaBindState();this._state={color:r,alpha:o}}applyWeight(e){let{color:t,alpha:i}=this._state;if(t!=null){let{propertyName:s,deltaValue:r}=t,o=this.material[s];o!=null&&o.add(cR.copy(r).multiplyScalar(e))}if(i!=null){let{propertyName:s,deltaValue:r}=i;this.material[s]!=null&&(this.material[s]+=r*e)}}clearAppliedWeight(){let{color:e,alpha:t}=this._state;if(e!=null){let{propertyName:i,initialValue:s}=e,r=this.material[i];r!=null&&r.copy(s)}if(t!=null){let{propertyName:i,initialValue:s}=t;this.material[i]!=null&&(this.material[i]=s)}}_initColorBindState(){var e,t,i;let{material:s,type:r,targetValue:o}=this,a=this._getPropertyNameMap(),l=(t=(e=a==null?void 0:a[r])==null?void 0:e[0])!=null?t:null;if(l==null)return console.warn(`Tried to add a material color bind to the material ${(i=s.name)!=null?i:"(no name)"}, the type ${r} but the material or the type is not supported.`),null;let h=s[l].clone(),d=new _e(o.r-h.r,o.g-h.g,o.b-h.b);return{propertyName:l,initialValue:h,deltaValue:d}}_initAlphaBindState(){var e,t,i;let{material:s,type:r,targetAlpha:o}=this,a=this._getPropertyNameMap(),l=(t=(e=a==null?void 0:a[r])==null?void 0:e[1])!=null?t:null;if(l==null&&o!==1)return console.warn(`Tried to add a material alpha bind to the material ${(i=s.name)!=null?i:"(no name)"}, the type ${r} but the material or the type does not support alpha.`),null;if(l==null)return null;let c=s[l],h=o-c;return{propertyName:l,initialValue:c,deltaValue:h}}_getPropertyNameMap(){var e,t;return(t=(e=Object.entries($v._propertyNameMapMap).find(([i])=>this.material[i]===!0))==null?void 0:e[1])!=null?t:null}};jv._propertyNameMapMap={isMeshStandardMaterial:{color:["color","opacity"],emissionColor:["emissive",null]},isMeshBasicMaterial:{color:["color","opacity"]},isMToonMaterial:{color:["color","opacity"],emissionColor:["emissive",null],outlineColor:["outlineColorFactor",null],matcapColor:["matcapFactor",null],rimColor:["parametricRimColorFactor",null],shadeColor:["shadeColorFactor",null]}};var Dv=jv,Ov=class{constructor({primitives:n,index:e,weight:t}){this.primitives=n,this.index=e,this.weight=t}applyWeight(n){this.primitives.forEach(e=>{var t;((t=e.morphTargetInfluences)==null?void 0:t[this.index])!=null&&(e.morphTargetInfluences[this.index]+=this.weight*n)})}clearAppliedWeight(){this.primitives.forEach(n=>{var e;((e=n.morphTargetInfluences)==null?void 0:e[this.index])!=null&&(n.morphTargetInfluences[this.index]=0)})}},Fv=new ye,Zv=class Kv{constructor({material:e,scale:t,offset:i}){var s,r;this.material=e,this.scale=t,this.offset=i;let o=(s=Object.entries(Kv._propertyNamesMap).find(([a])=>e[a]===!0))==null?void 0:s[1];o==null?(console.warn(`Tried to add a texture transform bind to the material ${(r=e.name)!=null?r:"(no name)"} but the material is not supported.`),this._properties=[]):(this._properties=[],o.forEach(a=>{var l;let c=(l=e[a])==null?void 0:l.clone();if(!c)return null;e[a]=c;let h=c.offset.clone(),d=c.repeat.clone(),u=i.clone().sub(h),f=t.clone().sub(d);this._properties.push({name:a,initialOffset:h,deltaOffset:u,initialScale:d,deltaScale:f})}))}applyWeight(e){this._properties.forEach(t=>{let i=this.material[t.name];i!==void 0&&(i.offset.add(Fv.copy(t.deltaOffset).multiplyScalar(e)),i.repeat.add(Fv.copy(t.deltaScale).multiplyScalar(e)))})}clearAppliedWeight(){this._properties.forEach(e=>{let t=this.material[e.name];t!==void 0&&(t.offset.copy(e.initialOffset),t.repeat.copy(e.initialScale))})}};Zv._propertyNamesMap={isMeshStandardMaterial:["map","emissiveMap","bumpMap","normalMap","displacementMap","roughnessMap","metalnessMap","alphaMap"],isMeshBasicMaterial:["map","specularMap","alphaMap"],isMToonMaterial:["map","normalMap","emissiveMap","shadeMultiplyTexture","rimMultiplyTexture","outlineWidthMultiplyTexture","uvAnimationMaskTexture"]};var Bv=Zv,hR=new Set(["1.0","1.0-beta"]),uR=class Jv{get name(){return"VRMExpressionLoaderPlugin"}constructor(e){this.parser=e}afterRoot(e){return Ei(this,null,function*(){e.userData.vrmExpressionManager=yield this._import(e)})}_import(e){return Ei(this,null,function*(){let t=yield this._v1Import(e);if(t)return t;let i=yield this._v0Import(e);return i||null})}_v1Import(e){return Ei(this,null,function*(){var t,i;let s=this.parser.json;if(!(((t=s.extensionsUsed)==null?void 0:t.indexOf("VRMC_vrm"))!==-1))return null;let o=(i=s.extensions)==null?void 0:i.VRMC_vrm;if(!o)return null;let a=o.specVersion;if(!hR.has(a))return console.warn(`VRMExpressionLoaderPlugin: Unknown VRMC_vrm specVersion "${a}"`),null;let l=o.expressions;if(!l)return null;let c=new Set(Object.values(vu)),h=new Map;l.preset!=null&&Object.entries(l.preset).forEach(([u,f])=>{if(f!=null){if(!c.has(u)){console.warn(`VRMExpressionLoaderPlugin: Unknown preset name "${u}" detected. Ignoring the expression`);return}h.set(u,f)}}),l.custom!=null&&Object.entries(l.custom).forEach(([u,f])=>{if(c.has(u)){console.warn(`VRMExpressionLoaderPlugin: Custom expression cannot have preset name "${u}". Ignoring the expression`);return}h.set(u,f)});let d=new Uv;return yield Promise.all(Array.from(h.entries()).map(u=>Ei(this,[u],function*([f,p]){var _,m,g,x,b,M,A;let T=new Pv(f);if(e.scene.add(T),T.isBinary=(_=p.isBinary)!=null?_:!1,T.overrideBlink=(m=p.overrideBlink)!=null?m:"none",T.overrideLookAt=(g=p.overrideLookAt)!=null?g:"none",T.overrideMouth=(x=p.overrideMouth)!=null?x:"none",(b=p.morphTargetBinds)==null||b.forEach(v=>Ei(this,null,function*(){var E;if(v.node===void 0||v.index===void 0)return;let N=yield Nv(e,v.node),L=v.index;if(!N.every(C=>Array.isArray(C.morphTargetInfluences)&&L<C.morphTargetInfluences.length)){console.warn(`VRMExpressionLoaderPlugin: ${p.name} attempts to index morph #${L} but not found.`);return}T.addBind(new Ov({primitives:N,index:L,weight:(E=v.weight)!=null?E:1}))})),p.materialColorBinds||p.textureTransformBinds){let v=[];e.scene.traverse(E=>{let N=E.material;N&&(Array.isArray(N)?v.push(...N):v.push(N))}),(M=p.materialColorBinds)==null||M.forEach(E=>Ei(this,null,function*(){v.filter(L=>{var C;let F=(C=this.parser.associations.get(L))==null?void 0:C.materials;return E.material===F}).forEach(L=>{T.addBind(new Dv({material:L,type:E.type,targetValue:new _e().fromArray(E.targetValue),targetAlpha:E.targetValue[3]}))})})),(A=p.textureTransformBinds)==null||A.forEach(E=>Ei(this,null,function*(){v.filter(L=>{var C;let F=(C=this.parser.associations.get(L))==null?void 0:C.materials;return E.material===F}).forEach(L=>{var C,F;T.addBind(new Bv({material:L,offset:new ye().fromArray((C=E.offset)!=null?C:[0,0]),scale:new ye().fromArray((F=E.scale)!=null?F:[1,1])}))})}))}d.registerExpression(T)}))),d})}_v0Import(e){return Ei(this,null,function*(){var t;let i=this.parser.json,s=(t=i.extensions)==null?void 0:t.VRM;if(!s)return null;let r=s.blendShapeMaster;if(!r)return null;let o=new Uv,a=r.blendShapeGroups;if(!a)return o;let l=new Set;return yield Promise.all(a.map(c=>Ei(this,null,function*(){var h;let d=c.presetName,u=d!=null&&Jv.v0v1PresetNameMap[d]||null,f=u??c.name;if(f==null){console.warn("VRMExpressionLoaderPlugin: One of custom expressions has no name. Ignoring the expression");return}if(l.has(f)){console.warn(`VRMExpressionLoaderPlugin: An expression preset ${d} has duplicated entries. Ignoring the expression`);return}l.add(f);let p=new Pv(f);e.scene.add(p),p.isBinary=(h=c.isBinary)!=null?h:!1,c.binds&&c.binds.forEach(m=>Ei(this,null,function*(){var g;if(m.mesh===void 0||m.index===void 0)return;let x=[];if((g=i.nodes)==null||g.forEach((M,A)=>{M.mesh===m.mesh&&x.push(A)}),x.length===0){console.warn(`VRMExpressionLoaderPlugin: ${c.name} attempts to bind a morph target to the mesh #${m.mesh} but the mesh is not found or not used in the scene. Ignoring the bind.`);return}let b=m.index;yield Promise.all(x.map(M=>Ei(this,null,function*(){var A;let T=yield Nv(e,M);if(!T.every(v=>Array.isArray(v.morphTargetInfluences)&&b<v.morphTargetInfluences.length)){console.warn(`VRMExpressionLoaderPlugin: ${c.name} attempts to index ${b}th morph but not found.`);return}p.addBind(new Ov({primitives:T,index:b,weight:.01*((A=m.weight)!=null?A:100)}))})))}));let _=c.materialValues;_&&_.length!==0&&_.forEach(m=>{if(m.materialName===void 0||m.propertyName===void 0||m.targetValue===void 0)return;let g=[];e.scene.traverse(b=>{if(b.material){let M=b.material;Array.isArray(M)?g.push(...M.filter(A=>(A.name===m.materialName||A.name===m.materialName+" (Outline)")&&g.indexOf(A)===-1)):M.name===m.materialName&&g.indexOf(M)===-1&&g.push(M)}});let x=m.propertyName;g.forEach(b=>{if(x==="_MainTex_ST"){let A=new ye(m.targetValue[0],m.targetValue[1]),T=new ye(m.targetValue[2],m.targetValue[3]);T.y=1-T.y-A.y,p.addBind(new Bv({material:b,scale:A,offset:T}));return}let M=lR[x];if(M){p.addBind(new Dv({material:b,type:M,targetValue:new _e().fromArray(m.targetValue),targetAlpha:m.targetValue[3]}));return}console.warn(x+" is not supported")})}),o.registerExpression(p)}))),o})}};uR.v0v1PresetNameMap={a:"aa",e:"ee",i:"ih",o:"oh",u:"ou",blink:"blink",joy:"happy",angry:"angry",sorrow:"sad",fun:"relaxed",lookup:"lookUp",lookdown:"lookDown",lookleft:"lookLeft",lookright:"lookRight",blink_l:"blinkLeft",blink_r:"blinkRight",neutral:"neutral"};var Qv=class ta{constructor(e,t){this._firstPersonOnlyLayer=ta.DEFAULT_FIRSTPERSON_ONLY_LAYER,this._thirdPersonOnlyLayer=ta.DEFAULT_THIRDPERSON_ONLY_LAYER,this._initializedLayers=!1,this.humanoid=e,this.meshAnnotations=t}copy(e){if(this.humanoid!==e.humanoid)throw new Error("VRMFirstPerson: humanoid must be same in order to copy");return this.meshAnnotations=e.meshAnnotations.map(t=>({meshes:t.meshes.concat(),type:t.type})),this}clone(){return new ta(this.humanoid,this.meshAnnotations).copy(this)}get firstPersonOnlyLayer(){return this._firstPersonOnlyLayer}get thirdPersonOnlyLayer(){return this._thirdPersonOnlyLayer}setup({firstPersonOnlyLayer:e=ta.DEFAULT_FIRSTPERSON_ONLY_LAYER,thirdPersonOnlyLayer:t=ta.DEFAULT_THIRDPERSON_ONLY_LAYER}={}){this._initializedLayers||(this._firstPersonOnlyLayer=e,this._thirdPersonOnlyLayer=t,this.meshAnnotations.forEach(i=>{i.meshes.forEach(s=>{i.type==="firstPersonOnly"?(s.layers.set(this._firstPersonOnlyLayer),s.traverse(r=>r.layers.set(this._firstPersonOnlyLayer))):i.type==="thirdPersonOnly"?(s.layers.set(this._thirdPersonOnlyLayer),s.traverse(r=>r.layers.set(this._thirdPersonOnlyLayer))):i.type==="auto"&&this._createHeadlessModel(s)})}),this._initializedLayers=!0)}_excludeTriangles(e,t,i,s){let r=0;if(t!=null&&t.length>0)for(let o=0;o<e.length;o+=3){let a=e[o],l=e[o+1],c=e[o+2],h=t[a],d=i[a];if(h[0]>0&&s.includes(d[0])||h[1]>0&&s.includes(d[1])||h[2]>0&&s.includes(d[2])||h[3]>0&&s.includes(d[3]))continue;let u=t[l],f=i[l];if(u[0]>0&&s.includes(f[0])||u[1]>0&&s.includes(f[1])||u[2]>0&&s.includes(f[2])||u[3]>0&&s.includes(f[3]))continue;let p=t[c],_=i[c];p[0]>0&&s.includes(_[0])||p[1]>0&&s.includes(_[1])||p[2]>0&&s.includes(_[2])||p[3]>0&&s.includes(_[3])||(e[r++]=a,e[r++]=l,e[r++]=c)}return r}_createErasedMesh(e,t){let i=new Rs(e.geometry.clone(),e.material);i.name=`${e.name}(erase)`,i.frustumCulled=e.frustumCulled,i.layers.set(this._firstPersonOnlyLayer);let s=i.geometry,r=s.getAttribute("skinIndex"),o=r instanceof Os?[]:r.array,a=[];for(let _=0;_<o.length;_+=4)a.push([o[_],o[_+1],o[_+2],o[_+3]]);let l=s.getAttribute("skinWeight"),c=l instanceof Os?[]:l.array,h=[];for(let _=0;_<c.length;_+=4)h.push([c[_],c[_+1],c[_+2],c[_+3]]);let d=s.getIndex();if(!d)throw new Error("The geometry doesn't have an index buffer");let u=Array.from(d.array),f=this._excludeTriangles(u,h,a,t),p=[];for(let _=0;_<f;_++)p[_]=u[_];return s.setIndex(p),e.onBeforeRender&&(i.onBeforeRender=e.onBeforeRender),i.bind(new si(e.skeleton.bones,e.skeleton.boneInverses),new Re),i}_createHeadlessModelForSkinnedMesh(e,t){let i=[];if(t.skeleton.bones.forEach((r,o)=>{this._isEraseTarget(r)&&i.push(o)}),!i.length){t.layers.enable(this._thirdPersonOnlyLayer),t.layers.enable(this._firstPersonOnlyLayer);return}t.layers.set(this._thirdPersonOnlyLayer);let s=this._createErasedMesh(t,i);e.add(s)}_createHeadlessModel(e){if(e.type==="Group")if(e.layers.set(this._thirdPersonOnlyLayer),this._isEraseTarget(e))e.traverse(t=>t.layers.set(this._thirdPersonOnlyLayer));else{let t=new at;t.name=`_headless_${e.name}`,t.layers.set(this._firstPersonOnlyLayer),e.parent.add(t),e.children.filter(i=>i.type==="SkinnedMesh").forEach(i=>{let s=i;this._createHeadlessModelForSkinnedMesh(t,s)})}else if(e.type==="SkinnedMesh"){let t=e;this._createHeadlessModelForSkinnedMesh(e.parent,t)}else this._isEraseTarget(e)&&(e.layers.set(this._thirdPersonOnlyLayer),e.traverse(t=>t.layers.set(this._thirdPersonOnlyLayer)))}_isEraseTarget(e){return e===this.humanoid.getRawBoneNode("head")?!0:e.parent?this._isEraseTarget(e.parent):!1}};Qv.DEFAULT_FIRSTPERSON_ONLY_LAYER=9;Qv.DEFAULT_THIRDPERSON_ONLY_LAYER=10;var eP=new w,tP=new w,nP=new ie,kv={hips:null,spine:"hips",chest:"spine",upperChest:"chest",neck:"upperChest",head:"neck",leftEye:"head",rightEye:"head",jaw:"head",leftUpperLeg:"hips",leftLowerLeg:"leftUpperLeg",leftFoot:"leftLowerLeg",leftToes:"leftFoot",rightUpperLeg:"hips",rightLowerLeg:"rightUpperLeg",rightFoot:"rightLowerLeg",rightToes:"rightFoot",leftShoulder:"upperChest",leftUpperArm:"leftShoulder",leftLowerArm:"leftUpperArm",leftHand:"leftLowerArm",rightShoulder:"upperChest",rightUpperArm:"rightShoulder",rightLowerArm:"rightUpperArm",rightHand:"rightLowerArm",leftThumbMetacarpal:"leftHand",leftThumbProximal:"leftThumbMetacarpal",leftThumbDistal:"leftThumbProximal",leftIndexProximal:"leftHand",leftIndexIntermediate:"leftIndexProximal",leftIndexDistal:"leftIndexIntermediate",leftMiddleProximal:"leftHand",leftMiddleIntermediate:"leftMiddleProximal",leftMiddleDistal:"leftMiddleIntermediate",leftRingProximal:"leftHand",leftRingIntermediate:"leftRingProximal",leftRingDistal:"leftRingIntermediate",leftLittleProximal:"leftHand",leftLittleIntermediate:"leftLittleProximal",leftLittleDistal:"leftLittleIntermediate",rightThumbMetacarpal:"rightHand",rightThumbProximal:"rightThumbMetacarpal",rightThumbDistal:"rightThumbProximal",rightIndexProximal:"rightHand",rightIndexIntermediate:"rightIndexProximal",rightIndexDistal:"rightIndexIntermediate",rightMiddleProximal:"rightHand",rightMiddleIntermediate:"rightMiddleProximal",rightMiddleDistal:"rightMiddleIntermediate",rightRingProximal:"rightHand",rightRingIntermediate:"rightRingProximal",rightRingDistal:"rightRingIntermediate",rightLittleProximal:"rightHand",rightLittleIntermediate:"rightLittleProximal",rightLittleDistal:"rightLittleIntermediate"};function dR(n){return n.invert?n.invert():n.inverse(),n}var iP=new w,sP=new ie,rP=new w,oP=new ie,aP=new w,lP=new ie,cP=new ie,hP=new w,uP=new w,Hv=Math.sqrt(2)/2,dP=new ie(0,0,-Hv,Hv),fP=new w(0,1,0),fR=new w,pR=new w;function jp(n,e){return n.matrixWorld.decompose(fR,e,pR),e}function _u(n){return[Math.atan2(-n.z,n.x),Math.atan2(n.y,Math.sqrt(n.x*n.x+n.z*n.z))]}function Vv(n){let e=Math.round(n/2/Math.PI);return n-2*Math.PI*e}var zv=new w(0,0,1),mR=new w,gR=new w,_R=new w,vR=new ie,Wp=new ie,Gv=new ie,xR=new ie,Xp=new Ut,ex=class tx{constructor(e,t){this.offsetFromHeadBone=new w,this.autoUpdate=!0,this.faceFront=new w(0,0,1),this.humanoid=e,this.applier=t,this._yaw=0,this._pitch=0,this._needsUpdate=!0,this._restHeadWorldQuaternion=this.getLookAtWorldQuaternion(new ie)}get yaw(){return this._yaw}set yaw(e){this._yaw=e,this._needsUpdate=!0}get pitch(){return this._pitch}set pitch(e){this._pitch=e,this._needsUpdate=!0}get euler(){return console.warn("VRMLookAt: euler is deprecated. use getEuler() instead."),this.getEuler(new Ut)}getEuler(e){return e.set(ke.DEG2RAD*this._pitch,ke.DEG2RAD*this._yaw,0,"YXZ")}copy(e){if(this.humanoid!==e.humanoid)throw new Error("VRMLookAt: humanoid must be same in order to copy");return this.offsetFromHeadBone.copy(e.offsetFromHeadBone),this.applier=e.applier,this.autoUpdate=e.autoUpdate,this.target=e.target,this.faceFront.copy(e.faceFront),this}clone(){return new tx(this.humanoid,this.applier).copy(this)}reset(){this._yaw=0,this._pitch=0,this._needsUpdate=!0}getLookAtWorldPosition(e){let t=this.humanoid.getRawBoneNode("head");return e.copy(this.offsetFromHeadBone).applyMatrix4(t.matrixWorld)}getLookAtWorldQuaternion(e){let t=this.humanoid.getRawBoneNode("head");return jp(t,e)}getFaceFrontQuaternion(e){if(this.faceFront.distanceToSquared(zv)<.01)return e.copy(this._restHeadWorldQuaternion).invert();let[t,i]=_u(this.faceFront);return Xp.set(0,.5*Math.PI+t,i,"YZX"),e.setFromEuler(Xp).premultiply(xR.copy(this._restHeadWorldQuaternion).invert())}getLookAtWorldDirection(e){return this.getLookAtWorldQuaternion(Wp),this.getFaceFrontQuaternion(Gv),e.copy(zv).applyQuaternion(Wp).applyQuaternion(Gv).applyEuler(this.getEuler(Xp))}lookAt(e){let t=vR.copy(this._restHeadWorldQuaternion).multiply(dR(this.getLookAtWorldQuaternion(Wp))),i=this.getLookAtWorldPosition(gR),s=_R.copy(e).sub(i).applyQuaternion(t).normalize(),[r,o]=_u(this.faceFront),[a,l]=_u(s),c=Vv(a-r),h=Vv(o-l);this._yaw=ke.RAD2DEG*c,this._pitch=ke.RAD2DEG*h,this._needsUpdate=!0}update(e){this.target!=null&&this.autoUpdate&&this.lookAt(this.target.getWorldPosition(mR)),this._needsUpdate&&(this._needsUpdate=!1,this.applier.applyYawPitch(this._yaw,this._pitch))}};ex.EULER_ORDER="YXZ";var yR=ex,MR=new w(0,0,1),cs=new ie,ea=new ie,Mi=new Ut(0,0,0,"YXZ"),ER=class{constructor(n,e,t,i,s){this.humanoid=n,this.rangeMapHorizontalInner=e,this.rangeMapHorizontalOuter=t,this.rangeMapVerticalDown=i,this.rangeMapVerticalUp=s,this.faceFront=new w(0,0,1),this._restQuatLeftEye=new ie,this._restQuatRightEye=new ie,this._restLeftEyeParentWorldQuat=new ie,this._restRightEyeParentWorldQuat=new ie;let r=this.humanoid.getRawBoneNode("leftEye"),o=this.humanoid.getRawBoneNode("rightEye");r&&(this._restQuatLeftEye.copy(r.quaternion),jp(r.parent,this._restLeftEyeParentWorldQuat)),o&&(this._restQuatRightEye.copy(o.quaternion),jp(o.parent,this._restRightEyeParentWorldQuat))}applyYawPitch(n,e){let t=this.humanoid.getRawBoneNode("leftEye"),i=this.humanoid.getRawBoneNode("rightEye"),s=this.humanoid.getNormalizedBoneNode("leftEye"),r=this.humanoid.getNormalizedBoneNode("rightEye");t&&(e<0?Mi.x=-ke.DEG2RAD*this.rangeMapVerticalDown.map(-e):Mi.x=ke.DEG2RAD*this.rangeMapVerticalUp.map(e),n<0?Mi.y=-ke.DEG2RAD*this.rangeMapHorizontalInner.map(-n):Mi.y=ke.DEG2RAD*this.rangeMapHorizontalOuter.map(n),cs.setFromEuler(Mi),this._getWorldFaceFrontQuat(ea),s.quaternion.copy(ea).multiply(cs).multiply(ea.invert()),cs.copy(this._restLeftEyeParentWorldQuat),t.quaternion.copy(s.quaternion).multiply(cs).premultiply(cs.invert()).multiply(this._restQuatLeftEye)),i&&(e<0?Mi.x=-ke.DEG2RAD*this.rangeMapVerticalDown.map(-e):Mi.x=ke.DEG2RAD*this.rangeMapVerticalUp.map(e),n<0?Mi.y=-ke.DEG2RAD*this.rangeMapHorizontalOuter.map(-n):Mi.y=ke.DEG2RAD*this.rangeMapHorizontalInner.map(n),cs.setFromEuler(Mi),this._getWorldFaceFrontQuat(ea),r.quaternion.copy(ea).multiply(cs).multiply(ea.invert()),cs.copy(this._restRightEyeParentWorldQuat),i.quaternion.copy(r.quaternion).multiply(cs).premultiply(cs.invert()).multiply(this._restQuatRightEye))}lookAt(n){console.warn("VRMLookAtBoneApplier: lookAt() is deprecated. use apply() instead.");let e=ke.RAD2DEG*n.y,t=ke.RAD2DEG*n.x;this.applyYawPitch(e,t)}_getWorldFaceFrontQuat(n){if(this.faceFront.distanceToSquared(MR)<.01)return n.identity();let[e,t]=_u(this.faceFront);return Mi.set(0,.5*Math.PI+e,t,"YZX"),n.setFromEuler(Mi)}};ER.type="bone";var SR=class{constructor(n,e,t,i,s){this.expressions=n,this.rangeMapHorizontalInner=e,this.rangeMapHorizontalOuter=t,this.rangeMapVerticalDown=i,this.rangeMapVerticalUp=s}applyYawPitch(n,e){e<0?(this.expressions.setValue("lookDown",0),this.expressions.setValue("lookUp",this.rangeMapVerticalUp.map(-e))):(this.expressions.setValue("lookUp",0),this.expressions.setValue("lookDown",this.rangeMapVerticalDown.map(e))),n<0?(this.expressions.setValue("lookLeft",0),this.expressions.setValue("lookRight",this.rangeMapHorizontalOuter.map(-n))):(this.expressions.setValue("lookRight",0),this.expressions.setValue("lookLeft",this.rangeMapHorizontalOuter.map(n)))}lookAt(n){console.warn("VRMLookAtBoneApplier: lookAt() is deprecated. use apply() instead.");let e=ke.RAD2DEG*n.y,t=ke.RAD2DEG*n.x;this.applyYawPitch(e,t)}};SR.type="expression";var Wv=180/Math.PI,qp=new Ut,xu=class extends lt{constructor(n){super(),this.vrmLookAt=n,this.type="VRMLookAtQuaternionProxy";let e=this.rotation._onChangeCallback;this.rotation._onChange(()=>{e(),this._applyToLookAt()});let t=this.quaternion._onChangeCallback;this.quaternion._onChange(()=>{t(),this._applyToLookAt()})}_applyToLookAt(){qp.setFromQuaternion(this.quaternion,yR.EULER_ORDER),this.vrmLookAt.yaw=Wv*qp.y,this.vrmLookAt.pitch=Wv*qp.x}};function bR(n,e,t){var i,s;let r=new Map,o=new Map;for(let[a,l]of n.humanoidTracks.rotation.entries()){let c=(i=e.getNormalizedBoneNode(a))==null?void 0:i.name;if(c!=null){let h=new Di(`${c}.quaternion`,l.times,l.values.map((d,u)=>t==="0"&&u%2===0?-d:d));o.set(a,h)}}for(let[a,l]of n.humanoidTracks.translation.entries()){let c=(s=e.getNormalizedBoneNode(a))==null?void 0:s.name;if(c!=null){let h=n.restHipsPosition.y,u=e.normalizedRestPose.hips.position[1]/h,f=l.clone();f.values=f.values.map((p,_)=>(t==="0"&&_%3!==1?-p:p)*u),f.name=`${c}.position`,r.set(a,f)}}return{translation:r,rotation:o}}function TR(n,e){let t=new Map,i=new Map;for(let[s,r]of n.expressionTracks.preset.entries()){let o=e.getExpressionTrackName(s);if(o!=null){let a=r.clone();a.name=o,t.set(s,a)}}for(let[s,r]of n.expressionTracks.custom.entries()){let o=e.getExpressionTrackName(s);if(o!=null){let a=r.clone();a.name=o,i.set(s,a)}}return{preset:t,custom:i}}function wR(n,e){if(n.lookAtTrack==null)return null;let t=n.lookAtTrack.clone();return t.name=e,t}function nx(n,e){let t=[],i=bR(n,e.humanoid,e.meta.metaVersion);if(t.push(...i.translation.values()),t.push(...i.rotation.values()),e.expressionManager!=null){let s=TR(n,e.expressionManager);t.push(...s.preset.values()),t.push(...s.custom.values())}if(e.lookAt!=null){let s=e.scene.children.find(o=>o instanceof xu);s==null?(console.warn("createVRMAnimationClip: VRMLookAtQuaternionProxy is not found. Creating a new one automatically. To suppress this warning, create a VRMLookAtQuaternionProxy manually"),s=new xu(e.lookAt),s.name="VRMLookAtQuaternionProxy",e.scene.add(s)):s.name===""&&(console.warn("createVRMAnimationClip: VRMLookAtQuaternionProxy is found but its name is not set. Setting the name automatically. To suppress this warning, set the name manually"),s.name="VRMLookAtQuaternionProxy");let r=wR(n,`${s.name}.quaternion`);r!=null&&t.push(r)}return new Us("Clip",n.duration,t)}var AR=class{constructor(){this.duration=0,this.restHipsPosition=new w,this.humanoidTracks={translation:new Map,rotation:new Map},this.expressionTracks={preset:new Map,custom:new Map},this.lookAtTrack=null}};function Xv(n,e){let t=n.length,i=[],s=[],r=0;for(let o=0;o<t;o++){let a=n[o];r<=0&&(r=e,s=[],i.push(s)),s.push(a),r--}return i}var RR=new Re,Nl=new w,Yp=new ie,qv=new ie,LR=new ie,CR=new Set(["1.0","1.0-draft"]),IR=new Set(Object.values(vu)),ix=class{constructor(n){this.parser=n}get name(){return"VRMC_vrm_animation"}afterRoot(n){return Iv(this,null,function*(){var e,t,i;let s=n.parser.json,r=s.extensionsUsed;if(r==null||r.indexOf(this.name)==-1)return;let o=(e=s.extensions)==null?void 0:e[this.name];if(o==null)return;let a=o.specVersion;if(a==null)console.warn("VRMAnimationLoaderPlugin: specVersion of the VRMA is not defined. Consider updating the animation file. Assuming the spec version is 1.0.");else{if(!CR.has(a)){console.warn(`VRMAnimationLoaderPlugin: Unknown VRMC_vrm_animation spec version: ${a}`);return}a==="1.0-draft"&&console.warn("VRMAnimationLoaderPlugin: Using a draft spec version: 1.0-draft. Some behaviors may be different. Consider updating the animation file.")}let l=this._createNodeMap(o),c=yield this._createBoneWorldMatrixMap(n,o),h=(i=(t=o.humanoid)==null?void 0:t.humanBones.hips)==null?void 0:i.node,d=h!=null?yield n.parser.getDependency("node",h):null,u=new w;d==null||d.getWorldPosition(u),u.y<.001&&console.warn("VRMAnimationLoaderPlugin: The loaded VRM Animation might violate the VRM T-pose (The y component of the rest hips position is approximately zero or below.)");let p=n.animations.map((_,m)=>{let g=s.animations[m],x=this._parseAnimation(_,g,l,c);return x.restHipsPosition=u,x});n.userData.vrmAnimations=p})}_createNodeMap(n){var e,t,i,s,r;let o=new Map,a=new Map,l=(e=n.humanoid)==null?void 0:e.humanBones;l&&Object.entries(l).forEach(([u,f])=>{let p=f==null?void 0:f.node;p!=null&&o.set(p,u)});let c=(t=n.expressions)==null?void 0:t.preset;c&&Object.entries(c).forEach(([u,f])=>{let p=f==null?void 0:f.node;p!=null&&a.set(p,u)});let h=(i=n.expressions)==null?void 0:i.custom;h&&Object.entries(h).forEach(([u,f])=>{let{node:p}=f;a.set(p,u)});let d=(r=(s=n.lookAt)==null?void 0:s.node)!=null?r:null;return{humanoidIndexToName:o,expressionsIndexToName:a,lookAtIndex:d}}_createBoneWorldMatrixMap(n,e){return Iv(this,null,function*(){var t,i;n.scene.updateWorldMatrix(!1,!0);let s=yield n.parser.getDependencies("node"),r=new Map;if(e.humanoid==null)return r;for(let[o,a]of Object.entries(e.humanoid.humanBones)){let l=a==null?void 0:a.node;if(l!=null){let c=s[l];r.set(o,c.matrixWorld),o==="hips"&&r.set("hipsParent",(i=(t=c.parent)==null?void 0:t.matrixWorld)!=null?i:RR)}}return r})}_parseAnimation(n,e,t,i){let s=n.tracks,r=e.channels,o=new AR;return o.duration=n.duration,r.forEach((a,l)=>{let{node:c,path:h}=a.target,d=s[l];if(c==null)return;let u=t.humanoidIndexToName.get(c);if(u!=null){let p=kv[u];for(;p!=null&&i.get(p)==null;)p=kv[p];if(p==null&&(p="hipsParent"),h==="translation")if(u!=="hips")console.warn(`The loading animation contains a translation track for ${u}, which is not permitted in the VRMC_vrm_animation spec. ignoring the track`);else{let _=i.get("hipsParent"),m=Xv(d.values,3).flatMap(x=>Nl.fromArray(x).applyMatrix4(_).toArray()),g=d.clone();g.values=new Float32Array(m),o.humanoidTracks.translation.set(u,g)}else if(h==="rotation"){let _=i.get(u),m=i.get(p);_.decompose(Nl,Yp,Nl),Yp.invert(),m.decompose(Nl,qv,Nl);let g=Xv(d.values,4).flatMap(b=>LR.fromArray(b).premultiply(qv).multiply(Yp).toArray()),x=d.clone();x.values=new Float32Array(g),o.humanoidTracks.rotation.set(u,x)}else throw new Error(`Invalid path "${h}"`);return}let f=t.expressionsIndexToName.get(c);if(f!=null){if(h==="translation"){let p=d.times,_=new Float32Array(d.values.length/3);for(let g=0;g<_.length;g++)_[g]=d.values[3*g];let m=new Ui(`${f}.weight`,p,_);IR.has(f)?o.expressionTracks.preset.set(f,m):o.expressionTracks.custom.set(f,m)}else throw new Error(`Invalid path "${h}"`);return}if(c===t.lookAtIndex)if(h==="rotation")o.lookAtTrack=d;else throw new Error(`Invalid path "${h}"`)}),o}};var $p=Math.PI*2,PR=n=>Math.min(1,Math.max(0,n)),Dt=n=>(n=PR(n),n*n*(3-2*n)),Ul=(n,e=.25,t=.35)=>n<e?Dt(n/e):n<e+t?1:n<e*2+t?1-Dt((n-e-t)/e):0,hs=class{constructor(){this.rot=new Map,this.hips=[0,0,0],this.expr={},this.hands={left:null,right:null},this.h=.9,this.fx={}}setQ(e,t){return this.rot.set(e,t),this}set(e,t=0,i=0,s=0){return this.rot.set(e,[t,i,s]),this}add(e,t=0,i=0,s=0){let r=this.rot.get(e)||[0,0,0];return r[0]+=t,r[1]+=i,r[2]+=s,this.rot.set(e,r),this}move(e=0,t=0,i=0){return this.hips[0]+=e,this.hips[1]+=t,this.hips[2]+=i,this}face(e,t){return this.expr[e]=Math.max(this.expr[e]||0,t),this}hand(e,t){return e==="both"?(this.hands.left=t,this.hands.right=t):this.hands[e]=t,this}},NR=["Index","Middle","Ring","Little"],UR=["Proximal","Intermediate","Distal"],DR={open:{curl:[.1,.1,.1,.1],thumb:.1,spread:.05},relax:{curl:[.3,.4,.5,.55],thumb:.25,spread:0},fist:{curl:[1.4,1.4,1.4,1.4],thumb:.9,spread:0},peace:{curl:[0,0,1.4,1.4],thumb:.9,spread:.2},point:{curl:[0,1.4,1.4,1.4],thumb:.9,spread:0}},rx=[["auto","\u304A\u307E\u304B\u305B"],["open","\u30D1\u30FC"],["fist","\u30B0\u30FC"],["peace","\u30D4\u30FC\u30B9"],["point","\u6307\u3055\u3057"]];function Eu(n,e,t){let i=DR[t];if(!i)return;let s=e==="right"?1:-1;NR.forEach((r,o)=>{let a=i.curl[o];UR.forEach((l,c)=>{let h=c===0?(o===0?i.spread:o===1?-i.spread*.5:0)*s:0;n.set(`${e}${r}${l}`,0,h,s*a*(c===2?.8:1))})}),n.set(`${e}ThumbMetacarpal`,0,s*i.thumb*.4,s*i.thumb*.2),n.set(`${e}ThumbProximal`,0,s*i.thumb*.5,0),n.set(`${e}ThumbDistal`,0,s*i.thumb*.6,0)}function Kp(n){for(let e of n.rot.values())e.isQuaternion?(e.x=-e.x,e.z=-e.z):(e[0]=-e[0],e[2]=-e[2]);return n.hips[0]=-n.hips[0],n.hips[2]=-n.hips[2],n}function ox(n){let e=new Map;for(let[s,r]of n.rot){let o=s.startsWith("left")?"right"+s.slice(4):s.startsWith("right")?"left"+s.slice(5):s;r.isQuaternion?e.set(o,{x:r.x,y:-r.y,z:-r.z,w:r.w,isQuaternion:!0}):e.set(o,[r[0],-r[1],-r[2]])}n.rot=e,n.hips[0]=-n.hips[0];let t=n.hands;n.hands={left:t.right,right:t.left};let i={};for(let[s,r]of Object.entries(n.expr))i[s==="blinkLeft"?"blinkRight":s==="blinkRight"?"blinkLeft":s]=r;return n.expr=i,n}function we(n,e,t=1){let i=Math.sin(e*1.6)*t;n.set("leftUpperArm",0,0,-1.25+i*.02),n.set("rightUpperArm",0,0,1.25-i*.02),n.set("leftLowerArm",0,-.2,0),n.set("rightLowerArm",0,.2,0),n.set("spine",i*.01,0,0),n.set("chest",i*.015,0,0),n.hand("both","relax")}function kt(n,e,t){let i=0;for(;i<t.length-2&&e>=t[i+1][0];)i++;let[s,r]=t[i],[o,a]=t[i+1],l=Dt(o>s?(e-s)/(o-s):0),c=new Set([...Object.keys(r),...Object.keys(a)]);for(let h of c){let d=r[h]||a[h],u=a[h]||r[h],f=[0,1,2].map(p=>d[p]+(u[p]-d[p])*l);h==="_hips"?n.move(f[0],f[1],f[2]):n.set(h,f[0],f[1],f[2])}return l}var yu={leftUpperLeg:[-.5,0,.35],rightUpperLeg:[-.5,0,-.35],leftLowerLeg:[.9,0,0],rightLowerLeg:[.9,0,0],leftFoot:[-.4,0,-.2],rightFoot:[-.4,0,.2],_hips:[0,-.12,0]},Zp={rightUpperArm:[.5,0,1.25],rightLowerArm:[0,1.8,0]},sx={leftUpperArm:[.5,0,-1.25],leftLowerArm:[0,-1.8,0]},Qe={stance:{...yu,leftUpperArm:[0,-1.2,-.3],leftLowerArm:[0,-.3,0],...Zp,spine:[0,0,0],head:[0,0,0]},ready:{...yu,...Zp,...sx,spine:[0,0,0],head:[0,0,0]},punchR:{...yu,rightUpperArm:[0,1.5,.1],rightLowerArm:[0,0,0],...sx,spine:[0,.3,0],head:[0,-.25,0]},punchL:{...yu,leftUpperArm:[0,-1.5,-.1],leftLowerArm:[0,0,0],...Zp,spine:[0,-.3,0],head:[0,.25,0]},kickChamber:{leftUpperLeg:[-.15,0,.05],leftLowerLeg:[.3,0,0],leftFoot:[-.1,0,0],rightUpperLeg:[-1.4,0,0],rightLowerLeg:[1.9,0,0],rightFoot:[.2,0,0],_hips:[0,-.04,0],leftUpperArm:[0,-1,-.6],leftLowerArm:[0,-1.3,0],rightUpperArm:[0,1,.6],rightLowerArm:[0,1.3,0],spine:[-.1,0,0],head:[.05,0,0]},kick:{leftUpperLeg:[-.1,0,.05],leftLowerLeg:[.2,0,0],leftFoot:[-.1,0,0],rightUpperLeg:[-1.7,0,0],rightLowerLeg:[.05,0,0],rightFoot:[.4,0,0],_hips:[0,-.02,0],leftUpperArm:[0,-1,-.6],leftLowerArm:[0,-1.3,0],rightUpperArm:[.3,.6,1],rightLowerArm:[0,.6,0],spine:[-.25,0,0],head:[.15,0,0]}};function Mu(n,e=.6){n.face("angry",e)}var un=[{id:"idle",label:"\u5F85\u6A5F",icon:"\u{1F9CD}",fn(n,e){we(n,e);let t=Math.sin(e*.6);n.add("spine",0,0,t*.015),n.set("neck",0,Math.sin(e*.4)*.05,t*.02)}},{id:"armsup",label:"\u624B\u3092\u4E0A\u3052\u3066\u5F85\u6A5F",icon:"\u{1F646}",mirrorReactions:!0,reactionPart:"other",fn(n,e){un[0].fn(n,e),Kp(n)}},{id:"still",label:"\u9759\u6B62",icon:"\u{1F5FF}",fn(n){we(n,0,0)}},{id:"wave",label:"\u624B\u3092\u632F\u308B",icon:"\u{1F44B}",fn(n,e){we(n,e);let t=Math.sin(e*7);n.set("rightUpperArm",0,.3,.25),n.set("rightLowerArm",0,0,-Math.PI/2-.25+t*.35),n.set("rightHand",0,0,t*.15),n.hand("right","open"),n.set("head",0,.05,.08),n.add("spine",0,0,-.03),n.face("happy",.7)}},{id:"bye",label:"\u4E21\u624B\u3067\u30D0\u30A4\u30D0\u30A4",icon:"\u{1F64C}",fn(n,e){we(n,e);let t=Math.sin(e*7);n.set("rightUpperArm",0,.3,.35),n.set("rightLowerArm",0,0,-Math.PI/2-.35+t*.35),n.set("leftUpperArm",0,-.3,-.35),n.set("leftLowerArm",0,0,Math.PI/2+.35+t*.35),n.hand("both","open"),n.set("head",0,0,Math.sin(e*3.5)*.08),n.face("happy",1)}},{id:"nod",label:"\u3046\u306A\u305A\u304F",icon:"\u{1F642}",fn(n,e){we(n,e);let t=e*.7%1,i=t<.5?Math.max(0,Math.sin(t/.5*$p)):0;n.set("neck",i*.15,0,0),n.set("head",i*.25,0,0),n.face("relaxed",.4)}},{id:"shake",label:"\u3044\u3084\u3044\u3084",icon:"\u{1F645}",fn(n,e){we(n,e);let t=Math.sin(e*9)*(.6+.4*Math.sin(e*1.3));n.set("neck",0,t*.2,0),n.set("head",.05,t*.3,0),n.face("angry",.5),n.face("sad",.3)}},{id:"tilt",label:"\u9996\u304B\u3057\u3052",icon:"\u{1F914}",fn(n,e){we(n,e);let t=Math.sin(e*1.2),i=Math.sign(t)*Dt(Math.abs(t)*1.4);n.set("neck",0,0,i*.15),n.set("head",-.05,i*.1,i*.25),n.add("spine",0,0,-i*.04),n.face("relaxed",.3)}},{id:"think",label:"\u8003\u3048\u4E2D",icon:"\u{1F4AD}",fn(n,e){we(n,e),n.set("rightUpperArm",-.35,0,1.15),n.set("rightLowerArm",0,2.3,0),n.set("rightHand",0,0,-.3),n.hand("right","point"),n.set("leftUpperArm",-.45,0,-1.2),n.set("leftLowerArm",0,-1.5,0);let t=Math.sin(e*.5);n.set("head",-.15,t*.2,.15),n.face("sad",.15)}},{id:"bow",label:"\u304A\u3058\u304E",icon:"\u{1F647}",fn(n,e){we(n,e);let t=Ul(e/3%1,.2,.25);n.set("spine",t*.45,0,0),n.set("chest",t*.2,0,0),n.set("head",t*.2,0,0),n.set("leftUpperArm",-t*.25,0,-1.3),n.set("rightUpperArm",-t*.25,0,1.3),n.face("relaxed",.5*t)}},{id:"jump",label:"\u30B8\u30E3\u30F3\u30D7",icon:"\u{1F998}",fn(n,e){we(n,e);let t=e*1%1,i=Math.sin(t*$p),s=Math.max(0,i),r=Math.max(0,-i);n.move(0,s*.3-r*.1,0),n.set("leftUpperLeg",-r*.7-s*.15,0,0),n.set("rightUpperLeg",-r*.7-s*.15,0,0),n.set("leftLowerLeg",r*1.3+s*.4,0,0),n.set("rightLowerLeg",r*1.3+s*.4,0,0),n.set("leftFoot",-r*.5+s*.3,0,0),n.set("rightFoot",-r*.5+s*.3,0,0),n.set("spine",r*.25,0,0),n.set("leftUpperArm",r*.4,0,-1.25+s*2.4),n.set("rightUpperArm",r*.4,0,1.25-s*2.4),n.hand("both","open"),n.face("happy",.4+s*.6)}},{id:"dance",label:"\u30C0\u30F3\u30B9",icon:"\u{1F483}",fn(n,e){we(n,e);let t=e*2,i=Math.abs(Math.sin(t*Math.PI)),s=Math.sin(t*Math.PI*.5);n.move(s*.05,-i*.04,0),n.set("hips",0,s*.25,s*.08),n.set("spine",.05,-s*.15,-s*.08),n.set("chest",0,-s*.1,-s*.05),n.set("head",i*.08,s*.1,s*.12),n.set("leftUpperLeg",-i*.25,0,0),n.set("rightUpperLeg",-i*.25,0,0),n.set("leftLowerLeg",i*.45,0,0),n.set("rightLowerLeg",i*.45,0,0);let r=Math.sin(t*Math.PI);n.set("leftUpperArm",-.4,0,-.9+r*.6),n.set("rightUpperArm",-.4,0,.9+r*.6),n.set("leftLowerArm",0,-1.4-r*.3,0),n.set("rightLowerArm",0,1.4-r*.3,0),n.hand("both","point"),n.face("happy",.8)}},{id:"walk",label:"\u8DB3\u3076\u307F",icon:"\u{1F6B6}",fn(n,e){we(n,e);let t=e*Math.PI*2*.9,i=Math.sin(t);n.set("leftUpperLeg",-Math.max(0,i)*.6,0,0),n.set("rightUpperLeg",-Math.max(0,-i)*.6,0,0),n.set("leftLowerLeg",Math.max(0,i)*1,0,0),n.set("rightLowerLeg",Math.max(0,-i)*1,0,0),n.move(0,-Math.abs(Math.cos(t))*.02,0),n.set("leftUpperArm",i*.45,0,-1.25),n.set("rightUpperArm",-i*.45,0,1.25),n.set("leftLowerArm",0,-.5,0),n.set("rightLowerArm",0,.5,0),n.set("hips",0,i*.08,0),n.set("spine",.03,-i*.06,0)}},{id:"guts",label:"\u30AC\u30C3\u30C4\u30DD\u30FC\u30BA",icon:"\u{1F4AA}",fn(n,e){we(n,e);let t=e*1.2%1,i=t<.15?Dt(t/.15):t<.7?1:1-Dt((t-.7)/.3);n.set("rightUpperArm",0,.2,1.25-i*1.05),n.set("rightLowerArm",0,0,-i*(Math.PI/2+.2)),n.hand("right","fist"),n.set("spine",-i*.05,0,-i*.05),n.set("head",-i*.12,0,0),n.face("happy",.3+i*.7)}},{id:"peace",label:"\u30D4\u30FC\u30B9",icon:"\u270C\uFE0F",fn(n,e){we(n,e);let t=Math.sin(e*2)*.05;n.set("rightUpperArm",-.5,0,1.15),n.set("rightLowerArm",0,2.2,0),n.set("rightHand",0,-.6,0),n.hand("right","peace"),n.set("head",0,.05,-.15+t),n.set("spine",0,0,.05),n.face("happy",1)}},{id:"banzai",label:"\u30D0\u30F3\u30B6\u30A4",icon:"\u{1F64C}",fn(n,e){we(n,e);let t=Ul(e*.7%1,.2,.35);n.set("leftUpperArm",0,0,-1.25+t*2.65),n.set("rightUpperArm",0,0,1.25-t*2.65),n.set("leftLowerArm",0,-.2*(1-t),0),n.set("rightLowerArm",0,.2*(1-t),0),n.set("head",-t*.15,0,0),n.move(0,t*.02,0),n.hand("both","open"),n.face("happy",.3+t*.7)}},{id:"stretch",label:"\u306E\u3073",icon:"\u{1F646}",fn(n,e){we(n,e);let t=e/4%1,i=Ul(t,.2,.6),s=Math.sin(t*$p)*i;n.set("leftUpperArm",0,0,-1.25+i*2.75),n.set("rightUpperArm",0,0,1.25-i*2.75),n.set("spine",-i*.08,0,s*.2),n.set("chest",-i*.05,0,s*.1),n.set("head",-i*.2,0,0),n.hand("both","open"),n.face("blink",i*.9),n.face("aa",i*.4)}},{id:"look",label:"\u304D\u3087\u308D\u304D\u3087\u308D",icon:"\u{1F440}",fn(n,e){we(n,e);let t=e/3.2%1,i=t<.1?Dt(t/.1):t<.45?1:t<.55?1-2*Dt((t-.45)/.1):t<.9?-1:-1+Dt((t-.9)/.1);n.set("neck",0,i*.25,0),n.set("head",-.05,i*.4,0),n.set("spine",0,i*.08,0),n.face("surprised",.25)}},{id:"sit",label:"\u3057\u3083\u304C\u3080",icon:"\u{1F9CE}",fn(n,e){we(n,e);let t=Ul(e/4%1,.2,.5);n.move(0,-t*.38,0),n.set("leftUpperLeg",-t*1.55,0,-t*.1),n.set("rightUpperLeg",-t*1.55,0,t*.1),n.set("leftLowerLeg",t*2.3,0,0),n.set("rightLowerLeg",t*2.3,0,0),n.set("leftFoot",-t*.75,0,0),n.set("rightFoot",-t*.75,0,0),n.set("spine",t*.35,0,0),n.set("leftUpperArm",-t*.8,0,-1.25),n.set("rightUpperArm",-t*.8,0,1.25),n.set("leftLowerArm",0,-t*.6,0),n.set("rightLowerArm",0,t*.6,0),n.set("head",-t*.2,0,0)}},{id:"kf_stance",label:"\u30AB\u30F3\u30D5\u30FC\u69CB\u3048",icon:"\u{1F94B}",fn(n,e){we(n,e),kt(n,0,[[0,Qe.stance],[1,Qe.stance]]);let t=Math.sin(e*1.6);n.add("leftUpperArm",0,t*.05,0),n.add("chest",t*.02,0,0),n.move(0,t*.01,0),n.hand("left","open"),n.hand("right","fist"),Mu(n,.4)}},{id:"kf_punch",label:"\u6B63\u62F3\u7A81\u304D",icon:"\u{1F44A}",fn(n,e){we(n,e),kt(n,e/1.2%1,[[0,Qe.ready],[.12,Qe.punchR],[.4,Qe.punchR],[.5,Qe.ready],[.62,Qe.punchL],[.9,Qe.punchL],[1,Qe.ready]]),n.hand("both","fist"),Mu(n,.7)}},{id:"kf_kick",label:"\u524D\u8E74\u308A",icon:"\u{1F9B5}",fn(n,e){we(n,e),kt(n,e/2%1,[[0,Qe.stance],[.2,Qe.stance],[.32,Qe.kickChamber],[.42,Qe.kick],[.62,Qe.kick],[.75,Qe.kickChamber],[.9,Qe.stance],[1,Qe.stance]]),n.hand("both","fist"),Mu(n,.7)}},{id:"kf_combo",label:"\u30AB\u30F3\u30D5\u30FC\u6F14\u6B66",icon:"\u{1F409}",fn(n,e){we(n,e),kt(n,e/5%1,[[0,Qe.stance],[.12,Qe.stance],[.17,Qe.punchR],[.25,Qe.punchR],[.3,Qe.punchL],[.38,Qe.punchL],[.44,Qe.ready],[.52,Qe.kickChamber],[.58,Qe.kick],[.7,Qe.kick],[.77,Qe.kickChamber],[.86,Qe.stance],[1,Qe.stance]]),n.hand("left","open"),n.hand("right","fist"),Mu(n,.8)}},{id:"clap",label:"\u62CD\u624B",icon:"\u{1F44F}",fn(n,e){we(n,e);let t=Math.abs(Math.sin(e*6));n.set("rightUpperArm",-.7,.25+t*.3,1.15),n.set("leftUpperArm",-.7,-.25-t*.3,-1.15),n.set("rightLowerArm",0,1.5,0),n.set("leftLowerArm",0,-1.5,0),n.hand("both","open"),n.set("head",.05,0,Math.sin(e*3)*.05),n.face("happy",1)}},{id:"pray",label:"\u304A\u7948\u308A",icon:"\u{1F64F}",fn(n,e){we(n,e),n.set("rightUpperArm",-.35,.4,1.2),n.set("leftUpperArm",-.35,-.4,-1.2),n.set("rightLowerArm",0,1.8,0),n.set("leftLowerArm",0,-1.8,0),n.set("rightHand",0,0,-.3),n.set("leftHand",0,0,.3),n.hand("both","open"),n.set("head",.2+Math.sin(e)*.02,0,0),n.face("blink",1),n.face("relaxed",.3)}},{id:"armcross",label:"\u8155\u7D44\u307F",icon:"\u{1F624}",fn(n,e){we(n,e),n.set("rightUpperArm",-.45,.9,1.15),n.set("leftUpperArm",-.4,-.9,-1.15),n.set("rightLowerArm",0,1.75,0),n.set("leftLowerArm",0,-1.65,0),n.hand("both","fist");let t=Math.sin(e*.8);n.set("head",-.08,t*.1,.05),n.set("spine",-.04,0,0),n.face("angry",.35)}},{id:"salute",label:"\u656C\u793C",icon:"\u{1FAE1}",fn(n,e){we(n,e),n.set("rightUpperArm",0,.5,-.05),n.set("rightLowerArm",0,0,-2.4),n.set("rightHand",0,.3,.2),n.hand("right","open"),n.set("head",-.05,0,0),n.face("relaxed",.3)}},{id:"heart",label:"\u30CF\u30FC\u30C8",icon:"\u{1FAF6}",fn(n,e){we(n,e);let t=Math.sin(e*2.5);n.set("leftUpperArm",0,0,1.3),n.set("rightUpperArm",0,0,-1.3),n.set("leftLowerArm",0,0,1.3),n.set("rightLowerArm",0,0,-1.3),n.hand("both","relax"),n.set("head",0,0,t*.1),n.set("spine",0,0,-t*.04),n.face("happy",1)}},{id:"kiss",label:"\u6295\u3052\u30AD\u30C3\u30B9",icon:"\u{1F618}",fn(n,e){we(n,e);let t=e/2.4%1,i=kt(n,t,[[0,{rightUpperArm:[0,0,1.25],rightLowerArm:[0,.2,0]}],[.2,{rightUpperArm:[-.55,.45,1.1],rightLowerArm:[0,2.45,0]}],[.45,{rightUpperArm:[-.55,.45,1.1],rightLowerArm:[0,2.45,0]}],[.6,{rightUpperArm:[0,1,-.4],rightLowerArm:[0,.2,0]}],[.85,{rightUpperArm:[0,1,-.4],rightLowerArm:[0,.2,0]}],[1,{rightUpperArm:[0,0,1.25],rightLowerArm:[0,.2,0]}]]);return n.hand("right","open"),t>.15&&t<.5?n.face("ou",1):t>=.5&&t<.92&&(n.face("happy",.8),n.face("blinkLeft",1)),n.set("head",0,0,t>.5&&t<.9?.15:0),i}},{id:"run",label:"\u305D\u306E\u5834\u30C0\u30C3\u30B7\u30E5",icon:"\u{1F3C3}",fn(n,e){we(n,e);let t=e*Math.PI*2*1.6,i=Math.sin(t);n.set("leftUpperLeg",-Math.max(0,i)*1.1+Math.max(0,-i)*.2,0,0),n.set("rightUpperLeg",-Math.max(0,-i)*1.1+Math.max(0,i)*.2,0,0),n.set("leftLowerLeg",.3+Math.max(0,i)*1.4,0,0),n.set("rightLowerLeg",.3+Math.max(0,-i)*1.4,0,0),n.move(0,-.03+Math.abs(Math.sin(t))*.05,0),n.set("leftUpperArm",i*.8,0,-1.25),n.set("rightUpperArm",-i*.8,0,1.25),n.set("leftLowerArm",0,-1.5,0),n.set("rightLowerArm",0,1.5,0),n.set("spine",.15,-i*.1,0),n.set("head",-.1,i*.05,0),n.hand("both","fist"),n.face("angry",.2),n.face("aa",.3)}},{id:"modelpose",label:"\u30E2\u30C7\u30EB\u7ACB\u3061",icon:"\u{1F481}",fn(n,e){we(n,e);let t=Math.sin(e*.9);n.set("leftUpperArm",.25,0,-.75),n.set("leftLowerArm",0,-.6,-1.4),n.set("leftHand",0,0,-.3),n.set("hips",0,.1,.08+t*.02),n.set("spine",0,-.05,-.08),n.set("chest",0,-.05,-.04),n.set("rightUpperLeg",-.15,0,-.08),n.set("rightLowerLeg",.3,0,0),n.set("leftUpperLeg",0,0,.08),n.set("head",0,.1,.12+t*.03),n.hand("left","relax"),n.face("relaxed",.4),n.face("happy",.3)}},{id:"shrug",label:"\u304A\u624B\u4E0A\u3052",icon:"\u{1F937}",fn(n,e){we(n,e);let t=Ul(e/2.5%1,.2,.4);n.set("leftShoulder",0,0,t*.15),n.set("rightShoulder",0,0,-t*.15),n.set("leftUpperArm",0,-.3*t,-1.25+t*.3),n.set("rightUpperArm",0,.3*t,1.25-t*.3),n.set("leftLowerArm",0,-.2-t*1.3,0),n.set("rightLowerArm",0,.2+t*1.3,0),n.set("leftHand",0,0,t*.5),n.set("rightHand",0,0,-t*.5),n.hand("both","open"),n.set("head",0,0,t*.15),n.face("sad",.3*t),n.face("relaxed",.4*t)}}],Xr={hit(n,e){n.add("spine",-.3*e,0,.1*e),n.add("chest",-.15*e,0,0),n.add("head",-.3*e,0,-.15*e),n.add("leftUpperArm",.4*e,0,.5*e),n.add("rightUpperArm",.4*e,0,-.5*e),n.move(0,-.03*e,-.12*e),n.face("surprised",e),n.face("blink",.6*e),n.face("aa",.6*e)},head(n,e){n.add("neck",0,0,.12*e),n.add("head",.1*e,0,.2*e),n.face("happy",e)},body(n,e){n.add("spine",-.15*e,0,0),n.add("head",-.1*e,0,0),n.add("leftUpperArm",-.4*e,0,.3*e),n.add("rightUpperArm",-.4*e,0,-.3*e),n.face("surprised",e),n.face("aa",.5*e)},other(n,e){n.move(0,Math.sin(e*Math.PI)*.04,0),n.add("head",-.05*e,0,-.12*e),n.face("relaxed",e)}},ax=[{label:"\u3075\u3064\u3046",icon:"\u{1F610}",w:{}},{label:"\u306B\u3063\u3053\u308A",icon:"\u{1F60A}",w:{happy:1}},{label:"\u307B\u3093\u308F\u304B",icon:"\u{1F60C}",w:{relaxed:1}},{label:"\u304A\u3053\u308B",icon:"\u{1F620}",w:{angry:1}},{label:"\u304B\u306A\u3057\u3044",icon:"\u{1F622}",w:{sad:1}},{label:"\u3073\u3063\u304F\u308A",icon:"\u{1F632}",w:{surprised:1}},{label:"\u30A6\u30A4\u30F3\u30AF",icon:"\u{1F609}",w:{blinkLeft:1,happy:.3}},{label:"\u76EE\u3068\u3058",icon:"\u{1F611}",w:{blink:1}},{label:"\u30C9\u30E4",icon:"\u{1F60F}",w:{happy:.45,relaxed:.5}},{label:"\u3077\u3093\u3077\u3093",icon:"\u{1F624}",w:{angry:.8,ou:.6}},{label:"\u3057\u3087\u3093\u307C\u308A",icon:"\u{1F97A}",w:{sad:.7,surprised:.2}},{label:"\u308F\u30FC\u3044",icon:"\u{1F606}",w:{happy:1,aa:.8}}],Su=[["aa","\u3042"],["ih","\u3044"],["ou","\u3046"],["ee","\u3048"],["oh","\u304A"]],Jp=[["head","\u982D"],["neck","\u9996"],["chest","\u80F8"],["spine","\u304A\u8179"],["hips","\u8170"],["rightUpperArm","\u53F3\u8155"],["rightLowerArm","\u53F3\u3072\u3058"],["rightHand","\u53F3\u624B\u9996"],["leftUpperArm","\u5DE6\u8155"],["leftLowerArm","\u5DE6\u3072\u3058"],["leftHand","\u5DE6\u624B\u9996"],["rightUpperLeg","\u53F3\u3082\u3082"],["rightLowerLeg","\u53F3\u3072\u3056"],["rightFoot","\u53F3\u8DB3\u9996"],["leftUpperLeg","\u5DE6\u3082\u3082"],["leftLowerLeg","\u5DE6\u3072\u3056"],["leftFoot","\u5DE6\u8DB3\u9996"]],Qp={chant:{id:"jk_chant",label:"\u3058\u3083\u3093\u3051\u3093",fn(n,e){we(n,e);let t=Math.max(0,Math.sin(e*Math.PI*2.4));n.set("rightUpperArm",-.5-t*.35,.6,1),n.set("rightLowerArm",0,1.6+t*.2,0),n.hand("right","fist"),n.set("head",.05,0,Math.sin(e*Math.PI*1.2)*.06),n.face("happy",.5)}},reveal:{id:"jk_reveal",label:"\u307D\u3093",fn(n,e){we(n,e);let t=Dt(Math.min(1,e/.15));n.set("rightUpperArm",-.35*t,1.25*t,1.25-1*t),n.set("rightLowerArm",0,.35*(1-t)+.1,0),n.set("rightHand",0,0,0),n.set("spine",.05*t,.15*t,0),n.hand("right",n.jkHand||"fist"),n.face("happy",.4)}},tickled:{id:"jk_tickled",label:"\u304F\u3059\u3050\u3089\u308C",fn(n,e){we(n,e);let t=n.tk||{level:1,stage:2,variant:"laughUp",exposed:!1},i=t.level,s=t.stage,r=t.variant,o=[.22,.45,.75,1][s]*i,a=[2.8,3.2,4.2,5.2][s],l=Math.sin(e*a),c=Math.sin(e*a*.63+1),h=Math.sin(e*14)*.01*(s+1);if(t.exposed){let f=s>=3?.15+Math.abs(c)*.2:s*.04*i,p=Math.sin(e*1.6)*.02;n.set("leftUpperArm",h*2,0,1.25+p-f),n.set("rightUpperArm",-h*2,0,-1.25-p+f),n.set("leftLowerArm",0,-.2,c*.06*o),n.set("rightLowerArm",0,.2,-c*.06*o),n.hand("both",s>=3?"fist":"relax")}else{let f=Math.min(1,.35+s*.22)*Math.max(.35,i);n.set("leftUpperArm",-.4*f,-.6*f,-1.25+.15*f+c*.12*o),n.set("rightUpperArm",-.4*f,.6*f,1.25-.15*f-c*.12*o),n.set("leftLowerArm",0,-1.9*f,0),n.set("rightLowerArm",0,1.9*f,0),n.hand("both","fist")}n.set("spine",.12*i+(s>=1?.12:0)+l*.05*o,l*.3*o+h,c*.14*o),n.set("chest",.06*i,l*.12*o,0),n.set("hips",0,-l*.14*o,c*.07*o);let d=(s>=2?.45:.15)*i;n.set("leftUpperLeg",-d-Math.max(0,l)*.3*o,0,.04),n.set("rightUpperLeg",-d-Math.max(0,-l)*.3*o,0,-.04),n.set("leftLowerLeg",d*1.7+Math.max(0,l)*.5*o,0,0),n.set("rightLowerLeg",d*1.7+Math.max(0,-l)*.5*o,0,0),n.move(0,-d*.13*n.h+Math.abs(c)*.02*o*n.h,0);let u=Math.abs(Math.sin(e*(s>=2?6:4)));switch(r){case"hold":n.set("neck",.1,0,h*4),n.set("head",.12,Math.sin(e*1.5)*.05,h*5),n.face("blink",.6),n.face("sad",.35),n.face("ih",.35);break;case"giggle":n.set("neck",.15,0,0),n.set("head",.18+u*.04,0,Math.sin(e*1.8)*.08),n.add("spine",u*.04,0,0),n.face("happy",.8),n.face("blink",.95),n.face("ih",.3+u*.3);break;case"laughUp":n.set("neck",-.2,0,0),n.set("head",-.4-u*.06,l*.1,c*.08),n.add("spine",-.15,0,0),n.face("happy",1),n.face("blink",1),n.face("aa",.5+u*.5);break;case"troubled":n.set("neck",.05,0,.12),n.set("head",.1,-l*.15,.22+c*.06),n.face("sad",.7),n.face("blink",1),n.face("happy",.35),n.face("aa",.3+u*.35);break;case"protest":n.set("head",.05,Math.sin(e*3.2)*.25,0),n.face("angry",.45),n.face("happy",.35),n.face("ou",.6),n.face("blink",.3);break;case"wince":n.set("head",.05,.12,-.2),n.face("blinkLeft",1),n.face("happy",.75),n.face("ee",.4+u*.3);break;case"hysteric":n.set("neck",Math.sin(e*2.4)*.25,0,0),n.set("head",Math.sin(e*2.4)*.35,l*.15,c*.15),n.face("happy",1),n.face("blink",1),n.face("sad",.3),n.face("aa",.7+u*.3);break;case"doubleOver":{let f=Math.sin(e*2.6);n.set("chest",.9,f*.15,0),n.add("spine",.15,0,0),n.set("neck",-.25,f*.2,.1),n.set("head",-.2,f*.35,.2+f*.08),n.face("happy",.35),n.face("ee",.55+u*.2),n.face("blink",.25);break}case"lookAway":{let f=Math.sin(e*1.9);n.set("neck",0,f*.35,0),n.set("head",.02,f*.6,-f*.08),n.face("surprised",.15),n.face("happy",.25),n.face("aa",.25+u*.15),n.face("blink",.15);break}case"eyesShutEe":{let f=Math.sin(e*2.8);n.set("neck",.08,f*.25,0),n.set("head",.1,f*.4,.12+f*.06),n.face("blink",1),n.face("ee",.85),n.face("sad",.2);break}case"pant":{let f=Math.sin(e*2.4);n.set("spine",.3+f*.04,0,0),n.set("chest",f*.05,0,0),n.set("neck",.15,0,0),n.set("head",.15-f*.05,0,.1),n.set("leftShoulder",0,0,f*.05),n.set("rightShoulder",0,0,-f*.05),n.face("happy",.45),n.face("blink",.55),n.face("sad",.2),n.face("aa",.35+(f+1)*.15);break}default:n.face("happy",.7),n.face("blink",.7),n.face("aa",u*.6)}}},nervous:{id:"jk_nervous",label:"\u30C9\u30AD\u30C9\u30AD",fn(n,e){we(n,e);let t=Math.sin(e*20)*.02;n.set("leftUpperArm",-.5,-.7,-1.1),n.set("rightUpperArm",-.5,.7,1.1),n.set("leftLowerArm",0,-1.8,0),n.set("rightLowerArm",0,1.8,0),n.set("spine",-.08,0,t),n.set("head",.05,0,t*3),n.hand("both","fist"),n.face("surprised",.6),n.face("sad",.3)}},tickler:{id:"jk_tickler",label:"\u3053\u3061\u3087\u3053\u3061\u3087",fn(n,e){we(n,e);let t=n.tkr||{variant:"grin",level:.5},i=t.level,s=Math.sin(e*5),r=1.1+.15*i;n.set("leftUpperArm",-.25+s*.08,-r,-.3),n.set("rightUpperArm",-.25-s*.08,r,.3),n.set("leftLowerArm",0,-.6-s*.2,0),n.set("rightLowerArm",0,.6+s*.2,0),n.set("leftHand",0,0,Math.sin(e*7)*.25),n.set("rightHand",0,0,-Math.sin(e*7+1)*.25),n.set("spine",.18+.12*i,Math.sin(e*1.3)*.12,0),n.hand("both",Math.floor(e*5)%2?"open":"relax");let o=Math.abs(Math.sin(e*3));switch(t.variant){case"tease":n.set("head",-.05,.1,.18),n.face("happy",.55),n.face("blinkLeft",1),n.face("ih",.3);break;case"mischief":n.set("head",.05,-.12,-.15+Math.sin(e*1.2)*.05),n.face("relaxed",.85),n.face("blink",.35),n.face("ou",.25);break;case"laugh":n.set("head",-.2-o*.05,0,Math.sin(e*1.5)*.1),n.face("happy",1),n.face("blink",1),n.face("aa",.4+o*.4);break;case"sneak":{let a=e%3<1.2;n.set("head",0,a?.45:0,0),n.face(a?"relaxed":"happy",a?.6:1),n.face(a?"ou":"aa",a?.4:.7),a||n.add("spine",.1,0,0);break}case"proud":n.set("head",-.15,0,.1),n.set("spine",.1,0,0),n.face("happy",.8),n.face("relaxed",.4),n.face("ee",.3);break;default:n.set("head",-.15,0,Math.sin(e*1.6)*.1),n.face("happy",1),n.face("aa",.4+.3*o)}}},giveup:{id:"jk_giveup",label:"\u30AE\u30D6\u30A2\u30C3\u30D7",fn(n,e){we(n,e);let t=Dt(Math.min(1,e/.6));n.move(0,-.38*t*n.h,0),n.set("leftUpperLeg",-1.5*t,0,-.12*t),n.set("rightUpperLeg",-1.5*t,0,.12*t),n.set("leftLowerLeg",2.3*t,0,0),n.set("rightLowerLeg",2.3*t,0,0),n.set("leftFoot",-.75*t,0,0),n.set("rightFoot",-.75*t,0,0),n.set("spine",.4*t,0,Math.sin(e*6)*.05),n.set("head",.2*t,0,.15*t),n.set("leftUpperArm",-.8*t,-.3,-1.1),n.set("rightUpperArm",-.8*t,.3,1.1),n.hand("both","relax"),n.face("happy",.7),n.face("blink",.8),n.face("aa",.3+.3*Math.abs(Math.sin(e*5)))}}};var ai=Uint8Array,na=Uint16Array,OR=Int32Array,lx=new ai([0,0,0,0,0,0,0,0,1,1,1,1,2,2,2,2,3,3,3,3,4,4,4,4,5,5,5,5,0,0,0,0]),cx=new ai([0,0,0,0,1,1,2,2,3,3,4,4,5,5,6,6,7,7,8,8,9,9,10,10,11,11,12,12,13,13,0,0]),FR=new ai([16,17,18,0,8,7,9,6,10,5,11,4,12,3,13,2,14,1,15]),hx=function(n,e){for(var t=new na(31),i=0;i<31;++i)t[i]=e+=1<<n[i-1];for(var s=new OR(t[30]),i=1;i<30;++i)for(var r=t[i];r<t[i+1];++r)s[r]=r-t[i]<<5|i;return{b:t,r:s}},ux=hx(lx,2),dx=ux.b,BR=ux.r;dx[28]=258,BR[258]=28;var fx=hx(cx,0),kR=fx.b,SP=fx.r,im=new na(32768);for(vt=0;vt<32768;++vt)ks=(vt&43690)>>1|(vt&21845)<<1,ks=(ks&52428)>>2|(ks&13107)<<2,ks=(ks&61680)>>4|(ks&3855)<<4,im[vt]=((ks&65280)>>8|(ks&255)<<8)>>1;var ks,vt,Dl=(function(n,e,t){for(var i=n.length,s=0,r=new na(e);s<i;++s)n[s]&&++r[n[s]-1];var o=new na(e);for(s=1;s<e;++s)o[s]=o[s-1]+r[s-1]<<1;var a;if(t){a=new na(1<<e);var l=15-e;for(s=0;s<i;++s)if(n[s])for(var c=s<<4|n[s],h=e-n[s],d=o[n[s]-1]++<<h,u=d|(1<<h)-1;d<=u;++d)a[im[d]>>l]=c}else for(a=new na(i),s=0;s<i;++s)n[s]&&(a[s]=im[o[n[s]-1]++]>>15-n[s]);return a}),Ol=new ai(288);for(vt=0;vt<144;++vt)Ol[vt]=8;var vt;for(vt=144;vt<256;++vt)Ol[vt]=9;var vt;for(vt=256;vt<280;++vt)Ol[vt]=7;var vt;for(vt=280;vt<288;++vt)Ol[vt]=8;var vt,px=new ai(32);for(vt=0;vt<32;++vt)px[vt]=5;var vt;var HR=Dl(Ol,9,1);var VR=Dl(px,5,1),em=function(n){for(var e=n[0],t=1;t<n.length;++t)n[t]>e&&(e=n[t]);return e},Bi=function(n,e,t){var i=e/8|0;return(n[i]|n[i+1]<<8)>>(e&7)&t},tm=function(n,e){var t=e/8|0;return(n[t]|n[t+1]<<8|n[t+2]<<16)>>(e&7)},zR=function(n){return(n+7)/8|0},rm=function(n,e,t){return(e==null||e<0)&&(e=0),(t==null||t>n.length)&&(t=n.length),new ai(n.subarray(e,t))};var GR=["unexpected EOF","invalid block type","invalid length/literal","invalid distance","stream finished","no stream handler",,"no callback","invalid UTF-8 data","extra field too long","date not in range 1980-2099","filename too long","stream finishing","invalid zip data"],Si=function(n,e,t){var i=new Error(e||GR[n]);if(i.code=n,Error.captureStackTrace&&Error.captureStackTrace(i,Si),!t)throw i;return i},WR=function(n,e,t,i){var s=n.length,r=i?i.length:0;if(!s||e.f&&!e.l)return t||new ai(0);var o=!t,a=o||e.i!=2,l=e.i;o&&(t=new ai(s*3));var c=function(He){var ct=t.length;if(He>ct){var ht=new ai(Math.max(ct*2,He));ht.set(t),t=ht}},h=e.f||0,d=e.p||0,u=e.b||0,f=e.l,p=e.d,_=e.m,m=e.n,g=s*8;do{if(!f){h=Bi(n,d,1);var x=Bi(n,d+1,3);if(d+=3,x)if(x==1)f=HR,p=VR,_=9,m=5;else if(x==2){var T=Bi(n,d,31)+257,v=Bi(n,d+10,15)+4,E=T+Bi(n,d+5,31)+1;d+=14;for(var N=new ai(E),L=new ai(19),C=0;C<v;++C)L[FR[C]]=Bi(n,d+C*3,7);d+=v*3;for(var F=em(L),W=(1<<F)-1,P=Dl(L,F,1),C=0;C<E;){var X=P[Bi(n,d,W)];d+=X&15;var b=X>>4;if(b<16)N[C++]=b;else{var Y=0,z=0;for(b==16?(z=3+Bi(n,d,3),d+=2,Y=N[C-1]):b==17?(z=3+Bi(n,d,7),d+=3):b==18&&(z=11+Bi(n,d,127),d+=7);z--;)N[C++]=Y}}var se=N.subarray(0,T),G=N.subarray(T);_=em(se),m=em(G),f=Dl(se,_,1),p=Dl(G,m,1)}else Si(1);else{var b=zR(d)+4,M=n[b-4]|n[b-3]<<8,A=b+M;if(A>s){l&&Si(0);break}a&&c(u+M),t.set(n.subarray(b,A),u),e.b=u+=M,e.p=d=A*8,e.f=h;continue}if(d>g){l&&Si(0);break}}a&&c(u+131072);for(var K=(1<<_)-1,ne=(1<<m)-1,be=d;;be=d){var Y=f[tm(n,d)&K],Ve=Y>>4;if(d+=Y&15,d>g){l&&Si(0);break}if(Y||Si(2),Ve<256)t[u++]=Ve;else if(Ve==256){be=d,f=null;break}else{var J=Ve-254;if(Ve>264){var C=Ve-257,fe=lx[C];J=Bi(n,d,(1<<fe)-1)+dx[C],d+=fe}var Se=p[tm(n,d)&ne],De=Se>>4;Se||Si(3),d+=Se&15;var G=kR[De];if(De>3){var fe=cx[De];G+=tm(n,d)&(1<<fe)-1,d+=fe}if(d>g){l&&Si(0);break}a&&c(u+131072);var ve=u+J;if(u<G){var Ge=r-G,Pt=Math.min(G,ve);for(Ge+u<0&&Si(3);u<Pt;++u)t[u]=i[Ge+u]}for(;u<ve;++u)t[u]=t[u-G]}}e.l=f,e.p=be,e.b=u,e.f=h,f&&(h=1,e.m=_,e.d=p,e.n=m)}while(!h);return u!=t.length&&o?rm(t,0,u):t.subarray(0,u)};var XR=new ai(0);var us=function(n,e){return n[e]|n[e+1]<<8},ki=function(n,e){return(n[e]|n[e+1]<<8|n[e+2]<<16|n[e+3]<<24)>>>0},nm=function(n,e){return ki(n,e)+ki(n,e+4)*4294967296};function qR(n,e){return WR(n,{i:2},e&&e.out,e&&e.dictionary)}var sm=typeof TextDecoder<"u"&&new TextDecoder,YR=0;try{sm.decode(XR,{stream:!0}),YR=1}catch{}var jR=function(n){for(var e="",t=0;;){var i=n[t++],s=(i>127)+(i>223)+(i>239);if(t+s>n.length)return{s:e,r:rm(n,t-1)};s?s==3?(i=((i&15)<<18|(n[t++]&63)<<12|(n[t++]&63)<<6|n[t++]&63)-65536,e+=String.fromCharCode(55296|i>>10,56320|i&1023)):s&1?e+=String.fromCharCode((i&31)<<6|n[t++]&63):e+=String.fromCharCode((i&15)<<12|(n[t++]&63)<<6|n[t++]&63):e+=String.fromCharCode(i)}};function $R(n,e){if(e){for(var t="",i=0;i<n.length;i+=16384)t+=String.fromCharCode.apply(null,n.subarray(i,i+16384));return t}else{if(sm)return sm.decode(n);var s=jR(n),r=s.s,t=s.r;return t.length&&Si(8),r}}var ZR=function(n,e){return e+30+us(n,e+26)+us(n,e+28)},KR=function(n,e,t){var i=us(n,e+28),s=$R(n.subarray(e+46,e+46+i),!(us(n,e+8)&2048)),r=e+46+i,o=ki(n,e+20),a=t&&o==4294967295?JR(n,r):[o,ki(n,e+24),ki(n,e+42)],l=a[0],c=a[1],h=a[2];return[us(n,e+10),l,c,s,r+us(n,e+30)+us(n,e+32),h]},JR=function(n,e){for(;us(n,e)!=1;e+=4+us(n,e+2));return[nm(n,e+12),nm(n,e+4),nm(n,e+20)]};function om(n,e){for(var t={},i=n.length-22;ki(n,i)!=101010256;--i)(!i||n.length-i>65558)&&Si(13);var s=us(n,i+8);if(!s)return{};var r=ki(n,i+16),o=r==4294967295||s==65535;if(o){var a=ki(n,i-12);o=ki(n,a)==101075792,o&&(s=ki(n,a+32),r=ki(n,a+48))}for(var l=e&&e.filter,c=0;c<s;++c){var h=KR(n,r,o),d=h[0],u=h[1],f=h[2],p=h[3],_=h[4],m=h[5],g=ZR(n,m);r=_,(!l||l({name:p,size:u,originalSize:f,compression:d}))&&(d?d==8?t[p]=qR(n.subarray(g,g+u),{out:new ai(f)}):Si(14,"unknown compression type "+d):t[p]=rm(n,g,g+u))}return t}var mx=n=>n.length>4&&n[0]===80&&n[1]===75&&(n[2]===3||n[2]===5),QR=n=>n.length>4&&n[0]===103&&n[1]===108&&n[2]===84&&n[3]===70;function eL(n){try{let e=new URL(n,location.href).pathname.split("/").pop();return decodeURIComponent(e||"")}catch{return""}}function tL(n){if(!/[\u0080-ÿ]/.test(n))return n;let e=Uint8Array.from(n,t=>t.charCodeAt(0)&255);for(let t of["utf-8","shift_jis"])try{return new TextDecoder(t,{fatal:!0}).decode(e)}catch{}return n}var nL=n=>n.split("/").pop();async function gx(n,e,t,i){i("\u30D5\u30A1\u30A4\u30EB\u3092\u8AAD\u307F\u8FBC\u307F\u4E2D\u2026");let s=await fetch(n);if(!s.ok)throw new Error(`\u30D5\u30A1\u30A4\u30EB\u3092\u958B\u3051\u307E\u305B\u3093\u3067\u3057\u305F (${s.status})`);let r=await s.arrayBuffer(),o=new Uint8Array(r);if(e=e||eL(n),!mx(o)){if(!QR(o))throw new Error("VRM / VRMA / ZIP \u30D5\u30A1\u30A4\u30EB\u3067\u306F\u306A\u3044\u3088\u3046\u3067\u3059");return{kind:/\.vrma$/i.test(e)?"vrma":t,files:[{name:e,data:r}]}}i("ZIP\u3092\u5C55\u958B\u4E2D\u2026");let a=t==="vrma"?/\.vrma$/i:/\.vrm$/i,l=t==="vrma"?/\.vrm$/i:/\.vrma$/i,c=om(o,{filter:u=>!/(^|\/)(__MACOSX|\.)/.test(u.name)&&(a.test(u.name)||l.test(u.name)||/\.zip$/i.test(u.name))});for(let[u,f]of Object.entries(c))if(/\.zip$/i.test(u)&&mx(f)){delete c[u];try{let p=om(f,{filter:_=>a.test(_.name)||l.test(_.name)});for(let[_,m]of Object.entries(p))c[`${u}/${_}`]=m}catch{}}let h=Object.entries(c).filter(([u])=>a.test(u)),d=t;if(h.length||(h=Object.entries(c).filter(([u])=>l.test(u)),d=t==="vrma"?"vrm":"vrma"),!h.length)throw new Error("ZIP\u306E\u4E2D\u306B .vrm / .vrma \u30D5\u30A1\u30A4\u30EB\u304C\u898B\u3064\u304B\u308A\u307E\u305B\u3093\u3067\u3057\u305F");return h.sort((u,f)=>u[0].localeCompare(f[0])),{kind:d,files:h.map(([u,f])=>({name:tL(nL(u)),data:f.buffer.slice(f.byteOffset,f.byteOffset+f.byteLength)}))}}var ia=Math.PI*2,iL=n=>Math.min(1,Math.max(0,n)),li=(n,e,t)=>iL((n-e)/(t-e));function am(n,e){n.set("leftUpperLeg",-2*e,0,.1*e),n.set("rightUpperLeg",-2*e,0,-.1*e),n.set("leftLowerLeg",2.4*e,0,0),n.set("rightLowerLeg",2.4*e,0,0),n.set("spine",.5*e,0,0),n.set("chest",.3*e,0,0),n.set("neck",.3*e,0,0),n.set("head",.3*e,0,0),n.set("leftUpperArm",-1.2*e,0,-1.25+.4*e),n.set("rightUpperArm",-1.2*e,0,1.25-.4*e),n.set("leftLowerArm",0,-1.6*e,0),n.set("rightLowerArm",0,1.6*e,0)}function sa(n,e){n.set("leftUpperLeg",-.8*e,0,0),n.set("rightUpperLeg",-.8*e,0,0),n.set("leftLowerLeg",1.4*e,0,0),n.set("rightLowerLeg",1.4*e,0,0),n.set("leftFoot",-.5*e,0,0),n.set("rightFoot",-.5*e,0,0),n.add("spine",.3*e,0,0),n.move(0,-.22*n.h*e,0)}function Fl(n,e,t=.2,i=.7){if(e<t)return sa(n,Dt(e/t)),{air:-1,up:0};if(e<i){let s=(e-t)/(i-t);return{air:s,up:Math.sin(s*Math.PI)}}return sa(n,1-Dt((e-i)/(1-i))),{air:-1,up:0}}function _x(n,e){n.set("rightUpperArm",-.05-e*.15,1.45,.05),n.set("rightLowerArm",0,0,0),n.set("rightHand",0,0,-e*.25)}function sL(n,e){n.set("leftUpperArm",-.05-e*.15,-1.45,-.05),n.set("leftLowerArm",0,0,0),n.set("leftHand",0,0,e*.25)}var lm=(n,e,t=0)=>Math.max(0,1-(n+t)%e/e*6),dn={ready:{rightUpperArm:[.1,.9,1],rightLowerArm:[0,.9,0],rightHand:[0,0,-.6],leftUpperArm:[0,0,-1.2],leftLowerArm:[0,-.3,0],spine:[0,.15,0],head:[0,-.15,0]},raise:{rightUpperArm:[-.4,.4,-1.1],rightLowerArm:[0,0,-1.2],rightHand:[0,0,-.4],leftUpperArm:[0,-.4,-.9],leftLowerArm:[0,-.8,0],spine:[-.1,.35,.05],head:[0,-.3,0]},cut:{rightUpperArm:[.2,1.2,1.15],rightLowerArm:[0,.3,0],rightHand:[0,0,.5],leftUpperArm:[.3,0,-1.3],leftLowerArm:[0,-.3,0],spine:[.25,-.35,-.05],head:[0,.3,0]}},Bl=[{id:"gun",label:"\u9283\u6483",icon:"\u{1F52B}",props:[["rightHand","gun"]],fn(n,e){we(n,e);let t=lm(e,.45);_x(n,t),n.set("leftUpperArm",0,-.9,-.55),n.set("leftLowerArm",0,-1.2,0),n.set("spine",0,.25,0),n.set("head",-.05,-.25,0),n.set("leftUpperLeg",-.15,0,.12),n.set("rightUpperLeg",.15,0,-.08),n.hand("right","fist"),t>.75&&(n.fx.flash=["rightHand"]),n.face("angry",.5)}},{id:"gun2",label:"\u4E8C\u4E01\u62F3\u9283",icon:"\u{1F52B}",props:[["rightHand","gun"],["leftHand","gun"]],fn(n,e){we(n,e);let t=lm(e,.3),i=lm(e,.3,.15);_x(n,t),sL(n,i),n.add("rightUpperArm",0,-.15,0),n.add("leftUpperArm",0,.15,0),n.set("leftUpperLeg",-.2,0,.15),n.set("rightUpperLeg",0,0,-.15),n.set("leftLowerLeg",.3,0,0),n.set("rightLowerLeg",.2,0,0),n.move(0,-.03*n.h,0),n.set("head",-.05,Math.sin(e*2)*.1,0),n.hand("both","fist");let s=[];t>.75&&s.push("rightHand"),i>.75&&s.push("leftHand"),s.length&&(n.fx.flash=s),n.face("angry",.4),n.face("happy",.3)}},{id:"slash",label:"\u65AC\u6483",icon:"\u2694\uFE0F",props:[["rightHand","sword"]],fn(n,e){we(n,e),kt(n,e/1.6%1,[[0,dn.ready],[.3,dn.raise],[.45,dn.raise],[.55,dn.cut],[.75,dn.cut],[1,dn.ready]]),n.set("leftUpperLeg",-.3,0,.1),n.set("rightUpperLeg",.2,0,-.1),n.set("leftLowerLeg",.3,0,0),n.hand("right","fist"),n.face("angry",.7)}},{id:"spinslash",label:"\u56DE\u8EE2\u65AC\u308A",icon:"\u{1F300}",props:[["rightHand","sword"]],fn(n,e){we(n,e);let t=e/2%1,i=li(t,.25,.6),s=Dt(i)*ia;kt(n,t,[[0,dn.ready],[.2,{...dn.ready,rightUpperArm:[0,.6,.2],rightLowerArm:[0,.2,0],rightHand:[0,0,-.2]}],[.6,{...dn.ready,rightUpperArm:[0,.6,.2],rightLowerArm:[0,.2,0],rightHand:[0,0,-.2]}],[.8,dn.ready],[1,dn.ready]]),n.set("hips",0,-s,0);let r=Math.sin(i*Math.PI);sa(n,.35*r),n.hand("right","fist"),n.face("angry",.8)}},{id:"roll",label:"\u524D\u8EE2\u30FB\u5F8C\u8EE2",icon:"\u{1F504}",fn(n,e){we(n,e);let t=e/5%1,i=t>=.5,s=t%.5*2,r=.6*n.h,o=li(s,0,.2)-li(s,.75,.95),a=Dt(li(s,.2,.75));s<.2||s>.75?sa(n,Dt(o)):am(n,1),s>=.15&&s<=.8&&am(n,Math.min(1,Math.sin(li(s,.15,.8)*Math.PI)*1.6));let l=-.55*n.h*Math.sin(li(s,.15,.8)*Math.PI),c=i?r*(1-a):r*a;n.move(0,l,c),n.set("hips",(i?-1:1)*a*ia,0,0),n.face("surprised",.3)}},{id:"cartwheel",label:"\u5074\u8EE2",icon:"\u{1F938}",fn(n,e){we(n,e);let t=e/4%1,i=t>=.5,s=t%.5*2,r=Dt(li(s,.15,.8)),o=Math.sin(li(s,.1,.85)*Math.PI),a=1*n.h,l=i?-1:1;n.set("leftUpperArm",0,0,-1.25+2.7*o),n.set("rightUpperArm",0,0,1.25-2.7*o),n.set("leftLowerArm",0,0,0),n.set("rightLowerArm",0,0,0),n.set("leftUpperLeg",0,0,.6*o),n.set("rightUpperLeg",0,0,-.6*o),n.hand("both","open");let c=i?a*(1-r):a*r;n.move(c,.05*n.h*o,0),n.set("hips",0,0,-l*r*ia),s<.15?sa(n,.4*Math.sin(li(s,0,.15)*Math.PI)):s>.8&&sa(n,.4*Math.sin(li(s,.8,1)*Math.PI)),n.face("happy",.6)}},{id:"backflip",label:"\u30D0\u30AF\u5B99",icon:"\u{1F93E}",fn(n,e){we(n,e);let t=e/2.2%1,i=Fl(n,t,.25,.72);if(i.air>=0){let s=i.air;n.set("leftUpperArm",0,0,-1.25+2.6*Math.min(1,s*4)),n.set("rightUpperArm",0,0,1.25-2.6*Math.min(1,s*4)),am(n,Math.sin(s*Math.PI)),n.set("hips",-Dt(s)*ia,0,0),n.move(0,i.up*.7*n.h,-.15*n.h*s)}n.face("happy",.5)}},{id:"spinjump",label:"\u30B9\u30D4\u30F3\u30B8\u30E3\u30F3\u30D7",icon:"\u{1F4AB}",fn(n,e){we(n,e);let t=e/2%1,i=Fl(n,t,.25,.7);if(i.air>=0){let s=i.air;n.set("hips",0,Dt(s)*ia*2,0),n.move(0,i.up*.7*n.h,0),n.set("leftUpperArm",-.5,-.9,-1.1),n.set("rightUpperArm",-.5,.9,1.1),n.set("leftLowerArm",0,-1.8,0),n.set("rightLowerArm",0,1.8,0),n.set("leftUpperLeg",0,0,-.05),n.set("rightUpperLeg",0,0,.05),n.set("leftFoot",.5,0,0),n.set("rightFoot",.5,0,0)}n.face("happy",.8)}},{id:"flykick",label:"\u98DB\u3073\u8E74\u308A",icon:"\u{1F9B6}",fn(n,e){we(n,e);let t=e/2.4%1,i=Fl(n,t,.22,.62),s=Math.min(li(t,.22,.62),1-li(t,.7,1));if(i.air>=0){let r=Math.min(1,Math.sin(i.air*Math.PI)*1.8);n.set("rightUpperLeg",-1.5*r,0,0),n.set("rightLowerLeg",.1,0,0),n.set("rightFoot",.5*r,0,0),n.set("leftUpperLeg",-1.3*r,0,0),n.set("leftLowerLeg",2.1*r,0,0),n.set("spine",-.35*r,0,0),n.set("head",.3*r,0,0),n.set("leftUpperArm",-.3,0,-.5),n.set("rightUpperArm",.6,0,.6),n.move(0,i.up*.6*n.h,0),n.hand("both","fist")}n.move(0,0,s*.7*n.h),n.face("angry",.8),n.face("aa",i.air>=0?.7:0)}},{id:"spinkick",label:"\u65CB\u98A8\u811A",icon:"\u{1F32A}\uFE0F",fn(n,e){we(n,e);let t=e/2.2%1,i=Fl(n,t,.22,.68);if(i.air>=0){let s=i.air,r=Math.min(1,Math.sin(s*Math.PI)*2);n.set("hips",0,-Dt(s)*ia,.25*r),n.set("rightUpperLeg",-.2*r,0,-1.5*r),n.set("rightLowerLeg",.05,0,0),n.set("leftUpperLeg",-1*r,0,0),n.set("leftLowerLeg",1.8*r,0,0),n.set("leftUpperArm",0,0,-.3),n.set("rightUpperArm",0,0,.6),n.set("spine",0,0,-.2*r),n.move(0,i.up*.6*n.h,0),n.hand("both","fist")}n.face("angry",.8)}},{id:"jumpslash",label:"\u30B8\u30E3\u30F3\u30D7\u65AC\u308A",icon:"\u{1F5E1}\uFE0F",props:[["rightHand","sword"]],fn(n,e){we(n,e);let t=e/2.2%1;kt(n,t,[[0,dn.ready],[.2,dn.ready],[.4,dn.raise],[.55,dn.raise],[.65,dn.cut],[.85,dn.cut],[1,dn.ready]]);let i=Fl(n,t,.2,.62);i.air>=0?(n.move(0,i.up*.8*n.h,.3*n.h*i.air),n.set("leftUpperLeg",-.9*i.up,0,0),n.set("leftLowerLeg",1.6*i.up,0,0),n.set("rightUpperLeg",-.3*i.up,0,0),n.set("rightLowerLeg",1.2*i.up,0,0)):t>=.62&&n.move(0,0,.3*n.h*(1-li(t,.75,1))),n.hand("right","fist"),n.face("angry",.9)}}],ze={...Qe.stance,leftUpperArm:[0,-1,-.7],leftLowerArm:[0,-1.5,0],rightUpperArm:[0,1,.8],rightLowerArm:[0,1.7,0]},fn=(n,e)=>Math.min(1,n/e),Gn={fight:{id:"b_fight",label:"\u30D5\u30A1\u30A4\u30C6\u30A3\u30F3\u30B0\u30DD\u30FC\u30BA",icon:"\u{1F94A}",fn(n,e){we(n,e),kt(n,0,[[0,ze],[1,ze]]),n.move(0,-Math.abs(Math.sin(e*4))*.02*n.h,0),n.hand("both","fist"),n.face("angry",.4)}},punch:{id:"b_punch",label:"\u30D1\u30F3\u30C1",icon:"\u{1F44A}",dur:.6,impact:.22,dmg:8,fn(n,e){we(n,e),kt(n,fn(e,.6),[[0,ze],[.3,Qe.punchR],[.6,Qe.punchR],[1,ze]]),n.move(0,0,Math.sin(fn(e,.6)*Math.PI)*.12*n.h),n.hand("both","fist"),n.face("angry",.9)}},kick:{id:"b_kick",label:"\u30AD\u30C3\u30AF",icon:"\u{1F9B5}",dur:.9,impact:.4,dmg:13,fn(n,e){we(n,e),kt(n,fn(e,.9),[[0,ze],[.3,Qe.kickChamber],[.45,Qe.kick],[.7,Qe.kick],[1,ze]]),n.hand("both","fist"),n.face("angry",.9),n.face("aa",.5)}},special:{id:"b_special",label:"\u5FC5\u6BBA",icon:"\u{1F32A}\uFE0F",dur:1.3,impact:.8,dmg:24,fn(n,e){we(n,e);let t=fn(e,1.3);kt(n,0,[[0,ze],[1,ze]]);let i=t>.2&&t<.85?(t-.2)/.65:-1;if(i>=0){let s=Math.min(1,Math.sin(i*Math.PI)*2);n.set("hips",0,-Dt(i)*Math.PI*2,.25*s),n.set("rightUpperLeg",-.2*s,0,-1.5*s),n.set("rightLowerLeg",.05,0,0),n.set("leftUpperLeg",-1*s,0,0),n.set("leftLowerLeg",1.8*s,0,0),n.set("leftUpperArm",0,0,-.3),n.set("rightUpperArm",0,0,.6),n.move(0,Math.sin(i*Math.PI)*.45*n.h,Math.sin(i*Math.PI)*.15*n.h)}n.hand("both","fist"),n.face("angry",1),n.face("aa",i>=0?.8:0)}},ko:{id:"b_ko",label:"\u30C0\u30A6\u30F3",icon:"\u{1F635}",fn(n,e){we(n,0,0);let t=Dt(fn(e,.8));n.set("hips",-1.45*t,0,0),n.move(0,-(n.h-.13)*t,-.25*n.h*t),n.set("leftUpperArm",0,0,-1.25+.9*t),n.set("rightUpperArm",0,0,1.25-.9*t),n.set("leftUpperLeg",0,0,.15*t),n.set("rightUpperLeg",-.3*t,0,-.1*t),n.set("rightLowerLeg",.6*t,0,0),n.set("head",-.2*t,.4*t,0),n.hand("both","open"),n.face("blink",t),n.face("sad",.6*t)}}},vx={...ze,rightUpperArm:[0,1.5,.1],rightLowerArm:[0,0,0],spine:[0,.25,0],head:[0,-.2,0]},wu={...ze,leftUpperArm:[0,-1.5,-.1],leftLowerArm:[0,0,0],spine:[0,-.25,0],head:[0,.2,0]},um={...ze,rightUpperArm:[.5,.6,1.2],rightLowerArm:[0,1.9,0],spine:[.25,.2,0],leftUpperLeg:[-.8,0,.3],rightUpperLeg:[-.8,0,-.3],leftLowerLeg:[1.5,0,0],rightLowerLeg:[1.5,0,0],_hips:[0,-.2,0]},dm={...ze,rightUpperArm:[-1.1,1.5,0],rightLowerArm:[0,1,0],spine:[-.2,-.1,0],head:[-.2,0,0],leftUpperLeg:[-.1,0,.15],rightUpperLeg:[.1,0,-.15],leftLowerLeg:[.1,0,0],rightLowerLeg:[.1,0,0],leftFoot:[.3,0,0],rightFoot:[.3,0,0],_hips:[0,.03,0]},xx={...rL(),rightUpperArm:[-.55,1.15,.35],rightLowerArm:[0,2,0],leftUpperArm:[-.55,-1.15,-.35],leftLowerArm:[0,-2,0],spine:[.15,0,0],head:[.2,0,0]};function rL(){return{leftUpperLeg:[-.45,0,.25],rightUpperLeg:[-.45,0,-.25],leftLowerLeg:[.8,0,0],rightLowerLeg:[.8,0,0],leftFoot:[-.35,0,-.15],rightFoot:[-.35,0,.15],_hips:[0,-.12,0]}}Object.assign(Gn,{jabR:{id:"b_jabR",label:"\u30B8\u30E3\u30D6",icon:"\u{1F44A}",dur:.42,impact:.15,dmg:5,range:1.05,stun:.3,push:.08,gain:8,fn(n,e){we(n,e),kt(n,fn(e,.42),[[0,ze],[.3,vx],[.55,vx],[1,ze]]),n.hand("both","fist"),n.face("angry",.8)}},jabL:{id:"b_jabL",label:"\u30B8\u30E3\u30D6",icon:"\u{1F44A}",dur:.42,impact:.15,dmg:5,range:1.05,stun:.3,push:.08,gain:8,fn(n,e){we(n,e),kt(n,fn(e,.42),[[0,ze],[.3,wu],[.55,wu],[1,ze]]),n.hand("both","fist"),n.face("angry",.8)}},upper:{id:"b_upper",label:"\u30A2\u30C3\u30D1\u30FC",icon:"\u2B06\uFE0F",dur:.75,impact:.33,dmg:12,range:.95,stun:.6,push:.25,gain:14,launch:!0,fn(n,e){we(n,e),kt(n,fn(e,.75),[[0,ze],[.25,um],[.45,dm],[.7,dm],[1,ze]]),n.hand("both","fist"),n.face("angry",1),n.face("aa",fn(e,.75)>.35&&fn(e,.75)<.7?.7:0)}},dashkick:{id:"b_dashkick",label:"\u98DB\u3073\u8E74\u308A",icon:"\u{1F9B6}",dur:.85,impact:.42,dmg:14,range:1.45,stun:.5,push:.3,gain:14,advance:.7,fn(n,e){we(n,e);let t=fn(e,.85),i=t>.15&&t<.75?(t-.15)/.6:-1;if(kt(n,0,[[0,ze],[1,ze]]),i>=0){let s=Math.min(1,Math.sin(i*Math.PI)*1.8);n.set("rightUpperLeg",-1.5*s,0,0),n.set("rightLowerLeg",.1,0,0),n.set("rightFoot",.5*s,0,0),n.set("leftUpperLeg",-1.3*s,0,0),n.set("leftLowerLeg",2.1*s,0,0),n.set("spine",-.35*s,0,0),n.set("head",.3*s,0,0),n.move(0,Math.sin(i*Math.PI)*.35*n.h,0)}n.hand("both","fist"),n.face("angry",1),n.face("aa",i>=0?.7:0)}},guard:{id:"b_guard",label:"\u30AC\u30FC\u30C9",icon:"\u{1F6E1}\uFE0F",fn(n,e){we(n,e),kt(n,0,[[0,xx],[1,xx]]),n.hand("both","fist"),n.face("angry",.6),n.face("blink",.3)}},step:{id:"b_step",label:"\u30B9\u30C6\u30C3\u30D7",icon:"\u{1F463}",fn(n,e){we(n,e),kt(n,0,[[0,ze],[1,ze]]);let t=Math.sin(e*12);n.add("leftUpperLeg",-Math.max(0,t)*.35,0,0),n.add("rightUpperLeg",-Math.max(0,-t)*.35,0,0),n.add("leftLowerLeg",Math.max(0,t)*.5,0,0),n.add("rightLowerLeg",Math.max(0,-t)*.5,0,0),n.move(0,Math.abs(t)*.02*n.h,0),n.hand("both","fist"),n.face("angry",.4)}}});Object.assign(Gn.kick,{range:1.3,stun:.45,push:.18,gain:12});Object.assign(Gn.special,{dmg:26,range:1.4,stun:.9,push:.5,gain:0,launch:!0});Object.assign(Gn.punch,{range:1.1,stun:.35,push:.12,gain:10});var fm={...ze,rightUpperArm:[.1,1.35,.15],rightLowerArm:[0,.4,0],leftUpperArm:[.1,-1.35,-.15],leftLowerArm:[0,-.4,0],spine:[.15,0,0]},oL={...fm,spine:[.1,.7,0],chest:[0,.3,0],rightUpperArm:[.2,.6,.6],leftUpperArm:[.1,-1.6,-.3],head:[0,-.5,0]},aL={...fm,spine:[-.1,-.3,0],rightUpperArm:[-.5,1.5,0],leftUpperArm:[-.5,-1.5,0],rightLowerArm:[0,0,0],leftLowerArm:[0,0,0]};Object.assign(Gn,{throw:{id:"b_throw",label:"\u6295\u3052",icon:"\u{1F93C}",dur:.95,impact:.28,dmg:15,range:.8,stun:0,push:0,gain:14,isThrow:!0,fn(n,e){we(n,e),kt(n,fn(e,.95),[[0,ze],[.28,fm],[.55,oL],[.75,aL],[1,ze]]),n.hand("both","open"),n.face("angry",.9),n.face("aa",fn(e,.95)>.6&&fn(e,.95)<.85?.8:0)}},air:{id:"b_air",label:"\u7A7A\u4E2D",icon:"\u{1F300}",fn(n,e){we(n,0,0);let t=Math.sin(e*14);n.set("spine",-.4,0,0),n.set("chest",-.2,0,0),n.set("head",-.35,0,0),n.set("leftUpperLeg",-.7,0,.15),n.set("rightUpperLeg",-.4,0,-.15),n.set("leftLowerLeg",1.1,0,0),n.set("rightLowerLeg",.7,0,0),n.set("leftUpperArm",0,0,.6+t*.3),n.set("rightUpperArm",0,0,-.6-t*.3),n.hand("both","open"),n.face("surprised",1),n.face("blink",.5),n.face("aa",.6)}},down:{id:"b_down",label:"\u30C0\u30A6\u30F3",icon:"\u{1F635}",fn(n,e){we(n,0,0);let t=Dt(Math.min(1,e/.35)),i=Dt(Math.max(0,Math.min(1,(e-1)/.5))),s=t*(1-i);n.set("hips",-1.45*s,0,0),n.move(0,-(n.h-.13)*s,-.2*n.h*s),n.set("leftUpperArm",0,0,-1.25+.9*s),n.set("rightUpperArm",0,0,1.25-.9*s),n.set("leftUpperLeg",-.4*i,0,.15*s),n.set("rightUpperLeg",-.3*s-.4*i,0,-.1*s),n.set("rightLowerLeg",.6*s+.8*i*(1-i)*4,0,0),n.set("leftLowerLeg",.8*i*(1-i)*4,0,0),n.set("head",-.2*s,.3*s,0),n.hand("both","open"),n.face("blink",.8*s),n.face("sad",.5*s)}}});Object.assign(Gn.upper,{push:.06});var Jt={...ze,leftUpperLeg:[-1.25,0,.3],rightUpperLeg:[-1.25,0,-.3],leftLowerLeg:[2.1,0,0],rightLowerLeg:[2.1,0,0],leftFoot:[-.85,0,-.15],rightFoot:[-.85,0,.15],spine:[.3,0,0],head:[-.1,0,0],_hips:[0,-.38,0]},lL={...Jt,rightUpperArm:[-.55,1.15,.35],rightLowerArm:[0,2,0],leftUpperArm:[-.55,-1.15,-.35],leftLowerArm:[0,-2,0],head:[.2,0,0]},qt={...ze,leftUpperLeg:[-1.2,0,.1],rightUpperLeg:[-.9,0,-.1],leftLowerLeg:[1.9,0,0],rightLowerLeg:[1.7,0,0],leftFoot:[.3,0,0],rightFoot:[.3,0,0],spine:[.15,0,0]};function pm(n,e){let t={...e};return e._hips&&(t._hips=e._hips.map(i=>i*n.h)),t}var cm=(n,e)=>({...e,fn(t,i){we(t,i);let s=pm(t,n);kt(t,0,[[0,s],[1,s]]),t.hand("both","fist"),e.face&&e.face(t,i)}}),bu=(n,e,t=.9)=>(i,s)=>{we(i,s),kt(i,fn(s,n),e.map(([r,o])=>[r,pm(i,o)])),i.hand("both","fist"),i.face("angry",t)};Object.assign(Gn,{crouch:cm(Jt,{id:"b_crouch",label:"\u3057\u3083\u304C\u307F",face:n=>n.face("angry",.4)}),crouchGuard:cm(lL,{id:"b_cguard",label:"\u3057\u3083\u304C\u307F\u30AC\u30FC\u30C9",face:n=>n.face("angry",.6)}),jump:cm(qt,{id:"b_jump",label:"\u30B8\u30E3\u30F3\u30D7",face:n=>n.face("angry",.5)}),crouchPunch:{id:"b_cpunch",label:"\u3057\u3083\u304C\u307F\u30D1\u30F3\u30C1",dur:.4,impact:.14,dmg:4,range:.95,stun:.28,push:.06,gain:7,level:"mid",fn:bu(.4,[[0,Jt],[.3,{...Jt,rightUpperArm:[0,1.5,.1],rightLowerArm:[0,0,0],spine:[.2,.25,0]}],[.6,{...Jt,rightUpperArm:[0,1.5,.1],rightLowerArm:[0,0,0],spine:[.2,.25,0]}],[1,Jt]])},airPunch:{id:"b_apunch",label:"\u7A7A\u4E2D\u30C1\u30E7\u30C3\u30D7",dur:.45,impact:.16,dmg:7,range:1.05,stun:.4,push:.1,gain:9,level:"overhead",fn:bu(.45,[[0,qt],[.3,{...qt,rightUpperArm:[.35,1.4,0],rightLowerArm:[0,.1,0],spine:[.3,.2,0]}],[.7,{...qt,rightUpperArm:[.35,1.4,0],rightLowerArm:[0,.1,0],spine:[.3,.2,0]}],[1,qt]])},sweep:{id:"b_sweep",label:"\u8DB3\u6255\u3044",dur:.85,impact:.36,dmg:10,range:1.3,stun:0,push:.1,gain:12,level:"low",knockdown:!0,fn:bu(.85,[[0,Jt],[.25,{...Jt,rightUpperLeg:[-1,0,-.9],rightLowerLeg:[.6,0,0]}],[.42,{...Jt,rightUpperLeg:[-1.45,0,-.2],rightLowerLeg:[.05,0,0],rightFoot:[.4,0,0],spine:[.45,-.3,0],_hips:[0,-.45,0]}],[.7,{...Jt,rightUpperLeg:[-1.45,0,-.2],rightLowerLeg:[.05,0,0],rightFoot:[.4,0,0],spine:[.45,-.3,0],_hips:[0,-.45,0]}],[1,Jt]])},airKick:{id:"b_akick",label:"\u7A7A\u4E2D\u30AD\u30C3\u30AF",dur:.6,impact:.2,dmg:11,range:1.35,stun:.5,push:.18,gain:12,level:"overhead",fn:bu(.6,[[0,qt],[.25,{...qt,rightUpperLeg:[-1.3,0,0],rightLowerLeg:[.1,0,0],rightFoot:[.5,0,0],spine:[-.2,0,0]}],[.85,{...qt,rightUpperLeg:[-1.3,0,0],rightLowerLeg:[.1,0,0],rightFoot:[.5,0,0],spine:[-.2,0,0]}],[1,qt]])}});for(let[n,e]of[["jabR","high"],["jabL","high"],["upper","mid"],["kick","mid"],["dashkick","overhead"],["special","mid"],["punch","high"]])Gn[n].level=e;var yx={...ze,rightUpperArm:[0,1.55,.05],rightLowerArm:[0,0,0],spine:[.05,.45,0],chest:[0,.15,0],head:[0,-.45,0]},cL={...ze,rightUpperArm:[.6,.3,1.15],rightLowerArm:[0,1.9,0],spine:[0,-.35,0],head:[0,.3,0]},Mx={...ze,rightUpperArm:[.1,1.5,.15],rightLowerArm:[0,0,0],leftUpperArm:[.4,-.4,-1.1],leftLowerArm:[0,-1.8,0],spine:[.3,.55,0],chest:[.1,.2,0],head:[-.2,-.6,0],leftUpperLeg:[-.95,0,.25],leftLowerLeg:[1,0,0],rightUpperLeg:[.35,0,-.25],rightLowerLeg:[.35,0,0],_hips:[0,-.16,.1]},Ex={...ze,rightUpperLeg:[-.95,0,0],rightLowerLeg:[.25,0,0],rightFoot:[.4,0,0],spine:[-.08,0,0]},hL={...ze,rightUpperLeg:[-1.2,0,-.5],rightLowerLeg:[1.7,0,0],hips:[0,-.35,0],spine:[0,.2,0]},Sx={...ze,rightUpperLeg:[-1.45,0,-.75],rightLowerLeg:[.05,0,0],rightFoot:[.5,0,0],leftUpperLeg:[.05,0,.15],leftLowerLeg:[.15,0,0],hips:[0,-.6,.15],spine:[-.15,.4,.2],head:[0,.3,0]},bx={...Jt,rightUpperArm:[0,1.55,.05],rightLowerArm:[0,0,0],spine:[.25,.45,0],head:[-.1,-.4,0]},Tx={...Jt,rightUpperLeg:[-1.4,0,-.15],rightLowerLeg:[.6,0,0],rightFoot:[.3,0,0]},wx={...Jt,rightUpperLeg:[-1.55,0,-.1],rightLowerLeg:[.05,0,0],rightFoot:[.45,0,0],spine:[.4,0,0],_hips:[0,-.44,0]},Ax={...qt,rightUpperArm:[.2,1.4,0],rightLowerArm:[0,.2,0]},Rx={...qt,rightUpperArm:[.5,1.3,0],rightLowerArm:[0,0,0],leftUpperArm:[.5,-1.3,0],leftLowerArm:[0,0,0],spine:[.35,0,0]},Lx={...qt,rightUpperLeg:[-1.1,0,0],rightLowerLeg:[.4,0,0],rightFoot:[.4,0,0]},Cx={...qt,rightUpperLeg:[-1.35,0,-.3],rightLowerLeg:[.05,0,0],rightFoot:[.5,0,0],spine:[-.25,.2,0],hips:[0,-.3,0]},hm={...ze,rightUpperArm:[.6,.6,1.1],rightLowerArm:[0,1.8,0],leftUpperArm:[.5,-.2,-1],leftLowerArm:[0,-1.7,0],spine:[0,.5,0],head:[0,-.4,0]},Tu={...ze,rightUpperArm:[.05,1.3,.1],rightLowerArm:[0,.15,0],leftUpperArm:[.05,-1.3,-.1],leftLowerArm:[0,-.15,0],rightHand:[0,0,-.9],leftHand:[0,0,.9],spine:[.1,.25,0],head:[0,-.2,0],leftUpperLeg:[-.9,0,.25],leftLowerLeg:[.9,0,0],rightUpperLeg:[.35,0,-.25],rightLowerLeg:[.3,0,0],_hips:[0,-.16,0]},Ix={...dm,rightUpperArm:[-1.45,1.5,0],rightLowerArm:[0,.2,0],leftUpperLeg:[-1.2,0,.1],leftLowerLeg:[1.9,0,0],rightUpperLeg:[-.2,0,-.1],rightLowerLeg:[.3,0,0]},zt=n=>n;function Pn(n,e,t=.9,i="fist"){return(s,r)=>{we(s,r),kt(s,fn(r,n),e.map(([o,a])=>[o,pm(s,a)])),s.hand("both",i),s.face("angry",t)}}var Ot=(n,e,t,i,s,r={})=>({t:n,dmg:e,stun:t,push:i,level:s,...r}),Nn={st_LP:zt({id:"f_stLP",label:"\u5F31P",kind:"normal",tier:1,dur:.34,range:1,gain:5,hits:[Ot(.1,4,.26,.06,"high")],fn:Pn(.34,[[0,ze],[.28,wu],[.55,wu],[1,ze]],.7)}),st_MP:zt({id:"f_stMP",label:"\u4E2DP",kind:"normal",tier:2,dur:.5,range:1.15,gain:8,advance:.08,hits:[Ot(.18,8,.36,.12,"high")],fn:Pn(.5,[[0,ze],[.33,yx],[.6,yx],[1,ze]])}),st_HP:zt({id:"f_stHP",label:"\u5F37P",kind:"normal",tier:3,dur:.78,range:1.25,gain:12,advance:.15,hits:[Ot(.32,13,.5,.32,"mid")],fn:Pn(.78,[[0,ze],[.25,cL],[.42,Mx],[.68,Mx],[1,ze]],1)}),st_LK:zt({id:"f_stLK",label:"\u5F31K",kind:"normal",tier:1,dur:.4,range:1.15,gain:5,hits:[Ot(.13,5,.28,.08,"mid")],fn:Pn(.4,[[0,ze],[.32,Ex],[.6,Ex],[1,ze]],.7)}),st_MK:zt({id:"f_stMK",label:"\u4E2DK",kind:"normal",tier:2,dur:.62,range:1.35,gain:9,hits:[Ot(.26,9,.4,.18,"mid")],fn:Pn(.62,[[0,ze],[.3,Qe.kickChamber],[.45,Qe.kick],[.7,Qe.kick],[1,ze]])}),st_HK:zt({id:"f_stHK",label:"\u5F37K",kind:"normal",tier:3,dur:.9,range:1.45,gain:13,hits:[Ot(.38,14,.55,.38,"high")],fn:Pn(.9,[[0,ze],[.25,hL],[.42,Sx],[.66,Sx],[1,ze]],1)}),cr_LP:zt({id:"f_crLP",label:"\u3057\u3083\u304C\u307F\u5F31P",kind:"normal",tier:1,dur:.34,range:.95,gain:5,crouch:!0,hits:[Ot(.1,4,.26,.05,"mid")],fn:Gn.crouchPunch.fn}),cr_MP:zt({id:"f_crMP",label:"\u3057\u3083\u304C\u307F\u4E2DP",kind:"normal",tier:2,dur:.5,range:1.1,gain:8,crouch:!0,hits:[Ot(.18,7,.36,.1,"mid")],fn:Pn(.5,[[0,Jt],[.33,bx],[.6,bx],[1,Jt]])}),cr_HP:zt({id:"f_crHP",label:"\u5BFE\u7A7A\u30A2\u30C3\u30D1\u30FC",kind:"normal",tier:3,dur:.75,range:1,gain:12,crouch:!0,hits:[Ot(.3,12,.6,.06,"mid",{launch:3.4})],fn:Gn.upper.fn}),cr_LK:zt({id:"f_crLK",label:"\u3057\u3083\u304C\u307F\u5F31K",kind:"normal",tier:1,dur:.38,range:1.15,gain:5,crouch:!0,hits:[Ot(.12,4,.26,.05,"low")],fn:Pn(.38,[[0,Jt],[.3,Tx],[.6,Tx],[1,Jt]],.7)}),cr_MK:zt({id:"f_crMK",label:"\u3057\u3083\u304C\u307F\u4E2DK",kind:"normal",tier:2,dur:.6,range:1.35,gain:9,crouch:!0,hits:[Ot(.24,7,.4,.12,"low")],fn:Pn(.6,[[0,Jt],[.35,wx],[.65,wx],[1,Jt]])}),cr_HK:zt({id:"f_crHK",label:"\u8DB3\u6255\u3044",kind:"normal",tier:3,dur:.85,range:1.35,gain:12,crouch:!0,hits:[Ot(.36,10,0,.1,"low",{knockdown:!0})],fn:Gn.sweep.fn}),j_LP:zt({id:"f_jLP",label:"\u30B8\u30E3\u30F3\u30D7\u5F31P",kind:"normal",tier:1,air:!0,dur:.4,range:1,gain:5,hits:[Ot(.12,5,.35,.08,"overhead")],fn:Pn(.4,[[0,qt],[.3,Ax],[.75,Ax],[1,qt]],.7)}),j_MP:zt({id:"f_jMP",label:"\u30B8\u30E3\u30F3\u30D7\u4E2DP",kind:"normal",tier:2,air:!0,dur:.45,range:1.05,gain:8,hits:[Ot(.16,8,.4,.1,"overhead")],fn:Gn.airPunch.fn}),j_HP:zt({id:"f_jHP",label:"\u30B8\u30E3\u30F3\u30D7\u5F37P",kind:"normal",tier:3,air:!0,dur:.55,range:1.1,gain:11,hits:[Ot(.2,12,.5,.18,"overhead")],fn:Pn(.55,[[0,qt],[.3,Rx],[.8,Rx],[1,qt]],1)}),j_LK:zt({id:"f_jLK",label:"\u30B8\u30E3\u30F3\u30D7\u5F31K",kind:"normal",tier:1,air:!0,dur:.45,range:1.15,gain:5,hits:[Ot(.13,6,.35,.08,"overhead")],fn:Pn(.45,[[0,qt],[.3,Lx],[.8,Lx],[1,qt]],.7)}),j_MK:zt({id:"f_jMK",label:"\u30B8\u30E3\u30F3\u30D7\u4E2DK",kind:"normal",tier:2,air:!0,dur:.6,range:1.35,gain:9,hits:[Ot(.2,9,.45,.15,"overhead")],fn:Gn.airKick.fn}),j_HK:zt({id:"f_jHK",label:"\u30B8\u30E3\u30F3\u30D7\u5F37K",kind:"normal",tier:3,air:!0,dur:.65,range:1.45,gain:12,hits:[Ot(.24,13,.55,.22,"overhead")],fn:Pn(.65,[[0,qt],[.3,Cx],[.85,Cx],[1,qt]],1)}),fireball:zt({id:"f_fireball",label:"\u6C17\u529F\u5F3E",kind:"special",dur:.85,range:0,gain:8,hits:[],projectile:{t:.3},fn:(n,e)=>{Pn(.85,[[0,ze],[.22,hm],[.38,Tu],[.8,Tu],[1,ze]],1,"open")(n,e),n.face("aa",e>.25&&e<.6?.9:0)}}),shoryu:zt({id:"f_shoryu",label:"\u6607\u9F8D\u62F3",kind:"special",dur:1.05,range:1.05,gain:10,invuln:[0,.28],hits:[Ot(.14,9,.6,.05,"mid",{launch:3.6}),Ot(.3,5,.6,.05,"mid",{launch:3.2})],fn:(n,e)=>{let t=fn(e,1.05);Pn(1.05,[[0,um],[.12,um],[.3,Ix],[.7,Ix],[1,ze]],1)(n,e);let i=t<.12?0:t<.45?Math.sin((t-.12)/.33*Math.PI/2):t<.85?Math.cos((t-.45)/.4*Math.PI/2):0;n.move(0,i*.75*n.h,0),n.face("aa",t>.15&&t<.6?.9:0)}}),tatsu:zt({id:"f_tatsu",label:"\u65CB\u98A8\u811A",kind:"special",dur:1.15,range:1.25,gain:10,advance:1,hits:[Ot(.3,5,.45,.06,"mid"),Ot(.52,5,.45,.06,"mid"),Ot(.74,6,.6,.35,"mid",{knockdown:!0})],fn:(n,e)=>{we(n,e);let t=fn(e,1.15),i=t<.15?t/.15:t>.85?(1-t)/.15:1,s=Math.max(0,Math.min(1,(t-.15)/.7));n.set("hips",0,-s*Math.PI*6,.15*i),n.set("rightUpperLeg",-.2*i,0,-1.45*i),n.set("rightLowerLeg",.05,0,0),n.set("rightFoot",.4*i,0,0),n.set("leftUpperLeg",-1.2*i,0,.1),n.set("leftLowerLeg",2*i,0,0),n.set("leftUpperArm",0,0,-1.25+1*i),n.set("rightUpperArm",0,0,1.25-1*i),n.move(0,Math.sin(Math.min(1,t/.9)*Math.PI)*.4*n.h,0),n.hand("both","fist"),n.face("angry",1),n.face("aa",.6*i)}}),super:zt({id:"f_super",label:"\u771F\u30FB\u6C17\u529F\u6CE2",kind:"super",dur:2.1,range:6,gain:0,beam:{t0:.55,t1:1.65,n:6},hits:[.65,.82,.99,1.16,1.33,1.5].map((n,e,t)=>Ot(n,e===t.length-1?10:5,.6,e===t.length-1?.6:.03,"mid",e===t.length-1?{knockdown:!0}:{})),fn:(n,e)=>{Pn(2.1,[[0,ze],[.18,hm],[.26,hm],[.32,Tu],[.85,Tu],[1,ze]],1,"open")(n,e),n.face("aa",e>.5&&e<1.7?1:0)}})};function Px(n,e){let t=document.createElement("canvas");t.width=t.height=128;let i=t.getContext("2d"),s=i.createRadialGradient(64,64,0,64,64,64);s.addColorStop(0,n),s.addColorStop(.35,e),s.addColorStop(1,"rgba(0,0,0,0)"),i.fillStyle=s,i.fillRect(0,0,128,128);let r=new tr(t);return r.colorSpace=Nt,r}function uL(){let n=document.createElement("canvas");n.width=n.height=128;let e=n.getContext("2d");e.translate(64,64);let t=e.createRadialGradient(0,0,0,0,0,64);t.addColorStop(0,"rgba(255,255,255,1)"),t.addColorStop(.3,"rgba(255,255,255,0.8)"),t.addColorStop(1,"rgba(255,255,255,0)"),e.fillStyle=t;for(let i=0;i<8;i++)e.rotate(Math.PI/4),e.beginPath(),e.moveTo(0,-6),e.lineTo(i%2?40:62,0),e.lineTo(0,6),e.closePath(),e.fill();return e.beginPath(),e.arc(0,0,18,0,Math.PI*2),e.fill(),new tr(n)}var Au=class{constructor(e){this.scene=e,this.items=[],this.star=uL(),this.glowBlue=Px("rgba(255,255,255,1)","rgba(90,170,255,0.9)"),this.glowGold=Px("rgba(255,255,230,1)","rgba(255,190,60,0.9)")}sprite(e,t,i,s){let r=new Js({map:e,color:t,transparent:!0,blending:es,depthWrite:!1,depthTest:!1,fog:!1}),o=new Lr(r);return o.position.copy(s),o.scale.setScalar(i),o.renderOrder=10,this.scene.add(o),o}spark(e,t=1,i="hit"){let s=i==="guard"?6737151:i==="counter"?16732240:t>=3?16765773:t===2?16752736:16777215,r=(.25+t*.12)*(i==="guard"?.8:1),o=this.sprite(this.star,s,r,e);o.material.rotation=Math.random()*Math.PI,this.items.push({obj:o,t:0,life:.22+t*.04,grow:r*1.8,kind:"spark"});for(let a=0;a<4+t*2;a++){let l=this.sprite(this.glowGold,s,.05+Math.random()*.04,e),c=new w((Math.random()-.5)*3,Math.random()*2.5,(Math.random()-.5)*3);this.items.push({obj:l,t:0,life:.35,vel:c,kind:"particle"})}}ball(e,t=!1){let i=new at;i.position.copy(e);let s=new Ze(new Zi(t?.16:.11,16,12),new bt({color:15267583,transparent:!0,opacity:.95,blending:es,depthWrite:!1,fog:!1}));i.add(s);let r=new Lr(new Js({map:this.glowBlue,transparent:!0,blending:es,depthWrite:!1,fog:!1}));r.scale.setScalar(t?.9:.6),i.add(r),this.scene.add(i);let o={obj:i,t:0,life:1/0,kind:"ball",halo:r};return this.items.push(o),{obj:i,remove:()=>{o.life=0}}}beam(e,t,i,s){let r=new at,o=new bt({color:10475775,transparent:!0,opacity:.85,blending:es,depthWrite:!1,fog:!1}),a=new Ze(new nr(.22,.22,i,20,1,!0),o);a.rotation.z=Math.PI/2,a.position.x=t*i/2,r.add(a);let l=new Ze(new nr(.1,.1,i,12,1,!0),new bt({color:16777215,transparent:!0,opacity:.95,blending:es,depthWrite:!1,fog:!1}));l.rotation.z=Math.PI/2,l.position.x=t*i/2,r.add(l);let c=new Lr(new Js({map:this.glowBlue,transparent:!0,blending:es,depthWrite:!1,fog:!1}));c.scale.setScalar(1.1),r.add(c),r.position.copy(e),this.scene.add(r),this.items.push({obj:r,t:0,life:s,kind:"beam",core:a,inner:l})}update(e){for(let i of this.items){i.t+=e;let s=Math.min(1,i.t/i.life);if(i.kind==="spark")i.obj.scale.setScalar(i.grow*(.5+s*.7)),i.obj.material.opacity=1-s;else if(i.kind==="particle")i.vel.y-=6*e,i.obj.position.addScaledVector(i.vel,e),i.obj.material.opacity=1-s;else if(i.kind==="ball"){let r=1+Math.sin(i.t*30)*.12;i.halo.scale.setScalar(.6*r*(i.obj.userData.big?1.5:1)),i.obj.rotation.x+=e*10}else if(i.kind==="beam"){let r=(s<.1?s/.1:s>.85?(1-s)/.15:1)*(1+Math.sin(i.t*40)*.08);i.core.scale.set(Math.max(.01,r),1,Math.max(.01,r)),i.inner.scale.set(Math.max(.01,r),1,Math.max(.01,r))}}let t=[];for(let i of this.items)i.t>=i.life?(this.scene.remove(i.obj),i.obj.traverse(s=>{s.geometry&&s.geometry.dispose(),s.material&&s.material.dispose()})):t.push(i);this.items=t}clear(){for(let e of this.items)e.life=0;this.update(0)}};var cr=null,kl=null,Hl=!1;try{Hl=localStorage.getItem("vrmviewer.mute")==="1"}catch{}function mm(){if(!cr){let n=window.AudioContext||window.webkitAudioContext;if(!n)return null;cr=new n,kl=cr.createGain(),kl.gain.value=.5,kl.connect(cr.destination)}return cr.state==="suspended"&&cr.resume(),cr}function Nx(n){Hl=n;try{localStorage.setItem("vrmviewer.mute",n?"1":"0")}catch{}}var Ru=()=>Hl;function Vl(){mm()}function dL(n){let e=cr,t=e.createBuffer(1,Math.max(1,Math.floor(e.sampleRate*n)),e.sampleRate),i=t.getChannelData(0);for(let r=0;r<i.length;r++)i[r]=Math.random()*2-1;let s=e.createBufferSource();return s.buffer=t,s}function Ux(n,e,t,i,s){n.gain.setValueAtTime(1e-4,e),n.gain.exponentialRampToValueAtTime(i,e+t),n.gain.exponentialRampToValueAtTime(1e-4,e+t+s)}function Hi(n,e,t,i,s="bandpass"){let r=mm();if(!r||Hl)return;let o=r.currentTime,a=dL(t+.05),l=r.createBiquadFilter();l.type=s,l.frequency.value=n,l.Q.value=e;let c=r.createGain();Ux(c,o,.004,i,t),a.connect(l).connect(c).connect(kl),a.start(o),a.stop(o+t+.05)}function Qt(n,e,t,i,s="sine",r=0){let o=mm();if(!o||Hl)return;let a=o.currentTime+r,l=o.createOscillator();l.type=s,l.frequency.setValueAtTime(n,a),l.frequency.exponentialRampToValueAtTime(Math.max(20,e),a+t);let c=o.createGain();Ux(c,a,.01,i,t),l.connect(c).connect(kl),l.start(a),l.stop(a+t+.05)}var Tt={whoosh(n=1){Hi(900+n*300,.8,.08+n*.04,.15+n*.05,"bandpass")},hit(n=1){Hi(260-n*50,1.2,.08+n*.05,.6+n*.15,"lowpass"),Qt(180-n*30,50,.12+n*.05,.5),n>=3&&Hi(2500,.7,.12,.25)},guard(){Qt(1200,900,.06,.25,"square"),Hi(3e3,2,.05,.2)},fireball(){Qt(220,660,.25,.25,"sawtooth"),Hi(1500,.6,.3,.2)},fireballHit(){Hi(600,.8,.25,.6,"lowpass"),Qt(300,60,.3,.4)},shout(){Qt(500,320,.18,.18,"triangle")},superFlash(){Qt(120,1200,.6,.3,"sawtooth"),Qt(240,2400,.6,.15,"square",.05)},beam(){Hi(400,.5,1.1,.4,"lowpass"),Qt(110,90,1.1,.3,"sawtooth")},ko(){Qt(160,30,1.2,.7),Hi(200,.6,.8,.6,"lowpass")},bell(){Qt(880,870,.8,.3),Qt(1320,1300,.6,.15)},jump(){Qt(300,600,.1,.12,"triangle")},land(){Hi(150,1,.08,.3,"lowpass")},dash(){Hi(1800,.7,.12,.2)},laugh(){for(let n=0;n<3;n++){let e=520+Math.random()*120;Qt(e,e*.8,.07,.12,"triangle",n*.09)}},pop(){Qt(500,900,.08,.2,"triangle")},win(){Qt(660,660,.12,.2,"square"),Qt(880,880,.12,.2,"square",.12),Qt(1320,1320,.25,.2,"square",.24)},lose(){Qt(500,300,.35,.2,"triangle"),Qt(380,200,.45,.2,"triangle",.3)},throwHit(){Hi(180,1,.3,.7,"lowpass"),Qt(120,40,.35,.5)}};function Lu(n,e){let t=new at,i=new sn({color:2764083,metalness:.7,roughness:.35}),s=(r,o,a,l,c,h,d)=>{let u=new Ze(new Vn(r,o,a),d);return u.position.set(l,c,h),t.add(u),u};if(n==="gun"){s(.17,.032,.026,-.12,.015,0,i),s(.035,.09,.024,-.075,-.035,0,i);let r=new Ze(new Zi(.035,10,8),new bt({color:16765773,transparent:!0,opacity:.9}));r.position.set(-.23,.015,0),r.scale.set(1.8,1,1),r.visible=!1,r.name="flash",t.add(r)}else if(n==="sword"){let r=new sn({color:14673646,metalness:.9,roughness:.15}),o=new sn({color:13214247,metalness:.8,roughness:.3}),a=new sn({color:3810328,roughness:.8});s(.026,.026,.2,-.075,-.01,0,a),s(.03,.15,.025,-.075,-.01,.11,o),s(.01,.045,.85,-.075,-.01,.545,r)}return e==="left"&&(t.scale.x=-1),t}var fL=new Ut,gm=(n,e)=>n.isQuaternion?e.set(n.x,n.y,n.z,n.w):e.setFromEuler(fL.set(n[0],n[1],n[2],"XYZ")),pL=n=>(n=Math.min(1,Math.max(0,n)),n*n*(3-2*n)),Cu=class{constructor(e){this.scene=e,this.vrm=null,this.rec=null,this.hipsRest=null,this.baseRotY=0,this.motion=null,this.prevMotion=null,this.time=0,this.prevTime=0,this.blend=1,this.reaction=null,this.expr={},this.blinkTimer=2,this.blinkPhase=-1,this.props=new Map}get isVRM0(){return!!this.vrm&&this.vrm.meta&&this.vrm.meta.metaVersion==="0"}async load(e,t,i,s){let r=await e.parseAsync(t,""),o=r.userData.vrm;if(!o)throw new Error("VRM\u30C7\u30FC\u30BF\u304C\u898B\u3064\u304B\u308A\u307E\u305B\u3093");this.dispose(),In.removeUnnecessaryVertices(r.scene),In.combineSkeletons(r.scene),In.rotateVRM0(o),o.scene.traverse(l=>l.frustumCulled=!1),o.lookAt&&(o.lookAt.target=s),this.vrm=o,this.rec=i,this.baseRotY=o.scene.rotation.y;let a=o.humanoid.getNormalizedBoneNode("hips");this.hipsRest=a?a.position.clone():null,this.scene.add(o.scene)}dispose(){this.vrm&&(this.props.clear(),this.scene.remove(this.vrm.scene),In.deepDispose(this.vrm.scene),this.vrm=null)}place(e,t,i=0){this.vrm&&(this.vrm.scene.position.set(e,i,0),this.vrm.scene.rotation.y=this.baseRotY+t)}setMotion(e,t=!1){e===this.motion&&!t||(this.prevMotion=this.motion,this.prevTime=this.time,this.motion=e,this.time=0,this.blend=this.prevMotion?0:1)}react(e,t=1){this.reaction={fn:Xr[e],t:0,dur:t}}headNode(){return this.vrm?this.vrm.humanoid.getNormalizedBoneNode("head"):null}build(e,t,i){let s=new hs;s.h=this.hipsRest?this.hipsRest.y:.9,e.fn(s,t),i&&ox(s);for(let r of["left","right"])s.hands[r]&&Eu(s,r,s.hands[r]);return s}update(e,t={}){let i=this.vrm;if(!i)return;let s=i.humanoid;this.time+=e*(t.speed||1),this.prevTime+=e*(t.speed||1),this.blend<1&&(this.blend=Math.min(1,this.blend+e/.35));let r=!!t.motion,o=r?this.build(t.motion,t.time,t.mirror):this.motion?this.build(this.motion,this.time,!1):new hs,a=!r&&this.prevMotion&&this.blend<1?this.build(this.prevMotion,this.prevTime,!1):null,l=pL(this.blend);s.resetNormalizedPose();let c=new Map,h=new Set([...o.rot.keys(),...a?a.rot.keys():[]]);for(let m of h){let g=o.rot.has(m)?gm(o.rot.get(m),new ie):new ie;if(a){let x=a.rot.has(m)?gm(a.rot.get(m),new ie):new ie;g.copy(x.slerp(g,l))}c.set(m,g)}let d=o.hips.map((m,g)=>a?a.hips[g]+(m-a.hips[g])*l:m),u={...o.expr};if(this.reaction){this.reaction.t+=e;let m=Math.sin(Math.min(1,this.reaction.t/this.reaction.dur)*Math.PI),g=new hs;this.reaction.fn(g,m);for(let[x,b]of g.rot){let M=c.get(x)||new ie;c.set(x,M.multiply(gm(b,new ie)))}d=d.map((x,b)=>x+g.hips[b]);for(let[x,b]of Object.entries(g.expr))u[x]=Math.max(u[x]||0,b);this.reaction.t>=this.reaction.dur&&(this.reaction=null)}let f=this.isVRM0;for(let[m,g]of c){let x=s.getNormalizedBoneNode(m);x&&(x.quaternion.copy(g),f&&(x.quaternion.x*=-1,x.quaternion.z*=-1))}let p=s.getNormalizedBoneNode("hips");if(p&&this.hipsRest){let m=f?-1:1;p.position.set(this.hipsRest.x+m*d[0],this.hipsRest.y+d[1],this.hipsRest.z+m*d[2])}let _=i.expressionManager;if(_){let m=1-Math.exp(-e*14),g=0;u.blink>.1||(this.blinkPhase<0?(this.blinkTimer-=e,this.blinkTimer<=0&&(this.blinkPhase=0)):(this.blinkPhase+=e/.15,g=this.blinkPhase<.5?this.blinkPhase*2:Math.max(0,2-this.blinkPhase*2),this.blinkPhase>=1&&(this.blinkPhase=-1,this.blinkTimer=2+Math.random()*4)));for(let x of _.expressions){let b=x.expressionName,M=this.expr[b]||0;this.expr[b]=M+((u[b]||0)-M)*m,_.setValue(b,Math.min(1,b==="blink"?Math.max(this.expr[b],g):this.expr[b]))}}i.lookAt&&(i.lookAt.target=t.lookTarget||null),this.updateProps(r?t.motion:this.motion,o.fx,r&&t.mirror),i.update(e)}updateProps(e,t,i=!1){let s=new Set,r=a=>i?a.startsWith("left")?"right"+a.slice(4):a.startsWith("right")?"left"+a.slice(5):a:a;if(e&&e.props)for(let[a,l]of e.props)s.add(`${r(a)}:${l}`);for(let[a,l]of this.props)s.has(a)||(l.parent&&l.parent.remove(l),this.props.delete(a));for(let a of s){if(this.props.has(a))continue;let[l,c]=a.split(":"),h=this.vrm.humanoid.getNormalizedBoneNode(l);if(!h)continue;let d=new at;this.isVRM0&&(d.rotation.y=Math.PI),d.add(Lu(c,l.startsWith("left")?"left":"right")),h.add(d),this.props.set(a,d)}let o=(t&&t.flash||[]).map(r);for(let[a,l]of this.props){let c=l.getObjectByName("flash");c&&(c.visible=o.includes(a.split(":")[0]))}}};var Iu=[{id:"none",label:"\u306A\u3057",icon:"\u2B1B"},{id:"dojo",label:"\u9053\u5834",icon:"\u{1F3EF}"},{id:"sunset",label:"\u5915\u713C\u3051\u5C4B\u4E0A",icon:"\u{1F307}"},{id:"city",label:"\u591C\u306E\u8857",icon:"\u{1F303}"},{id:"bamboo",label:"\u7AF9\u6797",icon:"\u{1F38B}"},{id:"space",label:"\u5B87\u5B99",icon:"\u{1FA90}"}];function ci(n,e,t,i){let s=document.createElement("canvas");s.width=n,s.height=e,t(s.getContext("2d"),n,e);let r=new tr(s);return r.colorSpace=Nt,i&&(r.wrapS=r.wrapT=Ii,r.repeat.set(i[0],i[1])),r.anisotropy=4,r}function zl(n,e){let t=ci(16,512,(o,a,l)=>{let c=o.createLinearGradient(0,0,0,l);n.forEach(([h,d])=>c.addColorStop(h,d)),o.fillStyle=c,o.fillRect(0,0,a,l)}),i=new Zi(40,32,16),s=new bt({map:t,side:rn,fog:!1,depthWrite:!1}),r=new Ze(i,s);return r.renderOrder=-1,e&&e(r),r}function ra(n,e=30,t={}){let i=new Ze(new Ni(e,e),new sn({map:n,roughness:.85,...t}));return i.rotation.x=-Math.PI/2,i.receiveShadow=!1,i}function Dx(n,e,t=.12,i=16777215){let s=new Float32Array(n*3);for(let o=0;o<n;o++){let a=Math.random(),l=Math.random()*.5+.5,c=a*Math.PI*2,h=Math.acos(2*l-1);s[o*3]=e*Math.sin(h)*Math.cos(c),s[o*3+1]=e*Math.cos(h)*.9+2,s[o*3+2]=e*Math.sin(h)*Math.sin(c)}let r=new Ke;return r.setAttribute("position",new qe(s,3)),new Cr(r,new er({color:i,size:t,sizeAttenuation:!0,fog:!1}))}var mL={dojo(n){n.add(zl([[0,"#3a2a1c"],[1,"#1a120b"]]));let e=ci(512,512,(h,d,u)=>{for(let f=0;f<8;f++){let p=150+f*37%40;h.fillStyle=`rgb(${p}, ${Math.round(p*.72)}, ${Math.round(p*.45)})`,h.fillRect(0,f*u/8,d,u/8-3),h.fillStyle="rgba(60,35,15,0.6)",h.fillRect(0,(f+1)*u/8-3,d,3);for(let _=0;_<30;_++){h.strokeStyle=`rgba(90,55,25,${.08+Math.random()*.1})`,h.beginPath();let m=f*u/8+Math.random()*(u/8);h.moveTo(0,m),h.bezierCurveTo(d/3,m+4,2*d/3,m-4,d,m),h.stroke()}}},[8,8]);n.add(ra(e));let t=ci(256,512,(h,d,u)=>{h.fillStyle="#b8b46a",h.fillRect(0,0,d,u);for(let f=0;f<u;f+=4)h.fillStyle=`rgba(110,105,50,${.15+Math.random()*.1})`,h.fillRect(0,f,d,1);h.fillStyle="#2b3a2a",h.fillRect(0,0,14,u),h.fillRect(d-14,0,14,u)}),i=ra(t,1);i.scale.set(5,2.6,1),i.position.y=.005,n.add(i);let s=ci(512,256,(h,d,u)=>{h.fillStyle="#f3ead8",h.fillRect(0,0,d,u),h.strokeStyle="#5a3a1e",h.lineWidth=4;for(let f=0;f<=d;f+=d/8)h.beginPath(),h.moveTo(f,0),h.lineTo(f,u),h.stroke();for(let f=0;f<=u;f+=u/4)h.beginPath(),h.moveTo(0,f),h.lineTo(d,f),h.stroke();h.lineWidth=12,h.strokeRect(0,0,d,u)},[3,1]),r=new Ze(new Ni(14,3.2),new sn({map:s,emissive:3351057,roughness:1}));r.position.set(0,1.6,-4),n.add(r);let o=new sn({color:4861462,roughness:.7});for(let h of[-7,-3.5,0,3.5,7]){let d=new Ze(new Vn(.25,3.6,.25),o);d.position.set(h,1.8,-3.9),n.add(d)}let a=new Ze(new Vn(14.5,.3,.3),o);a.position.set(0,3.35,-3.9),n.add(a);let l=ci(128,320,(h,d,u)=>{h.fillStyle="#f7f1e3",h.fillRect(0,0,d,u),h.fillStyle="#111",h.font="bold 72px serif",h.textAlign="center",["\u6B66","\u9053"].forEach((f,p)=>h.fillText(f,d/2,110+p*110)),h.fillStyle="#7a1f1f",h.fillRect(d/2-12,u-50,24,24)}),c=new Ze(new Ni(.6,1.5),new bt({map:l}));return c.position.set(1.75,2,-3.88),n.add(c),{bg:1708555,fog:[1708555,8,22],light:1,hemi:[16773596,5913120]}},sunset(n){n.add(zl([[0,"#2b1b4a"],[.35,"#8a3a6a"],[.5,"#ff8a4c"],[.56,"#ffcf7a"],[1,"#3a2a40"]],a=>a));let e=new Ze(new Ka(2.2,40),new bt({color:16765578,fog:!1}));e.position.set(-6,2.2,-30),n.add(e);let t=ci(256,256,(a,l,c)=>{a.fillStyle="#8c8a8e",a.fillRect(0,0,l,c);for(let h=0;h<2500;h++)a.fillStyle=`rgba(${Math.random()<.5?60:200},${Math.random()<.5?60:200},${Math.random()<.5?60:200},0.06)`,a.fillRect(Math.random()*l,Math.random()*c,2,2);a.strokeStyle="rgba(40,40,45,0.5)",a.lineWidth=2,a.strokeRect(0,0,l,c)},[12,12]);n.add(ra(t));let i=new sn({color:3882826,metalness:.6,roughness:.4}),s=new Ze(new Vn(16,.06,.06),i);s.position.set(0,1.1,-3.5),n.add(s);let r=s.clone();r.position.y=.55,n.add(r);for(let a=-8;a<=8;a+=.5){let l=new Ze(new Vn(.04,1.1,.04),i);l.position.set(a,.55,-3.5),n.add(l)}let o=new bt({color:2760501,fog:!1});for(let a=0;a<30;a++){let l=1+Math.random()*2,c=2+Math.random()*7,h=new Ze(new Vn(l,c,1),o);h.position.set(-25+a*1.8+Math.random(),c/2-3,-22-Math.random()*4),n.add(h)}return{bg:3811904,fog:[9063018,10,30],light:1,hemi:[16763296,4862032]}},city(n){n.add(zl([[0,"#05060f"],[.5,"#141a3a"],[1,"#0a0a14"]])),n.add(Dx(400,35,.15));let e=ci(256,256,(r,o,a)=>{r.fillStyle="#26262c",r.fillRect(0,0,o,a);for(let l=0;l<3e3;l++)r.fillStyle=`rgba(255,255,255,${Math.random()*.05})`,r.fillRect(Math.random()*o,Math.random()*a,1,1)},[10,10]);n.add(ra(e,30,{roughness:.6,metalness:.2}));let t=new Ze(new Ni(10,.12),new bt({color:16765773}));t.rotation.x=-Math.PI/2,t.position.set(0,.006,1.6),n.add(t);let i=ci(64,128,(r,o,a)=>{r.fillStyle="#0d0f1c",r.fillRect(0,0,o,a);for(let l=4;l<a;l+=10)for(let c=4;c<o;c+=10)Math.random()<.45&&(r.fillStyle=Math.random()<.8?"#ffd98a":"#8ad4ff",r.fillRect(c,l,5,6))});for(let r=0;r<26;r++){let o=1.5+Math.random()*2.5,a=4+Math.random()*12,l=i.clone();l.wrapS=l.wrapT=Ii,l.repeat.set(Math.max(1,Math.round(o/1.5)),Math.max(1,Math.round(a/3))),l.needsUpdate=!0;let c=new Ze(new Vn(o,a,2),new bt({map:l})),h=r/26*Math.PI-Math.PI;c.position.set(Math.cos(h)*(14+Math.random()*6),a/2,Math.sin(h)*(10+Math.random()*6)-4),c.lookAt(0,a/2,0),n.add(c)}let s=(r,o,a,l,c)=>{let h=ci(256,96,(u,f,p)=>{u.fillStyle="rgba(0,0,0,0)",u.clearRect(0,0,f,p),u.font="bold 60px sans-serif",u.textAlign="center",u.shadowColor=o,u.shadowBlur=18,u.fillStyle=o,u.fillText(r,f/2,68)}),d=new Ze(new Ni(2,.75),new bt({map:h,transparent:!0}));d.position.set(a,l,c),n.add(d)};return s("FIGHT","#ff4fa3",-3,3.2,-6),s("\u30E9\u30FC\u30E1\u30F3","#4fd8ff",3.5,2.6,-6.5),{bg:329231,fog:[658458,8,30],light:.85,hemi:[10137855,3153984]}},bamboo(n){n.add(zl([[0,"#cfe8c8"],[.6,"#9cc79a"],[1,"#3a5a3a"]]));let e=ci(256,256,(s,r,o)=>{s.fillStyle="#5a5236",s.fillRect(0,0,r,o);for(let a=0;a<1200;a++)s.fillStyle=`rgba(${80+Math.random()*60},${90+Math.random()*60},40,0.35)`,s.fillRect(Math.random()*r,Math.random()*o,3,1)},[10,10]);n.add(ra(e));let t=ci(32,256,(s,r,o)=>{let a=s.createLinearGradient(0,0,r,0);a.addColorStop(0,"#4c7a2e"),a.addColorStop(.5,"#8cc05a"),a.addColorStop(1,"#3e6826"),s.fillStyle=a,s.fillRect(0,0,r,o),s.fillStyle="rgba(30,50,15,0.7)";for(let l=0;l<o;l+=64)s.fillRect(0,l,r,4)},[1,6]),i=new sn({map:t,roughness:.6});for(let s=0;s<70;s++){let r=.05+Math.random()*.05,o=8+Math.random()*5,a=new Ze(new nr(r,r,o,8),i),l,c;do l=(Math.random()-.5)*22,c=-Math.random()*14+2;while(Math.abs(l)<3.2&&c>-3);a.position.set(l,o/2,c),a.rotation.z=(Math.random()-.5)*.08,n.add(a)}return{bg:10274714,fog:[11063200,4,18],light:1,hemi:[15400924,4217392]}},space(n){n.add(zl([[0,"#000006"],[.5,"#0a0420"],[1,"#000006"]])),n.add(Dx(1200,35,.12));let e=new Ze(new Zi(5,48,24),new sn({map:ci(256,128,(s,r,o)=>{for(let a=0;a<o;a++){let l=Math.sin(a*.15)*30+Math.sin(a*.05)*40;s.fillStyle=`rgb(${160+l},${100+l*.6},${200-l})`,s.fillRect(0,a,r,1)}}),roughness:1,emissive:2232627}));e.position.set(10,6,-25),n.add(e);let t=new Ze(new Ja(6.5,9,64),new bt({color:13152511,side:Mn,transparent:!0,opacity:.5,fog:!1}));t.position.copy(e.position),t.rotation.x=1.2,n.add(t);let i=ci(128,128,(s,r,o)=>{s.fillStyle="#05030f",s.fillRect(0,0,r,o),s.strokeStyle="#7a4dff",s.lineWidth=3,s.shadowColor="#7a4dff",s.shadowBlur=8,s.strokeRect(0,0,r,o)},[20,20]);return n.add(ra(i,30,{emissive:1707840,emissiveMap:i,roughness:.4})),{bg:6,fog:[328463,10,30],light:.9,hemi:[11575551,2101312]}}};function Ox(n){let e=mL[n];if(!e)return null;let t=new at;t.name="stage";let i=e(t);return{group:t,...i}}function Fx(n){n.traverse(e=>{if(e.geometry&&e.geometry.dispose(),e.material){let t=Array.isArray(e.material)?e.material:[e.material];for(let i of t)i.map&&i.map.dispose(),i.emissiveMap&&i.emissiveMap.dispose(),i.dispose()}})}var Bx="vrmviewer.affection",oa=[{pts:0,name:"\u306F\u3058\u3081\u307E\u3057\u3066"},{pts:15,name:"\u3068\u3082\u3060\u3061"},{pts:40,name:"\u306A\u304B\u3088\u3057"},{pts:80,name:"\u89AA\u53CB"},{pts:150,name:"\u5927\u597D\u304D"}],Pu=n=>n[Math.floor(Math.random()*n.length)],kx={pet:[["\u3093\u2026\uFF1F","\u308F\u3063\u3001\u3073\u3063\u304F\u308A\u3057\u305F","\u3048\u3001\u3048\u3063\u3068\u2026"],["\u3048\u3078\u3078","\u304F\u3059\u3050\u3063\u305F\u3044\u3088\uFF5E","\u306A\u3067\u306A\u3067\u2026\uFF1F"],["\u3048\u3078\u3078\u2026\u266A","\u3082\u3063\u3068\u306A\u3067\u3066\uFF5E","\u3075\u3075\u3063\u3001\u3046\u308C\u3057\u3044"],["\u3042\u3063\u305F\u304B\u3044\u624B\u3060\u306D","\u305A\u3063\u3068\u3053\u3046\u3057\u3066\u305F\u3044\u306A","\u3075\u306B\u3083\uFF5E\u2026"],["\u3060\u3044\u3059\u304D\u2026\u2661","\u3057\u3042\u308F\u305B\uFF5E\u2661","\u3082\u3063\u3068\u3082\u3063\u3068\uFF5E\u2661"]],head:[["\u306A\u306B\uFF1F","\u3093\uFF1F"],["\u3069\u3046\u3057\u305F\u306E\uFF1F","\u3048\u3078\u3078"],["\u306A\u306B\u306A\u306B\uFF5E\uFF1F","\u3075\u3075\u3063"],["\u547C\u3093\u3060\uFF1F","\u306B\u3053\u3063"],["\u306A\u3041\u306B\uFF1F\u2661","\u3048\u3078\u3078\u2661"]],body:[["\u3072\u3083\u3063\uFF01","\u3064\u3001\u3064\u3064\u304B\u306A\u3044\u3067\u2026"],["\u3053\u3089\uFF5E","\u304F\u3059\u3050\u3063\u305F\u3044\uFF01"],["\u3082\u3046\u3001\u3044\u305F\u305A\u3089\u3063\u5B50\uFF01","\u308F\u308F\u3063"],["\u3075\u3075\u3001\u306A\u306B\u3057\u3066\u308B\u306E","\u304F\u3059\u3050\u3063\u305F\u3044\u3063\u3066\u3070\uFF5E"],["\u3082\u3046\uFF5E\u2661","\u3048\u3044\u3063\u3001\u304A\u304B\u3048\u3057\uFF01"]],other:[["\uFF1F"],["\u3093\uFF1F"],["\u306A\u306B\u306A\u306B\uFF1F"],["\u3069\u3046\u304B\u3057\u305F\uFF1F"],["\u3048\u3078\u3078\u2661"]],angry:["\u3082\u3046\uFF01\u3064\u3064\u304D\u3059\u304E\uFF01","\u3077\u3093\u3077\u3093\uFF01","\u3084\u3081\u3066\u3063\u3066\u3070\uFF5E\uFF01"],idle:[["\u2026\u2026","\u3053\u3053\u3001\u3069\u3053\u3060\u308D\u3046"],["\u306D\u3047\u306D\u3047","\u306A\u306B\u3057\u3066\u308B\u306E\uFF1F","\u3072\u307E\u3060\u306A\uFF5E"],["\u3044\u3063\u3057\u3087\u306B\u904A\u307C\uFF1F","\u30C0\u30F3\u30B9\u3057\u3088\u3063\u304B\uFF1F","\u306D\u3047\u3001\u898B\u3066\u898B\u3066\uFF01"],["\u305D\u3070\u306B\u3044\u3066\u304F\u308C\u3066\u3046\u308C\u3057\u3044","\u4ECA\u65E5\u306F\u306A\u306B\u3059\u308B\uFF1F","\u3075\u3075\u3063\u3001\u306A\u3093\u3067\u3082\u306A\u3044"],["\u305A\u3063\u3068\u3044\u3063\u3057\u3087\u306B\u3044\u3066\u306D\u2661","\u5927\u597D\u304D\u3060\u3088\u2661","\u3048\u3078\u3078\u3001\u547C\u3093\u3067\u307F\u305F\u3060\u3051\u2661"]]};function gL(n){return n<4?"\u307E\u3060\u8D77\u304D\u3066\u308B\u306E\uFF1F\u591C\u3075\u304B\u3057\u3055\u3093\u3060\u306D":n<10?"\u304A\u306F\u3088\u3046\uFF01":n<17?"\u3053\u3093\u306B\u3061\u306F\uFF01":n<22?"\u3053\u3093\u3070\u3093\u306F\uFF01":"\u3053\u3093\u3070\u3093\u306F\u3002\u305D\u308D\u305D\u308D\u5BDD\u308B\u6642\u9593\u3060\u3088\uFF1F"}function _L(){let n=new Date;return`${n.getFullYear()}-${n.getMonth()+1}-${n.getDate()}`}var Nu=class{constructor(e){this.deps=e,this.enabled=!0,this.data={};try{this.data=JSON.parse(localStorage.getItem(Bx)||"{}")}catch{this.data={}}this.modelId=null,this.pokes=[],this.petAccum=0,this.petLineAt=0,this.lastHeart=0,this.lastInteract=performance.now(),this.nextIdle=30+Math.random()*20,this.bubbleUntil=0,this.gauge=document.getElementById("aff-gauge"),this.bubble=document.getElementById("bubble"),this.layer=document.getElementById("fx-layer")}save(){try{localStorage.setItem(Bx,JSON.stringify(this.data))}catch{}}get rec(){return this.modelId?(this.data[this.modelId]||(this.data[this.modelId]={pts:0,lastDay:"",streak:0}),this.data[this.modelId]):null}level(e=this.rec?this.rec.pts:0){let t=0;return oa.forEach((i,s)=>{e>=i.pts&&(t=s)}),t}line(e){let t=kx[e],i=Math.min(this.level(),t.length-1);return Pu(t[i])}setEnabled(e){this.enabled=e,this.gauge.hidden=!e||!this.modelId,e||this.hideBubble()}onModelLoaded(e){this.modelId=e||"unsaved";let t=this.rec,i=_L(),s=gL(new Date().getHours());if(t.lastDay!==i){let r=new Date;r.setDate(r.getDate()-1);let o=`${r.getFullYear()}-${r.getMonth()+1}-${r.getDate()}`;t.streak=t.lastDay===o?(t.streak||0)+1:1;let a=!t.lastDay;t.lastDay=i,a?s="\u306F\u3058\u3081\u307E\u3057\u3066\uFF01\u3088\u308D\u3057\u304F\u306D":t.streak>=2?s+=` ${t.streak}\u65E5\u9023\u7D9A\u3067\u6765\u3066\u304F\u308C\u305F\u306D\uFF01`:s+=" \u4ECA\u65E5\u3082\u6765\u3066\u304F\u308C\u305F\u3093\u3060\uFF01",this.add(3,!1)}this.save(),this.renderGauge(),this.gauge.hidden=!this.enabled,this.enabled&&setTimeout(()=>this.say(s,3.5),600),this.lastInteract=performance.now()}add(e,t=!0){let i=this.rec;if(!i)return;let s=this.level();i.pts=Math.max(0,Math.round((i.pts+e)*10)/10);let r=this.level();this.renderGauge(),this.save(),t&&r>s&&this.levelUp(r)}levelUp(e){this.say(`\u300C${oa[e].name}\u300D\u306B\u306A\u3063\u305F\u3088\uFF01`,3.5),this.petLineAt=performance.now()+1500,this.burst(18),this.deps.playOneShot(e>=3?"heart":"banzai",2.6),this.gauge.classList.add("pop"),setTimeout(()=>this.gauge.classList.remove("pop"),900)}renderGauge(){let e=this.rec;if(!e)return;let t=this.level(),i=oa[t].pts,s=oa[t+1]?oa[t+1].pts:null,r=s?(e.pts-i)/(s-i):1;this.gauge.querySelector(".aff-name").textContent=`Lv.${t+1} ${oa[t].name}`,this.gauge.querySelector(".aff-fill").style.width=`${Math.round(Math.min(1,r)*100)}%`,this.gauge.querySelector(".aff-pts").textContent=s?`${Math.floor(e.pts)} / ${s}`:`${Math.floor(e.pts)} MAX`}onTap(e,t,i){if(!(!this.enabled||!this.rec)){if(this.lastInteract=performance.now(),e==="body"){let s=performance.now();if(this.pokes=this.pokes.filter(r=>s-r<4e3),this.pokes.push(s),this.pokes.length>=4)return this.pokes=[],this.say(Pu(kx.angry),2.5),this.deps.mood("angry",2.5),"angry"}return this.add(e==="head"?.5:.3),this.hearts(t,i,e==="head"?2:1),this.say(this.line(e),2.2),null}}onPetMove(e,t,i){if(!this.enabled||!this.rec)return;let s=performance.now();this.lastInteract=s,this.deps.mood("pet",.6),this.petAccum+=e,this.petAccum>140&&(this.petAccum=0,this.add(1)),s-this.lastHeart>220&&(this.lastHeart=s,this.hearts(t,i,1)),s-this.petLineAt>3500&&(this.petLineAt=s,this.say(this.line("pet"),2.5))}update(e){if(!this.enabled||!this.rec)return;let t=performance.now();if(!this.bubble.hidden)if(t>this.bubbleUntil)this.hideBubble();else{let i=this.deps.headScreenPos();i&&(this.bubble.style.left=`${i.x}px`,this.bubble.style.top=`${i.y}px`)}if((t-this.lastInteract)/1e3>this.nextIdle){this.lastInteract=t,this.nextIdle=30+Math.random()*30;let i=this.level();if(this.say(this.line("idle"),3),i>=2&&Math.random()<.6){let s=i>=4?["heart","kiss","wave","bye"]:i>=3?["wave","heart","peace"]:["wave","tilt"];this.deps.playOneShot(Pu(s),2.6)}}}say(e,t=2.5){if(!this.enabled)return;this.bubble.textContent=e,this.bubble.hidden=!1,this.bubble.classList.remove("show"),this.bubble.offsetWidth,this.bubble.classList.add("show"),this.bubbleUntil=performance.now()+t*1e3,this.deps.talk(Math.min(t,.25+e.length*.09));let i=this.deps.headScreenPos();i&&(this.bubble.style.left=`${i.x}px`,this.bubble.style.top=`${i.y}px`)}hideBubble(){this.bubble.hidden=!0}hearts(e,t,i){for(let s=0;s<i;s++){let r=document.createElement("span");r.className="heart",r.textContent=Pu(["\u{1F495}","\u{1F497}","\u{1F496}","\u2665"]),r.style.left=`${e+(Math.random()-.5)*40}px`,r.style.top=`${t+(Math.random()-.5)*20}px`,r.style.setProperty("--dx",`${(Math.random()-.5)*60}px`),this.layer.append(r),setTimeout(()=>r.remove(),1300)}}burst(e){let t=this.deps.headScreenPos()||{x:innerWidth/2,y:innerHeight/3};for(let i=0;i<e;i++)setTimeout(()=>this.hearts(t.x+(Math.random()-.5)*160,t.y+60+Math.random()*80,1),i*40)}reset(){this.modelId&&(delete this.data[this.modelId],this.save(),this.onModelLoaded(this.modelId))}};var vL="vrm-viewer";var Uu=null;function xL(){return Uu||(Uu=new Promise((n,e)=>{let t;try{t=indexedDB.open(vL,1)}catch(i){e(i);return}t.onupgradeneeded=()=>{let i=t.result;i.objectStoreNames.contains("models")||i.createObjectStore("models",{keyPath:"id"}),i.objectStoreNames.contains("blobs")||i.createObjectStore("blobs",{keyPath:"id"})},t.onsuccess=()=>n(t.result),t.onerror=()=>e(t.error)}),Uu)}function Gl(n,e,t){return xL().then(i=>new Promise((s,r)=>{let o=i.transaction(n,e),a;Promise.resolve(t(o)).then(l=>a=l),o.oncomplete=()=>s(a),o.onerror=()=>r(o.error),o.onabort=()=>r(o.error)}))}var Du=n=>new Promise((e,t)=>{n.onsuccess=()=>e(n.result),n.onerror=()=>t(n.error)});function yL(n){let e=new Uint8Array(n),t=2166136261,i=Math.max(1,Math.floor(e.length/65536));for(let s=0;s<e.length;s+=i)t^=e[s],t=Math.imul(t,16777619)>>>0;return`${e.length.toString(36)}-${t.toString(36)}`}function ML(n){let e={title:"",author:"",thumb:null};try{let t=new DataView(n);if(t.getUint32(0,!0)!==1179937895)return e;let i=t.getUint32(12,!0),s=JSON.parse(new TextDecoder().decode(new Uint8Array(n,20,i))),r=20+i+8,o=s.extensions||{},a;if(o.VRMC_vrm){let c=o.VRMC_vrm.meta||{};e.title=c.name||"",e.author=(c.authors||[]).join(", "),a=c.thumbnailImage}else if(o.VRM){let c=o.VRM.meta||{};e.title=c.title||"",e.author=c.author||"";let h=s.textures&&s.textures[c.texture];a=h?h.source:void 0}let l=a!=null&&s.images?s.images[a]:null;if(l&&l.bufferView!=null){let c=s.bufferViews[l.bufferView],h=new Uint8Array(n,r+(c.byteOffset||0),c.byteLength);e.thumb=new Blob([h.slice()],{type:l.mimeType||"image/png"})}}catch(t){console.warn("extractVrmInfo",t)}return e}async function Ou(){try{return(await Gl(["models"],"readonly",e=>Du(e.objectStore("models").getAll()))||[]).sort((e,t)=>(t.lastUsed||0)-(e.lastUsed||0))}catch(n){return console.warn("listModels",n),[]}}async function Hx(n,e){let t=yL(e),i=ML(e),s=Date.now();try{return await Gl(["models","blobs"],"readwrite",async r=>{let o=r.objectStore("models"),a=await Du(o.get(t)),l={id:t,fileName:n,title:i.title||a&&a.title||"",author:i.author||a&&a.author||"",thumb:i.thumb||a&&a.thumb||null,size:e.byteLength,addedAt:a?a.addedAt:s,lastUsed:s};return o.put(l),a||r.objectStore("blobs").put({id:t,data:e}),l})}catch(r){return console.warn("saveModel",r),{id:t,fileName:n,title:i.title,author:i.author,thumb:i.thumb,size:e.byteLength,unsaved:!0}}}async function _m(n){let e=await Gl(["blobs"],"readonly",t=>Du(t.objectStore("blobs").get(n)));return e?e.data:null}async function vm(n,e){try{await Gl(["models"],"readwrite",async t=>{let i=t.objectStore("models"),s=await Du(i.get(n));s&&i.put({...s,...e})})}catch(t){console.warn("updateModel",t)}}async function Vx(n){await Gl(["models","blobs"],"readwrite",e=>{e.objectStore("models").delete(n),e.objectStore("blobs").delete(n)})}var B=n=>document.getElementById(n),Ti=B("canvas"),xm=B("status"),EL=B("empty"),zx=B("model-info"),ms=["library","expr","motion","pose","settings","choose","studio","duo","game"].map(n=>B(`${n}-panel`)),Vs=window.AndroidBridge,xa=new Jh({canvas:Ti,antialias:!0,alpha:!1,preserveDrawingBuffer:!0});xa.setPixelRatio(Math.min(window.devicePixelRatio,2));xa.outputColorSpace=Nt;var pn=new Ga,Wu=[2830138,15921906,16770284,45376,0],ql=0;pn.background=new _e(Wu[ql]);var Mt=new en(30,1,.05,100);Mt.position.set(0,1.3,3);var wt=new ru(Mt,Ti);wt.target.set(0,1,0);wt.enableDamping=!0;wt.dampingFactor=.1;wt.screenSpacePanning=!0;wt.minDistance=.2;wt.maxDistance=20;wt.autoRotateSpeed=1.5;wt.update();var dr=new nl(16777215,6710903,1.2);pn.add(dr);var Fm=new Nr(16777215,1.8);Fm.position.set(1,2,2);pn.add(Fm);var da=new hl(10,20,8947848,4473924);da.material.transparent=!0;da.material.opacity=.5;pn.add(da);var Zl=new tu;Zl.register(n=>new Lv(n));Zl.register(n=>new ix(n));var Ae=null,Un=null,zi=null,mn=null,Xu=null,Gx=new al,SL=0,Gi={blink:!0,lookAt:!0,talk:!1},qu={pos:new w(0,1.3,3),target:new w(0,1,0)},gn=un[0],fa=null,Zr=0,td=0,fr=1,ua=1,Yu="auto",hi=null,ps={},pa=Jp[0][0],ju={},qr=null,Yr={},Bu={},ym=2+Math.random()*3,hr=-1,Mm=0,Rm={};function ft(n,e=!1){xm.textContent=n||"",xm.classList.toggle("error",e),xm.hidden=!n,n&&!e&&!n.endsWith("\u2026")&&(clearTimeout(ft._t),ft._t=setTimeout(()=>ft(""),1800))}function iy(){let n=window.innerWidth,e=window.innerHeight;xa.setSize(n,e,!1),Mt.aspect=n/e,Mt.updateProjectionMatrix()}window.addEventListener("resize",iy);iy();function bL(){Ae&&(zi&&(zi.stopAllAction(),zi=null,mn=null),la.clear(),pn.remove(Ae.scene),In.deepDispose(Ae.scene),Ae=null)}async function ma(n,e="",t="vrm"){try{let i=await gx(n,e,t,ft);if(i.kind==="vrma"){let r=0;return i.files.length>1&&(r=await AL(i.files.map(o=>o.name),"vrma"),r<0)?ft(""):oy(i.files[r].data)}ft("\u30E2\u30C7\u30EB\u3092\u4FDD\u5B58\u4E2D\u2026");let s=[];for(let r of i.files)s.push(await Hx(r.name,r.data));if(s.length===1)return ry(i.files[0].data,s[0]);ft(""),await Ma(s.map(r=>r.id),`ZIP\u304B\u3089 ${s.length} \u4F53\u306E\u30E2\u30C7\u30EB\u3092\u8FFD\u52A0\u3057\u307E\u3057\u305F\u3002\u8868\u793A\u3059\u308B\u30E2\u30C7\u30EB\u3092\u30BF\u30C3\u30D7\u3057\u3066\u304F\u3060\u3055\u3044\u3002`)}catch(i){console.error(i),ft("\u8AAD\u307F\u8FBC\u307F\u5931\u6557: "+(i&&i.message?i.message:i),!0)}}async function sy(n){try{ft("VRM\u3092\u8AAD\u307F\u8FBC\u307F\u4E2D\u2026");let e=await _m(n.id);if(!e)throw new Error("\u4FDD\u5B58\u30C7\u30FC\u30BF\u304C\u898B\u3064\u304B\u308A\u307E\u305B\u3093");vm(n.id,{lastUsed:Date.now()}),await ry(e,n)}catch(e){console.error(e),ft("\u8AAD\u307F\u8FBC\u307F\u5931\u6557: "+(e&&e.message?e.message:e),!0)}}var Kr=null;async function ry(n,e){ft("VRM\u3092\u8AAD\u307F\u8FBC\u307F\u4E2D\u2026");try{let t=await Zl.parseAsync(n,""),i=t.userData.vrm;if(!i)throw new Error("VRM\u30C7\u30FC\u30BF\u304C\u898B\u3064\u304B\u308A\u307E\u305B\u3093\uFF08\u901A\u5E38\u306EglTF/GLB\u306E\u53EF\u80FD\u6027\u304C\u3042\u308A\u307E\u3059\uFF09");if(bL(),In.removeUnnecessaryVertices(t.scene),In.combineSkeletons(t.scene),In.rotateVRM0(i),i.scene.traverse(r=>{r.frustumCulled=!1}),i.lookAt){let r=new xu(i.lookAt);r.name="lookAtQuaternionProxy",i.scene.add(r),i.lookAt.target=Mt}Ae=i,Zu=Ae.scene.rotation.y,Kr=e?e.id:null;let s=Ae.humanoid.getNormalizedBoneNode("hips");Un=s?s.position.clone():null,pn.add(Ae.scene),Jl(),ya(),FL(),wL(e?e.fileName:""),EL.hidden=!0,ft(""),ms.forEach(r=>r.hidden=!0),e&&!e.thumb&&!e.unsaved&&setTimeout(()=>TL(e),900),Xn.onModelLoaded(Kr),Xu&&await oy(Xu,!0)}catch(t){console.error(t),ft("\u8AAD\u307F\u8FBC\u307F\u5931\u6557: "+(t&&t.message?t.message:t),!0)}}async function TL(n){if(!Ae||Kr!==n.id)return;let e=Ae.humanoid.getNormalizedBoneNode("head");if(!e)return;let t=Mt.position.clone(),i=wt.target.clone(),s=e.getWorldPosition(new w);s.y+=.04,Mt.position.set(s.x,s.y+.02,s.z+1),Mt.lookAt(s),xa.render(pn,Mt);let r=Math.min(Ti.width,Ti.height),o=document.createElement("canvas");o.width=o.height=256,o.getContext("2d").drawImage(Ti,(Ti.width-r)/2,(Ti.height-r)/2,r,r,0,0,256,256),Mt.position.copy(t),wt.target.copy(i),wt.update();let a=await new Promise(l=>o.toBlob(l,"image/jpeg",.85));a&&(n.thumb=a,await vm(n.id,{thumb:a}))}async function oy(n,e=!1){if(!Ae){ft("\u5148\u306BVRM\u30E2\u30C7\u30EB\u3092\u958B\u3044\u3066\u304F\u3060\u3055\u3044",!0);return}e||ft("\u30A2\u30CB\u30E1\u30FC\u30B7\u30E7\u30F3\u3092\u8AAD\u307F\u8FBC\u307F\u4E2D\u2026");try{let t=await Zl.parseAsync(n,""),i=t.userData.vrmAnimations&&t.userData.vrmAnimations[0];if(!i)throw new Error("VRMA\u30A2\u30CB\u30E1\u30FC\u30B7\u30E7\u30F3\u304C\u898B\u3064\u304B\u308A\u307E\u305B\u3093");let s=nx(i,Ae);zi||(zi=new ll(Ae.scene)),zi.stopAllAction(),mn=zi.clipAction(s),mn.play(),Xu=n,Ea(),ft("")}catch(t){console.error(t),ft("\u30A2\u30CB\u30E1\u30FC\u30B7\u30E7\u30F3\u8AAD\u307F\u8FBC\u307F\u5931\u6557: "+(t&&t.message?t.message:t),!0)}}function nd(){zi&&zi.stopAllAction(),mn=null,Xu=null,Ea()}function ya(){Ae.humanoid.resetNormalizedPose(),Ae.update(0);let n=new Hn().setFromObject(Ae.scene);xt.vrm&&n.expandByObject(xt.vrm.scene);let e=n.getSize(new w),t=n.getCenter(new w),i=e.y||1.6,s=Math.tan(ke.degToRad(Mt.fov/2)),r=i*.6/s,a=(xt.vrm?e.x+.6:Math.max(i*.35,.4))*.6/(s*Mt.aspect),l=Math.max(r,a);qu.target.set(t.x,t.y,t.z),qu.pos.set(t.x,t.y+i*.05,t.z+l),Qr()}function Qr(){Mt.position.copy(qu.pos),wt.target.copy(qu.target),wt.update()}function ay(n){if(!Ae)return;let e=Ae.humanoid.getNormalizedBoneNode(n==="face"?"head":"chest")||Ae.humanoid.getNormalizedBoneNode("spine");if(!e)return;let t=e.getWorldPosition(new w);n==="face"&&(t.y+=.06);let i=n==="face"?.75:1.6;wt.target.copy(t),Mt.position.set(t.x,t.y+.02,t.z+i),wt.update()}function wL(n){let e=Ae.meta||{},t=e.name||e.title||n||"(\u7121\u984C)",i=e.authors?e.authors.join(", "):e.author||"",s=e.metaVersion==="1"?"VRM 1.0":"VRM 0.x";zx.innerHTML="";let r=(o,a)=>{if(!a)return;let l=document.createElement("div"),c=document.createElement("b");c.textContent=o+": ",l.append(c,document.createTextNode(a)),zx.append(l)};r("\u540D\u524D",t),r("\u4F5C\u8005",i),r("\u5F62\u5F0F",s),r("\u30E9\u30A4\u30BB\u30F3\u30B9",e.licenseUrl||e.licenseName||"")}function AL(n,e){return new Promise(t=>{let i=B("choose-panel"),s=B("choose-list");B("choose-title").textContent=e==="vrma"?"\u3069\u306E\u30A2\u30CB\u30E1\u30FC\u30B7\u30E7\u30F3\u3092\u958B\u304D\u307E\u3059\u304B\uFF1F":"\u3069\u306E\u30E2\u30C7\u30EB\u3092\u958B\u304D\u307E\u3059\u304B\uFF1F",s.innerHTML="";let r=o=>{i.hidden=!0,t(o)};n.forEach((o,a)=>{let l=document.createElement("button");l.className="choose-item",l.textContent=o,l.addEventListener("click",()=>r(a)),s.append(l)}),B("choose-cancel").onclick=()=>r(-1),ms.forEach(o=>o.hidden=!0),i.hidden=!1})}var Em=B("lib-grid"),ha=!1,ga=!1,id=new Map,Wx=new Map;function RL(n){if(!n.thumb)return null;let e=Wx.get(n.id);if(e&&e.blob===n.thumb)return e.url;e&&URL.revokeObjectURL(e.url);let t=URL.createObjectURL(n.thumb);return Wx.set(n.id,{blob:n.thumb,url:t}),t}async function Bm(n=[]){let e=await Ou();for(let i of e)id.set(i.id,i);n.length&&e.sort((i,s)=>n.includes(s.id)-n.includes(i.id)),Em.innerHTML="";let t=document.createElement("button");t.className="lib-card lib-add",t.innerHTML='<div class="lib-thumb">\uFF0B</div><div class="lib-name">\u30D5\u30A1\u30A4\u30EB\u304B\u3089\u8FFD\u52A0<br><small>.vrm / .zip</small></div>',t.addEventListener("click",()=>Qm("vrm")),Em.append(t);for(let i of e){let s=document.createElement("button");s.className="lib-card",i.id===Kr&&s.classList.add("current"),n.includes(i.id)&&s.classList.add("new");let r=document.createElement("div");r.className="lib-thumb";let o=RL(i);if(o){let l=document.createElement("img");l.src=o,l.alt="",r.append(l)}else r.textContent="\u{1F464}";let a=document.createElement("div");if(a.className="lib-name",a.textContent=i.title||i.fileName||"(\u7121\u984C)",s.append(r,a),ha){let l=document.createElement("div");l.className="lib-del",l.textContent="\u{1F5D1}",s.append(l)}s.addEventListener("click",async()=>{if(ha){confirm(`\u300C${a.textContent}\u300D\u3092\u4E00\u89A7\u304B\u3089\u524A\u9664\u3057\u307E\u3059\u304B\uFF1F`)&&(await Vx(i.id),Bm());return}if(ga){ga=!1,VL(i);return}sy(i)}),Em.append(s)}return e}async function Ma(n=[],e=""){e||(ga=!1);let t=B("lib-note");t.textContent=e,t.hidden=!e,await Bm(n),ms.forEach(i=>i.hidden=!0),B("library-panel").hidden=!1}B("btn-lib-duo").addEventListener("click",()=>{if(!Ae)return ft("\u5148\u306B\u30E1\u30A4\u30F3\u306E\u30E2\u30C7\u30EB\u3092\u958B\u3044\u3066\u304F\u3060\u3055\u3044",!0);if(xt.vrm)return rd();ga=!0,Ma([],"\u{1F46F} 2\u4F53\u30E2\u30FC\u30C9\uFF1A\u76F8\u65B9\u306B\u3059\u308B\u30E2\u30C7\u30EB\u3092\u30BF\u30C3\u30D7\u3057\u3066\u304F\u3060\u3055\u3044\uFF08\u540C\u3058\u30E2\u30C7\u30EB\u3067\u3082OK\uFF09")});B("btn-lib-edit").addEventListener("click",n=>{ha=!ha,n.target.textContent=ha?"\u5B8C\u4E86":"\u6574\u7406",B("library-panel").classList.toggle("editing",ha),Bm()});var Xx=new Ut,Lm=new ie,LL=new ie,CL=new ie;function qx(n,e){let t=new hs;t.h=Un?Un.y:.9,t.tickle=gr,t.tk=Yt,t.tkr=jl,t.jkHand=Ay,n.fn(t,e),Yu!=="auto"&&t.hand("both",Yu);for(let i of["left","right"])t.hands[i]&&Eu(t,i,t.hands[i]);return t}function Xl(n,e){return n.isQuaternion?e.copy(n):(Xx.set(n[0],n[1],n[2],"XYZ"),e.setFromEuler(Xx))}function IL(n){let e=Ae.humanoid,t=!!mn,i=new Map,s=[0,0,0],r={};if(!t){e.resetNormalizedPose();let l=qx(gn,Zr),c=null;fa&&fr<1&&(c=qx(fa,td));let h=ly(fr),d=new Set([...l.rot.keys(),...c?c.rot.keys():[]]);for(let u of d){let f=l.rot.has(u)?Xl(l.rot.get(u),new ie):new ie;if(c){let p=c.rot.has(u)?Xl(c.rot.get(u),LL):CL.identity();f.copy(p.clone().slerp(f,h))}i.set(u,f)}s=l.hips.map((u,f)=>c?c.hips[f]+(u-c.hips[f])*h:u),Cm=l.fx,r=Yx(l.expr,h),c&&jr(r,Yx(c.expr,1-h))}if(hi){hi.t+=n;let l=Math.sin(Math.min(1,hi.t/hi.dur)*Math.PI),c=new hs;hi.fn(c,l),!t&&gn.mirrorReactions&&Kp(c);for(let[h,d]of c.rot){let u=i.get(h)||Im(h);u&&i.set(h,u.clone().multiply(Xl(d,Lm)))}s=s.map((h,d)=>h+c.hips[d]),jr(r,c.expr),hi.t>=hi.dur&&(hi=null)}PL(i,r);for(let[l,c]of Object.entries(ps)){if(!c[0]&&!c[1]&&!c[2])continue;let h=i.get(l)||Im(l);if(!h)continue;let d=Xl(c.map(ke.degToRad),Lm);i.set(l,h.clone().multiply(d))}let o=km()&&!t;for(let[l,c]of i){let h=e.getNormalizedBoneNode(l);h&&(h.quaternion.copy(c),o&&(h.quaternion.x*=-1,h.quaternion.z*=-1))}let a=e.getNormalizedBoneNode("hips");if(a&&Un&&!t){let l=o?-1:1;a.position.set(Un.x+l*s[0],Un.y+s[1],Un.z+l*s[2])}return r}function km(){return!!Ae&&Ae.meta&&Ae.meta.metaVersion==="0"}var Cm={},Hm=0,aa=null;function PL(n,e){if(!aa)return;let t=(aa.until-performance.now())/1e3;if(t<=0){aa=null;return}let i=Math.min(1,t/.4),s=new hs;aa.kind==="pet"?(s.add("neck",.06*i,0,.08*i),s.add("head",.08*i,0,.12*i),s.face("relaxed",.75*i),s.face("happy",.35*i),s.face("blink",.45*i)):aa.kind==="angry"&&(s.add("head",-.06*i,.15*i,0),s.add("spine",0,.12*i,0),s.face("angry",1*i),s.face("ou",.5*i));for(let[r,o]of s.rot){let a=n.get(r)||Im(r);a&&n.set(r,a.clone().multiply(Xl(o,Lm)))}jr(e,s.expr)}function NL(){if(!Ae)return null;let n=Ae.humanoid.getNormalizedBoneNode("head");if(!n)return null;let e=n.getWorldPosition(new w);return e.y+=.24,e.project(Mt),e.z>1?null:{x:(e.x+1)/2*window.innerWidth,y:(1-e.y)/2*window.innerHeight}}function UL(n,e){if(!Ae||mn)return;let t=[...un,...Bl].find(s=>s.id===n);if(!t||t===gn)return;let i=gn;_n(t),setTimeout(()=>{gn===t&&_n(i)},e*1e3)}var Xn=new Nu({headScreenPos:NL,playOneShot:UL,talk:n=>Hm=performance.now()+n*1e3,mood:(n,e)=>aa={kind:n,until:performance.now()+e*1e3}}),la=new Map;function DL(){let n=new Set,e=fr<.5&&fa?fa:gn;if(Ae&&!mn&&e.props)for(let[i,s]of e.props)n.add(`${i}:${s}`);for(let[i,s]of la)n.has(i)||(s.parent&&s.parent.remove(s),la.delete(i));for(let i of n){if(la.has(i))continue;let[s,r]=i.split(":"),o=Ae.humanoid.getNormalizedBoneNode(s);if(!o)continue;let a=new at;km()&&(a.rotation.y=Math.PI),a.add(Lu(r,s.startsWith("left")?"left":"right")),o.add(a),la.set(i,a)}let t=Cm&&Cm.flash||[];for(let[i,s]of la){let r=s.getObjectByName("flash");r&&(r.visible=t.includes(i.split(":")[0]),r.visible&&(r.rotation.x=Math.random()*Math.PI))}}function Im(n){let e=Ae.humanoid.getNormalizedBoneNode(n);return e?e.quaternion.clone():null}function ly(n){return n=Math.min(1,Math.max(0,n)),n*n*(3-2*n)}function Yx(n,e){let t={};for(let i in n)t[i]=n[i]*e;return t}function jr(n,e){for(let t in e)n[t]=Math.max(n[t]||0,e[t]);return n}function cy(){let n=Ae&&Ae.expressionManager;return n?n.expressions.map(e=>e.expressionName):[]}function OL(n,e){let t=Ae.expressionManager;if(!t)return;let i=cy(),s={};if(Gi.talk||performance.now()<Hm){if(Mm-=n,Mm<=0){Mm=.08+Math.random()*.14;let c=Su[Math.floor(Math.random()*Su.length)][0];Rm=Math.random()<.2?{}:{[c]:.5+Math.random()*.5}}s=Rm}let r={};jr(r,ju),qr&&(r[qr]=1),jr(r,Yr),jr(r,e),jr(r,s);let o=1-Math.exp(-n*14);for(let c of i){let h=Bu[c]||0;Bu[c]=h+((r[c]||0)-h)*o}let a=0,l=(r.blink||0)>.1||(r.blinkLeft||0)>.1||(r.blinkRight||0)>.1;Gi.blink&&!l&&(hr<0?(ym-=n,ym<=0&&(hr=0)):(hr+=n/.15,a=hr<.5?hr*2:Math.max(0,2-hr*2),hr>=1&&(hr=-1,ym=2+Math.random()*4,a=0)));for(let c of i){let h=Bu[c]||0;c==="blink"&&(h=Math.max(h,a)),t.setValue(c,Math.min(1,h))}}function hy(){requestAnimationFrame(hy),Gx.update();let n=Math.min(Gx.getDelta(),.1);if(SL+=n,wt.update(),Ae){let e=n*XL(n);Zr+=e*ua,td+=e*ua,fr<1&&(fr=Math.min(1,fr+e/.35));let t=xt.vrm&&Sn.layout==="face";Ae.lookAt&&(Ae.lookAt.target=t?xt.headNode():Gi.lookAt?Mt:null),zi&&mn&&(mn.timeScale=ua,zi.update(n));let i=IL(e);DL(),Xn.update(n),mC(n),zL(e,n),OL(n,i),Ae.update(n)}xa.render(pn,Mt)}hy();function ui(n,e,t=""){let i=document.createElement("button");return i.className="chip "+t,i.innerHTML=n,i.addEventListener("click",e),i}function Kl(n,e){n.querySelectorAll(".chip").forEach(t=>t.classList.toggle("active",t===e))}function FL(){let n=new Set(cy()),e=B("expr-presets");e.innerHTML="";for(let s of ax){let r=Object.keys(s.w);if(r.length&&!r.some(a=>n.has(a)))continue;let o=ui(`<span class="ic">${s.icon}</span>${s.label}`,()=>{ju={...s.w},Kl(e,o)});r.length||o.classList.add("active"),e.append(o)}ju={};let t=B("mouth-presets");t.innerHTML="",qr=null;for(let[s,r]of Su){if(!n.has(s))continue;let o=ui(r,()=>{qr=qr===s?null:s,t.querySelectorAll(".chip").forEach(a=>a.classList.toggle("active",a===o&&qr===s))},"round");t.append(o)}let i=B("expr-list");i.innerHTML="";for(let s in Yr)delete Yr[s];for(let s of n){let r=document.createElement("label");r.className="expr-row";let o=document.createElement("span");o.textContent=s;let a=document.createElement("input");a.type="range",a.min="0",a.max="1",a.step="0.01",a.value="0",a.addEventListener("input",()=>{let l=parseFloat(a.value);l>0?Yr[s]=l:delete Yr[s]}),r.append(o,a),i.append(r)}}B("btn-expr-reset").addEventListener("click",()=>{ju={},qr=null;for(let e in Yr)delete Yr[e];B("expr-list").querySelectorAll("input[type=range]").forEach(e=>e.value="0"),B("mouth-presets").querySelectorAll(".chip").forEach(e=>e.classList.remove("active"));let n=B("expr-presets").querySelector(".chip");n&&Kl(B("expr-presets"),n)});var uy=B("motion-list");function _n(n){mn&&nd(),n!==gn&&(fa=gn,td=Zr,gn=n,Zr=0,fr=0,Ea())}for(let n of un){let e=ui(`<span class="ic">${n.icon}</span>${n.label}`,()=>_n(n));e.dataset.id=n.id,uy.append(e)}for(let n of Bl){let e=ui(`<span class="ic">${n.icon}</span>${n.label}`,()=>_n(n));e.dataset.id=n.id,B("action-list").append(e)}function Ea(){for(let e of[uy,B("action-list"),B("mymotion-list")])e.querySelectorAll(".chip").forEach(t=>t.classList.toggle("active",!mn&&t.dataset.id===gn.id));let n=!mn&&gn.custom&&!gn.preview;B("btn-edit-mymotion").hidden=!n,B("btn-stop-anim").hidden=!mn,B("vrma-state").textContent=mn?"\u25B6 VRMA\u518D\u751F\u4E2D":""}Ea();B("opt-speed").addEventListener("input",n=>{ua=parseFloat(n.target.value),B("speed-val").textContent=ua.toFixed(1)+"x"});var $u=B("hand-shapes");for(let[n,e]of rx){let t=ui(e,()=>{Yu=n,Kl($u,t)});n==="auto"&&t.classList.add("active"),$u.append(t)}var Pm=B("pose-bones"),dy=[0,1,2].map(n=>B(`pose-${"xyz"[n]}`));function Sa(){let n=ps[pa]||[0,0,0];dy.forEach((e,t)=>{e.value=String(n[t]),B(`pose-${"xyz"[t]}-val`).textContent=Math.round(n[t])+"\xB0"}),Pm.querySelectorAll(".chip").forEach(e=>{let t=ps[e.dataset.bone];e.classList.toggle("edited",!!t&&(t[0]||t[1]||t[2]))})}for(let[n,e]of Jp){let t=ui(e,()=>{pa=n,Kl(Pm,t),Sa()});t.dataset.bone=n,n===pa&&t.classList.add("active"),Pm.append(t)}dy.forEach((n,e)=>{n.addEventListener("input",()=>{let t=ps[pa]||(ps[pa]=[0,0,0]);t[e]=parseFloat(n.value),Sa()})});B("btn-pose-bone-reset").addEventListener("click",()=>{delete ps[pa],Sa()});B("btn-pose-reset").addEventListener("click",()=>{for(let n in ps)delete ps[n];Sa()});Sa();var fy="vrmviewer.myMotions",ds=[];try{ds=JSON.parse(localStorage.getItem(fy)||"[]")}catch{ds=[]}function py(){try{localStorage.setItem(fy,JSON.stringify(ds))}catch{ft("\u4FDD\u5B58\u3067\u304D\u307E\u305B\u3093\u3067\u3057\u305F\uFF08\u5BB9\u91CF\u4E0D\u8DB3\u306E\u53EF\u80FD\u6027\uFF09",!0)}}function my(){let n=Ae.humanoid,e=km(),t={};for(let o of Object.keys(n.humanBones)){let a=n.getNormalizedBoneNode(o);if(!a)continue;let l=a.quaternion,c=[l.x,l.y,l.z,l.w];e&&(c[0]=-c[0],c[2]=-c[2]),!(Math.abs(c[3])>.99999)&&(t[o]=c.map(h=>Math.round(h*1e4)/1e4))}let i=n.getNormalizedBoneNode("hips"),s=[0,0,0];i&&Un&&(s=[i.position.x-Un.x,i.position.y-Un.y,i.position.z-Un.z],e&&(s[0]=-s[0],s[2]=-s[2]),s=s.map(o=>Math.round(o*1e4)/1e4));let r={};for(let[o,a]of Object.entries(Bu))a>.02&&(r[o]=Math.round(a*100)/100);return{rot:t,hips:s,expr:r,dur:.6}}var Sm=new ie,bm=new ie;function Nm(n,e,t,i){let s=new Set([...Object.keys(e.rot),...Object.keys(t.rot)]);for(let o of s){let a=e.rot[o],l=t.rot[o];a?Sm.set(a[0],a[1],a[2],a[3]):Sm.identity(),l?bm.set(l[0],l[1],l[2],l[3]):bm.identity(),n.setQ(o,Sm.clone().slerp(bm,i))}n.move(...[0,1,2].map(o=>e.hips[o]+(t.hips[o]-e.hips[o])*i));let r=new Set([...Object.keys(e.expr),...Object.keys(t.expr)]);for(let o of r){let a=(e.expr[o]||0)+((t.expr[o]||0)-(e.expr[o]||0))*i;a>.01&&n.face(o,a)}}var jx=.15;function BL(n,e,t,i){let s=e.length;if(!s)return;if(s===1)return Nm(n,e[0],e[0],0);let r=[];for(let l=0;l<(i?s:s-1);l++)r.push([e[l],e[(l+1)%s]]);let o=r.reduce((l,[,c])=>l+c.dur+jx,0),a=i?t%o:Math.min(t,o);for(let[l,c]of r){let h=c.dur+jx;if(a<=h||r[r.length-1][1]===c){let d=ly(Math.min(1,a/Math.max(.01,c.dur)));return Nm(n,l,c,d)}a-=h}}function gy(n,e=!1){return{id:e?"_studio":"my:"+n.id,label:n.name,icon:"\u2B50",custom:n,preview:e,fn(t,i){BL(t,n.frames,i,n.loop!==!1)}}}function Vm(n){return{id:"_hold",label:"",icon:"",fn:e=>Nm(e,n,n,0)}}function wi(n){mn&&nd(),fa=gn,td=Zr,gn=n,Zr=0,fr=0,Ea()}var st={id:null,name:"",frames:[],loop:!0},Ht=-1;function sd(){for(let e in ps)delete ps[e];Yu="auto";let n=$u.querySelector(".chip");n&&Kl($u,n),Sa()}function _y(){if(!Ae)return ft("\u5148\u306B\u30E2\u30C7\u30EB\u3092\u958B\u3044\u3066\u304F\u3060\u3055\u3044",!0);let n=my();st.frames.push(n),Ht=st.frames.length-1,sd(),wi(Vm(n)),Wi(),ft(`\u30B3\u30DE ${st.frames.length} \u3092\u8FFD\u52A0\u3057\u307E\u3057\u305F`)}function Wi(){let n=B("studio-frames");n.innerHTML="",st.frames.forEach((t,i)=>{let s=ui(`<span class="ic">${i+1}</span>${t.dur.toFixed(1)}\u79D2`,()=>{Ht=i,sd(),wi(Vm(st.frames[i])),Wi()},"frame");i===Ht&&s.classList.add("active"),n.append(s)}),st.frames.length||(n.innerHTML='<div class="muted">\u307E\u3060\u30B3\u30DE\u304C\u3042\u308A\u307E\u305B\u3093</div>');let e=B("frame-tools");if(e.hidden=Ht<0||!st.frames[Ht],!e.hidden){let t=st.frames[Ht];B("frame-title").textContent=`\u30B3\u30DE ${Ht+1}\uFF08${Ht===0?"\u6700\u521D\u306E\u5F62":`\u524D\u306E\u30B3\u30DE\u304B\u3089 ${t.dur.toFixed(1)} \u79D2\u3067\u79FB\u52D5`}\uFF09`,B("frame-dur").value=String(t.dur),B("frame-dur-val").textContent=t.dur.toFixed(1)+"\u79D2"}B("studio-loop").checked=st.loop!==!1,B("studio-name").value=st.name||"",B("btn-studio-delete").hidden=!st.id,B("btn-pose-addframe").textContent=`\u{1F3AC} \u30B3\u30DE\u306B\u8FFD\u52A0${st.frames.length?`\uFF08${st.frames.length}\uFF09`:""}`}function zm(n){n&&(st=JSON.parse(JSON.stringify(n)),Ht=st.frames.length?0:-1),Wi(),ms.forEach(e=>e.hidden=!0),B("studio-panel").hidden=!1}function Gm(){let n=B("mymotion-list");n.innerHTML="";for(let e of ds){let t=ui(`<span class="ic">\u2B50</span>${kL(e.name)}`,()=>_n(gy(e)));t.dataset.id="my:"+e.id,n.append(t)}n.append(ui('<span class="ic">\u{1F3AC}</span>\u3064\u304F\u308B',()=>zm(st.frames.length?null:{id:null,name:"",frames:[],loop:!0}))),Ea()}function kL(n){return String(n).replace(/[&<>"']/g,e=>({"&":"&amp;","<":"&lt;",">":"&gt;",'"':"&quot;","'":"&#39;"})[e])}B("btn-frame-add").addEventListener("click",_y);B("btn-pose-addframe").addEventListener("click",_y);B("btn-pose-studio").addEventListener("click",()=>zm());B("btn-goto-pose").addEventListener("click",()=>Jm(B("pose-panel")));B("frame-dur").addEventListener("input",n=>{let e=st.frames[Ht];e&&(e.dur=parseFloat(n.target.value),Wi())});B("btn-frame-overwrite").addEventListener("click",()=>{let n=st.frames[Ht];!n||!Ae||(st.frames[Ht]={...my(),dur:n.dur},sd(),wi(Vm(st.frames[Ht])),Wi(),ft(`\u30B3\u30DE ${Ht+1} \u3092\u4E0A\u66F8\u304D\u3057\u307E\u3057\u305F`))});B("btn-frame-dup").addEventListener("click",()=>{let n=st.frames[Ht];n&&(st.frames.splice(Ht+1,0,JSON.parse(JSON.stringify(n))),Ht++,Wi())});B("btn-frame-del").addEventListener("click",()=>{Ht<0||(st.frames.splice(Ht,1),Ht=Math.min(Ht,st.frames.length-1),Wi())});B("studio-loop").addEventListener("change",n=>st.loop=n.target.checked);B("btn-studio-play").addEventListener("click",()=>{if(st.frames.length<2)return ft("\u30B3\u30DE\u30922\u3064\u4EE5\u4E0A\u8FFD\u52A0\u3057\u3066\u304F\u3060\u3055\u3044",!0);sd(),wi(gy(st,!0))});B("btn-studio-save").addEventListener("click",()=>{if(st.frames.length<2)return ft("\u30B3\u30DE\u30922\u3064\u4EE5\u4E0A\u8FFD\u52A0\u3057\u3066\u304F\u3060\u3055\u3044",!0);st.name=B("studio-name").value.trim()||`\u30DE\u30A4\u30E2\u30FC\u30B7\u30E7\u30F3${ds.length+1}`,st.id||(st.id=Date.now().toString(36));let n=JSON.parse(JSON.stringify(st)),e=ds.findIndex(t=>t.id===n.id);e>=0?ds[e]=n:ds.push(n),py(),Gm(),Wi(),ft(`\u300C${n.name}\u300D\u3092\u4FDD\u5B58\u3057\u307E\u3057\u305F\uFF08\u30E2\u30FC\u30B7\u30E7\u30F3\u753B\u9762\u306E\u2B50\u304B\u3089\u518D\u751F\u3067\u304D\u307E\u3059\uFF09`)});B("btn-studio-new").addEventListener("click",()=>{st.frames.length&&!confirm("\u4F5C\u308A\u304B\u3051\u306E\u30E2\u30FC\u30B7\u30E7\u30F3\u3092\u9589\u3058\u3066\u3001\u65B0\u3057\u304F\u4F5C\u308A\u307E\u3059\u304B\uFF1F")||(st={id:null,name:"",frames:[],loop:!0},Ht=-1,Wi())});B("btn-studio-delete").addEventListener("click",()=>{!st.id||!confirm(`\u300C${st.name}\u300D\u3092\u524A\u9664\u3057\u307E\u3059\u304B\uFF1F`)||(ds=ds.filter(n=>n.id!==st.id),py(),st={id:null,name:"",frames:[],loop:!0},Ht=-1,Gm(),Wi())});B("btn-edit-mymotion").addEventListener("click",()=>{gn.custom&&zm(gn.custom)});Gm();Wi();var xt=new Cu(pn),Zu=0,Sn={layout:"side",mode:"sync",motion:un[0]},HL=()=>[...un,...Bl];function Jl(){if(!Ae)return;if(!xt.vrm){Ae.scene.position.set(0,0,0),Ae.scene.rotation.y=Zu;return}let n=Sn.layout==="face",e=n?.5:.42;Ae.scene.position.set(-e,0,0),Ae.scene.rotation.y=Zu+(n?Math.PI/2:0),xt.place(e,n?-Math.PI/2:0)}async function VL(n){if(!Ae)return ft("\u5148\u306B\u30E1\u30A4\u30F3\u306E\u30E2\u30C7\u30EB\u3092\u958B\u3044\u3066\u304F\u3060\u3055\u3044",!0);try{ft("\u76F8\u65B9\u3092\u8AAD\u307F\u8FBC\u307F\u4E2D\u2026");let e=await _m(n.id);if(!e)throw new Error("\u4FDD\u5B58\u30C7\u30FC\u30BF\u304C\u898B\u3064\u304B\u308A\u307E\u305B\u3093");await xt.load(Zl,e,n,Mt),xt.setMotion(Sn.motion),Jl(),ya(),ft(""),B("btn-duo").hidden=!1,rd()}catch(e){console.error(e),ft("\u76F8\u65B9\u306E\u8AAD\u307F\u8FBC\u307F\u5931\u6557: "+(e&&e.message?e.message:e),!0)}}function vy(){D&&od(),xt.dispose(),B("btn-duo").hidden=!0,Jl(),ya(),ms.forEach(n=>n.hidden=!0)}function zL(n,e=n){if(!xt.vrm)return;let t=Sn.layout==="face",i={speed:ua,lookTarget:t?Ae.humanoid.getNormalizedBoneNode("head"):Mt};!D&&!mn&&Sn.mode!=="own"&&(i.motion=gn,i.time=Zr,i.mirror=Sn.mode==="mirror"),xt.update(n,i),D&&JL(n,e)}function ku(){let n=B("duo-layout");n.innerHTML="";for(let[i,s]of[["side","\u{1F46D} \u6A2A\u306B\u4E26\u3076"],["face","\u{1F91D} \u5411\u304B\u3044\u5408\u3046"]]){let r=ui(s,()=>{Sn.layout=i,Jl(),ya(),ku()},"round");Sn.layout===i&&r.classList.add("active"),n.append(r)}let e=B("duo-mode");e.innerHTML="";for(let[i,s]of[["sync","\u{1F501} \u30B7\u30F3\u30AF\u30ED"],["mirror","\u{1FA9E} \u30DF\u30E9\u30FC"],["own","\u{1F3B2} \u5225\u3005"]]){let r=ui(s,()=>{Sn.mode=i,i==="own"&&xt.setMotion(Sn.motion),ku()},"round");Sn.mode===i&&r.classList.add("active"),e.append(r)}B("duo-motions-wrap").hidden=Sn.mode!=="own";let t=B("duo-motions");if(Sn.mode==="own"){t.innerHTML="";for(let i of HL()){let s=ui(`<span class="ic">${i.icon}</span>${i.label}`,()=>{Sn.motion=i,xt.setMotion(i),ku()});Sn.motion===i&&s.classList.add("active"),t.append(s)}}}function rd(){ku(),ms.forEach(n=>n.hidden=!0),B("duo-panel").hidden=!1}function GL(n,e){if(!xt.vrm)return null;let t=new ye(n/window.innerWidth*2-1,-(e/window.innerHeight)*2+1);return ed.setFromCamera(t,Mt),ed.intersectObject(xt.vrm.scene,!0)[0]||null}var D=null,En=Gn,zs=new Au(pn),xy={...En.throw,kind:"normal",tier:0,hits:[{t:.28,dmg:15,throw:!0}]};function $x(n){let e=n===0?Un:xt.hipsRest;return e?e.y:.9}var WL=()=>($x(0)+$x(1))/2,Hs=n=>n===0?1:-1,Zx=n=>({x:n,y:0,vy:0,vx:0,air:!1,jump:!1,airAtk:!1,landUntil:0,downUntil:0,invulnUntil:0,act:null,stunUntil:0,inX:0,inY:0,crouch:!1,blocking:!1,blockShow:0,dashUntil:0,dashDir:0,pushV:0,combo:0,lastHit:0,cur:null}),Wm=()=>D.u/.9,pr=n=>n===0?Ae:xt.vrm,Kx={start0:["\u3044\u304F\u3088\uFF01","\u8CA0\u3051\u306A\u3044\u3088\uFF01","\u3088\u308D\u3057\u304F\u306D\uFF01","\u672C\u6C17\u3067\u3044\u304F\u304B\u3089\uFF01"],start1:["\u304B\u304B\u3063\u3066\u304D\u306A\u3055\u3044\uFF01","\u624B\u52A0\u6E1B\u3057\u306A\u3044\u304B\u3089\u306D\uFF01","\u52DD\u8CA0\u3060\u3088\uFF01","\u3044\u3064\u3067\u3082\u3069\u3046\u305E\uFF01"],thrown:["\u304D\u3083\u3063\uFF01","\u308F\u308F\u3063\uFF01","\u3046\u305D\u3063\uFF01"],combo:["\u307E\u3060\u307E\u3060\uFF01","\u3048\u3044\u3063\u3001\u3048\u3044\u3063\uFF01","\u305D\u308C\u305D\u308C\u3063\uFF01"],roundWin:["\u3088\u3057\u3063\uFF01","\u307E\u305A\u306F\u4E00\u672C\uFF01","\u3084\u3063\u305F\u30FC\uFF01"],roundLose:["\u3046\u3045\u2026","\u3044\u305F\u305F\u2026","\u304F\u3084\u3057\u3044\uFF5E\uFF01"],perfect:["\u30CE\u30FC\u30C0\u30E1\u30FC\u30B8\uFF01","\u304B\u3093\u307A\u304D\uFF01"],close:["\u3042\u3001\u3042\u3076\u306A\u304B\u3063\u305F\u2026\uFF01","\u304E\u308A\u304E\u308A\u30BB\u30FC\u30D5\uFF01"],matchWin:["\u308F\u305F\u3057\u306E\u52DD\u3061\uFF01\u270C","\u697D\u3057\u304B\u3063\u305F\uFF01\u307E\u305F\u904A\u307C\uFF01","\u3048\u3078\u3078\u3001\u5F37\u3044\u3067\u3057\u3087\uFF1F"],matchLose:["\u6B21\u306F\u8CA0\u3051\u306A\u3044\u304B\u3089\uFF01","\u3082\u3046\u4E00\u56DE\uFF01\u3082\u3046\u4E00\u56DE\uFF01","\u3046\u3045\u2026\u5F37\u3059\u304E\u2026"],timeWin:["\u6642\u9593\u5207\u308C\uFF5E\uFF01\u308F\u305F\u3057\u306E\u52DD\u3061\uFF01"],timeLose:["\u3048\u30FC\u3001\u6642\u9593\u5207\u308C\uFF01\uFF1F"]},_a=n=>Kx[n][Math.floor(Math.random()*Kx[n].length)];function Ku(n,e){return n&&(n.title||n.fileName)||e}function XL(n){return D?D.freeze>0?(D.freeze-=n,D.freeze<=0&&B("super-flash").classList.remove("on"),0):D.hitStop>0?(D.hitStop-=n,0):D.slowmo>0?(D.slowmo-=n,.3):1:1}function Ju(){if(!xt.vrm)return ft("\u5148\u306B\u76F8\u65B9\u3092\u9078\u3093\u3067\u304F\u3060\u3055\u3044",!0);if(mn&&nd(),Vl(),D={u:WL(),wins:[0,0],round:0,autoStage:!1,sp:[0,0],clock:0,hitStop:0,freeze:0,slowmo:0,shake:0,shakeOff:new w},qm==="none"){let t=Iu.filter(i=>i.id!=="none");ld(t[Math.floor(Math.random()*t.length)].id,!1),D.autoStage=!0}Sn.layout="face",Ae.scene.rotation.y=Zu+Math.PI/2,ms.forEach(t=>t.hidden=!0),B("battle-result").hidden=!0,B("battle-hud").hidden=!1,B("battle-pad").hidden=!1,document.body.classList.add("in-battle"),B("hp-name-0").textContent=Ku(id.get(Kr),"\u3042\u306A\u305F"),B("hp-name-1").textContent=Ku(xt.rec,"\u3042\u3044\u3066"),B("btn-mute").textContent=Ru()?"\u{1F507}":"\u{1F50A}";let e=B("battle-help");e.hidden=!1,clearTimeout(Ju._t),Ju._t=setTimeout(()=>e.hidden=!0,8e3),yy()}function yy(){let n=D.u;D.round++,D.hp=[100,100],D.f=[Zx(-.75*n),Zx(.75*n)],D.over=!1,D.frozen=!0,D.timer=60,D.firstHit=!1,D.projectiles&&D.projectiles.forEach(i=>i.obj.remove()),D.projectiles=[],D.cpu={next:2600,blockUntil:0,queue:[],seen:new Set},D.clock=0,hi=null,xt.reaction=null,zs.clear(),My(),ya(),D.camX=wt.target.x,Jr(0,En.fight,!0),Jr(1,En.fight,!0),B("battle-result").hidden=!0;for(let i of[0,1])B(`hp-${i}`).style.width="100%",B(`hpt-${i}`).style.width="100%";ad();let e=D.wins[0]===1&&D.wins[1]===1;va(e?"FINAL ROUND":`ROUND ${D.round}`),Tt.bell();let t=D;setTimeout(()=>{D===t&&(mr(0,_a("start0")),setTimeout(()=>D===t&&mr(1,_a("start1")),500))},300),setTimeout(()=>{D===t&&(D.frozen=!1,va("FIGHT!"))},1500)}function od(){B("battle-hud").hidden=!0,B("battle-pad").hidden=!0,B("battle-result").hidden=!0,B("battle-help").hidden=!0,B("super-flash").classList.remove("on"),document.body.classList.remove("in-battle"),nC(),D&&(Mt.position.sub(D.shakeOff),D.projectiles.forEach(n=>n.obj.remove())),zs.clear(),D&&D.autoStage&&ld("none",!1),D=null,Jl(),ya(),_n(un[0]),xt.setMotion(Sn.motion)}function My(){Ae.scene.position.set(D.f[0].x,D.f[0].y,0),xt.place(D.f[1].x,-Math.PI/2,D.f[1].y)}function Jr(n,e,t=!1){let i=D.f[n];i.cur===e&&!t||(i.cur=e,n===0?t?wi(e):_n(e):xt.setMotion(e,t))}function Ey(n){let e=D.f[n],t=D.clock;e.act=null,e.blocking=!1,e.jump=!1,e.downUntil=t+1500,e.stunUntil=t+1500,e.invulnUntil=t+1700,Jr(n,En.down,!0)}function Tm(n,e){n.air=!0,n.jump=!1,n.vy=e*Wm(),n.stunUntil=D.clock+6e4}var Jx={L:.85,M:1,H:1.2};function qL(n,e){let t=D.f[n];if(e==="super")return D.sp[n]>=100&&!t.jump?{move:Nn.super,str:"H"}:null;if(e==="throw")return t.jump||t.crouch?null:{move:xy,str:"M"};if(e==="sp")return t.jump?null:t.inY<0?{move:Nn.shoryu,str:"M"}:t.inX>0?{move:Nn.tatsu,str:"M"}:{move:Nn.fireball,str:"M"};if(Nn[e]&&Nn[e].kind==="special")return t.jump?null:{move:Nn[e],str:"M"};let i=e[0];if(n===0&&!t.jump){if(e[1]==="P"&&wm("623"))return{move:Nn.shoryu,str:i};if(e[1]==="P"&&wm("236"))return{move:Nn.fireball,str:i};if(e[1]==="K"&&wm("214"))return{move:Nn.tatsu,str:i}}let s=(t.jump?"j_":t.crouch?"cr_":"st_")+e;return Nn[s]?{move:Nn[s],str:i}:null}function Wn(n,e){if(!D||D.over||D.frozen)return;let t=D.f[n],i=D.clock;if(t.air||t.downUntil>i||t.stunUntil>i)return;let s=qL(n,e);if(!s)return;let{move:r,str:o}=s;if(!(r===Nn.fireball&&D.projectiles.some(a=>a.owner===n))){if(t.act){let a=t.act.move,l=(i-t.act.t0)/1e3;if(!(t.act.landed&&l<a.dur*.95&&a.kind==="normal"&&a!==xy&&(r.kind!=="normal"||r.tier>a.tier&&!r.air&&!a.air)))return}if(!(r.air&&!t.jump)){if(t.jump){if(t.airAtk)return;t.airAtk=!0}if(r.kind==="super"?(D.sp[n]=0,$L(n,r)):r.kind==="special"&&(mr(n,`${r.label}\uFF01`,1.1),Tt.shout(),ZL(n,r.label)),t.blocking=!1,t.dashUntil=0,r.invuln&&(t.invulnUntil=i+r.invuln[1]*1e3),t.act={move:r,str:o,t0:i,hitIdx:0,landed:!1,fired:!1},Jr(n,r,!0),Tt.whoosh(r.tier||2),n===0&&r.hits.length){let a=D.f[1],l=a.x-t.x,c=r.hits[0].level;!r.hits[0].throw&&!a.act&&!a.jump&&a.stunUntil<i&&l<(r.range+.4)*D.u&&Math.random()<(r.kind!=="normal"?.45:.3)&&(D.cpu.blockUntil=i+r.dur*1e3+150,D.cpu.blockLow=c==="low"?Math.random()<.75:c==="overhead"?Math.random()<.2:Math.random()<.3)}ad()}}}function Hu(n,e){if(!D||D.over||D.frozen)return;let t=D.f[n],i=D.clock;if(t.act||t.jump||t.air||t.stunUntil>i||t.downUntil>i)return;t.dashUntil=i+200,t.dashDir=e,e<0&&(t.invulnUntil=i+120),Tt.dash();let s=Yl(pr(n),"hips");s&&Vi(s.x,s.y+40,e>0?"DASH":"BACK","dash")}function YL(n,e){let t=D.clock;return!(n.inX<0)||n.act||n.stunUntil>t||n.air||n.jump||n.downUntil>t?!1:n.crouch?e!=="overhead":e!=="low"}function jL(n,e){let t=pr(n),i=t&&(t.humanoid.getNormalizedBoneNode("chest")||t.humanoid.getNormalizedBoneNode("spine")),s=i?i.getWorldPosition(new w):new w(D.f[n].x,1,0);return s.x+=Math.sign(D.f[e].x-D.f[n].x)*.12,s.z+=.15,s}function Sy(n,e,t={}){let i=D.f[n],s=1-n,r=D.f[s],o=D.clock,a=D.u,l=Wm(),c=t.move||i.act&&i.act.move,h=t.str||i.act&&i.act.str||"M",d=Math.sign(r.x-i.x)||Hs(n),u=Yl(pr(s),"chest"),f=c.kind==="super"||c.kind==="special"?3:c.tier||2;if(r.downUntil>o||r.invulnUntil>o)return u&&!t.quiet&&Vi(u.x,u.y-20,r.invulnUntil>o&&r.downUntil<=o?"\u56DE\u907F":"MISS","miss"),"miss";if(!t.projectile&&Math.abs(r.x-i.x)>c.range*a)return u&&!t.quiet&&Vi(u.x,u.y-20,"MISS","miss"),i.combo=0,"miss";let p=jL(s,n);if(e.throw){if(r.jump||r.air)return u&&Vi(u.x,u.y-20,"MISS","miss"),"miss";let b=e.dmg;return n===1&&(b=Math.round(b*.85)),D.hp[s]-=b,r.act=null,Tm(r,2.4),r.pushV=d*1.6*a,s===0?hi={fn:Xr.hit,t:0,dur:.6}:xt.react("hit",.6),i.combo=1,i.lastHit=o,D.sp[n]=Math.min(100,D.sp[n]+14),D.sp[s]=Math.min(100,D.sp[s]+7),zs.spark(p,3),u&&Vi(u.x,u.y-30,`-${b}`,"dmg"),Tt.throwHit(),D.hitStop=.12,D.shake=.05,mr(s,_a("thrown")),Qx(s),"hit"}if(YL(r,e.level)){let b=Math.max(1,Math.round(e.dmg*(c.kind==="normal"?.12:.25)));return D.hp[s]-=b,r.blockShow=o+300,r.stunUntil=o+e.stun*600,r.pushV=d*(e.push+.05)*a*4,D.sp[s]=Math.min(100,D.sp[s]+5),i.combo=0,i.act&&(i.act.landed=!0),zs.spark(p,f,"guard"),u&&Vi(u.x,u.y-20,"GUARD","guard"),Tt.guard(),D.hitStop=.05,by(),D.hp[s]<=0&&Xm(s),"block"}let _=r.act&&r.act.hitIdx===0?(o-r.act.t0)/1e3:1/0,m=r.act&&r.act.move.hits&&r.act.move.hits[0]&&_<r.act.move.hits[0].t;i.combo=o-i.lastHit<1400?i.combo+1:1,i.lastHit=o,r.combo=0;let g=e.dmg*(c.kind==="normal"?1:Jx[h]||1);m&&(g*=1.25),i.combo>=3&&(g*=Math.max(.5,Math.pow(.88,i.combo-2))),r.air&&(g*=.8),n===1&&(g*=.85),g=Math.max(1,Math.round(g)),D.hp[s]-=g,r.act=null,r.blocking=!1,r.dashUntil=0,r.jump&&(r.jump=!1,r.vx=0,Tm(r,1.3));let x=e.stun+(m?.15:0);if(r.air?(r.vy=Math.max(r.vy,(e.launch?2.6:1.6)*l),r.pushV=d*.25*a):e.launch?(Tm(r,e.launch*(c.kind==="special"?Jx[h]:1)),r.pushV=d*.3*a):e.knockdown?(r.pushV=d*(e.push+.1)*a*5,Ey(s)):(r.stunUntil=o+x*1e3,r.pushV=d*e.push*a*6),s===0?hi={fn:Xr.hit,t:0,dur:Math.max(.45,x)}:xt.react("hit",Math.max(.45,x)),i.act&&(i.act.landed=!0),D.sp[n]=Math.min(100,D.sp[n]+(c.gain||8)/Math.max(1,c.hits?c.hits.length:1)),D.sp[s]=Math.min(100,D.sp[s]+4),zs.spark(p,f,m?"counter":"hit"),u&&Vi(u.x,u.y-30,`-${g}`,"dmg"),Tt.hit(f),D.hitStop=c.kind==="super"?.05:.04+f*.03,D.shake=Math.max(D.shake,f>=3?.045:f*.012),m&&u&&Vi(u.x,u.y-60,"COUNTER","counter"),!D.firstHit){D.firstHit=!0;let b=Yl(pr(n),"head");b&&Vi(b.x,b.y-50,"FIRST ATTACK","first")}return i.combo>=2&&iC(n,r.air&&i.combo>=3?`${i.combo} HITS! AIR`:`${i.combo} HITS!`,i.combo>=4),i.combo===5&&mr(n,_a("combo")),Qx(s),"hit"}function Qx(n){by(),D.hp[n]<=0&&Xm(n)}function Xm(n,e=!1){if(D.over)return;D.over=!0,D.hp[n]=Math.max(0,D.hp[n]),e||(D.hp[n]=0);let t=1-n;for(let r of D.f)r.act=null,r.inX=r.inY=0;D.wins[t]++;let i=D.wins[t]>=2;D.projectiles.forEach(r=>r.obj.remove()),D.projectiles=[],e||(Jr(n,En.ko,!0),D.slowmo=1.4,KL(),Tt.ko()),va(e?"TIME OVER":"K.O.!"),ad();let s=D;setTimeout(()=>{if(D!==s)return;Jr(t,un.find(o=>o.id==="banzai"));let r=D.hp[t];r>=100&&va("PERFECT!"),mr(t,_a(i?"matchWin":e?"timeWin":r>=100?"perfect":r<20?"close":"roundWin"))},1300),setTimeout(()=>D===s&&mr(n,_a(i?"matchLose":e?"timeLose":"roundLose")),2100),i?setTimeout(()=>{D===s&&(B("battle-result-text").innerHTML=`${t===0?"\u{1F3C6} WIN!":"\u{1F4AB} LOSE\u2026"}<small>${D.wins[0]} - ${D.wins[1]}</small>`,B("battle-result").hidden=!1)},3200):setTimeout(()=>D===s&&yy(),3800)}function $L(n,e){D.freeze=.9;let t=B("super-flash");t.classList.remove("on"),t.offsetWidth,t.classList.add("on");let i=B("super-cutin");i.innerHTML=`<small>${n===0?B("hp-name-0").textContent:B("hp-name-1").textContent}</small>${e.label}`,i.className=n===0?"left":"right",i.offsetWidth,i.classList.add("show"),Tt.superFlash(),mr(n,`${e.label}\uFF01\uFF01`,1.6)}function ZL(n,e){let t=Yl(pr(n),"head");t&&Vi(t.x,t.y-70,e,"callout")}function KL(){let n=B("ko-flash");n.classList.remove("on"),n.offsetWidth,n.classList.add("on")}function JL(n,e){if(!D||!D.f)return;D.clock+=n*1e3;let t=D.clock,i=D.u,s=Wm();if(D.f[0].inX=ur.x,D.f[0].inY=ur.y,!D.over&&!D.frozen&&(tC(t),D.timer=Math.max(0,D.timer-n),D.timer<=0)){let d=D.hp[0]===D.hp[1]?1:D.hp[0]<D.hp[1]?0:1;Xm(d,!0)}for(let d of[0,1]){let u=D.f[d],f=D.f[1-d];if((u.air||u.jump)&&(u.vy-=8*s*n,u.y+=u.vy*n,u.jump&&(u.x+=u.vx*n),u.y<=0&&u.vy<0&&(u.y=0,u.air?(u.air=!1,D.over||Ey(d),Tt.land()):(u.jump=!1,u.vx=0,u.airAtk=!1,u.act&&u.act.move.air&&(u.act=null),u.landUntil=t+120,Tt.land()))),u.blocking=!1,D.over||D.frozen)d===1&&(u.inX=u.inY=0);else if(!(u.air||u.downUntil>t)){if(u.act){let p=(t-u.act.t0)/1e3,_=u.act.move,m=_.advance?_.advance*(_===Nn.tatsu?{L:.7,M:1,H:1.3}[u.act.str]:1):0;if(m&&p<_.dur*.8&&(u.x+=Hs(d)*(m*i/(_.dur*.8))*n),_.projectile&&!u.act.fired&&p>=_.projectile.t&&(u.act.fired=!0,QL(d,u.act.str)),_.beam&&!u.act.beamed&&p>=_.beam.t0){u.act.beamed=!0;let g=pr(d).humanoid.getNormalizedBoneNode("chest"),x=g?g.getWorldPosition(new w):new w(u.x,i*1.2,0);x.x+=Hs(d)*.3,zs.beam(x,Hs(d),6*i,_.beam.t1-_.beam.t0),Tt.beam(),D.shake=.03}for(;u.act&&u.act.hitIdx<_.hits.length&&p>=_.hits[u.act.hitIdx].t;){let g=_.hits[u.act.hitIdx];if(u.act.hitIdx++,Sy(d,g,{quiet:u.act.hitIdx>1}),!D)return}u.act&&p>=_.dur&&(u.act=null)}else if(!u.jump){if(u.stunUntil<t){u.crouch=u.inY<0;let p=f.act&&f.act.hitIdx<f.act.move.hits.length&&Math.abs(f.x-u.x)<(f.act.move.range+.6)*i||D.projectiles.some(_=>_.owner!==d&&Math.abs(_.x-u.x)<1.6*i);u.inY>0&&u.landUntil<t?(u.jump=!0,u.crouch=!1,u.airAtk=!1,u.vy=3.3*s,u.vx=u.inX*1.3*i*Hs(d),Tt.jump(),d===1&&(u.inY=0)):u.dashUntil>t?u.x+=Hs(d)*u.dashDir*3*i*n:u.inX<0&&p?u.blocking=!0:!u.crouch&&u.inX&&(u.x+=Hs(d)*u.inX*(u.inX>0?1.1:.8)*i*n)}}}if(D.frozen&&(u.inX=u.inY=0),u.x+=u.pushV*n,u.pushV*=Math.exp(-n*9),!D.over&&u.downUntil<=t){let p=u.blocking||u.blockShow>t,_;u.air?_=En.air:u.act?_=u.act.move:u.jump?_=En.jump:u.stunUntil>t?_=p?u.crouch?En.crouchGuard:En.guard:u.crouch?En.crouch:En.fight:u.dashUntil>t?_=En.step:u.crouch?_=p?En.crouchGuard:En.crouch:p?_=En.guard:u.inX?_=En.step:_=En.fight,Jr(d,_)}}eC(n);let r=.55*i,o=2.6*i,[a,l]=D.f;if(l.x-a.x<r){let d=(a.x+l.x)/2;a.x=d-r/2,l.x=d+r/2}a.x=Math.max(-o,Math.min(o-r,a.x)),l.x=Math.max(-o+r,Math.min(o,l.x)),My(),zs.update(n),Mt.position.sub(D.shakeOff);let h=((a.x+l.x)/2-D.camX)*Math.min(1,e*5);D.camX+=h,Mt.position.x+=h,wt.target.x+=h,D.shake>.001?(D.shakeOff.set((Math.random()-.5)*D.shake,(Math.random()-.5)*D.shake,0),D.shake*=Math.exp(-e*12)):D.shakeOff.set(0,0,0),Mt.position.add(D.shakeOff),wy(),ad()}function QL(n,e){let t=pr(n),s=(t.humanoid.getNormalizedBoneNode("chest")||t.humanoid.getNormalizedBoneNode("spine")).getWorldPosition(new w);s.x+=Hs(n)*.35*D.u,s.y-=.05,s.z=.05;let r={L:2.2,M:3,H:3.8}[e]*D.u;D.projectiles.push({owner:n,x:s.x,y:s.y,dir:Hs(n),speed:r,obj:zs.ball(s),str:e}),Tt.fireball()}function eC(n){let e=D.u,t=D.projectiles;for(let i of t){if(i.dead)continue;i.x+=i.dir*i.speed*n,i.obj.obj.position.x=i.x;for(let a of t)a!==i&&!a.dead&&a.owner!==i.owner&&Math.abs(a.x-i.x)<.2*e&&(i.dead=a.dead=!0,zs.spark(new w((i.x+a.x)/2,i.y,.05),3,"guard"),Tt.fireballHit());if(i.dead)continue;let s=1-i.owner,r=D.f[s],o=(r.jump||r.air)&&r.y>.3*e;Math.abs(i.x-r.x)<.3*e&&!o&&!D.over&&(i.dead=!0,Sy(i.owner,{dmg:10,stun:.45,push:.25,level:"mid"},{move:Nn.fireball,str:i.str,projectile:!0})!=="miss"?Tt.fireballHit():i.dead=!1),Math.abs(i.x)>4*e&&(i.dead=!0)}for(let i of t)i.dead&&i.obj.remove();D.projectiles=t.filter(i=>!i.dead)}function tC(n){let e=D.cpu,t=D.f[1],i=D.f[0],s=D.u,r=t.x-i.x,o=Math.random();if((e.blockUntil||0)>n){t.inX=-1,t.inY=e.blockLow?-1:0,t.crouch=e.blockLow;return}let a=D.projectiles.find(c=>c.owner===0&&Math.abs(c.x-t.x)<1.5*s);if(a&&!e.seen.has(a)&&!t.act&&!t.jump&&t.stunUntil<n){e.seen.add(a),o<.35?(t.inX=1,t.inY=1):o<.8&&(e.blockUntil=n+900,e.blockLow=!1);return}if(t.act){e.queue.length&&t.act.landed&&Wn(1,e.queue.shift());return}if(t.stunUntil>n||t.air||t.downUntil>n)return;if(t.jump){!t.airAtk&&t.vy<.6&&r<1.5*s&&Wn(1,["HK","MK","HP"][Math.floor(Math.random()*3)]);return}if(e.queue=[],i.jump&&r<1.6*s&&o<.5){Math.random()<.6?Wn(1,"shoryu"):(t.crouch=!0,Wn(1,"HP"));return}if(i.air&&r<1.1*s){Wn(1,"MP");return}if(n<e.next)return;if(t.inX=0,t.inY=0,t.crouch=!1,i.downUntil>n){t.inX=r>1*s?1:0,e.next=n+300;return}let l=!D.projectiles.some(c=>c.owner===1);if(D.sp[1]>=100&&r<4*s&&o<.4)Wn(1,"super");else if(r>2*s)o<.35&&l?Wn(1,"fireball"):o<.5?(t.inX=1,t.inY=1):o<.7?Hu(1,1):t.inX=1;else if(r>1.35*s)o<.2&&l?Wn(1,"fireball"):o<.35?Wn(1,"tatsu"):o<.5?(t.inX=1,t.inY=1):o<.65?Hu(1,1):t.inX=1;else{let c=i.inX<0;if(r<.8*s&&(c?o<.35:o<.1))Wn(1,"throw");else if(o<.45){let h=[["LP","MP","HP"],["LK","MK","HK"],["MP","fireball"],["LP","LP","tatsu"],["MK","shoryu"],["LP","MK"]];e.queue=h[Math.floor(Math.random()*h.length)].slice(),Wn(1,e.queue.shift())}else o<.57?(t.inY=-1,t.crouch=!0,Wn(1,Math.random()<.5?"MK":"HK")):o<.63?Wn(1,"shoryu"):o<.7?Hu(1,-1):o<.85&&(e.blockUntil=n+600+Math.random()*500,e.blockLow=Math.random()<.4)}e.next=n+700+Math.random()*800}function by(){for(let n of[0,1]){let e=`${Math.max(0,D.hp[n])}%`;B(`hp-${n}`).style.width=e,B(`hpt-${n}`).style.width=e}}function ad(){if(!D||!D.hp)return;for(let i of[0,1]){B(`hp-${i}`).style.width=`${Math.max(0,D.hp[i])}%`;let s=B(`sp-${i}`);s.style.width=`${D.sp[i]}%`,s.parentElement.classList.toggle("full",D.sp[i]>=100),B(`wins-${i}`).textContent="\u25CF".repeat(D.wins[i])+"\u25CB".repeat(Math.max(0,2-D.wins[i]))}B("timer").textContent=String(Math.ceil(D.timer)),B("timer").classList.toggle("low",D.timer<=10);let n=D.f[0];if(!n)return;let e=D.clock,t=D.over||D.frozen||n.stunUntil>e||n.air||n.downUntil>e;document.querySelectorAll("#battle-pad [data-atk]").forEach(i=>{i.disabled=t||i.dataset.atk==="super"&&D.sp[0]<100}),B("btn-super").classList.toggle("ready",D.sp[0]>=100)}var Ty=[0,0];function mr(n,e,t=2.2){let i=B(`bb-${n}`);i.textContent=e,i.hidden=!1,i.classList.remove("show"),i.offsetWidth,i.classList.add("show"),Ty[n]=performance.now()+t*1e3,n===0&&(Hm=performance.now()+Math.min(t,.3+e.length*.09)*1e3),wy()}function wy(){let n=performance.now();for(let e of[0,1]){let t=B(`bb-${e}`);if(t.hidden)continue;if(n>Ty[e]){t.hidden=!0;continue}let i=Yl(pr(e),"head");i&&(t.style.left=`${i.x}px`,t.style.top=`${i.y-40}px`)}}function nC(){B("bb-0").hidden=!0,B("bb-1").hidden=!0}function Yl(n,e){if(!n)return null;let t=n.humanoid.getNormalizedBoneNode(e)||n.humanoid.getNormalizedBoneNode("spine");if(!t)return null;let i=t.getWorldPosition(new w).project(Mt);return{x:(i.x+1)/2*window.innerWidth,y:(1-i.y)/2*window.innerHeight}}function Vi(n,e,t,i){let s=document.createElement("span");s.className=i,s.textContent=t,s.style.left=`${n}px`,s.style.top=`${e}px`,B("fx-layer").append(s),setTimeout(()=>s.remove(),1e3)}function iC(n,e,t){let i=B(`combo-${n}`);i.textContent=e,i.classList.remove("show","big"),i.offsetWidth,i.classList.add("show"),t&&i.classList.add("big")}function va(n){let e=B("battle-banner");e.textContent=n,e.hidden=!1,e.classList.remove("show"),e.offsetWidth,e.classList.add("show"),clearTimeout(va._t),va._t=setTimeout(()=>e.hidden=!0,1200)}var qm="none",Wl=null,ey={hemiColor:dr.color.clone(),hemiGround:dr.groundColor.clone()};function ld(n,e=!0){Wl&&(pn.remove(Wl.group),Fx(Wl.group),Wl=null),qm=n;let t=Ox(n);if(t?(Wl=t,pn.add(t.group),pn.background=new _e(t.bg),pn.fog=new za(t.fog[0],t.fog[1],t.fog[2]),dr.color.set(t.hemi[0]),dr.groundColor.set(t.hemi[1]),da.visible=!1):(pn.background=new _e(Wu[ql]),pn.fog=null,dr.color.copy(ey.hemiColor),dr.groundColor.copy(ey.hemiGround),da.visible=B("opt-grid").checked),e)try{localStorage.setItem("vrmviewer.stage",n)}catch{}Um()}function Um(){for(let n of["stage-list","duo-stage"]){let e=B(n);if(e){e.innerHTML="";for(let t of Iu){let i=ui(`<span class="ic">${t.icon}</span>${t.label}`,()=>ld(t.id));t.id===qm&&i.classList.add("active"),e.append(i)}}}}try{let n=localStorage.getItem("vrmviewer.stage");n&&Iu.some(e=>e.id===n)?ld(n,!1):Um()}catch{Um()}var ur={x:0,y:0},ty=[[1,0],[1,1],[0,1],[-1,1],[-1,0],[-1,-1],[0,-1],[1,-1]],Fu={dir:0,t:0},Vu=[];function wm(n){let e=performance.now(),t=Vu.filter(s=>e-s.t<550).map(s=>s.d),i=0;for(let s of t)s===n[i]&&i++;return i>=n.length}function Am(n,e){if(n===ur.x&&e===ur.y)return;let t=ur.x,i=ur.y;ur.x=n,ur.y=e;let s=String((e===1?7:e===0?4:1)+(n+1));if(Vu.push({d:s,t:performance.now()}),Vu.length>16&&Vu.shift(),n!==0&&e===0&&(t!==n||i!==0)){let r=performance.now();Fu.dir===n&&r-Fu.t<300?(Hu(0,n),Fu.t=0):Fu={dir:n,t:r}}document.querySelectorAll("#dpad .dp").forEach(r=>{let[o,a]=r.dataset.d.split(",").map(Number);r.classList.toggle("on",o!==0&&o===n||a!==0&&a===e)})}{let n=B("dpad"),e=B("dpad-knob"),t=null,i=r=>{let o=n.getBoundingClientRect(),a=r.clientX-(o.left+o.width/2),l=r.clientY-(o.top+o.height/2),c=Math.hypot(a,l),h=o.width*.32,d=c>h?h/c:1;if(e.style.transform=`translate(calc(-50% + ${a*d}px), calc(-50% + ${l*d}px))`,c<o.width*.14)return Am(0,0);let u=(Math.round(Math.atan2(-l,a)/(Math.PI/4))+8)%8;Am(ty[u][0],ty[u][1])};n.addEventListener("pointerdown",r=>{r.preventDefault(),Vl(),t=r.pointerId,n.setPointerCapture&&n.setPointerCapture(t),i(r)}),n.addEventListener("pointermove",r=>{r.pointerId===t&&i(r)});let s=r=>{r.pointerId===t&&(t=null,e.style.transform="translate(-50%, -50%)",Am(0,0))};n.addEventListener("pointerup",s),n.addEventListener("pointercancel",s)}document.querySelectorAll("#battle-pad [data-atk]").forEach(n=>n.addEventListener("pointerdown",e=>{e.preventDefault(),Vl(),Wn(0,n.dataset.atk)}));B("btn-mute").addEventListener("click",()=>{Nx(!Ru()),B("btn-mute").textContent=Ru()?"\u{1F507}":"\u{1F50A}"});B("btn-battle-quit").addEventListener("click",od);B("btn-battle-end").addEventListener("click",od);B("btn-battle-again").addEventListener("click",Ju);B("btn-battle").addEventListener("click",Ju);B("btn-duo").addEventListener("click",()=>{let n=B("duo-panel");n.hidden?rd():n.hidden=!0});B("btn-duo-remove").addEventListener("click",vy);B("btn-duo-change").addEventListener("click",()=>{ga=!0,Ma([],"\u76F8\u65B9\u306B\u3059\u308B\u30E2\u30C7\u30EB\u3092\u30BF\u30C3\u30D7\u3057\u3066\u304F\u3060\u3055\u3044")});var gr=0,Yt={level:0,stage:0,variant:"hold",exposed:!1},jl={variant:"grin",level:.5},Ay="fist",$=null,Gs=Qp,$l=[{id:"rock",icon:"\u270A",label:"\u30B0\u30FC",shape:"fist"},{id:"scissors",icon:"\u270C\uFE0F",label:"\u30C1\u30E7\u30AD",shape:"peace"},{id:"paper",icon:"\u270B",label:"\u30D1\u30FC",shape:"open"}],sC={rock:"scissors",scissors:"paper",paper:"rock"},rC={armpits:{label:"\u308F\u304D\u306E\u4E0B",mul:1.9},feet:{label:"\u8DB3\u306E\u88CF",mul:1.6},sides:{label:"\u308F\u304D\u8179",mul:1.3},tummy:{label:"\u304A\u306A\u304B",mul:1},arms:{label:"\u3046\u3067",mul:.6}},ny={start:["\u3058\u3083\u3093\u3051\u3093\u3057\u3088\uFF01\u8CA0\u3051\u305F\u3089\u304F\u3059\u3050\u308A\u306E\u5211\u3060\u3088\uFF1F","\u3058\u3083\u3093\u3051\u3093\u52DD\u8CA0\uFF01\u624B\u52A0\u6E1B\u3057\u306A\u3044\u304B\u3089\u306D\uFF01"],draw:["\u3042\u3044\u3053\u3067\u3057\u3087\uFF01","\u3082\u3046\u4E00\u56DE\uFF01"],modelLose:["\u3048\u3063\u3001\u3046\u305D\u2026\uFF01","\u307E\u3001\u307E\u3063\u3066\u2026\u304F\u3059\u3050\u308A\u306F\u30C0\u30E1\u2026\uFF01","\u3072\u3001\u3072\u3043\uFF5E\u2026\u304A\u624B\u67D4\u3089\u304B\u306B\u2026"],laugh:["\u3042\u306F\u306F\u306F\u3063\uFF01","\u304F\u3001\u304F\u3059\u3050\u3063\u305F\u3044\uFF5E\uFF01","\u3072\u3083\u306F\u306F\u306F\uFF01","\u3084\u3081\u3066\u3047\uFF5E\uFF01","\u305D\u3053\u30C0\u30E1\uFF5E\uFF01\u3042\u306F\u306F\uFF01","\u3072\u3043\uFF5E\u3063\uFF01"],stage0:["\u3063\u2026\uFF01","\u304F\u3001\u304F\u3059\u3050\u3063\u305F\u304F\u306A\u3093\u304B\u2026\u306A\u3044\u3082\u3093\u2026","\u3093\u3063\u2026\u30AC\u30DE\u30F3\u2026\u30AC\u30DE\u30F3\u2026","\u2026\u2026\u3063\uFF08\u3077\u308B\u3077\u308B\uFF09"],stage1:["\u3075\u3075\u3063\u2026","\u3093\u3075\u3075\u2026\u3060\u3001\u3060\u3081\u2026","\u304F\u3059\u304F\u3059\u2026","\u3061\u3087\u3001\u3061\u3087\u3063\u3068\u2026\u3075\u3075\u3063"],stage2:["\u3042\u306F\u306F\u306F\u3063\uFF01","\u3072\u3083\u306F\u306F\u306F\uFF01","\u304F\u3001\u304F\u3059\u3050\u3063\u305F\u3044\uFF5E\uFF01","\u3084\u3081\u3066\u3047\uFF5E\uFF01\u3042\u306F\u306F\uFF01","\u3082\u3001\u3082\u3046\uFF5E\uFF01\u3042\u306F\u306F\u3063"],stage3:["\u3072\u30FC\u3063\uFF01\u3082\u3046\u30C0\u30E1\u3047\uFF5E\uFF01","\u3052\u3001\u3052\u3093\u304B\u3044\uFF5E\uFF01\u3042\u306F\u306F\u306F\uFF01","\u3086\u308B\u3057\u3066\u3047\uFF5E\uFF01","\u304A\u306A\u304B\u3044\u305F\u3044\uFF5E\uFF01\u3042\u306F\u306F\u3063"],pant:["\u306F\u3041\u2026\u306F\u3041\u2026","\u3072\u3001\u3072\u3069\u3044\u2026","\u3061\u3087\u3001\u3061\u3087\u3063\u3068\u4F11\u61A9\u2026"],armpits:["\u308F\u304D\u306F\u30C0\u30E1\u3047\uFF5E\uFF01\uFF01","\u3072\u3083\u3063\uFF01\u305D\u3053\u306F\u53CD\u5247\uFF5E\uFF01"],exposedStart:["\u3048\u3063\u2026\u30D0\u30F3\u30B6\u30A4\u3057\u3066\u2026\uFF1F\u3080\u3001\u7121\u9632\u5099\u2026\uFF01","\u3066\u3001\u624B\u3092\u4E0B\u308D\u3057\u3061\u3083\u30C0\u30E1\u306A\u306E\uFF01\uFF1F"],feet:["\u8DB3\u306E\u88CF\u306F\u30C0\u30E1\u3047\uFF5E\uFF01","\u3072\u3083\u3063\uFF01\u8DB3\u306F\u307B\u3093\u3068\u306B\u5F31\u3044\u306E\uFF5E\uFF01"],notThere:["\u305D\u3053\u306F\u304F\u3059\u3050\u3063\u305F\u304F\u306A\u3044\u3088\uFF1F","\u3075\u3075\u3093\u3001\u305D\u3053\u306F\u5E73\u6C17\uFF5E"],giveup:["\u30AE\u3001\u30AE\u30D6\u30A2\u30C3\u30D7\uFF5E\uFF01","\u307E\u3001\u307E\u3044\u308A\u307E\u3057\u305F\uFF5E\u2026\uFF01","\u3082\u3046\u7121\u7406\u3043\uFF5E\u2026\u3042\u306F\u306F\u2026"],survived:["\u3075\u3045\u2026\u305F\u3001\u8010\u3048\u304D\u3063\u305F\u2026\uFF01","\u3078\u3078\u3093\u3001\u6642\u9593\u5207\u308C\uFF5E\uFF01"],modelWin:["\u3084\u3063\u305F\u30FC\uFF01\u304F\u3059\u3050\u308A\u306E\u5211\u3060\u3088\uFF5E\uFF01","\u308F\u305F\u3057\u306E\u52DD\u3061\uFF01\u899A\u609F\u3057\u3066\u306D\uFF5E\u266A"],tickleYou:["\u3053\u3061\u3087\u3053\u3061\u3087\u3053\u3061\u3087\uFF5E\uFF01","\u307B\u3089\u307B\u3089\uFF5E\uFF01","\u304C\u307E\u3093\u3067\u304D\u308B\u304B\u306A\uFF5E\uFF1F"],tickleYou2:["\u3075\u3075\uFF5E\u3093\u266A \u307E\u305F\u52DD\u3063\u3061\u3083\u3063\u305F\uFF5E","\u3053\u3053\u304B\u306A\uFF5E\uFF1F\u3053\u3053\u304B\u306A\uFF5E\uFF1F","\u306B\u304C\u3055\u306A\u3044\u3088\uFF5E\u266A","\u3053\u3061\u3087\u3053\u3061\u3087\uFF5E\u306E\u5211\uFF5E\u266A"],tickleYou3:["\u3082\u3046\u4F55\u9023\u6557\u304B\u306A\uFF5E\uFF1F\u3075\u3075\u3063","\u3048\u3078\u3078\u3001\u3044\u305F\u305A\u3089\u3057\u3061\u3083\u304A\uFF5E","\u3088\u308F\u3044\u3068\u3053\u308D\u3001\u77E5\u3063\u3066\u308B\u3093\u3060\u304B\u3089\uFF5E","\u307B\uFF5E\u3089\u3001\u7B11\u3063\u3061\u3083\u3048\uFF5E\u266A","\u304F\u3059\u304F\u3059\u2026\u899A\u609F\u3057\u3066\u306D\uFF1F"],hint:["\u{1F4A1} \u3072\u3089\u3081\u3044\u305F\uFF01 \u76F8\u624B\u306F {h} \u3092\u51FA\u3057\u305D\u3046\u2026\uFF01","\u{1F4A1} \u306A\u3093\u3068\u306A\u304F\u2026 {h} \u306A\u6C17\u304C\u3059\u308B\uFF01","\u{1F4A1} \u76F8\u624B\u306E\u76EE\u7DDA\u304C {h} \u3063\u307D\u3044\u2026\uFF01"],youEndured:["\u3048\u30FC\uFF01\u304C\u307E\u3093\u3067\u304D\u3061\u3083\u3063\u305F\uFF01\uFF1F","\u3080\u3045\u2026\u5F37\u3044\u306A\u3041"],youLost:["\u3075\u3075\u3063\u3001\u7B11\u3063\u305F\u3067\u3057\u3087\uFF5E\uFF01","\u308F\u305F\u3057\u306E\u52DD\u3061\uFF5E\u266A"]},qn=n=>ny[n][Math.floor(Math.random()*ny[n].length)],Ry=["\u30AC\u30DE\u30F3\u4E2D\u2026","\u30AF\u30B9\u30AF\u30B9\u2026","\u5927\u7B11\u3044\uFF01","\u9650\u754C\u5BF8\u524D\uFF01\uFF01"],oC=[["hold","protest","lookAway","eyesShutEe","troubled","wince"],["giggle","wince","giggle","troubled","eyesShutEe","lookAway"],["laughUp","troubled","giggle","wince","protest","laughUp","doubleOver","eyesShutEe","lookAway"],["hysteric","laughUp","troubled","hysteric","doubleOver","eyesShutEe"]],Qu=n=>n<12?0:n<45?1:n<78?2:3;function bn(n,e=2.2){let t=Xn.enabled;Xn.enabled=!0,Xn.say(n,e),Xn.enabled=t}function Ym(n=!1){let e=Ae.humanoid.getNormalizedBoneNode("head"),t=Ae.humanoid.getNormalizedBoneNode("chest")||Ae.humanoid.getNormalizedBoneNode("spine");if(!e||!t)return Qr();let i=e.getWorldPosition(new w),s=t.getWorldPosition(new w),r=n?i.clone().add(new w(0,-.05,0)):i.clone().lerp(s,.5),o=n?1.25:2.6;wt.target.copy(r),Mt.position.set(r.x,r.y+(n?0:.05),r.z+o),wt.update()}function aC(){if(!Ae)return ft("\u5148\u306B\u30E2\u30C7\u30EB\u3092\u958B\u3044\u3066\u304F\u3060\u3055\u3044",!0);D&&od(),xt.vrm&&vy(),Vl(),$={phase:"pick",score:[0,0],rounds:0,timer:0,meter:0,endure:0,streak:0,loseStreak:0,power:0,exposed:!1,nextChoice:null},ms.forEach(n=>n.hidden=!0),document.body.classList.add("in-game"),B("jk-hud").hidden=!1,Ym(),wi(un[0]),Dm(),bn(qn("start"),3),jm(),cd(!0)}function lC(){if($){clearTimeout($.to),$=null,gr=0,wt.enabled=!0,document.body.classList.remove("in-game");for(let n of["jk-hud","jk-hands","jk-reveal","tk-hud","endure-hud","jk-hint"])B(n).hidden=!0;B("feather").hidden=!0,_n(un[0]),Qr()}}function Dm(){$&&(B("jk-score").textContent=`\u3042\u306A\u305F ${$.score[0]} - ${$.score[1]} ${Ku(id.get(Kr),"\u30E2\u30C7\u30EB")}`,B("jk-power-fill").style.width=`${Math.min(100,$.power)}%`,B("jk-power").classList.toggle("full",$.power>=100),B("jk-streak").textContent=$.streak>=2?`\u{1F525}${$.streak}\u9023\u52DD`:"")}function cd(n){B("jk-hands").hidden=!n,B("jk-hands").querySelectorAll("button").forEach(e=>e.disabled=!n)}function jm(){$.nextChoice=$l[Math.floor(Math.random()*3)];let n=B("jk-hint");n.hidden=!0;let e=.18+.12*Math.min(3,$.loseStreak);if(Math.random()<e){let t=Math.random()<.85?$.nextChoice:$l[Math.floor(Math.random()*3)];n.textContent=qn("hint").replace("{h}",`${t.icon}${t.label}`),n.hidden=!1,n.classList.remove("show"),n.offsetWidth,n.classList.add("show"),Tt.pop()}}function cC(n){if(!$||$.phase!=="pick")return;$.phase="chant",cd(!1),B("jk-reveal").hidden=!0;let e=$l.find(s=>s.id===n),t=$.nextChoice||$l[Math.floor(Math.random()*3)];B("jk-hint").hidden=!0,_n(Gs.chant);let i=$.lastDraw;bn(i?"\u3042\u3044\u3053\u3067\u2026":"\u3058\u3083\u3093\u2026\u3051\u3093\u2026",1),Tt.pop(),$.to=setTimeout(()=>{if(!$)return;Ay=t.shape,wi(Gs.reveal),bn(i?"\u3057\u3087\uFF01":"\u307D\u3093\uFF01",1),Tt.pop();let s=B("jk-reveal"),r=e.id===t.id?"draw":sC[e.id]===t.id?"win":"lose";s.innerHTML=`<div class="jk-vs"><span>${e.icon}<small>\u3042\u306A\u305F</small></span><b>VS</b><span>${t.icon}<small>${Ku(id.get(Kr),"\u30E2\u30C7\u30EB")}</small></span></div>
      <div class="jk-result ${r}">${r==="draw"?"\u3042\u3044\u3053\uFF01":r==="win"?"\u304B\u3061\uFF01":"\u307E\u3051\u2026"}</div>`,s.hidden=!1,$.to=setTimeout(()=>hC(r),1300)},950)}function hC(n){if($){if(n==="draw"){$.lastDraw=!0,$.phase="pick",B("jk-reveal").hidden=!0,_n(Gs.chant),bn(qn("draw"),1.5),jm(),cd(!0);return}if($.lastDraw=!1,$.rounds++,B("jk-reveal").hidden=!0,n==="win"){$.score[0]++,$.streak++,$.loseStreak=0;let e=$.power>=100;$.power=e?0:Math.min(100,$.power+30+15*($.streak-1)),$.exposed=e,Tt.win(),e?(Yt.exposed=!0,Yt.stage=0,Yt.level=.1,Yt.variant="hold",gr=.1,wi(Gs.tickled),bn(qn("exposedStart"),2.4),fs("\u30D0\u30F3\u30B6\u30A4\u306E\u5211\uFF01 \u7121\u9632\u5099\uFF01")):(_n(Gs.nervous),bn($.streak>=2?`${$.streak}\u9023\u52DD\u2026\uFF01\uFF1F\u3046\u305D\u3067\u3057\u3087\uFF5E\uFF01`:qn("modelLose"),2),fs($.streak>=2?`${$.streak}\u9023\u52DD\uFF01\u304F\u3059\u3050\u308A\u306E\u5211\uFF01`:"\u304F\u3059\u3050\u308A\u306E\u5211\uFF01")),Dm(),$.to=setTimeout(uC,e?2400:1600)}else $.streak=0,$.loseStreak++,$.power=Math.min(100,$.power+10),$.score[1]++,Tt.lose(),_n(un.find(e=>e.id==="banzai")),bn(qn("modelWin"),2),fs("\u304F\u3059\u3050\u3089\u308C\u306E\u5211\u2026\uFF01"),$.to=setTimeout(fC,1600);Dm()}}function fs(n){let e=B("jk-banner");e.textContent=n,e.hidden=!1,e.classList.remove("show"),e.offsetWidth,e.classList.add("show"),clearTimeout(fs._t),fs._t=setTimeout(()=>e.hidden=!0,1500)}function uC(){if(!$)return;$.phase="tickle",$.meter=0,$.timer=$.exposed?50:40,$.lastLine=0,$.lastRub=0,$.stage=0,$.nextVariant=0,Yt.level=.1,Yt.stage=0,Yt.variant="hold",Yt.exposed=$.exposed,gr=0,B("tk-title-text").textContent=$.exposed?"\u{1F64C} \u30D0\u30F3\u30B6\u30A4\u306E\u5211\uFF08\u7121\u9632\u5099\uFF09\uFF01":"\u{1FAB6} \u304F\u3059\u3050\u308A\u306E\u5211\uFF01",Qr();let n=(Un?Un.y:.9)*.16;Mt.position.y+=n,wt.target.y+=n,Mt.position.z+=.25,wt.update(),wt.enabled=!1,wi(Gs.tickled),B("tk-hud").hidden=!1,$m()}function dC(n){let e=Ae.humanoid,t=d=>{let u=e.getNormalizedBoneNode(d);return u?u.getWorldPosition(new w):null},i=Un?Un.y/.9:1,s=Ae.scene.matrixWorld.clone().invert(),r=d=>d.clone().applyMatrix4(s),o=r(n),a=["leftFoot","rightFoot"].map(t).filter(Boolean).map(r),l=t("hips"),c=t("upperChest")||t("chest")||t("spine"),h=a.length?Math.max(...a.map(d=>d.y)):.1*i;if(o.y<h+.06*i)return"feet";if($&&$.exposed)for(let d of["leftUpperArm","rightUpperArm"]){let u=t(d);if(u&&u.distanceTo(n)<.13*i)return"armpits"}if(l&&c){let d=r(l),u=r(c);if(o.y>d.y-.04*i&&o.y<u.y+.02*i){let f=Math.abs(o.x-d.x);if(f<.07*i)return"tummy";if(f<.26*i)return"sides"}if(o.y>=u.y+.02*i&&Math.abs(o.x-d.x)>.2*i)return"arms"}return null}function Ly(n,e,t){if(!$||$.phase!=="tickle")return;let i=B("feather");i.hidden=!1,i.style.left=`${n}px`,i.style.top=`${e}px`;let s=Km(n,e);if(!s)return;let r=dC(s.point),o=performance.now();if(!r){B("tk-zone").textContent="",o-$.lastLine>2500&&($.lastLine=o,bn(qn("notThere"),1.6));return}let a=rC[r];$.meter=Math.min(100,$.meter+t*.009*a.mul*($.exposed?1.35:1)),$.lastRub=o,Math.random()<.25&&Vi(n+(Math.random()-.5)*40,e-20,"\u3053\u3061\u3087","kocho");let l=Qu($.meter);if(o-$.lastLine>(l===0?2200:1500)){$.lastLine=o;let c=r==="feet"&&l>=1&&Math.random()<.5?"feet":r==="armpits"&&l>=1&&Math.random()<.6?"armpits":`stage${l}`;bn(qn(c),1.5),l>=1&&Tt.laugh()}B("tk-zone").textContent=`${a.label}${a.mul>=1.5?"\uFF08\u5F31\u70B9\uFF01\uFF09":""}`,$m(),$.meter>=100&&Cy(!0)}function $m(){$&&(B("tk-fill").style.width=`${$.meter}%`,B("tk-time").textContent=Math.ceil($.timer),B("tk-stage").textContent=Ry[Qu($.meter)],B("tk-stage").className=`st${Qu($.meter)}`)}function Cy(n){!$||$.phase!=="tickle"||($.phase="after",wt.enabled=!0,B("tk-hud").hidden=!0,B("feather").hidden=!0,$.exposed=!1,Yt.exposed=!1,n?(gr=1,wi(Gs.giveup),bn(qn("giveup"),2.5),fs("\u30AE\u30D6\u30A2\u30C3\u30D7\uFF01"),Tt.win(),Xn.enabled&&Xn.add(2)):(gr=0,Yt.variant="pant",_n(un[0]),bn(qn("survived"),2.5),fs("\u6642\u9593\u5207\u308C\u2026")),$.to=setTimeout(Py,3e3))}function fC(){$&&($.phase="endure",$.endure=0,$.timer=8,$.lastLine=0,$.nextTkr=0,jl.level=Math.min(1,.3+.2*$.loseStreak),jl.variant="grin",Ym(!0),wi(Gs.tickler),B("endure-hud").hidden=!1,document.body.classList.add("being-tickled"),Zm())}function Zm(){$&&(B("en-fill").style.width=`${Math.min(100,$.endure)}%`,B("en-time").textContent=Math.ceil($.timer))}function pC(){!$||$.phase!=="endure"||($.endure=Math.min(100,$.endure+Math.max(2.6,4.5-.5*($.loseStreak-1))),Zm(),$.endure>=100&&Iy(!0))}function Iy(n){!$||$.phase!=="endure"||($.phase="after",B("endure-hud").hidden=!0,document.body.classList.remove("being-tickled"),Qr(),n?(_n(un.find(e=>e.id==="shrug")),bn(qn("youEndured"),2.5),fs("\u304C\u307E\u3093\u6210\u529F\uFF01"),Tt.win()):(_n(un.find(e=>e.id==="peace")),bn(qn("youLost"),2.5),fs("\u7B11\u3063\u3061\u3083\u3063\u305F\u2026"),Tt.lose()),Xn.enabled&&Xn.add(1),$.to=setTimeout(Py,3e3))}function Py(){$&&($.phase="pick",gr=0,Ym(),_n(Gs.chant),bn($.loseStreak>=2?"\u3075\u3075\u3063\u3001\u6B21\u3082\u308F\u305F\u3057\u304C\u52DD\u3063\u3061\u3083\u3046\u3088\uFF5E\uFF1F":"\u3082\u3046\u4E00\u56DE\uFF01\u3058\u3083\u3093\u3051\u3093\u2026",1.8),jm(),cd(!0))}function mC(n){if(!$)return;let e=performance.now();if($.phase==="tickle"){$.timer-=n;let t=e-$.lastRub<250;t||($.meter=Math.max(0,$.meter-n*.8));let i=Qu($.meter),s=t?.3+.7*($.meter/100):.12+.2*($.meter/100);Yt.level+=(s-Yt.level)*Math.min(1,n*(t?1:.8)),gr=Yt.level,i!==Yt.stage&&(i>Yt.stage&&(fs(Ry[i]),bn(qn(`stage${i}`),1.6),$.lastLine=e,i>=2&&Tt.laugh()),Yt.stage=i,$.nextVariant=0);let r=i>=1?"pant":"lookAway";if(!t&&e-$.lastRub>1200)Yt.variant!==r&&(Yt.variant=r,i>=1&&Math.random()<.5&&bn(qn("pant"),1.5));else if(e>$.nextVariant){let o=oC[i];Yt.variant=o[Math.floor(Math.random()*o.length)],$.nextVariant=e+2e3+Math.random()*1800}$m(),$.timer<=0&&Cy(!1)}else if($.phase==="endure"){if($.timer-=n,$.endure=Math.max(0,$.endure-n*6),e>$.nextTkr){let t=$.loseStreak,i=t>=3?["tease","mischief","sneak","proud","laugh","tease"]:t===2?["grin","tease","laugh","mischief"]:["grin","laugh"];jl.variant=i[Math.floor(Math.random()*i.length)],$.nextTkr=e+1800+Math.random()*1200}if(e-$.lastLine>2e3){$.lastLine=e;let t=$.loseStreak;bn(qn(t>=3?"tickleYou3":t===2?"tickleYou2":"tickleYou"),1.8),Tt.laugh()}Zm(),$.timer<=0&&Iy(!1)}}$l.forEach(n=>{let e=document.createElement("button");e.innerHTML=`${n.icon}<span>${n.label}</span>`,e.addEventListener("click",()=>cC(n.id)),B("jk-hands").append(e)});B("btn-jk-quit").addEventListener("click",lC);B("btn-endure").addEventListener("pointerdown",n=>{n.preventDefault(),pC()});B("btn-play-janken").addEventListener("click",aC);B("btn-play-battle").addEventListener("click",()=>{ms.forEach(n=>n.hidden=!0),xt.vrm?rd():(ga=!0,Ma([],"\u2694\uFE0F \u5BFE\u6226\u76F8\u624B\u306B\u3059\u308B\u30E2\u30C7\u30EB\u3092\u30BF\u30C3\u30D7\u3057\u3066\u304F\u3060\u3055\u3044"))});B("btn-play-view").addEventListener("click",()=>{Qr(),B("game-panel").hidden=!0});var ed=new cl,ca=null,bi=null;function Km(n,e){if(!Ae)return null;let t=new ye(n/window.innerWidth*2-1,-(e/window.innerHeight)*2+1);return ed.setFromCamera(t,Mt),ed.intersectObject(Ae.scene,!0)[0]||null}var $r=null;Ti.addEventListener("pointerdown",n=>{if($&&$.phase==="tickle"){$r={x:n.clientX,y:n.clientY},Ly(n.clientX,n.clientY,25);return}if(ca={x:n.clientX,y:n.clientY,t:performance.now()},bi=null,Ae&&Xn.enabled&&Gi.touch&&n.isPrimary){let e=Km(n.clientX,n.clientY);e&&Om(e.point)==="head"&&(bi={lastX:n.clientX,lastY:n.clientY,total:0},wt.enabled=!1)}});Ti.addEventListener("pointermove",n=>{if($r){let t=Math.hypot(n.clientX-$r.x,n.clientY-$r.y);$r={x:n.clientX,y:n.clientY},Ly(n.clientX,n.clientY,t);return}if(!bi)return;let e=Math.hypot(n.clientX-bi.lastX,n.clientY-bi.lastY);bi.lastX=n.clientX,bi.lastY=n.clientY,bi.total+=e,bi.total>12&&Xn.onPetMove(e,n.clientX,n.clientY)});var Ny=n=>{if($r){$r=null,B("feather").hidden=!0;return}if($)return;let e=bi&&bi.total>12;if(bi=null,wt.enabled=!0,!ca||!Ae)return;let t=Math.hypot(n.clientX-ca.x,n.clientY-ca.y),i=performance.now()-ca.t<350;if(ca=null,e||t>10||!i||!Gi.touch||n.type!=="pointerup")return;let s=Km(n.clientX,n.clientY),r=GL(n.clientX,n.clientY);if(r&&(!s||r.distance<s.distance)){D||xt.react(gC(r.point),1.4);return}if(!s)return;let o=!mn&&gn.reactionPart||Om(s.point);Xn.onTap(Om(s.point),n.clientX,n.clientY)!=="angry"&&(hi={fn:Xr[o],t:0,dur:1.4})};Ti.addEventListener("pointerup",Ny);Ti.addEventListener("pointercancel",Ny);function gC(n){let e=xt.headNode();return e&&n.y>e.getWorldPosition(new w).y-.05?"head":"body"}function Om(n){let e=Ae.humanoid,t=e.getNormalizedBoneNode("head"),i=e.getNormalizedBoneNode("neck"),s=e.getNormalizedBoneNode("hips");if(t&&i){let r=t.getWorldPosition(new w),o=i.getWorldPosition(new w);if(n.y>o.y+(r.y-o.y)*.5)return"head"}if(s&&i){let r=s.getWorldPosition(new w).y,o=i.getWorldPosition(new w),a=s.getWorldPosition(new w),l=Math.hypot(n.x-a.x,n.z-a.z);if(n.y>r&&n.y<o.y&&l<.18)return"body"}return"other"}function Jm(n){let e=n.hidden;ms.forEach(t=>t.hidden=!0),n.hidden=!e,document.querySelectorAll("#toolbar button[data-panel]").forEach(t=>{t.classList.toggle("active",t.dataset.panel===n.id&&e)})}document.querySelectorAll("#toolbar button[data-panel]").forEach(n=>{n.addEventListener("click",()=>Jm(B(n.dataset.panel)))});document.querySelectorAll(".panel .close").forEach(n=>{n.addEventListener("click",()=>Jm(n.closest(".panel")))});var zu=B("file-vrm"),Gu=B("file-vrma");function Qm(n){Vs&&Vs.pickFile?Vs.pickFile(n):(n==="vrma"?Gu:zu).click()}zu.addEventListener("change",()=>{let n=zu.files[0];n&&ma(URL.createObjectURL(n),n.name,"vrm"),zu.value=""});Gu.addEventListener("change",()=>{let n=Gu.files[0];n&&ma(URL.createObjectURL(n),n.name,"vrma"),Gu.value=""});B("btn-open").addEventListener("click",()=>{let n=B("library-panel");if(!n.hidden){n.hidden=!0;return}Ma()});B("btn-open-empty").addEventListener("click",async()=>{(await Ou()).length?Ma():Qm("vrm")});B("btn-anim").addEventListener("click",()=>Qm("vrma"));B("btn-stop-anim").addEventListener("click",nd);B("btn-view-face").addEventListener("click",()=>ay("face"));B("btn-view-upper").addEventListener("click",()=>ay("upper"));B("btn-view-full").addEventListener("click",Qr);Gi.touch=!0;B("opt-touch").addEventListener("change",n=>Gi.touch=n.target.checked);B("opt-talk").addEventListener("change",n=>{Gi.talk=n.target.checked,Rm={}});B("opt-blink").addEventListener("change",n=>Gi.blink=n.target.checked);B("opt-lookat").addEventListener("change",n=>{Gi.lookAt=n.target.checked,!Gi.lookAt&&Ae&&Ae.lookAt&&Ae.lookAt.reset()});B("opt-aff").addEventListener("change",n=>Xn.setEnabled(n.target.checked));B("btn-aff-reset").addEventListener("click",()=>{confirm("\u3053\u306E\u30E2\u30C7\u30EB\u306E\u597D\u611F\u5EA6\u3092\u30EA\u30BB\u30C3\u30C8\u3057\u307E\u3059\u304B\uFF1F")&&Xn.reset()});B("opt-rotate").addEventListener("change",n=>wt.autoRotate=n.target.checked);B("opt-grid").addEventListener("change",n=>da.visible=n.target.checked);B("btn-bg").addEventListener("click",()=>{ql=(ql+1)%Wu.length,pn.background.setHex(Wu[ql])});B("opt-light").addEventListener("input",n=>{let e=parseFloat(n.target.value);dr.intensity=1.2*e,Fm.intensity=1.8*e});B("btn-shot").addEventListener("click",()=>{xa.render(pn,Mt);let n=Ti.toDataURL("image/png");if(Vs&&Vs.saveScreenshot)Vs.saveScreenshot(n.split(",")[1]);else{let e=document.createElement("a");e.href=n,e.download="vrm-screenshot.png",e.click()}});window.addEventListener("dragover",n=>n.preventDefault());window.addEventListener("drop",n=>{n.preventDefault();let e=n.dataTransfer.files[0];if(!e)return;let t=URL.createObjectURL(e);ma(t,e.name,/\.vrma$/i.test(e.name)?"vrma":"vrm")});window.viewer={loadVRM:(n,e)=>ma(n,e||"","vrm"),loadVRMA:(n,e)=>ma(n,e||"","vrma"),setStatus:ft,_select:n=>_n(un.find(e=>e.id===n)),_motions:un,_battle:()=>D,_cpuAttack:n=>Wn(1,n),_jk:()=>$,_tk:Yt,_forceJ:n=>wi(Qp[n]),_tkr:jl,_select2:n=>_n([...un,...Bl].find(e=>e.id===n)),_tap:n=>hi={fn:Xr[n],t:0,dur:1.4}};var Uy=!1,_C=ma;window.viewer.loadVRM=(n,e)=>(Uy=!0,_C(n,e||"","vrm"));Ou().then(n=>{!Uy&&!Ae&&n.length&&sy(n[0])});Vs&&Vs.onViewerReady&&Vs.onViewerReady();
/*! Bundled license information:

three/build/three.core.js:
three/build/three.module.js:
  (**
   * @license
   * Copyright 2010-2026 Three.js Authors
   * SPDX-License-Identifier: MIT
   *)

@pixiv/three-vrm/lib/three-vrm.module.js:
  (*!
   * @pixiv/three-vrm v3.5.5
   * VRM file loader for three.js.
   *
   * Copyright (c) 2019-2026 pixiv Inc.
   * @pixiv/three-vrm is distributed under MIT License
   * https://github.com/pixiv/three-vrm/blob/release/LICENSE
   *)

@pixiv/three-vrm/lib/three-vrm.module.js:
  (*!
   * @pixiv/three-vrm-core v3.5.5
   * The implementation of core features of VRM, for @pixiv/three-vrm
   *
   * Copyright (c) 2019-2026 pixiv Inc.
   * @pixiv/three-vrm-core is distributed under MIT License
   * https://github.com/pixiv/three-vrm/blob/release/LICENSE
   *)
  (*!
   * @pixiv/three-vrm-materials-mtoon v3.5.5
   * MToon (toon material) module for @pixiv/three-vrm
   *
   * Copyright (c) 2019-2026 pixiv Inc.
   * @pixiv/three-vrm-materials-mtoon is distributed under MIT License
   * https://github.com/pixiv/three-vrm/blob/release/LICENSE
   *)
  (*!
   * @pixiv/three-vrm-materials-hdr-emissive-multiplier v3.5.5
   * Support VRMC_hdr_emissiveMultiplier for @pixiv/three-vrm
   *
   * Copyright (c) 2019-2026 pixiv Inc.
   * @pixiv/three-vrm-materials-hdr-emissive-multiplier is distributed under MIT License
   * https://github.com/pixiv/three-vrm/blob/release/LICENSE
   *)
  (*!
   * @pixiv/three-vrm-materials-v0compat v3.5.5
   * VRM0.0 materials compatibility layer plugin for @pixiv/three-vrm
   *
   * Copyright (c) 2019-2026 pixiv Inc.
   * @pixiv/three-vrm-materials-v0compat is distributed under MIT License
   * https://github.com/pixiv/three-vrm/blob/release/LICENSE
   *)
  (*!
   * @pixiv/three-vrm-node-constraint v3.5.5
   * Node constraint module for @pixiv/three-vrm
   *
   * Copyright (c) 2019-2026 pixiv Inc.
   * @pixiv/three-vrm-node-constraint is distributed under MIT License
   * https://github.com/pixiv/three-vrm/blob/release/LICENSE
   *)
  (*!
   * @pixiv/three-vrm-springbone v3.5.5
   * Spring bone module for @pixiv/three-vrm
   *
   * Copyright (c) 2019-2026 pixiv Inc.
   * @pixiv/three-vrm-springbone is distributed under MIT License
   * https://github.com/pixiv/three-vrm/blob/release/LICENSE
   *)

@pixiv/three-vrm-animation/lib/three-vrm-animation.module.js:
  (*!
   * @pixiv/three-vrm-animation v3.5.5
   * The implementation of VRM Animation
   *
   * Copyright (c) 2019-2026 pixiv Inc.
   * @pixiv/three-vrm-animation is distributed under MIT License
   * https://github.com/pixiv/three-vrm/blob/release/LICENSE
   *)

@pixiv/three-vrm-animation/lib/three-vrm-animation.module.js:
  (*!
   * @pixiv/three-vrm-core v3.5.5
   * The implementation of core features of VRM, for @pixiv/three-vrm
   *
   * Copyright (c) 2019-2026 pixiv Inc.
   * @pixiv/three-vrm-core is distributed under MIT License
   * https://github.com/pixiv/three-vrm/blob/release/LICENSE
   *)
*/
