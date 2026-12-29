import {
  Scene, PerspectiveCamera, WebGLRenderer, ACESFilmicToneMapping, DirectionalLight,
  HemisphereLight, PMREMGenerator, Mesh, PlaneGeometry, MeshBasicMaterial, Group
} from 'three';
import {finish} from './parts.js';
import {buildHead} from './head.js';
import {buildChassis} from './chassis.js';

// An original studio light rig. No downloaded model, textures or HDR files.
function softboxes(renderer) {
  const stage = new Scene();
  const plane = new PlaneGeometry();
  for (const [x,y,z,width,height,brightness] of [
    [-5,4,3,2.8,5,3.5],[3,6,1,5,2,4.4],
    [4.8,1,3,.65,4,2.4],[0,2.9,-5,7,1.8,5.5],
    [-4,-2.8,-1,1,5,2.2],[1,-4,4,5,.4,.82]
  ]) {
    const card = new Mesh(plane, new MeshBasicMaterial());
    card.material.color.setScalar(brightness);
    card.scale.set(width,height,1);
    card.position.set(x,y,z);
    card.lookAt(0,0,0);
    stage.add(card);
  }
  const pmrem=new PMREMGenerator(renderer);
  const reflection=pmrem.fromScene(stage,0,.1,30,{size:128});
  pmrem.dispose();
  plane.dispose();
  stage.children.forEach(child=>child.material.dispose());
  return reflection;
}

export function createStudio(canvas,context) {
  // A paused renderer may have left 2D texture upload flags on the shared context.
  context.pixelStorei(context.UNPACK_FLIP_Y_WEBGL,false);
  context.pixelStorei(context.UNPACK_PREMULTIPLY_ALPHA_WEBGL,false);
  const renderer=new WebGLRenderer({canvas,context,alpha:true,antialias:true});
  renderer.toneMapping=ACESFilmicToneMapping;
  renderer.toneMappingExposure=1.16;
  const scene=new Scene();
  const camera=new PerspectiveCamera(28,1,.1,40);
  const reflection=softboxes(renderer);
  scene.environment=reflection.texture;
  scene.environmentIntensity=.79;
  scene.add(new HemisphereLight(0xe2efff,0xadb4c7,.69));
  function light(color,intensity,x,y,z) {
    const lamp=new DirectionalLight(color,intensity);
    lamp.position.set(x,y,z);
    scene.add(lamp);
    return lamp;
  }
  light(0xffffff,2.05,-3,5,3);
  light(0xe2eaff,2.15,3,4,-4);
  const rim=light(0x40ebff,2.1,-3.3,.4,-5);
  const model=new Group();
  scene.add(model);
  const materials=finish();
  const {head,eyes}=buildHead(model,materials);
  buildChassis(model,materials);

  return {
    resize(width,height,ratio) {
      renderer.setPixelRatio(ratio);
      renderer.setSize(width,height,false);
      camera.aspect=width/height;
      camera.updateProjectionMatrix();
    },
    render({yaw=-.44,pitch=.035,blink=1,attention=0,scroll=0}={}) {
      head.rotation.set(pitch,yaw,-.032-(yaw+.40)*.065,'YXZ');
      for (const [i,lens] of eyes.entries()) {
        const slide=(yaw+.44)*.11;
        lens.scale.y=blink;
        lens.position.set((i===0?-.582:.582)+slide,.074-pitch*.203,
          1.487+(i===0?slide:-slide)*.35);
      }
      rim.intensity=2.1+attention*1.6;
      camera.position.set(0,.32+scroll*.57,10.45+scroll*.35);
      camera.lookAt(0,-.01,0);
      renderer.render(scene,camera);
    },
    dispose() {
      const unique=new Set(Object.values(materials));
      model.traverse(part=>{
        if(!part.isMesh) return;
        part.geometry.dispose();
        unique.add(part.material);
      });
      for (const material of unique) {
        material.map?.dispose();
        material.dispose();
      }
      reflection.dispose();
      renderer.dispose();
    }
  };
}
