import { useEffect, useRef } from 'react';
import { useNavigate } from 'react-router-dom';
import L from 'leaflet';
import 'leaflet/dist/leaflet.css';

delete L.Icon.Default.prototype._getIconUrl;
L.Icon.Default.mergeOptions({
  iconRetinaUrl: 'https://unpkg.com/leaflet@1.9.4/dist/images/marker-icon-2x.png',
  iconUrl: 'https://unpkg.com/leaflet@1.9.4/dist/images/marker-icon.png',
  shadowUrl: 'https://unpkg.com/leaflet@1.9.4/dist/images/marker-shadow.png',
});

const CITY_COLORS = {
  'Yaoundé': '#4f46e5',
  'Douala': '#10b981',
};

function schoolIcon(city) {
  const color = CITY_COLORS[city] || '#6366f1';
  const svg = `<svg xmlns="http://www.w3.org/2000/svg" width="32" height="40" viewBox="0 0 32 40">
    <ellipse cx="16" cy="37" rx="6" ry="3" fill="rgba(0,0,0,.2)"/>
    <path d="M16 0C9.4 0 4 5.4 4 12c0 9 12 26 12 26S28 21 28 12C28 5.4 22.6 0 16 0z" fill="${color}"/>
    <circle cx="16" cy="12" r="7" fill="white"/>
    <text x="16" y="16" text-anchor="middle" font-size="9" fill="${color}" font-weight="bold" font-family="sans-serif">🏫</text>
  </svg>`;
  return L.divIcon({
    html: svg,
    className: '',
    iconSize: [32, 40],
    iconAnchor: [16, 40],
    popupAnchor: [0, -40],
  });
}

const MapView = ({ schools, zoom, height }) => {
  const mapRef = useRef(null);
  const leafletMap = useRef(null);
  const navigate = useNavigate();

  const defaultCenter = schools?.length === 1 && schools[0].latitude
    ? [schools[0].latitude, schools[0].longitude]
    : [4.5, 11.5];
  const defaultZoom = zoom || 6;

  useEffect(() => {
    if (leafletMap.current || !mapRef.current) return;

    leafletMap.current = L.map(mapRef.current, {
      center: defaultCenter,
      zoom: defaultZoom,
      zoomControl: true,
    });

    L.tileLayer('https://{s}.tile.openstreetmap.org/{z}/{x}/{y}.png', {
      attribution: '© <a href="https://www.openstreetmap.org/">OpenStreetMap</a>',
      maxZoom: 18,
    }).addTo(leafletMap.current);

    return () => {
      leafletMap.current?.remove();
      leafletMap.current = null;
    };
  }, []);

  useEffect(() => {
    if (!leafletMap.current || !schools?.length) return;

    schools.forEach(school => {
      if (!school.longitude || !school.latitude) return;
      const marker = L.marker([school.latitude, school.longitude], {
        icon: schoolIcon(school.city),
      });
      marker.bindPopup(`
        <div style="font-family:system-ui,sans-serif;min-width:180px">
          <strong style="font-size:0.9rem;color:#1e293b">${school.name}</strong>
          <p style="margin:.35rem 0 .6rem;font-size:.78rem;color:#64748b">📍 ${school.city}</p>
          <button
            onclick="window.__ecNav('${school.id}')"
            style="background:#4f46e5;color:#fff;border:none;padding:.4rem .85rem;border-radius:7px;font-size:.8rem;font-weight:700;cursor:pointer;width:100%"
          >Voir l'école →</button>
        </div>
      `);
      marker.addTo(leafletMap.current);
    });

    window.__ecNav = (id) => navigate(`/school/${id}`);
  }, [schools, navigate]);

  return (
    <div style={{ position: 'relative' }}>
      <div ref={mapRef} style={{ height: height || '520px', borderRadius: '14px', overflow: 'hidden', border: '1px solid var(--border)' }} />
      <div style={{
        position: 'absolute', bottom: 12, left: 12, zIndex: 1000,
        background: 'rgba(255,255,255,.92)', backdropFilter: 'blur(8px)',
        padding: '0.6rem 0.9rem', borderRadius: '10px', border: '1px solid var(--border)',
        display: 'flex', flexDirection: 'column', gap: '0.4rem', fontSize: '0.78rem', fontWeight: 600,
      }}>
        {Object.entries(CITY_COLORS).map(([city, color]) => (
          <div key={city} style={{ display: 'flex', alignItems: 'center', gap: '0.5rem' }}>
            <span style={{ width: 10, height: 10, borderRadius: '50%', background: color, display: 'inline-block' }} />
            {city}
          </div>
        ))}
      </div>
    </div>
  );
};

export default MapView;
