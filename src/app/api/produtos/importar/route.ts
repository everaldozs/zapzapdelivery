import { NextRequest, NextResponse } from 'next/server';
import { supabaseAdmin } from '@/lib/supabase';
import { verificarAutenticacao } from '@/lib/auth-utils';

interface ProdutoImportacao {
  nome_do_produto: string;
  descricao?: string;
  preco: number;
  estoque: number;
  estoque_minimo: number;
  categoria?: string;
  ativo: boolean;
  url_da_imagem?: string;
}

interface ResultadoImportacao {
  total: number;
  sucessos: number;
  falhas: number;
  detalhes: {
    linha?: number;
    produto: string;
    status: 'sucesso' | 'erro';
    mensagem: string;
  }[];
}

// Função para validar dados do produto
function validarProduto(produto: any, linha?: number): { valido: boolean; erro?: string } {
  if (!produto.nome_do_produto || produto.nome_do_produto.trim() === '') {
    return { valido: false, erro: 'Nome do produto é obrigatório' };
  }

  if (produto.nome_do_produto.length > 255) {
    return { valido: false, erro: 'Nome do produto não pode exceder 255 caracteres' };
  }

  if (!produto.preco || isNaN(parseFloat(produto.preco)) || parseFloat(produto.preco) <= 0) {
    return { valido: false, erro: 'Preço deve ser um número válido maior que zero' };
  }

  if (!produto.estoque || isNaN(parseInt(produto.estoque)) || parseInt(produto.estoque) < 0) {
    return { valido: false, erro: 'Estoque deve ser um número inteiro maior ou igual a zero' };
  }

  if (!produto.estoque_minimo || isNaN(parseInt(produto.estoque_minimo)) || parseInt(produto.estoque_minimo) < 0) {
    return { valido: false, erro: 'Estoque mínimo deve ser um número inteiro maior ou igual a zero' };
  }

  if (produto.ativo === undefined || produto.ativo === null) {
    return { valido: false, erro: 'Status ativo é obrigatório (true/false)' };
  }

  return { valido: true };
}

// Função para processar CSV
function processarCSV(conteudo: string): ProdutoImportacao[] {
  const linhas = conteudo.split('\n').filter(linha => linha.trim() !== '');
  
  if (linhas.length < 2) {
    throw new Error('Arquivo CSV deve conter pelo menos o cabeçalho e uma linha de dados');
  }

  const cabecalho = linhas[0].split(',').map(col => col.replace(/"/g, '').trim());
  const produtos: ProdutoImportacao[] = [];

  for (let i = 1; i < linhas.length; i++) {
    const valores = linhas[i].split(',').map(val => val.replace(/"/g, '').trim());
    
    if (valores.length !== cabecalho.length) {
      continue; // Pula linhas com número incorreto de colunas
    }

    const produto: any = {};
    cabecalho.forEach((col, index) => {
      produto[col] = valores[index];
    });

    // Converter tipos
    produto.preco = parseFloat(produto.preco);
    produto.estoque = parseInt(produto.estoque);
    produto.estoque_minimo = parseInt(produto.estoque_minimo);
    produto.ativo = produto.ativo === 'true';

    produtos.push(produto);
  }

  return produtos;
}

// Função para processar XML
function processarXML(conteudo: string): ProdutoImportacao[] {
  const produtos: ProdutoImportacao[] = [];
  
  // Parser XML simples (para produção, considere usar uma biblioteca como xml2js)
  const produtoMatches = conteudo.match(/<produto>(.*?)<\/produto>/gs);
  
  if (!produtoMatches) {
    throw new Error('Nenhum produto encontrado no arquivo XML');
  }

  produtoMatches.forEach(produtoXML => {
    const produto: any = {};
    
    // Extrair campos
    const campos = [
      'nome_do_produto', 'descricao', 'preco', 'estoque', 
      'estoque_minimo', 'categoria', 'ativo', 'url_da_imagem'
    ];

    campos.forEach(campo => {
      const regex = new RegExp(`<${campo}>(.*?)<\/${campo}>`, 's');
      const match = produtoXML.match(regex);
      if (match) {
        produto[campo] = match[1].trim();
      }
    });

    // Converter tipos
    if (produto.preco) produto.preco = parseFloat(produto.preco);
    if (produto.estoque) produto.estoque = parseInt(produto.estoque);
    if (produto.estoque_minimo) produto.estoque_minimo = parseInt(produto.estoque_minimo);
    if (produto.ativo) produto.ativo = produto.ativo === 'true';

    produtos.push(produto);
  });

  return produtos;
}

export async function POST(request: NextRequest) {
  try {
    console.log('Iniciando importação de produtos...');

    // Verificar autenticação
    const authResult = await verificarAutenticacao(request);
    if (!authResult.isAuthenticated || !authResult.usuario) {
      return NextResponse.json({
        success: false,
        message: 'Usuário não autenticado'
      }, { status: 401 });
    }

    const { codigo_estabelecimento: codigoEstabelecimento } = authResult.usuario;

    if (!codigoEstabelecimento) {
      return NextResponse.json({
        success: false,
        message: 'Estabelecimento não encontrado'
      }, { status: 400 });
    }

    // Processar FormData
    const formData = await request.formData();
    const arquivo = formData.get('arquivo') as File;
    const formato = formData.get('formato') as string;

    if (!arquivo) {
      return NextResponse.json({
        success: false,
        message: 'Arquivo não fornecido'
      }, { status: 400 });
    }

    if (!formato || !['csv', 'xml'].includes(formato)) {
      return NextResponse.json({
        success: false,
        message: 'Formato deve ser CSV ou XML'
      }, { status: 400 });
    }

    // Ler conteúdo do arquivo
    const conteudo = await arquivo.text();
    
    if (!conteudo.trim()) {
      return NextResponse.json({
        success: false,
        message: 'Arquivo está vazio'
      }, { status: 400 });
    }

    // Processar produtos baseado no formato
    let produtos: ProdutoImportacao[];
    
    try {
      if (formato === 'csv') {
        produtos = processarCSV(conteudo);
      } else {
        produtos = processarXML(conteudo);
      }
    } catch (error) {
      console.error('Erro ao processar arquivo:', error);
      return NextResponse.json({
        success: false,
        message: `Erro ao processar arquivo ${formato.toUpperCase()}: ${error instanceof Error ? error.message : 'Erro desconhecido'}`
      }, { status: 400 });
    }

    if (produtos.length === 0) {
      return NextResponse.json({
        success: false,
        message: 'Nenhum produto válido encontrado no arquivo'
      }, { status: 400 });
    }

    // Processar importação
    const resultado: ResultadoImportacao = {
      total: produtos.length,
      sucessos: 0,
      falhas: 0,
      detalhes: []
    };

    for (let i = 0; i < produtos.length; i++) {
      const produto = produtos[i];
      const linha = i + 2; // +2 porque começamos da linha 2 (após cabeçalho)

      // Validar produto
      const validacao = validarProduto(produto, linha);
      if (!validacao.valido) {
        resultado.falhas++;
        resultado.detalhes.push({
          linha,
          produto: produto.nome_do_produto || 'Nome não informado',
          status: 'erro',
          mensagem: validacao.erro || 'Erro de validação'
        });
        continue;
      }

      try {
        // Verificar se já existe produto com mesmo nome no estabelecimento
        const { data: produtoExistente } = await supabaseAdmin
          .from('produtos')
          .select('codigo')
          .eq('nome_do_produto', produto.nome_do_produto.trim())
          .eq('codigo_estabelecimento', codigoEstabelecimento)
          .single();

        if (produtoExistente) {
          resultado.falhas++;
          resultado.detalhes.push({
            linha,
            produto: produto.nome_do_produto,
            status: 'erro',
            mensagem: 'Produto já existe neste estabelecimento'
          });
          continue;
        }

        // Preparar dados para inserção
        const dadosProduto = {
          nome_do_produto: produto.nome_do_produto.trim(),
          descricao: produto.descricao?.trim() || null,
          preco: produto.preco,
          estoque: produto.estoque,
          estoque_minimo: produto.estoque_minimo,
          categoria: produto.categoria?.trim() || null,
          ativo: produto.ativo,
          url_da_imagem: produto.url_da_imagem?.trim() || null,
          codigo_estabelecimento: codigoEstabelecimento
        };

        // Inserir produto
        const { error: errorInsercao } = await supabaseAdmin
          .from('produtos')
          .insert([dadosProduto]);

        if (errorInsercao) {
          console.error(`Erro ao inserir produto ${produto.nome_do_produto}:`, errorInsercao);
          resultado.falhas++;
          resultado.detalhes.push({
            linha,
            produto: produto.nome_do_produto,
            status: 'erro',
            mensagem: 'Erro ao salvar no banco de dados'
          });
        } else {
          resultado.sucessos++;
          resultado.detalhes.push({
            linha,
            produto: produto.nome_do_produto,
            status: 'sucesso',
            mensagem: 'Produto importado com sucesso'
          });
        }

      } catch (error) {
        console.error(`Erro ao processar produto ${produto.nome_do_produto}:`, error);
        resultado.falhas++;
        resultado.detalhes.push({
          linha,
          produto: produto.nome_do_produto,
          status: 'erro',
          mensagem: 'Erro interno do servidor'
        });
      }
    }

    console.log('Importação concluída:', resultado);

    return NextResponse.json({
      success: true,
      message: `Importação concluída: ${resultado.sucessos} sucessos, ${resultado.falhas} falhas`,
      resultado
    });

  } catch (error) {
    console.error('Erro na importação:', error);
    return NextResponse.json({
      success: false,
      message: 'Erro interno do servidor'
    }, { status: 500 });
  }
}