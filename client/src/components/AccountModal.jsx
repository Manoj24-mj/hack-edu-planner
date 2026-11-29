import React, { useState } from 'react';
import { X, AlertTriangle, Trash2, Shield, User, Database } from 'lucide-react';
import { api } from '../api.js';

export default function AccountModal({
  isOpen,
  onClose,
  user,
  profile,
  onAccountDeleted
}) {
  const [confirmText, setConfirmText] = useState('');
  const [loading, setLoading] = useState(false);
  const [error, setError] = useState('');

  if (!isOpen) return null;

  const handleConfirmDelete = async () => {
    if (confirmText !== 'DELETE') {
      setError('Please type DELETE in capital letters to confirm account deletion.');
      return;
    }

    setLoading(true);
    setError('');

    try {
      await api.deleteAccount('DELETE');
      setConfirmText('');
      onClose();
      if (onAccountDeleted) {
        onAccountDeleted();
      }
    } catch (err) {
      setError(err.message || 'Failed to delete account. Please try again.');
      setLoading(false);
    }
  };

  return (
    <div className="fixed inset-0 z-50 flex items-center justify-center p-4 bg-slate-900/50 backdrop-blur-xs animate-in fade-in duration-200">
      <div
        className="relative w-full max-w-lg bg-white rounded-2xl shadow-2xl border border-stone-200 overflow-hidden"
        role="dialog"
        aria-labelledby="account-modal-title"
      >
        {/* Header */}
        <div className="flex items-center justify-between p-6 border-b border-stone-100 bg-[#FAF9F6]">
          <div className="flex items-center gap-2.5">
            <div className="w-9 h-9 rounded-xl bg-slate-900 text-white flex items-center justify-center">
              <User className="w-4 h-4" />
            </div>
            <div>
              <h2 id="account-modal-title" className="text-base font-bold text-slate-900">
                Account &amp; Data Privacy
              </h2>
              <p className="text-xs text-stone-500">
                Manage your profile and data isolation settings
              </p>
            </div>
          </div>
          <button
            type="button"
            onClick={onClose}
            className="p-1.5 text-stone-400 hover:text-slate-900 hover:bg-stone-200/50 rounded-lg transition-colors"
            aria-label="Close modal"
          >
            <X className="w-5 h-5" />
          </button>
        </div>

        <div className="p-6 space-y-6 max-h-[75vh] overflow-y-auto">
          {/* User Details */}
          <div className="p-4 rounded-xl bg-[#FAF9F6] border border-stone-200/80 space-y-2.5 text-xs text-stone-600">
            <div className="flex items-center justify-between">
              <span className="font-semibold text-slate-700">Account Name:</span>
              <span className="font-mono text-slate-900">{user?.name || 'Student'}</span>
            </div>
            <div className="flex items-center justify-between">
              <span className="font-semibold text-slate-700">Account Email:</span>
              <span className="font-mono text-slate-900">{user?.email || 'N/A'}</span>
            </div>
            <div className="flex items-center justify-between">
              <span className="font-semibold text-slate-700">Target Role:</span>
              <span className="text-slate-900 font-medium">
                {profile?.targetCareer || 'Exploring Paths'}
              </span>
            </div>
            <div className="pt-2 border-t border-stone-200/60 flex items-center gap-2 text-[11px] text-stone-500">
              <Shield className="w-3.5 h-3.5 text-blue-600 shrink-0" />
              <span>All roadmaps, saved projects, and chats are isolated to your account.</span>
            </div>
          </div>

          {/* Danger Zone: Account Deletion */}
          <div className="rounded-xl border border-red-200 bg-red-50/40 p-5 space-y-4">
            <div className="flex items-start gap-3">
              <div className="w-8 h-8 rounded-lg bg-red-100 text-red-700 flex items-center justify-center shrink-0 mt-0.5">
                <AlertTriangle className="w-4 h-4" />
              </div>
              <div className="space-y-1">
                <h3 className="text-sm font-bold text-red-950">Danger Zone — Delete Account</h3>
                <p className="text-xs text-red-900/80 leading-relaxed">
                  Permanently delete your account and all associated educational records including:
                  profiles, generated roadmaps, task completion logs, saved portfolio projects,
                  daily missions, and AI Mentor conversation history.
                </p>
                <p className="text-[11px] font-semibold text-red-800">
                  This action is immediate and cannot be undone.
                </p>
              </div>
            </div>

            {error && (
              <div className="p-3 rounded-lg bg-red-100/80 border border-red-300 text-red-800 text-xs">
                {error}
              </div>
            )}

            <div className="space-y-2 pt-2 border-t border-red-200/60">
              <label htmlFor="delete-confirm-input" className="block text-xs font-semibold text-red-950">
                To confirm permanent deletion, type <span className="font-mono font-bold bg-white px-1.5 py-0.5 rounded border border-red-200 text-red-700">DELETE</span> below:
              </label>
              <input
                id="delete-confirm-input"
                type="text"
                value={confirmText}
                onChange={(e) => setConfirmText(e.target.value)}
                placeholder="DELETE"
                autoComplete="off"
                className="w-full px-3 py-2 text-xs font-mono rounded-lg border border-red-300 bg-white text-slate-900 focus:outline-none focus:ring-2 focus:ring-red-500 placeholder:text-stone-300"
              />
            </div>

            <div className="flex items-center justify-end gap-2.5 pt-2">
              <button
                type="button"
                onClick={onClose}
                disabled={loading}
                className="px-4 py-2 text-xs font-semibold text-stone-600 hover:text-slate-900 hover:bg-white rounded-lg transition-colors border border-stone-200"
              >
                Cancel
              </button>
              <button
                type="button"
                onClick={handleConfirmDelete}
                disabled={confirmText !== 'DELETE' || loading}
                className={`inline-flex items-center gap-1.5 px-4 py-2 text-xs font-semibold rounded-lg text-white transition-colors ${
                  confirmText === 'DELETE' && !loading
                    ? 'bg-red-600 hover:bg-red-700 shadow-sm cursor-pointer'
                    : 'bg-red-300 cursor-not-allowed opacity-60'
                }`}
              >
                <Trash2 className="w-3.5 h-3.5" />
                {loading ? 'Deleting Account...' : 'Permanently Delete Account'}
              </button>
            </div>
          </div>
        </div>
      </div>
    </div>
  );
}
