'use client';

import React, { useState, useEffect } from 'react';
import { useAuth } from '@/contexts/AuthContext';
import { 
  User, 
  Mail, 
  Car, 
  FileText, 
  Building2, 
  CreditCard,
  AlertCircle,
  Save,
  X,
  Truck,
  UserCheck,
  Phone,
  ChevronRight,
  ChevronLeft,
  Eye,
  EyeOff,
  Lock
} from 'lucide-react';

interface Estabelecimento {
  codigo: number;
  nome: string;
  endereco: string;
  status: string;
}

interface TipoUsuario {
  codigo: number;
  tipo: string;
  descricao: string;
}

interface FormularioEntregadorProps {
  onSubmit: (dados: any) => void;
  onCancel?: () => void;
  loading?: boolean;
  isLoading?: boolean;
  entregador?: any;
}

export default function FormularioEntregador({ 
  onSubmit, 
  onCancel,
  loading = false,
  isLoading = false,
  entregador = null
}: FormularioEntregadorProps) {
  const { usuario: usuarioLogado } = useAuth();
  
  // Estado para controle das etapas
  const [etapaAtual, setEtapaAtual] = useState(1);
  const totalEtapas = 2;

  // Dados do entregador (Etapa 1)
  const [formDataEntregador, setFormDataEntregador] = useState({
    nome: '',
    sobrenome: '',
    email: '',
    whatsapp: '',
    categoria_habilitacao: '',
    tipo_veiculo: '',
    observacao: '',
    codigo_estabelecimento: usuarioLogado?.codigo_estabelecimento || '',
    status: 'ativo'
  });

  // Dados do usuário (Etapa 2)
  const [formDataUsuario, setFormDataUsuario] = useState({
    nome: '',
    sobrenome: '',
    email: '',
    whatsapp: '',
    senha: '',
    confirmarSenha: '',
    codigo_tipo_usuario: '',
    codigo_estabelecimento: usuarioLogado?.codigo_estabelecimento || '',
    status: 'ativo'
  });

  const [estabelecimentos, setEstabelecimentos] = useState<Estabelecimento[]>([]);
  const [tiposUsuarios, setTiposUsuarios] = useState<TipoUsuario[]>([]);
  const [errors, setErrors] = useState<{[key: string]: string}>({});
  const [mostrarSenha, setMostrarSenha] = useState(false);
  const [mostrarConfirmarSenha, setMostrarConfirmarSenha] = useState(false);

  const categoriasHabilitacao = [
    { value: 'A', label: 'A - Motocicleta' },
    { value: 'B', label: 'B - Automóvel' },
    { value: 'AB', label: 'AB - Motocicleta e Automóvel' },
    { value: 'C', label: 'C - Caminhão' },
    { value: 'D', label: 'D - Ônibus' },
    { value: 'E', label: 'E - Carreta' }
  ];

  const tiposVeiculo = [
    'Motocicleta',
    'Bicicleta',
    'Automóvel',
    'Van',
    'Caminhão',
    'A pé'
  ];

  useEffect(() => {
    // Atualizar o código do estabelecimento quando o usuário for carregado
    if (usuarioLogado?.codigo_estabelecimento) {
      if (!formDataEntregador.codigo_estabelecimento) {
        setFormDataEntregador(prev => ({
          ...prev,
          codigo_estabelecimento: usuarioLogado.codigo_estabelecimento
        }));
      }
      if (!formDataUsuario.codigo_estabelecimento) {
        setFormDataUsuario(prev => ({
          ...prev,
          codigo_estabelecimento: usuarioLogado.codigo_estabelecimento
        }));
      }
    }
  }, [usuarioLogado]);

  useEffect(() => {
    carregarEstabelecimentos();
    carregarTiposUsuarios();
    
    if (entregador) {
      // Para edição, usar o estabelecimento do usuário logado se disponível
      const codigoEstabelecimento = usuarioLogado?.codigo_estabelecimento || entregador.codigo_estabelecimento || '';
      
      setFormDataEntregador({
        nome: entregador.nome || '',
        sobrenome: entregador.sobrenome || '',
        email: entregador.email || '',
        whatsapp: entregador.whatsapp || '',
        categoria_habilitacao: entregador.categoria_habilitacao || '',
        tipo_veiculo: entregador.tipo_veiculo || '',
        observacao: entregador.observacao || '',
        codigo_estabelecimento: codigoEstabelecimento,
        status: entregador.status || 'ativo'
      });

      // Preencher dados do usuário se existir
      if (entregador.usuario) {
        setFormDataUsuario({
          nome: entregador.usuario.nome || entregador.nome || '',
          sobrenome: entregador.usuario.sobrenome || entregador.sobrenome || '',
          email: entregador.usuario.email || entregador.email || '',
          whatsapp: entregador.usuario.whatsapp || entregador.whatsapp || '',
          senha: '',
          confirmarSenha: '',
          codigo_tipo_usuario: entregador.usuario.codigo_tipo_usuario || '',
          codigo_estabelecimento: codigoEstabelecimento,
          status: entregador.usuario.status || 'ativo'
        });
      }
    }
  }, [entregador, usuarioLogado]);

  // Sincronizar dados entre etapas
  useEffect(() => {
    setFormDataUsuario(prev => ({
      ...prev,
      nome: formDataEntregador.nome,
      sobrenome: formDataEntregador.sobrenome,
      email: formDataEntregador.email,
      whatsapp: formDataEntregador.whatsapp
    }));
  }, [formDataEntregador.nome, formDataEntregador.sobrenome, formDataEntregador.email, formDataEntregador.whatsapp]);

  const carregarEstabelecimentos = async () => {
    try {
      const response = await fetch('/api/estabelecimentos');
      if (response.ok) {
        const data = await response.json();
        let estabelecimentosDisponiveis = data.estabelecimentos || [];
        
        // Filtrar estabelecimentos baseado no usuário logado
        if (usuarioLogado?.tipo_usuario === 'estabelecimento' || usuarioLogado?.estabelecimento) {
          // Se for usuário de estabelecimento, mostrar apenas o seu estabelecimento
          const codigoEstabelecimento = usuarioLogado?.codigo_estabelecimento || usuarioLogado?.estabelecimento?.codigo;
          estabelecimentosDisponiveis = estabelecimentosDisponiveis.filter((est: Estabelecimento) => 
            est.codigo.toString() === codigoEstabelecimento?.toString()
          );
          
          // Se só há um estabelecimento, selecionar automaticamente
          if (estabelecimentosDisponiveis.length === 1) {
            setFormDataEntregador(prev => ({
              ...prev,
              codigo_estabelecimento: estabelecimentosDisponiveis[0].codigo.toString()
            }));
            setFormDataUsuario(prev => ({
              ...prev,
              codigo_estabelecimento: estabelecimentosDisponiveis[0].codigo.toString()
            }));
          }
        }
        
        setEstabelecimentos(estabelecimentosDisponiveis);
      }
    } catch (error) {
      console.error('Erro ao carregar estabelecimentos:', error);
    }
  };

  const carregarTiposUsuarios = async () => {
    try {
      const response = await fetch('/api/tipos-usuarios', { credentials: 'include' });
      if (response.ok) {
        const data = await response.json();
        let tipos = data.tipos || [];
        
        // Para estabelecimentos, permitir tipos adequados para entregadores
        if (usuarioLogado?.tipo_usuario === 'estabelecimento') {
          tipos = tipos.filter((t: TipoUsuario) => 
            ['entregador', 'motoboy', 'usuario', 'atendente'].includes(t.tipo.toLowerCase())
          );
        }
        
        setTiposUsuarios(tipos);
        
        // Priorizar tipos na seguinte ordem: entregador > usuario > atendente > motoboy
        const tipoEntregador = tipos.find((t: TipoUsuario) => 
          t.tipo.toLowerCase() === 'entregador'
        );
        
        const tipoUsuario = tipos.find((t: TipoUsuario) => 
          t.tipo.toLowerCase() === 'usuario'
        );
        
        const tipoAtendente = tipos.find((t: TipoUsuario) => 
          t.tipo.toLowerCase() === 'atendente'
        );
        
        const tipoMotoboy = tipos.find((t: TipoUsuario) => 
          t.tipo.toLowerCase() === 'motoboy'
        );
        
        const tipoPadrao = tipoEntregador || tipoUsuario || tipoAtendente || tipoMotoboy;
        
        if (tipoPadrao) {
          setFormDataUsuario(prev => ({
            ...prev,
            codigo_tipo_usuario: tipoPadrao.codigo.toString()
          }));
        }
      }
    } catch (error) {
      console.error('Erro ao carregar tipos de usuários:', error);
    }
  };

  const handleChange = (e: React.ChangeEvent<HTMLInputElement | HTMLSelectElement | HTMLTextAreaElement>) => {
    const { name, value } = e.target;
    
    // Determinar qual estado atualizar baseado na etapa atual
    if (etapaAtual === 1) {
      setFormDataEntregador(prev => {
        const newData = { ...prev, [name]: value };
        
        // Formatação automática do WhatsApp
        if (name === 'whatsapp') {
          newData.whatsapp = formatarWhatsApp(value);
        }
        
        return newData;
      });
    } else {
      setFormDataUsuario(prev => {
        const newData = { ...prev, [name]: value };
        
        // Formatação automática do WhatsApp
        if (name === 'whatsapp') {
          newData.whatsapp = formatarWhatsApp(value);
        }
        
        return newData;
      });
    }
    
    // Limpar erro do campo quando o usuário começar a digitar
    if (errors[name]) {
      setErrors(prev => ({
        ...prev,
        [name]: ''
      }));
    }
  };

  const formatarWhatsApp = (valor: string) => {
    // Remove todos os caracteres não numéricos
    const numeros = valor.replace(/\D/g, '');
    
    // Aplica a formatação (XX) XXXXX-XXXX ou (XX) XXXX-XXXX
    if (numeros.length <= 11) {
      if (numeros.length <= 2) {
        return numeros;
      } else if (numeros.length <= 6) {
        return `(${numeros.slice(0, 2)}) ${numeros.slice(2)}`;
      } else if (numeros.length <= 10) {
        return `(${numeros.slice(0, 2)}) ${numeros.slice(2, 6)}-${numeros.slice(6)}`;
      } else {
        return `(${numeros.slice(0, 2)}) ${numeros.slice(2, 7)}-${numeros.slice(7, 11)}`;
      }
    }
    
    return valor;
  };

  const proximaEtapa = () => {
    // Priorizar tipos na seguinte ordem: entregador > usuario > atendente > motoboy
    const tipoEntregador = tiposUsuarios.find(tipo => 
      tipo.tipo.toLowerCase() === 'entregador'
    );
    
    const tipoUsuario = tiposUsuarios.find(tipo => 
      tipo.tipo.toLowerCase() === 'usuario'
    );
    
    const tipoAtendente = tiposUsuarios.find(tipo => 
      tipo.tipo.toLowerCase() === 'atendente'
    );
    
    const tipoMotoboy = tiposUsuarios.find(tipo => 
      tipo.tipo.toLowerCase() === 'motoboy'
    );
    
    const tipoPadrao = tipoEntregador || tipoUsuario || tipoAtendente || tipoMotoboy;
    
    // Sincronizar dados do entregador para o usuário de forma síncrona ANTES da validação
    const dadosUsuarioAtualizados = {
      ...formDataUsuario,
      nome: formDataEntregador.nome,
      sobrenome: formDataEntregador.sobrenome,
      email: formDataEntregador.email,
      whatsapp: formDataEntregador.whatsapp,
      codigo_estabelecimento: formDataEntregador.codigo_estabelecimento,
      // Sempre definir o tipo de usuário usando a prioridade estabelecida
      codigo_tipo_usuario: tipoPadrao?.codigo.toString() || ''
    };

    if (validarEtapaAtual(dadosUsuarioAtualizados)) {
      setFormDataUsuario(dadosUsuarioAtualizados);
      setEtapaAtual(2);
    }
  };

  const etapaAnterior = () => {
    setEtapaAtual(1);
  };

  const validarEtapaAtual = (dadosParaValidar?: typeof formDataUsuario) => {
    if (etapaAtual === 1) {
      // Validação da Etapa 1 - Dados do Entregador
      const camposObrigatorios = ['nome', 'sobrenome', 'email', 'whatsapp', 'categoria_habilitacao', 'tipo_veiculo'];
      
      for (const campo of camposObrigatorios) {
        const valor = formDataEntregador[campo as keyof typeof formDataEntregador];
        if (!valor || (typeof valor === 'string' && !valor.trim())) {
          alert(`O campo ${campo.replace('_', ' ')} é obrigatório.`);
          return false;
        }
      }

      // Validar formato do email
      const emailRegex = /^[^\s@]+@[^\s@]+\.[^\s@]+$/;
      if (!emailRegex.test(formDataEntregador.email)) {
        alert('Por favor, insira um email válido.');
        return false;
      }

      // Validar se o estabelecimento está definido
      if (!formDataEntregador.codigo_estabelecimento) {
        alert('Estabelecimento é obrigatório. Verifique se você está logado corretamente.');
        return false;
      }

      return true;
    } else {
      // Validação da Etapa 2 - Dados do Usuário
      const dadosAtuais = dadosParaValidar || formDataUsuario;

      if (!dadosAtuais.nome || !dadosAtuais.nome.trim()) {
        alert('Nome é obrigatório. Por favor, volte para a etapa anterior e preencha o nome.');
        return false;
      }

      if (!dadosAtuais.sobrenome || !dadosAtuais.sobrenome.trim()) {
        alert('Sobrenome é obrigatório. Por favor, volte para a etapa anterior e preencha o sobrenome.');
        return false;
      }

      if (!dadosAtuais.email || !dadosAtuais.email.trim()) {
        alert('Email é obrigatório. Por favor, volte para a etapa anterior e preencha o email.');
        return false;
      }

      // Validar apenas os campos que o usuário precisa preencher
      if (!dadosAtuais.senha || !dadosAtuais.senha.trim()) {
        alert('O campo senha é obrigatório.');
        return false;
      }

      if (!dadosAtuais.confirmarSenha || !dadosAtuais.confirmarSenha.trim()) {
        alert('O campo confirmar senha é obrigatório.');
        return false;
      }

      // Validar se as senhas coincidem
      if (dadosAtuais.senha !== dadosAtuais.confirmarSenha) {
        alert('As senhas não coincidem.');
        return false;
      }

      // Validar tamanho mínimo da senha
      if (dadosAtuais.senha.length < 6) {
        alert('A senha deve ter pelo menos 6 caracteres.');
        return false;
      }

      // Verificar se o tipo de usuário foi definido
      if (!dadosAtuais.codigo_tipo_usuario || dadosAtuais.codigo_tipo_usuario.trim() === '') {
        // Priorizar tipos na seguinte ordem: entregador > usuario > atendente > motoboy
        const tipoEntregador = tiposUsuarios.find(tipo => 
          tipo.tipo.toLowerCase() === 'entregador'
        );
        
        const tipoUsuario = tiposUsuarios.find(tipo => 
          tipo.tipo.toLowerCase() === 'usuario'
        );
        
        const tipoAtendente = tiposUsuarios.find(tipo => 
          tipo.tipo.toLowerCase() === 'atendente'
        );
        
        const tipoMotoboy = tiposUsuarios.find(tipo => 
          tipo.tipo.toLowerCase() === 'motoboy'
        );
        
        const tipoPadrao = tipoEntregador || tipoUsuario || tipoAtendente || tipoMotoboy;
        
        if (tipoPadrao) {
          setFormDataUsuario(prev => ({
            ...prev,
            codigo_tipo_usuario: tipoPadrao.codigo.toString()
          }));
          return false; // Retornar false para que a validação seja executada novamente
        } else {
          alert('Erro: Nenhum tipo de usuário adequado foi encontrado. Verifique a configuração.');
          return false;
        }
      }

      return true;
    }
  };



  const handleSubmit = async (e: React.FormEvent) => {
    e.preventDefault();
    
    // Se estiver na etapa 1, ir para a próxima etapa
    if (etapaAtual === 1) {
      proximaEtapa();
      return;
    }

    // Se estiver na etapa 2, submeter o formulário completo
    try {
      // Preparar dados atualizados para validação
      const tipoEntregador = tiposUsuarios.find(tipo => 
        tipo.tipo.toLowerCase() === 'entregador'
      );
      
      const tipoUsuario = tiposUsuarios.find(tipo => 
        tipo.tipo.toLowerCase() === 'usuario'
      );
      
      const tipoAtendente = tiposUsuarios.find(tipo => 
        tipo.tipo.toLowerCase() === 'atendente'
      );
      
      const tipoMotoboy = tiposUsuarios.find(tipo => 
        tipo.tipo.toLowerCase() === 'motoboy'
      );
      
      const tipoPadrao = tipoEntregador || tipoUsuario || tipoAtendente || tipoMotoboy;
      
      const dadosUsuarioAtualizados = {
        ...formDataUsuario,
        nome: formDataEntregador.nome,
        sobrenome: formDataEntregador.sobrenome,
        email: formDataEntregador.email,
        whatsapp: formDataEntregador.whatsapp,
        codigo_estabelecimento: formDataEntregador.codigo_estabelecimento,
        codigo_tipo_usuario: tipoPadrao?.codigo.toString() || ''
      };
      
      // Validar etapa atual antes de prosseguir
      if (!validarEtapaAtual(dadosUsuarioAtualizados)) {
        return;
      }

      // Preparar dados do entregador
      const dadosEntregador = {
        ...formDataEntregador,
        nome: formDataEntregador.nome.trim(),
        sobrenome: formDataEntregador.sobrenome?.trim() || null,
        email: formDataEntregador.email?.trim() || null,
        whatsapp: formDataEntregador.whatsapp?.trim() || null,
        categoria_habilitacao: formDataEntregador.categoria_habilitacao?.trim().toUpperCase() || null,
        tipo_veiculo: formDataEntregador.tipo_veiculo?.trim() || null,
        observacao: formDataEntregador.observacao?.trim() || null,
      };

      // Preparar dados do usuário
      const dadosUsuario = {
        ...formDataUsuario,
        nome: formDataUsuario.nome.trim(),
        sobrenome: formDataUsuario.sobrenome?.trim() || null,
        email: formDataUsuario.email?.trim() || null,
        whatsapp: formDataUsuario.whatsapp?.trim() || null,
      };

      // Combinar dados para envio
      const dadosCompletos = {
        entregador: dadosEntregador,
        usuario: dadosUsuario
      };

      await onSubmit(dadosCompletos);
    } catch (error) {
      console.error('Erro ao submeter formulário:', error);
    }
  };

  return (
    <div className="bg-white rounded-lg shadow-md p-6">
      <h2 className="text-2xl font-bold text-gray-800 mb-6 flex items-center">
        <Truck className="mr-2" />
        {entregador ? 'Editar Entregador' : 'Cadastrar Novo Entregador'}
      </h2>

      {/* Navegação por Etapas */}
      <div className="mb-8">
        <div className="flex items-center justify-between">
          <div className="flex items-center space-x-4">
            {/* Etapa 1 */}
            <div className="flex items-center">
              <div className={`w-8 h-8 rounded-full flex items-center justify-center text-sm font-medium ${
                etapaAtual === 1 ? 'bg-green-500 text-white' : etapaAtual > 1 ? 'bg-green-500 text-white' : 'bg-gray-300 text-gray-600'
              }`}>
                1
              </div>
              <span className={`ml-2 text-sm font-medium ${
                etapaAtual === 1 ? 'text-green-600' : etapaAtual > 1 ? 'text-green-600' : 'text-gray-500'
              }`}>
                Dados do Entregador
              </span>
            </div>

            {/* Seta */}
            <ChevronRight className="w-5 h-5 text-gray-400" />

            {/* Etapa 2 */}
            <div className="flex items-center">
              <div className={`w-8 h-8 rounded-full flex items-center justify-center text-sm font-medium ${
                etapaAtual === 2 ? 'bg-green-500 text-white' : 'bg-gray-300 text-gray-600'
              }`}>
                2
              </div>
              <span className={`ml-2 text-sm font-medium ${
                etapaAtual === 2 ? 'text-green-600' : 'text-gray-500'
              }`}>
                Dados de Usuário
              </span>
            </div>
          </div>
        </div>
      </div>

      <form onSubmit={handleSubmit} className="space-y-6">
        {/* Etapa 1 - Dados do Entregador */}
        {etapaAtual === 1 && (
          <div className="space-y-4">
            <h3 className="text-lg font-semibold text-gray-800 mb-4">Etapa 1: Dados do Entregador</h3>
            
            <div className="grid grid-cols-1 md:grid-cols-2 gap-4">
              {/* Nome */}
              <div>
                <label htmlFor="nome" className="block text-sm font-medium text-gray-700 mb-1">
                  Nome *
                </label>
                <div className="relative">
                  <User className="absolute left-3 top-1/2 transform -translate-y-1/2 text-gray-400 h-4 w-4" />
                  <input
                    type="text"
                    id="nome"
                    name="nome"
                    value={formDataEntregador.nome}
                    onChange={handleChange}
                    className="w-full pl-10 pr-3 py-2 border border-gray-300 rounded-md focus:outline-none focus:ring-2 focus:ring-green-500"
                    placeholder="Digite o nome"
                  />
                </div>
              </div>

              {/* Sobrenome */}
              <div>
                <label htmlFor="sobrenome" className="block text-sm font-medium text-gray-700 mb-1">
                  Sobrenome *
                </label>
                <div className="relative">
                  <User className="absolute left-3 top-1/2 transform -translate-y-1/2 text-gray-400 h-4 w-4" />
                  <input
                    type="text"
                    id="sobrenome"
                    name="sobrenome"
                    value={formDataEntregador.sobrenome}
                    onChange={handleChange}
                    className="w-full pl-10 pr-3 py-2 border border-gray-300 rounded-md focus:outline-none focus:ring-2 focus:ring-green-500"
                    placeholder="Digite o sobrenome"
                  />
                </div>
              </div>
            </div>

            <div className="grid grid-cols-1 md:grid-cols-3 gap-4">
              {/* Email */}
              <div>
                <label htmlFor="email" className="block text-sm font-medium text-gray-700 mb-1">
                  Email *
                </label>
                <div className="relative">
                  <Mail className="absolute left-3 top-1/2 transform -translate-y-1/2 text-gray-400 h-4 w-4" />
                  <input
                    type="email"
                    id="email"
                    name="email"
                    value={formDataEntregador.email}
                    onChange={handleChange}
                    className="w-full pl-10 pr-3 py-2 border border-gray-300 rounded-md focus:outline-none focus:ring-2 focus:ring-green-500"
                    placeholder="Digite o email"
                  />
                </div>
              </div>

              {/* WhatsApp */}
              <div>
                <label htmlFor="whatsapp" className="block text-sm font-medium text-gray-700 mb-1">
                  WhatsApp *
                </label>
                <div className="relative">
                  <Phone className="absolute left-3 top-1/2 transform -translate-y-1/2 text-gray-400 h-4 w-4" />
                  <input
                    type="tel"
                    id="whatsapp"
                    name="whatsapp"
                    value={formDataEntregador.whatsapp}
                    onChange={handleChange}
                    className="w-full pl-10 pr-3 py-2 border border-gray-300 rounded-md focus:outline-none focus:ring-2 focus:ring-green-500"
                    placeholder="(11) 99999-9999"
                    maxLength={15}
                  />
                </div>
              </div>

              {/* Categoria de Habilitação */}
              <div>
                <label htmlFor="categoria_habilitacao" className="block text-sm font-medium text-gray-700 mb-1">
                  Categoria de Habilitação *
                </label>
                <div className="relative">
                  <UserCheck className="absolute left-3 top-1/2 transform -translate-y-1/2 text-gray-400 h-4 w-4" />
                  <select
                    id="categoria_habilitacao"
                    name="categoria_habilitacao"
                    value={formDataEntregador.categoria_habilitacao}
                    onChange={handleChange}
                    className="w-full pl-10 pr-3 py-2 border border-gray-300 rounded-md focus:outline-none focus:ring-2 focus:ring-green-500"
                  >
                    <option value="">Selecione a categoria</option>
                    {categoriasHabilitacao.map(categoria => (
                      <option key={categoria.value} value={categoria.value}>{categoria.label}</option>
                    ))}
                  </select>
                </div>
              </div>
            </div>

            <div className="grid grid-cols-1 md:grid-cols-2 gap-4">
              {/* Tipo de Veículo */}
              <div>
                <label htmlFor="tipo_veiculo" className="block text-sm font-medium text-gray-700 mb-1">
                  Tipo de Veículo *
                </label>
                <div className="relative">
                  <Truck className="absolute left-3 top-1/2 transform -translate-y-1/2 text-gray-400 h-4 w-4" />
                  <select
                    id="tipo_veiculo"
                    name="tipo_veiculo"
                    value={formDataEntregador.tipo_veiculo}
                    onChange={handleChange}
                    className="w-full pl-10 pr-3 py-2 border border-gray-300 rounded-md focus:outline-none focus:ring-2 focus:ring-green-500"
                  >
                    <option value="">Selecione o tipo</option>
                    {tiposVeiculo.map(tipo => (
                      <option key={tipo} value={tipo}>{tipo}</option>
                    ))}
                  </select>
                </div>
              </div>

              {/* Estabelecimento */}
              <div>
                <label htmlFor="codigo_estabelecimento" className="block text-sm font-medium text-gray-700 mb-1">
                  Estabelecimento *
                </label>
                <div className="relative">
                  <Building2 className="absolute left-3 top-1/2 transform -translate-y-1/2 text-gray-400 h-4 w-4" />
                  <input
                    id="codigo_estabelecimento"
                    name="codigo_estabelecimento"
                    type="text"
                    value={usuarioLogado?.estabelecimento?.nome || estabelecimentos.find(est => est.codigo.toString() === formDataEntregador.codigo_estabelecimento)?.nome || 'Estabelecimento não encontrado'}
                    readOnly
                    className="w-full pl-10 pr-3 py-2 border border-gray-300 rounded-md bg-gray-50 text-gray-600 cursor-not-allowed"
                    placeholder="Estabelecimento será definido automaticamente"
                  />
                  {/* Campo hidden para manter o valor do código */}
                  <input
                    type="hidden"
                    name="codigo_estabelecimento_hidden"
                    value={formDataEntregador.codigo_estabelecimento}
                  />
                </div>
                <p className="text-xs text-gray-500 mt-1">
                  O estabelecimento é definido automaticamente baseado no seu usuário logado
                </p>
              </div>
            </div>

            {/* Observações */}
            <div>
              <label htmlFor="observacao" className="block text-sm font-medium text-gray-700 mb-1">
                Observações
              </label>
              <div className="relative">
                <FileText className="absolute left-3 top-3 text-gray-400 h-4 w-4" />
                <textarea
                  id="observacao"
                  name="observacao"
                  value={formDataEntregador.observacao}
                  onChange={handleChange}
                  rows={3}
                  className="w-full pl-10 pr-3 py-2 border border-gray-300 rounded-md focus:outline-none focus:ring-2 focus:ring-green-500"
                  placeholder="Digite observações sobre o entregador"
                />
              </div>
            </div>
          </div>
        )}

        {/* Etapa 2 - Dados de Usuário */}
        {etapaAtual === 2 && (
          <div className="space-y-4">
            <h3 className="text-lg font-semibold text-gray-800 mb-4">Etapa 2: Dados de Usuário</h3>
            
            <div className="grid grid-cols-1 md:grid-cols-2 gap-4">
              {/* Nome */}
              <div>
                <label htmlFor="nome" className="block text-sm font-medium text-gray-700 mb-1">
                  Nome *
                </label>
                <div className="relative">
                  <User className="absolute left-3 top-1/2 transform -translate-y-1/2 text-gray-400 h-4 w-4" />
                  <input
                    type="text"
                    id="nome"
                    name="nome"
                    value={formDataUsuario.nome}
                    readOnly
                    className="w-full pl-10 pr-3 py-2 border border-gray-300 rounded-md bg-gray-50 text-gray-600 cursor-not-allowed"
                    placeholder="Nome copiado da etapa anterior"
                  />
                </div>
                <p className="text-xs text-gray-500 mt-1">
                  Nome copiado automaticamente dos dados do entregador
                </p>
              </div>

              {/* Sobrenome */}
              <div>
                <label htmlFor="sobrenome" className="block text-sm font-medium text-gray-700 mb-1">
                  Sobrenome *
                </label>
                <div className="relative">
                  <User className="absolute left-3 top-1/2 transform -translate-y-1/2 text-gray-400 h-4 w-4" />
                  <input
                    type="text"
                    id="sobrenome"
                    name="sobrenome"
                    value={formDataUsuario.sobrenome}
                    readOnly
                    className="w-full pl-10 pr-3 py-2 border border-gray-300 rounded-md bg-gray-50 text-gray-600 cursor-not-allowed"
                    placeholder="Sobrenome copiado da etapa anterior"
                  />
                </div>
                <p className="text-xs text-gray-500 mt-1">
                  Sobrenome copiado automaticamente dos dados do entregador
                </p>
              </div>
            </div>

            <div className="grid grid-cols-1 md:grid-cols-2 gap-4">
              {/* Email */}
              <div>
                <label htmlFor="email" className="block text-sm font-medium text-gray-700 mb-1">
                  Email *
                </label>
                <div className="relative">
                  <Mail className="absolute left-3 top-1/2 transform -translate-y-1/2 text-gray-400 h-4 w-4" />
                  <input
                    type="email"
                    id="email"
                    name="email"
                    value={formDataUsuario.email}
                    readOnly
                    className="w-full pl-10 pr-3 py-2 border border-gray-300 rounded-md bg-gray-50 text-gray-600 cursor-not-allowed"
                    placeholder="Email copiado da etapa anterior"
                  />
                </div>
                <p className="text-xs text-gray-500 mt-1">
                  Email copiado automaticamente dos dados do entregador
                </p>
              </div>

              {/* WhatsApp */}
              <div>
                <label htmlFor="whatsapp" className="block text-sm font-medium text-gray-700 mb-1">
                  WhatsApp *
                </label>
                <div className="relative">
                  <Phone className="absolute left-3 top-1/2 transform -translate-y-1/2 text-gray-400 h-4 w-4" />
                  <input
                    type="tel"
                    id="whatsapp"
                    name="whatsapp"
                    value={formDataUsuario.whatsapp}
                    readOnly
                    className="w-full pl-10 pr-3 py-2 border border-gray-300 rounded-md bg-gray-50 text-gray-600 cursor-not-allowed"
                    placeholder="WhatsApp copiado da etapa anterior"
                    maxLength={15}
                  />
                </div>
                <p className="text-xs text-gray-500 mt-1">
                  WhatsApp copiado automaticamente dos dados do entregador
                </p>
              </div>
            </div>

            <div className="grid grid-cols-1 md:grid-cols-2 gap-4">
              {/* Senha */}
              <div>
                <label htmlFor="senha" className="block text-sm font-medium text-gray-700 mb-1">
                  Senha *
                </label>
                <div className="relative">
                  <Lock className="absolute left-3 top-1/2 transform -translate-y-1/2 text-gray-400 h-4 w-4" />
                  <input
                    type={mostrarSenha ? "text" : "password"}
                    id="senha"
                    name="senha"
                    value={formDataUsuario.senha}
                    onChange={handleChange}
                    className="w-full pl-10 pr-10 py-2 border border-gray-300 rounded-md focus:outline-none focus:ring-2 focus:ring-green-500"
                    placeholder="Digite a senha"
                  />
                  <button
                    type="button"
                    onClick={() => setMostrarSenha(!mostrarSenha)}
                    className="absolute right-3 top-1/2 transform -translate-y-1/2 text-gray-400 hover:text-gray-600"
                  >
                    {mostrarSenha ? <EyeOff className="h-4 w-4" /> : <Eye className="h-4 w-4" />}
                  </button>
                </div>
              </div>

              {/* Confirmar Senha */}
              <div>
                <label htmlFor="confirmarSenha" className="block text-sm font-medium text-gray-700 mb-1">
                  Confirmar Senha *
                </label>
                <div className="relative">
                  <Lock className="absolute left-3 top-1/2 transform -translate-y-1/2 text-gray-400 h-4 w-4" />
                  <input
                    type={mostrarConfirmarSenha ? "text" : "password"}
                    id="confirmarSenha"
                    name="confirmarSenha"
                    value={formDataUsuario.confirmarSenha}
                    onChange={handleChange}
                    className="w-full pl-10 pr-10 py-2 border border-gray-300 rounded-md focus:outline-none focus:ring-2 focus:ring-green-500"
                    placeholder="Confirme a senha"
                  />
                  <button
                    type="button"
                    onClick={() => setMostrarConfirmarSenha(!mostrarConfirmarSenha)}
                    className="absolute right-3 top-1/2 transform -translate-y-1/2 text-gray-400 hover:text-gray-600"
                  >
                    {mostrarConfirmarSenha ? <EyeOff className="h-4 w-4" /> : <Eye className="h-4 w-4" />}
                  </button>
                </div>
              </div>
            </div>

            {/* Tipo de Usuário */}
            <div>
              <label htmlFor="codigo_tipo_usuario" className="block text-sm font-medium text-gray-700 mb-1">
                Tipo de Usuário *
              </label>
              <div className="relative">
                <UserCheck className="absolute left-3 top-1/2 transform -translate-y-1/2 text-gray-400 h-4 w-4" />
                <input
                  id="codigo_tipo_usuario"
                  name="codigo_tipo_usuario"
                  type="text"
                  value={tiposUsuarios.find(tipo => tipo.codigo.toString() === formDataUsuario.codigo_tipo_usuario)?.tipo.charAt(0).toUpperCase() + tiposUsuarios.find(tipo => tipo.codigo.toString() === formDataUsuario.codigo_tipo_usuario)?.tipo.slice(1) || 'Entregador'}
                  readOnly
                  className="w-full pl-10 pr-3 py-2 border border-gray-300 rounded-md bg-gray-50 text-gray-600 cursor-not-allowed"
                  placeholder="Tipo de usuário será definido automaticamente"
                />
                {/* Campo hidden para manter o valor do código */}
                <input
                  type="hidden"
                  name="codigo_tipo_usuario_hidden"
                  value={formDataUsuario.codigo_tipo_usuario}
                />
              </div>
              <p className="text-xs text-gray-500 mt-1">
                O tipo de usuário é definido automaticamente como Entregador
              </p>
            </div>
          </div>
        )}

        {/* Botões de Navegação */}
        <div className="flex justify-between pt-6">
          <div>
            {etapaAtual === 2 && (
              <button
                type="button"
                onClick={etapaAnterior}
                className="flex items-center px-4 py-2 text-gray-600 bg-gray-100 rounded-md hover:bg-gray-200 focus:outline-none focus:ring-2 focus:ring-gray-500"
              >
                <ChevronLeft className="w-4 h-4 mr-1" />
                Anterior
              </button>
            )}
          </div>

          <div className="flex space-x-3">
            <button
              type="button"
              onClick={onCancel}
              className="px-4 py-2 text-gray-600 bg-gray-100 rounded-md hover:bg-gray-200 focus:outline-none focus:ring-2 focus:ring-gray-500"
            >
              Cancelar
            </button>
            
            <button
              type="submit"
              className="px-4 py-2 bg-green-500 text-white rounded-md hover:bg-green-600 focus:outline-none focus:ring-2 focus:ring-green-500"
            >
              {etapaAtual === 1 ? 'Próximo' : (entregador ? 'Atualizar' : 'Cadastrar')}
            </button>
          </div>
        </div>
      </form>
    </div>
  );
};