import { clamp01 } from './growth.js'

const MAX_BIRTH = 0.96

function clampBirth(value) {
  return Math.min(MAX_BIRTH, clamp01(value))
}

const ROOT_COLORS = [0xffd166, 0xff8c42, 0xfff1c7]
const BRANCH_COLORS = [0xffd166, 0x8be9fd, 0xb8a1ff, 0xff8c42]
const TIP_COLORS = [0x8be9fd, 0xb8a1ff, 0x7dd3fc, 0xffe6a7]

function add(a, b) {
  return [a[0] + b[0], a[1] + b[1], a[2] + b[2]]
}

function scale(vector, scalar) {
  return [vector[0] * scalar, vector[1] * scalar, vector[2] * scalar]
}

function normalize(vector) {
  const length = Math.hypot(vector[0], vector[1], vector[2]) || 1
  return scale(vector, 1 / length)
}

function cross(a, b) {
  return [
    a[1] * b[2] - a[2] * b[1],
    a[2] * b[0] - a[0] * b[2],
    a[0] * b[1] - a[1] * b[0],
  ]
}

function distanceSquared(a, b) {
  return (a[0] - b[0]) ** 2 + (a[1] - b[1]) ** 2 + (a[2] - b[2]) ** 2
}

function randomUnitVector(random) {
  const z = random() * 2 - 1
  const angle = random() * Math.PI * 2
  const radius = Math.sqrt(Math.max(0, 1 - z * z))
  return [radius * Math.cos(angle), radius * Math.sin(angle), z]
}

export function createRandom(seed) {
  let value = seed >>> 0
  return () => {
    value += 0x6d2b79f5
    let result = value
    result = Math.imul(result ^ (result >>> 15), result | 1)
    result ^= result + Math.imul(result ^ (result >>> 7), result | 61)
    return ((result ^ (result >>> 14)) >>> 0) / 4294967296
  }
}

function paletteForDepth(depth, random) {
  const palette = depth === 0 ? ROOT_COLORS : depth === 1 ? BRANCH_COLORS : TIP_COLORS
  return palette[Math.floor(random() * palette.length)]
}

function cellKey(x, y, z) {
  return `${x}:${y}:${z}`
}

export function generateOrganism(seed = 1, options = {}) {
  const {
    primaryBranches = 28,
    maxDepth = 3,
    maxAtoms = 1800,
  } = options
  const random = createRandom(seed)
  const atoms = []
  const bonds = []
  const branches = []
  let branchId = 0

  function addAtom(position, birth, branch, depth) {
    if (atoms.length >= maxAtoms) return -1
    const index = atoms.length
    atoms.push({
      position,
      birth: clampBirth(birth),
      branch,
      depth,
      size: 0.026 + random() * 0.032 - depth * 0.003,
      color: paletteForDepth(depth, random),
      phase: random() * Math.PI * 2,
    })
    return index
  }

  function addBond(a, b, birth) {
    if (a < 0 || b < 0 || a === b) return
    bonds.push({ a, b, birth: clampBirth(birth), cross: false })
  }

  function grow(start, direction, length, step, startBirth, span, depth, parentBranch = -1) {
    if (atoms.length >= maxAtoms) return -1

    const id = branchId
    branchId += 1
    branches.push({ id, parent: parentBranch, depth, birth: clampBirth(startBirth) })

    let position = [...start]
    let currentDirection = normalize(direction)
    let previous = -1
    let first = -1
    const axis = randomUnitVector(random)

    for (let i = 0; i < length; i += 1) {
      if (i > 0) {
        const radial = normalize(position)
        const swirl = cross(radial, axis)
        const jitter = randomUnitVector(random)
        currentDirection = normalize(add(
          add(scale(currentDirection, 0.72), scale(radial, 0.16 + depth * 0.03)),
          add(scale(swirl, 0.22), scale(jitter, 0.16)),
        ))
        position = add(position, scale(currentDirection, step * (0.75 + random() * 0.5)))
      }

      const progress = i / Math.max(1, length - 1)
      const birth = clampBirth(startBirth + span * progress)
      const current = addAtom(position, birth, id, depth)
      if (current < 0) break
      if (first < 0) first = current
      if (previous >= 0) addBond(previous, current, birth)

      const canBranch = depth < maxDepth
        && i > 3
        && i < length - 2
        && random() < 0.16
        && atoms.length < maxAtoms * 0.92

      if (canBranch) {
        const sideDirection = normalize(add(
          scale(currentDirection, 0.45),
          scale(randomUnitVector(random), 0.9),
        ))
        const childFirst = grow(
          add(position, scale(sideDirection, step * 0.45)),
          sideDirection,
          Math.max(5, Math.floor(length * (0.35 + random() * 0.3))),
          step * 0.88,
          birth + 0.015,
          Math.min(0.42, (1 - birth) * (0.55 + random() * 0.25)),
          depth + 1,
          id,
        )
        addBond(current, childFirst, birth + 0.02)
      }

      previous = current
    }

    return first
  }

  for (let root = 0; root < primaryBranches; root += 1) {
    const y = 1 - (root / Math.max(1, primaryBranches - 1)) * 2
    const radius = Math.sqrt(Math.max(0, 1 - y * y))
    const angle = root * 2.399963 + random() * 0.3
    const direction = normalize([
      Math.cos(angle) * radius,
      y * 0.82,
      Math.sin(angle) * radius,
    ])
    const start = scale(direction, 1.12 + random() * 0.12)
    grow(
      start,
      direction,
      14 + Math.floor(random() * 10),
      0.17 + random() * 0.07,
      random() * 0.07,
      0.48 + random() * 0.22,
      0,
    )
  }

  const grid = new Map()
  const cellSize = 0.38
  const links = new Set()
  let crossLinks = 0

  for (let index = 0; index < atoms.length && crossLinks < 90; index += 1) {
    const atom = atoms[index]
    const cell = atom.position.map((value) => Math.floor(value / cellSize))

    for (let x = cell[0] - 1; x <= cell[0] + 1; x += 1) {
      for (let y = cell[1] - 1; y <= cell[1] + 1; y += 1) {
        for (let z = cell[2] - 1; z <= cell[2] + 1; z += 1) {
          const candidates = grid.get(cellKey(x, y, z)) ?? []
          for (const other of candidates) {
            const a = atoms[other]
            const key = other < index ? `${other}:${index}` : `${index}:${other}`
            const separation = distanceSquared(atom.position, a.position)
            if (
              a.branch !== atom.branch
              && separation > 0.04
              && separation < cellSize * cellSize
              && !links.has(key)
              && random() < 0.12
            ) {
              bonds.push({
                a: other,
                b: index,
                birth: Math.max(atom.birth, a.birth) + 0.01,
                cross: true,
              })
              links.add(key)
              crossLinks += 1
              if (crossLinks >= 90) break
            }
          }
          if (crossLinks >= 90) break
        }
        if (crossLinks >= 90) break
      }
      if (crossLinks >= 90) break
    }

    const key = cellKey(cell[0], cell[1], cell[2])
    const candidates = grid.get(key) ?? []
    candidates.push(index)
    grid.set(key, candidates)
  }

  const order = atoms
    .map((_, index) => index)
    .sort((a, b) => atoms[a].birth - atoms[b].birth || a - b)
  const remap = new Map(order.map((oldIndex, newIndex) => [oldIndex, newIndex]))
  const sortedAtoms = order.map((index) => atoms[index])
  const sortedBonds = bonds
    .filter((bond) => remap.has(bond.a) && remap.has(bond.b) && bond.a !== bond.b)
    .map((bond) => ({
      a: remap.get(bond.a),
      b: remap.get(bond.b),
      birth: clampBirth(Math.max(bond.birth, atoms[bond.a].birth, atoms[bond.b].birth)),
      cross: bond.cross,
    }))
    .filter((bond) => bond.a !== bond.b)
    .sort((a, b) => a.birth - b.birth)

  return {
    seed: seed >>> 0,
    atoms: sortedAtoms,
    bonds: sortedBonds,
    branches: branches.sort((a, b) => a.birth - b.birth || a.id - b.id),
  }
}
