import {AdditiveBlending, CanvasTexture, Mesh, MeshBasicMaterial, PlaneGeometry, CatmullRomCurve3, Vector3} from 'three';
import {PI, sides, group, panel, block, lathe, seal, wire, batch} from './parts.js';

const full = [-PI, PI];

function dome(head, m) {
  const shell = [
    [.48,1.46,1.31,-.07],[.72,1.48,1.42,-.035],[.87,1.45,1.42,-.04],
    [1.04,1.39,1.37,-.05],[1.23,1.27,1.27,-.065],[1.38,1.10,1.13,-.07],
    [1.50,.91,.96,-.08],[1.59,.65,.72,-.08],[1.65,.37,.43,-.08],
    [1.67,.02,.02,-.08],[1.67,0,0,-.08]
  ];
  const smooth=new CatmullRomCurve3(shell.map(([y,x,z])=>new Vector3(x,y,z))).getPoints(30);
  const dome=smooth.map(({x,y,z})=>[y,x,z,-.052]);
  panel(head,m.carbon,dome,full,68,.86);
  const outer=dome.map(([y,x,z,c])=>[y+.026,x*1.02,z*1.02,c]);
  panel(head,m.shell,outer,[-1.12,1.12],42,.86);
  for(const s of sides){
    const side=group(head);
    side.scale.x=s;
    panel(side,m.alloy,outer,[1.146,2.14],16,.86);
    panel(side,m.steel,outer,[2.171,PI],16,.86);
    const cooler=group(side,1.307,.934,.548);
    cooler.rotation.set(-.34,1.133,0,'YXZ');
    for (let i=0;i<5;i++) block(cooler,m.rubber,(i-2)*.062,0,0,.026,.121,.053,.01);
    block(side,m.carbon,1.285,.19,-.75,.44,1.12,.88,.18).rotation.x=.16;
    block(side,m.alloy,1.315,.19,-.89,.41,.96,.67,.16).rotation.x=.16;
    for(let j=0;j<6;j++)block(side,m.rubber,1.514,.06*j-.11,-.92,.03,.034,.3,.014);
  }
  // One continuous eyebrow and a recessed laminated face shield.
  const glass = [
    [-.64,1.27,1.25,.045],[-.60,1.32,1.31,.04],[-.54,1.36,1.36,.04],
    [-.45,1.41,1.42,.04],[-.26,1.455,1.495,.032],[.02,1.50,1.53,.028],
    [.24,1.525,1.54,.02],[.46,1.53,1.52,.015],[.63,1.515,1.485,.01],
    [.70,1.50,1.47,.005],[.745,1.47,1.43,.005],[.76,1.445,1.41,0]
  ];
  const edge = (_,j)=>{
    const w=[.73,.85,.936,.99,1.05,1.09,1.10,1.09,1.053,1.01,.962,.91][j];
    return [-w,w];
  };
  for(const [mat,scale,dy] of [[m.rubber,1.105,-.093],[m.rim,1.074,-.039],[m.gunmetal,1.052,-.015],[m.glass,1,0]]) {
    const plates=glass.map(([y,x,z,c])=>[y*scale,x+dy,z+dy,c]);
    panel(head,mat,plates,(y,j)=>edge(y,j).map(a=>a*scale),40,.87);
  }
  panel(head,m.rubber,[[.72,1.49,1.455,-.03],[.806,1.464,1.438,-.027]],[-1.13,1.13],40,.86);
  panel(head,m.rim,[[.793,1.477,1.441,-.025],[.816,1.49,1.449,-.029]],[-1.12,1.12],36,.86);
}

function jaw(head,m) {
  panel(head,m.carbon,[
    [-1.34,.06,.06,0],[-1.25,.73,.85,0],[-1.13,1.04,1,-.03],[-.89,1.25,1.16,-.045],
    [-.6,1.38,1.29,-.06],[-.18,1.5,1.41,-.04],[.38,1.50,1.46,-.05],[.84,1.425,1.38,-.065]
  ],full,60);
  const lip=[
    [-1.314,.37,.48,.36],[-1.267,.642,.63,.441],[-1.171,.801,.751,.454],
    [-1.037,.929,.89,.404],[-.87,1.074,1.054,.29],[-.681,1.207,1.183,.158],
    [-.577,1.258,1.226,.057]
  ];
  panel(head,m.alloy,lip,(y,j)=>{const end=.48+.055*j;return [-end,end]},30,.77);
  for (const s of sides) {
    const side=group(head);
    side.scale.x=s;
    const cheek = [
      [-1.25,.8,.68,.328],[-1.19,.936,.868,.228],[-1.03,1.092,1.036,.166],
      [-.84,1.225,1.136,.125],[-.65,1.343,1.219,.083],[-.46,1.426,1.355,.017],
      [-.23,1.5,1.443,0],[.11,1.532,1.452,0],[.5,1.503,1.432,0],[.76,1.467,1.41,0]
    ];
    const seam=[.514,.57,.66,.774,.886,1.063,1.12,1.156,1.17,1.074];
    panel(side,m.steel,cheek,(_,j)=>[seam[j]-.04,2.08],22);
    panel(side,m.shell,cheek.map(([y,x,z,c])=>[y,x+.031,z+.028,c]),(_,j)=>[seam[j],1.55],18);
    const filter=group(side,1.121,-.84,.779);
    filter.rotation.set(.47,.938,.08,'YXZ');
    for (let k=0;k<5;k++) {
      const z=-((k-2)**2)*.0024;
      block(filter,m.recess,(k-2)*.053,.008*k,z,.029,.14,.064,.014).rotation.z=-.12;
    }
    const screw=group(side,.497,-1.017,1.198);
    screw.rotation.set(1.95,.592,0,'YXZ');
    lathe(screw,m.rubber,0,.054,.054,.026);
    lathe(screw,m.rim,.012,.037,.037,.018);
    lathe(screw,m.carbon,.024,.019,.019,.006,6);
  }
  const speaker = group(head,0,-1.126,1.254);
  speaker.rotation.x=.54;
  block(speaker,m.rubber,0,0,0,.35,.048,.034,.019);
  for(let i=-2;i<=2;i++) block(speaker,m.steel,.048*i,0,.018,.009,.03,.007,.002);
  block(speaker,m.signal,0,.006,.02,.061,.012,.008,.003);
}

function bearing(head,m,s) {
  const ear=group(head,s*1.415,-.03,-.068);
  ear.rotation.z=-s*PI/2;
  for(const [mat,y,top,base,height] of [
    [m.rubber,0,.81,.87,.33],[m.steel,.14,.786,.81,.109],
    [m.rubber,.22,.776,.778,.10],[m.rim,.28,.697,.755,.051],
    [m.alloy,.308,.664,.704,.034],[m.carbon,.312,.607,.615,.047],
    [m.rubber,.34,.518,.527,.023],[m.steel,.365,.48,.507,.044],
    [m.gunmetal,.4,.425,.48,.033],[m.carbon,.415,.408,.409,.02]
  ]) lathe(ear,mat,y,top,base,height,64);
  seal(ear,m.rim,.319,.622,.009);
  seal(ear,m.rubber,.404,.425,.008);
  seal(ear,m.signal,.383,.496,.014,1.1*PI).rotation.order='YXZ';
  for(let i=0;i<32;i++){
    const tick=group(ear);
    tick.rotation.y=i*PI/16;
    block(tick,m.ink,.576,.339,0,.037,.01,.008,.001);
  }
  for (let i=0;i<5;i++) {
    const bolt=group(ear);
    bolt.rotation.y=i*2*PI/5;
    const rim=group(bolt,.703,.304,0);
    lathe(rim,m.carbon,0,.034,.034,.01,16);
    lathe(rim,m.rim,.005,.022,.022,.009,10);
    lathe(rim,m.recess,.012,.012,.012,.004,6);
  }
  // The same three facets as the MH mark in the site header.
  const mark=group(ear,0,.428,0);
  mark.rotation.y=PI/2*s;
  for(let i=-1;i<=1;i++) {
    block(mark,m.shell,i*.153,0,0,.081,.012,i===0?.17:.258,.005).rotation.y=.34;
  }
  wire(ear,m.gunmetal,.05,[[.46,.024,-.57],[.89,.06,-.32],[.92,.036,.13],[.78,.035,.49]]);
}

function optics(parent,m) {
  const map=document.createElement('canvas');
  map.width=map.height=128;
  const ctx=map.getContext('2d');
  const light=ctx.createRadialGradient(64,64,0,64,64,64);
  light.addColorStop(0,'rgba(29,239,255,.4)');
  light.addColorStop(.28,'rgba(0,211,255,.235)');
  light.addColorStop(.63,'rgba(0,180,235,.095)');
  light.addColorStop(1,'rgba(0,160,255,0)');
  ctx.fillStyle=light;
  ctx.fillRect(0,0,128,128);
  const halo=new MeshBasicMaterial({map:new CanvasTexture(map),transparent:true,blending:AdditiveBlending,depthWrite:false});
  return sides.map(s=>{
    const lens=group(parent,.582*s,.074,1.487);
    lens.rotation.y=.336*s;
    const mask=block(lens,m.gunmetal,0,0,.014,.226,.503,.23,.109);
    mask.scale.z=.21;
    const edge=block(lens,m.signal,0,0,.04,.188,.447,.19,.091);
    edge.scale.z=.31;
    const core=block(lens,m.bright,0,0,.067,.132,.384,.14,.066);
    core.scale.z=.16;
    const glow=new Mesh(new PlaneGeometry(1.05,1.35),halo);
    lens.add(glow);
    glow.position.z=.113;
    return lens;
  });
}

export function buildHead(parent,m) {
  const head=group(parent,0,.56,0);
  const hardware=group(head);
  dome(hardware,m);
  jaw(hardware,m);
  for (const side of sides) bearing(hardware,m,side);
  batch(hardware);
  return {head,eyes: optics(head,m)};
}
