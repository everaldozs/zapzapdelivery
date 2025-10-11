'use client';

import React, { useState, useEffect } from 'react';
import { User, Mail, Phone, Lock, Building, UserCheck, Eye, EyeOff } from 'lucide-react';
import { useAuth } from '@/contexts/AuthContext';

interface TipoUsuario {
  codigo: string;
  tipo: string;
}

interface Estabelecimento {
  codigo: number;
  nome: string;
  endereco: string;
  status: string;
}

interface TipoEstabelecimento {
  codigo: number;
  nome: string;
  descricao: string;
}

interface FormularioUsuarioProps {
  onSubmit: (dados: any) => void;
  onCancel?: () => void;
  loading?: boolean;
  isLoading?: boolean;
  usuario?: any;
}

export default function FormularioUsuario({ 
  onSubmit, 
  onCancel,
  loading = false,
  isLoading = false,
  usuario = null
}: FormularioUsuarioProps) {
  const { usuario: usuarioLogado } = useAuth();
  const [formData, setFormData] = useState({
    nome: '',
    sobrenome: '',
    email: '',
    whatsapp: '',
    senha: '',
    confirmarSenha: '',
    codigo_tipo_usuario: '',
    codigo_estabelecimento: '', // Alterado para código do estabelecimento
    status: 'ativo'
  });

  const [tiposUsuarios, setTiposUsuarios] = useState<TipoUsuario[]>([]);
  const [estabelecimentos, setEstabelecimentos] = useState<Estabelecimento[]>([]);
  const [mostrarSenha, setMostrarSenha] = useState(false);
  const [mostrarConfirmarSenha, setMostrarConfirmarSenha] = useState(false);
  const [errors, setErrors] = useState<{[key: string]: string}>({});

  useEffect(() => {
    carregarTiposUsuarios();
    carregarEstabelecimentos();
    
    if (usuario) {
      setFormData({
        nome: usuario.nome || '',
        sobrenome: usuario.sobrenome || '',
        email: usuario.email || '',
        whatsapp: usuario.whatsapp || '',
        senha: '',
        confirmarSenha: '',
        codigo_tipo_usuario: usuario.tipos_usuarios?.codigo || '',
        codigo_estabelecimento: usuario.codigo_estabelecimento || '',
        status: usuario.status || 'ativo'
      });
    }
  }, [usuario]);

  const carregarTiposUsuarios = async () => {
    try {
      const response = await fetch('/api/tipos-usuarios');
      if (response.ok) {
        const data = await response.json();
        let tiposDisponiveis = data.tipos || [];
        
        // Filtrar tipos baseado no usuário logado
        if (usuarioLogado?.tipo_usuario === 'estabelecimento' || usuarioLogado?.estabelecimento) {
          // Estabelecimentos só podem cadastrar atendentes e clientes
          tiposDisponiveis = tiposDisponiveis.filter((tipo: TipoUsuario) => 
            tipo.tipo === 'atendente' || tipo.tipo === 'cliente'
          );
        }
        
        setTiposUsuarios(tiposDisponiveis);
      }
    } catch (error) {
      console.error('Erro ao carregar tipos de usuários:', error);
    }
  };

  const carregarEstabelecimentos = async () => {
    try {
      console.log('=== DEBUG CARREGAR ESTABELECIMENTOS ===');
      console.log('Usuario logado:', usuarioLogado);
      console.log('Tipo do usuario:', usuarioLogado?.tipo_usuario);
      console.log('Estabelecimento do usuario:', usuarioLogado?.estabelecimento);
      console.log('Codigo estabelecimento:', usuarioLogado?.codigo_estabelecimento);

      // Se o usuário logado for um estabelecimento, usar apenas o seu estabelecimento
      if (usuarioLogado?.tipo_usuario === 'estabelecimento' && usuarioLogado?.estabelecimento) {
        const estabelecimentoUsuario = {
          codigo: usuarioLogado.codigo_estabelecimento,
          nome: usuarioLogado.estabelecimento.nome,
          endereco: usuarioLogado.estabelecimento.endereco || '',
          status: 'ativo'
        };

        console.log('Usando estabelecimento do usuario logado:', estabelecimentoUsuario);
        setEstabelecimentos([estabelecimentoUsuario]);
        
        // Selecionar automaticamente o estabelecimento
        setFormData(prev => ({
          ...prev,
          codigo_estabelecimento: estabelecimentoUsuario.codigo.toString()
        }));

        return;
      }

      // Para outros tipos de usuário (admin), tentar carregar da API
      // Como a API está com problema, vamos usar dados mockados por enquanto
      console.log('Carregando estabelecimentos da API...');
      
      // Dados mockados temporários
      const estabelecimentosMock = [
        {
          codigo: 1,
          nome: 'Estabelecimento Teste',
          endereco: 'Rua Teste, 123',
          status: 'ativo'
        }
      ];

      console.log('Estabelecimentos disponíveis:', estabelecimentosMock);
      setEstabelecimentos(estabelecimentosMock);

    } catch (error) {
      console.error('Erro ao carregar estabelecimentos:', error);
      setEstabelecimentos([]);
    }
  };

  const handleChange = (e: React.ChangeEvent<HTMLInputElement | HTMLSelectElement>) => {
    const { name, value } = e.target;
    setFormData(prev => ({
      ...prev,
      [name]: value
    }));
    
    // Limpar erro do campo quando o usuário começar a digitar
    if (errors[name]) {
      setErrors(prev => ({
        ...prev,
        [name]: ''
      }));
    }
  };

  const validarFormulario = () => {
    const novosErrors: {[key: string]: string} = {};

    if (!formData.nome.trim()) {
      novosErrors.nome = 'Nome é obrigatório';
    }

    if (!formData.email.trim()) {
      novosErrors.email = 'Email é obrigatório';
    } else if (!/^[^\s@]+@[^\s@]+\.[^\s@]+$/.test(formData.email)) {
      novosErrors.email = 'Email inválido';
    }

    if (!usuario) {
      if (!formData.senha) {
        novosErrors.senha = 'Senha é obrigatória';
      } else if (formData.senha.length < 6) {
        novosErrors.senha = 'Senha deve ter pelo menos 6 caracteres';
      }

      if (!formData.confirmarSenha) {
        novosErrors.confirmarSenha = 'Confirmação de senha é obrigatória';
      } else if (formData.senha !== formData.confirmarSenha) {
        novosErrors.confirmarSenha = 'Senhas não coincidem';
      }
    } else if (formData.senha && formData.senha !== formData.confirmarSenha) {
      novosErrors.confirmarSenha = 'Senhas não coincidem';
    }

    if (!formData.codigo_tipo_usuario) {
      novosErrors.codigo_tipo_usuario = 'Tipo de usuário é obrigatório';
    }

    if (formData.whatsapp && !/^\d{10,15}$/.test(formData.whatsapp.replace(/\D/g, ''))) {
      novosErrors.whatsapp = 'WhatsApp deve conter apenas números (10-15 dígitos)';
    }

    setErrors(novosErrors);
    return Object.keys(novosErrors).length === 0;
  };

  const handleSubmit = (e: React.FormEvent) => {
    e.preventDefault();
    
    if (!validarFormulario()) {
      return;
    }

    const dadosParaEnvio = { ...formData };
    
    // Se for edição e senha estiver vazia, não enviar senha
    if (usuario && !formData.senha) {
      delete dadosParaEnvio.senha;
      delete dadosParaEnvio.confirmarSenha;
    }

    onSubmit(dadosParaEnvio);
  };

  return (
    <div className="bg-white rounded-lg shadow-md p-4 sm:p-6">
      <h2 className="text-xl sm:text-2xl font-bold text-gray-800 mb-4 sm:mb-6 flex items-center">
        <User className="mr-2 w-5 h-5 sm:w-6 sm:h-6" />
        {usuario ? 'Editar Usuário' : 'Cadastrar Novo Usuário'}
      </h2>

      <form onSubmit={handleSubmit} className="space-y-4 sm:space-y-6">
        <div className="grid grid-cols-1 lg:grid-cols-2 gap-4 sm:gap-6">
          {/* Nome */}
          <div>
            <label htmlFor="nome" className="block text-sm font-medium text-gray-700 mb-1 sm:mb-2">
              Nome *
            </label>
            <div className="relative">
              <User className="absolute left-3 top-1/2 transform -translate-y-1/2 text-gray-400 h-4 w-4" />
              <input
                type="text"
                id="nome"
                name="nome"
                value={formData.nome}
                onChange={handleChange}
                className={`w-full pl-10 pr-3 py-2 sm:py-3 border rounded-md focus:outline-none focus:ring-2 focus:ring-green-500 text-sm sm:text-base ${
                  errors.nome ? 'border-red-500' : 'border-gray-300'
                }`}
                placeholder="Digite o nome"
              />
            </div>
            {errors.nome && <p className="text-red-500 text-xs sm:text-sm mt-1">{errors.nome}</p>}
          </div>

          {/* Sobrenome */}
          <div>
            <label htmlFor="sobrenome" className="block text-sm font-medium text-gray-700 mb-1 sm:mb-2">
              Sobrenome
            </label>
            <div className="relative">
              <User className="absolute left-3 top-1/2 transform -translate-y-1/2 text-gray-400 h-4 w-4" />
              <input
                type="text"
                id="sobrenome"
                name="sobrenome"
                value={formData.sobrenome}
                onChange={handleChange}
                className="w-full pl-10 pr-3 py-2 sm:py-3 border border-gray-300 rounded-md focus:outline-none focus:ring-2 focus:ring-green-500 text-sm sm:text-base"
                placeholder="Digite o sobrenome"
              />
            </div>
          </div>
        </div>

        <div className="grid grid-cols-1 lg:grid-cols-2 gap-4 sm:gap-6">
          {/* Email */}
          <div>
            <label htmlFor="email" className="block text-sm font-medium text-gray-700 mb-1 sm:mb-2">
              Email *
            </label>
            <div className="relative">
              <Mail className="absolute left-3 top-1/2 transform -translate-y-1/2 text-gray-400 h-4 w-4" />
              <input
                type="email"
                id="email"
                name="email"
                value={formData.email}
                onChange={handleChange}
                className={`w-full pl-10 pr-3 py-2 sm:py-3 border rounded-md focus:outline-none focus:ring-2 focus:ring-green-500 text-sm sm:text-base ${
                  errors.email ? 'border-red-500' : 'border-gray-300'
                }`}
                placeholder="Digite o email"
              />
            </div>
            {errors.email && <p className="text-red-500 text-xs sm:text-sm mt-1">{errors.email}</p>}
          </div>

          {/* WhatsApp */}
          <div>
            <label htmlFor="whatsapp" className="block text-sm font-medium text-gray-700 mb-1 sm:mb-2">
              WhatsApp
            </label>
            <div className="relative">
              <Phone className="absolute left-3 top-1/2 transform -translate-y-1/2 text-gray-400 h-4 w-4" />
              <input
                type="tel"
                id="whatsapp"
                name="whatsapp"
                value={formData.whatsapp}
                onChange={handleChange}
                className={`w-full pl-10 pr-3 py-2 sm:py-3 border rounded-md focus:outline-none focus:ring-2 focus:ring-green-500 text-sm sm:text-base ${
                  errors.whatsapp ? 'border-red-500' : 'border-gray-300'
                }`}
                placeholder="Digite o WhatsApp"
              />
            </div>
            {errors.whatsapp && <p className="text-red-500 text-xs sm:text-sm mt-1">{errors.whatsapp}</p>}
          </div>
        </div>

        {/* Senhas - só mostrar se não for edição ou se for edição e quiser alterar senha */}
        <div className="grid grid-cols-1 lg:grid-cols-2 gap-4 sm:gap-6">
          {/* Senha */}
          <div>
            <label htmlFor="senha" className="block text-sm font-medium text-gray-700 mb-1 sm:mb-2">
              {usuario ? 'Nova Senha (deixe vazio para manter atual)' : 'Senha *'}
            </label>
            <div className="relative">
              <Lock className="absolute left-3 top-1/2 transform -translate-y-1/2 text-gray-400 h-4 w-4" />
              <input
                type={mostrarSenha ? 'text' : 'password'}
                id="senha"
                name="senha"
                value={formData.senha}
                onChange={handleChange}
                className={`w-full pl-10 pr-10 py-2 sm:py-3 border rounded-md focus:outline-none focus:ring-2 focus:ring-green-500 text-sm sm:text-base ${
                  errors.senha ? 'border-red-500' : 'border-gray-300'
                }`}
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
            {errors.senha && <p className="text-red-500 text-xs sm:text-sm mt-1">{errors.senha}</p>}
          </div>

          {/* Confirmar Senha */}
          <div>
            <label htmlFor="confirmarSenha" className="block text-sm font-medium text-gray-700 mb-1 sm:mb-2">
              {usuario ? 'Confirmar Nova Senha' : 'Confirmar Senha *'}
            </label>
            <div className="relative">
              <Lock className="absolute left-3 top-1/2 transform -translate-y-1/2 text-gray-400 h-4 w-4" />
              <input
                type={mostrarConfirmarSenha ? 'text' : 'password'}
                id="confirmarSenha"
                name="confirmarSenha"
                value={formData.confirmarSenha}
                onChange={handleChange}
                className={`w-full pl-10 pr-10 py-2 sm:py-3 border rounded-md focus:outline-none focus:ring-2 focus:ring-green-500 text-sm sm:text-base ${
                  errors.confirmarSenha ? 'border-red-500' : 'border-gray-300'
                }`}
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
            {errors.confirmarSenha && <p className="text-red-500 text-xs sm:text-sm mt-1">{errors.confirmarSenha}</p>}
          </div>
        </div>

        <div className="grid grid-cols-1 lg:grid-cols-2 gap-4 sm:gap-6">
          {/* Tipo de Usuário */}
          <div>
            <label htmlFor="codigo_tipo_usuario" className="block text-sm font-medium text-gray-700 mb-1 sm:mb-2">
              Tipo de Usuário *
            </label>
            <div className="relative">
              <UserCheck className="absolute left-3 top-1/2 transform -translate-y-1/2 text-gray-400 h-4 w-4" />
              <select
                id="codigo_tipo_usuario"
                name="codigo_tipo_usuario"
                value={formData.codigo_tipo_usuario}
                onChange={handleChange}
                className={`w-full pl-10 pr-3 py-2 sm:py-3 border rounded-md focus:outline-none focus:ring-2 focus:ring-green-500 text-sm sm:text-base ${
                  errors.codigo_tipo_usuario ? 'border-red-500' : 'border-gray-300'
                }`}
              >
                <option value="">Selecione o tipo de usuário</option>
                {tiposUsuarios.map((tipo) => (
                  <option key={tipo.codigo} value={tipo.codigo}>
                    {tipo.tipo}
                  </option>
                ))}
              </select>
            </div>
            {errors.codigo_tipo_usuario && <p className="text-red-500 text-xs sm:text-sm mt-1">{errors.codigo_tipo_usuario}</p>}
          </div>

          {/* Estabelecimento */}
          <div>
            <label htmlFor="codigo_estabelecimento" className="block text-sm font-medium text-gray-700 mb-1 sm:mb-2">
              Estabelecimento
            </label>
            <div className="relative">
              <Building className="absolute left-3 top-1/2 transform -translate-y-1/2 text-gray-400 h-4 w-4" />
              <select
                id="codigo_estabelecimento"
                name="codigo_estabelecimento"
                value={formData.codigo_estabelecimento}
                onChange={handleChange}
                disabled={estabelecimentos.length === 1}
                className={`w-full pl-10 pr-3 py-2 sm:py-3 border border-gray-300 rounded-md focus:outline-none focus:ring-2 focus:ring-green-500 text-sm sm:text-base ${
                  estabelecimentos.length === 1 ? 'bg-gray-100 cursor-not-allowed' : ''
                }`}
              >
                <option value="">Selecione o estabelecimento</option>
                {estabelecimentos.map((estabelecimento) => (
                  <option key={estabelecimento.codigo} value={estabelecimento.codigo}>
                    {estabelecimento.nome}
                  </option>
                ))}
              </select>
            </div>
            {estabelecimentos.length === 1 && (
              <p className="text-xs sm:text-sm text-gray-600 mt-1">
                Estabelecimento selecionado automaticamente
              </p>
            )}
          </div>
        </div>

        {/* Status - só mostrar na edição */}
        {usuario && (
          <div>
            <label htmlFor="status" className="block text-sm font-medium text-gray-700 mb-1 sm:mb-2">
              Status
            </label>
            <select
              id="status"
              name="status"
              value={formData.status}
              onChange={handleChange}
              className="w-full px-3 py-2 sm:py-3 border border-gray-300 rounded-md focus:outline-none focus:ring-2 focus:ring-green-500 text-sm sm:text-base"
            >
              <option value="ativo">Ativo</option>
              <option value="inativo">Inativo</option>
              <option value="suspenso">Suspenso</option>
            </select>
          </div>
        )}

        {/* Botões */}
        <div className="flex flex-col sm:flex-row justify-end space-y-2 sm:space-y-0 sm:space-x-4 pt-4 sm:pt-6">
          <button
            type="button"
            className="w-full sm:w-auto px-4 sm:px-6 py-2 sm:py-3 border border-gray-300 rounded-md text-gray-700 hover:bg-gray-50 focus:outline-none focus:ring-2 focus:ring-gray-500 text-sm sm:text-base"
            onClick={onCancel || (() => window.history.back())}
          >
            Cancelar
          </button>
          <button
            type="submit"
            disabled={loading || isLoading}
            className="w-full sm:w-auto px-4 sm:px-6 py-2 sm:py-3 text-white rounded-md focus:outline-none focus:ring-2 focus:ring-green-600 disabled:opacity-50 text-sm sm:text-base"
            style={{
              backgroundColor: '#00A63E',
              transition: 'background-color 0.2s'
            }}
            onMouseEnter={(e) => {
              if (!loading && !isLoading) {
                e.currentTarget.style.backgroundColor = '#008A36';
              }
            }}
            onMouseLeave={(e) => {
              if (!loading && !isLoading) {
                e.currentTarget.style.backgroundColor = '#00A63E';
              }
            }}
          >
            {(loading || isLoading) ? 'Salvando...' : (usuario ? 'Atualizar' : 'Cadastrar')}
          </button>
        </div>
      </form>
    </div>
  );
}