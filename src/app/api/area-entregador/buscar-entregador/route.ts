import { NextRequest, NextResponse } from 'next/server';
import { createClient } from '@supabase/supabase-js';
import { verificarAutenticacao } from '@/lib/auth-utils';

const supabase = createClient(
  process.env.NEXT_PUBLIC_SUPABASE_URL!,
  process.env.SUPABASE_SERVICE_ROLE_KEY!
);

export async function GET(request: NextRequest) {
  try {
    // Verificar autenticação
    const authResult = await verificarAutenticacao(request);
    if (!authResult.isAuthenticated) {
      return NextResponse.json(
        { success: false, error: authResult.error },
        { status: 401 }
      );
    }

    const { searchParams } = new URL(request.url);
    const email = searchParams.get('email');

    if (!email) {
      return NextResponse.json(
        { error: 'Email é obrigatório' },
        { status: 400 }
      );
    }

    // Buscar entregador pelo email
    const { data: entregador, error } = await supabase
      .from('entregadores')
      .select('codigo, nome, status')
      .eq('email', email)
      .eq('status', 'ativo')
      .single();

    if (error || !entregador) {
      return NextResponse.json(
        { error: 'Entregador não encontrado' },
        { status: 404 }
      );
    }

    return NextResponse.json({
      success: true,
      codigo: entregador.codigo,
      nome: entregador.nome
    });

  } catch (error) {
    console.error('Erro ao buscar entregador:', error);
    return NextResponse.json(
      { error: 'Erro interno do servidor' },
      { status: 500 }
    );
  }
}