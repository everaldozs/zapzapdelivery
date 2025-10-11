'use client';

import { useState, useEffect } from 'react';
import { useAuth } from '@/contexts/AuthContext';
import { useToast } from '@/contexts/ToastContext';
import dynamic from 'next/dynamic';
import { useRouter } from 'next/navigation';
import Login from '@/components/Login';
import Sidebar from '@/components/Sidebar';
import Header from '@/components/Header';
import Dashboard from '@/components/Dashboard';
import DatabaseAnalysis from '@/components/DatabaseAnalysis';
import GerenciadorTiposUsuarios from '@/components/TiposUsuarios/GerenciadorTiposUsuarios';
import CadastroTipoUsuario from '@/components/TiposUsuarios/CadastroTipoUsuario';
import ListagemTipoUsuario from '@/components/TiposUsuarios/ListagemTipoUsuario';
import CadastroUsuario from '@/components/Usuarios/CadastroUsuario';
import GerenciadorUsuarios from '@/components/Usuarios/GerenciadorUsuarios';
import CadastroEstabelecimento from '@/components/Estabelecimentos/CadastroEstabelecimento';
import ListagemEstabelecimentos from '@/components/Estabelecimentos/ListagemEstabelecimentos';
import EdicaoEstabelecimento from '@/components/Estabelecimentos/EdicaoEstabelecimento';
import ListarPedidos from '@/components/Pedidos/ListarPedidos';
import CadastrarPedido from '@/components/Pedidos/CadastrarPedido';
import GerenciadorCategorias from '@/components/Categorias/GerenciadorCategorias';
import FormularioProduto from '@/components/Produtos/FormularioProduto';
import ListarProdutos from '@/components/Produtos/ListarProdutos';
import FormularioCliente from '@/components/Clientes/FormularioCliente';
import ListarClientes from '@/components/Clientes/ListarClientes';
import CadastroEntregador from '@/components/Entregadores/CadastroEntregador';
import ListaEntregadores from '@/components/Entregadores/ListaEntregadores';
import CadastroFornecedores from '@/components/Fornecedores/CadastroFornecedores';
import ListaFornecedores from '@/components/Fornecedores/ListaFornecedores';
import APIs from '@/components/Configuracoes/APIs';
import FormasPagamento from '@/components/Configuracoes/FormasPagamento';
import TaxasEntrega from '@/components/Configuracoes/TaxasEntrega';
import HorarioFuncionamento from '@/components/Configuracoes/HorarioFuncionamento';
import Integracoes from '@/components/Configuracoes/Integracoes';
import BackupSistema from '@/components/Configuracoes/BackupSistema';

export default function Home() {
  const { usuario, loading, error, login, logout, isAuthenticated } = useAuth();
  const router = useRouter();
  const { showSuccess, showError } = useToast();
  const [isDarkMode, setIsDarkMode] = useState(false);
  const [isSidebarCollapsed, setIsSidebarCollapsed] = useState(false);
  const [isMobileMenuOpen, setIsMobileMenuOpen] = useState(false);
  const [activeItem, setActiveItem] = useState('dashboard');
  const [estabelecimentoParaEdicao, setEstabelecimentoParaEdicao] = useState<any>(null);
  const [produtoParaEdicao, setProdutoParaEdicao] = useState<any>(null);
  const [clienteParaEdicao, setClienteParaEdicao] = useState<any>(null);
  const [entregadorParaEdicao, setEntregadorParaEdicao] = useState<any>(null);
  const [refreshTrigger, setRefreshTrigger] = useState(0);

  // Alterna tema e persiste preferência, aplicando classe 'dark' no <html>
  const toggleDarkMode = () => {
    setIsDarkMode((prev) => {
      const next = !prev;
      try {
        if (typeof document !== 'undefined') {
          const root = document.documentElement;
          if (next) {
            root.classList.add('dark');
            localStorage.setItem('theme', 'dark');
          } else {
            root.classList.remove('dark');
            localStorage.setItem('theme', 'light');
          }
        }
      } catch (e) {
        // Silenciar erros de ambiente não-browser
      }
      return next;
    });
  };

  // Inicializa tema com base no localStorage ou preferência do sistema
  useEffect(() => {
    try {
      const stored = typeof window !== 'undefined' ? localStorage.getItem('theme') : null;
      const prefersDark = typeof window !== 'undefined' && window.matchMedia && window.matchMedia('(prefers-color-scheme: dark)').matches;
      const nextIsDark = stored ? stored === 'dark' : !!prefersDark;
      setIsDarkMode(nextIsDark);
      if (typeof document !== 'undefined') {
        const root = document.documentElement;
        if (nextIsDark) root.classList.add('dark'); else root.classList.remove('dark');
      }
    } catch (e) {
      // Silenciar erros de ambiente não-browser
    }
  }, []);

  const toggleSidebar = () => {
    setIsSidebarCollapsed(!isSidebarCollapsed);
  };

  const toggleMobileMenu = () => {
    setIsMobileMenuOpen(!isMobileMenuOpen);
  };

  const handleLogin = async (email: string, senha: string, lembrarDeMim?: boolean) => {
    try {
      const response = await fetch('/api/auth/login', {
        method: 'POST',
        headers: {
          'Content-Type': 'application/json',
        },
        body: JSON.stringify({ email, senha, lembrarDeMim }),
      });
      
      const data = await response.json();

      if (response.ok && data.success) {
        // Atualizar o contexto
        await login(email, senha, lembrarDeMim);
        
        // Usar os dados diretamente da resposta da API
        const tipo = data.usuario?.tipo_usuario;
        console.log('Tipo de usuário após login:', tipo);
        
        // Redirecionar baseado no tipo de usuário
        if (tipo === 'cliente') {
          router.push('/areacliente');
          return;
        } else if (tipo === 'entregador') {
          router.push('/areaentregador');
          return;
        }
        
        // Caso contrário, permanecer na dashboard
        setActiveItem('dashboard');
      } else {
        // Deixar o AuthContext lidar com o erro
        await login(email, senha, lembrarDeMim);
      }
    } catch (error) {
      console.error('Erro no handleLogin:', error);
      // Deixar o AuthContext lidar com o erro
      await login(email, senha, lembrarDeMim);
    }
  };

  const handleSubmitProduto = async (dados: any) => {
    try {
      console.log('Produto para edição:', produtoParaEdicao);
      console.log('Dados recebidos:', dados);
      
      const url = produtoParaEdicao 
        ? `/api/produtos/${produtoParaEdicao.codigo}` 
        : '/api/produtos';
      
      console.log('URL da requisição:', url);
      
      const method = produtoParaEdicao ? 'PUT' : 'POST';
      
      const response = await fetch(url, {
        method,
        headers: {
          'Content-Type': 'application/json',
        },
        credentials: 'include', // Incluir cookies de autenticação
        body: JSON.stringify(dados),
      });

      if (response.ok) {
        showSuccess(produtoParaEdicao ? 'Produto atualizado com sucesso!' : 'Produto cadastrado com sucesso!');
        setProdutoParaEdicao(null);
        setActiveItem('listar-produtos');
      } else {
        const errorData = await response.json();
        showError(`Erro: ${errorData.message || errorData.error || 'Erro desconhecido'}`);
      }
    } catch (error) {
      console.error('Erro ao salvar produto:', error);
      showError('Erro ao salvar produto. Tente novamente.');
    }
  };

  useEffect(() => {
    if (!loading && usuario && (usuario.tipo_usuario === 'cliente' || usuario.tipo === 'cliente')) {
      router.push('/areacliente');
    }
  }, [usuario, loading, router]);

  const renderContent = () => {
    switch (activeItem) {
      case 'dashboard':
        return <Dashboard />;
      case 'analise-banco':
        return <DatabaseAnalysis />;
      case 'tipos-usuarios':
        return <CadastroTipoUsuario />;
      case 'listar-tipos-usuarios':
        return <GerenciadorTiposUsuarios />;
      case 'cadastrar-usuarios':
        return <CadastroUsuario onSucesso={() => setActiveItem('listar-usuarios')} />;
      case 'listar-usuarios':
        return <GerenciadorUsuarios />;
      case 'cadastrar-pedido':
        return <CadastrarPedido onVoltar={() => setActiveItem('listar-pedidos')} />;
      case 'listar-pedidos':
        return <ListarPedidos onNovo={() => setActiveItem('cadastrar-pedido')} />;
      case 'cadastrar-categoria':
        return <GerenciadorCategorias modoInicial="formulario" />;
      case 'listar-categorias':
        return <GerenciadorCategorias modoInicial="listagem" />;
      case 'cadastrar-produto':
        return <FormularioProduto 
          onSubmit={handleSubmitProduto} 
          onCancel={() => setActiveItem('listar-produtos')}
          produto={produtoParaEdicao}
        />;
      case 'listar-produtos':
        return <ListarProdutos onNovo={() => {
          setProdutoParaEdicao(null);
          setActiveItem('cadastrar-produto');
        }} onEditar={(produto) => {
          setProdutoParaEdicao(produto);
          setActiveItem('cadastrar-produto');
        }} />;
      // Rotas financeiras
      case 'contas-pagar':
        const ContasPagarCadastro = dynamic(() => import('@/app/financeiro/contas-pagar/cadastro/page'), { ssr: false });
        return <ContasPagarCadastro onSucesso={() => setActiveItem('listar-contas')} onVoltar={() => setActiveItem('listar-contas')} />;
      case 'contas-receber':
        const ContasReceberCadastro = dynamic(() => import('@/app/financeiro/contas-receber/cadastro/page'), { ssr: false });
        return <ContasReceberCadastro onSucesso={() => setActiveItem('listar-contas')} onVoltar={() => setActiveItem('listar-contas')} />;
      case 'listar-contas':
        const ListarContas = dynamic(() => import('@/app/financeiro/listar-contas/page'), { ssr: false });
        return <ListarContas onNavigate={setActiveItem} />;
      case 'cadastrar-estabelecimento':
        return <CadastroEstabelecimento onSucesso={() => setActiveItem('listar-estabelecimentos')} />;
      case 'listar-estabelecimentos':
        // Se há um estabelecimento para edição, mostrar o componente de edição
        if (estabelecimentoParaEdicao) {
          return (
            <EdicaoEstabelecimento 
              estabelecimento={estabelecimentoParaEdicao}
              onVoltar={() => {
                setEstabelecimentoParaEdicao(null);
                setActiveItem('listar-estabelecimentos');
              }}
              onSucesso={() => {
                // Callback opcional para quando a edição for bem-sucedida
                console.log('Estabelecimento editado com sucesso!');
              }}
            />
          );
        }
        
        // Caso contrário, mostrar a listagem
        return (
          <ListagemEstabelecimentos 
            onNovoEstabelecimento={() => setActiveItem('cadastrar-estabelecimento')}
            onEditarEstabelecimento={(estabelecimento) => {
              setEstabelecimentoParaEdicao(estabelecimento);
            }}
            onVisualizarEstabelecimento={(estabelecimento) => {
              // TODO: Implementar visualização de estabelecimento
              console.log('Visualizar estabelecimento:', estabelecimento);
              alert('Funcionalidade de visualização será implementada em breve!');
            }}
          />
        );
      case 'cadastrar-cliente':
        return (
          <FormularioCliente
            onSucesso={() => { setActiveItem('listar-clientes'); setRefreshTrigger(prev => prev + 1); setClienteParaEdicao(null); }}
            onCancelar={() => { setActiveItem('listar-clientes'); setClienteParaEdicao(null); }}
            cliente={clienteParaEdicao}
          />
        );
      case 'listar-clientes':
        return (
          <ListarClientes
            onNovo={() => { setClienteParaEdicao(null); setActiveItem('cadastrar-cliente'); }}
            onEditar={(cliente: any) => { setClienteParaEdicao(cliente); setActiveItem('cadastrar-cliente'); }}
            refreshTrigger={refreshTrigger}
          />
        );
      case 'cadastrar-entregadores':
        return (
          <CadastroEntregador
            onSucesso={() => { setActiveItem('listar-entregadores'); setRefreshTrigger(prev => prev + 1); setEntregadorParaEdicao(null); }}
            onCancel={() => { setActiveItem('listar-entregadores'); setEntregadorParaEdicao(null); }}
            entregador={entregadorParaEdicao}
          />
        );
      case 'listar-entregadores':
        return (
          <ListaEntregadores
            onNew={() => { setEntregadorParaEdicao(null); setActiveItem('cadastrar-entregadores'); }}
            onEdit={(entregador: any) => { setEntregadorParaEdicao(entregador); setActiveItem('cadastrar-entregadores'); }}
            onDelete={(codigo: string, nome: string) => {
              showSuccess('Entregador excluído', `${nome} foi removido com sucesso`);
              setRefreshTrigger(prev => prev + 1);
            }}
            isAdmin={usuario?.tipo_usuario === 'admin' || usuario?.tipo_usuario === 'estabelecimento'}
          />
        );
      case 'cadastrar-fornecedores':
        return <CadastroFornecedores />;
      case 'listar-fornecedores':
        return <ListaFornecedores />;
      // Rotas de configurações
      case 'apis':
        return <APIs />;
      case 'formas-pagamento':
        return <FormasPagamento />;
      case 'taxas-entrega':
        return <TaxasEntrega />;
      case 'horario-funcionamento':
        return <HorarioFuncionamento />;
      case 'integracoes':
        return <Integracoes />;
      case 'backup-sistema':
        return <BackupSistema />;
      default:
        return <Dashboard />;
    }
  };

  // Mostrar loading enquanto verifica autenticação
  if (loading) {
    return (
      <div className="min-h-screen bg-gray-50 flex items-center justify-center">
        <div className="text-center">
          <div className="animate-spin rounded-full h-12 w-12 border-b-2 border-green-600 mx-auto mb-4"></div>
          <p className="text-gray-600">Carregando...</p>
        </div>
      </div>
    );
  }

  // Se não está autenticado, mostrar tela de login
  if (!isAuthenticated) {
    return <Login onLogin={handleLogin} loading={loading} error={error} />;
  }

  // Se está autenticado e é cliente, não renderizar nada enquanto o redirecionamento ocorre
  if (usuario?.tipo_usuario === 'cliente' || usuario?.tipo === 'cliente') {
    return null;
  }

  // Se está autenticado e é entregador, não renderizar nada enquanto o redirecionamento ocorre
  if (usuario?.tipo_usuario === 'entregador' || usuario?.tipo === 'entregador') {
    return null;
  }

  // Se está autenticado (não-cliente), mostrar painel administrativo
  return (
    <div className="min-h-screen bg-gray-50 dark:bg-gray-900">
      <Sidebar 
        isCollapsed={isSidebarCollapsed} 
        isMobileMenuOpen={isMobileMenuOpen}
        setIsMobileMenuOpen={setIsMobileMenuOpen}
        activeItem={activeItem}
        setActiveItem={setActiveItem}
      />
      
      <div className={`flex flex-col transition-all duration-300 ${
        isSidebarCollapsed ? 'lg:ml-16' : 'lg:ml-64'
      }`}>
        <Header 
          isDarkMode={isDarkMode}
          toggleDarkMode={toggleDarkMode}
          toggleSidebar={toggleSidebar}
          onToggleMobileMenu={toggleMobileMenu}
          usuario={usuario}
          onLogout={logout}
          onNavigate={setActiveItem}
        />
        
        <main className="flex-1 p-3 sm:p-6">
          {renderContent()}
        </main>
      </div>
    </div>
  );
}
