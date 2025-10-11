import { NextRequest } from 'next/server';
import { supabaseAdmin } from '@/lib/supabase';
import jwt from 'jsonwebtoken';

const jwtSecret = process.env.JWT_SECRET || 'zapdelivery-super-secret-key-2025';

// Função para verificar autenticação e obter dados do usuário
export async function verificarAutenticacao(request?: NextRequest) {
  try {
    let token: string | undefined;
    
    if (request) {
      // No servidor - tentar obter do header Authorization primeiro
      const authHeader = request.headers.get('authorization');
      if (authHeader && authHeader.startsWith('Bearer ')) {
        token = authHeader.substring(7);
      } else {
        // Se não encontrou no header, tentar nos cookies
        token = request.cookies.get('auth-token')?.value;
      }
    }
    
    console.log('=== DEBUG AUTENTICAÇÃO AUTH-UTILS ===');
    console.log('Token encontrado:', !!token);
    console.log('Token (primeiros 20 chars):', token ? token.substring(0, 20) + '...' : 'null');
    
    if (!token) {
      console.log('Erro: Token não encontrado nos cookies/headers');
      return { isAuthenticated: false, error: 'Token não encontrado' };
    }

    // Validar se o token tem formato JWT válido
    if (!token.includes('.') || token.split('.').length !== 3) {
      console.log('Erro: Token não tem formato JWT válido');
      return { isAuthenticated: false, error: 'Token inválido' };
    }

    const decoded = jwt.verify(token, jwtSecret) as any;
    console.log('Token decodificado:', { userId: decoded.userId, email: decoded.email, tipo_usuario: decoded.tipo_usuario });
    
    // Buscar dados do usuário no schema atual
    const { data: usuario, error } = await supabaseAdmin
      .from('usuarios')
      .select(`
        codigo,
        email,
        nome,
        sobrenome,
        codigo_estabelecimento,
        status,
        tipos_usuarios!inner(tipo),
        estabelecimentos(codigo, nome)
      `)
      .eq('codigo', decoded.userId)
      .single();

    console.log('Resultado da busca do usuário:', { usuario, error: error?.message });
    console.log('Status do usuário:', usuario?.status);
    console.log('Código do estabelecimento do usuário:', usuario?.codigo_estabelecimento);

    if (error || !usuario) {
      console.error('Erro ao verificar usuário na auth-utils:', error);
      return { isAuthenticated: false, error: 'Usuário não encontrado' };
    }

    // Verificar se o usuário está ativo
    if (usuario.status !== 'ativo') {
      console.log('Usuário não está ativo:', usuario.status);
      return { isAuthenticated: false, error: 'Usuário inativo' };
    }

    return {
        isAuthenticated: true,
        usuario: {
          codigo: usuario.codigo,
          email: usuario.email,
          nome: usuario.nome,
          sobrenome: usuario.sobrenome,
          tipo_usuario: usuario.tipos_usuarios?.tipo,
          codigo_estabelecimento: usuario.codigo_estabelecimento,
          estabelecimento: usuario.estabelecimentos
        }
    };
  } catch (error) {
    console.log('Erro na verificação de autenticação:', error);
    
    // Se for erro de token expirado, retornar mensagem específica
    if (error instanceof jwt.TokenExpiredError) {
      return { isAuthenticated: false, error: 'Token expirado' };
    }
    
    // Para outros erros de JWT
    if (error instanceof jwt.JsonWebTokenError) {
      return { isAuthenticated: false, error: 'Token inválido' };
    }
    
    // Para outros erros
    return { isAuthenticated: false, error: 'Erro na verificação de autenticação' };
  }
}