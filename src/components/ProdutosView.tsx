import { useState, FC, FormEvent } from 'react';
import { Plus, Edit2, Trash2, Check, X, AlertCircle, Package, Layers, Tag, Search } from 'lucide-react';
import { Produto } from '../types';
import { formatCurrency } from '../lib/formatters';

interface ProdutosViewProps {
  produtos: Produto[];
  isLoading: boolean;
  onAddProduto: (produto: Omit<Produto, 'id' | 'created_at'>) => Promise<boolean>;
  onUpdateProduto: (id: string, produto: Partial<Omit<Produto, 'id' | 'created_at'>>) => Promise<boolean>;
  onDeleteProduto: (id: string) => Promise<boolean>;
}

export const ProdutosView: FC<ProdutosViewProps> = ({
  produtos,
  isLoading,
  onAddProduto,
  onUpdateProduto,
  onDeleteProduto,
}) => {
  // Estado para cadastro de novo produto
  const [nome, setNome] = useState('');
  const [categoria, setCategoria] = useState('');
  const [preco, setPreco] = useState('');
  const [quantidadeEstoque, setQuantidadeEstoque] = useState('');
  const [isSubmitting, setIsSubmitting] = useState(false);
  const [formError, setFormError] = useState<string | null>(null);
  const [formSuccess, setFormSuccess] = useState<string | null>(null);

  // Estado para busca rápida
  const [searchTerm, setSearchTerm] = useState('');

  // Estado para edição
  const [editingId, setEditingId] = useState<string | null>(null);
  const [editNome, setEditNome] = useState('');
  const [editCategoria, setEditCategoria] = useState('');
  const [editPreco, setEditPreco] = useState('');
  const [editQuantidadeEstoque, setEditQuantidadeEstoque] = useState('');
  const [isUpdating, setIsUpdating] = useState(false);

  // Estado para exclusão
  const [deletingId, setDeletingId] = useState<string | null>(null);

  // Sugestões de categorias didáticas de papelaria
  const sugestoesCategorias = ['Cadernos', 'Canetas', 'Papéis', 'Mochilas', 'Pintura & Arte', 'Escritório'];

  const handleCadastrar = async (e: FormEvent) => {
    e.preventDefault();
    setFormError(null);
    setFormSuccess(null);

    if (!nome.trim()) {
      setFormError('Por favor, informe o nome do produto.');
      return;
    }

    if (!categoria.trim()) {
      setFormError('Por favor, informe a categoria do produto.');
      return;
    }

    const precoNum = parseFloat(preco.replace(',', '.'));
    if (isNaN(precoNum) || precoNum < 0) {
      setFormError('Por favor, informe um preço válido (maior ou igual a 0).');
      return;
    }

    const estoqueNum = parseInt(quantidadeEstoque, 10);
    if (isNaN(estoqueNum) || estoqueNum < 0) {
      setFormError('Por favor, informe uma quantidade em estoque válida (número inteiro maior ou igual a 0).');
      return;
    }

    setIsSubmitting(true);
    const success = await onAddProduto({
      nome: nome.trim(),
      categoria: categoria.trim(),
      preco: precoNum,
      quantidade_estoque: estoqueNum,
    });

    setIsSubmitting(false);

    if (success) {
      setNome('');
      setCategoria('');
      setPreco('');
      setQuantidadeEstoque('');
      setFormSuccess('Produto cadastrado com sucesso no Supabase!');
      setTimeout(() => setFormSuccess(null), 3000);
    } else {
      setFormError('Erro ao cadastrar produto. Verifique a conexão com o Supabase.');
    }
  };

  const startEditing = (prod: Produto) => {
    setEditingId(prod.id);
    setEditNome(prod.nome);
    setEditCategoria(prod.categoria);
    setEditPreco(String(prod.preco));
    setEditQuantidadeEstoque(String(prod.quantidade_estoque));
  };

  const cancelEditing = () => {
    setEditingId(null);
    setEditNome('');
    setEditCategoria('');
    setEditPreco('');
    setEditQuantidadeEstoque('');
  };

  const handleSalvarEdicao = async (id: string) => {
    if (!editNome.trim() || !editCategoria.trim()) return;

    const precoNum = parseFloat(editPreco.replace(',', '.'));
    const estoqueNum = parseInt(editQuantidadeEstoque, 10);

    if (isNaN(precoNum) || precoNum < 0 || isNaN(estoqueNum) || estoqueNum < 0) {
      return;
    }

    setIsUpdating(true);
    const success = await onUpdateProduto(id, {
      nome: editNome.trim(),
      categoria: editCategoria.trim(),
      preco: precoNum,
      quantidade_estoque: estoqueNum,
    });
    setIsUpdating(false);

    if (success) {
      setEditingId(null);
    }
  };

  const handleConfirmDelete = async (id: string) => {
    setDeletingId(id);
    await onDeleteProduto(id);
    setDeletingId(null);
  };

  // Filtragem dos produtos
  const produtosFiltrados = produtos.filter((p) => {
    const termo = searchTerm.toLowerCase();
    return p.nome.toLowerCase().includes(termo) || p.categoria.toLowerCase().includes(termo);
  });

  return (
    <div className="space-y-8">
      {/* Formulário de Cadastro Manual - Geometric Balance Card */}
      <div className="bg-white rounded-2xl border border-slate-200 p-6 sm:p-7 shadow-xs">
        <div className="flex items-center justify-between pb-4 mb-5 border-b border-slate-100">
          <div className="flex items-center gap-2.5">
            <div className="w-8 h-8 rounded-lg bg-blue-50 text-blue-600 flex items-center justify-center">
              <Plus className="h-4 w-4" />
            </div>
            <div>
              <h3 className="text-sm font-bold text-slate-900">Cadastrar Novo Produto</h3>
              <p className="text-xs text-slate-500">Cadastre manualmente produtos no estoque</p>
            </div>
          </div>
        </div>

        {formError && (
          <div className="mb-5 p-3.5 bg-rose-50 border border-rose-200 rounded-xl flex items-center gap-2 text-xs text-rose-700">
            <AlertCircle className="h-4 w-4 shrink-0 text-rose-500" />
            <span>{formError}</span>
          </div>
        )}

        {formSuccess && (
          <div className="mb-5 p-3.5 bg-emerald-50 border border-emerald-200 rounded-xl flex items-center gap-2 text-xs text-emerald-700">
            <Check className="h-4 w-4 shrink-0 text-emerald-500" />
            <span>{formSuccess}</span>
          </div>
        )}

        <form onSubmit={handleCadastrar} className="space-y-5">
          <div className="grid grid-cols-1 sm:grid-cols-2 lg:grid-cols-4 gap-4">
            {/* 1. Nome do produto */}
            <div>
              <label htmlFor="input-nome-produto" className="block text-xs font-semibold text-slate-700 mb-1.5">
                Nome do Produto <span className="text-rose-500">*</span>
              </label>
              <input
                id="input-nome-produto"
                type="text"
                placeholder="Ex: Caderno Universitário 96fls"
                value={nome}
                onChange={(e) => setNome(e.target.value)}
                className="w-full text-xs rounded-xl border border-slate-300 px-3.5 py-2.5 text-slate-800 placeholder-slate-400 focus:outline-none focus:ring-2 focus:ring-blue-500 focus:border-blue-500 bg-white"
                required
              />
            </div>

            {/* 2. Categoria */}
            <div>
              <label htmlFor="input-categoria-produto" className="block text-xs font-semibold text-slate-700 mb-1.5">
                Categoria <span className="text-rose-500">*</span>
              </label>
              <input
                id="input-categoria-produto"
                type="text"
                placeholder="Ex: Cadernos, Canetas..."
                value={categoria}
                onChange={(e) => setCategoria(e.target.value)}
                className="w-full text-xs rounded-xl border border-slate-300 px-3.5 py-2.5 text-slate-800 placeholder-slate-400 focus:outline-none focus:ring-2 focus:ring-blue-500 focus:border-blue-500 bg-white"
                required
              />
              {/* Sugestões rápidas */}
              <div className="flex flex-wrap gap-1.5 mt-2">
                {sugestoesCategorias.slice(0, 3).map((sug) => (
                  <button
                    key={sug}
                    type="button"
                    onClick={() => setCategoria(sug)}
                    className="text-[10px] text-slate-500 hover:text-blue-600 bg-slate-100 hover:bg-blue-50 px-2 py-0.5 rounded-md transition-colors"
                  >
                    + {sug}
                  </button>
                ))}
              </div>
            </div>

            {/* 3. Preço */}
            <div>
              <label htmlFor="input-preco-produto" className="block text-xs font-semibold text-slate-700 mb-1.5">
                Preço Unitário (R$) <span className="text-rose-500">*</span>
              </label>
              <div className="relative">
                <div className="absolute inset-y-0 left-0 pl-3.5 flex items-center pointer-events-none text-slate-400 text-xs font-medium">
                  R$
                </div>
                <input
                  id="input-preco-produto"
                  type="number"
                  step="0.01"
                  min="0"
                  placeholder="15,00"
                  value={preco}
                  onChange={(e) => setPreco(e.target.value)}
                  className="w-full text-xs rounded-xl border border-slate-300 pl-10 pr-3.5 py-2.5 text-slate-800 placeholder-slate-400 focus:outline-none focus:ring-2 focus:ring-blue-500 focus:border-blue-500 bg-white"
                  required
                />
              </div>
            </div>

            {/* 4. Quantidade em Estoque */}
            <div>
              <label htmlFor="input-estoque-produto" className="block text-xs font-semibold text-slate-700 mb-1.5">
                Quantidade em Estoque <span className="text-rose-500">*</span>
              </label>
              <input
                id="input-estoque-produto"
                type="number"
                min="0"
                step="1"
                placeholder="Ex: 10"
                value={quantidadeEstoque}
                onChange={(e) => setQuantidadeEstoque(e.target.value)}
                className="w-full text-xs rounded-xl border border-slate-300 px-3.5 py-2.5 text-slate-800 placeholder-slate-400 focus:outline-none focus:ring-2 focus:ring-blue-500 focus:border-blue-500 bg-white"
                required
              />
            </div>
          </div>

          <div className="flex justify-end pt-2">
            <button
              id="cadastrar-produto-btn"
              type="submit"
              disabled={isSubmitting}
              className="flex items-center gap-2 px-6 py-2.5 bg-blue-600 hover:bg-blue-700 text-white rounded-xl text-xs font-semibold shadow-xs transition-all disabled:opacity-50 cursor-pointer"
            >
              <Plus className="h-4 w-4" />
              {isSubmitting ? 'Cadastrando...' : 'Cadastrar Produto'}
            </button>
          </div>
        </form>
      </div>

      {/* Lista / Tabela de Produtos - Geometric Balance Table */}
      <div className="bg-white rounded-2xl border border-slate-200 shadow-xs overflow-hidden">
        <div className="p-5 border-b border-slate-100 flex flex-col sm:flex-row sm:items-center sm:justify-between gap-3 bg-slate-50/50">
          <div>
            <h3 className="text-sm font-bold text-slate-900">Catálogo de Produtos & Estoque</h3>
            <p className="text-xs text-slate-500">
              Total: {produtos.length} {produtos.length === 1 ? 'produto' : 'produtos'} cadastrados
            </p>
          </div>

          {produtos.length > 0 && (
            <div className="relative max-w-xs w-full">
              <Search className="h-3.5 w-3.5 absolute left-3.5 top-1/2 -translate-y-1/2 text-slate-400" />
              <input
                type="text"
                placeholder="Buscar por nome ou categoria..."
                value={searchTerm}
                onChange={(e) => setSearchTerm(e.target.value)}
                className="w-full text-xs rounded-xl border border-slate-200 pl-9 pr-3.5 py-2 bg-white focus:outline-none focus:ring-2 focus:ring-blue-500"
              />
            </div>
          )}
        </div>

        <div className="overflow-x-auto">
          <table className="w-full text-left text-xs text-slate-700">
            <thead className="bg-slate-50 text-slate-500 font-semibold uppercase tracking-wider border-b border-slate-200">
              <tr>
                <th scope="col" className="px-6 py-3.5">Nome do Produto</th>
                <th scope="col" className="px-6 py-3.5">Categoria</th>
                <th scope="col" className="px-6 py-3.5 text-right">Preço</th>
                <th scope="col" className="px-6 py-3.5 text-center">Estoque Atual</th>
                <th scope="col" className="px-6 py-3.5 text-right">Ações</th>
              </tr>
            </thead>
            <tbody className="divide-y divide-slate-100">
              {isLoading ? (
                <tr>
                  <td colSpan={5} className="px-6 py-8 text-center text-slate-400">
                    Carregando produtos do Supabase...
                  </td>
                </tr>
              ) : produtos.length === 0 ? (
                <tr>
                  <td colSpan={5} className="px-6 py-12 text-center text-slate-400">
                    <div className="flex flex-col items-center justify-center gap-2.5">
                      <div className="w-12 h-12 rounded-xl bg-slate-100 flex items-center justify-center text-slate-400">
                        <Package className="h-6 w-6 stroke-[1.5]" />
                      </div>
                      <p className="font-semibold text-slate-700">Nenhum produto cadastrado</p>
                      <p className="text-xs text-slate-400 max-w-sm">
                        O sistema inicia limpo para fins didáticos. Use o formulário acima para cadastrar manualmente o seu primeiro item.
                      </p>
                    </div>
                  </td>
                </tr>
              ) : produtosFiltrados.length === 0 ? (
                <tr>
                  <td colSpan={5} className="px-6 py-8 text-center text-slate-400">
                    Nenhum produto encontrado para "{searchTerm}".
                  </td>
                </tr>
              ) : (
                produtosFiltrados.map((prod) => {
                  const isEditing = editingId === prod.id;

                  if (isEditing) {
                    return (
                      <tr key={prod.id} className="bg-blue-50/40">
                        <td className="px-6 py-3.5">
                          <input
                            type="text"
                            value={editNome}
                            onChange={(e) => setEditNome(e.target.value)}
                            className="w-full text-xs rounded-lg border border-blue-300 px-2.5 py-1 bg-white focus:outline-none focus:ring-2 focus:ring-blue-500"
                          />
                        </td>
                        <td className="px-6 py-3.5">
                          <input
                            type="text"
                            value={editCategoria}
                            onChange={(e) => setEditCategoria(e.target.value)}
                            className="w-full text-xs rounded-lg border border-blue-300 px-2.5 py-1 bg-white focus:outline-none focus:ring-2 focus:ring-blue-500"
                          />
                        </td>
                        <td className="px-6 py-3.5 text-right">
                          <input
                            type="number"
                            step="0.01"
                            min="0"
                            value={editPreco}
                            onChange={(e) => setEditPreco(e.target.value)}
                            className="w-24 text-right text-xs rounded-lg border border-blue-300 px-2.5 py-1 bg-white focus:outline-none focus:ring-2 focus:ring-blue-500"
                          />
                        </td>
                        <td className="px-6 py-3.5 text-center">
                          <input
                            type="number"
                            min="0"
                            step="1"
                            value={editQuantidadeEstoque}
                            onChange={(e) => setEditQuantidadeEstoque(e.target.value)}
                            className="w-20 text-center text-xs rounded-lg border border-blue-300 px-2.5 py-1 bg-white focus:outline-none focus:ring-2 focus:ring-blue-500"
                          />
                        </td>
                        <td className="px-6 py-3.5 text-right">
                          <div className="flex items-center justify-end gap-1">
                            <button
                              id={`salvar-edicao-btn-${prod.id}`}
                              onClick={() => handleSalvarEdicao(prod.id)}
                              disabled={isUpdating}
                              className="p-1.5 text-emerald-600 hover:bg-emerald-50 rounded-md"
                              title="Salvar alterações"
                            >
                              <Check className="h-4 w-4" />
                            </button>
                            <button
                              id={`cancelar-edicao-btn-${prod.id}`}
                              onClick={cancelEditing}
                              className="p-1.5 text-slate-400 hover:bg-slate-100 rounded-md"
                              title="Cancelar"
                            >
                              <X className="h-4 w-4" />
                            </button>
                          </div>
                        </td>
                      </tr>
                    );
                  }

                  return (
                    <tr key={prod.id} className="hover:bg-slate-50/70 transition-colors">
                      <td className="px-6 py-4 font-semibold text-slate-900">
                        {prod.nome}
                      </td>
                      <td className="px-6 py-4 text-slate-600">
                        <span className="inline-flex items-center gap-1 bg-slate-100 text-slate-700 px-2.5 py-0.5 rounded-md text-[11px] font-medium">
                          <Tag className="h-3 w-3 text-slate-400" />
                          {prod.categoria}
                        </span>
                      </td>
                      <td className="px-6 py-4 text-right font-medium text-slate-900">
                        {formatCurrency(prod.preco)}
                      </td>
                      <td className="px-6 py-4 text-center">
                        <span
                          className={`inline-flex items-center gap-1 px-3 py-1 rounded-full text-xs font-semibold ${
                            prod.quantidade_estoque === 0
                              ? 'bg-rose-100 text-rose-700'
                              : prod.quantidade_estoque <= 3
                              ? 'bg-amber-100 text-amber-800'
                              : 'bg-emerald-100 text-emerald-800'
                          }`}
                        >
                          <Layers className="h-3 w-3" />
                          {prod.quantidade_estoque} {prod.quantidade_estoque === 1 ? 'unidade' : 'unidades'}
                        </span>
                      </td>
                      <td className="px-6 py-4 text-right">
                        <div className="flex items-center justify-end gap-1.5">
                          <button
                            id={`editar-produto-btn-${prod.id}`}
                            onClick={() => startEditing(prod)}
                            className="p-1.5 text-slate-500 hover:text-blue-600 hover:bg-blue-50 rounded-lg transition-colors cursor-pointer"
                            title="Editar produto"
                          >
                            <Edit2 className="h-4 w-4" />
                          </button>
                          <button
                            id={`excluir-produto-btn-${prod.id}`}
                            onClick={() => handleConfirmDelete(prod.id)}
                            disabled={deletingId === prod.id}
                            className="p-1.5 text-slate-400 hover:text-rose-600 hover:bg-rose-50 rounded-lg transition-colors cursor-pointer"
                            title="Excluir produto"
                          >
                            <Trash2 className="h-4 w-4" />
                          </button>
                        </div>
                      </td>
                    </tr>
                  );
                })
              )}
            </tbody>
          </table>
        </div>
      </div>
    </div>
  );
};
