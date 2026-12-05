import React from 'react';
import { Shield, Star, Users, Clock } from 'lucide-react';

const AboutUs = () => {
  return (
    <div className="min-h-screen bg-white">
      {/* Hero */}
      <div className="relative bg-gray-900 h-[60vh] flex items-center justify-center">
        <div className="absolute inset-0 opacity-40 bg-[url('https://images.unsplash.com/photo-1566073771259-6a8506099945?ixlib=rb-4.0.3&auto=format&fit=crop&w=1920&q=80')] bg-cover bg-center"></div>
        <div className="absolute inset-0 bg-gradient-to-t from-gray-900 to-transparent"></div>
        <div className="relative z-10 text-center px-4">
          <h1 className="text-5xl md:text-6xl font-bold text-white mb-4">About Shewa Hotel</h1>
          <p className="text-xl text-gray-300 max-w-2xl mx-auto">A legacy of luxury, comfort, and exceptional hospitality since 1995.</p>
        </div>
      </div>

      {/* Story Section */}
      <div className="py-20 px-4 max-w-7xl mx-auto">
        <div className="grid grid-cols-1 md:grid-cols-2 gap-16 items-center">
          <div>
            <h2 className="text-3xl font-bold text-gray-900 mb-6">Our Story</h2>
            <div className="w-20 h-1 bg-blue-600 mb-8"></div>
            <p className="text-gray-600 mb-6 leading-relaxed text-lg">
              Founded in the heart of Addis Ababa, Shewa Hotel began with a simple vision: to provide a sanctuary of luxury and peace for travelers from around the globe. Over the decades, we have grown from a boutique establishment into one of the city's most premier hospitality destinations.
            </p>
            <p className="text-gray-600 leading-relaxed text-lg">
              Our commitment to excellence is reflected in every detail—from our elegantly appointed rooms and suites to our world-class dining and spa facilities. We believe that true hospitality is about creating memorable experiences that our guests will cherish for a lifetime.
            </p>
          </div>
          <div className="relative">
            <div className="absolute -inset-4 bg-blue-50 rounded-3xl transform rotate-3"></div>
            <img 
              src="https://images.unsplash.com/photo-1542314831-c6a4d14d8c53?ixlib=rb-4.0.3&auto=format&fit=crop&w=800&q=80" 
              alt="Hotel Lobby" 
              className="relative rounded-3xl shadow-xl w-full h-auto object-cover aspect-[4/3]"
            />
          </div>
        </div>
      </div>

      {/* Values Section */}
      <div className="bg-gray-50 py-20 px-4 border-y border-gray-100">
        <div className="max-w-7xl mx-auto">
          <div className="text-center mb-16">
            <h2 className="text-3xl font-bold text-gray-900 mb-4">Why Choose Us</h2>
            <div className="w-20 h-1 bg-blue-600 mx-auto"></div>
          </div>
          
          <div className="grid grid-cols-1 md:grid-cols-4 gap-8">
            <div className="bg-white p-8 rounded-2xl shadow-sm text-center hover:shadow-md transition-shadow border border-gray-100">
              <div className="w-16 h-16 bg-blue-50 text-blue-600 rounded-full flex items-center justify-center mx-auto mb-6">
                <Star size={32} />
              </div>
              <h3 className="text-xl font-bold text-gray-900 mb-3">5-Star Quality</h3>
              <p className="text-gray-500">Uncompromising standards in every aspect of your stay.</p>
            </div>
            
            <div className="bg-white p-8 rounded-2xl shadow-sm text-center hover:shadow-md transition-shadow border border-gray-100">
              <div className="w-16 h-16 bg-blue-50 text-blue-600 rounded-full flex items-center justify-center mx-auto mb-6">
                <Users size={32} />
              </div>
              <h3 className="text-xl font-bold text-gray-900 mb-3">Expert Staff</h3>
              <p className="text-gray-500">Dedicated professionals trained to anticipate your needs.</p>
            </div>
            
            <div className="bg-white p-8 rounded-2xl shadow-sm text-center hover:shadow-md transition-shadow border border-gray-100">
              <div className="w-16 h-16 bg-blue-50 text-blue-600 rounded-full flex items-center justify-center mx-auto mb-6">
                <Shield size={32} />
              </div>
              <h3 className="text-xl font-bold text-gray-900 mb-3">Secure & Safe</h3>
              <p className="text-gray-500">Your privacy and security are our top priorities.</p>
            </div>
            
            <div className="bg-white p-8 rounded-2xl shadow-sm text-center hover:shadow-md transition-shadow border border-gray-100">
              <div className="w-16 h-16 bg-blue-50 text-blue-600 rounded-full flex items-center justify-center mx-auto mb-6">
                <Clock size={32} />
              </div>
              <h3 className="text-xl font-bold text-gray-900 mb-3">24/7 Service</h3>
              <p className="text-gray-500">Round-the-clock room service and concierge assistance.</p>
            </div>
          </div>
        </div>
      </div>
    </div>
  );
};

export default AboutUs;
