'use client';

import React, { useState, useEffect } from 'react';
import { useAuth } from '@/contexts/AuthContext';
import { Eye, X, RefreshCw, List, Grid3X3, Plus, Trash2, AlertTriangle } from 'lucide-react';
import { useToast } from '@/contexts/ToastContext';
import { useRouter } from 'next/navigation';
import supabase, { isSupabaseConfigured } from '@/lib/supabase';

interface Pedido {
  id: number;
  codigo: string;
  numero_do_pedido: string;
  cliente: string;
  telefone: string;
  email?: string;
  endereco: string;
  itens: Array<{
    produto: string;
    quantidade: number;
    preco: number;
    subtotal: number;
  }>;
  total: number;
  status: 'pedindo' | 'pedido_confirmado' | 'em_preparacao' | 'pedido_pronto' | 'saiu_para_entrega' | 'pedido_entregue' | 'cancelado_cliente' | 'cancelado_estabelecimento';
  data: string;
  observacao?: string;
  forma_pagamento: string;
  forma_entrega?: string;
  valor_entrega?: number;
}

interface ListarPedidosProps {
  userRole?: string;
  onNovo?: () => void;
}

const ListarPedidos: React.FC<ListarPedidosProps> = ({ userRole = 'admin', onNovo }) => {
  const { usuario } = useAuth();
  const { showSuccess, showError } = useToast();
  const router = useRouter();
  const [pedidos, setPedidos] = useState<Pedido[]>([]);
  const [loading, setLoading] = useState(true);
  const [selectedPedido, setSelectedPedido] = useState<Pedido | null>(null);
  const [showModal, setShowModal] = useState(false);
  const [viewMode, setViewMode] = useState<'kanban' | 'list'>('kanban');
  // Estado de edição do modal
  const [isEditing, setIsEditing] = useState(false);
  const [editStatus, setEditStatus] = useState<Pedido['status']>('pedindo');
  const [editFormaPagamento, setEditFormaPagamento] = useState<string>('');
  const [editFormaEntrega, setEditFormaEntrega] = useState<string>('');
  const [editObservacao, setEditObservacao] = useState<string>('');
  const [editValorEntrega, setEditValorEntrega] = useState<number>(0);

  // Estado do modal de exclusão
  const [pedidoParaExcluir, setPedidoParaExcluir] = useState<Pedido | null>(null);
  const [excluindoPedido, setExcluindoPedido] = useState(false);

  // Verificar permissões do usuário
  const isAdmin = usuario?.tipo_usuario === 'admin';
  const isEstabelecimento = usuario?.tipo_usuario === 'estabelecimento';
  const canDelete = isAdmin || isEstabelecimento;

  // Função para formatar data
  const formatarData = (dataString: string) => {
    try {
      // Se a data já está no formato brasileiro, retorna como está
      if (dataString.includes('/')) {
        return dataString;
      }
      
      // Se é uma data ISO ou similar, converte
      const data = new Date(dataString);
      
      // Verifica se a data é válida
      if (isNaN(data.getTime())) {
        return dataString; // Retorna o valor original se não conseguir converter
      }
      
      return data.toLocaleDateString('pt-BR', {
        day: '2-digit',
        month: '2-digit',
        year: 'numeric',
        hour: '2-digit',
        minute: '2-digit'
      });
    } catch (error) {
      console.error('Erro ao formatar data:', error);
      return dataString; // Retorna o valor original em caso de erro
    }
  };

  // Função para buscar pedidos reais da API
  const buscarPedidos = async () => {
    setLoading(true);
    try {
      console.log('🔍 Iniciando busca de pedidos...');

      const token = typeof window !== 'undefined' ? localStorage.getItem('token') : null;

      const params = new URLSearchParams();
      if (usuario?.codigo_estabelecimento) {
        params.set('codigo_estabelecimento', String(usuario.codigo_estabelecimento));
      }
      const url = `/api/pedidos/completos${params.toString() ? `?${params.toString()}` : ''}`;

      const response = await fetch(url, {
        method: 'GET',
        credentials: 'include',
        headers: {
          'Content-Type': 'application/json',
          'Accept': 'application/json',
          ...(token ? { Authorization: `Bearer ${token}` } : {}),
        },
      });

      console.log('📡 Response status:', response.status);
      console.log('📡 Response ok:', response.ok);

      const contentType = response.headers.get('content-type') || '';
      const isJson = contentType.includes('application/json');
      const result = isJson ? await response.json() : null;

      if (!response.ok) {
        const msg = result?.message || `Erro ${response.status}`;
        if (response.status === 401) {
          console.warn('❌ Usuário não autenticado ao buscar pedidos');
          showError('Sessão expirada ou usuário não autenticado. Faça login novamente.');
          setPedidos([]);
        } else {
          console.error('❌ Erro ao buscar pedidos:', msg);
          console.log('🔄 Usando dados de exemplo como fallback');
          setPedidos(pedidosExemplo);
        }
        return;
      }

      console.log('📊 Result:', result);

      if (result?.success) {
        const data = Array.isArray(result.data) ? result.data : [];
        console.log('✅ Pedidos carregados com sucesso:', data.length, 'pedidos');
        console.log('📋 Primeiro pedido:', data[0]);
        setPedidos(data);
      } else {
        const msg = result?.message || 'Erro ao carregar pedidos';
        console.error('❌ Erro ao buscar pedidos:', msg);
        console.log('🔄 Usando dados de exemplo como fallback');
        setPedidos(pedidosExemplo);
      }
    } catch (error) {
      console.error('💥 Erro ao buscar pedidos:', error);
      console.log('🔄 Usando dados de exemplo como fallback');
      setPedidos(pedidosExemplo);
    } finally {
      setLoading(false);
    }
  };

  // Dados de exemplo como fallback
  const pedidosExemplo: Pedido[] = [
    {
      id: 20259331,
      codigo: 'PED001',
      numero_do_pedido: '20259331',
      cliente: 'João Silva',
      telefone: '(11) 99999-9999',
      endereco: 'Rua das Flores, 123 - Centro',
      itens: [
        { produto: 'X-Burger Especial', quantidade: 1, preco: 25.00, subtotal: 25.00 },
        { produto: 'Batata Frita', quantidade: 1, preco: 12.00, subtotal: 12.00 }
      ],
      total: 37.00,
      status: 'pedindo',
      data: '2024-01-15 19:30',
      observacao: 'Sem cebola',
      forma_pagamento: 'Pix'
    },
    {
      id: 20259332,
      codigo: 'PED002',
      numero_do_pedido: '20259332',
      cliente: 'Maria Santos',
      telefone: '(11) 88888-8888',
      endereco: 'Av. Principal, 456 - Jardim',
      itens: [
        { produto: 'Smash Duplo', quantidade: 1, preco: 32.00, subtotal: 32.00 },
        { produto: 'Refrigerante', quantidade: 1, preco: 8.00, subtotal: 8.00 }
      ],
      total: 40.00,
      status: 'pedido_confirmado',
      data: '2024-01-15 20:15',
      forma_pagamento: 'Pix'
    },
    {
      id: 20259333,
      codigo: 'PED003',
      numero_do_pedido: '20259333',
      cliente: 'Pedro Costa',
      telefone: '(11) 77777-7777',
      endereco: 'Rua do Comércio, 789 - Vila Nova',
      itens: [
        { produto: 'Combo Família', quantidade: 1, preco: 65.00, subtotal: 65.00 }
      ],
      total: 65.00,
      status: 'em_preparacao',
      data: '2024-01-15 18:45',
      forma_pagamento: 'Pix'
    },
    {
      id: 20259334,
      codigo: 'PED004',
      numero_do_pedido: '20259334',
      cliente: 'Ana Oliveira',
      telefone: '(11) 66666-6666',
      endereco: 'Rua da Paz, 321 - Centro',
      itens: [
        { produto: 'X-Salada', quantidade: 2, preco: 18.00, subtotal: 36.00 }
      ],
      total: 36.00,
      status: 'pedido_pronto',
      data: '2024-01-15 21:00',
      forma_pagamento: 'Pix'
    },
    {
      id: 20259335,
      codigo: 'PED005',
      numero_do_pedido: '20259335',
      cliente: 'Carlos Ferreira',
      telefone: '(11) 55555-5555',
      endereco: 'Av. das Nações, 654 - Bairro Alto',
      itens: [
        { produto: 'Mega Burger', quantidade: 1, preco: 28.00, subtotal: 28.00 },
        { produto: 'Milkshake', quantidade: 1, preco: 15.00, subtotal: 15.00 }
      ],
      total: 43.00,
      status: 'saiu_para_entrega',
      data: '2024-01-15 20:30',
      forma_pagamento: 'Pix'
    },
    {
      id: 20259336,
      codigo: 'PED006',
      numero_do_pedido: '20259336',
      cliente: 'Lucia Mendes',
      telefone: '(11) 44444-4444',
      endereco: 'Rua do Sol, 987 - Vila Esperança',
      itens: [
        { produto: 'Chicken Burger', quantidade: 1, preco: 22.00, subtotal: 22.00 }
      ],
      total: 22.00,
      status: 'pedido_entregue',
      data: '2024-01-15 17:20',
      forma_pagamento: 'Pix'
    },
    {
      id: 20259337,
      codigo: 'PED007',
      numero_do_pedido: '20259337',
      cliente: 'Roberto Lima',
      telefone: '(11) 33333-3333',
      endereco: 'Rua Nova, 159 - Centro',
      itens: [
        { produto: 'Fish Burger', quantidade: 1, preco: 24.00, subtotal: 24.00 }
      ],
      total: 24.00,
      status: 'cancelado_cliente',
      data: '2024-01-15 16:45',
      forma_pagamento: 'Pix'
    },
    {
      id: 20259338,
      codigo: 'PED008',
      numero_do_pedido: '20259338',
      cliente: 'Fernanda Souza',
      telefone: '(11) 22222-2222',
      endereco: 'Av. Central, 753 - Jardim',
      itens: [
        { produto: 'Veggie Burger', quantidade: 1, preco: 26.00, subtotal: 26.00 }
      ],
      total: 26.00,
      status: 'cancelado_estabelecimento',
      data: '2024-01-15 19:15',
      forma_pagamento: 'Pix'
    }
  ];

  useEffect(() => {
    buscarPedidos();

    if (!isSupabaseConfigured) {
      console.warn('Supabase realtime não está configurado. Ignorando assinatura de eventos no Kanban.');
      return;
    }
    // Realtime: atualiza automaticamente o Kanban quando houver mudanças na tabela de pedidos
    const channel = supabase
      .channel('kanban-pedidos')
      .on('postgres_changes', { event: '*', schema: 'public', table: 'pedidos' }, () => {
        // Recarregar pedidos ao detectar qualquer alteração relevante
        buscarPedidos();
      })
      .subscribe();
    
    return () => {
      // Limpa a assinatura ao desmontar o componente
      supabase.removeChannel(channel);
    };
  }, [usuario?.codigo_estabelecimento]);

  // Configuração das colunas do Kanban
  const statusColumns = [
    { 
      key: 'pedindo', 
      label: 'Pedindo', 
      color: 'bg-gray-100 border-gray-300',
      headerColor: 'bg-gray-200',
      description: 'O cliente está sendo atendido'
    },
    { 
      key: 'pedido_confirmado', 
      label: 'Pedido Confirmado', 
      color: 'bg-yellow-100 border-yellow-300',
      headerColor: 'bg-yellow-200',
      description: 'O cliente concluiu o pedido'
    },
    { 
      key: 'em_preparacao', 
      label: 'Pedido Em Preparação', 
      color: 'bg-blue-100 border-blue-300',
      headerColor: 'bg-blue-200',
      description: 'Pedidos em andamento na cozinha'
    },
    { 
      key: 'pedido_pronto', 
      label: 'Pedido Pronto', 
      color: 'bg-purple-100 border-purple-300',
      headerColor: 'bg-purple-200',
      description: 'Pedidos já finalizados e prontos para entrega/retirada'
    },
    { 
      key: 'saiu_para_entrega', 
      label: 'Saiu para Entrega', 
      color: 'bg-indigo-100 border-indigo-300',
      headerColor: 'bg-indigo-200',
      description: 'Pedidos em rota de entrega'
    },
    { 
      key: 'pedido_entregue', 
      label: 'Pedido Entregue', 
      color: 'bg-green-100 border-green-300',
      headerColor: 'bg-green-200',
      description: 'Pedidos finalizados e entregues ao cliente'
    },
    { 
      key: 'cancelado_estabelecimento', 
      label: 'Cancelado pelo Estabelecimento', 
      color: 'bg-red-100 border-red-300',
      headerColor: 'bg-red-200',
      description: 'Cancelamentos feitos pelo estabelecimento'
    },
    { 
      key: 'cancelado_cliente', 
      label: 'Cancelado pelo Cliente', 
      color: 'bg-red-50 border-red-200',
      headerColor: 'bg-red-100',
      description: 'Cancelamentos feitos pelo cliente'
    }
  ];

  const getPedidosByStatus = (status: string) => {
    return pedidos.filter(pedido => pedido.status === status);
  };

  const handleViewPedido = (pedido: Pedido) => {
    setSelectedPedido(pedido);
    // Inicializar campos do modo de edição
    setEditStatus(pedido.status);
    setEditFormaPagamento(pedido.forma_pagamento || '');
    setEditFormaEntrega(pedido.forma_entrega || '');
    setEditObservacao(pedido.observacao || '');
    setEditValorEntrega(typeof pedido.valor_entrega === 'number' ? pedido.valor_entrega : 0);
    setIsEditing(false);
    setShowModal(true);
  };

  const closeModal = () => {
    setShowModal(false);
    setSelectedPedido(null);
    setIsEditing(false);
  };

  const handleStatusChange = async (pedidoId: number, newStatus: string) => {
    // Encontrar o pedido para obter o código (identificador usado pela API)
    const pedidoAlvo = pedidos.find((p) => p.id === pedidoId);
    if (!pedidoAlvo) {
      console.error('Pedido não encontrado para atualização de status:', pedidoId);
      return;
    }

    try {
      // Persistir no backend
      const response = await fetch(`/api/pedidos/${pedidoAlvo.codigo}`, {
        method: 'PUT',
        credentials: 'include',
        headers: {
          'Content-Type': 'application/json',
          'Accept': 'application/json',
        },
        body: JSON.stringify({ status: newStatus }),
      });

      const contentType = response.headers.get('content-type') || '';
      let result: any = null;

      if (contentType.includes('application/json')) {
        try {
          result = await response.json();
        } catch (parseErr) {
          console.error('Falha ao parsear JSON da resposta:', parseErr);
        }
      } else {
        const text = await response.text();
        console.error('Resposta não JSON ao atualizar status:', { status: response.status, text });
        alert('Erro ao atualizar status do pedido: resposta inesperada do servidor.');
        return; // Não prosseguir sem resultado válido
      }

      if (response.ok && result?.success) {
        // Atualiza estado local otimisticamente após sucesso do backend
        setPedidos((prev) =>
          prev.map((pedido) =>
            pedido.id === pedidoId
              ? { ...pedido, status: newStatus as Pedido['status'] }
              : pedido
          )
        );
      } else {
        console.error('Erro ao atualizar status do pedido:', result?.message || 'Erro desconhecido');
        alert(`Erro ao atualizar status do pedido: ${result?.message || 'Erro desconhecido'}`);
      }
    } catch (error) {
      console.error('Erro inesperado ao atualizar status do pedido:', error);
      alert('Erro inesperado ao atualizar status do pedido. Tente novamente.');
    }
  };

  const handleSaveEdits = async () => {
    if (!selectedPedido) return;

    try {
      const payload = {
        status: editStatus,
        forma_de_pagamento: editFormaPagamento,
        forma_de_entrega: editFormaEntrega,
        observacao: editObservacao,
        valor_entrega: editValorEntrega,
      };

      const response = await fetch(`/api/pedidos/${selectedPedido.codigo}`, {
        method: 'PUT',
        credentials: 'include',
        headers: {
          'Content-Type': 'application/json',
        },
        body: JSON.stringify(payload),
      });

      const result = await response.json();

      if (response.ok && result.success) {
        // Atualiza a lista e o pedido selecionado com os valores editados
        setPedidos((prev) =>
          prev.map((p) =>
            p.id === selectedPedido.id
              ? {
                  ...p,
                  status: editStatus,
                  forma_pagamento: editFormaPagamento,
                  forma_entrega: editFormaEntrega,
                  observacao: editObservacao,
                  valor_entrega: editValorEntrega,
                }
              : p
          )
        );

        setSelectedPedido((prev) =>
          prev
            ? {
                ...prev,
                status: editStatus,
                forma_pagamento: editFormaPagamento,
                forma_entrega: editFormaEntrega,
                observacao: editObservacao,
                valor_entrega: editValorEntrega,
              }
            : prev
        );

        setIsEditing(false);
        showSuccess('Pedido atualizado com sucesso.');
      } else {
        console.error('Erro ao salvar edições:', result?.message || 'Erro desconhecido');
        showError(`Erro ao salvar edições: ${result?.message || 'Erro desconhecido'}`);
      }
    } catch (error) {
      console.error('Erro inesperado ao salvar edições:', error);
      showError('Erro inesperado ao salvar edições. Tente novamente.');
    }
  };

  const handleDeletePedido = (pedido: Pedido) => {
    setPedidoParaExcluir(pedido);
  };

  const confirmarExclusao = async () => {
    if (!pedidoParaExcluir) return;

    setExcluindoPedido(true);

    try {
      console.log(`🗑️ Iniciando exclusão do pedido: ${pedidoParaExcluir.codigo}`);
      
      const response = await fetch(`/api/pedidos/${pedidoParaExcluir.codigo}`, {
        method: 'DELETE',
        credentials: 'include',
        headers: {
          'Content-Type': 'application/json',
        },
      });

      const result = await response.json();

      if (!response.ok || !result.success) {
        console.error('❌ Erro ao excluir pedido:', result.message);
        showError('Erro ao excluir pedido', result.message);
        return;
      }

      console.log('✅ Pedido excluído com sucesso no backend');
      
      // Remover o pedido visualmente do frontend
      setPedidos(prev => prev.filter(p => p.id !== pedidoParaExcluir.id));
      
      // Se o pedido excluído estava sendo visualizado, fechar o modal
      if (selectedPedido && selectedPedido.id === pedidoParaExcluir.id) {
        setSelectedPedido(null);
        setShowModal(false);
      }

      showSuccess(`Pedido #${pedidoParaExcluir.numero_do_pedido} excluído com sucesso!`);
      
      // Fechar modal de exclusão
      setPedidoParaExcluir(null);
      
    } catch (error) {
      console.error('❌ Erro ao excluir pedido:', error);
      showError('Erro ao excluir pedido', 'Tente novamente.');
    } finally {
      setExcluindoPedido(false);
    }
  };

  const cancelarExclusao = () => {
    setPedidoParaExcluir(null);
  };

  const handleRefresh = () => {
    buscarPedidos();
  };

  if (loading) {
    return (
      <div className="flex justify-center items-center h-64">
        <div className="animate-spin rounded-full h-12 w-12 border-b-2 border-blue-600"></div>
      </div>
    );
  }

  return (
    <div className="p-6">
      {/* Cabeçalho */}
      <div className="mb-6">
        <div className="flex items-center justify-between">
          <h1 className="text-2xl font-bold text-gray-900">
            Pedidos (Smash Burguer)
          </h1>
          
          {/* Botões de ação */}
          <div className="flex gap-2">
            <button
              onClick={handleRefresh}
              className="flex items-center px-3 py-2 text-sm rounded-lg transition-colors border"
              style={{ backgroundColor: '#DBFCE7', color: '#065f46', border: '1px solid #DBFCE7' }}
            >
              <RefreshCw className="h-4 w-4 mr-1" />
              Atualizar
            </button>
            
            <button
              onClick={() => setViewMode(viewMode === 'kanban' ? 'list' : 'kanban')}
              className="flex items-center px-3 py-2 text-sm rounded-lg transition-colors border"
              style={{ backgroundColor: '#DBFCE7', color: '#065f46', border: '1px solid #DBFCE7' }}
            >
              {viewMode === 'kanban' ? <List className="h-4 w-4 mr-1" /> : <Grid3X3 className="h-4 w-4 mr-1" />}
              {viewMode === 'kanban' ? 'Lista' : 'Kanban'}
            </button>
            
            <button 
              onClick={() => {
                if (onNovo) {
                  onNovo();
                } else {
                  router.push('/pedidos/cadastrar');
                }
              }}
              className="flex items-center px-3 py-2 text-sm rounded-lg transition-colors border text-white"
              style={{ backgroundColor: '#00A63E', border: '1px solid #00A63E' }}
              onMouseEnter={(e) => e.currentTarget.style.backgroundColor = '#008A36'}
              onMouseLeave={(e) => e.currentTarget.style.backgroundColor = '#00A63E'}
            >
              <Plus className="h-4 w-4 mr-1" />
              Novo Pedido
            </button>
          </div>
        </div>
      </div>

      {/* Cards de Status */}
      <div className="bg-white rounded-lg shadow-sm border border-gray-200 p-6 mb-6">
        <h2 className="text-lg font-semibold text-gray-900 mb-4">Status dos Pedidos</h2>
        
        {/* Primeira linha - 4 cards */}
        <div className="grid grid-cols-4 gap-4 mb-4">
          {/* Pedindo */}
          <div className="bg-gray-100 border-2 border-gray-300 rounded-lg p-4 text-center">
            <div className="text-2xl font-bold text-gray-800 mb-1">
              {getPedidosByStatus('pedindo').length}
            </div>
            <div className="text-sm font-medium text-gray-700 mb-1">Pedindo</div>
            <div className="text-xs text-gray-600">Cliente sendo atendido</div>
          </div>

          {/* Pedido Confirmado */}
          <div className="bg-yellow-100 border-2 border-yellow-300 rounded-lg p-4 text-center">
            <div className="text-2xl font-bold text-yellow-800 mb-1">
              {getPedidosByStatus('pedido_confirmado').length}
            </div>
            <div className="text-sm font-medium text-yellow-700 mb-1">Confirmado</div>
            <div className="text-xs text-yellow-600">Pedido concluído</div>
          </div>

          {/* Em Preparação */}
          <div className="bg-blue-100 border-2 border-blue-300 rounded-lg p-4 text-center">
            <div className="text-2xl font-bold text-blue-800 mb-1">
              {getPedidosByStatus('em_preparacao').length}
            </div>
            <div className="text-sm font-medium text-blue-700 mb-1">Preparando</div>
            <div className="text-xs text-blue-600">Em andamento na cozinha</div>
          </div>

          {/* Pedido Pronto */}
          <div className="bg-purple-100 border-2 border-purple-300 rounded-lg p-4 text-center">
            <div className="text-2xl font-bold text-purple-800 mb-1">
              {getPedidosByStatus('pedido_pronto').length}
            </div>
            <div className="text-sm font-medium text-purple-700 mb-1">Pronto</div>
            <div className="text-xs text-purple-600">Pronto para entrega</div>
          </div>
        </div>

        {/* Segunda linha - 4 cards */}
        <div className="grid grid-cols-4 gap-4">
          {/* Saiu para Entrega */}
          <div className="bg-indigo-100 border-2 border-indigo-300 rounded-lg p-4 text-center">
            <div className="text-2xl font-bold text-indigo-800 mb-1">
              {getPedidosByStatus('saiu_para_entrega').length}
            </div>
            <div className="text-sm font-medium text-indigo-700 mb-1">Saiu p/ Entrega</div>
            <div className="text-xs text-indigo-600">Em rota de entrega</div>
          </div>

          {/* Pedido Entregue */}
          <div className="bg-green-100 border-2 border-green-300 rounded-lg p-4 text-center">
            <div className="text-2xl font-bold text-green-800 mb-1">
              {getPedidosByStatus('pedido_entregue').length}
            </div>
            <div className="text-sm font-medium text-green-700 mb-1">Entregue</div>
            <div className="text-xs text-green-600">Finalizado e entregue</div>
          </div>

          {/* Cancelado pelo Estabelecimento */}
          <div className="bg-red-100 border-2 border-red-300 rounded-lg p-4 text-center">
            <div className="text-2xl font-bold text-red-800 mb-1">
              {getPedidosByStatus('cancelado_estabelecimento').length}
            </div>
            <div className="text-sm font-medium text-red-700 mb-1">Canc. Estab.</div>
            <div className="text-xs text-red-600">Cancelado pelo estabelecimento</div>
          </div>

          {/* Cancelado pelo Cliente */}
          <div className="bg-red-50 border-2 border-red-200 rounded-lg p-4 text-center">
            <div className="text-2xl font-bold text-red-700 mb-1">
              {getPedidosByStatus('cancelado_cliente').length}
            </div>
            <div className="text-sm font-medium text-red-600 mb-1">Canc. Cliente</div>
            <div className="text-xs text-red-500">Cancelado pelo cliente</div>
          </div>
        </div>
      </div>

      {/* Kanban Board */}
      {viewMode === 'kanban' && (
        <div className="overflow-x-auto pb-4">
          <div className="flex gap-6 min-w-max">
            {statusColumns.map((column) => {
              const pedidosStatus = getPedidosByStatus(column.key);
              return (
                <div key={column.key} className={`w-80 flex-shrink-0 rounded-lg border-2 ${column.color} p-4`}>
                  {/* Header da coluna */}
                  <div className={`${column.headerColor} -m-4 mb-6 p-4 rounded-t-lg`}>
                    <div className="flex items-center justify-between mb-3">
                      <h2 className="font-semibold text-base text-gray-800">{column.label}</h2>
                      <span className="bg-white px-3 py-1 rounded-full text-sm font-bold text-gray-700">
                        ({pedidosStatus.length})
                      </span>
                    </div>
                    <p className="text-sm text-gray-600 leading-relaxed">{column.description}</p>
                  </div>

                  {/* Cards dos pedidos */}
                  <div className="space-y-4 max-h-[70vh] overflow-y-auto pr-2">
                    {pedidosStatus.map((pedido) => (
                      <div
                        key={pedido.id}
                        className="bg-white rounded-lg shadow-sm border border-gray-200 p-5 hover:shadow-md transition-shadow"
                      >
                        <div className="flex justify-between items-start mb-4">
                          <div>
                            <h3 className="font-bold text-lg text-gray-900">#{pedido.id}</h3>
                            <p className="text-base font-medium text-gray-800 mt-1">{pedido.cliente}</p>
                          </div>
                        </div>
                        
                        {/* Status editável */}
                        <div className="mb-4">
                          <select
                            value={pedido.status}
                            onChange={(e) => handleStatusChange(pedido.id, e.target.value)}
                            className="w-full text-sm p-3 border border-gray-300 rounded-md focus:ring-2 focus:ring-blue-500 focus:border-transparent"
                          >
                            {statusColumns.map((status) => (
                              <option key={status.key} value={status.key}>
                                {status.label}
                              </option>
                            ))}
                          </select>
                        </div>
                        
                        <div className="mb-4">
                          <p className="text-xl font-bold text-green-600 mb-2">
                            R$ {pedido.total.toFixed(2)}
                          </p>
                          <p className="text-sm text-gray-600 mb-1">
                            Data: {formatarData(pedido.data)}
                          </p>
                          <p className="text-sm text-gray-600 mb-1">
                            Forma de Entrega: {pedido.forma_entrega || 'Não informado'}
                          </p>
                          <p className="text-sm text-gray-600">
                            Forma de Pagamento: {pedido.forma_pagamento}
                          </p>
                        </div>
                        
                        <div className="flex justify-between items-center gap-3">
                          <button
                            onClick={() => handleViewPedido(pedido)}
                            className="flex-1 px-4 py-2 text-sm bg-blue-100 hover:bg-blue-200 text-blue-800 rounded-md transition-colors font-medium"
                          >
                            Ver
                          </button>
                          
                          {canDelete && (
                            <button
                              onClick={() => handleDeletePedido(pedido)}
                              className="flex-1 px-4 py-2 text-sm bg-red-100 hover:bg-red-200 text-red-800 rounded-md transition-colors font-medium"
                            >
                              Excluir
                            </button>
                          )}
                        </div>
                      </div>
                    ))}
                    
                    {pedidosStatus.length === 0 && (
                      <div className="text-center py-12 text-gray-500">
                        <p className="text-base">Nenhum pedido {column.label.toLowerCase()}</p>
                      </div>
                    )}
                  </div>
                </div>
              );
            })}
          </div>
        </div>
      )}

      {/* Lista View */}
      {viewMode === 'list' && (
        <div className="bg-white rounded-lg shadow-sm border border-gray-200">
          <div className="overflow-x-auto">
            <table className="min-w-full divide-y divide-gray-200">
              <thead className="bg-gray-50">
                <tr>
                  <th className="px-6 py-3 text-left text-xs font-medium text-gray-500 uppercase tracking-wider">
                    Pedido
                  </th>
                  <th className="px-6 py-3 text-left text-xs font-medium text-gray-500 uppercase tracking-wider">
                    Cliente
                  </th>
                  <th className="px-6 py-3 text-left text-xs font-medium text-gray-500 uppercase tracking-wider">
                    Status
                  </th>
                  <th className="px-6 py-3 text-left text-xs font-medium text-gray-500 uppercase tracking-wider">
                    Total
                  </th>
                  <th className="px-6 py-3 text-left text-xs font-medium text-gray-500 uppercase tracking-wider">
                    Data
                  </th>
                  <th className="px-6 py-3 text-left text-xs font-medium text-gray-500 uppercase tracking-wider">
                    Pagamento
                  </th>
                  <th className="px-6 py-3 text-right text-xs font-medium text-gray-500 uppercase tracking-wider">
                    Ações
                  </th>
                </tr>
              </thead>
              <tbody className="bg-white divide-y divide-gray-200">
                {pedidos.map((pedido) => {
                  const statusColumn = statusColumns.find(col => col.key === pedido.status);
                  const statusColor = statusColumn ? statusColumn.color : 'bg-gray-100 border-gray-300';
                  const statusLabel = statusColumn ? statusColumn.label : pedido.status;
                  
                  return (
                    <tr key={pedido.id} className="hover:bg-gray-50">
                      <td className="px-6 py-4 whitespace-nowrap">
                        <div className="text-sm font-medium text-gray-900">#{pedido.id}</div>
                      </td>
                      <td className="px-6 py-4 whitespace-nowrap">
                        <div className="text-sm font-medium text-gray-900">{pedido.cliente}</div>
                        <div className="text-sm text-gray-500">{pedido.telefone}</div>
                      </td>
                      <td className="px-6 py-4 whitespace-nowrap">
                        <select
                          value={pedido.status}
                          onChange={(e) => handleStatusChange(pedido.id, e.target.value)}
                          className={`text-xs px-3 py-1 rounded-full font-medium border-2 ${statusColor.replace('bg-', 'bg-').replace('border-', 'border-')} focus:ring-2 focus:ring-blue-500 focus:border-transparent`}
                        >
                          {statusColumns.map((status) => (
                            <option key={status.key} value={status.key}>
                              {status.label}
                            </option>
                          ))}
                        </select>
                      </td>
                      <td className="px-6 py-4 whitespace-nowrap">
                        <div className="text-sm font-bold text-green-600">
                          R$ {pedido.total.toFixed(2)}
                        </div>
                      </td>
                      <td className="px-6 py-4 whitespace-nowrap">
                        <div className="text-sm text-gray-900">{formatarData(pedido.data)}</div>
                        <div className="text-sm text-gray-500">{pedido.forma_entrega || 'Não informado'}</div>
                      </td>
                      <td className="px-6 py-4 whitespace-nowrap">
                        <div className="text-sm text-gray-900">{pedido.forma_pagamento}</div>
                      </td>
                      <td className="px-6 py-4 whitespace-nowrap text-right text-sm font-medium">
                        <div className="flex justify-end space-x-2">
                          <button
                            onClick={() => handleViewPedido(pedido)}
                            className="inline-flex items-center px-3 py-1 border border-transparent text-xs font-medium rounded-md text-blue-700 bg-blue-100 hover:bg-blue-200 focus:outline-none focus:ring-2 focus:ring-offset-2 focus:ring-blue-500"
                          >
                            Ver
                          </button>
                          {canDelete && (
                            <button
                              onClick={() => handleDeletePedido(pedido)}
                              className="inline-flex items-center px-3 py-1 border border-transparent text-xs font-medium rounded-md text-red-700 bg-red-100 hover:bg-red-200 focus:outline-none focus:ring-2 focus:ring-offset-2 focus:ring-red-500"
                            >
                              Excluir
                            </button>
                          )}
                        </div>
                      </td>
                    </tr>
                  );
                })}
              </tbody>
            </table>
            
            {pedidos.length === 0 && (
              <div className="text-center py-12 text-gray-500">
                <p className="text-base">Nenhum pedido encontrado</p>
              </div>
            )}
          </div>
        </div>
      )}

      {/* Modal de visualização */}
      {showModal && selectedPedido && (
        <div className="fixed inset-0 bg-black bg-opacity-50 flex items-center justify-center z-50 p-4">
          <div className="bg-white rounded-lg max-w-2xl w-full max-h-[90vh] overflow-y-auto">
            <div className="flex justify-between items-center p-6 border-b">
              <h2 className="text-xl font-semibold">Detalhes do Pedido #{selectedPedido.id}</h2>
              <button
                onClick={closeModal}
                className="text-gray-400 hover:text-gray-600"
              >
                <X className="h-6 w-6" />
              </button>
            </div>
            
            <div className="p-6">
              <div className="grid grid-cols-1 md:grid-cols-2 gap-6">
                <div>
                  <h3 className="font-semibold mb-2">Informações do Cliente</h3>
                  <p><strong>Nome:</strong> {selectedPedido.cliente}</p>
                  <p><strong>Telefone:</strong> {selectedPedido.telefone}</p>
                  <p><strong>Endereço:</strong> {selectedPedido.endereco}</p>
                </div>
                
                <div>
                  <h3 className="font-semibold mb-2">Informações do Pedido</h3>
                  <p><strong>Data:</strong> {formatarData(selectedPedido.data)}</p>
                  <p>
                    <strong>Status:</strong>{' '}
                    {isEditing ? (
                      <select
                        value={editStatus}
                        onChange={(e) => setEditStatus(e.target.value as Pedido['status'])}
                        className="ml-2 text-sm p-2 border border-gray-300 rounded-md focus:ring-2 focus:ring-blue-500 focus:border-transparent"
                      >
                        {statusColumns.map((status) => (
                          <option key={status.key} value={status.key}>{status.label}</option>
                        ))}
                      </select>
                    ) : (
                      <span className="ml-1">{selectedPedido.status}</span>
                    )}
                  </p>
                  <p>
                    <strong>Forma de Pagamento:</strong>{' '}
                    {isEditing ? (
                      <input
                        value={editFormaPagamento}
                        onChange={(e) => setEditFormaPagamento(e.target.value)}
                        className="ml-2 text-sm p-2 border border-gray-300 rounded-md focus:ring-2 focus:ring-green-500 focus:border-transparent"
                      />
                    ) : (
                      <span className="ml-1">{selectedPedido.forma_pagamento}</span>
                    )}
                  </p>
                  <p>
                    <strong>Forma de Entrega:</strong>{' '}
                    {isEditing ? (
                      <input
                        value={editFormaEntrega}
                        onChange={(e) => setEditFormaEntrega(e.target.value)}
                        className="ml-2 text-sm p-2 border border-gray-300 rounded-md focus:ring-2 focus:ring-green-500 focus:border-transparent"
                      />
                    ) : (
                      <span className="ml-1">{selectedPedido.forma_entrega || 'Não informado'}</span>
                    )}
                  </p>
                  <p>
                    <strong>Valor da Entrega:</strong>{' '}
                    {isEditing ? (
                      <input
                        type="number"
                        step="0.01"
                        value={editValorEntrega}
                        onChange={(e) => setEditValorEntrega(parseFloat(e.target.value) || 0)}
                        className="ml-2 text-sm p-2 border border-gray-300 rounded-md focus:ring-2 focus:ring-green-500 focus:border-transparent w-28"
                      />
                    ) : (
                      <span className="ml-1">R$ {Number(selectedPedido.valor_entrega || 0).toFixed(2)}</span>
                    )}
                  </p>
                  <p><strong>Total:</strong> R$ {selectedPedido.total.toFixed(2)}</p>
                </div>
              </div>
              
              <div className="mt-6">
                <h3 className="font-semibold mb-2">Observações</h3>
                {isEditing ? (
                  <textarea
                    value={editObservacao}
                    onChange={(e) => setEditObservacao(e.target.value)}
                    className="w-full text-sm p-3 border border-gray-300 rounded-md focus:ring-2 focus:ring-green-500 focus:border-transparent"
                    rows={3}
                  />
                ) : (
                  <p className="text-sm text-gray-600 bg-gray-50 p-3 rounded">
                    {selectedPedido.observacao || 'Sem observações'}
                  </p>
                )}
              </div>
              
              {/* Observações renderizadas acima com suporte a edição */}
            </div>
            
            <div className="flex justify-end gap-3 p-6 border-t bg-gray-50">
              {/* Cancelar (funcional) */}
              <button
                onClick={closeModal}
                className="px-4 py-2 text-sm bg-gray-100 hover:bg-gray-200 text-gray-700 rounded-md border border-gray-300"
                type="button"
              >
                Cancelar
              </button>

              {/* Editar (sem funcionalidade por enquanto) */}
              {!isEditing ? (
                <button
                  className="px-4 py-2 text-sm rounded-md border transition-colors"
                  type="button"
                  style={{ backgroundColor: '#DBFCE7', color: '#065f46', border: '1px solid #DBFCE7' }}
                  onClick={() => setIsEditing(true)}
                >
                  Editar
                </button>
              ) : (
                <button
                  className="px-4 py-2 text-sm text-white rounded-md transition-colors"
                  type="button"
                  style={{ backgroundColor: '#22C55E' }}
                  onMouseEnter={(e) => e.currentTarget.style.backgroundColor = '#16A34A'}
                  onMouseLeave={(e) => e.currentTarget.style.backgroundColor = '#22C55E'}
                  onClick={handleSaveEdits}
                >
                  Salvar
                </button>
              )}

              {/* Excluir */}
              {canDelete && (
                <button
                  onClick={() => handleDeletePedido(selectedPedido)}
                  className="px-4 py-2 text-sm bg-red-600 hover:bg-red-700 text-white rounded-md"
                  type="button"
                >
                  Excluir
                </button>
              )}
            </div>
          </div>
        </div>
      )}

      {/* Modal de Confirmação de Exclusão */}
      {pedidoParaExcluir && (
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
                Tem certeza que deseja excluir o pedido{' '}
                <strong>#{pedidoParaExcluir.numero_do_pedido}</strong>?
              </p>
              <div className="mt-3 p-3 bg-amber-50 border border-amber-200 rounded-lg">
                <p className="text-sm text-amber-800 font-medium mb-1">Esta ação irá remover:</p>
                <ul className="text-sm text-amber-700 space-y-1">
                  <li>• O pedido da lista</li>
                  <li>• Todos os itens relacionados ao pedido</li>
                  <li>• Todos os dados associados</li>
                </ul>
              </div>
              <p className="text-sm text-gray-600 mt-2 font-medium">
                Esta ação não pode ser desfeita.
              </p>
            </div>
            
            <div className="flex space-x-3">
              <button
                onClick={confirmarExclusao}
                disabled={excluindoPedido}
                className="flex-1 px-4 py-2 bg-red-600 text-white font-medium rounded-lg hover:bg-red-700 focus:ring-2 focus:ring-red-500 focus:ring-offset-2 transition-colors disabled:opacity-50 disabled:cursor-not-allowed"
              >
                {excluindoPedido ? (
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
                disabled={excluindoPedido}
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
};

export default ListarPedidos;