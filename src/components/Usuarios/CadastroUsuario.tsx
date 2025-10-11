'use client';

import React, { useState } from 'react';
import { useRouter } from 'next/navigation';
import FormularioUsuario from './FormularioUsuario';
import { useToast } from '@/contexts/ToastContext';

interface CadastroUsuarioProps {
  onSucesso?: () => void;
}

export default function CadastroUsuario({ onSucesso }: CadastroUsuarioProps) {
  const [loading, setLoading] = useState(false);
  const router = useRouter();
  const { showSuccess, showError } = useToast();

  const handleSubmit = async (dadosUsuario: any) => {
    setLoading(true);
    
    try {
      console.log('=== DEBUG CADASTRO USUÁRIO ===');
      console.log('Dados enviados:', dadosUsuario);

      const response = await fetch('/api/usuarios', {
        method: 'POST',
        headers: {
          'Content-Type': 'application/json',
        },
        body: JSON.stringify(dadosUsuario),
      });

      console.log('Status da resposta:', response.status);
      
      const data = await response.json();
      console.log('Dados da resposta:', data);

      if (response.ok && data.success) {
        showSuccess(data.message || 'Usuário cadastrado com sucesso!');
        
        // Se há callback de sucesso, usar ele; senão, redirecionar para a página principal
        if (onSucesso) {
          setTimeout(() => {
            onSucesso();
          }, 1500);
        } else {
          setTimeout(() => {
            router.push('/'); // Redireciona para a página principal
          }, 1500);
        }
      } else {
        const errorMessage = data.message || data.error || 'Erro ao cadastrar usuário';
        showError(errorMessage);
      }
    } catch (error) {
      console.error('=== ERRO DE REDE NO CADASTRO ===');
      console.error('Erro completo:', error);
      showError('Erro de conexão. Verifique sua internet.');
    } finally {
      setLoading(false);
    }
  };

  return (
    <div className="min-h-screen bg-gray-50 py-4 sm:py-8">
      <div className="max-w-4xl mx-auto px-3 sm:px-4 lg:px-8">
        <div className="mb-6 sm:mb-8">
          <h1 className="text-2xl sm:text-3xl font-bold text-gray-900">Cadastro de Usuário</h1>
          <p className="mt-2 text-sm sm:text-base text-gray-600">
            Preencha os dados abaixo para cadastrar um novo usuário no sistema.
          </p>
        </div>

        <FormularioUsuario 
          onSubmit={handleSubmit}
          loading={loading}
        />
      </div>
    </div>
  );
}