import styles from './Chart.module.css'

/**
 * Chart Component
 * 
 * A simple chart component with bar and line chart types using SVG.
 * 
 * @example
 * <Chart
 *   type="bar"
 *   data={[
 *     { label: 'Jan', value: 30 },
 *     { label: 'Feb', value: 45 },
 *     { label: 'Mar', value: 60 },
 *   ]}
 *   title="Monthly Sales"
 * />
 */

/**
 * @typedef {Object} ChartDataPoint
 * @property {string} label - Data point label
 * @property {number} value - Data point value
 */

/**
 * @typedef {'bar' | 'line'} ChartType
 * 
 * @typedef {Object} ChartProps
 * @property {ChartType} type - Chart type
 * @property {ChartDataPoint[]} data - Chart data
 * @property {string} [title] - Chart title
 */

/**
 * @param {ChartProps} props
 */
export function Chart({ type, data, title }) {
  const width = 600
  const height = 300
  const padding = 40
  const chartWidth = width - padding * 2
  const chartHeight = height - padding * 2

  const maxValue = Math.max(...data.map((d) => d.value))
  const barWidth = chartWidth / data.length

  const renderBarChart = () => {
    return data.map((point, index) => {
      const barHeight = (point.value / maxValue) * chartHeight
      const x = padding + index * barWidth + barWidth * 0.1
      const y = height - padding - barHeight
      const w = barWidth * 0.8

      return (
        <g key={index}>
          <rect
            x={x}
            y={y}
            width={w}
            height={barHeight}
            className={styles.bar}
          />
          <text
            x={x + w / 2}
            y={height - padding + 20}
            className={styles.label}
          >
            {point.label}
          </text>
          <text x={x + w / 2} y={y - 5} className={styles.value}>
            {point.value}
          </text>
        </g>
      )
    })
  }

  const renderLineChart = () => {
    const points = data.map((point, index) => {
      const x = padding + (index * chartWidth) / (data.length - 1)
      const y = height - padding - (point.value / maxValue) * chartHeight
      return { x, y, ...point }
    })

    const pathData = points
      .map((p, i) => `${i === 0 ? 'M' : 'L'} ${p.x} ${p.y}`)
      .join(' ')

    return (
      <>
        <path d={pathData} className={styles.line} />
        {points.map((point, index) => (
          <g key={index}>
            <circle cx={point.x} cy={point.y} r={4} className={styles.dot} />
            <text
              x={point.x}
              y={height - padding + 20}
              className={styles.label}
            >
              {point.label}
            </text>
            <text x={point.x} y={point.y - 10} className={styles.value}>
              {point.value}
            </text>
          </g>
        ))}
      </>
    )
  }

  return (
    <div className={styles.chartContainer}>
      {title && <h3 className={styles.title}>{title}</h3>}
      <svg width={width} height={height} className={styles.svg}>
        <line
          x1={padding}
          y1={height - padding}
          x2={width - padding}
          y2={height - padding}
          className={styles.axis}
        />
        <line
          x1={padding}
          y1={padding}
          x2={padding}
          y2={height - padding}
          className={styles.axis}
        />
        {type === 'bar' ? renderBarChart() : renderLineChart()}
      </svg>
    </div>
  )
}
