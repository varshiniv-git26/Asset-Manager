import React, { useEffect } from 'react';
import { MapContainer, TileLayer, Marker, Popup, useMap, Polyline } from 'react-leaflet';
import 'leaflet/dist/leaflet.css';
import L from 'leaflet';
import { cn } from '@/lib/utils';

// Fix default Leaflet icon paths
delete (L.Icon.Default.prototype as any)._getIconUrl;
L.Icon.Default.mergeOptions({
  iconRetinaUrl: 'https://unpkg.com/leaflet@1.9.4/dist/images/marker-icon-2x.png',
  iconUrl:       'https://unpkg.com/leaflet@1.9.4/dist/images/marker-icon.png',
  shadowUrl:     'https://unpkg.com/leaflet@1.9.4/dist/images/marker-shadow.png',
});

export const createCustomIcon = (color: string) =>
  L.divIcon({
    className: 'custom-leaflet-marker',
    html: `<div style="width:24px;height:24px;background:${color};border:3px solid white;border-radius:50%;box-shadow:0 0 15px ${color}"></div>`,
    iconSize: [24, 24],
    iconAnchor: [12, 12],
  });

interface MultiRoute { coords: [number, number][]; color: string; opacity?: number; weight?: number; }

interface LeafletMapProps {
  center?:     [number, number];
  zoom?:       number;
  markers?:    Array<{ lat: number; lng: number; popup?: React.ReactNode; color?: string; id?: string }>;
  /** Single active route (used when routes is not supplied) */
  route?:      [number, number][];
  /** Multiple coloured routes rendered simultaneously */
  routes?:     MultiRoute[];
  className?:  string;
  isSatellite?: boolean;
}

const RecenterMap = ({ center }: { center: [number, number] }) => {
  const map = useMap();
  useEffect(() => { map.setView(center); }, [center, map]);
  return null;
};

export const LeafletMap: React.FC<LeafletMapProps> = ({
  center = [51.505, -0.09],
  zoom = 13,
  markers = [],
  route,
  routes,
  className,
  isSatellite = false,
}) => {
  const tileUrl = isSatellite
    ? 'https://server.arcgisonline.com/ArcGIS/rest/services/World_Imagery/MapServer/tile/{z}/{y}/{x}'
    : 'https://{s}.basemaps.cartocdn.com/dark_all/{z}/{x}/{y}{r}.png';

  return (
    <div className={cn('w-full h-full relative', className)}>
      <MapContainer center={center} zoom={zoom} className="w-full h-full" zoomControl={false}>
        <TileLayer
          attribution='&copy; <a href="https://www.openstreetmap.org/copyright">OpenStreetMap</a>'
          url={tileUrl}
        />
        <RecenterMap center={center} />

        {markers.map((m, i) => (
          <Marker key={m.id ?? i} position={[m.lat, m.lng]} icon={m.color ? createCustomIcon(m.color) : undefined}>
            {m.popup && <Popup className="glass-popup">{m.popup}</Popup>}
          </Marker>
        ))}

        {/* Multi-route rendering (takes precedence) */}
        {routes && routes.length > 0
          ? routes.map((r, i) => (
              <Polyline
                key={i}
                positions={r.coords}
                color={r.color}
                weight={r.weight ?? 5}
                opacity={r.opacity ?? 0.8}
              />
            ))
          : route && route.length > 0 && (
              <Polyline positions={route} color="hsl(217 91% 60%)" weight={6} opacity={0.85} />
            )
        }
      </MapContainer>

      <style dangerouslySetInnerHTML={{ __html: `
        .leaflet-popup-content-wrapper {
          background: rgba(10,15,28,0.88) !important;
          backdrop-filter: blur(16px);
          border: 1px solid rgba(255,255,255,0.1);
          color: white;
          border-radius: 12px;
          box-shadow: 0 10px 40px rgba(0,0,0,0.5);
        }
        .leaflet-popup-tip { background: rgba(10,15,28,0.88) !important; }
      `}} />
    </div>
  );
};
