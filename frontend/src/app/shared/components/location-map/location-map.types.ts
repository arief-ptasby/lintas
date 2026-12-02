export interface GeoJsonGeometry {
  type: string;
  coordinates: unknown;
}

export interface LocationMapValue {
  latitude: number | null;
  longitude: number | null;
  polygon: GeoJsonGeometry | null;
}

export const DEFAULT_MAP_CENTER: [number, number] = [-2.5, 118];
export const DEFAULT_MAP_ZOOM = 5;
