import { NextRequest, NextResponse } from 'next/server';
import { supabaseAdmin } from '@/lib/supabase';

export async function GET() {
  try {
    // Verificar se a tabela usuario existe
    const { data: tables, error: tablesError } = await supabaseAdmin
      .from('information_schema.tables')
      .select('table_name')
      .eq('table_schema', 'public')
      .eq('table_name', 'usuario');

    if (tablesError) {
      console.error('Erro ao verificar tabelas:', tablesError);
      return NextResponse.json({ error: 'Erro ao verificar tabelas' }, { status: 500 });
    }

    const tableExists = tables && tables.length > 0;

    if (!tableExists) {
      // Se a tabela não existe, vamos criá-la
      const createTableQuery = `
        CREATE TABLE IF NOT EXISTS usuario (
          id SERIAL PRIMARY KEY,
          email VARCHAR(255) UNIQUE NOT NULL,
          senha VARCHAR(255) NOT NULL,
          nome VARCHAR(255) NOT NULL,
          ativo BOOLEAN DEFAULT true,
          created_at TIMESTAMP DEFAULT CURRENT_TIMESTAMP,
          updated_at TIMESTAMP DEFAULT CURRENT_TIMESTAMP
        );
      `;

      const { error: createError } = await supabaseAdmin.rpc('exec_sql', {
        sql: createTableQuery
      });

      if (createError) {
        console.error('Erro ao criar tabela usuario:', createError);
        return NextResponse.json({ error: 'Erro ao criar tabela usuario' }, { status: 500 });
      }

      // Inserir usuário padrão para teste
      const { error: insertError } = await supabaseAdmin
        .from('usuario')
        .insert([
          {
            email: 'admin@zapdelivery.com',
            senha: '$2a$10$92IXUNpkjO0rOQ5byMi.Ye4oKoEa3Ro9llC/.og/at2.uheWG/igi', // password
            nome: 'Administrador',
            ativo: true
          }
        ]);

      if (insertError) {
        console.error('Erro ao inserir usuário padrão:', insertError);
      }
    }

    // Buscar estrutura da tabela
    const { data: columns, error: columnsError } = await supabaseAdmin
      .from('information_schema.columns')
      .select('column_name, data_type, is_nullable, column_default')
      .eq('table_schema', 'public')
      .eq('table_name', 'usuario')
      .order('ordinal_position');

    if (columnsError) {
      console.error('Erro ao buscar colunas:', columnsError);
      return NextResponse.json({ error: 'Erro ao buscar estrutura da tabela' }, { status: 500 });
    }

    // Contar registros
    const { count, error: countError } = await supabaseAdmin
      .from('usuario')
      .select('*', { count: 'exact', head: true });

    if (countError) {
      console.error('Erro ao contar usuários:', countError);
    }

    return NextResponse.json({
      tableExists,
      columns: columns || [],
      totalUsers: count || 0,
      timestamp: new Date().toISOString()
    });

  } catch (error) {
    console.error('Erro geral:', error);
    return NextResponse.json({ error: 'Erro interno do servidor' }, { status: 500 });
  }
}