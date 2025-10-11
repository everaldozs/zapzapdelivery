'use client';

import React from 'react';
import { useAuth } from '@/contexts/AuthContext';
import GerenciadorUsuarios from '@/components/Usuarios/GerenciadorUsuarios';

export default function UsuariosPage() {
  const { usuario, loading } = useAuth();

  if (loading) {
    return (
      <div className="min-h-screen bg-gray-50 flex items-center justify-center">
        <div className="animate-spin rounded-full h-12 w-12 border-b-2 border-green-500"></div>
      </div>
    );
  }

  if (!usuario) {
    return (
      <div className="min-h-screen bg-gray-50 flex items-center justify-center">
        <div className="text-center">
          <h1 className="text-2xl font-bold text-gray-900 mb-4">Acesso Negado</h1>
          <p className="text-gray-600">Você precisa estar logado para acessar esta página.</p>
        </div>
      </div>
    );
  }

  // Verificar se o usuário tem permissão (admin, administrador ou estabelecimento)
  const temPermissao = usuario.tipos_usuarios?.tipo === 'admin' || 
                      usuario.tipos_usuarios?.tipo === 'administrador' || 
                      usuario.tipos_usuarios?.tipo === 'estabelecimento';
  
  if (!temPermissao) {
    return (
      <div className="flex items-center justify-center min-h-screen">
        <div className="text-center">
          <h2 className="text-2xl font-bold text-gray-900 dark:text-white mb-4">
            Acesso Negado
          </h2>
          <p className="text-gray-600 dark:text-gray-400">
            Você não tem permissão para acessar esta página.
          </p>
        </div>
      </div>
    );
  }

  return (
    <div className="min-h-screen bg-gray-50">
      <div className="max-w-7xl mx-auto px-4 sm:px-6 lg:px-8 py-8">
        <GerenciadorUsuarios />
      </div>
    </div>
  );
}