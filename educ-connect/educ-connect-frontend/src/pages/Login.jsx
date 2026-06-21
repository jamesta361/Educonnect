import { useState } from 'react';
import { useNavigate } from 'react-router-dom';
import api from '../api/axiosConfig';
import Logo from '../components/Logo';
import './Login.css';

const Login = () => {
  const [email, setEmail] = useState('');
  const [password, setPassword] = useState('');
  const [error, setError] = useState('');
  const [loading, setLoading] = useState(false);
  const navigate = useNavigate();

  const handleLogin = async (e) => {
    e.preventDefault();
    setError('');
    setLoading(true);
    try {
      const res = await api.post('/auth/login', { email, password });
      const { role, email: userEmail, nom } = res.data;
      localStorage.setItem('userRole', role);
      localStorage.setItem('userEmail', userEmail);
      localStorage.setItem('userName', nom || userEmail);
      navigate(role === 'ADMIN' ? '/admin' : '/dashboard');
    } catch {
      setError('Email ou mot de passe incorrect.');
    } finally {
      setLoading(false);
    }
  };

  return (
    <div className="auth-layout">
      {/* Panneau gauche — branding */}
      <aside className="auth-hero">
        <div className="hero-inner">
          <div className="hero-logo">
            <Logo size={56} />
            <span className="hero-brand"><span>Educ</span><span className="hero-connect">Connect</span></span>
          </div>
          <h1 className="hero-headline">Le portail scolaire du Cameroun</h1>
          <p className="hero-sub">Trouvez les meilleures écoles, consultez les listes de fournitures et gérez votre parcours académique en un seul endroit.</p>
          <ul className="hero-features">
            <li><span className="feat-icon">🏫</span> Plus de 10 établissements référencés</li>
            <li><span className="feat-icon">📚</span> Listes de fournitures par classe</li>
            <li><span className="feat-icon">📍</span> Localisation géographique des écoles</li>
            <li><span className="feat-icon">🔒</span> Accès sécurisé par vérification email</li>
          </ul>
        </div>
        <div className="hero-bg-circles">
          <div className="circle c1" />
          <div className="circle c2" />
          <div className="circle c3" />
        </div>
      </aside>

      {/* Panneau droit — formulaire */}
      <main className="auth-form-panel">
        <div className="auth-card">
          <div className="auth-card-header">
            <h2>Bon retour 👋</h2>
            <p>Connectez-vous à votre espace EducConnect</p>
          </div>

          {error && <div className="auth-error">{error}</div>}

          <form onSubmit={handleLogin} className="auth-form">
            <div className="field">
              <label>Adresse email</label>
              <input type="email" placeholder="vous@exemple.com" required onChange={e => setEmail(e.target.value)} />
            </div>
            <div className="field">
              <label>Mot de passe</label>
              <input type="password" placeholder="••••••••" required onChange={e => setPassword(e.target.value)} />
            </div>
            <button type="submit" className="auth-btn" disabled={loading}>
              {loading ? <span className="btn-spinner" /> : 'Se connecter'}
            </button>
          </form>

          <p className="auth-switch">
            Pas encore de compte ? <a href="/register">Créer un compte</a>
          </p>
        </div>
      </main>
    </div>
  );
};

export default Login;
