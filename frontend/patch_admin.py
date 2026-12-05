import re

with open('src/pages/AdminDashboard.jsx', 'r') as f:
    content = f.read()

# 1. Add states
state_injections = """
  const [roomsList, setRoomsList] = useState([]);
  const [editingRoom, setEditingRoom] = useState(null);
  const [editingEmployee, setEditingEmployee] = useState(null);
  const [editingMenuItem, setEditingMenuItem] = useState(null);
"""
content = content.replace("  // Room state", state_injections + "\n  // Room state")

# 2. Add fetchRooms to useEffect
content = content.replace("fetchCustomers();", "fetchCustomers();\n    fetchRooms();")

# 3. Add fetchRooms function
fetch_rooms_func = """
  const fetchRooms = async () => {
    try {
      const res = await fetch('http://localhost:3001/rooms', {
        headers: { 'Authorization': `Bearer ${token}` }
      });
      if (res.ok) {
        const data = await res.json();
        setRoomsList(data);
      }
    } catch (err) {
      console.error(err);
    }
  };
"""
content = content.replace("  const fetchEmployees", fetch_rooms_func + "\n  const fetchEmployees")

# 4. Add handlers for Room, Employee, Menu Item editing
handlers_injection = """
  const handleEditRoom = (room) => {
    setEditingRoom(room);
    setRoomNumber(room.roomNumber);
    setRoomType(room.type);
    setRoomPrice(room.price.toString());
  };

  const handleUpdateRoom = async (e) => {
    e.preventDefault();
    try {
      const res = await fetch(`http://localhost:3001/rooms/${editingRoom.id}`, {
        method: 'PUT',
        headers: { 'Content-Type': 'application/json', 'Authorization': `Bearer ${token}` },
        body: JSON.stringify({ roomNumber, type: roomType, price: parseFloat(roomPrice) })
      });
      if (!res.ok) throw new Error('Failed to update room');
      showMessage('Room updated successfully!');
      setEditingRoom(null);
      setRoomNumber(''); setRoomPrice('');
      fetchRooms();
    } catch (err) {
      showMessage(err.message, true);
    }
  };

  const handleDeleteRoom = async (id) => {
    if (!window.confirm('Delete this room?')) return;
    try {
      const res = await fetch(`http://localhost:3001/rooms/${id}`, {
        method: 'DELETE',
        headers: { 'Authorization': `Bearer ${token}` }
      });
      if (!res.ok) throw new Error('Failed to delete room');
      showMessage('Room deleted.');
      fetchRooms();
    } catch (err) {
      showMessage(err.message, true);
    }
  };

  const cancelRoomEdit = () => {
    setEditingRoom(null);
    setRoomNumber(''); setRoomPrice('');
  };

  const handleEditEmployee = (emp) => {
    setEditingEmployee(emp);
    setEmpName(emp.name);
    setEmpEmail(emp.email);
    setEmpPhone(emp.phone);
    setEmpRole(emp.role);
    // password left empty, handled separately or ignored in PUT
  };

  const handleUpdateEmployee = async (e) => {
    e.preventDefault();
    try {
      const res = await fetch(`http://localhost:3001/employees/${editingEmployee.id}`, {
        method: 'PUT',
        headers: { 'Content-Type': 'application/json', 'Authorization': `Bearer ${token}` },
        body: JSON.stringify({ name: empName, email: empEmail, phone: empPhone, role: empRole })
      });
      if (!res.ok) throw new Error('Failed to update employee');
      showMessage('Employee updated successfully!');
      setEditingEmployee(null);
      setEmpName(''); setEmpEmail(''); setEmpPhone(''); setEmpRole('WAITER'); setEmpPassword('');
      fetchEmployees();
    } catch (err) {
      showMessage(err.message, true);
    }
  };

  const cancelEmployeeEdit = () => {
    setEditingEmployee(null);
    setEmpName(''); setEmpEmail(''); setEmpPhone(''); setEmpRole('WAITER'); setEmpPassword('');
  };

  const handleEditMenuItem = (item) => {
    setEditingMenuItem(item);
    setMenuName(item.name);
    setMenuCategory(item.category);
    setMenuPrice(item.price.toString());
  };

  const handleUpdateMenuItem = async (e) => {
    e.preventDefault();
    try {
      const res = await fetch(`http://localhost:3001/menu/${editingMenuItem.id}`, {
        method: 'PUT',
        headers: { 'Content-Type': 'application/json', 'Authorization': `Bearer ${token}` },
        body: JSON.stringify({ name: menuName, category: menuCategory, price: parseFloat(menuPrice) })
      });
      if (!res.ok) throw new Error('Failed to update menu item');
      showMessage('Menu item updated successfully!');
      setEditingMenuItem(null);
      setMenuName(''); setMenuPrice('');
      fetchMenu();
    } catch (err) {
      showMessage(err.message, true);
    }
  };

  const cancelMenuEdit = () => {
    setEditingMenuItem(null);
    setMenuName(''); setMenuPrice('');
  };
"""
content = content.replace("  const cancelEdit = () => {", handlers_injection + "\n  const cancelEdit = () => {")

# 5. UI Updates
# Replace Rooms Tab
rooms_ui_old = """            {/* ROOMS TAB */}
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
            )}"""
            
rooms_ui_new = """            {/* ROOMS TAB */}
            {activeTab === 'rooms' && (
              <div className="animate-fade-in grid grid-cols-1 lg:grid-cols-3 gap-6">
                
                <div className="lg:col-span-1">
                  <div className="bg-white rounded-2xl shadow-sm border border-slate-100 overflow-hidden sticky top-0">
                    <div className="px-6 py-5 border-b border-slate-100 bg-slate-50/50 flex justify-between items-center">
                      <h3 className="font-semibold text-slate-800 flex items-center gap-2">
                        <BedDouble size={18} className="text-indigo-500"/> {editingRoom ? 'Edit Room' : 'Add New Room'}
                      </h3>
                      {editingRoom && (
                        <button onClick={cancelRoomEdit} className="text-slate-400 hover:text-slate-600">
                          <X size={18} />
                        </button>
                      )}
                    </div>
                    <div className="p-6">
                      <form onSubmit={editingRoom ? handleUpdateRoom : handleAddRoom} className="space-y-5">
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
                        <button type="submit" className={`w-full flex justify-center items-center gap-2 py-2.5 px-4 rounded-lg font-medium text-white shadow-sm transition-all ${
                          editingRoom ? 'bg-amber-500 hover:bg-amber-600 focus:ring-4 focus:ring-amber-200' : 'bg-indigo-600 hover:bg-indigo-700 focus:ring-4 focus:ring-indigo-200'
                        }`}>
                          {editingRoom ? <><Pencil size={18} /> Update Room</> : <><Plus size={18} /> Create Room</>}
                        </button>
                      </form>
                    </div>
                  </div>
                </div>

                <div className="lg:col-span-2">
                  <div className="bg-white rounded-2xl shadow-sm border border-slate-100 overflow-hidden flex flex-col h-[calc(100vh-140px)] min-h-[400px]">
                    <div className="px-6 py-5 border-b border-slate-100 bg-slate-50/50 flex justify-between items-center">
                      <h3 className="font-semibold text-slate-800 flex items-center gap-2">
                        <BedDouble size={18} className="text-indigo-500"/> Current Rooms
                      </h3>
                      <span className="bg-slate-200 text-slate-700 text-xs font-bold px-2.5 py-1 rounded-full">{roomsList.length} rooms</span>
                    </div>
                    
                    <div className="flex-1 overflow-y-auto p-0">
                      {roomsList.length === 0 ? (
                        <div className="flex flex-col items-center justify-center h-full text-slate-400 py-12">
                          <BedDouble size={48} className="mb-4 opacity-20" />
                          <p>No rooms available.</p>
                        </div>
                      ) : (
                        <ul className="divide-y divide-slate-100">
                          {roomsList.map(room => (
                            <li key={room.id} className="p-4 hover:bg-slate-50 transition-colors flex justify-between items-center group">
                              <div className="flex items-center gap-4">
                                <div className="w-10 h-10 rounded-full bg-indigo-50 flex items-center justify-center text-indigo-600 font-bold shrink-0">
                                  {room.roomNumber}
                                </div>
                                <div>
                                  <p className="font-semibold text-slate-800">Room {room.roomNumber}</p>
                                  <div className="flex items-center gap-2 mt-0.5">
                                    <span className="inline-flex items-center px-2 py-0.5 rounded text-xs font-medium bg-slate-100 text-slate-600 capitalize">
                                      {room.type}
                                    </span>
                                    <span className="text-sm font-medium text-slate-500">${room.price.toFixed(2)}</span>
                                  </div>
                                </div>
                              </div>
                              <div className="flex items-center gap-2 opacity-0 group-hover:opacity-100 transition-all">
                                <button 
                                  onClick={() => handleEditRoom(room)} 
                                  className="w-8 h-8 rounded-full flex items-center justify-center text-slate-400 hover:bg-amber-100 hover:text-amber-600 transition-all"
                                  title="Edit Room"
                                >
                                  <Pencil size={16} />
                                </button>
                                <button 
                                  onClick={() => handleDeleteRoom(room.id)} 
                                  className="w-8 h-8 rounded-full flex items-center justify-center text-slate-400 hover:bg-rose-100 hover:text-rose-600 transition-all"
                                  title="Delete Room"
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
            )}"""
content = content.replace(rooms_ui_old, rooms_ui_new)

# Update Employees UI
content = content.replace(
"""<h3 className="font-semibold text-slate-800 flex items-center gap-2">
                        <Users size={18} className="text-indigo-500"/> Register Staff
                      </h3>""",
"""<h3 className="font-semibold text-slate-800 flex items-center gap-2">
                        <Users size={18} className="text-indigo-500"/> {editingEmployee ? 'Edit Staff' : 'Register Staff'}
                      </h3>
                      {editingEmployee && (
                        <button onClick={cancelEmployeeEdit} className="text-slate-400 hover:text-slate-600">
                          <X size={18} />
                        </button>
                      )}"""
)

content = content.replace("<form onSubmit={handleAddEmployee}", "<form onSubmit={editingEmployee ? handleUpdateEmployee : handleAddEmployee}")

content = content.replace(
"""<div>
                          <label className="block text-sm font-medium text-slate-700 mb-1.5">Temporary Password</label>
                          <input type="password" required value={empPassword} onChange={e => setEmpPassword(e.target.value)} className="w-full bg-slate-50 border border-slate-200 text-slate-900 rounded-lg px-4 py-2.5 focus:outline-none focus:ring-2 focus:ring-indigo-500 transition-all text-sm" />
                        </div>""",
"""{!editingEmployee && (
                        <div>
                          <label className="block text-sm font-medium text-slate-700 mb-1.5">Temporary Password</label>
                          <input type="password" required value={empPassword} onChange={e => setEmpPassword(e.target.value)} className="w-full bg-slate-50 border border-slate-200 text-slate-900 rounded-lg px-4 py-2.5 focus:outline-none focus:ring-2 focus:ring-indigo-500 transition-all text-sm" />
                        </div>
                        )}"""
)

content = content.replace(
"""<button type="submit" className="w-full flex justify-center items-center gap-2 py-2.5 px-4 rounded-lg font-medium text-white bg-indigo-600 hover:bg-indigo-700 focus:ring-4 focus:ring-indigo-200 transition-all shadow-sm mt-2 text-sm">
                          <Plus size={18} /> Register Employee
                        </button>""",
"""<button type="submit" className={`w-full flex justify-center items-center gap-2 py-2.5 px-4 rounded-lg font-medium text-white transition-all shadow-sm mt-2 text-sm ${
                          editingEmployee ? 'bg-amber-500 hover:bg-amber-600 focus:ring-4 focus:ring-amber-200' : 'bg-indigo-600 hover:bg-indigo-700 focus:ring-4 focus:ring-indigo-200'
                        }`}>
                          {editingEmployee ? <><Pencil size={18} /> Update Employee</> : <><Plus size={18} /> Register Employee</>}
                        </button>"""
)

# Employees Delete Icon -> Edit/Delete Icons
content = content.replace(
"""<button 
                                onClick={() => handleDeleteEmployee(emp.id)} 
                                className="w-8 h-8 rounded-full flex items-center justify-center text-slate-400 hover:bg-rose-100 hover:text-rose-600 opacity-0 group-hover:opacity-100 transition-all"
                                title="Remove Staff"
                              >
                                <Trash2 size={16} />
                              </button>""",
"""<div className="flex items-center gap-2 opacity-0 group-hover:opacity-100 transition-all">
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
                              </div>"""
)

# Update Menu Items UI
content = content.replace(
"""<h3 className="font-semibold text-slate-800 flex items-center gap-2">
                        <Plus size={18} className="text-indigo-500"/> Add Menu Item
                      </h3>""",
"""<h3 className="font-semibold text-slate-800 flex items-center gap-2">
                        <Plus size={18} className="text-indigo-500"/> {editingMenuItem ? 'Edit Menu Item' : 'Add Menu Item'}
                      </h3>
                      {editingMenuItem && (
                        <button onClick={cancelMenuEdit} className="text-slate-400 hover:text-slate-600">
                          <X size={18} />
                        </button>
                      )}"""
)

content = content.replace("<form onSubmit={handleAddMenuItem}", "<form onSubmit={editingMenuItem ? handleUpdateMenuItem : handleAddMenuItem}")

content = content.replace(
"""<button type="submit" className="w-full py-2.5 px-4 rounded-lg font-medium text-white bg-indigo-600 hover:bg-indigo-700 focus:ring-4 focus:ring-indigo-200 transition-all shadow-sm mt-2">
                          Save Item
                        </button>""",
"""<button type="submit" className={`w-full py-2.5 px-4 rounded-lg font-medium text-white transition-all shadow-sm mt-2 ${
                          editingMenuItem ? 'bg-amber-500 hover:bg-amber-600 focus:ring-4 focus:ring-amber-200' : 'bg-indigo-600 hover:bg-indigo-700 focus:ring-4 focus:ring-indigo-200'
                        }`}>
                          {editingMenuItem ? <><Pencil size={18} className="inline mr-1 -mt-1"/> Update Item</> : <><Plus size={18} className="inline mr-1 -mt-1"/> Save Item</>}
                        </button>"""
)

content = content.replace(
"""<button 
                                onClick={() => handleDeleteMenuItem(item.id)} 
                                className="w-8 h-8 rounded-full flex items-center justify-center text-slate-400 hover:bg-rose-100 hover:text-rose-600 opacity-0 group-hover:opacity-100 transition-all"
                                title="Delete Item"
                              >
                                <Trash2 size={16} />
                              </button>""",
"""<div className="flex items-center gap-2 opacity-0 group-hover:opacity-100 transition-all">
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
                              </div>"""
)

with open('src/pages/AdminDashboard.jsx', 'w') as f:
    f.write(content)
