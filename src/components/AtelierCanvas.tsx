import { useEffect, useRef, useState } from 'react';
import * as THREE from 'three';
import { OrbitControls } from 'three/addons/controls/OrbitControls.js';
import { RoomEnvironment } from 'three/addons/environments/RoomEnvironment.js';
import type { AtelierFinishId, AtelierModelId } from '../types/store';
import { buildAtelierModel, FINISH_PALETTE, type BuiltModel } from '../three/atelierModels';

export type CameraPresetId = 'hero' | 'top' | 'profile';

interface AtelierCanvasProps {
  modelId: AtelierModelId;
  finishId: AtelierFinishId;
  explodeAmount: number;
  cameraPreset: CameraPresetId;
  presetTrigger: number;
}

const CAMERA_PRESETS: Record<
  CameraPresetId,
  { pos: [number, number, number]; target: [number, number, number] }
> = {
  hero: { pos: [3.6, 2.35, 4.1], target: [0, 1.35, 0] },
  top: { pos: [0.05, 5.2, 1.4], target: [0, 1.25, 0] },
  profile: { pos: [4.6, 1.45, 0.25], target: [0, 1.35, 0] },
};

function detectSoftwareGl(): boolean {
  try {
    const canvas = document.createElement('canvas');
    const gl = canvas.getContext('webgl2');
    if (!gl) return true;
    const ext = gl.getExtension('WEBGL_debug_renderer_info');
    const param = ext ? ext.UNMASKED_RENDERER_WEBGL : gl.RENDERER;
    const gpu = String(gl.getParameter(param));
    gl.getExtension('WEBGL_lose_context')?.loseContext();
    return /SwiftShader|llvmpipe|softpipe|Software|Basic Render/i.test(gpu);
  } catch {
    return true;
  }
}

function createRadialShadowTexture(): THREE.CanvasTexture {
  const canvas = document.createElement('canvas');
  canvas.width = 128;
  canvas.height = 128;
  const ctx = canvas.getContext('2d');
  if (ctx) {
    const grad = ctx.createRadialGradient(64, 64, 8, 64, 64, 62);
    grad.addColorStop(0, 'rgba(0,0,0,0.55)');
    grad.addColorStop(0.55, 'rgba(0,0,0,0.22)');
    grad.addColorStop(1, 'rgba(0,0,0,0)');
    ctx.fillStyle = grad;
    ctx.fillRect(0, 0, 128, 128);
  }
  const tex = new THREE.CanvasTexture(canvas);
  tex.colorSpace = THREE.SRGBColorSpace;
  return tex;
}

const _camTargetPos = new THREE.Vector3();
const _camTargetLook = new THREE.Vector3();

export function AtelierCanvas({
  modelId,
  finishId,
  explodeAmount,
  cameraPreset,
  presetTrigger,
}: AtelierCanvasProps) {
  const canvasMountRef = useRef<HTMLDivElement | null>(null);
  const [contextLost, setContextLost] = useState(false);

  // Mutable refs so state updates never tear down the WebGLRenderer
  const stateRef = useRef({
    modelId,
    finishId,
    targetExplode: explodeAmount,
    currentExplode: explodeAmount,
    transitionActive: false,
    targetCamPos: new THREE.Vector3(...CAMERA_PRESETS.hero.pos),
    targetLook: new THREE.Vector3(...CAMERA_PRESETS.hero.target),
  });

  const sceneApiRef = useRef<{
    rebuildModel: (m: AtelierModelId, f: AtelierFinishId) => void;
    updateFinish: (f: AtelierFinishId) => void;
    requestRender: () => void;
  } | null>(null);

  // Mount WebGLRenderer and Scene once
  useEffect(() => {
    const container = canvasMountRef.current;
    if (!container) return;

    const isSoftwareGl = detectSoftwareGl();
    const width = container.clientWidth || 1200;
    const height = container.clientHeight || 680;

    const renderer = new THREE.WebGLRenderer({
      antialias: !isSoftwareGl,
      powerPreference: 'high-performance',
      preserveDrawingBuffer: true,
    });
    renderer.outputColorSpace = THREE.SRGBColorSpace;
    renderer.toneMapping = THREE.ACESFilmicToneMapping;
    renderer.toneMappingExposure = 1.1;
    renderer.setPixelRatio(
      isSoftwareGl ? 1 : Math.min(window.devicePixelRatio, 2),
    );
    renderer.setSize(width, height);
    renderer.shadowMap.enabled = !isSoftwareGl;
    renderer.shadowMap.type = THREE.PCFSoftShadowMap;
    renderer.domElement.style.display = 'block';
    renderer.domElement.style.width = '100%';
    renderer.domElement.style.height = '100%';

    container.innerHTML = '';
    container.appendChild(renderer.domElement);

    const handleContextLost = (e: Event) => {
      e.preventDefault();
      setContextLost(true);
    };
    const handleContextRestored = () => {
      setContextLost(false);
    };
    renderer.domElement.addEventListener('webglcontextlost', handleContextLost);
    renderer.domElement.addEventListener('webglcontextrestored', handleContextRestored);

    const scene = new THREE.Scene();
    scene.background = new THREE.Color(0x161514);
    scene.fog = new THREE.FogExp2(0x161514, 0.042);

    const pmremGenerator = new THREE.PMREMGenerator(renderer);
    const envTex = pmremGenerator.fromScene(new RoomEnvironment(), 0.04).texture;
    scene.environment = envTex;
    pmremGenerator.dispose();

    const camera = new THREE.PerspectiveCamera(42, width / height, 0.1, 60);
    camera.position.set(...CAMERA_PRESETS.hero.pos);

    const controls = new OrbitControls(camera, renderer.domElement);
    controls.target.set(...CAMERA_PRESETS.hero.target);
    controls.enableDamping = !isSoftwareGl;
    controls.dampingFactor = 0.06;
    controls.minDistance = 2.2;
    controls.maxDistance = 8.5;
    controls.maxPolarAngle = Math.PI / 2 - 0.04;
    controls.update();

    // Warm/cool 3-point studio lighting rig (1 shadow caster max)
    const hemiLight = new THREE.HemisphereLight(0xdce6f5, 0x3b352f, 0.85);
    scene.add(hemiLight);

    const keyLight = new THREE.DirectionalLight(0xfff0d6, 2.2);
    keyLight.position.set(4.5, 6.5, 4.2);
    keyLight.castShadow = !isSoftwareGl;
    keyLight.shadow.mapSize.set(1024, 1024);
    keyLight.shadow.camera.near = 1;
    keyLight.shadow.camera.far = 20;
    keyLight.shadow.camera.left = -3.5;
    keyLight.shadow.camera.right = 3.5;
    keyLight.shadow.camera.top = 3.5;
    keyLight.shadow.camera.bottom = -3.5;
    keyLight.shadow.bias = -0.0005;
    keyLight.shadow.normalBias = 0.02;
    scene.add(keyLight);

    const rimLight = new THREE.DirectionalLight(0xffb570, 1.35);
    rimLight.position.set(-4.2, 3.8, -3.5);
    scene.add(rimLight);

    // Studio floor + honed slate pedestal plinth + contact shadow disc
    const floorGeo = new THREE.PlaneGeometry(36, 36);
    const floorMat = new THREE.MeshStandardMaterial({
      color: 0x181716,
      roughness: 0.9,
      metalness: 0.05,
    });
    const floorMesh = new THREE.Mesh(floorGeo, floorMat);
    floorMesh.rotation.x = -Math.PI / 2;
    floorMesh.position.y = -0.34;
    floorMesh.receiveShadow = true;
    scene.add(floorMesh);

    const plinthGeo = new THREE.CylinderGeometry(1.75, 1.82, 0.34, 48);
    const plinthMat = new THREE.MeshStandardMaterial({
      color: 0x262422,
      roughness: 0.68,
      metalness: 0.12,
    });
    const plinthMesh = new THREE.Mesh(plinthGeo, plinthMat);
    plinthMesh.position.y = -0.17;
    plinthMesh.receiveShadow = true;
    scene.add(plinthMesh);

    const plinthRingGeo = new THREE.TorusGeometry(1.76, 0.012, 12, 64);
    const plinthRingMat = new THREE.MeshStandardMaterial({
      color: 0xb85d19,
      roughness: 0.35,
      metalness: 0.85,
    });
    const plinthRing = new THREE.Mesh(plinthRingGeo, plinthRingMat);
    plinthRing.rotation.x = Math.PI / 2;
    plinthRing.position.y = 0.002;
    scene.add(plinthRing);

    const shadowTex = createRadialShadowTexture();
    const shadowPlaneGeo = new THREE.CircleGeometry(1.45, 32);
    const shadowPlaneMat = new THREE.MeshBasicMaterial({
      map: shadowTex,
      transparent: true,
      depthWrite: false,
      opacity: 0.55,
    });
    const contactShadow = new THREE.Mesh(shadowPlaneGeo, shadowPlaneMat);
    contactShadow.rotation.x = -Math.PI / 2;
    contactShadow.position.y = 0.015;
    scene.add(contactShadow);

    let currentBuilt: BuiltModel | null = null;
    const maxAniso = renderer.capabilities.getMaxAnisotropy();

    const mountModel = (mId: AtelierModelId, fId: AtelierFinishId) => {
      if (currentBuilt) {
        scene.remove(currentBuilt.group);
        currentBuilt.dispose();
      }
      currentBuilt = buildAtelierModel(mId, fId, maxAniso);
      scene.add(currentBuilt.group);
      applyExplode(stateRef.current.currentExplode);
    };

    const applyExplode = (amount: number) => {
      if (!currentBuilt) return;
      for (const part of currentBuilt.explodables) {
        part.object.position
          .copy(part.basePos)
          .addScaledVector(part.explodeOffset, amount);
      }
    };

    mountModel(stateRef.current.modelId, stateRef.current.finishId);

    if (!isSoftwareGl) {
      renderer.compile(scene, camera);
    }

    let frameId = 0;
    let renderBusy = false;
    let renderDirty = false;
    let lastTickMs = performance.now();

    function afterDraw(cb: () => void) {
      const gl = renderer.getContext() as WebGL2RenderingContext;
      const sync = gl.fenceSync(gl.SYNC_GPU_COMMANDS_COMPLETE, 0);
      gl.flush();
      const poll = () => {
        const state = sync && gl.getSyncParameter(sync, gl.SYNC_STATUS);
        if (state === gl.UNSIGNALED) {
          frameId = window.setTimeout(poll, 5);
        } else {
          if (sync) gl.deleteSync(sync);
          frameId = window.setTimeout(cb, 80);
        }
      };
      frameId = window.setTimeout(poll, 5);
    }

    function requestRender() {
      if (renderBusy) {
        renderDirty = true;
        return;
      }
      renderBusy = true;
      frameId = requestAnimationFrame((now) => {
        renderDirty = false;
        const dt = Math.min((now - lastTickMs) / 1000, 0.1);
        lastTickMs = now;

        const st = stateRef.current;
        let needsAnother = false;

        // Exponentially damped exploded view
        if (Math.abs(st.currentExplode - st.targetExplode) > 0.002) {
          st.currentExplode = THREE.MathUtils.damp(
            st.currentExplode,
            st.targetExplode,
            8,
            dt || 0.016,
          );
          applyExplode(st.currentExplode);
          needsAnother = true;
        } else if (st.currentExplode !== st.targetExplode) {
          st.currentExplode = st.targetExplode;
          applyExplode(st.currentExplode);
        }

        // Exponentially damped camera preset transitions
        if (st.transitionActive) {
          const alpha = 1 - Math.exp(-6.5 * (dt || 0.016));
          _camTargetPos.copy(st.targetCamPos);
          _camTargetLook.copy(st.targetLook);
          camera.position.lerp(_camTargetPos, alpha);
          controls.target.lerp(_camTargetLook, alpha);

          if (
            camera.position.distanceTo(_camTargetPos) < 0.02 &&
            controls.target.distanceTo(_camTargetLook) < 0.02
          ) {
            camera.position.copy(_camTargetPos);
            controls.target.copy(_camTargetLook);
            st.transitionActive = false;
          } else {
            needsAnother = true;
          }
        }

        const dampingChanged = controls.update();
        if (dampingChanged && !isSoftwareGl) {
          needsAnother = true;
        }

        renderer.render(scene, camera);

        const done = () => {
          renderBusy = false;
          if (renderDirty || needsAnother) {
            requestRender();
          }
        };

        if (isSoftwareGl) {
          afterDraw(done);
        } else {
          done();
        }
      });
    }

    // Cancel camera preset transitions as soon as user interacts manually
    const onControlsStart = () => {
      stateRef.current.transitionActive = false;
    };
    const onControlsChange = () => {
      requestRender();
    };
    controls.addEventListener('start', onControlsStart);
    controls.addEventListener('change', onControlsChange);

    const handleResize = () => {
      if (!container) return;
      const w = container.clientWidth || 1200;
      const h = container.clientHeight || 680;
      camera.aspect = w / h;
      camera.updateProjectionMatrix();
      renderer.setSize(w, h);
      requestRender();
    };
    window.addEventListener('resize', handleResize);

    sceneApiRef.current = {
      rebuildModel: (m, f) => {
        mountModel(m, f);
        requestRender();
      },
      updateFinish: (f) => {
        if (!currentBuilt) return;
        const pal = FINISH_PALETTE[f];
        for (const mat of currentBuilt.primaryMaterials) {
          mat.color.setHex(pal.metalColor);
          mat.metalness = pal.metalness;
          mat.roughness = pal.roughness;
        }
        for (const mat of currentBuilt.trimMaterials) {
          mat.color.setHex(pal.trimColor);
        }
        requestRender();
      },
      requestRender,
    };

    requestRender();

    return () => {
      cancelAnimationFrame(frameId);
      clearTimeout(frameId);
      window.removeEventListener('resize', handleResize);
      controls.removeEventListener('start', onControlsStart);
      controls.removeEventListener('change', onControlsChange);
      controls.dispose();
      renderer.domElement.removeEventListener('webglcontextlost', handleContextLost);
      renderer.domElement.removeEventListener('webglcontextrestored', handleContextRestored);

      if (currentBuilt) {
        currentBuilt.dispose();
      }
      floorGeo.dispose();
      floorMat.dispose();
      plinthGeo.dispose();
      plinthMat.dispose();
      plinthRingGeo.dispose();
      plinthRingMat.dispose();
      shadowPlaneGeo.dispose();
      shadowPlaneMat.dispose();
      shadowTex.dispose();
      envTex.dispose();
      renderer.dispose();
    };
  }, []);

  // React to model change
  useEffect(() => {
    stateRef.current.modelId = modelId;
    sceneApiRef.current?.rebuildModel(modelId, stateRef.current.finishId);
  }, [modelId]);

  // React to finish swatch change
  useEffect(() => {
    stateRef.current.finishId = finishId;
    sceneApiRef.current?.updateFinish(finishId);
  }, [finishId]);

  // React to exploded slider
  useEffect(() => {
    stateRef.current.targetExplode = explodeAmount;
    sceneApiRef.current?.requestRender();
  }, [explodeAmount]);

  // React to camera preset click
  useEffect(() => {
    if (presetTrigger === 0) return;
    const preset = CAMERA_PRESETS[cameraPreset];
    stateRef.current.targetCamPos.set(...preset.pos);
    stateRef.current.targetLook.set(...preset.target);
    stateRef.current.transitionActive = true;
    sceneApiRef.current?.requestRender();
  }, [cameraPreset, presetTrigger]);

  return (
    <div className="relative w-full h-full bg-[#161514]">
      <div
        ref={canvasMountRef}
        data-testid="atelier-webgl-canvas"
        className="w-full h-full"
      />
      {contextLost ? (
        <div className="absolute inset-0 flex items-center justify-center bg-[#161514] text-white p-6 text-center">
          <p className="text-sm text-white/80">
            WebGL rendering context paused. Refresh or switch views to restore the 3D studio.
          </p>
        </div>
      ) : null}
    </div>
  );
}
