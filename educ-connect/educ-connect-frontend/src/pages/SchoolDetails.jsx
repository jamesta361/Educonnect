import { useEffect, useState, lazy, Suspense } from 'react';
import { useParams, useNavigate } from 'react-router-dom';
import { useTranslation } from 'react-i18next';
import api from '../api/axiosConfig';
import Navbar from '../components/Navbar';
import './SchoolDetails.css';

const MapView = lazy(() => import('../components/MapView'));

const SchoolDetails = () => {
  const { id } = useParams();
  const navigate = useNavigate();
  const { t } = useTranslation();
  const [school, setSchool] = useState(null);
  const [loading, setLoading] = useState(true);

  useEffect(() => {
    api.get(`/schools/${id}`)
      .then(r => setSchool(r.data))
      .catch(console.error)
      .finally(() => setLoading(false));
  }, [id]);

  if (loading) return (
    <div className="sd-page"><Navbar /><div className="sd-loader">Chargement de l'établissement…</div></div>
  );
  if (!school) return (
    <div className="sd-page"><Navbar /><div className="sd-error">Établissement introuvable.</div></div>
  );

  const totalSupplies = school.classrooms?.reduce((s, c) => s + (c.supplies?.length || 0), 0) ?? 0;

  const schoolOnMap = school.longitude && school.latitude ? [school] : [];

  return (
    <div className="sd-page">
      <Navbar title={school.name} />

      {/* Hero */}
      <div className="sd-hero">
        {school.imageUrl
          ? <img src={school.imageUrl} alt={school.name} className="sd-hero-img" />
          : <div className="sd-hero-placeholder">🏫</div>
        }
        <div className="sd-hero-overlay" />
        <div className="sd-hero-content">
          <span className="sd-city-pill">📍 {school.city}</span>
          <h1 className="sd-hero-title">{school.name}</h1>
          <div className="sd-hero-meta">
            <span>{school.classrooms?.length || 0} classes</span>
            <span className="sd-dot">·</span>
            <span>{totalSupplies} fournitures référencées</span>
          </div>
        </div>
      </div>

      {/* Contenu */}
      <div className="sd-body">
        <div className="sd-grid">

          {/* Colonne principale */}
          <div className="sd-main">
            {/* À propos */}
            <section className="sd-card">
              <h2 className="sd-section-title">{t('school.about')}</h2>
              <p className="sd-bio">
                {school.biography ||
                  `Bienvenue au ${school.name}, un établissement scolaire de référence à ${school.city}.`}
              </p>
            </section>

            {/* Localisation avec mini-carte */}
            <section className="sd-card">
              <h2 className="sd-section-title">{t('school.location')}</h2>
              {schoolOnMap.length > 0 ? (
                <Suspense fallback={<div className="sd-map-loading">Chargement de la carte…</div>}>
                  <div className="sd-minimap">
                    <MapView schools={schoolOnMap} zoom={14} height="260px" />
                  </div>
                </Suspense>
              ) : (
                <div className="sd-map-placeholder">
                  <div className="sd-map-icon">📍</div>
                  <div>
                    <div className="sd-map-name">{school.name}</div>
                    <div className="sd-map-city">{school.city}, Cameroun</div>
                  </div>
                </div>
              )}
            </section>

            {/* Classes */}
            <section className="sd-card">
              <h2 className="sd-section-title">
                {t('school.classrooms')}
                <span className="sd-badge">{school.classrooms?.length || 0}</span>
              </h2>
              {school.classrooms && school.classrooms.length > 0 ? (
                <div className="sd-class-list">
                  {school.classrooms.map((cls, idx) => (
                    <div key={cls.id} className="sd-class-item">
                      <div className="sd-class-num">{idx + 1}</div>
                      <div className="sd-class-info">
                        <span className="sd-class-name">{cls.name}</span>
                        <span className="sd-class-supplies">
                          {cls.supplies?.length || 0} {t('dashboard.classes')}
                        </span>
                      </div>
                      <button className="sd-explore-btn" onClick={() => navigate(`/classroom/${cls.id}`)}>
                        {t('school.explore')}
                      </button>
                    </div>
                  ))}
                </div>
              ) : (
                <p className="sd-empty">{t('school.no_classes')}</p>
              )}
            </section>
          </div>

          {/* Sidebar stats */}
          <aside className="sd-sidebar">
            <div className="sd-stat-card">
              <div className="sd-stat-icon">📚</div>
              <span className="sd-stat-num">{school.classrooms?.length || 0}</span>
              <span className="sd-stat-label">{t('school.stat_classes')}</span>
            </div>
            <div className="sd-stat-card">
              <div className="sd-stat-icon">📋</div>
              <span className="sd-stat-num">{totalSupplies}</span>
              <span className="sd-stat-label">{t('school.stat_supplies')}</span>
            </div>
            <div className="sd-stat-card">
              <div className="sd-stat-icon">📍</div>
              <span className="sd-stat-num" style={{ fontSize: '1rem' }}>{school.city}</span>
              <span className="sd-stat-label">{t('school.stat_city')}</span>
            </div>
            <div className="sd-stat-card">
              <div className="sd-stat-icon">✅</div>
              <span className="sd-stat-num" style={{ fontSize: '1rem', color: 'var(--secondary)' }}>{t('school.stat_active')}</span>
              <span className="sd-stat-label">{t('school.stat_status')}</span>
            </div>

            {/* Bouton inscription */}
            <button
              className="sd-enroll-btn"
              onClick={() => navigate(`/enrollment/${school.id}/${encodeURIComponent(school.name)}`)}
            >
              🎓 {t('enrollment.cta', "S'inscrire dans cet établissement")}
            </button>
          </aside>
        </div>
      </div>
    </div>
  );
};

export default SchoolDetails;
