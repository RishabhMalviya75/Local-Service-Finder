import React, { useEffect } from 'react';
import { MapContainer, TileLayer, Marker, Popup, Circle, Polyline, useMap } from 'react-leaflet';
import L from 'leaflet';

// Custom Map Pin Icons using SVGs
const createCustomIcon = (color, label, iconSvg) => {
  return L.divIcon({
    className: 'custom-map-marker',
    html: `
      <div style="
        background: ${color};
        color: white;
        padding: 6px 12px;
        border-radius: 20px;
        font-weight: 700;
        font-size: 12px;
        box-shadow: 0 4px 14px rgba(0,0,0,0.4);
        display: flex;
        align-items: center;
        gap: 6px;
        white-space: nowrap;
        border: 2px solid white;
      ">
        <span>${iconSvg || '📍'}</span>
        <span>${label}</span>
      </div>
    `,
    iconSize: [120, 36],
    iconAnchor: [60, 18]
  });
};

const MapRecenter = ({ center }) => {
  const map = useMap();
  useEffect(() => {
    if (center && center.lat && center.lng) {
      map.setView([center.lat, center.lng], map.getZoom());
    }
  }, [center, map]);
  return null;
};

export default function LiveTrackingMap({
  customerPos = { lat: 40.7150, lng: -74.0020 },
  providers = [],
  activeProvider = null,
  activeBooking = null,
  radiusKm = 15,
  height = '420px'
}) {
  const centerPos = activeProvider
    ? [activeProvider.lat, activeProvider.lng]
    : [customerPos.lat, customerPos.lng];

  // Route trajectory polyline from active provider to customer
  const polylineCoords = activeProvider ? [
    [activeProvider.lat, activeProvider.lng],
    [customerPos.lat, customerPos.lng]
  ] : [];

  return (
    <div style={{ height, width: '100%', borderRadius: '16px', overflow: 'hidden', border: '1px solid rgba(255,255,255,0.1)' }}>
      <MapContainer center={centerPos} zoom={13} scrollWheelZoom={true} style={{ height: '100%', width: '100%' }}>
        <TileLayer
          attribution='&copy; <a href="https://www.openstreetmap.org/copyright">OpenStreetMap</a> contributors'
          url="https://{s}.basemaps.cartocdn.com/rastertiles/voyager/{z}/{x}/{y}{r}.png"
        />

        <MapRecenter center={{ lat: centerPos[0], lng: centerPos[1] }} />

        {/* Search Radius Circle */}
        <Circle
          center={[customerPos.lat, customerPos.lng]}
          radius={radiusKm * 1000}
          pathOptions={{ color: '#3b82f6', fillColor: '#3b82f6', fillOpacity: 0.08, weight: 1.5, dashArray: '6, 6' }}
        />

        {/* Customer Home Pin */}
        <Marker
          position={[customerPos.lat, customerPos.lng]}
          icon={createCustomIcon('#3b82f6', 'Your Address', '🏠')}
        >
          <Popup>
            <div style={{ padding: '6px' }}>
              <strong style={{ color: '#0f172a' }}>Service Destination</strong>
              <p style={{ fontSize: '12px', margin: '4px 0 0', color: '#475569' }}>
                {activeBooking?.address_line || 'Customer Location'}
              </p>
            </div>
          </Popup>
        </Marker>

        {/* Nearby Providers Markers */}
        {providers.map((p) => {
          const isSelected = activeProvider?.id === p.id;
          const badgeColor = p.subscription_tier === 'pro' ? '#8b5cf6' : '#10b981';
          return (
            <Marker
              key={p.id}
              position={[p.lat, p.lng]}
              icon={createCustomIcon(badgeColor, `${p.full_name.split(' ')[0]} (${p.avg_rating}★)`, '🛠️')}
            >
              <Popup>
                <div style={{ padding: '8px', minWidth: '180px', color: '#0f172a' }}>
                  <div style={{ fontWeight: 'bold', fontSize: '14px' }}>{p.full_name}</div>
                  <div style={{ fontSize: '12px', color: '#64748b' }}>{p.bio}</div>
                  <div style={{ marginTop: '6px', fontSize: '12px', fontWeight: '600' }}>
                    Rank Score: <span style={{ color: '#2563eb' }}>{p.rank_score || '0.85'}</span>
                  </div>
                  <div style={{ fontSize: '12px', color: '#059669' }}>
                    Distance: {p.distance_km || '1.2'} km away
                  </div>
                </div>
              </Popup>
            </Marker>
          );
        })}

        {/* Active En Route Provider Animated Pin */}
        {activeProvider && (
          <Marker
            position={[activeProvider.lat, activeProvider.lng]}
            icon={createCustomIcon('#f59e0b', `EN ROUTE: ${activeProvider.full_name}`, '🚗')}
          >
            <Popup>
              <div style={{ padding: '8px', color: '#0f172a' }}>
                <strong style={{ color: '#d97706' }}>⚡ Live Job Tracking Active</strong>
                <p style={{ fontSize: '12px', margin: '4px 0' }}>
                  Provider is traveling to your location.
                </p>
              </div>
            </Popup>
          </Marker>
        )}

        {/* Connecting trajectory line */}
        {polylineCoords.length === 2 && (
          <Polyline
            positions={polylineCoords}
            pathOptions={{ color: '#f59e0b', weight: 4, opacity: 0.8, dashArray: '8, 8' }}
          />
        )}
      </MapContainer>
    </div>
  );
}
