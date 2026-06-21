import { useNavigate } from 'react-router-dom';
import Logo from './Logo';
import './Navbar.css';

const Navbar = ({ title }) => {
  const navigate = useNavigate();
  const userName = localStorage.getItem('userName') || 'Utilisateur';
  const userRole = localStorage.getItem('userRole');
  const initial = userName.charAt(0).toUpperCase();

  const handleLogout = () => {
    localStorage.clear();
    navigate('/');
  };

  return (
    <nav className="navbar">
      <div className="navbar-brand" onClick={() => navigate(userRole === 'ADMIN' ? '/admin' : '/dashboard')}>
        <Logo size={36} />
        <span className="brand-name">
          <span className="brand-educ">Educ</span>
          <span className="brand-connect">Connect</span>
        </span>
      </div>

      {title && <div className="navbar-title">{title}</div>}

      <div className="navbar-right">
        {userRole === 'ADMIN' && (
          <span className="role-badge">Admin</span>
        )}
        <div className="user-pill">
          <div className="user-avatar">{initial}</div>
          <span className="user-name">{userName}</span>
        </div>
        <button className="logout-btn" onClick={handleLogout} title="Se déconnecter">
          <svg width="16" height="16" viewBox="0 0 24 24" fill="none" stroke="currentColor" strokeWidth="2" strokeLinecap="round" strokeLinejoin="round">
            <path d="M9 21H5a2 2 0 0 1-2-2V5a2 2 0 0 1 2-2h4"/>
            <polyline points="16 17 21 12 16 7"/>
            <line x1="21" y1="12" x2="9" y2="12"/>
          </svg>
          Déconnexion
        </button>
      </div>
    </nav>
  );
};

export default Navbar;
