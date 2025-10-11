import { NextRequest, NextResponse } from 'next/server';
import { createClient } from '@supabase/supabase-js';
import bcrypt from 'bcryptjs';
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

export async function POST(request: NextRequest) {
  try {
    let email: string | undefined;
    let senha: string | undefined;
    let lembrarDeMim: boolean | undefined;

    const contentType = request.headers.get('content-type') || '';
    console.log('Content-Type recebido:', contentType);

    let parsed: any = {};
    try {
      if (contentType.includes('application/json')) {
        // Ler JSON diretamente
        parsed = await request.json();
      } else if (contentType.includes('application/x-www-form-urlencoded')) {
        const rawBody = await request.text();
        console.log('Corpo bruto (form-urlencoded) primeiros 200 chars:', rawBody.slice(0, 200));
        parsed = Object.fromEntries(new URLSearchParams(rawBody));
        if (typeof parsed.lembrarDeMim === 'string') {
          parsed.lembrarDeMim = parsed.lembrarDeMim.toLowerCase() === 'true';
        }
      } else {
        const rawBody = await request.text();
        console.log('Corpo bruto (desconhecido) primeiros 200 chars:', rawBody.slice(0, 200));
        try {
          parsed = rawBody ? JSON.parse(rawBody) : {};
        } catch {
          if (rawBody && rawBody.includes('=')) {
            parsed = Object.fromEntries(new URLSearchParams(rawBody));
          }
        }
      }

      email = parsed.email;
      senha = parsed.senha;
      lembrarDeMim = parsed.lembrarDeMim;
    } catch (parseError) {
      console.error('Falha ao parsear corpo do login:', parseError);
      return NextResponse.json(
        { success: false, message: 'JSON inválido' },
        { status: 400 }
      );
    }

    console.log('=== DEBUG LOGIN ===');
    console.log('Email recebido:', email);
    console.log('Senha recebida:', senha ? '***' : 'VAZIA');

    if (!email || !senha) {
      console.log('Erro: Email ou senha não fornecidos');
      return NextResponse.json(
        { 
          success: false,
          message: 'Email e senha são obrigatórios' 
        },
        { status: 400 }
      );
    }

    const emailNormalizado = String(email).toLowerCase().trim();

    // Buscar usuário no banco de dados primeiro (sem .single() para evitar erro de múltiplos resultados)
    console.log('Fazendo busca no Supabase para email:', emailNormalizado);
    
    const { data: usuarios, error: userError } = await supabase
      .from('usuarios')
      .select(`
        codigo,
        email,
        senha_hash,
        nome,
        sobrenome,
        status,
        data_criacao,
        data_ultima_alteracao,
        codigo_estabelecimento,
        tipos_usuarios ( tipo ),
        estabelecimentos ( codigo, nome )
      `)
      .eq('email', emailNormalizado)
      .order('data_criacao', { ascending: false });

    console.log('Resultado da busca do usuário base:', {
      usuarios: usuarios ? usuarios.length : 0,
      error: userError?.message || 'NENHUM',
      supabaseUrl: process.env.NEXT_PUBLIC_SUPABASE_URL,
      hasServiceKey: !!process.env.SUPABASE_SERVICE_ROLE_KEY
    });

    // Se não encontrou usuários, vamos tentar uma busca mais ampla para debug
    if (!usuarios || usuarios.length === 0) {
      console.log('Tentando busca ampla para debug...');
      const { data: todosUsuarios, error: debugError } = await supabase
        .from('usuarios')
        .select('email, status')
        .limit(5);
      
      console.log('Primeiros 5 usuários no banco:', {
        usuarios: todosUsuarios,
        error: debugError?.message || 'NENHUM'
      });

      // Mensagem mais assertiva para facilitar diagnóstico
      return NextResponse.json(
        { 
          success: false,
          message: 'Usuário não encontrado para o email informado' 
        },
        { status: 401 }
      );
    }

    // Pegar o primeiro usuário ativo com senha definida, senão tentar qualquer um com senha, senão o primeiro
    const usuarioBase = usuarios.find(u => u.status === 'ativo' && !!u.senha_hash)
      || usuarios.find(u => !!u.senha_hash)
      || usuarios[0];
    
    if (!usuarioBase) {
      console.log('Erro: Nenhum usuário válido encontrado (sem senha definida)');
      return NextResponse.json(
        { 
          success: false,
          message: 'Usuário sem senha definida. Solicite redefinição de senha.' 
        },
        { status: 401 }
      );
    }

    const usuario = {
      ...usuarioBase
    };

    // Verificar senha
    let senhaValida = false;
    
    console.log('Verificando senha...');
    
    if (usuario.senha_hash && usuario.senha_hash.startsWith('$2')) {
      // Senha hasheada com bcrypt
      senhaValida = await bcrypt.compare(senha, usuario.senha_hash);
      console.log('Senha hasheada verificada:', senhaValida ? 'VÁLIDA' : 'INVÁLIDA');
    } else if (usuario.senha_hash) {
      // Senha em texto plano (temporário para migração)
      senhaValida = senha === usuario.senha_hash;
      console.log('Senha texto plano verificada:', senhaValida ? 'VÁLIDA' : 'INVÁLIDA');
    } else {
      console.log('Erro: Usuário não possui senha definida');
    }

    if (!senhaValida) {
      console.log('Erro: Senha inválida');
      return NextResponse.json(
        { 
          success: false,
          message: 'Senha inválida' 
        },
        { status: 401 }
      );
    }

    // Gerar token JWT
    const token = jwt.sign(
      { 
        userId: usuario.codigo,
        email: usuario.email,
        tipo_usuario: usuario.tipos_usuarios?.tipo
      },
      jwtSecret,
      { expiresIn: lembrarDeMim ? '30d' : '24h' }
    );

    console.log('Token JWT gerado com sucesso');

    // Atualizar data do último login
    const { error: updateError } = await supabase
      .from('usuarios')
      .update({ data_ultima_alteracao: new Date().toISOString() })
      .eq('codigo', usuario.codigo);

    if (updateError) {
      console.log('Aviso: Erro ao atualizar último login:', updateError.message);
    } else {
      console.log('Data do último login atualizada');
    }

    // Criar resposta de sucesso
    const response = NextResponse.json({
      success: true,
      message: 'Login realizado com sucesso',
      token: token, // Incluir o token na resposta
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
          nome: usuario.estabelecimentos.nome
        } : null
      }
    });

    // Definir cookie de autenticação
    response.cookies.set('auth-token', token, {
      httpOnly: true,
      secure: process.env.NODE_ENV === 'production',
      sameSite: 'lax',
      maxAge: lembrarDeMim ? 30 * 24 * 60 * 60 : 24 * 60 * 60, // 30 dias ou 24 horas
      path: '/'
    });

    return response;

  } catch (error) {
    console.error('=== ERRO INTERNO NO LOGIN ===');
    console.error('Erro completo:', error);
    console.error('Stack trace:', error instanceof Error ? error.stack : 'N/A');
    
    return NextResponse.json(
      { 
        success: false,
        message: 'Erro interno do servidor',
        details: error instanceof Error ? error.message : String(error)
      },
      { status: 500 }
    );
  }
}

export async function GET() {
  return NextResponse.json({ message: 'Endpoint de login - use POST' });
}