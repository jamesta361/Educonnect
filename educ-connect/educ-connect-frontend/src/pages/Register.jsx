import { useState } from 'react';
import { useNavigate } from 'react-router-dom';
import api from '../api/axiosConfig';
import Logo from '../components/Logo';
import './Login.css';

const Register = () => {
  const [step, setStep] = useState(1);
  const [formData, setFormData] = useState({ nom: '', email: '', telephone: '', password: '' });
  const [otp, setOtp] = useState('');
  const [error, setError] = useState('');
  const [loading, setLoading] = useState(false);
  const navigate = useNavigate();

  const handleChange = e => setFormData({ ...formData, [e.target.name]: e.target.value });

  const handleInit = async (e) => {
    e.preventDefault();
    setError('');
    setLoading(true);
    try {
      await api.post('/auth/register/init', { email: formData.email });
      setStep(2);
    } catch (err) {
      setError(err.response?.data?.message || "Erreur lors de l'envoi du code.");
    } finally { setLoading(false); }
  };

  const handleVerify = async (e) => {
    e.preventDefault();
    setError('');
    setLoading(true);
    try {
      await api.post('/auth/register/verify', { ...formData, otp, role: 'USER' });
      alert('Inscription réussie ! Vous pouvez vous connecter.');
      navigate('/');
    } catch (err) {
      setError(err.response?.data?.message || 'Code incorrect ou expiré.');
    } finally { setLoading(false); }
  };

  return (
    <div className="auth-layout">
      <aside className="auth-hero">
        <div className="hero-inner">
          <div className="hero-logo">
            <Logo size={56} />
            <span className="hero-brand"><span>Educ</span><span className="hero-connect">Connect</span></span>
          </div>
          <h1 className="hero-headline">Rejoignez la communauté EducConnect</h1>
          <p className="hero-sub">Inscription simple et sécurisée en 2 étapes — votre adresse email est vérifiée par code OTP.</p>
          <ul className="hero-features">
            <li><span className="feat-icon">✅</span> Inscription gratuite et rapide</li>
            <li><span className="feat-icon">📧</span> Vérification par email (OTP)</li>
            <li><span className="feat-icon">🎓</span> Accès aux listes de toutes les classes</li>
            <li><span className="feat-icon">🗺️</span> Carte des établissements du Cameroun</li>
          </ul>
        </div>
        <div className="hero-bg-circles">
          <div className="circle c1" /><div className="circle c2" /><div className="circle c3" />
        </div>
      </aside>

      <main className="auth-form-panel">
        <div className="auth-card">
          <div className="auth-card-header">
            <h2>{step === 1 ? 'Créer un compte' : 'Vérifier votre email'}</h2>
            <p>{step === 1 ? 'Renseignez vos informations pour commencer' : `Code envoyé à ${formData.email}`}</p>
          </div>

          {/* Indicateur d'étapes */}
          <div className="step-track">
            <div className={`step-dot ${step >= 1 ? 'active' : 'idle'}`}>1</div>
            <div className={`step-line ${step === 2 ? 'done' : ''}`} />
            <div className={`step-dot ${step === 2 ? 'active' : 'idle'}`}>2</div>
          </div>

          {error && <div className="auth-error">{error}</div>}

          {step === 1 ? (
            <form onSubmit={handleInit} className="auth-form">
              <div className="field">
                <label>Nom complet</label>
                <input type="text" name="nom" placeholder="Jean Dupont" required onChange={handleChange} />
              </div>
              <div className="field">
                <label>Adresse email</label>
                <input type="email" name="email" placeholder="vous@exemple.com" required onChange={handleChange} />
              </div>
              <div className="field">
                <label>Numéro de téléphone</label>
                <input type="tel" name="telephone" placeholder="6XXXXXXXX" required pattern="[0-9]{9}" onChange={handleChange} />
                <small style={{ fontSize: '0.72rem', color: 'var(--text-3)' }}>9 chiffres sans espaces ni indicatif</small>
              </div>
              <div className="field">
                <label>Mot de passe</label>
                <input type="password" name="password" placeholder="••••••••" required minLength={6} onChange={handleChange} />
              </div>
              <button type="submit" className="auth-btn" disabled={loading}>
                {loading ? <span className="btn-spinner" /> : 'Recevoir le code de vérification →'}
              </button>
            </form>
          ) : (
            <form onSubmit={handleVerify} className="auth-form">
              <p className="otp-hint">
                Un code à 6 chiffres a été envoyé à <strong>{formData.email}</strong>. Entrez-le ci-dessous pour finaliser votre inscription.
              </p>
              <div className="field otp-input">
                <label>Code de vérification</label>
                <input type="text" inputMode="numeric" maxLength={6} placeholder="000000" required onChange={e => setOtp(e.target.value)} />
              </div>
              <button type="submit" className="auth-btn" disabled={loading}>
                {loading ? <span className="btn-spinner" /> : "Confirmer l'inscription"}
              </button>
              <button type="button" className="btn-ghost" onClick={() => { setStep(1); setError(''); }}>
                ← Modifier mes informations
              </button>
            </form>
          )}

          <p className="auth-switch">Déjà un compte ? <a href="/">Se connecter</a></p>
        </div>
      </main>
    </div>
  );
};

export default Register;
