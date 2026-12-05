import { useEffect, useRef, useState } from "react";
import { Minus, Plus, Rotate3d } from "lucide-react";
import * as THREE from "three";
import { GLTFLoader } from "three/addons/loaders/GLTFLoader.js";
import { OrbitControls } from "three/addons/controls/OrbitControls.js";
import { MeshoptDecoder } from "three/addons/libs/meshopt_decoder.module.js";
import { cn } from "../lib";

/** Camera distance from the model centre. The model is scaled to fit inside ~3 units. */
const DISTANCE = { start: 6.6, min: 2.6, max: 12 };

const PRESETS = {
  iso: { label: "3D", direction: new THREE.Vector3(1, 0.75, 1.25) },
  front: { label: "Front", direction: new THREE.Vector3(0, 0.22, 1) },
  side: { label: "Side", direction: new THREE.Vector3(1, 0.22, 0) },
  top: { label: "Top", direction: new THREE.Vector3(0, 1, 0.001) },
} as const;

type PresetId = keyof typeof PRESETS;

type RobotViewerProps = {
  /** GLB/GLTF to show. Null until the team's CAD export is added (see `robotModelUrl` in content.ts). */
  modelUrl?: string | null;
  labels: { dragToRotate: string; zoomIn: string; zoomOut: string; cameraPresets: string };
};

export default function RobotViewer({ modelUrl = null, labels }: RobotViewerProps) {
  const hostRef = useRef<HTMLDivElement>(null);
  const controlsRef = useRef<OrbitControls | null>(null);
  const [preset, setPreset] = useState<PresetId | null>("iso");
  const [loaded, setLoaded] = useState(false);

  useEffect(() => {
    const host = hostRef.current;
    if (!host) return;
    const reduceMotion = window.matchMedia("(prefers-reduced-motion: reduce)").matches;

    const scene = new THREE.Scene();
    const camera = new THREE.PerspectiveCamera(34, 1, 0.1, 100);
    camera.position.copy(PRESETS.iso.direction.clone().setLength(DISTANCE.start));

    const renderer = new THREE.WebGLRenderer({ antialias: true, alpha: true });
    renderer.setClearColor(0x000000, 0);
    renderer.setPixelRatio(Math.min(window.devicePixelRatio, 2));
    renderer.outputColorSpace = THREE.SRGBColorSpace;
    renderer.toneMapping = THREE.NeutralToneMapping;
    renderer.toneMappingExposure = 1.15;
    host.appendChild(renderer.domElement);

    scene.add(new THREE.HemisphereLight(0xd6f4ff, 0x0b1a33, 2.1));
    const keyLight = new THREE.DirectionalLight(0xffffff, 3);
    keyLight.position.set(5, 8, 6);
    scene.add(keyLight);
    const rimLight = new THREE.PointLight(0x5ad8ff, 80, 18);
    rimLight.position.set(-5, 2, -3);
    scene.add(rimLight);

    const floor = new THREE.GridHelper(12, 24, 0x3aa7e0, 0x163a66);
    floor.position.y = -1.6;
    const floorMaterial = floor.material as THREE.Material;
    floorMaterial.transparent = true;
    floorMaterial.opacity = 0.55;
    scene.add(floor);

    const controls = new OrbitControls(camera, renderer.domElement);
    controls.enableDamping = true;
    controls.dampingFactor = 0.08;
    // Wheel zoom would hijack page scrolling, so zoom lives on the +/− buttons (as on the reference site).
    controls.enableZoom = false;
    controls.enablePan = false;
    controls.minDistance = DISTANCE.min;
    controls.maxDistance = DISTANCE.max;
    controls.autoRotate = !reduceMotion;
    controls.autoRotateSpeed = 1.1;
    controls.addEventListener("start", () => setPreset(null));
    controlsRef.current = controls;

    let frame = 0;
    let visible = true;
    let disposed = false;

    const render = () => {
      frame = 0;
      if (!visible || disposed) return;
      controls.update();
      renderer.render(scene, camera);
      frame = requestAnimationFrame(render);
    };

    const resizeObserver = new ResizeObserver(([entry]) => {
      const { width, height } = entry.contentRect;
      if (!width || !height) return;
      camera.aspect = width / height;
      camera.updateProjectionMatrix();
      renderer.setSize(width, height, false);
    });
    resizeObserver.observe(host);

    // Only animate while the viewer is on screen.
    const visibility = new IntersectionObserver(([entry]) => {
      visible = entry.isIntersecting;
      if (visible && !frame) frame = requestAnimationFrame(render);
    });
    visibility.observe(host);

    // The CAD export is meshopt-compressed (EXT_meshopt_compression), so the loader needs the decoder.
    if (modelUrl) new GLTFLoader().setMeshoptDecoder(MeshoptDecoder).load(
      modelUrl,
      (gltf) => {
        if (disposed) return;
        const model = gltf.scene;
        const bounds = new THREE.Box3().setFromObject(model);
        const size = bounds.getSize(new THREE.Vector3());
        const center = bounds.getCenter(new THREE.Vector3());
        const largestSide = Math.max(size.x, size.y, size.z) || 1;
        const scale = 3.2 / largestSide;
        model.position.sub(center).multiplyScalar(scale);
        model.scale.setScalar(scale);
        floor.position.y = -(size.y * scale) / 2;
        scene.add(model);
        setLoaded(true);
      },
      undefined,
      () => {
        // The model file could not be loaded: the frame simply stays empty.
      },
    );

    frame = requestAnimationFrame(render);

    return () => {
      disposed = true;
      cancelAnimationFrame(frame);
      resizeObserver.disconnect();
      visibility.disconnect();
      controls.dispose();
      controlsRef.current = null;
      renderer.dispose();
      renderer.domElement.remove();
      scene.clear();
    };
  }, [modelUrl]);

  const goTo = (id: PresetId) => {
    const controls = controlsRef.current;
    if (!controls) return;
    const distance = controls.object.position.distanceTo(controls.target);
    controls.object.position.copy(controls.target).add(PRESETS[id].direction.clone().setLength(distance));
    controls.update();
    setPreset(id);
  };

  /** factor < 1 moves the camera closer (zoom in), factor > 1 moves it away (zoom out). */
  const zoom = (factor: number) => {
    const controls = controlsRef.current;
    if (!controls) return;
    const offset = controls.object.position.clone().sub(controls.target);
    offset.setLength(THREE.MathUtils.clamp(offset.length() * factor, DISTANCE.min, DISTANCE.max));
    controls.object.position.copy(controls.target).add(offset);
    controls.update();
  };

  return (
    <div className="viewer">
      <div aria-hidden="true" className="viewer__glow" />
      <div ref={hostRef} className={cn("viewer__canvas", loaded && "is-loaded")} />

      {!loaded && (
        <div aria-hidden="true" className="viewer__empty">
          {[0, 1, 2].map((ring) => (
            <span key={ring} className="ripple ripple--viewer" style={{ animationDelay: `${ring * 1.8}s` }} />
          ))}
        </div>
      )}

      <div role="group" aria-label={labels.cameraPresets} className="viewer__presets">
        {(Object.keys(PRESETS) as PresetId[]).map((id) => (
          <button key={id} type="button" onClick={() => goTo(id)} aria-pressed={preset === id} className={cn(preset === id && "is-active")}>
            {PRESETS[id].label}
          </button>
        ))}
      </div>

      <div role="group" aria-label="Zoom" className="viewer__zoom">
        <button type="button" onClick={() => zoom(0.8)} aria-label={labels.zoomIn} title={labels.zoomIn}>
          <Plus aria-hidden="true" />
        </button>
        <button type="button" onClick={() => zoom(1.25)} aria-label={labels.zoomOut} title={labels.zoomOut}>
          <Minus aria-hidden="true" />
        </button>
      </div>

      <span className="viewer__hint">
        <Rotate3d aria-hidden="true" /> {labels.dragToRotate}
      </span>
    </div>
  );
}
