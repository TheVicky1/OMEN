import * as THREE from "three";
import {
  getPalaceStoneTextures,
  getPalaceWoodTextures,
  getCorrodedIronTextures,
  getJaliLatticeTexture,
} from "./PalaceTextures";

export interface AnimatedDoorRefs {
  outerGateLeft: THREE.Group;
  outerGateRight: THREE.Group;
  palaceDoorLeft: THREE.Group;
  palaceDoorRight: THREE.Group;
  chandelier: THREE.Group;
  rockingChair: THREE.Group;
  fogPlanes: THREE.Mesh[];
}

export function buildPalaceEnvironment(scene: THREE.Scene): AnimatedDoorRefs {
  const stonePbr = getPalaceStoneTextures();
  const woodPbr = getPalaceWoodTextures();
  const ironPbr = getCorrodedIronTextures();
  const jaliTex = getJaliLatticeTexture();

  // PBR Materials
  const stoneMat = new THREE.MeshStandardMaterial({
    map: stonePbr.map,
    normalMap: stonePbr.normal,
    roughnessMap: stonePbr.roughness,
    roughness: 0.88,
    metalness: 0.08,
  });
  stoneMat.map!.repeat.set(3, 3);

  const carvedWallMat = new THREE.MeshStandardMaterial({
    map: stonePbr.map,
    normalMap: stonePbr.normal,
    roughnessMap: stonePbr.roughness,
    roughness: 0.92,
    metalness: 0.05,
    color: 0x483c32,
  });
  carvedWallMat.map!.repeat.set(6, 4);

  const teakDoorMat = new THREE.MeshStandardMaterial({
    map: woodPbr.map,
    roughness: 0.72,
    metalness: 0.12,
    color: 0x2e1e13,
  });

  const ironMat = new THREE.MeshStandardMaterial({
    map: ironPbr.map,
    roughness: 0.58,
    metalness: 0.82,
    color: 0x18181b,
  });

  const brassStudMat = new THREE.MeshStandardMaterial({
    color: 0xc49a45,
    roughness: 0.38,
    metalness: 0.85,
  });

  const jaliMat = new THREE.MeshStandardMaterial({
    map: jaliTex.map,
    alphaMap: jaliTex.alpha,
    transparent: true,
    roughness: 0.85,
    metalness: 0.1,
    side: THREE.DoubleSide,
  });
  jaliMat.map!.repeat.set(2, 2);
  jaliMat.alphaMap!.repeat.set(2, 2);

  const textureLoader = new THREE.TextureLoader();

  // ── 1. Sky & Moonlight ──────────────────────────────────────────────────────
  const skyGeo = new THREE.SphereGeometry(700, 32, 16);
  const skyMat = new THREE.MeshBasicMaterial({
    color: 0x03050a,
    side: THREE.BackSide,
  });
  const skyMesh = new THREE.Mesh(skyGeo, skyMat);
  scene.add(skyMesh);

  // Distant Glowing Full Moon with Cold Halo (Matching Victorian reference #6)
  const moonGroup = new THREE.Group();
  moonGroup.position.set(-80, 180, -220);

  const moonDisk = new THREE.Mesh(
    new THREE.CircleGeometry(24, 32),
    new THREE.MeshBasicMaterial({ color: 0xd6e8ff })
  );
  moonGroup.add(moonDisk);

  const moonHalo = new THREE.Mesh(
    new THREE.CircleGeometry(42, 32),
    new THREE.MeshBasicMaterial({
      color: 0x3d5f8a,
      transparent: true,
      opacity: 0.28,
    })
  );
  moonHalo.position.z = -0.1;
  moonGroup.add(moonHalo);

  moonGroup.lookAt(0, 0, 0);
  scene.add(moonGroup);

  // Key Directional Moonlight (Cast clear shadows and catch architectural ridges)
  const moonLight = new THREE.DirectionalLight(0x7ca1c4, 1.85);
  moonLight.position.set(-100, 140, 70);
  moonLight.target.position.set(0, 0, -80);
  scene.add(moonLight);
  scene.add(moonLight.target);

  // Chiaroscuro Ambient Fill (prevents pitch-black voids, reveals stone silhouettes)
  const ambientLight = new THREE.AmbientLight(0x1a2233, 0.95);
  scene.add(ambientLight);

  // ── 2. Approach Ground & Boundary Walls ─────────────────────────────────────
  // Flagstone ground from approach (Z: +25) to courtyard (Z: -92)
  const approachGround = new THREE.Mesh(new THREE.PlaneGeometry(70, 135), stoneMat);
  approachGround.rotation.x = -Math.PI / 2;
  approachGround.position.set(0, 0, -32.5);
  scene.add(approachGround);

  // Flanking Boundary Stone Walls with Carved Pierced Merlons
  for (let side = -1; side <= 1; side += 2) {
    const wallX = side * 12;
    const bWall = new THREE.Mesh(new THREE.BoxGeometry(2, 7, 70), carvedWallMat);
    bWall.position.set(wallX, 3.5, 0);
    scene.add(bWall);

    // Carved wall coping
    const coping = new THREE.Mesh(new THREE.BoxGeometry(2.4, 0.5, 70), stoneMat);
    coping.position.set(wallX, 7.25, 0);
    scene.add(coping);

    // Twisted Gnarled Trees on outskirts
    for (let tz = 15; tz > -30; tz -= 20) {
      const tree = createDeadTree(side * (16 + Math.random() * 4), tz);
      scene.add(tree);
    }
  }

  // ── 3. Monumental Fortress Outer Gateway (Z: -38) ───────────────────────────
  // Massive stone gateposts with tiered capitals
  const gatePostL = createCarvedRajputPillar(carvedWallMat, -5.2, 0, -38, 12, 1.8);
  scene.add(gatePostL);
  const gatePostR = createCarvedRajputPillar(carvedWallMat, 5.2, 0, -38, 12, 1.8);
  scene.add(gatePostR);

  // Multi-foil Scalloped Stone Arch over the Gates
  const gateArch = createScallopedArchMesh(carvedWallMat, 10.4, 4.5, 1.8);
  gateArch.position.set(0, 9.5, -38);
  scene.add(gateArch);

  // Warm Demonic Fire Glow emanating from within the dark gateway tunnel (Matching Reference #5)
  const gateTunnelLight = new THREE.PointLight(0xff2a15, 3.8, 28, 1.4);
  gateTunnelLight.position.set(0, 2.5, -45);
  scene.add(gateTunnelLight);

  // Warm Amber Lanterns on Gateposts
  const lanternL = createCarvedNicheLantern(-5.2, 8.5, -36.5);
  scene.add(lanternL);
  const lanternR = createCarvedNicheLantern(5.2, 8.5, -36.5);
  scene.add(lanternR);

  // Weathered Impaled Skulls on Gatepost parapets
  const gateSkullL = createSkullMesh(1.15);
  gateSkullL.position.set(-5.2, 12.3, -37.8);
  gateSkullL.rotation.y = 0.45;
  scene.add(gateSkullL);

  const gateSkullR = createSkullMesh(1.15);
  gateSkullR.position.set(5.2, 12.3, -37.8);
  gateSkullR.rotation.y = -0.45;
  scene.add(gateSkullR);

  // Hinged 3D Wrought-Iron Double Gates (Pivot at X: -4.0 and +4.0, Z: -38)
  const outerGateLeft = new THREE.Group();
  outerGateLeft.position.set(-4.0, 0, -38);
  const ironGateL = buildOrnamentalIronGate(ironMat, 4.0, 9.2);
  ironGateL.position.set(2.0, 0, 0);
  outerGateLeft.add(ironGateL);
  scene.add(outerGateLeft);

  const outerGateRight = new THREE.Group();
  outerGateRight.position.set(4.0, 0, -38);
  const ironGateR = buildOrnamentalIronGate(ironMat, 4.0, 9.2);
  ironGateR.position.set(-2.0, 0, 0);
  outerGateRight.add(ironGateR);
  scene.add(outerGateRight);

  // ── 4. The Grand Royal Courtyard (Z: -42 to -90) ─────────────────────────────
  // Courtyard Colonnades (Flanking Carved Rajput Pillars & Scalloped Arches)
  for (let cz = -48; cz > -86; cz -= 12) {
    const pilL = createCarvedRajputPillar(carvedWallMat, -15.5, 0, cz, 10, 1.1);
    scene.add(pilL);
    const pilR = createCarvedRajputPillar(carvedWallMat, 15.5, 0, cz, 10, 1.1);
    scene.add(pilR);

    // Side arcade arches
    const archL = createScallopedArchMesh(carvedWallMat, 12, 3.5, 1.2);
    archL.rotation.y = Math.PI / 2;
    archL.position.set(-15.5, 8.5, cz - 6);
    scene.add(archL);

    const archR = createScallopedArchMesh(carvedWallMat, 12, 3.5, 1.2);
    archR.rotation.y = Math.PI / 2;
    archR.position.set(15.5, 8.5, cz - 6);
    scene.add(archR);
  }

  // Sculpted Royal Lotus Fountain in Courtyard Center (Z: -68) with Skulls
  const royalFountain = createSculptedLotusFountain(stoneMat, carvedWallMat);
  royalFountain.position.set(0, 0, -68);
  scene.add(royalFountain);

  // Skulls submerged and resting on the carved lotus fountain petals
  const fountainSkull1 = createSkullMesh(0.85);
  fountainSkull1.position.set(1.4, 0.7, -67.5);
  fountainSkull1.rotation.set(0.3, 0.8, -0.2);
  scene.add(fountainSkull1);

  const fountainSkull2 = createSkullMesh(0.9);
  fountainSkull2.position.set(-1.2, 0.65, -68.4);
  fountainSkull2.rotation.set(-0.2, -0.5, 0.4);
  scene.add(fountainSkull2);

  // ── 5. Monumental Royal Palace Facade (Z: -90) ──────────────────────────────
  const facadeGroup = new THREE.Group();
  facadeGroup.position.set(0, 0, -90);

  // Main Facade Mass
  const facadeMain = new THREE.Mesh(new THREE.BoxGeometry(46, 28, 4), carvedWallMat);
  facadeMain.position.set(0, 14, 0);
  facadeGroup.add(facadeMain);

  // Monumental Deep Portal (Iwan / Gateway Arch)
  const portalArch = createScallopedArchMesh(carvedWallMat, 9.5, 6.0, 4.5);
  portalArch.position.set(0, 7.5, 0.5);
  facadeGroup.add(portalArch);

  // Two Projecting Jharokha Balconies on Upper Facade
  const jharokhaL = createJharokhaBalcony(carvedWallMat, jaliMat, stoneMat);
  jharokhaL.position.set(-11, 16, 2.2);
  facadeGroup.add(jharokhaL);

  const jharokhaR = createJharokhaBalcony(carvedWallMat, jaliMat, stoneMat);
  jharokhaR.position.set(11, 16, 2.2);
  facadeGroup.add(jharokhaR);

  // Roofline Battlements (Kanguras) & Corner Chhatris
  for (let kx = -21; kx <= 21; kx += 3.5) {
    const kangura = new THREE.Mesh(new THREE.BoxGeometry(1.8, 1.6, 0.6), stoneMat);
    kangura.position.set(kx, 28.8, 1.8);
    facadeGroup.add(kangura);
  }

  const chhatriL = createRooflineChhatri(carvedWallMat, stoneMat);
  chhatriL.position.set(-20, 28, 0);
  facadeGroup.add(chhatriL);

  const chhatriR = createRooflineChhatri(carvedWallMat, stoneMat);
  chhatriR.position.set(20, 28, 0);
  facadeGroup.add(chhatriR);

  scene.add(facadeGroup);

  // Carved Teak Double Doors (Pivot at X: -3.2 and +3.2, Z: -89.5)
  const palaceDoorLeft = new THREE.Group();
  palaceDoorLeft.position.set(-3.2, 0, -89.5);
  const pDoorLMesh = createCarvedTeakDoor(teakDoorMat, brassStudMat, ironMat, 3.2, 8.4);
  pDoorLMesh.position.set(1.6, 0, 0);
  palaceDoorLeft.add(pDoorLMesh);
  scene.add(palaceDoorLeft);

  const palaceDoorRight = new THREE.Group();
  palaceDoorRight.position.set(3.2, 0, -89.5);
  const pDoorRMesh = createCarvedTeakDoor(teakDoorMat, brassStudMat, ironMat, 3.2, 8.4);
  pDoorRMesh.position.set(-1.6, 0, 0);
  palaceDoorRight.add(pDoorRMesh);
  scene.add(palaceDoorRight);

  // ── 6. The Grand Decaying Foyer (Z: -95 to -145) ─────────────────────────────
  // Foyer Flagstone Floor & Coffered Ceiling
  const foyerFloor = new THREE.Mesh(new THREE.PlaneGeometry(28, 55), stoneMat);
  foyerFloor.rotation.x = -Math.PI / 2;
  foyerFloor.position.set(0, 0.05, -120);
  scene.add(foyerFloor);

  const foyerCeiling = new THREE.Mesh(new THREE.PlaneGeometry(28, 55), carvedWallMat);
  foyerCeiling.rotation.x = Math.PI / 2;
  foyerCeiling.position.set(0, 14, -120);
  scene.add(foyerCeiling);

  // Four Central Carved Pillars supporting the Foyer Gallery
  const fp1 = createCarvedRajputPillar(carvedWallMat, -6.5, 0, -112, 14, 1.3);
  scene.add(fp1);
  const fp2 = createCarvedRajputPillar(carvedWallMat, 6.5, 0, -112, 14, 1.3);
  scene.add(fp2);
  const fp3 = createCarvedRajputPillar(carvedWallMat, -6.5, 0, -132, 14, 1.3);
  scene.add(fp3);
  const fp4 = createCarvedRajputPillar(carvedWallMat, 6.5, 0, -132, 14, 1.3);
  scene.add(fp4);

  // Grand Iron Chandelier (Z: -125, Y: 8.5)
  const chandelier = new THREE.Group();
  chandelier.position.set(0, 8.5, -125);

  const chRing = new THREE.Mesh(new THREE.TorusGeometry(2.4, 0.09, 8, 24), ironMat);
  chRing.rotation.x = Math.PI / 2;
  chandelier.add(chRing);

  // Chandelier Candles & Warm Chiaroscuro Light
  const chLight = new THREE.PointLight(0xff7722, 2.8, 22, 1.8);
  chLight.position.set(0, -0.2, 0);
  chandelier.add(chLight);
  scene.add(chandelier);

  // ── 7. Cursed Gallery of Portraits (Z: -145 to -215) ─────────────────────────
  // Narrower, oppressive masonry corridor
  const corrFloor = new THREE.Mesh(new THREE.PlaneGeometry(8, 70), stoneMat);
  corrFloor.rotation.x = -Math.PI / 2;
  corrFloor.position.set(0, 0.06, -180);
  scene.add(corrFloor);

  const corrWallL = new THREE.Mesh(new THREE.BoxGeometry(1.2, 6.5, 70), carvedWallMat);
  corrWallL.position.set(-3.8, 3.25, -180);
  scene.add(corrWallL);

  const corrWallR = new THREE.Mesh(new THREE.BoxGeometry(1.2, 6.5, 70), carvedWallMat);
  corrWallR.position.set(3.8, 3.25, -180);
  scene.add(corrWallR);

  // Repeated Decorative Arches along Corridor Vault
  for (let az = -150; az > -210; az -= 10) {
    const archRib = createScallopedArchMesh(carvedWallMat, 7.2, 2.2, 0.6);
    archRib.position.set(0, 4.8, az);
    scene.add(archRib);
  }

  // Cursed Ancestor / Chudail Portraits (Matching Reference #10 with noose & decayed face)
  const chudailTex = textureLoader.load("/palace/witch-portrait.jpg");
  const chudailPicMat = new THREE.MeshStandardMaterial({ map: chudailTex, roughness: 0.75 });

  // Main Cursed Chudail Frame on Left Wall (Z: -182)
  const frameGroup = new THREE.Group();
  frameGroup.position.set(-3.1, 2.8, -182);
  frameGroup.rotation.y = Math.PI / 2;

  const goldFrame = new THREE.Mesh(new THREE.BoxGeometry(2.6, 3.6, 0.18), brassStudMat);
  const canvasPic = new THREE.Mesh(new THREE.PlaneGeometry(2.2, 3.2), chudailPicMat);
  canvasPic.position.z = 0.11;
  frameGroup.add(goldFrame);
  frameGroup.add(canvasPic);
  scene.add(frameGroup);

  // Opposite Wall Cursed Ancestor Frame (Z: -176)
  const frameGroup2 = new THREE.Group();
  frameGroup2.position.set(3.1, 2.8, -176);
  frameGroup2.rotation.y = -Math.PI / 2;
  const goldFrame2 = new THREE.Mesh(new THREE.BoxGeometry(2.6, 3.6, 0.18), brassStudMat);
  const canvasPic2 = new THREE.Mesh(new THREE.PlaneGeometry(2.2, 3.2), chudailPicMat);
  canvasPic2.position.z = 0.11;
  frameGroup2.add(goldFrame2);
  frameGroup2.add(canvasPic2);
  scene.add(frameGroup2);

  // Amber wall sconces with skulls along corridor
  for (let sz = -155; sz > -210; sz -= 14) {
    const sconceLight = new THREE.PointLight(0xff5511, 1.8, 11, 2);
    sconceLight.position.set(2.8, 3.0, sz);
    scene.add(sconceLight);

    const sconceSkull = createSkullMesh(0.75);
    sconceSkull.position.set(3.1, 2.7, sz);
    sconceSkull.rotation.y = -Math.PI / 2;
    scene.add(sconceSkull);
  }

  // ── 8. The Communication Chamber (Z: -215 to -265) ────────────────────────────
  const commRoomFloor = new THREE.Mesh(new THREE.PlaneGeometry(18, 50), stoneMat);
  commRoomFloor.rotation.x = -Math.PI / 2;
  commRoomFloor.position.set(0, 0.07, -240);
  scene.add(commRoomFloor);

  // Antique Carved Wooden Wardrobe with Demonic Crouching Witch on Top (Matching Reference #9)
  const wardrobeGroup = new THREE.Group();
  wardrobeGroup.position.set(-2.8, 0, -238);
  wardrobeGroup.rotation.y = 0.4;

  const wardrobeBody = new THREE.Mesh(new THREE.BoxGeometry(2.8, 4.8, 1.4), teakDoorMat);
  wardrobeBody.position.y = 2.4;
  wardrobeGroup.add(wardrobeBody);

  const wardrobeCrown = new THREE.Mesh(new THREE.BoxGeometry(3.1, 0.4, 1.6), teakDoorMat);
  wardrobeCrown.position.y = 4.9;
  wardrobeGroup.add(wardrobeCrown);

  // Terrifying Crouching Witch Apparition on top of the wardrobe (Reference #9)
  const witchWardrobeTex = textureLoader.load("/palace/witch-wardrobe.jpg");
  const witchWardrobeMesh = new THREE.Mesh(
    new THREE.PlaneGeometry(2.6, 2.0),
    new THREE.MeshStandardMaterial({ map: witchWardrobeTex, roughness: 0.65, side: THREE.DoubleSide })
  );
  witchWardrobeMesh.position.set(0, 6.0, 0.2);
  wardrobeGroup.add(witchWardrobeMesh);
  scene.add(wardrobeGroup);

  // Vintage Glowing CRT Television Cabinet (X: -2.6, Z: -244)
  const tvGroup = new THREE.Group();
  tvGroup.position.set(-1.8, 1.3, -244);
  tvGroup.rotation.y = 0.55;

  const tvBody = new THREE.Mesh(new THREE.BoxGeometry(1.8, 1.5, 1.2), teakDoorMat);
  const tvScreen = new THREE.Mesh(
    new THREE.PlaneGeometry(1.3, 1.0),
    new THREE.MeshBasicMaterial({ color: 0x88ffcc })
  );
  tvScreen.position.set(0, 0, 0.61);
  tvGroup.add(tvBody);
  tvGroup.add(tvScreen);

  const tvLight = new THREE.PointLight(0x77eecc, 2.2, 9, 2);
  tvLight.position.set(0, 0, 0.9);
  tvGroup.add(tvLight);
  scene.add(tvGroup);

  // ── 9. The Possession Nursery (Z: -265 to -315) ───────────────────────────────
  const nurseryFloor = new THREE.Mesh(new THREE.PlaneGeometry(18, 50), teakDoorMat);
  nurseryFloor.rotation.x = -Math.PI / 2;
  nurseryFloor.position.set(0, 0.08, -290);
  scene.add(nurseryFloor);

  // Rocking Chair (X: +2.4, Z: -290)
  const rockingChair = new THREE.Group();
  rockingChair.position.set(2.4, 0.9, -290);
  rockingChair.rotation.y = -0.65;

  const chairSeat = new THREE.Mesh(new THREE.BoxGeometry(1.2, 0.12, 1.2), teakDoorMat);
  const chairBack = new THREE.Mesh(new THREE.BoxGeometry(1.2, 1.5, 0.1), teakDoorMat);
  chairBack.position.set(0, 0.75, -0.55);
  rockingChair.add(chairSeat);
  rockingChair.add(chairBack);
  scene.add(rockingChair);

  // Possessed Bleeding Porcelain Doll in Armchair (Matching Reference #8)
  const dollTex = textureLoader.load("/palace/possessed-doll.jpg");
  const dollMesh = new THREE.Mesh(
    new THREE.PlaneGeometry(1.4, 1.9),
    new THREE.MeshStandardMaterial({ map: dollTex, roughness: 0.6 })
  );
  dollMesh.position.set(2.4, 1.9, -289.8);
  dollMesh.rotation.y = -0.65;
  scene.add(dollMesh);

  // Cracked child skulls around the nursery floor
  const dollSkull = createSkullMesh(0.7);
  dollSkull.position.set(1.4, 0.25, -288.5);
  dollSkull.rotation.set(0.2, -0.6, 0.3);
  scene.add(dollSkull);

  // ── 10. The Occult Crypt & Altar (Z: -315 to -365) ────────────────────────────
  const cryptFloor = new THREE.Mesh(new THREE.PlaneGeometry(16, 50), stoneMat);
  cryptFloor.rotation.x = -Math.PI / 2;
  cryptFloor.position.set(0, 0.09, -340);
  scene.add(cryptFloor);

  // Stone Altar with Demonic Horned Skull
  const altar = new THREE.Mesh(new THREE.BoxGeometry(4.2, 1.3, 2.2), carvedWallMat);
  altar.position.set(0, 0.65, -342);
  scene.add(altar);

  // Horned Demon Skull perched atop Altar
  const altarHornedSkull = createHornedSkullMesh(1.4);
  altarHornedSkull.position.set(0, 1.8, -341.8);
  scene.add(altarHornedSkull);

  // Pile of skulls at base of the sacrificial altar
  for (let sk = -3; sk <= 3; sk++) {
    const pileSkull = createSkullMesh(0.85 + Math.random() * 0.2);
    pileSkull.position.set(sk * 0.7, 0.35, -340.5 + (Math.random() - 0.5) * 0.4);
    pileSkull.rotation.set((Math.random() - 0.5) * 0.6, Math.random() * Math.PI, 0);
    scene.add(pileSkull);
  }

  const altarLight = new THREE.PointLight(0xff1833, 3.6, 18, 1.4);
  altarLight.position.set(0, 2.4, -342);
  scene.add(altarLight);

  // ── 11. The Monumental Throne Hall (Z: -365 to -430) ──────────────────────────
  const throneFloor = new THREE.Mesh(new THREE.PlaneGeometry(42, 80), stoneMat);
  throneFloor.rotation.x = -Math.PI / 2;
  throneFloor.position.set(0, 0.1, -400);
  scene.add(throneFloor);

  const throneCeiling = new THREE.Mesh(new THREE.PlaneGeometry(42, 80), carvedWallMat);
  throneCeiling.rotation.x = Math.PI / 2;
  throneCeiling.position.set(0, 18, -400);
  scene.add(throneCeiling);

  // Colossal Columns along the central Aisle
  for (let tz = -375; tz > -420; tz -= 14) {
    scene.add(createCarvedRajputPillar(carvedWallMat, -9.5, 0, tz, 18, 1.6));
    scene.add(createCarvedRajputPillar(carvedWallMat, 9.5, 0, tz, 18, 1.6));
  }

  // The Grand Throne of Shadows (Z: -422) with Skull Ornaments
  const throneGroup = new THREE.Group();
  throneGroup.position.set(0, 0, -422);

  const tBase = new THREE.Mesh(new THREE.BoxGeometry(4.8, 0.9, 3.8), carvedWallMat);
  tBase.position.y = 0.45;
  const tSeat = new THREE.Mesh(new THREE.BoxGeometry(2.8, 1.3, 2.0), teakDoorMat);
  tSeat.position.set(0, 1.5, 0);
  const tBack = new THREE.Mesh(new THREE.BoxGeometry(3.0, 6.2, 0.4), teakDoorMat);
  tBack.position.set(0, 4.4, -0.9);

  throneGroup.add(tBase);
  throneGroup.add(tSeat);
  throneGroup.add(tBack);

  // Horned skulls flanking the throne arms
  const tSkullL = createHornedSkullMesh(1.1);
  tSkullL.position.set(-1.6, 2.4, 0.6);
  tSkullL.rotation.y = 0.6;
  throneGroup.add(tSkullL);

  const tSkullR = createHornedSkullMesh(1.1);
  tSkullR.position.set(1.6, 2.4, 0.6);
  tSkullR.rotation.y = -0.6;
  throneGroup.add(tSkullR);

  scene.add(throneGroup);

  const throneRedGlow = new THREE.PointLight(0xff1128, 4.2, 25, 1.5);
  throneRedGlow.position.set(0, 4.5, -420);
  scene.add(throneRedGlow);

  // ── 12. Ground-Hugging Volumetric Fog Planes (NO STARFIELD PARTICLES) ───────────
  // Generates smooth, low, rolling mist that clings to the flagstones and courtyard
  const fogCanvas = document.createElement("canvas");
  fogCanvas.width = fogCanvas.height = 256;
  const fCtx = fogCanvas.getContext("2d")!;
  const radGrad = fCtx.createRadialGradient(128, 128, 10, 128, 128, 128);
  radGrad.addColorStop(0, "rgba(160, 190, 220, 0.28)");
  radGrad.addColorStop(0.45, "rgba(120, 150, 190, 0.14)");
  radGrad.addColorStop(0.85, "rgba(60, 80, 120, 0.04)");
  radGrad.addColorStop(1, "rgba(0, 0, 0, 0)");
  fCtx.fillStyle = radGrad;
  fCtx.fillRect(0, 0, 256, 256);

  const fogTexture = new THREE.CanvasTexture(fogCanvas);
  const fogMaterial = new THREE.MeshBasicMaterial({
    map: fogTexture,
    transparent: true,
    opacity: 0.38,
    depthWrite: false,
    blending: THREE.NormalBlending,
    side: THREE.DoubleSide,
  });

  const fogPlanes: THREE.Mesh[] = [];
  const fogGeo = new THREE.PlaneGeometry(36, 36);

  for (let fz = 10; fz > -420; fz -= 28) {
    const fMesh = new THREE.Mesh(fogGeo, fogMaterial);
    fMesh.rotation.x = -Math.PI / 2;
    fMesh.position.set((Math.random() - 0.5) * 8, 0.35 + Math.random() * 0.25, fz);
    fMesh.rotation.z = Math.random() * Math.PI * 2;
    scene.add(fMesh);
    fogPlanes.push(fMesh);
  }

  return {
    outerGateLeft,
    outerGateRight,
    palaceDoorLeft,
    palaceDoorRight,
    chandelier,
    rockingChair,
    fogPlanes,
  };
}

// ── ARCHITECTURAL BUILDER HELPERS ──────────────────────────────────────────

/** Multi-foil Scalloped Rajput Arch */
function createScallopedArchMesh(
  mat: THREE.Material,
  width: number,
  height: number,
  depth: number
): THREE.Mesh {
  const shape = new THREE.Shape();
  const hw = width / 2;

  shape.moveTo(-hw, 0);
  shape.lineTo(-hw, height * 0.4);

  // 5-cusp scalloped arch profile
  const cusps = 5;
  const radius = hw;
  for (let i = 0; i <= cusps; i++) {
    const angle = Math.PI - (i / cusps) * Math.PI;
    const cuspWobble = Math.sin(i * Math.PI) * (height * 0.12);
    const x = Math.cos(angle) * radius;
    const y = height * 0.4 + Math.sin(angle) * (height * 0.6) + cuspWobble;
    shape.lineTo(x, y);
  }

  shape.lineTo(hw, 0);
  shape.lineTo(hw + 0.6, 0);
  shape.lineTo(hw + 0.6, height + 0.8);
  shape.lineTo(-hw - 0.6, height + 0.8);
  shape.lineTo(-hw - 0.6, 0);
  shape.closePath();

  const extrudeSettings = { depth, bevelEnabled: true, bevelSegments: 2, steps: 1, bevelSize: 0.1, bevelThickness: 0.1 };
  const geo = new THREE.ExtrudeGeometry(shape, extrudeSettings);
  geo.center();
  return new THREE.Mesh(geo, mat);
}

/** Carved Rajput Haveli Column with Tiered Base & Corbel Capital */
function createCarvedRajputPillar(
  mat: THREE.Material,
  x: number,
  y: number,
  z: number,
  height: number,
  width: number
): THREE.Group {
  const group = new THREE.Group();
  group.position.set(x, y, z);

  // 1. Tiered Stepped Plinth Base
  const base1 = new THREE.Mesh(new THREE.BoxGeometry(width * 1.4, 0.4, width * 1.4), mat);
  base1.position.y = 0.2;
  group.add(base1);

  const base2 = new THREE.Mesh(new THREE.BoxGeometry(width * 1.2, 0.4, width * 1.2), mat);
  base2.position.y = 0.6;
  group.add(base2);

  // 2. Multi-faceted Shaft
  const shaft = new THREE.Mesh(
    new THREE.CylinderGeometry(width * 0.45, width * 0.55, height - 1.8, 8),
    mat
  );
  shaft.position.y = (height - 1.8) / 2 + 0.8;
  group.add(shaft);

  // 3. Four-way Bracket Corbel Capital (Madal)
  const capital = new THREE.Mesh(new THREE.BoxGeometry(width * 1.5, 0.5, width * 1.5), mat);
  capital.position.y = height - 0.5;
  group.add(capital);

  return group;
}

/** Projecting Jharokha Oriel Balcony with Geometric Jali Screens */
function createJharokhaBalcony(
  wallMat: THREE.Material,
  screenMat: THREE.Material,
  roofMat: THREE.Material
): THREE.Group {
  const group = new THREE.Group();

  // Tiered corbel brackets supporting the overhang
  const bracket = new THREE.Mesh(new THREE.ConeGeometry(2.4, 2.2, 4), wallMat);
  bracket.rotation.y = Math.PI / 4;
  bracket.rotation.x = Math.PI;
  bracket.position.y = -1.1;
  group.add(bracket);

  // Hexagonal Balcony Floor Plinth
  const floor = new THREE.Mesh(new THREE.CylinderGeometry(2.2, 2.0, 0.4, 6), wallMat);
  floor.position.y = 0.2;
  group.add(floor);

  // Pierced Stone Jali Panels
  const screen = new THREE.Mesh(new THREE.CylinderGeometry(2.0, 2.0, 3.2, 6, 1, true), screenMat);
  screen.position.y = 2.0;
  group.add(screen);

  // Bangaldar Fluted Eaves / Dome Roof
  const roof = new THREE.Mesh(new THREE.ConeGeometry(2.4, 1.8, 6), roofMat);
  roof.position.y = 4.5;
  group.add(roof);

  return group;
}

/** Roofline Chhatri Pavilion (Elevated domed kiosk) */
function createRooflineChhatri(pillarMat: THREE.Material, domeMat: THREE.Material): THREE.Group {
  const group = new THREE.Group();

  // 4 slender corner columns
  const span = 2.4;
  for (let px of [-span / 2, span / 2]) {
    for (let pz of [-span / 2, span / 2]) {
      const col = new THREE.Mesh(new THREE.CylinderGeometry(0.18, 0.22, 4.2, 6), pillarMat);
      col.position.set(px, 2.1, pz);
      group.add(col);
    }
  }

  // Chhatri Fluted Dome (Hemispherical cupola)
  const dome = new THREE.Mesh(new THREE.SphereGeometry(1.8, 12, 12, 0, Math.PI * 2, 0, Math.PI / 2), domeMat);
  dome.position.y = 4.2;
  group.add(dome);

  // Finial (Kalas)
  const kalas = new THREE.Mesh(new THREE.ConeGeometry(0.2, 1.1, 6), domeMat);
  kalas.position.y = 6.4;
  group.add(kalas);

  return group;
}

/** Sculpted 8-Lobed Lotus Fountain with Stagnant Mirror Basin */
function createSculptedLotusFountain(stoneMat: THREE.Material, wallMat: THREE.Material): THREE.Group {
  const group = new THREE.Group();

  // Tiered stepped polygonal basin rim
  const basinRim = new THREE.Mesh(new THREE.CylinderGeometry(5.2, 5.6, 0.8, 12), wallMat);
  basinRim.position.y = 0.4;
  group.add(basinRim);

  // Stagnant dark water surface
  const water = new THREE.Mesh(
    new THREE.CircleGeometry(4.8, 24),
    new THREE.MeshStandardMaterial({
      color: 0x050c14,
      roughness: 0.12,
      metalness: 0.88,
    })
  );
  water.rotation.x = -Math.PI / 2;
  water.position.y = 0.65;
  group.add(water);

  // Central Lotus Bud Pedestal
  const centralStem = new THREE.Mesh(new THREE.CylinderGeometry(0.9, 1.4, 2.4, 8), stoneMat);
  centralStem.position.y = 1.4;
  group.add(centralStem);

  // Sculpted Lotus Petals (8 radiating lobes)
  for (let i = 0; i < 8; i++) {
    const angle = (i / 8) * Math.PI * 2;
    const petal = new THREE.Mesh(new THREE.SphereGeometry(0.8, 8, 8), stoneMat);
    petal.scale.set(0.6, 0.3, 1.2);
    petal.position.set(Math.cos(angle) * 1.5, 2.2, Math.sin(angle) * 1.5);
    petal.rotation.y = angle;
    petal.rotation.x = 0.35;
    group.add(petal);
  }

  return group;
}

/** Carved Teak Door with Brass Lotus Studs & Iron Straps */
function createCarvedTeakDoor(
  woodMat: THREE.Material,
  studMat: THREE.Material,
  ironMat: THREE.Material,
  width: number,
  height: number
): THREE.Group {
  const door = new THREE.Group();

  // Main door leaf slab
  const leaf = new THREE.Mesh(new THREE.BoxGeometry(width, height, 0.2), woodMat);
  leaf.position.set(0, height / 2, 0);
  door.add(leaf);

  // Heavy forged iron reinforcing straps
  for (let yFrac of [0.18, 0.5, 0.82]) {
    const strap = new THREE.Mesh(new THREE.BoxGeometry(width * 0.96, 0.22, 0.24), ironMat);
    strap.position.set(0, height * yFrac, 0);
    door.add(strap);
  }

  // Grid of brass lotus studs
  const cols = 4;
  const rows = 8;
  for (let c = 0; c < cols; c++) {
    for (let r = 0; r < rows; r++) {
      const sx = -width / 2 + (width / (cols + 1)) * (c + 1);
      const sy = 0.6 + (height - 1.2) * (r / (rows - 1));
      const stud = new THREE.Mesh(new THREE.ConeGeometry(0.065, 0.08, 6), studMat);
      stud.rotation.x = Math.PI / 2;
      stud.position.set(sx, sy, 0.12);
      door.add(stud);
    }
  }

  return door;
}

/** Ornamental Wrought-Iron Gate Leaf with Spearheads */
function buildOrnamentalIronGate(mat: THREE.Material, width: number, height: number): THREE.Group {
  const group = new THREE.Group();
  const barCount = 7;
  const spacing = width / barCount;

  // Horizontal Rails
  for (let yFrac of [0.08, 0.5, 0.9]) {
    const rail = new THREE.Mesh(new THREE.BoxGeometry(width, 0.12, 0.08), mat);
    rail.position.set(0, height * yFrac, 0);
    group.add(rail);
  }

  // Vertical Pickets with Spearheads
  for (let i = 0; i < barCount; i++) {
    const bx = -width / 2 + spacing * (i + 0.5);
    const bar = new THREE.Mesh(new THREE.CylinderGeometry(0.045, 0.045, height, 6), mat);
    bar.position.set(bx, height / 2, 0);
    group.add(bar);

    const spear = new THREE.Mesh(new THREE.ConeGeometry(0.1, 0.45, 4), mat);
    spear.position.set(bx, height + 0.22, 0);
    group.add(spear);
  }

  return group;
}

/** Recessed Wall Niche with Amber Oil Lamp */
function createCarvedNicheLantern(x: number, y: number, z: number): THREE.Group {
  const group = new THREE.Group();
  group.position.set(x, y, z);

  const light = new THREE.PointLight(0xff9922, 2.2, 16, 2);
  light.position.set(0, 0, 0);
  group.add(light);

  const flame = new THREE.Mesh(
    new THREE.SphereGeometry(0.12, 8, 8),
    new THREE.MeshBasicMaterial({ color: 0xffcc44 })
  );
  group.add(flame);

  return group;
}

/** Twisted Dead Tree Silhouette */
function createDeadTree(x: number, z: number): THREE.Group {
  const group = new THREE.Group();
  group.position.set(x, 0, z);

  const mat = new THREE.MeshStandardMaterial({ color: 0x0c0907, roughness: 0.95 });
  const trunk = new THREE.Mesh(new THREE.CylinderGeometry(0.35, 0.8, 10, 7), mat);
  trunk.position.y = 5;
  group.add(trunk);

  const b1 = new THREE.Mesh(new THREE.CylinderGeometry(0.14, 0.28, 5, 5), mat);
  b1.position.set(0.8, 8, 0);
  b1.rotation.z = -0.7;
  group.add(b1);

  const b2 = new THREE.Mesh(new THREE.CylinderGeometry(0.12, 0.22, 4.2, 5), mat);
  b2.position.set(-0.6, 7.2, 0.5);
  b2.rotation.z = 0.6;
  group.add(b2);

  return group;
}

/** Weathered Anatomical Bone Skull */
function createSkullMesh(scale: number = 1.0): THREE.Group {
  const skull = new THREE.Group();
  const boneMat = new THREE.MeshStandardMaterial({
    color: 0xd2cbb8,
    roughness: 0.94,
    metalness: 0.04,
  });
  const darkSocketMat = new THREE.MeshBasicMaterial({ color: 0x050403 });

  // 1. Cranium (Braincase)
  const cranium = new THREE.Mesh(new THREE.SphereGeometry(0.38 * scale, 12, 10), boneMat);
  cranium.scale.set(0.92, 1.0, 1.15);
  cranium.position.set(0, 0.15 * scale, 0);
  skull.add(cranium);

  // 2. Maxilla & Upper Jaw
  const jaw = new THREE.Mesh(new THREE.BoxGeometry(0.36 * scale, 0.28 * scale, 0.42 * scale), boneMat);
  jaw.position.set(0, -0.12 * scale, 0.16 * scale);
  skull.add(jaw);

  // 3. Eye Sockets (Deep hollow cavities)
  for (let eyeSide = -1; eyeSide <= 1; eyeSide += 2) {
    const socket = new THREE.Mesh(new THREE.SphereGeometry(0.11 * scale, 8, 8), darkSocketMat);
    socket.position.set(eyeSide * 0.13 * scale, 0.06 * scale, 0.38 * scale);
    socket.scale.set(1.0, 1.25, 0.4);
    skull.add(socket);
  }

  // 4. Nasal Cavity (Inverted piriform aperture)
  const nasal = new THREE.Mesh(new THREE.ConeGeometry(0.065 * scale, 0.14 * scale, 5), darkSocketMat);
  nasal.rotation.x = Math.PI;
  nasal.position.set(0, -0.06 * scale, 0.41 * scale);
  skull.add(nasal);

  // 5. Teeth row
  const teeth = new THREE.Mesh(new THREE.BoxGeometry(0.24 * scale, 0.08 * scale, 0.06 * scale), boneMat);
  teeth.position.set(0, -0.22 * scale, 0.36 * scale);
  skull.add(teeth);

  return skull;
}

/** Occult Horned Demon Skull */
function createHornedSkullMesh(scale: number = 1.0): THREE.Group {
  const group = createSkullMesh(scale);
  const hornMat = new THREE.MeshStandardMaterial({
    color: 0x221a14,
    roughness: 0.88,
    metalness: 0.1,
  });

  for (let side = -1; side <= 1; side += 2) {
    const horn = new THREE.Mesh(
      new THREE.TorusGeometry(0.36 * scale, 0.08 * scale, 8, 16, Math.PI * 0.85),
      hornMat
    );
    horn.position.set(side * 0.32 * scale, 0.32 * scale, 0);
    horn.rotation.set(0.4, side * 0.3, side * 1.8);
    group.add(horn);
  }

  return group;
}
