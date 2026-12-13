import { useEffect, useRef } from 'react'
import * as THREE from 'three'
import { OrbitControls } from 'three/addons/controls/OrbitControls.js'

function addBox(parent, size, position, color, options = {}) {
  const mesh = new THREE.Mesh(
    new THREE.BoxGeometry(...size),
    new THREE.MeshStandardMaterial({ color, roughness: 0.78, ...options }),
  )
  mesh.position.set(...position)
  mesh.castShadow = true
  mesh.receiveShadow = true
  parent.add(mesh)
  return mesh
}

function addDigitalDisplay(parent, x, y, z, width, height, options = {}) {
  const { accent = 0x62b8ef, status = 0x78c28d, warning = false, mounted = false } = options
  const depth = 0.055
  const screenZ = z + depth / 2 + 0.008

  addBox(parent, [width, height, depth], [x, y, z], 0x263e56)
  addBox(parent, [width - 0.045, height - 0.045, 0.012], [x, y, screenZ], 0x0d243a)
  addBox(parent, [width * 0.44, 0.025, 0.009], [x - width * 0.18, y + height * 0.31, screenZ + 0.012], accent, {
    emissive: accent,
    emissiveIntensity: 0.12,
  })
  addBox(parent, [width * 0.12, 0.035, 0.009], [x + width * 0.34, y + height * 0.31, screenZ + 0.012], warning ? 0xd96d63 : status, {
    emissive: warning ? 0xd96d63 : status,
    emissiveIntensity: 0.18,
  })

  for (let index = 0; index < 3; index += 1) {
    const rowY = y + height * 0.08 - index * height * 0.22
    const rowStatus = warning && index === 0 ? 0xd96d63 : index === 2 ? status : accent
    addBox(parent, [width * 0.82, height * 0.12, 0.008], [x, rowY, screenZ + 0.01], 0x193750)
    addBox(parent, [width * 0.07, height * 0.07, 0.009], [x - width * 0.34, rowY, screenZ + 0.016], rowStatus, {
      emissive: rowStatus,
      emissiveIntensity: 0.16,
    })
    addBox(parent, [width * (index === 1 ? 0.36 : 0.48), height * 0.035, 0.009], [x - width * 0.04, rowY, screenZ + 0.016], 0x8eabc4)
  }

  if (!mounted) {
    addBox(parent, [width * 0.12, 0.16, 0.045], [x, y - height / 2 - 0.08, z], 0x526a84)
    addBox(parent, [width * 0.38, 0.025, 0.13], [x, y - height / 2 - 0.16, z + 0.015], 0x526a84)
  }
}

function addPerson(parent, x, z, color, role = 'staff') {
  const person = new THREE.Group()
  person.position.set(x, 0.18, z)
  person.scale.setScalar(1.14)
  const shirtMaterial = new THREE.MeshStandardMaterial({ color, roughness: 0.72 })
  const skinMaterial = new THREE.MeshStandardMaterial({ color: 0xf1c9a5, roughness: 0.85 })
  const hairMaterial = new THREE.MeshStandardMaterial({ color: 0x293443, roughness: 0.95 })
  const pantsMaterial = new THREE.MeshStandardMaterial({ color: 0x40516a, roughness: 0.88 })

  const body = new THREE.Mesh(
    new THREE.CylinderGeometry(0.19, 0.24, 0.52, 10),
    shirtMaterial,
  )
  body.position.y = 0.6
  body.castShadow = true
  person.add(body)

  const neck = new THREE.Mesh(new THREE.CylinderGeometry(0.065, 0.07, 0.13, 8), skinMaterial)
  neck.position.y = 0.91
  person.add(neck)

  const head = new THREE.Mesh(
    new THREE.SphereGeometry(0.16, 12, 10),
    skinMaterial,
  )
  head.position.y = 1.06
  head.castShadow = true
  person.add(head)

  const hair = new THREE.Mesh(
    new THREE.SphereGeometry(0.164, 12, 8, 0, Math.PI * 2, 0, Math.PI / 2),
    hairMaterial,
  )
  hair.position.y = 1.09
  person.add(hair)

  for (const eyeX of [-0.052, 0.052]) {
    const eye = new THREE.Mesh(
      new THREE.SphereGeometry(0.016, 8, 6),
      new THREE.MeshStandardMaterial({ color: 0x263344, roughness: 0.8 }),
    )
    eye.position.set(eyeX, 1.065, 0.145)
    person.add(eye)
  }

  for (const side of [-1, 1]) {
    const arm = new THREE.Mesh(new THREE.CylinderGeometry(0.06, 0.075, 0.43, 8), shirtMaterial)
    arm.position.set(side * 0.245, 0.59, 0)
    arm.rotation.z = side * -0.2
    arm.castShadow = true
    person.add(arm)

    const hand = new THREE.Mesh(new THREE.SphereGeometry(0.065, 8, 6), skinMaterial)
    hand.position.set(side * 0.29, 0.36, 0.015)
    person.add(hand)

    const leg = new THREE.Mesh(new THREE.CylinderGeometry(0.075, 0.085, 0.36, 8), pantsMaterial)
    leg.position.set(side * 0.105, 0.18, 0)
    leg.castShadow = true
    person.add(leg)

    const shoe = new THREE.Mesh(
      new THREE.BoxGeometry(0.17, 0.09, 0.27),
      new THREE.MeshStandardMaterial({ color: 0x202c3b, roughness: 0.9 }),
    )
    shoe.position.set(side * 0.105, 0.04, 0.055)
    person.add(shoe)
  }

  if (role === 'worker') {
    const apron = new THREE.Mesh(
      new THREE.BoxGeometry(0.27, 0.29, 0.035),
      new THREE.MeshStandardMaterial({ color: 0x315171, roughness: 0.9 }),
    )
    apron.position.set(0, 0.53, 0.207)
    person.add(apron)
    const pocket = new THREE.Mesh(
      new THREE.BoxGeometry(0.12, 0.08, 0.02),
      new THREE.MeshStandardMaterial({ color: 0x45698b, roughness: 0.9 }),
    )
    pocket.position.set(0, 0.51, 0.235)
    person.add(pocket)
  }

  if (role === 'owner') {
    const cap = new THREE.Mesh(
      new THREE.CylinderGeometry(0.15, 0.17, 0.08, 12),
      new THREE.MeshStandardMaterial({ color: 0xe4bd7b, roughness: 0.8 }),
    )
    cap.position.y = 1.19
    person.add(cap)
  }

  parent.add(person)
}

function addStationProps(group, kind, color) {
  if (kind === 'customer') {
    addPerson(group, 0.12, 0.12, color, 'customer')
    addBox(group, [0.34, 0.24, 0.3], [-0.38, 0.32, 0.1], 0xd5a763)
    return
  }

  if (kind === 'desk' || kind === 'notebook' || kind === 'ticket') {
    addBox(group, [0.9, 0.12, 0.48], [-0.15, 0.52, 0], 0x647d98)
    addBox(group, [0.1, 0.52, 0.1], [-0.5, 0.26, -0.16], 0x526a84)
    addBox(group, [0.1, 0.52, 0.1], [0.2, 0.26, -0.16], 0x526a84)
    addBox(group, [0.1, 0.52, 0.1], [-0.5, 0.26, 0.16], 0x526a84)
    addBox(group, [0.1, 0.52, 0.1], [0.2, 0.26, 0.16], 0x526a84)
    addPerson(group, 0.48, 0, color, 'owner')
    if (kind === 'notebook') addBox(group, [0.3, 0.045, 0.22], [-0.24, 0.61, 0], 0xe9a66f)
    if (kind === 'ticket') addDigitalDisplay(group, -0.24, 0.91, 0.08, 0.45, 0.32)
    return
  }

  if (kind === 'shelf' || kind === 'alert') {
    for (const z of [-0.28, 0.28]) {
      addBox(group, [0.08, 0.95, 0.08], [-0.35, 0.53, z], 0x607a95)
      addBox(group, [0.08, 0.95, 0.08], [0.35, 0.53, z], 0x607a95)
    }
    for (const y of [0.3, 0.66, 0.98]) addBox(group, [0.82, 0.07, 0.68], [0, y, 0], 0x607a95)
    addBox(group, [0.25, 0.25, 0.24], [-0.2, 0.48, -0.09], kind === 'alert' ? 0xb94f5e : 0x78a783)
    addBox(group, [0.25, 0.25, 0.24], [0.18, 0.82, 0.08], 0xc49b63)
    if (kind === 'alert') addDigitalDisplay(group, 0.02, 1.21, 0.31, 0.48, 0.3, { warning: true, mounted: true })
    return
  }

  if (kind === 'workshop' || kind === 'digital-workshop') {
    addPerson(group, -0.22, 0.08, color, 'worker')
    addBox(group, [0.9, 0.12, 0.5], [0.23, 0.52, 0], 0x657d96)
    addBox(group, [0.1, 0.5, 0.1], [-0.12, 0.25, -0.16], 0x526a84)
    addBox(group, [0.1, 0.5, 0.1], [0.58, 0.25, 0.16], 0x526a84)
    addBox(group, [0.34, 0.28, 0.28], [0.22, 0.72, 0], 0xd4e2ed)
    addBox(group, [0.15, 0.15, 0.17], [0.28, 0.91, 0], 0x5ca7dc)
    if (kind === 'digital-workshop') addDigitalDisplay(group, 0.55, 0.845, 0.17, 0.25, 0.19)
    return
  }

  if (kind === 'board') {
    addDigitalDisplay(group, 0, 0.85, -0.2, 0.78, 0.62, { mounted: true })
    addPerson(group, 0, 0.24, color, 'owner')
    return
  }

  if (kind === 'delivery') {
    addBox(group, [0.52, 0.4, 0.43], [-0.12, 0.43, 0], 0xc89b5d)
    addBox(group, [0.25, 0.4, 0.43], [0.3, 0.43, 0], 0x5d84a7)
    for (const x of [-0.12, 0.28]) {
      const wheel = new THREE.Mesh(
        new THREE.CylinderGeometry(0.1, 0.1, 0.08, 12),
        new THREE.MeshStandardMaterial({ color: 0x182637, roughness: 0.9 }),
      )
      wheel.rotation.z = Math.PI / 2
      wheel.position.set(x, 0.13, 0.24)
      group.add(wheel)
    }
  }
}

export default function ProcessScene({ flow, activeStep, cameraView, showLabels, slowOrbit }) {
  const mountRef = useRef(null)
  const cameraRef = useRef(null)
  const controlsRef = useRef(null)
  const activeStationRef = useRef(flow.stepMap[activeStep])

  useEffect(() => {
    activeStationRef.current = flow.stepMap[activeStep]
  }, [activeStep, flow])

  useEffect(() => {
    const mount = mountRef.current
    if (!mount) return undefined

    const scene = new THREE.Scene()
    scene.background = new THREE.Color(0x0c1b2d)
    scene.fog = new THREE.Fog(0x0c1b2d, 16, 29)

    const camera = new THREE.PerspectiveCamera(35, 1, 0.1, 80)
    camera.position.set(7.6, 7.6, 9)
    camera.lookAt(0, 0, 0)

    const renderer = new THREE.WebGLRenderer({ antialias: true, alpha: false })
    renderer.setPixelRatio(Math.min(window.devicePixelRatio || 1, 1.5))
    renderer.shadowMap.enabled = true
    renderer.shadowMap.type = THREE.PCFShadowMap
    renderer.outputColorSpace = THREE.SRGBColorSpace
    renderer.setSize(mount.clientWidth, mount.clientHeight)
    mount.appendChild(renderer.domElement)

    scene.add(new THREE.HemisphereLight(0xc8ddf5, 0x14243a, 2.1))
    const keyLight = new THREE.DirectionalLight(0xffe6c6, 2.3)
    keyLight.position.set(-5, 12, 8)
    keyLight.castShadow = true
    scene.add(keyLight)

    const floor = new THREE.Mesh(
      new THREE.PlaneGeometry(12, 7),
      new THREE.MeshStandardMaterial({ color: 0x14283f, roughness: 1 }),
    )
    floor.rotation.x = -Math.PI / 2
    floor.position.y = -0.12
    floor.receiveShadow = true
    scene.add(floor)

    const gridPoints = []
    for (let x = -6; x <= 6; x += 1) {
      gridPoints.push(new THREE.Vector3(x, -0.105, -3.5), new THREE.Vector3(x, -0.105, 3.5))
    }
    for (let z = -3; z <= 3; z += 1) {
      gridPoints.push(new THREE.Vector3(-6, -0.105, z), new THREE.Vector3(6, -0.105, z))
    }
    const grid = new THREE.LineSegments(
      new THREE.BufferGeometry().setFromPoints(gridPoints),
      new THREE.LineBasicMaterial({ color: 0x25415e, transparent: true, opacity: 0.5 }),
    )
    scene.add(grid)

    const stationGap = Math.min(1.8, 10.8 / Math.max(1, flow.stations.length - 1))
    const firstX = -stationGap * (flow.stations.length - 1) / 2
    const stations = flow.stations.map((station, index) => {
      const x = firstX + stationGap * index
      const group = new THREE.Group()
      group.position.x = x
      scene.add(group)

      const platformMaterial = new THREE.MeshStandardMaterial({
        color: flow.accent,
        emissive: 0x000000,
        emissiveIntensity: 0,
        roughness: 0.65,
      })
      const platform = new THREE.Mesh(new THREE.BoxGeometry(1.38, 0.18, 1.08), platformMaterial)
      platform.position.y = 0.09
      platform.receiveShadow = true
      platform.castShadow = true
      group.add(platform)
      addStationProps(group, station.kind, station.personColor || flow.accent)
      return { x, material: platformMaterial }
    })

    const routePoints = stations.map((station) => new THREE.Vector3(station.x, 0.2, 0))
    const route = new THREE.Line(
      new THREE.BufferGeometry().setFromPoints(routePoints),
      new THREE.LineDashedMaterial({ color: flow.accent, dashSize: 0.22, gapSize: 0.12, transparent: true, opacity: 0.76 }),
    )
    route.computeLineDistances()
    scene.add(route)

    const activeRing = new THREE.Mesh(
      new THREE.RingGeometry(0.55, 0.7, 32),
      new THREE.MeshBasicMaterial({ color: flow.accent, transparent: true, opacity: 0.55, side: THREE.DoubleSide }),
    )
    activeRing.rotation.x = -Math.PI / 2
    activeRing.position.y = 0.21
    scene.add(activeRing)

    const orderToken = new THREE.Group()
    const packageMesh = new THREE.Mesh(
      new THREE.BoxGeometry(0.38, 0.38, 0.38),
      new THREE.MeshStandardMaterial({ color: 0xf1c66c, roughness: 0.58, metalness: 0.02 }),
    )
    packageMesh.castShadow = true
    orderToken.add(packageMesh)
    const tokenStripe = new THREE.Mesh(
      new THREE.BoxGeometry(0.395, 0.07, 0.07),
      new THREE.MeshStandardMaterial({ color: 0xfff0c2, roughness: 0.5 }),
    )
    orderToken.add(tokenStripe)
    orderToken.position.set(stations[0].x, 0.58, 0)
    scene.add(orderToken)

    const controls = new OrbitControls(camera, renderer.domElement)
    controls.enableDamping = true
    controls.dampingFactor = 0.075
    controls.enablePan = false
    controls.minDistance = 8
    controls.maxDistance = 22
    controls.maxPolarAngle = Math.PI * 0.48
    controls.target.set(0, 0.3, 0)
    controls.autoRotateSpeed = 0.55
    controls.update()

    cameraRef.current = camera
    controlsRef.current = controls

    const resize = () => {
      if (!mount.clientWidth || !mount.clientHeight) return
      camera.aspect = mount.clientWidth / mount.clientHeight
      camera.updateProjectionMatrix()
      renderer.setSize(mount.clientWidth, mount.clientHeight)
    }
    window.addEventListener('resize', resize)
    const resizeObserver = new ResizeObserver(resize)
    resizeObserver.observe(mount)

    let frameId = 0
    const animate = (time) => {
      frameId = window.requestAnimationFrame(animate)
      const selected = Math.min(activeStationRef.current, stations.length - 1)
      const station = stations[selected]
      orderToken.position.x += (station.x - orderToken.position.x) * 0.09
      orderToken.position.y = 0.56 + Math.sin(time * 0.004) * 0.055
      orderToken.rotation.y += 0.004
      activeRing.position.x += (station.x - activeRing.position.x) * 0.12
      stations.forEach(({ material }, index) => {
        material.emissive.setHex(index === selected ? flow.accent : 0x000000)
        material.emissiveIntensity = index === selected ? 0.18 + Math.sin(time * 0.004) * 0.07 : 0
      })
      controls.update()
      renderer.render(scene, camera)
    }
    frameId = window.requestAnimationFrame(animate)

    return () => {
      window.cancelAnimationFrame(frameId)
      window.removeEventListener('resize', resize)
      resizeObserver.disconnect()
      controls.dispose()
      scene.traverse((object) => {
        if (object.geometry) object.geometry.dispose()
        if (object.material) {
          for (const material of Array.isArray(object.material) ? object.material : [object.material]) material.dispose()
        }
      })
      renderer.dispose()
      renderer.domElement.remove()
      cameraRef.current = null
      controlsRef.current = null
    }
  }, [flow])

  useEffect(() => {
    const camera = cameraRef.current
    const controls = controlsRef.current
    if (!camera || !controls) return
    camera.up.set(0, 1, 0)
    if (cameraView === 'top') {
      camera.position.set(0, 14.5, 0.01)
      camera.up.set(0, 0, -1)
    } else {
      camera.position.set(7.6, 7.6, 9)
    }
    controls.target.set(0, 0.3, 0)
    camera.lookAt(controls.target)
    controls.update()
  }, [cameraView])

  useEffect(() => {
    if (controlsRef.current) controlsRef.current.autoRotate = slowOrbit
  }, [slowOrbit])

  const currentStation = flow.stations[flow.stepMap[activeStep]]

  return <div className={`process-scene process-scene-${flow.id}`}>
    <div className="process-scene-view" ref={mountRef} role="img" aria-label={`Interactive 3D ${flow.title} process scene. Drag to orbit and scroll to zoom.`} />
    {showLabels && <div className="process-scene-caption"><span>{flow.title} WORKSPACE</span><strong>{currentStation.label}</strong></div>}
    <div className="process-scene-legend">{flow.stations.map((station, index) => <span className={index === flow.stepMap[activeStep] ? 'is-active' : ''} key={station.label}><i />{station.label}</span>)}</div>
  </div>
}
