import { useEffect, useState } from 'react';
import { useNavigate } from 'react-router-dom';
import api from '../api/axiosConfig';
import './AdminDashboard.css';

const emptyForm = { name: '', city: '', biography: '', imageUrl: '' };

const AdminDashboard = () => {
  const [schools, setSchools] = useState([]);
  const [loading, setLoading] = useState(true);
  const [showForm, setShowForm] = useState(false);
  const [formData, setFormData] = useState(emptyForm);
  const [editId, setEditId] = useState(null);
  const [saving, setSaving] = useState(false);
  const navigate = useNavigate();

  const fetchSchools = async () => {
    try {
      setLoading(true);
      const res = await api.get('/schools');
      setSchools(res.data);
    } catch (err) {
      console.error(err);
    } finally {
      setLoading(false);
    }
  };

  useEffect(() => { fetchSchools(); }, []);

  const handleChange = (e) => setFormData({ ...formData, [e.target.name]: e.target.value });

  const openCreate = () => { setFormData(emptyForm); setEditId(null); setShowForm(true); };
  const openEdit = (school) => {
    setFormData({ name: school.name, city: school.city, biography: school.biography || '', imageUrl: school.imageUrl || '' });
    setEditId(school.id);
    setShowForm(true);
  };

  const handleSave = async (e) => {
    e.preventDefault();
    setSaving(true);
    try {
      if (editId) {
        await api.put(`/schools/${editId}`, formData);
      } else {
        await api.post('/schools', formData);
      }
      setShowForm(false);
      fetchSchools();
    } catch (err) {
      alert("Erreur lors de la sauvegarde.");
      console.error(err);
    } finally {
      setSaving(false);
    }
  };

  const handleDelete = async (id, name) => {
    if (!window.confirm(`Supprimer "${name}" ? Cette action est irréversible.`)) return;
    try {
      await api.delete(`/schools/${id}`);
      fetchSchools();
    } catch (err) {
      alert("Erreur lors de la suppression.");
      console.error(err);
    }
  };

  const handleLogout = () => {
    localStorage.clear();
    navigate('/');
  };

  return (
    <div className="admin-container">
      <header className="admin-header">
        <div>
          <h1>Tableau de bord Administrateur</h1>
          <p>Gestion des établissements scolaires</p>
        </div>
        <div className="admin-header-actions">
          <button className="btn-create" onClick={openCreate}>+ Nouvel établissement</button>
          <button className="btn-logout" onClick={handleLogout}>Déconnexion</button>
        </div>
      </header>

      {loading ? (
        <div className="admin-loading">Chargement...</div>
      ) : (
        <div className="admin-table-wrapper">
          <table className="admin-table">
            <thead>
              <tr>
                <th>Établissement</th>
                <th>Ville</th>
                <th>Classes</th>
                <th>Actions</th>
              </tr>
            </thead>
            <tbody>
              {schools.length === 0 ? (
                <tr><td colSpan={4} style={{ textAlign: 'center', padding: '2rem', color: '#94a3b8' }}>Aucun établissement enregistré.</td></tr>
              ) : (
                schools.map((school) => (
                  <tr key={school.id}>
                    <td>
                      <div className="school-name-cell">
                        {school.imageUrl
                          ? <img src={school.imageUrl} alt="" className="school-thumb" />
                          : <div className="school-thumb-placeholder">🏫</div>
                        }
                        <span>{school.name}</span>
                      </div>
                    </td>
                    <td>{school.city}</td>
                    <td>{school.classrooms?.length || 0}</td>
                    <td>
                      <div style={{ display: 'flex', gap: '0.5rem' }}>
                        <button className="btn-view" onClick={() => navigate(`/school/${school.id}`)}>Voir</button>
                        <button className="btn-edit" onClick={() => openEdit(school)}>Modifier</button>
                        <button className="btn-delete" onClick={() => handleDelete(school.id, school.name)}>Supprimer</button>
                      </div>
                    </td>
                  </tr>
                ))
              )}
            </tbody>
          </table>
        </div>
      )}

      {showForm && (
        <div className="modal-overlay" onClick={() => setShowForm(false)}>
          <div className="modal-card" onClick={(e) => e.stopPropagation()}>
            <h2>{editId ? 'Modifier un établissement' : 'Ajouter un établissement'}</h2>
            <form onSubmit={handleSave}>
              <div className="form-group">
                <label>Nom de l'établissement</label>
                <input type="text" name="name" value={formData.name} required onChange={handleChange} />
              </div>
              <div className="form-group">
                <label>Ville</label>
                <input type="text" name="city" value={formData.city} required onChange={handleChange} />
              </div>
              <div className="form-group">
                <label>Biographie</label>
                <textarea name="biography" value={formData.biography} rows={3} onChange={handleChange} />
              </div>
              <div className="form-group">
                <label>URL de l'image</label>
                <input type="url" name="imageUrl" value={formData.imageUrl} onChange={handleChange} placeholder="https://..." />
              </div>
              <div style={{ display: 'flex', gap: '0.75rem', marginTop: '1rem' }}>
                <button type="submit" className="btn-create" disabled={saving}>
                  {saving ? 'Enregistrement...' : 'Enregistrer'}
                </button>
                <button type="button" className="btn-logout" onClick={() => setShowForm(false)}>Annuler</button>
              </div>
            </form>
          </div>
        </div>
      )}
    </div>
  );
};

export default AdminDashboard;
