import { FC } from 'react';
import { Menu, Plus, ShoppingCart, Database, CheckCircle2, AlertCircle } from 'lucide-react';
import { TabType } from '../types';

interface HeaderProps {
  activeTab: TabType;
  setActiveTab: (tab: TabType) => void;
  isSupabaseConfigured: boolean;
  onOpenSqlModal: () => void;
  onToggleMobileSidebar: () => void;
}

export const Header: FC<HeaderProps> = ({
  activeTab,
  setActiveTab,
  isSupabaseConfigured,
  onOpenSqlModal,
  onToggleMobileSidebar,
}) => {
  const getTitle = () => {
    switch (activeTab) {
      case 'dashboard':
        return 'Visão Geral';
      case 'produtos':
        return 'Produtos e Estoque';
      case 'vendas':
        return 'Registrar Venda';
      default:
        return 'Painel';
    }
  };

  return (
    <header className="h-16 bg-white border-b border-slate-200 flex items-center justify-between px-4 sm:px-8 shrink-0 z-20">
      <div className="flex items-center gap-3">
        {/* Mobile menu trigger button */}
        <button
          id="mobile-sidebar-toggle-btn"
          type="button"
          onClick={onToggleMobileSidebar}
          className="p-2 -ml-2 text-slate-600 hover:text-slate-900 rounded-lg md:hidden hover:bg-slate-100"
          aria-label="Abrir Menu"
        >
          <Menu className="h-5 w-5" />
        </button>

        <h2 className="text-base sm:text-lg font-bold text-slate-800 tracking-tight">
          {getTitle()}
        </h2>
      </div>

      <div className="flex items-center space-x-3 sm:space-x-4">
        {/* Quick action button based on active tab */}
        {activeTab !== 'vendas' ? (
          <button
            id="header-quick-nova-venda-btn"
            onClick={() => setActiveTab('vendas')}
            className="bg-blue-600 hover:bg-blue-700 text-white px-3 sm:px-4 py-2 rounded-lg text-xs sm:text-sm font-semibold transition-colors flex items-center gap-1.5 shadow-xs cursor-pointer"
          >
            <ShoppingCart className="h-4 w-4" />
            <span className="hidden sm:inline">Nova Venda</span>
            <span className="sm:hidden">Vender</span>
          </button>
        ) : (
          <button
            id="header-quick-novo-produto-btn"
            onClick={() => setActiveTab('produtos')}
            className="bg-blue-600 hover:bg-blue-700 text-white px-3 sm:px-4 py-2 rounded-lg text-xs sm:text-sm font-semibold transition-colors flex items-center gap-1.5 shadow-xs cursor-pointer"
          >
            <Plus className="h-4 w-4" />
            <span className="hidden sm:inline">Novo Produto</span>
            <span className="sm:hidden">Produto</span>
          </button>
        )}

        {/* Database Status Button */}
        <button
          id="header-supabase-btn"
          onClick={onOpenSqlModal}
          className={`flex items-center gap-1.5 px-3 py-1.5 rounded-lg text-xs font-medium border transition-colors ${
            isSupabaseConfigured
              ? 'border-emerald-200 bg-emerald-50 text-emerald-800 hover:bg-emerald-100'
              : 'border-amber-200 bg-amber-50 text-amber-800 hover:bg-amber-100'
          }`}
          title="Configuração do Banco Supabase e Script SQL"
        >
          <Database className="h-3.5 w-3.5 text-slate-600" />
          <span className="hidden lg:inline">Supabase:</span>
          {isSupabaseConfigured ? (
            <span className="flex items-center gap-1 text-[11px] font-semibold text-emerald-700">
              <CheckCircle2 className="h-3 w-3" /> OK
            </span>
          ) : (
            <span className="flex items-center gap-1 text-[11px] font-semibold text-amber-700">
              <AlertCircle className="h-3 w-3" /> SQL
            </span>
          )}
        </button>
      </div>
    </header>
  );
};
