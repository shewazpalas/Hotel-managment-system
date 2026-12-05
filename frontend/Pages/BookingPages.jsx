import React, { useState, useEffect, useCallback } from 'react';
import { useNavigate } from 'react-router-dom';
import {
  Calendar,
  Bed,
  CreditCard,
  CheckCircle2,
  ShieldCheck,
  Receipt,
  X,
  Printer,
  Phone,
  Check,
  CalendarClock,
  Pencil,
  Trash2,
} from 'lucide-react';
import RoomApi from '../Api/RoomApi';
import BookingApi from '../Api/BookingApi';

const BookingPage = ({ token }) => {
  const navigate = useNavigate();
  const [rooms, setRooms] = useState([]);
  const [checkInDate, setCheckInDate] = useState('');
  const [checkOutDate, setCheckOutDate] = useState('');
  const [selectedRoomId, setSelectedRoomId] = useState('');
  const [paymentMethod, setPaymentMethod] = useState('');
  const [error, setError] = useState('');
  const [success, setSuccess] = useState('');

  useEffect(() => {
    RoomApi.getRooms()
      .then((data) => {
        setRooms(data.filter((r) => r.isAvailable));
      })
      .catch((err) => console.error(err));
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
    if (!paymentMethod) {
      setError('Please select a payment method.');
      return;
    }

    try {
      await BookingApi.createBooking(
        {
          roomId: selectedRoomId,
          checkInDate,
          checkOutDate,
          paymentMethod,
        },
        token
      );

      setSuccess('Your room has been booked successfully!');
      setRooms((prev) => prev.filter((r) => r.id !== selectedRoomId));
      setSelectedRoomId('');
      setCheckInDate('');
      setCheckOutDate('');
      setPaymentMethod('');
    } catch (err) {
      setError(err.message);
    }
  };

  return (
    <div className="min-h-screen bg-gray-100 py-12 px-4 sm:px-6 lg:px-8">
      <div className="max-w-3xl mx-auto">
        <button
          onClick={() => navigate('/')}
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
              <h3 className="text-2xl font-bold text-gray-900 mb-2">Booking Submitted!</h3>
              <p className="text-gray-600 mb-8">
                Your room has been booked successfully and is awaiting admin approval.
              </p>
              <button
                onClick={() => navigate('/')}
                className="bg-blue-600 hover:bg-blue-700 text-white font-medium rounded-lg px-8 py-3 transition duration-200"
              >
                Return to Home
              </button>
            </div>
          ) : (
            <form onSubmit={handleBookRoom} className="space-y-8 animate-fade-in">
              <div className="grid grid-cols-1 md:grid-cols-2 gap-6">
                <div className="flex flex-col">
                  <label htmlFor="checkInDate" className="text-sm font-medium text-gray-700 mb-1.5">
                    Check-in Date
                  </label>
                  <input
                    type="date"
                    required
                    id="checkInDate"
                    value={checkInDate}
                    onChange={(e) => setCheckInDate(e.target.value)}
                    className="border border-gray-300 p-3 rounded-lg focus:outline-none focus:ring-2 focus:ring-blue-500 focus:border-blue-500 transition-shadow"
                  />
                </div>
                <div className="flex flex-col">
                  <label htmlFor="checkOutDate" className="text-sm font-medium text-gray-700 mb-1.5">
                    Check-out Date
                  </label>
                  <input
                    type="date"
                    required
                    id="checkOutDate"
                    value={checkOutDate}
                    onChange={(e) => setCheckOutDate(e.target.value)}
                    className="border border-gray-300 p-3 rounded-lg focus:outline-none focus:ring-2 focus:ring-blue-500 focus:border-blue-500 transition-shadow"
                  />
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
                    {rooms.map((room) => (
                      <div
                        key={room.id}
                        onClick={() => setSelectedRoomId(room.id)}
                        className={`p-4 rounded-xl border-2 cursor-pointer transition-all ${
                          selectedRoomId === room.id
                            ? 'border-blue-600 bg-blue-50 shadow-md'
                            : 'border-gray-200 hover:border-blue-300'
                        }`}
                      >
                        <div className="flex justify-between items-center mb-2">
                          <h4 className="font-bold text-gray-900 capitalize">{room.type} Room</h4>
                          <span className="bg-white text-blue-700 font-bold px-2 py-1 rounded text-sm border border-blue-100">
                            ${room.price}
                          </span>
                        </div>
                        <p className="text-gray-500 text-sm">Room #{room.roomNumber}</p>
                      </div>
                    ))}
                  </div>
                )}
              </div>

              <div>
                <label className="text-sm font-medium text-gray-700 mb-3 block">Select Payment Method</label>
                <div className="grid grid-cols-1 md:grid-cols-3 gap-4">
                  {['Pay at Hotel', 'Chapa', 'Telebirr'].map((method) => (
                    <div
                      key={method}
                      onClick={() => setPaymentMethod(method)}
                      className={`p-4 rounded-xl border-2 cursor-pointer transition-all flex items-center justify-center ${
                        paymentMethod === method
                          ? 'border-blue-600 bg-blue-50 shadow-md'
                          : 'border-gray-200 hover:border-blue-300'
                      }`}
                    >
                      <span className={`font-bold ${paymentMethod === method ? 'text-blue-700' : 'text-gray-700'}`}>
                        {method}
                      </span>
                    </div>
                  ))}
                </div>
              </div>

              {error && (
                <div className="p-4 bg-red-50 text-red-700 text-sm rounded-xl border border-red-200">{error}</div>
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

const MyBookingsPage = ({ token }) => {
  const [bookings, setBookings] = useState([]);
  const [loading, setLoading] = useState(true);
  const [error, setError] = useState('');
  const [processingPayment, setProcessingPayment] = useState(false);

  // Payment Modal state
  const [payingBooking, setPayingBooking] = useState(null);
  const [paymentMethod, setPaymentMethod] = useState('CHAPA');
  const [paymentPhone, setPaymentPhone] = useState('');

  // Receipt Modal state
  const [viewingReceipt, setViewingReceipt] = useState(null);

  const fetchBookings = useCallback(async () => {
    try {
      const data = await BookingApi.getMyBookings(token);
      setBookings(data);
    } catch (err) {
      setError(err.message);
    } finally {
      setLoading(false);
    }
  }, [token]);

  useEffect(() => {
    fetchBookings();
  }, [fetchBookings]);

  const handleOpenPayment = (booking) => {
    setPayingBooking(booking);
    setPaymentMethod('CHAPA');
    setPaymentPhone('');
  };

  const handleConfirmPayment = async (e) => {
    e.preventDefault();
    if (!payingBooking) return;

    setProcessingPayment(true);
    setError('');

    try {
      const generatedRef = `${paymentMethod}-${Date.now().toString().slice(-6)}`;
      const data = await BookingApi.payBooking(
        payingBooking.id,
        { paymentMethod, chapaRef: generatedRef },
        token
      );

      await fetchBookings();
      setPayingBooking(null);
      setViewingReceipt({
        ...payingBooking,
        paymentStatus: 'PAID',
        txRef: data.txRef || generatedRef,
        paidDate: new Date().toLocaleDateString(),
      });
    } catch (err) {
      setError(err.message);
    } finally {
      setProcessingPayment(false);
    }
  };

  if (loading) {
    return (
      <div className="min-h-screen flex justify-center items-center bg-gray-50">
        <div className="animate-spin rounded-full h-12 w-12 border-t-2 border-b-2 border-indigo-600"></div>
      </div>
    );
  }

  return (
    <div className="min-h-screen bg-gray-50 py-12 px-4 sm:px-6 lg:px-8">
      <div className="max-w-5xl mx-auto">
        <div className="flex flex-col sm:flex-row sm:items-center justify-between gap-4 mb-8">
          <div>
            <h1 className="text-3xl font-bold text-gray-900 tracking-tight">My Reservations</h1>
            <p className="text-gray-500 mt-1">Manage and view your hotel bookings, payments, and receipts.</p>
          </div>
        </div>

        {error && (
          <div className="mb-6 bg-red-50 text-red-600 p-4 rounded-xl border border-red-200 text-sm">{error}</div>
        )}

        {bookings.length === 0 ? (
          <div className="bg-white rounded-2xl shadow-sm border border-gray-100 p-12 text-center">
            <Calendar className="w-16 h-16 text-gray-300 mx-auto mb-4" />
            <h3 className="text-xl font-medium text-gray-900 mb-2">No bookings found</h3>
            <p className="text-gray-500">You haven&apos;t made any room reservations yet.</p>
          </div>
        ) : (
          <div className="grid grid-cols-1 md:grid-cols-2 lg:grid-cols-3 gap-6">
            {bookings.map((booking) => {
              const paymentStatus = booking.paymentStatus || 'UNPAID';
              const canPay = booking.status === 'CONFIRMED' && paymentStatus !== 'PAID';
              const isPaid = paymentStatus === 'PAID';
              const nights = Math.max(
                1,
                Math.ceil((new Date(booking.checkOutDate) - new Date(booking.checkInDate)) / (1000 * 60 * 60 * 24))
              );
              const amount = booking.totalAmount > 0 ? booking.totalAmount : booking.room?.price * nights;

              return (
                <div
                  key={booking.id}
                  className="bg-white rounded-2xl shadow-sm border border-gray-100 overflow-hidden hover:shadow-md transition-all flex flex-col justify-between"
                >
                  <div>
                    <div className="bg-slate-900 p-4 text-white flex justify-between items-center">
                      <span className="font-semibold flex items-center gap-2 text-sm">
                        <Bed size={16} className="text-indigo-400" />
                        Room #{booking.room?.roomNumber}
                      </span>
                      <span
                        className={`px-2.5 py-0.5 rounded-full text-xs font-bold uppercase tracking-wider ${
                          booking.status === 'CONFIRMED'
                            ? 'bg-emerald-500/20 text-emerald-300 border border-emerald-500/30'
                            : booking.status === 'PENDING'
                            ? 'bg-amber-500/20 text-amber-300 border border-amber-500/30'
                            : 'bg-rose-500/20 text-rose-300 border border-rose-500/30'
                        }`}
                      >
                        {booking.status}
                      </span>
                    </div>

                    <div className="p-5 space-y-3.5">
                      <div className="flex justify-between items-center text-sm border-b pb-3 border-gray-100">
                        <span className="text-gray-500">Room Type</span>
                        <span className="font-semibold text-gray-800 capitalize">{booking.room?.type}</span>
                      </div>

                      <div className="flex justify-between items-center text-sm border-b pb-3 border-gray-100">
                        <span className="text-gray-500">Duration</span>
                        <span className="font-medium text-gray-700">
                          {nights} {nights === 1 ? 'Night' : 'Nights'}
                        </span>
                      </div>

                      <div className="flex justify-between items-center text-sm border-b pb-3 border-gray-100">
                        <span className="text-gray-500">Total Charges</span>
                        <span className="font-bold text-gray-900 font-mono text-base">
                          ETB {Number(amount).toFixed(2)}
                        </span>
                      </div>

                      <div className="flex justify-between items-center text-sm">
                        <span className="text-gray-500">Payment Status</span>
                        <span
                          className={`px-2.5 py-0.5 rounded-full text-xs font-bold uppercase tracking-wider ${
                            isPaid
                              ? 'bg-emerald-100 text-emerald-700 border border-emerald-200'
                              : 'bg-amber-100 text-amber-700 border border-amber-200'
                          }`}
                        >
                          {paymentStatus}
                        </span>
                      </div>

                      <div className="grid grid-cols-2 gap-2 pt-2 text-xs text-gray-600 bg-gray-50 p-2.5 rounded-xl border border-gray-100">
                        <div>
                          <div className="text-gray-400 font-semibold mb-0.5">CHECK-IN</div>
                          <div className="font-medium text-gray-800">
                            {new Date(booking.checkInDate).toLocaleDateString()}
                          </div>
                        </div>
                        <div>
                          <div className="text-gray-400 font-semibold mb-0.5">CHECK-OUT</div>
                          <div className="font-medium text-gray-800">
                            {new Date(booking.checkOutDate).toLocaleDateString()}
                          </div>
                        </div>
                      </div>
                    </div>
                  </div>

                  <div className="p-5 pt-0">
                    {canPay && (
                      <button
                        onClick={() => handleOpenPayment(booking)}
                        className="w-full flex items-center justify-center gap-2 bg-indigo-600 hover:bg-indigo-700 text-white font-semibold py-2.5 rounded-xl transition-all shadow-sm hover:shadow"
                      >
                        <CreditCard size={16} /> Pay via Chapa / Telebirr
                      </button>
                    )}

                    {isPaid && (
                      <button
                        onClick={() => setViewingReceipt({ ...booking, amount })}
                        className="w-full flex items-center justify-center gap-2 bg-slate-100 hover:bg-slate-200 text-slate-700 font-semibold py-2.5 rounded-xl transition-all border border-slate-200 text-sm"
                      >
                        <Receipt size={16} /> View Receipt & Invoice
                      </button>
                    )}

                    {!canPay && !isPaid && (
                      <div className="text-center py-2 text-xs text-slate-400 italic">
                        {booking.status === 'PENDING' ? 'Awaiting booking confirmation to pay' : 'Booking closed'}
                      </div>
                    )}
                  </div>
                </div>
              );
            })}
          </div>
        )}

        {/* PAYMENT GATEWAY MODAL */}
        {payingBooking && (
          <div className="fixed inset-0 bg-slate-900/60 backdrop-blur-sm z-50 flex items-center justify-center p-4">
            <div className="bg-white rounded-2xl max-w-md w-full p-6 shadow-2xl border border-slate-100 animate-scale-up">
              <div className="flex justify-between items-center mb-4 pb-3 border-b border-slate-100">
                <div>
                  <h3 className="font-bold text-slate-900 text-lg flex items-center gap-2">
                    <ShieldCheck className="text-indigo-600" size={20} /> Secure Checkout
                  </h3>
                  <p className="text-xs text-slate-500 mt-0.5">Pay for Room #{payingBooking.room?.roomNumber}</p>
                </div>
                <button
                  onClick={() => setPayingBooking(null)}
                  className="text-slate-400 hover:text-slate-600 p-1 rounded-lg hover:bg-slate-100"
                >
                  <X size={18} />
                </button>
              </div>

              <form onSubmit={handleConfirmPayment} className="space-y-4">
                <div>
                  <label className="block text-xs font-semibold uppercase tracking-wider text-slate-500 mb-2">
                    Select Payment Gateway
                  </label>
                  <div className="grid grid-cols-2 gap-3">
                    <div
                      onClick={() => setPaymentMethod('CHAPA')}
                      className={`cursor-pointer border-2 rounded-xl p-3 flex flex-col items-center justify-center text-center transition-all ${
                        paymentMethod === 'CHAPA'
                          ? 'border-indigo-600 bg-indigo-50/50 shadow-sm'
                          : 'border-slate-200 hover:border-slate-300'
                      }`}
                    >
                      <span className="font-bold text-sm text-indigo-900 flex items-center gap-1">Chapa</span>
                      <span className="text-[11px] text-slate-500 mt-0.5">Cards & Bank Transfer</span>
                    </div>

                    <div
                      onClick={() => setPaymentMethod('TELEBIRR')}
                      className={`cursor-pointer border-2 rounded-xl p-3 flex flex-col items-center justify-center text-center transition-all ${
                        paymentMethod === 'TELEBIRR'
                          ? 'border-indigo-600 bg-indigo-50/50 shadow-sm'
                          : 'border-slate-200 hover:border-slate-300'
                      }`}
                    >
                      <span className="font-bold text-sm text-emerald-800 flex items-center gap-1">Telebirr</span>
                      <span className="text-[11px] text-slate-500 mt-0.5">Mobile Money Quick Pay</span>
                    </div>
                  </div>
                </div>

                {paymentMethod === 'TELEBIRR' && (
                  <div>
                    <label className="block text-xs font-semibold uppercase tracking-wider text-slate-500 mb-1.5">
                      Telebirr Phone Number
                    </label>
                    <div className="relative">
                      <Phone className="absolute left-3 top-1/2 -translate-y-1/2 text-slate-400" size={16} />
                      <input
                        type="tel"
                        value={paymentPhone}
                        onChange={(e) => setPaymentPhone(e.target.value)}
                        placeholder="09XXXXXXXX"
                        className="w-full pl-9 pr-4 py-2 text-sm bg-slate-50 border border-slate-200 rounded-xl focus:outline-none focus:ring-2 focus:ring-indigo-500/20 focus:border-indigo-500"
                        required
                      />
                    </div>
                  </div>
                )}

                <div className="bg-slate-50 p-4 rounded-xl border border-slate-100 space-y-1.5">
                  <div className="flex justify-between text-xs text-slate-500">
                    <span>Room Charges</span>
                    <span>ETB {Number(payingBooking.totalAmount || payingBooking.room?.price || 0).toFixed(2)}</span>
                  </div>
                  <div className="flex justify-between text-xs text-slate-500">
                    <span>Processing Fee (Gateway)</span>
                    <span className="text-emerald-600 font-medium">Free</span>
                  </div>
                  <div className="border-t border-slate-200/60 pt-2 flex justify-between font-bold text-slate-800 text-sm">
                    <span>Grand Total</span>
                    <span className="text-indigo-600 font-mono">
                      ETB {Number(payingBooking.totalAmount || payingBooking.room?.price || 0).toFixed(2)}
                    </span>
                  </div>
                </div>

                <div className="flex gap-3 pt-2">
                  <button
                    type="button"
                    onClick={() => setPayingBooking(null)}
                    className="flex-1 py-2.5 rounded-xl border border-slate-200 text-sm font-semibold text-slate-600 hover:bg-slate-50"
                  >
                    Cancel
                  </button>
                  <button
                    type="submit"
                    disabled={processingPayment}
                    className="flex-1 py-2.5 rounded-xl bg-indigo-600 hover:bg-indigo-700 disabled:opacity-60 text-white text-sm font-semibold transition-all shadow-sm flex items-center justify-center gap-2"
                  >
                    {processingPayment ? (
                      <>
                        <div className="w-4 h-4 border-2 border-white border-t-transparent rounded-full animate-spin" />
                        Verifying...
                      </>
                    ) : (
                      <>
                        <Check size={16} /> Pay Now
                      </>
                    )}
                  </button>
                </div>
              </form>
            </div>
          </div>
        )}

        {/* INVOICE / RECEIPT MODAL */}
        {viewingReceipt && (
          <div className="fixed inset-0 bg-slate-900/60 backdrop-blur-sm z-50 flex items-center justify-center p-4">
            <div className="bg-white rounded-2xl max-w-lg w-full p-6 shadow-2xl border border-slate-100 animate-scale-up">
              <div className="flex justify-between items-center mb-4 pb-3 border-b border-slate-100">
                <div className="flex items-center gap-2 text-emerald-600 font-bold">
                  <CheckCircle2 size={22} />
                  <span>Payment Receipt & Invoice</span>
                </div>
                <button
                  onClick={() => setViewingReceipt(null)}
                  className="text-slate-400 hover:text-slate-600 p-1 rounded-lg hover:bg-slate-100"
                >
                  <X size={18} />
                </button>
              </div>

              <div id="receipt-content" className="border border-slate-200 p-6 rounded-xl bg-slate-50/50 space-y-4">
                <div className="text-center pb-3 border-b border-slate-200">
                  <h3 className="text-xl font-extrabold text-slate-800 tracking-tight">SHEWA HOTEL & RESORT</h3>
                  <p className="text-xs text-slate-400">Official Guest Booking Invoice</p>
                </div>

                <div className="grid grid-cols-2 gap-3 text-xs">
                  <div>
                    <span className="text-slate-400 block font-semibold">RESERVATION ID</span>
                    <span className="font-mono text-slate-700">#{viewingReceipt.id?.slice(0, 10)}</span>
                  </div>
                  <div>
                    <span className="text-slate-400 block font-semibold">PAYMENT REF</span>
                    <span className="font-mono text-slate-700">
                      {viewingReceipt.txRef || viewingReceipt.invoice?.chapaRef || 'CHAPA-SUCCESS'}
                    </span>
                  </div>
                  <div>
                    <span className="text-slate-400 block font-semibold">ROOM NUMBER</span>
                    <span className="font-bold text-slate-800">Room #{viewingReceipt.room?.roomNumber}</span>
                  </div>
                  <div>
                    <span className="text-slate-400 block font-semibold">ROOM TYPE</span>
                    <span className="capitalize text-slate-700">{viewingReceipt.room?.type}</span>
                  </div>
                </div>

                <div className="border-t border-slate-200 pt-3 space-y-2 text-xs">
                  <div className="flex justify-between text-slate-600">
                    <span>Check-in Date:</span>
                    <span>{new Date(viewingReceipt.checkInDate).toLocaleDateString()}</span>
                  </div>
                  <div className="flex justify-between text-slate-600">
                    <span>Check-out Date:</span>
                    <span>{new Date(viewingReceipt.checkOutDate).toLocaleDateString()}</span>
                  </div>
                  <div className="flex justify-between font-bold text-sm text-slate-900 border-t border-slate-200 pt-2">
                    <span>Grand Total Paid:</span>
                    <span className="text-emerald-600">
                      ETB{' '}
                      {Number(
                        viewingReceipt.totalAmount || viewingReceipt.amount || viewingReceipt.room?.price || 0
                      ).toFixed(2)}
                    </span>
                  </div>
                </div>
              </div>

              <div className="flex gap-3 pt-4">
                <button
                  type="button"
                  onClick={() => setViewingReceipt(null)}
                  className="flex-1 py-2.5 rounded-xl border border-slate-200 text-sm font-semibold text-slate-600 hover:bg-slate-50"
                >
                  Close
                </button>
                <button
                  type="button"
                  onClick={() => window.print()}
                  className="flex-1 py-2.5 rounded-xl bg-slate-900 hover:bg-slate-800 text-white text-sm font-semibold transition-all shadow-sm flex items-center justify-center gap-2"
                >
                  <Printer size={16} /> Print Receipt
                </button>
              </div>
            </div>
          </div>
        )}
      </div>
    </div>
  );
};

const AdminBookingsPage = ({ token, onNotify }) => {
  const [bookingsList, setBookingsList] = useState([]);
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

  const loadBookings = useCallback(async () => {
    try {
      const data = await BookingApi.getAdminBookings(token);
      setBookingsList(data);
    } catch (err) {
      console.error(err);
    }
  }, [token]);

  useEffect(() => {
    loadBookings();
  }, [loadBookings]);

  const handleUpdateBookingStatus = async (id, status) => {
    try {
      await BookingApi.updateBookingStatus(id, status, token);
      notify(`Booking ${status.toLowerCase()} successfully`);
      loadBookings();
    } catch (err) {
      notify(err.message || 'Failed to update booking', true);
    }
  };

  const handleDeleteBooking = async (id) => {
    if (!window.confirm('Delete this booking?')) return;
    try {
      await BookingApi.deleteBooking(id, token);
      notify('Booking deleted.');
      loadBookings();
    } catch (err) {
      notify(err.message || 'Failed to delete booking', true);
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
      <div className="bg-white rounded-2xl shadow-sm border border-slate-100 overflow-hidden flex flex-col h-[calc(100vh-140px)] min-h-[400px]">
        <div className="px-6 py-5 border-b border-slate-100 bg-slate-50/50 flex justify-between items-center">
          <h3 className="font-semibold text-slate-800 flex items-center gap-2">
            <CalendarClock size={18} className="text-indigo-500" /> Room Bookings
          </h3>
        </div>

        <div className="flex-1 overflow-x-auto overflow-y-auto">
          <table className="min-w-full divide-y divide-slate-200">
            <thead className="bg-slate-50 sticky top-0 z-10 shadow-sm">
              <tr>
                <th className="px-6 py-4 text-left text-xs font-bold text-slate-500 uppercase tracking-wider">Date</th>
                <th className="px-6 py-4 text-left text-xs font-bold text-slate-500 uppercase tracking-wider">
                  Customer
                </th>
                <th className="px-6 py-4 text-left text-xs font-bold text-slate-500 uppercase tracking-wider">Room</th>
                <th className="px-6 py-4 text-left text-xs font-bold text-slate-500 uppercase tracking-wider">Dates</th>
                <th className="px-6 py-4 text-left text-xs font-bold text-slate-500 uppercase tracking-wider">
                  Status
                </th>
                <th className="px-6 py-4 text-right text-xs font-bold text-slate-500 uppercase tracking-wider">
                  Actions
                </th>
              </tr>
            </thead>
            <tbody className="bg-white divide-y divide-slate-100">
              {bookingsList.length === 0 ? (
                <tr>
                  <td colSpan="6" className="px-6 py-12 text-center text-slate-500">
                    <CalendarClock size={48} className="mx-auto mb-4 opacity-20" />
                    No bookings found.
                  </td>
                </tr>
              ) : (
                bookingsList.map((booking) => (
                  <tr key={booking.id} className="hover:bg-slate-50 transition-colors group">
                    <td className="px-6 py-4 whitespace-nowrap text-sm font-medium text-slate-700">
                      {new Date(booking.createdAt).toLocaleDateString()}
                    </td>
                    <td className="px-6 py-4 whitespace-nowrap text-sm text-slate-600">{booking.user?.name}</td>
                    <td className="px-6 py-4 whitespace-nowrap text-sm text-slate-600">
                      #{booking.room?.roomNumber} ({booking.room?.type})
                    </td>
                    <td className="px-6 py-4 whitespace-nowrap text-sm text-slate-600">
                      {new Date(booking.checkInDate).toLocaleDateString()} to{' '}
                      {new Date(booking.checkOutDate).toLocaleDateString()}
                    </td>
                    <td className="px-6 py-4 whitespace-nowrap">
                      <span
                        className={`inline-flex items-center px-2.5 py-1 rounded-full text-xs font-bold ${
                          booking.status === 'PENDING'
                            ? 'bg-amber-100 text-amber-700'
                            : booking.status === 'CONFIRMED'
                            ? 'bg-emerald-100 text-emerald-700'
                            : 'bg-rose-100 text-rose-700'
                        }`}
                      >
                        {booking.status}
                      </span>
                    </td>
                    <td className="px-6 py-4 whitespace-nowrap text-right text-sm font-medium">
                      <div className="flex justify-end gap-2 items-center">
                        {booking.status === 'PENDING' && (
                          <>
                            <button
                              onClick={() => handleUpdateBookingStatus(booking.id, 'CONFIRMED')}
                              className="text-emerald-600 hover:text-emerald-900 bg-emerald-50 px-3 py-1 rounded-md transition-colors"
                            >
                              Approve
                            </button>
                            <button
                              onClick={() => handleUpdateBookingStatus(booking.id, 'REJECTED')}
                              className="text-rose-600 hover:text-rose-900 bg-rose-50 px-3 py-1 rounded-md transition-colors"
                            >
                              Reject
                            </button>
                          </>
                        )}
                        <div className="flex gap-1 ml-2 border-l border-slate-200 pl-2">
                          <button
                            onClick={() => {
                              const newStatus = window.prompt(
                                'Enter new status (PENDING, CONFIRMED, CANCELLED, REJECTED):',
                                booking.status
                              );
                              if (newStatus && newStatus !== booking.status) {
                                handleUpdateBookingStatus(booking.id, newStatus.toUpperCase());
                              }
                            }}
                            className="text-slate-400 hover:text-indigo-600 transition-colors"
                            title="Edit Status"
                          >
                            <Pencil size={16} />
                          </button>
                          <button
                            onClick={() => handleDeleteBooking(booking.id)}
                            className="text-slate-400 hover:text-rose-600 transition-colors"
                            title="Delete Booking"
                          >
                            <Trash2 size={16} />
                          </button>
                        </div>
                      </div>
                    </td>
                  </tr>
                ))
              )}
            </tbody>
          </table>
        </div>
      </div>
    </div>
  );
};

BookingPage.BookingPage = BookingPage;
BookingPage.MyBookingsPage = MyBookingsPage;
BookingPage.AdminBookingsPage = AdminBookingsPage;

export default BookingPage;

