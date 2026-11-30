import * as THREE from '/vendor/three.js';

// Kawaii dino prototype. Returns the same parts as createDinoModel in dinos.js
// ({root, head, tail, feet, arms, prop, eyes}) so it can replace it later.
export function createKawaiiDino({skinColor = 0x7fd27a} = {}) {
  const mat = (color, rough = 0.62) => new THREE.MeshStandardMaterial({color, roughness: rough, metalness: 0});
  const skin = mat(skinColor, 0.55);
  const skinDark = mat(new THREE.Color(skinColor).multiplyScalar(0.82).getHex(), 0.6);
  const belly = mat(0xfff3d6, 0.7);
  const spikeMat = mat(new THREE.Color(skinColor).lerp(new THREE.Color(0x2f8f5b), 0.45).getHex(), 0.5);
  const blush = new THREE.MeshStandardMaterial({color: 0xff9aa8, roughness: 0.8, transparent: true, opacity: 0.85});
  const eyeMat = new THREE.MeshPhysicalMaterial({color: 0x1d1730, roughness: 0.08, clearcoat: 1, clearcoatRoughness: 0.05});
  const iris = new THREE.MeshPhysicalMaterial({color: 0x4b3a7a, roughness: 0.1, clearcoat: 1});
  const shine = new THREE.MeshBasicMaterial({color: 0xffffff});
  const mouthMat = mat(0x5a2e2e, 0.6);
  const tongue = mat(0xff8f9e, 0.6);

  const sphere = new THREE.SphereGeometry(1, 48, 36);
  const ball = (parent, m, x, y, z, sx, sy = sx, sz = sx) => {
    const mesh = new THREE.Mesh(sphere, m);
    mesh.position.set(x, y, z); mesh.scale.set(sx, sy, sz);
    mesh.castShadow = true; mesh.receiveShadow = true; parent.add(mesh); return mesh;
  };

  const root = new THREE.Group();
  const body = new THREE.Group(); body.position.y = 0.05; root.add(body);

  // Chubby pear-shaped body with a cream belly.
  ball(body, skin, 0, 0.62, 0, 0.62, 0.6, 0.55);
  ball(body, belly, 0, 0.58, 0.3, 0.45, 0.46, 0.3);

  // Big round head, about as wide as the whole body (chibi proportions).
  const head = new THREE.Group(); head.position.set(0, 1.55, 0.05); body.add(head);
  ball(head, skin, 0, 0, 0, 0.86, 0.78, 0.76);
  // Short rounded muzzle.
  ball(head, skin, 0, -0.26, 0.42, 0.52, 0.36, 0.44);

  const eyes = [];
  for (const side of [-1, 1]) {
    const eye = new THREE.Group();
    eye.position.set(side * 0.39, 0.05, 0.63); eye.rotation.y = side * 0.36; head.add(eye);
    ball(eye, eyeMat, 0, 0, 0, 0.215, 0.265, 0.1);
    ball(eye, iris, 0, -0.08, 0.045, 0.13, 0.12, 0.07);
    ball(eye, shine, -side * 0.065, 0.095, 0.09, 0.08, 0.09, 0.03);   // big sparkle
    ball(eye, shine, side * 0.07, -0.1, 0.09, 0.03, 0.035, 0.02);     // small sparkle
    eyes.push(eye);
    // Rosy cheeks.
    const cheek = ball(head, blush, side * 0.56, -0.25, 0.55, 0.14, 0.08, 0.04);
    cheek.rotation.y = side * 0.6; cheek.castShadow = false;
    // Tiny nostrils.
    ball(head, skinDark, side * 0.1, -0.15, 0.84, 0.025, 0.02, 0.015);
  }

  // Small open "w" smile with a peek of tongue.
  const smile = new THREE.Group(); smile.position.set(0, -0.33, 0.84); head.add(smile);
  for (const side of [-1, 1]) {
    const arc = new THREE.Mesh(new THREE.TorusGeometry(0.055, 0.012, 8, 20, Math.PI), mouthMat);
    arc.rotation.z = Math.PI; arc.position.x = side * 0.055; smile.add(arc);
  }
  ball(smile, tongue, 0, -0.045, -0.005, 0.04, 0.03, 0.02);

  // Soft spikes that grow out of the spine: small on the head, biggest on the back,
  // shrinking again down the tail. Each one is a flattened, round-tipped cone
  // pointing straight out from the surface it sits on.
  const spikeGeo = (() => {
    const pts = [[0, 0], [1, 0], [0.98, 0.22], [0.82, 0.5], [0.55, 0.76], [0.3, 0.92], [0.12, 0.99], [0, 1]]
      .map(([r, h]) => new THREE.Vector2(r, h));
    return new THREE.LatheGeometry(pts, 24);
  })();
  const up = new THREE.Vector3(0, 1, 0);
  const addSpike = (parent, point, normal, size) => {
    const m = new THREE.Mesh(spikeGeo, spikeMat);
    m.scale.set(size * 0.42, size, size * 0.62);
    m.quaternion.setFromUnitVectors(up, normal.clone().normalize());
    m.position.copy(point).addScaledVector(normal.clone().normalize(), -size * 0.22);
    m.castShadow = true; parent.add(m); return m;
  };
  // Along the head (ellipsoid radii 0.86, 0.78, 0.76).
  [[0.32, 0.17], [0.72, 0.21], [1.1, 0.2], [1.45, 0.17], [1.8, 0.14]].forEach(([t, size]) => {
    const p = new THREE.Vector3(0, 0.78 * Math.cos(t), -0.76 * Math.sin(t));
    const n = new THREE.Vector3(0, Math.cos(t) / 0.78, -Math.sin(t) / 0.76);
    addSpike(head, p, n, size);
  });
  // Down the back (body ellipsoid centred at y 0.62, radii 0.62, 0.6, 0.55).
  [[1.25, 0.15], [1.65, 0.13]].forEach(([t, size]) => {
    const p = new THREE.Vector3(0, 0.62 + 0.6 * Math.cos(t), -0.55 * Math.sin(t));
    const n = new THREE.Vector3(0, Math.cos(t) / 0.6, -Math.sin(t) / 0.55);
    addSpike(body, p, n, size);
  });

  // Tail: thick at the body, tapering to a soft point that flicks up at the end.
  const tail = new THREE.Group(); tail.position.set(0, 0.4, -0.38); body.add(tail);
  const curve = new THREE.CatmullRomCurve3([
    new THREE.Vector3(0, 0.02, 0), new THREE.Vector3(0.04, -0.1, -0.38),
    new THREE.Vector3(0.18, -0.12, -0.74), new THREE.Vector3(0.38, -0.02, -1.0),
    new THREE.Vector3(0.58, 0.3, -1.08),
  ]);
  const tubular = 48, radial = 22, r0 = 0.3;
  const radiusAt = u => r0 * Math.pow(1 - u, 0.85) + 0.012;
  const tg = new THREE.TubeGeometry(curve, tubular, r0, radial, false);
  const pos = tg.attributes.position;
  for (let i = 0; i <= tubular; i++) {
    const u = i / tubular, c = curve.getPointAt(u), k0 = radiusAt(u) / r0;
    for (let j = 0; j <= radial; j++) {
      const k = i * (radial + 1) + j;
      const v = new THREE.Vector3().fromBufferAttribute(pos, k).sub(c).multiplyScalar(k0).add(c);
      pos.setXYZ(k, v.x, v.y, v.z);
    }
  }
  tg.computeVertexNormals();
  const tailMesh = new THREE.Mesh(tg, skin); tailMesh.castShadow = true; tail.add(tailMesh);
  ball(tail, skin, 0, 0.02, 0, 0.3, 0.3, 0.3); // smooth join into the body
  // Spikes riding along the top of the tail, getting smaller toward the tip.
  [[0.14, 0.15], [0.34, 0.13], [0.54, 0.105], [0.72, 0.08], [0.86, 0.06]].forEach(([u, size]) => {
    const c = curve.getPointAt(u), tan = curve.getTangentAt(u);
    const side = new THREE.Vector3().crossVectors(tan, up).normalize();
    const n = new THREE.Vector3().crossVectors(side, tan).normalize();
    addSpike(tail, c.clone().addScaledVector(n, radiusAt(u)), n, size);
  });

  // Shared limb helpers (used by the feet) and the cream claw material.
  const clawMat = mat(0xf4ecd6, 0.45);
  const capsule = new THREE.CapsuleGeometry(1, 1, 8, 20);
  const limb = (parent, m, from, to, r0, r1 = r0) => {
    const dir = new THREE.Vector3().subVectors(to, from), len = dir.length();
    const g = new THREE.Group(); g.position.copy(from).addScaledVector(dir, 0.5);
    g.quaternion.setFromUnitVectors(up, dir.clone().normalize()); parent.add(g);
    const mesh = new THREE.Mesh(capsule, m); mesh.scale.set((r0 + r1) / 2, len / 2 / 1.5, (r0 + r1) / 2);
    mesh.castShadow = true; g.add(mesh); return g;
  };
  const claw = (parent, at, dir, size) => {
    const c = new THREE.Mesh(spikeGeo, clawMat);
    c.scale.set(size * 0.55, size * 1.25, size * 0.55);
    c.quaternion.setFromUnitVectors(up, dir.clone().normalize());
    c.position.copy(at); c.castShadow = true; parent.add(c); return c;
  };
  // Arms: one smooth tapered limb per side (thick at the shoulder, slim at the
  // wrist, with a soft elbow bend), ending in a small mitt hand with three
  // tiny claws peeking out. No separate joint balls.
  const taperedTube = (points, r0, r1, segs = 28, radial = 18) => {
    const curve = new THREE.CatmullRomCurve3(points);
    const g = new THREE.TubeGeometry(curve, segs, 1, radial, false);
    const p = g.attributes.position;
    for (let i = 0; i <= segs; i++) {
      const u = i / segs, c = curve.getPointAt(u);
      const r = r0 + (r1 - r0) * Math.pow(u, 0.9) + Math.sin(u * Math.PI) * 0.008;
      for (let j = 0; j <= radial; j++) {
        const k = i * (radial + 1) + j;
        const v = new THREE.Vector3().fromBufferAttribute(p, k).sub(c).multiplyScalar(r).add(c);
        p.setXYZ(k, v.x, v.y, v.z);
      }
    }
    g.computeVertexNormals();
    return {geo: g, curve};
  };
  const arms = [];
  for (const side of [-1, 1]) {
    const arm = new THREE.Group(); arm.position.set(side * 0.46, 0.98, 0.12); body.add(arm);
    const {geo, curve} = taperedTube([
      new THREE.Vector3(-side * 0.06, 0.03, -0.04),
      new THREE.Vector3(side * 0.05, -0.08, 0.04),
      new THREE.Vector3(side * 0.09, -0.19, 0.14),
      new THREE.Vector3(side * 0.07, -0.23, 0.27),
    ], 0.115, 0.06);
    const limbMesh = new THREE.Mesh(geo, skin); limbMesh.castShadow = true; arm.add(limbMesh);
    const end = curve.getPointAt(1), dir = curve.getTangentAt(1);
    // Rounded end caps so the tube has no open ends.
    ball(arm, skin, -side * 0.06, 0.03, -0.04, 0.115);
    const hand = ball(arm, skin, end.x, end.y, end.z + 0.02, 0.075, 0.065, 0.08);
    hand.quaternion.setFromUnitVectors(new THREE.Vector3(0, 0, 1), dir);
    for (let i = -1; i <= 1; i++) {
      const at = end.clone().add(new THREE.Vector3(i * 0.042, -0.025, 0.07));
      claw(arm, at, new THREE.Vector3(i * 0.25, -0.45, 1), 0.04);
    }
    arm.rotation.order = 'YXZ';
    arms.push(arm);
  }

  // Dino feet: chunky thigh, a flat foot, and three spread toes with
  // short rounded claws.
  const feet = [];
  for (const side of [-1, 1]) {
    // The hip pivot sits at y 0.46 (the height the app's walk cycle lifts from);
    // the leg itself hangs 0.16 lower inside it.
    const hip = new THREE.Group(); hip.position.set(side * 0.32, 0.46, 0.06); root.add(hip);
    const foot = new THREE.Group(); foot.position.y = -0.16; hip.add(foot);
    ball(foot, skin, 0, -0.03, -0.02, 0.25, 0.27, 0.27);            // thigh
    ball(foot, skin, 0, -0.2, 0.1, 0.21, 0.11, 0.26);               // flat foot
    for (let i = -1; i <= 1; i++) {
      const ang = i * 0.42 + side * 0.06;
      const dir = new THREE.Vector3(Math.sin(ang), 0, Math.cos(ang));
      const base = new THREE.Vector3(i * 0.09, -0.23, 0.22);
      const tip = base.clone().addScaledVector(dir, i === 0 ? 0.2 : 0.16);
      limb(foot, skin, base, tip, i === 0 ? 0.075 : 0.065, 0.05);
      claw(foot, tip.clone().addScaledVector(dir, -0.005).add(new THREE.Vector3(0, -0.012, 0)),
        dir.clone().add(new THREE.Vector3(0, -0.35, 0)), 0.06);
    }
    feet.push(hip);
  }

  const prop = new THREE.Group(); prop.position.set(0, 0.85, 0.55); body.add(prop);
  return {root, head, tail, feet, arms, prop, eyes};
}
