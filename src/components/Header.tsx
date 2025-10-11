'use client';

import React, { useState, useEffect } from 'react';
import { 
  Sun, 
  Moon, 
  Bell, 
  User, 
  Settings, 
  HelpCircle, 
  LogOut,
  Menu
} from 'lucide-react';
import { useRouter } from 'next/navigation';
import { supabase, isSupabaseConfigured } from '@/lib/supabase';

interface Usuario {
  id: number;
  email: string;
  nome: string;
  sobrenome?: string;
  ativo: boolean;
  created_at: string;
  updated_at: string;
  tipo?: string;
  codigo_estabelecimento?: number;
  estabelecimento?: {
    codigo: number;
    nome: string;
    tipo_estabelecimento: string;
  } | null;
}

interface Notificacao {
  id: string;
  message: string;
  time: Date;
  type?: 'success' | 'warning' | 'info' | 'error';
  seen?: boolean;
}

interface HeaderProps {
  isDarkMode: boolean;
  toggleDarkMode: () => void;
  toggleSidebar: () => void;
  onToggleMobileMenu: () => void;
  usuario?: Usuario | null;
  onLogout?: () => void;
  onNavigate?: (item: string) => void;
}

export default function Header({ 
  isDarkMode, 
  toggleDarkMode, 
  toggleSidebar, 
  onToggleMobileMenu,
  usuario,
  onLogout,
  onNavigate
}: HeaderProps) {
  const router = useRouter();
  const [currentTime, setCurrentTime] = useState(new Date());
  const [showNotifications, setShowNotifications] = useState(false);
  const [notifications, setNotifications] = useState<Notificacao[]>([]);
  const [unreadCount, setUnreadCount] = useState(0);
  const [showUserMenu, setShowUserMenu] = useState(false);

  useEffect(() => {
    const timer = setInterval(() => {
      setCurrentTime(new Date());
    }, 1000);

    return () => clearInterval(timer);
  }, []);

  // Atualiza contador de não lidas
  useEffect(() => {
    setUnreadCount(notifications.filter(n => !n.seen).length);
  }, [notifications]);

  // Marca como lidas ao abrir o dropdown
  useEffect(() => {
    if (showNotifications) {
      setNotifications(prev => prev.map(n => ({ ...n, seen: true })));
    }
  }, [showNotifications]);

  const addNotification = (message: string, type?: Notificacao['type']) => {
    setNotifications(prev => [
      { id: `${Date.now()}-${Math.random().toString(36).slice(2)}`, message, time: new Date(), type, seen: false },
      ...prev,
    ].slice(0, 10));
  };

  const formatDate = (date: Date) => {
    return date.toLocaleDateString('pt-BR', {
      weekday: 'long',
      year: 'numeric',
      month: 'long',
      day: 'numeric'
    });
  };

  const formatTime = (date: Date) => {
    return date.toLocaleTimeString('pt-BR', {
      hour: '2-digit',
      minute: '2-digit',
      second: '2-digit'
    });
  };

  const formatRelative = (date: Date) => {
    const diffMs = Date.now() - date.getTime();
    const diffMin = Math.floor(diffMs / 60000);
    if (diffMin < 1) return 'Agora';
    if (diffMin < 60) return `Há ${diffMin} minuto${diffMin > 1 ? 's' : ''}`;
    const diffHours = Math.floor(diffMin / 60);
    if (diffHours < 24) return `Há ${diffHours} hora${diffHours > 1 ? 's' : ''}`;
    const diffDays = Math.floor(diffHours / 24);
    return `Há ${diffDays} dia${diffDays > 1 ? 's' : ''}`;
  };

  const handleLogout = () => {
    if (onLogout) {
      onLogout();
    }
    setShowUserMenu(false);
  };

  // Assinar eventos em tempo real da tabela de pedidos
  useEffect(() => {
    if (!isSupabaseConfigured) {
      console.warn('Supabase realtime não está configurado. Ignorando assinatura de eventos no Header.');
      return;
    }
    const estabelecimentoId = usuario?.codigo_estabelecimento || usuario?.estabelecimento?.codigo;
    const channel = supabase
      .channel('header-notifications-pedidos')
      .on('postgres_changes', { event: 'INSERT', schema: 'public', table: 'pedidos' }, (payload: any) => {
        const record = payload?.new || payload?.record || payload;
        if (estabelecimentoId && record?.codigo_do_estabelecimento !== estabelecimentoId) return;
        const numero = record?.numero_do_pedido ? ` #${record.numero_do_pedido}` : '';
        addNotification(`Novo pedido recebido${numero}`, 'success');
      })
      .on('postgres_changes', { event: 'UPDATE', schema: 'public', table: 'pedidos' }, (payload: any) => {
        const record = payload?.new || payload?.record || payload;
        if (estabelecimentoId && record?.codigo_do_estabelecimento !== estabelecimentoId) return;
        const status = (record?.status || '').toString();
        if (status === 'cancelado_cliente') {
          addNotification('Cliente cancelou pedido', 'warning');
        } else if (status === 'pedido_entregue') {
          addNotification('Entregador chegou ao destino', 'success');
        } else if (status === 'pedido_pronto') {
          addNotification('Pedido pronto para entrega', 'info');
        }
      });

    channel.subscribe();
    return () => { channel.unsubscribe(); };
  }, [usuario]);

  return (
    <header className="bg-white dark:bg-gray-800 shadow-sm border-b border-gray-200 dark:border-gray-700 px-2 sm:px-4 lg:px-6 py-2 sm:py-3 lg:py-4">
      <div className="flex items-center justify-between max-w-full">
        {/* Left Section */}
        <div className="flex items-center space-x-1 sm:space-x-2 lg:space-x-4 min-w-0 flex-1">
          {/* Desktop Menu Button */}
          <button
            onClick={toggleSidebar}
            className="hidden lg:flex p-1.5 xl:p-2 rounded-lg hover:bg-gray-100 dark:hover:bg-gray-700 transition-colors flex-shrink-0"
          >
            <Menu size={18} className="text-gray-600 dark:text-gray-300 xl:w-5 xl:h-5" />
          </button>
          
          {/* Mobile Menu Button */}
          <button
            onClick={onToggleMobileMenu}
            className="lg:hidden p-1.5 rounded-lg hover:bg-gray-100 dark:hover:bg-gray-700 transition-colors flex-shrink-0"
          >
            <Menu size={18} className="text-gray-600 dark:text-gray-300" />
          </button>
          
          <div className="min-w-0 flex-1 max-w-xs sm:max-w-sm lg:max-w-md">
            <h1 className="text-sm sm:text-lg lg:text-xl font-semibold text-gray-900 dark:text-white truncate">
              <span className="hidden xs:inline">Olá, </span>{usuario?.nome || 'Usuário'}<span className="hidden xs:inline">! 👋</span>
            </h1>
            {usuario?.estabelecimento && (
              <p className="text-xs sm:text-sm text-gray-600 dark:text-gray-400 truncate hidden sm:block">
                {usuario.estabelecimento.nome}
              </p>
            )}
          </div>
        </div>

        {/* Right Section */}
        <div className="flex items-center space-x-1 sm:space-x-2 lg:space-x-4 flex-shrink-0">
          {/* Date and Time - Hidden on mobile and small tablets */}
          <div className="text-right hidden lg:block">
            <p className="text-xs xl:text-sm text-gray-600 dark:text-gray-400 whitespace-nowrap">
              <span className="hidden xl:inline">{formatDate(currentTime)} • </span>{formatTime(currentTime)}
            </p>
          </div>
          
          {/* Dark Mode Toggle */}
          <button
            onClick={toggleDarkMode}
            className="p-1.5 xl:p-2 rounded-lg hover:bg-gray-100 dark:hover:bg-gray-700 transition-colors flex-shrink-0"
          >
            {isDarkMode ? (
              <Sun size={16} className="text-yellow-500 sm:w-5 sm:h-5" />
            ) : (
              <Moon size={16} className="text-gray-600 sm:w-5 sm:h-5" />
            )}
          </button>

          {/* Notifications */}
          <div className="relative">
            <button
              onClick={() => setShowNotifications(!showNotifications)}
              className="p-1.5 xl:p-2 rounded-lg hover:bg-gray-100 dark:hover:bg-gray-700 transition-colors relative flex-shrink-0"
            >
              <Bell size={16} className="text-gray-600 dark:text-gray-300 sm:w-5 sm:h-5" />
              {unreadCount > 0 && (
                <span className="absolute -top-0.5 -right-0.5 bg-red-500 text-white text-xs rounded-full h-3 w-3 sm:h-4 sm:w-4 flex items-center justify-center text-xs">
                  {unreadCount}
                </span>
              )}
            </button>

            {showNotifications && (
              <div className="absolute right-0 mt-2 w-64 sm:w-72 lg:w-80 bg-white dark:bg-gray-800 rounded-lg shadow-lg border border-gray-200 dark:border-gray-700 z-50">
                <div className="p-3 lg:p-4 border-b border-gray-200 dark:border-gray-700">
                  <h3 className="font-semibold text-gray-900 dark:text-white text-sm lg:text-base">Notificações</h3>
                </div>
                <div className="max-h-64 overflow-y-auto">
                  {notifications.length > 0 ? (
                    notifications.map((n) => (
                      <div
                        key={n.id}
                        className="p-3 lg:p-4 hover:bg-gray-50 dark:hover:bg-gray-700 border-b border-gray-100 dark:border-gray-600 cursor-pointer"
                        onClick={() => { onNavigate ? onNavigate('listar-pedidos') : router.push('/pedidos/listar'); setShowNotifications(false); }}
                      >
                        <p className="text-xs lg:text-sm font-medium text-gray-900 dark:text-white">{n.message}</p>
                        <p className="text-xs text-gray-500 dark:text-gray-400">{formatRelative(n.time)}</p>
                      </div>
                    ))
                  ) : (
                    <div className="p-3 lg:p-4">
                      <p className="text-xs lg:text-sm text-gray-600 dark:text-gray-400">Sem notificações</p>
                    </div>
                  )}
                </div>
                <div className="p-2 lg:p-3 border-t border-gray-200 dark:border-gray-700 flex justify-end">
                  <button
                    className="text-xs lg:text-sm text-blue-600 hover:underline"
                    onClick={() => { onNavigate ? onNavigate('listar-pedidos') : router.push('/pedidos/listar'); setShowNotifications(false); }}
                  >
                    Ver listagem de pedidos
                  </button>
                </div>
              </div>
            )}
          </div>

          {/* User Menu */}
          <div className="relative">
            <button
              onClick={() => setShowUserMenu(!showUserMenu)}
              className="flex items-center space-x-1 sm:space-x-2 p-1.5 xl:p-2 rounded-lg hover:bg-gray-100 dark:hover:bg-gray-700 transition-colors flex-shrink-0"
            >
              <div className="w-6 h-6 sm:w-7 sm:h-7 lg:w-8 lg:h-8 bg-blue-500 rounded-full flex items-center justify-center flex-shrink-0">
                <User size={12} className="text-white sm:w-4 sm:h-4" />
              </div>
              <span className="text-xs sm:text-sm font-medium text-gray-700 dark:text-gray-300 hidden md:block truncate max-w-16 lg:max-w-20 xl:max-w-none">
                {usuario?.nome || 'Usuário'}
              </span>
            </button>

            {showUserMenu && (
              <div className="absolute right-0 mt-2 w-40 sm:w-44 lg:w-48 bg-white dark:bg-gray-800 rounded-lg shadow-lg border border-gray-200 dark:border-gray-700 z-50">
                <div className="p-2">
                  <div className="px-2 lg:px-3 py-2 border-b border-gray-100 dark:border-gray-600">
                    <p className="text-xs lg:text-sm font-medium text-gray-900 dark:text-white truncate">
                      {usuario?.nome}
                    </p>
                    <p className="text-xs text-gray-500 dark:text-gray-400 truncate">
                      {usuario?.email}
                    </p>
                  </div>
                  
                  <button className="w-full flex items-center px-2 lg:px-3 py-2 text-xs lg:text-sm text-gray-700 dark:text-gray-300 hover:bg-gray-100 dark:hover:bg-gray-700 rounded-md">
                    <User size={12} className="mr-2 lg:w-4 lg:h-4" />
                    Minha Conta
                  </button>
                  
                  <button className="w-full flex items-center px-2 lg:px-3 py-2 text-xs lg:text-sm text-gray-700 dark:text-gray-300 hover:bg-gray-100 dark:hover:bg-gray-700 rounded-md">
                    <Settings size={12} className="mr-2 lg:w-4 lg:h-4" />
                    Configurações
                  </button>
                  
                  <button className="w-full flex items-center px-2 lg:px-3 py-2 text-xs lg:text-sm text-gray-700 dark:text-gray-300 hover:bg-gray-100 dark:hover:bg-gray-700 rounded-md">
                    <HelpCircle size={12} className="mr-2 lg:w-4 lg:h-4" />
                    Ajuda
                  </button>
                  
                  <hr className="my-1 border-gray-200 dark:border-gray-600" />
                  
                  <button 
                    onClick={handleLogout}
                    className="w-full flex items-center px-2 lg:px-3 py-2 text-xs lg:text-sm text-red-600 dark:text-red-400 hover:bg-red-50 dark:hover:bg-red-900/20 rounded-md"
                  >
                    <LogOut size={12} className="mr-2 lg:w-4 lg:h-4" />
                    Sair
                  </button>
                </div>
              </div>
            )}
          </div>
        </div>
      </div>
    </header>
  );
}