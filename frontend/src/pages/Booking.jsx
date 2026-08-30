import React, { useState, useEffect } from 'react';

const Booking = ({ onBackHome, token }) => {
  const [rooms, setRooms] = useState([]);
  const [checkInDate, setCheckInDate] = useState('');
  const [checkOutDate, setCheckOutDate] = useState('');
  const [selectedRoomId, setSelectedRoomId] = useState('');
  const [error, setError] = useState('');
  const [success, setSuccess] = useState('');

  useEffect(() => {
    fetch('http://localhost:3001/rooms')
      .then(res => res.json())
      .then(data => {
        // Filter for available rooms
        setRooms(data.filter(r => r.isAvailable));
      })
      .catch(err => console.error(err));
  }, []);

  const handleBookRoom = async (e) => {
    e.preventDefault();
    setError('');
    setSuccess('');

    if (!selectedRoomId) {
      setError('Please select a room.');
      return;
    }
    if (!checkInDate || !checkOutDate) {
      setError('Please select check-in and check-out dates.');
      return;
    }

    try {
      const res = await fetch('http://localhost:3001/bookings', {
        method: "POST",
        headers: {
          'Content-Type': 'application/json',
          'Authorization': `Bearer ${token}`
        },
        body: JSON.stringify({
          roomId: selectedRoomId,
          checkInDate,
          checkOutDate
        })
      });
      const data = await res.json();
      
      if (!res.ok) throw new Error(data.message || 'Booking failed');
      
      setSuccess('Your room has been booked successfully!');
      // Remove the booked room from the list
      setRooms(rooms.filter(r => r.id !== selectedRoomId));
      setSelectedRoomId('');
      setCheckInDate('');
      setCheckOutDate('');
    } catch (err) {
      setError(err.message);
    }
  }

  return (
    <div className="min-h-screen bg-gray-100 py-12 px-4 sm:px-6 lg:px-8">
      <div className="max-w-3xl mx-auto">
        <button 
          onClick={onBackHome}
          className="mb-8 flex items-center text-blue-600 hover:text-blue-800 transition-colors font-medium"
        >
          <svg className="w-5 h-5 mr-2" fill="none" viewBox="0 0 24 24" stroke="currentColor">
            <path strokeLinecap="round" strokeLinejoin="round" strokeWidth={2} d="M10 19l-7-7m0 0l7-7m-7 7h18" />
          </svg>
          Back to Home
        </button>

        <div className="bg-white p-8 rounded-2xl shadow-xl border border-gray-100 text-gray-800">
          <h2 className="text-3xl font-bold border-b pb-4 mb-8 text-center text-gray-900">Book Your Stay</h2>
      
          {success ? (
            <div className="text-center py-12 animate-fade-in">
              <div className="w-20 h-20 bg-green-100 rounded-full flex items-center justify-center mx-auto mb-6">
                <svg className="w-10 h-10 text-green-600" fill="none" viewBox="0 0 24 24" stroke="currentColor">
                  <path strokeLinecap="round" strokeLinejoin="round" strokeWidth={3} d="M5 13l4 4L19 7" />
                </svg>
              </div>
              <h3 className="text-2xl font-bold text-gray-900 mb-2">Booking Confirmed!</h3>
              <p className="text-gray-600 mb-8">{success}</p>
              <button onClick={onBackHome} className="bg-blue-600 hover:bg-blue-700 text-white font-medium rounded-lg px-8 py-3 transition duration-200">
                Return to Home
              </button>
            </div>
          ) : (
            <form onSubmit={handleBookRoom} className="space-y-8 animate-fade-in">
              
              <div className="grid grid-cols-1 md:grid-cols-2 gap-6">
                <div className="flex flex-col">
                  <label htmlFor="checkInDate" className="text-sm font-medium text-gray-700 mb-1.5">Check-in Date</label>
                  <input type="date" required id="checkInDate" value={checkInDate} onChange={(e) => setCheckInDate(e.target.value)} className="border border-gray-300 p-3 rounded-lg focus:outline-none focus:ring-2 focus:ring-blue-500 focus:border-blue-500 transition-shadow" />
                </div>
                <div className="flex flex-col">
                  <label htmlFor="checkOutDate" className="text-sm font-medium text-gray-700 mb-1.5">Check-out Date</label>
                  <input type="date" required id="checkOutDate" value={checkOutDate} onChange={(e) => setCheckOutDate(e.target.value)} className="border border-gray-300 p-3 rounded-lg focus:outline-none focus:ring-2 focus:ring-blue-500 focus:border-blue-500 transition-shadow" />
                </div>
              </div>

              <div>
                <label className="text-sm font-medium text-gray-700 mb-3 block">Select Available Room</label>
                {rooms.length === 0 ? (
                  <div className="p-6 bg-yellow-50 text-yellow-800 rounded-xl border border-yellow-200 text-center">
                    No rooms are currently available. Please check back later.
                  </div>
                ) : (
                  <div className="grid grid-cols-1 md:grid-cols-2 gap-4 max-h-96 overflow-y-auto pr-2 custom-scrollbar">
                    {rooms.map(room => (
                      <div 
                        key={room.id}
                        onClick={() => setSelectedRoomId(room.id)}
                        className={`p-4 rounded-xl border-2 cursor-pointer transition-all ${selectedRoomId === room.id ? 'border-blue-600 bg-blue-50 shadow-md' : 'border-gray-200 hover:border-blue-300'}`}
                      >
                        <div className="flex justify-between items-center mb-2">
                          <h4 className="font-bold text-gray-900 capitalize">{room.type} Room</h4>
                          <span className="bg-white text-blue-700 font-bold px-2 py-1 rounded text-sm border border-blue-100">${room.price}</span>
                        </div>
                        <p className="text-gray-500 text-sm">Room #{room.roomNumber}</p>
                      </div>
                    ))}
                  </div>
                )}
              </div>

              {error && (
                <div className="p-4 bg-red-50 text-red-700 text-sm rounded-xl border border-red-200">
                  {error}
                </div>
              )}

              <div className="border-t pt-6">
                <button 
                  type="submit"
                  disabled={rooms.length === 0}
                  className="w-full bg-blue-600 hover:bg-blue-700 disabled:opacity-50 disabled:cursor-not-allowed text-white font-bold rounded-xl px-8 py-4 transition duration-200 shadow-lg shadow-blue-500/30 text-lg"
                >
                  Confirm Booking
                </button>
              </div>

            </form>
          )}
        </div>
      </div>
    </div>
  );
};

export default Booking;
