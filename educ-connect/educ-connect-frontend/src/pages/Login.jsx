import { useState } from 'react';
import api from '../api/axiosConfig';
import './Login.css';

const Login = () => {
  const [email, setEmail] = useState('');
  const [password, setPassword] = useState('');

  const handleLogin = async (e) => {
    e.preventDefault();
    try {
      const response = await api.post('/auth/login', { email, password });
      localStorage.setItem('userRole', response.data);
      window.location.href = response.data === 'ADMIN' ? '/admin' : '/dashboard';
    } catch (error) {
      alert("Erreur de connexion : Vérifiez vos identifiants.");
      console.error(error);
    }
  };

  return (
    <div className="login-page">
      <div className="login-card">
        <h2 className="login-title">EducConnect</h2>
        <p className="login-subtitle">Connectez-vous à votre espace</p>
        
        <form onSubmit={handleLogin}>
          <div className="form-group">
            <label>Adresse Email</label>
            <input 
              type="email" 
              placeholder="nathanael@exemple.com" 
              required 
              onChange={(e) => setEmail(e.target.value)} 
            />
          </div>
          
          <div className="form-group">
            <label>Mot de passe</label>
            <input 
              type="password" 
              placeholder="••••••••" 
              required 
              onChange={(e) => setPassword(e.target.value)} 
            />
          </div>
          
          <button type="submit" className="submit-btn">
            Se connecter
          </button>
        </form>

        <p style={{ marginTop: '1rem', textAlign: 'center', fontSize: '0.8rem' }}>
          Pas encore de compte ? <a href="/register">Inscrivez-vous ici</a>
        </p>
      </div>
    </div>
  );
};

export default Login;