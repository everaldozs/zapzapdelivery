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

// GET - Listar tipos de usuários
export async function GET(request: NextRequest) {
  try {
    console.log('=== DEBUG API TIPOS USUARIOS ===');
    const { searchParams } = new URL(request.url);
    const filtro = searchParams.get('filtro') || '';
    
    let query = supabase
      .from('tipos_usuarios')
      .select('*')
      .order('tipo', { ascending: true });

    // Aplicar filtro se fornecido
    if (filtro) {
      query = query.or(`tipo.ilike.%${filtro}%,descricao.ilike.%${filtro}%`);
    }

    const { data: tiposUsuarios, error } = await query;

    console.log('Resultado da consulta:', { tiposUsuarios, error });

    if (error) {
      console.error('Erro ao buscar tipos de usuários:', error);
      return NextResponse.json(
        { error: 'Erro ao buscar tipos de usuários' },
        { status: 500 }
      );
    }

    // Se não houver dados, retornar array vazio
    if (!tiposUsuarios || tiposUsuarios.length === 0) {
      console.log('Nenhum tipo de usuário encontrado no banco');
      return NextResponse.json({ 
        success: true,
        tipos: []
      });
    }

    console.log(`Encontrados ${tiposUsuarios.length} tipos de usuários`);
    return NextResponse.json({ 
      success: true,
      tipos: tiposUsuarios 
    });
  } catch (error) {
    console.error('Erro interno:', error);
    return NextResponse.json(
      { error: 'Erro interno do servidor' },
      { status: 500 }
    );
  }
}

// POST - Criar novo tipo de usuário
export async function POST(request: NextRequest) {
  try {
    // Verificar se é administrador
    const { isAdmin, error: authError } = await verificarAdmin(request);
    
    if (!isAdmin) {
      return NextResponse.json(
        { error: authError || 'Acesso negado. Apenas administradores podem cadastrar tipos de usuários.' },
        { status: 403 }
      );
    }

    const { tipo, descricao } = await request.json();

    if (!tipo) {
      return NextResponse.json(
        { error: 'Tipo é obrigatório' },
        { status: 400 }
      );
    }

    // Verificar se o tipo já existe
    const { data: tipoExistente } = await supabase
      .from('tipos_usuarios')
      .select('codigo')
      .eq('tipo', tipo)
      .single();

    if (tipoExistente) {
      return NextResponse.json(
        { error: 'Tipo de usuário já existe' },
        { status: 409 }
      );
    }

    // Inserir novo tipo de usuário
    const { data: novoTipo, error } = await supabase
      .from('tipos_usuarios')
      .insert([{ tipo, descricao }])
      .select()
      .single();

    if (error) {
      console.error('Erro ao criar tipo de usuário:', error);
      return NextResponse.json(
        { error: 'Erro ao criar tipo de usuário' },
        { status: 500 }
      );
    }

    return NextResponse.json({ 
      message: 'Tipo de usuário criado com sucesso',
      tipoUsuario: novoTipo 
    }, { status: 201 });

  } catch (error) {
    console.error('Erro interno:', error);
    return NextResponse.json(
      { error: 'Erro interno do servidor' },
      { status: 500 }
    );
  }
}