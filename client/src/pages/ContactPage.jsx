import React, { useState } from 'react';
import { Send, CheckCircle2, AlertCircle, Database, Shield } from 'lucide-react';
import { api } from '../api.js';
import PublicPageLayout from '../components/PublicPageLayout.jsx';

const TOPICS = [
  'General Question',
  'Product Feedback',
  'Bug Report',
  'Privacy & Data Request',
  'Partnership / Educator Inquiry'
];

export default function ContactPage({ user, onOpenAuth, onNavigate, onNavigatePath }) {
  const [name, setName] = useState(user?.name || '');
  const [email, setEmail] = useState(user?.email || '');
  const [topic, setTopic] = useState('General Question');
  const [message, setMessage] = useState('');
  const [website, setWebsite] = useState(''); // Hidden spam honeypot field
  const [submitting, setSubmitting] = useState(false);
  const [error, setError] = useState('');
  const [confirmation, setConfirmation] = useState(null);

  const handleSubmit = async (e) => {
    e.preventDefault();
    setError('');
    setConfirmation(null);

    if (name.trim().length < 2) {
      setError('Please enter your name (minimum 2 characters).');
      return;
    }
    if (!email.trim().includes('@')) {
      setError('Please enter a valid email address.');
      return;
    }
    if (message.trim().length < 10) {
      setError('Please share at least 10 characters in your message.');
      return;
    }

    setSubmitting(true);
    try {
      const res = await api.submitContact({
        name: name.trim(),
        email: email.trim(),
        topic,
        message: message.trim(),
        website
      });
      setConfirmation(res);
      setMessage('');
    } catch (err) {
      setError(err.message || 'Unable to submit message. Please verify your inputs and try again.');
    } finally {
      setSubmitting(false);
    }
  };

  return (
    <PublicPageLayout
      user={user}
      onOpenAuth={onOpenAuth}
      onNavigate={onNavigate}
      onNavigatePath={onNavigatePath}
      eyebrow="Contact & Support"
      metaBadge="Direct Database Persistence"
      title="Contact & Feedback"
      subtitle="Submit bug reports, feature feedback, educator inquiries, or privacy data requests directly to the Pathora backend."
    >
      <div className="grid grid-cols-1 lg:grid-cols-12 gap-6 items-start">
        <div className="lg:col-span-8 bg-white border border-stone-200 rounded-xl p-6 sm:p-8">
          {confirmation ? (
            <div className="space-y-4 py-4">
              <div className="w-10 h-10 rounded-full bg-emerald-50 border border-emerald-200 text-emerald-700 flex items-center justify-center">
                <CheckCircle2 className="w-5 h-5" />
              </div>
              <div className="space-y-2">
                <h2 className="text-lg font-bold text-slate-900">Inquiry Saved Successfully</h2>
                <p className="text-sm text-stone-600 leading-relaxed">
                  {confirmation.message}
                </p>
                {confirmation.submissionId && (
                  <p className="text-xs font-mono text-stone-500 bg-[#FAF9F6] border border-stone-200 px-3 py-2 rounded-lg inline-block">
                    Reference ID: {confirmation.submissionId}
                  </p>
                )}
              </div>
              <div className="pt-2">
                <button
                  type="button"
                  onClick={() => setConfirmation(null)}
                  className="px-4 py-2 rounded-lg bg-slate-900 hover:bg-blue-600 text-white text-xs font-semibold transition-colors"
                >
                  Send another inquiry
                </button>
              </div>
            </div>
          ) : (
            <form onSubmit={handleSubmit} className="space-y-5" noValidate>
              {/* Hidden honeypot */}
              <div className="hidden" aria-hidden="true">
                <label htmlFor="contact-website">Leave empty</label>
                <input
                  id="contact-website"
                  type="text"
                  tabIndex={-1}
                  autoComplete="off"
                  value={website}
                  onChange={(e) => setWebsite(e.target.value)}
                />
              </div>

              {error && (
                <div className="p-3 rounded-lg bg-rose-50 border border-rose-200 text-rose-800 text-xs flex items-center gap-2">
                  <AlertCircle className="w-4 h-4 shrink-0" />
                  <span>{error}</span>
                </div>
              )}

              <div className="grid grid-cols-1 sm:grid-cols-2 gap-4">
                <div>
                  <label htmlFor="contact-name" className="block text-xs font-semibold text-slate-900 mb-1.5">
                    Full Name
                  </label>
                  <input
                    id="contact-name"
                    type="text"
                    required
                    maxLength={100}
                    value={name}
                    onChange={(e) => setName(e.target.value)}
                    placeholder="Your name"
                    className="w-full px-3.5 py-2.5 text-sm bg-[#FAF9F6] border border-stone-200 rounded-lg focus:outline-none focus:ring-2 focus:ring-blue-600/20 focus:border-blue-600 focus:bg-white"
                  />
                </div>
                <div>
                  <label htmlFor="contact-email" className="block text-xs font-semibold text-slate-900 mb-1.5">
                    Email Address
                  </label>
                  <input
                    id="contact-email"
                    type="email"
                    required
                    maxLength={254}
                    value={email}
                    onChange={(e) => setEmail(e.target.value)}
                    placeholder="you@university.edu"
                    className="w-full px-3.5 py-2.5 text-sm bg-[#FAF9F6] border border-stone-200 rounded-lg focus:outline-none focus:ring-2 focus:ring-blue-600/20 focus:border-blue-600 focus:bg-white"
                  />
                </div>
              </div>

              <div>
                <label htmlFor="contact-topic" className="block text-xs font-semibold text-slate-900 mb-1.5">
                  Inquiry Topic
                </label>
                <select
                  id="contact-topic"
                  value={topic}
                  onChange={(e) => setTopic(e.target.value)}
                  className="w-full px-3.5 py-2.5 text-sm bg-[#FAF9F6] border border-stone-200 rounded-lg focus:outline-none focus:ring-2 focus:ring-blue-600/20 focus:border-blue-600 focus:bg-white"
                >
                  {TOPICS.map((t) => (
                    <option key={t} value={t}>
                      {t}
                    </option>
                  ))}
                </select>
              </div>

              <div>
                <label htmlFor="contact-message" className="block text-xs font-semibold text-slate-900 mb-1.5">
                  Message
                </label>
                <textarea
                  id="contact-message"
                  rows={5}
                  required
                  maxLength={2000}
                  value={message}
                  onChange={(e) => setMessage(e.target.value)}
                  placeholder="Describe your question, feedback, or bug reproduction steps..."
                  className="w-full px-3.5 py-2.5 text-sm bg-[#FAF9F6] border border-stone-200 rounded-lg focus:outline-none focus:ring-2 focus:ring-blue-600/20 focus:border-blue-600 focus:bg-white resize-y"
                />
                <div className="mt-1 flex justify-between text-[11px] text-stone-400">
                  <span>Minimum 10 characters</span>
                  <span>{message.length} / 2000</span>
                </div>
              </div>

              <button
                type="submit"
                disabled={submitting}
                className="inline-flex items-center justify-center gap-2 px-5 py-2.5 rounded-lg bg-slate-900 hover:bg-blue-600 text-white text-sm font-semibold transition-colors disabled:opacity-50"
              >
                <Send className="w-4 h-4" />
                <span>{submitting ? 'Saving Inquiry...' : 'Submit Message'}</span>
              </button>
            </form>
          )}
        </div>

        <aside className="lg:col-span-4 space-y-4">
          <div className="bg-white border border-stone-200 rounded-xl p-5 space-y-2.5">
            <div className="inline-flex items-center gap-2 text-xs font-mono font-semibold text-blue-600">
              <Database className="w-4 h-4" />
              <span>Honest Persistence Status</span>
            </div>
            <p className="text-xs text-stone-600 leading-relaxed">
              Messages submitted through this form are validated and persisted directly to the <code className="font-mono">contacts</code> collection (MongoDB in production, FileStore locally).
            </p>
            <p className="text-xs text-stone-500 leading-relaxed">
              Automated outbound SMTP email alerts are not attached by default; administrators review saved entries directly in database storage.
            </p>
          </div>

          <div className="bg-white border border-stone-200 rounded-xl p-5 space-y-2.5">
            <div className="inline-flex items-center gap-2 text-xs font-mono font-semibold text-slate-800">
              <Shield className="w-4 h-4 text-blue-600" />
              <span>Privacy &amp; Operator Contact</span>
            </div>
            <p className="text-xs text-stone-600 leading-relaxed">
              Do not share passwords or private keys in your message. Operator email placeholder prior to public commercial launch:{' '}
              <code className="font-mono text-[11px]">[contact@example.com]</code>.
            </p>
          </div>
        </aside>
      </div>
    </PublicPageLayout>
  );
}
