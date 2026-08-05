import { useEffect, useState, useMemo, lazy, Suspense } from 'react';
import { useNavigate } from 'react-router-dom';
import { useTranslation } from 'react-i18next';
import api from '../api/axiosConfig';
import Navbar from '../components/Navbar';
import './Dashboard.css';

const MapView = lazy(() => import('../components/MapView'));

const CITIES = ['Toutes', 'Yaoundé', 'Douala', 'Bafoussam', 'Bamenda', 'Buea', 'Garoua', 'Maroua', 'Ngaoundéré', 'Bertoua', 'Ebolowa'];
const VIEWS  = ['Liste', 'Carte'];

function schoolType(name = '') {
  const n = name.toLowerCase();
  if (n.includes('lycée') || n.includes('government') || n.includes('gbhs')) return 'Public';
  if (n.includes('bilingue') || n.includes('bilingual')) return 'Bilingue';
  if (n.includes('libermann') || n.includes('vogt') || n.includes('retraite') || n.includes('sacred') || n.includes('saker')) return 'Catholique/Protestant';
  if (n.includes('siantou') || n.includes('enko') || n.includes('international')) return 'Privé laïc';
  return 'Autre';
}

const haversine = (lat1, lon1, lat2, lon2) => {
  const R = 6371;
  const dLat = (lat2 - lat1) * Math.PI / 180;
  const dLon = (lon2 - lon1) * Math.PI / 180;
  const a = Math.sin(dLat/2)**2 + Math.cos(lat1*Math.PI/180)*Math.cos(lat2*Math.PI/180)*Math.sin(dLon/2)**2;
  return R * 2 * Math.atan2(Math.sqrt(a), Math.sqrt(1-a));
};

const Dashboard = () => {
  const [schools, setSchools] = useState([]);
  const [loading, setLoading] = useState(true);
  const [search, setSearch] = useState('');
  const [city, setCity]     = useState('Toutes');
  const [type, setType]     = useState('Tous');
  const [view, setView]     = useState('Liste');
  const [userPos, setUserPos]     = useState(null);
  const [geoLoading, setGeoLoading] = useState(false);
  const [nearbyActive, setNearbyActive] = useState(false);
  const navigate = useNavigate();
  const { t } = useTranslation();

  useEffect(() => {
    api.get('/schools')
      .then(r => setSchools(r.data))
      .catch(console.error)
      .finally(() => setLoading(false));
  }, []);

  const locateMe = () => {
    if (!navigator.geolocation) return;
    setGeoLoading(true);
    navigator.geolocation.getCurrentPosition(
      (pos) => {
        setUserPos({ lat: pos.coords.latitude, lng: pos.coords.longitude });
        setNearbyActive(true);
        setCity('Toutes');
        setGeoLoading(false);
      },
      () => setGeoLoading(false)
    );
  };

  const withDistance = useMemo(() => schools.map(s => ({
    ...s,
    distance: (userPos && s.latitude && s.longitude)
      ? haversine(userPos.lat, userPos.lng, s.latitude, s.longitude)
      : null,
  })), [schools, userPos]);

  const filtered = useMemo(() => {
    let list = withDistance.filter(s => {
      const matchCity   = city === 'Toutes' || s.city === city;
      const matchType   = type === 'Tous'   || schoolType(s.name) === type;
      const matchSearch = s.name.toLowerCase().includes(search.toLowerCase()) ||
                          s.city?.toLowerCase().includes(search.toLowerCase());
      return matchCity && matchType && matchSearch;
    });
    if (nearbyActive && userPos) list = list.sort((a, b) => (a.distance ?? 9999) - (b.distance ?? 9999));
    return list;
  }, [withDistance, city, type, search, nearbyActive, userPos]);

  const stats = useMemo(() => ({
    total:   schools.length,
    yaounde: schools.filter(s => s.city === 'Yaoundé').length,
    douala:  schools.filter(s => s.city === 'Douala').length,
    classes: schools.reduce((sum, s) => sum + (s.classrooms?.length || 0), 0),
    regions: new Set(schools.map(s => s.city)).size,
  }), [schools]);

  return (
    <div className="dash-page">
      <Navbar title={t('dashboard.title')} />

      <div className="dash-body">
        {/* Stats */}
        <div className="stats-row">
          <div className="stat-card"><span className="stat-n">{stats.total}</span><span className="stat-l">{t('dashboard.stat_schools')}</span></div>
          <div className="stat-card"><span className="stat-n">{stats.regions}</span><span className="stat-l">{t('dashboard.stat_regions', 'Villes couvertes')}</span></div>
          <div className="stat-card"><span className="stat-n">{stats.yaounde}</span><span className="stat-l">{t('dashboard.stat_yaounde')}</span></div>
          <div className="stat-card"><span className="stat-n">{stats.classes}</span><span className="stat-l">{t('dashboard.stat_classes')}</span></div>
        </div>

        {/* Bannière boutique accessoires */}
        <div
          style={{
            background: 'linear-gradient(135deg, #2563eb 0%, #7c3aed 100%)',
            borderRadius: 14, padding: '1.1rem 1.5rem',
            display: 'flex', alignItems: 'center', justifyContent: 'space-between', flexWrap: 'wrap',
            gap: '0.75rem', marginBottom: '1rem', cursor: 'pointer',
          }}
          onClick={() => navigate('/accessories')}
          role="button"
        >
          <div style={{ color: '#fff' }}>
            <div style={{ fontWeight: 800, fontSize: '1rem', marginBottom: 2 }}>🛍️ Boutique EducConnect</div>
            <div style={{ fontSize: '0.82rem', opacity: 0.85 }}>Gourdes, sacs à dos, calculatrices, tenues scolaires…</div>
          </div>
          <span style={{ background: 'rgba(255,255,255,.2)', color: '#fff', padding: '0.4rem 1rem', borderRadius: 8, fontWeight: 700, fontSize: '0.85rem', whiteSpace: 'nowrap' }}>
            Découvrir →
          </span>
        </div>

        {/* Barre de recherche + filtres */}
        <div className="search-bar-row">
          <div className="search-input-wrap">
            <svg className="search-icon" width="16" height="16" viewBox="0 0 24 24" fill="none" stroke="currentColor" strokeWidth="2"><circle cx="11" cy="11" r="8"/><path d="m21 21-4.35-4.35"/></svg>
            <input
              className="search-input"
              type="text"
              placeholder={t('dashboard.search_placeholder')}
              value={search}
              onChange={e => setSearch(e.target.value)}
            />
            {search && <button className="search-clear" onClick={() => setSearch('')}>✕</button>}
          </div>
          <button
            className={`geo-btn ${nearbyActive ? 'active' : ''}`}
            onClick={() => nearbyActive ? setNearbyActive(false) : locateMe()}
            disabled={geoLoading}
            title={nearbyActive ? 'Désactiver le tri par distance' : 'Trouver les écoles près de moi'}
          >
            {geoLoading ? '⏳' : '📍'} {nearbyActive ? (t('dashboard.all_cities') === 'All' ? 'Nearby' : 'Près de moi ✓') : (t('dashboard.all_cities') === 'All' ? 'Near me' : 'Près de moi')}
          </button>
          <div className="dash-toolbar">
            <div className="city-tabs">
              {CITIES.map(c => (
                <button key={c} className={`city-tab ${city === c ? 'active' : ''}`} onClick={() => setCity(c)}>
                  {c === 'Toutes' ? t('dashboard.all_cities') : c}
                </button>
              ))}
            </div>
            <select className="type-select" value={type} onChange={e => setType(e.target.value)}>
              <option value="Tous">{t('dashboard.all_types')}</option>
              <option value="Public">{t('dashboard.type_public')}</option>
              <option value="Catholique/Protestant">{t('dashboard.type_catholic')}</option>
              <option value="Privé laïc">{t('dashboard.type_private')}</option>
              <option value="Bilingue">{t('dashboard.type_bilingual')}</option>
            </select>
            <div className="view-tabs">
              {VIEWS.map(v => (
                <button key={v} className={`view-tab ${view === v ? 'active' : ''}`} onClick={() => setView(v)}>
                  {v === 'Liste' ? '⊞' : '📍'} {v === 'Liste' ? t('dashboard.view_list') : t('dashboard.view_map')}
                </button>
              ))}
            </div>
          </div>
        </div>

        {/* Vue carte */}
        {view === 'Carte' && (
          <Suspense fallback={<div className="dash-map-loading">Chargement de la carte…</div>}>
            <MapView schools={schools} />
          </Suspense>
        )}

        {/* Vue liste */}
        {view === 'Liste' && (
          loading ? (
            <div className="dash-loading">
              {[1,2,3,4,5,6].map(i => <div key={i} className="card-skeleton" />)}
            </div>
          ) : filtered.length === 0 ? (
            <div className="dash-empty">
              <span className="empty-icon">🔍</span>
              <p>{t('dashboard.no_result')} "<strong>{search}</strong>"</p>
              <button onClick={() => { setSearch(''); setCity('Toutes'); setType('Tous'); }}>{t('dashboard.reset')}</button>
            </div>
          ) : (
            <div className="schools-grid">
              {filtered.map(school => (
                <div key={school.id} className="school-card" onClick={() => navigate(`/school/${school.id}`)}>
                  <div className="card-img-wrap">
                    {school.imageUrl
                      ? <img src={school.imageUrl} alt={school.name} className="card-img" />
                      : <div className="card-img-placeholder">🏫</div>
                    }
                    <span className="card-city-badge">📍 {school.city}</span>
                  </div>
                  <div className="card-body">
                    <h3 className="card-name">{school.name}</h3>
                    {school.biography && (
                      <p className="card-bio">{school.biography.slice(0, 90)}{school.biography.length > 90 ? '…' : ''}</p>
                    )}
                    <div className="card-meta">
                      <span className="meta-item">
                        <svg width="13" height="13" viewBox="0 0 24 24" fill="none" stroke="currentColor" strokeWidth="2"><path d="M2 3h6a4 4 0 0 1 4 4v14a3 3 0 0 0-3-3H2z"/><path d="M22 3h-6a4 4 0 0 0-4 4v14a3 3 0 0 1 3-3h7z"/></svg>
                        {school.classrooms?.length || 0} {t('dashboard.classes')}
                      </span>
                      <span className="meta-type">{schoolType(school.name)}</span>
                      {school.distance != null && (
                        <span className="meta-distance">📍 {school.distance < 1 ? `${(school.distance*1000).toFixed(0)} m` : `${school.distance.toFixed(1)} km`}</span>
                      )}
                    </div>
                    <button className="card-btn">{t('dashboard.see_school')}</button>
                  </div>
                </div>
              ))}
            </div>
          )
        )}
      </div>
    </div>
  );
};

export default Dashboard;
