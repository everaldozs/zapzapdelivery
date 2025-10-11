'use client';

import { useState, useEffect } from 'react';
import { useRouter } from 'next/navigation';
import { format } from 'date-fns';
import { ptBR } from 'date-fns/locale';
import { FaPlus, FaEdit, FaTrash, FaCheck, FaFilter, FaFileInvoiceDollar } from 'react-icons/fa';
import { toast } from 'react-hot-toast';

type Conta = {
  codigo: string;
  descricao: string;
  valor: number;
  data_vencimento: string;
  status: string;
  tipo: 'pagar' | 'receber';
};

interface ListarContasProps {
  onNavigate?: (item: string) => void;
}

export default function ListarContas({ onNavigate }: ListarContasProps = {}) {
  const router = useRouter();
  const [contas, setContas] = useState<Conta[]>([]);
  const [isLoading, setIsLoading] = useState(true);
  const [filtroTipo, setFiltroTipo] = useState<string>('todos');
  const [filtroStatus, setFiltroStatus] = useState<string>('todos');
  const [filtroPeriodo, setFiltroPeriodo] = useState<string>('todos');
  const [dataInicio, setDataInicio] = useState<string>('');
  const [dataFim, setDataFim] = useState<string>('');
  const [ordenacao, setOrdenacao] = useState<string>('vencimento_asc');

  useEffect(() => {
    carregarContas();
  }, [filtroTipo, filtroStatus, filtroPeriodo, dataInicio, dataFim, ordenacao]);

  const carregarContas = async () => {
    setIsLoading(true);
    try {
      // Construir parâmetros de filtro
      const params = new URLSearchParams();
      
      if (filtroStatus !== 'todos') {
        params.append('status', filtroStatus);
      }
      
      if (filtroPeriodo === 'personalizado' && dataInicio && dataFim) {
        params.append('data_inicio', dataInicio);
        params.append('data_fim', dataFim);
      } else if (filtroPeriodo === 'mes_atual') {
        const hoje = new Date();
        const primeiroDia = new Date(hoje.getFullYear(), hoje.getMonth(), 1);
        const ultimoDia = new Date(hoje.getFullYear(), hoje.getMonth() + 1, 0);
        params.append('data_inicio', format(primeiroDia, 'yyyy-MM-dd'));
        params.append('data_fim', format(ultimoDia, 'yyyy-MM-dd'));
      }

      // Buscar contas a pagar
      let contasPagar: any[] = [];
      if (filtroTipo === 'todos' || filtroTipo === 'pagar') {
        const responsePagar = await fetch(`/api/contas-pagar?${params.toString()}`, {
          method: 'GET',
          credentials: 'include',
          headers: {
            'Content-Type': 'application/json',
          },
        });
        if (responsePagar.ok) {
          contasPagar = await responsePagar.json();
          contasPagar = contasPagar.map(conta => ({ ...conta, tipo: 'pagar' }));
        }
      }

      // Buscar contas a receber
      let contasReceber: any[] = [];
      if (filtroTipo === 'todos' || filtroTipo === 'receber') {
        const responseReceber = await fetch(`/api/contas-receber?${params.toString()}`, {
          method: 'GET',
          credentials: 'include',
          headers: {
            'Content-Type': 'application/json',
          },
        });
        if (responseReceber.ok) {
          contasReceber = await responseReceber.json();
          contasReceber = contasReceber.map(conta => ({ ...conta, tipo: 'receber' }));
        }
      }

      // Combinar e ordenar resultados
      let todasContas = [...contasPagar, ...contasReceber];
      
      switch (ordenacao) {
        case 'vencimento_asc':
          todasContas.sort((a, b) => new Date(a.data_vencimento).getTime() - new Date(b.data_vencimento).getTime());
          break;
        case 'vencimento_desc':
          todasContas.sort((a, b) => new Date(b.data_vencimento).getTime() - new Date(a.data_vencimento).getTime());
          break;
        case 'valor_asc':
          todasContas.sort((a, b) => a.valor - b.valor);
          break;
        case 'valor_desc':
          todasContas.sort((a, b) => b.valor - a.valor);
          break;
      }

      setContas(todasContas);
    } catch (error) {
      console.error('Erro ao carregar contas:', error);
      toast.error('Erro ao carregar contas');
    } finally {
      setIsLoading(false);
    }
  };

  const handleExcluirConta = async (codigo: string, tipo: 'pagar' | 'receber') => {
    if (!confirm('Tem certeza que deseja excluir esta conta?')) {
      return;
    }

    try {
      const endpoint = tipo === 'pagar' ? '/api/contas-pagar' : '/api/contas-receber';
      const response = await fetch(`${endpoint}?codigo=${codigo}`, {
        method: 'DELETE',
        credentials: 'include',
        headers: {
          'Content-Type': 'application/json',
        },
      });

      if (!response.ok) {
        throw new Error('Erro ao excluir conta');
      }

      toast.success('Conta excluída com sucesso');
      carregarContas();
    } catch (error) {
      console.error('Erro ao excluir conta:', error);
      toast.error('Erro ao excluir conta');
    }
  };

  const handleBaixarConta = async (codigo: string, tipo: 'pagar' | 'receber') => {
    try {
      const endpoint = tipo === 'pagar' ? '/api/contas-pagar' : '/api/contas-receber';
      const statusField = tipo === 'pagar' ? 'pago' : 'recebido';
      const dateField = tipo === 'pagar' ? 'data_pagamento' : 'data_recebimento';
      
      const response = await fetch(endpoint, {
        method: 'PUT',
        credentials: 'include',
        headers: {
          'Content-Type': 'application/json',
        },
        body: JSON.stringify({
          codigo,
          status: statusField,
          [dateField]: new Date().toISOString(),
        }),
      });

      if (!response.ok) {
        throw new Error(`Erro ao baixar conta ${tipo}`);
      }

      toast.success(`Conta ${tipo === 'pagar' ? 'paga' : 'recebida'} com sucesso`);
      carregarContas();
    } catch (error) {
      console.error('Erro ao baixar conta:', error);
      toast.error('Erro ao processar operação');
    }
  };

  const getStatusClass = (status: string) => {
    switch (status) {
      case 'pendente':
        return 'bg-yellow-100 text-yellow-800';
      case 'pago':
      case 'recebido':
        return 'bg-green-100 text-green-800';
      case 'vencido':
        return 'bg-red-100 text-red-800';
      case 'cancelado':
        return 'bg-gray-100 text-gray-800';
      default:
        return 'bg-gray-100 text-gray-800';
    }
  };

  const getTipoClass = (tipo: 'pagar' | 'receber') => {
    return tipo === 'pagar' 
      ? 'bg-red-50 text-red-700 border-red-200' 
      : 'bg-green-50 text-green-700 border-green-200';
  };

  const formatarValor = (valor: number) => {
    return new Intl.NumberFormat('pt-BR', {
      style: 'currency',
      currency: 'BRL',
    }).format(valor);
  };

  const formatarData = (data: string) => {
    return format(new Date(data), 'dd/MM/yyyy', { locale: ptBR });
  };

  return (
    <>
      <div className="flex flex-col md:flex-row md:items-center justify-between mb-6">
        <h1 className="text-2xl font-bold text-gray-800 mb-4 md:mb-0">Gerenciamento de Contas</h1>
        <div className="flex flex-col sm:flex-row gap-2">
          <button
            onClick={() => {
              if (onNavigate) {
                onNavigate('contas-pagar');
              } else {
                router.push('/financeiro/contas-pagar/cadastro');
              }
            }}
            className="flex items-center justify-center px-4 py-2 bg-red-600 text-white rounded-md hover:bg-red-700 transition-colors"
          >
            <FaPlus className="mr-2" /> Nova Conta a Pagar
          </button>
          <button
            onClick={() => {
              if (onNavigate) {
                onNavigate('contas-receber');
              } else {
                router.push('/financeiro/contas-receber/cadastro');
              }
            }}
            className="flex items-center justify-center px-4 py-2 bg-green-600 text-white rounded-md hover:bg-green-700 transition-colors"
          >
            <FaPlus className="mr-2" /> Nova Conta a Receber
          </button>
        </div>
      </div>

      {/* Filtros */}
      <div className="bg-white rounded-lg shadow-md p-4 mb-6">
        <div className="flex items-center mb-4">
          <FaFilter className="text-gray-500 mr-2" />
          <h2 className="text-lg font-medium">Filtros</h2>
        </div>
        
        <div className="grid grid-cols-1 md:grid-cols-2 lg:grid-cols-4 gap-4">
          <div>
            <label className="block text-sm font-medium text-gray-700 mb-1">
              Tipo de Conta
            </label>
            <select
              value={filtroTipo}
              onChange={(e) => setFiltroTipo(e.target.value)}
              className="w-full px-3 py-2 border border-gray-300 rounded-md focus:outline-none focus:ring-2 focus:ring-green-500"
            >
              <option value="todos">Todos</option>
              <option value="pagar">Contas a Pagar</option>
              <option value="receber">Contas a Receber</option>
            </select>
          </div>
          
          <div>
            <label className="block text-sm font-medium text-gray-700 mb-1">
              Status
            </label>
            <select
              value={filtroStatus}
              onChange={(e) => setFiltroStatus(e.target.value)}
              className="w-full px-3 py-2 border border-gray-300 rounded-md focus:outline-none focus:ring-2 focus:ring-green-500"
            >
              <option value="todos">Todos</option>
              <option value="pendente">Pendente</option>
              <option value="pago">Pago</option>
              <option value="recebido">Recebido</option>
              <option value="vencido">Vencido</option>
              <option value="cancelado">Cancelado</option>
            </select>
          </div>
          
          <div>
            <label className="block text-sm font-medium text-gray-700 mb-1">
              Período
            </label>
            <select
              value={filtroPeriodo}
              onChange={(e) => setFiltroPeriodo(e.target.value)}
              className="w-full px-3 py-2 border border-gray-300 rounded-md focus:outline-none focus:ring-2 focus:ring-green-500"
            >
              <option value="todos">Todos</option>
              <option value="mes_atual">Mês Atual</option>
              <option value="personalizado">Personalizado</option>
            </select>
          </div>
          
          <div>
            <label className="block text-sm font-medium text-gray-700 mb-1">
              Ordenação
            </label>
            <select
              value={ordenacao}
              onChange={(e) => setOrdenacao(e.target.value)}
              className="w-full px-3 py-2 border border-gray-300 rounded-md focus:outline-none focus:ring-2 focus:ring-green-500"
            >
              <option value="vencimento_asc">Vencimento (mais próximo)</option>
              <option value="vencimento_desc">Vencimento (mais distante)</option>
              <option value="valor_asc">Valor (menor para maior)</option>
              <option value="valor_desc">Valor (maior para menor)</option>
            </select>
          </div>
        </div>
        
        {filtroPeriodo === 'personalizado' && (
          <div className="grid grid-cols-1 md:grid-cols-2 gap-4 mt-4">
            <div>
              <label className="block text-sm font-medium text-gray-700 mb-1">
                Data Inicial
              </label>
              <input
                type="date"
                value={dataInicio}
                onChange={(e) => setDataInicio(e.target.value)}
                className="w-full px-3 py-2 border border-gray-300 rounded-md focus:outline-none focus:ring-2 focus:ring-green-500"
              />
            </div>
            <div>
              <label className="block text-sm font-medium text-gray-700 mb-1">
                Data Final
              </label>
              <input
                type="date"
                value={dataFim}
                onChange={(e) => setDataFim(e.target.value)}
                className="w-full px-3 py-2 border border-gray-300 rounded-md focus:outline-none focus:ring-2 focus:ring-green-500"
              />
            </div>
          </div>
        )}
      </div>

      {/* Tabela de Contas */}
      <div className="bg-white rounded-lg shadow-md overflow-hidden">
        {isLoading ? (
          <div className="p-8 text-center">
            <p className="text-gray-500">Carregando contas...</p>
          </div>
        ) : contas.length === 0 ? (
          <div className="p-8 text-center">
            <FaFileInvoiceDollar className="mx-auto text-gray-400 text-5xl mb-4" />
            <p className="text-gray-500">Nenhuma conta encontrada com os filtros selecionados.</p>
          </div>
        ) : (
          <div className="overflow-x-auto">
            <table className="w-full">
              <thead className="bg-gray-50">
                <tr>
                  <th className="px-6 py-3 text-left text-xs font-medium text-gray-500 uppercase tracking-wider">
                    Tipo
                  </th>
                  <th className="px-6 py-3 text-left text-xs font-medium text-gray-500 uppercase tracking-wider">
                    Descrição
                  </th>
                  <th className="px-6 py-3 text-left text-xs font-medium text-gray-500 uppercase tracking-wider">
                    Valor
                  </th>
                  <th className="px-6 py-3 text-left text-xs font-medium text-gray-500 uppercase tracking-wider">
                    Vencimento
                  </th>
                  <th className="px-6 py-3 text-left text-xs font-medium text-gray-500 uppercase tracking-wider">
                    Status
                  </th>
                  <th className="px-6 py-3 text-right text-xs font-medium text-gray-500 uppercase tracking-wider">
                    Ações
                  </th>
                </tr>
              </thead>
              <tbody className="bg-white divide-y divide-gray-200">
                {contas.map((conta) => (
                  <tr key={`${conta.tipo}-${conta.codigo}`} className="hover:bg-gray-50">
                    <td className="px-6 py-4 whitespace-nowrap">
                      <span className={`px-2 py-1 text-xs font-medium rounded-full border ${getTipoClass(conta.tipo)}`}>
                        {conta.tipo === 'pagar' ? 'A Pagar' : 'A Receber'}
                      </span>
                    </td>
                    <td className="px-6 py-4">
                      <div className="text-sm text-gray-900">{conta.descricao}</div>
                    </td>
                    <td className="px-6 py-4 whitespace-nowrap">
                      <div className="text-sm font-medium text-gray-900">
                        {formatarValor(conta.valor)}
                      </div>
                    </td>
                    <td className="px-6 py-4 whitespace-nowrap">
                      <div className="text-sm text-gray-900">
                        {formatarData(conta.data_vencimento)}
                      </div>
                    </td>
                    <td className="px-6 py-4 whitespace-nowrap">
                      <span className={`px-2 py-1 text-xs font-medium rounded-full ${getStatusClass(conta.status)}`}>
                        {conta.status.charAt(0).toUpperCase() + conta.status.slice(1)}
                      </span>
                    </td>
                    <td className="px-6 py-4 whitespace-nowrap text-right text-sm font-medium">
                      <div className="flex justify-end space-x-2">
                        {conta.status === 'pendente' && (
                          <button
                            onClick={() => handleBaixarConta(conta.codigo, conta.tipo)}
                            className="text-green-600 hover:text-green-900"
                            title={conta.tipo === 'pagar' ? 'Marcar como pago' : 'Marcar como recebido'}
                          >
                            <FaCheck />
                          </button>
                        )}
                        <button
                          onClick={() => router.push(`/financeiro/contas-${conta.tipo}/editar?codigo=${conta.codigo}`)}
                          className="text-blue-600 hover:text-blue-900"
                          title="Editar"
                        >
                          <FaEdit />
                        </button>
                        <button
                          onClick={() => handleExcluirConta(conta.codigo, conta.tipo)}
                          className="text-red-600 hover:text-red-900"
                          title="Excluir"
                        >
                          <FaTrash />
                        </button>
                      </div>
                    </td>
                  </tr>
                ))}
              </tbody>
            </table>
          </div>
        )}
      </div>
    </>
  );
}