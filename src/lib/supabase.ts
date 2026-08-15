import { createClient, SupabaseClient } from '@supabase/supabase-js';

// SQL necessário para criar as tabelas no Supabase
export const SUPABASE_SQL_SCHEMA = `-- 1. Criação da tabela de Produtos
create table if not exists public.produtos (
  id uuid primary key default gen_random_uuid(),
  nome text not null,
  categoria text not null,
  preco numeric(10,2) not null check (preco >= 0),
  quantidade_estoque integer not null default 0 check (quantidade_estoque >= 0),
  created_at timestamp with time zone default timezone('utc'::text, now()) not null
);

-- 2. Criação da tabela de Vendas (relacionada à tabela de produtos)
create table if not exists public.vendas (
  id uuid primary key default gen_random_uuid(),
  produto_id uuid not null references public.produtos(id) on delete restrict,
  quantidade integer not null check (quantidade > 0),
  valor_total numeric(10,2) not null check (valor_total >= 0),
  created_at timestamp with time zone default timezone('utc'::text, now()) not null
);

-- 3. Habilita RLS e políticas para permitir leitura e escrita públicas (para fins didáticos)
alter table public.produtos enable row level security;
alter table public.vendas enable row level security;

create policy "Permitir acesso completo a produtos" on public.produtos
  for all using (true) with check (true);

create policy "Permitir acesso completo a vendas" on public.vendas
  for all using (true) with check (true);
`;

const LOCAL_STORAGE_URL_KEY = 'erp_supabase_url';
const LOCAL_STORAGE_ANON_KEY = 'erp_supabase_anon_key';

export function getSupabaseCredentials(): { url: string; anonKey: string; isConfigured: boolean; isFromEnv: boolean } {
  const env = (import.meta as any).env || {};
  const envUrl = (env.VITE_SUPABASE_URL || '').trim();
  const envAnonKey = (env.VITE_SUPABASE_ANON_KEY || '').trim();

  if (envUrl && envAnonKey && !envUrl.includes('seu-projeto') && !envAnonKey.includes('sua-chave')) {
    return { url: envUrl, anonKey: envAnonKey, isConfigured: true, isFromEnv: true };
  }

  const storedUrl = (typeof window !== 'undefined' ? localStorage.getItem(LOCAL_STORAGE_URL_KEY) || '' : '').trim();
  const storedAnonKey = (typeof window !== 'undefined' ? localStorage.getItem(LOCAL_STORAGE_ANON_KEY) || '' : '').trim();

  if (storedUrl && storedAnonKey) {
    return { url: storedUrl, anonKey: storedAnonKey, isConfigured: true, isFromEnv: false };
  }

  return { url: envUrl || '', anonKey: envAnonKey || '', isConfigured: false, isFromEnv: false };
}

export function saveSupabaseCredentials(url: string, anonKey: string): void {
  if (typeof window !== 'undefined') {
    localStorage.setItem(LOCAL_STORAGE_URL_KEY, url.trim());
    localStorage.setItem(LOCAL_STORAGE_ANON_KEY, anonKey.trim());
  }
}

export function clearStoredSupabaseCredentials(): void {
  if (typeof window !== 'undefined') {
    localStorage.removeItem(LOCAL_STORAGE_URL_KEY);
    localStorage.removeItem(LOCAL_STORAGE_ANON_KEY);
  }
}

let cachedClient: SupabaseClient | null = null;
let currentConfigKey = '';

export function getSupabase(): SupabaseClient | null {
  const creds = getSupabaseCredentials();
  if (!creds.isConfigured || !creds.url || !creds.anonKey) {
    return null;
  }

  const configKey = `${creds.url}_${creds.anonKey}`;
  if (cachedClient && currentConfigKey === configKey) {
    return cachedClient;
  }

  try {
    cachedClient = createClient(creds.url, creds.anonKey, {
      auth: {
        persistSession: false,
        autoRefreshToken: false,
      },
    });
    currentConfigKey = configKey;
    return cachedClient;
  } catch (error) {
    console.error('Erro ao inicializar cliente Supabase:', error);
    return null;
  }
}
