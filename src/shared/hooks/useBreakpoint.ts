// ═══════════════════════════════════════════════════════
// SP GROUP — BREAKPOINT HOOK
// xs/md/lg/xl responsive detection
// ═══════════════════════════════════════════════════════

import { useState, useEffect } from 'react';
import { Dimensions, ScaledSize } from 'react-native';

type Breakpoint = 'xs' | 'sm' | 'md' | 'lg' | 'xl';

interface BreakpointResult {
  breakpoint: Breakpoint;
  isMobile: boolean;
  isTablet: boolean;
  isDesktop: boolean;
  width: number;
  height: number;
  columns: number;
}

export function useBreakpoint(): BreakpointResult {
  const [dimensions, setDimensions] = useState(() => ({
    width: Dimensions.get('window').width,
    height: Dimensions.get('window').height,
  }));

  useEffect(() => {
    const onChange = ({ window }: { window: ScaledSize }) => {
      setDimensions({ width: window.width, height: window.height });
    };

    const subscription = Dimensions.addEventListener('change', onChange);
    return () => subscription?.remove();
  }, []);

  const { width } = dimensions;

  let breakpoint: Breakpoint = 'xs';
  if (width >= 1280) breakpoint = 'xl';
  else if (width >= 1024) breakpoint = 'lg';
  else if (width >= 768) breakpoint = 'md';
  else if (width >= 640) breakpoint = 'sm';

  return {
    breakpoint,
    isMobile: width < 768,
    isTablet: width >= 768 && width < 1024,
    isDesktop: width >= 1024,
    width,
    height: dimensions.height,
    columns: width >= 1280 ? 4 : width >= 1024 ? 3 : width >= 768 ? 2 : 1,
  };
}
