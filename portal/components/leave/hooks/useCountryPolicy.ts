import { useMemo } from 'react';
import { getCountryPolicy } from '../utils/leaveLogic';

export function useCountryPolicy(countryCode: string) {
  return useMemo(() => getCountryPolicy(countryCode), [countryCode]);
}
