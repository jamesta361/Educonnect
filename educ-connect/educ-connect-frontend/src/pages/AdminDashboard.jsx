import { useEffect, useState, useMemo } from 'react';
import { useNavigate } from 'react-router-dom';
import {
  BarChart, Bar, XAxis, YAxis, CartesianGrid, Tooltip, ResponsiveContainer,
  PieChart, Pie, Cell, Legend, LineChart, Line,
} from 'recharts';
import api from '../api/axiosConfig';
import Navbar from '../components/Navbar';
import { useToast } from '../context/ToastContext';
import './AdminDashboard.css';

const emptyForm = { name: '', city: '', biography: '', imageUrl: '' };
const CITIES = ['Yaoundé', 'Douala', 'Bafoussam', 'Bamenda', 'Buea', 'Garoua', 'Maroua', 'Ngaoundéré', 'Bertoua', 'Ebolowa'];
const PIE_COLORS = ['#2563eb', '#16a34a', '#f59e0b', '#ef4444', '#8b5cf6', '#0891b2'];

function schoolType(name = '') {
  const n = name.toLowerCase();
  if (n.includes('lycée') || n.includes('government') || n.includes('gbhs')) return 'Public';
  if (n.includes('bilingue') || n.includes('bilingual')) return 'Bilingue';
  if (n.includes('libermann') || n.includes('vogt') || n.includes('retraite') || n.includes('sacred') || n.includes('saker')) return 'Catholique';
  if (n.includes('siantou') || n.includes('enko') || n.includes('international')) return 'Privé';
  return 'Autre';
}

const MONTHLY_DATA = [
  { mois: 'Sep', commandes: 8,  inscriptions: 24 },
  { mois: 'Oct', commandes: 15, inscriptions: 38 },
  { mois: 'Nov', commandes: 22, inscriptions: 29 },
  { mois: 'Déc', commandes: 12, inscriptions: 15 },
  { mois: 'Jan', commandes: 31, inscriptions: 42 },
  { mois: 'Fév', commandes: 28, inscriptions: 35 },
];

const STATUS_ENRL = {
  PENDING:  { label: 'En attente', cls: 'pend' },
  ACCEPTED: { label: 'Acceptée',   cls: 'dlvd' },
  REJECTED: { label: 'Refusée',    cls: 'canc' },
};

const AdminDashboard = () => {
  const [schools, setSchools]         = useState([]);
  const [orders, setOrders]           = useState([]);
  const [enrollments, setEnrollments] = useState([]);
  const [loading, setLoading]         = useState(true);
  const [showForm, setShowForm]       = useState(false);
  const [formData, setFormData]       = useState(emptyForm);
  const [editId, setEditId]           = useState(null);
  const [saving, setSaving]           = useState(false);
  const [tab, setTab]                 = useState('ecoles');
  const navigate = useNavigate();
  const toast = useToast();

  const fetchAll = async () => {
    setLoading(true);
    try {
      const [schoolsRes, ordersRes, enrlRes] = await Promise.allSettled([
        api.get('/schools'),
        api.get('/orders'),
        api.get('/enrollments'),
      ]);
      if (schoolsRes.status === 'fulfilled') setSchools(schoolsRes.value.data);
      if (ordersRes.status  === 'fulfilled') setOrders(ordersRes.value.data);
      if (enrlRes.status    === 'fulfilled') setEnrollments(enrlRes.value.data);
    } finally {
      setLoading(false);
    }
  };

  const updateEnrollmentStatus = async (id, status) => {
    try {
      await api.put(`/enrollments/${id}/status`, { status });
      setEnrollments(prev => prev.map(e => e.id === id ? { ...e, status } : e));
      toast.success(status === 'ACCEPTED' ? 'Inscription acceptée ✓' : 'Inscription refusée');
    } catch { toast.error('Erreur lors de la mise à jour du statut.'); }
  };

  const updateOrderStatus = async (id, status) => {
    try {
      await api.put(`/orders/${id}/status`, { status });
      setOrders(prev => prev.map(o => o.id === id ? { ...o, status } : o));
      toast.success(status === 'CONFIRMED' ? 'Commande confirmée ✓' : 'Commande marquée livrée ✓');
    } catch { toast.error('Erreur lors de la mise à jour de la commande.'); }
  };

  useEffect(() => { fetchAll(); }, []);

  const stats = useMemo(() => {
    const totalRevenu = orders.reduce((s, o) => s + parseFloat(o.totalPrice || 0), 0);
    const pending     = orders.filter(o => o.status === 'PENDING').length;
    const classes     = schools.reduce((s, sc) => s + (sc.classrooms?.length || 0), 0);
    const cities      = new Set(schools.map(s => s.city)).size;

    const byCity = CITIES.map(c => ({ ville: c, écoles: schools.filter(s => s.city === c).length }));

    const typeMap = {};
    schools.forEach(s => { const t = schoolType(s.name); typeMap[t] = (typeMap[t] || 0) + 1; });
    const byType = Object.entries(typeMap).map(([name, value]) => ({ name, value }));

    return { totalRevenu, pending, classes, cities, byCity, byType };
  }, [schools, orders]);

  const handleChange = (e) => setFormData({ ...formData, [e.target.name]: e.target.value });
  const openCreate   = () => { setFormData(emptyForm); setEditId(null); setShowForm(true); };
  const openEdit     = (s)  => {
    setFormData({ name: s.name, city: s.city, biography: s.biography || '', imageUrl: s.imageUrl || '' });
    setEditId(s.id); setShowForm(true);
  };

  const handleSave = async (e) => {
    e.preventDefault(); setSaving(true);
    try {
      if (editId) await api.put(`/schools/${editId}`, formData);
      else        await api.post('/schools', formData);
      setShowForm(false); fetchAll();
      toast.success(editId ? 'Établissement modifié avec succès' : 'Établissement ajouté avec succès');
    } catch { toast.error('Erreur lors de la sauvegarde.'); }
    finally { setSaving(false); }
  };

  const handleDelete = async (id, name) => {
    if (!window.confirm(`Supprimer "${name}" ? Cette action est irréversible.`)) return;
    try { await api.delete(`/schools/${id}`); fetchAll(); toast.success(`"${name}" supprimé.`); }
    catch { toast.error('Erreur lors de la suppression.'); }
  };

  return (
    <div className="adm-page">
      <Navbar />

      <div className="adm-body">
        {/* En-tête */}
        <div className="adm-top">
          <div>
            <h1 className="adm-title">Tableau de bord Admin</h1>
            <p className="adm-sub">Gestion complète de la plateforme EducConnect</p>
          </div>
          <button className="adm-btn-create" onClick={openCreate}>+ Nouvel établissement</button>
        </div>

        {/* KPI stats */}
        <div className="adm-kpis">
          <div className="adm-kpi">
            <span className="adm-kpi-icon">🏫</span>
            <div>
              <span className="adm-kpi-n">{schools.length}</span>
              <span className="adm-kpi-l">Établissements</span>
            </div>
          </div>
          <div className="adm-kpi">
            <span className="adm-kpi-icon">📍</span>
            <div>
              <span className="adm-kpi-n">{stats.cities}</span>
              <span className="adm-kpi-l">Villes couvertes</span>
            </div>
          </div>
          <div className="adm-kpi">
            <span className="adm-kpi-icon">📚</span>
            <div>
              <span className="adm-kpi-n">{stats.classes}</span>
              <span className="adm-kpi-l">Classes au total</span>
            </div>
          </div>
          <div className="adm-kpi">
            <span className="adm-kpi-icon">🛍️</span>
            <div>
              <span className="adm-kpi-n">{orders.length}</span>
              <span className="adm-kpi-l">Commandes totales</span>
            </div>
          </div>
          <div className="adm-kpi accent">
            <span className="adm-kpi-icon">💰</span>
            <div>
              <span className="adm-kpi-n">{stats.totalRevenu.toLocaleString('fr-FR')}</span>
              <span className="adm-kpi-l">XAF générés</span>
            </div>
          </div>
          <div className="adm-kpi warn">
            <span className="adm-kpi-icon">⏳</span>
            <div>
              <span className="adm-kpi-n">{stats.pending}</span>
              <span className="adm-kpi-l">Commandes en attente</span>
            </div>
          </div>
          <div className="adm-kpi">
            <span className="adm-kpi-icon">🎓</span>
            <div>
              <span className="adm-kpi-n">{enrollments.filter(e => e.status === 'PENDING').length}</span>
              <span className="adm-kpi-l">Inscriptions en attente</span>
            </div>
          </div>
        </div>

        {/* Onglets */}
        <div className="adm-tabs">
          <button className={`adm-tab ${tab === 'ecoles' ? 'active' : ''}`} onClick={() => setTab('ecoles')}>
            🏫 Établissements
          </button>
          <button className={`adm-tab ${tab === 'commandes' ? 'active' : ''}`} onClick={() => setTab('commandes')}>
            📦 Commandes récentes
          </button>
          <button className={`adm-tab ${tab === 'stats' ? 'active' : ''}`} onClick={() => setTab('stats')}>
            📊 Statistiques
          </button>
          <button className={`adm-tab ${tab === 'inscriptions' ? 'active' : ''}`} onClick={() => setTab('inscriptions')}>
            🎓 Inscriptions {enrollments.filter(e => e.status === 'PENDING').length > 0 && (
              <span className="adm-tab-badge">{enrollments.filter(e => e.status === 'PENDING').length}</span>
            )}
          </button>
        </div>

        {loading ? (
          <div className="adm-loading">Chargement des données…</div>
        ) : tab === 'ecoles' ? (
          /* ── Table établissements ── */
          <div className="adm-table-wrap">
            <table className="adm-table">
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
                  <tr><td colSpan={4} className="adm-empty-row">Aucun établissement enregistré.</td></tr>
                ) : schools.map(s => (
                  <tr key={s.id}>
                    <td>
                      <div className="adm-school-cell">
                        {s.imageUrl
                          ? <img src={s.imageUrl} alt="" className="adm-thumb" />
                          : <div className="adm-thumb-ph">🏫</div>
                        }
                        <div>
                          <div className="adm-school-name">{s.name}</div>
                        </div>
                      </div>
                    </td>
                    <td><span className="adm-city-pill">{s.city}</span></td>
                    <td>{s.classrooms?.length || 0}</td>
                    <td>
                      <div className="adm-actions">
                        <button className="adm-btn-view"   onClick={() => navigate(`/school/${s.id}`)}>Voir</button>
                        <button className="adm-btn-edit"   onClick={() => openEdit(s)}>Modifier</button>
                        <button className="adm-btn-delete" onClick={() => handleDelete(s.id, s.name)}>Supprimer</button>
                      </div>
                    </td>
                  </tr>
                ))}
              </tbody>
            </table>
          </div>
        ) : (
          tab === 'stats' ? (
          /* ── Statistiques graphiques ── */
          <div className="adm-charts">
            <div className="adm-chart-row">
              <div className="adm-chart-card">
                <h3 className="adm-chart-title">📍 Établissements par ville</h3>
                <ResponsiveContainer width="100%" height={240}>
                  <BarChart data={stats.byCity} margin={{ top: 5, right: 20, left: -10, bottom: 5 }}>
                    <CartesianGrid strokeDasharray="3 3" stroke="#f0f0f0" />
                    <XAxis dataKey="ville" tick={{ fontSize: 12 }} />
                    <YAxis allowDecimals={false} tick={{ fontSize: 12 }} />
                    <Tooltip />
                    <Bar dataKey="écoles" fill="#2563eb" radius={[6,6,0,0]} />
                  </BarChart>
                </ResponsiveContainer>
              </div>

              <div className="adm-chart-card">
                <h3 className="adm-chart-title">🏫 Types d'établissements</h3>
                <ResponsiveContainer width="100%" height={240}>
                  <PieChart>
                    <Pie data={stats.byType} dataKey="value" nameKey="name" cx="50%" cy="50%" outerRadius={85} label={({ name, percent }) => `${name} ${(percent*100).toFixed(0)}%`} labelLine={false}>
                      {stats.byType?.map((_, i) => <Cell key={i} fill={PIE_COLORS[i % PIE_COLORS.length]} />)}
                    </Pie>
                    <Tooltip />
                    <Legend />
                  </PieChart>
                </ResponsiveContainer>
              </div>
            </div>

            <div className="adm-chart-card adm-chart-full">
              <h3 className="adm-chart-title">📈 Activité mensuelle (sept. 2025 – fév. 2026)</h3>
              <p className="adm-chart-sub">Évolution des commandes et inscriptions sur la plateforme</p>
              <ResponsiveContainer width="100%" height={260}>
                <LineChart data={MONTHLY_DATA} margin={{ top: 5, right: 30, left: -10, bottom: 5 }}>
                  <CartesianGrid strokeDasharray="3 3" stroke="#f0f0f0" />
                  <XAxis dataKey="mois" tick={{ fontSize: 12 }} />
                  <YAxis tick={{ fontSize: 12 }} />
                  <Tooltip />
                  <Legend />
                  <Line type="monotone" dataKey="commandes" stroke="#2563eb" strokeWidth={2.5} dot={{ r: 4 }} name="Commandes" />
                  <Line type="monotone" dataKey="inscriptions" stroke="#16a34a" strokeWidth={2.5} dot={{ r: 4 }} name="Inscriptions" />
                </LineChart>
              </ResponsiveContainer>
            </div>

            <div className="adm-insight-row">
              <div className="adm-insight">
                <span className="adm-insight-icon">🏆</span>
                <div>
                  <div className="adm-insight-val">
                    {stats.byCity?.reduce((max, c) => c.écoles > max.écoles ? c : max, { ville: '—', écoles: 0 }).ville}
                  </div>
                  <div className="adm-insight-label">Ville la plus représentée</div>
                </div>
              </div>
              <div className="adm-insight">
                <span className="adm-insight-icon">📊</span>
                <div>
                  <div className="adm-insight-val">
                    {schools.length > 0 ? (stats.classes / schools.length).toFixed(1) : 0}
                  </div>
                  <div className="adm-insight-label">Classes par école (moyenne)</div>
                </div>
              </div>
              <div className="adm-insight">
                <span className="adm-insight-icon">💰</span>
                <div>
                  <div className="adm-insight-val">
                    {orders.length > 0 ? (stats.totalRevenu / orders.length).toLocaleString('fr-FR') : 0} XAF
                  </div>
                  <div className="adm-insight-label">Panier moyen par commande</div>
                </div>
              </div>
            </div>
          </div>
        ) : tab === 'inscriptions' ? (
          /* ── Table inscriptions ── */
          <div>
          <div style={{ display: 'flex', justifyContent: 'flex-end', marginBottom: '0.75rem' }}>
            <button className="adm-btn-create" style={{ fontSize: '0.8rem', padding: '0.5rem 1rem' }}
              onClick={() => {
                const rows = [['#','Élève','Classe','École','Parent','Téléphone','Email','Statut']];
                enrollments.forEach(e => rows.push([
                  e.id, e.studentName, e.desiredClass, e.school?.name || '',
                  e.parentName, e.parentPhone, e.parentEmail,
                  STATUS_ENRL[e.status]?.label || e.status
                ]));
                const csv = rows.map(r => r.map(v => `"${(v||'').toString().replace(/"/g,'""')}"`).join(',')).join('\n');
                const a = document.createElement('a');
                a.href = 'data:text/csv;charset=utf-8,' + encodeURIComponent('﻿' + csv);
                a.download = `inscriptions-${new Date().toISOString().slice(0,10)}.csv`;
                a.click();
              }}>
              ⬇ Exporter CSV
            </button>
          </div>
          <div className="adm-table-wrap">
            <table className="adm-table">
              <thead>
                <tr>
                  <th>#</th>
                  <th>Élève</th>
                  <th>Classe souhaitée</th>
                  <th>École</th>
                  <th>Parent / Contact</th>
                  <th>Statut</th>
                  <th>Actions</th>
                </tr>
              </thead>
              <tbody>
                {enrollments.length === 0 ? (
                  <tr><td colSpan={7} className="adm-empty-row">Aucune demande d'inscription pour le moment.</td></tr>
                ) : enrollments.slice().reverse().map(e => {
                  const s = STATUS_ENRL[e.status] || STATUS_ENRL.PENDING;
                  return (
                    <tr key={e.id}>
                      <td>#{e.id}</td>
                      <td className="adm-school-name">{e.studentName}</td>
                      <td>{e.desiredClass}</td>
                      <td><span className="adm-city-pill">{e.school?.name || '—'}</span></td>
                      <td>
                        <div className="adm-email">{e.parentName}</div>
                        <div style={{ fontSize: '0.75rem', color: 'var(--text-3)' }}>{e.parentPhone} • {e.parentEmail}</div>
                      </td>
                      <td>
                        <span className={`adm-status ${s.cls}`}>{s.label}</span>
                      </td>
                      <td>
                        {e.status === 'PENDING' && (
                          <div className="adm-actions">
                            <button className="adm-btn-view" style={{ background: '#16a34a', color: '#fff' }}
                              onClick={() => updateEnrollmentStatus(e.id, 'ACCEPTED')}>Accepter</button>
                            <button className="adm-btn-delete"
                              onClick={() => updateEnrollmentStatus(e.id, 'REJECTED')}>Refuser</button>
                          </div>
                        )}
                        {e.status !== 'PENDING' && <span style={{ fontSize: '0.78rem', color: 'var(--text-3)' }}>—</span>}
                      </td>
                    </tr>
                  );
                })}
              </tbody>
            </table>
          </div>
          </div>
        ) : (
          /* ── Table commandes ── */
          <div className="adm-table-wrap">
            <table className="adm-table">
              <thead>
                <tr>
                  <th>#</th>
                  <th>Utilisateur</th>
                  <th>Articles</th>
                  <th>Total</th>
                  <th>Statut</th>
                  <th>Date</th>
                  <th>Actions</th>
                </tr>
              </thead>
              <tbody>
                {orders.length === 0 ? (
                  <tr><td colSpan={7} className="adm-empty-row">Aucune commande pour le moment.</td></tr>
                ) : orders.slice().reverse().map(o => (
                  <tr key={o.id}>
                    <td>#{o.id}</td>
                    <td className="adm-email">{o.userEmail || '—'}</td>
                    <td>{o.supplies?.length || 0} article(s)</td>
                    <td className="adm-total">{parseFloat(o.totalPrice || 0).toLocaleString('fr-FR')} XAF</td>
                    <td>
                      <span className={`adm-status ${
                        o.status === 'PENDING'   ? 'pend' :
                        o.status === 'DELIVERED' ? 'dlvd' : 'conf'
                      }`}>
                        {o.status === 'PENDING' ? 'En attente' : o.status === 'DELIVERED' ? 'Livrée' : 'Confirmée'}
                      </span>
                    </td>
                    <td className="adm-date">
                      {o.orderDate ? new Date(o.orderDate).toLocaleDateString('fr-FR') : '—'}
                    </td>
                    <td>
                      <div className="adm-actions">
                        {o.status === 'PENDING' && (
                          <button className="adm-btn-edit" onClick={() => updateOrderStatus(o.id, 'CONFIRMED')}>Confirmer</button>
                        )}
                        {o.status === 'CONFIRMED' && (
                          <button className="adm-btn-view" style={{ background: '#16a34a', color: '#fff', border: 'none' }}
                            onClick={() => updateOrderStatus(o.id, 'DELIVERED')}>Livrée ✓</button>
                        )}
                        {o.status === 'DELIVERED' && (
                          <span style={{ fontSize: '0.78rem', color: 'var(--text-3)' }}>—</span>
                        )}
                      </div>
                    </td>
                  </tr>
                ))}
              </tbody>
            </table>
          </div>
        )
        )}
      </div>

      {/* Modal form */}
      {showForm && (
        <div className="adm-modal-overlay" onClick={() => setShowForm(false)}>
          <div className="adm-modal" onClick={e => e.stopPropagation()}>
            <h2 className="adm-modal-title">{editId ? 'Modifier' : 'Ajouter'} un établissement</h2>
            <form onSubmit={handleSave} className="adm-form">
              <div className="adm-field">
                <label>Nom de l'établissement *</label>
                <input type="text" name="name" value={formData.name} required onChange={handleChange} placeholder="Ex : Lycée Général Leclerc" />
              </div>
              <div className="adm-field">
                <label>Ville *</label>
                <select name="city" value={formData.city} required onChange={handleChange}>
                  <option value="">-- Choisir une ville --</option>
                  {CITIES.map(c => <option key={c} value={c}>{c}</option>)}
                  <option value="Autre">Autre</option>
                </select>
              </div>
              <div className="adm-field">
                <label>Biographie</label>
                <textarea name="biography" value={formData.biography} rows={4} onChange={handleChange} placeholder="Description de l'établissement…" />
              </div>
              <div className="adm-field">
                <label>URL de l'image</label>
                <input type="url" name="imageUrl" value={formData.imageUrl} onChange={handleChange} placeholder="https://images.unsplash.com/…" />
              </div>
              {formData.imageUrl && (
                <img src={formData.imageUrl} alt="aperçu" className="adm-img-preview" />
              )}
              <div className="adm-modal-actions">
                <button type="submit" className="adm-btn-create" disabled={saving}>
                  {saving ? 'Enregistrement…' : 'Enregistrer'}
                </button>
                <button type="button" className="adm-btn-cancel" onClick={() => setShowForm(false)}>Annuler</button>
              </div>
            </form>
          </div>
        </div>
      )}
    </div>
  );
};

export default AdminDashboard;
