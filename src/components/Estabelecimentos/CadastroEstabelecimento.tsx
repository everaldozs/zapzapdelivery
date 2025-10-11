'use client';

import React, { useState } from 'react';
import { useToast } from '@/contexts/ToastContext';
import FormularioEstabelecimento from './FormularioEstabelecimento';

interface CadastroEstabelecimentoProps {
  onSucesso?: () => void;
}

export default function CadastroEstabelecimento({ onSucesso }: CadastroEstabelecimentoProps) {
  const [isLoading, setIsLoading] = useState(false);
  const { showSuccess, showError } = useToast();

  const handleSubmit = async (dados: any) => {
    setIsLoading(true);
    
    try {
      console.log('Dados sendo enviados:', dados);
      
      const response = await fetch('/api/estabelecimentos', {
        method: 'POST',
        headers: {
          'Content-Type': 'application/json',
        },
        body: JSON.stringify(dados),
      });

      let result;
      try {
        result = await response.json();
      } catch (parseError) {
        console.error('Erro ao fazer parse da resposta JSON:', parseError);
        throw new Error('Resposta inválida do servidor');
      }

      console.log('Resposta da API:', result);

      if (response.ok && result?.success) {
        showSuccess(result.message || 'Estabelecimento cadastrado com sucesso!');
        
        // Chamar callback de sucesso se fornecido
        setTimeout(() => {
          if (onSucesso) {
            onSucesso();
          } else {
            window.location.reload();
          }
        }, 2000);
      } else {
        // Log detalhado do erro para debug
        console.error('Erro da API:', {
          status: response.status,
          statusText: response.statusText,
          result: result,
          message: result?.message || result?.error || 'Erro desconhecido'
        });
        
        // Tratamento específico para diferentes tipos de erro
        let errorMessage = 'Erro ao cadastrar estabelecimento';
        
        if (result?.message) {
          errorMessage = result.message;
        } else if (result?.error) {
          errorMessage = result.error;
        } else {
          // Tratamento baseado no status HTTP quando não há mensagem específica
          switch (response.status) {
            case 409:
              errorMessage = 'Email ou CNPJ já cadastrado no sistema';
              break;
            case 400:
              errorMessage = 'Dados inválidos. Verifique os campos obrigatórios';
              break;
            case 500:
              errorMessage = 'Erro interno do servidor. Tente novamente em alguns minutos';
              break;
            case 422:
              errorMessage = 'Dados fornecidos são inválidos';
              break;
            default:
              errorMessage = `Erro no servidor (${response.status}). Tente novamente`;
          }
        }
        
        showError(errorMessage);
      }
    } catch (error) {
      console.error('Erro ao cadastrar estabelecimento:', error);
      
      // Tratamento específico para diferentes tipos de erro de rede/conexão
      let errorMessage = 'Erro interno do servidor. Tente novamente.';
      
      if (error instanceof TypeError && error.message.includes('fetch')) {
        errorMessage = 'Erro de conexão. Verifique sua internet e tente novamente.';
      } else if (error instanceof Error) {
        if (error.message.includes('Resposta inválida')) {
          errorMessage = 'Erro na comunicação com o servidor. Tente novamente.';
        } else {
          errorMessage = error.message;
        }
      }
      
      showError(errorMessage);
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
      {/* Formulário de Cadastro */}
      <FormularioEstabelecimento
        onSubmit={handleSubmit}
        onCancel={handleCancel}
        loading={isLoading}
      />
    </div>
  );
}