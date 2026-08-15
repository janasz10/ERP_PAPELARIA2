export interface Produto {
  id: string;
  nome: string;
  categoria: string;
  preco: number;
  quantidade_estoque: number;
  created_at?: string;
}

export interface Venda {
  id: string;
  produto_id: string;
  quantidade: number;
  valor_total: number;
  created_at: string;
  produtos?: {
    nome: string;
    preco: number;
    categoria?: string;
  } | null;
}

export type TabType = 'dashboard' | 'produtos' | 'vendas';
