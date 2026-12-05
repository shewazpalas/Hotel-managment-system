import React, { useState, useEffect, useCallback } from 'react';
import HouseKeepingApi from '../Api/HouseKeepingApi';
import RoomApi from '../Api/RoomApi';
import UserApi from '../Api/UserApi';

const HousekeepingPage = ({ token }) => {
  const [tasks, setTasks] = useState([]);
  const [rooms, setRooms] = useState([]);
  const [employees, setEmployees] = useState([]);
  const [roomId, setRoomId] = useState('');
  const [employeeId, setEmployeeId] = useState('');
  const [status] = useState('NEEDS_CLEANING');
  const [notes, setNotes] = useState('');
  const [message, setMessage] = useState('');

  const loadTasks = useCallback(async () => {
    try {
      const data = await HouseKeepingApi.getHousekeepingTasks(token);
      setTasks(data);
    } catch (err) {
      console.error(err);
    }
  }, [token]);

  useEffect(() => {
    loadTasks();
    RoomApi.getRooms(token).then(setRooms).catch(console.error);
    UserApi.getEmployees(token).then(setEmployees).catch(console.error);
  }, [token, loadTasks]);

  const handleAddTask = async (e) => {
    e.preventDefault();
    try {
      await HouseKeepingApi.createHousekeepingTask(
        { roomId, employeeId: employeeId ? parseInt(employeeId) : null, status, notes },
        token
      );
      setMessage('Task created successfully');
      setRoomId('');
      setEmployeeId('');
      setNotes('');
      loadTasks();
    } catch (err) {
      setMessage(err.message || 'Failed to create task');
    }
  };

  const handleUpdateStatus = async (id, newStatus) => {
    try {
      await HouseKeepingApi.updateHousekeepingTask(id, { status: newStatus }, token);
      loadTasks();
    } catch (err) {
      console.error(err);
    }
  };

  return (
    <div className="p-8 max-w-7xl mx-auto">
      <h2 className="text-2xl font-bold mb-6">Housekeeping Management</h2>
      {message && <div className="mb-4 p-3 bg-blue-100 text-blue-700 rounded">{message}</div>}

      <div className="grid grid-cols-1 md:grid-cols-3 gap-8">
        <div className="bg-white p-6 rounded-xl shadow border">
          <h3 className="text-lg font-bold mb-4">Assign Task</h3>
          <form onSubmit={handleAddTask} className="space-y-4">
            <div>
              <label className="block text-sm font-medium text-gray-700">Room</label>
              <select
                required
                className="mt-1 block w-full border border-gray-300 rounded p-2"
                value={roomId}
                onChange={(e) => setRoomId(e.target.value)}
              >
                <option value="">Select Room</option>
                {rooms.map((r) => (
                  <option key={r.id} value={r.id}>
                    {r.roomNumber} ({r.type})
                  </option>
                ))}
              </select>
            </div>
            <div>
              <label className="block text-sm font-medium text-gray-700">Assign To (Optional)</label>
              <select
                className="mt-1 block w-full border border-gray-300 rounded p-2"
                value={employeeId}
                onChange={(e) => setEmployeeId(e.target.value)}
              >
                <option value="">Unassigned</option>
                {employees.map((emp) => (
                  <option key={emp.id} value={emp.id}>
                    {emp.name}
                  </option>
                ))}
              </select>
            </div>
            <div>
              <label className="block text-sm font-medium text-gray-700">Notes</label>
              <textarea
                className="mt-1 block w-full border border-gray-300 rounded p-2"
                value={notes}
                onChange={(e) => setNotes(e.target.value)}
              ></textarea>
            </div>
            <button type="submit" className="w-full bg-indigo-600 text-white rounded py-2 hover:bg-indigo-700">
              Create Task
            </button>
          </form>
        </div>

        <div className="md:col-span-2 bg-white p-6 rounded-xl shadow border">
          <h3 className="text-lg font-bold mb-4">Current Tasks</h3>
          <div className="overflow-x-auto">
            <table className="min-w-full divide-y divide-gray-200">
              <thead className="bg-gray-50">
                <tr>
                  <th className="px-4 py-3 text-left text-xs font-medium text-gray-500 uppercase">Room</th>
                  <th className="px-4 py-3 text-left text-xs font-medium text-gray-500 uppercase">Assigned To</th>
                  <th className="px-4 py-3 text-left text-xs font-medium text-gray-500 uppercase">Status</th>
                  <th className="px-4 py-3 text-left text-xs font-medium text-gray-500 uppercase">Notes</th>
                  <th className="px-4 py-3 text-left text-xs font-medium text-gray-500 uppercase">Actions</th>
                </tr>
              </thead>
              <tbody className="bg-white divide-y divide-gray-200">
                {tasks.map((task) => (
                  <tr key={task.id}>
                    <td className="px-4 py-3 whitespace-nowrap">{task.room?.roomNumber}</td>
                    <td className="px-4 py-3 whitespace-nowrap">{task.employee ? task.employee.name : 'Unassigned'}</td>
                    <td className="px-4 py-3 whitespace-nowrap">
                      <span
                        className={`px-2 py-1 rounded text-xs font-bold ${
                          task.status === 'CLEAN'
                            ? 'bg-green-100 text-green-800'
                            : task.status === 'NEEDS_CLEANING'
                            ? 'bg-red-100 text-red-800'
                            : 'bg-yellow-100 text-yellow-800'
                        }`}
                      >
                        {task.status.replace(/_/g, ' ')}
                      </span>
                    </td>
                    <td className="px-4 py-3">{task.notes}</td>
                    <td className="px-4 py-3 whitespace-nowrap text-sm font-medium">
                      <select
                        value={task.status}
                        onChange={(e) => handleUpdateStatus(task.id, e.target.value)}
                        className="border rounded p-1 text-sm"
                      >
                        <option value="NEEDS_CLEANING">Needs Cleaning</option>
                        <option value="CLEANING_IN_PROGRESS">In Progress</option>
                        <option value="CLEAN">Clean</option>
                        <option value="OUT_OF_ORDER">Out of Order</option>
                      </select>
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

export default HousekeepingPage;

