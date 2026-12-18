import pluginTypeScript from '@babel/preset-typescript'
import { babel } from '@rollup/plugin-babel'
import { nodeResolve } from '@rollup/plugin-node-resolve'
import { join } from 'path'
import { rollup } from 'rollup'
import { root } from './root.js'

/**
 * @type {import('rollup').RollupOptions}
 */
const options = {
  input: join(root, 'packages/markdown-worker/src/markdownWorkerMain.ts'),
  preserveEntrySignatures: 'strict',
  treeshake: {
    propertyReadSideEffects: false,
  },
  output: {
    file: join(root, '.tmp/dist/dist/markdownWorkerMain.js'),
    format: 'es',
    freeze: false,
    generatedCode: {
      constBindings: true,
      objectShorthand: true,
    },
  },
  external: ['ws', 'electron'],
  plugins: [
    babel({
      babelHelpers: 'bundled',
      extensions: ['.js', '.jsx', '.ts', '.tsx'],
      presets: [pluginTypeScript],
    }),
    nodeResolve(),
  ],
}

/**
 * Bundles the worker and returns the ids of all modules whose code ended up in the output.
 * @returns {Promise<readonly string[]>}
 */
export const bundleJs = async () => {
  const input = await rollup(options)
  // @ts-ignore
  const { output } = await input.write(options.output)
  await input.close()
  /** @type {string[]} */
  const moduleIds = []
  for (const item of output) {
    if (item.type === 'chunk') {
      for (const [moduleId, renderedModule] of Object.entries(item.modules)) {
        if (renderedModule.renderedLength > 0) {
          moduleIds.push(moduleId)
        }
      }
    }
  }
  return moduleIds
}
