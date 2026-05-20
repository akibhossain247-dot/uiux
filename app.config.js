export default {
  expo: {
    name: "SP Group",
    slug: "sp-group-app",
    version: "1.0.0",
    orientation: "portrait",
    userInterfaceStyle: "automatic",
    web: {
      bundler: "metro",
      output: "static"
    },
    scheme: "spgroup",
    ios: {
      supportsTablet: true,
      bundleIdentifier: "com.spgroup.attendance",
      infoPlist: {
        NSLocationWhenInUseUsageDescription: "SP Group requires your location for precise attendance verification at office sites.",
        NSLocationAlwaysAndWhenInUseUsageDescription: "SP Group requires background location for automatic attendance check-in.",
        NSLocationAlwaysUsageDescription: "SP Group requires background location to track field movement for ERP reports."
      }
    },
    android: {
      adaptiveIcon: {
        foregroundImage: "./assets/icon.png",
        backgroundColor: "#ffffff"
      },
      package: "com.spgroup.attendance",
      permissions: [
        "ACCESS_COARSE_LOCATION",
        "ACCESS_FINE_LOCATION",
        "ACCESS_BACKGROUND_LOCATION",
        "FOREGROUND_SERVICE"
      ]
    },
    plugins: [
      "expo-router",
      [
        "expo-location",
        {
          locationAlwaysAndWhenInUsePermission: "Allow SP Group to access your location even when the app is in the background."
        }
      ]
    ],
    platforms: ["ios", "android", "web"]
  }
};
