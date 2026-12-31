import * as THREE from 'three'

/** Arêtes lumineuses (additives) d'une géométrie. */
export function edgeLines(geometry: THREE.BufferGeometry, color: string, opacity = 0.85, mult = 1.7): THREE.LineSegments {
  const mat = new THREE.LineBasicMaterial({
    transparent: true,
    opacity,
    blending: THREE.AdditiveBlending,
    depthWrite: false,
  })
  mat.color.set(color).multiplyScalar(mult)
  const lines = new THREE.LineSegments(new THREE.EdgesGeometry(geometry, 24), mat)
  lines.renderOrder = 4
  return lines
}

/** Ligne additive simple à partir de points. */
export function glowLine(points: THREE.Vector3[], color: string, opacity = 0.6, mult = 1.5): THREE.Line {
  const geo = new THREE.BufferGeometry().setFromPoints(points)
  const mat = new THREE.LineBasicMaterial({
    transparent: true,
    opacity,
    blending: THREE.AdditiveBlending,
    depthWrite: false,
  })
  mat.color.set(color).multiplyScalar(mult)
  return new THREE.Line(geo, mat)
}

/** Segments lumineux entre paires de points. */
export function glowSegments(points: THREE.Vector3[], color: string, opacity = 0.6, mult = 1.5): THREE.LineSegments {
  const geo = new THREE.BufferGeometry().setFromPoints(points)
  const mat = new THREE.LineBasicMaterial({
    transparent: true,
    opacity,
    blending: THREE.AdditiveBlending,
    depthWrite: false,
  })
  mat.color.set(color).multiplyScalar(mult)
  return new THREE.LineSegments(geo, mat)
}


/** Anneau métallique + graduations lumineuses (style instrument d'astrolabe / mécanisme). */
export function createInstrumentRing(radius: number, color: string, ticks = 16, metalColor = 0x27335e): THREE.Group {
  const g = new THREE.Group()
  const torusMat = new THREE.MeshStandardMaterial({
    color: metalColor,
    roughness: 0.3,
    metalness: 0.92,
    envMapIntensity: 1.3,
  })
  g.add(new THREE.Mesh(new THREE.TorusGeometry(radius, 0.06, 8, 140), torusMat))

  const tickGeo = new THREE.BoxGeometry(0.035, 0.26, 0.09)
  const tickMat = new THREE.MeshBasicMaterial()
  tickMat.color.set(color).multiplyScalar(1.9)
  tickMat.toneMapped = false
  const inst = new THREE.InstancedMesh(tickGeo, tickMat, ticks)
  const dummy = new THREE.Object3D()
  for (let i = 0; i < ticks; i++) {
    const a = (i / ticks) * Math.PI * 2
    dummy.position.set(Math.cos(a) * radius, Math.sin(a) * radius, 0)
    dummy.rotation.set(0, 0, a + Math.PI / 2)
    dummy.scale.set(1, i % 4 === 0 ? 1.5 : 0.8, 1)
    dummy.updateMatrix()
    inst.setMatrixAt(i, dummy.matrix)
  }
  inst.instanceMatrix.needsUpdate = true
  g.add(inst)
  return g
}

