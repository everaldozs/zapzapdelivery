'use client';

import React, { useState, useEffect } from 'react';
import { Tag, FileText, ToggleLeft, ToggleRight } from 'lucide-react';
import { useAuth } from '@/contexts/AuthContext';

interface FormularioCategoriaProps {
  onSubmit: (dados: any) => void;
  onCancel?: () => void;
  loading?: boolean;
  isLoading?: boolean;
  categoria?: any;
}

export default function FormularioCategoria({ 
  onSubmit, 
  onCancel,
  loading = false,
  isLoading = false,
  categoria = null
}: FormularioCategoriaProps) {
  const { usuario: usuarioLogado } = useAuth();
  const [formData, setFormData] = useState({
    nome: '',
    descricao: '',
    ativa: true
  });

  const [errors, setErrors] = useState<{[key: string]: string}>({});

  useEffect(() => {
    if (categoria) {
      setFormData({
        nome: categoria.nome || '',
        descricao: categoria.descricao || '',
        ativa: categoria.ativa !== undefined ? categoria.ativa : true
      });
    }
  }, [categoria]);

  const handleInputChange = (e: React.ChangeEvent<HTMLInputElement | HTMLTextAreaElement>) => {
    const { name, value } = e.target;
    setFormData(prev => ({
      ...prev,
      [name]: value
    }));
    
    // Limpar erro do campo quando o usuário começar a digitar
    if (errors[name]) {
      setErrors(prev => ({
        ...prev,
        [name]: ''
      }));
    }
  };

  const handleToggleAtivo = () => {
    setFormData(prev => ({
      ...prev,
      ativa: !prev.ativa
    }));
  };

  const validateForm = () => {
    const newErrors: {[key: string]: string} = {};

    if (!formData.nome.trim()) {
      newErrors.nome = 'Nome da categoria é obrigatório';
    } else if (formData.nome.trim().length < 2) {
      newErrors.nome = 'Nome deve ter pelo menos 2 caracteres';
    } else if (formData.nome.trim().length > 100) {
      newErrors.nome = 'Nome deve ter no máximo 100 caracteres';
    }

    if (formData.descricao && formData.descricao.length > 500) {
      newErrors.descricao = 'Descrição deve ter no máximo 500 caracteres';
    }

    setErrors(newErrors);
    return Object.keys(newErrors).length === 0;
  };

  const handleSubmit = (e: React.FormEvent) => {
    e.preventDefault();
    
    if (!validateForm()) {
      return;
    }

    const dadosSubmissao = {
      nome: formData.nome.trim(),
      descricao: formData.descricao.trim() || null,
      ativa: formData.ativa
    };

    onSubmit(dadosSubmissao);
  };

  const isFormLoading = loading || isLoading;

  return (
    <div className="bg-white rounded-lg shadow-md p-6">
      <div className="mb-6">
        <h2 className="text-2xl font-bold text-gray-800 mb-2">
          {categoria ? 'Editar Categoria' : 'Nova Categoria'}
        </h2>
        <p className="text-gray-600">
          {categoria 
            ? 'Atualize as informações da categoria' 
            : 'Preencha os dados para cadastrar uma nova categoria'
          }
        </p>
      </div>

      <form onSubmit={handleSubmit} className="space-y-6">
        {/* Nome da Categoria */}
        <div>
          <label htmlFor="nome" className="block text-sm font-medium text-gray-700 mb-2">
            Nome da Categoria *
          </label>
          <div className="relative">
            <div className="absolute inset-y-0 left-0 pl-3 flex items-center pointer-events-none">
              <Tag className="h-5 w-5 text-gray-400" />
            </div>
            <input
              type="text"
              id="nome"
              name="nome"
              value={formData.nome}
              onChange={handleInputChange}
              className={`block w-full pl-10 pr-3 py-2 border rounded-lg focus:ring-2 focus:ring-green-500 focus:border-green-500 transition-colors ${
                errors.nome ? 'border-red-500' : 'border-gray-300'
              }`}
              placeholder="Ex: Hambúrgueres, Bebidas, Sobremesas..."
              disabled={isFormLoading}
              maxLength={100}
            />
          </div>
          {errors.nome && (
            <p className="mt-1 text-sm text-red-600">{errors.nome}</p>
          )}
        </div>

        {/* Descrição */}
        <div>
          <label htmlFor="descricao" className="block text-sm font-medium text-gray-700 mb-2">
            Descrição
          </label>
          <div className="relative">
            <div className="absolute top-3 left-3 pointer-events-none">
              <FileText className="h-5 w-5 text-gray-400" />
            </div>
            <textarea
              id="descricao"
              name="descricao"
              value={formData.descricao}
              onChange={handleInputChange}
              rows={3}
              className={`block w-full pl-10 pr-3 py-2 border rounded-lg focus:ring-2 focus:ring-green-500 focus:border-green-500 transition-colors resize-none ${
                errors.descricao ? 'border-red-500' : 'border-gray-300'
              }`}
              placeholder="Descrição opcional da categoria..."
              disabled={isFormLoading}
              maxLength={500}
            />
          </div>
          {errors.descricao && (
            <p className="mt-1 text-sm text-red-600">{errors.descricao}</p>
          )}
          <p className="mt-1 text-sm text-gray-500">
            {formData.descricao.length}/500 caracteres
          </p>
        </div>

        {/* Status Ativo */}
        <div>
          <label className="block text-sm font-medium text-gray-700 mb-2">
            Status
          </label>
          <div className="flex items-center space-x-3">
            <button
              type="button"
              onClick={handleToggleAtivo}
              disabled={isFormLoading}
              className={`flex items-center space-x-2 px-4 py-2 rounded-lg border transition-colors ${
                formData.ativa
                  ? 'bg-green-50 border-green-200 text-green-700'
                  : 'bg-gray-50 border-gray-200 text-gray-700'
              } ${isFormLoading ? 'opacity-50 cursor-not-allowed' : 'hover:bg-opacity-80'}`}
            >
              {formData.ativa ? (
                <ToggleRight className="h-5 w-5 text-green-600" />
              ) : (
                <ToggleLeft className="h-5 w-5 text-gray-400" />
              )}
              <span className="font-medium">
                {formData.ativa ? 'Ativo' : 'Inativo'}
              </span>
            </button>
          </div>
          <p className="mt-1 text-sm text-gray-500">
            {formData.ativa 
              ? 'A categoria estará disponível para uso' 
              : 'A categoria ficará oculta e não poderá ser usada'
            }
          </p>
        </div>

        {/* Informações do Estabelecimento */}
        {usuarioLogado?.estabelecimento && (
          <div className="bg-blue-50 border border-blue-200 rounded-lg p-4">
            <h3 className="text-sm font-medium text-blue-800 mb-1">
              Estabelecimento
            </h3>
            <p className="text-sm text-blue-600">
              Esta categoria será criada para: <strong>{usuarioLogado.estabelecimento.nome}</strong>
            </p>
          </div>
        )}

        {/* Botões */}
        <div className="flex flex-col sm:flex-row gap-3 pt-6 border-t border-gray-200 sm:justify-end">
          {onCancel && (
            <button
              type="button"
              onClick={onCancel}
              disabled={isFormLoading}
              className="px-6 py-3 bg-gray-600 text-white font-medium rounded-lg hover:bg-gray-700 focus:ring-2 focus:ring-gray-500 focus:ring-offset-2 transition-colors disabled:opacity-50 disabled:cursor-not-allowed"
            >
              Cancelar
            </button>
          )}

          <button
            type="submit"
            disabled={isFormLoading}
            style={{ backgroundColor: '#22C55E' }}
            className="px-6 py-3 text-white font-medium rounded-lg hover:bg-green-600 focus:ring-2 focus:ring-green-500 focus:ring-offset-2 transition-colors disabled:opacity-50 disabled:cursor-not-allowed"
            onMouseEnter={(e) => {
              if (!isFormLoading) {
                e.currentTarget.style.backgroundColor = '#16A34A';
              }
            }}
            onMouseLeave={(e) => {
              if (!isFormLoading) {
                e.currentTarget.style.backgroundColor = '#22C55E';
              }
            }}
          >
            {isFormLoading ? (
              <div className="flex items-center justify-center">
                <div className="animate-spin rounded-full h-5 w-5 border-b-2 border-white mr-2"></div>
                {categoria ? 'Atualizando...' : 'Cadastrando...'}
              </div>
            ) : (
              categoria ? 'Atualizar Categoria' : 'Cadastrar Categoria'
            )}
          </button>
        </div>
      </form>
    </div>
  );
}