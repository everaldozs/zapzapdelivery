"use client";

import React, { useEffect, useMemo, useState } from "react";
import { useAuth } from "@/contexts/AuthContext";
import { LogOut } from "lucide-react";
import Login from "@/components/Login";

type Pedido = {
  codigo: string;
  numero_do_pedido: string;
  status: string;
  forma_de_pagamento?: string;
  forma_de_entrega?: string;
  valor_entrega?: number;
  total_do_pedido?: number;
  data_criacao?: string;
  estabelecimentos?: { codigo: string; nome: string } | null;
};

type Endereco = {
  codigo: string;
  endereco: string;
  numero?: string | null;
  bairro?: string | null;
  cidade?: string | null;
  uf?: string | null;
  cep?: string | null;
  complemento?: string | null;
  principal?: boolean;
};

export default function AreaClientePage() {
  const { usuario, loading, logout, error, login } = useAuth();
  const [tab, setTab] = useState<"pedidos" | "enderecos" | "seguranca">("pedidos");

  const [pedidos, setPedidos] = useState<Pedido[]>([]);
  const [loadingPedidos, setLoadingPedidos] = useState(false);
  const [enderecos, setEnderecos] = useState<Endereco[]>([]);
  const [loadingEnderecos, setLoadingEnderecos] = useState(false);

  const [novaSenha, setNovaSenha] = useState("");
  const [confirmarSenha, setConfirmarSenha] = useState("");
  const [alterandoSenha, setAlterandoSenha] = useState(false);
  const [mensagem, setMensagem] = useState<string | null>(null);

  const nomeCliente = useMemo(() => {
    if (!usuario) return "Cliente";
    const p = [usuario.nome, usuario.sobrenome].filter(Boolean).join(" ");
    return p || usuario.email || "Cliente";
  }, [usuario]);

  useEffect(() => {
    if (!usuario || usuario.tipo_usuario !== "cliente") return;
    carregarPedidos();
    carregarEnderecos();
  }, [usuario]);

  async function carregarPedidos(page = 1, limit = 10) {
    setLoadingPedidos(true);
    try {
      const token = typeof window !== "undefined" ? localStorage.getItem("token") : null;
      const res = await fetch(`/api/area-cliente/pedidos?page=${page}&limit=${limit}`, {
        credentials: "include",
        headers: token ? { Authorization: `Bearer ${token}` } : {},
      });
      const data = await res.json();
      if (res.ok && data.success) {
        setPedidos(data.pedidos || data.data || []);
      } else {
        setMensagem(data.message || "Falha ao carregar pedidos");
      }
    } catch (err) {
      console.error(err);
      setMensagem("Erro de conexão ao carregar pedidos");
    } finally {
      setLoadingPedidos(false);
    }
  }

  async function carregarEnderecos() {
    setLoadingEnderecos(true);
    try {
      const token = typeof window !== "undefined" ? localStorage.getItem("token") : null;
      const res = await fetch(`/api/area-cliente/enderecos`, {
        credentials: "include",
        headers: token ? { Authorization: `Bearer ${token}` } : {},
      });
      const data = await res.json();
      if (res.ok && data.success) {
        setEnderecos(data.enderecos || []);
      } else {
        setMensagem(data.message || "Falha ao carregar endereços");
      }
    } catch (err) {
      console.error(err);
      setMensagem("Erro de conexão ao carregar endereços");
    } finally {
      setLoadingEnderecos(false);
    }
  }

  async function salvarEndereco(end: Partial<Endereco>) {
    setMensagem(null);
    try {
      const token = typeof window !== "undefined" ? localStorage.getItem("token") : null;
      const res = await fetch(`/api/area-cliente/enderecos`, {
        method: "POST",
        headers: { "Content-Type": "application/json", ...(token ? { Authorization: `Bearer ${token}` } : {}) },
        credentials: "include",
        body: JSON.stringify(end),
      });
      const data = await res.json();
      if (res.ok && data.success) {
        setMensagem("Endereço salvo com sucesso");
        carregarEnderecos();
      } else {
        setMensagem(data.message || "Não foi possível salvar o endereço");
      }
    } catch (err) {
      console.error(err);
      setMensagem("Erro de conexão ao salvar endereço");
    }
  }

  async function tornarPrincipal(codigoEndereco: string) {
    setMensagem(null);
    try {
      const token = typeof window !== "undefined" ? localStorage.getItem("token") : null;
      const res = await fetch(`/api/area-cliente/enderecos`, {
        method: "PUT",
        headers: { "Content-Type": "application/json", ...(token ? { Authorization: `Bearer ${token}` } : {}) },
        credentials: "include",
        body: JSON.stringify({ codigo_endereco: codigoEndereco, principal: true }),
      });
      const data = await res.json();
      if (res.ok && data.success) {
        setMensagem("Endereço principal atualizado");
        carregarEnderecos();
      } else {
        setMensagem(data.message || "Não foi possível atualizar o endereço principal");
      }
    } catch (err) {
      console.error(err);
      setMensagem("Erro de conexão ao atualizar endereço principal");
    }
  }

  async function alterarSenha() {
    if (!usuario) return;
    if (!novaSenha || novaSenha.length < 6) {
      setMensagem("A nova senha deve ter ao menos 6 caracteres");
      return;
    }
    if (novaSenha !== confirmarSenha) {
      setMensagem("As senhas não coincidem");
      return;
    }
    setAlterandoSenha(true);
    setMensagem(null);
    try {
      const token = typeof window !== "undefined" ? localStorage.getItem("token") : null;
      const res = await fetch(`/api/usuarios/${usuario.codigo || usuario.id}`, {
        method: "PUT",
        headers: { "Content-Type": "application/json", ...(token ? { Authorization: `Bearer ${token}` } : {}) },
        credentials: "include",
        body: JSON.stringify({ senha: novaSenha }),
      });
      const data = await res.json();
      if (res.ok && data.success) {
        setMensagem("Senha alterada com sucesso");
        setNovaSenha("");
        setConfirmarSenha("");
      } else {
        setMensagem(data.error || data.message || "Não foi possível alterar a senha");
      }
    } catch (err) {
      console.error(err);
      setMensagem("Erro de conexão ao alterar senha");
    } finally {
      setAlterandoSenha(false);
    }
  }

  if (loading) {
    return (
      <div className="min-h-screen flex items-center justify-center bg-gray-50">
        <div className="animate-pulse text-gray-500">Carregando...</div>
      </div>
    );
  }

  if (!usuario) {
    return (
      <Login onLogin={login} loading={loading} error={error ?? undefined} />
    );
  }

// Removido: bloco de acesso quando não autenticado — agora usamos <Login /> para a Área do Cliente

  if (usuario.tipo_usuario !== "cliente") {
    return (
      <div className="min-h-screen flex items-center justify-center bg-gray-50 p-6">
        <div className="max-w-md w-full bg-white shadow-lg rounded-xl p-8 text-center">
          <h1 className="text-2xl font-semibold mb-2">Acesso Restrito</h1>
          <p className="text-gray-600">Esta área é exclusiva para clientes.</p>
        </div>
      </div>
    );
  }

  return (
    <div className="min-h-screen bg-gradient-to-b from-gray-50 to-white">
      <header className="sticky top-0 bg-white/80 backdrop-blur border-b border-gray-200 z-20">
        <div className="mx-auto max-w-6xl px-4 py-4">
          <div className="flex flex-col sm:flex-row sm:items-center sm:justify-between gap-4">
            <div>
              <h1 className="text-xl md:text-2xl font-semibold">Área do Cliente</h1>
              <p className="text-sm text-gray-600">Bem-vindo, {nomeCliente}</p>
            </div>
            <nav className="flex flex-wrap gap-2 items-center">
              {( ["pedidos", "enderecos", "seguranca"] as const).map((t) => (
                <button
                  key={t}
                  onClick={() => setTab(t)}
                  className={`px-3 sm:px-4 py-2 text-xs sm:text-sm font-medium rounded-lg transition-colors flex-1 sm:flex-none min-w-0 ${
                    tab === t 
                      ? "text-white border border-transparent" 
                      : "border border-gray-200 hover:bg-gray-50"
                  }`}
                  style={tab === t ? { backgroundColor: '#00A63E' } : { backgroundColor: '#DBFCE7', color: '#065f46' }}
                  onMouseEnter={(e) => {
                    if (tab === t) {
                      e.currentTarget.style.backgroundColor = '#008A36';
                    }
                  }}
                  onMouseLeave={(e) => {
                    if (tab === t) {
                      e.currentTarget.style.backgroundColor = '#00A63E';
                    }
                  }}
                >
                  {t === "pedidos" && "Pedidos"}
                  {t === "enderecos" && "Endereços"}
                  {t === "seguranca" && "Segurança"}
                </button>
              ))}
              <button
                onClick={() => logout()}
                className="px-3 sm:px-4 py-2 text-xs sm:text-sm font-medium rounded-lg transition-colors border border-gray-200 hover:bg-gray-50 flex items-center justify-center sm:justify-start"
                style={{ backgroundColor: '#DBFCE7', color: '#065f46' }}
                title="Sair"
              >
                <LogOut size={16} className="sm:mr-2" />
                <span className="hidden sm:inline">Sair</span>
              </button>
            </nav>
          </div>
        </div>
      </header>

      {mensagem && (
        <div className="mx-auto max-w-6xl px-4 mt-4">
          <div className="rounded-lg border border-gray-200 bg-yellow-50 text-yellow-800 px-4 py-3 text-sm">{mensagem}</div>
        </div>
      )}

      <main className="mx-auto max-w-6xl px-4 py-6">
        {tab === "pedidos" && (
          <section>
            <h2 className="text-lg font-semibold mb-4">Seus pedidos</h2>
            {loadingPedidos ? (
              <div className="text-gray-500">Carregando pedidos...</div>
            ) : pedidos.length === 0 ? (
              <div className="rounded-xl border border-dashed border-gray-300 p-6 sm:p-8 text-center text-gray-600">Nenhum pedido encontrado.</div>
            ) : (
              <ul className="grid grid-cols-1 lg:grid-cols-2 gap-4">
                {pedidos.map((p) => (
                  <li key={p.codigo} className="rounded-xl border border-gray-200 bg-white p-4 shadow-sm">
                    <div className="flex flex-col sm:flex-row sm:items-center sm:justify-between gap-2">
                      <div>
                        <p className="text-sm text-gray-500">Pedido</p>
                        <h3 className="text-lg font-semibold">{p.numero_do_pedido}</h3>
                      </div>
                      <span 
                        className="px-3 py-1 text-xs rounded-full text-white border self-start sm:self-center"
                        style={{ backgroundColor: '#00A63E', borderColor: '#00A63E' }}
                      >
                        {p.status?.replaceAll("_", " ")}
                      </span>
                    </div>
                    <div className="mt-3 text-sm text-gray-700 space-y-1">
                      <p className="break-words">
                        <span className="font-medium">Estabelecimento:</span> {p.estabelecimentos?.nome || "-"}
                      </p>
                      <div className="flex flex-col sm:flex-row sm:gap-4 gap-1">
                        <p>
                          <span className="font-medium">Entrega:</span> {p.forma_de_entrega || "-"}
                        </p>
                        <p>
                          <span className="font-medium">Pagamento:</span> {p.forma_de_pagamento || "-"}
                        </p>
                      </div>
                      <p>
                        <span className="font-medium">Total:</span> R$ {Number(p.total_do_pedido || 0).toFixed(2)}
                      </p>
                    </div>
                  </li>
                ))}
              </ul>
            )}
          </section>
        )}

        {tab === "enderecos" && (
          <section>
            <h2 className="text-lg font-semibold mb-4">Seus endereços</h2>
            {loadingEnderecos ? (
              <div className="text-gray-500">Carregando endereços...</div>
            ) : (
              <div className="grid grid-cols-1 lg:grid-cols-2 gap-4">
                {enderecos.map((e) => (
                  <div key={e.codigo} className="rounded-xl border border-gray-200 bg-white p-4 shadow-sm">
                    <div className="flex flex-col sm:flex-row sm:items-center sm:justify-between gap-2">
                      <h3 className="font-medium break-words">{e.endereco}{e.numero ? `, ${e.numero}` : ""}</h3>
                      {e.principal ? (
                        <span 
                          className="text-xs px-2 py-1 rounded-full text-white border self-start sm:self-center"
                          style={{ backgroundColor: '#00A63E', borderColor: '#00A63E' }}
                        >
                          Principal
                        </span>
                      ) : (
                        <button 
                          onClick={() => tornarPrincipal(e.codigo)} 
                          className="px-2 py-1 text-xs font-medium rounded-full transition-colors border self-start sm:self-center"
                          style={{ backgroundColor: '#DBFCE7', color: '#065f46', borderColor: '#DBFCE7' }}
                        >
                          Tornar principal
                        </button>
                      )}
                    </div>
                    <p className="text-sm text-gray-600 break-words">{[e.bairro, e.cidade, e.uf].filter(Boolean).join(" · ")}</p>
                    {e.cep && <p className="text-sm text-gray-600">CEP: {e.cep}</p>}
                  </div>
                ))}

                {/* Formulário rápido para novo endereço */}
                <div className="rounded-xl border border-dashed border-gray-300 bg-white p-4">
                  <h3 className="font-medium mb-3">Adicionar novo endereço</h3>
                  <form
                    className="grid grid-cols-1 gap-3"
                    onSubmit={(ev) => {
                      ev.preventDefault();
                      const form = ev.currentTarget as HTMLFormElement;
                      const formData = new FormData(form);
                      const payload: Partial<Endereco> = {
                        endereco: String(formData.get("endereco") || ""),
                        numero: String(formData.get("numero") || ""),
                        bairro: String(formData.get("bairro") || ""),
                        cidade: String(formData.get("cidade") || ""),
                        uf: String(formData.get("uf") || ""),
                        cep: String(formData.get("cep") || ""),
                      };
                      if (!payload.endereco || payload.endereco.length < 3) {
                        setMensagem("Informe um endereço válido (mínimo 3 caracteres)");
                        return;
                      }
                      salvarEndereco(payload);
                      form.reset();
                    }}
                  >
                    <input name="endereco" placeholder="Endereço" className="px-3 py-2 rounded-lg border border-gray-300 text-sm" />
                    <div className="grid grid-cols-1 sm:grid-cols-2 gap-3">
                      <input name="numero" placeholder="Número" className="px-3 py-2 rounded-lg border border-gray-300 text-sm" />
                      <input name="bairro" placeholder="Bairro" className="px-3 py-2 rounded-lg border border-gray-300 text-sm" />
                    </div>
                    <div className="grid grid-cols-1 sm:grid-cols-2 gap-3">
                      <input name="cidade" placeholder="Cidade" className="px-3 py-2 rounded-lg border border-gray-300 text-sm" />
                      <input name="uf" placeholder="UF" className="px-3 py-2 rounded-lg border border-gray-300 text-sm" />
                    </div>
                    <input name="cep" placeholder="CEP" className="px-3 py-2 rounded-lg border border-gray-300 text-sm" />
                    <button 
                      className="px-4 py-2 text-white font-medium rounded-lg transition-colors mt-2 text-sm"
                      style={{ backgroundColor: '#00A63E' }}
                      onMouseEnter={(e) => e.currentTarget.style.backgroundColor = '#008A36'}
                      onMouseLeave={(e) => e.currentTarget.style.backgroundColor = '#00A63E'}
                    >
                      Salvar endereço
                    </button>
                  </form>
                </div>
              </div>
            )}
          </section>
        )}

        {tab === "seguranca" && (
          <section>
            <h2 className="text-lg font-semibold mb-4">Alterar senha</h2>
            <div className="max-w-md rounded-xl border border-gray-200 bg-white p-4 shadow-sm">
              <div className="grid grid-cols-1 gap-3">
                <input
                  type="password"
                  placeholder="Nova senha"
                  className="px-3 py-2 rounded-lg border border-gray-300 text-sm"
                  value={novaSenha}
                  onChange={(e) => setNovaSenha(e.target.value)}
                />
                <input
                  type="password"
                  placeholder="Confirmar nova senha"
                  className="px-3 py-2 rounded-lg border border-gray-300 text-sm"
                  value={confirmarSenha}
                  onChange={(e) => setConfirmarSenha(e.target.value)}
                />
                <button
                  onClick={alterarSenha}
                  disabled={alterandoSenha}
                  className="px-4 py-2 text-white font-medium rounded-lg transition-colors disabled:opacity-60 text-sm"
                  style={{ backgroundColor: '#00A63E' }}
                  onMouseEnter={(e) => {
                    if (!alterandoSenha) {
                      e.currentTarget.style.backgroundColor = '#008A36';
                    }
                  }}
                  onMouseLeave={(e) => {
                    if (!alterandoSenha) {
                      e.currentTarget.style.backgroundColor = '#00A63E';
                    }
                  }}
                >
                  {alterandoSenha ? "Alterando..." : "Salvar nova senha"}
                </button>
              </div>
            </div>
          </section>
        )}
      </main>

      <footer className="mx-auto max-w-6xl px-4 pb-8 text-xs text-gray-500 text-center sm:text-left">ZapZap Delivery • Área do Cliente</footer>
    </div>
  );
}