import * as THREE from "three";
import { getSceneTimelineState } from "./PalaceTimeline";

export interface CameraFrame {
  pos: THREE.Vector3;
  target: THREE.Vector3;
  progress: number;
}

export interface DoorAngles {
  outerGateLeft: number;
  outerGateRight: number;
  palaceDoorLeft: number;
  palaceDoorRight: number;
}

export class CameraSplineDirector {
  private cameraCurve: THREE.CatmullRomCurve3;
  private targetCurve: THREE.CatmullRomCurve3;

  public currentProgress = 0;
  public targetProgress = 0;

  constructor() {
    // 3D Path through the entire continuous palace (Z travels from +12 down to -410)
    // Synchronized with the 9 Master Palace Scenes
    const cameraPoints = [
      new THREE.Vector3(0, 2.0, 12),     // 0.00: Forest approach establish (Scene 1: Approach)
      new THREE.Vector3(0, 2.0, -10),    // 0.06: Approaching outer gates
      new THREE.Vector3(0, 2.2, -32),    // 0.12: In front of opening iron gates (Scene 2: Gates)
      new THREE.Vector3(0, 2.0, -45),    // 0.18: Passing through gate threshold
      new THREE.Vector3(0, 2.0, -68),    // 0.24: Centered before lotus fountain (Scene 3: Courtyard)
      new THREE.Vector3(0, 2.1, -85),    // 0.29: Approaching main palace carved doors
      new THREE.Vector3(0, 2.2, -98),    // 0.33: Gliding through open double doors
      new THREE.Vector3(0, 2.4, -125),   // 0.38: Grand Foyer below chandelier (Scene 4: Foyer)
      new THREE.Vector3(0.4, 2.0, -155), // 0.46: Entering Corridor of Portraits (Scene 5: Portraits)
      new THREE.Vector3(0.2, 1.9, -182), // 0.52: Facing Cursed Chudail portrait
      new THREE.Vector3(-0.3, 1.8, -236),// 0.64: Communication Chamber & Wardrobe (Scene 6: Simulator)
      new THREE.Vector3(0.3, 1.7, -286), // 0.74: Possession Nursery & Bleeding doll (Scene 7: Nursery)
      new THREE.Vector3(0, 1.7, -336),   // 0.83: Occult Crypt Altar & Horned skull (Scene 8: Crypt)
      new THREE.Vector3(0, 2.4, -385),   // 0.92: Entering Throne Hall aisle (Scene 9: Throne)
      new THREE.Vector3(0, 2.0, -410),   // 1.00: Foot of the Throne of Shadows
    ];

    const targetPoints = [
      new THREE.Vector3(0, 5.5, -40),    // 0.00: Look up at towering fortress facade
      new THREE.Vector3(0, 3.5, -45),    // 0.06: Look at iron gates
      new THREE.Vector3(0, 2.5, -55),    // 0.12: Look through opening gate gap into fiery red glow
      new THREE.Vector3(0, 2.5, -80),    // 0.18: Look across courtyard at fountain
      new THREE.Vector3(0, 3.5, -95),    // 0.24: Look at palace double doors & jharokhas
      new THREE.Vector3(0, 3.0, -95),    // 0.29: Look at carved door opening
      new THREE.Vector3(0, 2.5, -125),   // 0.33: Look into dark foyer interior
      new THREE.Vector3(0, 4.2, -145),   // 0.38: Look up at chandelier & rafters
      new THREE.Vector3(0, 2.0, -180),   // 0.46: Look down corridor vault
      new THREE.Vector3(-1.8, 2.6, -182),// 0.52: Look closely at cursed Chudail portrait
      new THREE.Vector3(-2.2, 3.8, -238),// 0.64: Look up at crouching witch atop wardrobe
      new THREE.Vector3(1.6, 1.6, -289), // 0.74: Focus on bleeding porcelain doll in rocking chair
      new THREE.Vector3(0, 1.6, -342),   // 0.83: Focus on horned demon skull on altar
      new THREE.Vector3(0, 3.8, -425),   // 0.92: Look down monumental aisle
      new THREE.Vector3(0, 2.6, -425),   // 1.00: Look up at OMEN's throne
    ];

    this.cameraCurve = new THREE.CatmullRomCurve3(cameraPoints);
    this.targetCurve = new THREE.CatmullRomCurve3(targetPoints);
  }

  public update(deltaTime: number): { position: THREE.Vector3; target: THREE.Vector3; doors: DoorAngles } {
    // Smooth cinematic dampening toward target scroll progress
    const easeFactor = Math.min(1, deltaTime * 6.5);
    this.currentProgress += (this.targetProgress - this.currentProgress) * easeFactor;

    const clampedProgress = Math.max(0, Math.min(1, this.currentProgress));

    const position = this.cameraCurve.getPointAt(clampedProgress);
    const target = this.targetCurve.getPointAt(clampedProgress);

    // Calculate physical door opening rotations linked deterministically to scroll progress
    // 1. Outer Iron Gates (At Z: -38, progress ~0.08 to 0.17)
    let outerGateAngle = 0;
    if (clampedProgress >= 0.08 && clampedProgress <= 0.18) {
      const norm = (clampedProgress - 0.08) / (0.18 - 0.08);
      outerGateAngle = Math.sin((norm * Math.PI) / 2) * (Math.PI * 0.46); // ~82 degrees
    } else if (clampedProgress > 0.18) {
      outerGateAngle = Math.PI * 0.46;
    }

    // 2. Palace Main Double Doors (At Z: -89.5, progress ~0.24 to 0.33)
    let palaceDoorAngle = 0;
    if (clampedProgress >= 0.24 && clampedProgress <= 0.33) {
      const norm = (clampedProgress - 0.24) / (0.33 - 0.24);
      palaceDoorAngle = Math.sin((norm * Math.PI) / 2) * (Math.PI * 0.48); // ~86 degrees
    } else if (clampedProgress > 0.33) {
      palaceDoorAngle = Math.PI * 0.48;
    }

    const doors: DoorAngles = {
      outerGateLeft: -outerGateAngle,
      outerGateRight: outerGateAngle,
      palaceDoorLeft: -palaceDoorAngle,
      palaceDoorRight: palaceDoorAngle,
    };

    return { position, target, doors };
  }

  public getActiveRoomIndex(progress: number): number {
    return getSceneTimelineState(progress).sceneIndex;
  }
}
