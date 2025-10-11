import { NextRequest, NextResponse } from 'next/server';
import { createClient } from '@supabase/supabase-js';
import jwt from 'jsonwebtoken';

const supabaseUrl = process.env.NEXT_PUBLIC_SUPABASE_URL!;
const supabaseServiceKey = process.env.SUPABASE_SERVICE_ROLE_KEY!;
const jwtSecret = process.env.JWT_SECRET || 'zapdelivery-super-secret-key-2025';

// Cliente com service role key para contornar RLS
const supabase = createClient(supabaseUrl, supabaseServiceKey, {
  auth: {
    autoRefreshToken: false,
    persistSession: false
  }
});

export async function GET(request: NextRequest) {
  try {
    console.log('=== DEBUG VERIFY API ===');
    
    // Tentar obter token do header Authorization primeiro
    let token = request.headers.get('authorization')?.replace('Bearer ', '');
    
    // Se não encontrou no header, tentar nos cookies
    if (!token) {
      token = request.cookies.get('auth-token')?.value;
    }
    
    console.log('Token encontrado no verify:', !!token);
    console.log('Token source:', token ? (request.headers.get('authorization') ? 'header' : 'cookie') : 'none');

    if (!token) {
      console.log('Erro: Token não encontrado no verify');
      return NextResponse.json(
        { error: 'Token não encontrado' },
        { status: 401 }
      );
    }

    // Verificar e decodificar o token
    const decoded = jwt.verify(token, jwtSecret) as any;
    console.log('Token decodificado no verify:', { userId: decoded.userId, email: decoded.email });

    // Buscar usuário no banco de dados com join na tabela tipos_usuarios e estabelecimentos
    const { data: usuario, error } = await supabase
      .from('usuarios')
      .select(`
        codigo, 
        email, 
        nome, 
        sobrenome, 
        status, 
        data_criacao, 
        data_ultima_alteracao,
        codigo_tipo_usuario,
        codigo_estabelecimento,
        tipos_usuarios!inner (tipo),
        estabelecimentos(codigo, nome, tipo_estabelecimento)
      `)
      .eq('codigo', decoded.userId)
      .single();

    console.log('Resultado da busca no verify:', { usuario, error });
    console.log('Status do usuário no verify:', usuario?.status);

    if (error || !usuario) {
      console.error('Erro ao verificar usuário:', error);
      return NextResponse.json(
        { error: 'Usuário não encontrado ou inativo' },
        { status: 401 }
      );
    }

    // Verificar se o usuário está ativo
    if (usuario.status !== 'ativo') {
      console.log('Usuário não está ativo no verify:', usuario.status);
      return NextResponse.json(
        { error: 'Usuário inativo' },
        { status: 401 }
      );
    }

    console.log('Usuário verificado com sucesso:', {
      codigo: usuario.codigo,
      email: usuario.email,
      tipo: usuario.tipos_usuarios?.tipo
    });

    return NextResponse.json({
          success: true,
          usuario: {
            id: usuario.codigo,
            email: usuario.email,
            nome: usuario.nome,
            sobrenome: usuario.sobrenome,
            status: usuario.status,
            data_criacao: usuario.data_criacao,
            data_ultima_alteracao: usuario.data_ultima_alteracao,
            tipo_usuario: usuario.tipos_usuarios?.tipo,
            codigo_estabelecimento: usuario.codigo_estabelecimento,
            estabelecimento: usuario.estabelecimentos ? {
              codigo: usuario.estabelecimentos.codigo,
              nome: usuario.estabelecimentos.nome,
              tipo_estabelecimento: usuario.estabelecimentos.tipo_estabelecimento
            } : null
          }
        });

  } catch (error) {
    console.error('Erro na verificação do token:', error);
    return NextResponse.json(
      { error: 'Token inválido' },
      { status: 401 }
    );
  }
}