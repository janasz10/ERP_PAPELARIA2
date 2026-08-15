/**
 * @license
 * SPDX-License-Identifier: Apache-2.0
 */

import { useState, useEffect, useCallback } from 'react';
import { Sidebar } from './components/Sidebar';
import { Header } from './components/Header';
import { DashboardView } from './components/DashboardView';
import { ProdutosView } from './components/ProdutosView';
import { VendasView } from './components/VendasView';
import { SqlModal } from './components/SqlModal';
import { Produto, Venda, TabType } from './types';
import { getSupabase, getSupabaseCredentials } from './lib/supabase';
import { Database, AlertTriangle } from 'lucide-react';

export default function App() {
  const [activeTab, setActiveTab] = useState<TabType>('dashboard');
  const [produtos, setProdutos] = useState<Produto[]>([]);
  const [vendas, setVendas] = useState<Venda[]>([]);
  const [isLoading, setIsLoading] = useState<boolean>(true);
  const [isSqlModalOpen, setIsSqlModalOpen] = useState<boolean>(false);
  const [isMobileSidebarOpen, setIsMobileSidebarOpen] = useState<boolean>(false);
  const [credentialsStatus, setCredentialsStatus] = useState(getSupabaseCredentials());

  // Carregar produtos e vendas do Supabase
  const loadData = useCallback(async () => {
    setIsLoading(true);
    const supabase = getSupabase();

    if (!supabase) {
      setIsLoading(false);
      return;
    }

    try {
      // 1. Carregar produtos
      const { data: produtosData, error: produtosError } = await supabase
        .from('produtos')
        .select('*')
        .order('created_at', { ascending: false });

      if (produtosError) {
        console.error('Erro ao buscar produtos no Supabase:', produtosError);
      } else if (produtosData) {
        setProdutos(produtosData as Produto[]);
      }

      // 2. Carregar vendas com relacionamento ao produto
      const { data: vendasData, error: vendasError } = await supabase
        .from('vendas')
        .select(`
          id,
          produto_id,
          quantidade,
          valor_total,
          created_at,
          produtos (
            nome,
            preco,
            categoria
          )
        `)
        .order('created_at', { ascending: false });

      if (vendasError) {
        console.error('Erro ao buscar vendas no Supabase:', vendasError);
      } else if (vendasData) {
        const formattedVendas: Venda[] = vendasData.map((v: any) => ({
          id: v.id,
          produto_id: v.produto_id,
          quantidade: v.quantidade,
          valor_total: v.valor_total,
          created_at: v.created_at,
          produtos: Array.isArray(v.produtos) ? v.produtos[0] : v.produtos,
        }));
        setVendas(formattedVendas);
      }
    } catch (err) {
      console.error('Erro de conexão ao carregar dados:', err);
    } finally {
      setIsLoading(false);
    }
  }, []);

  // Recarregar dados quando credenciais mudam
  useEffect(() => {
    loadData();
  }, [loadData, credentialsStatus.isConfigured, credentialsStatus.url]);

  const handleCredentialsUpdated = () => {
    setCredentialsStatus(getSupabaseCredentials());
    loadData();
  };

  // Cadastrar Produto no Supabase
  const handleAddProduto = async (novo: Omit<Produto, 'id' | 'created_at'>): Promise<boolean> => {
    const supabase = getSupabase();
    if (!supabase) {
      const tempId = `local-${Date.now()}`;
      const tempProd: Produto = {
        id: tempId,
        nome: novo.nome,
        categoria: novo.categoria,
        preco: novo.preco,
        quantidade_estoque: novo.quantidade_estoque,
        created_at: new Date().toISOString(),
      };
      setProdutos((prev) => [tempProd, ...prev]);
      return true;
    }

    try {
      const { data, error } = await supabase
        .from('produtos')
        .insert([
          {
            nome: novo.nome,
            categoria: novo.categoria,
            preco: novo.preco,
            quantidade_estoque: novo.quantidade_estoque,
          },
        ])
        .select()
        .single();

      if (error) {
        console.error('Erro ao inserir produto:', error);
        return false;
      }

      if (data) {
        setProdutos((prev) => [data as Produto, ...prev]);
        return true;
      }
      return false;
    } catch (err) {
      console.error('Erro ao cadastrar produto:', err);
      return false;
    }
  };

  // Editar Produto no Supabase
  const handleUpdateProduto = async (
    id: string,
    atualizacao: Partial<Omit<Produto, 'id' | 'created_at'>>
  ): Promise<boolean> => {
    const supabase = getSupabase();
    if (!supabase) {
      setProdutos((prev) =>
        prev.map((p) => (p.id === id ? { ...p, ...atualizacao } : p))
      );
      return true;
    }

    try {
      const { data, error } = await supabase
        .from('produtos')
        .update(atualizacao)
        .eq('id', id)
        .select()
        .single();

      if (error) {
        console.error('Erro ao atualizar produto:', error);
        return false;
      }

      if (data) {
        setProdutos((prev) => prev.map((p) => (p.id === id ? (data as Produto) : p)));
        return true;
      }
      return false;
    } catch (err) {
      console.error('Erro ao editar produto:', err);
      return false;
    }
  };

  // Excluir Produto no Supabase
  const handleDeleteProduto = async (id: string): Promise<boolean> => {
    const supabase = getSupabase();
    if (!supabase) {
      setProdutos((prev) => prev.filter((p) => p.id !== id));
      return true;
    }

    try {
      const { error } = await supabase.from('produtos').delete().eq('id', id);

      if (error) {
        console.error('Erro ao excluir produto:', error);
        alert('Não foi possível excluir o produto. Caso existam vendas vinculadas a ele, o banco impede a exclusão por integridade referencial.');
        return false;
      }

      setProdutos((prev) => prev.filter((p) => p.id !== id));
      return true;
    } catch (err) {
      console.error('Erro ao excluir produto:', err);
      return false;
    }
  };

  // Registrar Venda no Supabase e Atualizar Estoque
  const handleRegistrarVenda = async (
    produtoId: string,
    quantidadeVendida: number,
    valorTotal: number
  ): Promise<boolean> => {
    const supabase = getSupabase();
    const targetProduto = produtos.find((p) => p.id === produtoId);
    if (!targetProduto) return false;

    const novoEstoque = targetProduto.quantidade_estoque - quantidadeVendida;
    if (novoEstoque < 0) return false;

    if (!supabase) {
      const tempVendaId = `venda-${Date.now()}`;
      const novaVenda: Venda = {
        id: tempVendaId,
        produto_id: produtoId,
        quantidade: quantidadeVendida,
        valor_total: valorTotal,
        created_at: new Date().toISOString(),
        produtos: {
          nome: targetProduto.nome,
          preco: targetProduto.preco,
          categoria: targetProduto.categoria,
        },
      };

      setVendas((prev) => [novaVenda, ...prev]);
      setProdutos((prev) =>
        prev.map((p) => (p.id === produtoId ? { ...p, quantidade_estoque: novoEstoque } : p))
      );
      return true;
    }

    try {
      // 1. Inserir a venda
      const { data: vendaData, error: vendaError } = await supabase
        .from('vendas')
        .insert([
          {
            produto_id: produtoId,
            quantidade: quantidadeVendida,
            valor_total: valorTotal,
          },
        ])
        .select()
        .single();

      if (vendaError) {
        console.error('Erro ao registrar venda:', vendaError);
        return false;
      }

      // 2. Atualizar o estoque do produto
      const { data: produtoAtualizado, error: estoqueError } = await supabase
        .from('produtos')
        .update({ quantidade_estoque: novoEstoque })
        .eq('id', produtoId)
        .select()
        .single();

      if (estoqueError) {
        console.error('Erro ao atualizar estoque:', estoqueError);
      }

      // 3. Atualizar estados locais sincronizados
      if (vendaData) {
        const vendaFormatada: Venda = {
          id: vendaData.id,
          produto_id: vendaData.produto_id,
          quantidade: vendaData.quantidade,
          valor_total: vendaData.valor_total,
          created_at: vendaData.created_at,
          produtos: {
            nome: targetProduto.nome,
            preco: targetProduto.preco,
            categoria: targetProduto.categoria,
          },
        };
        setVendas((prev) => [vendaFormatada, ...prev]);
      }

      if (produtoAtualizado) {
        setProdutos((prev) =>
          prev.map((p) => (p.id === produtoId ? (produtoAtualizado as Produto) : p))
        );
      } else {
        setProdutos((prev) =>
          prev.map((p) => (p.id === produtoId ? { ...p, quantidade_estoque: novoEstoque } : p))
        );
      }

      return true;
    } catch (err) {
      console.error('Erro ao processar venda:', err);
      return false;
    }
  };

  return (
    <div className="flex h-screen w-full bg-slate-50 text-slate-900 font-sans overflow-hidden">
      {/* Sidebar de Navegação - Geometric Balance Layout */}
      <Sidebar
        activeTab={activeTab}
        setActiveTab={setActiveTab}
        isSupabaseConfigured={credentialsStatus.isConfigured}
        onOpenSqlModal={() => setIsSqlModalOpen(true)}
        isOpenMobile={isMobileSidebarOpen}
        onCloseMobile={() => setIsMobileSidebarOpen(false)}
      />

      {/* Área de Conteúdo Principal */}
      <div className="flex-1 flex flex-col h-full overflow-hidden">
        {/* Header Superior */}
        <Header
          activeTab={activeTab}
          setActiveTab={setActiveTab}
          isSupabaseConfigured={credentialsStatus.isConfigured}
          onOpenSqlModal={() => setIsSqlModalOpen(true)}
          onToggleMobileSidebar={() => setIsMobileSidebarOpen((prev) => !prev)}
        />

        {/* Banner didático caso o Supabase não esteja configurado */}
        {!credentialsStatus.isConfigured && (
          <div className="bg-amber-50 border-b border-amber-200 px-4 sm:px-8 py-2.5 shrink-0">
            <div className="flex flex-col sm:flex-row items-center justify-between gap-2 text-xs text-amber-900">
              <div className="flex items-center gap-2">
                <AlertTriangle className="h-4 w-4 text-amber-600 shrink-0" />
                <span>
                  <strong>Aviso Didático:</strong> Supabase pronto para conectar. Os dados também funcionam em modo local.
                </span>
              </div>
              <button
                onClick={() => setIsSqlModalOpen(true)}
                className="inline-flex items-center gap-1 px-3 py-1 bg-amber-600 hover:bg-amber-700 text-white rounded-md text-[11px] font-semibold transition-colors"
              >
                <Database className="h-3 w-3" /> Configurar Supabase (SQL)
              </button>
            </div>
          </div>
        )}

        {/* Conteúdo com rolagem suave */}
        <main className="flex-1 overflow-y-auto p-4 sm:p-8 space-y-8">
          <div className="max-w-7xl mx-auto w-full">
            {activeTab === 'dashboard' && (
              <DashboardView
                produtos={produtos}
                vendas={vendas}
                isLoading={isLoading}
                onNavigateToVendas={() => setActiveTab('vendas')}
                onNavigateToProdutos={() => setActiveTab('produtos')}
                onOpenSqlModal={() => setIsSqlModalOpen(true)}
                isSupabaseConfigured={credentialsStatus.isConfigured}
              />
            )}

            {activeTab === 'produtos' && (
              <ProdutosView
                produtos={produtos}
                isLoading={isLoading}
                onAddProduto={handleAddProduto}
                onUpdateProduto={handleUpdateProduto}
                onDeleteProduto={handleDeleteProduto}
              />
            )}

            {activeTab === 'vendas' && (
              <VendasView
                produtos={produtos}
                isLoading={isLoading}
                onRegistrarVenda={handleRegistrarVenda}
                onNavigateToProdutos={() => setActiveTab('produtos')}
              />
            )}
          </div>
        </main>
      </div>

      {/* Modal com Instruções SQL e Credenciais */}
      <SqlModal
        isOpen={isSqlModalOpen}
        onClose={() => setIsSqlModalOpen(false)}
        onCredentialsUpdated={handleCredentialsUpdated}
      />
    </div>
  );
}
