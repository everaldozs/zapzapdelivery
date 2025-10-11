import { NextResponse } from 'next/server';
import { supabaseAdmin } from '@/lib/supabase';

export async function POST() {
  try {
    // Criar a tabela usuarios usando insert direto (se não existir, vai dar erro e tratamos)
    // Primeiro, vamos tentar inserir um registro de teste para ver se a tabela existe
    const { data: testInsert, error: testError } = await supabaseAdmin
      .from('usuarios')
      .select('codigo')
      .limit(1);

    if (testError && testError.code === 'PGRST205') {
      // Tabela não existe, vamos criá-la usando uma abordagem diferente
      // Como não temos acesso direto ao SQL, vamos usar o Supabase Dashboard ou criar manualmente
      return NextResponse.json({
        error: 'Tabela usuarios não existe. Por favor, crie a tabela no Supabase Dashboard com as seguintes colunas: codigo (SERIAL PRIMARY KEY), email (VARCHAR UNIQUE), senha_hash (VARCHAR), nome (VARCHAR), sobrenome (VARCHAR), status (VARCHAR DEFAULT \'ativo\'), tipo_usuario (VARCHAR DEFAULT \'usuario\'), data_criacao (TIMESTAMP DEFAULT NOW()), data_ultima_alteracao (TIMESTAMP DEFAULT NOW())',
        needsManualSetup: true
      }, { status: 400 });
    }

    // Se chegou aqui, a tabela existe
    // Vamos verificar se a tabela tipos_usuarios existe
    const { data: testTipos, error: testTiposError } = await supabaseAdmin
      .from('tipos_usuarios')
      .select('codigo')
      .limit(1);

    if (testTiposError && testTiposError.code === 'PGRST205') {
      return NextResponse.json({
        error: 'Tabela tipos_usuarios não existe. Por favor, crie a tabela no Supabase Dashboard com as seguintes colunas: codigo (SERIAL PRIMARY KEY), tipo (VARCHAR UNIQUE), descricao (TEXT), data_criacao (TIMESTAMP DEFAULT NOW()), data_ultima_alteracao (TIMESTAMP DEFAULT NOW())',
        needsManualSetup: true
      }, { status: 400 });
    }

    // Inserir tipos de usuários padrão se não existirem
    const tiposDefault = [
      { tipo: 'administrador', descricao: 'Usuário com acesso total ao sistema' },
      { tipo: 'usuario', descricao: 'Usuário padrão com acesso limitado' },
      { tipo: 'operador', descricao: 'Usuário operacional com acesso intermediário' }
    ];

    for (const tipoData of tiposDefault) {
      const { error: insertError } = await supabaseAdmin
        .from('tipos_usuarios')
        .upsert(tipoData, { onConflict: 'tipo' });

      if (insertError) {
        console.error(`Erro ao inserir tipo ${tipoData.tipo}:`, insertError);
      }
    }

    return NextResponse.json({
      message: 'Verificação e configuração das tabelas concluída',
      timestamp: new Date().toISOString()
    });

  } catch (error) {
    console.error('Erro geral:', error);
    return NextResponse.json({ error: 'Erro interno do servidor' }, { status: 500 });
  }
}