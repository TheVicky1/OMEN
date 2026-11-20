import * as THREE from "three";
import { getPalaceStoneTextures, getPalaceWoodTextures, getCorrodedIronTextures } from "./PalaceTextures";

export interface AnimatedDoorRefs {
  outerGateLeft: THREE.Group;
  outerGateRight: THREE.Group;
  palaceDoorLeft: THREE.Group;
  palaceDoorRight: THREE.Group;
  chandelier: THREE.Group;
  rockingChair: THREE.Group;
}

export function buildPalaceEnvironment(scene: THREE.Scene): AnimatedDoorRefs {
  const stonePbr = getPalaceStoneTextures();
  const woodPbr = getPalaceWoodTextures();
  const ironPbr = getCorrodedIronTextures();

  // Shared Materials
  const stoneMat = new THREE.MeshStandardMaterial({
    map: stonePbr.map,
    normalMap: stonePbr.normal,
    roughnessMap: stonePbr.roughness,
    roughness: 0.9,
    metalness: 0.1,
  });
  stoneMat.map!.repeat.set(4, 4);

  const wallStoneMat = new THREE.MeshStandardMaterial({
    map: stonePbr.map,
    normalMap: stonePbr.normal,
    roughnessMap: stonePbr.roughness,
    roughness: 0.95,
    metalness: 0.05,
    color: 0x3a342c,
  });
  wallStoneMat.map!.repeat.set(8, 4);

  const darkTeakMat = new THREE.MeshStandardMaterial({
    map: woodPbr.map,
    roughness: 0.75,
    metalness: 0.1,
    color: 0x22160d,
  });

  const ironMat = new THREE.MeshStandardMaterial({
    map: ironPbr.map,
    roughness: 0.6,
    metalness: 0.8,
    color: 0x1f1f22,
  });

  const goldFiligreeMat = new THREE.MeshStandardMaterial({
    color: 0xa88434,
    roughness: 0.45,
    metalness: 0.7,
  });

  // ── 1. Sky & Moonlight ──────────────────────────────────────────────────────
  const skyGeo = new THREE.SphereGeometry(600, 32, 16);
  const skyMat = new THREE.MeshBasicMaterial({
    color: 0x020408,
    side: THREE.BackSide,
  });
  const skyMesh = new THREE.Mesh(skyGeo, skyMat);
  scene.add(skyMesh);

  // Distant Full Moon
  const moonGeo = new THREE.CircleGeometry(18, 32);
  const moonMat = new THREE.MeshBasicMaterial({
    color: 0xddeeff,
  });
  const moon = new THREE.Mesh(moonGeo, moonMat);
  moon.position.set(-60, 160, -180);
  moon.lookAt(0, 0, 0);
  scene.add(moon);

  // Directional Moonlight
  const moonLight = new THREE.DirectionalLight(0x8faecf, 1.4);
  moonLight.position.set(-80, 120, 60);
  moonLight.target.position.set(0, 0, -60);
  scene.add(moonLight);
  scene.add(moonLight.target);

  // Low ambient moonlight
  const ambientLight = new THREE.AmbientLight(0x101522, 0.65);
  scene.add(ambientLight);

  // ── 2. Approach Road & Exterior Courtyard Ground ─────────────────────────────
  // Forest Approach & Courtyard Ground (Z: +25 to -90)
  const groundGeo = new THREE.PlaneGeometry(60, 130);
  const groundMesh = new THREE.Mesh(groundGeo, stoneMat);
  groundMesh.rotation.x = -Math.PI / 2;
  groundMesh.position.set(0, 0, -32.5);
  scene.add(groundMesh);

  // Approach Boundary Stone Walls
  const approachWallLeft = new THREE.Mesh(new THREE.BoxGeometry(1.5, 6, 60), wallStoneMat);
  approachWallLeft.position.set(-10, 3, 0);
  scene.add(approachWallLeft);

  const approachWallRight = new THREE.Mesh(new THREE.BoxGeometry(1.5, 6, 60), wallStoneMat);
  approachWallRight.position.set(10, 3, 0);
  scene.add(approachWallRight);

  // Dead Twisted Tree Silhouettes flanking approach
  const treeMat = new THREE.MeshStandardMaterial({ color: 0x0a0705, roughness: 0.95 });
  for (let i = -1; i <= 1; i += 2) {
    for (let tz = 10; tz > -30; tz -= 18) {
      const treeGroup = new THREE.Group();
      const trunk = new THREE.Mesh(new THREE.CylinderGeometry(0.3, 0.7, 9, 7), treeMat);
      trunk.position.y = 4.5;
      treeGroup.add(trunk);

      // Crooked branches
      const b1 = new THREE.Mesh(new THREE.CylinderGeometry(0.12, 0.25, 4.5, 5), treeMat);
      b1.position.set(0.6, 7, 0);
      b1.rotation.z = -0.65 * i;
      treeGroup.add(b1);

      const b2 = new THREE.Mesh(new THREE.CylinderGeometry(0.1, 0.2, 3.8, 5), treeMat);
      b2.position.set(-0.5, 6, 0.4);
      b2.rotation.z = 0.55 * i;
      treeGroup.add(b2);

      treeGroup.position.set(i * 12.5, 0, tz);
      scene.add(treeGroup);
    }
  }

  // ── 3. Outer Fortress Gateposts & Wrought-Iron Gates (Z: -38) ────────────────
  const gatePostLeft = new THREE.Mesh(new THREE.BoxGeometry(2.5, 12, 2.5), wallStoneMat);
  gatePostLeft.position.set(-4.8, 6, -38);
  scene.add(gatePostLeft);

  const gatePostRight = new THREE.Mesh(new THREE.BoxGeometry(2.5, 12, 2.5), wallStoneMat);
  gatePostRight.position.set(4.8, 6, -38);
  scene.add(gatePostRight);

  // Overhead Stone Arch joining gateposts
  const gateArch = new THREE.Mesh(new THREE.BoxGeometry(12, 2, 2.5), wallStoneMat);
  gateArch.position.set(0, 11, -38);
  scene.add(gateArch);

  // Amber Lantern on left gatepost
  const gateLantern = new THREE.PointLight(0xff9933, 1.8, 18, 2);
  gateLantern.position.set(-4.8, 8, -36.5);
  scene.add(gateLantern);

  // Hinged Left Gate Leaf (Pivot at X: -3.6, Z: -38)
  const outerGateLeft = new THREE.Group();
  outerGateLeft.position.set(-3.6, 0, -38);
  const leftLeafMesh = buildIronGateLeaf(ironMat, 3.6, 8.5);
  leftLeafMesh.position.set(1.8, 0, 0);
  outerGateLeft.add(leftLeafMesh);
  scene.add(outerGateLeft);

  // Hinged Right Gate Leaf (Pivot at X: +3.6, Z: -38)
  const outerGateRight = new THREE.Group();
  outerGateRight.position.set(3.6, 0, -38);
  const rightLeafMesh = buildIronGateLeaf(ironMat, 3.6, 8.5);
  rightLeafMesh.position.set(-1.8, 0, 0);
  outerGateRight.add(rightLeafMesh);
  scene.add(outerGateRight);

  // ── 4. The Courtyard (Z: -40 to -88) ─────────────────────────────────────────
  // Octagonal Dry Stone Fountain in center
  const fountain = new THREE.Mesh(new THREE.CylinderGeometry(4.5, 5.2, 1.4, 8), stoneMat);
  fountain.position.set(0, 0.7, -66);
  scene.add(fountain);

  const fountainCenter = new THREE.Mesh(new THREE.CylinderGeometry(0.8, 1.2, 3.5, 8), stoneMat);
  fountainCenter.position.set(0, 2.2, -66);
  scene.add(fountainCenter);

  // Courtyard Flanking Pillars & Arches
  for (let cz = -48; cz > -85; cz -= 12) {
    const pillarL = new THREE.Mesh(new THREE.CylinderGeometry(0.65, 0.75, 9, 8), wallStoneMat);
    pillarL.position.set(-14, 4.5, cz);
    scene.add(pillarL);

    const pillarR = new THREE.Mesh(new THREE.CylinderGeometry(0.65, 0.75, 9, 8), wallStoneMat);
    pillarR.position.set(14, 4.5, cz);
    scene.add(pillarR);
  }

  // Towering Palace Facade (Z: -90)
  const facadeGeo = new THREE.BoxGeometry(40, 26, 3);
  const facadeMesh = new THREE.Mesh(facadeGeo, wallStoneMat);
  facadeMesh.position.set(0, 13, -90);
  scene.add(facadeMesh);

  // Carved Portal Entrance Opening (Cutout illusion with framing portal)
  const portalSurround = new THREE.Mesh(new THREE.BoxGeometry(9, 10, 4), wallStoneMat);
  portalSurround.position.set(0, 5, -89);
  scene.add(portalSurround);

  // Hinged Palace Double Teak Doors (Pivot at X: -2.8 and X: +2.8 at Z: -90)
  const palaceDoorLeft = new THREE.Group();
  palaceDoorLeft.position.set(-2.8, 0, -89.5);
  const pDoorLMesh = new THREE.Mesh(new THREE.BoxGeometry(2.8, 7.5, 0.25), darkTeakMat);
  pDoorLMesh.position.set(1.4, 3.75, 0);
  palaceDoorLeft.add(pDoorLMesh);
  scene.add(palaceDoorLeft);

  const palaceDoorRight = new THREE.Group();
  palaceDoorRight.position.set(2.8, 0, -89.5);
  const pDoorRMesh = new THREE.Mesh(new THREE.BoxGeometry(2.8, 7.5, 0.25), darkTeakMat);
  pDoorRMesh.position.set(-1.4, 3.75, 0);
  palaceDoorRight.add(pDoorRMesh);
  scene.add(palaceDoorRight);

  // ── 5. The Grand Decaying Foyer (Z: -92 to -145) ──────────────────────────────
  const foyerFloor = new THREE.Mesh(new THREE.PlaneGeometry(28, 55), stoneMat);
  foyerFloor.rotation.x = -Math.PI / 2;
  foyerFloor.position.set(0, 0.05, -119.5);
  scene.add(foyerFloor);

  const foyerCeiling = new THREE.Mesh(new THREE.PlaneGeometry(28, 55), wallStoneMat);
  foyerCeiling.rotation.x = Math.PI / 2;
  foyerCeiling.position.set(0, 9.5, -119.5);
  scene.add(foyerCeiling);

  const foyerWallL = new THREE.Mesh(new THREE.BoxGeometry(1.5, 10, 55), wallStoneMat);
  foyerWallL.position.set(-14, 5, -119.5);
  scene.add(foyerWallL);

  const foyerWallR = new THREE.Mesh(new THREE.BoxGeometry(1.5, 10, 55), wallStoneMat);
  foyerWallR.position.set(14, 5, -119.5);
  scene.add(foyerWallR);

  // Grand Iron Chandelier hanging in center of foyer (Z: -125, Y: 7)
  const chandelier = new THREE.Group();
  chandelier.position.set(0, 7.5, -125);
  const ring = new THREE.Mesh(new THREE.TorusGeometry(2.4, 0.12, 8, 24), ironMat);
  ring.rotation.x = Math.PI / 2;
  chandelier.add(ring);

  // Candle lights on chandelier
  const chLight = new THREE.PointLight(0xffaa44, 2.2, 28, 1.8);
  chLight.position.set(0, -0.5, 0);
  chandelier.add(chLight);
  scene.add(chandelier);

  // ── 6. The Corridor of Cursed Portraits (Z: -145 to -215) ─────────────────────
  const corrFloor = new THREE.Mesh(new THREE.PlaneGeometry(6, 70), darkTeakMat);
  corrFloor.rotation.x = -Math.PI / 2;
  corrFloor.position.set(0, 0.06, -180);
  scene.add(corrFloor);

  const corrCeiling = new THREE.Mesh(new THREE.PlaneGeometry(6, 70), wallStoneMat);
  corrCeiling.rotation.x = Math.PI / 2;
  corrCeiling.position.set(0, 5.5, -180);
  scene.add(corrCeiling);

  const corrWallL = new THREE.Mesh(new THREE.BoxGeometry(0.8, 6, 70), wallStoneMat);
  corrWallL.position.set(-3.2, 2.75, -180);
  scene.add(corrWallL);

  const corrWallR = new THREE.Mesh(new THREE.BoxGeometry(0.8, 6, 70), wallStoneMat);
  corrWallR.position.set(3.2, 2.75, -180);
  scene.add(corrWallR);

  // Baroque Framed Paintings along corridor walls
  const textureLoader = new THREE.TextureLoader();
  const chudailTex = textureLoader.load("/palace/witch-portrait.jpg");
  const chudailPicMat = new THREE.MeshStandardMaterial({ map: chudailTex, roughness: 0.8 });

  // Main Chudail Frame on Left Wall (Z: -190)
  const frameGroup = new THREE.Group();
  frameGroup.position.set(-2.75, 2.6, -190);
  frameGroup.rotation.y = Math.PI / 2;

  const goldFrame = new THREE.Mesh(new THREE.BoxGeometry(2.4, 3.2, 0.12), goldFiligreeMat);
  const canvasPic = new THREE.Mesh(new THREE.PlaneGeometry(2.0, 2.8), chudailPicMat);
  canvasPic.position.z = 0.08;
  frameGroup.add(goldFrame);
  frameGroup.add(canvasPic);
  scene.add(frameGroup);

  // Dim amber wall sconces along corridor
  for (let sz = -155; sz > -210; sz -= 18) {
    const sconce = new THREE.PointLight(0xff8822, 1.2, 9, 2);
    sconce.position.set(2.4, 2.8, sz);
    scene.add(sconce);
  }

  // ── 7. The Haunted Communication Chamber (Z: -215 to -265) ────────────────────
  const commRoomFloor = new THREE.Mesh(new THREE.PlaneGeometry(16, 50), stoneMat);
  commRoomFloor.rotation.x = -Math.PI / 2;
  commRoomFloor.position.set(0, 0.07, -240);
  scene.add(commRoomFloor);

  // Vintage Television Cabinet (X: -2.5, Z: -240)
  const tvGroup = new THREE.Group();
  tvGroup.position.set(-2.2, 1.2, -240);
  tvGroup.rotation.y = 0.55;

  const tvBody = new THREE.Mesh(new THREE.BoxGeometry(1.6, 1.4, 1.1), darkTeakMat);
  const tvScreen = new THREE.Mesh(
    new THREE.PlaneGeometry(1.2, 0.9),
    new THREE.MeshBasicMaterial({ color: 0x88ffcc })
  );
  tvScreen.position.set(0, 0, 0.56);
  tvGroup.add(tvBody);
  tvGroup.add(tvScreen);

  const tvLight = new THREE.PointLight(0x77eecc, 1.8, 8, 2);
  tvLight.position.set(0, 0, 0.8);
  tvGroup.add(tvLight);
  scene.add(tvGroup);

  // ── 8. The Nursery & Possession Chamber (Z: -265 to -315) ─────────────────────
  const nurseryFloor = new THREE.Mesh(new THREE.PlaneGeometry(16, 50), darkTeakMat);
  nurseryFloor.rotation.x = -Math.PI / 2;
  nurseryFloor.position.set(0, 0.08, -290);
  scene.add(nurseryFloor);

  // Rocking Chair (X: +2.2, Z: -290)
  const rockingChair = new THREE.Group();
  rockingChair.position.set(2.2, 0.8, -290);
  rockingChair.rotation.y = -0.65;

  const chairSeat = new THREE.Mesh(new THREE.BoxGeometry(1.1, 0.12, 1.1), darkTeakMat);
  const chairBack = new THREE.Mesh(new THREE.BoxGeometry(1.1, 1.4, 0.1), darkTeakMat);
  chairBack.position.set(0, 0.7, -0.5);
  rockingChair.add(chairSeat);
  rockingChair.add(chairBack);
  scene.add(rockingChair);

  // Bleeding Doll Image Plane on Pedestal
  const dollTex = textureLoader.load("/palace/possessed-doll.jpg");
  const dollMat = new THREE.MeshStandardMaterial({ map: dollTex, roughness: 0.6 });
  const dollMesh = new THREE.Mesh(new THREE.PlaneGeometry(1.2, 1.6), dollMat);
  dollMesh.position.set(2.2, 1.6, -289.8);
  dollMesh.rotation.y = -0.65;
  scene.add(dollMesh);

  // ── 9. The Occult Crypt & Altar (Z: -315 to -365) ─────────────────────────────
  const cryptFloor = new THREE.Mesh(new THREE.PlaneGeometry(14, 50), stoneMat);
  cryptFloor.rotation.x = -Math.PI / 2;
  cryptFloor.position.set(0, 0.09, -340);
  scene.add(cryptFloor);

  // Stone Altar Block in center of crypt
  const altar = new THREE.Mesh(new THREE.BoxGeometry(3.6, 1.2, 1.8), wallStoneMat);
  altar.position.set(0, 0.6, -342);
  scene.add(altar);

  // Red glow from Altar Horned Skull
  const altarLight = new THREE.PointLight(0xff2244, 2.5, 14, 1.5);
  altarLight.position.set(0, 1.6, -342);
  scene.add(altarLight);

  // ── 10. The Monumental Throne Hall (Z: -365 to -430) ──────────────────────────
  const throneFloor = new THREE.Mesh(new THREE.PlaneGeometry(36, 75), stoneMat);
  throneFloor.rotation.x = -Math.PI / 2;
  throneFloor.position.set(0, 0.1, -400);
  scene.add(throneFloor);

  const throneCeiling = new THREE.Mesh(new THREE.PlaneGeometry(36, 75), wallStoneMat);
  throneCeiling.rotation.x = Math.PI / 2;
  throneCeiling.position.set(0, 16, -400);
  scene.add(throneCeiling);

  // Colossal Columns along the central Throne Aisle
  for (let tz = -375; tz > -420; tz -= 14) {
    const colL = new THREE.Mesh(new THREE.CylinderGeometry(1.2, 1.4, 16, 12), wallStoneMat);
    colL.position.set(-8.5, 8, tz);
    scene.add(colL);

    const colR = new THREE.Mesh(new THREE.CylinderGeometry(1.2, 1.4, 16, 12), wallStoneMat);
    colR.position.set(8.5, 8, tz);
    scene.add(colR);
  }

  // The Grand Throne of Shadows (Z: -422)
  const throneGroup = new THREE.Group();
  throneGroup.position.set(0, 0, -422);

  const throneBase = new THREE.Mesh(new THREE.BoxGeometry(4.2, 0.8, 3.5), wallStoneMat);
  throneBase.position.y = 0.4;
  const throneSeat = new THREE.Mesh(new THREE.BoxGeometry(2.4, 1.2, 1.8), darkTeakMat);
  throneSeat.position.set(0, 1.4, 0);
  const throneBack = new THREE.Mesh(new THREE.BoxGeometry(2.6, 5.5, 0.35), darkTeakMat);
  throneBack.position.set(0, 4.0, -0.8);

  throneGroup.add(throneBase);
  throneGroup.add(throneSeat);
  throneGroup.add(throneBack);
  scene.add(throneGroup);

  // Red supernatural aura behind throne
  const throneLight = new THREE.PointLight(0xff1836, 3.5, 35, 1.2);
  throneLight.position.set(0, 5, -423);
  scene.add(throneLight);

  // ── 11. Volumetric Dust & Mist Particles ──────────────────────────────────────
  const particleCount = 1400;
  const particleGeo = new THREE.BufferGeometry();
  const positions = new Float32Array(particleCount * 3);

  for (let p = 0; p < particleCount; p++) {
    positions[p * 3] = (Math.random() - 0.5) * 45;
    positions[p * 3 + 1] = Math.random() * 12;
    positions[p * 3 + 2] = 20 - Math.random() * 440;
  }
  particleGeo.setAttribute("position", new THREE.BufferAttribute(positions, 3));

  const particleMat = new THREE.PointsMaterial({
    color: 0x99b4d6,
    size: 0.14,
    transparent: true,
    opacity: 0.45,
    blending: THREE.AdditiveBlending,
  });
  const dustParticles = new THREE.Points(particleGeo, particleMat);
  scene.add(dustParticles);

  return {
    outerGateLeft,
    outerGateRight,
    palaceDoorLeft,
    palaceDoorRight,
    chandelier,
    rockingChair,
  };
}

// Helper: Constructs a detailed 3D iron gate leaf with pickets and spearheads
function buildIronGateLeaf(mat: THREE.Material, width: number, height: number): THREE.Group {
  const group = new THREE.Group();

  const barCount = 7;
  const spacing = width / barCount;

  // Top and bottom horizontal rails
  const railTop = new THREE.Mesh(new THREE.BoxGeometry(width, 0.12, 0.08), mat);
  railTop.position.set(0, height * 0.9, 0);
  group.add(railTop);

  const railMid = new THREE.Mesh(new THREE.BoxGeometry(width, 0.12, 0.08), mat);
  railMid.position.set(0, height * 0.5, 0);
  group.add(railMid);

  const railBot = new THREE.Mesh(new THREE.BoxGeometry(width, 0.14, 0.08), mat);
  railBot.position.set(0, height * 0.08, 0);
  group.add(railBot);

  // Vertical iron bars with spearhead finials
  for (let i = 0; i < barCount; i++) {
    const bx = -width / 2 + spacing * (i + 0.5);
    const bar = new THREE.Mesh(new THREE.CylinderGeometry(0.04, 0.04, height, 6), mat);
    bar.position.set(bx, height / 2, 0);
    group.add(bar);

    // Spearhead
    const spear = new THREE.Mesh(new THREE.ConeGeometry(0.09, 0.4, 4), mat);
    spear.position.set(bx, height + 0.2, 0);
    group.add(spear);
  }

  return group;
}
