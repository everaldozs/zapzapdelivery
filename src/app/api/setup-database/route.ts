import { NextResponse, NextRequest } from 'next/server';
import { supabaseAdmin } from '@/lib/supabase';
import bcrypt from 'bcryptjs';

export async function POST(request: NextRequest) {
  try {
    const body = await request.json().catch(() => ({}));
    const email = (body?.email || 'contato@smashburguer.com').toLowerCase().trim();
    const novaSenha = String(body?.senha || '123456');
    const senhaHash = await bcrypt.hash(novaSenha, 10);

    const { data: usuarios, error: findError } = await supabaseAdmin
      .from('usuarios')
      .select('codigo')
      .eq('email', email)
      .limit(1);

    if (findError) {
      console.error('Erro ao localizar usuário por email:', findError);
      return NextResponse.json({ success: false, message: 'Falha ao localizar usuário' }, { status: 500 });
    }

    if (!usuarios || usuarios.length === 0) {
      return NextResponse.json({ success: false, message: 'Usuário não encontrado pelo email informado' }, { status: 404 });
    }

    const { error: updateError } = await supabaseAdmin
      .from('usuarios')
      .update({ senha_hash: senhaHash, data_ultima_alteracao: new Date().toISOString() })
      .eq('email', email);

    if (updateError) {
      console.error('Erro ao atualizar senha do usuário de login:', updateError);
      return NextResponse.json({ success: false, message: 'Falha ao atualizar usuário de login' }, { status: 500 });
    }

    // Atualizar também no Supabase Auth
    try {
      const { data: usersList, error: listError } = await supabaseAdmin.auth.admin.listUsers();
      if (listError) {
        console.error('Erro ao listar usuários do Auth:', listError);
      } else {
        const authUser = usersList?.users?.find((u: any) => u.email?.toLowerCase() === email);
        if (authUser?.id) {
          const { error: updAuthError } = await supabaseAdmin.auth.admin.updateUserById(authUser.id, { password: novaSenha });
          if (updAuthError) {
            console.error('Erro ao atualizar senha no Auth:', updAuthError);
          }
        }
      }
    } catch (err) {
      console.error('Falha ao atualizar senha no Auth:', err);
    }

    return NextResponse.json({
      success: true,
      message: `Setup executado: senha atualizada para ${novaSenha} (email: ${email})`
    });

  } catch (error) {
    console.error('Erro geral no setup-database:', error);
    return NextResponse.json({ success: false, message: 'Erro interno do servidor' }, { status: 500 });
  }
}