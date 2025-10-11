'use client';

import React, { useState, useEffect } from 'react';
import { useToast } from '@/contexts/ToastContext';
import { useAuth } from '@/contexts/AuthContext';
import { Search, Edit, Trash2, Plus, ChevronLeft, ChevronRight, AlertTriangle } from 'lucide-react';

interface Usuario {
  codigo: number;
  nome: string;
  sobrenome: string;
  email: string;
  whatsapp: string;
  status: string;
  tipos_usuarios: {
    codigo: string;
    tipo: string;
  };
  estabelecimentos?: {
    codigo: number;
    nome: string;
  };
  created_at: string;
}

interface ListarUsuariosProps {
  onEditar: (usuario: Usuario) => void;
  onNovo: () => void;
  refreshTrigger?: number;
}

export default function ListarUsuarios({ onEditar, onNovo, refreshTrigger }: ListarUsuariosProps) {
  const { showSuccess, showError } = useToast();
  const { usuario: usuarioLogado } = useAuth();
  const [usuarios, setUsuarios] = useState<Usuario[]>([]);
  const [loading, setLoading] = useState(true);
  const [error, setError] = useState<string | null>(null);
  const [filtro, setFiltro] = useState('');
  const [paginaAtual, setPaginaAtual] = useState(1);
  const [totalPaginas, setTotalPaginas] = useState(1);
  const [totalUsuarios, setTotalUsuarios] = useState(0);
  const [usuarioParaExcluir, setUsuarioParaExcluir] = useState<Usuario | null>(null);
  const [excluindoUsuario, setExcluindoUsuario] = useState(false);

  const usuariosPorPagina = 10;

  useEffect(() => {
    carregarUsuarios();
  }, [paginaAtual, filtro, refreshTrigger]);

  const carregarUsuarios = async () => {
    try {
      setLoading(true);
      setError(null);
      
      const params = new URLSearchParams({
        page: paginaAtual.toString(),
        limit: usuariosPorPagina.toString(),
        ...(filtro && { search: filtro })
      });

      const response = await fetch(`/api/usuarios?${params}`);
      
      if (!response.ok) {
        throw new Error('Erro ao carregar usuários');
      }

      const data = await response.json();
      
      // Mapear data_criacao para created_at para compatibilidade
      const usuariosMapeados = (data.usuarios || []).map((usuario: any) => ({
        ...usuario,
        created_at: usuario.data_criacao || usuario.created_at
      }));
      
      setUsuarios(usuariosMapeados);
      setTotalUsuarios(data.total || 0);
      setTotalPaginas(Math.ceil((data.total || 0) / usuariosPorPagina));
    } catch (error) {
      console.error('Erro ao carregar usuários:', error);
      setError('Erro ao carregar usuários. Tente novamente.');
    } finally {
      setLoading(false);
    }
  };

  const handleExcluir = async (usuario: Usuario) => {
    setUsuarioParaExcluir(usuario);
  };

  const confirmarExclusao = async () => {
    if (!usuarioParaExcluir) return;

    try {
      setExcluindoUsuario(true);
      
      const response = await fetch(`/api/usuarios/${usuarioParaExcluir.codigo}`, {
        method: 'DELETE',
      });

      if (!response.ok) {
        const errorData = await response.json();
        throw new Error(errorData.error || 'Erro ao excluir usuário');
      }

      // Recarregar a lista
      await carregarUsuarios();
      
      // Fechar modal
      setUsuarioParaExcluir(null);
      
      // Mostrar toast de sucesso
      showSuccess(`Usuário ${usuarioParaExcluir.nome} ${usuarioParaExcluir.sobrenome} excluído com sucesso!`);
      
    } catch (error) {
      console.error('Erro ao excluir usuário:', error);
      showError(
        error instanceof Error ? error.message : 'Ocorreu um erro inesperado ao excluir o usuário.'
      );
    } finally {
      setExcluindoUsuario(false);
    }
  };

  const cancelarExclusao = () => {
    setUsuarioParaExcluir(null);
  };

  // Função para verificar se o usuário pode ser excluído
  const podeExcluirUsuario = (usuario: Usuario) => {
    // Se não há usuário logado, não pode excluir
    if (!usuarioLogado) return false;
    
    // Se o usuário logado é administrador e está tentando se autoexcluir, não pode
    if (usuarioLogado.codigo === usuario.codigo && 
        (usuarioLogado.tipo_usuario === 'administrador' || usuarioLogado.tipo === 'administrador')) {
      return false;
    }
    
    return true;
  };

  // Função para verificar se deve mostrar o botão de exclusão
  const mostrarBotaoExcluir = (usuario: Usuario) => {
    // Se não há usuário logado, não mostrar
    if (!usuarioLogado) return false;
    
    // Se o usuário a ser excluído é administrador, não mostrar o botão
    if (usuario.tipos_usuarios?.tipo === 'administrador') {
      return false;
    }
    
    return true;
  };

  const handleFiltroChange = (e: React.ChangeEvent<HTMLInputElement>) => {
    setFiltro(e.target.value);
    setPaginaAtual(1); // Reset para primeira página ao filtrar
  };

  const formatarData = (data: string) => {
    return new Date(data).toLocaleDateString('pt-BR');
  };

  const getStatusColor = (status: string) => {
    switch (status.toLowerCase()) {
      case 'ativo':
        return 'bg-green-100 text-green-800';
      case 'inativo':
        return 'bg-gray-100 text-gray-800';
      case 'suspenso':
        return 'bg-red-100 text-red-800';
      default:
        return 'bg-gray-100 text-gray-800';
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
    <div className="bg-white rounded-lg shadow-md p-6">
      {/* Cabeçalho */}
      <div className="flex justify-between items-center mb-6">
        <h2 className="text-2xl font-bold text-gray-800">Lista de Usuários</h2>
        <button
          onClick={onNovo}
          className="text-white px-4 py-2 rounded-md flex items-center space-x-2 transition-colors"
          style={{ backgroundColor: '#00A63E', color: '#ffffff' }}
        >
          <Plus className="h-4 w-4" />
          <span>Novo Usuário</span>
        </button>
      </div>

      {/* Filtro */}
      <div className="mb-4">
        <div className="relative">
          <Search className="absolute left-3 top-1/2 transform -translate-y-1/2 text-gray-400 h-4 w-4" />
          <input
            type="text"
            placeholder="Buscar por nome, email ou tipo..."
            value={filtro}
            onChange={handleFiltroChange}
            className="w-full pl-10 pr-4 py-2 border border-gray-300 rounded-md focus:outline-none focus:ring-2 focus:ring-green-500"
          />
        </div>
      </div>

      {/* Erro */}
      {error && (
        <div className="bg-red-100 border border-red-400 text-red-700 px-4 py-3 rounded mb-4">
          {error}
        </div>
      )}

      {/* Tabela */}
      <div className="overflow-x-auto">
        <table className="min-w-full divide-y divide-gray-200">
          <thead className="bg-gray-50">
            <tr>
              <th className="px-6 py-3 text-left text-xs font-medium text-gray-500 uppercase tracking-wider">
                Usuário
              </th>
              <th className="px-6 py-3 text-left text-xs font-medium text-gray-500 uppercase tracking-wider">
                Email
              </th>
              <th className="px-6 py-3 text-left text-xs font-medium text-gray-500 uppercase tracking-wider">
                Tipo
              </th>
              <th className="px-6 py-3 text-left text-xs font-medium text-gray-500 uppercase tracking-wider">
                Estabelecimento
              </th>
              <th className="px-6 py-3 text-left text-xs font-medium text-gray-500 uppercase tracking-wider">
                Status
              </th>
              <th className="px-6 py-3 text-left text-xs font-medium text-gray-500 uppercase tracking-wider">
                Data Cadastro
              </th>
              <th className="px-6 py-3 text-right text-xs font-medium text-gray-500 uppercase tracking-wider">
                Ações
              </th>
            </tr>
          </thead>
          <tbody className="bg-white divide-y divide-gray-200">
            {usuarios.length === 0 ? (
              <tr>
                <td colSpan={7} className="px-6 py-4 text-center text-gray-500">
                  Nenhum usuário encontrado
                </td>
              </tr>
            ) : (
              usuarios.map((usuario) => (
                <tr key={usuario.codigo} className="hover:bg-gray-50">
                  <td className="px-6 py-4 whitespace-nowrap">
                    <div>
                      <div className="text-sm font-medium text-gray-900">
                        {usuario.nome} {usuario.sobrenome}
                      </div>
                      <div className="text-sm text-gray-500">
                        {usuario.whatsapp}
                      </div>
                    </div>
                  </td>
                  <td className="px-6 py-4 whitespace-nowrap text-sm text-gray-900">
                    {usuario.email}
                  </td>
                  <td className="px-6 py-4 whitespace-nowrap text-sm text-gray-900">
                    {usuario.tipos_usuarios?.tipo || 'N/A'}
                  </td>
                  <td className="px-6 py-4 whitespace-nowrap text-sm text-gray-900">
                    {usuario.estabelecimentos?.nome || 'N/A'}
                  </td>
                  <td className="px-6 py-4 whitespace-nowrap">
                    <span className={`inline-flex px-2 py-1 text-xs font-semibold rounded-full ${getStatusColor(usuario.status)}`}>
                      {usuario.status}
                    </span>
                  </td>
                  <td className="px-6 py-4 whitespace-nowrap text-sm text-gray-900">
                    {formatarData(usuario.created_at)}
                  </td>
                  <td className="px-6 py-4 whitespace-nowrap text-right text-sm font-medium">
                    <div className="flex justify-end space-x-2">
                      <button
                        onClick={() => onEditar(usuario)}
                        className="p-1 rounded transition-colors"
                        style={{ backgroundColor: '#DBFCE7', color: '#065f46' }}
                        title="Editar usuário"
                      >
                        <Edit className="h-4 w-4" />
                      </button>
                      {mostrarBotaoExcluir(usuario) && (
                        podeExcluirUsuario(usuario) ? (
                          <button
                            onClick={() => handleExcluir(usuario)}
                            className="text-red-600 hover:text-red-900 p-1 rounded"
                            title="Excluir usuário"
                          >
                            <Trash2 className="h-4 w-4" />
                          </button>
                        ) : (
                          <button
                            disabled
                            className="text-gray-400 p-1 rounded cursor-not-allowed"
                            title="Você não pode excluir sua própria conta de administrador"
                          >
                            <Trash2 className="h-4 w-4" />
                          </button>
                        )
                      )}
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
        <div className="flex items-center justify-between mt-6">
          <div className="text-sm text-gray-700">
            Mostrando {((paginaAtual - 1) * usuariosPorPagina) + 1} a {Math.min(paginaAtual * usuariosPorPagina, totalUsuarios)} de {totalUsuarios} usuários
          </div>
          <div className="flex space-x-2">
            <button
              onClick={() => setPaginaAtual(prev => Math.max(prev - 1, 1))}
              disabled={paginaAtual === 1}
              className="px-3 py-1 border rounded-md disabled:opacity-50 disabled:cursor-not-allowed transition-colors"
              style={{ backgroundColor: '#DBFCE7', color: '#065f46', borderColor: '#DBFCE7' }}
            >
              <ChevronLeft className="h-4 w-4" />
            </button>
            <span className="px-3 py-1 text-sm text-gray-700">
              Página {paginaAtual} de {totalPaginas}
            </span>
            <button
              onClick={() => setPaginaAtual(prev => Math.min(prev + 1, totalPaginas))}
              disabled={paginaAtual === totalPaginas}
              className="px-3 py-1 border rounded-md disabled:opacity-50 disabled:cursor-not-allowed transition-colors"
              style={{ backgroundColor: '#DBFCE7', color: '#065f46', borderColor: '#DBFCE7' }}
            >
              <ChevronRight className="h-4 w-4" />
            </button>
          </div>
        </div>
      )}

      {/* Modal de Confirmação de Exclusão */}
      {usuarioParaExcluir && (
        <div className="fixed inset-0 bg-black bg-opacity-50 flex items-center justify-center z-50">
          <div className="bg-white rounded-lg p-6 max-w-md w-full mx-4">
            <div className="flex items-center mb-4">
              <AlertTriangle className="h-6 w-6 text-red-500 mr-2" />
              <h3 className="text-lg font-semibold text-gray-900">Confirmar Exclusão</h3>
            </div>
            <p className="text-gray-600 mb-6">
              Tem certeza que deseja excluir o usuário <strong>{usuarioParaExcluir.nome} {usuarioParaExcluir.sobrenome}</strong>?
              Esta ação não pode ser desfeita.
            </p>
            <div className="flex justify-end space-x-4">
              <button
                onClick={cancelarExclusao}
                disabled={excluindoUsuario}
                className="px-4 py-2 border border-gray-300 rounded-md text-gray-700 hover:bg-gray-50 disabled:opacity-50"
              >
                Cancelar
              </button>
              <button
                onClick={confirmarExclusao}
                disabled={excluindoUsuario}
                className="px-4 py-2 bg-red-500 text-white rounded-md hover:bg-red-600 disabled:opacity-50"
              >
                {excluindoUsuario ? 'Excluindo...' : 'Excluir'}
              </button>
            </div>
          </div>
        </div>
      )}
    </div>
  );
}