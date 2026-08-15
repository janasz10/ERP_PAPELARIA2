import { useState, FC, FormEvent } from 'react';
import { ShoppingCart, Check, AlertCircle, ArrowRight, Package, Calculator, Layers, DollarSign, Sparkles } from 'lucide-react';
import { Produto } from '../types';
import { formatCurrency } from '../lib/formatters';

interface VendasViewProps {
  produtos: Produto[];
  isLoading: boolean;
  onRegistrarVenda: (produtoId: string, quantidade: number, valorTotal: number) => Promise<boolean>;
  onNavigateToProdutos: () => void;
}

export const VendasView: FC<VendasViewProps> = ({
  produtos,
  isLoading,
  onRegistrarVenda,
  onNavigateToProdutos,
}) => {
  const [selectedProdutoId, setSelectedProdutoId] = useState<string>('');
  const [quantidade, setQuantidade] = useState<string>('1');
  const [isSubmitting, setIsSubmitting] = useState(false);
  const [errorMsg, setErrorMsg] = useState<string | null>(null);
  const [successMsg, setSuccessMsg] = useState<string | null>(null);

  // Produto selecionado
  const selectedProduto = produtos.find((p) => p.id === selectedProdutoId);

  // Quantidade numérica informada
  const quantidadeNum = parseInt(quantidade, 10) || 0;

  // Preço unitário e cálculo automático do valor da venda
  const precoUnitario = selectedProduto ? Number(selectedProduto.preco) : 0;
  const estoqueDisponivel = selectedProduto ? Number(selectedProduto.quantidade_estoque) : 0;
  const valorTotalVenda = quantidadeNum > 0 && selectedProduto ? quantidadeNum * precoUnitario : 0;
  const novoEstoqueProjetado = selectedProduto ? estoqueDisponivel - quantidadeNum : 0;

  // Validação do estoque
  const estoqueInsuficiente = selectedProduto ? quantidadeNum > estoqueDisponivel : false;
  const semEstoque = selectedProduto ? estoqueDisponivel <= 0 : false;

  const handleSubmit = async (e: FormEvent) => {
    e.preventDefault();
    setErrorMsg(null);
    setSuccessMsg(null);

    if (!selectedProdutoId) {
      setErrorMsg('Por favor, selecione um produto cadastrado.');
      return;
    }

    if (!selectedProduto) {
      setErrorMsg('Produto selecionado inválido.');
      return;
    }

    if (quantidadeNum <= 0) {
      setErrorMsg('A quantidade vendida deve ser no mínimo 1 unidade.');
      return;
    }

    if (quantidadeNum > selectedProduto.quantidade_estoque) {
      setErrorMsg(
        `Quantidade indisponível em estoque. O estoque atual é de apenas ${selectedProduto.quantidade_estoque} unidades.`
      );
      return;
    }

    setIsSubmitting(true);

    const success = await onRegistrarVenda(
      selectedProduto.id,
      quantidadeNum,
      valorTotalVenda
    );

    setIsSubmitting(false);

    if (success) {
      setSuccessMsg(
        `Venda de ${quantidadeNum}x "${selectedProduto.nome}" (${formatCurrency(valorTotalVenda)}) registrada com sucesso! O novo estoque é de ${novoEstoqueProjetado} unidades.`
      );
      setQuantidade('1');
    } else {
      setErrorMsg('Falha ao registrar venda. Verifique a conexão com o banco de dados.');
    }
  };

  return (
    <div className="max-w-3xl mx-auto space-y-6">
      {produtos.length === 0 && !isLoading ? (
        <div className="bg-white rounded-2xl border border-slate-200 p-8 sm:p-12 text-center shadow-xs">
          <div className="w-16 h-16 rounded-2xl bg-blue-50 text-blue-600 flex items-center justify-center mx-auto mb-4">
            <Package className="h-8 w-8" />
          </div>
          <h3 className="text-base font-bold text-slate-800 mb-1">Nenhum produto cadastrado para vender</h3>
          <p className="text-xs text-slate-500 max-w-md mx-auto mb-6">
            Para registrar uma venda, é necessário cadastrar os produtos no módulo de Produtos e Estoque.
          </p>
          <button
            id="ir-para-produtos-btn"
            onClick={onNavigateToProdutos}
            className="inline-flex items-center gap-2 px-5 py-2.5 bg-blue-600 hover:bg-blue-700 text-white rounded-xl text-xs font-semibold transition-colors shadow-xs"
          >
            Cadastrar Produtos Agora <ArrowRight className="h-4 w-4" />
          </button>
        </div>
      ) : (
        <div className="bg-white rounded-2xl border border-slate-200 p-6 sm:p-8 shadow-xs">
          <div className="pb-5 mb-6 border-b border-slate-100 flex items-center gap-3">
            <div className="w-10 h-10 rounded-xl bg-blue-50 text-blue-600 flex items-center justify-center">
              <ShoppingCart className="h-5 w-5" />
            </div>
            <div>
              <h3 className="text-base font-bold text-slate-900">Registrar Saída / Venda</h3>
              <p className="text-xs text-slate-500">
                Selecione o produto e a quantidade. O cálculo do valor e a baixa no estoque são automáticos.
              </p>
            </div>
          </div>

          {/* Alertas de Erro ou Sucesso */}
          {errorMsg && (
            <div className="mb-6 p-4 bg-rose-50 border border-rose-200 rounded-xl flex items-start gap-2.5 text-xs text-rose-700">
              <AlertCircle className="h-4 w-4 shrink-0 text-rose-500 mt-0.5" />
              <span>{errorMsg}</span>
            </div>
          )}

          {successMsg && (
            <div className="mb-6 p-4 bg-emerald-50 border border-emerald-200 rounded-xl flex items-start gap-2.5 text-xs text-emerald-800">
              <Check className="h-4 w-4 shrink-0 text-emerald-600 mt-0.5" />
              <span className="leading-relaxed">{successMsg}</span>
            </div>
          )}

          <form onSubmit={handleSubmit} className="space-y-6">
            {/* 1. Seleção do Produto */}
            <div>
              <label htmlFor="select-produto-venda" className="block text-xs font-semibold text-slate-700 mb-1.5">
                1. Selecione o Produto Cadastrado <span className="text-rose-500">*</span>
              </label>
              <select
                id="select-produto-venda"
                value={selectedProdutoId}
                onChange={(e) => {
                  setSelectedProdutoId(e.target.value);
                  setErrorMsg(null);
                }}
                className="w-full text-xs rounded-xl border border-slate-300 px-3.5 py-2.5 text-slate-800 bg-white focus:outline-none focus:ring-2 focus:ring-blue-500 focus:border-blue-500"
                required
              >
                <option value="">-- Escolha um produto disponível --</option>
                {produtos.map((prod) => (
                  <option key={prod.id} value={prod.id} disabled={prod.quantidade_estoque <= 0}>
                    {prod.nome} — {formatCurrency(prod.preco)} ({prod.quantidade_estoque} un. em estoque)
                    {prod.quantidade_estoque <= 0 ? ' [ESGOTADO]' : ''}
                  </option>
                ))}
              </select>
            </div>

            {/* Painel Didático de Informações do Produto Selecionado */}
            {selectedProduto && (
              <div className="grid grid-cols-1 sm:grid-cols-2 gap-4 p-4 rounded-xl bg-slate-50 border border-slate-200">
                <div className="flex items-center gap-3">
                  <div className="w-9 h-9 rounded-lg bg-blue-100 text-blue-700 flex items-center justify-center">
                    <DollarSign className="h-4 w-4" />
                  </div>
                  <div>
                    <span className="text-[11px] text-slate-500 block">Preço Unitário</span>
                    <span className="text-sm font-bold text-slate-900">
                      {formatCurrency(selectedProduto.preco)}
                    </span>
                  </div>
                </div>

                <div className="flex items-center gap-3">
                  <div className={`w-9 h-9 rounded-lg flex items-center justify-center ${
                    selectedProduto.quantidade_estoque === 0
                      ? 'bg-rose-100 text-rose-700'
                      : 'bg-emerald-100 text-emerald-700'
                  }`}>
                    <Layers className="h-4 w-4" />
                  </div>
                  <div>
                    <span className="text-[11px] text-slate-500 block">Estoque Atual</span>
                    <span className={`text-sm font-bold ${
                      selectedProduto.quantidade_estoque === 0 ? 'text-rose-600' : 'text-slate-900'
                    }`}>
                      {selectedProduto.quantidade_estoque} {selectedProduto.quantidade_estoque === 1 ? 'unidade' : 'unidades'}
                    </span>
                  </div>
                </div>
              </div>
            )}

            {/* 2. Quantidade Vendida */}
            <div>
              <label htmlFor="input-quantidade-venda" className="block text-xs font-semibold text-slate-700 mb-1.5">
                2. Quantidade Vendida <span className="text-rose-500">*</span>
              </label>
              <input
                id="input-quantidade-venda"
                type="number"
                min="1"
                max={selectedProduto ? selectedProduto.quantidade_estoque : undefined}
                step="1"
                disabled={!selectedProdutoId || semEstoque}
                placeholder="Ex: 2"
                value={quantidade}
                onChange={(e) => {
                  setQuantidade(e.target.value);
                  setErrorMsg(null);
                }}
                className={`w-full text-xs rounded-xl border px-3.5 py-2.5 text-slate-800 placeholder-slate-400 focus:outline-none focus:ring-2 ${
                  estoqueInsuficiente
                    ? 'border-rose-300 ring-rose-200 focus:ring-rose-500'
                    : 'border-slate-300 focus:ring-blue-500 focus:border-blue-500'
                } disabled:bg-slate-100 disabled:text-slate-400 bg-white`}
                required
              />

              {estoqueInsuficiente && (
                <p className="mt-2 text-[11px] text-rose-600 font-medium flex items-center gap-1">
                  <AlertCircle className="h-3.5 w-3.5" />
                  A quantidade informada ({quantidadeNum}) excede o estoque disponível ({estoqueDisponivel}).
                </p>
              )}
            </div>

            {/* 3. Cálculo Automático do Valor da Venda (Destaque Didático) */}
            {selectedProduto && (
              <div className="p-5 rounded-2xl bg-blue-50/70 border border-blue-100 space-y-3">
                <div className="flex items-center gap-1.5 text-xs font-bold text-blue-900">
                  <Calculator className="h-4 w-4 text-blue-600" />
                  <span>Cálculo Automático da Venda:</span>
                </div>

                <div className="flex flex-col sm:flex-row sm:items-center justify-between text-xs pt-2 border-t border-blue-200/60 gap-2">
                  <div className="text-slate-600">
                    <span className="font-bold text-slate-900">{quantidadeNum}</span> {quantidadeNum === 1 ? 'unidade' : 'unidades'} × <span className="font-bold text-slate-900">{formatCurrency(precoUnitario)}</span>
                  </div>
                  <div className="text-right">
                    <span className="text-[11px] text-slate-500 block">Valor Total:</span>
                    <span className="text-xl font-extrabold text-blue-600">
                      {formatCurrency(valorTotalVenda)}
                    </span>
                  </div>
                </div>

                <div className="pt-2 border-t border-blue-200/60 text-[11px] text-slate-600 flex justify-between">
                  <span>Novo estoque após a venda:</span>
                  <span className={`font-bold ${novoEstoqueProjetado < 0 ? 'text-rose-600' : 'text-slate-800'}`}>
                    {estoqueDisponivel} - {quantidadeNum} = {novoEstoqueProjetado >= 0 ? `${novoEstoqueProjetado} unidades` : 'Inválido'}
                  </span>
                </div>
              </div>
            )}

            {/* Botão de Registro */}
            <div className="pt-2">
              <button
                id="registrar-venda-btn"
                type="submit"
                disabled={
                  isSubmitting ||
                  !selectedProdutoId ||
                  semEstoque ||
                  estoqueInsuficiente ||
                  quantidadeNum <= 0
                }
                className="w-full flex items-center justify-center gap-2 py-3.5 px-6 bg-blue-600 hover:bg-blue-700 text-white rounded-xl text-xs font-bold transition-all disabled:opacity-50 disabled:cursor-not-allowed shadow-xs cursor-pointer"
              >
                <ShoppingCart className="h-4 w-4" />
                {isSubmitting ? 'Registrando Venda no Supabase...' : 'Confirmar e Registrar Venda'}
              </button>
            </div>
          </form>
        </div>
      )}
    </div>
  );
};
