import { NextResponse } from 'next/server';
import { supabaseAdmin } from '@/lib/supabase';
import bcrypt from 'bcryptjs';

export async function POST(request: Request) {
  try {
    const { email, senha, nome, sobrenome } = await request.json();

    if (!email || !senha || !nome || !sobrenome) {
      return NextResponse.json(
        { error: 'Email, senha, nome e sobrenome são obrigatórios' },
        { status: 400 }
      );
    }

    // Hash da senha
    const senha_hash = await bcrypt.hash(senha, 10);

    // Buscar o tipo de usuário "administrador" na tabela tipos_usuarios
    const { data: tipoAdmin, error: tipoError } = await supabaseAdmin
      .from('tipos_usuarios')
      .select('codigo')
      .eq('tipo', 'administrador')
      .single();

    if (tipoError || !tipoAdmin) {
      console.error('Erro ao buscar tipo admin:', tipoError);
      return NextResponse.json(
        { error: 'Tipo de usuário admin não encontrado' },
        { status: 500 }
      );
    }

    // Verificar se o usuário já existe
    const { data: existingUser } = await supabaseAdmin
      .from('usuarios')
      .select('codigo')
      .eq('email', email)
      .single();

    if (existingUser) {
      // Atualizar usuário existente
      const { data: updatedUser, error: updateError } = await supabaseAdmin
        .from('usuarios')
        .update({
          senha_hash,
          nome,
          sobrenome,
          status: 'ativo',
          codigo_tipo_usuario: tipoAdmin.codigo,
          codigo_estabelecimento: null,
          data_ultima_alteracao: new Date().toISOString()
        })
        .eq('email', email)
        .select()
        .single();

      if (updateError) {
        console.error('Erro ao atualizar usuário:', updateError);
        return NextResponse.json(
          { error: 'Erro ao atualizar usuário administrador' },
          { status: 500 }
        );
      }

      return NextResponse.json({
        message: 'Usuário administrador atualizado com sucesso',
        usuario: updatedUser
      });
    } else {
      // Criar novo usuário
      const { data: newUser, error: createError } = await supabaseAdmin
        .from('usuarios')
        .insert({
          email,
          senha_hash,
          nome,
          sobrenome,
          status: 'ativo',
          codigo_tipo_usuario: tipoAdmin.codigo,
          codigo_estabelecimento: null,
          data_criacao: new Date().toISOString(),
          data_ultima_alteracao: new Date().toISOString()
        })
        .select()
        .single();

      if (createError) {
        console.error('Erro ao criar usuário:', createError);
        return NextResponse.json(
          { error: 'Erro ao criar usuário administrador' },
          { status: 500 }
        );
      }

      return NextResponse.json({
        message: 'Usuário administrador criado com sucesso',
        usuario: newUser
      });
    }

  } catch (error) {
    console.error('Erro interno:', error);
    return NextResponse.json(
      { error: 'Erro interno do servidor' },
      { status: 500 }
    );
  }
}