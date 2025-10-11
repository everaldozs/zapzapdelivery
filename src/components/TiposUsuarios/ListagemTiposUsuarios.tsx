'use client';

import React, { useState, useEffect } from 'react';
import { 
  Search, 
  Plus, 
  Edit, 
  Trash2, 
  Filter, 
  RefreshCw,
  AlertTriangle,
  Calendar,
  User
} from 'lucide-react';

interface TipoUsuario {
  codigo: string;
  tipo: string;
  descricao?: string;
  data_criacao: string;
  data_ultima_alteracao: string;
}

interface ListagemTiposUsuariosProps {
  onEdit: (tipoUsuario: TipoUsuario) => void;
  onDelete: (codigo: string, tipo: string) => void;
  onNew: () => void;
  isAdmin: boolean;
}

export default function ListagemTiposUsuarios({
  onEdit,
  onDelete,
  onNew,
  isAdmin
}: ListagemTiposUsuariosProps) {
  const [tiposUsuarios, setTiposUsuarios] = useState<TipoUsuario[]>([]);
  const [filtro, setFiltro] = useState('');
  const [isLoading, setIsLoading] = useState(true);
  const [error, setError] = useState('');
  const [showDeleteModal, setShowDeleteModal] = useState<{
    show: boolean;
    codigo: string;
    tipo: string;
  }>({ show: false, codigo: '', tipo: '' });

  const carregarTiposUsuarios = async () => {
    try {
      setIsLoading(true);
      setError('');

      const url = filtro 
        ? `/api/tipos-usuarios?filtro=${encodeURIComponent(filtro)}`
        : '/api/tipos-usuarios';

      const response = await fetch(url);
      const data = await response.json();

      if (!response.ok) {
        throw new Error(data.error || 'Erro ao carregar tipos de usuários');
      }

      setTiposUsuarios(data.tipos || []);
    } catch (error) {
      console.error('Erro ao carregar tipos de usuários:', error);
      setError(error instanceof Error ? error.message : 'Erro desconhecido');
    } finally {
      setIsLoading(false);
    }
  };

  useEffect(() => {
    carregarTiposUsuarios();
  }, []);

  const handleFiltroChange = (e: React.ChangeEvent<HTMLInputElement>) => {
    setFiltro(e.target.value);
  };

  const handleFiltroSubmit = (e: React.FormEvent) => {
    e.preventDefault();
    carregarTiposUsuarios();
  };

  const handleDelete = async (codigo: string) => {
    try {
      const response = await fetch(`/api/tipos-usuarios/${codigo}`, {
        method: 'DELETE',
      });

      const data = await response.json();

      if (!response.ok) {
        throw new Error(data.error || 'Erro ao excluir tipo de usuário');
      }

      // Remover da lista local
      setTiposUsuarios(prev => prev.filter(tipo => tipo.codigo !== codigo));
      setShowDeleteModal({ show: false, codigo: '', tipo: '' });
      
      // Callback para o componente pai
      onDelete(codigo, showDeleteModal.tipo);
    } catch (error) {
      console.error('Erro ao excluir tipo de usuário:', error);
      alert(error instanceof Error ? error.message : 'Erro ao excluir tipo de usuário');
    }
  };

  const formatDate = (dateString: string) => {
    return new Date(dateString).toLocaleDateString('pt-BR', {
      day: '2-digit',
      month: '2-digit',
      year: 'numeric',
      hour: '2-digit',
      minute: '2-digit'
    });
  };

  if (error) {
    return (
      <div className="bg-white dark:bg-gray-800 rounded-lg shadow-sm border border-gray-200 dark:border-gray-700 p-6">
        <div className="flex items-center justify-center text-red-600 dark:text-red-400">
          <AlertTriangle size={24} className="mr-2" />
          <span>{error}</span>
        </div>
        <div className="mt-4 text-center">
          <button
            onClick={carregarTiposUsuarios}
            className="px-4 py-2 text-sm font-medium text-blue-600 hover:text-blue-700 dark:text-blue-400 dark:hover:text-blue-300"
          >
            Tentar novamente
          </button>
        </div>
      </div>
    );
  }

  return (
    <div className="bg-white dark:bg-gray-800 rounded-lg shadow-sm border border-gray-200 dark:border-gray-700">
      {/* Cabeçalho */}
      <div className="px-6 py-4 border-b border-gray-200 dark:border-gray-700">
        <div className="flex justify-between items-center">
          <div>
            <h2 className="text-xl font-semibold text-gray-900 dark:text-white">
              Tipos de Usuários
            </h2>
            <p className="text-sm text-gray-600 dark:text-gray-400 mt-1">
              Gerencie os tipos de usuários do sistema
            </p>
          </div>
          {isAdmin && (
            <button
              onClick={onNew}
              className="px-4 py-2 text-sm font-medium border border-transparent rounded-lg focus:ring-2 focus:ring-green-500 focus:border-green-500 transition-colors"
              style={{ backgroundColor: '#00A63E', color: '#ffffff' }}
            >
              <Plus size={16} className="inline mr-2" />
              Novo Tipo
            </button>
          )}
        </div>
      </div>

      {/* Filtros */}
      <div className="px-6 py-4 border-b border-gray-200 dark:border-gray-700 bg-gray-50 dark:bg-gray-700/50">
        <form onSubmit={handleFiltroSubmit} className="flex gap-4">
          <div className="flex-1">
            <div className="relative">
              <Search size={20} className="absolute left-3 top-1/2 transform -translate-y-1/2 text-gray-400" />
              <input
                type="text"
                value={filtro}
                onChange={handleFiltroChange}
                placeholder="Buscar por tipo ou descrição..."
                className="w-full pl-10 pr-4 py-2 border border-gray-300 dark:border-gray-600 rounded-lg focus:ring-2 focus:ring-blue-500 focus:border-blue-500 dark:bg-gray-700 dark:text-white"
              />
            </div>
          </div>
          <button
            type="submit"
            disabled={isLoading}
            className="px-4 py-2 text-sm font-medium border rounded-lg disabled:opacity-50 disabled:cursor-not-allowed transition-colors"
            style={{ backgroundColor: '#616262', color: '#ffffff', borderColor: '#616262' }}
          >
            <Filter size={16} className="inline mr-2" />
            Filtrar
          </button>
          <button
            type="button"
            onClick={carregarTiposUsuarios}
            disabled={isLoading}
            className="px-4 py-2 text-sm font-medium border rounded-lg disabled:opacity-50 disabled:cursor-not-allowed transition-colors"
            style={{ backgroundColor: '#DBFCE7', color: '#065f46', borderColor: '#DBFCE7' }}
          >
            <RefreshCw size={16} className={`inline mr-2 ${isLoading ? 'animate-spin' : ''}`} />
            Atualizar
          </button>
        </form>
      </div>

      {/* Lista */}
      <div className="overflow-x-auto">
        {isLoading ? (
          <div className="flex items-center justify-center py-12">
            <div className="flex items-center text-gray-600 dark:text-gray-400">
              <RefreshCw size={20} className="animate-spin mr-2" />
              Carregando tipos de usuários...
            </div>
          </div>
        ) : tiposUsuarios.length === 0 ? (
          <div className="flex flex-col items-center justify-center py-12 text-gray-500 dark:text-gray-400">
            <User size={48} className="mb-4 opacity-50" />
            <p className="text-lg font-medium">Nenhum tipo de usuário encontrado</p>
            <p className="text-sm mt-1">
              {filtro ? 'Tente ajustar os filtros de busca' : 'Comece criando um novo tipo de usuário'}
            </p>
          </div>
        ) : (
          <table className="w-full">
            <thead className="bg-gray-50 dark:bg-gray-700/50">
              <tr>
                <th className="px-6 py-3 text-left text-xs font-medium text-gray-500 dark:text-gray-400 uppercase tracking-wider">
                  Tipo
                </th>
                <th className="px-6 py-3 text-left text-xs font-medium text-gray-500 dark:text-gray-400 uppercase tracking-wider">
                  Descrição
                </th>
                <th className="px-6 py-3 text-left text-xs font-medium text-gray-500 dark:text-gray-400 uppercase tracking-wider">
                  Data Criação
                </th>
                <th className="px-6 py-3 text-left text-xs font-medium text-gray-500 dark:text-gray-400 uppercase tracking-wider">
                  Última Alteração
                </th>
                {isAdmin && (
                  <th className="px-6 py-3 text-right text-xs font-medium text-gray-500 dark:text-gray-400 uppercase tracking-wider">
                    Ações
                  </th>
                )}
              </tr>
            </thead>
            <tbody className="bg-white dark:bg-gray-800 divide-y divide-gray-200 dark:divide-gray-700">
              {tiposUsuarios.map((tipo) => (
                <tr key={tipo.codigo} className="hover:bg-gray-50 dark:hover:bg-gray-700/50">
                  <td className="px-6 py-4 whitespace-nowrap">
                    <div className="text-sm font-medium text-gray-900 dark:text-white">
                      {tipo.tipo}
                    </div>
                  </td>
                  <td className="px-6 py-4">
                    <div className="text-sm text-gray-600 dark:text-gray-400 max-w-xs truncate">
                      {tipo.descricao || '-'}
                    </div>
                  </td>
                  <td className="px-6 py-4 whitespace-nowrap">
                    <div className="flex items-center text-sm text-gray-600 dark:text-gray-400">
                      <Calendar size={14} className="mr-1" />
                      {formatDate(tipo.data_criacao)}
                    </div>
                  </td>
                  <td className="px-6 py-4 whitespace-nowrap">
                    <div className="flex items-center text-sm text-gray-600 dark:text-gray-400">
                      <Calendar size={14} className="mr-1" />
                      {formatDate(tipo.data_ultima_alteracao)}
                    </div>
                  </td>
                  {isAdmin && (
                    <td className="px-6 py-4 whitespace-nowrap text-right text-sm font-medium">
                      <div className="flex justify-end space-x-2">
                        <button
                          onClick={() => onEdit(tipo)}
                          className="p-1 rounded transition-colors"
                          style={{ backgroundColor: '#DBFCE7', color: '#065f46' }}
                          title="Editar"
                        >
                          <Edit size={16} />
                        </button>
                        <button
                          onClick={() => setShowDeleteModal({ 
                            show: true, 
                            codigo: tipo.codigo, 
                            tipo: tipo.tipo 
                          })}
                          className="text-red-600 hover:text-red-700 dark:text-red-400 dark:hover:text-red-300 p-1 rounded transition-colors"
                          title="Excluir"
                        >
                          <Trash2 size={16} />
                        </button>
                      </div>
                    </td>
                  )}
                </tr>
              ))}
            </tbody>
          </table>
        )}
      </div>

      {/* Modal de Confirmação de Exclusão */}
      {showDeleteModal.show && (
        <div className="fixed inset-0 bg-black bg-opacity-50 flex items-center justify-center z-50">
          <div className="bg-white dark:bg-gray-800 rounded-lg shadow-xl max-w-md w-full mx-4">
            <div className="p-6">
              <div className="flex items-center mb-4">
                <AlertTriangle size={24} className="text-red-600 mr-3" />
                <h3 className="text-lg font-semibold text-gray-900 dark:text-white">
                  Confirmar Exclusão
                </h3>
              </div>
              <p className="text-gray-600 dark:text-gray-400 mb-6">
                Tem certeza que deseja excluir o tipo de usuário <strong>"{showDeleteModal.tipo}"</strong>? 
                Esta ação não pode ser desfeita.
              </p>
              <div className="flex justify-end space-x-3">
                <button
                  onClick={() => setShowDeleteModal({ show: false, codigo: '', tipo: '' })}
                  className="px-4 py-2 text-sm font-medium text-gray-700 dark:text-gray-300 bg-white dark:bg-gray-700 border border-gray-300 dark:border-gray-600 rounded-lg hover:bg-gray-50 dark:hover:bg-gray-600 transition-colors"
                >
                  Cancelar
                </button>
                <button
                  onClick={() => handleDelete(showDeleteModal.codigo)}
                  className="px-4 py-2 text-sm font-medium text-white bg-red-600 border border-transparent rounded-lg hover:bg-red-700 focus:ring-2 focus:ring-red-500 focus:border-red-500 transition-colors"
                >
                  Excluir
                </button>
              </div>
            </div>
          </div>
        </div>
      )}
    </div>
  );
}