import React, { useState, useEffect } from 'react';
import { useNavigate } from 'react-router-dom';
import RoomApi from '../../Api/RoomApi';
import MenuRequestApi from '../../Api/MenuRequestApi';

const Home = () => {
  const [rooms, setRooms] = useState([]);
  const [menu, setMenu] = useState([]);
  const navigate = useNavigate();

  useEffect(() => {
    RoomApi.getRooms().then(setRooms).catch(console.error);
    MenuRequestApi.getMenu().then(setMenu).catch(console.error);
  }, []);

  return (
    <div className="min-h-screen bg-gray-50 font-sans">
      {/* Hero Section */}
      <section className="relative h-[80vh] flex items-center justify-center bg-gray-900 overflow-hidden">
        {/* We can use a nice gradient if no image is available */}
        <div className="absolute inset-0 bg-gradient-to-r from-blue-900 via-gray-900 to-indigo-900 opacity-90"></div>
        
        {/* Overlay subtle pattern */}
        <div className="absolute inset-0 opacity-10" style={{ backgroundImage: 'radial-gradient(circle at 2px 2px, white 1px, transparent 0)', backgroundSize: '32px 32px' }}></div>

        <div className="relative z-10 text-center px-4 max-w-4xl mx-auto mt-16">
          <span className="text-blue-400 font-semibold tracking-wider uppercase mb-4 block">Welcome to Luxury</span>
          <h1 className="text-5xl md:text-7xl font-bold text-white mb-6 leading-tight">
            Shewa Hotel
          </h1>
          <p className="text-xl md:text-2xl text-gray-300 mb-10 max-w-2xl mx-auto font-light">
            Experience unparalleled elegance and comfort in the heart of the city. Your perfect getaway awaits.
          </p>
          <button 
            onClick={() => navigate('/booking')}
            className="group relative px-8 py-4 bg-white text-gray-900 font-bold text-lg rounded-full overflow-hidden shadow-2xl transition-all hover:scale-105"
          >
            <div className="absolute inset-0 w-0 bg-blue-600 transition-all duration-[250ms] ease-out group-hover:w-full opacity-10"></div>
            <span className="relative">Book Your Stay</span>
          </button>
        </div>

        {/* Floating elements for dynamic feel */}
        <div className="absolute bottom-10 left-1/2 transform -translate-x-1/2 animate-bounce">
          <div className="w-8 h-12 rounded-full border-2 border-white/30 flex justify-center p-2">
            <div className="w-1 h-3 bg-white/60 rounded-full"></div>
          </div>
        </div>
      </section>

      {/* Features Section */}
      <section className="py-20 px-4 bg-white">
        <div className="max-w-6xl mx-auto">
          <div className="text-center mb-16">
            <h2 className="text-4xl font-bold text-gray-800 mb-4">Exceptional Amenities</h2>
            <div className="w-24 h-1 bg-blue-600 mx-auto rounded-full"></div>
          </div>
          
          <div className="grid grid-cols-1 md:grid-cols-3 gap-10">
            {/* Feature 1 */}
            <div className="group p-8 rounded-2xl bg-gray-50 border border-gray-100 shadow-sm hover:shadow-xl transition-all duration-300 hover:-translate-y-2">
              <div className="w-14 h-14 bg-blue-100 rounded-xl flex items-center justify-center mb-6 group-hover:bg-blue-600 transition-colors duration-300">
                <svg className="w-8 h-8 text-blue-600 group-hover:text-white" fill="none" viewBox="0 0 24 24" stroke="currentColor">
                  <path strokeLinecap="round" strokeLinejoin="round" strokeWidth={2} d="M3 12l2-2m0 0l7-7 7 7M5 10v10a1 1 0 001 1h3m10-11l2 2m-2-2v10a1 1 0 01-1 1h-3m-6 0a1 1 0 001-1v-4a1 1 0 011-1h2a1 1 0 011 1v4a1 1 0 001 1m-6 0h6" />
                </svg>
              </div>
              <h3 className="text-2xl font-bold text-gray-800 mb-3">Luxury Suites</h3>
              <p className="text-gray-600 leading-relaxed">Spacious, beautifully appointed rooms designed for maximum comfort and relaxation.</p>
            </div>

            {/* Feature 2 */}
            <div className="group p-8 rounded-2xl bg-gray-50 border border-gray-100 shadow-sm hover:shadow-xl transition-all duration-300 hover:-translate-y-2">
              <div className="w-14 h-14 bg-blue-100 rounded-xl flex items-center justify-center mb-6 group-hover:bg-blue-600 transition-colors duration-300">
                <svg className="w-8 h-8 text-blue-600 group-hover:text-white" fill="none" viewBox="0 0 24 24" stroke="currentColor">
                  <path strokeLinecap="round" strokeLinejoin="round" strokeWidth={2} d="M21 15.546c-.523 0-1.046.151-1.5.454a2.704 2.704 0 01-3 0 2.704 2.704 0 00-3 0 2.704 2.704 0 01-3 0 2.704 2.704 0 00-3 0 2.704 2.704 0 01-3 0 2.701 2.701 0 00-1.5-.454M9 6v2m3-2v2m3-2v2M9 3h.01M12 3h.01M15 3h.01M21 21v-7a2 2 0 00-2-2H5a2 2 0 00-2 2v7h18zm-3-9v-2a2 2 0 00-2-2H8a2 2 0 00-2 2v2h12z" />
                </svg>
              </div>
              <h3 className="text-2xl font-bold text-gray-800 mb-3">Fine Dining</h3>
              <p className="text-gray-600 leading-relaxed">Experience world-class culinary delights crafted by our award-winning chefs.</p>
            </div>

            {/* Feature 3 */}
            <div className="group p-8 rounded-2xl bg-gray-50 border border-gray-100 shadow-sm hover:shadow-xl transition-all duration-300 hover:-translate-y-2">
              <div className="w-14 h-14 bg-blue-100 rounded-xl flex items-center justify-center mb-6 group-hover:bg-blue-600 transition-colors duration-300">
                <svg className="w-8 h-8 text-blue-600 group-hover:text-white" fill="none" viewBox="0 0 24 24" stroke="currentColor">
                  <path strokeLinecap="round" strokeLinejoin="round" strokeWidth={2} d="M5 3v4M3 5h4M6 17v4m-2-2h4m5-16l2.286 6.857L21 12l-5.714 2.143L13 21l-2.286-6.857L5 12l5.714-2.143L13 3z" />
                </svg>
              </div>
              <h3 className="text-2xl font-bold text-gray-800 mb-3">Spa & Wellness</h3>
              <p className="text-gray-600 leading-relaxed">Rejuvenate your body and mind in our state-of-the-art spa facilities.</p>
            </div>
          </div>
        </div>
      </section>

      {/* Rooms Section */}
      <section className="py-20 px-4 bg-gray-50 border-t border-gray-200">
        <div className="max-w-6xl mx-auto">
          <div className="text-center mb-16">
            <h2 className="text-4xl font-bold text-gray-800 mb-4">Our Rooms</h2>
            <div className="w-24 h-1 bg-blue-600 mx-auto rounded-full"></div>
            <p className="text-gray-600 mt-4 max-w-xl mx-auto">Explore our available rooms and find your perfect stay.</p>
          </div>
          
          <div className="grid grid-cols-1 md:grid-cols-3 gap-8">
            {rooms.length === 0 ? (
              <p className="text-gray-500 col-span-3 text-center">Loading rooms...</p>
            ) : (
              rooms.map(room => (
                <div key={room.id} className="bg-white rounded-2xl shadow-sm border border-gray-100 overflow-hidden hover:shadow-xl transition-all duration-300">
                  <div className={`h-48 flex items-center justify-center ${room.isAvailable ? 'bg-blue-100 text-blue-500' : 'bg-gray-200 text-gray-400'}`}>
                    <svg className="w-16 h-16 opacity-50" fill="none" viewBox="0 0 24 24" stroke="currentColor">
                      <path strokeLinecap="round" strokeLinejoin="round" strokeWidth={1.5} d="M3 12l2-2m0 0l7-7 7 7M5 10v10a1 1 0 001 1h3m10-11l2 2m-2-2v10a1 1 0 01-1 1h-3m-6 0a1 1 0 001-1v-4a1 1 0 011-1h2a1 1 0 011 1v4a1 1 0 001 1m-6 0h6" />
                    </svg>
                  </div>
                  <div className="p-6">
                    <div className="flex justify-between items-center mb-3">
                      <h3 className="text-xl font-bold text-gray-800 capitalize">{room.type} Room</h3>
                      <span className="bg-blue-50 text-blue-600 font-bold px-3 py-1 rounded-full text-sm">${room.price}/night</span>
                    </div>
                    <p className="text-gray-500 text-sm mb-4">Room #{room.roomNumber}</p>
                    {room.isAvailable ? (
                      <button onClick={() => navigate('/booking')} className="w-full py-2 bg-blue-600 hover:bg-blue-700 text-white rounded-lg transition-colors font-medium">Book Now</button>
                    ) : (
                      <button disabled className="w-full py-2 bg-gray-300 text-gray-500 rounded-lg cursor-not-allowed font-medium">Booked</button>
                    )}
                  </div>
                </div>
              ))
            )}
          </div>
        </div>
      </section>

      {/* Menu Section */}
      <section className="py-20 px-4 bg-white border-t border-gray-200">
        <div className="max-w-6xl mx-auto">
          <div className="text-center mb-16">
            <h2 className="text-4xl font-bold text-gray-800 mb-4">Our Menu</h2>
            <div className="w-24 h-1 bg-blue-600 mx-auto rounded-full"></div>
            <p className="text-gray-600 mt-4 max-w-xl mx-auto">Discover our delicious culinary offerings crafted by expert chefs.</p>
          </div>
          
          <div className="grid grid-cols-1 md:grid-cols-2 lg:grid-cols-3 gap-6">
            {menu.length === 0 ? (
              <p className="text-gray-500 col-span-3 text-center">Loading menu items...</p>
            ) : (
              menu.map(item => (
                <div key={item.id} className="flex justify-between items-center p-4 rounded-xl border border-gray-100 hover:border-blue-200 hover:shadow-md transition-all bg-gray-50">
                  <div className="flex items-center gap-4">
                    <div className="w-12 h-12 rounded-full bg-blue-100 flex items-center justify-center text-blue-600 font-bold">
                      {item.name.charAt(0)}
                    </div>
                    <div>
                      <h4 className="font-bold text-gray-800">{item.name}</h4>
                      <span className="text-xs font-medium text-gray-500 uppercase tracking-wider">{item.category}</span>
                    </div>
                  </div>
                  <div className="font-bold text-blue-600 text-lg">
                    ${item.price}
                  </div>
                </div>
              ))
            )}
          </div>
        </div>
      </section>
      
      {/* QR Code Section */}
      <section className="py-20 px-4 bg-gray-50 border-t border-gray-200">
        <div className="max-w-6xl mx-auto text-center">
          <div className="mb-12">
            <h2 className="text-3xl font-bold text-gray-800 mb-4">Quick Access</h2>
            <div className="w-16 h-1 bg-blue-600 mx-auto rounded-full"></div>
            <p className="text-gray-600 mt-4 max-w-xl mx-auto">Scan the QR codes below to view our digital menu or to make quick and secure payments via Telebirr/CBE Birr.</p>
          </div>
          
          <div className="flex flex-col md:flex-row justify-center items-center gap-12">
            {/* Menu QR */}
            <div className="bg-white p-6 rounded-2xl shadow-md border border-gray-100 flex flex-col items-center">
              <h3 className="text-xl font-bold text-gray-800 mb-4">Digital Menu</h3>
              <div className="bg-gray-100 p-2 rounded-xl mb-4 border border-gray-200">
                <img src="https://api.qrserver.com/v1/create-qr-code/?size=150x150&data=https://shewa-hotel.com/menu" alt="Menu QR Code" className="w-32 h-32 rounded-lg" />
              </div>
              <p className="text-sm text-gray-500 font-medium">Scan to explore our dishes</p>
            </div>

            {/* Payment QR */}
            <div className="bg-white p-6 rounded-2xl shadow-md border border-gray-100 flex flex-col items-center">
              <h3 className="text-xl font-bold text-gray-800 mb-4">Fast Payment</h3>
              <div className="bg-gray-100 p-2 rounded-xl mb-4 border border-gray-200">
                <img src="https://api.qrserver.com/v1/create-qr-code/?size=150x150&data=https://shewa-hotel.com/pay" alt="Payment QR Code" className="w-32 h-32 rounded-lg" />
              </div>
              <p className="text-sm text-gray-500 font-medium">Scan to pay securely</p>
            </div>
          </div>
        </div>
      </section>
      
      {/* Footer CTA */}
      <section className="bg-gray-900 py-20 text-center px-4">
        <h2 className="text-3xl md:text-4xl font-bold text-white mb-6">Ready for an unforgettable stay?</h2>
        <p className="text-gray-400 mb-10 max-w-2xl mx-auto">Book directly with us for the best rates and exclusive complimentary perks during your visit.</p>
        <button 
          onClick={() => navigate('/booking')}
          className="px-8 py-3 bg-blue-600 hover:bg-blue-700 text-white font-bold rounded-lg transition-colors shadow-lg shadow-blue-600/30"
        >
          Reserve Your Room Now
        </button>
      </section>
    </div>
  );
};

export default Home;
