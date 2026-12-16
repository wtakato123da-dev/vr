import * as THREE from 'three';

// Simple procedural hand props, in VRM 1.0 normalized hand space
// (right hand T-pose: fingers -X, palm -Y, thumb +Z).
export function makeProp(type, side) {
  const g = new THREE.Group();
  const metal = new THREE.MeshStandardMaterial({ color: 0x2a2d33, metalness: 0.7, roughness: 0.35 });
  const box = (w, h, d, x, y, z, mat) => {
    const m = new THREE.Mesh(new THREE.BoxGeometry(w, h, d), mat);
    m.position.set(x, y, z);
    g.add(m);
    return m;
  };
  if (type === 'gun') {
    // hand local (right hand, T-pose): fingers -X, palm -Y, thumb +Z
    box(0.17, 0.032, 0.026, -0.12, 0.015, 0, metal); // barrel / slide
    box(0.035, 0.09, 0.024, -0.075, -0.035, 0, metal); // grip
    const flash = new THREE.Mesh(
      new THREE.SphereGeometry(0.035, 10, 8),
      new THREE.MeshBasicMaterial({ color: 0xffd34d, transparent: true, opacity: 0.9 })
    );
    flash.position.set(-0.23, 0.015, 0);
    flash.scale.set(1.8, 1, 1);
    flash.visible = false;
    flash.name = 'flash';
    g.add(flash);
  } else if (type === 'rifle' || type === 'shotgun') {
    const sg = type === 'shotgun';
    const wood = new THREE.MeshStandardMaterial({ color: 0x6b4423, roughness: 0.7 });
    box(sg ? 0.5 : 0.46, sg ? 0.045 : 0.04, sg ? 0.045 : 0.035, sg ? -0.24 : -0.2, 0.03, 0, metal); // barrel
    box(0.2, 0.075, 0.05, -0.04, 0.0, 0, metal); // receiver
    box(0.035, 0.09, 0.03, -0.02, -0.06, 0, metal); // grip
    if (!sg) box(0.045, 0.11, 0.03, -0.12, -0.07, 0, metal); // magazine
    else box(0.16, 0.05, 0.05, -0.3, -0.02, 0, wood); // pump
    box(0.2, 0.06, 0.04, 0.14, -0.02, 0, sg ? wood : metal); // stock
    const flash = new THREE.Mesh(
      new THREE.SphereGeometry(sg ? 0.06 : 0.045, 10, 8),
      new THREE.MeshBasicMaterial({ color: 0xffd34d, transparent: true, opacity: 0.9 })
    );
    flash.position.set(sg ? -0.52 : -0.46, 0.03, 0);
    flash.scale.set(1.8, 1, 1);
    flash.visible = false;
    flash.name = 'flash';
    g.add(flash);
  } else if (type === 'launcher') {
    const olive = new THREE.MeshStandardMaterial({ color: 0x55603a, metalness: 0.3, roughness: 0.6 });
    const tube = new THREE.Mesh(new THREE.CylinderGeometry(0.055, 0.055, 0.62, 12), olive);
    tube.rotation.z = Math.PI / 2;
    tube.position.set(-0.12, 0.07, 0);
    g.add(tube);
    box(0.035, 0.09, 0.03, -0.02, -0.03, 0, metal); // grip
    box(0.08, 0.05, 0.03, -0.1, 0.15, 0, metal); // sight
    const flash = new THREE.Mesh(
      new THREE.SphereGeometry(0.07, 10, 8),
      new THREE.MeshBasicMaterial({ color: 0xffd34d, transparent: true, opacity: 0.9 })
    );
    flash.position.set(-0.45, 0.07, 0);
    flash.scale.set(1.8, 1, 1);
    flash.visible = false;
    flash.name = 'flash';
    g.add(flash);
  } else if (type === 'pipe') {
    const steel = new THREE.MeshStandardMaterial({ color: 0x9aa3ad, metalness: 0.85, roughness: 0.3 });
    const pipe = new THREE.Mesh(new THREE.CylinderGeometry(0.025, 0.025, 0.9, 10), steel);
    pipe.rotation.x = Math.PI / 2;
    pipe.position.set(-0.075, -0.01, 0.3);
    g.add(pipe);
    const tape = new THREE.Mesh(new THREE.CylinderGeometry(0.03, 0.03, 0.18, 10), new THREE.MeshStandardMaterial({ color: 0x222222 }));
    tape.rotation.x = Math.PI / 2;
    tape.position.set(-0.075, -0.01, 0);
    g.add(tape);
  } else if (type === 'sword') {
    const blade = new THREE.MeshStandardMaterial({ color: 0xdfe6ee, metalness: 0.9, roughness: 0.15 });
    const gold = new THREE.MeshStandardMaterial({ color: 0xc9a227, metalness: 0.8, roughness: 0.3 });
    const grip = new THREE.MeshStandardMaterial({ color: 0x3a2418, roughness: 0.8 });
    box(0.026, 0.026, 0.2, -0.075, -0.01, 0.0, grip); // handle through the fist
    box(0.03, 0.15, 0.025, -0.075, -0.01, 0.11, gold); // guard
    box(0.01, 0.045, 0.85, -0.075, -0.01, 0.545, blade); // blade along +Z (thumb side)
  } else if (type === 'mic') {
    // karaoke microphone: handle through the fist, head on the thumb side
    const body = new THREE.MeshStandardMaterial({ color: 0x1c1c22, metalness: 0.6, roughness: 0.35 });
    const mesh = new THREE.MeshStandardMaterial({ color: 0xc8c8d0, metalness: 0.9, roughness: 0.35 });
    const h = new THREE.Mesh(new THREE.CylinderGeometry(0.017, 0.013, 0.2, 12), body);
    h.rotation.x = Math.PI / 2;
    h.position.set(-0.075, -0.01, 0.02);
    g.add(h);
    const head = new THREE.Mesh(new THREE.SphereGeometry(0.032, 14, 10), mesh);
    head.position.set(-0.075, -0.01, 0.135);
    g.add(head);
    const ring = new THREE.Mesh(new THREE.CylinderGeometry(0.024, 0.02, 0.02, 12), new THREE.MeshStandardMaterial({ color: 0xff4fa3, emissive: 0xff4fa3, emissiveIntensity: 0.6 }));
    ring.rotation.x = Math.PI / 2;
    ring.position.set(-0.075, -0.01, 0.108);
    g.add(ring);
  } else if (type === 'popcorn') {
    // a striped popcorn bucket (attached to the hips, resting on the lap)
    const stripes = document.createElement('canvas');
    stripes.width = 64;
    stripes.height = 8;
    const c = stripes.getContext('2d');
    for (let i = 0; i < 8; i++) {
      c.fillStyle = i % 2 ? '#ffffff' : '#e8323c';
      c.fillRect(i * 8, 0, 8, 8);
    }
    const tex = new THREE.CanvasTexture(stripes);
    tex.colorSpace = THREE.SRGBColorSpace;
    const cup = new THREE.Mesh(new THREE.CylinderGeometry(0.085, 0.06, 0.17, 20, 1, true), new THREE.MeshStandardMaterial({ map: tex, roughness: 0.8, side: THREE.DoubleSide }));
    g.add(cup);
    const bottom = new THREE.Mesh(new THREE.CircleGeometry(0.06, 20), new THREE.MeshStandardMaterial({ color: 0xffffff }));
    bottom.rotation.x = -Math.PI / 2;
    bottom.position.y = -0.085;
    g.add(bottom);
    const corn = new THREE.MeshStandardMaterial({ color: 0xfff2c4, roughness: 0.9 });
    const butter = new THREE.MeshStandardMaterial({ color: 0xffd36a, roughness: 0.9 });
    for (let i = 0; i < 34; i++) {
      const a = Math.random() * Math.PI * 2;
      const r = Math.random() * 0.075;
      const k = new THREE.Mesh(new THREE.IcosahedronGeometry(0.014 + Math.random() * 0.008, 0), i % 4 ? corn : butter);
      k.position.set(Math.cos(a) * r, 0.08 + Math.random() * 0.03 - r * 0.25, Math.sin(a) * r);
      g.add(k);
    }
    g.position.set(0, 0.11, 0.2); // on the lap, in front of the hips
  } else if (type === 'kernel') {
    // one piece of popcorn pinched in the fingers
    const k = new THREE.Mesh(new THREE.IcosahedronGeometry(0.014, 0), new THREE.MeshStandardMaterial({ color: 0xfff2c4, roughness: 0.9 }));
    k.position.set(-0.09, 0.0, 0.025);
    g.add(k);
  }
  if (side === 'left') g.scale.x = -1;
  return g;
}
