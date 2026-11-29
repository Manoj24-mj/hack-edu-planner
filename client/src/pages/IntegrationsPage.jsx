import React, { useState, useEffect } from 'react';
import { Plug, ShieldCheck, Lock } from 'lucide-react';
import { api } from '../api.js';

export default function IntegrationsPage() {
  const [integrations, setIntegrations] = useState([]);
  const [environment, setEnvironment] = useState('development');
  const [loading, setLoading] = useState(true);
  const [error, setError] = useState('');

  useEffect(() => {
    const load = async () => {
      try {
        setLoading(true);
        const res = await api.getIntegrationsStatus();
        setIntegrations(res.integrations || []);
        setEnvironment(res.environment || 'development');
      } catch (err) {
        setError(err.message || 'Unable to retrieve integration status.');
      } finally {
        setLoading(false);
      }
    };
    load();
  }, []);

  const badgeStyle = (tone) => {
    if (tone === 'emerald') return 'bg-emerald-50 text-emerald-700 border-emerald-200';
    if (tone === 'amber') return 'bg-amber-50 text-amber-800 border-amber-200';
    if (tone === 'blue') return 'bg-blue-50 text-blue-700 border-blue-200';
    return 'bg-stone-100 text-stone-600 border-stone-200';
  };

  if (loading) {
    return (
      <div className="p-6 md:p-8 max-w-5xl mx-auto space-y-4 animate-pulse">
        <div className="h-20 bg-stone-200 rounded-xl" />
        <div className="h-44 bg-stone-200 rounded-xl" />
      </div>
    );
  }

  return (
    <div className="p-6 md:p-8 max-w-5xl mx-auto space-y-6">
      <div className="flex flex-col sm:flex-row sm:items-end justify-between pb-5 border-b border-stone-200 gap-4">
        <div>
          <div className="flex items-center gap-2 text-blue-600 type-meta">
            <Plug className="w-3.5 h-3.5" />
            <span>Platform Integrations</span>
          </div>
          <h1 className="type-h1 text-slate-900 mt-1">Connected Services &amp; API Modes</h1>
          <p className="type-body-sm text-stone-600 mt-1">
            Transparent runtime availability of AI, database, and external resource discovery providers. All credentials stay exclusively on the server.
          </p>
        </div>

        <span className="font-mono text-xs px-3 py-1.5 rounded-lg bg-white border border-stone-200 text-slate-800 self-start sm:self-auto">
          Env: {environment}
        </span>
      </div>

      {error && (
        <div role="alert" className="px-4 py-3 rounded-lg bg-rose-50 border border-rose-200 text-rose-800 text-xs">
          {error}
        </div>
      )}

      <div className="p-4 rounded-xl bg-white border border-stone-200 flex items-start gap-3 text-xs text-stone-600">
        <Lock className="w-4 h-4 text-blue-600 shrink-0 mt-0.5" />
        <div>
          <strong className="text-slate-900">Zero Key Exposure Guarantee:</strong> API keys and database URIs are configured purely through server environment variables and are never queried, rendered, or returned to client browsers.
        </div>
      </div>

      <div className="grid grid-cols-1 md:grid-cols-2 gap-4">
        {integrations.map((item) => (
          <div key={item.id} className="bg-white rounded-xl border border-stone-200 p-5 flex flex-col justify-between gap-4">
            <div className="space-y-2.5">
              <div className="flex items-center justify-between gap-2">
                <span className="type-meta text-stone-400">{item.category}</span>
                <span className={`font-mono text-[11px] font-semibold px-2 py-0.5 rounded border ${badgeStyle(item.statusTone)}`}>
                  {item.status}
                </span>
              </div>
              <h2 className="text-base font-bold text-slate-900">{item.name}</h2>
              <p className="text-xs text-stone-600 leading-relaxed">{item.description}</p>
            </div>

            <div className="pt-3 border-t border-stone-100 space-y-1.5 text-[11px]">
              <div className="flex items-center gap-1.5 text-stone-500">
                <ShieldCheck className="w-3.5 h-3.5 text-blue-600 shrink-0" />
                <span>{item.privacyNote}</span>
              </div>
              <div className="font-mono text-stone-400">
                Server env key: <span className="text-slate-700">{item.adminEnvVar}</span>
              </div>
            </div>
          </div>
        ))}
      </div>
    </div>
  );
}
