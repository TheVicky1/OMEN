import { useEffect, useRef } from "react";
import * as THREE from "three";
import { buildPalaceEnvironment, type AnimatedDoorRefs } from "./PalaceEnvironment";
import { CameraSplineDirector } from "./CameraSplineDirector";

interface PalaceCanvasProps {
  onProgressUpdate?: (progress: number, roomIndex: number) => void;
  onGatePassed?: () => void;
}

export function PalaceCanvas({ onProgressUpdate, onGatePassed }: PalaceCanvasProps) {
  const containerRef = useRef<HTMLDivElement>(null);
  const canvasRef = useRef<HTMLCanvasElement>(null);
  const directorRef = useRef<CameraSplineDirector | null>(null);

  useEffect(() => {
    const canvas = canvasRef.current;
    if (!canvas) return;

    // 1. Three.js Renderer Setup
    const renderer = new THREE.WebGLRenderer({
      canvas,
      antialias: true,
      powerPreference: "high-performance",
      stencil: false,
      depth: true,
    });
    renderer.setPixelRatio(Math.min(window.devicePixelRatio, 1.75));
    renderer.setSize(window.innerWidth, window.innerHeight);
    renderer.toneMapping = THREE.ACESFilmicToneMapping;
    renderer.toneMappingExposure = 1.05;

    // 2. Camera Setup
    const camera = new THREE.PerspectiveCamera(65, window.innerWidth / window.innerHeight, 0.1, 750);

    // 3. Scene Setup
    const scene = new THREE.Scene();
    scene.fog = new THREE.FogExp2(0x06080e, 0.009);

    // 4. Build Continuous Palace Environment
    const doorRefs: AnimatedDoorRefs = buildPalaceEnvironment(scene);

    // 5. Spline Camera Director
    const director = new CameraSplineDirector();
    directorRef.current = director;

    let gatePassedFired = false;

    // 6. Scroll Listener: Convert window scroll to normalized 0..1 progress
    const onScroll = () => {
      const scrollY = window.scrollY;
      const maxScroll = document.documentElement.scrollHeight - window.innerHeight;
      const normProgress = Math.max(0, Math.min(1, scrollY / (maxScroll || 1)));
      director.targetProgress = normProgress;
    };
    window.addEventListener("scroll", onScroll, { passive: true });
    onScroll();

    // 7. Window Resize Listener
    const onResize = () => {
      const w = window.innerWidth;
      const h = window.innerHeight;
      camera.aspect = w / h;
      camera.updateProjectionMatrix();
      renderer.setSize(w, h);
    };
    window.addEventListener("resize", onResize);

    // 8. Main Render Loop
    let lastTime = performance.now();
    let animId: number;
    let lastProgressUpdateTime = -Infinity;
    let lastReportedProgress = -1;
    let lastReportedRoom = -1;

    const animate = (time: number) => {
      const deltaTime = Math.min(0.1, (time - lastTime) / 1000);
      lastTime = time;

      // Update camera position, orientation, and door rotations from director spline
      const { position, target, doors } = director.update(deltaTime);
      camera.position.copy(position);
      camera.lookAt(target);

      // Apply door hinge rotations
      doorRefs.outerGateLeft.rotation.y = doors.outerGateLeft;
      doorRefs.outerGateRight.rotation.y = doors.outerGateRight;
      doorRefs.palaceDoorLeft.rotation.y = doors.palaceDoorLeft;
      doorRefs.palaceDoorRight.rotation.y = doors.palaceDoorRight;

      // Subtle atmospheric physical motions
      const elapsed = time * 0.001;
      doorRefs.chandelier.rotation.z = Math.sin(elapsed * 0.8) * 0.025;
      doorRefs.chandelier.rotation.x = Math.cos(elapsed * 0.6) * 0.02;
      doorRefs.rockingChair.rotation.x = Math.sin(elapsed * 1.8) * 0.06;

      if (doorRefs.fogPlanes) {
        for (let i = 0; i < doorRefs.fogPlanes.length; i++) {
          doorRefs.fogPlanes[i].rotation.z = elapsed * (0.012 + (i % 4) * 0.005);
        }
      }

      // Check if user has passed outer gates
      if (!gatePassedFired && director.currentProgress > 0.15) {
        gatePassedFired = true;
        onGatePassed?.();
      }

      // Keep frame-rate camera updates out of React. Publish meaningful progress
      // changes at most every 100ms, but report room changes immediately.
      const roomIdx = director.getActiveRoomIndex(director.currentProgress);
      const progress = director.currentProgress;
      const roomChanged = roomIdx !== lastReportedRoom;
      const progressChanged = Math.abs(progress - lastReportedProgress) >= 0.001;
      const reachedEndpoint = (progress === 0 || progress === 1) && progress !== lastReportedProgress;
      if (roomChanged || reachedEndpoint || (progressChanged && time - lastProgressUpdateTime >= 100)) {
        lastProgressUpdateTime = time;
        lastReportedProgress = progress;
        lastReportedRoom = roomIdx;
        onProgressUpdate?.(progress, roomIdx);
      }

      renderer.render(scene, camera);
      animId = requestAnimationFrame(animate);
    };

    animId = requestAnimationFrame(animate);

    return () => {
      cancelAnimationFrame(animId);
      window.removeEventListener("scroll", onScroll);
      window.removeEventListener("resize", onResize);
      renderer.dispose();
    };
  }, [onProgressUpdate, onGatePassed]);

  return (
    <div ref={containerRef} aria-hidden className="pointer-events-none fixed inset-0 z-0 overflow-hidden">
      <canvas ref={canvasRef} className="h-full w-full block" />
    </div>
  );
}
