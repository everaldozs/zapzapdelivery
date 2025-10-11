'use client';

import React, { useState } from 'react';
import FormularioEntregador from './FormularioEntregador';
import { useToast } from '@/contexts/ToastContext';

interface CadastroEntregadorProps {
  onSucesso?: () => void;
  onCancel?: () => void;
  entregador?: any;
}

export default function CadastroEntregador({ onSucesso, onCancel, entregador }: CadastroEntregadorProps) {
  const [isLoading, setIsLoading] = useState(false);
  const { showSuccess, showError } = useToast();

  const handleSubmit = async (dados: any) => {
    setIsLoading(true);
    
    try {
      const isEdicao = entregador && entregador.codigo;
      const url = isEdicao ? `/api/entregadores?codigo=${entregador.codigo}` : '/api/entregadores';
      const method = isEdicao ? 'PUT' : 'POST';
      
      // Montar payload: preferir estrutura com { entregador, usuario } quando disponível
      let dadosParaEnvio: any;
      if (dados && typeof dados === 'object' && dados.entregador && dados.usuario) {
        dadosParaEnvio = isEdicao
          ? { 
              entregador: { ...dados.entregador, codigo: entregador.codigo },
              usuario: { ...dados.usuario }
            }
          : dados;
      } else {
        // Fallback para payload antigo somente de entregador (plano)
        const payloadEntregador = (dados && dados.entregador) ? dados.entregador : dados;
        dadosParaEnvio = isEdicao 
          ? { ...payloadEntregador, codigo: entregador.codigo }
          : payloadEntregador;
      }
      
      const response = await fetch(url, {
        method,
        headers: {
          'Content-Type': 'application/json',
        },
        body: JSON.stringify(dadosParaEnvio),
      });

      const result = await response.json();

      if (response.ok) {
        const mensagem = isEdicao ? 'Entregador atualizado com sucesso!' : 'Entregador cadastrado com sucesso!';
        showSuccess(mensagem);
        if (onSucesso) {
          onSucesso();
        }
      } else {
        const mensagemErro = isEdicao ? 'Erro ao atualizar entregador' : 'Erro ao cadastrar entregador';
        showError(result.error || mensagemErro);
      }
    } catch (error) {
      console.error('Erro ao processar entregador:', error);
      showError('Erro interno do servidor');
    } finally {
      setIsLoading(false);
    }
  };

  return (
    <div className="container mx-auto px-4 py-6">
      <FormularioEntregador
        onSubmit={handleSubmit}
        onCancel={onCancel}
        isLoading={isLoading}
        entregador={entregador}
      />
    </div>
  );
}