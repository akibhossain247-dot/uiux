import { router } from 'expo-router';

export default function PortalIndex() {
  // Direct navigation for hardware optimization - eliminates redirect overhead
  router.replace('/(portal)/admin_dashboard');
  return null;
}
