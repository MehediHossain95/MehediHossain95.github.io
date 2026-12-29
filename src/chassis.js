import {PI, sides, group, panel, block, lathe, seal, wire, batch} from './parts.js';

export function buildChassis(parent,m) {
  const rig = group(parent,0,0,-.084);
  const neck = group(rig);
  lathe(neck,m.rubber,-1.135,.664,.58,1.02);
  for(let i=0;i<6;i++) {
    const y=-1.525+i*.141;
    lathe(neck,m.steel,y,.567,.632,.073);
    seal(neck,m.gunmetal,y+.054,.622,.031);
    seal(neck,m.alloy,y+.073,.612,.013);
  }
  lathe(neck,m.carbon,-.841,.755,.693,.226);
  lathe(neck,m.rim,-.944,.711,.694,.052);
  const hull=[
    [-3,2.81,1.21,-.05],[-2.54,2.7,1.205,-.068],[-2.165,2.451,1.179,-.084],
    [-1.953,2.172,1.093,-.104],[-1.795,1.76,.974,-.13],[-1.647,1.115,.841,-.108],
    [-1.576,.87,.8,-.069],[-1.56,.736,.721,-.044]
  ];
  panel(rig,m.carbon,hull,[-PI,PI],56,.77);
  const collar=group(rig,0,0,-.05);
  lathe(collar,m.gunmetal,-1.58,.89,1.08,.2);
  lathe(collar,m.alloy,-1.466,.865,.89,.033);
  lathe(collar,m.rubber,-1.43,.806,.825,.052);
  seal(collar,m.signal,-1.534,.961,.019);
  for(const s of sides){
    const side=group(rig);
    side.scale.x=s;
    const actuator=group(side,.59,-1.163,.429);
    actuator.rotation.z=-.335;
    lathe(actuator,m.rim,0,.091,.091,.728,20);
    lathe(actuator,m.rubber,.193,.152,.152,.25,20);
    lathe(actuator,m.steel,-.244,.137,.16,.235,20);
    seal(actuator,m.alloy,.091,.157,.016);
    for (let j=0;j<4;j++) {
      const radius=.041+j*.004;
      wire(side,j===2?m.steel:m.rubber,radius,[
        [.71,-.735,-.05-j*.117],[.835,-.995,-.005-j*.117],
        [.755,-1.366,-.005-j*.117],[.725,-1.593,-.057-j*.117]
      ]);
    }
    panel(side,m.steel,hull.slice(0,-1).map(([y,x,z,c])=>[y,x+.06,z+.045,c]),
      (_,i)=>[.018+i*.027,1.135-.079*i],24,.77);
    panel(side,m.alloy,hull.slice(0,-1).map(([y,x,z,c])=>[y,x+.16,z+.147,c]),
      (_,i)=>[.268+i*.036,1.12-.088*i],17,.77);
    const pauldron=group(side,2.106,-2.116,-.057);
    pauldron.rotation.z=-.264;
    block(pauldron,m.rubber,.16,-.245,-.144,1.535,1.163,1.871,.47);
    block(pauldron,m.gunmetal,.172,-.15,-.14,1.521,1.203,1.9,.448);
    block(pauldron,m.alloy,.202,-.111,-.166,1.411,1.21,1.903,.432);
    for (let i=0;i<5;i++) {
      block(pauldron,m.rubber,.028+i*.062,.091,.757,.026,.143,.047,.012).rotation.z=-.162;
    }
    wire(side,m.rubber,.092,[[.983,-1.674,-.372],[1.198,-1.535,-.438],[1.739,-1.683,-.439]]);
  }
  const breast=group(rig,0,-2.062,1.099);
  breast.rotation.x=-.242;
  block(breast,m.rubber,0,0,0,.382,.141,.081,.047);
  for(let i=-1;i<=1;i++)block(breast,i===-1?m.signal:m.steel,i*.092,0,.048,.054,.027,.015,.007);
  rig.rotation.y=-.16;
  batch(rig);
  return rig;
}
