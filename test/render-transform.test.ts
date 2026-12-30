import { expect, it } from 'vitest'
import { transformRender } from '../src/utils'

it('transforms nested render hosts without dropping siblings or component props', () => {
  const original = '<Trigger render={<Menu.Button {...rest} />} active><Link render={<a href={url} />}>{name}</Link>!</Trigger>'
  const result = transformRender(original, { style: 'base-maia' })
  expect(result).toBe('<Trigger render={<Menu.Button {...rest}><Link render={<a href={url}>{name}</a>} />!</Menu.Button>} active />')
  expect(transformRender(result)).toBe(result)
  expect(transformRender(original, { style: 'radix-maia' })).toBe(original)
})

it.each([
  '<Button render={<b>Own</b>}>outer</Button>',
  '<Button render={<b children={own} />}>outer</Button>',
  '<Button render={props => <b {...props} />}>outer</Button>',
  '<Button render={<b />}></Button>',
  '<Button render={<b />} />',
])('leaves already populated, callback and empty render hosts intact', source => {
  expect(transformRender(source)).toBe(source)
})
