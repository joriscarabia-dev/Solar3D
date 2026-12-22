import { useEffect, useRef, useState } from 'react'
import * as THREE from 'three'
import {
  COSMIC_OBJECTS,
  MIN_LOG,
  MAX_LOG,
  SCALE_PRESETS,
  formatDistance,
  formatSize,
  formatLightTime,
  distanceConversions,
} from '../data/cosmicObjects'

const DECADES_VISIBLE = 5
const LANE_HEIGHT = 90

function makeLabelSprite(text, color = '#ffffff', fontSize = 28) {
  const canvas = document.createElement('canvas')
  const ctx = canvas.getContext('2d')
  const font = `${fontSize}px system-ui, sans-serif`
  ctx.font = font
  const width = Math.ceil(ctx.measureText(text).width) + 24
  canvas.width = width
  canvas.height = fontSize + 20
  const c = canvas.getContext('2d')
  c.font = font
  c.fillStyle = color
  c.textBaseline = 'middle'
  c.fillText(text, 12, canvas.height / 2)
  const texture = new THREE.CanvasTexture(canvas)
  texture.minFilter = THREE.LinearFilter
  const material = new THREE.SpriteMaterial({ map: texture, transparent: true, depthTest: false })
  const sprite = new THREE.Sprite(material)
  sprite.scale.set(canvas.width, canvas.height, 1)
  return sprite
}

function markerRadius(size) {
  const logSize = Math.log10(size)
  return Math.min(34, Math.max(5, 5 + Math.max(0, logSize - 6) * 1.4))
}

export default function DistanceExplorer() {
  const mountRef = useRef(null)
  const simRef = useRef({ center: 11.5, target: 11.5 })
  const selectedIdRef = useRef(null)
  const lastEdgesRef = useRef({ left: '', right: '' })
  const [sliderValue, setSliderValue] = useState(11.5)
  const [selected, setSelected] = useState(null)
  const [edgeLabels, setEdgeLabels] = useState({ left: '', right: '' })

  useEffect(() => {
    const mount = mountRef.current
    if (!mount) return undefined

    const scene = new THREE.Scene()
    const camera = new THREE.OrthographicCamera(-1, 1, 1, -1, 0.1, 1000)
    camera.position.z = 10
    const renderer = new THREE.WebGLRenderer({ antialias: true, alpha: true })
    renderer.setPixelRatio(window.devicePixelRatio)
    mount.appendChild(renderer.domElement)

    let width = mount.clientWidth
    let height = 420

    const applySize = () => {
      width = mount.clientWidth
      renderer.setSize(width, height)
      camera.left = -width / 2
      camera.right = width / 2
      camera.top = height / 2
      camera.bottom = -height / 2
      camera.updateProjectionMatrix()
    }
    applySize()
    const resizeObserver = new ResizeObserver(applySize)
    resizeObserver.observe(mount)

    const xForLog = (log) => (log - simRef.current.center) * (width / DECADES_VISIBLE)

    const tickGroup = new THREE.Group()
    scene.add(tickGroup)
    const ticks = []
    for (let e = MIN_LOG; e <= MAX_LOG; e += 1) {
      const line = new THREE.Line(
        new THREE.BufferGeometry().setFromPoints([
          new THREE.Vector3(0, -height / 2 + 46, 0),
          new THREE.Vector3(0, height / 2 - 10, 0),
        ]),
        new THREE.LineBasicMaterial({ color: 0x2a3550, transparent: true, opacity: 0.7 }),
      )
      const label = makeLabelSprite(`10^${e} m`, '#5f7099', 20)
      label.position.y = -height / 2 + 26
      tickGroup.add(line)
      tickGroup.add(label)
      ticks.push({ log: e, line, label })
    }

    const markers = []
    COSMIC_OBJECTS.forEach((obj) => {
      const log = Math.log10(obj.distance)
      const radius = markerRadius(obj.size)
      const mesh = new THREE.Mesh(
        new THREE.CircleGeometry(radius, 40),
        new THREE.MeshBasicMaterial({ color: new THREE.Color(obj.color) }),
      )
      mesh.position.y = ((obj.lane ?? 1) - 1) * LANE_HEIGHT + 20
      mesh.userData.objectId = obj.id
      const label = makeLabelSprite(obj.name, obj.color, 22)
      label.position.y = mesh.position.y + radius + 18
      scene.add(mesh)
      scene.add(label)
      markers.push({ obj, log, mesh, label, radius })
    })

    const originLabel = makeLabelSprite('Terre — point de départ', '#7dfcbb', 22)
    originLabel.position.y = -height / 2 + 70
    scene.add(originLabel)
    const originDot = new THREE.Mesh(
      new THREE.CircleGeometry(6, 24),
      new THREE.MeshBasicMaterial({ color: new THREE.Color('#7dfcbb') }),
    )
    originDot.position.y = originLabel.position.y - 24
    scene.add(originDot)

    const highlight = new THREE.Mesh(
      new THREE.RingGeometry(1, 1.25, 48),
      new THREE.MeshBasicMaterial({ color: 0xffffff, transparent: true, opacity: 0.9, side: THREE.DoubleSide }),
    )
    highlight.visible = false
    scene.add(highlight)

    const raycaster = new THREE.Raycaster()
    const pointer = new THREE.Vector2()

    const pick = (event) => {
      const rect = renderer.domElement.getBoundingClientRect()
      pointer.x = ((event.clientX - rect.left) / rect.width) * 2 - 1
      pointer.y = -((event.clientY - rect.top) / rect.height) * 2 + 1
      raycaster.setFromCamera(pointer, camera)
      const hits = raycaster.intersectObjects(markers.map((m) => m.mesh))
      return hits.length > 0 ? hits[0].object.userData.objectId : null
    }

    const onClick = (event) => {
      const id = pick(event)
      if (id) {
        selectedIdRef.current = id
        setSelected(COSMIC_OBJECTS.find((o) => o.id === id))
      }
    }
    const onMove = (event) => {
      renderer.domElement.style.cursor = pick(event) ? 'pointer' : 'default'
    }
    renderer.domElement.addEventListener('click', onClick)
    renderer.domElement.addEventListener('pointermove', onMove)

    let animationId
    const render = () => {
      const sim = simRef.current
      sim.center += (sim.target - sim.center) * 0.12
      const ppd = width / DECADES_VISIBLE

      ticks.forEach(({ log, line, label }) => {
        const x = (log - sim.center) * ppd
        line.position.x = x
        label.position.x = x
        const visible = Math.abs(x) < width / 2 + 40
        line.visible = visible
        label.visible = visible
      })

      markers.forEach(({ log, mesh, label }) => {
        const x = (log - sim.center) * ppd
        mesh.position.x = x
        label.position.x = x
        const visible = Math.abs(x) < width / 2 + 200
        mesh.visible = visible
        label.visible = visible
      })

      originLabel.position.x = (0 - sim.center) * ppd
      originDot.position.x = originLabel.position.x
      originLabel.visible = Math.abs(originLabel.position.x) < width / 2 + 200
      originDot.visible = originLabel.visible

      const active = markers.find((m) => m.obj.id === selectedIdRef.current)
      if (active && active.mesh.visible) {
        highlight.visible = true
        highlight.position.copy(active.mesh.position)
        const r = active.radius + 6
        highlight.scale.set(r, r, 1)
      } else {
        highlight.visible = false
      }

      const edges = {
        left: formatDistance(10 ** (sim.center - DECADES_VISIBLE / 2)),
        right: formatDistance(10 ** (sim.center + DECADES_VISIBLE / 2)),
      }
      if (edges.left !== lastEdgesRef.current.left || edges.right !== lastEdgesRef.current.right) {
        lastEdgesRef.current = edges
        setEdgeLabels(edges)
      }

      renderer.render(scene, camera)
      animationId = requestAnimationFrame(render)
    }
    render()

    return () => {
      cancelAnimationFrame(animationId)
      resizeObserver.disconnect()
      renderer.domElement.removeEventListener('click', onClick)
      renderer.domElement.removeEventListener('pointermove', onMove)
      scene.traverse((child) => {
        if (child.geometry) child.geometry.dispose()
        if (child.material) {
          if (child.material.map) child.material.map.dispose()
          child.material.dispose()
        }
      })
      renderer.dispose()
      mount.removeChild(renderer.domElement)
    }
  }, [])

  useEffect(() => {
    simRef.current.target = sliderValue
  }, [sliderValue])

  return (
    <section className="explorer">
      <p className="panel-intro">
        Chaque graduation correspond à une puissance de 10 en mètres. Faites glisser le curseur pour
        zoomer sur les échelles, des objets proches jusqu’à l’horizon de l’Univers observable, puis
        cliquez sur un astre pour afficher sa fiche. Les tailles des marqueurs suivent une échelle
        logarithmique : elles ne sont pas proportionnelles aux distances.
      </p>

      <div className="preset-row">
        {SCALE_PRESETS.map((preset) => (
          <button
            key={preset.label}
            type="button"
            className="preset-button"
            onClick={() => setSliderValue(preset.log)}
          >
            {preset.label}
          </button>
        ))}
      </div>

      <div ref={mountRef} className="scene" style={{ height: 420 }} />

      <div className="slider-row">
        <span className="edge-label">{edgeLabels.left}</span>
        <input
          type="range"
          min={MIN_LOG}
          max={MAX_LOG}
          step={0.05}
          value={sliderValue}
          onChange={(event) => setSliderValue(Number(event.target.value))}
          aria-label="Échelle de distance (logarithme en mètres)"
        />
        <span className="edge-label">{edgeLabels.right}</span>
      </div>

      {selected && (
        <article className="info-card" style={{ borderColor: selected.color }}>
          <h3 style={{ color: selected.color }}>{selected.name}</h3>
          <p>{selected.description}</p>
          <dl className="info-grid">
            <div>
              <dt>Distance</dt>
              <dd>{formatDistance(selected.distance)}</dd>
            </div>
            <div>
              <dt>Taille</dt>
              <dd>{formatSize(selected.size)}</dd>
            </div>
            <div>
              <dt>Temps de trajet de la lumière</dt>
              <dd>{formatLightTime(selected.distance)}</dd>
            </div>
          </dl>
          <table className="conversion-table">
            <tbody>
              {distanceConversions(selected.distance).map((row) => (
                <tr key={row.label}>
                  <th>{row.label}</th>
                  <td>{row.value}</td>
                </tr>
              ))}
            </tbody>
          </table>
          <button
            type="button"
            className="preset-button"
            onClick={() => {
              selectedIdRef.current = null
              setSelected(null)
            }}
          >
            Fermer la fiche
          </button>
        </article>
      )}
    </section>
  )
}
