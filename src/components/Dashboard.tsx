'use client';

import React, { useState, useEffect } from 'react';
import { 
  Building2, 
  Users, 
  DollarSign, 
  TrendingUp, 
  Bell, 
  ShoppingBag
} from 'lucide-react';
import { BarChart, Bar, XAxis, YAxis, CartesianGrid, Tooltip, ResponsiveContainer } from 'recharts';
import { useAuth } from '@/contexts/AuthContext';
import { supabase } from '@/lib/supabase';

interface DashboardStats {
  totalClientes: number;
  totalPedidos: number;
  variacaoPedidos: number;
  receitaDia: number;
  receitaTotal: number;
  variacaoReceitaDia: string;
  variacaoReceitaTotal: string;
}

interface VendasCategoria {
  name: string;
  vendas: number;
  receita: number;
  fill: string;
}

interface Notification {
  id: string;
  message: string;
  time: string;
  type: string;
}

interface StatCardProps {
  title: string;
  value: string | number;
  icon: React.ReactNode;
  color: string;
  trend?: string;
}

function StatCard({ title, value, icon, color, trend }: StatCardProps) {
  return (
    <div className="bg-white dark:bg-gray-800 rounded-lg shadow-sm border border-gray-200 dark:border-gray-700 p-3 sm:p-4 lg:p-6 hover-scale card-shadow-hover">
      <div className="flex items-center justify-between">
        <div className="flex-1 min-w-0 pr-2">
          <p className="text-xs sm:text-sm font-medium text-gray-600 dark:text-gray-400 truncate">{title}</p>
          <p className="text-base sm:text-lg lg:text-2xl font-bold text-gray-900 dark:text-white mt-1 truncate">{value}</p>
          {trend && (
            <p className="text-xs sm:text-sm text-green-600 dark:text-green-400 mt-1 flex items-center">
              <TrendingUp size={10} className="mr-1 sm:w-3 sm:h-3 lg:w-3.5 lg:h-3.5 flex-shrink-0" />
              <span className="truncate">{trend}</span>
            </p>
          )}
        </div>
        <div className={`p-2 sm:p-2.5 lg:p-3 rounded-lg ${color} flex-shrink-0`}>
          {React.cloneElement(icon as React.ReactElement, {
            size: 16,
            className: "text-white sm:w-5 sm:h-5 lg:w-6 lg:h-6"
          })}
        </div>
      </div>
    </div>
  );
}

export default function Dashboard() {
  const { usuario } = useAuth();
  const [stats, setStats] = useState<DashboardStats>({
    totalClientes: 0,
    totalPedidos: 0,
    variacaoPedidos: 0,
    receitaDia: 0,
    receitaTotal: 0,
    variacaoReceitaDia: '0%',
    variacaoReceitaTotal: '0%'
  });
  const [vendasCategoria, setVendasCategoria] = useState<VendasCategoria[]>([]);
  const [notifications, setNotifications] = useState<Notification[]>([]);
  const [loading, setLoading] = useState(true);

  useEffect(() => {
    console.log('=== DEBUG DASHBOARD ===');
    console.log('Usuario:', usuario);
    console.log('Usuario codigo_estabelecimento:', usuario?.codigo_estabelecimento);
    console.log('Usuario isAuthenticated:', !!usuario);
    
    if (usuario?.codigo_estabelecimento) {
      console.log('Chamando fetchDashboardStats...');
      fetchDashboardStats();
    } else {
      console.log('Usuario não tem codigo_estabelecimento ou não está logado');
    }
  }, [usuario]);

  const fetchDashboardStats = async () => {
    console.log('=== INICIO fetchDashboardStats ===');
    try {
      setLoading(true);
      const estabelecimentoId = usuario?.codigo_estabelecimento || (usuario as any)?.codigo_do_estabelecimento;
      console.log('EstabelecimentoId:', estabelecimentoId);
      const token = typeof window !== 'undefined' ? localStorage.getItem('token') : null;

      // Buscar total de clientes via API protegida
      let totalClientes = 0;
      try {
        console.log('Buscando clientes...');
        const respClientes = await fetch(`/api/clientes/count${estabelecimentoId ? `?estabelecimento=${estabelecimentoId}` : ''}`, {
          method: 'GET',
          credentials: 'include',
          headers: {
            'Accept': 'application/json',
            ...(token ? { 'Authorization': `Bearer ${token}` } : {})
          }
        });
        console.log('Resposta clientes status:', respClientes.status);
        if (respClientes.ok) {
          const clientesJson = await respClientes.json();
          console.log('Dados clientes:', clientesJson);
          totalClientes = clientesJson.total || 0;
        } else {
          console.error('Erro ao buscar contagem de clientes - Status:', respClientes.status);
        }
      } catch (e) {
        console.error('Erro ao buscar dados de clientes:', e);
      }

      // Buscar total de pedidos via API protegida
      let totalPedidos = 0;
      let variacaoPedidos = 0;
      try {
        console.log('Buscando pedidos...');
        const respPedidos = await fetch(`/api/pedidos/count${estabelecimentoId ? `?estabelecimento=${estabelecimentoId}` : ''}`, {
          method: 'GET',
          credentials: 'include',
          headers: {
            'Accept': 'application/json',
            ...(token ? { 'Authorization': `Bearer ${token}` } : {})
          }
        });
        console.log('Resposta pedidos status:', respPedidos.status);
        if (respPedidos.ok) {
          const pedidosJson = await respPedidos.json();
          console.log('Dados pedidos:', pedidosJson);
          totalPedidos = pedidosJson.total || 0;
          variacaoPedidos = pedidosJson.variacao || 0;
        } else {
          console.error('Erro ao buscar contagem de pedidos - Status:', respPedidos.status);
        }
      } catch (e) {
        console.error('Erro ao buscar dados de pedidos:', e);
      }

      // Buscar pedidos completos via API para calcular receita
      let pedidosData: Array<{ total: number; data: string }> = [];
      try {
        const respPedidosCompletos = await fetch(`/api/pedidos/completos${estabelecimentoId ? `?estabelecimento=${estabelecimentoId}` : ''}`, {
          method: 'GET',
          credentials: 'include',
          headers: {
            'Accept': 'application/json',
            ...(token ? { 'Authorization': `Bearer ${token}` } : {})
          }
        });
        if (respPedidosCompletos.ok) {
          const pedidosJson = await respPedidosCompletos.json();
          pedidosData = (pedidosJson.data || []).map((p: any) => ({ total: Number(p.total) || 0, data: p.data }));
        } else {
          console.error('Erro ao buscar pedidos completos');
        }
      } catch (e) {
        console.error('Erro ao buscar pedidos completos:', e);
      }

      // Calcular receita do dia (comparando por ano/mês/dia)
      const hoje = new Date();
      const receitaDia = pedidosData.reduce((sum, p) => {
        const d = new Date(p.data);
        const isHoje = d.getFullYear() === hoje.getFullYear() && d.getMonth() === hoje.getMonth() && d.getDate() === hoje.getDate();
        return sum + (isHoje ? p.total : 0);
      }, 0);

      // Calcular receita total
      const receitaTotal = pedidosData.reduce((sum, p) => sum + p.total, 0);

      // Buscar variações de receita via API
      let variacaoReceitaDia = '+0%';
      let variacaoReceitaTotal = '+0%';
      try {
        const respVariacao = await fetch(`/api/receita/variacao${estabelecimentoId ? `?estabelecimento=${estabelecimentoId}` : ''}`, {
          method: 'GET',
          credentials: 'include',
          headers: {
            'Accept': 'application/json',
            ...(token ? { 'Authorization': `Bearer ${token}` } : {})
          }
        });
        if (respVariacao.ok) {
          const variacaoJson = await respVariacao.json();
          variacaoReceitaDia = variacaoJson.variacaoHoje || '+0%';
          variacaoReceitaTotal = variacaoJson.variacaoMes || '+0%';
        } else {
          console.error('Erro ao buscar variações de receita');
        }
      } catch (e) {
        console.error('Erro ao buscar variações de receita:', e);
      }

      // Buscar dados de vendas por categoria
      try {
        const respVendas = await fetch(`/api/vendas/categoria${estabelecimentoId ? `?estabelecimento=${estabelecimentoId}` : ''}`, {
          method: 'GET',
          credentials: 'include',
          headers: {
            'Accept': 'application/json',
            ...(token ? { 'Authorization': `Bearer ${token}` } : {})
          }
        });
        if (respVendas.ok) {
          const vendasJson = await respVendas.json();
          setVendasCategoria(vendasJson.data || []);
        } else {
          console.error('Erro ao buscar dados de vendas por categoria');
          setVendasCategoria([]);
        }
      } catch (e) {
        console.error('Erro ao buscar dados de vendas por categoria:', e);
        setVendasCategoria([]);
      }

      // Buscar notificações reais
      try {
        const respNotificacoes = await fetch(`/api/notificacoes${estabelecimentoId ? `?estabelecimento=${estabelecimentoId}` : ''}`, {
          method: 'GET',
          credentials: 'include',
          headers: {
            'Accept': 'application/json',
            ...(token ? { 'Authorization': `Bearer ${token}` } : {})
          }
        });
        if (respNotificacoes.ok) {
          const notificacoesJson = await respNotificacoes.json();
          setNotifications(notificacoesJson || []);
        } else {
          console.error('Erro ao buscar notificações');
          setNotifications([]);
        }
      } catch (e) {
        console.error('Erro ao buscar notificações:', e);
        setNotifications([]);
      }

      setStats({
        totalClientes,
        totalPedidos,
        variacaoPedidos,
        receitaDia,
        receitaTotal,
        variacaoReceitaDia,
        variacaoReceitaTotal
      });

    } catch (error) {
      console.error('Erro ao buscar estatísticas do dashboard:', error);
    } finally {
      setLoading(false);
    }
  };

  return (
    <div className="p-3 sm:p-4 lg:p-6 space-y-4 sm:space-y-5 lg:space-y-6 max-w-full overflow-hidden">
      {/* Cartões de Estatísticas */}
      <div className="grid grid-cols-1 sm:grid-cols-2 lg:grid-cols-4 gap-3 sm:gap-4 lg:gap-6">
        <StatCard
          title="Clientes Cadastrados"
          value={loading ? "..." : stats.totalClientes}
          icon={<Users size={20} className="text-white" />}
          color="bg-green-500"
          trend="+8% este mês"
        />
        <StatCard
          title="Pedidos Realizados"
          value={loading ? "..." : stats.totalPedidos}
          icon={<ShoppingBag size={20} className="text-white" />}
          color="bg-blue-500"
          trend={loading ? "..." : `${stats.variacaoPedidos >= 0 ? '+' : ''}${stats.variacaoPedidos}% este mês`}
        />
        <StatCard
          title="Receita do Dia"
          value={loading ? "..." : `R$ ${stats.receitaDia.toLocaleString('pt-BR', { minimumFractionDigits: 2 })}`}
          icon={<DollarSign size={20} className="text-white" />}
          color="bg-yellow-500"
          trend={`${stats.variacaoReceitaDia} hoje`}
        />
        <StatCard
          title="Receita Total"
          value={loading ? "..." : `R$ ${stats.receitaTotal.toLocaleString('pt-BR', { minimumFractionDigits: 2 })}`}
          icon={<TrendingUp size={20} className="text-white" />}
          color="bg-purple-500"
          trend={`${stats.variacaoReceitaTotal} este mês`}
        />
      </div>


      {/* Gráfico de Vendas e Notificações */}
      <div className="grid grid-cols-1 xl:grid-cols-3 gap-4 sm:gap-5 lg:gap-6">
        {/* Gráfico de Vendas por Categoria */}
        <div className="xl:col-span-2 bg-white dark:bg-gray-800 rounded-lg shadow-sm border border-gray-200 dark:border-gray-700 p-4 sm:p-5 lg:p-6">
          <h3 className="text-base sm:text-lg lg:text-xl font-semibold text-gray-900 dark:text-white mb-3 sm:mb-4 lg:mb-5">
            Vendas por Categoria
          </h3>
          <div className="h-56 sm:h-64 lg:h-80">
            <ResponsiveContainer width="100%" height="100%">
              <BarChart data={vendasCategoria}>
                <CartesianGrid strokeDasharray="3 3" />
                <XAxis 
                  dataKey="name" 
                  tick={{ fontSize: 8 }}
                  className="text-gray-600 dark:text-gray-400 text-xs sm:text-sm"
                />
                <YAxis 
                  tick={{ fontSize: 8 }}
                  className="text-gray-600 dark:text-gray-400 text-xs sm:text-sm"
                />
                <Tooltip 
                  contentStyle={{
                    backgroundColor: '#374151',
                    border: 'none',
                    borderRadius: '8px',
                    color: 'white',
                    fontSize: '10px'
                  }}
                />
                <Bar dataKey="vendas" radius={[4, 4, 0, 0]} />
              </BarChart>
            </ResponsiveContainer>
          </div>
        </div>

        {/* Painel de Notificações Recentes */}
        <div className="bg-white dark:bg-gray-800 rounded-lg shadow-sm border border-gray-200 dark:border-gray-700 p-4 sm:p-5 lg:p-6">
          <div className="flex items-center justify-between mb-3 sm:mb-4 lg:mb-5">
            <h3 className="text-base sm:text-lg lg:text-xl font-semibold text-gray-900 dark:text-white">
              Notificações Recentes
            </h3>
            <Bell size={18} className="text-gray-500 dark:text-gray-400 sm:w-5 sm:h-5 lg:w-6 lg:h-6" />
          </div>
          <div className="space-y-3 sm:space-y-4 lg:space-y-4">
            {loading ? (
              <div className="text-center text-gray-500 dark:text-gray-400 text-sm sm:text-base py-4">
                Carregando notificações...
              </div>
            ) : notifications.length > 0 ? (
              notifications.map((notification) => (
                <div key={notification.id} className={`border-l-4 pl-3 sm:pl-4 lg:pl-4 py-2 sm:py-3 rounded-r-md ${
                  notification.type === 'success' ? 'border-green-500 bg-green-50 dark:bg-green-900/20' :
                  notification.type === 'warning' ? 'border-yellow-500 bg-yellow-50 dark:bg-yellow-900/20' :
                  'border-blue-500 bg-blue-50 dark:bg-blue-900/20'
                }`}>
                  <p className="text-sm sm:text-base font-medium text-gray-900 dark:text-white leading-relaxed">
                    {notification.message}
                  </p>
                  <p className="text-xs sm:text-sm text-gray-500 dark:text-gray-400 mt-1 sm:mt-1.5">
                    {notification.time}
                  </p>
                </div>
              ))
            ) : (
              <div className="text-center text-gray-500 dark:text-gray-400 text-sm sm:text-base py-6">
                Nenhuma notificação recente
              </div>
            )}
          </div>
        </div>
      </div>


    </div>
  );
}