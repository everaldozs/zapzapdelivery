'use client';

import { useState, useEffect, useContext } from 'react';
import { AuthContext } from '@/contexts/AuthContext';
import { useRouter } from 'next/navigation';
import { useToast } from '@/contexts/ToastContext';

interface PedidoEntregador {
  codigo: string;
  numero_do_pedido: string;
  codigo_do_estabelecimento: string;
  codigo_do_cliente: string;
  status: string;
  forma_de_pagamento: string;
  forma_de_entrega: string;
  valor_entrega: number;
  observacao?: string;
  total_do_pedido: number;
  data_criacao: string;
  data_atualizacao: string;
  estabelecimentos: {
    codigo: string;
    nome: string;
    endereco: string;
    telefone: string;
  };
  clientes: {
    codigo: string;
    nome: string;
    sobrenome: string;
    telefone: string;
  };
  // Campo agregado vindo da API com o endereço completo do cliente (principal)
  // Mantido fora do objeto clientes para uso direto na renderização
  endereco_cliente?: string;
}

export default function AreaEntregador() {
  const { usuario, logout, loading } = useContext(AuthContext);
  const router = useRouter();
  const { showSuccess } = useToast();
  const [abaAtiva, setAbaAtiva] = useState('disponíveis');
  const [pedidosDisponiveis, setPedidosDisponiveis] = useState<PedidoEntregador[]>([]);
  const [meusPedidos, setMeusPedidos] = useState<PedidoEntregador[]>([]);
  const [historico, setHistorico] = useState<PedidoEntregador[]>([]);
  const [carregando, setCarregando] = useState(false);
  const [novaSenha, setNovaSenha] = useState('');
  const [confirmarSenha, setConfirmarSenha] = useState('');

  useEffect(() => {
    console.log('=== DEBUG ÁREA ENTREGADOR ===');
    console.log('Loading:', loading);
    console.log('Usuario:', usuario);
    console.log('Tipo usuario:', usuario?.tipo_usuario);
    
    if (loading) {
      console.log('Ainda carregando, aguardando...');
      return;
    }
    
    if (!usuario) {
      console.log('Usuário não encontrado, redirecionando...');
      router.push('/');
      return;
    }

    const tipoUsuario = (usuario.tipo_usuario || (usuario as any)?.tipo || '').toLowerCase();
    if (tipoUsuario !== 'entregador') {
      console.log('Tipo de usuário inválido:', usuario.tipo_usuario);
      alert('Acesso negado. Esta área é exclusiva para entregadores.');
      router.push('/');
      return;
    }
    
    console.log('Usuário entregador válido, carregando dados...');

    carregarPedidosDisponiveis();
    carregarMeusPedidos();
    carregarHistorico();

    // Auto-refresh para pedidos disponíveis a cada 30 segundos
    const interval = setInterval(() => {
      if (abaAtiva === 'disponíveis') {
        carregarPedidosDisponiveis();
      }
    }, 30000);

    return () => clearInterval(interval);
  }, [usuario, loading, router, abaAtiva]);

  const carregarPedidosDisponiveis = async () => {
    try {
      setCarregando(true);
      
      // Incluir o código do estabelecimento na requisição para filtrar corretamente
      const params = new URLSearchParams();
      if (usuario?.codigo_estabelecimento) {
        params.append('estabelecimento', usuario.codigo_estabelecimento as string);
      }
      console.log('[Pedidos Disponíveis] Params:', params.toString());
      
      const response = await fetch(`/api/area-entregador/pedidos-disponiveis?${params.toString()}`, {
        headers: {
          'Authorization': `Bearer ${localStorage.getItem('token')}`
        }
      });
      
      const ctDisp = response.headers.get('content-type') || '';
      let data: any;
      if (ctDisp.includes('application/json')) {
        data = await response.json();
      } else {
        const text = await response.text();
        console.error('[Pedidos Disponíveis] Resposta não JSON:', { status: response.status, text });
        alert('Erro ao carregar pedidos: resposta inesperada do servidor.');
        setPedidosDisponiveis([]);
        setCarregando(false);
        return;
      }
      
      if (data.success && data.pedidos) {
        setPedidosDisponiveis(data.pedidos);
      } else {
        console.error('Erro ao carregar pedidos disponíveis:', data.error);
        setPedidosDisponiveis([]);
        
        // Se o token expirou, redirecionar para login
        if (data.error === 'Token expirado' || data.error === 'Token inválido') {
          alert('Sua sessão expirou. Por favor, faça login novamente.');
          localStorage.removeItem('token');
          router.push('/');
        }
      }
    } catch (error) {
      console.error('Erro ao carregar pedidos disponíveis:', error);
      setPedidosDisponiveis([]);
    } finally {
      setCarregando(false);
    }
  };

  const carregarMeusPedidos = async () => {
    try {
      const response = await fetch('/api/area-entregador/meus-pedidos', {
        headers: {
          'Authorization': `Bearer ${localStorage.getItem('token')}`
        }
      });
      
      const ctMeus = response.headers.get('content-type') || '';
      let data: any;
      if (ctMeus.includes('application/json')) {
        data = await response.json();
      } else {
        const text = await response.text();
        console.error('[Meus Pedidos] Resposta não JSON:', { status: response.status, text });
        alert('Erro ao carregar meus pedidos: resposta inesperada do servidor.');
        setMeusPedidos([]);
        return;
      }
      
      if (data.success && data.pedidos) {
        setMeusPedidos(data.pedidos);
      } else {
        console.error('Erro ao carregar meus pedidos:', data.error);
        setMeusPedidos([]);
        
        // Se o token expirou, redirecionar para login
        if (data.error === 'Token expirado' || data.error === 'Token inválido') {
          alert('Sua sessão expirou. Por favor, faça login novamente.');
          localStorage.removeItem('token');
          router.push('/');
        }
      }
    } catch (error) {
      console.error('Erro ao carregar meus pedidos:', error);
      setMeusPedidos([]);
    }
  };

  const carregarHistorico = async () => {
    try {
      const response = await fetch('/api/area-entregador/historico', {
        headers: {
          'Authorization': `Bearer ${localStorage.getItem('token')}`
        }
      });
      
      const ctHist = response.headers.get('content-type') || '';
      let data: any;
      if (ctHist.includes('application/json')) {
        data = await response.json();
      } else {
        const text = await response.text();
        console.error('[Histórico] Resposta não JSON:', { status: response.status, text });
        alert('Erro ao carregar histórico: resposta inesperada do servidor.');
        setHistorico([]);
        return;
      }
      
      if (data.success && data.pedidos) {
        setHistorico(data.pedidos);
      } else {
        console.error('Erro ao carregar histórico:', data.error);
        setHistorico([]);
        
        // Se o token expirou, redirecionar para login
        if (data.error === 'Token expirado' || data.error === 'Token inválido') {
          alert('Sua sessão expirou. Por favor, faça login novamente.');
          localStorage.removeItem('token');
          router.push('/');
        }
      }
    } catch (error) {
      console.error('Erro ao carregar histórico:', error);
      setHistorico([]);
    }
  };

  const aceitarPedido = async (codigoPedido: string) => {
    setCarregando(true);
    try {
      // Buscar o código do entregador na tabela entregadores usando o email do usuário
      const entregadorResponse = await fetch(`/api/area-entregador/buscar-entregador?email=${usuario?.email}`, {
        headers: {
          'Authorization': `Bearer ${localStorage.getItem('token')}`
        }
      });
      
      let codigoEntregador = null;
      if (entregadorResponse.ok) {
        const ctEnt = entregadorResponse.headers.get('content-type') || '';
        if (ctEnt.includes('application/json')) {
          const entregadorData = await entregadorResponse.json();
          codigoEntregador = entregadorData.codigo;
        } else {
          const text = await entregadorResponse.text();
          console.error('[Buscar Entregador] Resposta não JSON:', { status: entregadorResponse.status, text });
          alert('Erro ao buscar entregador: resposta inesperada do servidor.');
          setCarregando(false);
          return;
        }
      }
      
      if (!codigoEntregador) {
        alert('Erro: Entregador não encontrado');
        return;
      }

      const response = await fetch('/api/area-entregador/aceitar-pedido', {
        method: 'POST',
        headers: {
          'Content-Type': 'application/json',
          'Authorization': `Bearer ${localStorage.getItem('token')}`
        },
        body: JSON.stringify({ 
          codigoPedido: codigoPedido,
          codigoEntregador: codigoEntregador
        }),
      });

      const ctAceite = response.headers.get('content-type') || '';
      if (response.ok) {
        if (ctAceite.includes('application/json')) {
          const data = await response.json();
          if (data.success) {
            const audio = new Audio('/sounds/notification.mp3');
            audio.play().catch(e => console.log('Erro ao reproduzir som:', e));
            showSuccess('Pedido aceito com sucesso!');
            carregarPedidosDisponiveis();
            carregarMeusPedidos();
          } else {
            alert(`Erro ao aceitar pedido: ${data.error || 'Falha desconhecida'}`);
          }
        } else {
          const text = await response.text();
          console.error('[Aceitar Pedido] Resposta não JSON (OK):', { status: response.status, text });
          alert('Pedido aceito, porém resposta inesperada do servidor.');
        }
      } else {
        if (ctAceite.includes('application/json')) {
          const error = await response.json();
          alert(`Erro ao aceitar pedido: ${error.error || 'Falha desconhecida'}`);
        } else {
          const text = await response.text();
          console.error('[Aceitar Pedido] Resposta não JSON (Erro):', { status: response.status, text });
          alert('Erro ao aceitar pedido: resposta inesperada do servidor.');
        }
      }
    } catch (error) {
      console.error('Erro ao aceitar pedido:', error);
      alert('Erro ao aceitar pedido');
    } finally {
      setCarregando(false);
    }
  };

  const atualizarStatusPedido = async (codigoPedido: string, novoStatus: string) => {
    setCarregando(true);
    try {
      // Mapear status para o padrão do Kanban
      const statusMap = novoStatus === 'entregue' ? 'pedido_entregue' : novoStatus;

      const response = await fetch(`/api/pedidos/${codigoPedido}`, {
        method: 'PUT',
        headers: {
          'Content-Type': 'application/json',
          'Authorization': `Bearer ${localStorage.getItem('token')}`
        },
        body: JSON.stringify({
          status: statusMap,
        }),
      });

      if (response.ok) {
        showSuccess('Status atualizado com sucesso!');
        carregarMeusPedidos();
        carregarHistorico();
      } else {
        const ct = response.headers.get('content-type') || '';
        if (ct.includes('application/json')) {
          const error = await response.json();
          alert(`Erro ao atualizar status: ${error.error || error.message || 'Falha desconhecida'}`);
        } else {
          const text = await response.text();
          console.error('[Atualizar Status] Resposta não JSON:', { status: response.status, text });
          alert('Erro ao atualizar status: resposta inesperada do servidor.');
        }
      }
    } catch (error) {
      console.error('Erro ao atualizar status:', error);
      alert('Erro ao atualizar status');
    } finally {
      setCarregando(false);
    }
  };

  const alterarSenha = async () => {
    if (novaSenha !== confirmarSenha) {
      alert('As senhas não coincidem');
      return;
    }

    if (novaSenha.length < 6) {
      alert('A senha deve ter pelo menos 6 caracteres');
      return;
    }

    setCarregando(true);
    try {
      const response = await fetch('/api/area-cliente/alterar-senha', {
        method: 'POST',
        headers: {
          'Content-Type': 'application/json',
        },
        body: JSON.stringify({ nova_senha: novaSenha }),
      });

      if (response.ok) {
        showSuccess('Senha alterada com sucesso!');
        setNovaSenha('');
        setConfirmarSenha('');
      } else {
        const error = await response.json();
        alert(`Erro ao alterar senha: ${error.error}`);
      }
    } catch (error) {
      console.error('Erro ao alterar senha:', error);
      alert('Erro ao alterar senha');
    } finally {
      setCarregando(false);
    }
  };

  const formatarMoeda = (valor: number) => {
    return new Intl.NumberFormat('pt-BR', {
      style: 'currency',
      currency: 'BRL'
    }).format(valor);
  };

  const formatarData = (data: string) => {
    if (!data) return '—';
    const d = new Date(data);
    return isNaN(d.getTime()) ? '—' : d.toLocaleString('pt-BR');
  };

  const gerarLinkGoogleMaps = (endereco?: string) => {
    if (!endereco) return '';
    return `https://www.google.com/maps/search/?api=1&query=${encodeURIComponent(endereco)}`;
  };

  const renderPedido = (pedido: PedidoEntregador, tipo: 'disponivel' | 'meu' | 'historico') => (
    <div key={pedido.codigo} className="bg-white p-4 rounded-lg shadow-md border-l-4 border-blue-500 mb-4">
      <div className="flex justify-between items-start mb-3">
        <div>
          <h3 className="font-bold text-lg">Pedido #{pedido.numero_do_pedido}</h3>
          <p className="text-gray-600">{formatarData(pedido.data_criacao)}</p>
          <p className="text-sm text-gray-600"><strong>Estabelecimento:</strong> {pedido.estabelecimentos.nome}</p>
        </div>
        <div className="text-right">
          <p className="font-bold text-xl text-green-600">{formatarMoeda(pedido.total_do_pedido)}</p>
          <span className={`px-2 py-1 rounded text-sm ${
            pedido.status === 'pronto' ? 'bg-yellow-100 text-yellow-800' :
            pedido.status === 'aceito_entregador' ? 'bg-blue-100 text-blue-800' :
            (pedido.status === 'pedido_entregue' || pedido.status === 'entregue') ? 'bg-green-100 text-green-800' :
            pedido.status === 'pedido_confirmado' ? 'bg-orange-100 text-orange-800' :
            pedido.status === 'preparando' ? 'bg-purple-100 text-purple-800' :
            'bg-gray-100 text-gray-800'
          }`}>
            {pedido.status.replace('_', ' ').toUpperCase()}
          </span>
        </div>
      </div>

      <div className="mb-3">
        <p><strong>Cliente:</strong> {pedido.clientes.nome} {pedido.clientes.sobrenome}</p>
        <p><strong>Telefone:</strong> {pedido.clientes.telefone}</p>
        <p><strong>Endereço do Cliente:</strong> {(pedido as any)?.endereco_cliente ? (
          <a
            href={gerarLinkGoogleMaps((pedido as any).endereco_cliente)}
            target="_blank"
            rel="noopener noreferrer"
            className="text-blue-600 hover:underline"
          >
            {(pedido as any).endereco_cliente}
          </a>
        ) : '—'}</p>
        <p><strong>Forma de Pagamento:</strong> {pedido.forma_de_pagamento}</p>
        <p><strong>Taxa de Entrega:</strong> {formatarMoeda(pedido.valor_entrega)}</p>
        {pedido.observacao && <p><strong>Observações:</strong> {pedido.observacao}</p>}
      </div>

      <div className="mb-3">
        <p><strong>Estabelecimento:</strong> {pedido.estabelecimentos.nome}</p>
        <p><strong>Endereço do Estabelecimento:</strong> {pedido.estabelecimentos.endereco ? (
          <a
            href={gerarLinkGoogleMaps(pedido.estabelecimentos.endereco)}
            target="_blank"
            rel="noopener noreferrer"
            className="text-blue-600 hover:underline"
          >
            {pedido.estabelecimentos.endereco}
          </a>
        ) : '—'}</p>
        <p><strong>Telefone do Estabelecimento:</strong> {pedido.estabelecimentos.telefone}</p>
      </div>

      {tipo === 'disponivel' && (
        <button
          onClick={() => aceitarPedido(pedido.codigo)}
          disabled={carregando}
          className="w-full bg-green-500 hover:bg-green-600 text-white font-bold py-2 px-4 rounded disabled:opacity-50"
        >
          {carregando ? 'Aceitando...' : 'Aceitar Pedido'}
        </button>
      )}

      {tipo === 'meu' && (
        <button
          onClick={() => atualizarStatusPedido(pedido.codigo, 'pedido_entregue')}
          disabled={carregando}
          className="w-full bg-blue-500 hover:bg-blue-600 text-white font-bold py-2 px-4 rounded disabled:opacity-50"
        >
          {carregando ? 'Atualizando...' : 'Marcar como Entregue'}
        </button>
      )}

      {tipo === 'historico' && (
        <p className="text-sm text-gray-600 mt-2">
          <strong>Atualizado em:</strong> {formatarData(pedido.data_atualizacao)}
        </p>
      )}
    </div>
  );

  if (!usuario) {
    return <div>Carregando...</div>;
  }

  return (
    <div className="min-h-screen bg-gray-100">
      {/* Header */}
      <header className="bg-white shadow-md p-4">
        <div className="max-w-7xl mx-auto px-4 sm:px-6 flex flex-col sm:flex-row sm:justify-between sm:items-center gap-2">
          <h1 className="text-2xl font-bold text-gray-800">Área do Entregador</h1>
          <div className="flex items-center space-x-4">
            <span className="text-gray-600">Olá, {usuario.nome}</span>
            <button
              onClick={logout}
              className="bg-red-500 hover:bg-red-600 text-white px-4 py-2 rounded"
            >
              Sair
            </button>
          </div>
        </div>
      </header>

      {/* Navigation Tabs */}
      <nav className="bg-white border-b">
        <div className="max-w-7xl mx-auto px-4 sm:px-6 overflow-x-auto">
          <div className="flex space-x-4 sm:space-x-8 min-w-max whitespace-nowrap">
            {[
              { id: 'disponíveis', label: 'Pedidos Disponíveis' },
              { id: 'meus-pedidos', label: 'Meus Pedidos' },
              { id: 'histórico', label: 'Histórico' },
              { id: 'perfil', label: 'Perfil' }
            ].map((aba) => (
              <button
                key={aba.id}
                onClick={() => setAbaAtiva(aba.id)}
                className={`py-3 sm:py-4 px-4 sm:px-6 border-b-2 font-medium text-sm sm:text-base ${
                  abaAtiva === aba.id
                    ? 'border-blue-500 text-blue-600'
                    : 'border-transparent text-gray-500 hover:text-gray-700 hover:border-gray-300'
                }`}
              >
                {aba.label}
              </button>
            ))}
          </div>
        </div>
      </nav>

      {/* Content */}
      <main className="max-w-7xl mx-auto px-4 sm:px-6 py-4 sm:py-6">
        {abaAtiva === 'disponíveis' && (
          <div>
            <div className="flex flex-col sm:flex-row sm:justify-between sm:items-center gap-3 mb-4 sm:mb-6">
              <h2 className="text-lg sm:text-xl font-semibold">Pedidos Disponíveis para Entrega</h2>
              <button
                onClick={carregarPedidosDisponiveis}
                className="bg-blue-500 hover:bg-blue-600 text-white px-4 py-2 rounded"
              >
                Atualizar
              </button>
            </div>
            {pedidosDisponiveis.length === 0 ? (
              <div className="text-center py-8">
                <p className="text-gray-500">Nenhum pedido disponível no momento</p>
              </div>
            ) : (
              <div className="grid gap-3 sm:gap-4 md:grid-cols-2 lg:grid-cols-3">
                {pedidosDisponiveis.map(pedido => renderPedido(pedido, 'disponivel'))}
              </div>
            )}
          </div>
        )}

        {abaAtiva === 'meus-pedidos' && (
          <div>
            <h2 className="text-lg sm:text-xl font-semibold mb-4 sm:mb-6">Meus Pedidos em Andamento</h2>
            {meusPedidos.length === 0 ? (
              <div className="text-center py-8">
                <p className="text-gray-500">Você não possui pedidos em andamento</p>
              </div>
            ) : (
              <div className="grid gap-3 sm:gap-4 md:grid-cols-2 lg:grid-cols-3">
                {meusPedidos.map(pedido => renderPedido(pedido, 'meu'))}
              </div>
            )}
          </div>
        )}

        {abaAtiva === 'histórico' && (
          <div>
            <h2 className="text-lg sm:text-xl font-semibold mb-4 sm:mb-6">Histórico de Entregas</h2>
            {historico.length === 0 ? (
              <div className="text-center py-8">
                <p className="text-gray-500">Nenhuma entrega realizada ainda</p>
              </div>
            ) : (
              <div className="grid gap-3 sm:gap-4 md:grid-cols-2 lg:grid-cols-3">
                {historico.map(pedido => renderPedido(pedido, 'historico'))}
              </div>
            )}
          </div>
        )}

        {abaAtiva === 'perfil' && (
          <div className="max-w-md mx-auto px-4 sm:px-0">
            <h2 className="text-lg sm:text-xl font-semibold mb-4 sm:mb-6">Alterar Senha</h2>
            <div className="bg-white p-6 rounded-lg shadow-md">
              <div className="mb-4">
                <label className="block text-gray-700 text-sm font-bold mb-2">
                  Nova Senha
                </label>
                <input
                  type="password"
                  value={novaSenha}
                  onChange={(e) => setNovaSenha(e.target.value)}
                  className="w-full px-3 py-2 border border-gray-300 rounded focus:outline-none focus:border-blue-500"
                  placeholder="Digite a nova senha"
                />
              </div>
              <div className="mb-6">
                <label className="block text-gray-700 text-sm font-bold mb-2">
                  Confirmar Nova Senha
                </label>
                <input
                  type="password"
                  value={confirmarSenha}
                  onChange={(e) => setConfirmarSenha(e.target.value)}
                  className="w-full px-3 py-2 border border-gray-300 rounded focus:outline-none focus:border-blue-500"
                  placeholder="Confirme a nova senha"
                />
              </div>
              <button
                onClick={alterarSenha}
                disabled={carregando || !novaSenha || !confirmarSenha}
                className="w-full bg-blue-500 hover:bg-blue-600 text-white font-bold py-2 px-4 rounded disabled:opacity-50"
              >
                {carregando ? 'Alterando...' : 'Alterar Senha'}
              </button>
            </div>
          </div>
        )}
      </main>
    </div>
  );
}