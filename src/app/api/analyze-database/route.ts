import { NextResponse } from 'next/server';
import { supabaseAdmin } from '@/lib/supabase';

export async function GET() {
  try {
    // Análise das tabelas existentes
    const { data: tables, error: tablesError } = await supabaseAdmin
      .from('information_schema.tables')
      .select('table_name, table_type')
      .eq('table_schema', 'public')
      .order('table_name');

    if (tablesError) {
      console.error('Erro ao buscar tabelas:', tablesError);
    }

    // Análise de usuários autenticados
    const { data: authUsers, error: authError } = await supabaseAdmin.auth.admin.listUsers();
    
    if (authError) {
      console.error('Erro ao buscar usuários:', authError);
    }

    // Análise de storage buckets
    const { data: buckets, error: bucketsError } = await supabaseAdmin.storage.listBuckets();
    
    if (bucketsError) {
      console.error('Erro ao buscar buckets:', bucketsError);
    }

    // Análise de políticas RLS (Row Level Security)
    const { data: policies, error: policiesError } = await supabaseAdmin
      .rpc('get_policies_info');

    if (policiesError) {
      console.error('Erro ao buscar políticas RLS:', policiesError);
    }

    // Análise de funções/procedures
    const { data: functions, error: functionsError } = await supabaseAdmin
      .from('information_schema.routines')
      .select('routine_name, routine_type, data_type')
      .eq('routine_schema', 'public')
      .order('routine_name');

    if (functionsError) {
      console.error('Erro ao buscar funções:', functionsError);
    }

    // Análise de views
    const { data: views, error: viewsError } = await supabaseAdmin
      .from('information_schema.views')
      .select('table_name, view_definition')
      .eq('table_schema', 'public')
      .order('table_name');

    if (viewsError) {
      console.error('Erro ao buscar views:', viewsError);
    }

    // Análise detalhada de cada tabela pública
    const tableDetails = [];
    if (tables) {
      for (const table of tables) {
        if (table.table_type === 'BASE TABLE') {
          // Buscar colunas da tabela
          const { data: columns, error: columnsError } = await supabaseAdmin
            .from('information_schema.columns')
            .select('column_name, data_type, is_nullable, column_default')
            .eq('table_schema', 'public')
            .eq('table_name', table.table_name)
            .order('ordinal_position');

          // Contar registros na tabela
          const { count, error: countError } = await supabaseAdmin
            .from(table.table_name)
            .select('*', { count: 'exact', head: true });

          tableDetails.push({
            name: table.table_name,
            type: table.table_type,
            columns: columns || [],
            recordCount: count || 0,
            columnsError,
            countError
          });
        }
      }
    }

    const analysis = {
      database: {
        url: process.env.NEXT_PUBLIC_SUPABASE_URL,
        project: process.env.NEXT_PUBLIC_SUPABASE_URL?.split('//')[1]?.split('.')[0] || 'unknown'
      },
      tables: {
        total: tables?.length || 0,
        list: tables || [],
        details: tableDetails
      },
      authentication: {
        totalUsers: authUsers?.users?.length || 0,
        users: authUsers?.users?.map(user => ({
          id: user.id,
          email: user.email,
          created_at: user.created_at,
          last_sign_in_at: user.last_sign_in_at,
          email_confirmed_at: user.email_confirmed_at
        })) || []
      },
      storage: {
        totalBuckets: buckets?.length || 0,
        buckets: buckets?.map(bucket => ({
          id: bucket.id,
          name: bucket.name,
          public: bucket.public,
          created_at: bucket.created_at
        })) || []
      },
      functions: {
        total: functions?.length || 0,
        list: functions || []
      },
      views: {
        total: views?.length || 0,
        list: views || []
      },
      policies: policies || [],
      timestamp: new Date().toISOString()
    };

    return NextResponse.json(analysis);

  } catch (error) {
    console.error('Erro na análise do banco:', error);
    return NextResponse.json(
      { error: 'Erro ao analisar o banco de dados', details: error },
      { status: 500 }
    );
  }
}