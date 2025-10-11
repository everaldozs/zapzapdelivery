import { NextRequest, NextResponse } from 'next/server';
import { createClient } from '@supabase/supabase-js';
import { verificarAutenticacao } from '@/lib/auth-utils';

const supabase = createClient(
  process.env.NEXT_PUBLIC_SUPABASE_URL!,
  process.env.SUPABASE_SERVICE_ROLE_KEY!
);

// GET - Contar clientes por estabelecimento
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

    // Contar clientes do estabelecimento atual
    const { count: countAtual, error: errorAtual } = await supabase
      .from('clientes')
      .select(`codigo, clientes_enderecos!inner(principal)`, { count: 'exact' })
      .eq('codigo_estabelecimento', estabelecimentoId)
      .eq('clientes_enderecos.principal', true);
      
    console.log('Contagem de clientes para estabelecimento:', estabelecimentoId, 'Total:', countAtual);

    if (errorAtual) {
      console.error('Erro ao contar clientes atuais:', errorAtual);
      return NextResponse.json({ 
        message: 'Erro ao contar clientes' 
      }, { status: 500 });
    }

    // Contar clientes do mês anterior para calcular variação
    const dataAtual = new Date();
    const primeiroDiaMesAtual = new Date(dataAtual.getFullYear(), dataAtual.getMonth(), 1);
    
    const { count: countMesAnterior, error: errorMesAnterior } = await supabase
      .from('clientes')
      .select(`codigo, clientes_enderecos!inner(principal)`, { count: 'exact' })
      .eq('codigo_estabelecimento', estabelecimentoId)
      .eq('clientes_enderecos.principal', true)
      .lt('data_criacao', primeiroDiaMesAtual.toISOString());

    if (errorMesAnterior) {
      console.error('Erro ao contar clientes do mês anterior:', errorMesAnterior);
      return NextResponse.json({ 
        message: 'Erro ao calcular variação mensal' 
      }, { status: 500 });
    }

    // Calcular variação percentual
    const clientesNovosNoMes = (countAtual || 0) - (countMesAnterior || 0);
    let variacaoPercentual = 0;
    
    if (countMesAnterior && countMesAnterior > 0) {
      variacaoPercentual = (clientesNovosNoMes / countMesAnterior) * 100;
    } else if (clientesNovosNoMes > 0) {
      // Se não havia clientes antes, a variação é 100%
      variacaoPercentual = 100;
    }

    return NextResponse.json({
      total: countAtual || 0,
      variacao_percentual: Math.round(variacaoPercentual),
      novos_no_mes: clientesNovosNoMes
    });

  } catch (error) {
    console.error('Erro ao processar contagem de clientes:', error);
    return NextResponse.json({ 
      message: 'Erro interno do servidor' 
    }, { status: 500 });
  }
}