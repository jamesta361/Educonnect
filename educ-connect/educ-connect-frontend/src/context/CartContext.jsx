import { createContext, useContext, useReducer, useEffect } from 'react';

const CartContext = createContext(null);
const STORAGE_KEY = 'educ_cart';

function makeCartId(item) {
  return `${item.type || 'supply'}-${item.id}`;
}

function reducer(state, action) {
  switch (action.type) {
    case 'ADD': {
      const cartId = makeCartId(action.item);
      if (state.find(i => i.cartId === cartId)) return state;
      return [...state, { ...action.item, type: action.item.type || 'supply', cartId }];
    }
    case 'REMOVE':
      return state.filter(i => i.cartId !== action.cartId);
    case 'CLEAR':
      return [];
    default:
      return state;
  }
}

function hydrate(raw) {
  // Assure la rétrocompatibilité : items sans cartId/type reçoivent les valeurs par défaut
  return (raw || []).map(i => ({
    ...i,
    type: i.type || 'supply',
    cartId: i.cartId || makeCartId(i),
  }));
}

export const CartProvider = ({ children }) => {
  const saved = (() => {
    try { return hydrate(JSON.parse(localStorage.getItem(STORAGE_KEY))); }
    catch { return []; }
  })();

  const [cart, dispatch] = useReducer(reducer, saved);

  useEffect(() => {
    localStorage.setItem(STORAGE_KEY, JSON.stringify(cart));
  }, [cart]);

  const addItem    = (item)   => dispatch({ type: 'ADD', item });
  const removeItem = (cartId) => dispatch({ type: 'REMOVE', cartId });
  const clearCart  = ()       => dispatch({ type: 'CLEAR' });

  const totalItems = cart.length;
  const totalPrice = cart.reduce((sum, i) => sum + parseFloat(i.price || 0), 0);

  return (
    <CartContext.Provider value={{ cart, addItem, removeItem, clearCart, totalItems, totalPrice }}>
      {children}
    </CartContext.Provider>
  );
};

export const useCart = () => {
  const ctx = useContext(CartContext);
  if (!ctx) throw new Error('useCart doit être utilisé dans CartProvider');
  return ctx;
};
