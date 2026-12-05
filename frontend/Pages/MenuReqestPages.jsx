import React, { useState, useEffect, useCallback } from 'react';
import {
  Coffee,
  Utensils,
  Wine,
  ShoppingCart,
  Plus,
  Minus,
  X,
  UtensilsCrossed,
  Pencil,
  Trash2,
  ChefHat,
} from 'lucide-react';
import { useNavigate } from 'react-router-dom';
import MenuRequestApi from '../Api/MenuRequestApi';

const MenuPage = ({ token }) => {
  const navigate = useNavigate();
  const [menu, setMenu] = useState([]);
  const [loading, setLoading] = useState(true);
  const [activeCategory, setActiveCategory] = useState('ALL');

  const [cart, setCart] = useState([]);
  const [isCartOpen, setIsCartOpen] = useState(false);
  const [checkoutMessage, setCheckoutMessage] = useState('');
  const [isCheckingOut, setIsCheckingOut] = useState(false);

  useEffect(() => {
    MenuRequestApi.getMenu()
      .then((data) => {
        setMenu(data);
        setLoading(false);
      })
      .catch((err) => {
        console.error(err);
        setLoading(false);
      });
  }, []);

  const addToCart = (item) => {
    if (!token) {
      alert('Please login to order from the menu.');
      navigate('/login');
      return;
    }

    setCart((prev) => {
      const existing = prev.find((i) => i.id === item.id);
      if (existing) {
        return prev.map((i) => (i.id === item.id ? { ...i, quantity: i.quantity + 1 } : i));
      }
      return [...prev, { ...item, quantity: 1 }];
    });
    setIsCartOpen(true);
  };

  const removeFromCart = (itemId) => {
    setCart((prev) => {
      const existing = prev.find((i) => i.id === itemId);
      if (existing.quantity > 1) {
        return prev.map((i) => (i.id === itemId ? { ...i, quantity: i.quantity - 1 } : i));
      }
      return prev.filter((i) => i.id !== itemId);
    });
  };

  const cartTotal = cart.reduce((sum, item) => sum + item.price * item.quantity, 0);
  const cartItemsCount = cart.reduce((sum, item) => sum + item.quantity, 0);

  const handleCheckout = async () => {
    if (cart.length === 0 || !token) return;
    setIsCheckingOut(true);
    setCheckoutMessage('');

    try {
      await MenuRequestApi.createMenuRequest(
        {
          totalAmount: cartTotal,
          items: cart.map((item) => ({
            menuItemId: item.id,
            quantity: item.quantity,
            priceAtTime: item.price,
          })),
        },
        token
      );

      setCart([]);
      setCheckoutMessage('Request submitted! Awaiting admin approval.');
      setTimeout(() => {
        setIsCartOpen(false);
        setCheckoutMessage('');
      }, 3000);
    } catch (err) {
      setCheckoutMessage(`Error: ${err.message}`);
    } finally {
      setIsCheckingOut(false);
    }
  };

  const categories = ['ALL', ...Array.from(new Set(menu.map((item) => item.category)))];
  const filteredMenu = activeCategory === 'ALL' ? menu : menu.filter((item) => item.category === activeCategory);

  const getCategoryIcon = (category) => {
    const cat = category.toUpperCase();
    if (cat.includes('DRINK') || cat.includes('BEVERAGE')) return <Wine size={20} />;
    if (cat.includes('BREAKFAST') || cat.includes('COFFEE')) return <Coffee size={20} />;
    return <Utensils size={20} />;
  };

  return (
    <div className="min-h-screen bg-gray-50 pt-12 pb-24 px-4 sm:px-6 lg:px-8 relative">
      <div className="max-w-7xl mx-auto text-center mb-16">
        <span className="text-blue-600 font-bold tracking-wider uppercase text-sm mb-2 block">Our Restaurant</span>
        <h1 className="text-4xl md:text-5xl font-bold text-gray-900 mb-6">Culinary Delights</h1>
        <div className="w-24 h-1 bg-blue-600 mx-auto rounded-full mb-6"></div>
        <p className="text-gray-600 max-w-2xl mx-auto text-lg">
          Experience a symphony of flavors crafted by our expert chefs using only the freshest, locally sourced
          ingredients.
        </p>
      </div>

      <div className="max-w-6xl mx-auto">
        {loading ? (
          <div className="flex justify-center py-20">
            <div className="animate-spin rounded-full h-12 w-12 border-t-2 border-b-2 border-blue-500"></div>
          </div>
        ) : (
          <>
            <div className="flex flex-wrap justify-center gap-3 mb-12">
              {categories.map((category) => (
                <button
                  key={category}
                  onClick={() => setActiveCategory(category)}
                  className={`px-6 py-2.5 rounded-full text-sm font-semibold transition-all duration-300 flex items-center gap-2 ${
                    activeCategory === category
                      ? 'bg-blue-600 text-white shadow-lg shadow-blue-500/30'
                      : 'bg-white text-gray-600 border border-gray-200 hover:border-blue-300 hover:text-blue-600'
                  }`}
                >
                  {category !== 'ALL' && getCategoryIcon(category)}
                  {category}
                </button>
              ))}
            </div>

            {filteredMenu.length === 0 ? (
              <div className="text-center text-gray-500 py-12 bg-white rounded-2xl border border-gray-100">
                No items available in this category.
              </div>
            ) : (
              <div className="grid grid-cols-1 md:grid-cols-2 lg:grid-cols-3 gap-6">
                {filteredMenu.map((item) => (
                  <div
                    key={item.id}
                    className="bg-white p-6 rounded-2xl shadow-sm border border-gray-100 hover:shadow-xl hover:border-blue-100 transition-all duration-300 group flex flex-col justify-between"
                  >
                    <div>
                      <div className="flex justify-between items-start mb-4">
                        <div>
                          <h3 className="text-xl font-bold text-gray-900 group-hover:text-blue-600 transition-colors">
                            {item.name}
                          </h3>
                          <span className="text-xs font-semibold text-gray-400 uppercase tracking-wider">
                            {item.category}
                          </span>
                        </div>
                        <div className="text-xl font-bold text-blue-600 bg-blue-50 px-3 py-1 rounded-lg">
                          ${item.price.toFixed(2)}
                        </div>
                      </div>
                      <p className="text-gray-500 text-sm leading-relaxed border-t border-gray-50 pt-4 mt-2">
                        {item.description ||
                          'A delightful preparation crafted with care and fresh ingredients, perfect for your dining experience.'}
                      </p>
                    </div>
                    <button
                      onClick={() => addToCart(item)}
                      className="mt-6 w-full py-2.5 rounded-lg border-2 border-blue-600 text-blue-600 font-bold hover:bg-blue-600 hover:text-white transition-colors flex items-center justify-center gap-2"
                    >
                      <ShoppingCart size={18} /> Add to Order
                    </button>
                  </div>
                ))}
              </div>
            )}
          </>
        )}
      </div>

      {cartItemsCount > 0 && !isCartOpen && (
        <button
          onClick={() => setIsCartOpen(true)}
          className="fixed bottom-8 right-8 bg-blue-600 text-white p-4 rounded-full shadow-2xl hover:bg-blue-700 transition-transform hover:scale-110 flex items-center gap-2 z-40"
        >
          <div className="relative">
            <ShoppingCart size={24} />
            <span className="absolute -top-2 -right-2 bg-red-500 text-white text-xs font-bold w-5 h-5 flex items-center justify-center rounded-full border-2 border-blue-600">
              {cartItemsCount}
            </span>
          </div>
        </button>
      )}

      {isCartOpen && (
        <>
          <div
            className="fixed inset-0 bg-black/40 backdrop-blur-sm z-40 transition-opacity"
            onClick={() => setIsCartOpen(false)}
          />

          <div className="fixed top-0 right-0 h-full w-full max-w-md bg-white shadow-2xl z-50 flex flex-col transform transition-transform animate-slide-in-right">
            <div className="p-6 border-b flex justify-between items-center bg-gray-50">
              <h2 className="text-2xl font-bold text-gray-900 flex items-center gap-2">
                <ShoppingCart className="text-blue-600" /> Your Order
              </h2>
              <button
                onClick={() => setIsCartOpen(false)}
                className="text-gray-400 hover:text-gray-600 p-2 rounded-full hover:bg-gray-200 transition-colors"
              >
                <X size={24} />
              </button>
            </div>

            <div className="flex-1 overflow-y-auto p-6">
              {cart.length === 0 ? (
                <div className="h-full flex flex-col items-center justify-center text-gray-400">
                  <ShoppingCart size={64} className="mb-4 opacity-20" />
                  <p>Your order is empty</p>
                </div>
              ) : (
                <ul className="space-y-6">
                  {cart.map((item) => (
                    <li key={item.id} className="flex justify-between items-center group">
                      <div className="flex-1 pr-4">
                        <h4 className="font-bold text-gray-900 group-hover:text-blue-600 transition-colors">
                          {item.name}
                        </h4>
                        <p className="text-sm font-semibold text-gray-500">${item.price.toFixed(2)}</p>
                      </div>
                      <div className="flex items-center gap-3 bg-gray-50 p-1.5 rounded-lg border border-gray-100">
                        <button
                          onClick={() => removeFromCart(item.id)}
                          className="w-8 h-8 flex items-center justify-center rounded-md bg-white text-gray-600 shadow-sm hover:bg-red-50 hover:text-red-600 transition-colors"
                        >
                          <Minus size={14} strokeWidth={3} />
                        </button>
                        <span className="w-4 text-center font-bold text-gray-900">{item.quantity}</span>
                        <button
                          onClick={() => addToCart(item)}
                          className="w-8 h-8 flex items-center justify-center rounded-md bg-white text-gray-600 shadow-sm hover:bg-blue-50 hover:text-blue-600 transition-colors"
                        >
                          <Plus size={14} strokeWidth={3} />
                        </button>
                      </div>
                    </li>
                  ))}
                </ul>
              )}
            </div>

            <div className="p-6 border-t bg-gray-50">
              <div className="flex justify-between items-center mb-6">
                <span className="text-gray-600 font-medium">Subtotal</span>
                <span className="text-2xl font-bold text-gray-900">${cartTotal.toFixed(2)}</span>
              </div>

              {checkoutMessage && (
                <div
                  className={`p-4 mb-4 rounded-xl text-sm font-medium animate-fade-in ${
                    checkoutMessage.includes('Error')
                      ? 'bg-red-50 text-red-700 border border-red-100'
                      : 'bg-green-50 text-green-700 border border-green-100'
                  }`}
                >
                  {checkoutMessage}
                </div>
              )}

              <button
                onClick={handleCheckout}
                disabled={cart.length === 0 || isCheckingOut}
                className="w-full bg-blue-600 hover:bg-blue-700 disabled:opacity-50 disabled:cursor-not-allowed text-white font-bold rounded-xl py-4 transition duration-200 shadow-lg shadow-blue-500/30 flex justify-center items-center gap-2 text-lg"
              >
                {isCheckingOut ? (
                  <div className="w-6 h-6 border-2 border-white border-t-transparent rounded-full animate-spin" />
                ) : (
                  'Submit Order Request'
                )}
              </button>
              <p className="text-center text-xs text-gray-400 mt-4">
                Orders are subject to staff approval before processing.
              </p>
            </div>
          </div>
        </>
      )}
    </div>
  );
};

const AdminMenuPage = ({ token, onNotify }) => {
  const [menuName, setMenuName] = useState('');
  const [menuCategory, setMenuCategory] = useState('Food');
  const [menuPrice, setMenuPrice] = useState('');
  const [menuList, setMenuList] = useState([]);
  const [editingMenuItem, setEditingMenuItem] = useState(null);
  const [localNotice, setLocalNotice] = useState(null);

  const notify = useCallback(
    (text, isError = false) => {
      if (onNotify) {
        onNotify(text, isError);
      } else {
        setLocalNotice({ text, isError });
        setTimeout(() => setLocalNotice(null), 4000);
      }
    },
    [onNotify]
  );

  const loadMenu = useCallback(async () => {
    try {
      const data = await MenuRequestApi.getMenu();
      setMenuList(data);
    } catch (err) {
      console.error(err);
    }
  }, []);

  useEffect(() => {
    loadMenu();
  }, [loadMenu]);

  const cancelMenuEdit = () => {
    setEditingMenuItem(null);
    setMenuName('');
    setMenuPrice('');
  };

  const handleEditMenuItem = (item) => {
    setEditingMenuItem(item);
    setMenuName(item.name);
    setMenuCategory(item.category);
    setMenuPrice(item.price.toString());
  };

  const handleAddMenuItem = async (e) => {
    e.preventDefault();
    try {
      await MenuRequestApi.createMenuItem(
        { name: menuName, category: menuCategory, price: parseFloat(menuPrice) },
        token
      );
      notify('Menu item added successfully!');
      setMenuName('');
      setMenuPrice('');
      loadMenu();
    } catch (err) {
      notify(err.message || 'Failed to add menu item', true);
    }
  };

  const handleUpdateMenuItem = async (e) => {
    e.preventDefault();
    try {
      await MenuRequestApi.updateMenuItem(
        editingMenuItem.id,
        { name: menuName, category: menuCategory, price: parseFloat(menuPrice) },
        token
      );
      notify('Menu item updated successfully!');
      cancelMenuEdit();
      loadMenu();
    } catch (err) {
      notify(err.message || 'Failed to update menu item', true);
    }
  };

  const handleDeleteMenuItem = async (id) => {
    if (!window.confirm('Remove this item from menu?')) return;
    try {
      await MenuRequestApi.deleteMenuItem(id, token);
      loadMenu();
    } catch (err) {
      notify(err.message || 'Failed to delete menu item', true);
    }
  };

  return (
    <div className="animate-fade-in">
      {localNotice && (
        <div
          className={`mb-4 p-3 rounded-xl text-sm ${
            localNotice.isError ? 'bg-rose-50 text-rose-800' : 'bg-emerald-50 text-emerald-800'
          }`}
        >
          {localNotice.text}
        </div>
      )}
      <div className="grid grid-cols-1 lg:grid-cols-3 gap-6">
        <div className="lg:col-span-1">
          <div className="bg-white rounded-2xl shadow-sm border border-slate-100 overflow-hidden sticky top-0">
            <div className="px-6 py-5 border-b border-slate-100 bg-slate-50/50 flex justify-between items-center">
              <h3 className="font-semibold text-slate-800 flex items-center gap-2">
                <Plus size={18} className="text-indigo-500" /> {editingMenuItem ? 'Edit Menu Item' : 'Add Menu Item'}
              </h3>
              {editingMenuItem && (
                <button onClick={cancelMenuEdit} className="text-slate-400 hover:text-slate-600">
                  <X size={18} />
                </button>
              )}
            </div>
            <div className="p-6">
              <form onSubmit={editingMenuItem ? handleUpdateMenuItem : handleAddMenuItem} className="space-y-4">
                <div>
                  <label className="block text-sm font-medium text-slate-700 mb-1.5">Item Name</label>
                  <input
                    type="text"
                    required
                    value={menuName}
                    onChange={(e) => setMenuName(e.target.value)}
                    className="w-full bg-slate-50 border border-slate-200 text-slate-900 rounded-lg px-4 py-2.5 focus:outline-none focus:ring-2 focus:ring-indigo-500 transition-all"
                  />
                </div>
                <div>
                  <label className="block text-sm font-medium text-slate-700 mb-1.5">Category</label>
                  <select
                    value={menuCategory}
                    onChange={(e) => setMenuCategory(e.target.value)}
                    className="w-full bg-slate-50 border border-slate-200 text-slate-900 rounded-lg px-4 py-2.5 focus:outline-none focus:ring-2 focus:ring-indigo-500 transition-all"
                  >
                    <option value="Food">Food</option>
                    <option value="Beverage">Beverage</option>
                    <option value="Dessert">Dessert</option>
                  </select>
                </div>
                <div>
                  <label className="block text-sm font-medium text-slate-700 mb-1.5">Price ($)</label>
                  <input
                    type="number"
                    required
                    min="0"
                    step="0.01"
                    value={menuPrice}
                    onChange={(e) => setMenuPrice(e.target.value)}
                    className="w-full bg-slate-50 border border-slate-200 text-slate-900 rounded-lg px-4 py-2.5 focus:outline-none focus:ring-2 focus:ring-indigo-500 transition-all"
                  />
                </div>
                <button
                  type="submit"
                  className={`w-full py-2.5 px-4 rounded-lg font-medium text-white transition-all shadow-sm mt-2 ${
                    editingMenuItem
                      ? 'bg-amber-500 hover:bg-amber-600 focus:ring-4 focus:ring-amber-200'
                      : 'bg-indigo-600 hover:bg-indigo-700 focus:ring-4 focus:ring-indigo-200'
                  }`}
                >
                  {editingMenuItem ? (
                    <>
                      <Pencil size={18} className="inline mr-1 -mt-1" /> Update Item
                    </>
                  ) : (
                    <>
                      <Plus size={18} className="inline mr-1 -mt-1" /> Save Item
                    </>
                  )}
                </button>
              </form>
            </div>
          </div>
        </div>

        <div className="lg:col-span-2">
          <div className="bg-white rounded-2xl shadow-sm border border-slate-100 overflow-hidden flex flex-col h-[calc(100vh-140px)] min-h-[400px]">
            <div className="px-6 py-5 border-b border-slate-100 bg-slate-50/50 flex justify-between items-center">
              <h3 className="font-semibold text-slate-800 flex items-center gap-2">
                <UtensilsCrossed size={18} className="text-indigo-500" /> Current Menu
              </h3>
              <span className="bg-slate-200 text-slate-700 text-xs font-bold px-2.5 py-1 rounded-full">
                {menuList.length} items
              </span>
            </div>

            <div className="flex-1 overflow-y-auto p-0">
              {menuList.length === 0 ? (
                <div className="flex flex-col items-center justify-center h-full text-slate-400 py-12">
                  <UtensilsCrossed size={48} className="mb-4 opacity-20" />
                  <p>No menu items available.</p>
                </div>
              ) : (
                <ul className="divide-y divide-slate-100">
                  {menuList.map((item) => (
                    <li key={item.id} className="p-4 hover:bg-slate-50 transition-colors flex justify-between items-center group">
                      <div className="flex items-center gap-4">
                        <div className="w-10 h-10 rounded-full bg-indigo-50 flex items-center justify-center text-indigo-600 font-bold shrink-0">
                          {item.name.charAt(0).toUpperCase()}
                        </div>
                        <div>
                          <p className="font-semibold text-slate-800">{item.name}</p>
                          <div className="flex items-center gap-2 mt-0.5">
                            <span className="inline-flex items-center px-2 py-0.5 rounded text-xs font-medium bg-slate-100 text-slate-600">
                              {item.category}
                            </span>
                            <span className="text-sm font-medium text-slate-500">${item.price.toFixed(2)}</span>
                          </div>
                        </div>
                      </div>
                      <div className="flex items-center gap-2 opacity-0 group-hover:opacity-100 transition-all">
                        <button
                          onClick={() => handleEditMenuItem(item)}
                          className="w-8 h-8 rounded-full flex items-center justify-center text-slate-400 hover:bg-amber-100 hover:text-amber-600 transition-all"
                          title="Edit Item"
                        >
                          <Pencil size={16} />
                        </button>
                        <button
                          onClick={() => handleDeleteMenuItem(item.id)}
                          className="w-8 h-8 rounded-full flex items-center justify-center text-slate-400 hover:bg-rose-100 hover:text-rose-600 transition-all"
                          title="Delete Item"
                        >
                          <Trash2 size={16} />
                        </button>
                      </div>
                    </li>
                  ))}
                </ul>
              )}
            </div>
          </div>
        </div>
      </div>
    </div>
  );
};

const AdminMenuRequestsPage = ({ token, onNotify }) => {
  const [menuRequestsList, setMenuRequestsList] = useState([]);
  const [localNotice, setLocalNotice] = useState(null);

  const notify = useCallback(
    (text, isError = false) => {
      if (onNotify) {
        onNotify(text, isError);
      } else {
        setLocalNotice({ text, isError });
        setTimeout(() => setLocalNotice(null), 4000);
      }
    },
    [onNotify]
  );

  const loadMenuRequests = useCallback(async () => {
    try {
      const data = await MenuRequestApi.getAdminMenuRequests(token);
      setMenuRequestsList(data);
    } catch (err) {
      console.error(err);
    }
  }, [token]);

  useEffect(() => {
    loadMenuRequests();
  }, [loadMenuRequests]);

  const handleUpdateMenuRequestStatus = async (id, status) => {
    try {
      await MenuRequestApi.updateMenuRequestStatus(id, status, token);
      notify(`Menu request ${status.toLowerCase()} successfully`);
      loadMenuRequests();
    } catch (err) {
      notify(err.message || 'Failed to update menu request', true);
    }
  };

  const handleDeleteMenuRequest = async (id) => {
    if (!window.confirm('Delete this menu request?')) return;
    try {
      await MenuRequestApi.deleteMenuRequest(id, token);
      notify('Menu request deleted.');
      loadMenuRequests();
    } catch (err) {
      notify(err.message || 'Failed to delete menu request', true);
    }
  };

  return (
    <div className="animate-fade-in">
      {localNotice && (
        <div
          className={`mb-4 p-3 rounded-xl text-sm ${
            localNotice.isError ? 'bg-rose-50 text-rose-800' : 'bg-emerald-50 text-emerald-800'
          }`}
        >
          {localNotice.text}
        </div>
      )}
      <div className="bg-white rounded-2xl shadow-sm border border-slate-100 overflow-hidden flex flex-col h-[calc(100vh-140px)] min-h-[400px]">
        <div className="px-6 py-5 border-b border-slate-100 bg-slate-50/50 flex justify-between items-center">
          <h3 className="font-semibold text-slate-800 flex items-center gap-2">
            <ChefHat size={18} className="text-indigo-500" /> Menu Requests
          </h3>
        </div>

        <div className="flex-1 overflow-x-auto overflow-y-auto">
          <table className="min-w-full divide-y divide-slate-200">
            <thead className="bg-slate-50 sticky top-0 z-10 shadow-sm">
              <tr>
                <th className="px-6 py-4 text-left text-xs font-bold text-slate-500 uppercase tracking-wider">
                  Date & Time
                </th>
                <th className="px-6 py-4 text-left text-xs font-bold text-slate-500 uppercase tracking-wider">
                  Customer
                </th>
                <th className="px-6 py-4 text-left text-xs font-bold text-slate-500 uppercase tracking-wider">
                  Order Items
                </th>
                <th className="px-6 py-4 text-left text-xs font-bold text-slate-500 uppercase tracking-wider">Amount</th>
                <th className="px-6 py-4 text-left text-xs font-bold text-slate-500 uppercase tracking-wider">Status</th>
                <th className="px-6 py-4 text-right text-xs font-bold text-slate-500 uppercase tracking-wider">
                  Actions
                </th>
              </tr>
            </thead>
            <tbody className="bg-white divide-y divide-slate-100">
              {menuRequestsList.length === 0 ? (
                <tr>
                  <td colSpan="6" className="px-6 py-12 text-center text-slate-500">
                    <ChefHat size={48} className="mx-auto mb-4 opacity-20" />
                    No menu requests found.
                  </td>
                </tr>
              ) : (
                menuRequestsList.map((req) => (
                  <tr key={req.id} className="hover:bg-slate-50 transition-colors group">
                    <td className="px-6 py-4 whitespace-nowrap text-sm font-medium text-slate-700">
                      {new Date(req.createdAt).toLocaleDateString()}{' '}
                      <span className="text-slate-400 font-normal">{new Date(req.createdAt).toLocaleTimeString()}</span>
                    </td>
                    <td className="px-6 py-4 whitespace-nowrap text-sm text-slate-600">{req.user?.name}</td>
                    <td
                      className="px-6 py-4 text-sm text-slate-600 max-w-xs truncate"
                      title={req.items.map((i) => `${i.quantity}x ${i.menuItem?.name}`).join(', ')}
                    >
                      {req.items.map((i) => `${i.quantity}x ${i.menuItem?.name}`).join(', ')}
                    </td>
                    <td className="px-6 py-4 whitespace-nowrap text-sm font-bold text-slate-900">
                      ${req.totalAmount.toFixed(2)}
                    </td>
                    <td className="px-6 py-4 whitespace-nowrap">
                      <span
                        className={`inline-flex items-center px-2.5 py-1 rounded-full text-xs font-bold ${
                          req.status === 'PENDING'
                            ? 'bg-amber-100 text-amber-700'
                            : req.status === 'APPROVED'
                            ? 'bg-emerald-100 text-emerald-700'
                            : 'bg-rose-100 text-rose-700'
                        }`}
                      >
                        {req.status}
                      </span>
                    </td>
                    <td className="px-6 py-4 whitespace-nowrap text-right text-sm font-medium">
                      <div className="flex justify-end gap-2 items-center">
                        {req.status === 'PENDING' && (
                          <>
                            <button
                              onClick={() => handleUpdateMenuRequestStatus(req.id, 'APPROVED')}
                              className="text-emerald-600 hover:text-emerald-900 bg-emerald-50 px-3 py-1 rounded-md transition-colors"
                            >
                              Approve
                            </button>
                            <button
                              onClick={() => handleUpdateMenuRequestStatus(req.id, 'REJECTED')}
                              className="text-rose-600 hover:text-rose-900 bg-rose-50 px-3 py-1 rounded-md transition-colors"
                            >
                              Reject
                            </button>
                          </>
                        )}
                        <div className="flex gap-1 ml-2 border-l border-slate-200 pl-2">
                          <button
                            onClick={() => {
                              const newStatus = window.prompt(
                                'Enter new status (PENDING, APPROVED, REJECTED):',
                                req.status
                              );
                              if (newStatus && newStatus !== req.status) {
                                handleUpdateMenuRequestStatus(req.id, newStatus.toUpperCase());
                              }
                            }}
                            className="text-slate-400 hover:text-indigo-600 transition-colors"
                            title="Edit Status"
                          >
                            <Pencil size={16} />
                          </button>
                          <button
                            onClick={() => handleDeleteMenuRequest(req.id)}
                            className="text-slate-400 hover:text-rose-600 transition-colors"
                            title="Delete Request"
                          >
                            <Trash2 size={16} />
                          </button>
                        </div>
                      </div>
                    </td>
                  </tr>
                ))
              )}
            </tbody>
          </table>
        </div>
      </div>
    </div>
  );
};

MenuPage.MenuPage = MenuPage;
MenuPage.AdminMenuPage = AdminMenuPage;
MenuPage.AdminMenuRequestsPage = AdminMenuRequestsPage;

export default MenuPage;

