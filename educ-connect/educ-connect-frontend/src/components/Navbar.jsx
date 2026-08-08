import { useNavigate } from 'react-router-dom';
import { useState, useEffect } from 'react';
import { useTranslation } from 'react-i18next';
import Logo from './Logo';
import { useCart } from '../context/CartContext';
import './Navbar.css';

const Navbar = ({ title }) => {
  const navigate = useNavigate();
  const userName = localStorage.getItem('userName') || 'Utilisateur';
  const userRole = localStorage.getItem('userRole');
  const initial = userName.charAt(0).toUpperCase();
  const { totalItems } = useCart();
  const { t, i18n } = useTranslation();
  const currentLang = i18n.language;

  const [dark, setDark] = useState(() => localStorage.getItem('theme') === 'dark');

  useEffect(() => {
    document.documentElement.setAttribute('data-theme', dark ? 'dark' : 'light');
    localStorage.setItem('theme', dark ? 'dark' : 'light');
  }, [dark]);

  const toggleLang = () => {
    const next = currentLang === 'fr' ? 'en' : 'fr';
    i18n.changeLanguage(next);
    localStorage.setItem('lang', next);
  };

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

        {/* Dark mode toggle */}
        <button className="lang-toggle-btn" onClick={() => setDark(d => !d)} title={dark ? 'Mode clair' : 'Mode sombre'}>
          {dark ? '☀️' : '🌙'}
        </button>

        {/* Toggle langue FR / EN */}
        <button className="lang-toggle-btn" onClick={toggleLang} title="Changer la langue / Switch language">
          🌐 {currentLang === 'fr' ? 'EN' : 'FR'}
        </button>

        {/* Calendrier scolaire */}
        <button className="orders-nav-btn" onClick={() => navigate('/calendar')} title={currentLang === 'fr' ? 'Calendrier scolaire' : 'School calendar'}>
          📅
        </button>

        {/* Mes inscriptions */}
        <button className="orders-nav-btn" onClick={() => navigate('/my-enrollments')} title={currentLang === 'fr' ? 'Mes inscriptions' : 'My enrolments'}>
          🎓
        </button>

        {/* Mes commandes */}
        <button className="orders-nav-btn" onClick={() => navigate('/orders')} title={currentLang === 'fr' ? 'Mes commandes' : 'My orders'}>
          📦
        </button>

        {/* Icône Panier */}
        <button className="cart-nav-btn" onClick={() => navigate('/cart')} title="Mon panier">
          <svg width="18" height="18" viewBox="0 0 24 24" fill="none" stroke="currentColor" strokeWidth="2" strokeLinecap="round" strokeLinejoin="round">
            <circle cx="9" cy="21" r="1"/><circle cx="20" cy="21" r="1"/>
            <path d="M1 1h4l2.68 13.39a2 2 0 0 0 2 1.61h9.72a2 2 0 0 0 2-1.61L23 6H6"/>
          </svg>
          {totalItems > 0 && (
            <span className="cart-nav-badge">{totalItems}</span>
          )}
        </button>

        <div className="user-pill" onClick={() => navigate('/profile')} style={{ cursor: 'pointer' }} title="Mon profil">
          <div className="user-avatar">{initial}</div>
          <span className="user-name">{userName}</span>
        </div>
        <button className="logout-btn" onClick={handleLogout} title={t('nav.logout')}>
          <svg width="16" height="16" viewBox="0 0 24 24" fill="none" stroke="currentColor" strokeWidth="2" strokeLinecap="round" strokeLinejoin="round">
            <path d="M9 21H5a2 2 0 0 1-2-2V5a2 2 0 0 1 2-2h4"/>
            <polyline points="16 17 21 12 16 7"/>
            <line x1="21" y1="12" x2="9" y2="12"/>
          </svg>
          {t('nav.logout')}
        </button>
      </div>
    </nav>
  );
};

export default Navbar;
