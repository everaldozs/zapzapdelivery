'use client';

import { useEffect } from 'react';
import { useAuth } from '@/contexts/AuthContext';
import { useRouter } from 'next/navigation';
import GerenciadorCategorias from '@/components/Categorias/GerenciadorCategorias';

export default function CategoriasPage() {
  const { usuario, loading, isAuthenticated } = useAuth();
  const router = useRouter();

  useEffect(() => {
    if (!loading && !isAuthenticated) {
      router.push('/');
      return;
    }

    if (!loading && usuario) {
      const temPermissao = usuario.tipo_usuario === 'admin' || 
                          usuario.tipo_usuario === 'administrador' || 
                          usuario.tipo_usuario === 'estabelecimento';
      
      if (!temPermissao) {
        router.push('/');
        return;
      }
    }
  }, [usuario, loading, isAuthenticated, router]);

  if (loading) {
    return (
      <div className="min-h-screen bg-gray-50 flex items-center justify-center">
        <div className="text-center">
          <div className="animate-spin rounded-full h-12 w-12 border-b-2 border-green-600 mx-auto mb-4"></div>
          <p className="text-gray-600">Carregando...</p>
        </div>
      </div>
    );
  }

  if (!isAuthenticated || !usuario) {
    return null;
  }

  return (
    <div className="min-h-screen bg-gray-50">
      <div className="max-w-7xl mx-auto px-4 sm:px-6 lg:px-8 py-8">
        <div className="mb-8">
          <h1 className="text-3xl font-bold text-gray-900">Gerenciar Categorias</h1>
          <p className="mt-2 text-gray-600">
            Gerencie as categorias do seu estabelecimento
          </p>
        </div>
        
        <GerenciadorCategorias />
      </div>
    </div>
  );
}