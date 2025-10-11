import { NextRequest, NextResponse } from 'next/server';
import { supabaseAdmin } from '@/lib/supabase';
import { verificarAutenticacao } from '@/lib/auth-utils';

// GET - Exportar produtos
export async function GET(request: NextRequest) {
  try {
    console.log('=== EXPORTANDO PRODUTOS ===');
    
    // Verificar autenticação
    const { isAuthenticated, usuario: usuarioLogado, error: authError } = await verificarAutenticacao(request);
    
    if (!isAuthenticated) {
      console.log('Erro de autenticação:', authError);
      return NextResponse.json({
        success: false,
        message: authError || 'Acesso negado'
      }, { status: 401 });
    }

    console.log('Usuário autenticado:', usuarioLogado);
    
    const { searchParams } = new URL(request.url);
    const formato = searchParams.get('formato') || 'csv'; // csv ou xml
    
    console.log('Formato de exportação:', formato);

    // Validar formato
    if (!['csv', 'xml'].includes(formato.toLowerCase())) {
      return NextResponse.json({
        success: false,
        message: 'Formato inválido. Use "csv" ou "xml"'
      }, { status: 400 });
    }

    // Construir query base
    let query = supabaseAdmin
      .from('produtos')
      .select(`
        codigo,
        nome_do_produto,
        descricao,
        preco,
        estoque,
        estoque_minimo,
        categoria,
        ativo,
        url_da_imagem,
        data_criacao,
        data_ultima_alteracao,
        estabelecimentos (
          codigo,
          nome
        )
      `);

    // Filtrar por estabelecimento se o usuário não for administrador
    if (usuarioLogado.tipo_usuario !== 'admin' && usuarioLogado.codigo_estabelecimento) {
      console.log('Filtrando por estabelecimento:', usuarioLogado.codigo_estabelecimento);
      query = query.eq('codigo_estabelecimento', usuarioLogado.codigo_estabelecimento);
    }

    // Ordenar por nome
    query = query.order('nome_do_produto', { ascending: true });

    const { data: produtos, error } = await query;

    if (error) {
      console.error('Erro ao buscar produtos para exportação:', error);
      return NextResponse.json({
        success: false,
        message: 'Erro ao buscar produtos'
      }, { status: 500 });
    }

    if (!produtos || produtos.length === 0) {
      return NextResponse.json({
        success: false,
        message: 'Nenhum produto encontrado para exportação'
      }, { status: 404 });
    }

    console.log(`Exportando ${produtos.length} produtos no formato ${formato}`);

    let conteudo: string;
    let contentType: string;
    let nomeArquivo: string;

    if (formato.toLowerCase() === 'csv') {
      // Gerar CSV
      const cabecalho = 'Código,Nome,Descrição,Preço,Estoque,Estoque Mínimo,Categoria,Ativo,URL da Imagem,Data Criação,Data Última Alteração,Estabelecimento\n';
      
      const linhas = produtos.map(produto => {
        const estabelecimento = produto.estabelecimentos?.nome || '';
        const descricao = (produto.descricao || '').replace(/"/g, '""'); // Escapar aspas duplas
        const nomeEscapado = (produto.nome_do_produto || '').replace(/"/g, '""');
        const categoriaEscapada = (produto.categoria || '').replace(/"/g, '""');
        
        return `"${produto.codigo}","${nomeEscapado}","${descricao}","${produto.preco}","${produto.estoque}","${produto.estoque_minimo}","${categoriaEscapada}","${produto.ativo ? 'Sim' : 'Não'}","${produto.url_da_imagem || ''}","${produto.data_criacao}","${produto.data_ultima_alteracao}","${estabelecimento}"`;
      }).join('\n');

      conteudo = cabecalho + linhas;
      contentType = 'text/csv; charset=utf-8';
      nomeArquivo = `produtos_${new Date().toISOString().split('T')[0]}.csv`;
      
    } else {
      // Gerar XML
      const xmlHeader = '<?xml version="1.0" encoding="UTF-8"?>\n<produtos>\n';
      const xmlFooter = '</produtos>';
      
      const xmlItems = produtos.map(produto => {
        const estabelecimento = produto.estabelecimentos?.nome || '';
        return `  <produto>
    <codigo>${produto.codigo}</codigo>
    <nome><![CDATA[${produto.nome_do_produto}]]></nome>
    <descricao><![CDATA[${produto.descricao || ''}]]></descricao>
    <preco>${produto.preco}</preco>
    <estoque>${produto.estoque}</estoque>
    <estoque_minimo>${produto.estoque_minimo}</estoque_minimo>
    <categoria><![CDATA[${produto.categoria || ''}]]></categoria>
    <ativo>${produto.ativo}</ativo>
    <url_da_imagem><![CDATA[${produto.url_da_imagem || ''}]]></url_da_imagem>
    <data_criacao>${produto.data_criacao}</data_criacao>
    <data_ultima_alteracao>${produto.data_ultima_alteracao}</data_ultima_alteracao>
    <estabelecimento><![CDATA[${estabelecimento}]]></estabelecimento>
  </produto>`;
      }).join('\n');

      conteudo = xmlHeader + xmlItems + '\n' + xmlFooter;
      contentType = 'application/xml; charset=utf-8';
      nomeArquivo = `produtos_${new Date().toISOString().split('T')[0]}.xml`;
    }

    // Retornar arquivo para download
    return new NextResponse(conteudo, {
      status: 200,
      headers: {
        'Content-Type': contentType,
        'Content-Disposition': `attachment; filename="${nomeArquivo}"`,
        'Cache-Control': 'no-cache'
      }
    });

  } catch (error) {
    console.error('Erro interno na API de exportação de produtos:', error);
    return NextResponse.json({
      success: false,
      message: 'Erro interno do servidor'
    }, { status: 500 });
  }
}