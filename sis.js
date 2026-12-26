// Gece sisi: yere yakın dalgalanan sis + yukarı doğru seyrelen pus. Bütün malzemelerin sis parçası burada değişir (ek katman çizilmez).
// THREE.Fog.near zamanı, far yoğunluğu taşır. near = -1: gündüz, yalnız uzağın pusu (sis tuzağında far büyür, ilk 3 metre açık kalır).
import * as THREE from 'three'; import { GOK } from './gok.js?v=1798276372';
const e0 = 30 / 57.3, gl = Math.hypot(GOK.gunes[0], GOK.gunes[2]); const e1 = 52 / 57.3; export const GUN = new THREE.Vector3(GOK.gunes[0] / gl * Math.cos(e1), Math.sin(e1), GOK.gunes[2] / gl * Math.cos(e1)); export const AY = new THREE.Vector3(GOK.gunes[0] / gl * Math.cos(e0), Math.sin(e0), GOK.gunes[2] / gl * Math.cos(e0));
const C = THREE.ShaderChunk, a3 = AY.toArray().map(v => v.toFixed(4)).join();
C.fog_pars_vertex = '#ifdef USE_FOG\nvarying vec3 vSisW;\n#endif';
C.fog_vertex = '#ifdef USE_FOG\nvSisW = cameraPosition + mvPosition.xyz * mat3(viewMatrix);\n#endif';
C.fog_pars_fragment = `#ifdef USE_FOG
uniform vec3 fogColor; uniform float fogNear; uniform float fogFar; varying vec3 vSisW;
float sH(vec2 p){p=fract(p*vec2(.1031,.1137));p+=dot(p,p.yx+33.3);return fract(p.x*p.y*17.);}
float sN(vec2 p){vec2 i=floor(p),f=fract(p);f=f*f*(3.-2.*f);return mix(mix(sH(i),sH(i+vec2(1,0)),f.x),mix(sH(i+vec2(0,1)),sH(i+vec2(1,1)),f.x),f.y);}
float sisKat(vec3 w){vec3 r=w-cameraPosition;float d=length(r),dy=r.y,h=.62;if(fogNear<-.5)return max(0.,d-2.3)*fogFar;float a=exp(-max(cameraPosition.y,0.)/h),b=exp(-max(w.y,0.)/h);
float al=abs(dy)>.02?h*(a-b)/dy:a;vec2 q=w.xz*.42+vec2(fogNear*.11,fogNear*.05);float n=sN(q)*.65+sN(q*2.3-fogNear*.09)*.35;
return d*fogFar*exp(-max(cameraPosition.y+dy*.5,0.)/10.)+d*abs(al)*.95*smoothstep(.12,.85,n);}
#endif`;
C.fog_fragment = `#ifdef USE_FOG
float sisF=1.-exp(-sisKat(vSisW));vec3 sisY=normalize(vSisW-cameraPosition);
gl_FragColor.rgb=mix(gl_FragColor.rgb,fogColor*(1.+(fogNear<-.5?0.:1.3)*pow(max(0.,dot(sisY,vec3(${a3}))),5.)),min(sisF,fogNear<-.5?.985:.93));
#endif`;
