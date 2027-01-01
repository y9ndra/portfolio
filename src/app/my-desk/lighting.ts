import * as T from "three";
import { RoomEnvironment } from "three/examples/jsm/environments/RoomEnvironment.js";

export function lightStudio(scene:T.Scene,renderer:T.WebGLRenderer,constrained:boolean){
  renderer.outputColorSpace=T.SRGBColorSpace;
  renderer.toneMapping=T.ACESFilmicToneMapping;
  renderer.toneMappingExposure=1.05;
  const room=new RoomEnvironment();
  const generator=new T.PMREMGenerator(renderer);
  const reflection=generator.fromScene(room,.033);
  scene.environment=reflection.texture;
  room.dispose();generator.dispose();
  const key=new T.DirectionalLight(0xfff1e0,2.04);
  const fill=new T.HemisphereLight(0xf9f4f1,0xddc7b2,.66);
  const edge=new T.DirectionalLight(0xe0ecff,.85);
  const bounce=new T.PointLight(0xcceaff,170,53);
  bounce.position.set(3,93,3);
  edge.position.set(65,36,-65);
  scene.add(key,key.target,fill,edge,bounce);
  key.castShadow=true;
  // Keep the same projected penumbra when the device cannot use a large map.
  const size=constrained?1536:2048;
  key.shadow.mapSize.set(size,size);
  key.shadow.bias=-.00008;
  key.shadow.radius=15*size/2048;
  key.shadow.blurSamples=16;
  renderer.shadowMap.enabled=true;
  renderer.shadowMap.type=T.VSMShadowMap;
  renderer.shadowMap.autoUpdate=false;
  const assembled={value:1};
  function aim(center:T.Vector3,r:number,isolated:boolean){
    assembled.value=isolated?0:1;
    bounce.visible=!isolated;
    scene.environmentIntensity=isolated?.61:.31;
    fill.intensity=isolated?.91:.54;
    edge.intensity=isolated?1.22:.15;
    key.intensity=isolated?1.94:1.67;
    key.position.copy(center).addScaledVector(new T.Vector3(-1.55,2.86,1.86),r);
    key.target.position.copy(center);
    Object.assign(key.shadow.camera,{left:-r,right:r,top:r,bottom:-r,near:r*2,far:r*5.7});
    key.shadow.normalBias=r*.0014;
    key.shadow.camera.updateProjectionMatrix();
    renderer.shadowMap.needsUpdate=true;
  }
  return {assembled,aim,dispose(){reflection.dispose();key.shadow.dispose()}};
}

// Fixed shelf occlusion. Keep the light from screens and LEDs
// separate from ambient falloff, and disable the shelf term in inspection.
export function recessLight(root:T.Group,amount:{value:number}) {
  const visited=new Set<T.MeshStandardMaterial>();
  root.traverse(m=>{
    if(!(m instanceof T.Mesh))return;
    const mat=m.material;
    if(!(mat instanceof T.MeshStandardMaterial)||visited.has(mat))return;
    visited.add(mat);
    const compile=mat.onBeforeCompile.bind(mat);
    const key=mat.customProgramCacheKey();
    mat.customProgramCacheKey=()=>key+"-recess";
    mat.onBeforeCompile=(shader,renderer)=>{
      compile(shader,renderer);
      shader.uniforms.assembled=amount;
      shader.vertexShader="varying vec3 deskPos;\n"+shader.vertexShader.replace("#include <worldpos_vertex>",
        "#include <worldpos_vertex>\n deskPos=(modelMatrix*vec4(transformed,1.)).xyz;");
      shader.fragmentShader="varying vec3 deskPos; uniform float assembled;\n"+shader.fragmentShader.replace("#include <opaque_fragment>",`
        vec3 p=deskPos;
        float cavity=(1.-smoothstep(68.,76.,p.y))*(1.-smoothstep(34.,45.,abs(p.x)));
        float shade=1.-.65*cavity*(1.-smoothstep(-23.,29.,p.z));
        float tray=(1.-smoothstep(64.,73.,p.y))*smoothstep(53.,64.,p.y);
        shade*=1.-.53*tray*(1.-smoothstep(16.,33.,p.z))*smoothstep(-29.,-18.,p.z)*(1.-smoothstep(34.,40.,abs(p.x)));
        float lower=1.-smoothstep(0.,62.,p.y);
        shade*=1.-.26*lower*(1.-smoothstep(-30.,12.,p.z));
        float deskMix=mix(1.,shade,assembled);
        outgoingLight=(outgoingLight-totalEmissiveRadiance)*deskMix+totalEmissiveRadiance;
        #include <opaque_fragment>
      `);
    };
  });
}
