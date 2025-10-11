'use client';

import React, { useState } from 'react';
import { useRouter } from 'next/navigation';
import { ArrowLeft, CheckCircle, AlertCircle } from 'lucide-react';
import FormularioProduto from '@/components/Produtos/FormularioProduto';
import { useAuth } from '@/contexts/AuthContext';

export default function CadastrarProduto() {
  const router = useRouter();
  const { usuario: usuarioLogado } = useAuth();
  const [loading, setLoading] = useState(false);
  const [message, setMessage] = useState<{type: 'success' | 'error', text: string} | null>(null);

  const handleSubmit = async (dadosProduto: any) => {
    if (!usuarioLogado?.estabelecimento?.codigo) {
      setMessage({
        type: 'error',
        text: 'Erro: Estabelecimento não identificado. Faça login novamente.'
      });
      return;
    }

    setLoading(true);
    setMessage(null);

    try {
      // Adicionar o código do estabelecimento aos dados
      const dadosCompletos = {
        ...dadosProduto,
        codigo_estabelecimento: usuarioLogado.estabelecimento.codigo
      };

      console.log('Dados do produto a serem enviados:', dadosCompletos);

      const response = await fetch('/api/produtos', {
        method: 'POST',
        headers: {
          'Content-Type': 'application/json',
        },
        body: JSON.stringify(dadosCompletos),
      });

      const result = await response.json();

      if (response.ok) {
        setMessage({
          type: 'success',
          text: 'Produto cadastrado com sucesso!'
        });

        // Redirecionar após 2 segundos
        setTimeout(() => {
          router.push('/produtos/listar');
        }, 2000);
      } else {
        throw new Error(result.error || 'Erro ao cadastrar produto');
      }
    } catch (error) {
      console.error('Erro ao cadastrar produto:', error);
      setMessage({
        type: 'error',
        text: error instanceof Error ? error.message : 'Erro interno do servidor'
      });
    } finally {
      setLoading(false);
    }
  };

  const handleCancel = () => {
    router.push('/produtos/listar');
  };

  const handleVoltar = () => {
    router.push('/produtos/listar');
  };

  return (
    <div className="min-h-screen bg-gray-50 py-8">
      <div className="max-w-4xl mx-auto px-4 sm:px-6 lg:px-8">
        {/* Header */}
        <div className="mb-8">
          <button
            onClick={handleVoltar}
            className="flex items-center text-gray-600 hover:text-gray-800 transition-colors mb-4"
          >
            <ArrowLeft className="h-5 w-5 mr-2" />
            Voltar para Lista
          </button>
          
          <div className="bg-white rounded-lg shadow-sm p-6 border-l-4 border-green-500">
            <h1 className="text-3xl font-bold text-gray-900 mb-2">
              Cadastrar Produto
            </h1>
            <p className="text-gray-600">
              Adicione um novo produto ao seu estabelecimento
            </p>
            
            {usuarioLogado?.estabelecimento && (
              <div className="mt-4 inline-flex items-center px-3 py-1 rounded-full text-sm font-medium bg-blue-100 text-blue-800">
                Estabelecimento: {usuarioLogado.estabelecimento.nome}
              </div>
            )}
          </div>
        </div>

        {/* Mensagens de Feedback */}
        {message && (
          <div className={`mb-6 p-4 rounded-lg flex items-center ${
            message.type === 'success' 
              ? 'bg-green-50 border border-green-200 text-green-800' 
              : 'bg-red-50 border border-red-200 text-red-800'
          }`}>
            {message.type === 'success' ? (
              <CheckCircle className="h-5 w-5 mr-3 flex-shrink-0" />
            ) : (
              <AlertCircle className="h-5 w-5 mr-3 flex-shrink-0" />
            )}
            <span>{message.text}</span>
          </div>
        )}

        {/* Formulário */}
        <FormularioProduto
          onSubmit={handleSubmit}
          onCancel={handleCancel}
          loading={loading}
        />

        {/* Informações Adicionais */}
        <div className="mt-8 bg-white rounded-lg shadow-sm p-6">
          <h3 className="text-lg font-semibold text-gray-900 mb-4">
            Informações Importantes
          </h3>
          
          <div className="grid grid-cols-1 md:grid-cols-2 gap-6">
            <div>
              <h4 className="font-medium text-gray-800 mb-2">Campos Obrigatórios</h4>
              <ul className="text-sm text-gray-600 space-y-1">
                <li>• Nome do produto</li>
                <li>• Preço</li>
                <li>• Estoque atual</li>
                <li>• Estoque mínimo</li>
              </ul>
            </div>
            
            <div>
              <h4 className="font-medium text-gray-800 mb-2">Dicas</h4>
              <ul className="text-sm text-gray-600 space-y-1">
                <li>• Use descrições claras e atrativas</li>
                <li>• Defina um estoque mínimo para controle</li>
                <li>• Adicione uma imagem para melhor apresentação</li>
                <li>• Categorize seus produtos para organização</li>
              </ul>
            </div>
          </div>
        </div>
      </div>
    </div>
  );
}