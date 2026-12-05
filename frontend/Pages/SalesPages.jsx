import React, { useState, useEffect, useCallback } from 'react';
import { LineChart, DollarSign } from 'lucide-react';
import MenuRequestApi from '../Api/MenuRequestApi';
import SalesApi from '../Api/SalesApi';

const EmployeeSalesPage = ({ token, onLogout }) => {
  const [menuItems, setMenuItems] = useState([]);
  const [orderItems, setOrderItems] = useState([]);
  const [message, setMessage] = useState('');
  const [loading, setLoading] = useState(false);

  useEffect(() => {
    MenuRequestApi.getMenu().then(setMenuItems).catch((err) => console.error('Failed to fetch menu:', err));
  }, []);

  const addToOrder = (item) => {
    setOrderItems((prev) => {
      const existing = prev.find((i) => i.id === item.id);
      if (existing) {
        return prev.map((i) => (i.id === item.id ? { ...i, quantity: i.quantity + 1 } : i));
      }
      return [...prev, { ...item, quantity: 1 }];
    });
  };

  const removeFromOrder = (itemId) => {
    setOrderItems((prev) => {
      const existing = prev.find((i) => i.id === itemId);
      if (existing.quantity > 1) {
        return prev.map((i) => (i.id === itemId ? { ...i, quantity: i.quantity - 1 } : i));
      }
      return prev.filter((i) => i.id !== itemId);
    });
  };

  const totalAmount = orderItems.reduce((sum, item) => sum + item.price * item.quantity, 0);

  const handleSubmitOrder = async () => {
    if (orderItems.length === 0) return;

    setLoading(true);
    setMessage('');

    try {
      await SalesApi.createSale(
        {
          totalAmount,
          items: orderItems.map((item) => ({
            menuItemId: item.id,
            quantity: item.quantity,
            priceAtTime: item.price,
          })),
        },
        token
      );

      setMessage('Order submitted successfully!');
      setOrderItems([]);
      setTimeout(() => setMessage(''), 3000);
    } catch (err) {
      setMessage(`Error: ${err.message}`);
    } finally {
      setLoading(false);
    }
  };

  const categories = [...new Set(menuItems.map((item) => item.category))];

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
        <div className="flex-1 bg-white rounded-lg shadow p-4 overflow-y-auto">
          <h2 className="text-xl font-bold mb-4">Menu Items</h2>
          {categories.length === 0 ? (
            <p className="text-gray-500">No menu items available.</p>
          ) : (
            categories.map((category) => (
              <div key={category} className="mb-6">
                <h3 className="text-lg font-semibold text-gray-700 mb-3 border-b pb-1">{category}</h3>
                <div className="grid grid-cols-2 md:grid-cols-3 gap-3">
                  {menuItems
                    .filter((item) => item.category === category)
                    .map((item) => (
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

        <div className="w-96 bg-white rounded-lg shadow p-4 flex flex-col">
          <h2 className="text-xl font-bold mb-4">Current Order</h2>

          <div className="flex-1 overflow-y-auto border-t border-b py-2 mb-4">
            {orderItems.length === 0 ? (
              <p className="text-gray-400 text-center mt-10">Ticket is empty</p>
            ) : (
              <ul className="space-y-3">
                {orderItems.map((item) => (
                  <li key={item.id} className="flex justify-between items-center">
                    <div className="flex-1">
                      <p className="font-medium">{item.name}</p>
                      <p className="text-sm text-gray-500">${item.price.toFixed(2)} each</p>
                    </div>
                    <div className="flex items-center gap-2">
                      <button
                        onClick={() => removeFromOrder(item.id)}
                        className="w-8 h-8 rounded-full bg-gray-200 hover:bg-gray-300 font-bold"
                      >
                        -
                      </button>
                      <span className="w-6 text-center">{item.quantity}</span>
                      <button
                        onClick={() => addToOrder(item)}
                        className="w-8 h-8 rounded-full bg-gray-200 hover:bg-gray-300 font-bold"
                      >
                        +
                      </button>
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
              <div
                className={`mb-4 p-2 rounded text-sm text-center ${
                  message.includes('Error') ? 'bg-red-100 text-red-700' : 'bg-green-100 text-green-700'
                }`}
              >
                {message}
              </div>
            )}

            <button
              onClick={handleSubmitOrder}
              disabled={orderItems.length === 0 || loading}
              className={`w-full py-3 rounded-lg font-bold text-white text-lg ${
                orderItems.length === 0 ? 'bg-gray-400 cursor-not-allowed' : 'bg-green-600 hover:bg-green-700'
              }`}
            >
              {loading ? 'Processing...' : 'Complete Sale'}
            </button>
          </div>
        </div>
      </main>
    </div>
  );
};

const AdminSalesPage = ({ token }) => {
  const [salesList, setSalesList] = useState([]);

  const loadSales = useCallback(async () => {
    try {
      const data = await SalesApi.getSales(token);
      setSalesList(data);
    } catch (err) {
      console.error(err);
    }
  }, [token]);

  useEffect(() => {
    loadSales();
  }, [loadSales]);

  const totalRevenue = salesList.reduce((sum, sale) => sum + sale.totalAmount, 0);

  return (
    <div className="animate-fade-in">
      <div className="bg-white rounded-2xl shadow-sm border border-slate-100 overflow-hidden flex flex-col h-[calc(100vh-140px)] min-h-[400px]">
        <div className="px-6 py-5 border-b border-slate-100 bg-slate-50/50 flex justify-between items-center flex-wrap gap-4">
          <h3 className="font-semibold text-slate-800 flex items-center gap-2">
            <LineChart size={18} className="text-indigo-500" /> Sales History
          </h3>
          <div className="bg-emerald-50 text-emerald-700 px-4 py-1.5 rounded-full font-bold border border-emerald-100 shadow-sm flex items-center gap-2">
            <DollarSign size={16} /> Total: ${totalRevenue.toFixed(2)}
          </div>
        </div>

        <div className="flex-1 overflow-x-auto overflow-y-auto">
          <table className="min-w-full divide-y divide-slate-200">
            <thead className="bg-slate-50 sticky top-0 z-10 shadow-sm">
              <tr>
                <th className="px-6 py-4 text-left text-xs font-bold text-slate-500 uppercase tracking-wider">
                  Date & Time
                </th>
                <th className="px-6 py-4 text-left text-xs font-bold text-slate-500 uppercase tracking-wider">
                  Staff / Register
                </th>
                <th className="px-6 py-4 text-left text-xs font-bold text-slate-500 uppercase tracking-wider">
                  Order Items
                </th>
                <th className="px-6 py-4 text-right text-xs font-bold text-slate-500 uppercase tracking-wider">
                  Amount
                </th>
              </tr>
            </thead>
            <tbody className="bg-white divide-y divide-slate-100">
              {salesList.length === 0 ? (
                <tr>
                  <td colSpan="4" className="px-6 py-12 text-center text-slate-500">
                    <LineChart size={48} className="mx-auto mb-4 opacity-20" />
                    No sales recorded yet.
                  </td>
                </tr>
              ) : (
                salesList.map((sale) => (
                  <tr key={sale.id} className="hover:bg-slate-50 transition-colors group">
                    <td className="px-6 py-4 whitespace-nowrap text-sm font-medium text-slate-700">
                      {new Date(sale.createdAt).toLocaleDateString()}{' '}
                      <span className="text-slate-400 font-normal">
                        {new Date(sale.createdAt).toLocaleTimeString()}
                      </span>
                    </td>
                    <td className="px-6 py-4 whitespace-nowrap">
                      <span className="inline-flex items-center px-2.5 py-1 rounded-full text-xs font-medium bg-indigo-50 text-indigo-700 border border-indigo-100">
                        {sale.employee?.name || 'Unknown'}
                      </span>
                    </td>
                    <td
                      className="px-6 py-4 text-sm text-slate-600 max-w-xs truncate"
                      title={sale.items.map((i) => `${i.quantity}x ${i.menuItem?.name}`).join(', ')}
                    >
                      {sale.items.map((i) => `${i.quantity}x ${i.menuItem?.name}`).join(', ')}
                    </td>
                    <td className="px-6 py-4 whitespace-nowrap text-sm font-bold text-slate-900 text-right">
                      ${sale.totalAmount.toFixed(2)}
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

EmployeeSalesPage.EmployeeSalesPage = EmployeeSalesPage;
EmployeeSalesPage.AdminSalesPage = AdminSalesPage;

export default EmployeeSalesPage;

