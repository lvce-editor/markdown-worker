import { expect, test } from '@jest/globals'
import { text, VirtualDomElements } from '@lvce-editor/virtual-dom-worker'
import * as GetMarkdownVirtualDom from '../src/parts/GetMarkdownVirtualDom/GetMarkdownVirtualDom.ts'

test('empty string', () => {
  expect(GetMarkdownVirtualDom.getMarkdownVirtualDom('')).toStrictEqual([
    {
      childCount: 0,
      className: 'Markdown',
      onContextMenu: undefined,
      role: 'document',
      type: 4,
    },
  ])
})

test('plain text', () => {
  expect(GetMarkdownVirtualDom.getMarkdownVirtualDom('Hello World')).toStrictEqual([
    {
      childCount: 1,
      className: 'Markdown',
      onContextMenu: undefined,
      role: 'document',
      type: 4,
    },
    text('Hello World'),
  ])
})

test('heading', () => {
  expect(GetMarkdownVirtualDom.getMarkdownVirtualDom('<h1>Hello World</h1>')).toStrictEqual([
    {
      childCount: 1,
      className: 'Markdown',
      onContextMenu: undefined,
      role: 'document',
      type: 4,
    },
    {
      childCount: 1,
      type: VirtualDomElements.H1,
    },
    text('Hello World'),
  ])
})

test('nested elements', () => {
  expect(GetMarkdownVirtualDom.getMarkdownVirtualDom('<div><p>Hello World</p></div>')).toStrictEqual([
    {
      childCount: 1,
      className: 'Markdown',
      onContextMenu: undefined,
      role: 'document',
      type: 4,
    },
    {
      childCount: 1,
      type: VirtualDomElements.Div,
    },
    {
      childCount: 1,
      type: VirtualDomElements.P,
    },
    text('Hello World'),
  ])
})

test('inline code stays in its paragraph', () => {
  expect(GetMarkdownVirtualDom.getMarkdownVirtualDom('<p>Use <code>main</code>, <code>exports</code>, and <code>require</code>.</p>')).toStrictEqual([
    {
      childCount: 1,
      className: 'Markdown',
      onContextMenu: undefined,
      role: 'document',
      type: VirtualDomElements.Div,
    },
    {
      childCount: 7,
      type: VirtualDomElements.P,
    },
    text('Use '),
    {
      childCount: 1,
      type: VirtualDomElements.Code,
    },
    text('main'),
    text(', '),
    {
      childCount: 1,
      type: VirtualDomElements.Code,
    },
    text('exports'),
    text(', and '),
    {
      childCount: 1,
      type: VirtualDomElements.Code,
    },
    text('require'),
    text('.'),
  ])
})

test('horizontal rule with sibling elements', () => {
  expect(GetMarkdownVirtualDom.getMarkdownVirtualDom('<p>First</p><hr><p>Second</p>')).toStrictEqual([
    {
      childCount: 3,
      className: 'Markdown',
      onContextMenu: undefined,
      role: 'document',
      type: VirtualDomElements.Div,
    },
    {
      childCount: 1,
      type: VirtualDomElements.P,
    },
    text('First'),
    {
      childCount: 0,
      type: VirtualDomElements.Hr,
    },
    {
      childCount: 1,
      type: VirtualDomElements.P,
    },
    text('Second'),
  ])
})

test('throws error for non-string input', () => {
  // @ts-expect-error The runtime guard must reject a non-string input.
  expect(() => GetMarkdownVirtualDom.getMarkdownVirtualDom(123)).toThrow('expected value to be of type string')
})
