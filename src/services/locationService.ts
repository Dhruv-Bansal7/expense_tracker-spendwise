// @ts-ignore
import * as Location from "expo-location";

export interface LocationResult {
  latitude: number;
  longitude: number;
  address?: string;
}

export const locationService = {
  async getCurrentLocation(): Promise<LocationResult | null> {
    const { status } = await Location.requestForegroundPermissionsAsync();
    if (status !== 'granted') return null;

    const loc = await Location.getCurrentPositionAsync({ accuracy: Location.Accuracy.Balanced });
    const [rev] = await Location.reverseGeocodeAsync({
      latitude: loc.coords.latitude,
      longitude: loc.coords.longitude
    });

    const address = rev
      ? `${rev.name ?? ''} ${rev.street ?? ''}, ${rev.city ?? ''}, ${rev.region ?? ''}`.trim()
      : undefined;

    return {
      latitude: loc.coords.latitude,
      longitude: loc.coords.longitude,
      address
    };
  }
};
