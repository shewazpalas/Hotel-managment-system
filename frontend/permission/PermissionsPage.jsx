import React, { useState, useEffect, useCallback } from 'react';
import { ShieldCheck } from 'lucide-react';
import permissionConfig from './permissionConfig.js';
import permissionApi from './permissionApi.js';

const PermissionsPage = ({ token, onNotify }) => {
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
      const data = await permissionApi.getPermissions(token);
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
      await permissionApi.updatePermission({ role, permission, isGranted }, token);
      loadPermissions();
      permissionApi.syncCurrentUser(token).catch(() => {});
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
                {permissionConfig.ALL_PERMISSIONS.map((perm) => (
                  <th
                    key={perm}
                    className="py-3 px-4 bg-slate-50 border-b border-slate-200 text-slate-500 font-medium text-sm text-center"
                  >
                    {permissionConfig.formatPermissionLabel(perm)}
                  </th>
                ))}
              </tr>
            </thead>
            <tbody className="divide-y divide-slate-100">
              {permissionConfig.EDITABLE_ROLES.map((role) => (
                <tr key={role} className="hover:bg-slate-50/50 transition-colors">
                  <td className="py-4 px-4 font-medium text-slate-800">{role}</td>
                  {permissionConfig.ALL_PERMISSIONS.map((perm) => {
                    const isGranted = permissionsList.some(
                      (p) => p.role === role && p.permission === perm
                    );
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

export default PermissionsPage;

