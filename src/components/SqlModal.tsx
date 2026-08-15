import { useState, FC, FormEvent } from 'react';
import { Database, Copy, Check, X, Settings, ShieldCheck, Code2 } from 'lucide-react';
import { SUPABASE_SQL_SCHEMA, getSupabaseCredentials, saveSupabaseCredentials, clearStoredSupabaseCredentials } from '../lib/supabase';

interface SqlModalProps {
  isOpen: boolean;
  onClose: () => void;
  onCredentialsUpdated: () => void;
}

export const SqlModal: FC<SqlModalProps> = ({ isOpen, onClose, onCredentialsUpdated }) => {
  const [copied, setCopied] = useState(false);
  const currentCreds = getSupabaseCredentials();
  const [url, setUrl] = useState(currentCreds.url);
  const [anonKey, setAnonKey] = useState(currentCreds.anonKey);
  const [savedMsg, setSavedMsg] = useState(false);

  if (!isOpen) return null;

  const handleCopySql = () => {
    navigator.clipboard.writeText(SUPABASE_SQL_SCHEMA);
    setCopied(true);
    setTimeout(() => setCopied(false), 2500);
  };

  const handleSave = (e: FormEvent) => {
    e.preventDefault();
    saveSupabaseCredentials(url, anonKey);
    setSavedMsg(true);
    setTimeout(() => setSavedMsg(false), 2500);
    onCredentialsUpdated();
  };

  const handleClear = () => {
    clearStoredSupabaseCredentials();
    setUrl('');
    setAnonKey('');
    onCredentialsUpdated();
  };

  return (
    <div id="sql-modal-overlay" className="fixed inset-0 z-50 flex items-center justify-center bg-slate-950/70 p-4 backdrop-blur-xs">
      <div id="sql-modal-container" className="flex max-h-[90vh] w-full max-w-3xl flex-col rounded-2xl bg-white shadow-2xl border border-slate-200 overflow-hidden">
        {/* Modal Header */}
        <div className="flex items-center justify-between border-b border-slate-100 px-6 py-4 bg-slate-50/50">
          <div className="flex items-center gap-2.5 text-slate-800">
            <div className="w-8 h-8 rounded-lg bg-blue-50 text-blue-600 flex items-center justify-center">
              <Database className="h-4 w-4" />
            </div>
            <div>
              <h2 className="text-base font-bold text-slate-900">Configuração do Supabase (SQL & Credenciais)</h2>
              <p className="text-xs text-slate-500">Conecte o ERP ao banco PostgreSQL do Supabase</p>
            </div>
          </div>
          <button
            id="close-sql-modal-btn"
            onClick={onClose}
            className="rounded-xl p-2 text-slate-400 hover:bg-slate-100 hover:text-slate-700 transition-colors"
            title="Fechar"
          >
            <X className="h-5 w-5" />
          </button>
        </div>

        {/* Modal Body */}
        <div className="flex-1 overflow-y-auto p-6 space-y-6">
          {/* Instruções de onde configurar */}
          <div className="rounded-xl bg-blue-50/60 border border-blue-100 p-4">
            <h3 className="text-xs font-bold text-blue-900 flex items-center gap-1.5 mb-1.5 uppercase tracking-wider">
              <ShieldCheck className="h-4 w-4 text-blue-600" />
              Configuração via Variáveis de Ambiente:
            </h3>
            <p className="text-xs text-blue-900/80 leading-relaxed">
              No arquivo <code className="font-mono font-semibold bg-blue-100/80 px-1.5 py-0.5 rounded text-blue-900">.env</code> do projeto, declare:
            </p>
            <div className="mt-2.5 font-mono text-xs bg-slate-900 text-blue-300 p-3.5 rounded-xl border border-slate-800 space-y-1 overflow-x-auto">
              <div>VITE_SUPABASE_URL="https://seu-projeto.supabase.co"</div>
              <div>VITE_SUPABASE_ANON_KEY="sua-chave-anon-publica"</div>
            </div>
          </div>

          {/* Form para inserir chaves diretamente */}
          <form onSubmit={handleSave} className="rounded-xl border border-slate-200 p-5 bg-slate-50/70 space-y-4">
            <div className="flex items-center justify-between">
              <span className="text-xs font-bold text-slate-800 flex items-center gap-1.5">
                <Settings className="h-4 w-4 text-slate-500" />
                Conectar Diretamente (Armazenamento Local)
              </span>
              {currentCreds.isFromEnv && (
                <span className="text-[10px] bg-blue-100 text-blue-700 px-2 py-0.5 rounded-md font-semibold">
                  Carregado de .env
                </span>
              )}
            </div>

            <div>
              <label className="block text-xs font-semibold text-slate-700 mb-1">
                SUPABASE_URL (Project URL)
              </label>
              <input
                id="input-supabase-url"
                type="url"
                placeholder="https://xyzcompany.supabase.co"
                value={url}
                onChange={(e) => setUrl(e.target.value)}
                className="w-full text-xs font-mono rounded-xl border border-slate-300 px-3 py-2 bg-white focus:outline-none focus:ring-2 focus:ring-blue-500"
              />
            </div>

            <div>
              <label className="block text-xs font-semibold text-slate-700 mb-1">
                SUPABASE_ANON_KEY (Project API Anon Key)
              </label>
              <input
                id="input-supabase-anon-key"
                type="password"
                placeholder="eyJhbGciOiJIUzI1NiIsInR5cCI6IkpXVCJ9..."
                value={anonKey}
                onChange={(e) => setAnonKey(e.target.value)}
                className="w-full text-xs font-mono rounded-xl border border-slate-300 px-3 py-2 bg-white focus:outline-none focus:ring-2 focus:ring-blue-500"
              />
            </div>

            <div className="flex items-center justify-between pt-1">
              <button
                id="save-credentials-btn"
                type="submit"
                className="px-4 py-2 bg-blue-600 text-white text-xs font-semibold rounded-xl hover:bg-blue-700 transition-colors shadow-xs"
              >
                Salvar Chaves
              </button>

              {url && (
                <button
                  id="clear-credentials-btn"
                  type="button"
                  onClick={handleClear}
                  className="text-xs text-rose-600 hover:underline"
                >
                  Limpar credenciais locais
                </button>
              )}

              {savedMsg && (
                <span className="text-xs text-emerald-600 font-semibold">
                  ✓ Credenciais salvas com sucesso!
                </span>
              )}
            </div>
          </form>

          {/* Script SQL para criar as tabelas */}
          <div>
            <div className="flex items-center justify-between mb-2">
              <div>
                <h3 className="text-xs font-bold text-slate-800 flex items-center gap-1.5 uppercase tracking-wider">
                  <Code2 className="h-4 w-4 text-blue-600" />
                  Script SQL para criar as tabelas no Supabase
                </h3>
                <p className="text-[11px] text-slate-500">
                  Cole no <strong>SQL Editor</strong> do painel Supabase e clique em <strong>Run</strong>.
                </p>
              </div>
              <button
                id="copy-sql-script-btn"
                onClick={handleCopySql}
                className="flex items-center gap-1.5 px-3 py-1.5 rounded-lg text-xs font-medium bg-slate-900 text-white hover:bg-slate-800 transition-colors cursor-pointer"
              >
                {copied ? (
                  <>
                    <Check className="h-3.5 w-3.5 text-emerald-400" />
                    Copiado!
                  </>
                ) : (
                  <>
                    <Copy className="h-3.5 w-3.5" />
                    Copiar SQL
                  </>
                )}
              </button>
            </div>

            <pre className="p-4 rounded-xl bg-slate-950 text-slate-100 font-mono text-xs overflow-x-auto leading-relaxed border border-slate-800 max-h-56">
              {SUPABASE_SQL_SCHEMA}
            </pre>
          </div>
        </div>

        {/* Modal Footer */}
        <div className="border-t border-slate-100 px-6 py-3.5 bg-slate-50/50 flex justify-end">
          <button
            id="close-sql-modal-footer-btn"
            onClick={onClose}
            className="px-5 py-2 bg-slate-900 hover:bg-slate-800 text-white text-xs font-semibold rounded-xl transition-colors"
          >
            Fechar
          </button>
        </div>
      </div>
    </div>
  );
};
