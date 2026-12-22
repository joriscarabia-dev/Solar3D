export function wavelengthToRGB(wl) {
  let r = 0
  let g = 0
  let b = 0
  if (wl >= 380 && wl < 440) {
    r = -(wl - 440) / (440 - 380)
    b = 1
  } else if (wl < 490) {
    g = (wl - 440) / (490 - 440)
    b = 1
  } else if (wl < 510) {
    g = 1
    b = -(wl - 510) / (510 - 490)
  } else if (wl < 580) {
    r = (wl - 510) / (580 - 510)
    g = 1
  } else if (wl < 645) {
    r = 1
    g = -(wl - 645) / (645 - 580)
  } else if (wl <= 780) {
    r = 1
  }

  let factor = 1
  if (wl >= 380 && wl < 420) factor = 0.3 + (0.7 * (wl - 380)) / (420 - 380)
  else if (wl > 700 && wl <= 780) factor = 0.3 + (0.7 * (780 - wl)) / (780 - 700)
  else if (wl < 380 || wl > 780) factor = 0

  const adjust = (c) => (c === 0 ? 0 : Math.round(255 * ((c * factor) ** 0.8)))
  return [adjust(r), adjust(g), adjust(b)]
}

export function wavelengthToCss(wl) {
  if (wl < 380) return '#b7a6e0'
  if (wl > 780) return '#e0a6a6'
  const [r, g, b] = wavelengthToRGB(wl)
  return `rgb(${r},${g},${b})`
}

export function spectrumBackgroundCss(wl) {
  if (wl < 380) return '#1c0f2e'
  if (wl > 780) return '#2e0f0f'
  const [r, g, b] = wavelengthToRGB(wl)
  return `rgb(${r},${g},${b})`
}
