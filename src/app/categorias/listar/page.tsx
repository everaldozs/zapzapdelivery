'use client';

import React, { useState } from 'react';
import { useAuth } from '@/contexts/AuthContext';
import { useToast } from '@/contexts/ToastContext';
import { useRouter } from 'next/navigation';
import ListarCategorias from '@/components/Categorias/ListarCategorias';
import FormularioCategoria from '@/components/Categorias/FormularioCategoria';
import { ArrowLeft } from 'lucide-react';

interface Categoria {
  codigo: number;
  nome: string;
  descricao: string | null;
  ativo: boolean;
  codigo_estabelecimento: number;
  created_at: string;
  estabelecimentos?: {
    codigo: number;
    nome: string;
  };
}

export default function ListarCategoriasPage() {
  const { usuario, loading } = useAuth();
  const { showSuccess, showError } = useToast();
  const router = useRouter();
  
  const [showForm, setShowForm] = useState(false);
  const [categoriaEdicao, setCategoriaEdicao] = useState<Categoria | null>(null);
  const [refreshTrigger, setRefreshTrigger] = useState(0);
  const [isLoading, setIsLoading] = useState(false);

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

  if (!usuario) {
    return (
      <div className="min-h-screen bg-gray-50 flex items-center justify-center">
        <div className="text-center">
          <h2 className="text-2xl font-bold text-gray-900 mb-4">
            Acesso Negado
          </h2>
          <p className="text-gray-600">
            Você precisa estar logado para acessar esta página.
          </p>
        </div>
      </div>
    );
  }

  // Verificar permissões
  const temPermissao = usuario.tipo_usuario === 'admin' || 
                      usuario.tipo_usuario === 'administrador' || 
                      usuario.tipo_usuario === 'estabelecimento';

  if (!temPermissao) {
    return (
      <div className="min-h-screen bg-gray-50 flex items-center justify-center">
        <div className="text-center">
          <h2 className="text-2xl font-bold text-gray-900 mb-4">
            Acesso Negado
          </h2>
          <p className="text-gray-600">
            Você não tem permissão para gerenciar categorias.
          </p>
        </div>
      </div>
    );
  }

  const handleEdit = (categoria: Categoria) => {
    setCategoriaEdicao(categoria);
    setShowForm(true);
  };

  const handleNew = () => {
    console.log('handleNew chamado - showForm atual:', showForm);
    setCategoriaEdicao(null);
    setShowForm(true);
    console.log('handleNew - setShowForm(true) executado');
  };

  const handleFormSubmit = async (dadosCategoria: any) => {
    setIsLoading(true);
    
    try {
      const isEdit = !!categoriaEdicao;
      const url = isEdit ? `/api/categorias/${categoriaEdicao.codigo}` : '/api/categorias';
      const method = isEdit ? 'PUT' : 'POST';

      const response = await fetch(url, {
        method,
        headers: {
          'Content-Type': 'application/json',
        },
        credentials: 'include',
        body: JSON.stringify(dadosCategoria),
      });

      const data = await response.json();

      if (response.ok && data.success) {
        showSuccess(
          `Categoria ${isEdit ? 'atualizada' : 'cadastrada'} com sucesso!`
        );
        
        setShowForm(false);
        setCategoriaEdicao(null);
        setRefreshTrigger(prev => prev + 1); // Trigger refresh da lista
      } else {
        const errorMessage = data.message || data.error || `Erro ao ${isEdit ? 'atualizar' : 'cadastrar'} categoria`;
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
    setShowForm(false);
    setCategoriaEdicao(null);
  };

  return (
    <div className="min-h-screen bg-gray-50">
      <div className="max-w-7xl mx-auto px-4 sm:px-6 lg:px-8 py-8">
        {showForm ? (
          <div className="space-y-6">
            {/* Header com botão voltar */}
            <div className="flex items-center space-x-4">
              <button
                onClick={handleCancel}
                className="flex items-center px-4 py-2 text-gray-600 hover:text-gray-800 hover:bg-gray-100 rounded-lg transition-colors"
              >
                <ArrowLeft className="h-5 w-5 mr-2" />
                Voltar para Lista
              </button>
            </div>

            {/* Formulário */}
            <FormularioCategoria
              categoria={categoriaEdicao}
              onSubmit={handleFormSubmit}
              onCancel={handleCancel}
              loading={isLoading}
              isLoading={isLoading}
            />
          </div>
        ) : (
          <ListarCategorias
            onEditar={handleEdit}
            onNovo={handleNew}
            refreshTrigger={refreshTrigger}
          />
        )}
      </div>
    </div>
  );
}