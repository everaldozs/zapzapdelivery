'use client';

import React, { useState, useEffect } from 'react';
import { useToast } from '@/contexts/ToastContext';
import { useAuth } from '@/contexts/AuthContext';
import { Search, Edit, Trash2, Plus, ChevronLeft, ChevronRight, AlertTriangle, Download, Upload, Eye, EyeOff } from 'lucide-react';

interface Produto {
  codigo: string; // Alterado de number para string para suportar UUIDs
  nome: string;
  descricao: string;
  preco: number;
  estoque_atual: number;
  estoque_minimo: number;
  categoria: string;
  ativo: boolean;
  imagem_url?: string;
  created_at: string;
}

interface ListarProdutosProps {
  onEditar: (produto: Produto) => void;
  onNovo: () => void;
  refreshTrigger?: number;
}

export default function ListarProdutos({ onEditar, onNovo, refreshTrigger }: ListarProdutosProps) {
  const { showSuccess, showError } = useToast();
  const { usuario, isAuthenticated } = useAuth();
  const [produtos, setProdutos] = useState<Produto[]>([]);
  const [loading, setLoading] = useState(true);
  const [error, setError] = useState<string | null>(null);
  const [filtro, setFiltro] = useState('');
  const [filtroCategoria, setFiltroCategoria] = useState('');
  const [filtroStatus, setFiltroStatus] = useState('');
  const [paginaAtual, setPaginaAtual] = useState(1);
  const [totalPaginas, setTotalPaginas] = useState(1);
  const [totalProdutos, setTotalProdutos] = useState(0);
  const [produtoParaExcluir, setProdutoParaExcluir] = useState<Produto | null>(null);
  const [excluindoProduto, setExcluindoProduto] = useState(false);
  const [categorias, setCategorias] = useState<string[]>([]);
  const [mostrarModalExportacao, setMostrarModalExportacao] = useState(false);
  const [exportandoProdutos, setExportandoProdutos] = useState(false);
  const [mostrarModalImportacao, setMostrarModalImportacao] = useState(false);
  const [importandoProdutos, setImportandoProdutos] = useState(false);

  const produtosPorPagina = 10;

  useEffect(() => {
    carregarProdutos();
    carregarCategorias();
  }, [paginaAtual, filtro, filtroCategoria, filtroStatus, refreshTrigger]);

  const carregarProdutos = async () => {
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
        limit: produtosPorPagina.toString(),
        ...(filtro && { search: filtro }),
        ...(filtroCategoria && { categoria: filtroCategoria }),
        ...(filtroStatus && { status: filtroStatus })
      });

      const response = await fetch(`/api/produtos?${params}`, {
        method: 'GET',
        credentials: 'include',
      });
      
      if (!response.ok) {
        const errorData = await response.json().catch(() => ({}));
        const errorMessage = errorData.message || errorData.error || `Erro ${response.status}: ${response.statusText}`;
        console.error('Erro na API de produtos:', {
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
        // Mapear os campos da API para a interface do componente
        const produtosMapeados = (data.data || []).map((produto: any) => ({
          codigo: produto.codigo,
          nome: produto.nome_do_produto || produto.nome,
          descricao: produto.descricao,
          preco: produto.preco,
          estoque_atual: produto.estoque || produto.estoque_atual,
          estoque_minimo: produto.estoque_minimo,
          categoria: produto.categoria || 'Sem categoria', // Usar o campo categoria diretamente
          ativo: produto.ativo,
          imagem_url: produto.url_da_imagem || produto.imagem_url,
          created_at: produto.data_criacao || produto.created_at || new Date().toISOString()
        }));
        
        setProdutos(produtosMapeados);
        setTotalProdutos(data.pagination?.total || 0);
        setTotalPaginas(data.pagination?.totalPages || 1);
      } else {
        // Fallback para estrutura antiga
        setProdutos(data.produtos || []);
        setTotalProdutos(data.total || 0);
        setTotalPaginas(Math.ceil((data.total || 0) / produtosPorPagina));
      }
    } catch (error) {
      console.error('Erro ao carregar produtos:', error);
      setError('Erro ao carregar produtos. Tente novamente.');
    } finally {
      setLoading(false);
    }
  };

  const carregarCategorias = async () => {
    try {
      const response = await fetch('/api/categorias', {
        method: 'GET',
        credentials: 'include',
      });
      if (response.ok) {
        const data = await response.json();
        const categoriasData = data.categorias || data.data || [];
        // Extrair apenas os nomes das categorias
        const nomesCategoria = categoriasData.map((categoria: any) => categoria.nome || categoria);
        setCategorias(nomesCategoria);
      }
    } catch (error) {
      console.error('Erro ao carregar categorias:', error);
    }
  };

  const handleExcluir = async (produto: Produto) => {
    setProdutoParaExcluir(produto);
  };

  const confirmarExclusao = async () => {
    if (!produtoParaExcluir) return;

    try {
      setExcluindoProduto(true);
      
      const response = await fetch(`/api/produtos/${produtoParaExcluir.codigo}`, {
        method: 'DELETE',
        credentials: 'include',
      });

      if (!response.ok) {
        const errorData = await response.json();
        throw new Error(errorData.message || 'Erro ao excluir produto');
      }

      showSuccess('Produto excluído com sucesso!');
      setProdutoParaExcluir(null);
      carregarProdutos();
    } catch (error: any) {
      console.error('Erro ao excluir produto:', error);
      showError(error.message || 'Erro ao excluir produto');
    } finally {
      setExcluindoProduto(false);
    }
  };

  const cancelarExclusao = () => {
    setProdutoParaExcluir(null);
  };

  const handleFiltroChange = (e: React.ChangeEvent<HTMLInputElement>) => {
    setFiltro(e.target.value);
    setPaginaAtual(1);
  };

  const handleFiltroCategoriaChange = (e: React.ChangeEvent<HTMLSelectElement>) => {
    setFiltroCategoria(e.target.value);
    setPaginaAtual(1);
  };

  const handleFiltroStatusChange = (e: React.ChangeEvent<HTMLSelectElement>) => {
    setFiltroStatus(e.target.value);
    setPaginaAtual(1);
  };

  const handleToggleStatus = async (produto: Produto) => {
    try {
      const response = await fetch(`/api/produtos/${produto.codigo}`, {
        method: 'PUT',
        headers: {
          'Content-Type': 'application/json',
        },
        credentials: 'include',
        body: JSON.stringify({
          ...produto,
          ativo: !produto.ativo
        }),
      });

      if (!response.ok) {
        throw new Error('Erro ao alterar status do produto');
      }

      showSuccess(`Produto ${!produto.ativo ? 'ativado' : 'desativado'} com sucesso!`);
      carregarProdutos();
    } catch (error: any) {
      console.error('Erro ao alterar status:', error);
      showError(error.message || 'Erro ao alterar status do produto');
    }
  };

  const handleImportar = () => {
    setMostrarModalImportacao(true);
  };

  const cancelarImportacao = () => {
    setMostrarModalImportacao(false);
  };

  const importarComFormato = async (formato: 'csv' | 'xml') => {
    const input = document.createElement('input');
    input.type = 'file';
    input.accept = formato === 'csv' ? '.csv' : '.xml';
    
    input.onchange = async (e) => {
      const file = (e.target as HTMLInputElement).files?.[0];
      if (!file) return;

      setImportandoProdutos(true);
      setMostrarModalImportacao(false);

      try {
        const formData = new FormData();
        formData.append('arquivo', file);
        formData.append('formato', formato);

        const response = await fetch('/api/produtos/importar', {
          method: 'POST',
          body: formData,
        });

        const result = await response.json();

        if (!response.ok) {
          throw new Error(result.message || 'Erro ao importar produtos');
        }

        if (result.success) {
          showSuccess(result.message);
          
          // Mostrar detalhes se houver falhas
          if (result.resultado.falhas > 0) {
            console.log('Detalhes da importação:', result.resultado.detalhes);
          }
          
          carregarProdutos();
        } else {
          throw new Error(result.message || 'Erro ao importar produtos');
        }

      } catch (error: any) {
        console.error('Erro ao importar:', error);
        showError(error.message || 'Erro ao importar produtos');
      } finally {
        setImportandoProdutos(false);
      }
    };
    
    input.click();
  };

  const baixarTemplate = (formato: 'csv' | 'xml') => {
    const link = document.createElement('a');
    link.href = `/template_importacao_produtos.${formato}`;
    link.download = `template_importacao_produtos.${formato}`;
    document.body.appendChild(link);
    link.click();
    document.body.removeChild(link);
  };

  const handleExportar = () => {
    setMostrarModalExportacao(true);
  };

  const exportarComFormato = async (formato: 'csv' | 'xml') => {
    try {
      setExportandoProdutos(true);
      setMostrarModalExportacao(false);
      
      const response = await fetch(`/api/produtos/exportar?formato=${formato}`, {
        method: 'GET',
        credentials: 'include',
      });
      
      if (!response.ok) {
        throw new Error('Erro ao exportar produtos');
      }

      const blob = await response.blob();
      const url = window.URL.createObjectURL(blob);
      const a = document.createElement('a');
      a.href = url;
      
      const dataAtual = new Date().toISOString().split('T')[0];
      a.download = `produtos_${dataAtual}.${formato}`;
      
      document.body.appendChild(a);
      a.click();
      window.URL.revokeObjectURL(url);
      document.body.removeChild(a);
      
      showSuccess(`Produtos exportados com sucesso em formato ${formato.toUpperCase()}!`);
    } catch (error: any) {
      console.error('Erro ao exportar:', error);
      showError(error.message || 'Erro ao exportar produtos');
    } finally {
      setExportandoProdutos(false);
    }
  };

  const cancelarExportacao = () => {
    setMostrarModalExportacao(false);
  };

  const formatarPreco = (preco: number) => {
    return new Intl.NumberFormat('pt-BR', {
      style: 'currency',
      currency: 'BRL'
    }).format(preco);
  };

  const formatarData = (data: string) => {
    if (!data) return 'N/A';
    
    try {
      // Tentar diferentes formatos de data
      const date = new Date(data);
      
      // Verificar se a data é válida
      if (isNaN(date.getTime())) {
        console.warn('Data inválida recebida:', data);
        return 'Data inválida';
      }
      
      return date.toLocaleDateString('pt-BR', {
        day: '2-digit',
        month: '2-digit',
        year: 'numeric'
      });
    } catch (error) {
      console.error('Erro ao formatar data:', error, 'Data recebida:', data);
      return 'Erro na data';
    }
  };

  if (loading) {
    return (
      <div className="bg-white rounded-lg shadow-md p-6">
        <div className="flex justify-center items-center h-64">
          <div className="animate-spin rounded-full h-12 w-12 border-b-2 border-green-500"></div>
        </div>
      </div>
    );
  }

  return (
    <div className="bg-white rounded-lg shadow-md p-4 sm:p-6">
      {/* Cabeçalho */}
      <div className="flex flex-col sm:flex-row justify-between items-start sm:items-center mb-4 sm:mb-6 space-y-4 sm:space-y-0">
        <h2 className="text-xl sm:text-2xl font-bold text-gray-800">Lista de Produtos</h2>
        <div className="flex flex-col sm:flex-row space-y-2 sm:space-y-0 sm:space-x-2 w-full sm:w-auto">
          <button
            onClick={handleImportar}
            className="w-full sm:w-auto px-3 sm:px-4 py-2 rounded-md flex items-center justify-center space-x-2 transition-colors border text-sm"
            style={{ backgroundColor: '#DBFCE7', color: '#065f46', border: '1px solid #DBFCE7' }}
          >
            <Upload className="h-4 w-4" />
            <span>Importar</span>
          </button>
          <button
            onClick={handleExportar}
            className="w-full sm:w-auto px-3 sm:px-4 py-2 rounded-md flex items-center justify-center space-x-2 transition-colors border text-sm"
            style={{ backgroundColor: '#DBFCE7', color: '#065f46', border: '1px solid #DBFCE7' }}
          >
            <Download className="h-4 w-4" />
            <span>Exportar</span>
          </button>
          <button
            onClick={onNovo}
            className="w-full sm:w-auto text-white px-3 sm:px-4 py-2 rounded-md flex items-center justify-center space-x-2 transition-colors border text-sm"
            style={{ backgroundColor: '#00A63E', color: '#ffffff', border: '1px solid #00A63E' }}
            onMouseEnter={(e) => e.currentTarget.style.backgroundColor = '#008A36'}
            onMouseLeave={(e) => e.currentTarget.style.backgroundColor = '#00A63E'}
          >
            <Plus className="h-4 w-4" />
            <span>Novo Produto</span>
          </button>
        </div>
      </div>

      {/* Filtros */}
      <div className="grid grid-cols-1 sm:grid-cols-2 lg:grid-cols-3 gap-3 sm:gap-4 mb-4 sm:mb-6">
        <div className="relative">
          <Search className="absolute left-3 top-1/2 transform -translate-y-1/2 text-gray-400 h-4 w-4" />
          <input
            type="text"
            placeholder="Buscar por nome ou descrição..."
            value={filtro}
            onChange={handleFiltroChange}
            className="w-full pl-10 pr-4 py-2 sm:py-3 border border-gray-300 rounded-md focus:outline-none focus:ring-2 focus:ring-green-500 text-sm sm:text-base"
          />
        </div>
        <select
          value={filtroCategoria}
          onChange={handleFiltroCategoriaChange}
          className="w-full px-4 py-2 sm:py-3 border border-gray-300 rounded-md focus:outline-none focus:ring-2 focus:ring-green-500 text-sm sm:text-base"
        >
          <option value="">Todas as categorias</option>
          {categorias.map((categoria, index) => (
            <option key={`categoria-${index}-${categoria}`} value={categoria}>
              {categoria}
            </option>
          ))}
        </select>
        <select
          value={filtroStatus}
          onChange={handleFiltroStatusChange}
          className="w-full px-4 py-2 sm:py-3 border border-gray-300 rounded-md focus:outline-none focus:ring-2 focus:ring-green-500 text-sm sm:text-base"
        >
          <option value="">Todos os status</option>
          <option value="ativo">Ativo</option>
          <option value="inativo">Inativo</option>
        </select>
      </div>

      {/* Erro */}
      {error && (
        <div className="bg-red-100 border border-red-400 text-red-700 px-3 sm:px-4 py-2 sm:py-3 rounded mb-4 text-sm sm:text-base">
          {error}
        </div>
      )}

      {/* Tabela - Desktop */}
      <div className="hidden lg:block overflow-x-auto bg-white dark:bg-gray-800 rounded-lg shadow-sm border border-gray-200 dark:border-gray-700">
        <table className="min-w-full divide-y divide-gray-200 dark:divide-gray-700">
          <thead className="bg-gray-50 dark:bg-gray-700">
            <tr>
              <th className="px-3 lg:px-6 py-2 lg:py-3 text-left text-xs font-medium text-gray-500 dark:text-gray-300 uppercase tracking-wider">
                Produto
              </th>
              <th className="px-3 lg:px-6 py-2 lg:py-3 text-left text-xs font-medium text-gray-500 dark:text-gray-300 uppercase tracking-wider">
                Categoria
              </th>
              <th className="px-3 lg:px-6 py-2 lg:py-3 text-left text-xs font-medium text-gray-500 dark:text-gray-300 uppercase tracking-wider">
                Preço
              </th>
              <th className="px-3 lg:px-6 py-2 lg:py-3 text-left text-xs font-medium text-gray-500 dark:text-gray-300 uppercase tracking-wider">
                Estoque
              </th>
              <th className="px-3 lg:px-6 py-2 lg:py-3 text-left text-xs font-medium text-gray-500 dark:text-gray-300 uppercase tracking-wider">
                Status
              </th>
              <th className="px-3 lg:px-6 py-2 lg:py-3 text-left text-xs font-medium text-gray-500 dark:text-gray-300 uppercase tracking-wider">
                Data Cadastro
              </th>
              <th className="px-3 lg:px-6 py-2 lg:py-3 text-right text-xs font-medium text-gray-500 dark:text-gray-300 uppercase tracking-wider">
                Ações
              </th>
            </tr>
          </thead>
          <tbody className="bg-white dark:bg-gray-800 divide-y divide-gray-200 dark:divide-gray-700">
            {produtos.length === 0 ? (
              <tr>
                <td colSpan={7} className="px-3 lg:px-6 py-4 text-center text-gray-500 dark:text-gray-400">
                  Nenhum produto encontrado
                </td>
              </tr>
            ) : (
              produtos.map((produto) => (
                <tr key={produto.codigo} className="hover:bg-gray-50 dark:hover:bg-gray-700">
                  <td className="px-3 lg:px-6 py-3 lg:py-4 whitespace-nowrap">
                    <div className="flex items-center">
                      {produto.imagem_url && (
                        <img
                          src={produto.imagem_url}
                          alt={produto.nome}
                          className="h-8 w-8 lg:h-10 lg:w-10 rounded-full object-cover mr-2 lg:mr-3"
                        />
                      )}
                      <div className="min-w-0 flex-1">
                        <div className="text-xs lg:text-sm font-medium text-gray-900 dark:text-white truncate">
                          {produto.nome}
                        </div>
                        <div className="text-xs text-gray-500 dark:text-gray-400 truncate max-w-xs">
                          {produto.descricao}
                        </div>
                      </div>
                    </div>
                  </td>
                  <td className="px-3 lg:px-6 py-3 lg:py-4 whitespace-nowrap text-xs lg:text-sm text-gray-900 dark:text-white">
                    {produto.categoria}
                  </td>
                  <td className="px-3 lg:px-6 py-3 lg:py-4 whitespace-nowrap text-xs lg:text-sm text-gray-900 dark:text-white font-medium">
                    {formatarPreco(produto.preco)}
                  </td>
                  <td className="px-3 lg:px-6 py-3 lg:py-4 whitespace-nowrap text-xs lg:text-sm text-gray-900 dark:text-white">
                    <div>
                      <div className={`text-xs lg:text-sm ${produto.estoque_atual <= produto.estoque_minimo ? 'text-red-600 font-medium' : 'text-gray-900 dark:text-white'}`}>
                        {produto.estoque_atual} un.
                      </div>
                      <div className="text-xs text-gray-500 dark:text-gray-400">
                        Mín: {produto.estoque_minimo}
                      </div>
                    </div>
                  </td>
                  <td className="px-3 lg:px-6 py-3 lg:py-4 whitespace-nowrap">
                    <button
                      onClick={() => handleToggleStatus(produto)}
                      className={`inline-flex items-center px-2 py-1 rounded-full text-xs font-medium transition-colors ${
                        produto.ativo
                          ? 'bg-green-100 text-green-800 hover:bg-green-200 dark:bg-green-800 dark:text-green-100'
                          : 'bg-red-100 text-red-800 hover:bg-red-200 dark:bg-red-800 dark:text-red-100'
                      }`}
                    >
                      {produto.ativo ? (
                        <>
                          <Eye className="h-3 w-3 mr-1" />
                          Ativo
                        </>
                      ) : (
                        <>
                          <EyeOff className="h-3 w-3 mr-1" />
                          Inativo
                        </>
                      )}
                    </button>
                  </td>
                  <td className="px-3 lg:px-6 py-3 lg:py-4 whitespace-nowrap text-xs lg:text-sm text-gray-900 dark:text-white">
                    {formatarData(produto.created_at)}
                  </td>
                  <td className="px-3 lg:px-6 py-3 lg:py-4 whitespace-nowrap text-right text-xs lg:text-sm font-medium">
                    <div className="flex justify-end space-x-1 lg:space-x-2">
                      <button
                        onClick={() => onEditar(produto)}
                        className="text-blue-600 hover:text-blue-900 dark:text-blue-400 dark:hover:text-blue-300 transition-colors p-1"
                        title="Editar produto"
                      >
                        <Edit className="h-3 w-3 lg:h-4 lg:w-4" />
                      </button>
                      <button
                        onClick={() => handleExcluir(produto)}
                        className="text-red-600 hover:text-red-900 dark:text-red-400 dark:hover:text-red-300 transition-colors p-1"
                        title="Excluir produto"
                      >
                        <Trash2 className="h-3 w-3 lg:h-4 lg:w-4" />
                      </button>
                    </div>
                  </td>
                </tr>
              ))
            )}
          </tbody>
        </table>
      </div>

      {/* Cards - Mobile/Tablet */}
      <div className="lg:hidden space-y-3 sm:space-y-4">
        {produtos.length === 0 ? (
          <div className="text-center py-6 sm:py-8 text-gray-500 dark:text-gray-400">
            Nenhum produto encontrado
          </div>
        ) : (
          produtos.map((produto) => (
            <div key={produto.codigo} className="bg-white dark:bg-gray-800 rounded-lg p-3 sm:p-4 border border-gray-200 dark:border-gray-700 shadow-sm">
              <div className="flex items-start justify-between mb-2 sm:mb-3">
                <div className="flex items-center flex-1 min-w-0">
                  {produto.imagem_url && (
                    <img
                      src={produto.imagem_url}
                      alt={produto.nome}
                      className="h-10 w-10 sm:h-12 sm:w-12 rounded-lg object-cover mr-2 sm:mr-3 flex-shrink-0"
                    />
                  )}
                  <div className="min-w-0 flex-1">
                    <h3 className="text-sm sm:text-base font-medium text-gray-900 dark:text-white truncate">
                      {produto.nome}
                    </h3>
                    <p className="text-xs sm:text-sm text-gray-500 dark:text-gray-400 truncate">
                      {produto.descricao}
                    </p>
                  </div>
                </div>
                <div className="flex space-x-1 sm:space-x-2 ml-2">
                  <button
                    onClick={() => onEditar(produto)}
                    className="text-blue-600 hover:text-blue-900 dark:text-blue-400 dark:hover:text-blue-300 transition-colors p-1"
                    title="Editar produto"
                  >
                    <Edit className="h-4 w-4" />
                  </button>
                  <button
                    onClick={() => handleExcluir(produto)}
                    className="text-red-600 hover:text-red-900 dark:text-red-400 dark:hover:text-red-300 transition-colors p-1"
                    title="Excluir produto"
                  >
                    <Trash2 className="h-4 w-4" />
                  </button>
                </div>
              </div>
              
              <div className="grid grid-cols-2 gap-2 sm:gap-3 text-xs sm:text-sm">
                <div>
                  <span className="text-gray-500 dark:text-gray-400">Categoria:</span>
                  <p className="font-medium text-gray-900 dark:text-white truncate">{produto.categoria}</p>
                </div>
                <div>
                  <span className="text-gray-500 dark:text-gray-400">Preço:</span>
                  <p className="font-medium text-gray-900 dark:text-white">{formatarPreco(produto.preco)}</p>
                </div>
                <div>
                  <span className="text-gray-500 dark:text-gray-400">Estoque:</span>
                  <p className={`font-medium ${produto.estoque_atual <= produto.estoque_minimo ? 'text-red-600' : 'text-gray-900 dark:text-white'}`}>
                    {produto.estoque_atual} un.
                  </p>
                  <p className="text-gray-500 dark:text-gray-400">Mín: {produto.estoque_minimo}</p>
                </div>
                <div>
                  <span className="text-gray-500 dark:text-gray-400">Data:</span>
                  <p className="font-medium text-gray-900 dark:text-white">{formatarData(produto.created_at)}</p>
                </div>
              </div>
              
              <div className="mt-2 sm:mt-3 flex justify-between items-center">
                <button
                  onClick={() => handleToggleStatus(produto)}
                  className={`inline-flex items-center px-2 sm:px-2.5 py-1 rounded-full text-xs font-medium transition-colors ${
                    produto.ativo
                      ? 'bg-green-100 text-green-800 hover:bg-green-200 dark:bg-green-800 dark:text-green-100'
                      : 'bg-red-100 text-red-800 hover:bg-red-200 dark:bg-red-800 dark:text-red-100'
                  }`}
                >
                  {produto.ativo ? (
                    <>
                      <Eye className="h-3 w-3 mr-1" />
                      Ativo
                    </>
                  ) : (
                    <>
                      <EyeOff className="h-3 w-3 mr-1" />
                      Inativo
                    </>
                  )}
                </button>
              </div>
            </div>
          ))
        )}
      </div>

      {/* Paginação */}
      {totalPaginas > 1 && (
        <div className="flex flex-col sm:flex-row items-center justify-between mt-4 sm:mt-6 space-y-3 sm:space-y-0">
          <div className="text-xs sm:text-sm text-gray-700 text-center sm:text-left">
            Mostrando {((paginaAtual - 1) * produtosPorPagina) + 1} a {Math.min(paginaAtual * produtosPorPagina, totalProdutos)} de {totalProdutos} produtos
          </div>
          <div className="flex space-x-2">
            <button
              onClick={() => setPaginaAtual(prev => Math.max(prev - 1, 1))}
              disabled={paginaAtual === 1}
              className="px-2 sm:px-3 py-1 border rounded-md disabled:opacity-50 disabled:cursor-not-allowed transition-colors text-sm"
              style={{ backgroundColor: '#DBFCE7', color: '#065f46', borderColor: '#DBFCE7' }}
            >
              <ChevronLeft className="h-4 w-4" />
            </button>
            <span className="px-2 sm:px-3 py-1 text-xs sm:text-sm text-gray-700">
              Página {paginaAtual} de {totalPaginas}
            </span>
            <button
              onClick={() => setPaginaAtual(prev => Math.min(prev + 1, totalPaginas))}
              disabled={paginaAtual === totalPaginas}
              className="px-2 sm:px-3 py-1 border rounded-md disabled:opacity-50 disabled:cursor-not-allowed transition-colors text-sm"
              style={{ backgroundColor: '#DBFCE7', color: '#065f46', borderColor: '#DBFCE7' }}
            >
              <ChevronRight className="h-4 w-4" />
            </button>
          </div>
        </div>
      )}

      {/* Modal de Confirmação de Exclusão */}
      {produtoParaExcluir && (
        <div className="fixed inset-0 bg-black bg-opacity-50 flex items-center justify-center z-50 p-4">
          <div className="bg-white rounded-lg p-4 sm:p-6 max-w-md w-full">
            <div className="flex items-center mb-4">
              <AlertTriangle className="h-5 sm:h-6 w-5 sm:w-6 text-red-500 mr-2" />
              <h3 className="text-base sm:text-lg font-semibold text-gray-900">Confirmar Exclusão</h3>
            </div>
            <p className="text-sm sm:text-base text-gray-600 mb-4 sm:mb-6">
              Tem certeza que deseja excluir o produto <strong>{produtoParaExcluir.nome}</strong>?
              Esta ação não pode ser desfeita.
            </p>
            <div className="flex flex-col sm:flex-row justify-end space-y-2 sm:space-y-0 sm:space-x-4">
              <button
                onClick={cancelarExclusao}
                disabled={excluindoProduto}
                className="w-full sm:w-auto px-4 py-2 border border-gray-300 rounded-md text-gray-700 hover:bg-gray-50 disabled:opacity-50 text-sm"
              >
                Cancelar
              </button>
              <button
                onClick={confirmarExclusao}
                disabled={excluindoProduto}
                className="w-full sm:w-auto px-4 py-2 bg-red-500 text-white rounded-md hover:bg-red-600 disabled:opacity-50 text-sm"
              >
                {excluindoProduto ? 'Excluindo...' : 'Excluir'}
              </button>
            </div>
          </div>
        </div>
      )}

      {/* Modal de Seleção de Formato de Importação */}
      {mostrarModalImportacao && (
        <div className="fixed inset-0 bg-black bg-opacity-50 flex items-center justify-center z-50 p-4">
          <div className="bg-white rounded-lg p-4 sm:p-6 max-w-md w-full">
            <div className="flex items-center mb-4">
              <Upload className="h-5 sm:h-6 w-5 sm:w-6 text-blue-500 mr-2" />
              <h3 className="text-base sm:text-lg font-semibold text-gray-900">Importar Produtos</h3>
            </div>
            <p className="text-sm sm:text-base text-gray-600 mb-4 sm:mb-6">
              Selecione o formato do arquivo que deseja importar:
            </p>
            <div className="space-y-3 mb-4 sm:mb-6">
              <div className="border border-gray-200 rounded-lg p-4">
                <div className="flex items-center justify-between mb-2">
                  <div className="font-medium text-gray-900">CSV (Comma Separated Values)</div>
                  <button
                    onClick={() => baixarTemplate('csv')}
                    className="text-sm px-3 py-1 rounded-md border transition-colors"
                    style={{ backgroundColor: '#DBFCE7', color: '#065f46', border: '1px solid #DBFCE7' }}
                  >
                    Baixar Template
                  </button>
                </div>
                <div className="text-sm text-gray-500 mb-3">Formato compatível com Excel e planilhas</div>
                <button
                  onClick={() => importarComFormato('csv')}
                  disabled={importandoProdutos}
                  className="w-full px-4 py-2 border rounded-md disabled:opacity-50 transition-colors"
                  style={{ backgroundColor: '#DBFCE7', color: '#065f46', borderColor: '#DBFCE7' }}
                >
                  Selecionar Arquivo CSV
                </button>
              </div>
              
              <div className="border border-gray-200 rounded-lg p-4">
                <div className="flex items-center justify-between mb-2">
                  <div className="font-medium text-gray-900">XML (eXtensible Markup Language)</div>
                  <button
                    onClick={() => baixarTemplate('xml')}
                    className="text-sm px-3 py-1 rounded-md border transition-colors"
                    style={{ backgroundColor: '#DBFCE7', color: '#065f46', border: '1px solid #DBFCE7' }}
                  >
                    Baixar Template
                  </button>
                </div>
                <div className="text-sm text-gray-500 mb-3">Formato estruturado para sistemas</div>
                <button
                  onClick={() => importarComFormato('xml')}
                  disabled={importandoProdutos}
                  className="w-full px-4 py-2 bg-blue-500 text-white rounded-md hover:bg-blue-600 disabled:opacity-50 transition-colors"
                >
                  Selecionar Arquivo XML
                </button>
              </div>
            </div>
            <div className="flex justify-end">
              <button
                onClick={cancelarImportacao}
                disabled={importandoProdutos}
                className="px-4 py-2 border border-gray-300 rounded-md text-gray-700 hover:bg-gray-50 disabled:opacity-50"
              >
                Cancelar
              </button>
            </div>
          </div>
        </div>
      )}

      {/* Modal de Seleção de Formato de Exportação */}
      {mostrarModalExportacao && (
        <div className="fixed inset-0 bg-black bg-opacity-50 flex items-center justify-center z-50">
          <div className="bg-white rounded-lg p-6 max-w-md w-full mx-4">
            <div className="flex items-center mb-4">
              <Download className="h-6 w-6 text-blue-500 mr-2" />
              <h3 className="text-lg font-semibold text-gray-900">Escolher Formato de Exportação</h3>
            </div>
            <p className="text-gray-600 mb-6">
              Selecione o formato desejado para exportar os produtos:
            </p>
            <div className="space-y-3 mb-6">
              <button
                  onClick={() => exportarComFormato('csv')}
                  disabled={exportandoProdutos}
                  className="w-full px-4 py-3 border rounded-md text-left disabled:opacity-50 transition-colors"
                  style={{ backgroundColor: '#DBFCE7', color: '#065f46', borderColor: '#DBFCE7' }}
                >
                  <div className="flex items-center">
                    <div className="flex-1">
                      <div className="font-medium">CSV (Comma Separated Values)</div>
                      <div className="text-sm">Formato compatível com Excel e planilhas</div>
                    </div>
                  </div>
                </button>
              <button
                onClick={() => exportarComFormato('xml')}
                disabled={exportandoProdutos}
                className="w-full px-4 py-3 border rounded-md text-left disabled:opacity-50 transition-colors"
                style={{ backgroundColor: '#DBFCE7', color: '#065f46', borderColor: '#DBFCE7' }}
              >
                <div className="flex items-center">
                  <div className="flex-1">
                    <div className="font-medium">XML (eXtensible Markup Language)</div>
                    <div className="text-sm">Formato estruturado para sistemas</div>
                  </div>
                </div>
              </button>
            </div>
            <div className="flex justify-end space-x-4">
              <button
                onClick={cancelarExportacao}
                disabled={exportandoProdutos}
                className="px-4 py-2 border border-gray-300 rounded-md text-gray-700 hover:bg-gray-50 disabled:opacity-50"
              >
                Cancelar
              </button>
            </div>
          </div>
        </div>
      )}

      {/* Loading overlay durante importação */}
      {importandoProdutos && (
        <div className="fixed inset-0 bg-black bg-opacity-50 flex items-center justify-center z-50">
          <div className="bg-white rounded-lg p-6 max-w-sm w-full mx-4">
            <div className="flex items-center justify-center mb-4">
              <div className="animate-spin rounded-full h-8 w-8 border-b-2 border-blue-500"></div>
            </div>
            <p className="text-center text-gray-600">Importando produtos...</p>
          </div>
        </div>
      )}

      {/* Loading overlay durante exportação */}
      {exportandoProdutos && (
        <div className="fixed inset-0 bg-black bg-opacity-50 flex items-center justify-center z-50">
          <div className="bg-white rounded-lg p-6 max-w-sm w-full mx-4">
            <div className="flex items-center justify-center mb-4">
              <div className="animate-spin rounded-full h-8 w-8 border-b-2 border-blue-500"></div>
            </div>
            <p className="text-center text-gray-600">Exportando produtos...</p>
          </div>
        </div>
      )}
    </div>
  );
}