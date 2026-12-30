// Regenerate the chart catalog from static data and JSX, without executing React.
import { deepStrictEqual } from 'node:assert'
import { readFileSync, readdirSync, writeFileSync } from 'node:fs'
import path from 'node:path'
import { argv, stdout } from 'node:process'
import { URL } from 'node:url'
import ts from 'typescript'

if (!argv[2]) throw new Error('Pass a local shadcn-ui/ui checkout.')
const charts = path.join(argv[2], 'apps/v4/registry/new-york-v4/charts')
const seriesTags = ['Area', 'Bar', 'Line', 'Pie', 'Radar', 'RadialBar']
const records = {}
const datasets = {}
const names = new Map()

function literal(node) {
  if (ts.isStringLiteral(node)) return node.text
  if (ts.isNumericLiteral(node)) return Number(node.text)
  if (ts.isPrefixUnaryExpression(node) && node.operator === ts.SyntaxKind.MinusToken) return -literal(node.operand)
  if (ts.isArrayLiteralExpression(node)) return node.elements.map(literal)
  if (ts.isObjectLiteralExpression(node)) {
    return Object.fromEntries(node.properties.map(prop => {
      if (!ts.isPropertyAssignment(prop)) throw new Error('Expected a literal property.')
      const value = prop.initializer
      return [prop.name.text, prop.name.text === 'icon' && ts.isIdentifier(value) ? value.text : literal(value)]
    }))
  }
  if (ts.isSatisfiesExpression(node) || ts.isAsExpression(node)) return literal(node.expression)
  throw new Error('Unsupported chart data expression ' + node.getText().slice(0, 60))
}

function jsxText(node) {
  if (ts.isJsxText(node)) return node.text
  if (ts.isJsxSelfClosingElement(node)) return ''
  if (ts.isJsxElement(node)) return node.children.map(jsxText).join(' ').replace(/\s+/g, ' ').trim()
  throw new Error('Expected static card text.')
}

function readChart(name) {
  const filename = path.join(charts, name + '.tsx')
  const tree = ts.createSourceFile(filename, readFileSync(filename, 'utf8'), ts.ScriptTarget.Latest, true)
  const card = {}
  const axes = new Set()
  const values = {}
  const series = []
  function visit(node) {
    if (ts.isVariableDeclaration(node) && ['chartData', 'desktopData', 'mobileData', 'chartConfig', 'description'].includes(node.name.text)) {
      values[node.name.text] = literal(node.initializer)
    }
    if (ts.isJsxElement(node)) {
      const tag = node.openingElement.tagName.getText()
      if (tag === 'CardTitle') card.title = jsxText(node)
      if (tag === 'CardDescription') card.subtitle = jsxText(node).replace('6months', '6 months').replace(' .', '.')
      if (tag === 'CardFooter') {
        const footer = jsxText(node)
        const trend = 'Trending up by 5.2% this month '
        if (!footer.startsWith(trend)) throw new Error('Unexpected footer on ' + name)
        card.footer = footer.slice(trend.length)
      }
    }
    if (ts.isJsxOpeningElement(node) || ts.isJsxSelfClosingElement(node)) {
      const tag = node.tagName.getText()
      const attribute = key => node.attributes.properties.find(p => p.name?.text === key)?.initializer
      if (tag === 'CartesianGrid') card.grid = true
      if (tag === 'CartesianGrid' || tag === 'BarChart' || tag === 'AreaChart' || tag === 'LineChart') {
        card.grid ??= false
      }
      if ((tag === 'XAxis' || tag === 'YAxis') && !node.attributes.properties.some(p => p.name?.text === 'hide')) {
        axes.add(tag[0].toLowerCase())
      }
      if (tag === 'GitCommitVertical') card.dotIcon = tag + 'Icon'
      if (tag === 'linearGradient') card.gradient = true
      if (tag === 'AreaChart' && attribute('stackOffset')?.text === 'expand') card.stacked = 'expand'
      if (tag === 'Line' || tag === 'Area') {
        const curve = attribute('type')?.text
        if (!curve || (card.curve && card.curve !== curve)) throw new Error('Unexpected curve on ' + name)
        card.curve = curve
        if (attribute('stackId') && !card.stacked) card.stacked = true
      }
      if (seriesTags.includes(tag)) {
        const key = attribute('dataKey')
        if (key && ts.isStringLiteral(key)) series.push(key.text)
        else if (key?.getText() === '{activeChart}') series.push('desktop', 'mobile')
        else throw new Error('Unknown data key on ' + name)
      }
      if (tag === 'ChartLegend') card.legend = true
      if (tag === 'ChartTooltip') card.tooltip = true
    }
    ts.forEachChild(node, visit)
  }
  visit(tree)
  if (typeof card.grid === 'boolean') card.axes = [...axes].sort().join('') || 'none'
  const rows = values.chartData ?? values.desktopData
  for (const row of rows) {
    if (!row.fill) continue
    const key = /^var\(--color-([a-z]+)\)$/.exec(row.fill)?.[1]
    const color = values.chartConfig[key]?.color
    if (!color) throw new Error('Missing palette entry for ' + row.fill)
    row.fill = color
  }
  if (values.mobileData) {
    deepStrictEqual(rows.map(row => row.month), values.mobileData.map(row => row.month))
    rows.forEach((row, i) => { row.mobile = values.mobileData[i].mobile })
  }
  if (!rows?.length || !card.title || !card.subtitle || !values.description || !series.length) {
    throw new Error('Incomplete chart ' + name)
  }
  if (rows[0].date && rows[0].desktop !== undefined) {
    if (datasets.daily) deepStrictEqual(rows, datasets.daily)
    else datasets.daily = rows
    card.data = 'daily'
  } else {
    const serialized = JSON.stringify(rows)
    if (!names.has(serialized)) {
      const key = name.replace(/^chart-/, '')
      names.set(serialized, key)
      datasets[key] = rows
    }
    card.data = names.get(serialized)
  }
  card.series = series
  card.config = Object.fromEntries(series.map(key => [key, values.chartConfig[key]]))
  if (series.some(key => !card.config[key]?.label)) throw new Error('Missing series label on ' + name)
  card.description = values.description
  records[name] = card
}

for (const name of readdirSync(charts).filter(file => /^chart-.*\.tsx$/.test(file)).map(file => file.slice(0, -4)).sort()) readChart(name)
const reference = JSON.parse(readFileSync(new URL('../test/fixtures/react-registry.json', import.meta.url), 'utf8'))
deepStrictEqual(Object.keys(records), [...reference.charts].sort())
const dashboard = new URL('../templates/blocks/dashboard-01-data.ts', import.meta.url)
const tree = ts.createSourceFile(dashboard.pathname, readFileSync(dashboard, 'utf8'), ts.ScriptTarget.Latest, true)
const visits = tree.statements.filter(ts.isVariableStatement).flatMap(s => [...s.declarationList.declarations])
deepStrictEqual(datasets.daily, literal(visits.find(n => n.name.text === 'visitorChartData').initializer))
delete datasets.daily

// Keep one row and one recipe per line so changed values are easy to review.
const data = Object.entries(datasets).map(([key, rows]) =>
  `    "${key}": [\n${rows.map(row => '      ' + JSON.stringify(row)).join(',\n')}\n    ]`)
const cards = Object.entries(records).map(([key, card]) => `    "${key}": ${JSON.stringify(card)}`)
writeFileSync(new URL('../src/registry/builtin/chart-content.json', import.meta.url),
  `{\n  "data": {\n${data.join(',\n')}\n  },\n  "cards": {\n${cards.join(',\n')}\n  }\n}\n`)
stdout.write(`Recorded ${cards.length} chart recipes, ${data.length} data sets and the shared daily series.\n`)
