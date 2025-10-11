'use client';

import React, { useState } from 'react';
import { useAuth } from '@/contexts/AuthContext';
import { useToast } from '@/contexts/ToastContext';
import FormularioUsuario from './FormularioUsuario';
import ListarUsuarios from './ListarUsuarios';
import { ArrowLeft, XCircle } from 'lucide-react';

interface Usuario {
  codigo: number;
  nome: string;
  sobrenome: string;
  email: string;
  whatsapp?: string;
  status: string;
  tipo_estabelecimento?: string;
  created_at: string;
  tipos_usuarios?: {
    codigo: string;
    tipo: string;
  };
}

interface Notification {
  type: 'success' | 'error';
  message: string;
}

export default function GerenciadorUsuarios() {
  const { usuario } = useAuth();
  const { showSuccess, showError } = useToast();
  const [showForm, setShowForm] = useState(false);
  const [usuarioEdicao, setUsuarioEdicao] = useState<Usuario | null>(null);
  const [notification, setNotification] = useState<Notification | null>(null);
  const [isLoading, setIsLoading] = useState(false);
  const [refreshTrigger, setRefreshTrigger] = useState(0);

  // Permitir acesso para administradores e estabelecimentos
  const temPermissao = usuario?.tipo_usuario === 'admin' || 
                      usuario?.tipo_usuario === 'administrador' || 
                      usuario?.tipo_usuario === 'estabelecimento';

  React.useEffect(() => {
    if (notification) {
      const timer = setTimeout(() => {
        setNotification(null);
      }, 5000);
      return () => clearTimeout(timer);
    }
  }, [notification]);

  const handleNew = () => {
    setUsuarioEdicao(null);
    setShowForm(true);
  };

  const handleEdit = (usuario: Usuario) => {
    setUsuarioEdicao(usuario);
    setShowForm(true);
  };

  const handleFormSubmit = async (dadosUsuario: any) => {
    setIsLoading(true);
    
    try {
      const isEdit = !!usuarioEdicao;
      const url = isEdit ? `/api/usuarios/${usuarioEdicao.codigo}` : '/api/usuarios';
      const method = isEdit ? 'PUT' : 'POST';

      const response = await fetch(url, {
        method,
        headers: {
          'Content-Type': 'application/json',
        },
        body: JSON.stringify(dadosUsuario),
      });

      const data = await response.json();

      if (response.ok && data.success) {
        showSuccess(
          `Usuário ${isEdit ? 'atualizado' : 'cadastrado'} com sucesso!`,
          data.message
        );
        
        setShowForm(false);
        setUsuarioEdicao(null);
        setRefreshTrigger(prev => prev + 1); // Trigger refresh da lista
      } else {
        const errorMessage = data.message || data.error || `Erro ao ${isEdit ? 'atualizar' : 'cadastrar'} usuário`;
        showError(
          `Erro ao ${isEdit ? 'atualizar' : 'cadastrar'} usuário`,
          errorMessage
        );
      }
    } catch (error) {
      console.error('Erro na operação:', error);
      showError(
        'Erro de conexão',
        'Verifique sua internet e tente novamente.'
      );
    } finally {
      setIsLoading(false);
    }
  };

  const handleFormCancel = () => {
    setShowForm(false);
    setUsuarioEdicao(null);
  };

  if (!temPermissao) {
    return (
      <div className="flex items-center justify-center min-h-[400px]">
        <div className="text-center">
          <XCircle className="mx-auto h-12 w-12 text-red-500 mb-4" />
          <h3 className="text-lg font-medium text-gray-900 dark:text-white mb-2">
            Acesso Negado
          </h3>
          <p className="text-gray-600 dark:text-gray-400">
            Você não tem permissão para gerenciar usuários.
          </p>
        </div>
      </div>
    );
  };

  return (
    <div className="space-y-6">
      {/* Conteúdo Principal */}
      {showForm ? (
        <div className="space-y-6">
          {/* Cabeçalho do Formulário */}
          <div className="flex items-center justify-between">
            <div className="flex items-center">
              <button
                onClick={handleFormCancel}
                className="mr-4 p-2 text-gray-600 dark:text-gray-400 hover:text-gray-900 dark:hover:text-white rounded-lg hover:bg-gray-100 dark:hover:bg-gray-700 transition-colors duration-200"
              >
                <ArrowLeft size={20} />
              </button>
              <div>
                <h2 className="text-2xl font-bold text-gray-900 dark:text-white">
                  {usuarioEdicao ? 'Editar Usuário' : 'Novo Usuário'}
                </h2>
                <p className="text-gray-600 dark:text-gray-400 mt-1">
                  {usuarioEdicao 
                    ? `Editando: ${usuarioEdicao.nome} ${usuarioEdicao.sobrenome}` 
                    : 'Preencha os dados para criar um novo usuário'
                  }
                </p>
              </div>
            </div>
          </div>

          {/* Formulário */}
          <FormularioUsuario
            usuario={usuarioEdicao}
            onSubmit={handleFormSubmit}
            onCancel={handleFormCancel}
            isLoading={isLoading}
          />
        </div>
      ) : (
        /* Listagem */
        <ListarUsuarios
          onEditar={handleEdit}
          onNovo={handleNew}
          refreshTrigger={refreshTrigger}
        />
      )}
    </div>
  );
}