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
  }
  if (side === 'left') g.scale.x = -1;
  return g;
}
