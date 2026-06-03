import { useState } from 'react';
import { useNavigate } from 'react-router-dom';
import api from '../api/axiosConfig';
import './Login.css'; // Utilise le même style que le Login

const Register = () => {
  // Ajout des nouveaux états pour le nom et le téléphone
  const [formData, setFormData] = useState({
    nom: '',
    email: '',
    telephone: '',
    password: ''
  });
  
  const navigate = useNavigate();

  const handleChange = (e) => {
    setFormData({ ...formData, [e.target.name]: e.target.value });
  };

  const handleRegister = async (e) => {
    e.preventDefault();
    try {
      // Envoi de toutes les données au backend
      await api.post('/auth/register', {
        ...formData,
        role: 'USER'
      });
      alert("Inscription réussie !");
      navigate('/');
    } catch (error) {
      alert("Erreur lors de l'inscription. Vérifiez les champs.");
      console.error(error);
    }
  };

  return (
    <div className="login-page">
      <div className="login-card">
        <h2 className="login-title">Inscription</h2>
        <form onSubmit={handleRegister}>
          <div className="form-group">
            <label>Nom complet</label>
            <input type="text" name="nom" required onChange={handleChange} />
          </div>
          <div className="form-group">
            <label>Adresse Email</label>
            <input type="email" name="email" required onChange={handleChange} />
          </div>
          <div className="form-group">
  <label>Numéro de téléphone</label>
  <input 
    type="tel" 
    name="telephone" 
    required 
    pattern="[0-9]{9}" 
    placeholder="6XXXXXXXX" 
    onChange={handleChange} 
  />
  <small style={{ color: '#64748b', fontSize: '0.7rem' }}>Format : 9 chiffres sans espaces</small>
</div>
          <div className="form-group">
            <label>Mot de passe</label>
            <input type="password" name="password" required onChange={handleChange} />
          </div>
          <button type="submit" className="submit-btn">S'inscrire</button>
        </form>
        <p style={{ marginTop: '1rem', textAlign: 'center', fontSize: '0.8rem' }}>
          Déjà un compte ? <a href="/">Connectez-vous</a>
        </p>
      </div>
    </div>
  );
};

export default Register;