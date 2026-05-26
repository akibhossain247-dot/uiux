const _React = require('react');
const { Platform } = require('react-native');

/**
 * SSR Polyfill to suppress "useLayoutEffect does nothing on the server" warning.
 * This must be imported at the very top of the entry file (e.g., app/_layout.tsx).
 */
if (Platform.OS === 'web' && typeof window === 'undefined') {
  const useEffect = _React.useEffect;

  // 1. Attempt to alias the function globally
  try {
    Object.defineProperty(_React, 'useLayoutEffect', {
      value: useEffect,
      writable: true,
      configurable: true
    });
  } catch (e) {
    _React.useLayoutEffect = useEffect;
  }

  // 2. Suppress specific console warnings
  const originalError = console.error;
  console.error = (...args) => {
    if (
      typeof args[0] === 'string' && 
      args[0].includes('useLayoutEffect does nothing on the server')
    ) {
      return;
    }
    originalError(...args);
  };

  const originalWarn = console.warn;
  console.warn = (...args) => {
    if (
      typeof args[0] === 'string' && 
      (args[0].includes('style.resizeMode is deprecated') ||
       args[0].includes('"shadow*" style props are deprecated'))
    ) {
      return;
    }
    originalWarn(...args);
  };
}
