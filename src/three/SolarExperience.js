import * as THREE from 'three'
import { OrbitControls } from 'three/addons/controls/OrbitControls.js'
import { EffectComposer } from 'three/addons/postprocessing/EffectComposer.js'
import { RenderPass } from 'three/addons/postprocessing/RenderPass.js'
import { UnrealBloomPass } from 'three/addons/postprocessing/UnrealBloomPass.js'
import { OutputPass } from 'three/addons/postprocessing/OutputPass.js'
import { advanceGrowth, clamp01 } from '../simulation/growth.js'
import { createRandom, generateOrganism } from '../simulation/organism.js'

const UP = new THREE.Vector3(0, 1, 0)
const PARTICLE_COLORS = [0xffd166, 0xff7b32, 0xfff1c7, 0x8be9fd, 0xb8a1ff]

function upperBound(items, value) {
  let low = 0
  let high = items.length
  while (low < high) {
    const middle = (low + high) >> 1
    if (items[middle].birth <= value) low = middle + 1
    else high = middle
  }
  return low
}

function randomDirection(random) {
  const z = random() * 2 - 1
  const angle = random() * Math.PI * 2
  const radius = Math.sqrt(Math.max(0, 1 - z * z))
  return new THREE.Vector3(radius * Math.cos(angle), radius * Math.sin(angle), z)
}

function createGlowTexture() {
  const canvas = document.createElement('canvas')
  canvas.width = 128
  canvas.height = 128
  const context = canvas.getContext('2d')
  const gradient = context.createRadialGradient(64, 64, 0, 64, 64, 64)
  gradient.addColorStop(0, 'rgba(255,255,255,1)')
  gradient.addColorStop(0.12, 'rgba(255,246,214,0.95)')
  gradient.addColorStop(0.35, 'rgba(255,164,77,0.38)')
  gradient.addColorStop(1, 'rgba(255,90,20,0)')
  context.fillStyle = gradient
  context.fillRect(0, 0, 128, 128)
  const texture = new THREE.CanvasTexture(canvas)
  texture.colorSpace = THREE.SRGBColorSpace
  return texture
}

function disposeMaterial(material) {
  if (Array.isArray(material)) material.forEach((item) => item.dispose())
  else material?.dispose()
}

export class SolarExperience {
  constructor(container, options = {}) {
    this.container = container
    this.options = options
    this.disposed = false
    this.paused = false
    this.ready = false
    this.growth = 0
    this.elapsed = 0
    this.eruption = 0
    this.seed = (options.seed ?? 73421) >>> 0
    this.random = createRandom(this.seed ^ 0x9e3779b9)
    this.reducedMotion = window.matchMedia?.('(prefers-reduced-motion: reduce)').matches ?? false
    this.compact = container.clientWidth < 700
    this.particles = []
    this.emissionAccumulator = 0
    this.maxParticles = this.compact ? 280 : 620
    this.visibleAtomCount = 0
    this.visibleBondCount = 0
    this.visibleBranchCount = 0
    this.interacting = false
    this.lastInteraction = performance.now() - 5000
    this.statsTime = performance.now()
    this.statsFrames = 0

    this.scene = new THREE.Scene()
    this.scene.background = new THREE.Color(0x000103)
    this.scene.fog = new THREE.FogExp2(0x000103, 0.018)

    this.camera = new THREE.PerspectiveCamera(44, 1, 0.1, 140)
    this.camera.position.set(0, 0.35, 8.6)

    this.renderer = new THREE.WebGLRenderer({
      antialias: !this.compact,
      alpha: false,
      powerPreference: 'high-performance',
    })
    this.renderer.setPixelRatio(Math.min(window.devicePixelRatio || 1, this.compact ? 1.5 : 1.8))
    this.renderer.outputColorSpace = THREE.SRGBColorSpace
    this.renderer.toneMapping = THREE.ACESFilmicToneMapping
    this.renderer.toneMappingExposure = 1.08
    this.renderer.domElement.setAttribute('aria-label', 'Simulation interactive d’un organisme solaire en 3D')
    this.container.appendChild(this.renderer.domElement)

    this.controls = new OrbitControls(this.camera, this.renderer.domElement)
    this.controls.enableDamping = true
    this.controls.dampingFactor = 0.045
    this.controls.enablePan = false
    this.controls.rotateSpeed = 0.48
    this.controls.zoomSpeed = 0.7
    this.controls.minDistance = 3.1
    this.controls.maxDistance = 16
    this.controls.autoRotate = !this.reducedMotion
    this.controls.autoRotateSpeed = 0.22

    this.composer = new EffectComposer(this.renderer)
    this.composer.addPass(new RenderPass(this.scene, this.camera))
    this.bloomPass = new UnrealBloomPass(
      new THREE.Vector2(1, 1),
      this.compact ? 0.85 : 1.12,
      0.72,
      0.2,
    )
    this.composer.addPass(this.bloomPass)
    this.composer.addPass(new OutputPass())

    this.glowTexture = createGlowTexture()
    this.raycaster = new THREE.Raycaster()
    this.pointer = new THREE.Vector2()
    this.dummy = new THREE.Object3D()
    this.bondDummy = new THREE.Object3D()

    this.buildLighting()
    this.buildStars()
    this.buildNebulae()
    this.buildSun()
    this.buildParticles()
    this.buildOrganism()

    this.animate = this.animate.bind(this)
    this.handlePointerDown = this.handlePointerDown.bind(this)
    this.handlePointerUp = this.handlePointerUp.bind(this)
    this.handleControlStart = this.handleControlStart.bind(this)
    this.handleControlEnd = this.handleControlEnd.bind(this)
    this.handleContextLost = this.handleContextLost.bind(this)

    this.renderer.domElement.addEventListener('pointerdown', this.handlePointerDown)
    this.renderer.domElement.addEventListener('pointerup', this.handlePointerUp)
    this.renderer.domElement.addEventListener('webglcontextlost', this.handleContextLost)
    this.controls.addEventListener('start', this.handleControlStart)
    this.controls.addEventListener('end', this.handleControlEnd)

    this.resizeObserver = new ResizeObserver(() => this.resize())
    this.resizeObserver.observe(this.container)
    this.resize()
  }

  buildLighting() {
    this.scene.add(new THREE.AmbientLight(0x27305a, 0.75))
    this.sunLight = new THREE.PointLight(0xff7b32, 42, 32, 1.7)
    this.scene.add(this.sunLight)
    const rimLight = new THREE.DirectionalLight(0x8ab4ff, 1.25)
    rimLight.position.set(4, 3, 5)
    this.scene.add(rimLight)
  }

  createStarLayer(count, minRadius, maxRadius, size, opacity) {
    const positions = new Float32Array(count * 3)
    const colors = new Float32Array(count * 3)
    const palette = [new THREE.Color(0x8be9fd), new THREE.Color(0xffffff), new THREE.Color(0xffd6a0), new THREE.Color(0xb8a1ff)]

    for (let i = 0; i < count; i += 1) {
      const direction = randomDirection(this.random)
      const radius = minRadius + this.random() * (maxRadius - minRadius)
      direction.multiplyScalar(radius)
      positions.set(direction.toArray(), i * 3)
      const color = palette[Math.floor(this.random() * palette.length)].clone()
      color.multiplyScalar(0.45 + this.random() * 0.75)
      colors.set(color.toArray(), i * 3)
    }

    const geometry = new THREE.BufferGeometry()
    geometry.setAttribute('position', new THREE.BufferAttribute(positions, 3))
    geometry.setAttribute('color', new THREE.BufferAttribute(colors, 3))
    const material = new THREE.PointsMaterial({
      size,
      map: this.glowTexture,
      vertexColors: true,
      transparent: true,
      opacity,
      depthWrite: false,
      blending: THREE.AdditiveBlending,
      sizeAttenuation: true,
      toneMapped: false,
    })
    const points = new THREE.Points(geometry, material)
    points.frustumCulled = false
    return points
  }

  buildStars() {
    this.starGroup = new THREE.Group()
    this.starGroup.add(this.createStarLayer(this.compact ? 750 : 1500, 24, 72, 0.075, 0.82))
    this.starGroup.add(this.createStarLayer(this.compact ? 90 : 180, 18, 55, 0.16, 0.72))
    this.scene.add(this.starGroup)
  }

  buildNebulae() {
    this.nebulaGroup = new THREE.Group()
    const colors = [0x32145f, 0x073d4a, 0x5b1c3d, 0x172f68]
    const count = this.compact ? 6 : 10

    for (let i = 0; i < count; i += 1) {
      const material = new THREE.SpriteMaterial({
        map: this.glowTexture,
        color: colors[i % colors.length],
        transparent: true,
        opacity: 0.045 + this.random() * 0.035,
        depthWrite: false,
        blending: THREE.AdditiveBlending,
      })
      const sprite = new THREE.Sprite(material)
      const position = randomDirection(this.random).multiplyScalar(3.2 + this.random() * 3.8)
      sprite.position.copy(position)
      const size = 3.5 + this.random() * 4.5
      sprite.scale.set(size, size, 1)
      sprite.userData.baseOpacity = material.opacity
      sprite.userData.baseScale = size
      sprite.userData.phase = this.random() * Math.PI * 2
      this.nebulaGroup.add(sprite)
    }

    this.scene.add(this.nebulaGroup)
  }

  buildSun() {
    this.sunGroup = new THREE.Group()
    this.sunUniforms = {
      uTime: { value: 0 },
      uEruption: { value: 0 },
    }

    const vertexShader = `
      uniform float uTime;
      uniform float uEruption;
      varying vec3 vNormal;
      varying vec3 vViewPosition;
      varying float vNoise;
      void main() {
        float a = sin(position.x * 7.0 + uTime * 1.3);
        float b = sin(position.y * 8.0 - uTime * 0.9);
        float c = sin(position.z * 11.0 + position.x * 5.0 + uTime * 1.5);
        float noise = a * b * 0.65 + c * 0.35;
        vec3 transformed = position + normal * noise * (0.022 + uEruption * 0.035);
        vec4 mvPosition = modelViewMatrix * vec4(transformed, 1.0);
        vNormal = normalize(normalMatrix * normal);
        vViewPosition = -mvPosition.xyz;
        vNoise = noise;
        gl_Position = projectionMatrix * mvPosition;
      }
    `

    const fragmentShader = `
      uniform float uTime;
      uniform float uEruption;
      varying vec3 vNormal;
      varying vec3 vViewPosition;
      varying float vNoise;
      void main() {
        float bands = sin(vNoise * 9.0 + uTime * 1.8) * 0.5 + 0.5;
        float heat = clamp(0.58 + vNoise * 0.28 + bands * 0.22 + uEruption * 0.25, 0.0, 1.0);
        vec3 deep = vec3(0.55, 0.015, 0.002);
        vec3 orange = vec3(1.0, 0.19, 0.005);
        vec3 gold = vec3(1.0, 0.72, 0.18);
        vec3 white = vec3(1.0, 0.95, 0.72);
        vec3 color = mix(deep, orange, smoothstep(0.15, 0.55, heat));
        color = mix(color, gold, smoothstep(0.52, 0.82, heat));
        color = mix(color, white, smoothstep(0.8, 1.0, heat) * 0.75);
        float fresnel = pow(1.0 - max(dot(normalize(vNormal), normalize(vViewPosition)), 0.0), 2.4);
        color += vec3(1.0, 0.19, 0.015) * fresnel * (0.65 + uEruption * 0.8);
        gl_FragColor = vec4(color * (1.25 + uEruption * 0.65), 1.0);
      }
    `

    this.sunMaterial = new THREE.ShaderMaterial({
      uniforms: this.sunUniforms,
      vertexShader,
      fragmentShader,
    })
    this.sunCore = new THREE.Mesh(new THREE.SphereGeometry(1.06, 64, 64), this.sunMaterial)
    this.sunGroup.add(this.sunCore)

    this.coronae = []
    const coronaSettings = [
      { color: 0xff7a1a, scale: 4.4, opacity: 0.52 },
      { color: 0xff3d36, scale: 6.8, opacity: 0.16 },
      { color: 0xffc56b, scale: 3.1, opacity: 0.34 },
    ]

    coronaSettings.forEach((settings, index) => {
      const material = new THREE.SpriteMaterial({
        map: this.glowTexture,
        color: settings.color,
        transparent: true,
        opacity: settings.opacity,
        depthWrite: false,
        blending: THREE.AdditiveBlending,
      })
      const sprite = new THREE.Sprite(material)
      sprite.scale.set(settings.scale, settings.scale, 1)
      sprite.userData.baseScale = settings.scale
      sprite.userData.baseOpacity = settings.opacity
      sprite.userData.phase = index * 1.7
      this.coronae.push(sprite)
      this.sunGroup.add(sprite)
    })

    this.prominences = []
    for (let i = 0; i < (this.compact ? 5 : 8); i += 1) {
      const start = randomDirection(this.random)
      const axis = randomDirection(this.random)
      const end = start.clone().applyAxisAngle(axis, 0.55 + this.random() * 0.75).normalize()
      const middle = start.clone().add(end).normalize().multiplyScalar(1.45 + this.random() * 0.55)
      middle.add(randomDirection(this.random).multiplyScalar(0.15))
      const curve = new THREE.CatmullRomCurve3([
        start.clone().multiplyScalar(1.01),
        start.clone().lerp(middle, 0.55).normalize().multiplyScalar(1.25 + this.random() * 0.25),
        middle,
        end.clone().lerp(middle, 0.45).normalize().multiplyScalar(1.3 + this.random() * 0.25),
        end.clone().multiplyScalar(1.01),
      ])
      const material = new THREE.MeshBasicMaterial({
        color: i % 2 ? 0xff5b32 : 0xffb13b,
        transparent: true,
        opacity: 0.22,
        blending: THREE.AdditiveBlending,
        depthWrite: false,
        toneMapped: false,
      })
      const arc = new THREE.Mesh(new THREE.TubeGeometry(curve, 32, 0.008 + this.random() * 0.009, 5, false), material)
      arc.userData.phase = this.random() * Math.PI * 2
      arc.userData.speed = (this.random() - 0.5) * 0.08
      arc.userData.baseOpacity = material.opacity
      this.prominences.push(arc)
      this.sunGroup.add(arc)
    }

    this.scene.add(this.sunGroup)

    this.shockwave = new THREE.Mesh(
      new THREE.RingGeometry(1.08, 1.12, 96),
      new THREE.MeshBasicMaterial({
        color: 0xffc56b,
        transparent: true,
        opacity: 0,
        side: THREE.DoubleSide,
        blending: THREE.AdditiveBlending,
        depthWrite: false,
        toneMapped: false,
      }),
    )
    this.shockwave.visible = false
    this.scene.add(this.shockwave)
  }

  buildParticles() {
    this.particlePositions = new Float32Array(this.maxParticles * 3)
    this.particleColors = new Float32Array(this.maxParticles * 3)
    this.particleGeometry = new THREE.BufferGeometry()
    this.particleGeometry.setAttribute('position', new THREE.BufferAttribute(this.particlePositions, 3).setUsage(THREE.DynamicDrawUsage))
    this.particleGeometry.setAttribute('color', new THREE.BufferAttribute(this.particleColors, 3).setUsage(THREE.DynamicDrawUsage))
    this.particleGeometry.setDrawRange(0, 0)
    this.particleMaterial = new THREE.PointsMaterial({
      size: 0.085,
      map: this.glowTexture,
      vertexColors: true,
      transparent: true,
      opacity: 0.9,
      depthWrite: false,
      blending: THREE.AdditiveBlending,
      sizeAttenuation: true,
      toneMapped: false,
    })
    this.particlePoints = new THREE.Points(this.particleGeometry, this.particleMaterial)
    this.particlePoints.frustumCulled = false
    this.scene.add(this.particlePoints)
  }

  clearOrganism() {
    if (!this.organismGroup) return
    this.scene.remove(this.organismGroup)
    this.organismGroup.traverse((child) => {
      child.geometry?.dispose()
      disposeMaterial(child.material)
    })
    this.organismGroup = null
  }

  buildOrganism() {
    this.clearOrganism()
    this.organism = generateOrganism(this.seed, {
      primaryBranches: this.compact ? 21 : 30,
      maxAtoms: this.compact ? 1050 : 1800,
      maxDepth: 3,
    })
    this.organismGroup = new THREE.Group()
    this.organismGroup.rotation.set(0.08, 0, -0.06)

    const atomGeometry = new THREE.IcosahedronGeometry(1, 1)
    const atomMaterial = new THREE.MeshStandardMaterial({
      color: 0xffffff,
      roughness: 0.28,
      metalness: 0.18,
      emissive: 0x5c1708,
      emissiveIntensity: 0.42,
    })
    this.atomMesh = new THREE.InstancedMesh(atomGeometry, atomMaterial, this.organism.atoms.length)
    this.atomMesh.instanceMatrix.setUsage(THREE.DynamicDrawUsage)
    this.atomMesh.frustumCulled = false
    this.atomMesh.count = 0

    const glowPositions = new Float32Array(this.organism.atoms.length * 3)
    const glowColors = new Float32Array(this.organism.atoms.length * 3)
    this.organism.atoms.forEach((atom, index) => {
      const color = new THREE.Color(atom.color)
      this.atomMesh.setColorAt(index, color)
      glowColors.set(color.toArray(), index * 3)
      this.dummy.position.set(0, 0, 0)
      this.dummy.scale.setScalar(0)
      this.dummy.updateMatrix()
      this.atomMesh.setMatrixAt(index, this.dummy.matrix)
    })
    this.atomMesh.instanceColor.needsUpdate = true

    const atomGlowGeometry = new THREE.BufferGeometry()
    atomGlowGeometry.setAttribute('position', new THREE.BufferAttribute(glowPositions, 3).setUsage(THREE.DynamicDrawUsage))
    atomGlowGeometry.setAttribute('color', new THREE.BufferAttribute(glowColors, 3))
    atomGlowGeometry.setDrawRange(0, 0)
    this.atomGlow = new THREE.Points(atomGlowGeometry, new THREE.PointsMaterial({
      size: 0.14,
      map: this.glowTexture,
      vertexColors: true,
      transparent: true,
      opacity: 0.58,
      depthWrite: false,
      blending: THREE.AdditiveBlending,
      sizeAttenuation: true,
      toneMapped: false,
    }))
    this.atomGlow.frustumCulled = false

    const bondGeometry = new THREE.CylinderGeometry(1, 1, 1, 5, 1, true)
    const bondMaterial = new THREE.MeshBasicMaterial({
      color: 0xffffff,
      transparent: true,
      opacity: 0.3,
      blending: THREE.AdditiveBlending,
      depthWrite: false,
      toneMapped: false,
    })
    this.bondMesh = new THREE.InstancedMesh(bondGeometry, bondMaterial, this.organism.bonds.length)
    this.bondMesh.instanceMatrix.setUsage(THREE.DynamicDrawUsage)
    this.bondMesh.frustumCulled = false
    this.bondMesh.count = 0

    this.organism.bonds.forEach((bond, index) => {
      const color = new THREE.Color(this.organism.atoms[bond.a].color)
        .lerp(new THREE.Color(this.organism.atoms[bond.b].color), 0.5)
        .multiplyScalar(bond.cross ? 0.38 : 0.72)
      this.bondMesh.setColorAt(index, color)
      this.bondDummy.scale.setScalar(0)
      this.bondDummy.updateMatrix()
      this.bondMesh.setMatrixAt(index, this.bondDummy.matrix)
    })
    this.bondMesh.instanceColor.needsUpdate = true

    this.atomPositions = this.organism.atoms.map((atom) => new THREE.Vector3(...atom.position))
    this.organismGroup.add(this.bondMesh, this.atomMesh, this.atomGlow)
    this.scene.add(this.organismGroup)
    this.visibleAtomCount = 0
    this.visibleBondCount = 0
    this.visibleBranchCount = 0
  }

  spawnParticle(burst = false) {
    if (this.particles.length >= this.maxParticles) return
    const direction = randomDirection(this.random)
    const speed = burst ? 1.3 + this.random() * 2.2 : 0.3 + this.random() * 0.65
    const velocity = direction.clone().multiplyScalar(speed)
    velocity.add(randomDirection(this.random).multiplyScalar(burst ? 0.35 : 0.12))
    const color = new THREE.Color(PARTICLE_COLORS[Math.floor(this.random() * PARTICLE_COLORS.length)])
    this.particles.push({
      position: direction.clone().multiplyScalar(1.04),
      velocity,
      color,
      life: 0,
      maxLife: burst ? 0.8 + this.random() * 1.1 : 1.8 + this.random() * 2.2,
      phase: this.random() * Math.PI * 2,
    })
  }

  updateParticles(delta) {
    if (delta > 0) {
      this.emissionAccumulator += delta * (14 + this.growth * 24)
      let emissions = 0
      while (this.emissionAccumulator >= 1 && emissions < 5) {
        this.spawnParticle()
        this.emissionAccumulator -= 1
        emissions += 1
      }
    }

    for (let i = this.particles.length - 1; i >= 0; i -= 1) {
      const particle = this.particles[i]
      particle.life += delta
      if (particle.life >= particle.maxLife) {
        this.particles.splice(i, 1)
        continue
      }
      particle.position.addScaledVector(particle.velocity, delta)
      particle.velocity.multiplyScalar(Math.max(0, 1 - delta * 0.12))
      particle.position.x += Math.sin(this.elapsed * 1.4 + particle.phase) * delta * 0.025
      particle.position.y += Math.cos(this.elapsed * 1.1 + particle.phase) * delta * 0.025
    }

    this.particles.forEach((particle, index) => {
      const fade = 1 - particle.life / particle.maxLife
      this.particlePositions.set(particle.position.toArray(), index * 3)
      const color = particle.color.clone().multiplyScalar(fade * (1 + this.eruption * 0.65))
      this.particleColors.set(color.toArray(), index * 3)
    })
    this.particleGeometry.setDrawRange(0, this.particles.length)
    this.particleGeometry.attributes.position.needsUpdate = true
    this.particleGeometry.attributes.color.needsUpdate = true
  }

  updateOrganism(delta) {
    if (!this.organismGroup) return
    if (delta > 0) {
      this.organismGroup.rotation.y += delta * 0.025
      this.organismGroup.rotation.z = -0.06 + Math.sin(this.elapsed * 0.12) * 0.035
    }

    this.visibleAtomCount = upperBound(this.organism.atoms, this.growth)
    const glowPositions = this.atomGlow.geometry.attributes.position.array

    for (let i = 0; i < this.visibleAtomCount; i += 1) {
      const atom = this.organism.atoms[i]
      const appearance = clamp01((this.growth - atom.birth) / 0.028)
      const ease = 1 - (1 - appearance) ** 3
      const position = this.atomPositions[i]
      position.set(...atom.position)
      const breathing = 1 + Math.sin(this.elapsed * 0.45 + atom.phase) * 0.012 + this.eruption * 0.035
      position.multiplyScalar(breathing)
      position.x += Math.sin(this.elapsed * 0.7 + atom.phase + position.y) * 0.018 * this.growth
      position.y += Math.cos(this.elapsed * 0.55 + atom.phase) * 0.014 * this.growth
      position.z += Math.sin(this.elapsed * 0.62 + atom.phase + position.x) * 0.018 * this.growth

      this.dummy.position.copy(position)
      this.dummy.scale.setScalar(Math.max(0.0001, atom.size * ease * (1 + Math.sin(this.elapsed * 2 + atom.phase) * 0.1)))
      this.dummy.updateMatrix()
      this.atomMesh.setMatrixAt(i, this.dummy.matrix)
      glowPositions.set(position.toArray(), i * 3)
    }

    this.atomMesh.count = this.visibleAtomCount
    this.atomMesh.instanceMatrix.needsUpdate = true
    this.atomGlow.geometry.setDrawRange(0, this.visibleAtomCount)
    this.atomGlow.geometry.attributes.position.needsUpdate = true

    this.visibleBondCount = upperBound(this.organism.bonds, this.growth)
    const direction = new THREE.Vector3()
    const midpoint = new THREE.Vector3()

    for (let i = 0; i < this.visibleBondCount; i += 1) {
      const bond = this.organism.bonds[i]
      const start = this.atomPositions[bond.a]
      const end = this.atomPositions[bond.b]
      direction.subVectors(end, start)
      const length = direction.length()
      midpoint.addVectors(start, end).multiplyScalar(0.5)
      this.bondDummy.position.copy(midpoint)
      this.bondDummy.quaternion.setFromUnitVectors(UP, direction.normalize())
      const thickness = bond.cross ? 0.005 : 0.008
      this.bondDummy.scale.set(thickness, length, thickness)
      this.bondDummy.updateMatrix()
      this.bondMesh.setMatrixAt(i, this.bondDummy.matrix)
    }

    this.bondMesh.count = this.visibleBondCount
    this.bondMesh.instanceMatrix.needsUpdate = true
    this.visibleBranchCount = upperBound(this.organism.branches, this.growth)
  }

  updateSun(delta) {
    this.sunUniforms.uTime.value = this.elapsed
    this.sunUniforms.uEruption.value = this.eruption
    this.sunLight.intensity = 42 + Math.sin(this.elapsed * 1.7) * 4 + this.eruption * 38
    this.sunGroup.rotation.y += delta * 0.018

    this.coronae.forEach((sprite) => {
      const pulse = 1 + Math.sin(this.elapsed * 0.8 + sprite.userData.phase) * 0.025 + this.eruption * 0.16
      sprite.scale.setScalar(sprite.userData.baseScale * pulse)
      sprite.material.opacity = sprite.userData.baseOpacity * (0.9 + Math.sin(this.elapsed + sprite.userData.phase) * 0.1)
    })

    this.prominences.forEach((arc) => {
      arc.rotation.y += delta * arc.userData.speed
      arc.material.opacity = arc.userData.baseOpacity * (0.75 + Math.sin(this.elapsed * 1.2 + arc.userData.phase) * 0.25) + this.eruption * 0.12
    })

    if (this.eruption > 0) {
      const progress = 1 - this.eruption
      this.shockwave.visible = true
      this.shockwave.scale.setScalar(1 + progress * 5.5)
      this.shockwave.material.opacity = this.eruption * 0.52
      this.shockwave.quaternion.copy(this.camera.quaternion)
    } else {
      this.shockwave.visible = false
    }
  }

  updateNebulae(delta) {
    this.nebulaGroup.rotation.y += delta * 0.004
    this.nebulaGroup.children.forEach((sprite) => {
      const pulse = 1 + Math.sin(this.elapsed * 0.18 + sprite.userData.phase) * 0.08
      sprite.scale.setScalar(sprite.userData.baseScale * pulse)
      sprite.material.opacity = sprite.userData.baseOpacity * (0.8 + Math.sin(this.elapsed * 0.22 + sprite.userData.phase) * 0.2)
    })
  }

  setPaused(value) {
    this.paused = Boolean(value)
  }

  erupt() {
    if (this.disposed) return
    this.eruption = 1
    const count = this.compact ? 90 : 150
    for (let i = 0; i < count; i += 1) this.spawnParticle(true)
    this.options.onErupt?.()
  }

  regenerate(seed) {
    if (this.disposed) return
    this.seed = (seed ?? Math.floor(Math.random() * 0xffffffff)) >>> 0
    this.random = createRandom(this.seed ^ 0x9e3779b9)
    this.growth = 0
    this.elapsed = 0
    this.eruption = 0
    this.particles = []
    this.emissionAccumulator = 0
    this.buildOrganism()
  }

  handlePointerDown(event) {
    this.pointerStart = { x: event.clientX, y: event.clientY, time: performance.now() }
  }

  handlePointerUp(event) {
    if (!this.pointerStart) return
    const distance = Math.hypot(event.clientX - this.pointerStart.x, event.clientY - this.pointerStart.y)
    const duration = performance.now() - this.pointerStart.time
    this.pointerStart = null
    if (distance > 7 || duration > 350) return

    const bounds = this.renderer.domElement.getBoundingClientRect()
    this.pointer.set(
      ((event.clientX - bounds.left) / bounds.width) * 2 - 1,
      -((event.clientY - bounds.top) / bounds.height) * 2 + 1,
    )
    this.raycaster.setFromCamera(this.pointer, this.camera)
    if (this.raycaster.intersectObject(this.sunCore, false).length > 0) this.erupt()
  }

  handleControlStart() {
    this.interacting = true
    this.controls.autoRotate = false
  }

  handleControlEnd() {
    this.interacting = false
    this.lastInteraction = performance.now()
  }

  handleContextLost(event) {
    event.preventDefault()
    this.options.onError?.('Le contexte graphique WebGL a été interrompu.')
  }

  resize() {
    if (this.disposed) return
    const width = Math.max(1, this.container.clientWidth)
    const height = Math.max(1, this.container.clientHeight)
    this.camera.aspect = width / height
    this.camera.fov = width < 600 ? 52 : 44
    this.camera.updateProjectionMatrix()
    this.renderer.setSize(width, height, false)
    this.composer.setSize(width, height)
  }

  start() {
    this.lastTime = performance.now()
    this.statsTime = this.lastTime
    this.frameId = requestAnimationFrame(this.animate)
  }

  animate(now) {
    if (this.disposed) return
    const rawDelta = Math.max(0, (now - this.lastTime) / 1000)
    const delta = Math.min(0.05, rawDelta)
    const simulationDelta = this.paused ? 0 : delta
    this.lastTime = now

    if (simulationDelta > 0) {
      this.elapsed += simulationDelta
      this.growth = advanceGrowth(this.growth, simulationDelta)
      this.eruption = Math.max(0, this.eruption - simulationDelta * 0.42)
      this.starGroup.rotation.y += simulationDelta * 0.0015
    }

    this.controls.autoRotate = !this.reducedMotion
      && !this.paused
      && !this.interacting
      && now - this.lastInteraction > 3500
    this.controls.update()
    this.updateSun(simulationDelta)
    this.updateOrganism(simulationDelta)
    this.updateParticles(simulationDelta)
    this.updateNebulae(simulationDelta)
    this.composer.render()

    if (!this.ready) {
      this.ready = true
      this.options.onReady?.()
    }

    this.statsFrames += 1
    if (now - this.statsTime >= 250) {
      const fps = Math.round((this.statsFrames * 1000) / (now - this.statsTime))
      this.options.onStats?.({
        growth: this.growth,
        atoms: this.visibleAtomCount + this.particles.length,
        branches: this.visibleBranchCount,
        fps,
      })
      this.statsFrames = 0
      this.statsTime = now
    }

    this.frameId = requestAnimationFrame(this.animate)
  }

  dispose() {
    if (this.disposed) return
    this.disposed = true
    cancelAnimationFrame(this.frameId)
    this.resizeObserver.disconnect()
    this.renderer.domElement.removeEventListener('pointerdown', this.handlePointerDown)
    this.renderer.domElement.removeEventListener('pointerup', this.handlePointerUp)
    this.renderer.domElement.removeEventListener('webglcontextlost', this.handleContextLost)
    this.controls.removeEventListener('start', this.handleControlStart)
    this.controls.removeEventListener('end', this.handleControlEnd)
    this.controls.dispose()
    this.scene.traverse((child) => {
      child.geometry?.dispose()
      disposeMaterial(child.material)
    })
    this.composer.dispose()
    this.glowTexture.dispose()
    this.renderer.dispose()
    this.renderer.domElement.remove()
  }
}
