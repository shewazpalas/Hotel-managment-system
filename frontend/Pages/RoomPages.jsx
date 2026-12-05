import React, { useState, useEffect, useCallback } from 'react';
import { BedDouble, Plus, Pencil, Trash2, X } from 'lucide-react';
import RoomApi from '../Api/RoomApi';

const AdminRoomsPage = ({ token, onNotify }) => {
  const [roomsList, setRoomsList] = useState([]);
  const [editingRoom, setEditingRoom] = useState(null);
  const [roomNumber, setRoomNumber] = useState('');
  const [roomType, setRoomType] = useState('single');
  const [roomPrice, setRoomPrice] = useState('');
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

  const loadRooms = useCallback(async () => {
    try {
      const data = await RoomApi.getRooms(token);
      setRoomsList(data);
    } catch (err) {
      console.error(err);
    }
  }, [token]);

  useEffect(() => {
    loadRooms();
  }, [loadRooms]);

  const cancelRoomEdit = () => {
    setEditingRoom(null);
    setRoomNumber('');
    setRoomPrice('');
  };

  const handleEditRoom = (room) => {
    setEditingRoom(room);
    setRoomNumber(room.roomNumber);
    setRoomType(room.type);
    setRoomPrice(room.price.toString());
  };

  const handleAddRoom = async (e) => {
    e.preventDefault();
    try {
      await RoomApi.createRoom({ roomNumber, type: roomType, price: parseFloat(roomPrice) }, token);
      notify('Room added successfully!');
      setRoomNumber('');
      setRoomPrice('');
      loadRooms();
    } catch (err) {
      notify(err.message || 'Failed to add room', true);
    }
  };

  const handleUpdateRoom = async (e) => {
    e.preventDefault();
    try {
      await RoomApi.updateRoom(editingRoom.id, { roomNumber, type: roomType, price: parseFloat(roomPrice) }, token);
      notify('Room updated successfully!');
      cancelRoomEdit();
      loadRooms();
    } catch (err) {
      notify(err.message || 'Failed to update room', true);
    }
  };

  const handleDeleteRoom = async (id) => {
    if (!window.confirm('Delete this room?')) return;
    try {
      await RoomApi.deleteRoom(id, token);
      notify('Room deleted.');
      loadRooms();
    } catch (err) {
      notify(err.message || 'Failed to delete room', true);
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
                <BedDouble size={18} className="text-indigo-500" /> {editingRoom ? 'Edit Room' : 'Add New Room'}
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
                  <input
                    type="text"
                    required
                    value={roomNumber}
                    onChange={(e) => setRoomNumber(e.target.value)}
                    className="w-full bg-slate-50 border border-slate-200 text-slate-900 rounded-lg px-4 py-2.5 focus:outline-none focus:ring-2 focus:ring-indigo-500 focus:border-transparent transition-all"
                    placeholder="e.g. 101"
                  />
                </div>
                <div>
                  <label className="block text-sm font-medium text-slate-700 mb-1.5">Room Type</label>
                  <select
                    value={roomType}
                    onChange={(e) => setRoomType(e.target.value)}
                    className="w-full bg-slate-50 border border-slate-200 text-slate-900 rounded-lg px-4 py-2.5 focus:outline-none focus:ring-2 focus:ring-indigo-500 focus:border-transparent transition-all"
                  >
                    <option value="single">Single</option>
                    <option value="double">Double</option>
                    <option value="suite">Suite</option>
                    <option value="family">Family</option>
                  </select>
                </div>
                <div>
                  <label className="block text-sm font-medium text-slate-700 mb-1.5">Price per Night ($)</label>
                  <input
                    type="number"
                    required
                    min="0"
                    step="0.01"
                    value={roomPrice}
                    onChange={(e) => setRoomPrice(e.target.value)}
                    className="w-full bg-slate-50 border border-slate-200 text-slate-900 rounded-lg px-4 py-2.5 focus:outline-none focus:ring-2 focus:ring-indigo-500 focus:border-transparent transition-all"
                    placeholder="0.00"
                  />
                </div>
                <button
                  type="submit"
                  className={`w-full flex justify-center items-center gap-2 py-2.5 px-4 rounded-lg font-medium text-white shadow-sm transition-all ${
                    editingRoom
                      ? 'bg-amber-500 hover:bg-amber-600 focus:ring-4 focus:ring-amber-200'
                      : 'bg-indigo-600 hover:bg-indigo-700 focus:ring-4 focus:ring-indigo-200'
                  }`}
                >
                  {editingRoom ? (
                    <>
                      <Pencil size={18} /> Update Room
                    </>
                  ) : (
                    <>
                      <Plus size={18} /> Create Room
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
                <BedDouble size={18} className="text-indigo-500" /> Current Rooms
              </h3>
              <span className="bg-slate-200 text-slate-700 text-xs font-bold px-2.5 py-1 rounded-full">
                {roomsList.length} rooms
              </span>
            </div>

            <div className="flex-1 overflow-y-auto p-0">
              {roomsList.length === 0 ? (
                <div className="flex flex-col items-center justify-center h-full text-slate-400 py-12">
                  <BedDouble size={48} className="mb-4 opacity-20" />
                  <p>No rooms available.</p>
                </div>
              ) : (
                <ul className="divide-y divide-slate-100">
                  {roomsList.map((room) => (
                    <li
                      key={room.id}
                      className="p-4 hover:bg-slate-50 transition-colors flex justify-between items-center group"
                    >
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
    </div>
  );
};

export default AdminRoomsPage;

