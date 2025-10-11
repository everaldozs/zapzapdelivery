-- Script para garantir permissões corretas na tabela pedidos
-- Execute este script no SQL Editor do painel do Supabase

-- 1. Garantir que o usuário anon tenha permissões básicas
GRANT USAGE ON SCHEMA public TO anon;
GRANT SELECT ON public.pedidos TO anon;

-- 2. Garantir que o usuário authenticated tenha permissões completas
GRANT USAGE ON SCHEMA public TO authenticated;
GRANT ALL ON public.pedidos TO authenticated;

-- 3. Garantir que o service_role tenha permissões completas
GRANT USAGE ON SCHEMA public TO service_role;
GRANT ALL ON public.pedidos TO service_role;

-- 4. Verificar as permissões concedidas
SELECT 
    grantee, 
    table_schema, 
    table_name, 
    privilege_type 
FROM information_schema.table_privileges 
WHERE table_name = 'pedidos' 
AND table_schema = 'public'
ORDER BY grantee, privilege_type;

-- 5. Verificar se RLS está habilitado
SELECT 
    schemaname,
    tablename,
    rowsecurity as rls_enabled
FROM pg_tables 
WHERE tablename = 'pedidos' 
AND schemaname = 'public';

-- 6. Listar políticas ativas
SELECT 
    schemaname, 
    tablename, 
    policyname, 
    permissive, 
    roles, 
    cmd as operation
FROM pg_policies 
WHERE tablename = 'pedidos'
ORDER BY policyname;

-- Mensagem de sucesso
SELECT 'Permissões configuradas com sucesso!' as resultado;