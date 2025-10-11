import { NextRequest, NextResponse } from 'next/server';

export async function GET(request: NextRequest) {
  try {
    // Tipos de estabelecimentos fixos conforme solicitado
    const tiposEstabelecimentos = [
      { codigo: 1, nome: 'Hamburgueria', descricao: 'Estabelecimento especializado em hambúrgueres' },
      { codigo: 2, nome: 'Restaurante', descricao: 'Restaurante tradicional' },
      { codigo: 3, nome: 'Açaiteria', descricao: 'Estabelecimento especializado em açaí' },
      { codigo: 4, nome: 'Espetaria', descricao: 'Estabelecimento especializado em espetos' },
      { codigo: 5, nome: 'Lanchonetes', descricao: 'Lanchonete tradicional' },
      { codigo: 6, nome: 'Marmitaria', descricao: 'Estabelecimento especializado em marmitas' },
      { codigo: 7, nome: 'Confeitaria', descricao: 'Estabelecimento especializado em doces e confeitaria' },
      { codigo: 8, nome: 'Outros', descricao: 'Outros tipos de estabelecimentos' }
    ];

    return NextResponse.json({
      success: true,
      tipos: tiposEstabelecimentos
    });

  } catch (error) {
    console.error('Erro ao buscar tipos de estabelecimentos:', error);
    return NextResponse.json({
      success: false,
      message: 'Erro interno do servidor'
    }, { status: 500 });
  }
}