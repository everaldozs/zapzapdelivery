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

    console.log('🔍 Buscando vendas por categoria para estabelecimento:', estabelecimento);

    if (!estabelecimento) {
      return NextResponse.json(
        { error: 'Parâmetro estabelecimento é obrigatório' },
        { status: 400 }
      );
    }

    // Buscar todos os pedidos com seus itens e produtos
    let query = supabase
      .from('pedidos')
      .select(`
        codigo,
        total_do_pedido,
        status,
        data_criacao,
        itens_pedido (
          quantidade,
          preco_unitario,
          produtos:codigo_produto (
            codigo,
            nome_do_produto,
            categoria
          )
        )
      `)
      .neq('status', 'cancelado_cliente')
      .neq('status', 'cancelado_estabelecimento');

    if (estabelecimento) {
      query = query.eq('codigo_do_estabelecimento', estabelecimento);
    }

    const { data: pedidos, error } = await query;

    if (error) {
      console.error('❌ Erro ao buscar pedidos:', error);
      return NextResponse.json(
        { success: false, message: 'Erro ao buscar dados de vendas', details: error.message },
        { status: 500 }
      );
    }

    if (!pedidos || pedidos.length === 0) {
      console.log('⚠️ Nenhum pedido encontrado');
      return NextResponse.json({
        success: true,
        data: []
      });
    }

    // Processar dados para agrupar por categoria
    const vendasPorCategoria: { [key: string]: { vendas: number, receita: number } } = {};

    pedidos.forEach(pedido => {
      if (pedido.itens_pedido && Array.isArray(pedido.itens_pedido)) {
        pedido.itens_pedido.forEach((item: any) => {
          if (item.produtos && item.produtos.categoria) {
            const categoria = item.produtos.categoria;
            const quantidade = item.quantidade || 0;
            const receita = (item.quantidade || 0) * (item.preco_unitario || 0);

            if (!vendasPorCategoria[categoria]) {
              vendasPorCategoria[categoria] = { vendas: 0, receita: 0 };
            }

            vendasPorCategoria[categoria].vendas += quantidade;
            vendasPorCategoria[categoria].receita += receita;
          }
        });
      }
    });

    // Converter para formato do gráfico
    const dadosGrafico = Object.entries(vendasPorCategoria).map(([categoria, dados]) => {
      // Definir cores por categoria
      let cor = '#6b7280'; // cor padrão (cinza)
      switch (categoria.toLowerCase()) {
        case 'hambúrgueres':
        case 'hamburguers':
          cor = '#ef4444'; // vermelho
          break;
        case 'pizzas':
          cor = '#f97316'; // laranja
          break;
        case 'bebidas':
          cor = '#eab308'; // amarelo
          break;
        case 'espetinhos':
          cor = '#22c55e'; // verde
          break;
        case 'acompanhamentos':
          cor = '#8b5cf6'; // roxo
          break;
        case 'sobremesas':
          cor = '#ec4899'; // rosa
          break;
      }

      return {
        name: categoria,
        vendas: dados.vendas,
        receita: dados.receita,
        fill: cor
      };
    });

    // Ordenar por quantidade de vendas (decrescente)
    dadosGrafico.sort((a, b) => b.vendas - a.vendas);

    console.log('✅ Dados de vendas por categoria processados:', dadosGrafico);

    return NextResponse.json({
      success: true,
      data: dadosGrafico,
      totalCategorias: dadosGrafico.length,
      totalVendas: dadosGrafico.reduce((sum, cat) => sum + cat.vendas, 0),
      receitaTotal: dadosGrafico.reduce((sum, cat) => sum + cat.receita, 0)
    });

  } catch (error) {
    console.error('💥 Erro geral na API de vendas por categoria:', error);
    return NextResponse.json(
      { success: false, message: 'Erro interno do servidor' },
      { status: 500 }
    );
  }
}