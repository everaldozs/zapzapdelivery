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

    // Data atual
    const hoje = new Date();
    const inicioHoje = new Date(hoje.getFullYear(), hoje.getMonth(), hoje.getDate());
    const fimHoje = new Date(hoje.getFullYear(), hoje.getMonth(), hoje.getDate(), 23, 59, 59);

    // Data de ontem
    const ontem = new Date(hoje);
    ontem.setDate(ontem.getDate() - 1);
    const inicioOntem = new Date(ontem.getFullYear(), ontem.getMonth(), ontem.getDate());
    const fimOntem = new Date(ontem.getFullYear(), ontem.getMonth(), ontem.getDate(), 23, 59, 59);

    // Mês atual
    const inicioMesAtual = new Date(hoje.getFullYear(), hoje.getMonth(), 1);
    const fimMesAtual = new Date(hoje.getFullYear(), hoje.getMonth() + 1, 0, 23, 59, 59);

    // Mês anterior
    const mesAnterior = new Date(hoje.getFullYear(), hoje.getMonth() - 1, 1);
    const inicioMesAnterior = new Date(mesAnterior.getFullYear(), mesAnterior.getMonth(), 1);
    const fimMesAnterior = new Date(mesAnterior.getFullYear(), mesAnterior.getMonth() + 1, 0, 23, 59, 59);

    // Buscar pedidos de hoje
    const { data: pedidosHoje, error: errorHoje } = await supabase
      .from('pedidos')
      .select('total_do_pedido')
      .eq('codigo_do_estabelecimento', estabelecimento)
      .gte('data_criacao', inicioHoje.toISOString())
      .lte('data_criacao', fimHoje.toISOString());

    if (errorHoje) {
      console.error('Erro ao buscar pedidos de hoje:', errorHoje);
      return NextResponse.json({ error: 'Erro interno do servidor' }, { status: 500 });
    }

    // Buscar pedidos de ontem
    const { data: pedidosOntem, error: errorOntem } = await supabase
      .from('pedidos')
      .select('total_do_pedido')
      .eq('codigo_do_estabelecimento', estabelecimento)
      .gte('data_criacao', inicioOntem.toISOString())
      .lte('data_criacao', fimOntem.toISOString());

    if (errorOntem) {
      console.error('Erro ao buscar pedidos de ontem:', errorOntem);
      return NextResponse.json({ error: 'Erro interno do servidor' }, { status: 500 });
    }

    // Buscar pedidos do mês atual
    const { data: pedidosMesAtual, error: errorMesAtual } = await supabase
      .from('pedidos')
      .select('total_do_pedido')
      .eq('codigo_do_estabelecimento', estabelecimento)
      .gte('data_criacao', inicioMesAtual.toISOString())
      .lte('data_criacao', fimMesAtual.toISOString());

    if (errorMesAtual) {
      console.error('Erro ao buscar pedidos do mês atual:', errorMesAtual);
      return NextResponse.json({ error: 'Erro interno do servidor' }, { status: 500 });
    }

    // Buscar pedidos do mês anterior
    const { data: pedidosMesAnterior, error: errorMesAnterior } = await supabase
      .from('pedidos')
      .select('total_do_pedido')
      .eq('codigo_do_estabelecimento', estabelecimento)
      .gte('data_criacao', inicioMesAnterior.toISOString())
      .lte('data_criacao', fimMesAnterior.toISOString());

    if (errorMesAnterior) {
      console.error('Erro ao buscar pedidos do mês anterior:', errorMesAnterior);
      return NextResponse.json({ error: 'Erro interno do servidor' }, { status: 500 });
    }

    // Calcular receitas
    const receitaHoje = pedidosHoje?.reduce((sum, pedido) => sum + (parseFloat(pedido.total_do_pedido) || 0), 0) || 0;
    const receitaOntem = pedidosOntem?.reduce((sum, pedido) => sum + (parseFloat(pedido.total_do_pedido) || 0), 0) || 0;
    const receitaMesAtual = pedidosMesAtual?.reduce((sum, pedido) => sum + (parseFloat(pedido.total_do_pedido) || 0), 0) || 0;
    const receitaMesAnterior = pedidosMesAnterior?.reduce((sum, pedido) => sum + (parseFloat(pedido.total_do_pedido) || 0), 0) || 0;

    // Calcular variações percentuais
    const variacaoHoje = receitaOntem > 0 ? ((receitaHoje - receitaOntem) / receitaOntem) * 100 : 0;
    const variacaoMes = receitaMesAnterior > 0 ? ((receitaMesAtual - receitaMesAnterior) / receitaMesAnterior) * 100 : 0;

    // Formatar as variações
    const formatarVariacao = (variacao: number) => {
      const sinal = variacao >= 0 ? '+' : '';
      return `${sinal}${variacao.toFixed(1)}%`;
    };

    const response = {
      receitaHoje,
      receitaOntem,
      receitaMesAtual,
      receitaMesAnterior,
      variacaoHoje: formatarVariacao(variacaoHoje),
      variacaoMes: formatarVariacao(variacaoMes),
      variacaoHojeNumero: variacaoHoje,
      variacaoMesNumero: variacaoMes
    };

    return NextResponse.json(response);

  } catch (error) {
    console.error('Erro na API de variação de receita:', error);
    return NextResponse.json(
      { error: 'Erro interno do servidor' },
      { status: 500 }
    );
  }
}