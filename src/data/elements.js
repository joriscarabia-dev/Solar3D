export const RANGES = [
  { id: 'uv', label: 'Ultraviolet', min: 100, max: 400, unit: 'nm' },
  { id: 'visible', label: 'Visible', min: 380, max: 780, unit: 'nm' },
  { id: 'ir', label: 'Infrarouge proche', min: 780, max: 2500, unit: 'nm' },
  { id: 'all', label: 'UV → IR', min: 100, max: 2500, unit: 'nm' },
]

export const ELEMENTS = [
  {
    id: 'H',
    symbol: 'H',
    name: 'Hydrogène',
    color: '#ff8a8a',
    summary:
      "L'élément le plus abondant de l'Univers. Ses raies de la série de Balmer (Hα, Hβ…) sont les plus utilisées pour identifier les nébuleuses et mesurer les distances galactiques.",
    lines: [
      { lambda: 121.6, intensity: 0.9, transition: 'Lyman-α (UV)' },
      { lambda: 397.0, intensity: 0.35, transition: 'Hε (Balmer)' },
      { lambda: 410.2, intensity: 0.45, transition: 'Hδ (Balmer)' },
      { lambda: 434.0, intensity: 0.6, transition: 'Hγ (Balmer)' },
      { lambda: 486.1, intensity: 0.8, transition: 'Hβ (Balmer)' },
      { lambda: 656.3, intensity: 1.0, transition: 'Hα (Balmer)' },
      { lambda: 1281.8, intensity: 0.5, transition: 'Paβ (Paschen, IR)' },
      { lambda: 1875.6, intensity: 0.6, transition: 'Paα (Paschen, IR)' },
      { lambda: 2166.1, intensity: 0.4, transition: 'Brγ (Brackett, IR)' },
    ],
  },
  {
    id: 'He',
    symbol: 'He',
    name: 'Hélium',
    color: '#ffd76a',
    summary:
      'Découvert dans le spectre du Soleil en 1868 avant d’être trouvé sur Terre. La raie à 587,6 nm (D3) est caractéristique des étoiles chaudes et des nébuleuses.',
    lines: [
      { lambda: 388.9, intensity: 0.5, transition: 'He I' },
      { lambda: 447.1, intensity: 0.7, transition: 'He I' },
      { lambda: 471.3, intensity: 0.4, transition: 'He I' },
      { lambda: 501.6, intensity: 0.5, transition: 'He I' },
      { lambda: 587.6, intensity: 0.9, transition: 'He I D3' },
      { lambda: 667.8, intensity: 0.5, transition: 'He I' },
      { lambda: 706.5, intensity: 0.6, transition: 'He I' },
      { lambda: 728.1, intensity: 0.4, transition: 'He I' },
    ],
  },
  {
    id: 'C',
    symbol: 'C',
    name: 'Carbone',
    color: '#a6e0b7',
    summary:
      'Élément clé de la chimie du vivant, forgé dans le cœur des étoiles. Ses raies UV (C IV) trahissent les vents des étoiles massives et les quasars lointains.',
    lines: [
      { lambda: 154.8, intensity: 0.8, transition: 'C IV (UV)' },
      { lambda: 155.1, intensity: 0.8, transition: 'C IV (UV)' },
      { lambda: 190.9, intensity: 0.6, transition: 'C III] (UV)' },
      { lambda: 426.7, intensity: 0.5, transition: 'C II' },
    ],
  },
  {
    id: 'N',
    symbol: 'N',
    name: 'Azote',
    color: '#a6c8ff',
    summary:
      'Ses raies interdites [N II], proches de Hα, sont un traceur classique des régions H II et permettent, avec l’oxygène, de diagnostiquer la chimie des nébuleuses.',
    lines: [
      { lambda: 575.5, intensity: 0.3, transition: '[N II] aurorale' },
      { lambda: 654.8, intensity: 0.7, transition: '[N II]' },
      { lambda: 658.3, intensity: 1.0, transition: '[N II]' },
    ],
  },
  {
    id: 'O',
    symbol: 'O',
    name: 'Oxygène',
    color: '#8affd6',
    summary:
      'La raie verte [O III] à 500,7 nm domine le spectre de nombreuses nébuleuses planétaires. Le doublet [O II] à 372,7 nm sert à mesurer la formation d’étoiles dans les galaxies lointaines.',
    lines: [
      { lambda: 372.7, intensity: 0.7, transition: '[O II] (doublet)' },
      { lambda: 372.9, intensity: 0.7, transition: '[O II] (doublet)' },
      { lambda: 436.3, intensity: 0.3, transition: '[O III] aurorale' },
      { lambda: 495.9, intensity: 0.8, transition: '[O III]' },
      { lambda: 500.7, intensity: 1.0, transition: '[O III]' },
      { lambda: 630.0, intensity: 0.5, transition: '[O I]' },
      { lambda: 636.4, intensity: 0.3, transition: '[O I]' },
      { lambda: 777.2, intensity: 0.5, transition: 'O I (triplet)' },
      { lambda: 777.4, intensity: 0.5, transition: 'O I (triplet)' },
      { lambda: 777.5, intensity: 0.5, transition: 'O I (triplet)' },
    ],
  },
  {
    id: 'Ne',
    symbol: 'Ne',
    name: 'Néon',
    color: '#ff9d5c',
    summary:
      'Célèbre pour les enseignes lumineuses : sous basse pression, il émet une lueur orange-rouge caractéristique due à de nombreuses raies dans le rouge.',
    lines: [
      { lambda: 585.2, intensity: 0.6, transition: 'Ne I' },
      { lambda: 588.2, intensity: 0.6, transition: 'Ne I' },
      { lambda: 594.5, intensity: 0.7, transition: 'Ne I' },
      { lambda: 603.0, intensity: 0.6, transition: 'Ne I' },
      { lambda: 607.4, intensity: 0.7, transition: 'Ne I' },
      { lambda: 614.3, intensity: 0.8, transition: 'Ne I' },
      { lambda: 616.4, intensity: 0.7, transition: 'Ne I' },
      { lambda: 621.7, intensity: 0.6, transition: 'Ne I' },
      { lambda: 633.4, intensity: 0.8, transition: 'Ne I' },
      { lambda: 638.3, intensity: 0.9, transition: 'Ne I' },
      { lambda: 650.7, intensity: 0.7, transition: 'Ne I' },
      { lambda: 703.2, intensity: 0.8, transition: 'Ne I' },
    ],
  },
  {
    id: 'Na',
    symbol: 'Na',
    name: 'Sodium',
    color: '#ffe08a',
    summary:
      'Son doublet D (589,0 et 589,6 nm) est l’une des signatures les plus célèbres : il colore les lampadaires en orange et révèle la présence de sodium dans les atmosphères planétaires et cométaires.',
    lines: [
      { lambda: 589.0, intensity: 1.0, transition: 'Na I D2' },
      { lambda: 589.6, intensity: 0.9, transition: 'Na I D1' },
    ],
  },
  {
    id: 'Mg',
    symbol: 'Mg',
    name: 'Magnésium',
    color: '#9dff8a',
    summary:
      'Le triplet b vers 517 nm est visible dans le spectre du Soleil. Les raies Mg II h et k dans l’UV sont de puissants traceurs des vents stellaires et du milieu intergalactique.',
    lines: [
      { lambda: 279.6, intensity: 0.8, transition: 'Mg II k (UV)' },
      { lambda: 280.3, intensity: 0.8, transition: 'Mg II h (UV)' },
      { lambda: 516.7, intensity: 0.7, transition: 'Mg I b1' },
      { lambda: 517.3, intensity: 0.8, transition: 'Mg I b2' },
      { lambda: 518.4, intensity: 0.7, transition: 'Mg I b3' },
    ],
  },
  {
    id: 'Ca',
    symbol: 'Ca',
    name: 'Calcium',
    color: '#c8b8ff',
    summary:
      'Les raies H et K du calcium ionisé sont les raies d’absorption les plus profondes du spectre solaire. Le triplet infrared vers 850–866 nm sert à mesurer la vitesse des étoiles.',
    lines: [
      { lambda: 393.4, intensity: 1.0, transition: 'Ca II K' },
      { lambda: 396.8, intensity: 0.9, transition: 'Ca II H' },
      { lambda: 422.7, intensity: 0.6, transition: 'Ca I' },
      { lambda: 849.8, intensity: 0.6, transition: 'Ca II (triplet IR)' },
      { lambda: 854.2, intensity: 0.8, transition: 'Ca II (triplet IR)' },
      { lambda: 866.2, intensity: 0.7, transition: 'Ca II (triplet IR)' },
    ],
  },
  {
    id: 'Fe',
    symbol: 'Fe',
    name: 'Fer',
    color: '#d6c8a6',
    summary:
      'Avec des milliers de raies, le fer est le grand « pollueur » des spectres stellaires : il sert à mesurer la métallicité des étoiles, c’est-à-dire leur enrichissement en éléments lourds.',
    lines: [
      { lambda: 234.3, intensity: 0.6, transition: 'Fe II (UV)' },
      { lambda: 259.9, intensity: 0.7, transition: 'Fe II (UV)' },
      { lambda: 372.0, intensity: 0.7, transition: 'Fe I' },
      { lambda: 373.5, intensity: 0.7, transition: 'Fe I' },
      { lambda: 426.0, intensity: 0.6, transition: 'Fe I' },
      { lambda: 438.4, intensity: 0.8, transition: 'Fe I' },
      { lambda: 527.0, intensity: 0.8, transition: 'Fe I' },
      { lambda: 532.8, intensity: 0.6, transition: 'Fe I' },
      { lambda: 537.1, intensity: 0.6, transition: 'Fe I' },
    ],
  },
]
