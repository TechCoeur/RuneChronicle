const isProd = process.env.NODE_ENV === 'production'

module.exports = {
  expo: {
    name: 'RuneChronicle',
    slug: 'runechronicle',
    version: '1.0.0',
    orientation: 'portrait',
    icon: './assets/icon.png',
    userInterfaceStyle: 'automatic',
    scheme: 'runechronicle',
    splash: {
      image: './assets/splash.png',
      resizeMode: 'contain',
      backgroundColor: '#1a0a2e',
    },
    assetBundlePatterns: ['**/*'],
    ios: {
      supportsTablet: true,
      bundleIdentifier: 'com.techcoeur.runechronicle',
      associatedDomains: ['applinks:runechronicle.app'],
      infoPlist: {
        ITSAppUsesNonExemptEncryption: false,
      },
    },
    android: {
      adaptiveIcon: {
        foregroundImage: './assets/adaptive-icon.png',
        backgroundColor: '#1a0a2e',
      },
      package: 'com.techcoeur.runechronicle',
      intentFilters: [
        {
          action: 'VIEW',
          autoVerify: true,
          data: [
            {
              scheme: 'https',
              host: 'runechronicle.app',
              pathPrefix: '/invite',
            },
            {
              scheme: 'https',
              host: 'runechronicle.app',
              pathPrefix: '/join',
            },
          ],
          category: ['BROWSABLE', 'DEFAULT'],
        },
      ],
    },
    web: {
      bundler: 'metro',
      // SSR static rendering causes duplicate-React crashes with React Navigation
      // in development. Use SPA mode for dev, static for production builds.
      output: isProd ? 'static' : 'single',
      favicon: './assets/favicon.png',
    },
    plugins: [
      'expo-dev-client',
      'expo-router',
      'expo-font',
      [
        'expo-splash-screen',
        {
          image: './assets/splash.png',
          imageWidth: 200,
          resizeMode: 'contain',
          backgroundColor: '#1a0a2e',
        },
      ],
    ],
    experiments: {
      typedRoutes: true,
    },
    extra: {
      router: {
        origin: false,
      },
      eas: {
        projectId: '985ad063-3c28-45cf-be1e-46de151d839b',
      },
    },
  },
}
