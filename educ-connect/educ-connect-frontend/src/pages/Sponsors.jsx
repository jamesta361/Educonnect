import { useNavigate } from 'react-router-dom';
import Logo from '../components/Logo';
import './Sponsors.css';

const SPONSORS = [
  { name: 'MTN Foundation Cameroun', type: 'Fondation telecom', note: 'Digital Academy · Connect My School (avec UNICEF)', status: 'Cible' },
  { name: 'Fondation Orange Cameroun', type: 'Fondation telecom', note: 'Écoles Numériques · Education+ 2026/2027', status: 'Cible' },
  { name: 'UBA Cameroun', type: 'Banque / SME', note: 'Fonds SME (accord AfCFTA)', status: 'Cible' },
  { name: 'Afriland First Bank', type: 'Banque', note: 'Mécénat éducation local', status: 'Cible' },
  { name: 'UNICEF Cameroun', type: 'Institutionnel', note: 'Connect My School', status: 'Partenaire potentiel' },
  { name: 'Zixtech Hub', type: 'Incubateur', note: 'Accompagnement edtech · Yaoundé', status: 'Accélération' },
];

const TIERS = [
  { tier: 'Bronze', amount: '1 M FCFA', perks: ['Logo sur le site', 'Mentions réseaux', 'Certificat'] },
  { tier: 'Argent', amount: '3 M FCFA', perks: ['Page dédiée Partenaires', 'Communiqué de presse', 'Accès stats'] },
  { tier: 'Or', amount: '5 M+ FCFA', perks: ['Co-branding', 'Événement de lancement', 'Siège au comité produit'] },
  { tier: 'Institutionnel', amount: 'Partenariat', perks: ['Parrainage officiel', 'Feuille de route ministère'] },
];

const Sponsors = () => {
  const navigate = useNavigate();

  return (
    <div className="sp-root">
      <nav className="sp-nav">
        <div className="sp-nav-brand" onClick={() => navigate('/')}>
          <Logo size={34} />
          <span className="sp-brand-text"><span>Educ</span><span className="sp-brand-connect">Connect</span></span>
        </div>
        <div className="sp-nav-actions">
          <button className="sp-btn-ghost" onClick={() => navigate('/')}>Accueil</button>
          <button className="sp-btn-primary" onClick={() => navigate('/register')}>Créer un compte</button>
        </div>
      </nav>

      <section className="sp-hero">
        <div className="sp-hero-badge">🤝 Devenez partenaire d'EducConnect</div>
        <h1 className="sp-hero-title">Construisons l'éducation numérique<br /><span className="sp-accent">du Cameroun, ensemble</span></h1>
        <p className="sp-hero-sub">
          EducConnect référence les écoles des 10 régions, diffuse les fournitures officielles du MINESEC
          et permet l'inscription en ligne + paiement Orange Money / MTN MoMo. Rejoignez nos partenaires
          pour passer du prototype au déploiement national.
        </p>
        <a className="sp-hero-cta" href="/SPONSORING.md" target="_blank" rel="noreferrer">📄 Télécharger le dossier sponsoring</a>
      </section>

      <section className="sp-section">
        <div className="sp-section-inner">
          <div className="sp-section-label">Nos cibles</div>
          <h2 className="sp-section-title">Ils peuvent nous accompagner</h2>
          <div className="sp-grid">
            {SPONSORS.map((s, i) => (
              <div key={i} className="sp-card">
                <div className="sp-card-top">
                  <span className="sp-card-name">{s.name}</span>
                  <span className="sp-card-status">{s.status}</span>
                </div>
                <div className="sp-card-type">{s.type}</div>
                <p className="sp-card-note">{s.note}</p>
              </div>
            ))}
          </div>
        </div>
      </section>

      <section className="sp-section sp-tiers">
        <div className="sp-section-inner">
          <div className="sp-section-label">Contreparties</div>
          <h2 className="sp-section-title">Niveaux de partenariat</h2>
          <div className="sp-grid sp-grid-tiers">
            {TIERS.map((t, i) => (
              <div key={i} className="sp-tier">
                <div className="sp-tier-name">{t.tier}</div>
                <div className="sp-tier-amount">{t.amount}</div>
                <ul className="sp-tier-perks">
                  {t.perks.map((p, j) => <li key={j}>{p}</li>)}
                </ul>
              </div>
            ))}
          </div>
        </div>
      </section>

      <section className="sp-cta">
        <div className="sp-cta-inner">
          <h2>Envie de nous soutenir ?</h2>
          <p>Écrivez-nous à <strong>partenaires@educconnect.cm</strong> ou consultez le dossier complet.</p>
          <div className="sp-cta-btns">
            <a className="sp-cta-main" href="/SPONSORING.md" target="_blank" rel="noreferrer">Voir le dossier</a>
            <button className="sp-cta-sec" onClick={() => navigate('/')}>Retour à l'accueil</button>
          </div>
        </div>
      </section>

      <footer className="sp-footer">
        <p>© {new Date().getFullYear()} EducConnect — Portail scolaire numérique du Cameroun</p>
      </footer>
    </div>
  );
};

export default Sponsors;
