import * as THREE from 'three';
import type { AtelierFinishId, AtelierModelId } from '../types/store';

export interface ExplodablePart {
  object: THREE.Object3D;
  basePos: THREE.Vector3;
  explodeOffset: THREE.Vector3;
}

export interface BuiltModel {
  group: THREE.Group;
  explodables: ExplodablePart[];
  primaryMaterials: THREE.MeshPhysicalMaterial[];
  trimMaterials: THREE.MeshStandardMaterial[];
  dispose: () => void;
}

export const FINISH_PALETTE: Record<
  AtelierFinishId,
  {
    label: string;
    swatch: string;
    metalColor: number;
    metalness: number;
    roughness: number;
    trimColor: number;
  }
> = {
  brass: {
    label: 'Burnished Brass',
    swatch: '#C89B3C',
    metalColor: 0xd4a449,
    metalness: 0.92,
    roughness: 0.22,
    trimColor: 0x8d5224,
  },
  obsidian: {
    label: 'Obsidian Bronze',
    swatch: '#1E1D1C',
    metalColor: 0x1c1b1a,
    metalness: 0.45,
    roughness: 0.4,
    trimColor: 0xb85d19,
  },
  sterling: {
    label: 'Sterling 925',
    swatch: '#D4D7DD',
    metalColor: 0xd8dce3,
    metalness: 0.94,
    roughness: 0.16,
    trimColor: 0x5c626d,
  },
};

function createCarbonWeaveTexture(maxAnisotropy: number): THREE.CanvasTexture {
  const canvas = document.createElement('canvas');
  canvas.width = 256;
  canvas.height = 256;
  const ctx = canvas.getContext('2d');
  if (ctx) {
    ctx.fillStyle = '#181818';
    ctx.fillRect(0, 0, 256, 256);
    const cell = 16;
    for (let y = 0; y < 256; y += cell) {
      for (let x = 0; x < 256; x += cell) {
        const checker = ((x / cell + y / cell) % 2) === 0;
        ctx.fillStyle = checker ? '#232324' : '#131314';
        ctx.fillRect(x, y, cell, cell);
        ctx.fillStyle = checker ? 'rgba(255,255,255,0.06)' : 'rgba(0,0,0,0.22)';
        ctx.fillRect(x + 2, y + 2, cell - 4, 2);
      }
    }
  }
  const tex = new THREE.CanvasTexture(canvas);
  tex.colorSpace = THREE.SRGBColorSpace;
  tex.wrapS = THREE.RepeatWrapping;
  tex.wrapT = THREE.RepeatWrapping;
  tex.repeat.set(6, 8);
  tex.anisotropy = maxAnisotropy;
  return tex;
}

function createBrushedBumpTexture(maxAnisotropy: number): THREE.CanvasTexture {
  const canvas = document.createElement('canvas');
  canvas.width = 256;
  canvas.height = 256;
  const ctx = canvas.getContext('2d');
  if (ctx) {
    ctx.fillStyle = '#808080';
    ctx.fillRect(0, 0, 256, 256);
    for (let y = 0; y < 256; y += 2) {
      const shade = 112 + ((y * 37) % 36);
      ctx.fillStyle = `rgb(${shade},${shade},${shade})`;
      ctx.fillRect(0, y, 256, 1);
    }
  }
  const tex = new THREE.CanvasTexture(canvas);
  tex.wrapS = THREE.RepeatWrapping;
  tex.wrapT = THREE.RepeatWrapping;
  tex.repeat.set(2, 2);
  tex.anisotropy = maxAnisotropy;
  return tex;
}

function createPickleballPatternTexture(maxAnisotropy: number): THREE.CanvasTexture {
  const canvas = document.createElement('canvas');
  canvas.width = 512;
  canvas.height = 256;
  const ctx = canvas.getContext('2d');
  if (ctx) {
    ctx.fillStyle = '#ece6da';
    ctx.fillRect(0, 0, 512, 256);
    ctx.fillStyle = '#292724';
    const rows = 5;
    const cols = 10;
    for (let r = 0; r < rows; r++) {
      for (let c = 0; c < cols; c++) {
        const offset = r % 2 === 0 ? 0 : 25;
        const cx = ((c * 51 + offset + 25) % 512);
        const cy = 26 + r * 51;
        ctx.beginPath();
        ctx.arc(cx, cy, 10.5, 0, Math.PI * 2);
        ctx.fill();
      }
    }
  }
  const tex = new THREE.CanvasTexture(canvas);
  tex.colorSpace = THREE.SRGBColorSpace;
  tex.wrapS = THREE.RepeatWrapping;
  tex.wrapT = THREE.ClampToEdgeWrapping;
  tex.anisotropy = maxAnisotropy;
  return tex;
}

export function buildAtelierModel(
  modelId: AtelierModelId,
  finishId: AtelierFinishId,
  maxAnisotropy: number,
): BuiltModel {
  const finish = FINISH_PALETTE[finishId];
  const group = new THREE.Group();
  const explodables: ExplodablePart[] = [];
  const geometries: THREE.BufferGeometry[] = [];
  const materials: THREE.Material[] = [];
  const textures: THREE.Texture[] = [];
  const primaryMaterials: THREE.MeshPhysicalMaterial[] = [];
  const trimMaterials: THREE.MeshStandardMaterial[] = [];

  const bumpTex = createBrushedBumpTexture(maxAnisotropy);
  textures.push(bumpTex);

  const primaryMat = new THREE.MeshPhysicalMaterial({
    color: finish.metalColor,
    metalness: finish.metalness,
    roughness: finish.roughness,
    bumpMap: bumpTex,
    bumpScale: 0.008,
    clearcoat: 0.25,
    clearcoatRoughness: 0.2,
    anisotropy: 0.65,
  });
  primaryMaterials.push(primaryMat);
  materials.push(primaryMat);

  const trimMat = new THREE.MeshStandardMaterial({
    color: finish.trimColor,
    metalness: 0.85,
    roughness: 0.42,
  });
  trimMaterials.push(trimMat);
  materials.push(trimMat);

  const registerExplodable = (
    object: THREE.Object3D,
    explodeOffset: THREE.Vector3,
  ) => {
    explodables.push({
      object,
      basePos: object.position.clone(),
      explodeOffset,
    });
  };

  if (modelId === 'ring') {
    // 1. Inner comfort-fit ring shank (LatheGeometry)
    const shankProfile = [
      new THREE.Vector2(0.78, -0.26),
      new THREE.Vector2(0.84, -0.22),
      new THREE.Vector2(0.84, 0.22),
      new THREE.Vector2(0.78, 0.26),
      new THREE.Vector2(0.75, 0.0),
      new THREE.Vector2(0.78, -0.26),
    ];
    const innerGeo = new THREE.LatheGeometry(shankProfile, 48);
    geometries.push(innerGeo);
    const innerMesh = new THREE.Mesh(innerGeo, trimMat);
    innerMesh.position.set(0, 1.05, 0);
    innerMesh.rotation.z = Math.PI / 2;
    innerMesh.castShadow = true;
    innerMesh.receiveShadow = true;
    group.add(innerMesh);
    registerExplodable(innerMesh, new THREE.Vector3(-0.65, 0, 0));

    // 2. Sculpted outer signet band (Torus + shoulder collar)
    const outerBandGeo = new THREE.TorusGeometry(0.86, 0.16, 24, 64);
    geometries.push(outerBandGeo);
    const outerBand = new THREE.Mesh(outerBandGeo, primaryMat);
    outerBand.position.set(0, 1.05, 0);
    outerBand.rotation.y = Math.PI / 2;
    outerBand.castShadow = true;
    outerBand.receiveShadow = true;
    group.add(outerBand);
    registerExplodable(outerBand, new THREE.Vector3(0, 0, 0));

    // 3. Raised octagonal signet bezel (ExtrudeGeometry)
    const bezelShape = new THREE.Shape();
    const r = 0.48;
    for (let i = 0; i < 8; i++) {
      const a = (i / 8) * Math.PI * 2 + Math.PI / 8;
      const x = Math.cos(a) * r;
      const y = Math.sin(a) * r * 1.15;
      if (i === 0) bezelShape.moveTo(x, y);
      else bezelShape.lineTo(x, y);
    }
    bezelShape.closePath();

    const bezelGeo = new THREE.ExtrudeGeometry(bezelShape, {
      depth: 0.24,
      bevelEnabled: true,
      bevelThickness: 0.05,
      bevelSize: 0.05,
      bevelSegments: 3,
    });
    bezelGeo.center();
    geometries.push(bezelGeo);
    const bezelMesh = new THREE.Mesh(bezelGeo, primaryMat);
    bezelMesh.position.set(0, 1.98, 0);
    bezelMesh.rotation.x = Math.PI / 2;
    bezelMesh.castShadow = true;
    group.add(bezelMesh);
    registerExplodable(bezelMesh, new THREE.Vector3(0, 0.55, 0));

    // 4. Faceted black onyx gemstone cabochon
    const onyxGeo = new THREE.CylinderGeometry(0.32, 0.38, 0.16, 8);
    geometries.push(onyxGeo);
    const onyxMat = new THREE.MeshPhysicalMaterial({
      color: 0x111214,
      metalness: 0.05,
      roughness: 0.08,
      clearcoat: 1.0,
      clearcoatRoughness: 0.05,
      ior: 1.65,
    });
    materials.push(onyxMat);
    const onyxMesh = new THREE.Mesh(onyxGeo, onyxMat);
    onyxMesh.position.set(0, 2.16, 0);
    onyxMesh.rotation.y = Math.PI / 8;
    onyxMesh.castShadow = true;
    group.add(onyxMesh);
    registerExplodable(onyxMesh, new THREE.Vector3(0, 1.15, 0));

    // 5. Four corner gold prong studs + accent gallery rings
    const prongGeo = new THREE.CylinderGeometry(0.04, 0.04, 0.18, 12);
    geometries.push(prongGeo);
    const prongGroup = new THREE.Group();
    prongGroup.position.set(0, 2.08, 0);
    const prongOffsets = [
      [0.32, 0.36],
      [-0.32, 0.36],
      [0.32, -0.36],
      [-0.32, -0.36],
    ];
    for (const [px, pz] of prongOffsets) {
      const prong = new THREE.Mesh(prongGeo, trimMat);
      prong.position.set(px, 0, pz);
      prongGroup.add(prong);
    }
    group.add(prongGroup);
    registerExplodable(prongGroup, new THREE.Vector3(0, 0.85, 0));

    // 6. Side shoulder accent rings
    const accentRingGeo = new THREE.TorusGeometry(0.89, 0.03, 12, 48);
    geometries.push(accentRingGeo);
    const accentLeft = new THREE.Mesh(accentRingGeo, trimMat);
    accentLeft.position.set(-0.22, 1.05, 0);
    accentLeft.rotation.y = Math.PI / 2;
    group.add(accentLeft);
    registerExplodable(accentLeft, new THREE.Vector3(-0.35, 0, 0));

    const accentRight = new THREE.Mesh(accentRingGeo, trimMat);
    accentRight.position.set(0.22, 1.05, 0);
    accentRight.rotation.y = Math.PI / 2;
    group.add(accentRight);
    registerExplodable(accentRight, new THREE.Vector3(0.35, 0, 0));
  } else if (modelId === 'vessel') {
    // 1. Weighted turned pedestal base (LatheGeometry)
    const basePoints = [
      new THREE.Vector2(0.0, 0.0),
      new THREE.Vector2(0.88, 0.0),
      new THREE.Vector2(0.86, 0.12),
      new THREE.Vector2(0.62, 0.24),
      new THREE.Vector2(0.38, 0.45),
      new THREE.Vector2(0.0, 0.45),
    ];
    const baseGeo = new THREE.LatheGeometry(basePoints, 40);
    geometries.push(baseGeo);
    const baseMesh = new THREE.Mesh(baseGeo, primaryMat);
    baseMesh.castShadow = true;
    baseMesh.receiveShadow = true;
    group.add(baseMesh);
    registerExplodable(baseMesh, new THREE.Vector3(0, -0.15, 0));

    // 2. Fluted central column + 14 vertical brass flutes
    const coreColGeo = new THREE.CylinderGeometry(0.34, 0.36, 0.95, 28);
    geometries.push(coreColGeo);
    const coreCol = new THREE.Mesh(coreColGeo, trimMat);
    coreCol.position.set(0, 0.92, 0);
    coreCol.castShadow = true;
    group.add(coreCol);
    registerExplodable(coreCol, new THREE.Vector3(0, 0.2, 0));

    const fluteGeo = new THREE.CylinderGeometry(0.055, 0.055, 0.92, 10);
    geometries.push(fluteGeo);
    const fluteGroup = new THREE.Group();
    fluteGroup.position.set(0, 0.92, 0);
    const fluteCount = 14;
    for (let i = 0; i < fluteCount; i++) {
      const angle = (i / fluteCount) * Math.PI * 2;
      const flute = new THREE.Mesh(fluteGeo, primaryMat);
      flute.position.set(Math.cos(angle) * 0.35, 0, Math.sin(angle) * 0.35);
      flute.castShadow = true;
      fluteGroup.add(flute);
    }
    group.add(fluteGroup);
    registerExplodable(fluteGroup, new THREE.Vector3(0, 0.45, 0));

    // 3. Flared drip collar & socket cup (LatheGeometry)
    const cupPoints = [
      new THREE.Vector2(0.24, 0.0),
      new THREE.Vector2(0.56, 0.14),
      new THREE.Vector2(0.62, 0.24),
      new THREE.Vector2(0.32, 0.26),
      new THREE.Vector2(0.24, 0.05),
    ];
    const cupGeo = new THREE.LatheGeometry(cupPoints, 40);
    geometries.push(cupGeo);
    const cupMesh = new THREE.Mesh(cupGeo, primaryMat);
    cupMesh.position.set(0, 1.38, 0);
    cupMesh.castShadow = true;
    group.add(cupMesh);
    registerExplodable(cupMesh, new THREE.Vector3(0, 0.85, 0));

    // 4. Beeswax taper candle body
    const waxGeo = new THREE.CylinderGeometry(0.14, 0.2, 1.45, 28);
    geometries.push(waxGeo);
    const waxMat = new THREE.MeshStandardMaterial({
      color: 0xf1eadb,
      roughness: 0.78,
      metalness: 0.0,
    });
    materials.push(waxMat);
    const waxMesh = new THREE.Mesh(waxGeo, waxMat);
    waxMesh.position.set(0, 2.24, 0);
    waxMesh.castShadow = true;
    group.add(waxMesh);
    registerExplodable(waxMesh, new THREE.Vector3(0, 1.35, 0));

    // 5. Wick + glowing warm flare ember tip
    const emberGeo = new THREE.ConeGeometry(0.06, 0.22, 16);
    geometries.push(emberGeo);
    const emberMat = new THREE.MeshStandardMaterial({
      color: 0xffb347,
      emissive: 0xff7b1c,
      emissiveIntensity: 2.2,
      roughness: 0.2,
    });
    materials.push(emberMat);
    const emberMesh = new THREE.Mesh(emberGeo, emberMat);
    emberMesh.position.set(0, 3.08, 0);
    group.add(emberMesh);
    registerExplodable(emberMesh, new THREE.Vector3(0, 1.75, 0));

    // 6. Companion brass snuffer resting beside base
    const snufferGroup = new THREE.Group();
    snufferGroup.position.set(1.12, 0.0, 0.35);
    const bellGeo = new THREE.ConeGeometry(0.18, 0.3, 20, 1, true);
    geometries.push(bellGeo);
    const bellMat = primaryMat.clone();
    bellMat.side = THREE.DoubleSide;
    materials.push(bellMat);
    const bellMesh = new THREE.Mesh(bellGeo, bellMat);
    bellMesh.position.set(0, 0.15, 0);
    bellMesh.castShadow = true;
    snufferGroup.add(bellMesh);

    const handleCurve = new THREE.CatmullRomCurve3([
      new THREE.Vector3(0, 0.28, 0),
      new THREE.Vector3(0.22, 0.38, 0),
      new THREE.Vector3(0.45, 0.22, 0),
    ]);
    const handleGeo = new THREE.TubeGeometry(handleCurve, 16, 0.024, 8, false);
    geometries.push(handleGeo);
    const handleMesh = new THREE.Mesh(handleGeo, trimMat);
    snufferGroup.add(handleMesh);
    group.add(snufferGroup);
    registerExplodable(snufferGroup, new THREE.Vector3(0.55, 0.15, 0.25));
  } else {
    // 'paddle' — Apex T700 Carbon Pickleball Paddle + 40-hole Court Ball
    const paddleAssembly = new THREE.Group();
    paddleAssembly.position.set(-0.22, 2.04, 0);
    paddleAssembly.rotation.z = -0.14;
    paddleAssembly.rotation.y = 0.22;

    // Build rounded paddle silhouette shape
    const pw = 0.72;
    const ph = 1.02;
    const cr = 0.22;
    const paddleShape = new THREE.Shape();
    paddleShape.moveTo(-pw + cr, -ph);
    paddleShape.lineTo(pw - cr, -ph);
    paddleShape.quadraticCurveTo(pw, -ph, pw, -ph + cr);
    paddleShape.lineTo(pw, ph - cr);
    paddleShape.quadraticCurveTo(pw, ph, pw - cr, ph);
    paddleShape.lineTo(-pw + cr, ph);
    paddleShape.quadraticCurveTo(-pw, ph, -pw, ph - cr);
    paddleShape.lineTo(-pw, -ph + cr);
    paddleShape.quadraticCurveTo(-pw, -ph, -pw + cr, -ph);

    // 1. Honeycomb polymer inner core
    const coreGeo = new THREE.ExtrudeGeometry(paddleShape, {
      depth: 0.1,
      bevelEnabled: false,
    });
    coreGeo.center();
    geometries.push(coreGeo);
    const coreMat = new THREE.MeshStandardMaterial({
      color: 0xd49e52,
      roughness: 0.72,
      metalness: 0.08,
    });
    materials.push(coreMat);
    const coreMesh = new THREE.Mesh(coreGeo, coreMat);
    coreMesh.castShadow = true;
    paddleAssembly.add(coreMesh);
    registerExplodable(coreMesh, new THREE.Vector3(0, 0, 0));

    // 2. Front & back raw T700 carbon fiber weave faceplates
    const carbonTex = createCarbonWeaveTexture(maxAnisotropy);
    textures.push(carbonTex);
    const carbonMat = new THREE.MeshPhysicalMaterial({
      color: 0xffffff,
      map: carbonTex,
      roughness: 0.44,
      metalness: 0.15,
      clearcoat: 0.18,
      clearcoatRoughness: 0.4,
    });
    materials.push(carbonMat);

    const faceGeo = new THREE.ExtrudeGeometry(paddleShape, {
      depth: 0.018,
      bevelEnabled: true,
      bevelThickness: 0.008,
      bevelSize: 0.008,
      bevelSegments: 2,
    });
    faceGeo.center();
    geometries.push(faceGeo);

    const frontFace = new THREE.Mesh(faceGeo, carbonMat);
    frontFace.position.set(0, 0, 0.068);
    frontFace.castShadow = true;
    paddleAssembly.add(frontFace);
    registerExplodable(frontFace, new THREE.Vector3(0, 0, 0.48));

    const backFace = new THREE.Mesh(faceGeo, carbonMat);
    backFace.position.set(0, 0, -0.068);
    backFace.castShadow = true;
    paddleAssembly.add(backFace);
    registerExplodable(backFace, new THREE.Vector3(0, 0, -0.48));

    // 3. Burnished perimeter edge guard bumper
    const outerRim = new THREE.Shape();
    const rw = pw + 0.045;
    const rh = ph + 0.045;
    const rcr = cr + 0.03;
    outerRim.moveTo(-rw + rcr, -rh);
    outerRim.lineTo(rw - rcr, -rh);
    outerRim.quadraticCurveTo(rw, -rh, rw, -rh + rcr);
    outerRim.lineTo(rw, rh - rcr);
    outerRim.quadraticCurveTo(rw, rh, rw - rcr, rh);
    outerRim.lineTo(-rw + rcr, rh);
    outerRim.quadraticCurveTo(-rw, rh, -rw, rh - rcr);
    outerRim.lineTo(-rw, -rh + rcr);
    outerRim.quadraticCurveTo(-rw, -rh, -rw + rcr, -rh);

    const innerHole = new THREE.Path();
    const hw = pw - 0.025;
    const hh = ph - 0.025;
    const hcr = cr - 0.01;
    innerHole.moveTo(-hw + hcr, -hh);
    innerHole.lineTo(hw - hcr, -hh);
    innerHole.quadraticCurveTo(hw, -hh, hw, -hh + hcr);
    innerHole.lineTo(hw, hh - hcr);
    innerHole.quadraticCurveTo(hw, hh, hw - hcr, hh);
    innerHole.lineTo(-hw + hcr, hh);
    innerHole.quadraticCurveTo(-hw, hh, -hw, hh - hcr);
    innerHole.lineTo(-hw, -hh + hcr);
    innerHole.quadraticCurveTo(-hw, -hh, -hw + hcr, -hh);
    outerRim.holes.push(innerHole);

    const guardGeo = new THREE.ExtrudeGeometry(outerRim, {
      depth: 0.16,
      bevelEnabled: true,
      bevelThickness: 0.015,
      bevelSize: 0.015,
      bevelSegments: 2,
    });
    guardGeo.center();
    geometries.push(guardGeo);
    const guardMesh = new THREE.Mesh(guardGeo, primaryMat);
    guardMesh.castShadow = true;
    paddleAssembly.add(guardMesh);
    registerExplodable(guardMesh, new THREE.Vector3(0, 0.32, 0));

    // 4. Throat collar ferrule + Octagonal grip + perforated wrap + butt cap
    const handleGroup = new THREE.Group();
    handleGroup.position.set(0, -ph - 0.44, 0);

    const ferruleGeo = new THREE.CylinderGeometry(0.18, 0.14, 0.14, 16);
    geometries.push(ferruleGeo);
    const ferruleMesh = new THREE.Mesh(ferruleGeo, trimMat);
    ferruleMesh.position.set(0, 0.36, 0);
    handleGroup.add(ferruleMesh);

    const gripGeo = new THREE.CylinderGeometry(0.135, 0.145, 0.78, 8);
    geometries.push(gripGeo);
    const gripMat = new THREE.MeshStandardMaterial({
      color: 0x22201e,
      roughness: 0.82,
      metalness: 0.05,
    });
    materials.push(gripMat);
    const gripMesh = new THREE.Mesh(gripGeo, gripMat);
    gripMesh.position.set(0, -0.06, 0);
    gripMesh.castShadow = true;
    handleGroup.add(gripMesh);

    const wrapBandGeo = new THREE.TorusGeometry(0.144, 0.012, 8, 16);
    geometries.push(wrapBandGeo);
    for (let i = 0; i < 5; i++) {
      const band = new THREE.Mesh(wrapBandGeo, trimMat);
      band.rotation.x = Math.PI / 2 + 0.14;
      band.position.set(0, -0.32 + i * 0.13, 0);
      handleGroup.add(band);
    }

    const buttCapGeo = new THREE.CylinderGeometry(0.165, 0.175, 0.08, 8);
    geometries.push(buttCapGeo);
    const buttCap = new THREE.Mesh(buttCapGeo, primaryMat);
    buttCap.position.set(0, -0.47, 0);
    handleGroup.add(buttCap);

    paddleAssembly.add(handleGroup);
    registerExplodable(handleGroup, new THREE.Vector3(0, -0.58, 0));
    group.add(paddleAssembly);

    // 5. Companion 40-hole outdoor court pickleball grounded on plinth
    const ballTex = createPickleballPatternTexture(maxAnisotropy);
    textures.push(ballTex);
    const ballGeo = new THREE.SphereGeometry(0.32, 32, 24);
    geometries.push(ballGeo);
    const ballMat = new THREE.MeshStandardMaterial({
      color: 0xffffff,
      map: ballTex,
      roughness: 0.62,
      metalness: 0.02,
    });
    materials.push(ballMat);
    const ballMesh = new THREE.Mesh(ballGeo, ballMat);
    ballMesh.position.set(0.95, 0.32, 0.45);
    ballMesh.castShadow = true;
    ballMesh.receiveShadow = true;
    group.add(ballMesh);
    registerExplodable(ballMesh, new THREE.Vector3(0.45, 0.15, 0.35));
  }

  return {
    group,
    explodables,
    primaryMaterials,
    trimMaterials,
    dispose: () => {
      geometries.forEach((g) => g.dispose());
      materials.forEach((m) => m.dispose());
      textures.forEach((t) => t.dispose());
    },
  };
}
