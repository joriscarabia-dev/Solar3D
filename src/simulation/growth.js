export const GROWTH_STAGES = Object.freeze([
  { min: 0, name: 'Germination', detail: 'Le noyau s’éveille' },
  { min: 0.16, name: 'Fusion', detail: 'Les premiers atomes se lient' },
  { min: 0.36, name: 'Ramification', detail: 'Les chaînes explorent le champ' },
  { min: 0.58, name: 'Expansion', detail: 'La couronne organique s’étend' },
  { min: 0.8, name: 'Rayonnement', detail: 'L’organisme atteint sa pleine lumière' },
])

export function clamp01(value) {
  if (!Number.isFinite(value)) return 0
  return Math.min(1, Math.max(0, value))
}

export function getGrowthStage(growth) {
  const value = clamp01(growth)
  let index = 0

  for (let i = 1; i < GROWTH_STAGES.length; i += 1) {
    if (value >= GROWTH_STAGES[i].min) index = i
  }

  const stage = GROWTH_STAGES[index]
  const next = GROWTH_STAGES[index + 1]
  const span = next ? next.min - stage.min : 1 - stage.min
  const progress = next ? clamp01((value - stage.min) / span) : 1

  return { ...stage, index, progress, nextName: next?.name ?? null }
}

export function advanceGrowth(growth, deltaSeconds, rate = 0.018) {
  if (!Number.isFinite(deltaSeconds) || deltaSeconds <= 0) return clamp01(growth)
  return clamp01(clamp01(growth) + deltaSeconds * rate)
}
