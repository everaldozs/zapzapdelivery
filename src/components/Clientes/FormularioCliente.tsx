'use client';

import React, { useEffect, useState } from 'react';
import { useToast } from '@/contexts/ToastContext';
import { useAuth } from '@/contexts/AuthContext';

type Endereco = {
  endereco: string;
  numero?: string;
  bairro?: string;
  cidade?: string;
  uf?: string;
  cep?: string;
  complemento?: string;
  principal?: boolean;
};

type ClienteForm = {
  nome: string;
  sobrenome?: string;
  cpf: string;
  telefone?: string;
  email?: string;
  enderecos: Endereco[];
};

interface Props {
  onSucesso?: () => void;
  onCancelar?: () => void;
  cliente?: any;
}

const UF_OPTIONS = [
  'AC','AL','AP','AM','BA','CE','DF','ES','GO','MA','MT','MS','MG','PA','PB','PR','PE','PI','RJ','RN','RS','RO','RR','SC','SP','SE','TO'
];

export default function FormularioCliente({ onSucesso, onCancelar, cliente }: Props) {
  const { showSuccess, showError, showInfo } = useToast();
  const { usuario } = useAuth();
  const [step, setStep] = useState<1 | 2 | 3>(1);
  const [loading, setLoading] = useState(false);
  const [form, setForm] = useState<ClienteForm>({
    nome: cliente?.nome || '',
    sobrenome: cliente?.sobrenome || '',
    cpf: cliente?.cpf || '',
    telefone: cliente?.telefone || '',
    email: cliente?.email || '',
    enderecos: cliente?.clientes_enderecos?.length ? cliente.clientes_enderecos.map((e: any) => ({
      endereco: e.endereco || '',
      numero: e.numero || '',
      bairro: e.bairro || '',
      cidade: e.cidade || '',
      uf: e.uf || undefined,
      cep: e.cep || '',
      complemento: e.complemento || '',
      principal: !!e.principal,
    })) : [
      { endereco: '', numero: '', bairro: '', cidade: '', uf: undefined, cep: '', complemento: '', principal: true }
    ]
  });

  // Estados da etapa 3 (Usuário)
  const [usuarioForm, setUsuarioForm] = useState({
    nome: '',
    sobrenome: '',
    email: '',
    whatsapp: '',
    senha: '',
    confirmarSenha: '',
    codigo_tipo_usuario: '',
    codigo_estabelecimento: usuario?.codigo_estabelecimento || null as number | null,
  });
  const [tiposUsuarios, setTiposUsuarios] = useState<Array<{ codigo: any; tipo: string }>>([]);
  const [mostrarSenha, setMostrarSenha] = useState(false);
  const [mostrarConfirmarSenha, setMostrarConfirmarSenha] = useState(false);
  const [userErrors, setUserErrors] = useState<{ [k: string]: string }>({});

  useEffect(() => {
    (async () => {
      try {
        const resp = await fetch('/api/tipos-usuarios', { credentials: 'include' });
        if (resp.ok) {
          const data = await resp.json();
          let tipos = data.tipos || [];
          if (usuario?.tipo_usuario === 'estabelecimento') {
            tipos = tipos.filter((t: any) => t.tipo === 'cliente' || t.tipo === 'atendente');
          }
          setTiposUsuarios(tipos);
          const tipoCliente = tipos.find((t: any) => t.tipo === 'cliente');
          if (tipoCliente) {
            setUsuarioForm(prev => ({ ...prev, codigo_tipo_usuario: tipoCliente.codigo }));
          }
        }
      } catch (e) {
        console.error('Erro ao carregar tipos de usuários:', e);
      }
    })();

    if (usuario?.codigo_estabelecimento) {
      setUsuarioForm(prev => ({ ...prev, codigo_estabelecimento: usuario.codigo_estabelecimento! }));
    }
  }, [usuario]);

  // Atualizar dados do usuário quando os dados do cliente mudarem
  useEffect(() => {
    setUsuarioForm(prev => ({
      ...prev,
      nome: form.nome,
      sobrenome: form.sobrenome,
      email: form.email,
      whatsapp: form.telefone
    }));
  }, [form.nome, form.sobrenome, form.email, form.telefone]);

  const validarCPF = (cpf: string) => {
    const clean = cpf.replace(/\D/g, '');
    return clean.length === 11; // validação simples
  };

  const validarStep1 = () => {
    if (!form.nome || form.nome.trim().length < 2) {
      showError('Nome inválido', 'Informe um nome com ao menos 2 caracteres.');
      return false;
    }
    if (!form.cpf || !validarCPF(form.cpf)) {
      showError('CPF inválido', 'Informe um CPF com 11 dígitos.');
      return false;
    }
    return true;
  };

  const handleUsuarioChange = (e: React.ChangeEvent<HTMLInputElement | HTMLSelectElement>) => {
    const { name, value } = e.target;
    setUsuarioForm(prev => ({ ...prev, [name]: value }));
    if (userErrors[name]) {
      setUserErrors(prev => ({ ...prev, [name]: '' }));
    }
  };

  const handleSubmitComUsuario = async () => {
    if (!validarStep1() || !validarStep2() || !validarUsuario()) return;
    setLoading(true);
    try {
      const isEdicao = !!cliente?.codigo;
      const url = isEdicao ? `/api/clientes/${cliente.codigo}` : '/api/clientes';
      const method = isEdicao ? 'PUT' : 'POST';

      const payload: any = {
        nome: form.nome.trim(),
        sobrenome: form.sobrenome?.trim() || null,
        cpf: form.cpf.replace(/\D/g, ''),
        telefone: form.telefone?.trim() || null,
        email: form.email?.trim() || null,
        enderecos: form.enderecos.map(e => ({
          endereco: e.endereco?.trim(),
          numero: e.numero?.trim() || null,
          bairro: e.bairro?.trim() || null,
          cidade: e.cidade?.trim() || null,
          uf: e.uf || null,
          cep: e.cep?.replace(/\D/g, '') || null,
          complemento: e.complemento?.trim() || null,
          principal: !!e.principal
        }))
      };
      if (isEdicao) payload.codigo = cliente.codigo;

      const response = await fetch(url, {
        method,
        headers: { 'Content-Type': 'application/json' },
        credentials: 'include',
        body: JSON.stringify(payload)
      });
      const data = await response.json();
      if (!response.ok) {
        showError(isEdicao ? 'Erro ao atualizar' : 'Erro ao cadastrar', data.message || 'Verifique os dados e tente novamente.');
        setLoading(false);
        return;
      }

      const userPayload: any = {
        nome: usuarioForm.nome.trim(),
        sobrenome: usuarioForm.sobrenome?.trim() || null,
        email: usuarioForm.email.toLowerCase().trim(),
        whatsapp: usuarioForm.whatsapp?.replace(/\D/g, '') || null,
        senha: usuarioForm.senha,
        codigo_tipo_usuario: usuarioForm.codigo_tipo_usuario,
        codigo_estabelecimento: usuarioForm.codigo_estabelecimento || null,
        status: 'ativo'
      };

      const userResp = await fetch('/api/usuarios', {
        method: 'POST',
        headers: { 'Content-Type': 'application/json' },
        credentials: 'include',
        body: JSON.stringify(userPayload)
      });
      const userData = await userResp.json();

      if (userResp.ok && userData.success) {
        showSuccess(isEdicao ? 'Cliente atualizado e usuário criado com sucesso' : 'Cliente e usuário criados com sucesso');
        if (onSucesso) onSucesso();
        setForm({ nome: '', sobrenome: '', cpf: '', telefone: '', email: '', enderecos: [{ endereco: '', principal: true }] });
        setUsuarioForm({ nome: '', sobrenome: '', email: '', whatsapp: '', senha: '', confirmarSenha: '', codigo_tipo_usuario: usuarioForm.codigo_tipo_usuario, codigo_estabelecimento: usuario?.codigo_estabelecimento || null });
        setStep(1);
      } else {
        showError('Cliente salvo, mas houve erro ao criar usuário', userData.message || userData.error || 'Verifique os dados do usuário.');
      }
    } catch (error) {
      console.error('Erro ao salvar cliente e criar usuário:', error);
      showError('Erro inesperado', 'Não foi possível salvar cliente e usuário.');
    } finally {
      setLoading(false);
    }
  };

  // Guard de acesso
  const temPermissao = usuario?.tipo_usuario === 'admin' || usuario?.tipo_usuario === 'administrador' || usuario?.tipo_usuario === 'estabelecimento';
  if (!temPermissao) {
    return (
      <div className="max-w-5xl mx-auto">
        <div className="bg-white rounded-lg shadow p-6">
          <h2 className="text-xl font-semibold text-gray-800 mb-4">Acesso Negado</h2>
          <p className="text-gray-700">Você não tem permissão para acessar o cadastro de clientes.</p>
        </div>
      </div>
    );
  }

  const validarUsuario = () => {
    const errs: { [k: string]: string } = {};
    
    // Nome e email são obrigatórios, mas agora vêm automaticamente do cliente
    if (!usuarioForm.nome.trim()) {
      errs.nome = 'Nome é obrigatório (preencha no Bloco 1)';
    }
    if (!usuarioForm.email.trim()) {
      errs.email = 'Email é obrigatório (preencha no Bloco 1)';
    } else if (!/^[^\s@]+@[^\s@]+\.[^\s@]+$/.test(usuarioForm.email)) {
      errs.email = 'Email inválido (corrija no Bloco 1)';
    }
    
    if (!usuarioForm.senha) {
      errs.senha = 'Senha é obrigatória';
    } else if (usuarioForm.senha.length < 6) {
      errs.senha = 'Senha deve ter pelo menos 6 caracteres';
    }
    
    if (!usuarioForm.confirmarSenha) {
      errs.confirmarSenha = 'Confirmação de senha é obrigatória';
    } else if (usuarioForm.senha !== usuarioForm.confirmarSenha) {
      errs.confirmarSenha = 'Senhas não coincidem';
    }
    
    if (!usuarioForm.codigo_tipo_usuario) {
      errs.codigo_tipo_usuario = 'Tipo de usuário é obrigatório';
    }
    
    setUserErrors(errs);
    return Object.keys(errs).length === 0;
  };

  const validarStep2 = () => {
    if (!form.enderecos || form.enderecos.length === 0) {
      showError('Endereço obrigatório', 'Inclua ao menos um endereço.');
      return false;
    }
    // endereço principal único e obrigatório
    const principais = form.enderecos.filter(e => e.principal);
    if (principais.length !== 1) {
      showError('Seleção de principal', 'Marque exatamente um endereço como principal.');
      return false;
    }
    // validar campos mínimos
    for (const e of form.enderecos) {
      if (!e.endereco || e.endereco.trim().length < 3) {
        showError('Endereço inválido', 'Preencha o campo endereço com ao menos 3 caracteres.');
        return false;
      }
      if (e.uf && !UF_OPTIONS.includes(e.uf)) {
        showError('UF inválida', 'Selecione uma UF válida.');
        return false;
      }
    }
    return true;
  };

  const setEnderecoField = (index: number, field: keyof Endereco, value: any) => {
    setForm(prev => {
      const enderecos = [...prev.enderecos];
      enderecos[index] = { ...enderecos[index], [field]: value };
      return { ...prev, enderecos };
    });
  };

  const adicionarEndereco = () => {
    setForm(prev => ({
      ...prev,
      enderecos: [...prev.enderecos, { endereco: '', principal: false }]
    }));
    showInfo('Endereço adicionado');
  };

  const removerEndereco = (index: number) => {
    setForm(prev => {
      const enderecos = prev.enderecos.filter((_, i) => i !== index);
      // garantir um principal
      if (!enderecos.some(e => e.principal) && enderecos.length > 0) {
        enderecos[0].principal = true;
      }
      return { ...prev, enderecos };
    });
  };

  const marcarPrincipal = (index: number) => {
    setForm(prev => ({
      ...prev,
      enderecos: prev.enderecos.map((e, i) => ({ ...e, principal: i === index }))
    }));
  };

  const handleSubmit = async () => {
    if (!validarStep1() || !validarStep2()) return;
    setLoading(true);

    try {
      const isEdicao = !!cliente?.codigo;
      const url = isEdicao ? `/api/clientes/${cliente.codigo}` : '/api/clientes';
      const method = isEdicao ? 'PUT' : 'POST';

      const payload: any = {
        nome: form.nome.trim(),
        sobrenome: form.sobrenome?.trim() || null,
        cpf: form.cpf.replace(/\D/g, ''),
        telefone: form.telefone?.trim() || null,
        email: form.email?.trim() || null,
        enderecos: form.enderecos.map(e => ({
          endereco: e.endereco?.trim(),
          numero: e.numero?.trim() || null,
          bairro: e.bairro?.trim() || null,
          cidade: e.cidade?.trim() || null,
          uf: e.uf || null,
          cep: e.cep?.replace(/\D/g, '') || null,
          complemento: e.complemento?.trim() || null,
          principal: !!e.principal
        }))
      };

      if (isEdicao) {
        payload.codigo = cliente.codigo;
      }

      const response = await fetch(url, {
        method,
        headers: { 'Content-Type': 'application/json' },
        credentials: 'include',
        body: JSON.stringify(payload)
      });

      const data = await response.json();
      if (response.ok) {
        showSuccess(isEdicao ? 'Cliente atualizado com sucesso' : 'Cliente cadastrado com sucesso');
        if (onSucesso) onSucesso();
        // reset para novo cadastro
        setForm({ nome: '', sobrenome: '', cpf: '', telefone: '', email: '', enderecos: [{ endereco: '', principal: true }] });
        setStep(1);
      } else {
        showError(isEdicao ? 'Erro ao atualizar' : 'Erro ao cadastrar', data.message || 'Verifique os dados e tente novamente.');
      }
    } catch (error) {
      console.error('Erro no cadastro/edição de cliente:', error);
      showError('Erro inesperado', 'Não foi possível salvar o cliente.');
    } finally {
      setLoading(false);
    }
  };

  return (
    <div className="max-w-5xl mx-auto">
      <div className="bg-white rounded-lg shadow p-6">
        <h2 className="text-xl font-semibold text-gray-800 mb-4">{cliente?.codigo ? 'Editar Cliente' : 'Cadastro de Clientes'}</h2>

        {/* Navegação de passos */}
        <div className="flex items-center gap-4 mb-6">
          <button
            className={`px-4 py-2 rounded ${step === 1 ? 'bg-green-600 text-white' : 'bg-gray-100 text-gray-700'}`}
            onClick={() => setStep(1)}
          >
            Bloco 1: Dados do Cliente
          </button>
          <button
            className={`px-4 py-2 rounded ${step === 2 ? 'bg-green-600 text-white' : 'bg-gray-100 text-gray-700'}`}
            onClick={() => setStep(2)}
          >
            Bloco 2: Endereços
          </button>
          <button
            className={`px-4 py-2 rounded ${step === 3 ? 'bg-green-600 text-white' : 'bg-gray-100 text-gray-700'}`}
            onClick={() => setStep(3)}
          >
            Bloco 3: Usuário
          </button>
        </div>

        {step === 1 && (
          <div className="grid grid-cols-1 md:grid-cols-2 gap-4">
            <div>
              <label className="block text-sm text-gray-700 mb-1">Nome *</label>
              <input
                type="text"
                value={form.nome}
                onChange={e => setForm({ ...form, nome: e.target.value })}
                className="w-full border rounded px-3 py-2 focus:outline-none focus:ring-2 focus:ring-green-500"
              />
            </div>
            <div>
              <label className="block text-sm text-gray-700 mb-1">Sobrenome</label>
              <input
                type="text"
                value={form.sobrenome}
                onChange={e => setForm({ ...form, sobrenome: e.target.value })}
                className="w-full border rounded px-3 py-2 focus:outline-none focus:ring-2 focus:ring-green-500"
              />
            </div>
            <div>
              <label className="block text-sm text-gray-700 mb-1">CPF *</label>
              <input
                type="text"
                value={form.cpf}
                onChange={e => setForm({ ...form, cpf: e.target.value })}
                placeholder="000.000.000-00"
                className="w-full border rounded px-3 py-2 focus:outline-none focus:ring-2 focus:ring-green-500"
              />
            </div>
            <div>
              <label className="block text-sm text-gray-700 mb-1">Telefone</label>
              <input
                type="text"
                value={form.telefone}
                onChange={e => setForm({ ...form, telefone: e.target.value })}
                placeholder="(00) 00000-0000"
                className="w-full border rounded px-3 py-2 focus:outline-none focus:ring-2 focus:ring-green-500"
              />
            </div>
            <div className="md:col-span-2">
              <label className="block text-sm text-gray-700 mb-1">Email</label>
              <input
                type="email"
                value={form.email}
                onChange={e => setForm({ ...form, email: e.target.value })}
                className="w-full border rounded px-3 py-2 focus:outline-none focus:ring-2 focus:ring-green-500"
              />
            </div>
          </div>
        )}

        {step === 3 && (
          <div className="grid grid-cols-1 md:grid-cols-2 gap-4">
            <div>
              <label className="block text-sm text-gray-700 mb-1">Nome *</label>
              <input
                type="text"
                name="nome"
                value={usuarioForm.nome}
                readOnly
                className="w-full border rounded px-3 py-2 bg-gray-100 text-gray-600 cursor-not-allowed"
                title="Este campo é preenchido automaticamente com os dados do cliente"
              />
              <p className="text-xs text-gray-500 mt-1">Preenchido automaticamente do Bloco 1</p>
            </div>
            <div>
              <label className="block text-sm text-gray-700 mb-1">Sobrenome</label>
              <input
                type="text"
                name="sobrenome"
                value={usuarioForm.sobrenome}
                readOnly
                className="w-full border rounded px-3 py-2 bg-gray-100 text-gray-600 cursor-not-allowed"
                title="Este campo é preenchido automaticamente com os dados do cliente"
              />
              <p className="text-xs text-gray-500 mt-1">Preenchido automaticamente do Bloco 1</p>
            </div>
            <div>
              <label className="block text-sm text-gray-700 mb-1">Email *</label>
              <input
                type="email"
                name="email"
                value={usuarioForm.email}
                readOnly
                className="w-full border rounded px-3 py-2 bg-gray-100 text-gray-600 cursor-not-allowed"
                title="Este campo é preenchido automaticamente com os dados do cliente"
              />
              <p className="text-xs text-gray-500 mt-1">Preenchido automaticamente do Bloco 1</p>
            </div>
            <div>
              <label className="block text-sm text-gray-700 mb-1">WhatsApp</label>
              <input
                type="text"
                name="whatsapp"
                value={usuarioForm.whatsapp}
                readOnly
                className="w-full border rounded px-3 py-2 bg-gray-100 text-gray-600 cursor-not-allowed"
                title="Este campo é preenchido automaticamente com os dados do cliente (telefone)"
              />
              <p className="text-xs text-gray-500 mt-1">Preenchido automaticamente do Bloco 1 (telefone)</p>
            </div>
            <div>
              <label className="block text-sm text-gray-700 mb-1">Senha *</label>
              <div className="flex items-center gap-2">
                <input
                  type={mostrarSenha ? 'text' : 'password'}
                  name="senha"
                  value={usuarioForm.senha}
                  onChange={handleUsuarioChange}
                  className={`w-full border rounded px-3 py-2 focus:outline-none focus:ring-2 focus:ring-green-500 ${userErrors.senha ? 'border-red-500' : ''}`}
                />
                <button type="button" className="text-sm text-gray-600" onClick={() => setMostrarSenha(s => !s)}>
                  {mostrarSenha ? 'Ocultar' : 'Mostrar'}
                </button>
              </div>
              {userErrors.senha && <p className="text-red-500 text-sm mt-1">{userErrors.senha}</p>}
            </div>
            <div>
              <label className="block text-sm text-gray-700 mb-1">Confirmar Senha *</label>
              <div className="flex items-center gap-2">
                <input
                  type={mostrarConfirmarSenha ? 'text' : 'password'}
                  name="confirmarSenha"
                  value={usuarioForm.confirmarSenha}
                  onChange={handleUsuarioChange}
                  className={`w-full border rounded px-3 py-2 focus:outline-none focus:ring-2 focus:ring-green-500 ${userErrors.confirmarSenha ? 'border-red-500' : ''}`}
                />
                <button type="button" className="text-sm text-gray-600" onClick={() => setMostrarConfirmarSenha(s => !s)}>
                  {mostrarConfirmarSenha ? 'Ocultar' : 'Mostrar'}
                </button>
              </div>
              {userErrors.confirmarSenha && <p className="text-red-500 text-sm mt-1">{userErrors.confirmarSenha}</p>}
            </div>
            <div className="md:col-span-2">
              <label className="block text-sm text-gray-700 mb-1">Tipo de Usuário *</label>
              <select
                name="codigo_tipo_usuario"
                value={usuarioForm.codigo_tipo_usuario as any}
                onChange={handleUsuarioChange}
                className={`w-full border rounded px-3 py-2 focus:outline-none focus:ring-2 focus:ring-green-500 ${userErrors.codigo_tipo_usuario ? 'border-red-500' : ''}`}
              >
                <option value="">Selecione</option>
                {tiposUsuarios.map(t => (
                  <option key={t.codigo} value={t.codigo}>{t.tipo}</option>
                ))}
              </select>
              {userErrors.codigo_tipo_usuario && <p className="text-red-500 text-sm mt-1">{userErrors.codigo_tipo_usuario}</p>}
            </div>
          </div>
        )}

        {step === 2 && (
          <div>
            {form.enderecos.map((end, index) => (
              <div key={index} className="border rounded p-4 mb-4">
                <div className="flex items-center justify-between mb-3">
                  <span className="text-sm text-gray-600">Endereço {index + 1}</span>
                  <div className="flex items-center gap-3">
                    <label className="text-sm">
                      <input
                        type="checkbox"
                        checked={!!end.principal}
                        onChange={() => marcarPrincipal(index)}
                        className="mr-2"
                      />
                      Principal
                    </label>
                    {form.enderecos.length > 1 && (
                      <button
                        type="button"
                        className="text-sm text-red-600"
                        onClick={() => removerEndereco(index)}
                      >
                        Remover
                      </button>
                    )}
                  </div>
                </div>

                <div className="grid grid-cols-1 md:grid-cols-2 gap-4">
                  <div className="md:col-span-2">
                    <label className="block text-sm text-gray-700 mb-1">Endereço *</label>
                    <input
                      type="text"
                      value={end.endereco}
                      onChange={e => setEnderecoField(index, 'endereco', e.target.value)}
                      className="w-full border rounded px-3 py-2 focus:outline-none focus:ring-2 focus:ring-green-500"
                    />
                  </div>
                  <div>
                    <label className="block text-sm text-gray-700 mb-1">Número</label>
                    <input
                      type="text"
                      value={end.numero || ''}
                      onChange={e => setEnderecoField(index, 'numero', e.target.value)}
                      className="w-full border rounded px-3 py-2 focus:outline-none focus:ring-2 focus:ring-green-500"
                    />
                  </div>
                  <div>
                    <label className="block text-sm text-gray-700 mb-1">Bairro</label>
                    <input
                      type="text"
                      value={end.bairro || ''}
                      onChange={e => setEnderecoField(index, 'bairro', e.target.value)}
                      className="w-full border rounded px-3 py-2 focus:outline-none focus:ring-2 focus:ring-green-500"
                    />
                  </div>
                  <div>
                    <label className="block text-sm text-gray-700 mb-1">Cidade</label>
                    <input
                      type="text"
                      value={end.cidade || ''}
                      onChange={e => setEnderecoField(index, 'cidade', e.target.value)}
                      className="w-full border rounded px-3 py-2 focus:outline-none focus:ring-2 focus:ring-green-500"
                    />
                  </div>
                  <div>
                    <label className="block text-sm text-gray-700 mb-1">UF</label>
                    <select
                      value={end.uf || ''}
                      onChange={e => setEnderecoField(index, 'uf', e.target.value)}
                      className="w-full border rounded px-3 py-2 focus:outline-none focus:ring-2 focus:ring-green-500"
                    >
                      <option value="">Selecione</option>
                      {UF_OPTIONS.map(uf => (
                        <option key={uf} value={uf}>{uf}</option>
                      ))}
                    </select>
                  </div>
                  <div>
                    <label className="block text-sm text-gray-700 mb-1">CEP</label>
                    <input
                      type="text"
                      value={end.cep || ''}
                      onChange={e => setEnderecoField(index, 'cep', e.target.value)}
                      placeholder="00000-000"
                      className="w-full border rounded px-3 py-2 focus:outline-none focus:ring-2 focus:ring-green-500"
                    />
                  </div>
                  <div className="md:col-span-2">
                    <label className="block text-sm text-gray-700 mb-1">Complemento</label>
                    <input
                      type="text"
                      value={end.complemento || ''}
                      onChange={e => setEnderecoField(index, 'complemento', e.target.value)}
                      className="w-full border rounded px-3 py-2 focus:outline-none focus:ring-2 focus:ring-green-500"
                    />
                  </div>
                </div>
              </div>
            ))}

            <button
              type="button"
              onClick={adicionarEndereco}
              className="px-4 py-2 bg-gray-100 text-gray-700 rounded hover:bg-gray-200"
            >
              Adicionar Endereço
            </button>
          </div>
        )}

        <div className="flex items-center justify-between mt-6">
          <div className="flex items-center gap-3">
            {step > 1 && (
              <button
                type="button"
                onClick={() => setStep(step - 1)}
                className="px-4 py-2 bg-gray-100 text-gray-700 rounded hover:bg-gray-200"
              >
                Anterior
              </button>
            )}
          </div>
          <div className="flex items-center gap-3">
            {onCancelar && (
              <button
                type="button"
                onClick={onCancelar}
                className="px-4 py-2 bg-gray-100 text-gray-700 rounded hover:bg-gray-200"
              >
                Cancelar
              </button>
            )}
            {step === 1 && (
              <button
                type="button"
                onClick={() => { if (validarStep1()) setStep(2); }}
                className="px-4 py-2 bg-green-600 text-white rounded hover:bg-green-700"
              >
                Próximo
              </button>
            )}
            {step === 2 && (
              <button
                type="button"
                onClick={() => { if (validarStep2()) setStep(3); }}
                className="px-4 py-2 bg-green-600 text-white rounded hover:bg-green-700"
              >
                Próximo
              </button>
            )}
            {step === 3 && (
              <button
                type="button"
                onClick={handleSubmitComUsuario}
                disabled={loading}
                className={`px-4 py-2 rounded text-white ${loading ? 'bg-green-400' : 'bg-green-600 hover:bg-green-700'}`}
              >
                {loading ? 'Salvando...' : 'Salvar Cliente e Usuário'}
              </button>
            )}
          </div>
        </div>
      </div>
    </div>
  );
}