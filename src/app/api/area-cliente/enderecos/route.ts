import { NextRequest, NextResponse } from "next/server";
import { supabaseAdmin } from "@/lib/supabase";
import { verificarAutenticacao } from "@/lib/auth-utils";

async function getClienteCodigoByEmail(email: string) {
  const { data, error } = await supabaseAdmin
    .from("clientes")
    .select("codigo, email")
    .eq("email", email)
    .limit(1);
  if (error || !data || data.length === 0) {
    return null;
  }
  return (data[0].codigo as string);
}

export async function GET(req: NextRequest) {
  try {
    console.log("[api/area-cliente/enderecos][GET] handler invoked");
    const auth = await verificarAutenticacao(req);
    if (!auth.isAuthenticated || !auth.usuario || auth.usuario.tipo_usuario !== "cliente") {
      return NextResponse.json({ success: false, message: "Acesso restrito" }, { status: 401 });
    }

    const codigoCliente = await getClienteCodigoByEmail(auth.usuario.email);
    if (!codigoCliente) {
      return NextResponse.json({ success: true, enderecos: [] });
    }

    const { data, error } = await supabaseAdmin
      .from("clientes_enderecos")
      .select("codigo, endereco, numero, bairro, cidade, uf, cep, complemento, principal")
      .eq("codigo_cliente", codigoCliente)
      .order("principal", { ascending: false })
      .order("codigo", { ascending: false });

    if (error) {
      return NextResponse.json({ success: false, message: error.message }, { status: 400 });
    }

    return NextResponse.json({ success: true, enderecos: data || [] });
  } catch (err: any) {
    return NextResponse.json({ success: false, message: err?.message || "Erro ao listar endereços" }, { status: 500 });
  }
}

export async function POST(req: NextRequest) {
  try {
    const auth = await verificarAutenticacao(req);
    if (!auth.isAuthenticated || !auth.usuario || auth.usuario.tipo_usuario !== "cliente") {
      return NextResponse.json({ success: false, message: "Acesso restrito" }, { status: 401 });
    }

    const body = await req.json();
    const { endereco, numero, bairro, cidade, uf, cep, complemento } = body || {};
    if (!endereco || String(endereco).length < 3) {
      return NextResponse.json({ success: false, message: "Endereço inválido" }, { status: 400 });
    }

    const codigoCliente = await getClienteCodigoByEmail(auth.usuario.email);
    if (!codigoCliente) {
      return NextResponse.json({ success: false, message: "Cliente não vinculado" }, { status: 400 });
    }

    const { data, error } = await supabaseAdmin
      .from("clientes_enderecos")
      .insert({
        codigo_cliente: codigoCliente,
        endereco,
        numero: numero || null,
        bairro: bairro || null,
        cidade: cidade || null,
        uf: uf || null,
        cep: cep || null,
        complemento: complemento || null,
        principal: false,
      })
      .select("codigo")
      .single();

    if (error) {
      return NextResponse.json({ success: false, message: error.message }, { status: 400 });
    }

    return NextResponse.json({ success: true, codigo: data?.codigo });
  } catch (err: any) {
    return NextResponse.json({ success: false, message: err?.message || "Erro ao criar endereço" }, { status: 500 });
  }
}

export async function PUT(req: NextRequest) {
  try {
    const auth = await verificarAutenticacao(req);
    if (!auth.isAuthenticated || !auth.usuario || auth.usuario.tipo_usuario !== "cliente") {
      return NextResponse.json({ success: false, message: "Acesso restrito" }, { status: 401 });
    }

    const body = await req.json();
    const { codigo_endereco, principal } = body || {};
    if (!codigo_endereco) {
      return NextResponse.json({ success: false, message: "Código do endereço é obrigatório" }, { status: 400 });
    }

    const codigoCliente = await getClienteCodigoByEmail(auth.usuario.email);
    if (!codigoCliente) {
      return NextResponse.json({ success: false, message: "Cliente não encontrado" }, { status: 404 });
    }

    if (principal === true) {
      // unset previous principal
      await supabaseAdmin
        .from("clientes_enderecos")
        .update({ principal: false })
        .eq("codigo_cliente", codigoCliente)
        .eq("principal", true);
    }

    const { error } = await supabaseAdmin
      .from("clientes_enderecos")
      .update({ principal: principal === true })
      .eq("codigo", codigo_endereco)
      .eq("codigo_cliente", codigoCliente);

    if (error) {
      return NextResponse.json({ success: false, message: error.message }, { status: 400 });
    }

    return NextResponse.json({ success: true });
  } catch (err: any) {
    return NextResponse.json({ success: false, message: err?.message || "Erro ao atualizar endereço" }, { status: 500 });
  }
}