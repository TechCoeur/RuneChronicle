const { getDefaultConfig } = require('expo/metro-config')
const { withNativeWind } = require('nativewind/metro')
const { load: loadEnv } = require('@expo/env')
const path = require('path')
const fs = require('fs')
const crypto = require('crypto')

// Resolve monorepo root — works from both the main repo and any git worktree
let monorepoRoot = path.resolve(__dirname, '../..')
if (!fs.existsSync(path.join(monorepoRoot, 'node_modules'))) {
  // We're in a worktree (apps/expo is 5 levels deep from RuneChronicle root)
  monorepoRoot = path.resolve(__dirname, '../../../../..')
}

// Load .env.local so env vars are available, then hash them into cacheVersion
// so Metro's transform cache auto-invalidates when env values change.
loadEnv(__dirname)
const envHash = crypto
  .createHash('md5')
  .update(
    Object.keys(process.env)
      .filter(k => k.startsWith('EXPO_PUBLIC_'))
      .sort()
      .map(k => `${k}=${process.env[k]}`)
      .join('\n')
  )
  .digest('hex')
  .slice(0, 8)

const config = getDefaultConfig(__dirname)
config.cacheVersion = `1.0-${envHash}`

// Watch monorepo packages so @runechronicle/* imports resolve correctly
config.watchFolders = [path.join(monorepoRoot, 'packages')]

// Tell Metro to look in the monorepo root first for all packages
config.resolver.nodeModulesPaths = [
  path.resolve(monorepoRoot, 'node_modules'),
  path.resolve(__dirname, 'node_modules'),
]

// Deduplicate React instances — extraNodeModules handles top-level imports
config.resolver.extraNodeModules = {
  'react':              path.join(monorepoRoot, 'node_modules/react'),
  'react-dom':          path.join(monorepoRoot, 'node_modules/react-dom'),
  'react-native':       path.join(monorepoRoot, 'node_modules/react-native'),
  'react-native-web':   path.join(monorepoRoot, 'node_modules/react-native-web'),
}

// Hard-force React to always resolve from the monorepo root, even when
// imported transitively by packages inside apps/expo/node_modules.
// This eliminates the duplicate-React "useRef null" crash in pnpm workspaces.
const FORCED_SINGLE_COPY = new Set([
  'react', 'react-dom', 'react-native', 'react-native-web',
  'react/jsx-runtime', 'react/jsx-dev-runtime',
])
const _resolveRequest = config.resolver.resolveRequest
config.resolver.resolveRequest = (context, moduleName, platform) => {
  if (FORCED_SINGLE_COPY.has(moduleName)) {
    const resolved = path.join(monorepoRoot, 'node_modules', moduleName)
    return { filePath: require.resolve(resolved), type: 'sourceFile' }
  }
  return _resolveRequest
    ? _resolveRequest(context, moduleName, platform)
    : context.resolveRequest(context, moduleName, platform)
}

module.exports = withNativeWind(config, { input: './global.css' })
