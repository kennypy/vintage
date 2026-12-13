// Stock jest-expo preset. The old moduleNameMapper / modulePaths overrides
// pinned `react`, `react-test-renderer` and `react-native` to this
// workspace's node_modules to dodge duplicate copies npm hoisted to the
// repo root. pnpm resolves each package to exactly the version it declares,
// so they are no longer needed.
const preset = require('jest-expo/jest-preset');

module.exports = {
  ...preset,
  setupFiles: [require.resolve('./jest.setup.js'), ...(preset.setupFiles || [])],
};
