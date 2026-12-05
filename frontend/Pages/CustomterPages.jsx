import React, { useState, useEffect, useCallback } from 'react';
import {
  Users,
  UserPlus,
  Pencil,
  Trash2,
  X,
  Search,
  Phone,
  Mail,
  MapPin,
  StickyNote,
  Plus,
} from 'lucide-react';
import CustomerApi from '../Api/CustomerApi';

const AdminCustomersPage = ({ token, onNotify }) => {
  const [customerList, setCustomerList] = useState([]);
  const [custSearch, setCustSearch] = useState('');
  const [custName, setCustName] = useState('');
  const [custEmail, setCustEmail] = useState('');
  const [custPhone, setCustPhone] = useState('');
  const [custAddress, setCustAddress] = useState('');
  const [custNotes, setCustNotes] = useState('');
  const [editingCustomer, setEditingCustomer] = useState(null);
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

  const loadCustomers = useCallback(async () => {
    try {
      const data = await CustomerApi.getCustomers(token);
      setCustomerList(data);
    } catch (err) {
      console.error(err);
    }
  }, [token]);

  useEffect(() => {
    loadCustomers();
  }, [loadCustomers]);

  const resetForm = () => {
    setEditingCustomer(null);
    setCustName('');
    setCustEmail('');
    setCustPhone('');
    setCustAddress('');
    setCustNotes('');
  };

  const handleAddCustomer = async (e) => {
    e.preventDefault();
    try {
      await CustomerApi.createCustomer(
        {
          name: custName,
          email: custEmail || undefined,
          phone: custPhone,
          address: custAddress || undefined,
          notes: custNotes || undefined,
        },
        token
      );
      notify('Customer registered successfully!');
      resetForm();
      loadCustomers();
    } catch (err) {
      notify(err.message, true);
    }
  };

  const handleEditCustomer = (customer) => {
    setEditingCustomer(customer);
    setCustName(customer.name);
    setCustEmail(customer.email || '');
    setCustPhone(customer.phone);
    setCustAddress(customer.address || '');
    setCustNotes(customer.notes || '');
  };

  const handleUpdateCustomer = async (e) => {
    e.preventDefault();
    try {
      await CustomerApi.updateCustomer(
        editingCustomer.id,
        {
          name: custName,
          email: custEmail || undefined,
          phone: custPhone,
          address: custAddress || undefined,
          notes: custNotes || undefined,
        },
        token
      );
      notify('Customer updated successfully!');
      resetForm();
      loadCustomers();
    } catch (err) {
      notify(err.message, true);
    }
  };

  const handleDeleteCustomer = async (id) => {
    if (!window.confirm('Delete this customer?')) return;
    try {
      await CustomerApi.deleteCustomer(id, token);
      notify('Customer deleted.');
      loadCustomers();
    } catch (err) {
      notify(err.message, true);
    }
  };

  const filteredCustomers = customerList.filter(
    (c) =>
      c.name.toLowerCase().includes(custSearch.toLowerCase()) ||
      c.phone.includes(custSearch) ||
      (c.email || '').toLowerCase().includes(custSearch.toLowerCase())
  );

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
            <div className="px-6 py-5 border-b border-slate-100 bg-slate-50/50 flex items-center justify-between">
              <h3 className="font-semibold text-slate-800 flex items-center gap-2">
                <UserPlus size={18} className="text-indigo-500" />
                {editingCustomer ? 'Edit Customer' : 'Add Customer'}
              </h3>
              {editingCustomer && (
                <button
                  onClick={resetForm}
                  className="p-1.5 rounded-lg text-slate-400 hover:bg-slate-100 hover:text-slate-700 transition"
                >
                  <X size={16} />
                </button>
              )}
            </div>
            <div className="p-6">
              <form onSubmit={editingCustomer ? handleUpdateCustomer : handleAddCustomer} className="space-y-4">
                <div>
                  <label className="block text-sm font-medium text-slate-700 mb-1.5 flex items-center gap-1.5">
                    <Users size={14} className="text-slate-400" /> Full Name <span className="text-rose-500">*</span>
                  </label>
                  <input
                    type="text"
                    required
                    value={custName}
                    onChange={(e) => setCustName(e.target.value)}
                    className="w-full bg-slate-50 border border-slate-200 text-slate-900 rounded-lg px-4 py-2.5 focus:outline-none focus:ring-2 focus:ring-indigo-500 transition-all text-sm"
                    placeholder="e.g. Abebe Kebede"
                  />
                </div>
                <div>
                  <label className="block text-sm font-medium text-slate-700 mb-1.5 flex items-center gap-1.5">
                    <Phone size={14} className="text-slate-400" /> Phone <span className="text-rose-500">*</span>
                  </label>
                  <input
                    type="tel"
                    required
                    value={custPhone}
                    onChange={(e) => setCustPhone(e.target.value)}
                    className="w-full bg-slate-50 border border-slate-200 text-slate-900 rounded-lg px-4 py-2.5 focus:outline-none focus:ring-2 focus:ring-indigo-500 transition-all text-sm"
                    placeholder="e.g. 0911234567"
                  />
                </div>
                <div>
                  <label className="block text-sm font-medium text-slate-700 mb-1.5 flex items-center gap-1.5">
                    <Mail size={14} className="text-slate-400" /> Email
                  </label>
                  <input
                    type="email"
                    value={custEmail}
                    onChange={(e) => setCustEmail(e.target.value)}
                    className="w-full bg-slate-50 border border-slate-200 text-slate-900 rounded-lg px-4 py-2.5 focus:outline-none focus:ring-2 focus:ring-indigo-500 transition-all text-sm"
                    placeholder="optional"
                  />
                </div>
                <div>
                  <label className="block text-sm font-medium text-slate-700 mb-1.5 flex items-center gap-1.5">
                    <MapPin size={14} className="text-slate-400" /> Address
                  </label>
                  <input
                    type="text"
                    value={custAddress}
                    onChange={(e) => setCustAddress(e.target.value)}
                    className="w-full bg-slate-50 border border-slate-200 text-slate-900 rounded-lg px-4 py-2.5 focus:outline-none focus:ring-2 focus:ring-indigo-500 transition-all text-sm"
                    placeholder="optional"
                  />
                </div>
                <div>
                  <label className="block text-sm font-medium text-slate-700 mb-1.5 flex items-center gap-1.5">
                    <StickyNote size={14} className="text-slate-400" /> Notes
                  </label>
                  <textarea
                    value={custNotes}
                    onChange={(e) => setCustNotes(e.target.value)}
                    rows={2}
                    className="w-full bg-slate-50 border border-slate-200 text-slate-900 rounded-lg px-4 py-2.5 focus:outline-none focus:ring-2 focus:ring-indigo-500 transition-all text-sm resize-none"
                    placeholder="optional"
                  />
                </div>
                <button
                  type="submit"
                  className={`w-full flex justify-center items-center gap-2 py-2.5 px-4 rounded-lg font-medium text-white transition-all shadow-sm mt-2 text-sm ${
                    editingCustomer
                      ? 'bg-amber-500 hover:bg-amber-600 focus:ring-4 focus:ring-amber-200'
                      : 'bg-indigo-600 hover:bg-indigo-700 focus:ring-4 focus:ring-indigo-200'
                  }`}
                >
                  {editingCustomer ? (
                    <>
                      <Pencil size={16} /> Update Customer
                    </>
                  ) : (
                    <>
                      <Plus size={16} /> Register Customer
                    </>
                  )}
                </button>
              </form>
            </div>
          </div>
        </div>

        <div className="lg:col-span-2">
          <div className="bg-white rounded-2xl shadow-sm border border-slate-100 overflow-hidden flex flex-col h-[calc(100vh-140px)] min-h-[400px]">
            <div className="px-6 py-4 border-b border-slate-100 bg-slate-50/50 flex flex-col sm:flex-row sm:items-center sm:justify-between gap-3">
              <h3 className="font-semibold text-slate-800 flex items-center gap-2">
                <Users size={18} className="text-indigo-500" /> All Customers
                <span className="bg-slate-200 text-slate-700 text-xs font-bold px-2 py-0.5 rounded-full ml-1">
                  {filteredCustomers.length}
                </span>
              </h3>
              <div className="relative">
                <Search className="absolute left-3 top-1/2 -translate-y-1/2 text-slate-400" size={15} />
                <input
                  type="text"
                  placeholder="Search by name, phone, email..."
                  value={custSearch}
                  onChange={(e) => setCustSearch(e.target.value)}
                  className="pl-9 pr-4 py-2 bg-slate-100 border-transparent rounded-full text-sm focus:bg-white focus:border-indigo-500 focus:ring-2 focus:ring-indigo-200 transition-all outline-none w-56"
                />
              </div>
            </div>

            <div className="flex-1 overflow-y-auto">
              {filteredCustomers.length === 0 ? (
                <div className="flex flex-col items-center justify-center h-full text-slate-400 py-12">
                  <UserPlus size={48} className="mb-4 opacity-20" />
                  <p className="font-medium">No customers found.</p>
                  <p className="text-sm mt-1">Add a new customer using the form.</p>
                </div>
              ) : (
                <ul className="divide-y divide-slate-100">
                  {filteredCustomers.map((cust) => (
                    <li key={cust.id} className="p-4 hover:bg-slate-50 transition-colors group">
                      <div className="flex items-start justify-between gap-3">
                        <div className="flex items-center gap-3 min-w-0">
                          <div className="w-10 h-10 rounded-full bg-teal-50 border border-teal-100 flex items-center justify-center text-teal-600 font-bold shrink-0 text-sm">
                            {cust.name.charAt(0).toUpperCase()}
                          </div>
                          <div className="min-w-0">
                            <p className="font-semibold text-slate-800 truncate">{cust.name}</p>
                            <div className="flex flex-wrap items-center gap-x-3 gap-y-0.5 mt-0.5">
                              <span className="text-xs text-slate-500 flex items-center gap-1">
                                <Phone size={11} className="text-slate-400" />
                                {cust.phone}
                              </span>
                              {cust.email && (
                                <span className="text-xs text-slate-500 flex items-center gap-1 truncate">
                                  <Mail size={11} className="text-slate-400" />
                                  {cust.email}
                                </span>
                              )}
                              {cust.address && (
                                <span className="text-xs text-slate-500 flex items-center gap-1 truncate">
                                  <MapPin size={11} className="text-slate-400" />
                                  {cust.address}
                                </span>
                              )}
                            </div>
                            {cust.notes && (
                              <p className="text-xs text-slate-400 mt-0.5 italic truncate flex items-center gap-1">
                                <StickyNote size={10} />
                                {cust.notes}
                              </p>
                            )}
                          </div>
                        </div>
                        <div className="flex items-center gap-1 shrink-0 opacity-0 group-hover:opacity-100 transition-all">
                          <button
                            onClick={() => handleEditCustomer(cust)}
                            className="w-8 h-8 rounded-full flex items-center justify-center text-slate-400 hover:bg-amber-100 hover:text-amber-600 transition-all"
                            title="Edit"
                          >
                            <Pencil size={14} />
                          </button>
                          <button
                            onClick={() => handleDeleteCustomer(cust.id)}
                            className="w-8 h-8 rounded-full flex items-center justify-center text-slate-400 hover:bg-rose-100 hover:text-rose-600 transition-all"
                            title="Delete"
                          >
                            <Trash2 size={14} />
                          </button>
                        </div>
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

export default AdminCustomersPage;

