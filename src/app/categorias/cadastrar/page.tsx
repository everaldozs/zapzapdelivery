'use client';

import React, { useState } from 'react';
import { useAuth } from '@/contexts/AuthContext';
import { useToast } from '@/contexts/ToastContext';
import { useRouter } from 'next/navigation';
import FormularioCategoria from '@/components/Categorias/FormularioCategoria';
import { ArrowLeft } from 'lucide-react';

export default function CadastrarCategoriaPage() {
  const { usuario, loading } = useAuth();
  const { showSuccess, showError } = useToast();
  const router = useRouter();
  const [isLoading, setIsLoading] = useState(false);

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
          <h2 className="text-2xl font-bold text-gray-900 mb-4">
            Acesso Negado
          </h2>
          <p className="text-gray-600">
            Você não tem permissão para cadastrar categorias.
          </p>
        </div>
      </div>
    );
  }

  const handleFormSubmit = async (dadosCategoria: any) => {
    setIsLoading(true);
    
    try {
      const response = await fetch('/api/categorias', {
        method: 'POST',
        headers: {
          'Content-Type': 'application/json',
        },
        body: JSON.stringify(dadosCategoria),
      });

      const data = await response.json();

      if (response.ok && data.success) {
        showSuccess('Categoria cadastrada com sucesso!');
        router.push('/categorias');
      } else {
        const errorMessage = data.message || data.error || 'Erro ao cadastrar categoria';
        showError(errorMessage);
      }
    } catch (error) {
      console.error('Erro na operação:', error);
      showError('Erro de conexão. Verifique sua internet e tente novamente.');
    } finally {
      setIsLoading(false);
    }
  };

  const handleCancel = () => {
    router.push('/categorias');
  };

  return (
    <div className="min-h-screen bg-gray-50">
      <div className="max-w-4xl mx-auto px-4 sm:px-6 lg:px-8 py-8">
        <div className="space-y-6">
          {/* Header com botão voltar */}
          <div className="flex items-center space-x-4">
            <button
              onClick={handleCancel}
              className="flex items-center px-4 py-2 text-gray-600 hover:text-gray-800 hover:bg-gray-100 rounded-lg transition-colors"
            >
              <ArrowLeft className="h-5 w-5 mr-2" />
              Voltar para Categorias
            </button>
          </div>

          {/* Formulário */}
          <FormularioCategoria
            onSubmit={handleFormSubmit}
            onCancel={handleCancel}
            loading={isLoading}
            isLoading={isLoading}
          />
        </div>
      </div>
    </div>
  );
}