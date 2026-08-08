import { useEffect, useState } from 'react';
import { useNavigate } from 'react-router-dom';
import Logo from '../components/Logo';
import api from '../api/axiosConfig';
import './LandingPage.css';

const FEATURES = [
  {
    icon: '🏫',
    title: 'Annuaire des établissements',
    desc: 'Accédez à un répertoire complet des écoles primaires et secondaires du Cameroun avec leurs informations détaillées, localisation et contacts.',
  },
  {
    icon: '📋',
    title: 'Listes de fournitures',
    desc: 'Consultez les listes officielles de fournitures scolaires par classe et par établissement, avec les prix estimés en Francs CFA.',
  },
  {
    icon: '🛒',
    title: 'Commande en ligne',
    desc: 'Constituez votre panier de fournitures scolaires et passez vos commandes directement depuis la plateforme, en toute simplicité.',
  },
  {
    icon: '📍',
    title: 'Carte interactive',
    desc: 'Localisez les établissements scolaires sur une carte interactive couvrant les 10 régions du Cameroun pour trouver l\'école la plus proche.',
  },
];

const STEPS = [
  { n: '01', title: 'Créez votre compte', desc: 'Inscrivez-vous gratuitement en quelques secondes avec vérification par email.' },
  { n: '02', title: 'Choisissez une école', desc: 'Parcourez notre annuaire et sélectionnez l\'établissement de votre enfant.' },
  { n: '03', title: 'Commandez les fournitures', desc: 'Consultez la liste par classe, ajoutez au panier et passez votre commande.' },
];

const LandingPage = () => {
  const navigate = useNavigate();
  const [stats, setStats] = useState({ schools: 0, cities: 0, classes: 0 });

  useEffect(() => {
    api.get('/schools').then(r => {
      const schools = r.data;
      const cities = new Set(schools.map(s => s.city)).size;
      const classes = schools.reduce((sum, s) => sum + (s.classrooms?.length || 0), 0);
      setStats({ schools: schools.length, cities, classes });
    }).catch(() => {});
  }, []);

  return (
    <div className="lp-root">
      {/* ─── Navbar publique ─── */}
      <nav className="lp-nav">
        <div className="lp-nav-brand">
          <Logo size={36} />
          <span className="lp-brand-text"><span>Educ</span><span className="lp-brand-connect">Connect</span></span>
        </div>
        <div className="lp-nav-actions">
          <button className="lp-btn-ghost" onClick={() => navigate('/sponsors')}>Partenaires</button>
          <button className="lp-btn-ghost" onClick={() => navigate('/login')}>Se connecter</button>
          <button className="lp-btn-primary" onClick={() => navigate('/register')}>Créer un compte</button>
        </div>
      </nav>

      {/* ─── Hero ─── */}
      <section className="lp-hero">
        <div className="lp-hero-bg">
          <div className="lp-orb lp-orb1" />
          <div className="lp-orb lp-orb2" />
          <div className="lp-orb lp-orb3" />
        </div>
        <div className="lp-hero-content">
          <div className="lp-hero-badge">🇨🇲 Portail officiel scolaire du Cameroun</div>
          <h1 className="lp-hero-title">
            L'éducation camerounaise,<br />
            <span className="lp-hero-accent">enfin numérisée</span>
          </h1>
          <p className="lp-hero-sub">
            EducConnect connecte parents, élèves et établissements scolaires en un seul portail numérique.
            Trouvez votre école, consultez les fournitures requises et commandez en ligne.
          </p>
          <div className="lp-hero-ctas">
            <button className="lp-cta-main" onClick={() => navigate('/register')}>
              Commencer gratuitement →
            </button>
            <button className="lp-cta-sec" onClick={() => navigate('/login')}>
              J'ai déjà un compte
            </button>
          </div>
          {/* Stats live */}
          <div className="lp-hero-stats">
            <div className="lp-hstat">
              <span className="lp-hstat-n">{stats.schools}+</span>
              <span className="lp-hstat-l">Établissements</span>
            </div>
            <div className="lp-hstat-sep" />
            <div className="lp-hstat">
              <span className="lp-hstat-n">{stats.cities}+</span>
              <span className="lp-hstat-l">Villes</span>
            </div>
            <div className="lp-hstat-sep" />
            <div className="lp-hstat">
              <span className="lp-hstat-n">{stats.classes}+</span>
              <span className="lp-hstat-l">Classes</span>
            </div>
            <div className="lp-hstat-sep" />
            <div className="lp-hstat">
              <span className="lp-hstat-n">100%</span>
              <span className="lp-hstat-l">Gratuit</span>
            </div>
          </div>
        </div>
      </section>

      {/* ─── Fonctionnalités ─── */}
      <section className="lp-section lp-features">
        <div className="lp-section-inner">
          <div className="lp-section-label">Fonctionnalités</div>
          <h2 className="lp-section-title">Tout ce dont vous avez besoin</h2>
          <p className="lp-section-sub">Une plateforme complète pour simplifier la rentrée scolaire au Cameroun</p>
          <div className="lp-features-grid">
            {FEATURES.map((f, i) => (
              <div key={i} className="lp-feature-card">
                <div className="lp-feature-icon">{f.icon}</div>
                <h3 className="lp-feature-title">{f.title}</h3>
                <p className="lp-feature-desc">{f.desc}</p>
              </div>
            ))}
          </div>
        </div>
      </section>

      {/* ─── Comment ça marche ─── */}
      <section className="lp-section lp-how">
        <div className="lp-section-inner">
          <div className="lp-section-label">Simple & rapide</div>
          <h2 className="lp-section-title">Comment ça marche ?</h2>
          <p className="lp-section-sub">Trois étapes suffisent pour accéder à toutes les ressources scolaires</p>
          <div className="lp-steps">
            {STEPS.map((s, i) => (
              <div key={i} className="lp-step">
                <div className="lp-step-num">{s.n}</div>
                {i < STEPS.length - 1 && <div className="lp-step-line" />}
                <h3 className="lp-step-title">{s.title}</h3>
                <p className="lp-step-desc">{s.desc}</p>
              </div>
            ))}
          </div>
        </div>
      </section>

      {/* ─── Impact / mission ─── */}
      <section className="lp-section lp-mission">
        <div className="lp-section-inner lp-mission-inner">
          <div className="lp-mission-text">
            <div className="lp-section-label">Notre mission</div>
            <h2 className="lp-section-title lp-mission-title">Digitaliser l'éducation camerounaise</h2>
            <p className="lp-mission-desc">
              EducConnect est né de la volonté de moderniser l'accès à l'information scolaire au Cameroun.
              Chaque année, des milliers de familles peinent à trouver les listes de fournitures,
              les informations sur les établissements ou à faire leurs achats avant la rentrée.
            </p>
            <p className="lp-mission-desc">
              Notre plateforme offre une solution numérique centralisée, accessible sur mobile comme sur desktop,
              pour simplifier la rentrée scolaire de chaque famille camerounaise.
            </p>
            <div className="lp-mission-tags">
              <span className="lp-tag">🎓 Éducation inclusive</span>
              <span className="lp-tag">🇨🇲 Made in Cameroun</span>
              <span className="lp-tag">📱 Mobile first</span>
              <span className="lp-tag">🔒 100% Sécurisé</span>
            </div>
          </div>
          <div className="lp-mission-visual">
            <div className="lp-mission-card lp-mc1">
              <span className="lp-mc-icon">📚</span>
              <span>Listes officielles</span>
            </div>
            <div className="lp-mission-card lp-mc2">
              <span className="lp-mc-icon">🏫</span>
              <span>{stats.schools > 0 ? `${stats.schools} établissements` : 'Tout le Cameroun'}</span>
            </div>
            <div className="lp-mission-card lp-mc3">
              <span className="lp-mc-icon">💳</span>
              <span>Commande sécurisée</span>
            </div>
            <div className="lp-mission-card lp-mc4">
              <span className="lp-mc-icon">📍</span>
              <span>Carte interactive</span>
            </div>
          </div>
        </div>
      </section>

      {/* ─── CTA final ─── */}
      <section className="lp-cta-section">
        <div className="lp-cta-inner">
          <h2 className="lp-cta-title">Prêt pour la rentrée ?</h2>
          <p className="lp-cta-sub">
            Rejoignez EducConnect dès aujourd'hui. Inscription gratuite, sans engagement.
          </p>
          <div className="lp-cta-btns">
            <button className="lp-cta-main lp-cta-main-w" onClick={() => navigate('/register')}>
              Créer mon compte gratuitement
            </button>
            <button className="lp-cta-sec lp-cta-sec-w" onClick={() => navigate('/login')}>
              Se connecter
            </button>
          </div>
        </div>
      </section>

      {/* ─── Footer ─── */}
      <footer className="lp-footer">
        <div className="lp-footer-inner">
          <div className="lp-footer-brand">
            <Logo size={32} />
            <span className="lp-footer-name"><span>Educ</span><span className="lp-brand-connect">Connect</span></span>
          </div>
          <p className="lp-footer-tagline">Le portail scolaire numérique du Cameroun</p>
          <p className="lp-footer-copy">© {new Date().getFullYear()} EducConnect. Tous droits réservés. · <span style={{ cursor: 'pointer', color: '#2563eb' }} onClick={() => navigate('/sponsors')}>Devenir partenaire</span></p>
        </div>
      </footer>
    </div>
  );
};

export default LandingPage;
