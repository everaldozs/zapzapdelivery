import { NextRequest, NextResponse } from 'next/server';
import { supabaseAdmin } from '@/lib/supabase';

export async function POST(request: NextRequest) {
  try {
    const { email, tipo_usuario } = await request.json();

    if (!email || !tipo_usuario) {
      return NextResponse.json(
        { error: 'Email e tipo_usuario são obrigatórios' },
        { status: 400 }
      );
    }

    // Verificar se o usuário existe
    const { data: usuario, error: userError } = await supabaseAdmin
      .from('usuarios')
      .select('codigo, email, nome')
      .eq('email', email)
      .single();

    if (userError || !usuario) {
      return NextResponse.json(
        { error: 'Usuário não encontrado' },
        { status: 404 }
      );
    }

    // Tentar atualizar o tipo do usuário (se a coluna não existir, vai dar erro e vamos tratar)
    const { data: usuarioAtualizado, error: updateError } = await supabaseAdmin
      .from('usuarios')
      .update({ codigo_tipo_usuario: tipo_usuario })
      .eq('email', email)
      .select('codigo, email, nome, codigo_tipo_usuario')
      .single();

    if (updateError) {
      // Se der erro porque a coluna não existe, vamos tentar criar ela usando SQL direto
      if (updateError.message?.includes('column "tipo_usuario" of relation "usuario" does not exist')) {
        try {
          // Usar SQL direto para adicionar a coluna
          const { error: sqlError } = await supabaseAdmin
            .rpc('sql', {
              query: `ALTER TABLE usuario ADD COLUMN tipo_usuario VARCHAR(50) DEFAULT 'usuario';`
            });

          if (sqlError) {
            console.error('Erro ao adicionar coluna via SQL:', sqlError);
          }

          // Tentar novamente a atualização
          const { data: usuarioAtualizado2, error: updateError2 } = await supabaseAdmin
            .from('usuarios')
            .update({ codigo_tipo_usuario: tipo_usuario })
            .eq('email', email)
            .select('codigo, email, nome, codigo_tipo_usuario')
            .single();

          if (updateError2) {
            console.error('Erro ao atualizar usuário após criar coluna:', updateError2);
            return NextResponse.json(
              { error: 'Erro ao atualizar tipo do usuário' },
              { status: 500 }
            );
          }

          return NextResponse.json({
            message: `Usuário ${email} atualizado para tipo '${tipo_usuario}' com sucesso`,
            usuario: usuarioAtualizado2
          });

        } catch (sqlError) {
          console.error('Erro ao executar SQL:', sqlError);
          return NextResponse.json(
            { error: 'Erro ao criar coluna tipo_usuario' },
            { status: 500 }
          );
        }
      } else {
        console.error('Erro ao atualizar usuário:', updateError);
        return NextResponse.json(
          { error: 'Erro ao atualizar tipo do usuário' },
          { status: 500 }
        );
      }
    }

    return NextResponse.json({
      message: `Usuário ${email} atualizado para tipo '${tipo_usuario}' com sucesso`,
      usuario: usuarioAtualizado
    });

  } catch (error) {
    console.error('Erro interno:', error);
    return NextResponse.json(
      { error: 'Erro interno do servidor' },
      { status: 500 }
    );
  }
}