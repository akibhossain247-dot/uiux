import { Redirect } from 'expo-router';

export default function PortalIndex() {
  // Use a clean, explicit path to avoid __EXPO_ROUTER_key=undefined
  return <Redirect href="/(portal)/admin_dashboard" />;
}
