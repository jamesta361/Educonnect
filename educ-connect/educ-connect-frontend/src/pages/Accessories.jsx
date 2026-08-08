import { useEffect, useState } from 'react';
import { useNavigate } from 'react-router-dom';
import api from '../api/axiosConfig';
import Navbar from '../components/Navbar';
import { useCart } from '../context/CartContext';
import { useToast } from '../context/ToastContext';
import './Accessories.css';

const CATEGORIES = [
  { key: 'ALL',         label: 'Tous',           emoji: '🛍️' },
  { key: 'GOURDE',      label: 'Gourdes',         emoji: '💧' },
  { key: 'SAC_A_DOS',   label: 'Sacs à dos',      emoji: '🎒' },
  { key: 'PAPETERIE',   label: 'Papeterie',        emoji: '📝' },
  { key: 'ELECTRONIQUE',label: 'Électronique',     emoji: '🔋' },
  { key: 'TENUE',       label: 'Tenues & Merch',   emoji: '👕' },
];

const CAT_EMOJI = { GOURDE: '💧', SAC_A_DOS: '🎒', PAPETERIE: '📝', ELECTRONIQUE: '🔋', TENUE: '👕' };
const CAT_LABEL = { GOURDE: 'Gourdes', SAC_A_DOS: 'Sacs à dos', PAPETERIE: 'Papeterie', ELECTRONIQUE: 'Électronique', TENUE: 'Tenues & Merch' };

const Accessories = () => {
  const [items, setItems]     = useState([]);
  const [loading, setLoading] = useState(true);
  const [cat, setCat]         = useState('ALL');
  const navigate = useNavigate();
  const { cart, addItem } = useCart();
  const toast = useToast();

  useEffect(() => {
    api.get('/accessories')
      .then(r => setItems(r.data))
      .catch(console.error)
      .finally(() => setLoading(false));
  }, []);

  const cartIds = new Set(cart.filter(i => i.type === 'accessory').map(i => i.id));

  const filtered = cat === 'ALL' ? items : items.filter(i => i.category === cat);

  const handleAdd = (item) => {
    if (cartIds.has(item.id)) {
      navigate('/cart');
      return;
    }
    addItem({ id: item.id, name: item.name, price: item.price, category: item.category, type: 'accessory' });
    toast.success(`"${item.name}" ajouté au panier`);
  };

  return (
    <div className="acc-page">
      <Navbar title="Boutique EducConnect" />

      <div className="acc-body">
        {/* Hero */}
        <div className="acc-hero">
          <div className="acc-hero-text">
            <h1 className="acc-hero-title">🛒 Boutique EducConnect</h1>
            <p className="acc-hero-sub">Accessoires scolaires sélectionnés pour les élèves camerounais — qualité garantie, livraison rapide.</p>
          </div>
          <div className="acc-hero-actions">
            <button className="acc-btn-back" onClick={() => navigate('/dashboard')}>← Retour</button>
            <button className="acc-cart-btn" onClick={() => navigate('/cart')}>
              🛒 Panier {cart.length > 0 && <span className="acc-cart-badge">{cart.length}</span>}
            </button>
          </div>
        </div>

        {/* Filtres catégories */}
        <div className="acc-cats">
          {CATEGORIES.map(c => (
            <button
              key={c.key}
              className={`acc-cat-btn ${cat === c.key ? 'active' : ''}`}
              onClick={() => setCat(c.key)}
            >
              {c.emoji} {c.label}
            </button>
          ))}
        </div>

        {/* Grille de produits */}
        {loading ? (
          <div className="acc-grid">
            {[1,2,3,4,5,6].map(i => <div key={i} className="acc-skeleton" />)}
          </div>
        ) : filtered.length === 0 ? (
          <div className="acc-empty">
            <span className="acc-empty-icon">📦</span>
            <h3>Aucun article dans cette catégorie</h3>
            <p>Revenez bientôt, de nouveaux accessoires arrivent !</p>
          </div>
        ) : (
          <div className="acc-grid">
            {filtered.map(item => {
              const inCart = cartIds.has(item.id);
              return (
                <div key={item.id} className={`acc-card ${inCart ? 'in-cart' : ''}`}>
                  <div className="acc-card-img">
                    <span className="acc-card-emoji">{CAT_EMOJI[item.category] || '📦'}</span>
                    {inCart && <div className="acc-in-cart-badge">✓ Dans le panier</div>}
                  </div>
                  <div className="acc-card-body">
                    <span className="acc-cat-pill">{CAT_LABEL[item.category] || item.category}</span>
                    <h3 className="acc-card-name">{item.name}</h3>
                    <p className="acc-card-desc">{item.description}</p>
                    <div className="acc-card-footer">
                      <span className="acc-card-price">{parseFloat(item.price).toLocaleString('fr-FR')} <small>XAF</small></span>
                      <button
                        className={`acc-add-btn ${inCart ? 'added' : ''}`}
                        onClick={() => handleAdd(item)}
                      >
                        {inCart ? '→ Voir panier' : '+ Ajouter'}
                      </button>
                    </div>
                    {item.stock != null && item.stock <= 10 && (
                      <p className="acc-stock-warn">⚠️ Plus que {item.stock} en stock</p>
                    )}
                  </div>
                </div>
              );
            })}
          </div>
        )}
      </div>
    </div>
  );
};

export default Accessories;
