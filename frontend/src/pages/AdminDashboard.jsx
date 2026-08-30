import React, { useState, useEffect } from 'react';
import { 
  LayoutDashboard, BedDouble, Users, UtensilsCrossed, LineChart, 
  LogOut, Bell, Search, Menu, Plus, Trash2, DollarSign, Hotel, CheckCircle, AlertCircle, ShieldCheck
} from 'lucide-react';

const AdminDashboard = ({ token, onLogout }) => {
  const [activeTab, setActiveTab] = useState('overview');
  const [isSidebarOpen, setIsSidebarOpen] = useState(true);
  const [message, setMessage] = useState('');

  // Room state
  const [roomNumber, setRoomNumber] = useState('');
  const [roomType, setRoomType] = useState('single');
  const [roomPrice, setRoomPrice] = useState('');

  // Employee state
  const [empName, setEmpName] = useState('');
  const [empEmail, setEmpEmail] = useState('');
  const [empPhone, setEmpPhone] = useState('');
  const [empPassword, setEmpPassword] = useState('');
  const [empRole, setEmpRole] = useState('WAITER');
  const [employeeList, setEmployeeList] = useState([]);

  // Menu state
  const [menuName, setMenuName] = useState('');
  const [menuCategory, setMenuCategory] = useState('Food');
  const [menuPrice, setMenuPrice] = useState('');
  const [menuList, setMenuList] = useState([]);

  // Sales state
  const [salesList, setSalesList] = useState([]);

  // Permissions state
  const [permissionsList, setPermissionsList] = useState([]);
  const availableRoles = ['MANAGER', 'WAITER', 'shef', 'CASHIER'];
  const allPermissions = ['MANAGE_EMPLOYEES', 'MANAGE_MENU', 'MANAGE_ROOMS', 'VIEW_SALES', 'MANAGE_PERMISSIONS'];

  useEffect(() => {
    fetchMenu();
    fetchSales();
    fetchEmployees();
    fetchPermissions();
  }, []);

  const fetchEmployees = async () => {
    try {
      const res = await fetch('http://localhost:3001/employees', {
        headers: { 'Authorization': `Bearer ${token}` }
      });
      if (res.ok) {
        const data = await res.json();
        setEmployeeList(data);
      }
    } catch (err) {
      console.error(err);
    }
  };

  const fetchPermissions = async () => {
    try {
      const res = await fetch('http://localhost:3001/permissions', {
        headers: { 'Authorization': `Bearer ${token}` }
      });
      if (res.ok) {
        const data = await res.json();
        setPermissionsList(data);
      }
    } catch (err) {
      console.error(err);
    }
  };

  const fetchMenu = async () => {
    try {
      const res = await fetch('http://localhost:3001/menu');
      if (res.ok) {
        const data = await res.json();
        setMenuList(data);
      }
    } catch (err) {
      console.error(err);
    }
  };

  const fetchSales = async () => {
    try {
      const res = await fetch('http://localhost:3001/sales', {
        headers: { 'Authorization': `Bearer ${token}` }
      });
      if (res.ok) {
        const data = await res.json();
        setSalesList(data);
      }
    } catch (err) {
      console.error(err);
    }
  };

  const showMessage = (msg, isError = false) => {
    setMessage({ text: msg, isError });
    setTimeout(() => setMessage(''), 4000);
  };

  const handleAddRoom = async (e) => {
    e.preventDefault();
    try {
      const res = await fetch('http://localhost:3001/rooms', {
        method: 'POST',
        headers: { 'Content-Type': 'application/json', 'Authorization': `Bearer ${token}` },
        body: JSON.stringify({ roomNumber, type: roomType, price: parseFloat(roomPrice) })
      });
      const data = await res.json();
      if (!res.ok) throw new Error(data.message || data.error || 'Failed to add room');
      
      showMessage('Room added successfully!');
      setRoomNumber('');
      setRoomPrice('');
    } catch (err) {
      showMessage(err.message, true);
    }
  };

  const handleAddEmployee = async (e) => {
    e.preventDefault();
    try {
      const res = await fetch('http://localhost:3001/employees', {
        method: 'POST',
        headers: { 'Content-Type': 'application/json', 'Authorization': `Bearer ${token}` },
        body: JSON.stringify({ name: empName, email: empEmail, phone: empPhone, password: empPassword, role: empRole })
      });
      const data = await res.json();
      if (!res.ok) throw new Error(data.message || 'Failed to add staff');
      
      showMessage('Staff registered successfully!');
      setEmpName(''); setEmpEmail(''); setEmpPhone(''); setEmpPassword(''); setEmpRole('WAITER');
      fetchEmployees();
    } catch (err) {
      showMessage(err.message, true);
    }
  };

  const handleAddMenuItem = async (e) => {
    e.preventDefault();
    try {
      const res = await fetch('http://localhost:3001/menu', {
        method: 'POST',
        headers: { 'Content-Type': 'application/json', 'Authorization': `Bearer ${token}` },
        body: JSON.stringify({ name: menuName, category: menuCategory, price: parseFloat(menuPrice) })
      });
      const data = await res.json();
      if (!res.ok) throw new Error(data.message || 'Failed to add menu item');
      
      showMessage('Menu item added successfully!');
      setMenuName(''); setMenuPrice('');
      fetchMenu();
    } catch (err) {
      showMessage(err.message, true);
    }
  };

  const handleDeleteMenuItem = async (id) => {
    if (!window.confirm('Remove this item from menu?')) return;
    try {
      const res = await fetch(`http://localhost:3001/menu/${id}`, {
        method: 'DELETE',
        headers: { 'Authorization': `Bearer ${token}` }
      });
      if (!res.ok) throw new Error('Failed to delete menu item');
      fetchMenu();
    } catch (err) {
      showMessage(err.message, true);
    }
  };

  const handleDeleteEmployee = async (id) => {
    if (!window.confirm('Remove this employee?')) return;
    try {
      const res = await fetch(`http://localhost:3001/employees/${id}`, {
        method: 'DELETE',
        headers: { 'Authorization': `Bearer ${token}` }
      });
      if (!res.ok) {
        const data = await res.json();
        throw new Error(data.message || 'Failed to delete employee');
      }
      fetchEmployees();
    } catch (err) {
      showMessage(err.message, true);
    }
  };

  const handlePermissionChange = async (role, permission, isGranted) => {
    try {
      const res = await fetch('http://localhost:3001/permissions', {
        method: 'POST',
        headers: { 'Content-Type': 'application/json', 'Authorization': `Bearer ${token}` },
        body: JSON.stringify({ role, permission, isGranted })
      });
      if (res.ok) {
        fetchPermissions();
        showMessage('Permission updated');
      } else {
        const data = await res.json();
        showMessage(data.message || 'Failed to update permission', true);
      }
    } catch (err) {
      showMessage(err.message, true);
    }
  };

  const navItems = [
    { id: 'overview', label: 'Overview', icon: LayoutDashboard },
    { id: 'rooms', label: 'Rooms Management', icon: BedDouble },
    { id: 'employees', label: 'Staff & Roles', icon: Users },
    { id: 'permissions', label: 'Roles & Permissions', icon: ShieldCheck },
    { id: 'menu', label: 'Menu & Items', icon: UtensilsCrossed },
    { id: 'sales', label: 'Sales History', icon: LineChart },
  ];

  const totalRevenue = salesList.reduce((sum, sale) => sum + sale.totalAmount, 0);

  return (
    <div className="flex h-screen bg-slate-50 font-sans text-slate-900 overflow-hidden">
      
      {/* SIDEBAR */}
      <aside className={`bg-slate-900 text-white transition-all duration-300 flex flex-col ${isSidebarOpen ? 'w-64' : 'w-20'}`}>
        <div className="h-16 flex items-center justify-between px-4 border-b border-slate-800">
          {isSidebarOpen && <span className="text-xl font-bold tracking-tight flex items-center gap-2"><Hotel className="text-indigo-400" /> AdminPro</span>}
          <button onClick={() => setIsSidebarOpen(!isSidebarOpen)} className="p-1.5 rounded-lg hover:bg-slate-800 transition text-slate-400 hover:text-white">
            <Menu size={20} />
          </button>
        </div>
        
        <nav className="flex-1 py-6 px-3 space-y-2 overflow-y-auto">
          {navItems.map((item) => {
            const Icon = item.icon;
            const isActive = activeTab === item.id;
            return (
              <button
                key={item.id}
                onClick={() => setActiveTab(item.id)}
                className={`w-full flex items-center gap-3 px-3 py-2.5 rounded-lg transition-all duration-200 ${
                  isActive 
                    ? 'bg-indigo-600 text-white shadow-md shadow-indigo-900/20' 
                    : 'text-slate-400 hover:bg-slate-800 hover:text-slate-100'
                }`}
                title={!isSidebarOpen ? item.label : ''}
              >
                <Icon size={20} className={isActive ? 'text-white' : 'text-slate-400'} />
                {isSidebarOpen && <span className="font-medium text-sm">{item.label}</span>}
              </button>
            );
          })}
        </nav>
        
        <div className="p-4 border-t border-slate-800">
          <button 
            onClick={onLogout}
            className={`w-full flex items-center gap-3 px-3 py-2.5 rounded-lg text-rose-400 hover:bg-rose-500/10 hover:text-rose-300 transition-all ${!isSidebarOpen && 'justify-center'}`}
            title="Logout"
          >
            <LogOut size={20} />
            {isSidebarOpen && <span className="font-medium text-sm">Logout</span>}
          </button>
        </div>
      </aside>

      {/* MAIN CONTENT */}
      <main className="flex-1 flex flex-col min-w-0 overflow-hidden">
        
        {/* TOP BAR */}
        <header className="h-16 bg-white border-b border-slate-200 px-6 flex items-center justify-between shrink-0 z-10 shadow-sm">
          <div className="flex items-center gap-4 text-slate-500">
            <h2 className="text-lg font-semibold text-slate-800 capitalize">
              {activeTab.replace('-', ' ')}
            </h2>
          </div>
          <div className="flex items-center gap-5">
            <div className="relative hidden md:block">
              <Search className="absolute left-3 top-1/2 -translate-y-1/2 text-slate-400" size={18} />
              <input 
                type="text" 
                placeholder="Search..." 
                className="pl-10 pr-4 py-2 bg-slate-100 border-transparent rounded-full text-sm focus:bg-white focus:border-indigo-500 focus:ring-2 focus:ring-indigo-200 transition-all outline-none w-64"
              />
            </div>
            <button className="relative text-slate-400 hover:text-indigo-600 transition">
              <Bell size={20} />
              <span className="absolute -top-1 -right-1 w-2.5 h-2.5 bg-rose-500 rounded-full border-2 border-white"></span>
            </button>
            <div className="h-8 w-8 rounded-full bg-indigo-100 border border-indigo-200 flex items-center justify-center text-indigo-700 font-bold shadow-sm">
              A
            </div>
          </div>
        </header>

        {/* PAGE CONTENT */}
        <div className="flex-1 overflow-auto p-6 lg:p-8 bg-slate-50/50">
          
          {/* Messages */}
          {message && (
            <div className={`mb-6 p-4 rounded-xl shadow-sm flex items-start gap-3 animate-fade-in-down border ${
              message.isError 
                ? 'bg-rose-50 text-rose-800 border-rose-200' 
                : 'bg-emerald-50 text-emerald-800 border-emerald-200'
            }`}>
              {message.isError ? <AlertCircle className="shrink-0" size={20} /> : <CheckCircle className="shrink-0" size={20} />}
              <span className="font-medium text-sm mt-0.5">{message.text}</span>
            </div>
          )}

          <div className="max-w-7xl mx-auto space-y-6">
            
            {/* OVERVIEW TAB */}
            {activeTab === 'overview' && (
              <div className="space-y-6 animate-fade-in">
                <div className="grid grid-cols-1 md:grid-cols-2 lg:grid-cols-4 gap-6">
                  {/* Stat Card 1 */}
                  <div className="bg-white rounded-2xl p-6 shadow-sm border border-slate-100 flex items-center gap-5 transition-transform hover:-translate-y-1">
                    <div className="w-14 h-14 rounded-full bg-emerald-100 text-emerald-600 flex items-center justify-center shrink-0">
                      <DollarSign size={28} />
                    </div>
                    <div>
                      <p className="text-sm font-medium text-slate-500">Total Revenue</p>
                      <h3 className="text-2xl font-bold text-slate-800">${totalRevenue.toFixed(2)}</h3>
                    </div>
                  </div>
                  {/* Stat Card 2 */}
                  <div className="bg-white rounded-2xl p-6 shadow-sm border border-slate-100 flex items-center gap-5 transition-transform hover:-translate-y-1">
                    <div className="w-14 h-14 rounded-full bg-blue-100 text-blue-600 flex items-center justify-center shrink-0">
                      <UtensilsCrossed size={28} />
                    </div>
                    <div>
                      <p className="text-sm font-medium text-slate-500">Menu Items</p>
                      <h3 className="text-2xl font-bold text-slate-800">{menuList.length}</h3>
                    </div>
                  </div>
                  {/* Stat Card 3 */}
                  <div className="bg-white rounded-2xl p-6 shadow-sm border border-slate-100 flex items-center gap-5 transition-transform hover:-translate-y-1">
                    <div className="w-14 h-14 rounded-full bg-indigo-100 text-indigo-600 flex items-center justify-center shrink-0">
                      <LineChart size={28} />
                    </div>
                    <div>
                      <p className="text-sm font-medium text-slate-500">Total Sales</p>
                      <h3 className="text-2xl font-bold text-slate-800">{salesList.length}</h3>
                    </div>
                  </div>
                  {/* Stat Card 4 */}
                  <div className="bg-white rounded-2xl p-6 shadow-sm border border-slate-100 flex items-center gap-5 transition-transform hover:-translate-y-1">
                    <div className="w-14 h-14 rounded-full bg-amber-100 text-amber-600 flex items-center justify-center shrink-0">
                      <Users size={28} />
                    </div>
                    <div>
                      <p className="text-sm font-medium text-slate-500">System Status</p>
                      <h3 className="text-2xl font-bold text-slate-800">Online</h3>
                    </div>
                  </div>
                </div>
                
                <div className="bg-white rounded-2xl shadow-sm border border-slate-100 p-8 text-center text-slate-500 mt-6">
                  <Hotel className="mx-auto text-slate-300 mb-4" size={48} />
                  <h3 className="text-lg font-semibold text-slate-700 mb-2">Welcome to AdminPro</h3>
                  <p className="max-w-md mx-auto">Select a module from the sidebar to manage rooms, staff, menu, or view detailed sales reports.</p>
                </div>
              </div>
            )}

            {/* ROOMS TAB */}
            {activeTab === 'rooms' && (
              <div className="animate-fade-in max-w-xl">
                <div className="bg-white rounded-2xl shadow-sm border border-slate-100 overflow-hidden">
                  <div className="px-6 py-5 border-b border-slate-100 bg-slate-50/50">
                    <h3 className="font-semibold text-slate-800 flex items-center gap-2">
                      <BedDouble size={18} className="text-indigo-500"/> Add New Room
                    </h3>
                  </div>
                  <div className="p-6">
                    <form onSubmit={handleAddRoom} className="space-y-5">
                      <div>
                        <label className="block text-sm font-medium text-slate-700 mb-1.5">Room Number</label>
                        <input type="text" required value={roomNumber} onChange={e => setRoomNumber(e.target.value)} className="w-full bg-slate-50 border border-slate-200 text-slate-900 rounded-lg px-4 py-2.5 focus:outline-none focus:ring-2 focus:ring-indigo-500 focus:border-transparent transition-all" placeholder="e.g. 101" />
                      </div>
                      <div>
                        <label className="block text-sm font-medium text-slate-700 mb-1.5">Room Type</label>
                        <select value={roomType} onChange={e => setRoomType(e.target.value)} className="w-full bg-slate-50 border border-slate-200 text-slate-900 rounded-lg px-4 py-2.5 focus:outline-none focus:ring-2 focus:ring-indigo-500 focus:border-transparent transition-all">
                          <option value="single">Single</option>
                          <option value="double">Double</option>
                          <option value="suite">Suite</option>
                          <option value="family">Family</option>
                        </select>
                      </div>
                      <div>
                        <label className="block text-sm font-medium text-slate-700 mb-1.5">Price per Night ($)</label>
                        <input type="number" required min="0" step="0.01" value={roomPrice} onChange={e => setRoomPrice(e.target.value)} className="w-full bg-slate-50 border border-slate-200 text-slate-900 rounded-lg px-4 py-2.5 focus:outline-none focus:ring-2 focus:ring-indigo-500 focus:border-transparent transition-all" placeholder="0.00" />
                      </div>
                      <button type="submit" className="w-full flex justify-center items-center gap-2 py-2.5 px-4 rounded-lg font-medium text-white bg-indigo-600 hover:bg-indigo-700 focus:ring-4 focus:ring-indigo-200 transition-all shadow-sm">
                        <Plus size={18} /> Create Room
                      </button>
                    </form>
                  </div>
                </div>
              </div>
            )}

            {/* EMPLOYEES TAB */}
            {activeTab === 'employees' && (
              <div className="animate-fade-in grid grid-cols-1 lg:grid-cols-3 gap-6">
                
                {/* Registration Form */}
                <div className="lg:col-span-1">
                  <div className="bg-white rounded-2xl shadow-sm border border-slate-100 overflow-hidden sticky top-0">
                    <div className="px-6 py-5 border-b border-slate-100 bg-slate-50/50">
                      <h3 className="font-semibold text-slate-800 flex items-center gap-2">
                        <Users size={18} className="text-indigo-500"/> Register Staff
                      </h3>
                    </div>
                    <div className="p-6">
                      <form onSubmit={handleAddEmployee} className="space-y-4">
                        <div className="grid grid-cols-2 gap-4">
                          <div className="col-span-2 sm:col-span-1">
                            <label className="block text-sm font-medium text-slate-700 mb-1.5">Role</label>
                            <select value={empRole} onChange={e => setEmpRole(e.target.value)} className="w-full bg-slate-50 border border-slate-200 text-slate-900 rounded-lg px-4 py-2.5 focus:outline-none focus:ring-2 focus:ring-indigo-500 transition-all appearance-none text-sm">
                              <option value="SUPER_ADMIN">Super Admin</option>
                              <option value="MANAGER">Manager</option>
                              <option value="WAITER">Waiter</option>
                              <option value="shef">Chef</option>
                              <option value="CASHIER">Cashier</option>
                            </select>
                          </div>
                          <div className="col-span-2 sm:col-span-1">
                            <label className="block text-sm font-medium text-slate-700 mb-1.5">Phone</label>
                            <input type="tel" required value={empPhone} onChange={e => setEmpPhone(e.target.value)} className="w-full bg-slate-50 border border-slate-200 text-slate-900 rounded-lg px-4 py-2.5 focus:outline-none focus:ring-2 focus:ring-indigo-500 transition-all text-sm" placeholder="e.g. 0911..." />
                          </div>
                        </div>
                        <div>
                          <label className="block text-sm font-medium text-slate-700 mb-1.5">Full Name</label>
                          <input type="text" required value={empName} onChange={e => setEmpName(e.target.value)} className="w-full bg-slate-50 border border-slate-200 text-slate-900 rounded-lg px-4 py-2.5 focus:outline-none focus:ring-2 focus:ring-indigo-500 transition-all text-sm" />
                        </div>
                        <div>
                          <label className="block text-sm font-medium text-slate-700 mb-1.5">Email Address</label>
                          <input type="email" required value={empEmail} onChange={e => setEmpEmail(e.target.value)} className="w-full bg-slate-50 border border-slate-200 text-slate-900 rounded-lg px-4 py-2.5 focus:outline-none focus:ring-2 focus:ring-indigo-500 transition-all text-sm" />
                        </div>
                        <div>
                          <label className="block text-sm font-medium text-slate-700 mb-1.5">Temporary Password</label>
                          <input type="password" required value={empPassword} onChange={e => setEmpPassword(e.target.value)} className="w-full bg-slate-50 border border-slate-200 text-slate-900 rounded-lg px-4 py-2.5 focus:outline-none focus:ring-2 focus:ring-indigo-500 transition-all text-sm" />
                        </div>
                        <button type="submit" className="w-full flex justify-center items-center gap-2 py-2.5 px-4 rounded-lg font-medium text-white bg-indigo-600 hover:bg-indigo-700 focus:ring-4 focus:ring-indigo-200 transition-all shadow-sm mt-2 text-sm">
                          <Plus size={18} /> Register Employee
                        </button>
                      </form>
                    </div>
                  </div>
                </div>
                
                {/* Employee List */}
                <div className="lg:col-span-2">
                  <div className="bg-white rounded-2xl shadow-sm border border-slate-100 overflow-hidden flex flex-col h-[calc(100vh-140px)] min-h-[400px]">
                    <div className="px-6 py-5 border-b border-slate-100 bg-slate-50/50 flex justify-between items-center">
                      <h3 className="font-semibold text-slate-800 flex items-center gap-2">
                        <Users size={18} className="text-indigo-500"/> Current Staff
                      </h3>
                      <span className="bg-slate-200 text-slate-700 text-xs font-bold px-2.5 py-1 rounded-full">{employeeList.length} staff</span>
                    </div>
                    
                    <div className="flex-1 overflow-y-auto p-0 custom-scrollbar">
                      {employeeList.length === 0 ? (
                        <div className="flex flex-col items-center justify-center h-full text-slate-400 py-12">
                          <Users size={48} className="mb-4 opacity-20" />
                          <p>No staff members found.</p>
                        </div>
                      ) : (
                        <ul className="divide-y divide-slate-100">
                          {employeeList.map(emp => (
                            <li key={emp.id} className="p-4 hover:bg-slate-50 transition-colors flex justify-between items-center group">
                              <div className="flex items-center gap-4">
                                <div className="w-10 h-10 rounded-full bg-indigo-50 flex items-center justify-center text-indigo-600 font-bold shrink-0">
                                  {emp.name.charAt(0).toUpperCase()}
                                </div>
                                <div>
                                  <p className="font-semibold text-slate-800">{emp.name}</p>
                                  <div className="flex items-center gap-2 mt-0.5">
                                    <span className={`inline-flex items-center px-2 py-0.5 rounded text-xs font-bold ${
                                      emp.role === 'SUPER_ADMIN' ? 'bg-purple-100 text-purple-700' :
                                      emp.role === 'MANAGER' ? 'bg-blue-100 text-blue-700' :
                                      'bg-slate-100 text-slate-600'
                                    }`}>
                                      {emp.role.replace('_', ' ')}
                                    </span>
                                    <span className="text-sm text-slate-500">{emp.email}</span>
                                  </div>
                                </div>
                              </div>
                              <button 
                                onClick={() => handleDeleteEmployee(emp.id)} 
                                className="w-8 h-8 rounded-full flex items-center justify-center text-slate-400 hover:bg-rose-100 hover:text-rose-600 opacity-0 group-hover:opacity-100 transition-all"
                                title="Remove Staff"
                              >
                                <Trash2 size={16} />
                              </button>
                            </li>
                          ))}
                        </ul>
                      )}
                    </div>
                  </div>
                </div>
              </div>
            )}

            {/* PERMISSIONS TAB */}
            {activeTab === 'permissions' && (
              <div className="animate-fade-in">
                <div className="bg-white rounded-2xl shadow-sm border border-slate-100 overflow-hidden">
                  <div className="px-6 py-5 border-b border-slate-100 bg-slate-50/50 flex justify-between items-center">
                    <h3 className="font-semibold text-slate-800 flex items-center gap-2">
                      <ShieldCheck size={18} className="text-indigo-500"/> Roles & Permissions
                    </h3>
                  </div>
                  <div className="p-6 overflow-x-auto">
                    <table className="w-full text-left border-collapse min-w-max">
                      <thead>
                        <tr>
                          <th className="py-3 px-4 bg-slate-50 border-b border-slate-200 text-slate-500 font-medium text-sm">Role</th>
                          {allPermissions.map(perm => (
                            <th key={perm} className="py-3 px-4 bg-slate-50 border-b border-slate-200 text-slate-500 font-medium text-sm text-center">
                              {perm.replace('MANAGE_', '').replace('_', ' ')}
                            </th>
                          ))}
                        </tr>
                      </thead>
                      <tbody className="divide-y divide-slate-100">
                        {availableRoles.map(role => (
                          <tr key={role} className="hover:bg-slate-50/50 transition-colors">
                            <td className="py-4 px-4 font-medium text-slate-800">{role}</td>
                            {allPermissions.map(perm => {
                              const isGranted = permissionsList.some(p => p.role === role && p.permission === perm);
                              return (
                                <td key={perm} className="py-4 px-4 text-center">
                                  <label className="relative inline-flex items-center cursor-pointer">
                                    <input 
                                      type="checkbox" 
                                      className="sr-only peer" 
                                      checked={isGranted}
                                      onChange={(e) => handlePermissionChange(role, perm, e.target.checked)}
                                    />
                                    <div className="w-11 h-6 bg-slate-200 peer-focus:outline-none peer-focus:ring-4 peer-focus:ring-indigo-300 rounded-full peer peer-checked:after:translate-x-full peer-checked:after:border-white after:content-[''] after:absolute after:top-[2px] after:left-[2px] after:bg-white after:border-gray-300 after:border after:rounded-full after:h-5 after:w-5 after:transition-all peer-checked:bg-indigo-600"></div>
                                  </label>
                                </td>
                              );
                            })}
                          </tr>
                        ))}
                      </tbody>
                    </table>
                  </div>
                </div>
              </div>
            )}

            {/* MENU TAB */}
            {activeTab === 'menu' && (
              <div className="animate-fade-in grid grid-cols-1 lg:grid-cols-3 gap-6">
                
                {/* Form Card */}
                <div className="lg:col-span-1">
                  <div className="bg-white rounded-2xl shadow-sm border border-slate-100 overflow-hidden sticky top-0">
                    <div className="px-6 py-5 border-b border-slate-100 bg-slate-50/50">
                      <h3 className="font-semibold text-slate-800 flex items-center gap-2">
                        <Plus size={18} className="text-indigo-500"/> Add Menu Item
                      </h3>
                    </div>
                    <div className="p-6">
                      <form onSubmit={handleAddMenuItem} className="space-y-4">
                        <div>
                          <label className="block text-sm font-medium text-slate-700 mb-1.5">Item Name</label>
                          <input type="text" required value={menuName} onChange={e => setMenuName(e.target.value)} className="w-full bg-slate-50 border border-slate-200 text-slate-900 rounded-lg px-4 py-2.5 focus:outline-none focus:ring-2 focus:ring-indigo-500 transition-all" />
                        </div>
                        <div>
                          <label className="block text-sm font-medium text-slate-700 mb-1.5">Category</label>
                          <select value={menuCategory} onChange={e => setMenuCategory(e.target.value)} className="w-full bg-slate-50 border border-slate-200 text-slate-900 rounded-lg px-4 py-2.5 focus:outline-none focus:ring-2 focus:ring-indigo-500 transition-all">
                            <option value="Food">Food</option>
                            <option value="Beverage">Beverage</option>
                            <option value="Dessert">Dessert</option>
                          </select>
                        </div>
                        <div>
                          <label className="block text-sm font-medium text-slate-700 mb-1.5">Price ($)</label>
                          <input type="number" required min="0" step="0.01" value={menuPrice} onChange={e => setMenuPrice(e.target.value)} className="w-full bg-slate-50 border border-slate-200 text-slate-900 rounded-lg px-4 py-2.5 focus:outline-none focus:ring-2 focus:ring-indigo-500 transition-all" />
                        </div>
                        <button type="submit" className="w-full py-2.5 px-4 rounded-lg font-medium text-white bg-indigo-600 hover:bg-indigo-700 focus:ring-4 focus:ring-indigo-200 transition-all shadow-sm mt-2">
                          Save Item
                        </button>
                      </form>
                    </div>
                  </div>
                </div>
                
                {/* List Card */}
                <div className="lg:col-span-2">
                  <div className="bg-white rounded-2xl shadow-sm border border-slate-100 overflow-hidden flex flex-col h-[calc(100vh-140px)] min-h-[400px]">
                    <div className="px-6 py-5 border-b border-slate-100 bg-slate-50/50 flex justify-between items-center">
                      <h3 className="font-semibold text-slate-800 flex items-center gap-2">
                        <UtensilsCrossed size={18} className="text-indigo-500"/> Current Menu
                      </h3>
                      <span className="bg-slate-200 text-slate-700 text-xs font-bold px-2.5 py-1 rounded-full">{menuList.length} items</span>
                    </div>
                    
                    <div className="flex-1 overflow-y-auto p-0">
                      {menuList.length === 0 ? (
                        <div className="flex flex-col items-center justify-center h-full text-slate-400 py-12">
                          <UtensilsCrossed size={48} className="mb-4 opacity-20" />
                          <p>No menu items available.</p>
                        </div>
                      ) : (
                        <ul className="divide-y divide-slate-100">
                          {menuList.map(item => (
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
                              <button 
                                onClick={() => handleDeleteMenuItem(item.id)} 
                                className="w-8 h-8 rounded-full flex items-center justify-center text-slate-400 hover:bg-rose-100 hover:text-rose-600 opacity-0 group-hover:opacity-100 transition-all"
                                title="Delete Item"
                              >
                                <Trash2 size={16} />
                              </button>
                            </li>
                          ))}
                        </ul>
                      )}
                    </div>
                  </div>
                </div>
              </div>
            )}

            {/* SALES TAB */}
            {activeTab === 'sales' && (
              <div className="animate-fade-in">
                <div className="bg-white rounded-2xl shadow-sm border border-slate-100 overflow-hidden flex flex-col h-[calc(100vh-140px)] min-h-[400px]">
                  <div className="px-6 py-5 border-b border-slate-100 bg-slate-50/50 flex justify-between items-center flex-wrap gap-4">
                    <h3 className="font-semibold text-slate-800 flex items-center gap-2">
                      <LineChart size={18} className="text-indigo-500"/> Sales History
                    </h3>
                    <div className="bg-emerald-50 text-emerald-700 px-4 py-1.5 rounded-full font-bold border border-emerald-100 shadow-sm flex items-center gap-2">
                      <DollarSign size={16} /> Total: ${totalRevenue.toFixed(2)}
                    </div>
                  </div>
                  
                  <div className="flex-1 overflow-x-auto overflow-y-auto">
                    <table className="min-w-full divide-y divide-slate-200">
                      <thead className="bg-slate-50 sticky top-0 z-10 shadow-sm">
                        <tr>
                          <th className="px-6 py-4 text-left text-xs font-bold text-slate-500 uppercase tracking-wider">Date & Time</th>
                          <th className="px-6 py-4 text-left text-xs font-bold text-slate-500 uppercase tracking-wider">Staff / Register</th>
                          <th className="px-6 py-4 text-left text-xs font-bold text-slate-500 uppercase tracking-wider">Order Items</th>
                          <th className="px-6 py-4 text-right text-xs font-bold text-slate-500 uppercase tracking-wider">Amount</th>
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
                        ) : salesList.map(sale => (
                          <tr key={sale.id} className="hover:bg-slate-50 transition-colors group">
                            <td className="px-6 py-4 whitespace-nowrap text-sm font-medium text-slate-700">
                              {new Date(sale.createdAt).toLocaleDateString()} <span className="text-slate-400 font-normal">{new Date(sale.createdAt).toLocaleTimeString()}</span>
                            </td>
                            <td className="px-6 py-4 whitespace-nowrap">
                              <span className="inline-flex items-center px-2.5 py-1 rounded-full text-xs font-medium bg-indigo-50 text-indigo-700 border border-indigo-100">
                                {sale.employee?.name || 'Unknown'}
                              </span>
                            </td>
                            <td className="px-6 py-4 text-sm text-slate-600 max-w-xs truncate" title={sale.items.map(i => `${i.quantity}x ${i.menuItem?.name}`).join(', ')}>
                              {sale.items.map(i => `${i.quantity}x ${i.menuItem?.name}`).join(', ')}
                            </td>
                            <td className="px-6 py-4 whitespace-nowrap text-sm font-bold text-slate-900 text-right">
                              ${sale.totalAmount.toFixed(2)}
                            </td>
                          </tr>
                        ))}
                      </tbody>
                    </table>
                  </div>
                </div>
              </div>
            )}
            
          </div>
        </div>
      </main>
    </div>
  );
};

export default AdminDashboard;
