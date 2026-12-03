import type { VirtualDomNode } from '@lvce-editor/virtual-dom-worker'
import { text, VirtualDomElements } from '@lvce-editor/virtual-dom-worker'
import * as Assert from '../Assert/Assert.ts'
import * as GetVirtualDomTag from '../GetVirtualDomTag/GetVirtualDomTag.ts'
import * as HtmlTokenType from '../HtmlTokenType/HtmlTokenType.ts'
import * as IsSelfClosingTag from '../IsSelfClosingTag/IsSelfClosingTag.ts'
import * as ParseText from '../ParseText/ParseText.ts'
import * as TokenizeHtml from '../TokenizeHtml/TokenizeHtml.ts'

interface HtmlDomNode {
  [attribute: string]: unknown
  childCount: number
  type: number
}

export const parseHtml = (html: string, allowedAttributes: readonly string[]): readonly VirtualDomNode[] => {
  Assert.string(html)
  Assert.array(allowedAttributes)
  const tokens = TokenizeHtml.tokenizeHtml(html)
  const dom: VirtualDomNode[] = []
  // The root is mutated through the current alias and must be recreated for every parse.
  // eslint-disable-next-line virtual-dom/hoist-static-nodes
  const root: HtmlDomNode = {
    childCount: 0,
    type: VirtualDomElements.Root,
  }
  let current = root
  const stack: HtmlDomNode[] = [root]
  let attributeName = ''
  let currentTagIsSelfClosing = false
  for (const token of tokens) {
    switch (token.type) {
      case HtmlTokenType.AttributeName:
        attributeName = token.text
        if (attributeName === 'class') {
          attributeName = 'className'
        }
        break
      case HtmlTokenType.AttributeValue:
        if (allowedAttributes.includes(attributeName)) {
          current[attributeName] = token.text
        }
        attributeName = ''
        break
      case HtmlTokenType.ClosingAngleBracket:
        if (currentTagIsSelfClosing) {
          current = stack.at(-1) || root
          currentTagIsSelfClosing = false
        }
        break
      case HtmlTokenType.Content:
        current.childCount++
        dom.push(text(ParseText.parseText(token.text)))
        break
      case HtmlTokenType.TagNameEnd:
        stack.pop()
        current = stack.at(-1) || root
        break
      case HtmlTokenType.TagNameStart:
        current.childCount++
        current = {
          childCount: 0,
          type: GetVirtualDomTag.getVirtualDomTag(token.text),
        }
        dom.push(current)
        currentTagIsSelfClosing = IsSelfClosingTag.isSelfClosingTag(token.text)
        if (!currentTagIsSelfClosing) {
          stack.push(current)
        }
        break
      default:
        break
    }
  }
  return dom
}
