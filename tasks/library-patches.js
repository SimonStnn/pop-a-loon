/**
 * Small changes to library code in production builds.
 *
 * Firefox's add-on validator warns about code that runs text as a script. Some
 * libraries contain such code for situations that never occur in the extension.
 * It is replaced here, so the validator's report only shows what matters.
 *
 * The build fails when a patch no longer matches, for example after an update
 * of the library. Look at the new code then, and change or remove the patch.
 */
const patches = [
  {
    // The extension's content security policy blocks eval, so zod's test for
    // it always fails. Skip the test and give the same answer.
    file: /[\\/]zod[\\/]v4[\\/]core[\\/]util\.js$/,
    find: /const F = Function;\s*new F\(""\);\s*return true;/,
    replace: 'return false;',
  },
  {
    // Only used in React Router's framework mode, which loads pages from a
    // server. The popup uses MemoryRouter.
    file: /[\\/]react-router[\\/]dist[\\/]\w+[\\/]chunk-\w+\.mjs$/,
    find: /await import\(\s*\/\* @vite-ignore \*\/\s*\/\* webpackIgnore: true \*\/\s*route\.module\s*\)/,
    replace:
      'await Promise.reject(new Error("Route modules are not supported"))',
  },
  {
    // Every supported browser has globalThis.
    file: /[\\/]lodash[\\/]_root\.js$/,
    find: "Function('return this')()",
    replace: 'globalThis',
  },
  {
    // Node.js only. Without it, webpack doesn't add its own search for the
    // global object, which uses the Function constructor too.
    file: /[\\/]lodash[\\/]_freeGlobal\.js$/,
    find: /typeof global == 'object' && global && global\.Object === Object && global/,
    replace: 'false',
  },
  {
    // Webpack keeps this unused function because it has no name, with a broken
    // call in it. With a name, it is dropped.
    file: /[\\/]d3-interpolate[\\/]src[\\/]array\.js$/,
    find: 'export default function(a, b)',
    replace: 'export default function array(a, b)',
  },
];

const applied = new Set();

/** Webpack loader that applies the patches for a file. */
module.exports = function (source) {
  for (const patch of patches) {
    if (!patch.file.test(this.resourcePath)) continue;
    const patched = source.replace(patch.find, patch.replace);
    if (patched !== source) applied.add(patch);
    source = patched;
  }
  return source;
};

module.exports.rule = {
  test: (file) => patches.some((patch) => patch.file.test(file)),
  loader: __filename,
};

/** Webpack plugin that fails the build when a patch was not applied. */
module.exports.CheckPlugin = class {
  apply(compiler) {
    compiler.hooks.thisCompilation.tap('LibraryPatches', (compilation) => {
      compilation.hooks.finishModules.tap('LibraryPatches', () => {
        for (const patch of patches.filter((patch) => !applied.has(patch))) {
          compilation.errors.push(
            new Error(`Library patch not applied: ${patch.file}`)
          );
        }
      });
    });
  }
};
