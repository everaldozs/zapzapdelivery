'use client';

import React, { useState } from 'react';
import { Building, MapPin, Phone, User, Wifi, Key, Save, X, UserPlus, Eye, EyeOff, Mail } from 'lucide-react';
import { useToast } from '@/contexts/ToastContext';

interface FormularioEstabelecimentoProps {
  onSubmit?: (dados: any) => void;
  onCancel?: () => void;
  loading?: boolean;
  dadosIniciais?: any;
  modoEdicao?: boolean;
}

const TIPOS_ESTABELECIMENTO = [
  { value: 'hamburgueria', label: 'Hamburgueria' },
  { value: 'restaurante', label: 'Restaurante' },
  { value: 'acaiteria', label: 'Açaiteria' },
  { value: 'espetaria', label: 'Espetaria' },
  { value: 'lanchonetes', label: 'Lanchonetes' },
  { value: 'marmitaria', label: 'Marmitaria' },
  { value: 'confeitaria', label: 'Confeitaria' },
  { value: 'outros', label: 'Outros' }
];

const ESTADOS_BRASIL = [
  'AC', 'AL', 'AP', 'AM', 'BA', 'CE', 'DF', 'ES', 'GO', 'MA',
  'MT', 'MS', 'MG', 'PA', 'PB', 'PR', 'PE', 'PI', 'RJ', 'RN',
  'RS', 'RO', 'RR', 'SC', 'SP', 'SE', 'TO'
];

export default function FormularioEstabelecimento({ 
  onSubmit, 
  onCancel, 
  loading = false,
  dadosIniciais,
  modoEdicao = false
}: FormularioEstabelecimentoProps) {
  const { showError } = useToast();
  
  const [etapaAtual, setEtapaAtual] = useState(1);
  const [formData, setFormData] = useState(() => {
    const defaultData = {
      // Dados do Estabelecimento
      tipo_estabelecimento: '',
      nome: '',
      cnpj: '',
      cep: '',
      endereco: '',
      numero: '',
      bairro: '',
      cidade: '',
      uf: '',
      complemento: '',
      telefone: '',
      email: '',
      
      // Informações Adicionais
      nome_proprietario: '',
      whatsapp_proprietario: '',
      whatsapp_cozinha: '',
      nome_atendente_ia: '',
      whatsapp_atendente_ia: '',
      
      // Conexão do WhatsApp
      instance: '',
      serverurl: '',
      apikey: '',
      
      // Usuário Administrador
      usuario_nome: '',
      usuario_sobrenome: '',
      usuario_email: '',
      usuario_whatsapp: '',
      usuario_senha: '',
      usuario_confirmar_senha: ''
    };

    if (dadosIniciais) {
      return {
        ...defaultData,
        ...dadosIniciais
      };
    }

    return defaultData;
  });

  const [errors, setErrors] = useState<Record<string, string>>({});
  const [mostrarSenha, setMostrarSenha] = useState(false);
  const [mostrarConfirmarSenha, setMostrarConfirmarSenha] = useState(false);

  const etapas = [
    { numero: 1, titulo: 'Dados do Estabelecimento', icone: Building },
    { numero: 2, titulo: 'Informações Adicionais', icone: User },
    { numero: 3, titulo: 'Conexão WhatsApp', icone: Wifi },
    { numero: 4, titulo: 'Usuário Administrador', icone: UserPlus }
  ];

  const validarCNPJ = (cnpj: string): boolean => {
    // Remove caracteres não numéricos
    const cnpjLimpo = cnpj.replace(/[^\d]/g, '');
    
    if (cnpjLimpo.length !== 14) return false;
    
    // Verifica se todos os dígitos são iguais
    if (/^(\d)\1+$/.test(cnpjLimpo)) return false;
    
    // Validação dos dígitos verificadores
    let soma = 0;
    let peso = 2;
    
    for (let i = 11; i >= 0; i--) {
      soma += parseInt(cnpjLimpo[i]) * peso;
      peso = peso === 9 ? 2 : peso + 1;
    }
    
    const resto = soma % 11;
    const digito1 = resto < 2 ? 0 : 11 - resto;
    
    if (parseInt(cnpjLimpo[12]) !== digito1) return false;
    
    soma = 0;
    peso = 2;
    
    for (let i = 12; i >= 0; i--) {
      soma += parseInt(cnpjLimpo[i]) * peso;
      peso = peso === 9 ? 2 : peso + 1;
    }
    
    const resto2 = soma % 11;
    const digito2 = resto2 < 2 ? 0 : 11 - resto2;
    
    return parseInt(cnpjLimpo[13]) === digito2;
  };

  const formatarCNPJ = (valor: string): string => {
    const cnpj = valor.replace(/[^\d]/g, '');
    return cnpj.replace(/^(\d{2})(\d{3})(\d{3})(\d{4})(\d{2})$/, '$1.$2.$3/$4-$5');
  };

  const formatarCEP = (valor: string): string => {
    const cep = valor.replace(/[^\d]/g, '');
    return cep.replace(/^(\d{5})(\d{3})$/, '$1-$2');
  };

  const buscarCEP = async (cep: string) => {
    const cepLimpo = cep.replace(/[^\d]/g, '');
    
    if (cepLimpo.length !== 8) return;
    
    try {
      const response = await fetch(`https://viacep.com.br/ws/${cepLimpo}/json/`);
      const data = await response.json();
      
      if (!data.erro) {
        setFormData(prev => ({
          ...prev,
          endereco: data.logradouro || '',
          bairro: data.bairro || '',
          cidade: data.localidade || '',
          uf: data.uf || ''
        }));
      }
    } catch (error) {
      console.error('Erro ao buscar CEP:', error);
    }
  };

  const formatarTelefone = (valor: string): string => {
    const telefone = valor.replace(/[^\d]/g, '');
    if (telefone.length <= 10) {
      return telefone.replace(/^(\d{2})(\d{4})(\d{4})$/, '($1) $2-$3');
    }
    return telefone.replace(/^(\d{2})(\d{5})(\d{4})$/, '($1) $2-$3');
  };

  // Dados fictícios para preenchimento automático
  const preencherDadosFicticios = () => {
    const dadosFicticios = {
      // Etapa 1 - Dados do Estabelecimento
      tipo_estabelecimento: 'hamburgueria',
      nome: 'Hamburgueria Topzeira',
      cep: '78720-750',
      endereco: 'Rua João Paulo II',
      numero: '891',
      bairro: 'Jardim Sumaré',
      cidade: 'Rondonópolis',
      uf: 'MT',
      complemento: 'casa',
      telefone: '(65) 99605-5823',
      email: 'topzeira@teste.com.br',
      
      // Etapa 2 - Informações Adicionais
      nome_proprietario: 'João Silva',
      whatsapp_proprietario: '(65) 99605-5823',
      whatsapp_cozinha: '(65) 99605-5824',
      nome_atendente_ia: 'Assistente Topzeira',
      whatsapp_atendente_ia: '(65) 99605-5825',
      
      // Etapa 3 - Conexão WhatsApp
      instance: 'topzeira_instance',
      serverurl: 'https://api.whatsapp.topzeira.com',
      apikey: 'topzeira_api_key_123456'
    };

    setFormData(prev => ({
      ...prev,
      ...dadosFicticios
    }));
  };

  const handleInputChange = (campo: string, valor: string) => {
    let valorFormatado = valor;
    
    if (campo === 'cnpj') {
      valorFormatado = formatarCNPJ(valor);
      
      // Verificar se é o CNPJ específico para preenchimento automático
      const cnpjLimpo = valor.replace(/[^\d]/g, '');
      if (cnpjLimpo === '47474285000166') {
        preencherDadosFicticios();
      }
    } else if (campo === 'cep') {
      valorFormatado = formatarCEP(valor);
      // Buscar endereço automaticamente quando CEP estiver completo
      if (valorFormatado.length === 9) {
        buscarCEP(valorFormatado);
      }
    } else if (campo === 'telefone' || campo.includes('whatsapp')) {
      valorFormatado = formatarTelefone(valor);
    }
    
    setFormData(prev => ({
      ...prev,
      [campo]: valorFormatado
    }));
    
    // Limpar erro do campo quando o usuário começar a digitar
    if (errors[campo]) {
      setErrors(prev => ({
        ...prev,
        [campo]: ''
      }));
    }
  };

  const validarEtapa = (etapa: number): boolean => {
    const novosErros: Record<string, string> = {};
    
    console.log('Validando etapa:', etapa, 'Modo edição:', modoEdicao);
    console.log('Dados do formulário:', formData);
    
    if (etapa === 1) {
      if (!formData.tipo_estabelecimento) novosErros.tipo_estabelecimento = 'Tipo de estabelecimento é obrigatório';
      if (!formData.nome) novosErros.nome = 'Nome é obrigatório';
      if (!formData.cnpj) {
        novosErros.cnpj = 'CNPJ é obrigatório';
      } else if (!validarCNPJ(formData.cnpj)) {
        novosErros.cnpj = 'CNPJ inválido';
      }
      if (!formData.telefone) novosErros.telefone = 'Telefone é obrigatório';
      if (!formData.email) {
        novosErros.email = 'Email é obrigatório';
      } else if (!/^[^\s@]+@[^\s@]+\.[^\s@]+$/.test(formData.email)) {
        novosErros.email = 'Email inválido';
      }
      if (!formData.cep) novosErros.cep = 'CEP é obrigatório';
      if (!formData.endereco) novosErros.endereco = 'Endereço é obrigatório';
      if (!formData.numero) novosErros.numero = 'Número é obrigatório';
      if (!formData.bairro) novosErros.bairro = 'Bairro é obrigatório';
      if (!formData.cidade) novosErros.cidade = 'Cidade é obrigatória';
      if (!formData.uf) novosErros.uf = 'UF é obrigatório';
    }
    
    // Etapas 2 e 3 não têm campos obrigatórios no modo edição
    if (etapa === 2 || etapa === 3) {
      // Sem validações obrigatórias para essas etapas
    }
    
    if (etapa === 4) {
      // Nome do usuário administrador - aceita usuario_nome ou nome do estabelecimento
      if (!formData.usuario_nome && !formData.nome) {
        novosErros.usuario_nome = 'Nome do usuário administrador é obrigatório';
      }
      
      // Email (puxado da etapa 1, mas ainda obrigatório)
      if (!formData.email) {
        novosErros.usuario_email = 'Email é obrigatório';
      }
      
      // WhatsApp (puxado da etapa 1, mas ainda obrigatório)
      if (!formData.telefone) {
        novosErros.usuario_whatsapp = 'WhatsApp é obrigatório';
      }
      
      // Senha
      if (!formData.usuario_senha) {
        novosErros.usuario_senha = 'Senha é obrigatória';
      } else if (formData.usuario_senha.length < 6) {
        novosErros.usuario_senha = 'Senha deve ter pelo menos 6 caracteres';
      }
      
      // Confirmar senha
      if (!formData.usuario_confirmar_senha) {
        novosErros.usuario_confirmar_senha = 'Confirmação de senha é obrigatória';
      } else if (formData.usuario_senha !== formData.usuario_confirmar_senha) {
        novosErros.usuario_confirmar_senha = 'Senhas não coincidem';
      }
    }
    
    console.log('Erros encontrados:', novosErros);
    setErrors(novosErros);
    const isValid = Object.keys(novosErros).length === 0;
    
    // Mostrar toast se houver erros de validação
    if (!isValid) {
      const primeiroErro = Object.values(novosErros)[0];
      showError(primeiroErro);
    }
    
    console.log('Etapa válida:', isValid);
    return isValid;
  };

  const proximaEtapa = () => {
    if (validarEtapa(etapaAtual)) {
      const maxEtapa = 4;
      setEtapaAtual(prev => Math.min(prev + 1, maxEtapa));
    }
  };

  const etapaAnterior = () => {
    setEtapaAtual(prev => Math.max(prev - 1, 1));
  };

  const handleSubmit = (e: React.FormEvent) => {
    e.preventDefault();
    
    const maxEtapa = 4;
    
    if (etapaAtual < maxEtapa) {
      proximaEtapa();
      return;
    }
    
    // Validar etapas necessárias baseado no modo
    const etapa1Valida = validarEtapa(1);
    const etapa2Valida = validarEtapa(2);
    const etapa3Valida = validarEtapa(3);
    const etapa4Valida = validarEtapa(4);
    
    if (etapa1Valida && etapa2Valida && etapa3Valida && etapa4Valida) {
      // Preparar dados completos incluindo dados do usuário quando necessário
      const dadosCompletos = {
        ...formData,
        // Garantir que os dados do usuário sejam enviados corretamente
        usuario_nome: formData.usuario_nome || formData.nome,
        usuario_email: formData.usuario_email || formData.email,
        usuario_whatsapp: formData.usuario_whatsapp || formData.telefone,
      };
      
      onSubmit?.(dadosCompletos);
    }
  };

  const renderEtapa1 = () => (
    <div className="space-y-6">
      <div className="grid grid-cols-1 md:grid-cols-2 gap-6">
        <div>
          <label className="block text-sm font-medium text-gray-700 dark:text-gray-300 mb-2">
            Tipo de Estabelecimento *
          </label>
          <select
            value={formData.tipo_estabelecimento}
            onChange={(e) => handleInputChange('tipo_estabelecimento', e.target.value)}
            className={`w-full px-3 py-2 border rounded-lg focus:ring-2 focus:ring-blue-500 focus:border-transparent dark:bg-gray-700 dark:border-gray-600 dark:text-white ${
              errors.tipo_estabelecimento ? 'border-red-500' : 'border-gray-300'
            }`}
          >
            <option value="">Selecione o tipo</option>
            {TIPOS_ESTABELECIMENTO.map(tipo => (
              <option key={tipo.value} value={tipo.value}>{tipo.label}</option>
            ))}
          </select>
          {errors.tipo_estabelecimento && (
            <p className="mt-1 text-sm text-red-600">{errors.tipo_estabelecimento}</p>
          )}
        </div>

        <div>
          <label className="block text-sm font-medium text-gray-700 dark:text-gray-300 mb-2">
            Nome do Estabelecimento *
          </label>
          <input
            type="text"
            value={formData.nome}
            onChange={(e) => handleInputChange('nome', e.target.value)}
            className={`w-full px-3 py-2 border rounded-lg focus:ring-2 focus:ring-blue-500 focus:border-transparent dark:bg-gray-700 dark:border-gray-600 dark:text-white ${
              errors.nome ? 'border-red-500' : 'border-gray-300'
            }`}
            placeholder="Digite o nome do estabelecimento"
          />
          {errors.nome && (
            <p className="mt-1 text-sm text-red-600">{errors.nome}</p>
          )}
        </div>

      </div>

      <div className="grid grid-cols-1 md:grid-cols-3 gap-4">
        <div>
          <label className="block text-sm font-medium text-gray-700 dark:text-gray-300 mb-2">
            CNPJ *
          </label>
          <input
            type="text"
            value={formData.cnpj}
            onChange={(e) => handleInputChange('cnpj', e.target.value)}
            className={`w-full px-3 py-2 border rounded-lg focus:ring-2 focus:ring-blue-500 focus:border-transparent dark:bg-gray-700 dark:border-gray-600 dark:text-white ${
              errors.cnpj ? 'border-red-500' : 'border-gray-300'
            }`}
            placeholder="00.000.000/0000-00"
            maxLength={18}
          />
          {errors.cnpj && (
            <p className="mt-1 text-sm text-red-600">{errors.cnpj}</p>
          )}
        </div>

        <div>
          <label className="block text-sm font-medium text-gray-700 dark:text-gray-300 mb-2">
            Telefone *
          </label>
          <input
            type="text"
            value={formData.telefone}
            onChange={(e) => handleInputChange('telefone', e.target.value)}
            className="w-full px-3 py-2 border border-gray-300 rounded-lg focus:ring-2 focus:ring-blue-500 focus:border-transparent dark:bg-gray-700 dark:border-gray-600 dark:text-white"
            placeholder="(00) 00000-0000"
          />
        </div>

        <div>
          <label className="block text-sm font-medium text-gray-700 dark:text-gray-300 mb-2">
            Email *
          </label>
          <input
            type="email"
            value={formData.email}
            onChange={(e) => handleInputChange('email', e.target.value)}
            className="w-full px-3 py-2 border border-gray-300 rounded-lg focus:ring-2 focus:ring-blue-500 focus:border-transparent dark:bg-gray-700 dark:border-gray-600 dark:text-white"
            placeholder="email@exemplo.com"
          />
        </div>
      </div>

      <div className="border-t pt-6">
        <h4 className="text-lg font-medium text-gray-900 dark:text-white mb-4 flex items-center">
          <MapPin className="mr-2" size={20} />
          Endereço
        </h4>
        
        <div className="grid grid-cols-1 md:grid-cols-2 lg:grid-cols-3 gap-4">
          <div>
            <label className="block text-sm font-medium text-gray-700 dark:text-gray-300 mb-2">
              CEP *
            </label>
            <input
              type="text"
              value={formData.cep}
              onChange={(e) => handleInputChange('cep', e.target.value)}
              className="w-full px-3 py-2 border border-gray-300 rounded-lg focus:ring-2 focus:ring-blue-500 focus:border-transparent dark:bg-gray-700 dark:border-gray-600 dark:text-white"
              placeholder="00000-000"
              maxLength={9}
            />
          </div>

          <div className="md:col-span-2">
            <label className="block text-sm font-medium text-gray-700 dark:text-gray-300 mb-2">
              Endereço *
            </label>
            <input
              type="text"
              value={formData.endereco}
              onChange={(e) => handleInputChange('endereco', e.target.value)}
              className="w-full px-3 py-2 border border-gray-300 rounded-lg focus:ring-2 focus:ring-blue-500 focus:border-transparent dark:bg-gray-700 dark:border-gray-600 dark:text-white"
              placeholder="Rua, avenida, etc."
            />
          </div>

          <div>
            <label className="block text-sm font-medium text-gray-700 dark:text-gray-300 mb-2">
              Número *
            </label>
            <input
              type="text"
              value={formData.numero}
              onChange={(e) => handleInputChange('numero', e.target.value)}
              className="w-full px-3 py-2 border border-gray-300 rounded-lg focus:ring-2 focus:ring-blue-500 focus:border-transparent dark:bg-gray-700 dark:border-gray-600 dark:text-white"
              placeholder="123"
            />
          </div>

          <div>
            <label className="block text-sm font-medium text-gray-700 dark:text-gray-300 mb-2">
              Bairro *
            </label>
            <input
              type="text"
              value={formData.bairro}
              onChange={(e) => handleInputChange('bairro', e.target.value)}
              className="w-full px-3 py-2 border border-gray-300 rounded-lg focus:ring-2 focus:ring-blue-500 focus:border-transparent dark:bg-gray-700 dark:border-gray-600 dark:text-white"
              placeholder="Nome do bairro"
            />
          </div>

          <div>
            <label className="block text-sm font-medium text-gray-700 dark:text-gray-300 mb-2">
              Cidade *
            </label>
            <input
              type="text"
              value={formData.cidade}
              onChange={(e) => handleInputChange('cidade', e.target.value)}
              className="w-full px-3 py-2 border border-gray-300 rounded-lg focus:ring-2 focus:ring-blue-500 focus:border-transparent dark:bg-gray-700 dark:border-gray-600 dark:text-white"
              placeholder="Nome da cidade"
            />
          </div>

          <div>
            <label className="block text-sm font-medium text-gray-700 dark:text-gray-300 mb-2">
              UF *
            </label>
            <select
              value={formData.uf}
              onChange={(e) => handleInputChange('uf', e.target.value)}
              className={`w-full px-3 py-2 border rounded-lg focus:ring-2 focus:ring-blue-500 focus:border-transparent dark:bg-gray-700 dark:border-gray-600 dark:text-white ${
                errors.uf ? 'border-red-500' : 'border-gray-300'
              }`}
            >
              <option value="">Selecione</option>
              {ESTADOS_BRASIL.map(estado => (
                <option key={estado} value={estado}>{estado}</option>
              ))}
            </select>
            {errors.uf && (
              <p className="mt-1 text-sm text-red-600">{errors.uf}</p>
            )}
          </div>

          <div>
            <label className="block text-sm font-medium text-gray-700 dark:text-gray-300 mb-2">
              Complemento
            </label>
            <input
              type="text"
              value={formData.complemento}
              onChange={(e) => handleInputChange('complemento', e.target.value)}
              className="w-full px-3 py-2 border border-gray-300 rounded-lg focus:ring-2 focus:ring-blue-500 focus:border-transparent dark:bg-gray-700 dark:border-gray-600 dark:text-white"
              placeholder="Apartamento, bloco, etc."
            />
          </div>
        </div>
      </div>
    </div>
  );

  const renderEtapa4 = () => {

    return (
      <div className="space-y-6">
        {!modoEdicao && (
          <div className="text-center mb-6">
            <h3 className="text-lg font-medium text-gray-900 dark:text-white">
              Cadastro do Usuário Administrador
            </h3>
            <p className="text-sm text-gray-600 dark:text-gray-400 mt-2">
              Este usuário terá acesso completo ao sistema do estabelecimento
            </p>
          </div>
        )}

        {modoEdicao && (
          <div className="text-center mb-6">
            <h3 className="text-lg font-medium text-gray-900 dark:text-white">
              Dados do Usuário Administrador
            </h3>
            <p className="text-sm text-gray-600 dark:text-gray-400 mt-2">
              Informações do usuário administrador do estabelecimento
            </p>
          </div>
        )}

        <div className="grid grid-cols-1 md:grid-cols-2 gap-6">
          <div>
            <label className="block text-sm font-medium text-gray-700 dark:text-gray-300 mb-2">
              Nome do Usuário Administrador *
            </label>
            <div className="relative">
              <User className="absolute left-3 top-1/2 transform -translate-y-1/2 text-gray-400" size={16} />
              <input
                type="text"
                value={formData.nome}
                onChange={!modoEdicao ? (e) => handleInputChange('nome', e.target.value) : undefined}
                className={`w-full pl-10 pr-3 py-2 border border-gray-300 rounded-lg ${
                  modoEdicao 
                    ? 'bg-gray-100 dark:bg-gray-600 dark:border-gray-600 dark:text-white cursor-not-allowed' 
                    : 'dark:bg-gray-700 dark:border-gray-600 dark:text-white'
                }`}
                placeholder="Nome do estabelecimento"
                readOnly={modoEdicao}
                disabled={modoEdicao}
              />
            </div>
          </div>

          <div>
            <label className="block text-sm font-medium text-gray-700 dark:text-gray-300 mb-2">
              Email *
            </label>
            <div className="relative">
              <Mail className="absolute left-3 top-1/2 transform -translate-y-1/2 text-gray-400" size={16} />
              <input
                type="email"
                value={formData.email}
                onChange={!modoEdicao ? (e) => handleInputChange('email', e.target.value) : undefined}
                className={`w-full pl-10 pr-3 py-2 border border-gray-300 rounded-lg ${
                  modoEdicao 
                    ? 'bg-gray-100 dark:bg-gray-600 dark:border-gray-600 dark:text-white cursor-not-allowed' 
                    : 'dark:bg-gray-700 dark:border-gray-600 dark:text-white'
                }`}
                placeholder="Email do estabelecimento"
                readOnly={modoEdicao}
              />
            </div>
          </div>
        </div>

        <div className="grid grid-cols-1 md:grid-cols-3 gap-6">
          <div>
            <label className="block text-sm font-medium text-gray-700 dark:text-gray-300 mb-2">
              WhatsApp
            </label>
            <div className="relative">
              <Phone className="absolute left-3 top-1/2 transform -translate-y-1/2 text-gray-400" size={16} />
              <input
                type="text"
                value={formData.telefone}
                onChange={!modoEdicao ? (e) => handleInputChange('telefone', e.target.value) : undefined}
                className={`w-full pl-10 pr-3 py-2 border border-gray-300 rounded-lg ${
                  modoEdicao 
                    ? 'bg-gray-100 dark:bg-gray-600 dark:border-gray-600 dark:text-white cursor-not-allowed' 
                    : 'dark:bg-gray-700 dark:border-gray-600 dark:text-white'
                }`}
                placeholder="WhatsApp do estabelecimento"
                readOnly={modoEdicao}
              />
            </div>
          </div>

          <div>
            <label className="block text-sm font-medium text-gray-700 dark:text-gray-300 mb-2">
              Senha *
            </label>
            <div className="relative">
              <input
                type={mostrarSenha ? 'text' : 'password'}
                value={formData.usuario_senha}
                onChange={(e) => handleInputChange('usuario_senha', e.target.value)}
                className={`w-full px-3 py-2 pr-10 border rounded-lg focus:ring-2 focus:ring-blue-500 focus:border-transparent dark:bg-gray-700 dark:border-gray-600 dark:text-white ${
                  errors.usuario_senha ? 'border-red-500' : 'border-gray-300'
                }`}
                placeholder="Digite a senha"
              />
              <button
                type="button"
                onClick={() => setMostrarSenha(!mostrarSenha)}
                className="absolute right-3 top-1/2 transform -translate-y-1/2 text-gray-400 hover:text-gray-600"
              >
                {mostrarSenha ? <EyeOff size={16} /> : <Eye size={16} />}
              </button>
            </div>
            {errors.usuario_senha && (
              <p className="mt-1 text-sm text-red-600">{errors.usuario_senha}</p>
            )}
          </div>

          <div>
            <label className="block text-sm font-medium text-gray-700 dark:text-gray-300 mb-2">
              Confirmar Senha *
            </label>
            <div className="relative">
              <input
                type={mostrarConfirmarSenha ? 'text' : 'password'}
                value={formData.usuario_confirmar_senha}
                onChange={(e) => handleInputChange('usuario_confirmar_senha', e.target.value)}
                className={`w-full px-3 py-2 pr-10 border rounded-lg focus:ring-2 focus:ring-blue-500 focus:border-transparent dark:bg-gray-700 dark:border-gray-600 dark:text-white ${
                  errors.usuario_confirmar_senha ? 'border-red-500' : 'border-gray-300'
                }`}
                placeholder="Confirme a senha"
              />
              <button
                type="button"
                onClick={() => setMostrarConfirmarSenha(!mostrarConfirmarSenha)}
                className="absolute right-3 top-1/2 transform -translate-y-1/2 text-gray-400 hover:text-gray-600"
              >
                {mostrarConfirmarSenha ? <EyeOff size={16} /> : <Eye size={16} />}
              </button>
            </div>
            {errors.usuario_confirmar_senha && (
              <p className="mt-1 text-sm text-red-600">{errors.usuario_confirmar_senha}</p>
            )}
          </div>
        </div>
      </div>
    );
  };

  const renderEtapa2 = () => (
    <div className="space-y-6">
      <div className="grid grid-cols-1 md:grid-cols-2 gap-6">
        <div>
          <label className="block text-sm font-medium text-gray-700 dark:text-gray-300 mb-2">
            Nome do Proprietário
          </label>
          <input
            type="text"
            value={formData.nome_proprietario}
            onChange={(e) => handleInputChange('nome_proprietario', e.target.value)}
            className="w-full px-3 py-2 border border-gray-300 rounded-lg focus:ring-2 focus:ring-blue-500 focus:border-transparent dark:bg-gray-700 dark:border-gray-600 dark:text-white"
            placeholder="Nome completo do proprietário"
          />
        </div>

        <div>
          <label className="block text-sm font-medium text-gray-700 dark:text-gray-300 mb-2">
            WhatsApp do Proprietário
          </label>
          <input
            type="text"
            value={formData.whatsapp_proprietario}
            onChange={(e) => handleInputChange('whatsapp_proprietario', e.target.value)}
            className="w-full px-3 py-2 border border-gray-300 rounded-lg focus:ring-2 focus:ring-blue-500 focus:border-transparent dark:bg-gray-700 dark:border-gray-600 dark:text-white"
            placeholder="(00) 00000-0000"
          />
        </div>

        <div>
          <label className="block text-sm font-medium text-gray-700 dark:text-gray-300 mb-2">
            WhatsApp da Cozinha
          </label>
          <input
            type="text"
            value={formData.whatsapp_cozinha}
            onChange={(e) => handleInputChange('whatsapp_cozinha', e.target.value)}
            className="w-full px-3 py-2 border border-gray-300 rounded-lg focus:ring-2 focus:ring-blue-500 focus:border-transparent dark:bg-gray-700 dark:border-gray-600 dark:text-white"
            placeholder="(00) 00000-0000"
          />
        </div>

        <div>
          <label className="block text-sm font-medium text-gray-700 dark:text-gray-300 mb-2">
            Nome do Atendente IA
          </label>
          <input
            type="text"
            value={formData.nome_atendente_ia}
            onChange={(e) => handleInputChange('nome_atendente_ia', e.target.value)}
            className="w-full px-3 py-2 border border-gray-300 rounded-lg focus:ring-2 focus:ring-blue-500 focus:border-transparent dark:bg-gray-700 dark:border-gray-600 dark:text-white"
            placeholder="Nome do atendente virtual"
          />
        </div>

        <div>
          <label className="block text-sm font-medium text-gray-700 dark:text-gray-300 mb-2">
            WhatsApp do Atendente IA
          </label>
          <input
            type="text"
            value={formData.whatsapp_atendente_ia}
            onChange={(e) => handleInputChange('whatsapp_atendente_ia', e.target.value)}
            className="w-full px-3 py-2 border border-gray-300 rounded-lg focus:ring-2 focus:ring-blue-500 focus:border-transparent dark:bg-gray-700 dark:border-gray-600 dark:text-white"
            placeholder="(00) 00000-0000"
          />
        </div>
      </div>
    </div>
  );

  const renderEtapa3 = () => (
    <div className="space-y-6">
      <div className="bg-blue-50 dark:bg-blue-900/20 border border-blue-200 dark:border-blue-700 rounded-lg p-4 mb-6">
        <div className="flex items-center">
          <Wifi className="h-5 w-5 text-blue-400 mr-2" />
          <p className="text-sm text-blue-800 dark:text-blue-200">
            <strong>Configuração WhatsApp:</strong> Estes campos são opcionais e podem ser preenchidos posteriormente.
          </p>
        </div>
      </div>

      <div className="grid grid-cols-1 gap-6">
        <div>
          <label className="block text-sm font-medium text-gray-700 dark:text-gray-300 mb-2">
            Instance
          </label>
          <input
            type="text"
            value={formData.instance}
            onChange={(e) => handleInputChange('instance', e.target.value)}
            className="w-full px-3 py-2 border border-gray-300 rounded-lg focus:ring-2 focus:ring-blue-500 focus:border-transparent dark:bg-gray-700 dark:border-gray-600 dark:text-white"
            placeholder="Nome da instância WhatsApp"
          />
        </div>

        <div>
          <label className="block text-sm font-medium text-gray-700 dark:text-gray-300 mb-2">
            Server URL
          </label>
          <input
            type="url"
            value={formData.serverurl}
            onChange={(e) => handleInputChange('serverurl', e.target.value)}
            className="w-full px-3 py-2 border border-gray-300 rounded-lg focus:ring-2 focus:ring-blue-500 focus:border-transparent dark:bg-gray-700 dark:border-gray-600 dark:text-white"
            placeholder="https://api.exemplo.com"
          />
        </div>

        <div>
          <label className="block text-sm font-medium text-gray-700 dark:text-gray-300 mb-2">
            API Key
          </label>
          <input
            type="password"
            value={formData.apikey}
            onChange={(e) => handleInputChange('apikey', e.target.value)}
            className="w-full px-3 py-2 border border-gray-300 rounded-lg focus:ring-2 focus:ring-blue-500 focus:border-transparent dark:bg-gray-700 dark:border-gray-600 dark:text-white"
            placeholder="Chave de API do WhatsApp"
          />
        </div>
      </div>
    </div>
  );

  return (
    <div className="bg-white dark:bg-gray-800 rounded-lg shadow-sm border border-gray-200 dark:border-gray-700">
      {/* Cabeçalho com indicador de etapas */}
      <div className="px-6 py-4 border-b border-gray-200 dark:border-gray-700">
        <h2 className="text-xl font-semibold text-gray-900 dark:text-white mb-4">
          Cadastrar Estabelecimento
        </h2>
        
        <div className="flex items-center justify-between">
          {etapas.map((etapa, index) => {
            const Icone = etapa.icone;
            const isAtiva = etapaAtual === etapa.numero;
            const isConcluida = etapaAtual > etapa.numero;
            
            return (
              <div key={etapa.numero} className="flex items-center">
                <div className={`flex items-center justify-center w-10 h-10 rounded-full border-2 ${
                  isAtiva 
                    ? 'border-blue-500 bg-blue-500 text-white' 
                    : isConcluida 
                    ? 'border-green-500 bg-green-500 text-white'
                    : 'border-gray-300 bg-white text-gray-500 dark:bg-gray-700 dark:border-gray-600'
                }`}>
                  <Icone size={20} />
                </div>
                <div className="ml-3">
                  <p className={`text-sm font-medium ${
                    isAtiva ? 'text-blue-600 dark:text-blue-400' : 'text-gray-500 dark:text-gray-400'
                  }`}>
                    Etapa {etapa.numero}
                  </p>
                  <p className={`text-xs ${
                    isAtiva ? 'text-blue-600 dark:text-blue-400' : 'text-gray-500 dark:text-gray-400'
                  }`}>
                    {etapa.titulo}
                  </p>
                </div>
                
                {index < etapas.length - 1 && (
                  <div className={`flex-1 h-0.5 mx-4 ${
                    isConcluida ? 'bg-green-500' : 'bg-gray-300 dark:bg-gray-600'
                  }`} />
                )}
              </div>
            );
          })}
        </div>
      </div>

      {/* Conteúdo do formulário */}
      <form onSubmit={handleSubmit} className="p-6">
        {etapaAtual === 1 && renderEtapa1()}
        {etapaAtual === 2 && renderEtapa2()}
        {etapaAtual === 3 && renderEtapa3()}
        {etapaAtual === 4 && renderEtapa4()}

        {/* Botões de navegação */}
        <div className="flex justify-between items-center mt-8 pt-6 border-t border-gray-200 dark:border-gray-700">
          <div>
            {etapaAtual > 1 && (
              <button
                type="button"
                onClick={etapaAnterior}
                className="px-4 py-2 text-sm font-medium text-gray-700 bg-white border border-gray-300 rounded-lg hover:bg-gray-50 focus:ring-2 focus:ring-blue-500 focus:border-transparent dark:bg-gray-700 dark:text-gray-300 dark:border-gray-600 dark:hover:bg-gray-600"
                disabled={loading}
              >
                Anterior
              </button>
            )}
          </div>

          <div className="flex space-x-3">
            {onCancel && (
              <button
                type="button"
                onClick={onCancel}
                className="px-4 py-2 text-sm font-medium text-gray-700 bg-white border border-gray-300 rounded-lg hover:bg-gray-50 focus:ring-2 focus:ring-blue-500 focus:border-transparent dark:bg-gray-700 dark:text-gray-300 dark:border-gray-600 dark:hover:bg-gray-600"
                disabled={loading}
              >
                <X size={16} className="mr-2" />
                Cancelar
              </button>
            )}
            
            <button
              type="submit"
              disabled={loading}
              className="px-4 py-2 text-sm font-medium text-white border border-transparent rounded-lg focus:ring-2 focus:ring-green-500 focus:border-transparent disabled:opacity-50 disabled:cursor-not-allowed flex items-center"
              style={{ backgroundColor: '#00A63E' }}
              onMouseEnter={(e) => {
                if (!loading) {
                  e.currentTarget.style.backgroundColor = '#008A36';
                }
              }}
              onMouseLeave={(e) => {
                if (!loading) {
                  e.currentTarget.style.backgroundColor = '#00A63E';
                }
              }}
            >
              {loading ? (
                <>
                  <div className="animate-spin rounded-full h-4 w-4 border-b-2 border-white mr-2"></div>
                  Salvando...
                </>
              ) : (
                <>
                  {(modoEdicao && etapaAtual < 4) || (!modoEdicao && etapaAtual < 4) ? (
                    'Próximo'
                  ) : (
                    <>
                      <Save size={16} className="mr-2" />
                      {modoEdicao ? 'Atualizar' : 'Cadastrar'}
                    </>
                  )}
                </>
              )}
            </button>
          </div>
        </div>
      </form>
    </div>
  );
}