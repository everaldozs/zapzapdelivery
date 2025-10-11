'use client';

import React, { useState, useEffect } from 'react';
import { Save, X, AlertCircle } from 'lucide-react';

interface TipoUsuario {
  codigo?: string;
  tipo: string;
  descricao?: string;
}

interface FormularioTipoUsuarioProps {
  tipoUsuario?: TipoUsuario | null;
  onSave: (tipoUsuario: TipoUsuario) => void;
  onCancel: () => void;
  isLoading?: boolean;
}

export default function FormularioTipoUsuario({
  tipoUsuario,
  onSave,
  onCancel,
  isLoading = false
}: FormularioTipoUsuarioProps) {
  const [formData, setFormData] = useState<TipoUsuario>({
    tipo: '',
    descricao: ''
  });
  const [errors, setErrors] = useState<{ [key: string]: string }>({});

  useEffect(() => {
    if (tipoUsuario) {
      setFormData({
        codigo: tipoUsuario.codigo,
        tipo: tipoUsuario.tipo || '',
        descricao: tipoUsuario.descricao || ''
      });
    } else {
      setFormData({
        tipo: '',
        descricao: ''
      });
    }
    setErrors({});
  }, [tipoUsuario]);

  const validateForm = (): boolean => {
    const newErrors: { [key: string]: string } = {};

    if (!formData.tipo.trim()) {
      newErrors.tipo = 'Tipo é obrigatório';
    } else if (formData.tipo.trim().length < 2) {
      newErrors.tipo = 'Tipo deve ter pelo menos 2 caracteres';
    } else if (formData.tipo.trim().length > 60) {
      newErrors.tipo = 'Tipo deve ter no máximo 60 caracteres';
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

    const dadosParaSalvar = {
      ...formData,
      tipo: formData.tipo.trim(),
      descricao: formData.descricao?.trim() || ''
    };

    onSave(dadosParaSalvar);
  };

  const handleInputChange = (field: keyof TipoUsuario, value: string) => {
    setFormData(prev => ({
      ...prev,
      [field]: value
    }));

    // Limpar erro do campo quando o usuário começar a digitar
    if (errors[field]) {
      setErrors(prev => ({
        ...prev,
        [field]: ''
      }));
    }
  };

  const isEditing = !!tipoUsuario?.codigo;

  return (
    <div className="bg-white dark:bg-gray-800 rounded-lg shadow-sm border border-gray-200 dark:border-gray-700">
      <div className="px-6 py-4 border-b border-gray-200 dark:border-gray-700">
        <h2 className="text-xl font-semibold text-gray-900 dark:text-white">
          {isEditing ? 'Editar Tipo de Usuário' : 'Cadastrar Tipo de Usuário'}
        </h2>
        <p className="text-sm text-gray-600 dark:text-gray-400 mt-1">
          {isEditing 
            ? 'Atualize as informações do tipo de usuário' 
            : 'Preencha os dados para criar um novo tipo de usuário'
          }
        </p>
      </div>

      <form onSubmit={handleSubmit} className="p-6 space-y-6">
        {/* Campo Tipo */}
        <div>
          <label htmlFor="tipo" className="block text-sm font-medium text-gray-700 dark:text-gray-300 mb-2">
            Tipo <span className="text-red-500">*</span>
          </label>
          <input
            type="text"
            id="tipo"
            value={formData.tipo}
            onChange={(e) => handleInputChange('tipo', e.target.value)}
            className={`w-full px-3 py-2 border rounded-lg focus:ring-2 focus:ring-blue-500 focus:border-blue-500 dark:bg-gray-700 dark:border-gray-600 dark:text-white ${
              errors.tipo ? 'border-red-500' : 'border-gray-300'
            }`}
            placeholder="Ex: Administrador, Funcionário, Cliente..."
            maxLength={60}
            disabled={isLoading}
          />
          {errors.tipo && (
            <div className="flex items-center mt-1 text-sm text-red-600">
              <AlertCircle size={16} className="mr-1" />
              {errors.tipo}
            </div>
          )}
          <div className="text-xs text-gray-500 mt-1">
            {formData.tipo.length}/60 caracteres
          </div>
        </div>

        {/* Campo Descrição */}
        <div>
          <label htmlFor="descricao" className="block text-sm font-medium text-gray-700 dark:text-gray-300 mb-2">
            Descrição
          </label>
          <textarea
            id="descricao"
            value={formData.descricao}
            onChange={(e) => handleInputChange('descricao', e.target.value)}
            rows={4}
            className={`w-full px-3 py-2 border rounded-lg focus:ring-2 focus:ring-blue-500 focus:border-blue-500 dark:bg-gray-700 dark:border-gray-600 dark:text-white resize-none ${
              errors.descricao ? 'border-red-500' : 'border-gray-300'
            }`}
            placeholder="Descreva as responsabilidades e permissões deste tipo de usuário..."
            maxLength={500}
            disabled={isLoading}
          />
          {errors.descricao && (
            <div className="flex items-center mt-1 text-sm text-red-600">
              <AlertCircle size={16} className="mr-1" />
              {errors.descricao}
            </div>
          )}
          <div className="text-xs text-gray-500 mt-1">
            {(formData.descricao || '').length}/500 caracteres
          </div>
        </div>

        {/* Botões */}
        <div className="flex justify-end space-x-3 pt-4 border-t border-gray-200 dark:border-gray-700">
          <button
            type="button"
            onClick={onCancel}
            disabled={isLoading}
            className="px-4 py-2 text-sm font-medium text-gray-700 dark:text-gray-300 bg-white dark:bg-gray-700 border border-gray-300 dark:border-gray-600 rounded-lg hover:bg-gray-50 dark:hover:bg-gray-600 focus:ring-2 focus:ring-gray-500 focus:border-gray-500 disabled:opacity-50 disabled:cursor-not-allowed transition-colors"
          >
            <X size={16} className="inline mr-2" />
            Cancelar
          </button>
          <button
            type="submit"
            disabled={isLoading}
            className="px-4 py-2 text-sm font-medium text-white border border-transparent rounded-lg focus:ring-2 focus:ring-green-500 focus:border-green-500 disabled:opacity-50 disabled:cursor-not-allowed transition-colors"
            style={{ backgroundColor: '#00A63E' }}
            onMouseEnter={(e) => e.currentTarget.style.backgroundColor = '#008A36'}
            onMouseLeave={(e) => e.currentTarget.style.backgroundColor = '#00A63E'}
          >
            {isLoading ? (
              <>
                <div className="inline-block w-4 h-4 mr-2 border-2 border-white border-t-transparent rounded-full animate-spin"></div>
                Salvando...
              </>
            ) : (
              <>
                <Save size={16} className="inline mr-2" />
                {isEditing ? 'Atualizar' : 'Cadastrar'}
              </>
            )}
          </button>
        </div>
      </form>
    </div>
  );
}