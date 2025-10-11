'use client';

import React, { useState, useEffect } from 'react';
import { useToast } from '@/contexts/ToastContext';
import { useAuth } from '@/contexts/AuthContext';
import { Search, Edit, Trash2, Plus, ChevronLeft, ChevronRight, AlertTriangle, Tag } from 'lucide-react';

interface Categoria {
  codigo: number;
  nome: string;
  descricao: string | null;
  ativa: boolean;
  codigo_estabelecimento: number;
  estabelecimentos?: {
    codigo: number;
    nome: string;
  };
  created_at?: string;
  data_criacao?: string;
}

interface ListarCategoriasProps {
  onEditar: (categoria: Categoria) => void;
  onNovo: () => void;
  refreshTrigger?: number;
}

export default function ListarCategorias({ onEditar, onNovo, refreshTrigger }: ListarCategoriasProps) {
  const { showSuccess, showError } = useToast();
  const { usuario, isAuthenticated } = useAuth();
  const [categorias, setCategorias] = useState<Categoria[]>([]);
  const [loading, setLoading] = useState(true);
  const [error, setError] = useState<string | null>(null);
  const [filtro, setFiltro] = useState('');
  const [paginaAtual, setPaginaAtual] = useState(1);
  const [totalPaginas, setTotalPaginas] = useState(1);
  const [totalCategorias, setTotalCategorias] = useState(0);
  const [categoriaParaExcluir, setCategoriaParaExcluir] = useState<Categoria | null>(null);
  const [excluindoCategoria, setExcluindoCategoria] = useState(false);

  const categoriasPorPagina = 10;

  useEffect(() => {
    // Só carregar categorias se o usuário estiver autenticado
    if (isAuthenticated) {
      carregarCategorias();
    } else {
      setLoading(false);
      setError('Usuário não autenticado. Faça login para acessar as categorias.');
    }
  }, [paginaAtual, filtro, refreshTrigger, isAuthenticated]);

  const carregarCategorias = async () => {
    try {
      setLoading(true);
      setError(null);
      
      // Verificar se o usuário está autenticado
      if (!isAuthenticated) {
        console.error('Usuário não autenticado');
        setError('Usuário não autenticado. Faça login novamente.');
        return;
      }
      
      const params = new URLSearchParams({
        page: paginaAtual.toString(),
        limit: categoriasPorPagina.toString(),
        ...(filtro && { search: filtro })
      });

      const response = await fetch(`/api/categorias?${params}`, {
        method: 'GET',
        credentials: 'include',
      });
      
      if (!response.ok) {
        const errorData = await response.json().catch(() => ({}));
        const errorMessage = errorData.message || errorData.error || `Erro ${response.status}: ${response.statusText}`;
        console.error('Erro na API de categorias:', {
          status: response.status,
          statusText: response.statusText,
          errorData
        });
        throw new Error(errorMessage);
      }

      const data = await response.json();
      
      console.log('Dados recebidos da API:', data);
      
      // Verificar se a resposta tem a estrutura esperada
      if (data.success && data.data) {
        setCategorias(data.data || []);
        setTotalCategorias(data.pagination?.total || 0);
        setTotalPaginas(data.pagination?.totalPages || 1);
      } else {
        // Fallback para estrutura antiga
        setCategorias(data.categorias || []);
        setTotalCategorias(data.total || 0);
        setTotalPaginas(Math.ceil((data.total || 0) / categoriasPorPagina));
      }
    } catch (error) {
      console.error('Erro ao carregar categorias:', error);
      setError('Erro ao carregar categorias. Tente novamente.');
    } finally {
      setLoading(false);
    }
  };

  const handleExcluir = async (categoria: Categoria) => {
    setCategoriaParaExcluir(categoria);
  };

  const confirmarExclusao = async () => {
    if (!categoriaParaExcluir) return;

    try {
      setExcluindoCategoria(true);
      
      const response = await fetch(`/api/categorias/${categoriaParaExcluir.codigo}`, {
        method: 'DELETE',
        credentials: 'include',
      });

      if (!response.ok) {
        let errorMessage = 'Erro ao excluir categoria';
        
        try {
          const errorData = await response.json();
          errorMessage = errorData.message || errorData.error || errorMessage;
        } catch (jsonError) {
          // Se não conseguir fazer parse do JSON, usar mensagem baseada no status
          if (response.status === 500) {
            errorMessage = 'Erro interno do servidor. Tente novamente mais tarde.';
          } else if (response.status === 404) {
            errorMessage = 'Categoria não encontrada.';
          } else if (response.status === 401) {
            errorMessage = 'Acesso negado. Faça login novamente.';
          } else {
            errorMessage = `Erro ${response.status}: ${response.statusText}`;
          }
        }
        
        // Não lançar erro, apenas mostrar mensagem
        console.error('Erro ao excluir categoria:', errorMessage);
        showError(errorMessage);
        return;
      }

      // Recarregar a lista
      await carregarCategorias();
      
      // Fechar modal
      setCategoriaParaExcluir(null);
      
      // Mostrar toast de sucesso
      showSuccess(`Categoria "${categoriaParaExcluir.nome}" excluída com sucesso!`);
      
    } catch (error) {
      console.error('Erro ao excluir categoria:', error);
      showError(
        error instanceof Error ? error.message : 'Ocorreu um erro inesperado ao excluir a categoria.'
      );
    } finally {
      setExcluindoCategoria(false);
    }
  };

  const cancelarExclusao = () => {
    setCategoriaParaExcluir(null);
  };

  const handleFiltroChange = (e: React.ChangeEvent<HTMLInputElement>) => {
    setFiltro(e.target.value);
    setPaginaAtual(1); // Reset para primeira página ao filtrar
  };

  const formatarData = (data: string) => {
    if (!data) return '-';
    
    try {
      // Criar objeto Date a partir da string ISO
      const dataObj = new Date(data);
      
      // Verificar se a data é válida
      if (isNaN(dataObj.getTime())) {
        console.warn('Data inválida recebida:', data);
        return '-';
      }
      
      // Formatar para o padrão brasileiro
      return dataObj.toLocaleDateString('pt-BR', {
        day: '2-digit',
        month: '2-digit', 
        year: 'numeric',
        timeZone: 'America/Sao_Paulo'
      });
    } catch (error) {
      console.error('Erro ao formatar data:', error, 'Data recebida:', data);
      return '-';
    }
  };

  const getStatusColor = (ativo: boolean) => {
    return ativo 
      ? 'bg-green-100 text-green-800'
      : 'bg-gray-100 text-gray-800';
  };

  if (loading) {
    return (
      <div className="bg-white rounded-lg shadow-md p-6">
        <div className="animate-pulse">
          <div className="h-8 bg-gray-200 rounded mb-4"></div>
          <div className="space-y-3">
            {[...Array(5)].map((_, i) => (
              <div key={i} className="h-16 bg-gray-200 rounded"></div>
            ))}
          </div>
        </div>
      </div>
    );
  }

  if (error) {
    return (
      <div className="bg-white rounded-lg shadow-md p-6">
        <div className="text-center py-8">
          <AlertTriangle className="h-12 w-12 text-red-500 mx-auto mb-4" />
          <h3 className="text-lg font-medium text-gray-900 mb-2">Erro ao carregar categorias</h3>
          <p className="text-gray-600 mb-4">{error}</p>
          <button
            onClick={carregarCategorias}
            className="px-4 py-2 bg-green-600 text-white rounded-lg hover:bg-green-700 transition-colors"
          >
            Tentar novamente
          </button>
        </div>
      </div>
    );
  }

  return (
    <div className="bg-white rounded-lg shadow-md">
      {/* Header */}
      <div className="p-6 border-b border-gray-200">
        <div className="flex flex-col sm:flex-row sm:items-center sm:justify-between gap-4">
          <div>
            <h2 className="text-2xl font-bold text-gray-800">Lista de Categorias</h2>
            <p className="text-gray-600 mt-1">
              {totalCategorias} {totalCategorias === 1 ? 'categoria encontrada' : 'categorias encontradas'}
            </p>
          </div>
          
          <button
            onClick={() => {
              onNovo();
            }}
            style={{ backgroundColor: '#22C55E' }}
            className="flex items-center px-4 py-2 text-white font-medium rounded-lg hover:bg-green-600 focus:ring-2 focus:ring-green-500 focus:ring-offset-2 transition-colors"
            onMouseEnter={(e) => {
              e.currentTarget.style.backgroundColor = '#16A34A';
            }}
            onMouseLeave={(e) => {
              e.currentTarget.style.backgroundColor = '#22C55E';
            }}
          >
            <Plus className="h-5 w-5 mr-2" />
            Nova Categoria
          </button>
        </div>

        {/* Filtro */}
        <div className="mt-4">
          <div className="relative">
            <div className="absolute inset-y-0 left-0 pl-3 flex items-center pointer-events-none">
              <Search className="h-5 w-5 text-gray-400" />
            </div>
            <input
              type="text"
              placeholder="Buscar por nome, descrição ou tipo..."
              value={filtro}
              onChange={handleFiltroChange}
              className="block w-full pl-10 pr-3 py-2 border border-gray-300 rounded-lg focus:ring-2 focus:ring-green-500 focus:border-green-500"
            />
          </div>
        </div>
      </div>

      {/* Tabela */}
      <div className="overflow-x-auto">
        <table className="min-w-full divide-y divide-gray-200">
          <thead className="bg-gray-50">
            <tr>
              <th className="px-6 py-3 text-left text-xs font-medium text-gray-500 uppercase tracking-wider">
                Categoria
              </th>
              <th className="px-6 py-3 text-left text-xs font-medium text-gray-500 uppercase tracking-wider">
                Descrição
              </th>
              {usuario?.tipo_usuario === 'administrador' && (
                <th className="px-6 py-3 text-left text-xs font-medium text-gray-500 uppercase tracking-wider">
                  Estabelecimento
                </th>
              )}
              <th className="px-6 py-3 text-left text-xs font-medium text-gray-500 uppercase tracking-wider">
                Status
              </th>
              <th className="px-6 py-3 text-left text-xs font-medium text-gray-500 uppercase tracking-wider">
                Data Cadastro
              </th>
              <th className="px-6 py-3 text-left text-xs font-medium text-gray-500 uppercase tracking-wider">
                Ações
              </th>
            </tr>
          </thead>
          <tbody className="bg-white divide-y divide-gray-200">
            {categorias.length === 0 ? (
              <tr>
                <td colSpan={usuario?.tipo_usuario === 'administrador' ? 6 : 5} className="px-6 py-12 text-center">
                  <Tag className="h-12 w-12 text-gray-400 mx-auto mb-4" />
                  <h3 className="text-lg font-medium text-gray-900 mb-2">
                    Nenhuma categoria encontrada
                  </h3>
                  <p className="text-gray-600 mb-4">
                    {filtro 
                      ? 'Não encontramos categorias com os termos pesquisados.' 
                      : 'Comece criando sua primeira categoria.'
                    }
                  </p>
                  <button
                    onClick={onNovo}
                    style={{ backgroundColor: '#22C55E' }}
                    className="px-4 py-2 text-white font-medium rounded-lg hover:bg-green-600 transition-colors"
                    onMouseEnter={(e) => {
                      e.currentTarget.style.backgroundColor = '#16A34A';
                    }}
                    onMouseLeave={(e) => {
                      e.currentTarget.style.backgroundColor = '#22C55E';
                    }}
                  >
                    <Plus className="h-4 w-4 mr-2 inline" />
                    Nova Categoria
                  </button>
                </td>
              </tr>
            ) : (
              categorias.map((categoria) => (
                <tr key={categoria.codigo} className="hover:bg-gray-50">
                  <td className="px-6 py-4 whitespace-nowrap">
                    <div className="flex items-center">
                      <div className="flex-shrink-0">
                        <div className="h-10 w-10 bg-green-100 rounded-lg flex items-center justify-center">
                          <Tag className="h-5 w-5 text-green-600" />
                        </div>
                      </div>
                      <div className="ml-4">
                        <div className="text-sm font-medium text-gray-900">
                          {categoria.nome}
                        </div>
                      </div>
                    </div>
                  </td>
                  <td className="px-6 py-4">
                    <div className="text-sm text-gray-900 max-w-xs truncate">
                      {categoria.descricao || '-'}
                    </div>
                  </td>
                  {usuario?.tipo_usuario === 'administrador' && (
                    <td className="px-6 py-4 whitespace-nowrap">
                      <div className="text-sm text-gray-900">
                        {categoria.estabelecimentos?.nome || '-'}
                      </div>
                    </td>
                  )}
                  <td className="px-6 py-4 whitespace-nowrap">
                    <span className={`inline-flex px-2 py-1 text-xs font-semibold rounded-full ${getStatusColor(categoria.ativa)}`}>
                              {categoria.ativa ? 'Ativo' : 'Inativo'}
                    </span>
                  </td>
                  <td className="px-6 py-4 whitespace-nowrap text-sm text-gray-900">
                    {formatarData(categoria.data_criacao || categoria.created_at || '')}
                  </td>
                  <td className="px-6 py-4 whitespace-nowrap text-sm font-medium">
                    <div className="flex space-x-2">
                      <button
                        onClick={() => onEditar(categoria)}
                        className="text-green-600 hover:text-green-900 p-1 rounded transition-colors"
                        title="Editar categoria"
                      >
                        <Edit className="h-4 w-4" />
                      </button>
                      <button
                        onClick={() => handleExcluir(categoria)}
                        className="text-red-600 hover:text-red-900 p-1 rounded transition-colors"
                        title="Excluir categoria"
                      >
                        <Trash2 className="h-4 w-4" />
                      </button>
                    </div>
                  </td>
                </tr>
              ))
            )}
          </tbody>
        </table>
      </div>

      {/* Paginação */}
      {totalPaginas > 1 && (
        <div className="px-6 py-4 border-t border-gray-200">
          <div className="flex items-center justify-between">
            <div className="text-sm text-gray-700">
              Mostrando {((paginaAtual - 1) * categoriasPorPagina) + 1} até{' '}
              {Math.min(paginaAtual * categoriasPorPagina, totalCategorias)} de{' '}
              {totalCategorias} categorias
            </div>
            
            <div className="flex space-x-2">
              <button
                onClick={() => setPaginaAtual(prev => Math.max(prev - 1, 1))}
                disabled={paginaAtual === 1}
                className="px-3 py-2 border border-gray-300 rounded-lg text-sm font-medium text-gray-700 hover:bg-gray-50 disabled:opacity-50 disabled:cursor-not-allowed"
              >
                <ChevronLeft className="h-4 w-4" />
              </button>
              
              <span className="px-3 py-2 text-sm font-medium text-gray-700">
                Página {paginaAtual} de {totalPaginas}
              </span>
              
              <button
                onClick={() => setPaginaAtual(prev => Math.min(prev + 1, totalPaginas))}
                disabled={paginaAtual === totalPaginas}
                className="px-3 py-2 border border-gray-300 rounded-lg text-sm font-medium text-gray-700 hover:bg-gray-50 disabled:opacity-50 disabled:cursor-not-allowed"
              >
                <ChevronRight className="h-4 w-4" />
              </button>
            </div>
          </div>
        </div>
      )}

      {/* Modal de Confirmação de Exclusão */}
      {categoriaParaExcluir && (
        <div className="fixed inset-0 bg-black bg-opacity-50 flex items-center justify-center p-4 z-50">
          <div className="bg-white rounded-lg max-w-md w-full p-6">
            <div className="flex items-center mb-4">
              <div className="flex-shrink-0">
                <AlertTriangle className="h-6 w-6 text-red-600" />
              </div>
              <div className="ml-3">
                <h3 className="text-lg font-medium text-gray-900">
                  Confirmar Exclusão
                </h3>
              </div>
            </div>
            
            <div className="mb-4">
              <p className="text-sm text-gray-600">
                Tem certeza que deseja excluir a categoria{' '}
                <strong>"{categoriaParaExcluir.nome}"</strong>?
              </p>
              <p className="text-sm text-gray-600 mt-2">
                Esta ação não pode ser desfeita.
              </p>
            </div>
            
            <div className="flex space-x-3">
              <button
                onClick={confirmarExclusao}
                disabled={excluindoCategoria}
                className="flex-1 px-4 py-2 bg-red-600 text-white font-medium rounded-lg hover:bg-red-700 focus:ring-2 focus:ring-red-500 focus:ring-offset-2 transition-colors disabled:opacity-50 disabled:cursor-not-allowed"
              >
                {excluindoCategoria ? (
                  <div className="flex items-center justify-center">
                    <div className="animate-spin rounded-full h-4 w-4 border-b-2 border-white mr-2"></div>
                    Excluindo...
                  </div>
                ) : (
                  'Excluir'
                )}
              </button>
              
              <button
                onClick={cancelarExclusao}
                disabled={excluindoCategoria}
                className="flex-1 px-4 py-2 bg-gray-600 text-white font-medium rounded-lg hover:bg-gray-700 focus:ring-2 focus:ring-gray-500 focus:ring-offset-2 transition-colors disabled:opacity-50 disabled:cursor-not-allowed"
              >
                Cancelar
              </button>
            </div>
          </div>
        </div>
      )}
    </div>
  );
}