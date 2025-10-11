'use client';

import React, { useState, useEffect } from 'react';
import { ArrowLeft } from 'lucide-react';
import { useToast } from '@/contexts/ToastContext';
import FormularioEstabelecimento from './FormularioEstabelecimento';

interface Estabelecimento {
  codigo: string; // Mudando de number para string para suportar UUID
  tipo_estabelecimento: string;
  nome: string;
  cnpj: string;
  endereco?: string;
  bairro?: string;
  cep?: string;
  cidade?: string;
  uf: string;
  telefone?: string;
  email?: string;
  nome_proprietario?: string;
  data_criacao: string;
}

interface EdicaoEstabelecimentoProps {
  estabelecimento: Estabelecimento;
  onVoltar: () => void;
  onSucesso?: () => void;
}

interface Notification {
  type: 'success' | 'error';
  message: string;
}

export default function EdicaoEstabelecimento({ 
  estabelecimento, 
  onVoltar, 
  onSucesso 
}: EdicaoEstabelecimentoProps) {
  const { showSuccess, showError } = useToast();
  const [isLoading, setIsLoading] = useState(false);
  const [dadosIniciais, setDadosIniciais] = useState<any>(null);

  useEffect(() => {
    const buscarDadosCompletos = async () => {
      try {
        // Buscar dados completos do estabelecimento via API
        const response = await fetch(`/api/estabelecimentos/${estabelecimento.codigo}`);
        const result = await response.json();
        
        if (response.ok && result.success) {
          const dadosCompletos = result.data;
          
          // Preparar dados iniciais para o formulário com todos os campos
          const dados = {
            tipo_estabelecimento: dadosCompletos.tipo_estabelecimento || '',
            nome: dadosCompletos.nome || '',
            cnpj: dadosCompletos.cnpj || '',
            endereco: dadosCompletos.endereco || '',
            numero: dadosCompletos.numero || '',
            bairro: dadosCompletos.bairro || '',
            cep: dadosCompletos.cep || '',
            cidade: dadosCompletos.cidade || '',
            uf: dadosCompletos.uf || '',
            complemento: dadosCompletos.complemento || '',
            telefone: dadosCompletos.telefone || '',
            email: dadosCompletos.email || '',
            nome_proprietario: dadosCompletos.nome_proprietario || '',
            // Campos das etapas 2 e 3 que estavam faltando
            whatsapp_proprietario: dadosCompletos.whatsapp_proprietario || '',
            whatsapp_cozinha: dadosCompletos.whatsapp_cozinha || '',
            nome_atendente_ia: dadosCompletos.nome_atendente_ia || '',
            whatsapp_atendente_ia: dadosCompletos.whatsapp_atendente_ia || '',
            instance: dadosCompletos.instance || '',
            serverurl: dadosCompletos.serverurl || '',
            apikey: dadosCompletos.apikey || ''
          };
          
          setDadosIniciais(dados);
        } else {
          // Fallback para dados básicos se a API falhar
          const dados = {
            tipo_estabelecimento: estabelecimento.tipo_estabelecimento || '',
            nome: estabelecimento.nome || '',
            cnpj: estabelecimento.cnpj || '',
            endereco: estabelecimento.endereco || '',
            bairro: estabelecimento.bairro || '',
            cep: estabelecimento.cep || '',
            cidade: estabelecimento.cidade || '',
            uf: estabelecimento.uf || '',
            telefone: estabelecimento.telefone || '',
            email: estabelecimento.email || '',
            nome_proprietario: estabelecimento.nome_proprietario || '',
            // Campos adicionais vazios
            numero: '',
            complemento: '',
            whatsapp_proprietario: '',
            whatsapp_cozinha: '',
            nome_atendente_ia: '',
            whatsapp_atendente_ia: '',
            instance: '',
            serverurl: '',
            apikey: ''
          };
          
          setDadosIniciais(dados);
        }
      } catch (error) {
        console.error('Erro ao buscar dados completos:', error);
        // Fallback para dados básicos em caso de erro
        const dados = {
          tipo_estabelecimento: estabelecimento.tipo_estabelecimento || '',
          nome: estabelecimento.nome || '',
          cnpj: estabelecimento.cnpj || '',
          endereco: estabelecimento.endereco || '',
          bairro: estabelecimento.bairro || '',
          cep: estabelecimento.cep || '',
          cidade: estabelecimento.cidade || '',
          uf: estabelecimento.uf || '',
          telefone: estabelecimento.telefone || '',
          email: estabelecimento.email || '',
          nome_proprietario: estabelecimento.nome_proprietario || '',
          // Campos adicionais vazios
          numero: '',
          complemento: '',
          whatsapp_proprietario: '',
          whatsapp_cozinha: '',
          nome_atendente_ia: '',
          whatsapp_atendente_ia: '',
          instance: '',
          serverurl: '',
          apikey: ''
        };
        
        setDadosIniciais(dados);
      }
    };

    buscarDadosCompletos();
  }, [estabelecimento]);

  const handleSubmit = async (dados: any) => {
    setIsLoading(true);
    
    try {
      console.log('Dados sendo enviados para edição:', dados);
      
      const response = await fetch(`/api/estabelecimentos/${estabelecimento.codigo}`, {
        method: 'PUT',
        headers: {
          'Content-Type': 'application/json',
        },
        body: JSON.stringify(dados),
      });

      const result = await response.json();
      console.log('Resposta da API:', result);
      console.log('Status da resposta:', response.status);
      console.log('Response OK:', response.ok);

      if (response.ok && result.success) {
        showSuccess(
          'Estabelecimento atualizado com sucesso!',
          `Os dados de "${estabelecimento.nome}" foram atualizados.`
        );
        
        // Chamar callback de sucesso e voltar após um delay
        setTimeout(() => {
          if (onSucesso) onSucesso();
          onVoltar();
        }, 2000);
      } else {
        console.error('Erro da API:', result);
        console.error('Status HTTP:', response.status);
        showError(
          'Erro ao atualizar estabelecimento',
          result.message || 'Ocorreu um erro inesperado ao atualizar o estabelecimento.'
        );
      }
    } catch (error) {
      console.error('Erro ao atualizar estabelecimento:', error);
      showError(
        'Erro interno do servidor',
        'Não foi possível conectar com o servidor. Tente novamente.'
      );
    } finally {
      setIsLoading(false);
    }
  };

  const handleCancel = () => {
    onVoltar();
  };

  if (!dadosIniciais) {
    return (
      <div className="flex items-center justify-center h-64">
        <div className="animate-spin rounded-full h-8 w-8 border-b-2 border-blue-600"></div>
      </div>
    );
  }

  return (
    <div className="space-y-6">
      {/* Header */}
      <div className="flex items-center justify-between mb-6">
        <button
          onClick={onVoltar}
          className="flex items-center space-x-2 text-gray-600 dark:text-gray-400 hover:text-gray-800 dark:hover:text-gray-200 transition-colors"
        >
          <ArrowLeft size={20} />
          <span>Voltar para listagem</span>
        </button>
      </div>

      <div className="bg-white dark:bg-gray-800 rounded-lg shadow-sm border border-gray-200 dark:border-gray-700 p-6">
        <div className="mb-6">
          <h1 className="text-2xl font-bold text-gray-900 dark:text-white">
            Editar Estabelecimento
          </h1>
          <p className="text-gray-600 dark:text-gray-400 mt-2">
            Editando: <span className="font-semibold">{estabelecimento.nome}</span>
          </p>
          
          {/* Aviso sobre usuário administrador */}
          {!estabelecimento.email && (
            <div className="mt-4 p-3 bg-yellow-50 dark:bg-yellow-900/20 border border-yellow-200 dark:border-yellow-700 rounded-lg">
              <p className="text-sm text-yellow-800 dark:text-yellow-200">
                ⚠️ Este estabelecimento não possui email cadastrado. Adicione um email para poder criar o usuário administrador.
              </p>
            </div>
          )}
        </div>

        {/* Formulário de Edição */}
        <FormularioEstabelecimento
          onSubmit={handleSubmit}
          onCancel={handleCancel}
          loading={isLoading}
          dadosIniciais={dadosIniciais}
          modoEdicao={true}
        />
      </div>
    </div>
  );
}