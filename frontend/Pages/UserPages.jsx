import React, { useState, useEffect, useCallback } from 'react';
import {
  DollarSign,
  BedDouble,
  CalendarClock,
  Users,
  Hotel,
  Plus,
  Pencil,
  Trash2,
  X,
  ShieldCheck,
} from 'lucide-react';
import UserApi from '../Api/UserApi';

const AVAILABLE_ROLES = ['MANAGER', 'WAITER', 'CHEF', 'CASHIER'];
const ALL_PERMISSIONS = [
  'MANAGE_EMPLOYEES',
  'MANAGE_MENU',
  'MANAGE_ROOMS',
  'VIEW_SALES',
  'MANAGE_PERMISSIONS',
];

const AdminOverviewPage = ({ token }) => {
  const [dashboardStats, setDashboardStats] = useState({
    totalUsers: 0,
    totalRooms: 0,
    availableRooms: 0,
    activeBookings: 0,
    totalRevenue: 0,
  });

  useEffect(() => {
    UserApi.getAdminStats(token).then(setDashboardStats).catch(console.error);
  }, [token]);

  return (
    <div className="space-y-6 animate-fade-in">
      <div className="grid grid-cols-1 md:grid-cols-2 lg:grid-cols-4 gap-6">
        <div className="bg-white rounded-2xl p-6 shadow-sm border border-slate-100 flex items-center gap-5 transition-transform hover:-translate-y-1">
          <div className="w-14 h-14 rounded-full bg-emerald-100 text-emerald-600 flex items-center justify-center shrink-0">
            <DollarSign size={28} />
          </div>
          <div>
            <p className="text-sm font-medium text-slate-500">Total Revenue</p>
            <h3 className="text-2xl font-bold text-slate-800">${dashboardStats.totalRevenue.toFixed(2)}</h3>
          </div>
        </div>

        <div className="bg-white rounded-2xl p-6 shadow-sm border border-slate-100 flex items-center gap-5 transition-transform hover:-translate-y-1">
          <div className="w-14 h-14 rounded-full bg-blue-100 text-blue-600 flex items-center justify-center shrink-0">
            <BedDouble size={28} />
          </div>
          <div>
            <p className="text-sm font-medium text-slate-500">Available Rooms</p>
            <h3 className="text-2xl font-bold text-slate-800">
              {dashboardStats.availableRooms} / {dashboardStats.totalRooms}
            </h3>
          </div>
        </div>

        <div className="bg-white rounded-2xl p-6 shadow-sm border border-slate-100 flex items-center gap-5 transition-transform hover:-translate-y-1">
          <div className="w-14 h-14 rounded-full bg-indigo-100 text-indigo-600 flex items-center justify-center shrink-0">
            <CalendarClock size={28} />
          </div>
          <div>
            <p className="text-sm font-medium text-slate-500">Active Bookings</p>
            <h3 className="text-2xl font-bold text-slate-800">{dashboardStats.activeBookings}</h3>
          </div>
        </div>

        <div className="bg-white rounded-2xl p-6 shadow-sm border border-slate-100 flex items-center gap-5 transition-transform hover:-translate-y-1">
          <div className="w-14 h-14 rounded-full bg-amber-100 text-amber-600 flex items-center justify-center shrink-0">
            <Users size={28} />
          </div>
          <div>
            <p className="text-sm font-medium text-slate-500">Total Users</p>
            <h3 className="text-2xl font-bold text-slate-800">{dashboardStats.totalUsers}</h3>
          </div>
        </div>
      </div>

      <div className="bg-white rounded-2xl shadow-sm border border-slate-100 p-8 text-center text-slate-500 mt-6">
        <Hotel className="mx-auto text-slate-300 mb-4" size={48} />
        <h3 className="text-lg font-semibold text-slate-700 mb-2">Welcome to AdminPro</h3>
        <p className="max-w-md mx-auto">
          Select a module from the sidebar to manage rooms, staff, menu, or view detailed sales reports.
        </p>
      </div>
    </div>
  );
};

const AdminEmployeesPage = ({ token, onNotify }) => {
  const [empName, setEmpName] = useState('');
  const [empEmail, setEmpEmail] = useState('');
  const [empPhone, setEmpPhone] = useState('');
  const [empPassword, setEmpPassword] = useState('');
  const [empRole, setEmpRole] = useState('WAITER');
  const [employeeList, setEmployeeList] = useState([]);
  const [editingEmployee, setEditingEmployee] = useState(null);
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

  const loadEmployees = useCallback(async () => {
    try {
      const data = await UserApi.getEmployees(token);
      setEmployeeList(data);
    } catch (err) {
      console.error(err);
    }
  }, [token]);

  useEffect(() => {
    loadEmployees();
  }, [loadEmployees]);

  const cancelEmployeeEdit = () => {
    setEditingEmployee(null);
    setEmpName('');
    setEmpEmail('');
    setEmpPhone('');
    setEmpRole('WAITER');
    setEmpPassword('');
  };

  const handleEditEmployee = (emp) => {
    setEditingEmployee(emp);
    setEmpName(emp.name);
    setEmpEmail(emp.email);
    setEmpPhone(emp.phone);
    setEmpRole(emp.role);
  };

  const handleAddEmployee = async (e) => {
    e.preventDefault();
    try {
      await UserApi.createEmployee(
        { name: empName, email: empEmail, phone: empPhone, password: empPassword, role: empRole },
        token
      );
      notify('Staff registered successfully!');
      cancelEmployeeEdit();
      loadEmployees();
    } catch (err) {
      notify(err.message || 'Failed to add staff', true);
    }
  };

  const handleUpdateEmployee = async (e) => {
    e.preventDefault();
    try {
      await UserApi.updateEmployee(
        editingEmployee.id,
        { name: empName, email: empEmail, phone: empPhone, role: empRole },
        token
      );
      notify('Employee updated successfully!');
      cancelEmployeeEdit();
      loadEmployees();
    } catch (err) {
      notify(err.message || 'Failed to update employee', true);
    }
  };

  const handleDeleteEmployee = async (id) => {
    if (!window.confirm('Remove this employee?')) return;
    try {
      await UserApi.deleteEmployee(id, token);
      loadEmployees();
    } catch (err) {
      notify(err.message || 'Failed to delete employee', true);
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
                <Users size={18} className="text-indigo-500" /> {editingEmployee ? 'Edit Staff' : 'Register Staff'}
              </h3>
              {editingEmployee && (
                <button onClick={cancelEmployeeEdit} className="text-slate-400 hover:text-slate-600">
                  <X size={18} />
                </button>
              )}
            </div>
            <div className="p-6">
              <form onSubmit={editingEmployee ? handleUpdateEmployee : handleAddEmployee} className="space-y-4">
                <div className="grid grid-cols-2 gap-4">
                  <div className="col-span-2 sm:col-span-1">
                    <label className="block text-sm font-medium text-slate-700 mb-1.5">Role</label>
                    <select
                      value={empRole}
                      onChange={(e) => setEmpRole(e.target.value)}
                      className="w-full bg-slate-50 border border-slate-200 text-slate-900 rounded-lg px-4 py-2.5 focus:outline-none focus:ring-2 focus:ring-indigo-500 transition-all appearance-none text-sm"
                    >
                      <option value="SUPER_ADMIN">Super Admin</option>
                      <option value="USER">Customer (Web User)</option>
                      <option value="MANAGER">Manager</option>
                      <option value="WAITER">Waiter</option>
                      <option value="CHEF">Chef</option>
                      <option value="CASHIER">Cashier</option>
                    </select>
                  </div>
                  <div className="col-span-2 sm:col-span-1">
                    <label className="block text-sm font-medium text-slate-700 mb-1.5">Phone</label>
                    <input
                      type="tel"
                      required
                      value={empPhone}
                      onChange={(e) => setEmpPhone(e.target.value)}
                      className="w-full bg-slate-50 border border-slate-200 text-slate-900 rounded-lg px-4 py-2.5 focus:outline-none focus:ring-2 focus:ring-indigo-500 transition-all text-sm"
                      placeholder="e.g. 0911..."
                    />
                  </div>
                </div>
                <div>
                  <label className="block text-sm font-medium text-slate-700 mb-1.5">Full Name</label>
                  <input
                    type="text"
                    required
                    value={empName}
                    onChange={(e) => setEmpName(e.target.value)}
                    className="w-full bg-slate-50 border border-slate-200 text-slate-900 rounded-lg px-4 py-2.5 focus:outline-none focus:ring-2 focus:ring-indigo-500 transition-all text-sm"
                  />
                </div>
                <div>
                  <label className="block text-sm font-medium text-slate-700 mb-1.5">Email Address</label>
                  <input
                    type="email"
                    required
                    value={empEmail}
                    onChange={(e) => setEmpEmail(e.target.value)}
                    className="w-full bg-slate-50 border border-slate-200 text-slate-900 rounded-lg px-4 py-2.5 focus:outline-none focus:ring-2 focus:ring-indigo-500 transition-all text-sm"
                  />
                </div>
                {!editingEmployee && (
                  <div>
                    <label className="block text-sm font-medium text-slate-700 mb-1.5">Temporary Password</label>
                    <input
                      type="password"
                      required
                      value={empPassword}
                      onChange={(e) => setEmpPassword(e.target.value)}
                      className="w-full bg-slate-50 border border-slate-200 text-slate-900 rounded-lg px-4 py-2.5 focus:outline-none focus:ring-2 focus:ring-indigo-500 transition-all text-sm"
                    />
                  </div>
                )}
                <button
                  type="submit"
                  className={`w-full flex justify-center items-center gap-2 py-2.5 px-4 rounded-lg font-medium text-white transition-all shadow-sm mt-2 text-sm ${
                    editingEmployee
                      ? 'bg-amber-500 hover:bg-amber-600 focus:ring-4 focus:ring-amber-200'
                      : 'bg-indigo-600 hover:bg-indigo-700 focus:ring-4 focus:ring-indigo-200'
                  }`}
                >
                  {editingEmployee ? (
                    <>
                      <Pencil size={18} /> Update Employee
                    </>
                  ) : (
                    <>
                      <Plus size={18} /> Register Employee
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
                <Users size={18} className="text-indigo-500" /> Current Staff
              </h3>
              <span className="bg-slate-200 text-slate-700 text-xs font-bold px-2.5 py-1 rounded-full">
                {employeeList.length} staff
              </span>
            </div>

            <div className="flex-1 overflow-y-auto p-0 custom-scrollbar">
              {employeeList.length === 0 ? (
                <div className="flex flex-col items-center justify-center h-full text-slate-400 py-12">
                  <Users size={48} className="mb-4 opacity-20" />
                  <p>No staff members found.</p>
                </div>
              ) : (
                <ul className="divide-y divide-slate-100">
                  {employeeList.map((emp) => (
                    <li
                      key={emp.id}
                      className="p-4 hover:bg-slate-50 transition-colors flex justify-between items-center group"
                    >
                      <div className="flex items-center gap-4">
                        <div className="w-10 h-10 rounded-full bg-indigo-50 flex items-center justify-center text-indigo-600 font-bold shrink-0">
                          {emp.name.charAt(0).toUpperCase()}
                        </div>
                        <div>
                          <p className="font-semibold text-slate-800">{emp.name}</p>
                          <div className="flex items-center gap-2 mt-0.5">
                            <span
                              className={`inline-flex items-center px-2 py-0.5 rounded text-xs font-bold ${
                                emp.role === 'SUPER_ADMIN'
                                  ? 'bg-purple-100 text-purple-700'
                                  : emp.role === 'MANAGER'
                                  ? 'bg-blue-100 text-blue-700'
                                  : 'bg-slate-100 text-slate-600'
                              }`}
                            >
                              {emp.role.replace('_', ' ')}
                            </span>
                            <span className="text-sm text-slate-500">{emp.email}</span>
                          </div>
                        </div>
                      </div>
                      <div className="flex items-center gap-2 opacity-0 group-hover:opacity-100 transition-all">
                        <button
                          onClick={() => handleEditEmployee(emp)}
                          className="w-8 h-8 rounded-full flex items-center justify-center text-slate-400 hover:bg-amber-100 hover:text-amber-600 transition-all"
                          title="Edit Staff"
                        >
                          <Pencil size={16} />
                        </button>
                        <button
                          onClick={() => handleDeleteEmployee(emp.id)}
                          className="w-8 h-8 rounded-full flex items-center justify-center text-slate-400 hover:bg-rose-100 hover:text-rose-600 transition-all"
                          title="Remove Staff"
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

const AdminPermissionsPage = ({ token, onNotify }) => {
  const [permissionsList, setPermissionsList] = useState([]);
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

  const loadPermissions = useCallback(async () => {
    try {
      const data = await UserApi.getPermissions(token);
      setPermissionsList(data);
    } catch (err) {
      console.error(err);
    }
  }, [token]);

  useEffect(() => {
    loadPermissions();
  }, [loadPermissions]);

  const handlePermissionChange = async (role, permission, isGranted) => {
    try {
      await UserApi.updatePermission({ role, permission, isGranted }, token);
      loadPermissions();
      notify('Permission updated');
    } catch (err) {
      notify(err.message || 'Failed to update permission', true);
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
      <div className="bg-white rounded-2xl shadow-sm border border-slate-100 overflow-hidden">
        <div className="px-6 py-5 border-b border-slate-100 bg-slate-50/50 flex justify-between items-center">
          <h3 className="font-semibold text-slate-800 flex items-center gap-2">
            <ShieldCheck size={18} className="text-indigo-500" /> Roles & Permissions
          </h3>
        </div>
        <div className="p-6 overflow-x-auto">
          <table className="w-full text-left border-collapse min-w-max">
            <thead>
              <tr>
                <th className="py-3 px-4 bg-slate-50 border-b border-slate-200 text-slate-500 font-medium text-sm">
                  Role
                </th>
                {ALL_PERMISSIONS.map((perm) => (
                  <th
                    key={perm}
                    className="py-3 px-4 bg-slate-50 border-b border-slate-200 text-slate-500 font-medium text-sm text-center"
                  >
                    {perm.replace('MANAGE_', '').replace('_', ' ')}
                  </th>
                ))}
              </tr>
            </thead>
            <tbody className="divide-y divide-slate-100">
              {AVAILABLE_ROLES.map((role) => (
                <tr key={role} className="hover:bg-slate-50/50 transition-colors">
                  <td className="py-4 px-4 font-medium text-slate-800">{role}</td>
                  {ALL_PERMISSIONS.map((perm) => {
                    const isGranted = permissionsList.some((p) => p.role === role && p.permission === perm);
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
  );
};

AdminEmployeesPage.AdminOverviewPage = AdminOverviewPage;
AdminEmployeesPage.AdminEmployeesPage = AdminEmployeesPage;
AdminEmployeesPage.AdminPermissionsPage = AdminPermissionsPage;

export default AdminEmployeesPage;

