'use client';

import React, { useState, useEffect } from 'react';
import { useToast } from '@/contexts/ToastContext';
import { 
  Search, 
  Filter, 
  Eye, 
  Edit, 
  Trash2, 
  Plus, 
  Building, 
  MapPin, 
  Phone, 
  Mail,
  RefreshCw,
  ChevronLeft,
  ChevronRight,
  AlertTriangle
} from 'lucide-react';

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

interface ListagemEstabelecimentosProps {
  onNovoEstabelecimento?: () => void;
  onEditarEstabelecimento?: (estabelecimento: Estabelecimento) => void;
  onVisualizarEstabelecimento?: (estabelecimento: Estabelecimento) => void;
}

const TIPOS_ESTABELECIMENTO = [
  { value: '', label: 'Todos os tipos' },
  { value: 'hamburgueria', label: 'Hamburgueria' },
  { value: 'restaurante', label: 'Restaurante' },
  { value: 'acaiteria', label: 'Açaiteria' },
  { value: 'espetaria', label: 'Espetaria' },
  { value: 'lanchonetes', label: 'Lanchonetes' },
  { value: 'marmitaria', label: 'Marmitaria' },
  { value: 'confeitaria', label: 'Confeitaria' },
  { value: 'outros', label: 'Outros' }
];

const ESTADOS_BRASIL = [
  { value: '', label: 'Todos os estados' },
  { value: 'AC', label: 'Acre' },
  { value: 'AL', label: 'Alagoas' },
  { value: 'AP', label: 'Amapá' },
  { value: 'AM', label: 'Amazonas' },
  { value: 'BA', label: 'Bahia' },
  { value: 'CE', label: 'Ceará' },
  { value: 'DF', label: 'Distrito Federal' },
  { value: 'ES', label: 'Espírito Santo' },
  { value: 'GO', label: 'Goiás' },
  { value: 'MA', label: 'Maranhão' },
  { value: 'MT', label: 'Mato Grosso' },
  { value: 'MS', label: 'Mato Grosso do Sul' },
  { value: 'MG', label: 'Minas Gerais' },
  { value: 'PA', label: 'Pará' },
  { value: 'PB', label: 'Paraíba' },
  { value: 'PR', label: 'Paraná' },
  { value: 'PE', label: 'Pernambuco' },
  { value: 'PI', label: 'Piauí' },
  { value: 'RJ', label: 'Rio de Janeiro' },
  { value: 'RN', label: 'Rio Grande do Norte' },
  { value: 'RS', label: 'Rio Grande do Sul' },
  { value: 'RO', label: 'Rondônia' },
  { value: 'RR', label: 'Roraima' },
  { value: 'SC', label: 'Santa Catarina' },
  { value: 'SP', label: 'São Paulo' },
  { value: 'SE', label: 'Sergipe' },
  { value: 'TO', label: 'Tocantins' }
];

export default function ListagemEstabelecimentos({
  onNovoEstabelecimento,
  onEditarEstabelecimento,
  onVisualizarEstabelecimento
}: ListagemEstabelecimentosProps) {
  const [estabelecimentos, setEstabelecimentos] = useState<Estabelecimento[]>([]);
  const [loading, setLoading] = useState(true);
  const [error, setError] = useState<string | null>(null);
  const { showSuccess, showError } = useToast();
  
  // Filtros
  const [busca, setBusca] = useState('');
  const [tipoFiltro, setTipoFiltro] = useState('');
  const [estadoFiltro, setEstadoFiltro] = useState('');
  
  // Paginação
  const [paginaAtual, setPaginaAtual] = useState(1);
  const [showDeleteModal, setShowDeleteModal] = useState<{
    show: boolean;
    codigo: string;
    nome: string;
  }>({ show: false, codigo: '', nome: '' });
  const [excluindoEstabelecimento, setExcluindoEstabelecimento] = useState(false);
  const itensPorPagina = 10;

  // Carregar estabelecimentos
  const carregarEstabelecimentos = async () => {
    try {
      setLoading(true);
      setError(null);
      
      const response = await fetch('/api/estabelecimentos');
      const result = await response.json();
      
      if (response.ok && result.success) {
        setEstabelecimentos(result.data || []);
      } else {
        showError(result.message || 'Erro ao carregar estabelecimentos');
      }
    } catch (err) {
      console.error('Erro ao carregar estabelecimentos:', err);
      showError('Erro interno do servidor');
    } finally {
      setLoading(false);
    }
  };

  // Excluir estabelecimento
  const excluirEstabelecimento = async (codigo: string) => {
    try {
      setExcluindoEstabelecimento(true);
      
      const response = await fetch(`/api/estabelecimentos/${codigo}`, {
        method: 'DELETE'
      });
      
      const result = await response.json();
      
      if (response.ok && result.success) {
        showSuccess('Estabelecimento excluído com sucesso!');
        
        // Otimização: Atualizar a lista localmente em vez de recarregar da API
        setEstabelecimentos(prev => prev.filter(est => est.codigo !== codigo));
        
        setShowDeleteModal({ show: false, codigo: '', nome: '' });
      } else {
        showError(result.message || 'Erro ao excluir estabelecimento');
      }
    } catch (err) {
      console.error('Erro ao excluir estabelecimento:', err);
      showError('Erro interno do servidor');
    } finally {
      setExcluindoEstabelecimento(false);
    }
  };

  const cancelarExclusao = () => {
    setShowDeleteModal({ show: false, codigo: '', nome: '' });
  };

  // Filtrar estabelecimentos
  const estabelecimentosFiltrados = estabelecimentos.filter(estabelecimento => {
    const matchBusca = !busca || 
      estabelecimento.nome.toLowerCase().includes(busca.toLowerCase()) ||
      estabelecimento.cnpj.includes(busca) ||
      estabelecimento.nome_proprietario?.toLowerCase().includes(busca.toLowerCase());
    
    const matchTipo = !tipoFiltro || estabelecimento.tipo_estabelecimento === tipoFiltro;
    const matchEstado = !estadoFiltro || estabelecimento.uf === estadoFiltro;
    
    return matchBusca && matchTipo && matchEstado;
  });

  // Paginação
  const totalPaginas = Math.ceil(estabelecimentosFiltrados.length / itensPorPagina);
  const indiceInicio = (paginaAtual - 1) * itensPorPagina;
  const indiceFim = indiceInicio + itensPorPagina;
  const estabelecimentosPaginados = estabelecimentosFiltrados.slice(indiceInicio, indiceFim);

  // Formatar tipo de estabelecimento
  const formatarTipo = (tipo: string) => {
    const tipoObj = TIPOS_ESTABELECIMENTO.find(t => t.value === tipo);
    return tipoObj ? tipoObj.label : tipo;
  };

  // Formatar data
  const formatarData = (data: string) => {
    if (!data) return 'Data não informada';
    
    try {
      const dataObj = new Date(data);
      
      // Verificar se a data é válida
      if (isNaN(dataObj.getTime())) {
        return 'Data inválida';
      }
      
      return dataObj.toLocaleDateString('pt-BR', {
        day: '2-digit',
        month: '2-digit',
        year: 'numeric'
      });
    } catch (error) {
      console.error('Erro ao formatar data:', error);
      return 'Data inválida';
    }
  };

  useEffect(() => {
    carregarEstabelecimentos();
  }, []);

  // Reset página quando filtros mudam
  useEffect(() => {
    setPaginaAtual(1);
  }, [busca, tipoFiltro, estadoFiltro]);

  return (
    <div className="p-6 bg-white dark:bg-gray-800 rounded-lg shadow-lg">
      {/* Cabeçalho */}
      <div className="flex flex-col sm:flex-row justify-between items-start sm:items-center mb-6 gap-4">
        <div>
          <h2 className="text-2xl font-bold text-gray-900 dark:text-white flex items-center gap-2">
            <Building className="w-6 h-6" />
            Estabelecimentos Cadastrados
          </h2>
          <p className="text-gray-600 dark:text-gray-400 mt-1">
            {estabelecimentosFiltrados.length} estabelecimento(s) encontrado(s)
          </p>
        </div>
        
        <div className="flex gap-2">
          <button
            onClick={carregarEstabelecimentos}
            disabled={loading}
            className="flex items-center gap-2 px-4 py-2 rounded-lg disabled:opacity-50 transition-colors"
            style={{ backgroundColor: '#DBFCE7', color: '#065f46', border: '1px solid #DBFCE7' }}
          >
            <RefreshCw className={`w-4 h-4 ${loading ? 'animate-spin' : ''}`} />
            Atualizar
          </button>
          
          {onNovoEstabelecimento && (
            <button
              onClick={onNovoEstabelecimento}
              className="flex items-center gap-2 px-4 py-2 rounded-lg transition-colors"
              style={{ backgroundColor: '#00A63E', color: '#ffffff', border: '1px solid #00A63E' }}
            >
              <Plus className="w-4 h-4" />
              Novo Estabelecimento
            </button>
          )}
        </div>
      </div>

      {/* Filtros */}
      <div className="grid grid-cols-1 md:grid-cols-4 gap-4 mb-6">
        <div className="md:col-span-2">
          <div className="relative">
            <Search className="absolute left-3 top-1/2 transform -translate-y-1/2 text-gray-400 w-4 h-4" />
            <input
              type="text"
              placeholder="Buscar por nome, CNPJ ou proprietário..."
              value={busca}
              onChange={(e) => setBusca(e.target.value)}
              className="w-full pl-10 pr-4 py-2 border border-gray-300 rounded-lg focus:ring-2 focus:ring-blue-500 focus:border-transparent dark:bg-gray-700 dark:border-gray-600 dark:text-white"
            />
          </div>
        </div>
        
        <div>
          <select
            value={tipoFiltro}
            onChange={(e) => setTipoFiltro(e.target.value)}
            className="w-full px-3 py-2 border border-gray-300 rounded-lg focus:ring-2 focus:ring-blue-500 focus:border-transparent dark:bg-gray-700 dark:border-gray-600 dark:text-white"
          >
            {TIPOS_ESTABELECIMENTO.map(tipo => (
              <option key={tipo.value} value={tipo.value}>{tipo.label}</option>
            ))}
          </select>
        </div>
        
        <div>
          <select
            value={estadoFiltro}
            onChange={(e) => setEstadoFiltro(e.target.value)}
            className="w-full px-3 py-2 border border-gray-300 rounded-lg focus:ring-2 focus:ring-blue-500 focus:border-transparent dark:bg-gray-700 dark:border-gray-600 dark:text-white"
          >
            {ESTADOS_BRASIL.map(estado => (
              <option key={estado.value} value={estado.value}>{estado.label}</option>
            ))}
          </select>
        </div>
      </div>

      {/* Conteúdo */}
      {error && (
        <div className="bg-red-50 border border-red-200 text-red-700 px-4 py-3 rounded-lg mb-4">
          {error}
        </div>
      )}

      {loading ? (
        <div className="flex justify-center items-center py-12">
          <RefreshCw className="w-8 h-8 animate-spin text-blue-600" />
          <span className="ml-2 text-gray-600 dark:text-gray-400">Carregando estabelecimentos...</span>
        </div>
      ) : estabelecimentosPaginados.length === 0 ? (
        <div className="text-center py-12">
          <Building className="w-16 h-16 text-gray-400 mx-auto mb-4" />
          <h3 className="text-lg font-medium text-gray-900 dark:text-white mb-2">
            Nenhum estabelecimento encontrado
          </h3>
          <p className="text-gray-600 dark:text-gray-400">
            {estabelecimentos.length === 0 
              ? 'Ainda não há estabelecimentos cadastrados.'
              : 'Tente ajustar os filtros de busca.'
            }
          </p>
        </div>
      ) : (
        <>
          {/* Tabela */}
          <div className="overflow-x-auto">
            <table className="w-full border-collapse">
              <thead>
                <tr className="border-b border-gray-200 dark:border-gray-700">
                  <th className="text-left py-3 px-4 font-medium text-gray-900 dark:text-white">Estabelecimento</th>
                  <th className="text-left py-3 px-4 font-medium text-gray-900 dark:text-white">Tipo</th>
                  <th className="text-left py-3 px-4 font-medium text-gray-900 dark:text-white">Localização</th>
                  <th className="text-left py-3 px-4 font-medium text-gray-900 dark:text-white">Contato</th>
                  <th className="text-left py-3 px-4 font-medium text-gray-900 dark:text-white">Cadastro</th>
                  <th className="text-center py-3 px-4 font-medium text-gray-900 dark:text-white">Ações</th>
                </tr>
              </thead>
              <tbody>
                {estabelecimentosPaginados.map((estabelecimento) => (
                  <tr key={estabelecimento.codigo} className="border-b border-gray-100 dark:border-gray-700 hover:bg-gray-50 dark:hover:bg-gray-700">
                    <td className="py-4 px-4">
                      <div>
                        <div className="font-medium text-gray-900 dark:text-white">
                          {estabelecimento.nome}
                        </div>
                        <div className="text-sm text-gray-600 dark:text-gray-400">
                          CNPJ: {estabelecimento.cnpj}
                        </div>
                        {estabelecimento.nome_proprietario && (
                          <div className="text-sm text-gray-600 dark:text-gray-400">
                            Proprietário: {estabelecimento.nome_proprietario}
                          </div>
                        )}
                      </div>
                    </td>
                    <td className="py-4 px-4">
                      <span className="inline-flex items-center px-2.5 py-0.5 rounded-full text-xs font-medium bg-blue-100 text-blue-800 dark:bg-blue-900 dark:text-blue-200">
                        {formatarTipo(estabelecimento.tipo_estabelecimento)}
                      </span>
                    </td>
                    <td className="py-4 px-4">
                      <div className="text-sm">
                        {estabelecimento.cidade && estabelecimento.uf && (
                          <div className="flex items-center gap-1 text-gray-900 dark:text-white">
                            <MapPin className="w-3 h-3" />
                            {estabelecimento.cidade}, {estabelecimento.uf}
                          </div>
                        )}
                        {estabelecimento.bairro && (
                          <div className="text-gray-600 dark:text-gray-400">
                            {estabelecimento.bairro}
                          </div>
                        )}
                      </div>
                    </td>
                    <td className="py-4 px-4">
                      <div className="text-sm">
                        {estabelecimento.telefone && (
                          <div className="flex items-center gap-1 text-gray-900 dark:text-white">
                            <Phone className="w-3 h-3" />
                            {estabelecimento.telefone}
                          </div>
                        )}
                        {estabelecimento.email && (
                          <div className="flex items-center gap-1 text-gray-600 dark:text-gray-400">
                            <Mail className="w-3 h-3" />
                            {estabelecimento.email}
                          </div>
                        )}
                      </div>
                    </td>
                    <td className="py-4 px-4 text-sm text-gray-600 dark:text-gray-400">
                      {formatarData(estabelecimento.data_criacao)}
                    </td>
                    <td className="py-4 px-4">
                      <div className="flex justify-center gap-2">
                        {onVisualizarEstabelecimento && (
                          <button
                            onClick={() => onVisualizarEstabelecimento(estabelecimento)}
                            className="p-0.5 rounded transition-colors"
                            style={{ color: '#ffffff', backgroundColor: '#193CB8' }}
                            title="Visualizar"
                          >
                            <Eye className="w-4 h-4" />
                          </button>
                        )}
                        
                        {onEditarEstabelecimento && (
                          <button
                            onClick={() => onEditarEstabelecimento(estabelecimento)}
                            className="p-1 rounded transition-colors"
                            style={{ color: '#065f46', backgroundColor: '#DBFCE7' }}
                            title="Editar"
                          >
                            <Edit className="w-4 h-4" />
                          </button>
                        )}
                        
                        <button
                          onClick={() => setShowDeleteModal({ 
                            show: true, 
                            codigo: estabelecimento.codigo, 
                            nome: estabelecimento.nome 
                          })}
                          className="p-1 text-red-600 hover:text-red-800 hover:bg-red-100 rounded transition-colors"
                          title="Excluir"
                        >
                          <Trash2 className="w-4 h-4" />
                        </button>
                      </div>
                    </td>
                  </tr>
                ))}
              </tbody>
            </table>
          </div>

          {/* Paginação */}
          {totalPaginas > 1 && (
            <div className="flex justify-between items-center mt-6">
              <div className="text-sm text-gray-600 dark:text-gray-400">
                Mostrando {indiceInicio + 1} a {Math.min(indiceFim, estabelecimentosFiltrados.length)} de {estabelecimentosFiltrados.length} estabelecimentos
              </div>
              
              <div className="flex gap-2">
                <button
                  onClick={() => setPaginaAtual(paginaAtual - 1)}
                  disabled={paginaAtual === 1}
                  className="flex items-center gap-1 px-3 py-2 rounded-lg disabled:opacity-50 disabled:cursor-not-allowed transition-colors"
                  style={{ backgroundColor: '#DBFCE7', color: '#065f46', border: '1px solid #DBFCE7' }}
                >
                  <ChevronLeft className="w-4 h-4" />
                  Anterior
                </button>
                
                <span className="flex items-center px-4 py-2 text-sm text-gray-600 dark:text-gray-400">
                  Página {paginaAtual} de {totalPaginas}
                </span>
                
                <button
                  onClick={() => setPaginaAtual(paginaAtual + 1)}
                  disabled={paginaAtual === totalPaginas}
                  className="flex items-center gap-1 px-3 py-2 rounded-lg disabled:opacity-50 disabled:cursor-not-allowed transition-colors"
                  style={{ backgroundColor: '#DBFCE7', color: '#065f46', border: '1px solid #DBFCE7' }}
                >
                  Próxima
                  <ChevronRight className="w-4 h-4" />
                </button>
              </div>
            </div>
          )}
        </>
      )}

      {/* Modal de Confirmação de Exclusão */}
      {showDeleteModal.show && (
        <div className="fixed inset-0 bg-black bg-opacity-50 flex items-center justify-center z-50">
          <div className="bg-white dark:bg-gray-800 rounded-xl shadow-2xl max-w-md w-full mx-4 transform transition-all">
            <div className="p-6">
              {/* Header do Modal */}
              <div className="flex items-center mb-6">
                <div className="flex-shrink-0 w-12 h-12 bg-red-100 dark:bg-red-900/30 rounded-full flex items-center justify-center">
                  <AlertTriangle className="w-6 h-6 text-red-600 dark:text-red-400" />
                </div>
                <div className="ml-4">
                  <h3 className="text-lg font-semibold text-gray-900 dark:text-white">
                    Confirmar Exclusão
                  </h3>
                  <p className="text-sm text-gray-500 dark:text-gray-400">
                    Esta ação não pode ser desfeita
                  </p>
                </div>
              </div>

              {/* Conteúdo do Modal */}
              <div className="mb-6">
                <p className="text-gray-700 dark:text-gray-300 leading-relaxed">
                  Tem certeza que deseja excluir o estabelecimento{' '}
                  <span className="font-semibold text-gray-900 dark:text-white">
                    "{showDeleteModal.nome}"
                  </span>
                  ?
                </p>
                <div className="mt-3 p-3 bg-amber-50 dark:bg-amber-900/20 border border-amber-200 dark:border-amber-700 rounded-lg">
                  <p className="text-sm text-amber-800 dark:text-amber-200">
                    <strong>Atenção:</strong> Todos os dados relacionados ao estabelecimento, incluindo usuários e configurações, serão permanentemente removidos.
                  </p>
                </div>
              </div>

              {/* Botões de Ação */}
              <div className="flex justify-end space-x-3">
                <button
                  onClick={cancelarExclusao}
                  disabled={excluindoEstabelecimento}
                  className="px-4 py-2 border border-gray-300 dark:border-gray-600 rounded-lg text-gray-700 dark:text-gray-300 hover:bg-gray-50 dark:hover:bg-gray-700 disabled:opacity-50 disabled:cursor-not-allowed transition-colors font-medium"
                >
                  Cancelar
                </button>
                <button
                  onClick={() => excluirEstabelecimento(showDeleteModal.codigo)}
                  disabled={excluindoEstabelecimento}
                  className="px-4 py-2 bg-red-600 hover:bg-red-700 disabled:bg-red-400 text-white rounded-lg disabled:cursor-not-allowed transition-colors font-medium flex items-center space-x-2"
                >
                  {excluindoEstabelecimento ? (
                    <>
                      <div className="w-4 h-4 border-2 border-white border-t-transparent rounded-full animate-spin"></div>
                      <span>Excluindo...</span>
                    </>
                  ) : (
                    <>
                      <Trash2 className="w-4 h-4" />
                      <span>Excluir</span>
                    </>
                  )}
                </button>
              </div>
            </div>
          </div>
        </div>
      )}
    </div>
  );
}