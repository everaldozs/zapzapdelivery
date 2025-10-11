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
  User,
  Truck,
  Mail,
  Phone
} from 'lucide-react';

interface Entregador {
  codigo: string;
  nome: string;
  sobrenome: string;
  email: string;
  telefone?: string;
  whatsapp?: string;
  categoria_habilitacao: string;
  tipo_veiculo: string;
  observacoes?: string;
  codigo_estabelecimento: string;
  nome_estabelecimento?: string;
  data_criacao: string;
  data_ultima_alteracao: string;
}

interface ListaEntregadoresProps {
  onEdit: (entregador: Entregador) => void;
  onDelete: (codigo: string, nome: string) => void;
  onNew: () => void;
  isAdmin: boolean;
}

export default function ListaEntregadores({
  onEdit,
  onDelete,
  onNew,
  isAdmin
}: ListaEntregadoresProps) {
  const [entregadores, setEntregadores] = useState<Entregador[]>([]);
  const [filtro, setFiltro] = useState('');
  const [isLoading, setIsLoading] = useState(true);
  const [error, setError] = useState('');
  const [showDeleteModal, setShowDeleteModal] = useState<{
    show: boolean;
    codigo: string;
    nome: string;
  }>({ show: false, codigo: '', nome: '' });

  const carregarEntregadores = async () => {
    try {
      setIsLoading(true);
      setError('');

      const url = filtro 
        ? `/api/entregadores?filtro=${encodeURIComponent(filtro)}`
        : '/api/entregadores';

      const response = await fetch(url);
      const data = await response.json();

      if (!response.ok) {
        throw new Error(data.error || 'Erro ao carregar entregadores');
      }

      setEntregadores(data.entregadores || []);
    } catch (error) {
      console.error('Erro ao carregar entregadores:', error);
      setError(error instanceof Error ? error.message : 'Erro desconhecido');
    } finally {
      setIsLoading(false);
    }
  };

  useEffect(() => {
    carregarEntregadores();
  }, []);

  const handleFiltroChange = (e: React.ChangeEvent<HTMLInputElement>) => {
    setFiltro(e.target.value);
  };

  const handleFiltroSubmit = (e: React.FormEvent) => {
    e.preventDefault();
    carregarEntregadores();
  };

  const handleDelete = async (codigo: string) => {
    try {
      const response = await fetch(`/api/entregadores?codigo=${codigo}`, {
        method: 'DELETE',
      });

      const data = await response.json();

      if (!response.ok) {
        throw new Error(data.error || 'Erro ao excluir entregador');
      }

      // Remover da lista local
      setEntregadores(prev => prev.filter(entregador => entregador.codigo !== codigo));
      setShowDeleteModal({ show: false, codigo: '', nome: '' });
      
      // Callback para o componente pai
      onDelete(codigo, showDeleteModal.nome);
    } catch (error) {
      console.error('Erro ao excluir entregador:', error);
      alert(error instanceof Error ? error.message : 'Erro ao excluir entregador');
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

  const getTipoVeiculoIcon = (tipo?: string | null) => {
    const normalized = (tipo ?? '').toLowerCase();
    switch (normalized) {
      case 'moto':
      case 'motocicleta':
        return '🏍️';
      case 'carro':
      case 'automóvel':
      case 'automovel':
        return '🚗';
      case 'bicicleta':
        return '🚲';
      default:
        return '🚚';
    }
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
            onClick={carregarEntregadores}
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
              Entregadores
            </h2>
            <p className="text-sm text-gray-600 dark:text-gray-400 mt-1">
              Gerencie os entregadores do estabelecimento
            </p>
          </div>
          {isAdmin && (
            <button
              onClick={onNew}
              className="px-4 py-2 text-sm font-medium border border-transparent rounded-lg focus:ring-2 focus:ring-green-500 focus:border-green-500 transition-colors"
              style={{ backgroundColor: '#00A63E', color: '#ffffff' }}
            >
              <Plus size={16} className="inline mr-2" />
              Novo Entregador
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
                placeholder="Buscar por nome, email ou tipo de veículo..."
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
            onClick={carregarEntregadores}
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
              Carregando entregadores...
            </div>
          </div>
        ) : entregadores.length === 0 ? (
          <div className="flex flex-col items-center justify-center py-12 text-gray-500 dark:text-gray-400">
            <Truck size={48} className="mb-4 opacity-50" />
            <p className="text-lg font-medium">Nenhum entregador encontrado</p>
            <p className="text-sm mt-1">
              {filtro ? 'Tente ajustar os filtros de busca' : 'Comece cadastrando um novo entregador'}
            </p>
          </div>
        ) : (
          <table className="w-full">
            <thead className="bg-gray-50 dark:bg-gray-700/50">
              <tr>
                <th className="px-6 py-3 text-left text-xs font-medium text-gray-500 dark:text-gray-400 uppercase tracking-wider">
                  Entregador
                </th>
                <th className="px-6 py-3 text-left text-xs font-medium text-gray-500 dark:text-gray-400 uppercase tracking-wider">
                  Contato
                </th>
                <th className="px-6 py-3 text-left text-xs font-medium text-gray-500 dark:text-gray-400 uppercase tracking-wider">
                  Habilitação
                </th>
                <th className="px-6 py-3 text-left text-xs font-medium text-gray-500 dark:text-gray-400 uppercase tracking-wider">
                  Veículo
                </th>
                <th className="px-6 py-3 text-left text-xs font-medium text-gray-500 dark:text-gray-400 uppercase tracking-wider">
                  Data Cadastro
                </th>
                {isAdmin && (
                  <th className="px-6 py-3 text-right text-xs font-medium text-gray-500 dark:text-gray-400 uppercase tracking-wider">
                    Ações
                  </th>
                )}
              </tr>
            </thead>
            <tbody className="bg-white dark:bg-gray-800 divide-y divide-gray-200 dark:divide-gray-700">
              {entregadores.map((entregador) => (
                <tr key={entregador.codigo} className="hover:bg-gray-50 dark:hover:bg-gray-700/50">
                  <td className="px-6 py-4 whitespace-nowrap">
                    <div className="flex items-center">
                      <div className="flex-shrink-0 h-10 w-10">
                        <div className="h-10 w-10 rounded-full bg-gray-300 dark:bg-gray-600 flex items-center justify-center">
                          <User size={20} className="text-gray-600 dark:text-gray-400" />
                        </div>
                      </div>
                      <div className="ml-4">
                        <div className="text-sm font-medium text-gray-900 dark:text-white">
                          {entregador.nome} {entregador.sobrenome}
                        </div>
                        {entregador.nome_estabelecimento && (
                          <div className="text-sm text-gray-500 dark:text-gray-400">
                            {entregador.nome_estabelecimento}
                          </div>
                        )}
                      </div>
                    </div>
                  </td>
                  <td className="px-6 py-4 whitespace-nowrap">
                    <div className="text-sm text-gray-900 dark:text-white">
                      <div className="flex items-center mb-1">
                        <Mail size={14} className="mr-1 text-gray-400" />
                        {entregador.email}
                      </div>
                      {entregador.telefone && (
                        <div className="flex items-center mb-1">
                          <Phone size={14} className="mr-1 text-gray-400" />
                          {entregador.telefone}
                        </div>
                      )}
                      {entregador.whatsapp && (
                        <div className="flex items-center">
                          <Phone size={14} className="mr-1 text-green-500" />
                          <span className="text-green-600 dark:text-green-400">
                            {entregador.whatsapp}
                          </span>
                        </div>
                      )}
                    </div>
                  </td>
                  <td className="px-6 py-4 whitespace-nowrap">
                    <span className="inline-flex items-center px-2.5 py-0.5 rounded-full text-xs font-medium bg-blue-100 text-blue-800 dark:bg-blue-900 dark:text-blue-200">
                      {entregador.categoria_habilitacao}
                    </span>
                  </td>
                  <td className="px-6 py-4 whitespace-nowrap">
                    <div className="flex items-center text-sm text-gray-900 dark:text-white">
                      <span className="mr-2 text-lg">
                        {getTipoVeiculoIcon(entregador.tipo_veiculo)}
                      </span>
                      {entregador.tipo_veiculo}
                    </div>
                  </td>
                  <td className="px-6 py-4 whitespace-nowrap">
                    <div className="flex items-center text-sm text-gray-600 dark:text-gray-400">
                      <Calendar size={14} className="mr-1" />
                      {formatDate(entregador.data_criacao)}
                    </div>
                  </td>
                  {isAdmin && (
                    <td className="px-6 py-4 whitespace-nowrap text-right text-sm font-medium">
                      <div className="flex justify-end space-x-2">
                        <button
                          onClick={() => onEdit(entregador)}
                          className="p-1 rounded transition-colors"
                          style={{ backgroundColor: '#DBFCE7', color: '#065f46' }}
                          title="Editar"
                        >
                          <Edit size={16} />
                        </button>
                        <button
                          onClick={() => setShowDeleteModal({ 
                            show: true, 
                            codigo: entregador.codigo, 
                            nome: `${entregador.nome} ${entregador.sobrenome}` 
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
                <div className="flex-shrink-0">
                  <AlertTriangle className="h-6 w-6 text-red-600" />
                </div>
                <div className="ml-3">
                  <h3 className="text-lg font-medium text-gray-900 dark:text-white">
                    Confirmar Exclusão
                  </h3>
                </div>
              </div>
              
              <div className="mb-6">
                <p className="text-sm text-gray-600 dark:text-gray-400">
                  Tem certeza que deseja excluir o entregador{' '}
                  <strong className="text-gray-900 dark:text-white">
                    {showDeleteModal.nome}
                  </strong>?
                </p>
                <p className="text-sm text-gray-600 dark:text-gray-400 mt-2">
                  Esta ação não pode ser desfeita.
                </p>
              </div>

              <div className="flex justify-end space-x-3">
                <button
                  onClick={() => setShowDeleteModal({ show: false, codigo: '', nome: '' })}
                  className="px-4 py-2 text-sm font-medium text-gray-700 dark:text-gray-300 bg-gray-100 dark:bg-gray-700 hover:bg-gray-200 dark:hover:bg-gray-600 rounded-lg transition-colors"
                >
                  Cancelar
                </button>
                <button
                  onClick={() => handleDelete(showDeleteModal.codigo)}
                  className="px-4 py-2 text-sm font-medium text-white bg-red-600 hover:bg-red-700 rounded-lg transition-colors"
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