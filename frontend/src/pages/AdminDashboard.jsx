import React, { useState, useCallback } from 'react';
import {
  LayoutDashboard,
  BedDouble,
  Users,
  UtensilsCrossed,
  LineChart,
  LogOut,
  Bell,
  Search,
  Menu,
  Hotel,
  CheckCircle,
  AlertCircle,
  ShieldCheck,
  UserPlus,
  StickyNote,
  CalendarClock,
  ChefHat,
  Mail,
} from 'lucide-react';
import UserPages from '../../Pages/UserPages';
import BookingPages from '../../Pages/BookingPages';
import MenuReqestPages from '../../Pages/MenuReqestPages';
import AdminRoomsPage from '../../Pages/RoomPages';
import AdminCustomersPage from '../../Pages/CustomterPages';
import SalesPages from '../../Pages/SalesPages';
import AdminInvoicesPage from '../../Pages/InvoicePages';
import ContactPages from '../../Pages/ContactPages';

const NAV_ITEMS = [
  { id: 'overview', label: 'Overview', icon: LayoutDashboard },
  { id: 'bookings', label: 'Bookings', icon: CalendarClock },
  { id: 'menu-requests', label: 'Menu Requests', icon: ChefHat },
  { id: 'rooms', label: 'Rooms Management', icon: BedDouble },
  { id: 'employees', label: 'Staff & Roles', icon: Users },
  { id: 'customers', label: 'Customers', icon: UserPlus },
  { id: 'permissions', label: 'Roles & Permissions', icon: ShieldCheck },
  { id: 'menu', label: 'Menu & Items', icon: UtensilsCrossed },
  { id: 'sales', label: 'Sales History', icon: LineChart },
  { id: 'invoices', label: 'Invoices', icon: StickyNote },
  { id: 'messages', label: 'Messages', icon: Mail },
];

const AdminDashboard = ({ token, onLogout }) => {
  const [activeTab, setActiveTab] = useState('overview');
  const [isSidebarOpen, setIsSidebarOpen] = useState(true);
  const [message, setMessage] = useState(null);

  const showMessage = useCallback((msg, isError = false) => {
    setMessage({ text: msg, isError });
    setTimeout(() => setMessage(null), 4000);
  }, []);

  return (
    <div className="flex h-screen bg-slate-50 font-sans text-slate-900 overflow-hidden">
      {/* SIDEBAR */}
      <aside
        className={`bg-slate-900 text-white transition-all duration-300 flex flex-col ${
          isSidebarOpen ? 'w-64' : 'w-20'
        }`}
      >
        <div className="h-16 flex items-center justify-between px-4 border-b border-slate-800">
          {isSidebarOpen && (
            <span className="text-xl font-bold tracking-tight flex items-center gap-2">
              <Hotel className="text-indigo-400" /> AdminPro
            </span>
          )}
          <button
            onClick={() => setIsSidebarOpen(!isSidebarOpen)}
            className="p-1.5 rounded-lg hover:bg-slate-800 transition text-slate-400 hover:text-white"
          >
            <Menu size={20} />
          </button>
        </div>

        <nav className="flex-1 py-6 px-3 space-y-2 overflow-y-auto">
          {NAV_ITEMS.map((item) => {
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

        <div className="px-4 py-2 border-t border-slate-800">
          <p className="text-xs font-bold text-slate-500 uppercase tracking-wider mb-2">Modules</p>
          <a
            href="/admin/housekeeping"
            className="w-full flex items-center gap-3 px-3 py-2.5 rounded-lg text-slate-400 hover:bg-slate-800 hover:text-slate-100 transition-all"
          >
            <span className="font-medium text-sm">Housekeeping</span>
          </a>
          <a
            href="/admin/inventory"
            className="w-full flex items-center gap-3 px-3 py-2.5 rounded-lg text-slate-400 hover:bg-slate-800 hover:text-slate-100 transition-all"
          >
            <span className="font-medium text-sm">Inventory</span>
          </a>
        </div>

        <div className="p-4 border-t border-slate-800">
          <button
            onClick={onLogout}
            className={`w-full flex items-center gap-3 px-3 py-2.5 rounded-lg text-rose-400 hover:bg-rose-500/10 hover:text-rose-300 transition-all ${
              !isSidebarOpen && 'justify-center'
            }`}
            title="Logout"
          >
            <LogOut size={20} />
            {isSidebarOpen && <span className="font-medium text-sm">Logout</span>}
          </button>
        </div>
      </aside>

      {/* MAIN CONTENT */}
      <main className="flex-1 flex flex-col min-w-0 overflow-hidden">
        <header className="h-16 bg-white border-b border-slate-200 px-6 flex items-center justify-between shrink-0 z-10 shadow-sm">
          <div className="flex items-center gap-4 text-slate-500">
            <h2 className="text-lg font-semibold text-slate-800 capitalize">{activeTab.replace('-', ' ')}</h2>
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

        <div className="flex-1 overflow-auto p-6 lg:p-8 bg-slate-50/50">
          {message && (
            <div
              className={`mb-6 p-4 rounded-xl shadow-sm flex items-start gap-3 animate-fade-in-down border ${
                message.isError
                  ? 'bg-rose-50 text-rose-800 border-rose-200'
                  : 'bg-emerald-50 text-emerald-800 border-emerald-200'
              }`}
            >
              {message.isError ? (
                <AlertCircle className="shrink-0" size={20} />
              ) : (
                <CheckCircle className="shrink-0" size={20} />
              )}
              <span className="font-medium text-sm mt-0.5">{message.text}</span>
            </div>
          )}

          <div className="max-w-7xl mx-auto space-y-6">
            {activeTab === 'overview' && <UserPages.AdminOverviewPage token={token} />}
            {activeTab === 'bookings' && <BookingPages.AdminBookingsPage token={token} onNotify={showMessage} />}
            {activeTab === 'menu-requests' && <MenuReqestPages.AdminMenuRequestsPage token={token} onNotify={showMessage} />}
            {activeTab === 'rooms' && <AdminRoomsPage token={token} onNotify={showMessage} />}
            {activeTab === 'employees' && <UserPages.AdminEmployeesPage token={token} onNotify={showMessage} />}
            {activeTab === 'customers' && <AdminCustomersPage token={token} onNotify={showMessage} />}
            {activeTab === 'permissions' && <UserPages.AdminPermissionsPage token={token} onNotify={showMessage} />}
            {activeTab === 'menu' && <MenuReqestPages.AdminMenuPage token={token} onNotify={showMessage} />}
            {activeTab === 'sales' && <SalesPages.AdminSalesPage token={token} />}
            {activeTab === 'invoices' && <AdminInvoicesPage token={token} onNotify={showMessage} />}
            {activeTab === 'messages' && <ContactPages.AdminContactMessagesPage token={token} onNotify={showMessage} />}
          </div>
        </div>
      </main>
    </div>
  );
};

export default AdminDashboard;
