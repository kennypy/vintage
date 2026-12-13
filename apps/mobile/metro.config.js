// Expo SDK 52+ detects the monorepo (watchFolders, nodeModulesPaths) and
// pnpm's isolated layout on its own. The old resolveRequest / blockList
// hacks existed only to dodge duplicate React copies that npm hoisting put
// at the workspace root; pnpm gives every package exactly the React it
// declares, so they are gone. Don't re-add a blockList on
// `node_modules/.../node_modules/react`: under pnpm that path is where
// every package (React included) lives.
const { getDefaultConfig } = require('expo/metro-config');

module.exports = getDefaultConfig(__dirname);
