const { getDefaultConfig } = require('expo/metro-config');

const config = getDefaultConfig(__dirname);

// Add web platform support
config.resolver.platforms = ['ios', 'android', 'web'];

// Ensure proper file extensions
config.resolver.sourceExts = ['js', 'jsx', 'json', 'ts', 'tsx', 'cjs', 'mjs'];

// Suppress specific SSR warnings during development
const originalWarn = console.warn;
console.warn = function(...args) {
  const message = args[0] || '';
  // Filter out useLayoutEffect SSR warnings from react-navigation/expo-router
  if (message.includes('useLayoutEffect does nothing on the server')) {
    return; // Suppress this specific warning
  }
  originalWarn.apply(console, args);
};

module.exports = config;
