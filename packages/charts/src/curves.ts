/**
 * Natural cubic spline control points, matching d3-shape's curveNatural — the
 * curve recharts renders for `type="natural"`.
 */
export function naturalControlPoints(values: number[]): [number[], number[]] {
  const n = values.length - 1
  if (n < 1) return [[], []]
  if (n === 1) return [[(2 * values[0] + values[1]) / 3], [(values[0] + 2 * values[1]) / 3]]
  const a: number[] = new Array(n)
  const b: number[] = new Array(n)
  const r: number[] = new Array(n)

  a[0] = 0
  b[0] = 2
  r[0] = values[0] + 2 * values[1]

  for (let i = 1; i < n - 1; i += 1) {
    a[i] = 1
    b[i] = 4
    r[i] = 4 * values[i] + 2 * values[i + 1]
  }

  a[n - 1] = 2
  b[n - 1] = 7
  r[n - 1] = 8 * values[n - 1] + values[n]

  for (let i = 1; i < n; i += 1) {
    const m = a[i] / b[i - 1]
    b[i] -= m
    r[i] -= m * r[i - 1]
  }

  a[n - 1] = r[n - 1] / b[n - 1]
  for (let i = n - 2; i >= 0; i -= 1) {
    a[i] = (r[i] - a[i + 1]) / b[i]
  }

  b[n - 1] = (values[n] + a[n - 1]) / 2
  for (let i = 0; i < n - 1; i += 1) {
    b[i] = 2 * values[i + 1] - a[i + 1]
  }

  return [a, b]
}

const values = (points: Position[], axis: keyof Position) => points.map(point => point[axis])

type Position = { x: number; y: number }

// Shape-preserving cubic Hermite interpolation. At an extremum the tangent is
// horizontal. On a monotone run both adjacent secants constrain the tangent.
function monotoneTangents(points: Position[]) {
  const n = points.length - 1
  const widths = points.slice(1).map((p, i) => p.x - points[i].x)
  const slopes = widths.map((dx, i) => dx ? (points[i + 1].y - points[i].y) / dx : 0)
  const tangents = new Array<number>(points.length)
  for (let i = 1; i < n; i++) {
    const a = slopes[i - 1]
    const b = slopes[i]
    const left = widths[i - 1]
    const right = widths[i]
    const chord = left + right ? (a * right + b * left) / (left + right) : 0
    tangents[i] = (Math.sign(a) + Math.sign(b)) * Math.min(Math.abs(a), Math.abs(b), Math.abs(chord) / 2)
  }
  tangents[0] = (3 * slopes[0] - tangents[1]) / 2
  tangents[n] = (3 * slopes[n - 1] - tangents[n - 1]) / 2
  return tangents
}

export function cubicControls(points: Position[], mode: 'natural' | 'monotone'): [Position, Position][] {
  if (points.length < 3) return []
  if (mode === 'natural') {
    const [ax, bx] = naturalControlPoints(values(points, 'x'))
    const [ay, by] = naturalControlPoints(values(points, 'y'))
    return ax.map((x, i) => [{ x, y: ay[i] }, { x: bx[i], y: by[i] }])
  }
  const tangents = monotoneTangents(points)
  return points.slice(1).map((next, i) => {
    const current = points[i]
    const dx = (next.x - current.x) / 3
    return [
      { x: current.x + dx, y: current.y + dx * tangents[i] },
      { x: next.x - dx, y: next.y - dx * tangents[i + 1] },
    ]
  })
}
