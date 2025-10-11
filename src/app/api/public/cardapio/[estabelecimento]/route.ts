import { NextRequest, NextResponse } from 'next/server';
import { supabaseAdmin } from '@/lib/supabase';

// Helper para normalizar/slugificar nomes (remove acentos, caracteres especiais e remove espaços e hifens)
function toSlug(str: string) {
  return (str || '')
    .normalize('NFD')
    .replace(/[\u0300-\u036f]/g, '') // remove diacríticos
    .toLowerCase()
    .replace(/burguer/g, 'burger') // unificar grafias 'burguer' e 'burger'
    .replace(/[^a-z0-9\s]/g, '') // remove especiais e hifens
    .trim()
    .replace(/\s+/g, ''); // remove espaços
}

// API pública de cardápio por estabelecimento
// GET /api/public/cardapio/[estabelecimento]
export async function GET(req: NextRequest, { params }: { params: any }) {
  try {
    const resolvedParams = await params;
    const rawParam = decodeURIComponent(resolvedParams?.estabelecimento || '').trim();
    if (!rawParam) {
      return NextResponse.json({ success: false, message: 'Estabelecimento não informado' }, { status: 400 });
    }

    const paramSlug = toSlug(rawParam);

    // Buscar todos estabelecimentos e tentar casar pelo slug do nome ou pelo nome exato (case-insensitive)
    const { data: estabelecimentosAll, error: estAllError } = await supabaseAdmin
      .from('estabelecimentos')
      .select('*');
  
    if (estAllError) {
      console.error('[public/cardapio] erro ao buscar estabelecimentos:', estAllError);
      return NextResponse.json({ success: false, message: 'Erro ao buscar estabelecimento' }, { status: 500 });
    }
  
    const estabelecimento = (estabelecimentosAll || []).find((e: any) => {
      const nomeSlug = toSlug(e.nome || '');
      const matchExact = nomeSlug === paramSlug || (e.nome || '').toLowerCase() === rawParam.toLowerCase();
      const matchContains = paramSlug.includes(nomeSlug) || nomeSlug.includes(paramSlug);
      return matchExact || matchContains;
    });
  
    if (!estabelecimento) {
      return NextResponse.json({ success: false, message: 'Estabelecimento não encontrado' }, { status: 404 });
    }
  
    // Buscar produtos do estabelecimento
    console.log('[public/cardapio] usando filtro por coluna codigo_estabelecimento, estabelecimento:', estabelecimento.codigo);
    const { data: produtosData, error: prodError } = await supabaseAdmin
      .from('produtos')
      .select('codigo, nome_do_produto, descricao, preco, categoria, url_da_imagem, ativo, data_criacao')
      .eq('codigo_estabelecimento', estabelecimento.codigo)
      .order('nome_do_produto', { ascending: true });
  
    if (prodError) {
      console.error('[public/cardapio] erro ao buscar produtos:', prodError);
      return NextResponse.json({ success: false, message: 'Erro ao buscar produtos' }, { status: 500 });
    }
  
    const produtos = (produtosData || [])
      .filter((p: any) => p.ativo !== false)
      .map((p: any) => ({
        codigo: p.codigo,
        nome: p.nome_do_produto || p.nome,
        descricao: p.descricao || '',
        preco: Number(p.preco || 0),
        categoria: p.categoria || 'Sem categoria',
        imagem_url: p.url_da_imagem || '',
        created_at: p.data_criacao || new Date().toISOString()
      }));
  
    const categorias = Array.from(new Set(produtos.map(p => p.categoria).filter(Boolean)));
    const combos = produtos.filter(p => (p.categoria || '').toLowerCase().includes('combo'));
  
    return NextResponse.json({
      success: true,
      estabelecimento: {
        codigo: estabelecimento.codigo,
        nome: estabelecimento.nome,
        email: estabelecimento.email,
        whatsapp: estabelecimento.telefone || null,
        url_logo: '',
        descricao: ''
      },
      produtos,
      combos,
      categorias
    });
  } catch (error: any) {
    console.error('[public/cardapio] erro inesperado:', error);
    return NextResponse.json({ success: false, message: 'Erro interno do servidor' }, { status: 500 });
  }
}