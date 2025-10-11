'use client';

import React, { useState, useEffect } from 'react';
import { useAuth } from '@/contexts/AuthContext';
import { useToast } from '@/contexts/ToastContext';
import FormularioCategoria from './FormularioCategoria';
import ListarCategorias from './ListarCategorias';
import { ArrowLeft } from 'lucide-react';

interface Categoria {
  codigo: number;
  nome: string;
  descricao: string | null;
  ativa: boolean;
  codigo_estabelecimento: number;
  created_at: string;
  estabelecimentos?: {
    codigo: number;
    nome: string;
  };
}

interface GerenciadorCategoriasProps {
  modoInicial?: 'formulario' | 'listagem';
}

export default function GerenciadorCategorias({ modoInicial = 'listagem' }: GerenciadorCategoriasProps) {
  const { usuario } = useAuth();
  const { showSuccess, showError } = useToast();
  const [showForm, setShowForm] = useState(modoInicial === 'formulario');
  const [categoriaEdicao, setCategoriaEdicao] = useState<Categoria | null>(null);
  const [isLoading, setIsLoading] = useState(false);
  const [refreshTrigger, setRefreshTrigger] = useState(0);

  // Atualizar o estado quando a prop modoInicial mudar
  useEffect(() => {
    setShowForm(modoInicial === 'formulario');
    if (modoInicial === 'formulario') {
      setCategoriaEdicao(null); // Limpar categoria de edição ao abrir formulário novo
    }
  }, [modoInicial]);

  // Permitir acesso para administradores e estabelecimentos
  const temPermissao = usuario?.tipo_usuario === 'admin' || 
                      usuario?.tipo_usuario === 'administrador' || 
                      usuario?.tipo_usuario === 'estabelecimento';

  const handleNew = () => {
    setCategoriaEdicao(null);
    setShowForm(true);
  };

  const handleEdit = (categoria: Categoria) => {
    setCategoriaEdicao(categoria);
    setShowForm(true);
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

  if (!temPermissao) {
    return (
      <div className="flex items-center justify-center min-h-screen">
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

  return (
    <div className="space-y-6">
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
          <div className="bg-white rounded-lg shadow-md p-6">
            <div className="mb-6">
              <h2 className="text-2xl font-bold text-gray-800">
                {categoriaEdicao ? 'Editar Categoria' : 'Nova Categoria'}
              </h2>
              <p className="text-gray-600 mt-1">
                {categoriaEdicao 
                  ? 'Atualize as informações da categoria' 
                  : 'Preencha os dados para criar uma nova categoria'
                }
              </p>
            </div>
            
            <FormularioCategoria
              categoria={categoriaEdicao}
              onSubmit={handleFormSubmit}
              onCancel={handleCancel}
              loading={isLoading}
              isLoading={isLoading}
            />
          </div>
        </div>
      ) : (
        <ListarCategorias
          onEditar={handleEdit}
          onNovo={handleNew}
          refreshTrigger={refreshTrigger}
        />
      )}
    </div>
  );
}