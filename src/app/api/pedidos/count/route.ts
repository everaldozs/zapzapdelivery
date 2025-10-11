import { NextRequest, NextResponse } from 'next/server';
import { createClient } from '@supabase/supabase-js';
import { verificarAutenticacao } from '@/lib/auth-utils';

const supabase = createClient(
  process.env.NEXT_PUBLIC_SUPABASE_URL!,
  process.env.SUPABASE_SERVICE_ROLE_KEY!
);

// GET - Contar pedidos por estabelecimento
export async function GET(request: NextRequest) {
  try {
    const authResult = await verificarAutenticacao(request);
    if (!authResult.isAuthenticated) {
      return NextResponse.json({ message: 'Não autorizado' }, { status: 401 });
    }

    const { searchParams } = new URL(request.url);
    const estabelecimentoId = searchParams.get('estabelecimento') || 
                             authResult.usuario.codigo_estabelecimento || 
                             authResult.usuario.codigo_do_estabelecimento;

    if (!estabelecimentoId) {
      return NextResponse.json({ 
        message: 'ID do estabelecimento não fornecido' 
      }, { status: 400 });
    }

    // Contar pedidos do estabelecimento atual
    const { count: countAtual, error: errorAtual } = await supabase
      .from('pedidos')
      .select('codigo', { count: 'exact' })
      .eq('codigo_do_estabelecimento', estabelecimentoId);
      
    console.log('Contagem de pedidos para estabelecimento:', estabelecimentoId, 'Total:', countAtual);

    if (errorAtual) {
      console.error('Erro ao contar pedidos atuais:', errorAtual);
      return NextResponse.json({ 
        message: 'Erro ao contar pedidos' 
      }, { status: 500 });
    }

    // Contar pedidos do mês anterior para calcular variação
    const dataAtual = new Date();
    const inicioMesAtual = new Date(dataAtual.getFullYear(), dataAtual.getMonth(), 1);
    const inicioMesAnterior = new Date(dataAtual.getFullYear(), dataAtual.getMonth() - 1, 1);
    const fimMesAnterior = new Date(dataAtual.getFullYear(), dataAtual.getMonth(), 0);

    const { count: countMesAnterior, error: errorMesAnterior } = await supabase
      .from('pedidos')
      .select('codigo', { count: 'exact' })
      .eq('codigo_do_estabelecimento', estabelecimentoId)
      .gte('data_criacao', inicioMesAnterior.toISOString())
      .lte('data_criacao', fimMesAnterior.toISOString());

    if (errorMesAnterior) {
      console.error('Erro ao contar pedidos do mês anterior:', errorMesAnterior);
    }

    // Contar novos pedidos no mês atual
    const { count: countNovosMes, error: errorNovosMes } = await supabase
      .from('pedidos')
      .select('codigo', { count: 'exact' })
      .eq('codigo_do_estabelecimento', estabelecimentoId)
      .gte('data_criacao', inicioMesAtual.toISOString());

    if (errorNovosMes) {
      console.error('Erro ao contar novos pedidos do mês:', errorNovosMes);
    }

    // Calcular variação percentual
    const totalAtual = countAtual || 0;
    const totalMesAnterior = countMesAnterior || 0;
    const novosMes = countNovosMes || 0;
    
    let variacaoPercentual = 0;
    if (totalMesAnterior > 0) {
      variacaoPercentual = Math.round(((totalAtual - totalMesAnterior) / totalMesAnterior) * 100);
    } else if (totalAtual > 0) {
      variacaoPercentual = 100; // Se não havia pedidos antes e agora há, é 100% de crescimento
    }

    return NextResponse.json({
      total: totalAtual,
      variacao_percentual: variacaoPercentual,
      novos_no_mes: novosMes
    });

  } catch (error) {
    console.error('Erro ao contar pedidos:', error);
    return NextResponse.json({ 
      message: 'Erro ao contar pedidos' 
    }, { status: 500 });
  }
}