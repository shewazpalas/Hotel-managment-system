import React, { useState, useEffect } from 'react';

const EmployeeDashboard = ({ token, onLogout }) => {
  const [menuItems, setMenuItems] = useState([]);
  const [orderItems, setOrderItems] = useState([]);
  const [message, setMessage] = useState('');
  const [loading, setLoading] = useState(false);

  useEffect(() => {
    fetchMenu();
  }, []);

  const fetchMenu = async () => {
    try {
      const res = await fetch('http://localhost:3001/menu');
      const data = await res.json();
      setMenuItems(data);
    } catch (err) {
      console.error('Failed to fetch menu:', err);
    }
  };

  const addToOrder = (item) => {
    setOrderItems(prev => {
      const existing = prev.find(i => i.id === item.id);
      if (existing) {
        return prev.map(i => i.id === item.id ? { ...i, quantity: i.quantity + 1 } : i);
      }
      return [...prev, { ...item, quantity: 1 }];
    });
  };

  const removeFromOrder = (itemId) => {
    setOrderItems(prev => {
      const existing = prev.find(i => i.id === itemId);
      if (existing.quantity > 1) {
        return prev.map(i => i.id === itemId ? { ...i, quantity: i.quantity - 1 } : i);
      }
      return prev.filter(i => i.id !== itemId);
    });
  };

  const totalAmount = orderItems.reduce((sum, item) => sum + (item.price * item.quantity), 0);

  const handleSubmitOrder = async () => {
    if (orderItems.length === 0) return;
    
    setLoading(true);
    setMessage('');

    try {
      const payload = {
        totalAmount,
        items: orderItems.map(item => ({
          menuItemId: item.id,
          quantity: item.quantity,
          priceAtTime: item.price
        }))
      };

      const res = await fetch('http://localhost:3001/sales', {
        method: 'POST',
        headers: {
          'Content-Type': 'application/json',
          'Authorization': `Bearer ${token}`
        },
        body: JSON.stringify(payload)
      });

      if (!res.ok) throw new Error('Failed to submit order');

      setMessage('Order submitted successfully!');
      setOrderItems([]);
      setTimeout(() => setMessage(''), 3000);
    } catch (err) {
      setMessage(`Error: ${err.message}`);
    } finally {
      setLoading(false);
    }
  };

  // Group menu by category
  const categories = [...new Set(menuItems.map(item => item.category))];

  return (
    <div className="min-h-screen bg-gray-100 flex flex-col">
      <header className="bg-white shadow">
        <div className="max-w-7xl mx-auto py-4 px-4 flex justify-between items-center">
          <h1 className="text-2xl font-bold text-gray-900">POS System - Employee</h1>
          <button onClick={onLogout} className="px-4 py-2 bg-red-600 text-white rounded hover:bg-red-700">
            Logout
          </button>
        </div>
      </header>

      <main className="flex-1 max-w-7xl mx-auto p-4 flex gap-4 w-full h-[calc(100vh-73px)]">
        {/* Menu Section (Left side) */}
        <div className="flex-1 bg-white rounded-lg shadow p-4 overflow-y-auto">
          <h2 className="text-xl font-bold mb-4">Menu Items</h2>
          {categories.length === 0 ? (
            <p className="text-gray-500">No menu items available.</p>
          ) : (
            categories.map(category => (
              <div key={category} className="mb-6">
                <h3 className="text-lg font-semibold text-gray-700 mb-3 border-b pb-1">{category}</h3>
                <div className="grid grid-cols-2 md:grid-cols-3 gap-3">
                  {menuItems.filter(item => item.category === category).map(item => (
                    <button
                      key={item.id}
                      onClick={() => addToOrder(item)}
                      className="p-4 border rounded-lg hover:border-blue-500 hover:shadow-md transition text-left flex flex-col justify-between h-24 bg-gray-50"
                    >
                      <span className="font-medium text-gray-800 line-clamp-2">{item.name}</span>
                      <span className="text-blue-600 font-bold">${item.price.toFixed(2)}</span>
                    </button>
                  ))}
                </div>
              </div>
            ))
          )}
        </div>

        {/* Current Order Section (Right side) */}
        <div className="w-96 bg-white rounded-lg shadow p-4 flex flex-col">
          <h2 className="text-xl font-bold mb-4">Current Order</h2>
          
          <div className="flex-1 overflow-y-auto border-t border-b py-2 mb-4">
            {orderItems.length === 0 ? (
              <p className="text-gray-400 text-center mt-10">Ticket is empty</p>
            ) : (
              <ul className="space-y-3">
                {orderItems.map(item => (
                  <li key={item.id} className="flex justify-between items-center">
                    <div className="flex-1">
                      <p className="font-medium">{item.name}</p>
                      <p className="text-sm text-gray-500">${item.price.toFixed(2)} each</p>
                    </div>
                    <div className="flex items-center gap-2">
                      <button onClick={() => removeFromOrder(item.id)} className="w-8 h-8 rounded-full bg-gray-200 hover:bg-gray-300 font-bold">-</button>
                      <span className="w-6 text-center">{item.quantity}</span>
                      <button onClick={() => addToOrder(item)} className="w-8 h-8 rounded-full bg-gray-200 hover:bg-gray-300 font-bold">+</button>
                    </div>
                  </li>
                ))}
              </ul>
            )}
          </div>

          <div className="mt-auto">
            <div className="flex justify-between text-xl font-bold mb-4">
              <span>Total:</span>
              <span>${totalAmount.toFixed(2)}</span>
            </div>
            
            {message && (
              <div className={`mb-4 p-2 rounded text-sm text-center ${message.includes('Error') ? 'bg-red-100 text-red-700' : 'bg-green-100 text-green-700'}`}>
                {message}
              </div>
            )}

            <button
              onClick={handleSubmitOrder}
              disabled={orderItems.length === 0 || loading}
              className={`w-full py-3 rounded-lg font-bold text-white text-lg ${orderItems.length === 0 ? 'bg-gray-400 cursor-not-allowed' : 'bg-green-600 hover:bg-green-700'}`}
            >
              {loading ? 'Processing...' : 'Complete Sale'}
            </button>
          </div>
        </div>
      </main>
    </div>
  );
};

export default EmployeeDashboard;
