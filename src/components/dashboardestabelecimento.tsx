'use client';

import React, { useEffect, useState } from 'react';
import { 
  Building2, 
  Users, 
  DollarSign, 
  TrendingUp, 
  Bell, 
  Calendar,
  PieChart
} from 'lucide-react';
import { BarChart, Bar, XAxis, YAxis, CartesianGrid, Tooltip, ResponsiveContainer } from 'recharts';
import { useAuth } from '@/contexts/AuthContext';
import { useRouter } from 'next/navigation';



interface StatCardProps {
  title: string;
  value: string | number;
  icon: React.ReactNode;
  color: string;
  trend?: string;
  isLoading?: boolean;
}

function StatCard({ title, value, icon, color, trend, isLoading }: StatCardProps) {
  return (
    <div className="bg-white dark:bg-gray-800 rounded-lg shadow-sm border border-gray-200 dark:border-gray-700 p-6 hover-scale card-shadow-hover">
      <div className="flex items-center justify-between">
        <div>
          <p className="text-sm font-medium text-gray-600 dark:text-gray-400">{title}</p>
          {isLoading ? (
            <div className="h-8 w-16 bg-gray-200 animate-pulse rounded mt-1"></div>
          ) : (
            <p className="text-2xl font-bold text-gray-900 dark:text-white mt-1">{value}</p>
          )}
          {trend && (
            <p className={`text-sm ${parseInt(trend) >= 0 ? 'text-green-600 dark:text-green-400' : 'text-red-600 dark:text-red-400'} mt-1 flex items-center`}>
              <TrendingUp size={14} className="mr-1" />
              {trend}
            </p>
          )}
        </div>
        <div className={`p-3 rounded-lg ${color}`}>
          {icon}
        </div>
      </div>
    </div>
  );
}

export default function DashboardEstabelecimento() {
  const { usuario } = useAuth();
  const router = useRouter();
  
  // Estados para os dados do dashboard
  const [dashboardData, setDashboardData] = useState({
    produtos: { total: 0, variacao: 0, isLoading: true },
    clientes: { total: 0, variacao: 0, isLoading: true },
    pedidos: { total: 0, variacao: 0, isLoading: true },
    receitaDia: { valor: 0, variacao: '0%', isLoading: true },
    receitaTotal: { valor: 0, variacao: '0%', isLoading: true }
  });
  
  const [vendasCategoria, setVendasCategoria] = useState([]);
  const [notifications, setNotifications] = useState([]);
  
  useEffect(() => {
    console.log('=== DEBUG DASHBOARD ESTABELECIMENTO ===');
    console.log('Usuario:', usuario);
    console.log('Usuario codigo_estabelecimento:', usuario?.codigo_estabelecimento);
    console.log('Usuario codigo_do_estabelecimento:', usuario?.codigo_do_estabelecimento);
    console.log('Usuario tipo:', usuario?.tipo_usuario || usuario?.tipo);
    
    // Verificar se o usuário está autenticado e tem permissão para acessar
    if (usuario) {
      const tipoUsuario = usuario.tipo_usuario || usuario.tipo;
      const isEstabelecimento = tipoUsuario === 'estabelecimento';
      const isCadastradoPorEstabelecimento = !!usuario.codigo_estabelecimento;
      
      console.log('isEstabelecimento:', isEstabelecimento);
      console.log('isCadastradoPorEstabelecimento:', isCadastradoPorEstabelecimento);
      
      // Se não for estabelecimento nem cadastrado por estabelecimento, redirecionar
      if (!isEstabelecimento && !isCadastradoPorEstabelecimento) {
        console.log('Redirecionando para /dashboard - usuário sem permissão');
        router.push('/dashboard');
      } else {
        console.log('Usuário tem permissão, carregando dados...');
        fetchDashboardData();
      }
    } else {
      console.log('Usuário não autenticado, redirecionando para /');
      // Se não estiver autenticado, redirecionar para a página inicial
      router.push('/');
    }
  }, [usuario, router]);

  const fetchDashboardData = async () => {
    console.log('=== INICIO fetchDashboardData ===');
    try {
      const estabelecimentoId = usuario?.codigo_estabelecimento || usuario?.codigo_do_estabelecimento;
      console.log('EstabelecimentoId para busca:', estabelecimentoId);

      if (!estabelecimentoId) {
        console.error('Estabelecimento ID não encontrado');
        return;
      }

      // Buscar dados de produtos
      try {
        console.log('Buscando produtos...');
        const respProdutos = await fetch(`/api/produtos/count?estabelecimento=${estabelecimentoId}`, {
          method: 'GET',
          credentials: 'include',
          headers: { 'Accept': 'application/json' }
        });
        console.log('Resposta produtos status:', respProdutos.status);
        
        if (respProdutos.ok) {
          const produtosData = await respProdutos.json();
          console.log('Dados produtos:', produtosData);
          setDashboardData(prev => ({
            ...prev,
            produtos: {
              total: produtosData.total || 0,
              variacao: produtosData.variacao_percentual || 0,
              isLoading: false
            }
          }));
        } else {
          console.error('Erro ao buscar produtos - Status:', respProdutos.status);
          setDashboardData(prev => ({
            ...prev,
            produtos: { ...prev.produtos, isLoading: false }
          }));
        }
      } catch (e) {
        console.error('Erro ao buscar dados de produtos:', e);
        setDashboardData(prev => ({
          ...prev,
          produtos: { ...prev.produtos, isLoading: false }
        }));
      }

      // Buscar dados de clientes
      try {
        console.log('Buscando clientes...');
        const respClientes = await fetch(`/api/clientes/count?estabelecimento=${estabelecimentoId}`, {
          method: 'GET',
          credentials: 'include',
          headers: { 'Accept': 'application/json' }
        });
        console.log('Resposta clientes status:', respClientes.status);
        
        if (respClientes.ok) {
          const clientesData = await respClientes.json();
          console.log('Dados clientes:', clientesData);
          setDashboardData(prev => ({
            ...prev,
            clientes: {
              total: clientesData.total || 0,
              variacao: clientesData.variacao_percentual || 0,
              isLoading: false
            }
          }));
        } else {
          console.error('Erro ao buscar clientes - Status:', respClientes.status);
          setDashboardData(prev => ({
            ...prev,
            clientes: { ...prev.clientes, isLoading: false }
          }));
        }
      } catch (e) {
        console.error('Erro ao buscar dados de clientes:', e);
        setDashboardData(prev => ({
          ...prev,
          clientes: { ...prev.clientes, isLoading: false }
        }));
      }

      // Buscar dados de pedidos
      try {
        console.log('Buscando pedidos...');
        const respPedidos = await fetch(`/api/pedidos/count?estabelecimento=${estabelecimentoId}`, {
          method: 'GET',
          credentials: 'include',
          headers: { 'Accept': 'application/json' }
        });
        console.log('Resposta pedidos status:', respPedidos.status);
        
        if (respPedidos.ok) {
          const pedidosData = await respPedidos.json();
          console.log('Dados pedidos:', pedidosData);
          setDashboardData(prev => ({
            ...prev,
            pedidos: {
              total: pedidosData.total || 0,
              variacao: pedidosData.variacao_percentual || 0,
              isLoading: false
            }
          }));
        } else {
          console.error('Erro ao buscar pedidos - Status:', respPedidos.status);
          setDashboardData(prev => ({
            ...prev,
            pedidos: { ...prev.pedidos, isLoading: false }
          }));
        }
      } catch (e) {
        console.error('Erro ao buscar dados de pedidos:', e);
        setDashboardData(prev => ({
          ...prev,
          pedidos: { ...prev.pedidos, isLoading: false }
        }));
      }

      // Buscar dados de receita
      try {
        console.log('Buscando receita...');
        const respReceita = await fetch(`/api/receita?estabelecimento=${estabelecimentoId}`, {
          method: 'GET',
          credentials: 'include',
          headers: { 'Accept': 'application/json' }
        });
        console.log('Resposta receita status:', respReceita.status);
        
        if (respReceita.ok) {
          const receitaData = await respReceita.json();
          console.log('Dados receita:', receitaData);
          setDashboardData(prev => ({
            ...prev,
            receitaDia: {
              valor: receitaData.receita_dia || 0,
              variacao: receitaData.variacao_receita_dia || '0%',
              isLoading: false
            },
            receitaTotal: {
              valor: receitaData.receita_total || 0,
              variacao: receitaData.variacao_receita_total || '0%',
              isLoading: false
            }
          }));
        } else {
          console.error('Erro ao buscar receita - Status:', respReceita.status);
          setDashboardData(prev => ({
            ...prev,
            receitaDia: { ...prev.receitaDia, isLoading: false },
            receitaTotal: { ...prev.receitaTotal, isLoading: false }
          }));
        }
      } catch (e) {
        console.error('Erro ao buscar dados de receita:', e);
        setDashboardData(prev => ({
          ...prev,
          receitaDia: { ...prev.receitaDia, isLoading: false },
          receitaTotal: { ...prev.receitaTotal, isLoading: false }
        }));
      }

      // Buscar dados de vendas por categoria
      try {
        console.log('Buscando vendas por categoria...');
        const respVendas = await fetch(`/api/vendas/categoria?estabelecimento=${estabelecimentoId}`, {
          method: 'GET',
          credentials: 'include',
          headers: { 'Accept': 'application/json' }
        });
        console.log('Resposta vendas categoria status:', respVendas.status);
        
        if (respVendas.ok) {
          const vendasData = await respVendas.json();
          console.log('Dados vendas categoria:', vendasData);
          setVendasCategoria(vendasData || []);
        } else {
          console.error('Erro ao buscar vendas por categoria - Status:', respVendas.status);
          // Usar dados padrão se a API não estiver disponível
          setVendasCategoria([
            { name: 'Hamburguers', vendas: 45, fill: '#ef4444' },
            { name: 'Pizzas', vendas: 38, fill: '#f97316' },
            { name: 'Bebidas', vendas: 25, fill: '#eab308' },
            { name: 'Espetinhos', vendas: 32, fill: '#22c55e' }
          ]);
        }
      } catch (e) {
        console.error('Erro ao buscar dados de vendas por categoria:', e);
        // Usar dados padrão em caso de erro
        setVendasCategoria([
          { name: 'Hamburguers', vendas: 45, fill: '#ef4444' },
          { name: 'Pizzas', vendas: 38, fill: '#f97316' },
          { name: 'Bebidas', vendas: 25, fill: '#eab308' },
          { name: 'Espetinhos', vendas: 32, fill: '#22c55e' }
        ]);
      }

      // Buscar notificações
      try {
        console.log('Buscando notificações...');
        const respNotificacoes = await fetch(`/api/notificacoes?estabelecimento=${estabelecimentoId}`, {
          method: 'GET',
          credentials: 'include',
          headers: { 'Accept': 'application/json' }
        });
        console.log('Resposta notificações status:', respNotificacoes.status);
        
        if (respNotificacoes.ok) {
          const notificacoesData = await respNotificacoes.json();
          console.log('Dados notificações:', notificacoesData);
          setNotifications(notificacoesData || []);
        } else {
          console.error('Erro ao buscar notificações - Status:', respNotificacoes.status);
          // Usar notificações padrão se a API não estiver disponível
          setNotifications([
            {
              id: 1,
              message: 'Novo item popular: Risoto de Cogumelos',
              time: '2h atrás',
              type: 'info'
            },
            {
              id: 2,
              message: 'Categoria Sobremesas cresceu 15%',
              time: '5h atrás',
              type: 'success'
            },
            {
              id: 3,
              message: 'Lembrete: Atualizar preços',
              time: '1d atrás',
              type: 'warning'
            }
          ]);
        }
      } catch (e) {
        console.error('Erro ao buscar notificações:', e);
        // Usar notificações padrão em caso de erro
        setNotifications([
          {
            id: 1,
            message: 'Novo item popular: Risoto de Cogumelos',
            time: '2h atrás',
            type: 'info'
          },
          {
            id: 2,
            message: 'Categoria Sobremesas cresceu 15%',
            time: '5h atrás',
            type: 'success'
          },
          {
            id: 3,
            message: 'Lembrete: Atualizar preços',
            time: '1d atrás',
            type: 'warning'
          }
        ]);
      }

      console.log('=== FIM fetchDashboardData ===');
    } catch (error) {
      console.error('Erro geral ao buscar dados do dashboard:', error);
    }
  };

  // Se o usuário não tiver permissão, não renderizar o conteúdo
  if (!usuario) return null;
  
  const tipoUsuario = usuario.tipo_usuario || usuario.tipo;
  const isEstabelecimento = tipoUsuario === 'estabelecimento';
  const isCadastradoPorEstabelecimento = !!usuario.codigo_estabelecimento;
  
  if (!isEstabelecimento && !isCadastradoPorEstabelecimento) return null;

  return (
    <div className="p-6 space-y-6">
      {/* Cartões de Estatísticas */}
      <div className="grid grid-cols-1 md:grid-cols-2 lg:grid-cols-4 gap-6">
        <StatCard
          title="Produtos Cadastrados"
          value={dashboardData.produtos.total}
          icon={<Building2 size={24} className="text-white" />}
          color="bg-blue-500"
          trend={`${dashboardData.produtos.variacao >= 0 ? '+' : ''}${dashboardData.produtos.variacao}% este mês`}
          isLoading={dashboardData.produtos.isLoading}
        />
        <StatCard
          title="Clientes Cadastrados"
          value={dashboardData.clientes.total}
          icon={<Users size={24} className="text-white" />}
          color="bg-green-500"
          trend={`${dashboardData.clientes.variacao >= 0 ? '+' : ''}${dashboardData.clientes.variacao}% este mês`}
          isLoading={dashboardData.clientes.isLoading}
        />
        <StatCard
          title="Receita do Dia"
          value={`R$ ${dashboardData.receitaDia.valor.toLocaleString('pt-BR', { minimumFractionDigits: 2 })}`}
          icon={<DollarSign size={24} className="text-white" />}
          color="bg-yellow-500"
          trend={dashboardData.receitaDia.variacao}
          isLoading={dashboardData.receitaDia.isLoading}
        />
        <StatCard
          title="Receita Total"
          value={`R$ ${dashboardData.receitaTotal.valor.toLocaleString('pt-BR', { minimumFractionDigits: 2 })}`}
          icon={<TrendingUp size={24} className="text-white" />}
          color="bg-purple-500"
          trend={dashboardData.receitaTotal.variacao}
          isLoading={dashboardData.receitaTotal.isLoading}
        />
      </div>

      {/* Gráfico de Vendas e Notificações */}
      <div className="grid grid-cols-1 lg:grid-cols-3 gap-6">
        {/* Gráfico de Vendas por Categoria */}
        <div className="lg:col-span-2 bg-white dark:bg-gray-800 rounded-lg shadow-sm border border-gray-200 dark:border-gray-700 p-6">
          <h3 className="text-lg font-semibold text-gray-900 dark:text-white mb-4">
            Vendas por Categoria
          </h3>
          <div className="h-80">
            <ResponsiveContainer width="100%" height="100%">
              <BarChart data={vendasCategoria}>
                <CartesianGrid strokeDasharray="3 3" />
                <XAxis 
                  dataKey="name" 
                  tick={{ fontSize: 12 }}
                  className="text-gray-600 dark:text-gray-400"
                />
                <YAxis 
                  tick={{ fontSize: 12 }}
                  className="text-gray-600 dark:text-gray-400"
                />
                <Tooltip 
                  contentStyle={{
                    backgroundColor: '#374151',
                    border: 'none',
                    borderRadius: '8px',
                    color: 'white'
                  }}
                />
                <Bar dataKey="vendas" radius={[4, 4, 0, 0]} />
              </BarChart>
            </ResponsiveContainer>
          </div>
        </div>

        {/* Painel de Notificações Recentes */}
        <div className="bg-white dark:bg-gray-800 rounded-lg shadow-sm border border-gray-200 dark:border-gray-700 p-6">
          <div className="flex items-center justify-between mb-4">
            <h3 className="text-lg font-semibold text-gray-900 dark:text-white">
              Notificações Recentes
            </h3>
            <Bell size={20} className="text-gray-500 dark:text-gray-400" />
          </div>
          <div className="space-y-4">
            {notifications.length > 0 ? (
              notifications.map((notification) => (
                <div key={notification.id} className="border-l-4 border-blue-500 pl-4 py-2">
                  <p className="text-sm font-medium text-gray-900 dark:text-white">
                    {notification.message}
                  </p>
                  <p className="text-xs text-gray-500 dark:text-gray-400 mt-1">
                    {notification.time}
                  </p>
                </div>
              ))
            ) : (
              <p className="text-sm text-gray-500 dark:text-gray-400">
                Carregando notificações...
              </p>
            )}
          </div>
        </div>
      </div>

      {/* Seções Adicionais no Rodapé */}
      <div className="grid grid-cols-1 lg:grid-cols-2 gap-6">
        {/* Distribuição de Produtos */}
        <div className="bg-white dark:bg-gray-800 rounded-lg shadow-sm border border-gray-200 dark:border-gray-700 p-6">
          <div className="flex items-center justify-between mb-4">
            <h3 className="text-lg font-semibold text-gray-900 dark:text-white">
              Distribuição de Produtos
            </h3>
            <PieChart size={20} className="text-gray-500 dark:text-gray-400" />
          </div>
          <div className="space-y-3">
            {[
              { categoria: 'Hamburguers', quantidade: 15, cor: 'bg-red-500' },
              { categoria: 'Pizzas', quantidade: 12, cor: 'bg-orange-500' },
              { categoria: 'Bebidas', quantidade: 8, cor: 'bg-yellow-500' },
              { categoria: 'Espetinhos', quantidade: 10, cor: 'bg-green-500' },
              { categoria: 'Sobremesas', quantidade: 6, cor: 'bg-purple-500' }
            ].map((item, index) => (
              <div key={index} className="flex items-center justify-between">
                <div className="flex items-center space-x-3">
                  <div className={`w-3 h-3 rounded-full ${item.cor}`}></div>
                  <span className="text-sm font-medium text-gray-700 dark:text-gray-300">
                    {item.categoria}
                  </span>
                </div>
                <span className="text-sm font-bold text-gray-900 dark:text-white">
                  {item.quantidade}
                </span>
              </div>
            ))}
          </div>
        </div>

        {/* Calendário de Eventos */}
        <div className="bg-white dark:bg-gray-800 rounded-lg shadow-sm border border-gray-200 dark:border-gray-700 p-6">
          <div className="flex items-center justify-between mb-4">
            <h3 className="text-lg font-semibold text-gray-900 dark:text-white">
              Calendário de Eventos
            </h3>
            <Calendar size={20} className="text-gray-500 dark:text-gray-400" />
          </div>
          <div className="space-y-3">
            {[
              { date: '25/01', event: 'Reunião com fornecedores' },
              { date: '26/01', event: 'Análise de vendas mensal' },
              { date: '28/01', event: 'Treinamento equipe' },
              { date: '30/01', event: 'Backup do sistema' }
            ].map((event, index) => (
              <div key={index} className="flex items-start space-x-3 p-3 rounded-lg bg-gray-50 dark:bg-gray-700">
                <div className="bg-blue-500 text-white text-xs font-bold px-2 py-1 rounded">
                  {event.date}
                </div>
                <p className="text-sm text-gray-700 dark:text-gray-300 flex-1">
                  {event.event}
                </p>
              </div>
            ))}
          </div>
        </div>
      </div>
    </div>
  );
}