import test from 'node:test'
import assert from 'node:assert/strict'
import { createRandom, generateOrganism } from '../src/simulation/organism.js'

const SMALL_OPTIONS = { primaryBranches: 7, maxDepth: 2, maxAtoms: 350 }

test('createRandom produit une séquence reproductible', () => {
  const first = createRandom(123)
  const second = createRandom(123)
  const firstValues = Array.from({ length: 20 }, () => first())
  const secondValues = Array.from({ length: 20 }, () => second())
  assert.deepEqual(firstValues, secondValues)
  assert.ok(firstValues.every((value) => value >= 0 && value < 1))
})

test('generateOrganism est déterministe pour une même graine', () => {
  const first = generateOrganism(42, SMALL_OPTIONS)
  const second = generateOrganism(42, SMALL_OPTIONS)
  assert.deepEqual(first, second)
})

test('des graines différentes produisent des organismes différents', () => {
  const first = generateOrganism(42, SMALL_OPTIONS)
  const second = generateOrganism(43, SMALL_OPTIONS)
  assert.notDeepEqual(first.atoms.map((atom) => atom.position), second.atoms.map((atom) => atom.position))
})

test('les atomes et les branches sont triés par date de naissance', () => {
  const organism = generateOrganism(7, SMALL_OPTIONS)
  assert.ok(organism.atoms.length > 30)
  assert.ok(organism.branches.length >= 7)

  for (let i = 1; i < organism.atoms.length; i += 1) {
    assert.ok(organism.atoms[i].birth >= organism.atoms[i - 1].birth)
  }
  for (let i = 1; i < organism.branches.length; i += 1) {
    assert.ok(organism.branches[i].birth >= organism.branches[i - 1].birth)
  }
})

test('les positions, tailles et couleurs des atomes sont valides', () => {
  const organism = generateOrganism(99, SMALL_OPTIONS)
  for (const atom of organism.atoms) {
    assert.equal(atom.position.length, 3)
    assert.ok(atom.position.every(Number.isFinite))
    assert.ok(atom.birth >= 0 && atom.birth <= 1)
    assert.ok(atom.size > 0)
    assert.ok(Number.isInteger(atom.color))
    assert.ok(Number.isFinite(atom.phase))
  }
})

test('les liens référencent des atomes existants et respectent leur naissance', () => {
  const organism = generateOrganism(11, SMALL_OPTIONS)
  assert.ok(organism.bonds.length > 20)

  for (let i = 0; i < organism.bonds.length; i += 1) {
    const bond = organism.bonds[i]
    assert.ok(Number.isInteger(bond.a) && bond.a >= 0 && bond.a < organism.atoms.length)
    assert.ok(Number.isInteger(bond.b) && bond.b >= 0 && bond.b < organism.atoms.length)
    assert.notEqual(bond.a, bond.b)
    assert.ok(bond.birth >= organism.atoms[bond.a].birth)
    assert.ok(bond.birth >= organism.atoms[bond.b].birth)
    if (i > 0) assert.ok(bond.birth >= organism.bonds[i - 1].birth)
  }
})

test('la limite d’atomes est respectée sans liens invalides', () => {
  const organism = generateOrganism(5, { primaryBranches: 30, maxDepth: 3, maxAtoms: 80 })
  assert.ok(organism.atoms.length <= 80)
  assert.ok(organism.atoms.length > 0)
  assert.ok(organism.bonds.every((bond) => (
    bond.a >= 0 && bond.a < organism.atoms.length
    && bond.b >= 0 && bond.b < organism.atoms.length
  )))
})

test('tous les atomes ont le temps de devenir visibles avant 100 %', () => {
  const organism = generateOrganism(2025, { primaryBranches: 30, maxDepth: 3, maxAtoms: 1800 })
  assert.ok(organism.atoms.every((atom) => atom.birth <= 0.96))
  assert.ok(organism.bonds.every((bond) => bond.birth <= 0.96))
  assert.ok(organism.branches.every((branch) => branch.birth <= 0.96))
})

test('les liens parent-enfant ont une longueur non nulle', () => {
  const organism = generateOrganism(77, SMALL_OPTIONS)
  const zeroLengthBonds = organism.bonds.filter((bond) => {
    const a = organism.atoms[bond.a].position
    const b = organism.atoms[bond.b].position
    return Math.hypot(a[0] - b[0], a[1] - b[1], a[2] - b[2]) === 0
  })
  assert.deepEqual(zeroLengthBonds, [])
})
