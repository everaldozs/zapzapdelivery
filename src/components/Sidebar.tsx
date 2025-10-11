'use client';

import React, { useState } from 'react';
import { useAuth } from '@/contexts/AuthContext';
import { 
  ChevronDown, 
  ChevronRight, 
  LayoutDashboard, 
  ShoppingCart, 
  FolderOpen, 
  Package, 
  Users, 
  Building2, 
  DollarSign, 
  Truck, 
  Factory, 
  Handshake, 
  UserCheck, 
  User, 
  Settings, 
  LogOut,
  Menu,
  X,
  Zap
} from 'lucide-react';

interface MenuItem {
  id: string;
  label: string;
  icon: React.ReactNode;
  subItems?: { id: string; label: string }[];
}



interface SidebarProps {
  isCollapsed: boolean;
  isMobileMenuOpen: boolean;
  setIsMobileMenuOpen: (open: boolean) => void;
  activeItem: string;
  setActiveItem: (item: string) => void;
}

export default function Sidebar({ 
  isCollapsed, 
  isMobileMenuOpen, 
  setIsMobileMenuOpen, 
  activeItem, 
  setActiveItem 
}: SidebarProps) {
  const { usuario, logout } = useAuth();
  const [activeMenu, setActiveMenu] = useState<string>(activeItem || 'dashboard');
  const [expandedMenus, setExpandedMenus] = useState<string[]>([]);

  const menuItems: MenuItem[] = [
    {
      id: 'dashboard',
      label: 'Dashboard',
      icon: <LayoutDashboard size={20} />
    },
    {
      id: 'pedidos',
      label: 'Pedidos',
      icon: <ShoppingCart size={20} />,
      subItems: [
        { id: 'cadastrar-pedido', label: 'Cadastrar Pedidos' },
        { id: 'listar-pedidos', label: 'Listar Pedidos' }
      ]
    },
    {
      id: 'categorias',
      label: 'Categorias',
      icon: <FolderOpen size={20} />,
      subItems: [
        { id: 'cadastrar-categoria', label: 'Cadastrar Categoria' },
        { id: 'listar-categorias', label: 'Listar Categorias' }
      ]
    },
    {
      id: 'produtos',
      label: 'Produtos',
      icon: <Package size={20} />,
      subItems: [
        { id: 'cadastrar-produto', label: 'Cadastrar Produto' },
        { id: 'listar-produtos', label: 'Listar Produtos' }
      ]
    },
    {
      id: 'clientes',
      label: 'Clientes',
      icon: <Users size={20} />,
      subItems: [
        { id: 'cadastrar-cliente', label: 'Cadastrar Cliente' },
        { id: 'listar-clientes', label: 'Listar Clientes' }
      ]
    },
    {
      id: 'estabelecimentos',
      label: 'Estabelecimentos',
      icon: <Building2 size={20} />,
      subItems: [
        { id: 'cadastrar-estabelecimento', label: 'Cadastrar Estabelecimento' },
        { id: 'listar-estabelecimentos', label: 'Listar Estabelecimentos' }
      ]
    },
    {
      id: 'financeiro',
      label: 'Financeiro',
      icon: <DollarSign size={20} />,
      subItems: [
        { id: 'contas-pagar', label: 'Contas à Pagar' },
        { id: 'contas-receber', label: 'Contas à Receber' },
        { id: 'listar-contas', label: 'Listar Contas' }
      ]
    },
    {
      id: 'entregadores',
      label: 'Entregadores',
      icon: <Truck size={20} />,
      subItems: [
        { id: 'cadastrar-entregadores', label: 'Cadastrar Entregadores' },
        { id: 'listar-entregadores', label: 'Listar Entregadores' }
      ]
    },
    {
      id: 'fornecedores',
      label: 'Fornecedores',
      icon: <Factory size={20} />,
      subItems: [
        { id: 'cadastrar-fornecedores', label: 'Cadastrar Fornecedores' },
        { id: 'listar-fornecedores', label: 'Listar Fornecedores' }
      ]
    },
    {
      id: 'parceiros',
      label: 'Parceiros',
      icon: <Handshake size={20} />,
      subItems: [
        { id: 'cadastrar-parceiros', label: 'Cadastrar Parceiros' },
        { id: 'listar-parceiros', label: 'Listar Parceiros' }
      ]
    },
    {
      id: 'afiliados',
      label: 'Afiliados',
      icon: <UserCheck size={20} />,
      subItems: [
        { id: 'cadastrar-afiliados', label: 'Cadastrar Afiliados' },
        { id: 'listar-afiliados', label: 'Listar Afiliados' }
      ]
    },
    {
      id: 'usuarios',
      label: 'Usuários',
      icon: <User size={20} />,
      subItems: [
        { id: 'cadastrar-usuarios', label: 'Cadastrar Usuários' },
        { id: 'listar-usuarios', label: 'Listar Usuários' },
        { id: 'tipos-usuarios', label: 'Cadastrar Tipo de Usuário' },
        { id: 'listar-tipos-usuarios', label: 'Listar Tipos de Usuários' }
      ]
    },
    {
      id: 'configuracoes',
      label: 'Configurações',
      icon: <Settings size={20} />,
      subItems: [
        { id: 'apis', label: 'API\'s' },
        { id: 'formas-pagamento', label: 'Formas de Pagamento' },
        { id: 'taxas-entrega', label: 'Taxas de Entrega' },
        { id: 'horario-funcionamento', label: 'Horário de Funcionamento' },
        { id: 'integracoes', label: 'Integrações' },
        { id: 'backup-sistema', label: 'Backup do Sistema' },
        // Análise do Banco só para administradores
        ...(usuario?.tipo_usuario === 'admin' || usuario?.tipo_usuario === 'administrador' 
          ? [{ id: 'analise-banco', label: 'Análise do Banco' }] 
          : [])
      ]
    }
  ];

  // Função para filtrar menus baseado no tipo de usuário
  const getFilteredMenuItems = () => {
    // Se o usuário é do tipo 'atendente', mostrar apenas dashboard e pedidos (somente listar)
    if (usuario?.tipo_usuario === 'atendente') {
      return menuItems.filter(item => 
        ['dashboard', 'pedidos'].includes(item.id)
      ).map(item => {
        // Para atendentes, no menu pedidos mostrar apenas 'Listar Pedidos'
        if (item.id === 'pedidos') {
          return {
            ...item,
            subItems: item.subItems?.filter(subItem => 
              subItem.id === 'listar-pedidos'
            )
          };
        }
        return item;
      });
    }
    
    // Se o usuário é do tipo 'cliente', mostrar apenas pedidos (somente visualização)
    if (usuario?.tipo_usuario === 'cliente') {
      return menuItems.filter(item => 
        item.id === 'pedidos'
      ).map(item => {
        // Para clientes, remover a opção de cadastrar pedidos, deixar apenas listar
        if (item.id === 'pedidos') {
          return {
            ...item,
            subItems: item.subItems?.filter(subItem => 
              subItem.id === 'listar-pedidos'
            )
          };
        }
        return item;
      });
    }
    
    // Se o usuário é do tipo 'estabelecimento', ocultar menus específicos
    if (usuario?.tipo_usuario === 'estabelecimento') {
      return menuItems.filter(item => 
        !['estabelecimentos', 'parceiros', 'afiliados'].includes(item.id)
      ).map(item => {
        // Para estabelecimentos, remover submenus de tipos de usuários do menu usuários
        if (item.id === 'usuarios') {
          return {
            ...item,
            subItems: item.subItems?.filter(subItem => 
              !['tipos-usuarios', 'listar-tipos-usuarios'].includes(subItem.id)
            )
          };
        }
        return item;
      });
    }
    
    // Para outros tipos de usuário (administrador), mostrar todos os menus
    return menuItems;
  };

  const filteredMenuItems = getFilteredMenuItems();

  const toggleMenu = (menuId: string) => {
    if (expandedMenus.includes(menuId)) {
      setExpandedMenus(expandedMenus.filter(id => id !== menuId));
    } else {
      // Recolher outros menus ao abrir um novo
      setExpandedMenus([menuId]);
    }
  };

  const handleMenuClick = (menuId: string) => {
    const menuItem = menuItems.find(item => item.id === menuId);
    
    // Se o menu tem subItems, apenas expande/recolhe sem mudar a rota
    if (menuItem?.subItems) {
      toggleMenu(menuId);
    } else {
      // Se não tem subItems, é um menu simples (como dashboard)
      setActiveMenu(menuId);
      setActiveItem(menuId);
      // Recolher todos os menus expandidos
      setExpandedMenus([]);
    }
  };

  const handleSubMenuClick = (subMenuId: string) => {
    setActiveMenu(subMenuId);
    setActiveItem(subMenuId);
  };

  const handleLogout = () => {
    logout();
  };

  return (
    <>
      {/* Mobile Overlay */}
      {isMobileMenuOpen && (
        <div 
          className="fixed inset-0 bg-black bg-opacity-50 z-40 lg:hidden"
          onClick={() => setIsMobileMenuOpen(false)}
        />
      )}
      
      {/* Sidebar */}
      <div className={`bg-gray-800 text-white h-screen transition-all duration-300 ${
        isCollapsed ? 'w-12 sm:w-16' : 'w-56 sm:w-64'
      } flex flex-col custom-scrollbar overflow-y-auto fixed left-0 top-0 z-50 ${
        isMobileMenuOpen ? 'translate-x-0' : '-translate-x-full lg:translate-x-0'
      }`}>
        {/* Header */}
        <div className="p-2 sm:p-3 lg:p-4 border-b border-gray-700 flex items-center justify-between">
          {!isCollapsed && (
            <div className="flex items-center space-x-1 sm:space-x-2">
              <div className="bg-green-600 p-1 sm:p-1.5 lg:p-2 rounded-lg flex-shrink-0">
                <Zap size={16} className="text-white sm:w-5 sm:h-5 lg:w-6 lg:h-6" />
              </div>
              <h1 className="text-sm sm:text-lg lg:text-xl font-bold truncate">Zap Zap Delivery</h1>
            </div>
          )}
          
          {/* Mobile Close Button */}
          <button
            onClick={() => setIsMobileMenuOpen(false)}
            className="lg:hidden p-1 rounded-lg hover:bg-gray-700 flex-shrink-0"
          >
            <X size={18} className="text-white sm:w-5 sm:h-5" />
          </button>
        </div>

        {/* Menu Items */}
        <div className="flex-1 overflow-y-auto py-2 sm:py-3 lg:py-4">
          <nav className="space-y-0.5 sm:space-y-1 px-1 sm:px-2">
            {filteredMenuItems.map((item) => (
              <div key={item.id}>
                <button
                  onClick={() => handleMenuClick(item.id)}
                  className={`w-full flex items-center justify-between px-1.5 sm:px-2 lg:px-3 py-1.5 sm:py-2 rounded-lg text-left transition-colors ${
                    activeMenu === item.id
                      ? 'bg-green-600 text-white'
                      : 'hover:bg-gray-700 text-gray-300'
                  }`}
                >
                  <div className="flex items-center space-x-1.5 sm:space-x-2 lg:space-x-3 min-w-0">
                    <div className="flex-shrink-0">
                      {React.cloneElement(item.icon as React.ReactElement, {
                        size: isCollapsed ? 16 : 18,
                        className: "sm:w-5 sm:h-5"
                      })}
                    </div>
                    {!isCollapsed && <span className="font-medium text-xs sm:text-sm lg:text-base truncate">{item.label}</span>}
                  </div>
                  {!isCollapsed && item.subItems && (
                    <div className="ml-auto flex-shrink-0">
                      {expandedMenus.includes(item.id) ? (
                        <ChevronDown size={12} className="sm:w-4 sm:h-4" />
                      ) : (
                        <ChevronRight size={12} className="sm:w-4 sm:h-4" />
                      )}
                    </div>
                  )}
                </button>

                {/* Sub Menu Items */}
                {!isCollapsed && item.subItems && expandedMenus.includes(item.id) && (
                  <div className="ml-3 sm:ml-4 lg:ml-6 mt-0.5 sm:mt-1 space-y-0.5 sm:space-y-1">
                    {item.subItems.map((subItem) => (
                      <button
                        key={subItem.id}
                        onClick={() => handleSubMenuClick(subItem.id)}
                        className={`w-full text-left px-1.5 sm:px-2 lg:px-3 py-1 sm:py-1.5 lg:py-2 rounded-lg text-xs sm:text-sm transition-colors ${
                          activeMenu === subItem.id
                            ? 'bg-green-600 text-white'
                            : 'hover:bg-gray-700 text-gray-400'
                        }`}
                      >
                        <span className="truncate block">{subItem.label}</span>
                      </button>
                    ))}
                  </div>
                )}
              </div>
            ))}
          </nav>
        </div>

        {/* Logout Button */}
        <div className="p-2 sm:p-3 lg:p-4 border-t border-gray-700">
          <button
            onClick={handleLogout}
            className="w-full flex items-center space-x-1.5 sm:space-x-2 lg:space-x-3 px-1.5 sm:px-2 lg:px-3 py-1.5 sm:py-2 rounded-lg text-red-400 hover:bg-gray-700 transition-colors"
          >
            <LogOut size={16} className="flex-shrink-0 sm:w-5 sm:h-5" />
            {!isCollapsed && <span className="font-medium text-xs sm:text-sm lg:text-base truncate">Sair</span>}
          </button>
        </div>
      </div>
    </>
  );
}