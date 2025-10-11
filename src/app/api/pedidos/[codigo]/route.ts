import { NextRequest, NextResponse } from 'next/server';
import { createClient } from '@supabase/supabase-js';
import { verificarAutenticacao } from '@/lib/auth-utils';
import { enviarWebhookStatusPedido, deveEnviarWebhook } from '@/lib/webhook-utils';

const supabase = createClient(
  process.env.NEXT_PUBLIC_SUPABASE_URL!,
  process.env.SUPABASE_SERVICE_ROLE_KEY!
);

// PUT - Atualizar pedido
export async function PUT(
  request: NextRequest,
  { params }: { params: { codigo: string } }
) {
  try {
    const authResult = await verificarAutenticacao(request);

    if (!authResult.isAuthenticated) {
      return NextResponse.json(
        { success: false, message: 'Usuário não autenticado' },
        { status: 401 }
      );
    }

    const { codigo } = params;
    const body = await request.json();

    console.log('PUT /api/pedidos/%s body:', codigo, body);

    const allowedKeys = ['status', 'forma_de_pagamento', 'forma_de_entrega', 'valor_entrega', 'observacao'];
    const updateData: Record<string, any> = {};
    for (const key of allowedKeys) {
      const value = body[key];
      if (value !== undefined) {
        if (key === 'valor_entrega') {
          let num: number;
          if (typeof value === 'string') {
            const cleaned = value.replace(',', '.');
            num = Number(cleaned);
          } else {
            num = Number(value);
          }
          if (!Number.isNaN(num)) {
            updateData[key] = num;
          }
        } else if (typeof value === 'string') {
          updateData[key] = value.trim();
        } else {
          updateData[key] = value;
        }
      }
    }
    // updateData['data_atualizacao'] = new Date().toISOString();

    if (Object.keys(updateData).length === 0) {
      return NextResponse.json(
        { success: false, message: 'Nenhum campo válido para atualização foi fornecido' },
        { status: 400 }
      );
    }

    // Verificar se o pedido existe e pertence ao estabelecimento do usuário
    const { data: pedido, error: errorPedido } = await supabase.from('pedidos')
      .select('codigo, codigo_do_estabelecimento, status, codigo_entregador')
      .eq('codigo', codigo)
      .single();

    if (errorPedido || !pedido) {
      return NextResponse.json(
        { success: false, message: 'Pedido não encontrado' },
        { status: 404 }
      );
    }

    // Armazenar status anterior para verificar se deve enviar webhook
    const statusAnterior = pedido.status;

    // Verificar permissão (administrador ou estabelecimento do próprio pedido)
    const tipoUsuario = authResult.usuario.tipo_usuario;
    const codigoEstabUsuario = authResult.usuario.codigo_estabelecimento || '';
    const isAdmin = tipoUsuario === 'admin' || tipoUsuario === 'administrador';
    let canModify = isAdmin || (tipoUsuario === 'estabelecimento' && pedido.codigo_do_estabelecimento === codigoEstabUsuario);

    // Permitir que o entregador responsável pelo pedido marque como "pedido_entregue"
    if (!canModify && tipoUsuario === 'entregador') {
      // Primeiro tenta localizar o entregador pelo email e mesmo estabelecimento do pedido
      const { data: entregadorMesmoEstab, error: entregadorMesmoEstabErr } = await supabase
        .from('entregadores')
        .select('codigo, codigo_estabelecimento, status')
        .eq('email', authResult.usuario.email)
        .eq('codigo_estabelecimento', pedido.codigo_do_estabelecimento)
        .eq('status', 'ativo')
        .maybeSingle();

      let entregadorParaValidacao: any = null;

      if (entregadorMesmoEstab && !entregadorMesmoEstabErr) {
        entregadorParaValidacao = entregadorMesmoEstab;
      } else {
        // Fallback robusto: buscar todos os entregadores com mesmo email (casos legados com múltiplos registros)
        const { data: entregadoresPorEmail, error: entregadoresPorEmailErr } = await supabase
          .from('entregadores')
          .select('codigo, codigo_estabelecimento, status')
          .eq('email', authResult.usuario.email)
          .eq('status', 'ativo');

        if (!entregadoresPorEmailErr && Array.isArray(entregadoresPorEmail)) {
          entregadorParaValidacao = entregadoresPorEmail.find(e => e.codigo === pedido.codigo_entregador) || null;
        }
      }

      if (entregadorParaValidacao && entregadorParaValidacao.codigo === pedido.codigo_entregador) {
        const updateKeys = Object.keys(updateData);
        // Só permite finalizar para "pedido_entregue" e quando nenhum outro campo está sendo alterado
        if (updateKeys.length === 1 && typeof updateData.status === 'string' && updateData.status === 'pedido_entregue') {
          canModify = true;
        }
      }
    }

    if (!canModify) {
      return NextResponse.json(
        { success: false, message: 'Sem permissão para modificar este pedido' },
        { status: 403 }
      );
    }

    // Atualizar o pedido (sem retornar representação para evitar problemas de schema cache)
    const { error: errorUpdate } = await supabase
      .from('pedidos')
      .update(updateData)
      .eq('codigo', codigo);

    if (errorUpdate) {
      console.error('Erro ao atualizar pedido:', (errorUpdate as any)?.message || errorUpdate, (errorUpdate as any)?.details || '');
      return NextResponse.json(
        { success: false, message: `Erro ao atualizar pedido: ${(errorUpdate as any)?.message || 'desconhecido'}` },
        { status: 500 }
      );
    }

    // Buscar o pedido atualizado com os relacionamentos necessários
    const { data: pedidoAtualizado, error: errorFetch } = await supabase
      .from('pedidos')
      .select(`
        codigo,
        status,
        forma_de_pagamento,
        forma_de_entrega,
        valor_entrega,
        observacao,
        total_do_pedido,
        clientes:codigo_do_cliente (
          nome,
          telefone,
          email
        ),
        estabelecimentos:codigo_do_estabelecimento (
          nome
        )
      `)
      .eq('codigo', codigo)
      .single();

    if (errorFetch) {
      console.error('Erro ao buscar pedido atualizado:', (errorFetch as any)?.message || errorFetch, (errorFetch as any)?.details || '');
      return NextResponse.json(
        { success: false, message: `Erro ao buscar pedido atualizado: ${(errorFetch as any)?.message || 'desconhecido'}` },
        { status: 500 }
      );
    }

    // Verificar se deve enviar webhook (se o status mudou)
    const novoStatus = pedidoAtualizado?.status;
    if (novoStatus && deveEnviarWebhook(novoStatus, statusAnterior)) {
      try {
        await enviarWebhookStatusPedido(codigo, pedido.codigo_do_estabelecimento);
        console.log(`Webhook enviado para pedido ${codigo} - status: ${statusAnterior} -> ${novoStatus}`);
      } catch (webhookError) {
        console.error('Erro ao enviar webhook:', webhookError);
        // Não falha a operação se o webhook falhar
      }
    }

    return NextResponse.json({
      success: true,
      message: 'Pedido atualizado com sucesso',
      data: pedidoAtualizado
    });
  } catch (error) {
    console.error('Erro interno:', error);
    return NextResponse.json(
      { success: false, message: 'Erro interno do servidor' },
      { status: 500 }
    );
  }
}

// DELETE - Excluir pedido
export async function DELETE(
  request: NextRequest,
  { params }: { params: { codigo: string } }
) {
  try {
    const authResult = await verificarAutenticacao(request);
    
    if (!authResult.isAuthenticated) {
      return NextResponse.json(
        { success: false, message: 'Usuário não autenticado' },
        { status: 401 }
      );
    }

    // Verificar se o usuário tem permissão para excluir (apenas administradores ou estabelecimentos)
    const tipoUsuarioDeleteCheck = authResult.usuario.tipo_usuario;
    const isAdminDeleteCheck = tipoUsuarioDeleteCheck === 'admin' || tipoUsuarioDeleteCheck === 'administrador';
    const isEstabelecimentoDeleteCheck = tipoUsuarioDeleteCheck === 'estabelecimento';
    if (!isAdminDeleteCheck && !isEstabelecimentoDeleteCheck) {
      return NextResponse.json(
        { success: false, message: 'Sem permissão para excluir pedidos' },
        { status: 403 }
      );
    }

    const { codigo } = params;

    // Verificar se o pedido existe e pertence ao estabelecimento do usuário
    const { data: pedido, error: errorPedido } = await supabase.from('pedidos')
      .select('codigo, codigo_do_estabelecimento')
      .eq('codigo', codigo)
      .single();

    if (errorPedido || !pedido) {
      return NextResponse.json(
        { success: false, message: 'Pedido não encontrado' },
        { status: 404 }
      );
    }

    // Verificar permissão (administrador ou estabelecimento do próprio pedido)
    const tipoUsuarioDeletePerm = authResult.usuario.tipo_usuario;
    const codigoEstabUsuarioDeletePerm = authResult.usuario.codigo_estabelecimento || '';
    const isAdminDeletePerm = tipoUsuarioDeletePerm === 'admin' || tipoUsuarioDeletePerm === 'administrador';
    const canDelete = isAdminDeletePerm || (tipoUsuarioDeletePerm === 'estabelecimento' && pedido.codigo_do_estabelecimento === codigoEstabUsuarioDeletePerm);
    if (!canDelete) {
      return NextResponse.json(
        { success: false, message: 'Sem permissão para excluir este pedido' },
        { status: 403 }
      );
    }

    // Primeiro, excluir os itens do pedido
    const { error: errorItens } = await supabase
      .from('itens_pedido')
      .delete()
      .eq('codigo_pedido', codigo);

    if (errorItens) {
      console.error('Erro ao excluir itens do pedido:', errorItens);
      return NextResponse.json(
        { success: false, message: 'Erro ao excluir itens do pedido' },
        { status: 500 }
      );
    }

    // Depois, excluir o pedido
    const { error: errorDelete } = await supabase.from('pedidos')
      .delete()
      .eq('codigo', codigo);

    if (errorDelete) {
      console.error('Erro ao excluir pedido:', errorDelete);
      return NextResponse.json(
        { success: false, message: 'Erro ao excluir pedido' },
        { status: 500 }
      );
    }

    return NextResponse.json({
      success: true,
      message: 'Pedido excluído com sucesso'
    });
  } catch (error) {
    console.error('Erro interno:', error);
    return NextResponse.json(
      { success: false, message: 'Erro interno do servidor' },
      { status: 500 }
    );
  }
}

// GET - Buscar pedido específico
export async function GET(
  request: NextRequest,
  { params }: { params: { codigo: string } }
) {
  try {
    const authResult = await verificarAutenticacao(request);
    
    if (!authResult.isAuthenticated) {
      return NextResponse.json(
        { success: false, message: 'Usuário não autenticado' },
        { status: 401 }
      );
    }

    const { codigo } = params;

    let query = supabase.from('pedidos')
      .select(`
        *,
        clientes:codigo_do_cliente (
          nome,
          telefone,
          email
        ),
        estabelecimentos:codigo_do_estabelecimento (
          nome
        )
      `)
      .eq('codigo', codigo);

    // Filtrar por estabelecimento se o usuário não for administrador
    const tipoUsuarioGet = authResult.usuario.tipo_usuario;
    const isAdminGet = tipoUsuarioGet === 'admin' || tipoUsuarioGet === 'administrador';
    if (!isAdminGet) {
      if (authResult.usuario.codigo_estabelecimento) {
        query = query.eq('codigo_do_estabelecimento', authResult.usuario.codigo_estabelecimento);
      } else {
        return NextResponse.json(
          { success: false, message: 'Usuário não possui estabelecimento associado' },
          { status: 400 }
        );
      }
    }

    const { data: pedido, error } = await query.single();

    if (error || !pedido) {
      return NextResponse.json(
        { success: false, message: 'Pedido não encontrado' },
        { status: 404 }
      );
    }

    return NextResponse.json({
      success: true,
      data: pedido
    });
  } catch (error) {
    console.error('Erro interno:', error);
    return NextResponse.json(
      { success: false, message: 'Erro interno do servidor' },
      { status: 500 }
    );
  }
}