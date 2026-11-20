import * as THREE from "three";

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
    const cameraPoints = [
      new THREE.Vector3(0, 2.0, 12),     // 0.00: Forest approach establish
      new THREE.Vector3(0, 2.0, -10),    // 0.06: Approaching outer gates
      new THREE.Vector3(0, 2.2, -32),    // 0.10: In front of opening iron gates
      new THREE.Vector3(0, 2.0, -45),    // 0.15: Passing through gates
      new THREE.Vector3(0, 2.0, -68),    // 0.20: Centered in palace courtyard
      new THREE.Vector3(0, 2.1, -86),    // 0.25: Approaching main palace doors
      new THREE.Vector3(0, 2.2, -98),    // 0.28: Gliding through open wooden doors
      new THREE.Vector3(0, 2.4, -125),   // 0.35: Grand Foyer (looking up at chandelier)
      new THREE.Vector3(0.4, 2.0, -155), // 0.42: Entering Corridor of Portraits
      new THREE.Vector3(0.2, 1.9, -185), // 0.50: Midway along Cursed Gallery
      new THREE.Vector3(-0.3, 1.8, -230),// 0.60: Communication Chamber (TV set)
      new THREE.Vector3(0.3, 1.7, -280), // 0.70: Possession Nursery (Bleeding doll)
      new THREE.Vector3(0, 1.7, -330),   // 0.80: Occult Crypt Altar
      new THREE.Vector3(0, 2.4, -385),   // 0.90: Entering Throne Hall aisle
      new THREE.Vector3(0, 2.0, -410),   // 1.00: Foot of the Throne
    ];

    const targetPoints = [
      new THREE.Vector3(0, 6.0, -40),    // 0.00: Look up at towering palace facade
      new THREE.Vector3(0, 3.5, -45),    // 0.06: Look at iron gates
      new THREE.Vector3(0, 3.0, -55),    // 0.10: Look through opening gate gap
      new THREE.Vector3(0, 2.5, -80),    // 0.15: Look across courtyard
      new THREE.Vector3(0, 3.5, -100),   // 0.20: Look at palace double doors
      new THREE.Vector3(0, 3.0, -100),   // 0.25: Look at door opening
      new THREE.Vector3(0, 2.5, -130),   // 0.28: Look into dark interior
      new THREE.Vector3(0, 4.5, -145),   // 0.35: Look up at chandelier & rafters
      new THREE.Vector3(0, 2.0, -180),   // 0.42: Look down corridor perspective
      new THREE.Vector3(-1.2, 1.9, -195),// 0.50: Glance at Chudail portrait
      new THREE.Vector3(-1.4, 1.6, -240),// 0.60: Focus on glowing CRT monitor
      new THREE.Vector3(1.2, 1.4, -290), // 0.70: Focus on bleeding doll
      new THREE.Vector3(0, 1.5, -345),   // 0.80: Focus on horned skull altar
      new THREE.Vector3(0, 4.0, -425),   // 0.90: Look down monumental aisle
      new THREE.Vector3(0, 2.8, -425),   // 1.00: Look up at OMEN's throne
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
    // 1. Outer Iron Gates (At Z: -36 to -42, progress ~0.08 to 0.14)
    let outerGateAngle = 0;
    if (clampedProgress >= 0.07 && clampedProgress <= 0.16) {
      const norm = (clampedProgress - 0.07) / (0.16 - 0.07);
      outerGateAngle = Math.sin((norm * Math.PI) / 2) * (Math.PI * 0.46); // ~82 degrees
    } else if (clampedProgress > 0.16) {
      outerGateAngle = Math.PI * 0.46;
    }

    // 2. Palace Main Double Doors (At Z: -86 to -96, progress ~0.22 to 0.28)
    let palaceDoorAngle = 0;
    if (clampedProgress >= 0.21 && clampedProgress <= 0.30) {
      const norm = (clampedProgress - 0.21) / (0.30 - 0.21);
      palaceDoorAngle = Math.sin((norm * Math.PI) / 2) * (Math.PI * 0.48); // ~86 degrees
    } else if (clampedProgress > 0.30) {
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
    if (progress < 0.06) return 0; // Approach
    if (progress < 0.14) return 1; // Gates
    if (progress < 0.23) return 2; // Courtyard
    if (progress < 0.38) return 3; // Foyer (Hero)
    if (progress < 0.54) return 4; // Portrait Gallery (Archive)
    if (progress < 0.68) return 5; // Communication Chamber (Simulator)
    if (progress < 0.78) return 6; // Nursery (Encounters)
    if (progress < 0.88) return 7; // Crypt (Terminal)
    return 8;                      // Throne Hall (CTAs & Final)
  }
}
