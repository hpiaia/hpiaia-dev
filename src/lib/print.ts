import { Color, type MeshStandardMaterial } from 'three'

const printFinish = {
  saturation: 0.68,
  contrast: 0.84,
  paper: '#48423a',
  grain: 0.006,
  roughness: 0.9,
}

// Both desk models share the same 1024-unit box layout, even with downsampled textures.
const boxFinish = `
  vec2 atlas = vMapUv * 1024.0;
  bool spine = atlas.x >= 800.0;
  if (spine || atlas.y < 390.0) {
    float across = spine
      ? (atlas.x - (atlas.x < 911.0 ? 855.0 : 966.0)) / 55.0
      : (atlas.y - (atlas.y < 192.0 ? 93.0 : 286.0)) / 96.0;
    float edge = smoothstep(0.42, 0.94, abs(across));
    float ink = max(max(diffuseColor.r, diffuseColor.g), diffuseColor.b);
    float title = smoothstep(0.08, 0.48, ink);
    diffuseColor.rgb *= mix(0.48, 1.0, title) * (1.0 - 0.93 * edge);
  }
`

export function printedMaterial(original: MeshStandardMaterial, kind: 'box' | 'disc') {
  const material = original.clone()
  material.roughness = Math.max(material.roughness, printFinish.roughness)
  material.onBeforeCompile = (shader) => {
    shader.uniforms.printSaturation = { value: printFinish.saturation }
    shader.uniforms.printContrast = { value: printFinish.contrast }
    shader.uniforms.printPaper = { value: new Color(printFinish.paper) }
    shader.uniforms.printGrain = { value: printFinish.grain }
    shader.fragmentShader = `
      uniform float printSaturation;
      uniform float printContrast;
      uniform vec3 printPaper;
      uniform float printGrain;
    ${shader.fragmentShader}`
    shader.fragmentShader = shader.fragmentShader.replace(
      '#include <map_fragment>',
      `#include <map_fragment>
      #ifdef USE_MAP
        ${kind === 'box' ? boxFinish : ''}
        float printLuma = dot(diffuseColor.rgb, vec3(0.2126, 0.7152, 0.0722));
        diffuseColor.rgb = mix(vec3(printLuma), diffuseColor.rgb, printSaturation);
        diffuseColor.rgb = mix(printPaper, diffuseColor.rgb, printContrast);
        float printNoise = fract(sin(dot(floor(vMapUv * 512.0), vec2(12.9898, 78.233))) * 43758.5453);
        diffuseColor.rgb = max(vec3(0.0), diffuseColor.rgb + (printNoise - 0.5) * printGrain);
      #endif`,
    )
  }
  material.customProgramCacheKey = () => `faded-print-${kind}`
  return material
}
