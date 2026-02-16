const appJson = require('./app.json');

module.exports = () => {
  const base = appJson.expo;
  const googleMapsApiKey = process.env.EXPO_PUBLIC_GOOGLE_MAPS_API_KEY;

  return {
    ...base,
    android: {
      ...base.android,
      config: {
        ...(base.android?.config || {}),
        googleMaps: {
          apiKey: googleMapsApiKey || ''
        }
      }
    }
  };
};
