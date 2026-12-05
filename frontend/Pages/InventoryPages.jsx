import React, { useState, useEffect, useCallback } from 'react';
import InventoryApi from '../Api/InventoryApi';

const InventoryPage = ({ token }) => {
  const [items, setItems] = useState([]);
  const [name, setName] = useState('');
  const [category, setCategory] = useState('');
  const [quantity, setQuantity] = useState('');
  const [unit, setUnit] = useState('');
  const [reorderLevel, setReorderLevel] = useState('');
  const [message, setMessage] = useState('');

  const loadItems = useCallback(async () => {
    try {
      const data = await InventoryApi.getInventoryItems(token);
      setItems(data);
    } catch (err) {
      console.error(err);
    }
  }, [token]);

  useEffect(() => {
    loadItems();
  }, [loadItems]);

  const handleAddItem = async (e) => {
    e.preventDefault();
    try {
      await InventoryApi.createInventoryItem({ name, category, quantity, unit, reorderLevel }, token);
      setMessage('Item added successfully');
      setName('');
      setCategory('');
      setQuantity('');
      setUnit('');
      setReorderLevel('');
      loadItems();
    } catch (err) {
      setMessage(err.message || 'Failed to add item');
    }
  };

  const handleDeleteItem = async (id) => {
    if (!window.confirm('Delete this item?')) return;
    try {
      await InventoryApi.deleteInventoryItem(id, token);
      loadItems();
    } catch (err) {
      console.error(err);
    }
  };

  return (
    <div className="p-8 max-w-7xl mx-auto">
      <h2 className="text-2xl font-bold mb-6">Inventory & Stock Management</h2>
      {message && <div className="mb-4 p-3 bg-blue-100 text-blue-700 rounded">{message}</div>}

      <div className="grid grid-cols-1 md:grid-cols-3 gap-8">
        <div className="bg-white p-6 rounded-xl shadow border">
          <h3 className="text-lg font-bold mb-4">Add Item</h3>
          <form onSubmit={handleAddItem} className="space-y-4">
            <div>
              <label className="block text-sm font-medium text-gray-700">Item Name</label>
              <input
                required
                type="text"
                className="mt-1 block w-full border border-gray-300 rounded p-2"
                value={name}
                onChange={(e) => setName(e.target.value)}
              />
            </div>
            <div>
              <label className="block text-sm font-medium text-gray-700">Category</label>
              <select
                required
                className="mt-1 block w-full border border-gray-300 rounded p-2"
                value={category}
                onChange={(e) => setCategory(e.target.value)}
              >
                <option value="">Select Category</option>
                <option value="Kitchen">Kitchen</option>
                <option value="Cleaning">Cleaning</option>
                <option value="Toiletries">Toiletries</option>
                <option value="Maintenance">Maintenance</option>
              </select>
            </div>
            <div className="grid grid-cols-2 gap-4">
              <div>
                <label className="block text-sm font-medium text-gray-700">Quantity</label>
                <input
                  required
                  type="number"
                  className="mt-1 block w-full border border-gray-300 rounded p-2"
                  value={quantity}
                  onChange={(e) => setQuantity(e.target.value)}
                />
              </div>
              <div>
                <label className="block text-sm font-medium text-gray-700">Unit</label>
                <input
                  required
                  type="text"
                  placeholder="e.g. kg, pieces"
                  className="mt-1 block w-full border border-gray-300 rounded p-2"
                  value={unit}
                  onChange={(e) => setUnit(e.target.value)}
                />
              </div>
            </div>
            <div>
              <label className="block text-sm font-medium text-gray-700">Reorder Level</label>
              <input
                required
                type="number"
                className="mt-1 block w-full border border-gray-300 rounded p-2"
                value={reorderLevel}
                onChange={(e) => setReorderLevel(e.target.value)}
              />
            </div>
            <button type="submit" className="w-full bg-indigo-600 text-white rounded py-2 hover:bg-indigo-700">
              Add Item
            </button>
          </form>
        </div>

        <div className="md:col-span-2 bg-white p-6 rounded-xl shadow border">
          <h3 className="text-lg font-bold mb-4">Current Stock</h3>
          <div className="overflow-x-auto">
            <table className="min-w-full divide-y divide-gray-200">
              <thead className="bg-gray-50">
                <tr>
                  <th className="px-4 py-3 text-left text-xs font-medium text-gray-500 uppercase">Item</th>
                  <th className="px-4 py-3 text-left text-xs font-medium text-gray-500 uppercase">Category</th>
                  <th className="px-4 py-3 text-left text-xs font-medium text-gray-500 uppercase">Stock</th>
                  <th className="px-4 py-3 text-left text-xs font-medium text-gray-500 uppercase">Status</th>
                  <th className="px-4 py-3 text-left text-xs font-medium text-gray-500 uppercase">Actions</th>
                </tr>
              </thead>
              <tbody className="bg-white divide-y divide-gray-200">
                {items.map((item) => (
                  <tr key={item.id}>
                    <td className="px-4 py-3 whitespace-nowrap font-medium text-gray-900">{item.name}</td>
                    <td className="px-4 py-3 whitespace-nowrap">{item.category}</td>
                    <td className="px-4 py-3 whitespace-nowrap">
                      {item.quantity} {item.unit}
                    </td>
                    <td className="px-4 py-3 whitespace-nowrap">
                      {item.quantity <= item.reorderLevel ? (
                        <span className="text-red-600 font-bold text-sm bg-red-100 px-2 py-1 rounded">Low Stock</span>
                      ) : (
                        <span className="text-green-600 font-bold text-sm bg-green-100 px-2 py-1 rounded">Good</span>
                      )}
                    </td>
                    <td className="px-4 py-3 whitespace-nowrap text-sm font-medium">
                      <button onClick={() => handleDeleteItem(item.id)} className="text-red-600 hover:text-red-900">
                        Delete
                      </button>
                    </td>
                  </tr>
                ))}
              </tbody>
            </table>
          </div>
        </div>
      </div>
    </div>
  );
};

export default InventoryPage;

