export const AU = 1.496e11
export const LY = 9.461e15
export const C = 299792458

export const COSMIC_OBJECTS = [
  {
    id: 'iss',
    name: 'Station spatiale internationale',
    distance: 4.2e5,
    size: 109,
    color: '#9fd8ff',
    lane: 1,
    description:
      "L'ISS orbite à environ 420 km d'altitude. C'est l'objet habité le plus proche de nous : la lumière n'a besoin que de quelques millisecondes pour nous en parvenir.",
  },
  {
    id: 'moon',
    name: 'Lune',
    distance: 3.844e8,
    size: 3.475e6,
    color: '#e8e8e8',
    lane: 0,
    description:
      'Notre satellite naturel, à environ 384 000 km. La lumière met un peu plus d’une seconde pour faire le trajet Terre–Lune.',
  },
  {
    id: 'sun',
    name: 'Soleil',
    distance: AU,
    size: 1.391e9,
    color: '#ffd76a',
    lane: 2,
    description:
      'Notre étoile, à 1 unité astronomique (UA). Sa lumière met environ 8 minutes et 20 secondes pour nous atteindre : nous voyons le Soleil tel qu’il était il y a 8 minutes.',
  },
  {
    id: 'neptune',
    name: 'Neptune',
    distance: 4.5e12,
    size: 4.96e7,
    color: '#6a8dff',
    lane: 0,
    description:
      'La planète la plus éloignée du Système solaire, à environ 30 UA. La lumière du Soleil met plus de 4 heures pour l’atteindre.',
  },
  {
    id: 'voyager1',
    name: 'Voyager 1',
    distance: 2.53e13,
    size: 20,
    color: '#ffb36a',
    lane: 1,
    description:
      'La sonde humaine la plus lointaine (lancée en 1977), à plus de 160 UA. Ses signaux radio mettent plus de 22 heures à nous parvenir.',
  },
  {
    id: 'oort',
    name: 'Nuage d’Oort (limite externe)',
    distance: 1.5e16,
    size: 2e16,
    color: '#8fa8c8',
    lane: 2,
    description:
      'Enveloppe hypothétique de comètes entourant le Système solaire, jusqu’à environ 100 000 UA. C’est la frontière gravitationnelle du domaine du Soleil.',
  },
  {
    id: 'proxima',
    name: 'Proxima du Centaure',
    distance: 4.017e16,
    size: 4.3e8,
    color: '#ff9d7a',
    lane: 0,
    description:
      'L’étoile la plus proche du Soleil, à 4,24 années-lumière. Elle fait partie du système triple Alpha Centauri et possède au moins deux exoplanètes.',
  },
  {
    id: 'sirius',
    name: 'Sirius',
    distance: 8.15e16,
    size: 2.36e9,
    color: '#cfe4ff',
    lane: 1,
    description:
      'L’étoile la plus brillante du ciel nocturne, à 8,6 années-lumière. C’est une étoile binaire avec une naine blanche, Sirius B.',
  },
  {
    id: 'betelgeuse',
    name: 'Bételgeuse',
    distance: 5.2e18,
    size: 1.1e12,
    color: '#ff7a5c',
    lane: 2,
    description:
      'Supergéante rouge de la constellation d’Orion, à environ 550 années-lumière. Si elle remplaçait le Soleil, elle engloutirait l’orbite de Jupiter. Elle explosera en supernova un jour.',
  },
  {
    id: 'orion',
    name: 'Nébuleuse d’Orion',
    distance: 1.27e19,
    size: 2.3e17,
    color: '#d68aff',
    lane: 0,
    description:
      'Pouponnière d’étoiles visible à l’œil nu dans la constellation d’Orion, à environ 1 340 années-lumière. Son spectre est dominé par les raies de l’hydrogène et de l’oxygène.',
  },
  {
    id: 'crab',
    name: 'Nébuleuse du Crabe',
    distance: 6.15e19,
    size: 1.04e17,
    color: '#ff9d9d',
    lane: 1,
    description:
      'Restant de la supernova observée en 1054 par les astronomes chinois, à environ 6 500 années-lumière. Son spectre continu révèle un rayonnement synchrotron.',
  },
  {
    id: 'sgra',
    name: 'Centre de la Voie lactée (Sagittarius A*)',
    distance: 2.46e20,
    size: 2.4e10,
    color: '#ffd76a',
    lane: 2,
    description:
      'Le trou noir supermassif au cœur de notre Galaxie, à environ 26 000 années-lumière. Son ombre a été imagée en 2022 par la collaboration Event Horizon Telescope.',
  },
  {
    id: 'lmc',
    name: 'Grand Nuage de Magellan',
    distance: 1.54e21,
    size: 1.3e20,
    color: '#9fd8ff',
    lane: 0,
    description:
      'Galaxie satellite de la Voie lactée, à environ 163 000 années-lumière. On y trouve la nébuleuse de la Tarentule, la région de formation d’étoiles la plus active du Groupe local.',
  },
  {
    id: 'andromeda',
    name: 'Galaxie d’Andromède (M31)',
    distance: 2.4e22,
    size: 2.08e21,
    color: '#c8b8ff',
    lane: 1,
    description:
      'La grande galaxie spirale la plus proche, à 2,5 millions d’années-lumière. Elle se rapproche de nous et fusionnera avec la Voie lactée dans environ 4 milliards d’années.',
  },
  {
    id: 'virgo',
    name: 'Amas de la Vierge',
    distance: 5.1e23,
    size: 1.4e23,
    color: '#8affd6',
    lane: 2,
    description:
      'Amas d’environ 1 500 galaxies au cœur du superamas local, à environ 54 millions d’années-lumière. Sa gravité domine les mouvements des galaxies voisines.',
  },
  {
    id: 'laniakea',
    name: 'Laniakea (notre superamas)',
    distance: 2.4e24,
    size: 4.9e24,
    color: '#8affc8',
    lane: 0,
    description:
      'Le superamas de galaxies auquel appartient la Voie lactée, défini en 2014. Il s’étend sur environ 520 millions d’années-lumière et contient la masse de 100 millions de milliards de Soleils. Son nom signifie « ciel immense » en hawaiien.',
  },
  {
    id: 'horizon',
    name: 'Horizon de l’Univers observable',
    distance: 4.4e26,
    size: 8.8e26,
    color: '#ffffff',
    lane: 1,
    description:
      'La limite de ce que nous pouvons observer, à 46,5 milliards d’années-lumière. Au-delà, la lumière n’a pas eu le temps de nous parvenir depuis le Big Bang, il y a 13,8 milliards d’années.',
  },
]

const number = (value, digits = 2) =>
  value.toLocaleString('fr-FR', { maximumFractionDigits: digits })

export function formatDistance(d) {
  if (d < 1e3) return `${number(d, 0)} m`
  if (d < 1e10) return `${number(d / 1e3, 0)} km`
  if (d < 1e14) return `${number(d / AU, 1)} UA`
  const ly = d / LY
  if (ly < 1e3) return `${number(ly, 2)} al`
  if (ly < 1e6) return `${number(ly, 0)} al`
  if (ly < 1e9) return `${number(ly / 1e6, 2)} millions d’al`
  return `${number(ly / 1e9, 1)} milliards d’al`
}

export function formatSize(d) {
  if (d < 1e3) return `${number(d, 0)} m`
  if (d < 1e10) return `${number(d / 1e3, 0)} km`
  if (d < 1e14) return `${number(d / AU, 2)} UA`
  const ly = d / LY
  if (ly < 1e3) return `${number(ly, 1)} al`
  if (ly < 1e6) return `${number(ly, 0)} al`
  if (ly < 1e9) return `${number(ly / 1e6, 1)} millions d’al`
  return `${number(ly / 1e9, 1)} milliards d’al`
}

export function formatLightTime(d) {
  const seconds = d / C
  if (seconds < 1) {
    const ms = number(seconds * 1000, 0)
    return `${ms} ${ms === '1' ? 'milliseconde' : 'millisecondes'}`
  }
  if (seconds < 120) return `${number(seconds, 1)} secondes`
  if (seconds < 7200) return `${number(seconds / 60, 1)} minutes`
  if (seconds < 172800) return `${number(seconds / 3600, 1)} heures`
  const years = d / LY
  if (years < 1e3) return `${number(years, 1)} ans`
  if (years < 1e6) return `${number(years, 0)} ans`
  if (years < 1e9) return `${number(years / 1e6, 2)} millions d’années`
  return `${number(years / 1e9, 2)} milliards d’années`
}

export function distanceConversions(d) {
  return [
    { label: 'mètres', value: `${number(d, 0)} m` },
    { label: 'kilomètres', value: `${number(d / 1e3, 0)} km` },
    { label: 'unités astronomiques', value: `${number(d / AU, 3)} UA` },
    { label: 'années-lumière', value: `${number(d / LY, 4)} al` },
  ]
}

export const SCALE_PRESETS = [
  { label: 'Système solaire', log: 11.5 },
  { label: 'Étoiles voisines', log: 16.8 },
  { label: 'Voie lactée', log: 20.5 },
  { label: 'Galaxies voisines', log: 22.4 },
  { label: 'Amas et superamas', log: 24.2 },
  { label: 'Univers observable', log: 26.4 },
]

export const MIN_LOG = 0
export const MAX_LOG = 27
