'use client';

import React, { useState, useEffect } from 'react';
import { 
  Database, 
  Table, 
  Users, 
  HardDrive, 
  Shield, 
  Code, 
  Eye, 
  RefreshCw,
  AlertCircle,
  CheckCircle,
  Info
} from 'lucide-react';

interface DatabaseAnalysis {
  database: {
    url: string;
    project: string;
  };
  tables: {
    total: number;
    list: Array<{
      table_name: string;
      table_type: string;
    }>;
    details: Array<{
      name: string;
      type: string;
      columns: Array<{
        column_name: string;
        data_type: string;
        is_nullable: string;
        column_default: string;
      }>;
      recordCount: number;
    }>;
  };
  authentication: {
    totalUsers: number;
    users: Array<{
      id: string;
      email: string;
      created_at: string;
      last_sign_in_at: string;
      email_confirmed_at: string;
    }>;
  };
  storage: {
    totalBuckets: number;
    buckets: Array<{
      id: string;
      name: string;
      public: boolean;
      created_at: string;
    }>;
  };
  functions: {
    total: number;
    list: Array<{
      routine_name: string;
      routine_type: string;
      data_type: string;
    }>;
  };
  views: {
    total: number;
    list: Array<{
      table_name: string;
    }>;
  };
  timestamp: string;
}

export default function DatabaseAnalysis() {
  const [analysis, setAnalysis] = useState<DatabaseAnalysis | null>(null);
  const [loading, setLoading] = useState(false);
  const [error, setError] = useState<string | null>(null);
  const [selectedTable, setSelectedTable] = useState<string | null>(null);

  const fetchAnalysis = async () => {
    setLoading(true);
    setError(null);
    
    try {
      const response = await fetch('/api/analyze-database');
      if (!response.ok) {
        throw new Error('Erro ao buscar análise do banco');
      }
      
      const data = await response.json();
      setAnalysis(data);
    } catch (err) {
      setError(err instanceof Error ? err.message : 'Erro desconhecido');
    } finally {
      setLoading(false);
    }
  };

  useEffect(() => {
    fetchAnalysis();
  }, []);

  const getTableDetails = (tableName: string) => {
    return analysis?.tables.details.find(table => table.name === tableName);
  };

  if (loading) {
    return (
      <div className="flex items-center justify-center p-8">
        <RefreshCw className="animate-spin mr-2" size={24} />
        <span>Analisando banco de dados...</span>
      </div>
    );
  }

  if (error) {
    return (
      <div className="bg-red-50 dark:bg-red-900/20 border border-red-200 dark:border-red-800 rounded-lg p-6">
        <div className="flex items-center">
          <AlertCircle className="text-red-500 mr-2" size={24} />
          <div>
            <h3 className="text-lg font-semibold text-red-800 dark:text-red-200">
              Erro na Análise
            </h3>
            <p className="text-red-600 dark:text-red-300">{error}</p>
          </div>
        </div>
      </div>
    );
  }

  if (!analysis) {
    return (
      <div className="text-center p-8">
        <Info size={48} className="mx-auto text-gray-400 mb-4" />
        <p className="text-gray-600 dark:text-gray-400">Nenhuma análise disponível</p>
      </div>
    );
  }

  return (
    <div className="p-6 space-y-6">
      {/* Header */}
      <div className="flex items-center justify-between">
        <div>
          <h1 className="text-2xl font-bold text-gray-900 dark:text-white">
            Análise do Banco de Dados
          </h1>
          <p className="text-gray-600 dark:text-gray-400">
            Projeto: {analysis.database.project}
          </p>
        </div>
        <button
          onClick={fetchAnalysis}
          style={{ backgroundColor: '#22C55E' }}
          className="flex items-center space-x-2 px-4 py-2 text-white rounded-lg hover:bg-green-600 transition-colors"
          onMouseEnter={(e) => e.currentTarget.style.backgroundColor = '#16A34A'}
          onMouseLeave={(e) => e.currentTarget.style.backgroundColor = '#22C55E'}
        >
          <RefreshCw size={16} />
          <span>Atualizar</span>
        </button>
      </div>

      {/* Resumo Geral */}
      <div className="grid grid-cols-1 md:grid-cols-2 lg:grid-cols-4 gap-6">
        <div className="bg-white dark:bg-gray-800 rounded-lg shadow-sm border border-gray-200 dark:border-gray-700 p-6">
          <div className="flex items-center justify-between">
            <div>
              <p className="text-sm font-medium text-gray-600 dark:text-gray-400">Tabelas</p>
              <p className="text-2xl font-bold text-gray-900 dark:text-white">{analysis.tables.total}</p>
            </div>
            <div className="p-3 rounded-lg bg-blue-500">
              <Table size={24} className="text-white" />
            </div>
          </div>
        </div>

        <div className="bg-white dark:bg-gray-800 rounded-lg shadow-sm border border-gray-200 dark:border-gray-700 p-6">
          <div className="flex items-center justify-between">
            <div>
              <p className="text-sm font-medium text-gray-600 dark:text-gray-400">Usuários</p>
              <p className="text-2xl font-bold text-gray-900 dark:text-white">{analysis.authentication.totalUsers}</p>
            </div>
            <div className="p-3 rounded-lg bg-green-500">
              <Users size={24} className="text-white" />
            </div>
          </div>
        </div>

        <div className="bg-white dark:bg-gray-800 rounded-lg shadow-sm border border-gray-200 dark:border-gray-700 p-6">
          <div className="flex items-center justify-between">
            <div>
              <p className="text-sm font-medium text-gray-600 dark:text-gray-400">Storage Buckets</p>
              <p className="text-2xl font-bold text-gray-900 dark:text-white">{analysis.storage.totalBuckets}</p>
            </div>
            <div className="p-3 rounded-lg bg-yellow-500">
              <HardDrive size={24} className="text-white" />
            </div>
          </div>
        </div>

        <div className="bg-white dark:bg-gray-800 rounded-lg shadow-sm border border-gray-200 dark:border-gray-700 p-6">
          <div className="flex items-center justify-between">
            <div>
              <p className="text-sm font-medium text-gray-600 dark:text-gray-400">Funções</p>
              <p className="text-2xl font-bold text-gray-900 dark:text-white">{analysis.functions.total}</p>
            </div>
            <div className="p-3 rounded-lg bg-purple-500">
              <Code size={24} className="text-white" />
            </div>
          </div>
        </div>
      </div>

      {/* Detalhes das Tabelas */}
      <div className="grid grid-cols-1 lg:grid-cols-2 gap-6">
        {/* Lista de Tabelas */}
        <div className="bg-white dark:bg-gray-800 rounded-lg shadow-sm border border-gray-200 dark:border-gray-700 p-6">
          <h3 className="text-lg font-semibold text-gray-900 dark:text-white mb-4 flex items-center">
            <Database className="mr-2" size={20} />
            Tabelas do Banco
          </h3>
          <div className="space-y-2 max-h-96 overflow-y-auto">
            {analysis.tables.details.map((table) => (
              <div
                key={table.name}
                className={`p-3 rounded-lg border cursor-pointer transition-colors ${
                  selectedTable === table.name
                    ? 'border-blue-500 bg-blue-50 dark:bg-blue-900/20'
                    : 'border-gray-200 dark:border-gray-700 hover:bg-gray-50 dark:hover:bg-gray-700'
                }`}
                onClick={() => setSelectedTable(table.name)}
              >
                <div className="flex items-center justify-between">
                  <div>
                    <p className="font-medium text-gray-900 dark:text-white">{table.name}</p>
                    <p className="text-sm text-gray-500 dark:text-gray-400">
                      {table.columns.length} colunas • {table.recordCount} registros
                    </p>
                  </div>
                  <CheckCircle 
                    size={16} 
                    className={selectedTable === table.name ? 'text-blue-500' : 'text-gray-300'} 
                  />
                </div>
              </div>
            ))}
          </div>
        </div>

        {/* Detalhes da Tabela Selecionada */}
        <div className="bg-white dark:bg-gray-800 rounded-lg shadow-sm border border-gray-200 dark:border-gray-700 p-6">
          <h3 className="text-lg font-semibold text-gray-900 dark:text-white mb-4 flex items-center">
            <Eye className="mr-2" size={20} />
            {selectedTable ? `Detalhes: ${selectedTable}` : 'Selecione uma tabela'}
          </h3>
          
          {selectedTable ? (
            <div className="space-y-4">
              {(() => {
                const tableDetails = getTableDetails(selectedTable);
                if (!tableDetails) return <p>Tabela não encontrada</p>;
                
                return (
                  <>
                    <div className="grid grid-cols-2 gap-4 text-sm">
                      <div>
                        <span className="font-medium text-gray-600 dark:text-gray-400">Nome:</span>
                        <p className="text-gray-900 dark:text-white">{tableDetails.name}</p>
                      </div>
                      <div>
                        <span className="font-medium text-gray-600 dark:text-gray-400">Registros:</span>
                        <p className="text-gray-900 dark:text-white">{tableDetails.recordCount}</p>
                      </div>
                    </div>
                    
                    <div>
                      <h4 className="font-medium text-gray-900 dark:text-white mb-2">Colunas:</h4>
                      <div className="space-y-2 max-h-64 overflow-y-auto">
                        {tableDetails.columns.map((column, index) => (
                          <div key={index} className="flex items-center justify-between p-2 bg-gray-50 dark:bg-gray-700 rounded">
                            <div>
                              <p className="font-medium text-gray-900 dark:text-white">{column.column_name}</p>
                              <p className="text-xs text-gray-500 dark:text-gray-400">
                                {column.data_type} • {column.is_nullable === 'YES' ? 'Nullable' : 'Not Null'}
                              </p>
                            </div>
                            {column.column_default && (
                              <span className="text-xs bg-blue-100 dark:bg-blue-900 text-blue-800 dark:text-blue-200 px-2 py-1 rounded">
                                Default
                              </span>
                            )}
                          </div>
                        ))}
                      </div>
                    </div>
                  </>
                );
              })()}
            </div>
          ) : (
            <p className="text-gray-500 dark:text-gray-400 text-center py-8">
              Clique em uma tabela para ver seus detalhes
            </p>
          )}
        </div>
      </div>

      {/* Usuários Autenticados */}
      {analysis.authentication.users.length > 0 && (
        <div className="bg-white dark:bg-gray-800 rounded-lg shadow-sm border border-gray-200 dark:border-gray-700 p-6">
          <h3 className="text-lg font-semibold text-gray-900 dark:text-white mb-4 flex items-center">
            <Users className="mr-2" size={20} />
            Usuários Autenticados
          </h3>
          <div className="overflow-x-auto">
            <table className="w-full text-sm">
              <thead>
                <tr className="border-b border-gray-200 dark:border-gray-700">
                  <th className="text-left py-2 text-gray-600 dark:text-gray-400">Email</th>
                  <th className="text-left py-2 text-gray-600 dark:text-gray-400">Criado em</th>
                  <th className="text-left py-2 text-gray-600 dark:text-gray-400">Último Login</th>
                  <th className="text-left py-2 text-gray-600 dark:text-gray-400">Status</th>
                </tr>
              </thead>
              <tbody>
                {analysis.authentication.users.slice(0, 10).map((user) => (
                  <tr key={user.id} className="border-b border-gray-100 dark:border-gray-700">
                    <td className="py-2 text-gray-900 dark:text-white">{user.email}</td>
                    <td className="py-2 text-gray-600 dark:text-gray-400">
                      {new Date(user.created_at).toLocaleDateString('pt-BR')}
                    </td>
                    <td className="py-2 text-gray-600 dark:text-gray-400">
                      {user.last_sign_in_at 
                        ? new Date(user.last_sign_in_at).toLocaleDateString('pt-BR')
                        : 'Nunca'
                      }
                    </td>
                    <td className="py-2">
                      <span className={`px-2 py-1 rounded-full text-xs ${
                        user.email_confirmed_at 
                          ? 'bg-green-100 dark:bg-green-900 text-green-800 dark:text-green-200'
                          : 'bg-yellow-100 dark:bg-yellow-900 text-yellow-800 dark:text-yellow-200'
                      }`}>
                        {user.email_confirmed_at ? 'Confirmado' : 'Pendente'}
                      </span>
                    </td>
                  </tr>
                ))}
              </tbody>
            </table>
          </div>
        </div>
      )}

      {/* Timestamp da Análise */}
      <div className="text-center text-sm text-gray-500 dark:text-gray-400">
        Última análise: {new Date(analysis.timestamp).toLocaleString('pt-BR')}
      </div>
    </div>
  );
}