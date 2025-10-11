import { NextRequest, NextResponse } from "next/server";
import { cookies } from "next/headers";
import { supabaseAdmin } from "@/lib/supabase";
import { verificarAutenticacao } from "@/lib/auth-utils";

export async function GET(req: NextRequest) {
  try {
    console.log("[api/area-cliente/pedidos][GET] handler invoked");
    const auth = await verificarAutenticacao(req);
    if (!auth.isAuthenticated || !auth.usuario || auth.usuario.tipo_usuario !== "cliente") {
      return NextResponse.json({ success: false, message: "Acesso restrito" }, { status: 401 });
    }

    const { searchParams } = new URL(req.url);
    const page = Number(searchParams.get("page") || 1);
    const limit = Number(searchParams.get("limit") || 10);
    const search = searchParams.get("search") || "";
    const status = searchParams.get("status") || "";

    // Buscar TODOS os clientes associados ao email do usuário autenticado (tolerante a variações de caixa e espaços)
    const userEmailNorm = (auth.usuario.email || "").trim().toLowerCase();
    const { data: clientes, error: clienteError } = await supabaseAdmin
      .from("clientes")
      .select("codigo, nome, sobrenome, email")
      .ilike("email", `%${userEmailNorm}%`);

    let clienteCodigos = Array.isArray(clientes) ? clientes.map(c => c.codigo) : [];
    console.log("[api/area-cliente/pedidos][GET] clientes por email:", {
      email: userEmailNorm,
      count: clienteCodigos.length,
      exemplos: Array.isArray(clientes) ? clientes.slice(0, 3) : [],
      codigos: clienteCodigos
    });

    if (clienteError) {
      console.error("[api/area-cliente/pedidos][GET] clienteError:", clienteError.message);
      return NextResponse.json({ success: true, pedidos: [], page, limit, error: clienteError.message });
    }

    // Fallback: se não achou por e-mail, tenta por nome/sobrenome com tokens (ex.: "Everaldo", "Souza", "Silva")
    if (!clienteCodigos || clienteCodigos.length === 0) {
      const fullName = [auth.usuario.nome, auth.usuario.sobrenome].filter(Boolean).join(" ").trim();
      const tokens = fullName
        .toLowerCase()
        .split(/\s+/)
        .filter(t => t && t.length >= 3);

      const filters: string[] = [];
      for (const t of tokens) {
        filters.push(`nome.ilike.%${t}%`);
        filters.push(`sobrenome.ilike.%${t}%`);
      }

      console.log("[api/area-cliente/pedidos][GET] fallback por tokens de nome:", { fullName, tokens, filters });

      if (filters.length > 0) {
        const { data: clientesPorNome, error: clientesPorNomeError } = await supabaseAdmin
          .from("clientes")
          .select("codigo, nome, sobrenome, email")
          .or(filters.join(","));

        if (clientesPorNomeError) {
          console.error("[api/area-cliente/pedidos][GET] clientesPorNomeError:", clientesPorNomeError.message);
        } else if (Array.isArray(clientesPorNome) && clientesPorNome.length > 0) {
          clienteCodigos = clientesPorNome.map(c => c.codigo);
          console.log("[api/area-cliente/pedidos][GET] clientes encontrados por tokens:", {
            count: clienteCodigos.length,
            codigos: clienteCodigos,
            exemplos: clientesPorNome.slice(0, 3)
          });
        } else {
          console.log("[api/area-cliente/pedidos][GET] nenhum cliente encontrado por tokens de nome/sobrenome");
        }
      }
    }

    if (!clienteCodigos || clienteCodigos.length === 0) {
      return NextResponse.json({ success: true, pedidos: [], page, limit });
    }

    let query = supabaseAdmin
      .from("pedidos")
      .select(
        `codigo, numero_do_pedido, status, forma_de_pagamento, forma_de_entrega, valor_entrega, total_do_pedido, data_criacao, codigo_do_estabelecimento,
        estabelecimentos:codigo_do_estabelecimento (
          nome
        )`
      )
      .in("codigo_do_cliente", clienteCodigos)
      .order("data_criacao", { ascending: false });

    // Log adicional: contagem direta de pedidos
    try {
      const { count } = await supabaseAdmin
        .from("pedidos")
        .select("codigo", { count: "exact", head: true })
        .in("codigo_do_cliente", clienteCodigos);
      console.log("[api/area-cliente/pedidos][GET] count direto de pedidos:", count);
    } catch (e) {
      console.warn("[api/area-cliente/pedidos][GET] falha ao obter count direto:", (e as any)?.message);
    }

    // Não filtrar por estabelecimento para clientes (evita ocultar pedidos ao trocar de estabelecimento)

    if (status) {
      query = query.eq("status", status);
    }
    if (search) {
      query = query.ilike("numero_do_pedido", `%${search}%`);
    }

    const offset = (page - 1) * limit;
    const { data, error } = await query.range(offset, offset + limit - 1);

    if (error) {
      console.error("[api/area-cliente/pedidos][GET] query error:", error.message);
      return NextResponse.json({ success: true, pedidos: [], page, limit, error: error.message });
    }

    console.log("[api/area-cliente/pedidos][GET] pedidos retornados:", {
      total: Array.isArray(data) ? data.length : 0,
      sample: Array.isArray(data) && data.length ? data[0] : null
    });

    return NextResponse.json({ success: true, pedidos: data || [], page, limit });
  } catch (err: any) {
    return NextResponse.json({ success: false, message: err?.message || "Erro ao listar pedidos" }, { status: 500 });
  }
}