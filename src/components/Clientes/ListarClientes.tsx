'use client';

import React, { useEffect, useState } from 'react';
import { useToast } from '@/contexts/ToastContext';
import { useAuth } from '@/contexts/AuthContext';
import { Edit, Trash2, AlertTriangle } from 'lucide-react';

interface Endereco {
  endereco: string;
  numero?: string;
  complemento?: string;
  bairro?: string;
  cidade?: string;
  uf?: string;
  cep?: string;
  principal?: boolean;
}

interface Cliente {
  codigo: string;
  nome: string;
  sobrenome?: string;
  email?: string;
  telefone?: string;
  clientes_enderecos?: Endereco[];
}

interface Props {
  onNovo?: () => void;
  onEditar?: (cliente: Cliente) => void;
  refreshTrigger?: number;
}

export default function ListarClientes({ onNovo, onEditar, refreshTrigger }: Props) {
  const { showError, showSuccess } = useToast();
  const { usuario } = useAuth();
  const [clientes, setClientes] = useState<Cliente[]>([]);
  const [totalClientes, setTotalClientes] = useState<number>(0);
  const [loading, setLoading] = useState<boolean>(true);
  const [clienteParaExcluir, setClienteParaExcluir] = useState<Cliente | null>(null);
  const [excluindoCliente, setExcluindoCliente] = useState<boolean>(false);

  useEffect(() => {
    carregarClientes();
  }, [refreshTrigger]);

  const carregarClientes = async () => {
    setLoading(true);
    try {
      const response = await fetch('/api/clientes?limite=50', { credentials: 'include' });
      const result = await response.json();
      if (response.ok) {
        setClientes(result.clientes || []);
        setTotalClientes(result.total || (result.clientes?.length ?? 0));
      } else {
        showError('Erro ao carregar clientes', result.message || 'Tente novamente.');
      }
    } catch (error) {
      console.error('Erro ao carregar clientes:', error);
      showError('Erro inesperado', 'Não foi possível carregar clientes.');
    } finally {
      setLoading(false);
    }
  };

  const tipo = usuario?.tipo_usuario || (usuario as any)?.tipo;
  const podeExcluir = tipo === 'administrador' || tipo === 'estabelecimento';

  const handleExcluir = (cliente: Cliente) => {
    setClienteParaExcluir(cliente);
  };

  const confirmarExclusao = async () => {
    if (!clienteParaExcluir) return;
    try {
      setExcluindoCliente(true);
      const response = await fetch(`/api/clientes?codigo=${clienteParaExcluir.codigo}`, {
        method: 'DELETE',
        credentials: 'include',
      });
      const data = await response.json();
      if (!response.ok) {
        throw new Error(data.message || 'Erro ao excluir cliente');
      }
      showSuccess('Cliente excluído com sucesso');
      setClienteParaExcluir(null);
      await carregarClientes();
    } catch (error) {
      console.error('Erro ao excluir cliente:', error);
      showError('Erro ao excluir cliente', error instanceof Error ? error.message : 'Tente novamente.');
    } finally {
      setExcluindoCliente(false);
    }
  };

  const cancelarExclusao = () => {
    setClienteParaExcluir(null);
  };

  return (
    <div className="bg-white rounded-lg shadow p-4 sm:p-6">
      <div className="flex flex-col sm:flex-row items-start sm:items-center justify-between mb-4 sm:mb-6 space-y-3 sm:space-y-0">
        <h2 className="text-lg sm:text-xl font-semibold text-gray-800">
          Clientes
          <span className="ml-2 text-sm text-gray-500">{totalClientes}</span>
        </h2>
        {onNovo && (
          <button
            onClick={onNovo}
            className="w-full sm:w-auto px-4 py-2 bg-green-600 text-white rounded hover:bg-green-700 text-sm"
          >
            Novo Cliente
          </button>
        )}
      </div>

      {loading ? (
        <div className="text-gray-600 text-center py-8">Carregando...</div>
      ) : (
        <>
          {/* Tabela - Desktop */}
          <div className="hidden lg:block overflow-x-auto">
            <table className="min-w-full divide-y divide-gray-200">
              <thead className="bg-gray-50">
                <tr>
                  <th className="px-4 py-2 text-left text-xs font-medium text-gray-500 uppercase">Nome</th>
                  <th className="px-4 py-2 text-left text-xs font-medium text-gray-500 uppercase">Email</th>
                  <th className="px-4 py-2 text-left text-xs font-medium text-gray-500 uppercase">Telefone</th>
                  <th className="px-4 py-2 text-left text-xs font-medium text-gray-500 uppercase">Endereço Principal</th>
                  <th className="px-4 py-2 text-right text-xs font-medium text-gray-500 uppercase">Ações</th>
                </tr>
              </thead>
              <tbody className="bg-white divide-y divide-gray-200">
                {clientes.map((c) => {
                  const endPrincipal = c.clientes_enderecos?.find(e => e.principal);
                  return (
                    <tr key={c.codigo} className="hover:bg-gray-50">
                      <td className="px-4 py-2 text-sm text-gray-800">{c.nome} {c.sobrenome || ''}</td>
                      <td className="px-4 py-2 text-sm text-gray-600">{c.email || '-'}</td>
                      <td className="px-4 py-2 text-sm text-gray-600">{c.telefone || '-'}</td>
                      <td className="px-4 py-2 text-sm text-gray-600">
                        {endPrincipal ? (
                          <span>
                            {endPrincipal.endereco}
                            {endPrincipal.numero ? `, ${endPrincipal.numero}` : ''}
                            {endPrincipal.bairro ? ` - ${endPrincipal.bairro}` : ''}
                            {endPrincipal.cidade ? ` - ${endPrincipal.cidade}` : ''}
                            {endPrincipal.uf ? `/${endPrincipal.uf}` : ''}
                            {endPrincipal.cep ? ` - CEP: ${endPrincipal.cep}` : ''}
                          </span>
                        ) : '-'}
                      </td>
                      <td className="px-4 py-2 text-sm text-gray-600">
                        <div className="flex justify-end space-x-2">
                          {onEditar && (
                            <button
                              onClick={() => onEditar(c)}
                              className="p-1 rounded transition-colors"
                              style={{ backgroundColor: '#DBFCE7', color: '#065f46' }}
                              title="Editar cliente"
                            >
                              <Edit className="h-4 w-4" />
                            </button>
                          )}
                          {podeExcluir && (
                            <button
                              onClick={() => handleExcluir(c)}
                              className="text-red-600 hover:text-red-900 p-1 rounded"
                              title="Excluir cliente"
                            >
                              <Trash2 className="h-4 w-4" />
                            </button>
                          )}
                        </div>
                      </td>
                    </tr>
                  );
                })}
              </tbody>
            </table>
          </div>

          {/* Cards - Mobile/Tablet */}
          <div className="lg:hidden space-y-4">
            {clientes.length === 0 ? (
              <div className="text-center py-8 text-gray-500">
                Nenhum cliente encontrado
              </div>
            ) : (
              clientes.map((c) => {
                const endPrincipal = c.clientes_enderecos?.find(e => e.principal);
                return (
                  <div key={c.codigo} className="bg-gray-50 rounded-lg p-4 border border-gray-200">
                    <div className="flex items-start justify-between mb-3">
                      <div className="min-w-0 flex-1">
                        <h3 className="text-sm font-medium text-gray-900 truncate">
                          {c.nome} {c.sobrenome || ''}
                        </h3>
                        <p className="text-xs text-gray-500 truncate">
                          {c.email || 'Sem email'}
                        </p>
                      </div>
                      <div className="flex space-x-2 ml-2">
                        {onEditar && (
                          <button
                            onClick={() => onEditar(c)}
                            className="p-1 rounded transition-colors"
                            style={{ backgroundColor: '#DBFCE7', color: '#065f46' }}
                            title="Editar cliente"
                          >
                            <Edit className="h-4 w-4" />
                          </button>
                        )}
                        {podeExcluir && (
                          <button
                            onClick={() => handleExcluir(c)}
                            className="text-red-600 hover:text-red-900 p-1 rounded"
                            title="Excluir cliente"
                          >
                            <Trash2 className="h-4 w-4" />
                          </button>
                        )}
                      </div>
                    </div>
                    
                    <div className="space-y-2 text-xs">
                      <div>
                        <span className="text-gray-500">Telefone:</span>
                        <p className="font-medium text-gray-900">{c.telefone || '-'}</p>
                      </div>
                      <div>
                        <span className="text-gray-500">Endereço:</span>
                        <p className="font-medium text-gray-900 text-wrap">
                          {endPrincipal ? (
                            <>
                              {endPrincipal.endereco}
                              {endPrincipal.numero ? `, ${endPrincipal.numero}` : ''}
                              {endPrincipal.bairro ? ` - ${endPrincipal.bairro}` : ''}
                              {endPrincipal.cidade ? ` - ${endPrincipal.cidade}` : ''}
                              {endPrincipal.uf ? `/${endPrincipal.uf}` : ''}
                              {endPrincipal.cep ? ` - CEP: ${endPrincipal.cep}` : ''}
                            </>
                          ) : '-'}
                        </p>
                      </div>
                    </div>
                  </div>
                );
              })
            )}
          </div>
        </>
      )}

      {/* Modal de Confirmação de Exclusão */}
      {clienteParaExcluir && (
        <div className="fixed inset-0 bg-black bg-opacity-50 flex items-center justify-center z-50 p-4">
          <div className="bg-white rounded-lg p-4 sm:p-6 max-w-md w-full">
            <div className="flex items-center mb-4">
              <AlertTriangle className="h-5 sm:h-6 w-5 sm:w-6 text-red-500 mr-2" />
              <h3 className="text-base sm:text-lg font-semibold text-gray-900">Confirmar Exclusão</h3>
            </div>
            <p className="text-sm sm:text-base text-gray-600 mb-4 sm:mb-6">
              Tem certeza que deseja excluir o cliente <strong>{clienteParaExcluir.nome} {clienteParaExcluir.sobrenome}</strong>? Esta ação não pode ser desfeita.
            </p>
            <div className="flex flex-col sm:flex-row justify-end space-y-2 sm:space-y-0 sm:space-x-4">
              <button
                onClick={cancelarExclusao}
                disabled={excluindoCliente}
                className="w-full sm:w-auto px-4 py-2 border border-gray-300 rounded-md text-gray-700 hover:bg-gray-50 disabled:opacity-50 text-sm"
              >
                Cancelar
              </button>
              <button
                onClick={confirmarExclusao}
                disabled={excluindoCliente}
                className="w-full sm:w-auto px-4 py-2 bg-red-500 text-white rounded-md hover:bg-red-600 disabled:opacity-50 text-sm"
              >
                {excluindoCliente ? 'Excluindo...' : 'Excluir'}
              </button>
            </div>
          </div>
        </div>
      )}
    </div>
  );
}