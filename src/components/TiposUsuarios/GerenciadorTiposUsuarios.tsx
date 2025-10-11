'use client';

import React, { useState, useEffect } from 'react';
import { useAuth } from '@/contexts/AuthContext';
import FormularioTipoUsuario from './FormularioTipoUsuario';
import ListagemTiposUsuarios from './ListagemTiposUsuarios';
import { ArrowLeft, CheckCircle, XCircle } from 'lucide-react';

interface TipoUsuario {
  codigo?: string;
  tipo: string;
  descricao?: string;
  data_criacao?: string;
  data_ultima_alteracao?: string;
}

type ViewMode = 'list' | 'form';

interface Notification {
  type: 'success' | 'error';
  message: string;
}

export default function GerenciadorTiposUsuarios() {
  const { usuario } = useAuth();
  const [viewMode, setViewMode] = useState<ViewMode>('list');
  const [tipoUsuarioEdicao, setTipoUsuarioEdicao] = useState<TipoUsuario | null>(null);
  const [isLoading, setIsLoading] = useState(false);
  const [notification, setNotification] = useState<Notification | null>(null);

  // Verificar se o usuário é administrador
  const isAdmin = usuario?.tipo_usuario === 'admin' || usuario?.tipo_usuario === 'administrador';

  useEffect(() => {
    if (notification) {
      const timer = setTimeout(() => {
        setNotification(null);
      }, 5000);
      return () => clearTimeout(timer);
    }
  }, [notification]);

  const showNotification = (type: 'success' | 'error', message: string) => {
    setNotification({ type, message });
  };

  const handleNew = () => {
    if (!isAdmin) {
      showNotification('error', 'Acesso negado. Apenas administradores podem cadastrar tipos de usuários.');
      return;
    }
    setTipoUsuarioEdicao(null);
    setViewMode('form');
  };

  const handleEdit = (tipoUsuario: TipoUsuario) => {
    if (!isAdmin) {
      showNotification('error', 'Acesso negado. Apenas administradores podem editar tipos de usuários.');
      return;
    }
    setTipoUsuarioEdicao(tipoUsuario);
    setViewMode('form');
  };

  const handleSave = async (tipoUsuario: TipoUsuario) => {
    try {
      setIsLoading(true);

      const isEditing = !!tipoUsuario.codigo;
      const url = isEditing 
        ? `/api/tipos-usuarios/${tipoUsuario.codigo}`
        : '/api/tipos-usuarios';
      
      const method = isEditing ? 'PUT' : 'POST';

      const response = await fetch(url, {
        method,
        headers: {
          'Content-Type': 'application/json',
        },
        body: JSON.stringify({
          tipo: tipoUsuario.tipo,
          descricao: tipoUsuario.descricao
        }),
      });

      const data = await response.json();

      if (!response.ok) {
        throw new Error(data.error || 'Erro ao salvar tipo de usuário');
      }

      showNotification('success', data.message || 'Tipo de usuário salvo com sucesso!');
      setViewMode('list');
      setTipoUsuarioEdicao(null);

    } catch (error) {
      console.error('Erro ao salvar tipo de usuário:', error);
      showNotification('error', error instanceof Error ? error.message : 'Erro ao salvar tipo de usuário');
    } finally {
      setIsLoading(false);
    }
  };

  const handleDelete = (codigo: string, tipo: string) => {
    showNotification('success', `Tipo de usuário "${tipo}" excluído com sucesso!`);
  };

  const handleCancel = () => {
    setViewMode('list');
    setTipoUsuarioEdicao(null);
  };

  const handleBackToList = () => {
    setViewMode('list');
    setTipoUsuarioEdicao(null);
  };

  return (
    <div className="space-y-6">
      {/* Notificação */}
      {notification && (
        <div className={`fixed top-4 right-4 z-50 flex items-center p-4 rounded-lg shadow-lg ${
          notification.type === 'success' 
            ? 'bg-green-100 border border-green-200 text-green-800 dark:bg-green-900 dark:border-green-700 dark:text-green-200'
            : 'bg-red-100 border border-red-200 text-red-800 dark:bg-red-900 dark:border-red-700 dark:text-red-200'
        }`}>
          {notification.type === 'success' ? (
            <CheckCircle size={20} className="mr-2" />
          ) : (
            <XCircle size={20} className="mr-2" />
          )}
          <span className="text-sm font-medium">{notification.message}</span>
          <button
            onClick={() => setNotification(null)}
            className="ml-4 text-gray-400 hover:text-gray-600 dark:hover:text-gray-300"
          >
            ×
          </button>
        </div>
      )}

      {/* Breadcrumb/Navegação */}
      {viewMode === 'form' && (
        <div className="flex items-center space-x-2 text-sm text-gray-600 dark:text-gray-400">
          <button
            onClick={handleBackToList}
            className="flex items-center hover:text-blue-600 dark:hover:text-blue-400 transition-colors"
          >
            <ArrowLeft size={16} className="mr-1" />
            Voltar para lista
          </button>
          <span>/</span>
          <span>{tipoUsuarioEdicao ? 'Editar Tipo' : 'Novo Tipo'}</span>
        </div>
      )}

      {/* Verificação de Acesso */}
      {!isAdmin && viewMode === 'list' && (
        <div className="bg-yellow-50 dark:bg-yellow-900/20 border border-yellow-200 dark:border-yellow-700 rounded-lg p-4">
          <div className="flex items-center">
            <div className="flex-shrink-0">
              <svg className="h-5 w-5 text-yellow-400" viewBox="0 0 20 20" fill="currentColor">
                <path fillRule="evenodd" d="M8.257 3.099c.765-1.36 2.722-1.36 3.486 0l5.58 9.92c.75 1.334-.213 2.98-1.742 2.98H4.42c-1.53 0-2.493-1.646-1.743-2.98l5.58-9.92zM11 13a1 1 0 11-2 0 1 1 0 012 0zm-1-8a1 1 0 00-1 1v3a1 1 0 002 0V6a1 1 0 00-1-1z" clipRule="evenodd" />
              </svg>
            </div>
            <div className="ml-3">
              <p className="text-sm text-yellow-800 dark:text-yellow-200">
                <strong>Acesso Limitado:</strong> Você pode visualizar os tipos de usuários, mas apenas administradores podem criar, editar ou excluir.
              </p>
            </div>
          </div>
        </div>
      )}

      {/* Conteúdo Principal */}
      {viewMode === 'list' ? (
        <ListagemTiposUsuarios
          onEdit={handleEdit}
          onDelete={handleDelete}
          onNew={handleNew}
          isAdmin={isAdmin}
        />
      ) : (
        <FormularioTipoUsuario
          tipoUsuario={tipoUsuarioEdicao}
          onSave={handleSave}
          onCancel={handleCancel}
          isLoading={isLoading}
        />
      )}
    </div>
  );
}