import React, { useEffect, useRef } from 'react';
import * as THREE from 'three';
import { OrbitControls } from 'three/examples/jsm/controls/OrbitControls.js';
import { RoomEnvironment } from 'three/examples/jsm/environments/RoomEnvironment.js';
import { DimensionsMm } from '../types';

interface ThreeViewportProps {
  dimensions: DimensionsMm;
  materialColor: string;
  materialType: string;
  wireframeMode: boolean;
  slicerMode: boolean;
  sliceHeightPercent: number; // 0 to 100
  stressHeatmap: boolean;
  showPrintHead: boolean;
  partCategory?: string;
  onDimensionsChange?: (newDims: DimensionsMm) => void;
}

export const ThreeViewport: React.FC<ThreeViewportProps> = ({
  dimensions,
  materialColor,
  materialType,
  wireframeMode,
  slicerMode,
  sliceHeightPercent,
  stressHeatmap,
  showPrintHead,
}) => {
  const mountRef = useRef<HTMLDivElement>(null);
  const sceneRef = useRef<THREE.Scene | null>(null);
  const rendererRef = useRef<THREE.WebGLRenderer | null>(null);
  const controlsRef = useRef<OrbitControls | null>(null);
  const modelGroupRef = useRef<THREE.Group | null>(null);
  const nozzleGroupRef = useRef<THREE.Group | null>(null);
  const layerLinesGroupRef = useRef<THREE.Group | null>(null);
  const animFrameIdRef = useRef<number | null>(null);

  // Keep latest props in refs to avoid recreation
  const propsRef = useRef({
    dimensions,
    materialColor,
    materialType,
    wireframeMode,
    slicerMode,
    sliceHeightPercent,
    stressHeatmap,
    showPrintHead,
  });
  propsRef.current = {
    dimensions,
    materialColor,
    materialType,
    wireframeMode,
    slicerMode,
    sliceHeightPercent,
    stressHeatmap,
    showPrintHead,
  };

  useEffect(() => {
    if (!mountRef.current) return;
    const container = mountRef.current;
    const width = container.clientWidth;
    const height = container.clientHeight;

    // 1. Detect software WebGL
    const isSoftwareGl = (() => {
      try {
        const gl = document.createElement('canvas').getContext('webgl2');
        if (!gl) return true;
        const ext = gl.getExtension('WEBGL_debug_renderer_info');
        const param = ext ? ext.UNMASKED_RENDERER_WEBGL : gl.RENDERER;
        const gpu = String(gl.getParameter(param));
        gl.getExtension('WEBGL_lose_context')?.loseContext();
        return /SwiftShader|llvmpipe|softpipe|Software|Basic Render/i.test(gpu);
      } catch {
        return true;
      }
    })();

    // 2. Setup Scene, Camera, Renderer
    const scene = new THREE.Scene();
    scene.background = new THREE.Color(0x0a0f18);
    scene.fog = new THREE.FogExp2(0x0a0f18, 0.0035);
    sceneRef.current = scene;

    const camera = new THREE.PerspectiveCamera(40, width / height, 1, 1000);
    camera.position.set(130, 95, 140);

    const renderer = new THREE.WebGLRenderer({
      antialias: !isSoftwareGl,
      powerPreference: 'high-performance',
      preserveDrawingBuffer: true,
    });
    renderer.setSize(width, height);
    renderer.setPixelRatio(isSoftwareGl ? 1 : Math.min(window.devicePixelRatio, 2));
    renderer.outputColorSpace = THREE.SRGBColorSpace;
    renderer.toneMapping = THREE.ACESFilmicToneMapping;
    renderer.toneMappingExposure = 1.15;
    renderer.shadowMap.enabled = !isSoftwareGl;
    renderer.shadowMap.type = THREE.PCFSoftShadowMap;
    rendererRef.current = renderer;

    container.innerHTML = '';
    container.appendChild(renderer.domElement);

    // 3. Environment Map (Studio lighting)
    try {
      const pmremGenerator = new THREE.PMREMGenerator(renderer);
      scene.environment = pmremGenerator.fromScene(new RoomEnvironment(), 0.04).texture;
      pmremGenerator.dispose();
    } catch (e) {
      console.warn('RoomEnvironment fallback', e);
    }

    // 4. Studio 3-Point Lighting Rig
    const ambientLight = new THREE.AmbientLight(0xffffff, 0.6);
    scene.add(ambientLight);

    const hemiLight = new THREE.HemisphereLight(0xffedd5, 0x0f172a, 0.8);
    scene.add(hemiLight);

    const keyLight = new THREE.DirectionalLight(0xfff7ed, 1.8);
    keyLight.position.set(100, 160, 90);
    if (!isSoftwareGl) {
      keyLight.castShadow = true;
      keyLight.shadow.mapSize.width = 1024;
      keyLight.shadow.mapSize.height = 1024;
      keyLight.shadow.bias = -0.0005;
      keyLight.shadow.normalBias = 0.02;
    }
    scene.add(keyLight);

    const fillLight = new THREE.DirectionalLight(0x93c5fd, 0.9);
    fillLight.position.set(-90, 80, -90);
    scene.add(fillLight);

    const rimLight = new THREE.DirectionalLight(0xf97316, 0.5);
    rimLight.position.set(0, 40, -120);
    scene.add(rimLight);

    // 5. 3D Printer Bed (PEI Spring Steel Plate with Grid & Origin)
    const bedGroup = new THREE.Group();
    const bedWidth = 220;
    const bedDepth = 220;

    // Metallic Base Plate
    const bedGeo = new THREE.BoxGeometry(bedWidth, 3, bedDepth);
    const bedMat = new THREE.MeshStandardMaterial({
      color: 0x1e293b,
      metalness: 0.8,
      roughness: 0.35,
    });
    const bedMesh = new THREE.Mesh(bedGeo, bedMat);
    bedMesh.position.y = -1.5;
    bedMesh.receiveShadow = true;
    bedGroup.add(bedMesh);

    // PEI Texture & Grid Plane
    const gridHelper = new THREE.GridHelper(bedWidth, 22, 0xf97316, 0x334155);
    gridHelper.position.y = 0.05;
    bedGroup.add(gridHelper);

    // Bed Clips (accent mechanical parts)
    const clipGeo = new THREE.BoxGeometry(8, 6, 14);
    const clipMat = new THREE.MeshStandardMaterial({ color: 0x0f172a, metalness: 0.9, roughness: 0.2 });
    [-105, 105].forEach((x) => {
      [-70, 70].forEach((z) => {
        const clip = new THREE.Mesh(clipGeo, clipMat);
        clip.position.set(x, 0, z);
        bedGroup.add(clip);
      });
    });

    // Contact Soft Shadow
    const shadowCanvas = document.createElement('canvas');
    shadowCanvas.width = 128;
    shadowCanvas.height = 128;
    const sCtx = shadowCanvas.getContext('2d');
    if (sCtx) {
      const grad = sCtx.createRadialGradient(64, 64, 10, 64, 64, 60);
      grad.addColorStop(0, 'rgba(0, 0, 0, 0.65)');
      grad.addColorStop(0.5, 'rgba(0, 0, 0, 0.25)');
      grad.addColorStop(1, 'rgba(0, 0, 0, 0)');
      sCtx.fillStyle = grad;
      sCtx.fillRect(0, 0, 128, 128);
    }
    const shadowTex = new THREE.CanvasTexture(shadowCanvas);
    const shadowGeo = new THREE.PlaneGeometry(160, 160);
    const shadowMat = new THREE.MeshBasicMaterial({
      map: shadowTex,
      transparent: true,
      depthWrite: false,
    });
    const contactShadow = new THREE.Mesh(shadowGeo, shadowMat);
    contactShadow.rotation.x = -Math.PI / 2;
    contactShadow.position.y = 0.08;
    bedGroup.add(contactShadow);

    scene.add(bedGroup);

    // 6. Extruder Print Head Assembly (Procedural)
    const nozzleGroup = new THREE.Group();
    // Heatsink block
    const heatsinkGeo = new THREE.CylinderGeometry(8, 8, 20, 16);
    const heatsinkMat = new THREE.MeshStandardMaterial({ color: 0x38bdf8, metalness: 0.8, roughness: 0.3 });
    const heatsink = new THREE.Mesh(heatsinkGeo, heatsinkMat);
    heatsink.position.y = 22;
    nozzleGroup.add(heatsink);

    // Heater block (aluminum)
    const heaterGeo = new THREE.BoxGeometry(16, 10, 14);
    const heaterMat = new THREE.MeshStandardMaterial({ color: 0x94a3b8, metalness: 0.9, roughness: 0.2 });
    const heater = new THREE.Mesh(heaterGeo, heaterMat);
    heater.position.y = 8;
    nozzleGroup.add(heater);

    // Brass nozzle cone
    const nozzleConeGeo = new THREE.ConeGeometry(5, 8, 16);
    const nozzleConeMat = new THREE.MeshStandardMaterial({
      color: 0xeab308,
      metalness: 0.95,
      roughness: 0.15,
      emissive: 0xca8a04,
      emissiveIntensity: 0.3,
    });
    const nozzleCone = new THREE.Mesh(nozzleConeGeo, nozzleConeMat);
    nozzleCone.rotation.x = Math.PI;
    nozzleCone.position.y = -1;
    nozzleGroup.add(nozzleCone);

    // 4010 Blower Fan Duct
    const fanGeo = new THREE.BoxGeometry(18, 18, 12);
    const fanMat = new THREE.MeshStandardMaterial({ color: 0x1e293b, roughness: 0.5 });
    const fan = new THREE.Mesh(fanGeo, fanMat);
    fan.position.set(14, 16, 0);
    nozzleGroup.add(fan);

    nozzleGroup.visible = false;
    scene.add(nozzleGroup);
    nozzleGroupRef.current = nozzleGroup;

    // 7. Layer Lines Visualization Group
    const layerLinesGroup = new THREE.Group();
    scene.add(layerLinesGroup);
    layerLinesGroupRef.current = layerLinesGroup;

    // 8. Model Group for the Parametric Part
    const modelGroup = new THREE.Group();
    scene.add(modelGroup);
    modelGroupRef.current = modelGroup;

    // 9. OrbitControls
    const controls = new OrbitControls(camera, renderer.domElement);
    controls.enableDamping = !isSoftwareGl;
    controls.dampingFactor = 0.05;
    controls.maxPolarAngle = Math.PI / 2 - 0.02; // Keep camera above bed
    controls.minDistance = 35;
    controls.maxDistance = 350;
    controls.target.set(0, 25, 0);
    controlsRef.current = controls;

    // Resize Handler
    const handleResize = () => {
      if (!container || !rendererRef.current) return;
      const w = container.clientWidth;
      const h = container.clientHeight;
      camera.aspect = w / h;
      camera.updateProjectionMatrix();
      rendererRef.current.setSize(w, h);
    };
    window.addEventListener('resize', handleResize);

    // Animation Loop
    let clock = new THREE.Clock();
    let nozzleAngle = 0;

    const animate = () => {
      animFrameIdRef.current = requestAnimationFrame(animate);
      const delta = clock.getDelta();
      controls.update();

      // Animate print head motion if enabled
      if (nozzleGroupRef.current && propsRef.current.showPrintHead && propsRef.current.slicerMode) {
        nozzleAngle += delta * 2.5;
        const dims = propsRef.current.dimensions;
        const radiusX = Math.max(5, dims.length * 0.35);
        const radiusZ = Math.max(5, dims.width * 0.35);
        const currentSliceY = (dims.height * propsRef.current.sliceHeightPercent) / 100;
        nozzleGroupRef.current.position.set(
          Math.sin(nozzleAngle) * radiusX,
          currentSliceY + 1,
          Math.cos(nozzleAngle * 1.5) * radiusZ
        );
      }

      renderer.render(scene, camera);
    };
    animate();

    return () => {
      window.removeEventListener('resize', handleResize);
      if (animFrameIdRef.current) cancelAnimationFrame(animFrameIdRef.current);
      controls.dispose();
      renderer.dispose();
    };
  }, []);

  // Update Procedural Part Geometry when dimensions, slicer mode, or color change
  useEffect(() => {
    if (!modelGroupRef.current || !layerLinesGroupRef.current) return;
    const modelGroup = modelGroupRef.current;
    const layerLinesGroup = layerLinesGroupRef.current;

    // Clear previous geometries safely
    while (modelGroup.children.length > 0) {
      const obj = modelGroup.children[0] as THREE.Mesh;
      if (obj.geometry) obj.geometry.dispose();
      if (obj.material) {
        if (Array.isArray(obj.material)) obj.material.forEach((m) => m.dispose());
        else obj.material.dispose();
      }
      modelGroup.remove(obj);
    }

    while (layerLinesGroup.children.length > 0) {
      const obj = layerLinesGroup.children[0] as THREE.LineSegments | THREE.Mesh;
      if (obj.geometry) obj.geometry.dispose();
      layerLinesGroup.remove(obj);
    }

    const { length, width, height, wallThickness, boreDiameter } = dimensions;

    // Determine material color & properties
    let parsedColor = new THREE.Color(materialColor || 0x1e293b);
    let roughnessVal = 0.45;
    let metalnessVal = 0.1;
    let transmissionVal = 0;
    let opacityVal = 1;
    let transparent = false;

    if (materialType === 'CF_PETG') {
      parsedColor = new THREE.Color(0x18181b);
      roughnessVal = 0.8;
      metalnessVal = 0.15;
    } else if (materialType === 'FOOD_PETG') {
      parsedColor = new THREE.Color(0xf1f5f9);
      roughnessVal = 0.2;
      transmissionVal = 0.6;
      transparent = true;
      opacityVal = 0.85;
    } else if (materialType === 'TPU_FLEX') {
      roughnessVal = 0.7;
      metalnessVal = 0.05;
    }

    // Stress Heatmap Material (Gradient from blue/teal low-stress to red/orange shear-points)
    const baseMat = stressHeatmap
      ? new THREE.MeshStandardMaterial({
          color: 0xef4444, // Primary stress point
          roughness: 0.4,
          wireframe: wireframeMode,
        })
      : new THREE.MeshPhysicalMaterial({
          color: parsedColor,
          roughness: roughnessVal,
          metalness: metalnessVal,
          transmission: transmissionVal,
          transparent,
          opacity: opacityVal,
          wireframe: wireframeMode,
          clearcoat: 0.1,
        });

    const accentMat = stressHeatmap
      ? new THREE.MeshStandardMaterial({
          color: 0x3b82f6, // Low stress zones
          roughness: 0.4,
          wireframe: wireframeMode,
        })
      : new THREE.MeshPhysicalMaterial({
          color: parsedColor.clone().offsetHSL(0, 0, -0.08),
          roughness: roughnessVal + 0.15,
          metalness: metalnessVal,
          wireframe: wireframeMode,
        });

    // 1. Primary Silhouette: Main Fixture Base & Cavity
    const effectiveH = slicerMode ? Math.max(2, (height * sliceHeightPercent) / 100) : height;

    const baseGeo = new THREE.BoxGeometry(length, effectiveH * 0.4, width);
    const baseMesh = new THREE.Mesh(baseGeo, baseMat);
    baseMesh.position.y = (effectiveH * 0.4) / 2;
    baseMesh.castShadow = true;
    baseMesh.receiveShadow = true;
    modelGroup.add(baseMesh);

    // 2. Secondary Read: Stepped Mounting Flange & Uprights
    const uprightH = effectiveH * 0.6;
    if (uprightH > 2) {
      const flangeGeo = new THREE.CylinderGeometry(
        Math.max(8, length * 0.35),
        Math.max(10, length * 0.4),
        uprightH,
        24
      );
      const flangeMesh = new THREE.Mesh(flangeGeo, accentMat);
      flangeMesh.position.y = effectiveH * 0.4 + uprightH / 2;
      flangeMesh.castShadow = true;
      flangeMesh.receiveShadow = true;
      modelGroup.add(flangeMesh);

      // Inner bore / cutout
      if (boreDiameter > 0) {
        const innerBoreGeo = new THREE.CylinderGeometry(
          boreDiameter / 2,
          boreDiameter / 2,
          uprightH + 2,
          24,
          1,
          true
        );
        const innerBoreMat = new THREE.MeshBasicMaterial({
          color: 0x090d16,
          side: THREE.BackSide,
        });
        const innerBore = new THREE.Mesh(innerBoreGeo, innerBoreMat);
        innerBore.position.y = effectiveH * 0.4 + uprightH / 2;
        modelGroup.add(innerBore);
      }
    }

    // 3. Accent Details: Reinforced Corner Gussets & Chamfered Bolt Lugs
    const lugGeo = new THREE.CylinderGeometry(6, 6, effectiveH * 0.3, 16);
    const lugMat = stressHeatmap
      ? new THREE.MeshStandardMaterial({ color: 0xf59e0b }) // Med-high stress
      : accentMat;

    const cornerOffsetL = (length / 2) * 0.8;
    const cornerOffsetW = (width / 2) * 0.8;
    [
      [-cornerOffsetL, -cornerOffsetW],
      [cornerOffsetL, -cornerOffsetW],
      [-cornerOffsetL, cornerOffsetW],
      [cornerOffsetL, cornerOffsetW],
    ].forEach(([cx, cz]) => {
      const lug = new THREE.Mesh(lugGeo, lugMat);
      lug.position.set(cx, (effectiveH * 0.3) / 2, cz);
      lug.castShadow = true;
      modelGroup.add(lug);
    });

    // 4. Slicer Layer Lines & Infill Visualization (when in slicer mode)
    if (slicerMode) {
      const layerStep = 1.2; // visual layer interval
      const numLayers = Math.floor(effectiveH / layerStep);
      const lineMat = new THREE.LineBasicMaterial({
        color: 0x38bdf8,
        transparent: true,
        opacity: 0.75,
      });

      for (let i = 0; i < numLayers; i++) {
        const y = i * layerStep;
        // Outline perimeter of layer
        const layerPerimeterGeo = new THREE.BufferGeometry();
        const halfL = length / 2;
        const halfW = width / 2;
        const vertices = new Float32Array([
          -halfL, y, -halfW,
           halfL, y, -halfW,
           halfL, y,  halfW,
          -halfL, y,  halfW,
          -halfL, y, -halfW,
        ]);
        layerPerimeterGeo.setAttribute('position', new THREE.BufferAttribute(vertices, 3));
        const line = new THREE.Line(layerPerimeterGeo, lineMat);
        layerLinesGroup.add(line);
      }

      // Top active layer infill grid preview (gyroid / grid pattern representation)
      const topY = effectiveH;
      const infillGeo = new THREE.BufferGeometry();
      const infillPoints: number[] = [];
      const gridInterval = 6;
      for (let x = -length / 2 + wallThickness; x <= length / 2 - wallThickness; x += gridInterval) {
        infillPoints.push(x, topY, -width / 2 + wallThickness);
        infillPoints.push(x, topY, width / 2 - wallThickness);
      }
      for (let z = -width / 2 + wallThickness; z <= width / 2 - wallThickness; z += gridInterval) {
        infillPoints.push(-length / 2 + wallThickness, topY, z);
        infillPoints.push(length / 2 - wallThickness, topY, z);
      }
      infillGeo.setAttribute('position', new THREE.Float32BufferAttribute(infillPoints, 3));
      const infillLines = new THREE.LineSegments(
        infillGeo,
        new THREE.LineBasicMaterial({ color: 0xf97316, transparent: true, opacity: 0.85 })
      );
      layerLinesGroup.add(infillLines);
    }

    // Toggle nozzle visibility
    if (nozzleGroupRef.current) {
      nozzleGroupRef.current.visible = slicerMode && showPrintHead;
    }
  }, [
    dimensions,
    materialColor,
    materialType,
    wireframeMode,
    slicerMode,
    sliceHeightPercent,
    stressHeatmap,
    showPrintHead,
  ]);

  return (
    <div className="relative w-full h-full min-h-[440px] select-none bg-slate-950 overflow-hidden">
      {/* Three.js Canvas Container */}
      <div ref={mountRef} className="w-full h-full" />

      {/* Subtle Viewport Watermark & Dimension Spec Badge (Zero occlusion) */}
      <div className="absolute top-4 left-4 z-10 pointer-events-none flex flex-col gap-1">
        <div className="flex items-center gap-2 text-xs font-medium text-slate-400">
          <span className="font-semibold text-slate-200">MicroForge 3D CAD Engine</span>
          <span>·</span>
          <span>Parametric FDM Simulator</span>
        </div>
        <div className="text-xs text-slate-400 font-mono tabular-nums">
          {dimensions.length} × {dimensions.width} × {dimensions.height} mm
          {dimensions.boreDiameter > 0 ? ` · ⌀${dimensions.boreDiameter}mm bore` : ''} · {materialType}
        </div>
      </div>

      {/* Slicer Status HUD Indicator (when in Slicer mode) */}
      {slicerMode && (
        <div className="absolute top-4 right-4 z-10 pointer-events-none bg-slate-900/90 border border-slate-800 rounded-lg px-3 py-2 text-xs font-mono text-slate-300 flex items-center gap-3 shadow-md">
          <div className="flex items-center gap-1.5">
            <span className="text-sky-400 font-semibold">LAYER SIMULATION</span>
            <span>·</span>
            <span className="text-amber-400">{sliceHeightPercent}%</span>
          </div>
          <span className="text-slate-500">|</span>
          <span className="text-slate-400">
            {((dimensions.height * sliceHeightPercent) / 100).toFixed(1)} / {dimensions.height} mm
          </span>
        </div>
      )}
    </div>
  );
};
