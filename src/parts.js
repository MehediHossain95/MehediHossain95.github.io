import {
  BufferGeometry, Float32BufferAttribute, Mesh, MeshStandardMaterial, MeshBasicMaterial,
  Group, CylinderGeometry, TorusGeometry, Vector3, TubeGeometry, CatmullRomCurve3, DoubleSide
} from 'three';
import {RoundedBoxGeometry} from 'three/addons/geometries/RoundedBoxGeometry.js';
import {mergeGeometries} from 'three/addons/utils/BufferGeometryUtils.js';

export const PI = Math.PI;
export const sides = [-1, 1];

export function group(parent, x = 0, y = 0, z = 0) {
  const part = new Group();
  parent.add(part);
  part.position.set(x, y, z);
  return part;
}

export function metal(color, roughness, metalness = .8) {
  return new MeshStandardMaterial({color, roughness, metalness, side: DoubleSide});
}

export function finish() {
  return {
    shell: metal(0x86919b, .39, .84),
    alloy: metal(0x52606d, .36),
    steel: metal(0x475361, .34),
    carbon: metal(0x21262b, .46, .59),
    rubber: metal(0x070a0d, .63, .36),
    recess: metal(0x020304, .54, .15),
    rim: metal(0xc1cad3, .19, .91),
    glass: metal(0x080e13, .225, .82),
    gunmetal: metal(0x16212c, .29, .72),
    bright: new MeshBasicMaterial({color: 0x9cffff, toneMapped:false}),
    signal: new MeshBasicMaterial({color: 0x21d9f2, toneMapped:false}),
    ink: new MeshBasicMaterial({color: 0x11161c})
  };
}

function mount(parent, geometry, material, x, y, z) {
  const part = new Mesh(geometry, material);
  parent.add(part);
  part.position.set(x,y,z);
  return part;
}

export function block(parent, material, x, y, z, w, h, depth, radius = .025) {
  return mount(parent, new RoundedBoxGeometry(w, h, depth, 2, radius), material, x, y, z);
}

export function lathe(parent, material, y, top, bottom, height, segments = 48) {
  return mount(parent, new CylinderGeometry(top,bottom,height,segments), material, 0,y,0);
}

export function seal(parent, material, y, radius, tube, arc = 2*PI) {
  const part = mount(parent, new TorusGeometry(radius, tube, 7, 56, arc), material, 0,y,0);
  part.rotation.x = PI/2;
  return part;
}

export function wire(parent, material, radius, points) {
  const curve = new CatmullRomCurve3(points.map(p => new Vector3(...p)));
  return mount(parent, new TubeGeometry(curve, 18, radius, 6, false), material, 0,0,0);
}

// Sample a smooth, horizontal cross section for each row of a curved plate.
// The whole face uses the same angular coordinates so the seams line up.
export function panel(parent, material, rows, sector, columns = 40, power = .8) {
  const positions = [], indices = [];
  const curve = value => Math.sign(value)*Math.abs(value)**power;
  rows.forEach(([y,rx,rz,offset = 0], j) => {
    const [start, end] = typeof sector === 'function' ? sector(y,j) : sector;
    for (let i = 0; i <= columns; i++) {
      const angle = start + (end-start)*i/columns;
      const k = positions.length / 3;
      positions.push(rx * curve(Math.sin(angle)), y, offset + rz * curve(Math.cos(angle)));
      if (i && j) {
        const left = k-1, below = k-columns-1;
        indices.push(below-1,below,k, below-1,k,left);
      }
    }
  });
  const geometry = new BufferGeometry();
  geometry.setAttribute('position',new Float32BufferAttribute(positions,3));
  geometry.setIndex(indices);
  geometry.computeVertexNormals();
  return mount(parent,geometry,material,0,0,0);
}

// Only the neck, optics and head move. Batch the rest by finish once on load.
export function batch(root) {
  const batches = new Map();
  root.updateWorldMatrix(true,true);
  const inverse = root.matrixWorld.clone().invert();
  root.traverse(part=>{
    if (!part.isMesh) return;
    const geometry = part.geometry.index ? part.geometry.toNonIndexed() : part.geometry;
    geometry.deleteAttribute('uv');
    geometry.applyMatrix4(inverse.clone().multiply(part.matrixWorld));
    if (!batches.has(part.material)) batches.set(part.material, []);
    batches.get(part.material).push(geometry);
    if (geometry !== part.geometry) part.geometry.dispose();
  });
  root.clear();
  for (const [material, parts] of batches) {
    root.add(new Mesh(mergeGeometries(parts),material));
    for(const geo of parts) geo.dispose();
  }
}
