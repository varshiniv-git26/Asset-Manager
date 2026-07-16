import React, { useEffect } from 'react';
import { MapContainer, TileLayer, Marker, Popup, useMap, Polyline } from 'react-leaflet';
import 'leaflet/dist/leaflet.css';
import L from 'leaflet';
import { cn } from '@/lib/utils';

// Fix for default Leaflet icon paths
delete (L.Icon.Default.prototype as any)._getIconUrl;
L.Icon.Default.mergeOptions({
  iconRetinaUrl: 'https://unpkg.com/leaflet@1.9.4/dist/images/marker-icon-2x.png',
  iconUrl: 'https://unpkg.com/leaflet@1.9.4/dist/images/marker-icon.png',
  shadowUrl: 'https://unpkg.com/leaflet@1.9.4/dist/images/marker-shadow.png',
});

// Custom premium markers
export const createCustomIcon = (color: string) => {
  return L.divIcon({
    className: 'custom-leaflet-marker',
    html: `<div style="
      width: 24px; 
      height: 24px; 
      background-color: ${color}; 
      border: 3px solid white; 
      border-radius: 50%; 
      box-shadow: 0 0 15px ${color};
    "></div>`,
    iconSize: [24, 24],
    iconAnchor: [12, 12],
  });
};

interface LeafletMapProps {
  center?: [number, number];
  zoom?: number;
  markers?: Array<{ lat: number; lng: number; popup?: React.ReactNode; color?: string; id?: string }>;
  route?: [number, number][];
  className?: string;
  isSatellite?: boolean;
}

const RecenterMap = ({ center }: { center: [number, number] }) => {
  const map = useMap();
  useEffect(() => {
    map.setView(center);
  }, [center, map]);
  return null;
};

export const LeafletMap: React.FC<LeafletMapProps> = ({ 
  center = [51.505, -0.09], 
  zoom = 13, 
  markers = [], 
  route,
  className,
  isSatellite = false
}) => {
  const tileUrl = isSatellite 
    ? "https://server.arcgisonline.com/ArcGIS/rest/services/World_Imagery/MapServer/tile/{z}/{y}/{x}"
    : "https://{s}.basemaps.cartocdn.com/dark_all/{z}/{x}/{y}{r}.png"; // Premium dark map by default

  return (
    <div className={cn("w-full h-full relative", className)}>
      <MapContainer 
        center={center} 
        zoom={zoom} 
        className="w-full h-full"
        zoomControl={false}
      >
        <TileLayer
          attribution='&copy; <a href="https://www.openstreetmap.org/copyright">OpenStreetMap</a> contributors'
          url={tileUrl}
        />
        <RecenterMap center={center} />
        
        {markers.map((marker, idx) => (
          <Marker 
            key={marker.id || idx} 
            position={[marker.lat, marker.lng]}
            icon={marker.color ? createCustomIcon(marker.color) : undefined}
          >
            {marker.popup && <Popup className="glass-popup">{marker.popup}</Popup>}
          </Marker>
        ))}

        {route && route.length > 0 && (
          <Polyline 
            positions={route} 
            color="hsl(217 91% 60%)" // Primary blue
            weight={6}
            opacity={0.8}
            className="route-line"
          />
        )}
      </MapContainer>

      {/* Global overrides for leaflet popups to make them glassmorphic */}
      <style dangerouslySetInnerHTML={{__html: `
        .leaflet-popup-content-wrapper {
          background: rgba(10, 15, 28, 0.8) !important;
          backdrop-filter: blur(16px);
          border: 1px solid rgba(255, 255, 255, 0.1);
          color: white;
          border-radius: 12px;
          box-shadow: 0 10px 40px rgba(0,0,0,0.5);
        }
        .leaflet-popup-tip {
          background: rgba(10, 15, 28, 0.8) !important;
        }
        .route-line {
          filter: drop-shadow(0 0 8px hsl(217 91% 60% / 0.5));
        }
      `}} />
    </div>
  );
};
