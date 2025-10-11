"use client";

import React, { useEffect, useMemo, useRef, useState } from "react";
import { useParams, useRouter } from "next/navigation";
import {
  ShoppingCart,
  ArrowRight,
  ArrowLeft,
  Trash2,
  Plus,
  Minus,
  User,
  MapPin,
  Phone,
  CheckCircle,
  Mail,
  Lock,
  IdCard,
  Home,
  Hash
} from "lucide-react";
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

type CartItem = {
  codigo_produto: string;
  nome: string;
  imagem_url?: string;
  preco_unitario: number;
  quantidade: number;
};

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
  message?: string;
}

function formatarPreco(valor: number) {
  try {
    return valor.toLocaleString("pt-BR", { style: "currency", currency: "BRL" });
  } catch {
    return `R$ ${Number(valor || 0).toFixed(2)}`;
  }
}

export default function CarrinhoPage() {
  const params = useParams();
  const router = useRouter();
  // Adicionar hooks de toast
  const { showSuccess, showError } = useToast();
  const estabelecimentoParam = decodeURIComponent(String(params?.estabelecimento || ""));
  const slug = useMemo(() => toSlug(estabelecimentoParam), [estabelecimentoParam]);

  const [step, setStep] = useState<1 | 2 | 3>(1);
  const [cart, setCart] = useState<CartItem[] | null>(null);
  const [dadosEstabelecimento, setDadosEstabelecimento] = useState<EstabelecimentoInfo | null>(null);
  const [loading, setLoading] = useState(true);
  const [error, setError] = useState<string | null>(null);

  const [nomeCliente, setNomeCliente] = useState("");
  const [whatsappCliente, setWhatsappCliente] = useState("");
  const [enderecoCliente, setEnderecoCliente] = useState("");
  const [numeroCliente, setNumeroCliente] = useState("");
  const [observacoes, setObservacoes] = useState("");
  // novos campos etapa 2
  const [sobrenomeCliente, setSobrenomeCliente] = useState("");
  const [cpfCliente, setCpfCliente] = useState("");
  const [emailCliente, setEmailCliente] = useState("");
  const [cepCliente, setCepCliente] = useState("");
  const [bairroCliente, setBairroCliente] = useState("");
  const [complementoCliente, setComplementoCliente] = useState("");
  const [cidadeCliente, setCidadeCliente] = useState("");
  const [ufCliente, setUfCliente] = useState("");
  const [senhaCliente, setSenhaCliente] = useState("");
  const [confirmSenhaCliente, setConfirmSenhaCliente] = useState("");
  // Evitar sobrescrever o carrinho no primeiro render
  // const initialSyncDoneRef = useRef(false);
  // Controle de carregamento por slug para evitar sobrescrever antes de carregar
  const loadedSlugRef = useRef<string | null>(null);
  
  // Estados de checkout/agradecimento
  const [checkoutLoading, setCheckoutLoading] = useState(false);
  const [checkoutError, setCheckoutError] = useState<string | null>(null);
  const [orderConfirmed, setOrderConfirmed] = useState(false);
  const [pedidoCriado, setPedidoCriado] = useState<any>(null);
  const [loginPadrao, setLoginPadrao] = useState<{ email: string; senha: string } | null>(null);
  // Adicionados: forma de pagamento/entrega e taxa de entrega na etapa 1
  const [formaPagamento, setFormaPagamento] = useState<string>("");
  const [formaEntrega, setFormaEntrega] = useState<string>("");
  const [valorEntrega, setValorEntrega] = useState<number>(0);
  // Autofill de teste: quando CPF digitado for 71692800272, preencher todos os campos com os dados anexados
  useEffect(() => {
    const cpfDigits = String(cpfCliente || "").replace(/\D/g, "");
    if (cpfDigits === "71692800272") {
      setNomeCliente("EVERALDO SOUZA");
      setSobrenomeCliente("DA SILVA");
      setWhatsappCliente("65996055823");
      setEmailCliente("everaldozs@gmail.com");
      setCepCliente("78720750");
      setEnderecoCliente("Rua João Paulo II");
      setNumeroCliente("891");
      setBairroCliente("Jardim Sumaré");
      setComplementoCliente("Casa");
      setCidadeCliente("Rondonópolis");
      setUfCliente("MT");
      setObservacoes("Nadegas a declarar");
    }
  }, [cpfCliente]);

  // Carregar carrinho do localStorage após obter o slug
  useEffect(() => {
    try {
      const key = `cart:${slug}`;
      const raw = typeof window !== "undefined" ? localStorage.getItem(key) : null;
      // Debug detalhado: logar valores primitivos para facilitar visualização
      console.log(`CarrinhoPage: load slug=${slug} key=${key} raw=${raw}`);
      let c: CartItem[] = [];
      if (raw) {
        try {
          c = JSON.parse(raw);
        } catch (e) {
          console.error("CarrinhoPage: parse error", e, { raw });
        }
      }
      console.log("CarrinhoPage: parsed", Array.isArray(c) ? c.length : "nao-array", c);
      setCart(Array.isArray(c) ? c : []);
    } catch (e) {
      console.error("Falha ao carregar carrinho:", e);
    } finally {
      loadedSlugRef.current = slug;
    }
  }, [slug]);

  // Salvar carrinho ao alterar (evitar salvar [] antes de carregar)
  useEffect(() => {
    try {
      if (loadedSlugRef.current !== slug) {
        console.log("CarrinhoPage: save skipped", { slug, loadedSlug: loadedSlugRef.current, cartLength: cart ? cart.length : null });
        return;
      }
      // Só salvar se o carrinho for um array válido
      if (!Array.isArray(cart)) {
        console.log("CarrinhoPage: save skipped (cart not array)", { cartType: typeof cart, cart });
        return;
      }
      const key = `cart:${slug}`;
      console.log(`CarrinhoPage: save slug=${slug} key=${key} cartLength=${cart.length}`);
      localStorage.setItem(key, JSON.stringify(cart));
    } catch (e) {
      console.error("Falha ao salvar carrinho:", e);
    }
  }, [cart, slug]);

  // Carregar estabelecimento para exibir nome e WhatsApp
  useEffect(() => {
    async function carregar() {
      setLoading(true);
      setError(null);
      try {
        const res = await fetch(`/api/public/cardapio/${encodeURIComponent(slug)}`);
        const json: ApiResponse = await res.json();
        if (!json.success) {
          throw new Error(json.message || "Erro ao carregar dados do estabelecimento");
        }
        setDadosEstabelecimento(json.estabelecimento || null);
      } catch (e: any) {
        setError(e?.message || "Erro inesperado ao carregar o estabelecimento");
      } finally {
        setLoading(false);
      }
    }
    if (slug) carregar();
  }, [slug]);

  // Normalizar carrinho para evitar null durante cálculos/renderizações
  const cartSafe = useMemo(() => (Array.isArray(cart) ? cart : []), [cart]);

  const total = useMemo(
    () => cartSafe.reduce((acc, item) => acc + item.preco_unitario * item.quantidade, 0),
    [cartSafe]
  );

  function incQty(codigo: string) {
    setCart((prev) => (!prev ? prev : prev.map((i) => (i.codigo_produto === codigo ? { ...i, quantidade: i.quantidade + 1 } : i))));
  }
  function decQty(codigo: string) {
    setCart((prev) => (!prev ? prev : prev.map((i) => (i.codigo_produto === codigo ? { ...i, quantidade: Math.max(1, i.quantidade - 1) } : i))));
  }
  function removeItem(codigo: string) {
    setCart((prev) => (!prev ? prev : prev.filter((i) => i.codigo_produto !== codigo)));
  }
  function clearCart() {
    setCart([]);
  }

  function lookupCep(cepRaw: string) {
    try {
      const cep = String(cepRaw || "").replace(/\D/g, "");
      if (cep.length !== 8) return;
      fetch(`https://viacep.com.br/ws/${cep}/json/`)
        .then((res) => res.json())
        .then((data) => {
          if (data?.erro) return;
          setEnderecoCliente(data?.logradouro || "");
          setBairroCliente(data?.bairro || "");
          setCidadeCliente(data?.localidade || "");
          setUfCliente(data?.uf || "");
        })
        .catch(() => {});
    } catch (_) {}
  }
  function cpfValido(cpfRaw: string) {
    const cpf = String(cpfRaw || "").replace(/\D/g, "");
    if (cpf.length !== 11) return false;
    if (/^([0-9])\1{10}$/.test(cpf)) return false; // todos dígitos iguais
    const calcDig = (baseLen: number) => {
      let soma = 0;
      for (let i = 0; i < baseLen; i++) {
        soma += parseInt(cpf.charAt(i), 10) * (baseLen + 1 - i);
      }
      const resto = soma % 11;
      return resto < 2 ? 0 : 11 - resto;
    };
    const d1 = calcDig(9);
    const d2 = calcDig(10);
    return d1 === parseInt(cpf.charAt(9), 10) && d2 === parseInt(cpf.charAt(10), 10);
  }
  function validarStep2() {
    const nomeOk = nomeCliente.trim().length >= 2;
    const sobrenomeOk = sobrenomeCliente.trim().length >= 2;
    const cpfOk = cpfValido(cpfCliente);
    const zapDigits = whatsappCliente.replace(/\D/g, "");
    const zapOk = zapDigits.length >= 10; // mínimo: DDD + número
    const emailOk = !emailCliente || /^[^\s@]+@[^\s@]+\.[^\s@]+$/.test(emailCliente);
    const cepDigits = cepCliente.replace(/\D/g, "");
    const cepOk = cepDigits.length === 8;
    const enderecoOk = enderecoCliente.trim().length >= 3;
    const bairroOk = bairroCliente.trim().length >= 2;
    const cidadeOk = cidadeCliente.trim().length >= 2;
    const ufOk = ufCliente.trim().length === 2;
    const senhaOk = senhaCliente.length >= 6 && senhaCliente === confirmSenhaCliente;
    return nomeOk && sobrenomeOk && cpfOk && zapOk && emailOk && cepOk && enderecoOk && bairroOk && cidadeOk && ufOk && senhaOk;
  }

  function enviarPedidoWhatsApp() {
    const zapEstab = dadosEstabelecimento?.whatsapp?.replace(/\D/g, "");

    const itensMsg = cartSafe
      .map(
        (i) =>
          `• ${i.nome} (x${i.quantidade}) — ${formatarPreco(i.preco_unitario)} | Subtotal: ${formatarPreco(
            i.preco_unitario * i.quantidade
          )}`
      )
      .join("%0A");

    const msg = `Olá, *${dadosEstabelecimento?.nome || ""}*!%0A` +
      `Gostaria de confirmar meu pedido:%0A%0A` +
      `${itensMsg}%0A%0A` +
      `Total: *${formatarPreco(total)}*%0A%0A` +
      `Cliente: ${nomeCliente} ${sobrenomeCliente}%0A` +
      `CPF: ${cpfCliente}%0A` +
      `WhatsApp: ${whatsappCliente}%0A` +
      (emailCliente ? `Email: ${emailCliente}%0A` : "") +
      (cepCliente ? `CEP: ${cepCliente}%0A` : "") +
      (enderecoCliente ? `Endereço: ${enderecoCliente}${numeroCliente ? ', ' + numeroCliente : ''}%0A` : "") +
      (bairroCliente ? `Bairro: ${bairroCliente}%0A` : "") +
      (complementoCliente ? `Complemento: ${complementoCliente}%0A` : "") +
      (cidadeCliente ? `Cidade: ${cidadeCliente}%0A` : "") +
      (ufCliente ? `UF: ${ufCliente}%0A` : "") +
      (observacoes ? `Observações: ${observacoes}%0A` : "") +
      `%0AObrigado!`;

    const base = zapEstab ? `https://wa.me/${zapEstab}?text=` : `https://wa.me/?text=`;
    const url = base + msg;

    if (typeof window !== "undefined") {
      window.open(url, "_blank");
    }
  }

  async function concluirCheckout() {
    try {
      setCheckoutLoading(true);
      setCheckoutError(null);

      if (!dadosEstabelecimento?.codigo) {
        setCheckoutError("Estabelecimento não encontrado para concluir o pedido.");
        showError("Falha no checkout", "Estabelecimento não encontrado para concluir o pedido.");
        return;
      }

      const payload = {
        codigo_estabelecimento: dadosEstabelecimento.codigo,
        cliente: {
          nome: (nomeCliente || "").trim(),
          sobrenome: (sobrenomeCliente || "").trim(),
          telefone: (whatsappCliente || "").trim(),
          email: (emailCliente || "").trim(),
          cpf: (cpfCliente || "").trim(),
          enderecos: [
            {
              endereco: (enderecoCliente || "").trim(),
              numero: (numeroCliente || "").trim(),
              bairro: (bairroCliente || "").trim(),
              cidade: (cidadeCliente || "").trim(),
              uf: (ufCliente || "").trim(),
              cep: (cepCliente || "").trim(),
              complemento: (complementoCliente || "").trim(),
              principal: true,
            },
          ],
        },
        itens: cartSafe.map((i) => ({
           codigo_produto: i.codigo_produto,
           quantidade: i.quantidade,
           preco_unitario: i.preco_unitario,
         })),
         forma_de_pagamento: formaPagamento || null,
         forma_de_entrega: formaEntrega || null,
         valor_entrega: formaEntrega === "delivery" ? Number(valorEntrega || 0) : 0,
         observacao: (observacoes || "").trim(),
      };

      const res = await fetch(`/api/public/checkout`, {
        method: "POST",
        headers: { "Content-Type": "application/json" },
        body: JSON.stringify(payload),
      });
      const json = await res.json();

      if (!json?.success) {
        const apiDetail = typeof json?.error_detail === "string" ? json.error_detail : (typeof json?.error === "string" ? json.error : "");
        const msg = (json?.message || "Falha ao concluir o pedido.") + (apiDetail ? ` — ${apiDetail}` : "");
        console.error("Checkout falhou:", json);
        setCheckoutError(msg);
        showError("Erro ao concluir pedido", msg);
        return;
      }

      setPedidoCriado(json.pedido || null);
      setLoginPadrao(json.login_padrao || null);
      setOrderConfirmed(true);

      const numero = json?.pedido?.numero_do_pedido;
      showSuccess("Pedido concluído!", numero ? `Número do pedido: ${numero}` : "Seu pedido foi criado com sucesso.");

      // Limpar carrinho local
      setCart([]);
      try {
        const key = `cart:${slug}`;
        localStorage.setItem(key, JSON.stringify([]));
      } catch {}

      // Redirecionar para página de obrigado com número do pedido
      try {
        const numeroStr = typeof numero === "number" ? String(numero) : (numero || "");
        const query = numeroStr ? `?numero=${encodeURIComponent(numeroStr)}` : "";
        router.push(`/${encodeURIComponent(slug)}/cardapio/obrigado${query}`);
      } catch {}
    } catch (e: any) {
      const msg = e?.message || "Erro inesperado ao concluir o pedido.";
      setCheckoutError(msg);
      showError("Erro inesperado", msg);
    } finally {
      setCheckoutLoading(false);
    }
  }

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
              <p className="text-sm leading-tight text-gray-500">Etapas do pedido</p>
              <h1 className="text-lg sm:text-xl font-bold truncate">
                {dadosEstabelecimento?.nome || estabelecimentoParam}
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

      {/* Progress */}
      <section className="mx-auto max-w-7xl px-4 sm:px-6 lg:px-8 py-6">
        <div className="flex items-center justify-center gap-6">
          <div className={`flex items-center gap-2 ${step >= 1 ? "text-yellow-600" : "text-gray-400"}`}>
            <ShoppingCart size={18} />
            <span className="font-semibold">Carrinho</span>
          </div>
          <ArrowRight className="text-gray-400" />
          <div className={`flex items-center gap-2 ${step >= 2 ? "text-yellow-600" : "text-gray-400"}`}>
            <User size={18} />
            <span className="font-semibold">Dados</span>
          </div>
          <ArrowRight className="text-gray-400" />
          <div className={`flex items-center gap-2 ${step >= 3 ? "text-yellow-600" : "text-gray-400"}`}>
            <CheckCircle size={18} />
            <span className="font-semibold">Confirmar</span>
          </div>
        </div>
      </section>

      {/* Conteúdo por etapa */}
      <section className="mx-auto max-w-7xl px-4 sm:px-6 lg:px-8 pb-16">
        {step === 1 && (
          <div className="rounded-2xl bg-white border border-yellow-100 p-6">
            {cart === null ? (
              <div className="bg-white rounded-xl shadow p-6 text-center">
                <p className="text-gray-600">Carregando carrinho...</p>
              </div>
            ) : cart.length === 0 ? (
              <div className="bg-white rounded-xl shadow p-6 text-center">
                <p className="text-gray-600">Seu carrinho está vazio.</p>
                <button
                  onClick={() => router.push(`/${encodeURIComponent(slug)}/cardapio`)}
                  className="mt-4 inline-flex items-center gap-2 px-4 py-2 rounded-full bg-yellow-400 text-gray-900 font-semibold hover:bg-yellow-300"
                >
                  Voltar ao cardápio
                </button>
              </div>
            ) : (
              <div>
                <div className="divide-y divide-gray-200">
                  {cart.map((item) => (
                    <div key={item.codigo_produto} className="py-4 flex items-center gap-4">
                      {item.imagem_url ? (
                        <img
                          src={item.imagem_url}
                          alt={item.nome}
                          className="w-16 h-16 rounded-lg object-cover border"
                          onError={(e) => {
                            e.currentTarget.onerror = null;
                            e.currentTarget.src = "/file.svg";
                          }}
                        />
                      ) : (
                        <div className="w-16 h-16 rounded-lg bg-yellow-100 grid place-items-center border" />
                      )}
                      <div className="flex-1 min-w-0">
                        <p className="font-semibold truncate">{item.nome}</p>
                        <p className="text-sm text-gray-600">{formatarPreco(item.preco_unitario)}</p>
                      </div>
                      <div className="flex items-center gap-2">
                        <button
                          onClick={() => decQty(item.codigo_produto)}
                          className="p-2 rounded-full border border-gray-300 hover:bg-gray-50"
                          aria-label="Diminuir quantidade"
                        >
                          <Minus size={16} />
                        </button>
                        <span className="w-8 text-center">{item.quantidade}</span>
                        <button
                          onClick={() => incQty(item.codigo_produto)}
                          className="p-2 rounded-full border border-gray-300 hover:bg-gray-50"
                          aria-label="Aumentar quantidade"
                        >
                          <Plus size={16} />
                        </button>
                      </div>
                      <div className="text-right">
                        <p className="font-semibold">
                          {formatarPreco(item.preco_unitario * item.quantidade)}
                        </p>
                        <button
                          onClick={() => removeItem(item.codigo_produto)}
                          className="mt-2 inline-flex items-center gap-1 text-red-600 hover:text-red-700"
                        >
                          <Trash2 size={16} />
                          Remover
                        </button>
                      </div>
                    </div>
                  ))}
                </div>

                {/* Seleção de entrega e pagamento */}
                <div className="mt-6 grid md:grid-cols-2 gap-6">
                  <div>
                    <label className="block text-sm font-medium text-gray-700">Forma de entrega</label>
                    <select
                      value={formaEntrega}
                      onChange={(e) => setFormaEntrega(e.target.value)}
                      className="mt-1 w-full pl-3 pr-3 py-2 rounded-xl border border-gray-300 focus:outline-none focus:ring-2 focus:ring-yellow-400"
                    >
                      <option value="">Selecione</option>
                      <option value="balcao">Retirada no local</option>
                      <option value="delivery">Delivery</option>
                    </select>
                    {formaEntrega === "delivery" && (
                      <div className="mt-3">
                        <label className="block text-sm font-medium text-gray-700">Taxa de entrega</label>
                        <input
                          type="number"
                          step="0.01"
                          value={Number.isFinite(valorEntrega) ? valorEntrega : 0}
                          onChange={(e) => setValorEntrega(parseFloat((e.target.value || "0").replace(",", ".")) || 0)}
                          placeholder="0,00"
                          className="mt-1 w-full pl-3 pr-3 py-2 rounded-xl border border-gray-300 focus:outline-none focus:ring-2 focus:ring-yellow-400"
                        />
                        <p className="mt-1 text-xs text-gray-500">Informe a taxa cobrada pela entrega, se houver.</p>
                      </div>
                    )}
                  </div>
                  <div>
                    <label className="block text-sm font-medium text-gray-700">Forma de pagamento</label>
                    <select
                      value={formaPagamento}
                      onChange={(e) => setFormaPagamento(e.target.value)}
                      className="mt-1 w-full pl-3 pr-3 py-2 rounded-xl border border-gray-300 focus:outline-none focus:ring-2 focus:ring-yellow-400"
                    >
                      <option value="">Selecione</option>
                      <option value="dinheiro">Dinheiro</option>
                      <option value="cartao_credito">Cartão de crédito</option>
                      <option value="cartao_debito">Cartão de débito</option>
                      <option value="pix">PIX</option>
                    </select>
                  </div>
                </div>

                <div className="mt-6 flex items-center justify-between">
                  <button
                    onClick={clearCart}
                    className="inline-flex items-center gap-2 px-4 py-2 rounded-full border border-red-200 text-red-700 bg-red-50 hover:bg-red-100"
                  >
                    Limpar carrinho
                  </button>
                  <div className="text-right">
                    <p className="text-gray-600">Total</p>
                    <p className="text-2xl font-bold">{formatarPreco(total)}</p>
                  </div>
                </div>

                <div className="mt-6 flex justify-end">
                  <button
                    onClick={() => setStep(2)}
                    disabled={cartSafe.length === 0 || !formaEntrega || !formaPagamento || (formaEntrega === "delivery" && !Number.isFinite(valorEntrega))}
                    className="inline-flex items-center gap-2 px-5 py-2 rounded-full bg-gray-900 text-white hover:bg-black disabled:opacity-50"
                  >
                    Continuar
                    <ArrowRight size={18} />
                  </button>
                </div>
              </div>
            )}
          </div>
        )}

        {step === 2 && (
          <div className="rounded-2xl bg-white border border-yellow-100 p-6">
            <div className="grid md:grid-cols-2 gap-6">
              <div>
                <label className="block text-sm font-medium text-gray-700">Nome</label>
                <div className="mt-1 relative">
                  <input
                    value={nomeCliente}
                    onChange={(e) => setNomeCliente(e.target.value)}
                    placeholder="Seu nome"
                    className="w-full pl-3 pr-3 py-2 rounded-xl border border-gray-300 focus:outline-none focus:ring-2 focus:ring-yellow-400"
                  />
                  <User className="absolute right-3 top-1/2 -translate-y-1/2 text-gray-400" size={18} />
                </div>
              </div>
              <div>
                <label className="block text-sm font-medium text-gray-700">Sobrenome</label>
                <div className="mt-1 relative">
                  <input
                    value={sobrenomeCliente}
                    onChange={(e) => setSobrenomeCliente(e.target.value)}
                    placeholder="Seu sobrenome"
                    className="w-full pl-3 pr-3 py-2 rounded-xl border border-gray-300 focus:outline-none focus:ring-2 focus:ring-yellow-400"
                  />
                  <User className="absolute right-3 top-1/2 -translate-y-1/2 text-gray-400" size={18} />
                </div>
              </div>
              <div className="md:col-span-2">
                <div className="grid md:grid-cols-3 gap-6">
                  <div>
                    <label className="block text-sm font-medium text-gray-700">CPF</label>
                    <div className="mt-1 relative">
                      <input
                        value={cpfCliente}
                        onChange={(e) => setCpfCliente(e.target.value)}
                        placeholder="000.000.000-00"
                        className={`w-full pl-3 pr-3 py-2 rounded-xl border focus:outline-none focus:ring-2 ${cpfCliente.trim().length > 0 && !cpfValido(cpfCliente) ? "border-red-500 focus:ring-red-400" : "border-gray-300 focus:ring-yellow-400"}`}
                      />
                      <IdCard className="absolute right-3 top-1/2 -translate-y-1/2 text-gray-400" size={18} />
                    </div>
                    {cpfCliente.trim().length > 0 && !cpfValido(cpfCliente) && (
                      <p className="mt-1 text-xs text-red-600">CPF inválido</p>
                    )}
                  </div>
                  <div>
                    <label className="block text-sm font-medium text-gray-700">WhatsApp</label>
                    <div className="mt-1 relative">
                      <input
                        value={whatsappCliente}
                        onChange={(e) => setWhatsappCliente(e.target.value)}
                        placeholder="(DDD) 99999-9999"
                        className="w-full pl-3 pr-3 py-2 rounded-xl border border-gray-300 focus:outline-none focus:ring-2 focus:ring-yellow-400"
                      />
                      <Phone className="absolute right-3 top-1/2 -translate-y-1/2 text-gray-400" size={18} />
                    </div>
                  </div>
                  <div>
                    <label className="block text-sm font-medium text-gray-700">Email</label>
                    <div className="mt-1 relative">
                      <input
                        value={emailCliente}
                        onChange={(e) => setEmailCliente(e.target.value)}
                        placeholder="seu@email.com"
                        className="w-full pl-3 pr-3 py-2 rounded-xl border border-gray-300 focus:outline-none focus:ring-2 focus:ring-yellow-400"
                      />
                      <Mail className="absolute right-3 top-1/2 -translate-y-1/2 text-gray-400" size={18} />
                    </div>
                  </div>
                </div>
              </div>
              <div>
                <label className="block text-sm font-medium text-gray-700">CEP</label>
                <div className="mt-1 relative">
                  <input
                    value={cepCliente}
                    onChange={(e) => setCepCliente(e.target.value)}
                    onBlur={(e) => lookupCep(e.target.value)}
                    placeholder="00000-000"
                    className="w-full pl-3 pr-3 py-2 rounded-xl border border-gray-300 focus:outline-none focus:ring-2 focus:ring-yellow-400"
                  />
                  <MapPin className="absolute right-3 top-1/2 -translate-y-1/2 text-gray-400" size={18} />
                </div>
              </div>
              <div>
                <label className="block text-sm font-medium text-gray-700">Endereço</label>
                <div className="mt-1 relative">
                  <input
                    value={enderecoCliente}
                    onChange={(e) => setEnderecoCliente(e.target.value)}
                    placeholder="Rua, número"
                    className="w-full pl-3 pr-3 py-2 rounded-xl border border-gray-300 focus:outline-none focus:ring-2 focus:ring-yellow-400"
                  />
                  <Home className="absolute right-3 top-1/2 -translate-y-1/2 text-gray-400" size={18} />
                </div>
              </div>
              <div>
                <label className="block text-sm font-medium text-gray-700">Número</label>
                <div className="mt-1 relative">
                  <input
                    value={numeroCliente}
                    onChange={(e) => setNumeroCliente(e.target.value)}
                    placeholder="Nº"
                    className="w-full pl-3 pr-3 py-2 rounded-xl border border-gray-300 focus:outline-none focus:ring-2 focus:ring-yellow-400"
                  />
                  <Hash className="absolute right-3 top-1/2 -translate-y-1/2 text-gray-400" size={18} />
                </div>
              </div>
              <div>
                <label className="block text-sm font-medium text-gray-700">Bairro</label>
                <div className="mt-1 relative">
                  <input
                    value={bairroCliente}
                    onChange={(e) => setBairroCliente(e.target.value)}
                    placeholder="Seu bairro"
                    className="w-full pl-3 pr-3 py-2 rounded-xl border border-gray-300 focus:outline-none focus:ring-2 focus:ring-yellow-400"
                  />
                  <MapPin className="absolute right-3 top-1/2 -translate-y-1/2 text-gray-400" size={18} />
                </div>
              </div>
              <div>
                <label className="block text-sm font-medium text-gray-700">Complemento</label>
                <div className="mt-1 relative">
                  <input
                    value={complementoCliente}
                    onChange={(e) => setComplementoCliente(e.target.value)}
                    placeholder="Apto, bloco, referência"
                    className="w-full pl-3 pr-3 py-2 rounded-xl border border-gray-300 focus:outline-none focus:ring-2 focus:ring-yellow-400"
                  />
                  <MapPin className="absolute right-3 top-1/2 -translate-y-1/2 text-gray-400" size={18} />
                </div>
              </div>
              <div>
                <label className="block text-sm font-medium text-gray-700">Cidade</label>
                <div className="mt-1 relative">
                  <input
                    value={cidadeCliente}
                    onChange={(e) => setCidadeCliente(e.target.value)}
                    placeholder="Sua cidade"
                    className="w-full pl-3 pr-3 py-2 rounded-xl border border-gray-300 focus:outline-none focus:ring-2 focus:ring-yellow-400"
                  />
                  <MapPin className="absolute right-3 top-1/2 -translate-y-1/2 text-gray-400" size={18} />
                </div>
              </div>
              <div className="md:col-span-2">
                <div className="grid md:grid-cols-3 gap-6">
                  <div>
                    <label className="block text-sm font-medium text-gray-700">UF</label>
                    <div className="mt-1 relative">
                      <input
                        value={ufCliente}
                        onChange={(e) => setUfCliente(e.target.value.toUpperCase())}
                        maxLength={2}
                        placeholder="UF"
                        className="w-full pl-3 pr-3 py-2 rounded-xl border border-gray-300 focus:outline-none focus:ring-2 focus:ring-yellow-400"
                      />
                      <MapPin className="absolute right-3 top-1/2 -translate-y-1/2 text-gray-400" size={18} />
                    </div>
                  </div>
                  <div>
                    <label className="block text-sm font-medium text-gray-700">Senha</label>
                    <div className="mt-1 relative">
                      <input
                        type="password"
                        value={senhaCliente}
                        onChange={(e) => setSenhaCliente(e.target.value)}
                        placeholder="Crie uma senha"
                        className="w-full pl-3 pr-3 py-2 rounded-xl border border-gray-300 focus:outline-none focus:ring-2 focus:ring-yellow-400"
                      />
                      <Lock className="absolute right-3 top-1/2 -translate-y-1/2 text-gray-400" size={18} />
                    </div>
                  </div>
                  <div>
                    <label className="block text-sm font-medium text-gray-700">Confirme a senha</label>
                    <div className="mt-1 relative">
                      <input
                        type="password"
                        value={confirmSenhaCliente}
                        onChange={(e) => setConfirmSenhaCliente(e.target.value)}
                        placeholder="Repita a senha"
                        className="w-full pl-3 pr-3 py-2 rounded-xl border border-gray-300 focus:outline-none focus:ring-2 focus:ring-yellow-400"
                      />
                      <Lock className="absolute right-3 top-1/2 -translate-y-1/2 text-gray-400" size={18} />
                    </div>
                  </div>
                </div>
              </div>
              <div className="md:col-span-2">
                <label className="block text-sm font-medium text-gray-700">Observações (opcional)</label>
                <textarea
                  value={observacoes}
                  onChange={(e) => setObservacoes(e.target.value)}
                  placeholder="Ex.: Tirar cebola, ponto da carne, etc."
                  className="mt-1 w-full min-h-[100px] p-3 rounded-xl border border-gray-300 focus:outline-none focus:ring-2 focus:ring-yellow-400"
                />
              </div>
            </div>

            <div className="mt-6 flex items-center justify-between">
              <button
                onClick={() => setStep(1)}
                className="inline-flex items-center gap-2 px-5 py-2 rounded-full border border-gray-300 bg-white hover:bg-gray-50"
              >
                <ArrowLeft size={18} />
                Voltar
              </button>
              <button
                onClick={() => setStep(3)}
                disabled={!validarStep2() || !formaEntrega || !formaPagamento || (formaEntrega === "delivery" && !Number.isFinite(valorEntrega))}
                className="inline-flex items-center gap-2 px-5 py-2 rounded-full bg-gray-900 text-white hover:bg-black disabled:opacity-50"
              >
                Continuar
                <ArrowRight size={18} />
              </button>
            </div>
          </div>

        )}

        {step === 3 && (
          <div className="rounded-2xl bg-white border border-yellow-100 p-6">
            <h3 className="text-xl font-bold">Resumo do pedido</h3>
            <div className="mt-4 divide-y divide-gray-200">
              {cartSafe.map((item) => (
                <div key={item.codigo_produto} className="py-3 flex items-center justify-between">
                  <div className="min-w-0">
                    <p className="font-semibold truncate">{item.nome} × {item.quantidade}</p>
                    <p className="text-sm text-gray-600">{formatarPreco(item.preco_unitario)}</p>
                  </div>
                  <p className="font-semibold">{formatarPreco(item.preco_unitario * item.quantidade)}</p>
                </div>
              ))}
            </div>
            <div className="mt-4 text-right">
               <p className="text-gray-600">Total</p>
               <p className="text-2xl font-bold">{formatarPreco(total + (formaEntrega === "delivery" ? Number(valorEntrega || 0) : 0))}</p>
             </div>

             {/* Resumo de entrega/pagamento */}
             <div className="mt-4 grid md:grid-cols-3 gap-4">
               <div className="rounded-xl bg-yellow-50 border border-yellow-100 p-4">
                 <h4 className="font-semibold">Entrega</h4>
                 <p className="mt-2 text-sm text-gray-700">{formaEntrega === "balcao" ? "Retirada no local" : formaEntrega === "delivery" ? "Delivery" : "Não selecionada"}</p>
                 {formaEntrega === "delivery" && (
                   <p className="text-sm text-gray-700">Taxa: {formatarPreco(Number(valorEntrega || 0))}</p>
                 )}
               </div>
               <div className="rounded-xl bg-yellow-50 border border-yellow-100 p-4">
                 <h4 className="font-semibold">Pagamento</h4>
                 <p className="mt-2 text-sm text-gray-700">{formaPagamento === "dinheiro" ? "Dinheiro" : formaPagamento === "cartao_credito" ? "Cartão de crédito" : formaPagamento === "cartao_debito" ? "Cartão de débito" : formaPagamento === "pix" ? "PIX" : "Não selecionada"}</p>
               </div>
             </div>
 
             <div className="mt-6 grid md:grid-cols-2 gap-4">
              <div className="rounded-xl bg-yellow-50 border border-yellow-100 p-4">
                <h4 className="font-semibold">Dados do cliente</h4>
                <p className="mt-2 text-sm text-gray-700">Nome: {nomeCliente} {sobrenomeCliente}</p>
                <p className="text-sm text-gray-700">CPF: {cpfCliente}</p>
                <p className="text-sm text-gray-700">WhatsApp: {whatsappCliente}</p>
                {emailCliente && (
                  <p className="text-sm text-gray-700">Email: {emailCliente}</p>
                )}
                {cepCliente && (
                  <p className="text-sm text-gray-700">CEP: {cepCliente}</p>
                )}
                {enderecoCliente && (
                  <p className="text-sm text-gray-700">Endereço: {enderecoCliente}{numeroCliente ? `, ${numeroCliente}` : ""}</p>
                )}
                {bairroCliente && (
                  <p className="text-sm text-gray-700">Bairro: {bairroCliente}</p>
                )}
                {complementoCliente && (
                  <p className="text-sm text-gray-700">Complemento: {complementoCliente}</p>
                )}
                {cidadeCliente && (
                  <p className="text-sm text-gray-700">Cidade: {cidadeCliente}</p>
                )}
                {ufCliente && (
                  <p className="text-sm text-gray-700">UF: {ufCliente}</p>
                )}
                {observacoes && (
                  <p className="text-sm text-gray-700">Obs.: {observacoes}</p>
                )}
              </div>
              <div className="rounded-xl bg-yellow-50 border border-yellow-100 p-4">
                <h4 className="font-semibold">Loja</h4>
                <p className="mt-2 text-sm text-gray-700">{dadosEstabelecimento?.nome || "Estabelecimento"}</p>
                {dadosEstabelecimento?.whatsapp && (
                  <p className="text-sm text-gray-700">WhatsApp da loja: {dadosEstabelecimento.whatsapp}</p>
                )}
              </div>
            </div>

            <div className="mt-6 flex items-center justify-between">
              <button
                onClick={() => setStep(2)}
                className="inline-flex items-center gap-2 px-5 py-2 rounded-full border border-gray-300 bg-white hover:bg-gray-50"
              >
                <ArrowLeft size={18} />
                Voltar
              </button>
              <div className="flex items-center gap-3">
                <button
                  onClick={enviarPedidoWhatsApp}
                  disabled={checkoutLoading}
                  className="inline-flex items-center gap-2 px-5 py-2 rounded-full bg-green-600 text-white hover:bg-green-700 disabled:opacity-50"
                >
                  <Phone size={18} />
                  Enviar via WhatsApp
                </button>
                <button
                  onClick={concluirCheckout}
                  disabled={checkoutLoading}
                  className="inline-flex items-center gap-2 px-5 py-2 rounded-full bg-gray-900 text-white hover:bg-black disabled:opacity-50"
                >
                  Concluir
                </button>
              </div>
            </div>
          </div>
        )}
      </section>
    </div>
  );
}