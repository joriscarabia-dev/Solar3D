import test from 'node:test'
import assert from 'node:assert/strict'
import { advanceGrowth, clamp01, getGrowthStage } from '../src/simulation/growth.js'

test('clamp01 limite les valeurs à l’intervalle [0, 1]', () => {
  assert.equal(clamp01(-0.5), 0)
  assert.equal(clamp01(0.4), 0.4)
  assert.equal(clamp01(2), 1)
  assert.equal(clamp01(Number.NaN), 0)
})

test('getGrowthStage sélectionne les étapes à leurs seuils', () => {
  assert.equal(getGrowthStage(0).name, 'Germination')
  assert.equal(getGrowthStage(0.16).name, 'Fusion')
  assert.equal(getGrowthStage(0.36).name, 'Ramification')
  assert.equal(getGrowthStage(0.58).name, 'Expansion')
  assert.equal(getGrowthStage(0.8).name, 'Rayonnement')
  assert.equal(getGrowthStage(1).progress, 1)
  assert.equal(getGrowthStage(1).nextName, null)
})

test('advanceGrowth fait progresser puis plafonne la croissance', () => {
  assert.equal(advanceGrowth(0.2, 2, 0.1), 0.4)
  assert.equal(advanceGrowth(0.95, 2, 0.1), 1)
  assert.equal(advanceGrowth(0.4, 0, 0.1), 0.4)
  assert.equal(advanceGrowth(0.4, -1, 0.1), 0.4)
  assert.equal(advanceGrowth(0.4, Number.NaN, 0.1), 0.4)
})
