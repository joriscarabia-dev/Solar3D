import { useEffect, useMemo, useRef, useState } from 'react'
import * as d3 from 'd3'
import { ELEMENTS, RANGES } from '../data/elements'
import { wavelengthToCss, spectrumBackgroundCss } from '../utils/spectrumColors'

const MARGIN = { top: 16, right: 24, bottom: 44, left: 130 }
const TRACK_HEIGHT = 84
const ROW_GAP = 14

export default function SpectrumViewer() {
  const containerRef = useRef(null)
  const svgRef = useRef(null)
  const [selectedIds, setSelectedIds] = useState(['H', 'O'])
  const [mode, setMode] = useState('emission')
  const [rangeId, setRangeId] = useState('visible')
  const [redshift, setRedshift] = useState(0)
  const [tooltip, setTooltip] = useState(null)
  const [width, setWidth] = useState(900)

  const range = RANGES.find((r) => r.id === rangeId)
  const selectedElements = useMemo(
    () => ELEMENTS.filter((element) => selectedIds.includes(element.id)),
    [selectedIds],
  )

  useEffect(() => {
    const container = containerRef.current
    if (!container) return undefined
    const observer = new ResizeObserver(() => setWidth(container.clientWidth))
    observer.observe(container)
    setWidth(container.clientWidth)
    return () => observer.disconnect()
  }, [])

  useEffect(() => {
    const svgNode = svgRef.current
    if (!svgNode || selectedElements.length === 0) return

    const innerWidth = Math.max(200, width - MARGIN.left - MARGIN.right)
    const innerHeight = selectedElements.length * (TRACK_HEIGHT + ROW_GAP) - ROW_GAP
    const height = innerHeight + MARGIN.top + MARGIN.bottom

    const svg = d3.select(svgNode)
    svg.selectAll('*').remove()
    svg.attr('width', width).attr('height', height)

    const x = d3.scaleLinear().domain([range.min, range.max]).range([0, innerWidth])
    const root = svg.append('g').attr('transform', `translate(${MARGIN.left},${MARGIN.top})`)

    const defs = svg.append('defs')
    const gradient = defs
      .append('linearGradient')
      .attr('id', 'spectrum-gradient')
      .attr('x1', '0%')
      .attr('x2', '100%')
    const stops = 120
    for (let i = 0; i <= stops; i += 1) {
      const wl = range.min + ((range.max - range.min) * i) / stops
      gradient
        .append('stop')
        .attr('offset', `${(i / stops) * 100}%`)
        .attr('stop-color', spectrumBackgroundCss(wl))
    }

    selectedElements.forEach((element, rowIndex) => {
      const y = rowIndex * (TRACK_HEIGHT + ROW_GAP)
      const row = root.append('g').attr('transform', `translate(0,${y})`)

      row
        .append('rect')
        .attr('width', innerWidth)
        .attr('height', TRACK_HEIGHT)
        .attr('rx', 6)
        .attr('fill', mode === 'absorption' ? 'url(#spectrum-gradient)' : '#05070f')
        .attr('stroke', '#2a3550')

      root
        .append('text')
        .attr('x', -12)
        .attr('y', y + TRACK_HEIGHT / 2 - 8)
        .attr('text-anchor', 'end')
        .attr('fill', element.color)
        .attr('font-size', 15)
        .attr('font-weight', 700)
        .text(element.symbol)
      root
        .append('text')
        .attr('x', -12)
        .attr('y', y + TRACK_HEIGHT / 2 + 12)
        .attr('text-anchor', 'end')
        .attr('fill', '#8fa0c0')
        .attr('font-size', 11)
        .text(element.name)

      element.lines.forEach((line) => {
        const observed = line.lambda * (1 + redshift)
        if (observed < range.min || observed > range.max) return
        const cx = x(observed)
        const lineWidth = 1 + line.intensity * 3
        const color = wavelengthToCss(line.lambda)

        if (mode === 'emission') {
          row
            .append('line')
            .attr('x1', cx)
            .attr('x2', cx)
            .attr('y1', 6)
            .attr('y2', TRACK_HEIGHT - 6)
            .attr('stroke', color)
            .attr('stroke-width', lineWidth * 3)
            .attr('opacity', 0.18 * line.intensity)
          row
            .append('line')
            .attr('x1', cx)
            .attr('x2', cx)
            .attr('y1', 6)
            .attr('y2', TRACK_HEIGHT - 6)
            .attr('stroke', color)
            .attr('stroke-width', lineWidth)
            .attr('opacity', 0.45 + 0.55 * line.intensity)
        } else {
          row
            .append('line')
            .attr('x1', cx)
            .attr('x2', cx)
            .attr('y1', 0)
            .attr('y2', TRACK_HEIGHT)
            .attr('stroke', '#000000')
            .attr('stroke-width', lineWidth)
            .attr('opacity', 0.35 + 0.6 * line.intensity)
        }

        row
          .append('rect')
          .attr('x', cx - 5)
          .attr('y', 0)
          .attr('width', 10)
          .attr('height', TRACK_HEIGHT)
          .attr('fill', 'transparent')
          .style('cursor', 'help')
          .on('mouseenter', (event) => {
            const bounds = containerRef.current.getBoundingClientRect()
            setTooltip({
              x: event.clientX - bounds.left,
              y: event.clientY - bounds.top,
              element: element.name,
              symbol: element.symbol,
              lambda: line.lambda,
              observed,
              transition: line.transition,
              intensity: line.intensity,
              color,
            })
          })
          .on('mouseleave', () => setTooltip(null))
      })
    })

    const axisY = MARGIN.top + innerHeight + 8
    const axis = d3
      .axisBottom(x)
      .ticks(Math.max(4, Math.floor(innerWidth / 90)))
      .tickFormat((value) => `${value}`)
    svg
      .append('g')
      .attr('transform', `translate(${MARGIN.left},${axisY})`)
      .attr('color', '#8fa0c0')
      .call(axis)
    svg
      .append('text')
      .attr('x', MARGIN.left + innerWidth / 2)
      .attr('y', height - 4)
      .attr('text-anchor', 'middle')
      .attr('fill', '#8fa0c0')
      .attr('font-size', 12)
      .text(`Longueur d’onde observée (nm)${redshift > 0 ? ` — décalage z = ${redshift.toFixed(3)} appliqué` : ''}`)
  }, [selectedElements, mode, range, redshift, width])

  const toggleElement = (id) => {
    setSelectedIds((current) =>
      current.includes(id) ? current.filter((value) => value !== id) : [...current, id],
    )
    setTooltip(null)
  }

  return (
    <section className="spectra">
      <p className="panel-intro">
        Chaque élément chimique absorbe et réémet la lumière à des longueurs d’onde bien précises :
        c’est sa signature spectrale. En comparant le spectre observé d’une étoile ou d’une nébuleuse
        à ces signatures, les astronomes déterminent sa composition, sa température et sa vitesse.
        Survolez une raie pour connaître sa longueur d’onde et sa transition.
      </p>

      <div className="controls">
        <div className="control-group">
          <span className="control-label">Éléments</span>
          <div className="element-chips">
            {ELEMENTS.map((element) => (
              <button
                key={element.id}
                type="button"
                className={`chip ${selectedIds.includes(element.id) ? 'chip-active' : ''}`}
                style={selectedIds.includes(element.id) ? { borderColor: element.color, color: element.color } : undefined}
                onClick={() => toggleElement(element.id)}
              >
                {element.symbol} — {element.name}
              </button>
            ))}
          </div>
        </div>

        <div className="control-row">
          <div className="control-group">
            <span className="control-label">Mode</span>
            <div className="segmented">
              <button
                type="button"
                className={mode === 'emission' ? 'segment-active' : ''}
                onClick={() => setMode('emission')}
              >
                Émission
              </button>
              <button
                type="button"
                className={mode === 'absorption' ? 'segment-active' : ''}
                onClick={() => setMode('absorption')}
              >
                Absorption
              </button>
            </div>
          </div>

          <div className="control-group">
            <span className="control-label">Domaine</span>
            <div className="segmented">
              {RANGES.map((r) => (
                <button
                  key={r.id}
                  type="button"
                  className={rangeId === r.id ? 'segment-active' : ''}
                  onClick={() => setRangeId(r.id)}
                >
                  {r.label}
                </button>
              ))}
            </div>
          </div>

          <div className="control-group redshift-group">
            <span className="control-label">
              Décalage vers le rouge : z = {redshift.toFixed(3)}
            </span>
            <input
              type="range"
              min={0}
              max={0.3}
              step={0.001}
              value={redshift}
              onChange={(event) => setRedshift(Number(event.target.value))}
              aria-label="Décalage vers le rouge"
            />
          </div>
        </div>
      </div>

      <div ref={containerRef} className="spectrum-container">
        {selectedElements.length === 0 ? (
          <p className="empty-state">Sélectionnez au moins un élément pour afficher son spectre.</p>
        ) : (
          <svg ref={svgRef} role="img" aria-label="Spectres des éléments sélectionnés" />
        )}
        {tooltip && (
          <div
            className="tooltip"
            style={{ left: Math.min(tooltip.x + 14, width - 230), top: tooltip.y + 14 }}
          >
            <strong style={{ color: tooltip.color }}>
              {tooltip.symbol} — {tooltip.transition}
            </strong>
            <div>{tooltip.element}</div>
            <div>λ repos : {tooltip.lambda.toLocaleString('fr-FR')} nm</div>
            {redshift > 0 && <div>λ observée : {tooltip.observed.toFixed(1)} nm</div>}
            <div>Intensité relative : {Math.round(tooltip.intensity * 100)} %</div>
          </div>
        )}
      </div>

      <div className="element-notes">
        {selectedElements.map((element) => (
          <article key={element.id} className="element-note" style={{ borderColor: element.color }}>
            <h4 style={{ color: element.color }}>
              {element.symbol} — {element.name}
            </h4>
            <p>{element.summary}</p>
          </article>
        ))}
      </div>

      <p className="footnote">
        Longueurs d’onde des raies principales, valeurs arrondies d’après les tables NIST. Les
        domaines UV et IR sont représentés en fausses couleurs. En mode absorption, le fond coloré
        figure le spectre continu d’une source chaude (type étoile) traversé par un nuage de gaz.
        Le curseur de décalage simule l’effet Doppler et l’expansion de l’Univers : plus z est grand,
        plus les raies glissent vers le rouge.
      </p>
    </section>
  )
}
