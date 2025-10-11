import { NextRequest, NextResponse } from 'next/server';
import { createClient } from '@supabase/supabase-js';
import jwt from 'jsonwebtoken';

const supabaseUrl = process.env.NEXT_PUBLIC_SUPABASE_URL!;
const supabaseServiceKey = process.env.SUPABASE_SERVICE_ROLE_KEY!;
const jwtSecret = process.env.JWT_SECRET!;

// Cliente com service role key para contornar RLS
const supabase = createClient(supabaseUrl, supabaseServiceKey, {
  auth: {
    autoRefreshToken: false,
    persistSession: false
  }
});

// Função para verificar se o usuário é administrador
async function verificarAdmin(request: NextRequest) {
  try {
    const token = request.cookies.get('auth-token')?.value;
    
    if (!token) {
      return { isAdmin: false, error: 'Token não encontrado' };
    }

    const decoded = jwt.verify(token, jwtSecret) as any;
    
    // Buscar dados do usuário com join na tabela tipos_usuarios
    const { data: usuario, error } = await supabase
      .from('usuarios')
      .select(`
        id,
        codigo_tipo_usuario,
        tipos_usuarios!inner(tipo)
      `)
      .eq('id', decoded.userId)
      .single();

    if (error || !usuario) {
      return { isAdmin: false, error: 'Usuário não encontrado' };
    }

    // Verificar se é administrador
    const tipoUsuario = usuario.tipos_usuarios?.tipo;
    const isAdmin = tipoUsuario === 'admin' || tipoUsuario === 'administrador';
    
    return { isAdmin, userId: decoded.userId };
  } catch (error) {
    return { isAdmin: false, error: 'Token inválido' };
  }
}

// GET - Buscar tipo de usuário específico
export async function GET(
  request: NextRequest,
  { params }: { params: { codigo: string } }
) {
  try {
    const { codigo } = params;

    const { data: tipoUsuario, error } = await supabase
      .from('tipos_usuarios')
      .select('*')
      .eq('codigo', codigo)
      .single();

    if (error || !tipoUsuario) {
      return NextResponse.json(
        { error: 'Tipo de usuário não encontrado' },
        { status: 404 }
      );
    }

    return NextResponse.json({ tipoUsuario });
  } catch (error) {
    console.error('Erro interno:', error);
    return NextResponse.json(
      { error: 'Erro interno do servidor' },
      { status: 500 }
    );
  }
}

// PUT - Atualizar tipo de usuário
export async function PUT(
  request: NextRequest,
  { params }: { params: { codigo: string } }
) {
  try {
    // Verificar se é administrador
    const { isAdmin, error: authError } = await verificarAdmin(request);
    
    if (!isAdmin) {
      return NextResponse.json(
        { error: authError || 'Acesso negado. Apenas administradores podem editar tipos de usuários.' },
        { status: 403 }
      );
    }

    const { codigo } = params;
    const { tipo, descricao } = await request.json();

    if (!tipo) {
      return NextResponse.json(
        { error: 'Tipo é obrigatório' },
        { status: 400 }
      );
    }

    // Verificar se o tipo já existe (exceto o atual)
    const { data: tipoExistente } = await supabase
      .from('tipos_usuarios')
      .select('codigo')
      .eq('tipo', tipo)
      .neq('codigo', codigo)
      .single();

    if (tipoExistente) {
      return NextResponse.json(
        { error: 'Tipo de usuário já existe' },
        { status: 409 }
      );
    }

    // Atualizar tipo de usuário
    const { data: tipoAtualizado, error } = await supabase
      .from('tipos_usuarios')
      .update({ tipo, descricao })
      .eq('codigo', codigo)
      .select()
      .single();

    if (error) {
      console.error('Erro ao atualizar tipo de usuário:', error);
      return NextResponse.json(
        { error: 'Erro ao atualizar tipo de usuário' },
        { status: 500 }
      );
    }

    if (!tipoAtualizado) {
      return NextResponse.json(
        { error: 'Tipo de usuário não encontrado' },
        { status: 404 }
      );
    }

    return NextResponse.json({ 
      message: 'Tipo de usuário atualizado com sucesso',
      tipoUsuario: tipoAtualizado 
    });

  } catch (error) {
    console.error('Erro interno:', error);
    return NextResponse.json(
      { error: 'Erro interno do servidor' },
      { status: 500 }
    );
  }
}

// DELETE - Excluir tipo de usuário
export async function DELETE(
  request: NextRequest,
  { params }: { params: { codigo: string } }
) {
  try {
    // Verificar se é administrador
    const { isAdmin, error: authError } = await verificarAdmin(request);
    
    if (!isAdmin) {
      return NextResponse.json(
        { error: authError || 'Acesso negado. Apenas administradores podem excluir tipos de usuários.' },
        { status: 403 }
      );
    }

    const { codigo } = params;

    // Verificar se existem usuários usando este tipo
    const { data: usuariosComTipo, error: errorCheck } = await supabase
      .from('usuarios')
      .select('id')
      .eq('tipo_usuario', codigo)
      .limit(1);

    if (errorCheck) {
      console.error('Erro ao verificar usuários:', errorCheck);
    }

    if (usuariosComTipo && usuariosComTipo.length > 0) {
      return NextResponse.json(
        { error: 'Não é possível excluir este tipo de usuário pois existem usuários associados a ele.' },
        { status: 409 }
      );
    }

    // Excluir tipo de usuário
    const { error } = await supabase
      .from('tipos_usuarios')
      .delete()
      .eq('codigo', codigo);

    if (error) {
      console.error('Erro ao excluir tipo de usuário:', error);
      return NextResponse.json(
        { error: 'Erro ao excluir tipo de usuário' },
        { status: 500 }
      );
    }

    return NextResponse.json({ 
      message: 'Tipo de usuário excluído com sucesso' 
    });

  } catch (error) {
    console.error('Erro interno:', error);
    return NextResponse.json(
      { error: 'Erro interno do servidor' },
      { status: 500 }
    );
  }
}