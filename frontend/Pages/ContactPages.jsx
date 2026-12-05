import React, { useState, useEffect, useCallback } from 'react';
import { MapPin, Phone, Mail, Send, Search, CheckCircle, Trash2 } from 'lucide-react';
import ContactApi from '../Api/ContactApi';

const ContactUsPage = () => {
  const [formData, setFormData] = useState({
    name: '',
    email: '',
    subject: '',
    message: '',
  });
  const [submitted, setSubmitted] = useState(false);

  const handleSubmit = async (e) => {
    e.preventDefault();
    try {
      await ContactApi.sendContactMessage(formData);
      setSubmitted(true);
      setFormData({ name: '', email: '', subject: '', message: '' });
      setTimeout(() => setSubmitted(false), 5000);
    } catch (error) {
      console.error('Failed to send message:', error);
    }
  };

  return (
    <div className="min-h-screen bg-gray-50 pt-12 pb-24 px-4 sm:px-6 lg:px-8">
      <div className="max-w-7xl mx-auto text-center mb-16">
        <span className="text-blue-600 font-bold tracking-wider uppercase text-sm mb-2 block">Get in Touch</span>
        <h1 className="text-4xl md:text-5xl font-bold text-gray-900 mb-6">Contact Us</h1>
        <div className="w-24 h-1 bg-blue-600 mx-auto rounded-full mb-6"></div>
        <p className="text-gray-600 max-w-2xl mx-auto text-lg">
          Have a question or need assistance with your booking? Our dedicated team is here to help you 24/7.
        </p>
      </div>

      <div className="max-w-7xl mx-auto grid grid-cols-1 lg:grid-cols-2 gap-12">
        <div className="space-y-8">
          <div className="bg-white p-8 rounded-2xl shadow-sm border border-gray-100 flex items-start gap-6 hover:shadow-md transition-shadow">
            <div className="bg-blue-50 p-4 rounded-xl text-blue-600 flex-shrink-0">
              <MapPin size={28} />
            </div>
            <div>
              <h3 className="text-xl font-bold text-gray-900 mb-2">Our Location</h3>
              <p className="text-gray-600 leading-relaxed">
                123 Hotel Avenue, Shewa District
                <br />
                Addis Ababa, Ethiopia
              </p>
            </div>
          </div>

          <div className="bg-white p-8 rounded-2xl shadow-sm border border-gray-100 flex items-start gap-6 hover:shadow-md transition-shadow">
            <div className="bg-blue-50 p-4 rounded-xl text-blue-600 flex-shrink-0">
              <Phone size={28} />
            </div>
            <div>
              <h3 className="text-xl font-bold text-gray-900 mb-2">Phone Numbers</h3>
              <p className="text-gray-600 leading-relaxed">
                Reservations: +251 911 234 567
                <br />
                Front Desk: +251 911 987 654
              </p>
            </div>
          </div>

          <div className="bg-white p-8 rounded-2xl shadow-sm border border-gray-100 flex items-start gap-6 hover:shadow-md transition-shadow">
            <div className="bg-blue-50 p-4 rounded-xl text-blue-600 flex-shrink-0">
              <Mail size={28} />
            </div>
            <div>
              <h3 className="text-xl font-bold text-gray-900 mb-2">Email Address</h3>
              <p className="text-gray-600 leading-relaxed">
                Info: info@shewahotel.com
                <br />
                Support: support@shewahotel.com
              </p>
            </div>
          </div>
        </div>

        <div className="bg-white p-8 rounded-2xl shadow-xl border border-gray-100 relative overflow-hidden">
          <div className="absolute -top-24 -right-24 w-48 h-48 bg-blue-50 rounded-full blur-3xl opacity-50"></div>

          <h2 className="text-2xl font-bold text-gray-900 mb-6 relative z-10">Send us a message</h2>

          {submitted ? (
            <div className="bg-green-50 text-green-700 p-6 rounded-xl border border-green-200 text-center animate-fade-in relative z-10">
              <div className="w-16 h-16 bg-green-100 rounded-full flex items-center justify-center mx-auto mb-4">
                <Send size={24} className="text-green-600" />
              </div>
              <h4 className="text-lg font-bold mb-2">Message Sent Successfully!</h4>
              <p>Thank you for contacting us. We will get back to you shortly.</p>
            </div>
          ) : (
            <form onSubmit={handleSubmit} className="space-y-6 relative z-10">
              <div className="grid grid-cols-1 md:grid-cols-2 gap-6">
                <div>
                  <label className="block text-sm font-medium text-gray-700 mb-2">Your Name</label>
                  <input
                    type="text"
                    required
                    value={formData.name}
                    onChange={(e) => setFormData({ ...formData, name: e.target.value })}
                    className="w-full px-4 py-3 rounded-xl border border-gray-300 focus:ring-2 focus:ring-blue-500 focus:border-blue-500 outline-none transition-shadow bg-gray-50 focus:bg-white"
                    placeholder="John Doe"
                  />
                </div>
                <div>
                  <label className="block text-sm font-medium text-gray-700 mb-2">Email Address</label>
                  <input
                    type="email"
                    required
                    value={formData.email}
                    onChange={(e) => setFormData({ ...formData, email: e.target.value })}
                    className="w-full px-4 py-3 rounded-xl border border-gray-300 focus:ring-2 focus:ring-blue-500 focus:border-blue-500 outline-none transition-shadow bg-gray-50 focus:bg-white"
                    placeholder="john@example.com"
                  />
                </div>
              </div>

              <div>
                <label className="block text-sm font-medium text-gray-700 mb-2">Subject</label>
                <input
                  type="text"
                  required
                  value={formData.subject}
                  onChange={(e) => setFormData({ ...formData, subject: e.target.value })}
                  className="w-full px-4 py-3 rounded-xl border border-gray-300 focus:ring-2 focus:ring-blue-500 focus:border-blue-500 outline-none transition-shadow bg-gray-50 focus:bg-white"
                  placeholder="How can we help?"
                />
              </div>

              <div>
                <label className="block text-sm font-medium text-gray-700 mb-2">Message</label>
                <textarea
                  required
                  rows="5"
                  value={formData.message}
                  onChange={(e) => setFormData({ ...formData, message: e.target.value })}
                  className="w-full px-4 py-3 rounded-xl border border-gray-300 focus:ring-2 focus:ring-blue-500 focus:border-blue-500 outline-none transition-shadow bg-gray-50 focus:bg-white resize-none"
                  placeholder="Type your message here..."
                ></textarea>
              </div>

              <button
                type="submit"
                className="w-full bg-blue-600 hover:bg-blue-700 text-white font-bold py-4 rounded-xl transition-colors shadow-lg shadow-blue-500/30 flex justify-center items-center gap-2"
              >
                <span>Send Message</span>
                <Send size={18} />
              </button>
            </form>
          )}
        </div>
      </div>
    </div>
  );
};

const AdminContactMessagesPage = ({ token, onNotify }) => {
  const [contactMessagesList, setContactMessagesList] = useState([]);
  const [messageSearchQuery, setMessageSearchQuery] = useState('');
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

  const loadMessages = useCallback(async () => {
    try {
      const data = await ContactApi.getContactMessages(token);
      setContactMessagesList(data);
    } catch (err) {
      console.error(err);
    }
  }, [token]);

  useEffect(() => {
    loadMessages();
  }, [loadMessages]);

  const handleMarkMessageRead = async (messageId) => {
    try {
      await ContactApi.markContactMessageRead(messageId, token);
      loadMessages();
    } catch (err) {
      console.error(err);
    }
  };

  const handleDeleteMessage = async (messageId) => {
    if (!window.confirm('Are you sure you want to delete this message?')) return;
    try {
      await ContactApi.deleteContactMessage(messageId, token);
      notify('Message deleted successfully');
      loadMessages();
    } catch (err) {
      notify(err.message || 'Failed to delete message', true);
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

      <div className="flex flex-col sm:flex-row justify-between items-start sm:items-center gap-4 bg-white p-6 rounded-2xl border border-slate-100 shadow-sm">
        <div>
          <h3 className="text-xl font-bold text-slate-800 flex items-center gap-2">
            <Mail className="text-indigo-600" size={24} /> Contact Us Messages
          </h3>
          <p className="text-sm text-slate-500 mt-0.5">
            Messages and inquiries sent by visitors through the Contact page
          </p>
        </div>
        <div className="relative w-full sm:w-64">
          <Search className="absolute left-3 top-1/2 -translate-y-1/2 text-slate-400" size={16} />
          <input
            type="text"
            placeholder="Search inquiries..."
            value={messageSearchQuery}
            onChange={(e) => setMessageSearchQuery(e.target.value)}
            className="w-full pl-9 pr-4 py-2 text-sm bg-slate-50 border border-slate-200 rounded-xl focus:outline-none focus:ring-2 focus:ring-indigo-500/20 focus:border-indigo-500 transition-all"
          />
        </div>
      </div>

      <div className="space-y-4">
        {contactMessagesList
          .filter((msg) => {
            if (!messageSearchQuery) return true;
            const q = messageSearchQuery.toLowerCase();
            return (
              msg.name?.toLowerCase().includes(q) ||
              msg.email?.toLowerCase().includes(q) ||
              msg.subject?.toLowerCase().includes(q) ||
              msg.message?.toLowerCase().includes(q)
            );
          })
          .map((msg) => (
            <div
              key={msg.id}
              className={`bg-white rounded-2xl border p-6 transition-all hover:shadow-sm ${
                msg.isRead ? 'border-slate-100 opacity-90' : 'border-indigo-200 bg-indigo-50/20 shadow-sm'
              }`}
            >
              <div className="flex flex-col sm:flex-row sm:items-center justify-between gap-3 mb-3">
                <div className="flex items-center gap-3">
                  <div
                    className={`w-10 h-10 rounded-full flex items-center justify-center font-bold text-sm ${
                      msg.isRead ? 'bg-slate-100 text-slate-600' : 'bg-indigo-600 text-white'
                    }`}
                  >
                    {msg.name?.charAt(0).toUpperCase() || 'U'}
                  </div>
                  <div>
                    <div className="flex items-center gap-2">
                      <h4 className="font-bold text-slate-800 text-base">{msg.name}</h4>
                      {!msg.isRead && (
                        <span className="px-2 py-0.5 rounded-full text-[10px] font-bold bg-indigo-100 text-indigo-700 uppercase tracking-wider">
                          New
                        </span>
                      )}
                    </div>
                    <p className="text-xs text-slate-500 flex items-center gap-1">
                      <Mail size={12} /> {msg.email}
                    </p>
                  </div>
                </div>
                <span className="text-xs text-slate-400 font-mono">{new Date(msg.createdAt).toLocaleString()}</span>
              </div>

              <div className="mb-4">
                <p className="text-xs font-semibold uppercase tracking-wider text-slate-400 mb-1">
                  Subject: <span className="text-slate-700 normal-case">{msg.subject || 'No Subject'}</span>
                </p>
                <div className="bg-slate-50/80 p-4 rounded-xl border border-slate-100 text-sm text-slate-700 whitespace-pre-wrap leading-relaxed">
                  {msg.message}
                </div>
              </div>

              <div className="flex items-center justify-end gap-2 pt-2 border-t border-slate-100">
                {!msg.isRead && (
                  <button
                    onClick={() => handleMarkMessageRead(msg.id)}
                    className="inline-flex items-center gap-1.5 px-3 py-1.5 rounded-lg text-xs font-medium text-slate-600 hover:text-indigo-600 hover:bg-indigo-50 transition-all"
                  >
                    <CheckCircle size={14} /> Mark as Read
                  </button>
                )}
                <a
                  href={`mailto:${msg.email}?subject=Re: ${encodeURIComponent(
                    msg.subject || 'Your inquiry at Shewa Hotel'
                  )}`}
                  className="inline-flex items-center gap-1.5 px-3 py-1.5 rounded-lg text-xs font-medium text-indigo-600 bg-indigo-50 hover:bg-indigo-100 transition-all"
                >
                  <Send size={14} /> Reply via Email
                </a>
                <button
                  onClick={() => handleDeleteMessage(msg.id)}
                  className="inline-flex items-center gap-1.5 px-3 py-1.5 rounded-lg text-xs font-medium text-rose-600 hover:bg-rose-50 transition-all"
                >
                  <Trash2 size={14} /> Delete
                </button>
              </div>
            </div>
          ))}

        {contactMessagesList.length === 0 && (
          <div className="bg-white rounded-2xl border border-slate-100 p-12 text-center text-slate-400 shadow-sm">
            <Mail className="mx-auto mb-3 opacity-30 text-indigo-600" size={48} />
            <h4 className="text-base font-semibold text-slate-700">No Messages Yet</h4>
            <p className="text-xs text-slate-400 mt-1">
              Inquiries submitted from the Contact Us form will appear here.
            </p>
          </div>
        )}
      </div>
    </div>
  );
};

ContactUsPage.ContactUsPage = ContactUsPage;
ContactUsPage.AdminContactMessagesPage = AdminContactMessagesPage;

export default ContactUsPage;

