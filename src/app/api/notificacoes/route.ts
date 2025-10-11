import { NextRequest, NextResponse } from 'next/server';
import { createClient } from '@supabase/supabase-js';

const supabase = createClient(
  process.env.NEXT_PUBLIC_SUPABASE_URL!,
  process.env.SUPABASE_SERVICE_ROLE_KEY!
);

export async function GET(request: NextRequest) {
  try {
    const { searchParams } = new URL(request.url);
    const estabelecimento = searchParams.get('estabelecimento');

    if (!estabelecimento) {
      return NextResponse.json(
        { error: 'Parâmetro estabelecimento é obrigatório' },
        { status: 400 }
      );
    }

    const notificacoes = [];

    // 1. Buscar pedidos recentes (últimas 24 horas)
    const { data: pedidosRecentes } = await supabase
      .from('pedidos')
      .select('numero_do_pedido, total_do_pedido, data_criacao, status')
      .eq('codigo_do_estabelecimento', estabelecimento)
      .gte('data_criacao', new Date(Date.now() - 24 * 60 * 60 * 1000).toISOString())
      .order('data_criacao', { ascending: false })
      .limit(3);

    if (pedidosRecentes && pedidosRecentes.length > 0) {
      pedidosRecentes.forEach(pedido => {
        const tempoDecorrido = calcularTempoDecorrido(pedido.data_criacao);
        notificacoes.push({
          id: `pedido_${pedido.numero_do_pedido}`,
          message: `Novo pedido #${pedido.numero_do_pedido} - R$ ${pedido.total_do_pedido}`,
          time: tempoDecorrido,
          type: 'info'
        });
      });
    }

    // 2. Buscar produto mais vendido do dia
    const { data: produtoPopular } = await supabase
      .from('itens_pedido')
      .select(`
        codigo_produto,
        produtos!inner(nome_do_produto, categoria),
        pedidos!inner(data_criacao, codigo_do_estabelecimento)
      `)
      .eq('pedidos.codigo_do_estabelecimento', estabelecimento)
      .gte('pedidos.data_criacao', new Date().toISOString().split('T')[0])
      .limit(1);

    if (produtoPopular && produtoPopular.length > 0) {
      const produto = produtoPopular[0];
      notificacoes.push({
        id: 'produto_popular',
        message: `Item popular hoje: ${produto.produtos.nome_do_produto}`,
        time: '2h atrás',
        type: 'success'
      });
    }

    // 3. Verificar crescimento de categoria (comparar últimos 7 dias com 7 dias anteriores)
    const seteDiasAtras = new Date(Date.now() - 7 * 24 * 60 * 60 * 1000).toISOString();
    const quatorzeDiasAtras = new Date(Date.now() - 14 * 24 * 60 * 60 * 1000).toISOString();

    const { data: vendasRecentes } = await supabase
      .from('itens_pedido')
      .select(`
        quantidade,
        produtos!inner(categoria),
        pedidos!inner(data_criacao, codigo_do_estabelecimento)
      `)
      .eq('pedidos.codigo_do_estabelecimento', estabelecimento)
      .gte('pedidos.data_criacao', seteDiasAtras);

    const { data: vendasAnteriores } = await supabase
      .from('itens_pedido')
      .select(`
        quantidade,
        produtos!inner(categoria),
        pedidos!inner(data_criacao, codigo_do_estabelecimento)
      `)
      .eq('pedidos.codigo_do_estabelecimento', estabelecimento)
      .gte('pedidos.data_criacao', quatorzeDiasAtras)
      .lt('pedidos.data_criacao', seteDiasAtras);

    if (vendasRecentes && vendasAnteriores) {
      const categoriasRecentes = agruparPorCategoria(vendasRecentes);
      const categoriasAnteriores = agruparPorCategoria(vendasAnteriores);

      for (const categoria in categoriasRecentes) {
        const vendaRecente = categoriasRecentes[categoria];
        const vendaAnterior = categoriasAnteriores[categoria] || 0;
        
        if (vendaAnterior > 0) {
          const crescimento = ((vendaRecente - vendaAnterior) / vendaAnterior) * 100;
          
          if (crescimento > 10) {
            notificacoes.push({
              id: `crescimento_${categoria}`,
              message: `Categoria ${categoria} cresceu ${crescimento.toFixed(0)}%`,
              time: '5h atrás',
              type: 'success'
            });
            break; // Apenas uma notificação de crescimento
          }
        }
      }
    }

    // 4. Lembrete para atualizar preços (se não houver outras notificações suficientes)
    if (notificacoes.length < 3) {
      notificacoes.push({
        id: 'lembrete_precos',
        message: 'Lembrete: Revisar preços dos produtos',
        time: '1d atrás',
        type: 'warning'
      });
    }

    // Limitar a 3 notificações mais recentes
    const notificacoesLimitadas = notificacoes.slice(0, 3);

    return NextResponse.json(notificacoesLimitadas);

  } catch (error) {
    console.error('Erro ao buscar notificações:', error);
    return NextResponse.json(
      { error: 'Erro interno do servidor' },
      { status: 500 }
    );
  }
}

function calcularTempoDecorrido(dataString: string): string {
  const agora = new Date();
  const data = new Date(dataString);
  const diferencaMs = agora.getTime() - data.getTime();
  
  const minutos = Math.floor(diferencaMs / (1000 * 60));
  const horas = Math.floor(diferencaMs / (1000 * 60 * 60));
  const dias = Math.floor(diferencaMs / (1000 * 60 * 60 * 24));
  
  if (dias > 0) {
    return `${dias}d atrás`;
  } else if (horas > 0) {
    return `${horas}h atrás`;
  } else if (minutos > 0) {
    return `${minutos}min atrás`;
  } else {
    return 'Agora';
  }
}

function agruparPorCategoria(vendas: any[]): { [categoria: string]: number } {
  const resultado: { [categoria: string]: number } = {};
  
  vendas.forEach(venda => {
    const categoria = venda.produtos.categoria;
    if (!resultado[categoria]) {
      resultado[categoria] = 0;
    }
    resultado[categoria] += venda.quantidade;
  });
  
  return resultado;
}