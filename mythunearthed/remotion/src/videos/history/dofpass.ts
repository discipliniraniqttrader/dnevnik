// The bison/pirate depth-of-field + bloom pass as a reusable helper (23.12.2026) for the new HR survival stages.
import * as THREE from "three";

export class DofPass {
  rt?: THREE.WebGLRenderTarget; post?: THREE.ShaderMaterial; pScene = new THREE.Scene(); pCam = new THREE.OrthographicCamera(-1, 1, 1, -1, 0, 1);
  render(r: THREE.WebGLRenderer, scene: THREE.Scene, cam: THREE.PerspectiveCamera, focus: number, blur = 0.0028) {
    if (r.shadowMap.type !== THREE.PCFSoftShadowMap) { r.shadowMap.type = THREE.PCFSoftShadowMap; r.shadowMap.needsUpdate = true; }
    const sz = r.getDrawingBufferSize(new THREE.Vector2());
    if (!this.rt || this.rt.width !== sz.x || this.rt.height !== sz.y) {
      this.rt?.dispose(); const dt = new THREE.DepthTexture(sz.x, sz.y); dt.type = THREE.UnsignedIntType;
      this.rt = new THREE.WebGLRenderTarget(sz.x, sz.y, { type: THREE.HalfFloatType, depthTexture: dt, samples: 4 });
      if (!this.post) { this.post = new THREE.ShaderMaterial({
        uniforms: { tC: { value: null }, tD: { value: null }, near: { value: 0.3 }, far: { value: 3000 }, focus: { value: 6 }, px: { value: new THREE.Vector2() }, maxR: { value: 10 } },
        vertexShader: `varying vec2 vU; void main(){ vU = uv; gl_Position = vec4(position.xy, 0.0, 1.0); }`,
        fragmentShader: `uniform sampler2D tC; uniform sampler2D tD; uniform float near; uniform float far; uniform float focus; uniform vec2 px; uniform float maxR; varying vec2 vU;
          float lin(float d){ float z = d * 2.0 - 1.0; return 2.0 * near * far / (far + near - z * (far - near)); }
          float coc(vec2 u){ float z = lin(texture2D(tD, u).r); float c = (z - focus) / z; return clamp(c > 0.0 ? c * 1.2 : -c * 0.9, 0.0, 1.0) * maxR; }
          void main(){
            vec2 uv = vU; float c0 = coc(uv); vec3 acc = texture2D(tC, uv).rgb; float w = 1.0; vec3 bl = vec3(0.0);
            for (int i = 0; i < 32; i++) { float fi = float(i) + 0.5; float a = fi * 2.39996; float q = sqrt(fi / 32.0); vec2 o = vec2(cos(a), sin(a)) * q;
              vec2 u = uv + o * maxR * px; float ci = coc(u); float wi = smoothstep(q * maxR - 1.0, q * maxR + 1.0, min(ci, c0 + 2.0)); acc += texture2D(tC, u).rgb * wi; w += wi;
              vec3 g = texture2D(tC, uv + o * maxR * 5.0 * px).rgb; bl += max(g - vec3(1.2), vec3(0.0)); }
            gl_FragColor = vec4(acc / w + bl * (0.8 / 32.0), 1.0);
            #include <tonemapping_fragment>
            #include <colorspace_fragment>
          }` });
        const q = new THREE.Mesh(new THREE.PlaneGeometry(2, 2), this.post); q.frustumCulled = false; this.pScene.add(q); }
    }
    r.setRenderTarget(this.rt); r.render(scene, cam); r.setRenderTarget(null);
    const u = this.post!.uniforms; u.tC.value = this.rt.texture; u.tD.value = this.rt.depthTexture; u.near.value = cam.near; u.far.value = cam.far; u.focus.value = focus;
    u.px.value.set(1 / sz.x, 1 / sz.y); u.maxR.value = blur * sz.y;
    r.render(this.pScene, this.pCam);
  }
}

export type V3 = [number, number, number];
export type O = { c: V3; d: number; el: number; az: number; fov?: number };
/** camera keyframe from a position + a look point (orbit params), as bisonbuild's PL without the pull-back */
export const PO = (pos: V3, look: V3, fov = 46): O => { const dx = look[0] - pos[0], dy = pos[1] - look[1], dz = pos[2] - look[2], d = Math.hypot(dx, dy, dz), ce = Math.hypot(dx, dz);
  return { c: look, d, el: (Math.atan2(dy, ce) * 180) / Math.PI, az: (Math.atan2(dz, dx) * 180) / Math.PI, fov }; };
