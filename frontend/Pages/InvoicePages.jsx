import React, { useState, useEffect, useCallback } from 'react';
import { Receipt, Search, Plus, CheckCircle, AlertCircle, X } from 'lucide-react';
import InvoiceApi from '../Api/InvoiceApi';
import BookingApi from '../Api/BookingApi';

const AdminInvoicesPage = ({ token, onNotify }) => {
  const [invoicesList, setInvoicesList] = useState([]);
  const [bookingsList, setBookingsList] = useState([]);
  const [invoiceSearchQuery, setInvoiceSearchQuery] = useState('');
  const [showInvoiceModal, setShowInvoiceModal] = useState(false);
  const [newInvoiceBookingId, setNewInvoiceBookingId] = useState('');
  const [newInvoiceRoomCharges, setNewInvoiceRoomCharges] = useState('');
  const [newInvoicePosCharges, setNewInvoicePosCharges] = useState('0');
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

  const loadInvoices = useCallback(async () => {
    try {
      const data = await InvoiceApi.getInvoices(token);
      setInvoicesList(data);
    } catch (err) {
      console.error(err);
    }
  }, [token]);

  const loadBookings = useCallback(async () => {
    try {
      const data = await BookingApi.getAdminBookings(token);
      setBookingsList(data);
    } catch (err) {
      console.error(err);
    }
  }, [token]);

  useEffect(() => {
    loadInvoices();
    loadBookings();
  }, [loadInvoices, loadBookings]);

  const handlePayInvoice = async (invoiceId) => {
    try {
      await InvoiceApi.payInvoice(invoiceId, { chapaRef: `CHAPA-${Date.now()}` }, token);
      notify('Invoice marked as PAID successfully!');
      loadInvoices();
      loadBookings();
    } catch (err) {
      notify(err.message || 'Failed to update invoice payment status', true);
    }
  };

  const handleCreateInvoice = async (e) => {
    e.preventDefault();
    if (!newInvoiceBookingId) {
      notify('Please select a booking', true);
      return;
    }

    const roomChg = parseFloat(newInvoiceRoomCharges) || 0;
    const posChg = parseFloat(newInvoicePosCharges) || 0;
    const grand = roomChg + posChg;

    try {
      await InvoiceApi.createInvoice(
        {
          bookingId: newInvoiceBookingId,
          totalRoomCharges: roomChg,
          totalPOSCharges: posChg,
          grandTotal: grand,
        },
        token
      );
      notify('Invoice generated successfully!');
      setShowInvoiceModal(false);
      setNewInvoiceBookingId('');
      setNewInvoiceRoomCharges('');
      setNewInvoicePosCharges('0');
      loadInvoices();
    } catch (err) {
      notify(err.message || 'Failed to generate invoice', true);
    }
  };

  return (
    <div className="space-y-6 animate-fade-in">
      {localNotice && (
        <div
          className={`p-3 rounded-xl text-sm ${
            localNotice.isError ? 'bg-rose-50 text-rose-800' : 'bg-emerald-50 text-emerald-800'
          }`}
        >
          {localNotice.text}
        </div>
      )}

      {/* Header & Controls */}
      <div className="flex flex-col sm:flex-row justify-between items-start sm:items-center gap-4 bg-white p-6 rounded-2xl border border-slate-100 shadow-sm">
        <div>
          <h3 className="text-xl font-bold text-slate-800 flex items-center gap-2">
            <Receipt className="text-indigo-600" size={24} /> Invoices & Billing
          </h3>
          <p className="text-sm text-slate-500 mt-0.5">
            Track guest invoices, room charges, and payment statuses
          </p>
        </div>
        <div className="flex items-center gap-3 w-full sm:w-auto">
          <div className="relative flex-1 sm:w-64">
            <Search className="absolute left-3 top-1/2 -translate-y-1/2 text-slate-400" size={16} />
            <input
              type="text"
              placeholder="Search invoices..."
              value={invoiceSearchQuery}
              onChange={(e) => setInvoiceSearchQuery(e.target.value)}
              className="w-full pl-9 pr-4 py-2 text-sm bg-slate-50 border border-slate-200 rounded-xl focus:outline-none focus:ring-2 focus:ring-indigo-500/20 focus:border-indigo-500 transition-all"
            />
          </div>
          <button
            onClick={() => setShowInvoiceModal(true)}
            className="flex items-center gap-2 bg-indigo-600 hover:bg-indigo-700 text-white px-4 py-2 rounded-xl text-sm font-semibold transition-all shadow-sm hover:shadow shrink-0"
          >
            <Plus size={16} /> Generate Invoice
          </button>
        </div>
      </div>

      {/* Invoice Quick Metrics */}
      <div className="grid grid-cols-1 sm:grid-cols-3 gap-4">
        <div className="bg-white p-5 rounded-2xl border border-slate-100 shadow-sm flex items-center gap-4">
          <div className="w-12 h-12 rounded-xl bg-indigo-50 text-indigo-600 flex items-center justify-center font-bold">
            <Receipt size={22} />
          </div>
          <div>
            <p className="text-xs font-semibold uppercase tracking-wider text-slate-400">Total Invoices</p>
            <p className="text-2xl font-bold text-slate-800">{invoicesList.length}</p>
          </div>
        </div>
        <div className="bg-white p-5 rounded-2xl border border-slate-100 shadow-sm flex items-center gap-4">
          <div className="w-12 h-12 rounded-xl bg-emerald-50 text-emerald-600 flex items-center justify-center font-bold">
            <CheckCircle size={22} />
          </div>
          <div>
            <p className="text-xs font-semibold uppercase tracking-wider text-slate-400">Paid Invoices</p>
            <p className="text-2xl font-bold text-emerald-600">{invoicesList.filter((i) => i.isPaid).length}</p>
          </div>
        </div>
        <div className="bg-white p-5 rounded-2xl border border-slate-100 shadow-sm flex items-center gap-4">
          <div className="w-12 h-12 rounded-xl bg-amber-50 text-amber-600 flex items-center justify-center font-bold">
            <AlertCircle size={22} />
          </div>
          <div>
            <p className="text-xs font-semibold uppercase tracking-wider text-slate-400">Pending Invoices</p>
            <p className="text-2xl font-bold text-amber-600">{invoicesList.filter((i) => !i.isPaid).length}</p>
          </div>
        </div>
      </div>

      {/* Invoices Table */}
      <div className="bg-white rounded-2xl border border-slate-100 shadow-sm overflow-hidden">
        <div className="overflow-x-auto">
          <table className="w-full text-left text-sm">
            <thead className="bg-slate-50/80 border-b border-slate-100 text-xs font-semibold text-slate-500 uppercase tracking-wider">
              <tr>
                <th className="px-6 py-4">Invoice ID</th>
                <th className="px-6 py-4">Guest</th>
                <th className="px-6 py-4">Room</th>
                <th className="px-6 py-4">Room Chg</th>
                <th className="px-6 py-4">POS / Extra</th>
                <th className="px-6 py-4">Grand Total</th>
                <th className="px-6 py-4">Status</th>
                <th className="px-6 py-4">Payment Ref</th>
                <th className="px-6 py-4 text-right">Actions</th>
              </tr>
            </thead>
            <tbody className="divide-y divide-slate-100 text-slate-700">
              {invoicesList
                .filter((inv) => {
                  if (!invoiceSearchQuery) return true;
                  const q = invoiceSearchQuery.toLowerCase();
                  return (
                    inv.id?.toLowerCase().includes(q) ||
                    inv.booking?.user?.name?.toLowerCase().includes(q) ||
                    inv.chapaRef?.toLowerCase().includes(q) ||
                    (inv.isPaid ? 'paid' : 'unpaid').includes(q)
                  );
                })
                .map((inv) => (
                  <tr key={inv.id} className="hover:bg-slate-50/60 transition-colors">
                    <td className="px-6 py-4 font-mono text-xs text-slate-500">#{inv.id.slice(0, 8)}...</td>
                    <td className="px-6 py-4 font-medium text-slate-900">{inv.booking?.user?.name || 'Guest'}</td>
                    <td className="px-6 py-4">
                      {inv.booking?.room?.roomNumber ? `Room ${inv.booking.room.roomNumber}` : 'N/A'}
                    </td>
                    <td className="px-6 py-4 font-mono">ETB {inv.totalRoomCharges?.toFixed(2)}</td>
                    <td className="px-6 py-4 font-mono">ETB {inv.totalPOSCharges?.toFixed(2)}</td>
                    <td className="px-6 py-4 font-mono font-bold text-slate-900">ETB {inv.grandTotal?.toFixed(2)}</td>
                    <td className="px-6 py-4">
                      <span
                        className={`inline-flex items-center gap-1.5 px-2.5 py-1 rounded-full text-xs font-semibold ${
                          inv.isPaid
                            ? 'bg-emerald-50 text-emerald-700 border border-emerald-200'
                            : 'bg-amber-50 text-amber-700 border border-amber-200'
                        }`}
                      >
                        <span className={`w-1.5 h-1.5 rounded-full ${inv.isPaid ? 'bg-emerald-500' : 'bg-amber-500'}`} />
                        {inv.isPaid ? 'PAID' : 'UNPAID'}
                      </span>
                    </td>
                    <td className="px-6 py-4 text-xs font-mono text-slate-500">{inv.chapaRef || '-'}</td>
                    <td className="px-6 py-4 text-right">
                      {!inv.isPaid ? (
                        <button
                          onClick={() => handlePayInvoice(inv.id)}
                          className="inline-flex items-center gap-1 px-3 py-1.5 bg-emerald-600 hover:bg-emerald-700 text-white rounded-lg text-xs font-medium transition-all shadow-sm"
                        >
                          <CheckCircle size={14} /> Mark Paid
                        </button>
                      ) : (
                        <span className="text-xs text-slate-400 font-medium">Completed</span>
                      )}
                    </td>
                  </tr>
                ))}
              {invoicesList.length === 0 && (
                <tr>
                  <td colSpan="9" className="px-6 py-12 text-center text-slate-400">
                    <Receipt className="mx-auto mb-2 opacity-30" size={36} />
                    <p className="font-medium text-slate-500">No invoices found</p>
                    <p className="text-xs text-slate-400 mt-1">Generate an invoice from an existing booking above</p>
                  </td>
                </tr>
              )}
            </tbody>
          </table>
        </div>
      </div>

      {/* Create Invoice Modal */}
      {showInvoiceModal && (
        <div className="fixed inset-0 bg-slate-900/50 backdrop-blur-sm z-50 flex items-center justify-center p-4">
          <div className="bg-white rounded-2xl max-w-lg w-full p-6 shadow-2xl border border-slate-100 animate-scale-up">
            <div className="flex justify-between items-center mb-5 pb-3 border-b border-slate-100">
              <h4 className="text-lg font-bold text-slate-800 flex items-center gap-2">
                <Receipt className="text-indigo-600" size={20} /> Generate Booking Invoice
              </h4>
              <button
                onClick={() => setShowInvoiceModal(false)}
                className="text-slate-400 hover:text-slate-600 p-1 rounded-lg hover:bg-slate-100"
              >
                <X size={18} />
              </button>
            </div>

            <form onSubmit={handleCreateInvoice} className="space-y-4">
              <div>
                <label className="block text-xs font-semibold uppercase tracking-wider text-slate-500 mb-1.5">
                  Select Confirmed Booking
                </label>
                <select
                  value={newInvoiceBookingId}
                  onChange={(e) => {
                    const bId = e.target.value;
                    setNewInvoiceBookingId(bId);
                    const bk = bookingsList.find((b) => b.id === bId);
                    if (bk) {
                      const nights = Math.max(
                        1,
                        Math.ceil((new Date(bk.checkOutDate) - new Date(bk.checkInDate)) / (1000 * 60 * 60 * 24))
                      );
                      const roomChg = bk.totalAmount > 0 ? bk.totalAmount : bk.room?.price * nights;
                      setNewInvoiceRoomCharges(roomChg.toString());
                    }
                  }}
                  className="w-full px-3.5 py-2.5 bg-slate-50 border border-slate-200 rounded-xl text-sm focus:outline-none focus:ring-2 focus:ring-indigo-500/20 focus:border-indigo-500 transition-all"
                  required
                >
                  <option value="">-- Choose a Booking --</option>
                  {bookingsList.map((b) => (
                    <option key={b.id} value={b.id}>
                      {b.user?.name} - Room {b.room?.roomNumber} ({b.status})
                    </option>
                  ))}
                </select>
              </div>

              <div>
                <label className="block text-xs font-semibold uppercase tracking-wider text-slate-500 mb-1.5">
                  Room Charges (ETB)
                </label>
                <input
                  type="number"
                  step="0.01"
                  value={newInvoiceRoomCharges}
                  onChange={(e) => setNewInvoiceRoomCharges(e.target.value)}
                  placeholder="0.00"
                  className="w-full px-3.5 py-2.5 bg-slate-50 border border-slate-200 rounded-xl text-sm focus:outline-none focus:ring-2 focus:ring-indigo-500/20 focus:border-indigo-500 transition-all"
                  required
                />
              </div>

              <div>
                <label className="block text-xs font-semibold uppercase tracking-wider text-slate-500 mb-1.5">
                  POS / Additional Charges (ETB)
                </label>
                <input
                  type="number"
                  step="0.01"
                  value={newInvoicePosCharges}
                  onChange={(e) => setNewInvoicePosCharges(e.target.value)}
                  placeholder="0.00"
                  className="w-full px-3.5 py-2.5 bg-slate-50 border border-slate-200 rounded-xl text-sm focus:outline-none focus:ring-2 focus:ring-indigo-500/20 focus:border-indigo-500 transition-all"
                />
              </div>

              <div className="bg-slate-50 p-4 rounded-xl border border-slate-200/60 flex justify-between items-center">
                <span className="text-sm font-semibold text-slate-600">Calculated Grand Total:</span>
                <span className="text-lg font-bold text-indigo-600">
                  ETB {((parseFloat(newInvoiceRoomCharges) || 0) + (parseFloat(newInvoicePosCharges) || 0)).toFixed(2)}
                </span>
              </div>

              <div className="flex gap-3 pt-3">
                <button
                  type="button"
                  onClick={() => setShowInvoiceModal(false)}
                  className="flex-1 px-4 py-2.5 rounded-xl border border-slate-200 text-sm font-semibold text-slate-600 hover:bg-slate-100 transition-all"
                >
                  Cancel
                </button>
                <button
                  type="submit"
                  className="flex-1 px-4 py-2.5 rounded-xl bg-indigo-600 hover:bg-indigo-700 text-white text-sm font-semibold transition-all shadow-sm hover:shadow"
                >
                  Generate Invoice
                </button>
              </div>
            </form>
          </div>
        </div>
      )}
    </div>
  );
};

export default AdminInvoicesPage;

