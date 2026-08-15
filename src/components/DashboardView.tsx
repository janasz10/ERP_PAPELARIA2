import { FC } from 'react';
import { Package, Layers, ShoppingBag, DollarSign, Calendar, ArrowRight, ShoppingCart, Database, CheckCircle2, Code2, Sparkles } from 'lucide-react';
import { Produto, Venda } from '../types';
import { formatCurrency, formatDate } from '../lib/formatters';

interface DashboardViewProps {
  produtos: Produto[];
  vendas: Venda[];
  isLoading: boolean;
  onNavigateToVendas: () => void;
  onNavigateToProdutos: () => void;
  onOpenSqlModal: () => void;
  isSupabaseConfigured: boolean;
}

export const DashboardView: FC<DashboardViewProps> = ({
  produtos,
  vendas,
  isLoading,
  onNavigateToVendas,
  onNavigateToProdutos,
  onOpenSqlModal,
  isSupabaseConfigured,
}) => {
  // 1. Total de produtos cadastrados
  const totalProdutosCadastrados = produtos.length;

  // 2. Total de unidades em estoque
  const totalUnidadesEstoque = produtos.reduce(
    (acc, prod) => acc + (Number(prod.quantidade_estoque) || 0),
    0
  );

  // 3. Quantidade de vendas realizadas
  const quantidadeVendasRealizadas = vendas.length;

  // 4. Valor total vendido
  const valorTotalVendido = vendas.reduce(
    (acc, venda) => acc + (Number(venda.valor_total) || 0),
    0
  );

  return (
    <div className="space-y-8">
      {/* 4 Cards de Métricas Principais - Geometric Balance Theme */}
      <div className="grid grid-cols-1 sm:grid-cols-2 lg:grid-cols-4 gap-6">
        {/* Card 1: Total de Produtos Cadastrados */}
        <div
          id="card-total-produtos"
          className="bg-white p-6 rounded-2xl border border-slate-200 shadow-xs flex flex-col justify-between"
        >
          <div>
            <div className="flex items-center justify-between">
              <span className="text-sm text-slate-500 font-medium">Produtos Cadastrados</span>
              <div className="w-8 h-8 rounded-lg bg-blue-50 text-blue-600 flex items-center justify-center">
                <Package className="h-4 w-4" />
              </div>
            </div>
            <div className="text-3xl font-bold mt-2 text-slate-900">
              {isLoading ? '...' : totalProdutosCadastrados}
            </div>
          </div>
          <div className="w-full bg-slate-100 h-1.5 mt-4 rounded-full overflow-hidden">
            <div
              className="bg-blue-500 h-full rounded-full transition-all duration-500"
              style={{ width: `${Math.min(totalProdutosCadastrados * 10, 100)}%` }}
            />
          </div>
        </div>

        {/* Card 2: Unidades em Estoque */}
        <div
          id="card-total-estoque"
          className="bg-white p-6 rounded-2xl border border-slate-200 shadow-xs flex flex-col justify-between"
        >
          <div>
            <div className="flex items-center justify-between">
              <span className="text-sm text-slate-500 font-medium">Unidades em Estoque</span>
              <div className="w-8 h-8 rounded-lg bg-emerald-50 text-emerald-600 flex items-center justify-center">
                <Layers className="h-4 w-4" />
              </div>
            </div>
            <div className="text-3xl font-bold mt-2 text-slate-900">
              {isLoading ? '...' : totalUnidadesEstoque}
            </div>
          </div>
          <div className="w-full bg-slate-100 h-1.5 mt-4 rounded-full overflow-hidden">
            <div
              className="bg-emerald-500 h-full rounded-full transition-all duration-500"
              style={{ width: `${Math.min(totalUnidadesEstoque * 5, 100)}%` }}
            />
          </div>
        </div>

        {/* Card 3: Vendas Realizadas */}
        <div
          id="card-total-vendas"
          className="bg-white p-6 rounded-2xl border border-slate-200 shadow-xs flex flex-col justify-between"
        >
          <div>
            <div className="flex items-center justify-between">
              <span className="text-sm text-slate-500 font-medium">Vendas Realizadas</span>
              <div className="w-8 h-8 rounded-lg bg-orange-50 text-orange-600 flex items-center justify-center">
                <ShoppingBag className="h-4 w-4" />
              </div>
            </div>
            <div className="text-3xl font-bold mt-2 text-slate-900">
              {isLoading ? '...' : quantidadeVendasRealizadas}
            </div>
          </div>
          <div className="w-full bg-slate-100 h-1.5 mt-4 rounded-full overflow-hidden">
            <div
              className="bg-orange-500 h-full rounded-full transition-all duration-500"
              style={{ width: `${Math.min(quantidadeVendasRealizadas * 10, 100)}%` }}
            />
          </div>
        </div>

        {/* Card 4: Valor Total Vendido */}
        <div
          id="card-valor-total-vendido"
          className="bg-white p-6 rounded-2xl border border-slate-200 shadow-xs flex flex-col justify-between"
        >
          <div>
            <div className="flex items-center justify-between">
              <span className="text-sm text-slate-500 font-medium">Valor Total Vendido</span>
              <div className="w-8 h-8 rounded-lg bg-blue-50 text-blue-700 flex items-center justify-center">
                <DollarSign className="h-4 w-4" />
              </div>
            </div>
            <div className="text-2xl lg:text-3xl font-bold mt-2 text-blue-600">
              {isLoading ? '...' : formatCurrency(valorTotalVendido)}
            </div>
          </div>
          <div className="w-full bg-slate-100 h-1.5 mt-4 rounded-full overflow-hidden">
            <div
              className="bg-blue-600 h-full rounded-full transition-all duration-500"
              style={{ width: `${valorTotalVendido > 0 ? 100 : 0}%` }}
            />
          </div>
        </div>
      </div>

      {/* Grid Principal: Tabela de Vendas + Painel Didático/Supabase */}
      <div className="grid grid-cols-1 lg:grid-cols-3 gap-8">
        {/* Tabela de Vendas Realizadas (Span 2) */}
        <div className="lg:col-span-2 bg-white rounded-2xl border border-slate-200 shadow-xs flex flex-col overflow-hidden">
          <div className="p-5 border-b border-slate-100 flex justify-between items-center bg-slate-50/50">
            <div>
              <h3 className="font-bold text-slate-800 text-sm">Vendas Recentes</h3>
              <p className="text-xs text-slate-500">Histórico de saídas registradas com baixa no estoque</p>
            </div>
            {vendas.length > 0 && (
              <button
                onClick={onNavigateToVendas}
                className="text-xs font-semibold text-blue-600 hover:text-blue-700 flex items-center gap-1 transition-colors"
              >
                Nova Venda <ArrowRight className="h-3.5 w-3.5" />
              </button>
            )}
          </div>

          <div className="overflow-x-auto">
            <table className="w-full text-left text-xs text-slate-700">
              <thead className="bg-slate-50 text-slate-500 font-semibold uppercase tracking-wider border-b border-slate-200">
                <tr>
                  <th scope="col" className="px-6 py-3.5">
                    <div className="flex items-center gap-1.5">
                      <Calendar className="h-3.5 w-3.5 text-slate-400" />
                      Data
                    </div>
                  </th>
                  <th scope="col" className="px-6 py-3.5">Produto</th>
                  <th scope="col" className="px-6 py-3.5 text-center">Qtd.</th>
                  <th scope="col" className="px-6 py-3.5 text-right">Valor Total</th>
                </tr>
              </thead>
              <tbody className="divide-y divide-slate-100">
                {vendas.length === 0 ? (
                  <tr>
                    <td colSpan={4} className="px-6 py-12 text-center text-slate-400">
                      <div className="flex flex-col items-center justify-center gap-2.5">
                        <div className="w-12 h-12 rounded-xl bg-slate-100 flex items-center justify-center text-slate-400">
                          <ShoppingCart className="h-6 w-6 stroke-[1.5]" />
                        </div>
                        <p className="font-semibold text-slate-700">Nenhuma venda registrada ainda</p>
                        <p className="text-xs text-slate-400 max-w-sm">
                          Cadastre produtos no módulo <strong>Produtos</strong> e registre saídas no módulo <strong>Vendas</strong>.
                        </p>
                        {produtos.length === 0 ? (
                          <button
                            onClick={onNavigateToProdutos}
                            className="mt-2 px-4 py-2 bg-blue-600 text-white rounded-lg text-xs font-semibold hover:bg-blue-700 transition-colors shadow-xs"
                          >
                            Cadastrar Primeiro Produto
                          </button>
                        ) : (
                          <button
                            onClick={onNavigateToVendas}
                            className="mt-2 px-4 py-2 bg-blue-600 text-white rounded-lg text-xs font-semibold hover:bg-blue-700 transition-colors shadow-xs"
                          >
                            Registrar Primeira Venda
                          </button>
                        )}
                      </div>
                    </td>
                  </tr>
                ) : (
                  vendas.map((venda) => {
                    const nomeProduto = venda.produtos?.nome || 'Produto não encontrado';
                    return (
                      <tr key={venda.id} className="hover:bg-slate-50/70 transition-colors">
                        <td className="px-6 py-4 font-medium text-slate-500 whitespace-nowrap">
                          {formatDate(venda.created_at)}
                        </td>
                        <td className="px-6 py-4 font-semibold text-slate-900">
                          {nomeProduto}
                          {venda.produtos?.categoria && (
                            <span className="ml-2 text-[10px] bg-slate-100 text-slate-600 px-2 py-0.5 rounded font-normal">
                              {venda.produtos.categoria}
                            </span>
                          )}
                        </td>
                        <td className="px-6 py-4 text-center font-bold text-slate-700">
                          {venda.quantidade} {venda.quantidade === 1 ? 'un' : 'un'}
                        </td>
                        <td className="px-6 py-4 text-right font-bold text-emerald-600 whitespace-nowrap">
                          {formatCurrency(venda.valor_total)}
                        </td>
                      </tr>
                    );
                  })
                )}
              </tbody>
            </table>
          </div>
        </div>

        {/* Card Lateral Didático & Banco de Dados (Span 1) - Geometric Dark Card */}
        <div className="bg-slate-900 rounded-2xl text-white p-6 shadow-xl flex flex-col justify-between border border-slate-800">
          <div>
            <div className="flex items-center space-x-2 text-orange-400 mb-4">
              <div className="w-4 h-4 bg-orange-400 rounded-xs flex items-center justify-center">
                <Database className="h-2.5 w-2.5 text-slate-900" />
              </div>
              <span className="font-bold text-xs tracking-wider uppercase">SUPABASE & REGRAS DO ERP</span>
            </div>

            <h4 className="text-lg font-bold tracking-tight mb-2 text-white">
              Controle de Estoque Inteligente
            </h4>
            <p className="text-slate-400 text-xs leading-relaxed mb-4">
              Ao confirmar uma venda, o sistema calcula o valor total (quantidade × preço) e desconecta unidades em tempo real do estoque.
            </p>

            <div className="bg-slate-950 p-4 rounded-xl border border-slate-800 space-y-2.5 mb-4">
              <div className="flex items-center justify-between text-[11px]">
                <span className="text-slate-400 font-mono">1. Cadastro Manual</span>
                <span className="text-blue-400 font-mono">INSERT produtos</span>
              </div>
              <div className="flex items-center justify-between text-[11px]">
                <span className="text-slate-400 font-mono">2. Registrar Venda</span>
                <span className="text-emerald-400 font-mono">INSERT vendas</span>
              </div>
              <div className="flex items-center justify-between text-[11px]">
                <span className="text-slate-400 font-mono">3. Atualizar Estoque</span>
                <span className="text-orange-400 font-mono">UPDATE produtos</span>
              </div>
            </div>

            <div className="p-3 bg-slate-800/60 rounded-xl border border-slate-700/60">
              <div className="flex items-center gap-2 mb-1">
                <div
                  className={`w-2 h-2 rounded-full ${
                    isSupabaseConfigured ? 'bg-emerald-400' : 'bg-amber-400 animate-pulse'
                  }`}
                />
                <span className="text-xs font-semibold text-slate-200">
                  {isSupabaseConfigured ? 'Banco Supabase Ativo' : 'Aguardando Configuração'}
                </span>
              </div>
              <p className="text-[11px] text-slate-400">
                {isSupabaseConfigured
                  ? 'Os dados estão sincronizados na nuvem em tempo real.'
                  : 'Você pode utilizar as credenciais no .env ou localmente no navegador.'}
              </p>
            </div>
          </div>

          <div className="mt-6 pt-4 border-t border-slate-800">
            <button
              id="dashboard-open-sql-btn"
              onClick={onOpenSqlModal}
              className="w-full bg-slate-800 hover:bg-slate-700 text-white font-medium py-2.5 px-4 rounded-xl text-xs flex items-center justify-center space-x-2 transition-colors border border-slate-700"
            >
              <Code2 className="h-4 w-4 text-blue-400" />
              <span>Ver Script SQL & Credenciais</span>
            </button>
          </div>
        </div>
      </div>
    </div>
  );
};
