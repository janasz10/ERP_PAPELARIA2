import { FC } from 'react';
import { LayoutDashboard, Package, ShoppingCart, Database, CheckCircle2, AlertCircle, Sparkles } from 'lucide-react';
import { TabType } from '../types';

interface SidebarProps {
  activeTab: TabType;
  setActiveTab: (tab: TabType) => void;
  isSupabaseConfigured: boolean;
  onOpenSqlModal: () => void;
  isOpenMobile: boolean;
  onCloseMobile: () => void;
}

export const Sidebar: FC<SidebarProps> = ({
  activeTab,
  setActiveTab,
  isSupabaseConfigured,
  onOpenSqlModal,
  isOpenMobile,
  onCloseMobile,
}) => {
  const handleNavClick = (tab: TabType) => {
    setActiveTab(tab);
    onCloseMobile();
  };

  return (
    <>
      {/* Mobile backdrop */}
      {isOpenMobile && (
        <div
          className="fixed inset-0 z-40 bg-slate-950/60 backdrop-blur-xs md:hidden"
          onClick={onCloseMobile}
        />
      )}

      {/* Sidebar Container */}
      <aside
        className={`fixed md:static inset-y-0 left-0 z-50 w-64 bg-slate-900 text-white flex flex-col border-r border-slate-800 transition-transform duration-200 ease-in-out ${
          isOpenMobile ? 'translate-x-0' : '-translate-x-full md:translate-x-0'
        }`}
      >
        {/* Brand Header */}
        <div className="p-6 border-b border-slate-800">
          <div className="flex items-center justify-between">
            <h1 className="text-xl font-bold tracking-tight text-white">
              Papelaria<span className="text-blue-400">Didática</span>
            </h1>
          </div>
          <p className="text-[10px] text-slate-400 mt-1 uppercase tracking-widest font-mono">
            Sistema ERP Simples
          </p>
        </div>

        {/* Navigation Items */}
        <nav className="flex-1 p-4 space-y-2">
          {/* Dashboard */}
          <button
            id="nav-sidebar-dashboard"
            onClick={() => handleNavClick('dashboard')}
            className={`w-full text-left px-4 py-3 rounded-xl flex items-center space-x-3 cursor-pointer transition-all ${
              activeTab === 'dashboard'
                ? 'bg-blue-600 text-white shadow-sm font-medium'
                : 'text-slate-400 hover:bg-slate-800 hover:text-slate-200 font-medium'
            }`}
          >
            <div
              className={`w-5 h-5 border-2 rounded-xs flex items-center justify-center ${
                activeTab === 'dashboard' ? 'border-white opacity-90' : 'border-slate-500'
              }`}
            >
              <LayoutDashboard className="h-3 w-3" />
            </div>
            <span className="text-sm">Dashboard</span>
          </button>

          {/* Produtos */}
          <button
            id="nav-sidebar-produtos"
            onClick={() => handleNavClick('produtos')}
            className={`w-full text-left px-4 py-3 rounded-xl flex items-center space-x-3 cursor-pointer transition-all ${
              activeTab === 'produtos'
                ? 'bg-blue-600 text-white shadow-sm font-medium'
                : 'text-slate-400 hover:bg-slate-800 hover:text-slate-200 font-medium'
            }`}
          >
            <div
              className={`w-5 h-5 border-2 rounded-xs flex items-center justify-center ${
                activeTab === 'produtos' ? 'border-white opacity-90' : 'border-slate-500'
              }`}
            >
              <Package className="h-3 w-3" />
            </div>
            <span className="text-sm">Produtos</span>
          </button>

          {/* Vendas */}
          <button
            id="nav-sidebar-vendas"
            onClick={() => handleNavClick('vendas')}
            className={`w-full text-left px-4 py-3 rounded-xl flex items-center space-x-3 cursor-pointer transition-all ${
              activeTab === 'vendas'
                ? 'bg-blue-600 text-white shadow-sm font-medium'
                : 'text-slate-400 hover:bg-slate-800 hover:text-slate-200 font-medium'
            }`}
          >
            <div
              className={`w-5 h-5 border-2 rounded-xs flex items-center justify-center ${
                activeTab === 'vendas' ? 'border-white opacity-90' : 'border-slate-500'
              }`}
            >
              <ShoppingCart className="h-3 w-3" />
            </div>
            <span className="text-sm">Vendas</span>
          </button>
        </nav>

        {/* Supabase Status Box */}
        <div className="p-4 bg-slate-800/50 m-4 rounded-xl border border-slate-700/80">
          <div className="flex items-center justify-between mb-2">
            <p className="text-[10px] text-blue-400 font-bold uppercase tracking-wide">
              Status Supabase
            </p>
            <button
              onClick={onOpenSqlModal}
              className="text-[10px] text-slate-400 hover:text-blue-300 underline font-mono"
            >
              Config
            </button>
          </div>
          <div className="flex items-center justify-between">
            <div className="flex items-center space-x-2">
              <div
                className={`w-2 h-2 rounded-full ${
                  isSupabaseConfigured ? 'bg-emerald-500 shadow-xs shadow-emerald-500/50' : 'bg-amber-500 animate-pulse'
                }`}
              />
              <span className="text-xs text-slate-300 font-medium">
                {isSupabaseConfigured ? 'Conectado' : 'Pendente'}
              </span>
            </div>
            <button
              id="sidebar-open-sql-btn"
              onClick={onOpenSqlModal}
              className="px-2 py-1 bg-slate-700/60 hover:bg-slate-700 rounded text-[11px] text-slate-200 flex items-center gap-1 transition-colors"
            >
              <Database className="h-3 w-3 text-blue-400" />
              <span>SQL</span>
            </button>
          </div>
        </div>
      </aside>
    </>
  );
};
