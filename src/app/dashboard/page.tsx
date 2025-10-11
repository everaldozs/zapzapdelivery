'use client';

import { useEffect } from 'react';
import { useRouter } from 'next/navigation';
import { useAuth } from '@/contexts/AuthContext';
import Dashboard from '@/components/Dashboard';
import DashboardEstabelecimento from '@/components/dashboardestabelecimento';

export default function DashboardPage() {
  const router = useRouter();
  const { usuario, loading } = useAuth();

  useEffect(() => {
    // Se não estiver carregando e não tiver usuário, redirecionar para a página principal
    if (!loading && !usuario) {
      router.push('/');
    }
  }, [router, usuario, loading]);

  // Se estiver carregando, mostrar spinner
  if (loading) {
    return (
      <div className="flex items-center justify-center min-h-screen">
        <div className="text-center">
          <div className="animate-spin rounded-full h-12 w-12 border-b-2 border-green-600 mx-auto mb-4"></div>
          <p className="text-gray-600">Carregando dashboard...</p>
        </div>
      </div>
    );
  }

  // Se não tiver usuário, não renderizar nada (será redirecionado pelo useEffect)
  if (!usuario) return null;

  // Verificar o tipo de usuário
  const tipoUsuario = usuario.tipo_usuario || usuario.tipo;
  const isEstabelecimento = tipoUsuario === 'estabelecimento';
  const isCadastradoPorEstabelecimento = !!usuario.codigo_estabelecimento;

  // Renderizar o dashboard apropriado com base no tipo de usuário
  if (isEstabelecimento || isCadastradoPorEstabelecimento) {
    return <DashboardEstabelecimento />;
  } else {
    return <Dashboard />;
  }
}