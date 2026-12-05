import { useEffect, useRef } from "react";
import * as THREE from "three";
import { GLTFLoader } from "three/addons/loaders/GLTFLoader.js";
import { MeshoptDecoder } from "three/addons/libs/meshopt_decoder.module.js";

/** The team robot on the first screen: transparent, slowly turning, no controls. Calls `onReady` once shown. */
export default function HeroRobot({ modelUrl, onReady }: { modelUrl: string; onReady: () => void }) {
  const hostRef = useRef<HTMLDivElement>(null);

  useEffect(() => {
    const host = hostRef.current;
    if (!host) return;
    const reduceMotion = window.matchMedia("(prefers-reduced-motion: reduce)").matches;

    const scene = new THREE.Scene();
    const camera = new THREE.PerspectiveCamera(30, 1, 0.1, 100);
    camera.position.set(0, 1.2, 7.4);
    camera.lookAt(0, 0, 0);

    const renderer = new THREE.WebGLRenderer({ antialias: true, alpha: true });
    renderer.setClearColor(0x000000, 0);
    renderer.setPixelRatio(Math.min(window.devicePixelRatio, 2));
    renderer.outputColorSpace = THREE.SRGBColorSpace;
    renderer.toneMapping = THREE.NeutralToneMapping;
    renderer.toneMappingExposure = 1.15;
    host.appendChild(renderer.domElement);

    scene.add(new THREE.HemisphereLight(0xd6f4ff, 0x0b1a33, 2.2));
    const key = new THREE.DirectionalLight(0xffffff, 3);
    key.position.set(4, 7, 6);
    scene.add(key);
    const rim = new THREE.PointLight(0x3fe0ff, 90, 20);
    rim.position.set(-4, 2, -4);
    scene.add(rim);

    const pivot = new THREE.Group();
    scene.add(pivot);

    let frame = 0;
    let visible = true;
    let disposed = false;
    const start = performance.now();

    const render = () => {
      frame = 0;
      if (!visible || disposed) return;
      const t = (performance.now() - start) / 1000;
      if (!reduceMotion) {
        pivot.rotation.y = -0.6 + t * 0.35;
        pivot.position.y = Math.sin(t * 1.2) * 0.06;
      }
      renderer.render(scene, camera);
      frame = requestAnimationFrame(render);
    };

    const resize = new ResizeObserver(([entry]) => {
      const { width, height } = entry.contentRect;
      if (!width || !height) return;
      camera.aspect = width / height;
      camera.updateProjectionMatrix();
      renderer.setSize(width, height, false);
    });
    resize.observe(host);

    const visibility = new IntersectionObserver(([entry]) => {
      visible = entry.isIntersecting;
      if (visible && !frame) frame = requestAnimationFrame(render);
    });
    visibility.observe(host);

    new GLTFLoader().setMeshoptDecoder(MeshoptDecoder).load(
      modelUrl,
      (gltf) => {
        if (disposed) return;
        const model = gltf.scene;
        const bounds = new THREE.Box3().setFromObject(model);
        const size = bounds.getSize(new THREE.Vector3());
        const center = bounds.getCenter(new THREE.Vector3());
        // 4.2 units fills the emblem while the turning robot's corners still stay inside the canvas.
        const scale = 4.2 / (Math.max(size.x, size.y, size.z) || 1);
        model.position.sub(center).multiplyScalar(scale);
        model.scale.setScalar(scale);
        pivot.rotation.y = -0.6;
        pivot.add(model);
        onReady();
      },
      undefined,
      () => {
        // Keep the whale if the model cannot be loaded.
      },
    );

    frame = requestAnimationFrame(render);

    return () => {
      disposed = true;
      cancelAnimationFrame(frame);
      resize.disconnect();
      visibility.disconnect();
      renderer.dispose();
      renderer.domElement.remove();
      scene.clear();
    };
  }, [modelUrl, onReady]);

  return <div ref={hostRef} className="hero__robot" />;
}
