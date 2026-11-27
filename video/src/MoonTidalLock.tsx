import React, {useMemo} from 'react';
import {ThreeCanvas} from '@remotion/three';
import {useLoader} from '@react-three/fiber';
import {Audio, Easing, interpolate, spring, staticFile, useCurrentFrame, useVideoConfig} from 'remotion';
import * as THREE from 'three';

const clamp = {extrapolateLeft: 'clamp' as const, extrapolateRight: 'clamp' as const};

const smooth = (f:number, a:number, b:number) => interpolate(f, [a,b], [0,1], {easing:Easing.inOut(Easing.cubic), ...clamp});

function makeTexture(kind:'earth'|'moon') {
  const c=document.createElement('canvas'); c.width=1024; c.height=512;
  const g=c.getContext('2d')!;
  const base=kind==='earth' ? '#15446d' : '#777674'; g.fillStyle=base; g.fillRect(0,0,c.width,c.height);
  // Deterministic, layered detail: enough texture to read as a planet at render resolution.
  for(let i=0;i<(kind==='earth'?1600:2500);i++){
    const seed=(i*9301+49297)%233280/233280, seed2=(i*233+17)%1000/1000;
    const px=seed*c.width, py=seed2*c.height, r=kind==='earth'?4+(i%17)*3:2+(i%31)*2;
    if(kind==='earth') {
      g.fillStyle=i%3 ? `hsla(${95+(i%6)*8}, ${35+(i%4)*9}%, ${20+(i%5)*5}%, .86)` : 'rgba(220,236,204,.28)';
      g.beginPath(); g.ellipse(px,py,r*2.2,r,0.35,0,Math.PI*2); g.fill();
    } else {
      g.fillStyle=i%2 ? 'rgba(49,48,47,.28)' : 'rgba(202,200,193,.14)';
      g.beginPath();g.arc(px,py,r,0,Math.PI*2);g.fill();
      if(i%9===0){g.strokeStyle='rgba(40,39,38,.28)';g.lineWidth=1.5;g.beginPath();g.arc(px,py,r*1.55,0,Math.PI*2);g.stroke();}
    }
  }
  const tex=new THREE.CanvasTexture(c); tex.colorSpace=THREE.SRGBColorSpace; tex.wrapS=THREE.RepeatWrapping; return tex;
}

const Stars:React.FC=()=>{
 const geometry=useMemo(()=>{const positions:number[]=[]; for(let i=0;i<2100;i++){const a=i*2.399963, r=34+(i%83)*.54, z=((i*37)%190)-95;positions.push(Math.cos(a)*r,Math.sin(a)*r,z);}const g=new THREE.BufferGeometry();g.setAttribute('position',new THREE.Float32BufferAttribute(positions,3));return g;},[]);
 return <points geometry={geometry}><pointsMaterial size={0.055} color="#b9ceff" transparent opacity={.86} sizeAttenuation /></points>;
};

const Earth:React.FC=()=>{const [map,normal,specular]=useLoader(THREE.TextureLoader,[staticFile('earth.jpg'),staticFile('earth-normal.jpg'),staticFile('earth-specular.jpg')]); map.colorSpace=THREE.SRGBColorSpace; return <group>
 <mesh castShadow receiveShadow><sphereGeometry args={[2.15,128,128]}/><meshStandardMaterial map={map} normalMap={normal} normalScale={new THREE.Vector2(.35,.35)} roughnessMap={specular} roughness={.64} metalness={0}/></mesh>
 <mesh scale={1.018}><sphereGeometry args={[2.15,96,96]}/><meshBasicMaterial color="#4eabff" transparent opacity={.12} side={THREE.BackSide}/></mesh>
 <mesh rotation={[0,0.2,0]}><ringGeometry args={[2.22,2.235,96]}/><meshBasicMaterial color="#8fceff" transparent opacity={.32} side={THREE.DoubleSide}/></mesh>
 </group>};

const Moon:React.FC<{phase:number; orbit:number}>=({phase,orbit})=>{
 const frame=useCurrentFrame(); const map=useLoader(THREE.TextureLoader,staticFile('moon.jpg')); map.colorSpace=THREE.SRGBColorSpace;
 const fast=frame*.18; const slowed=frame*.07; const spin=phase<.25?fast:phase<.63?fast*(1-phase*.8)+slowed*phase*.8:0;
 const bulge=phase<.65 ? 1.22 : 1.075;
 return <group rotation={[0,orbit,0]}>
   <group position={[5.65,0,0]} rotation={[0,spin,0]}>
    <mesh scale={[bulge,1,1]} castShadow><sphereGeometry args={[.92,128,128]}/><meshStandardMaterial map={map} roughness={.94} metalness={0}/></mesh>
    <mesh scale={[bulge*1.055,1.055,1.055]}><sphereGeometry args={[.92,96,96]}/><meshBasicMaterial color="#ffbf65" transparent opacity={phase<.68?.12:.025} /></mesh>
    <mesh position={[-.86,0.2,.28]}><sphereGeometry args={[.085,22,22]}/><meshStandardMaterial color="#17191c" roughness={1}/></mesh>
   </group>
 </group>;
};

const OrbitPath:React.FC=()=>{const curve=useMemo(()=>new THREE.EllipseCurve(0,0,5.65,5.65,0,Math.PI*2,false,0),[]);const pts=useMemo(()=>curve.getPoints(280).map(p=>new THREE.Vector3(p.x,0,p.y)),[curve]);const geo=useMemo(()=>new THREE.BufferGeometry().setFromPoints(pts),[pts]);return <line geometry={geo}><lineBasicMaterial color="#5e91cf" transparent opacity={.38}/></line>};

const TidalArrows:React.FC<{visible:number;orbit:number}>=({visible,orbit})=> <group visible={visible>.02} rotation={[0,orbit,0]}>
 <mesh position={[4.45,0,0]} rotation={[0,0,Math.PI/2]}><cylinderGeometry args={[.018,.018,5.3,12]}/><meshBasicMaterial color="#ffcc7d" transparent opacity={visible*.9}/></mesh>
 <mesh position={[1.86,0,0]} rotation={[0,0,-Math.PI/2]}><coneGeometry args={[.13,.4,18]}/><meshBasicMaterial color="#ffcc7d" transparent opacity={visible*.9}/></mesh>
 <mesh position={[7.05,0,0]} rotation={[0,0,Math.PI/2]}><coneGeometry args={[.13,.4,18]}/><meshBasicMaterial color="#ffcc7d" transparent opacity={visible*.9}/></mesh>
 </group>;

const Scene:React.FC=()=>{
 const f=useCurrentFrame(); const phase=f/1980; const orbit=f*.0095; const cameraZ=interpolate(f,[0,340,1540,1980],[16,13,15,13],clamp);
 return <ThreeCanvas width={1920} height={1080} camera={{position:[0,5,cameraZ],fov:34}} gl={{antialias:true}}>
  <color attach="background" args={["#03040b"]}/><fog attach="fog" args={["#03040b",18,62]}/>
  <ambientLight intensity={.12}/><pointLight position={[-6,7,8]} intensity={750} color="#d7e8ff" distance={28}/><pointLight position={[9,1,2]} intensity={180} color="#ffca89" distance={14}/>
  <Stars/><group rotation={[0.32,0,0]}><OrbitPath/><Earth/><Moon phase={phase} orbit={orbit}/><TidalArrows orbit={orbit} visible={smooth(f,300,420)*(1-smooth(f,1060,1170))}/></group>
 </ThreeCanvas>;
};

const Copy:React.FC=()=>{const f=useCurrentFrame(); const {fps}=useVideoConfig(); const caption=f<360?'THE YOUNG MOON SPINS AHEAD':f<760?'EARTH RAISES TIDES IN SOLID ROCK':f<1250?'ROCK FLEXING DRAINS SPIN ENERGY':'ONE ROTATION. ONE ORBIT.'; const body=f<360?'Early on, the Moon turned much faster than it orbited Earth.':f<760?'Earth pulls a little harder on the near side than the far side, stretching the Moon by metres.':f<1250?'The moving bulge flexes rock. Internal friction turns a tiny amount of spin into heat — over billions of years.':'The Moon now makes one turn for every orbit. Its marked near-side hemisphere keeps facing Earth.'; const show=spring({frame:f%420,fps,config:{damping:180,mass:.5}});return <div style={{position:'absolute',zIndex:10,inset:0,color:'white',fontFamily:'Arial, sans-serif',pointerEvents:'none',background:'radial-gradient(circle at 50% 50%, transparent 45%, rgba(0,0,0,.48) 115%)'}}>
 <div style={{position:'absolute',top:74,left:88,opacity:show,transform:`translateY(${(1-show)*18}px)`,maxWidth:680}}><div style={{fontSize:18,letterSpacing:6,color:'#96e8f0',fontWeight:700}}>GRAVITY, TIME &amp; TIDAL LOCKING</div><div style={{fontSize:64,lineHeight:1.02,fontWeight:800,letterSpacing:-2,marginTop:17}}>{caption}</div><div style={{fontSize:25,lineHeight:1.38,color:'#d3d9e5',marginTop:22,maxWidth:610}}>{body}</div></div>
 <div style={{position:'absolute',bottom:72,left:88,fontSize:17,letterSpacing:2,color:'#aeb9cb'}}>EXAGGERATED SCALE · REAL PHYSICS</div>
 {f>760&&<div style={{position:'absolute',right:100,bottom:90,textAlign:'right'}}><div style={{fontSize:76,fontWeight:800,color:'#ffdc9d'}}>27.3 DAYS</div><div style={{fontSize:22,color:'#d2d9e9'}}>spin period = orbital period</div></div>}
 </div>};

export const MoonTidalLock:React.FC=()=> <><Scene/><Copy/><Audio src={staticFile('narration.wav')} /></>;
