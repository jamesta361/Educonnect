import { useNavigate } from 'react-router-dom';
import Logo from '../components/Logo';
import './NotFound.css';

const NotFound = () => {
  const navigate = useNavigate();
  const isLogged = !!localStorage.getItem('userRole');

  return (
    <div className="nf-page">
      <div className="nf-card">
        <Logo size={52} />
        <div className="nf-code">404</div>
        <h1 className="nf-title">Page introuvable</h1>
        <p className="nf-sub">La page que vous cherchez n'existe pas ou a été déplacée.</p>
        <div className="nf-actions">
          <button className="nf-btn-primary" onClick={() => navigate(isLogged ? '/dashboard' : '/')}>
            {isLogged ? 'Retour au tableau de bord' : "Retour à l'accueil"}
          </button>
          {isLogged && (
            <button className="nf-btn-ghost" onClick={() => navigate(-1)}>
              ← Page précédente
            </button>
          )}
        </div>
      </div>
    </div>
  );
};

export default NotFound;
