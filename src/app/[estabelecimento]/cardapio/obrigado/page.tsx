"use client";

import React, { useEffect, useMemo } from "react";
import { useParams, useRouter, useSearchParams } from "next/navigation";
import { CheckCircle, ArrowRight, ShoppingCart, Phone } from "lucide-react";

function toSlug(str: string) {
  return (str || "")
    .normalize("NFD")
    .replace(/[\u0300-\u036f]/g, "")
    .replace(/[^a-zA-Z0-9\s]/g, "")
    .trim()
    .replace(/\s+/g, "")
    .toLowerCase();
}

export default function ObrigadoPage() {
  const params = useParams();
  const router = useRouter();
  const search = useSearchParams();
  const estabelecimentoParam = decodeURIComponent(String(params?.estabelecimento || ""));
  const slug = useMemo(() => toSlug(estabelecimentoParam), [estabelecimentoParam]);

  const numeroPedido = search?.get("numero") || "";

  useEffect(() => {
    // Se acessado diretamente sem slug, tentar voltar para home
    if (!slug) {
      try { router.push("/"); } catch (_) {}
    }
  }, [slug, router]);

  return (
    <div className="min-h-screen bg-[#FFF9F0] text-gray-900">
      {/* Top Bar */}
      <header className="w-full border-b border-yellow-200 bg-white/80 backdrop-blur">
        <div className="mx-auto max-w-7xl px-4 sm:px-6 lg:px-8 py-3 flex items-center justify-between">
          <div className="flex items-center gap-3">
            <div className="h-10 w-10 rounded-full bg-yellow-400 grid place-items-center">
              <ShoppingCart className="text-white" size={20} />
            </div>
            <div className="min-w-0">
              <p className="text-sm leading-tight text-gray-500">Pedido concluído</p>
              <h1 className="text-lg sm:text-xl font-bold truncate">
                {estabelecimentoParam || "Obrigado"}
              </h1>
            </div>
          </div>
          <div className="flex items-center gap-2">
            <button
              onClick={() => router.push(`/${encodeURIComponent(slug)}/cardapio`)}
              className="inline-flex items-center gap-2 px-3 sm:px-4 py-2 rounded-full border border-gray-300 bg-white hover:bg-gray-50 transition"
            >
              Voltar ao cardápio
            </button>
          </div>
        </div>
      </header>

      <section className="mx-auto max-w-2xl px-4 sm:px-6 lg:px-8 py-12 text-center">
        <div className="rounded-2xl bg-white border border-yellow-100 p-8 shadow-sm">
          <div className="flex flex-col items-center">
            <div className="h-16 w-16 rounded-full bg-green-100 grid place-items-center border border-green-200">
              <CheckCircle size={32} className="text-green-600" />
            </div>
            <h2 className="mt-4 text-2xl font-bold">Obrigado pelo seu pedido!</h2>
            <p className="mt-2 text-gray-700">
              Recebemos seu pedido e já estamos preparando tudo com carinho.
            </p>
            {numeroPedido && (
              <p className="mt-1 text-sm text-gray-600">
                Número do pedido: <span className="font-semibold">{numeroPedido}</span>
              </p>
            )}

            <div className="mt-6 grid sm:grid-cols-2 gap-3 w-full">
              <button
                onClick={() => router.push(`/${encodeURIComponent(slug)}/cardapio`)}
                className="inline-flex items-center justify-center gap-2 px-5 py-2 rounded-full bg-gray-900 text-white hover:bg-black"
              >
                Voltar ao cardápio
                <ArrowRight size={18} />
              </button>
              <button
                onClick={() => router.push(`/areacliente`)}
                className="inline-flex items-center justify-center gap-2 px-5 py-2 rounded-full border border-gray-300 bg-white hover:bg-gray-50"
              >
                Acompanhar pedido
              </button>
            </div>

            <div className="mt-6 text-sm text-gray-600">
              <p>
                Você também pode enviar uma mensagem para a loja pelo WhatsApp, se preferir.
              </p>
              <button
                onClick={() => router.push(`/${encodeURIComponent(slug)}/cardapio/carrinho`)}
                className="mt-3 inline-flex items-center gap-2 px-4 py-2 rounded-full bg-green-600 text-white hover:bg-green-700"
              >
                <Phone size={18} />
                Voltar ao carrinho
              </button>
            </div>
          </div>
        </div>
      </section>
    </div>
  );
}