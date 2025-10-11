'use client';

import React, { useState } from 'react';
import { useAuth } from '@/contexts/AuthContext';
import { useToast } from '@/contexts/ToastContext';
import FormularioTipoUsuario from './FormularioTipoUsuario';
import { XCircle } from 'lucide-react';

interface TipoUsuario {
  codigo?: string;
  tipo: string;
  descricao?: string;
  data_criacao?: string;
  data_ultima_alteracao?: string;
}

interface Notification {
  type: 'success' | 'error';
  message: string;
}

export default function CadastroTipoUsuario() {
  const { usuario } = useAuth();
  const { showSuccess, showError } = useToast();
  const [isLoading, setIsLoading] = useState(false);

  // Verificar se o usuário é administrador
  const isAdmin = usuario?.tipo_usuario === 'admin' || usuario?.tipo_usuario === 'administrador';

  const handleSave = async (tipoUsuario: TipoUsuario) => {
    if (!isAdmin) {
      showError(
        'Acesso negado',
        'Apenas administradores podem cadastrar tipos de usuários.'
      );
      return;
    }

    try {
      setIsLoading(true);

      const response = await fetch('/api/tipos-usuarios', {
        method: 'POST',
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
        throw new Error(data.error || 'Erro ao cadastrar tipo de usuário');
      }

      showSuccess(
        'Tipo de usuário cadastrado com sucesso!',
        `O tipo "${tipoUsuario.tipo}" foi criado no sistema.`
      );
      
      // Limpar o formulário após sucesso
      setTimeout(() => {
        window.location.reload();
      }, 2000);

    } catch (error) {
      console.error('Erro ao cadastrar tipo de usuário:', error);
      showError(
        'Erro ao cadastrar',
        error instanceof Error ? error.message : 'Ocorreu um erro inesperado ao cadastrar o tipo de usuário.'
      );
    } finally {
      setIsLoading(false);
    }
  };

  const handleCancel = () => {
    // Limpar formulário ou redirecionar
    window.location.reload();
  };

  return (
    <div className="space-y-6">
      {/* Verificação de Acesso */}
      {!isAdmin && (
        <div className="bg-red-50 dark:bg-red-900/20 border border-red-200 dark:border-red-700 rounded-lg p-4">
          <div className="flex items-center">
            <div className="flex-shrink-0">
              <XCircle className="h-5 w-5 text-red-400" />
            </div>
            <div className="ml-3">
              <p className="text-sm text-red-800 dark:text-red-200">
                <strong>Acesso Negado:</strong> Apenas administradores podem cadastrar tipos de usuários.
              </p>
            </div>
          </div>
        </div>
      )}

      {/* Formulário de Cadastro */}
      {isAdmin && (
        <FormularioTipoUsuario
          tipoUsuario={null}
          onSave={handleSave}
          onCancel={handleCancel}
          isLoading={isLoading}
        />
      )}
    </div>
  );
}