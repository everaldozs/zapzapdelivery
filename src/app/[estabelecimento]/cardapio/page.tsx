"use client";

import React, { useEffect, useMemo, useState } from "react";
import { useParams, useRouter } from "next/navigation";
import { Search, Pizza, ShoppingCart, Star, Sparkles } from "lucide-react";
import { useToast } from "@/contexts/ToastContext";

// Helper para normalizar/slugificar strings para URL sem hifens
function toSlug(str: string) {
  return (str || "")
    .normalize("NFD")
    .replace(/[\u0300-\u036f]/g, "")
    .replace(/[^a-zA-Z0-9\s]/g, "")
    .trim()
    .replace(/\s+/g, "")
    .toLowerCase();
}

interface Produto {
  codigo: string;
  nome: string;
  descricao: string;
  preco: number;
  categoria: string;
  imagem_url?: string;
  created_at?: string;
}

interface EstabelecimentoInfo {
  codigo: string;
  nome: string;
  email?: string;
  whatsapp?: string;
  url_logo?: string;
  descricao?: string;
}

interface ApiResponse {
  success: boolean;
  estabelecimento?: EstabelecimentoInfo;
  produtos?: Produto[];
  combos?: Produto[];
  categorias?: string[];
  message?: string;
}

function formatarPreco(valor: number) {
  try {
    return valor.toLocaleString("pt-BR", { style: "currency", currency: "BRL" });
  } catch {
    return `R$ ${Number(valor || 0).toFixed(2)}`;
  }
}

export default function CardapioPublico() {
  const params = useParams();
  const router = useRouter();
  const estabelecimentoParam = decodeURIComponent(String(params?.estabelecimento || ""));
  const { showSuccess, showError } = useToast();
  const [loading, setLoading] = useState(true);
  const [error, setError] = useState<string | null>(null);
  const [dados, setDados] = useState<ApiResponse | null>(null);
  const [busca, setBusca] = useState("");
  const [categoriaAtiva, setCategoriaAtiva] = useState<string>("");
  const [visibleCount, setVisibleCount] = useState(9);
  // Adicionar suporte a carrinho: gerar slug e função para adicionar ao carrinho
  const slug = useMemo(() => toSlug(estabelecimentoParam), [estabelecimentoParam]);
  const [cartCount, setCartCount] = useState<number>(0);
  useEffect(() => {
    try {
      const raw = typeof window !== "undefined" ? localStorage.getItem(`cart:${slug}`) : null;
      const cart = raw ? JSON.parse(raw) : [];
      const count = Array.isArray(cart) ? cart.reduce((acc: number, i: any) => acc + (i.quantidade || 0), 0) : 0;
      setCartCount(count);
    } catch (e) {
      console.error("Falha ao carregar contagem do carrinho:", e);
    }
  }, [slug]);
  useEffect(() => {
    async function carregar() {
      setLoading(true);
      setError(null);
      try {
        const slugLocal = toSlug(estabelecimentoParam);
        const res = await fetch(`/api/public/cardapio/${encodeURIComponent(slugLocal)}`);
        const json: ApiResponse = await res.json();
        if (!json.success) {
          throw new Error(json.message || "Erro ao carregar dados do cardápio");
        }
        setDados(json);
      } catch (e: any) {
        setError(e?.message || "Erro inesperado");
      } finally {
        setLoading(false);
      }
    }
    if (estabelecimentoParam) carregar();
    // eslint-disable-next-line react-hooks/exhaustive-deps
  }, [estabelecimentoParam]);

  const categorias = useMemo(() => dados?.categorias || [], [dados]);

  const produtosFiltrados = useMemo(() => {
    let lista = dados?.produtos || [];
    if (busca) {
      const q = busca.trim().toLowerCase();
      lista = lista.filter(p => (p.nome || "").toLowerCase().includes(q));
    }
    if (categoriaAtiva) {
      lista = lista.filter(p => (p.categoria || "").toLowerCase() === categoriaAtiva.toLowerCase());
    }
    return lista;
  }, [dados, busca, categoriaAtiva]);

  // Resetar quantidade visível quando mudar busca/categoria
  useEffect(() => {
    setVisibleCount(9);
  }, [busca, categoriaAtiva]);
  
  // Função para adicionar itens ao carrinho (dentro do componente)
  function addToCart(produto: Produto) {
    try {
      const key = `cart:${slug}`;
      const raw = typeof window !== "undefined" ? localStorage.getItem(key) : null;
      const cart: Array<{
        codigo_produto: string;
        nome: string;
        imagem_url?: string;
        preco_unitario: number;
        quantidade: number;
      }> = raw ? JSON.parse(raw) : [];

      const idx = cart.findIndex((i) => i.codigo_produto === produto.codigo);
      if (idx >= 0) {
        cart[idx].quantidade += 1;
      } else {
        cart.push({
          codigo_produto: produto.codigo,
          nome: produto.nome,
          imagem_url: produto.imagem_url,
          preco_unitario: produto.preco,
          quantidade: 1,
        });
      }

      localStorage.setItem(key, JSON.stringify(cart));
      const count = cart.reduce((acc, i) => acc + i.quantidade, 0);
      setCartCount(count);
      console.log(`CardapioPage: addToCart slug=${slug} key=${key} items=${cart.length} count=${count}`);
      showSuccess("Adicionado ao carrinho", produto.nome);
    } catch (e) {
      console.error("Falha ao adicionar ao carrinho:", e);
      showError("Erro ao adicionar", "Tente novamente");
    }
  }

  // Removido: combos promocionais e estado de priorização

  return (
    <div className="min-h-screen bg-[#FFF9F0] text-gray-900">
      {/* Top Bar / Navbar */}
      <header className="w-full border-b border-yellow-200 bg-white/80 backdrop-blur">
        <div className="mx-auto max-w-7xl px-4 sm:px-6 lg:px-8 py-3 flex items-center justify-between">
          <div className="flex items-center gap-3">
            {/* Logo */}
            {dados?.estabelecimento?.url_logo ? (
              <img
                src={dados.estabelecimento.url_logo}
                alt={dados.estabelecimento.nome}
                className="h-10 w-10 rounded-full object-cover"
                onError={(e) => {
                  e.currentTarget.onerror = null;
                  e.currentTarget.src = "/file.svg";
                }}
              />
            ) : (
              <div className="h-10 w-10 rounded-full bg-yellow-400 grid place-items-center">
                <Pizza className="text-white" size={22} />
              </div>
            )}
            <div className="min-w-0">
              <p className="text-sm leading-tight text-gray-500">Menu do dia</p>
              <h1 className="text-lg sm:text-xl font-bold truncate">
                {dados?.estabelecimento?.nome || estabelecimentoParam}
              </h1>
            </div>
          </div>
          <div className="flex items-center gap-2">
            <button onClick={() => router.push(`/${encodeURIComponent(slug)}/cardapio/carrinho`)} className="inline-flex items-center gap-2 px-3 sm:px-4 py-2 rounded-full bg-gray-900 text-white hover:bg-black transition">
              <ShoppingCart size={18} />
              <span className="text-sm sm:text-base">Meu carrinho{cartCount > 0 ? ` (${cartCount})` : ""}</span>
            </button>
          </div>
        </div>
      </header>

      {/* Hero */}
      <section className="mx-auto max-w-7xl px-4 sm:px-6 lg:px-8 py-8 sm:py-12">
        <div className="grid md:grid-cols-2 gap-8 items-center">
          <div>
            <h2 className="text-3xl sm:text-4xl font-extrabold leading-tight">
              Escolha sua comida <span className="text-yellow-500">favorita.</span>
            </h2>
            <p className="mt-3 text-gray-600">
              Aproveite nosso cardápio delicioso e faça seu pedido de maneira rápida e prática.
            </p>
            <div className="mt-6 flex flex-wrap gap-3">
              <a href="#cardapio" className="inline-flex items-center gap-2 px-4 py-2 rounded-full bg-yellow-400 text-gray-900 font-semibold hover:bg-yellow-300 transition">
                Ver cardápio
              </a>
              {dados?.estabelecimento?.whatsapp && (
                <a
                  href={`https://wa.me/${dados.estabelecimento.whatsapp?.replace(/\D/g, "")}`}
                  target="_blank"
                  rel="noopener noreferrer"
                  className="inline-flex items-center gap-2 px-4 py-2 rounded-full border border-gray-300 bg-white hover:bg-gray-50 transition"
                >
                  {dados.estabelecimento.whatsapp}
                </a>
              )}
            </div>
          </div>
          <div className="relative h-52 sm:h-64 md:h-72 lg:h-80">
            {/* Hero image: produto destaque ou um SVG */}
            {produtosFiltrados?.[0]?.imagem_url ? (
              <img
                src={produtosFiltrados[0].imagem_url}
                alt={produtosFiltrados[0].nome}
                className="absolute inset-0 w-full h-full object-cover rounded-2xl shadow-lg"
                onError={(e) => {
                  e.currentTarget.onerror = null;
                  e.currentTarget.src = "/file.svg";
                }}
              />
            ) : (
              <div className="absolute inset-0 rounded-2xl bg-gradient-to-br from-yellow-100 to-yellow-300 grid place-items-center">
                <svg width="200" height="200" viewBox="0 0 200 200" fill="none" xmlns="http://www.w3.org/2000/svg">
                  <rect x="20" y="90" width="160" height="35" rx="18" fill="#F59E0B" />
                  <rect x="30" y="65" width="140" height="30" rx="15" fill="#FCD34D" />
                  <rect x="25" y="125" width="150" height="30" rx="15" fill="#A3E635" />
                  <circle cx="60" cy="80" r="5" fill="#EF4444" />
                  <circle cx="85" cy="80" r="5" fill="#10B981" />
                  <circle cx="110" cy="80" r="5" fill="#3B82F6" />
                  <circle cx="135" cy="80" r="5" fill="#EF4444" />
                </svg>
              </div>
            )}
          </div>
        </div>
      </section>

      {/* Serviços */}
      <section className="mx-auto max-w-7xl px-4 sm:px-6 lg:px-8">
        <div className="grid sm:grid-cols-3 gap-4">
          <div className="rounded-xl bg-white p-5 shadow-sm border border-yellow-100">
            <div className="flex items-center gap-3">
              <Sparkles className="text-yellow-500" />
              <h3 className="font-semibold">Fácil de pedir</h3>
            </div>
            <p className="mt-2 text-sm text-gray-600">Faça seu pedido em poucos cliques.</p>
          </div>
          <div className="rounded-xl bg-white p-5 shadow-sm border border-yellow-100">
            <div className="flex items-center gap-3">
              <Star className="text-yellow-500" />
              <h3 className="font-semibold">Entrega rápida</h3>
            </div>
            <p className="mt-2 text-sm text-gray-600">Receba seu pedido quentinho.</p>
          </div>
          <div className="rounded-xl bg-white p-5 shadow-sm border border-yellow-100">
            <div className="flex items-center gap-3">
              <Pizza className="text-yellow-500" />
              <h3 className="font-semibold">Melhor qualidade</h3>
            </div>
            <p className="mt-2 text-sm text-gray-600">Ingredientes selecionados.</p>
          </div>
        </div>
      </section>

      {/* Cardápio */}
      <section id="cardapio" className="mx-auto max-w-7xl px-4 sm:px-6 lg:px-8 py-10">
        <div className="flex flex-wrap items-center justify-between gap-3">
          <h2 className="text-2xl sm:text-3xl font-bold">Conheça nosso cardápio</h2>

          {/* Busca */}
          <div className="relative w-full sm:w-80">
            <Search className="absolute left-3 top-1/2 -translate-y-1/2 text-gray-400" size={18} />
            <input
              value={busca}
              onChange={(e) => setBusca(e.target.value)}
              placeholder="Buscar por nome do produto"
              className="w-full pl-9 pr-3 py-2 rounded-full border border-gray-300 bg-white focus:outline-none focus:ring-2 focus:ring-yellow-400"
            />
          </div>
        </div>

        {/* Filtros */}
        <div className="mt-4 flex flex-wrap items-center gap-3">
          <button
            onClick={() => setCategoriaAtiva("")}
            className={`px-4 py-2 rounded-full border ${!categoriaAtiva ? "bg-yellow-400 border-yellow-400 text-gray-900" : "border-gray-300 bg-white"}`}
          >
            Todas
          </button>
          {categorias.map((cat) => (
            <button
              key={cat}
              onClick={() => setCategoriaAtiva(cat)}
              className={`px-4 py-2 rounded-full border ${categoriaAtiva === cat ? "bg-yellow-400 border-yellow-400 text-gray-900" : "border-gray-300 bg-white"}`}
            >
              {cat}
            </button>
          ))}
          {/* Removido: bloco de filtro Priorizar combos */}
        </div>

        {/* Removido: seção de combos promocionais para exibir apenas categorias/produtos padrão */}

        {/* Lista de produtos */}
        <div className="mt-6 grid sm:grid-cols-2 lg:grid-cols-3 gap-5">
          {loading ? (
            Array.from({ length: 6 }).map((_, i) => (
              <div key={`skeleton-${i}`} className="h-56 rounded-2xl bg-white border border-yellow-100 animate-pulse" />
            ))
          ) : error ? (
            <div className="col-span-full bg-red-100 border border-red-200 text-red-700 rounded-xl p-4">
              {error}
            </div>
          ) : produtosFiltrados.length === 0 ? (
            <div className="col-span-full bg-yellow-50 border border-yellow-200 text-yellow-800 rounded-xl p-4">
              Nenhum produto encontrado para os filtros aplicados.
            </div>
          ) : (
            produtosFiltrados.slice(0, visibleCount).map((produto) => (
              <article key={produto.codigo} className="rounded-2xl bg-white border border-yellow-100 shadow-sm overflow-hidden">
                {produto.imagem_url && (
                  <img
                    src={produto.imagem_url}
                    alt={produto.nome}
                    className="w-full h-40 object-cover"
                    onError={(e) => {
                      e.currentTarget.onerror = null;
                      e.currentTarget.src = "/file.svg";
                    }}
                  />
                )}
                <div className="p-4">
                  <h4 className="font-bold text-lg truncate">{produto.nome}</h4>
                  <p className="mt-1 text-sm text-gray-600 line-clamp-2">{produto.descricao}</p>
                  <div className="mt-3 flex items-center justify-between">
                    <p className="text-lg font-semibold">{formatarPreco(produto.preco)}</p>
                    <button onClick={() => addToCart(produto)} className="px-3 py-1.5 rounded-full bg-gray-900 text-white text-sm hover:bg-black">Adicionar</button>
                  </div>
                </div>
              </article>
            ))
          )}
        </div>

        {/* CTA Ver mais */}
        {!loading && !error && produtosFiltrados.length > visibleCount && (
          <div className="mt-6 text-center">
            <button onClick={() => setVisibleCount((prev) => prev + 9)} className="px-5 py-2 rounded-full border border-gray-300 bg-white hover:bg-gray-50">Ver mais</button>
          </div>
        )}
      </section>

      {/* Depoimentos */}
      <section className="mx-auto max-w-7xl px-4 sm:px-6 lg:px-8 py-8">
        <div className="rounded-2xl bg-white border border-yellow-100 p-6 grid md:grid-cols-3 gap-6 items-center">
          <img src="https://images.unsplash.com/photo-1601924582971-b70b3e0b6532?q=80&w=1200&auto=format&fit=crop" alt="Pizza" className="w-full h-40 object-cover rounded-xl md:col-span-1" />
          <div className="md:col-span-2">
            <h3 className="text-xl font-semibold">O que dizem sobre nós?</h3>
            <p className="mt-2 text-gray-600">Clientes satisfeitos com nosso sabor e atendimento. Peça e comprove!</p>
            <div className="mt-4 flex items-center gap-2">
              {Array.from({ length: 5 }).map((_, i) => (
                <Star key={`star-${i}`} className="text-yellow-500" size={18} />
              ))}
            </div>
          </div>
        </div>
      </section>

      {/* Reserva */}
      <section className="mx-auto max-w-7xl px-4 sm:px-6 lg:px-8 pb-16">
        <div className="rounded-2xl bg-yellow-50 border border-yellow-100 p-6 grid md:grid-cols-2 gap-6 items-center">
          <div>
            <h3 className="text-xl font-bold">Quer reservar um horário?</h3>
            <p className="mt-2 text-gray-700">Entre em contato e garanta seu pedido com antecedência.</p>
            {dados?.estabelecimento?.whatsapp && (
              <a
                href={`https://wa.me/${dados.estabelecimento.whatsapp?.replace(/\D/g, "")}`}
                target="_blank"
                rel="noopener noreferrer"
                className="mt-4 inline-flex items-center gap-2 px-4 py-2 rounded-full bg-gray-900 text-white hover:bg-black"
              >
                Falar no WhatsApp
              </a>
            )}
          </div>
          <div className="rounded-xl bg-white border border-yellow-100 p-4">
            <p className="text-sm text-gray-600">Menu do cliente. Todos os direitos reservados.</p>
          </div>
        </div>
      </section>
    </div>
  );
}