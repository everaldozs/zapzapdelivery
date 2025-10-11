'use client';

import React, { useState, useEffect } from 'react';
import { useAuth } from '@/contexts/AuthContext';
import { useToast } from '@/contexts/ToastContext';
import { ArrowLeft, Plus, Minus, ShoppingCart, User, Phone, MapPin, FileText, Search, CreditCard, Truck } from 'lucide-react';

interface Produto {
  codigo: string;
  nome_do_produto: string;
  nome?: string;
  descricao?: string;
  preco: number;
  categoria?: string;
}

interface Cliente {
  codigo: string;
  nome: string;
  sobrenome?: string;
  telefone?: string;
  email?: string;
  clientes_enderecos?: Array<{
    endereco: string;
    numero?: string;
    complemento?: string;
    bairro?: string;
    cidade?: string;
    uf?: string;
    cep?: string;
    principal: boolean;
  }>;
}

interface ItemPedido {
  codigo_produto: string;
  nome_produto: string;
  quantidade: number;
  preco_unitario: number;
  subtotal: number;
}

interface CadastrarPedidoProps {
  onVoltar?: () => void;
  onSuccess?: () => void;
  onCancel?: () => void;
}

export default function CadastrarPedido({ onVoltar, onSuccess, onCancel }: CadastrarPedidoProps) {
  const { usuario, loading: authLoading } = useAuth();
  const { showSuccess, showError, showWarning } = useToast();

  const [loading, setLoading] = useState(false);
  const [produtos, setProdutos] = useState<Produto[]>([]);
  const [clientes, setClientes] = useState<Cliente[]>([]);
  const [searchProduto, setSearchProduto] = useState('');
  const [searchCliente, setSearchCliente] = useState('');
  const [showProdutos, setShowProdutos] = useState(false);
  const [showClientes, setShowClientes] = useState(false);
  const [quantidadeProduto, setQuantidadeProduto] = useState<{[key: string]: number}>({});
  const [loadingProdutos, setLoadingProdutos] = useState(false);

  const [formData, setFormData] = useState({
    codigo_do_cliente: '',
    cliente_nome: '',
    forma_de_pagamento: 'dinheiro',
    forma_de_entrega: 'balcao',
    valor_entrega: 0,
    observacao: ''
  });

  const [itens, setItens] = useState<ItemPedido[]>([]);

  // Carregar clientes no início
  useEffect(() => {
    carregarClientes();
  }, []);

  // Buscar produtos em tempo real
  const buscarProdutos = async (termo: string) => {
    if (!termo.trim()) {
      setProdutos([]);
      return;
    }

    setLoadingProdutos(true);
    try {
      const response = await fetch(`/api/produtos?search=${encodeURIComponent(termo)}&limit=10`);
      const result = await response.json();
      
      if (result.success) {
        const produtosMapeados = (result.data || []).map((produto: any) => ({
          ...produto,
          nome: produto.nome_do_produto || produto.nome
        }));
        setProdutos(produtosMapeados);
      } else {
        setProdutos([]);
      }
    } catch (error) {
      console.error('Erro ao buscar produtos:', error);
      setProdutos([]);
    } finally {
      setLoadingProdutos(false);
    }
  };

  // Debounce para busca de produtos
  useEffect(() => {
    const timer = setTimeout(() => {
      if (searchProduto) {
        buscarProdutos(searchProduto);
        setShowProdutos(true);
      } else {
        setProdutos([]);
        setShowProdutos(false);
      }
    }, 300);

    return () => clearTimeout(timer);
  }, [searchProduto]);

  const carregarClientes = async () => {
    try {
      const response = await fetch('/api/clientes');
      const result = await response.json();
      
      if (response.ok && result.clientes) {
        setClientes(result.clientes || []);
      } else {
        console.error('Erro na resposta da API:', result);
        setClientes([]);
      }
    } catch (error) {
      console.error('Erro ao carregar clientes:', error);
      setClientes([]);
    }
  };

  const produtosFiltrados = produtos.filter(produto =>
    produto.nome?.toLowerCase().includes(searchProduto.toLowerCase()) ||
    produto.categoria?.toLowerCase().includes(searchProduto.toLowerCase())
  );

  // Função para calcular similaridade entre strings (algoritmo de Levenshtein simplificado)
  const calcularSimilaridade = (str1: string, str2: string): number => {
    const s1 = str1.toLowerCase().trim();
    const s2 = str2.toLowerCase().trim();
    
    if (s1 === s2) return 1;
    if (s1.length === 0 || s2.length === 0) return 0;
    
    // Verifica se uma string contém a outra
    if (s1.includes(s2) || s2.includes(s1)) return 0.8;
    
    // Calcula distância de Levenshtein simplificada
    const matrix = [];
    for (let i = 0; i <= s2.length; i++) {
      matrix[i] = [i];
    }
    for (let j = 0; j <= s1.length; j++) {
      matrix[0][j] = j;
    }
    
    for (let i = 1; i <= s2.length; i++) {
      for (let j = 1; j <= s1.length; j++) {
        if (s2.charAt(i - 1) === s1.charAt(j - 1)) {
          matrix[i][j] = matrix[i - 1][j - 1];
        } else {
          matrix[i][j] = Math.min(
            matrix[i - 1][j - 1] + 1,
            matrix[i][j - 1] + 1,
            matrix[i - 1][j] + 1
          );
        }
      }
    }
    
    const maxLength = Math.max(s1.length, s2.length);
    return 1 - matrix[s2.length][s1.length] / maxLength;
  };

  // Busca aproximada de clientes
  const buscarClientesAproximado = (termo: string) => {
    if (!termo.trim()) return [];
    
    const termoLimpo = termo.toLowerCase().trim();
    
    // Primeiro, busca exata
    const resultadosExatos = clientes.filter(cliente => 
      cliente.nome.toLowerCase().includes(termoLimpo) ||
      cliente.sobrenome?.toLowerCase().includes(termoLimpo) ||
      cliente.email?.toLowerCase().includes(termoLimpo) ||
      cliente.telefone?.includes(termo)
    );
    
    // Depois, busca aproximada para clientes não encontrados na busca exata
    const clientesRestantes = clientes.filter(cliente => 
      !resultadosExatos.some(r => r.codigo === cliente.codigo)
    );
    
    const resultadosAproximados = clientesRestantes
      .map(cliente => ({
        ...cliente,
        similaridade: Math.max(
          calcularSimilaridade(cliente.nome, termo),
          cliente.sobrenome ? calcularSimilaridade(cliente.sobrenome, termo) : 0,
          cliente.email ? calcularSimilaridade(cliente.email, termo) : 0,
          cliente.telefone ? calcularSimilaridade(cliente.telefone, termo) : 0
        )
      }))
      .filter(cliente => cliente.similaridade > 0.3) // Threshold de similaridade
      .sort((a, b) => b.similaridade - a.similaridade);
    
    // Combina resultados exatos + aproximados
    return [...resultadosExatos, ...resultadosAproximados.slice(0, 5)].slice(0, 10);
  };

  const clientesFiltrados = searchCliente.trim() 
    ? buscarClientesAproximado(searchCliente)
    : clientes.slice(0, 10);

  const selecionarCliente = (cliente: Cliente) => {
    const nomeCompleto = `${cliente.nome}${cliente.sobrenome ? ' ' + cliente.sobrenome : ''}`;
    setFormData({
      ...formData,
      codigo_do_cliente: cliente.codigo,
      cliente_nome: nomeCompleto
    });
    setSearchCliente(nomeCompleto);
    setShowClientes(false);
  };

  const adicionarItem = (produto: Produto, quantidade?: number) => {
    const qtd = quantidade || quantidadeProduto[produto.codigo] || 1;
    const itemExistente = itens.find(item => item.codigo_produto === produto.codigo);
    
    if (itemExistente) {
      setItens(itens.map(item => 
        item.codigo_produto === produto.codigo 
          ? { 
              ...item, 
              quantidade: item.quantidade + qtd,
              subtotal: (item.quantidade + qtd) * item.preco_unitario
            }
          : item
      ));
    } else {
      setItens([...itens, {
        codigo_produto: produto.codigo,
        nome_produto: produto.nome || produto.nome_do_produto,
        quantidade: qtd,
        preco_unitario: produto.preco,
        subtotal: produto.preco * qtd
      }]);
    }
    
    setQuantidadeProduto({...quantidadeProduto, [produto.codigo]: 1});
    setSearchProduto('');
    setShowProdutos(false);
  };

  const removerItem = (codigo_produto: string) => {
    setItens(itens.filter(item => item.codigo_produto !== codigo_produto));
  };

  const alterarQuantidade = (codigo_produto: string, novaQuantidade: number) => {
    if (novaQuantidade <= 0) {
      removerItem(codigo_produto);
      return;
    }

    setItens(itens.map(item => 
      item.codigo_produto === codigo_produto 
        ? { 
            ...item, 
            quantidade: novaQuantidade,
            subtotal: novaQuantidade * item.preco_unitario
          }
        : item
    ));
  };

  const calcularTotal = () => {
    const subtotal = itens.reduce((total, item) => total + item.subtotal, 0);
    return subtotal + (formData.valor_entrega || 0);
  };

  const formatarMoeda = (valor: number) => {
    return new Intl.NumberFormat('pt-BR', {
      style: 'currency',
      currency: 'BRL'
    }).format(valor);
  };

  const handleSubmit = async (e: React.FormEvent) => {
    e.preventDefault();
    
    // Validações
    if (!formData.codigo_do_cliente) {
      showWarning('Por favor, selecione um cliente');
      return;
    }

    if (itens.length === 0) {
      showWarning('Adicione pelo menos um item ao pedido');
      return;
    }

    if (!formData.forma_de_pagamento) {
      showWarning('Por favor, selecione a forma de pagamento');
      return;
    }

    if (!formData.forma_de_entrega) {
      showWarning('Por favor, selecione a forma de entrega');
      return;
    }

    setLoading(true);

    try {
      const pedidoData = {
        codigo_do_estabelecimento: usuario?.codigo_do_estabelecimento,
        codigo_do_cliente: formData.codigo_do_cliente,
        forma_de_pagamento: formData.forma_de_pagamento,
        forma_de_entrega: formData.forma_de_entrega,
        valor_entrega: formData.valor_entrega,
        observacao: formData.observacao,
        itens: itens
      };

      const response = await fetch('/api/pedidos', {
        method: 'POST',
        headers: {
          'Content-Type': 'application/json',
        },
        body: JSON.stringify(pedidoData),
      });

      const result = await response.json();

      if (response.ok && result.success) {
        showSuccess('Pedido criado com sucesso!');
        
        // Limpar formulário
        setFormData({
          codigo_do_cliente: '',
          cliente_nome: '',
          forma_de_pagamento: 'dinheiro',
          forma_de_entrega: 'balcao',
          valor_entrega: 0,
          observacao: ''
        });
        setItens([]);
        setSearchCliente('');
        
        // Redirecionar após sucesso
        setTimeout(() => {
          if (onSuccess) {
            onSuccess();
          } else if (onVoltar) {
            onVoltar();
          }
        }, 2000);
      } else {
        showError(result.message || 'Erro ao criar pedido');
      }
    } catch (error) {
      console.error('Erro ao criar pedido:', error);
      showError('Erro interno do servidor');
    } finally {
      setLoading(false);
    }
  };

  useEffect(() => {
    if (!authLoading && !usuario) {
      if (onVoltar) {
        onVoltar();
      }
      return;
    }
  }, [usuario, authLoading, onVoltar]);

  if (authLoading) {
    return (
      <div className="min-h-screen bg-gray-50 dark:bg-gray-900 flex items-center justify-center">
        <div className="text-center">
          <div className="animate-spin rounded-full h-8 w-8 border-b-2 border-blue-600 mx-auto mb-4"></div>
          <p className="text-gray-600 dark:text-gray-400">Carregando...</p>
        </div>
      </div>
    );
  }

  if (!usuario) {
    return null;
  }

  return (
    <div className="min-h-screen bg-gray-50 dark:bg-gray-900">
      <div className="max-w-7xl mx-auto px-4 sm:px-6 lg:px-8 py-8">
        {/* Header */}
        <div className="flex items-center space-x-4 mb-8">
          <button
            onClick={() => {
              if (onVoltar) {
                onVoltar();
              }
            }}
            className="flex items-center text-gray-600 hover:text-gray-800 dark:text-gray-400 dark:hover:text-gray-200 transition-colors"
          >
            <ArrowLeft size={20} className="mr-1" />
            Voltar
          </button>
          <div>
            <h1 className="text-3xl font-bold text-gray-900 dark:text-white">Cadastrar Pedido</h1>
            <p className="text-gray-600 dark:text-gray-400">Crie um novo pedido completo no sistema</p>
          </div>
        </div>

        <form onSubmit={handleSubmit} className="space-y-8">
          <div className="grid grid-cols-1 xl:grid-cols-3 gap-8">
            {/* Coluna 1: Dados do Cliente */}
            <div className="space-y-6">
              <div className="bg-white dark:bg-gray-800 rounded-lg shadow-md p-6">
                <div className="flex items-center mb-4">
                  <User className="h-5 w-5 text-blue-500 mr-2" />
                  <h3 className="text-lg font-semibold text-gray-900 dark:text-white">
                    Dados do Cliente
                  </h3>
                </div>
                
                <div className="space-y-4">
                  <div className="relative">
                    <label className="block text-sm font-medium text-gray-700 dark:text-gray-300 mb-1">
                      Buscar Cliente *
                    </label>
                    <div className="relative">
                      <Search className="absolute left-3 top-1/2 transform -translate-y-1/2 text-gray-400 h-4 w-4" />
                      <input
                        type="text"
                        required
                        value={searchCliente}
                        onChange={(e) => {
                          setSearchCliente(e.target.value);
                          setShowClientes(true);
                        }}
                        onFocus={() => setShowClientes(true)}
                        onBlur={() => {
                          // Delay para permitir clique no dropdown
                          setTimeout(() => setShowClientes(false), 200);
                        }}
                        className="w-full pl-10 pr-3 py-2 border border-gray-300 dark:border-gray-600 rounded-lg focus:ring-2 focus:ring-blue-500 focus:border-transparent dark:bg-gray-700 dark:text-white"
                        placeholder="Digite o nome do cliente..."
                        autoComplete="off"
                      />
                    </div>
                    
                    {showClientes && (
                      <div className="absolute z-20 w-full mt-1 bg-white dark:bg-gray-800 border border-gray-300 dark:border-gray-600 rounded-lg shadow-lg max-h-60 overflow-y-auto">
                        {clientesFiltrados.length > 0 ? (
                          <>
                            {searchCliente.trim() && (
                              <div className="px-3 py-2 text-xs text-gray-500 dark:text-gray-400 bg-gray-50 dark:bg-gray-700 border-b border-gray-200 dark:border-gray-600">
                                {clientesFiltrados.length} resultado(s) encontrado(s)
                              </div>
                            )}
                            {clientesFiltrados.map((cliente) => (
                              <div
                                key={cliente.codigo}
                                onClick={() => selecionarCliente(cliente)}
                                className="p-3 hover:bg-blue-50 dark:hover:bg-blue-900/20 cursor-pointer border-b border-gray-200 dark:border-gray-600 last:border-b-0 transition-colors"
                              >
                                <div className="flex items-center justify-between">
                                  <div className="flex-1">
                                    <div className="font-medium text-gray-900 dark:text-white">
                                      {cliente.nome} {cliente.sobrenome}
                                    </div>
                                    {cliente.telefone && (
                                      <div className="text-sm text-gray-600 dark:text-gray-400 flex items-center">
                                        <Phone className="h-3 w-3 mr-1" />
                                        {cliente.telefone}
                                      </div>
                                    )}
                                    {cliente.email && (
                                      <div className="text-sm text-gray-600 dark:text-gray-400">
                                        {cliente.email}
                                      </div>
                                    )}
                                    {cliente.clientes_enderecos && cliente.clientes_enderecos.length > 0 && (
                                      <div className="text-sm text-gray-600 dark:text-gray-400 flex items-center mt-1">
                                        <MapPin className="h-3 w-3 mr-1" />
                                        {(() => {
                                          const enderecoPrincipal = cliente.clientes_enderecos.find(e => e.principal);
                                          if (enderecoPrincipal) {
                                            return `${enderecoPrincipal.endereco}${enderecoPrincipal.numero ? ', ' + enderecoPrincipal.numero : ''} - ${enderecoPrincipal.bairro}, ${enderecoPrincipal.cidade}/${enderecoPrincipal.uf}`;
                                          }
                                          return '';
                                        })()}
                                      </div>
                                    )}
                                  </div>
                                  {searchCliente.trim() && 'similaridade' in cliente && cliente.similaridade < 0.8 && (
                                    <div className="text-xs text-blue-500 dark:text-blue-400 ml-2">
                                      ~{Math.round(cliente.similaridade * 100)}%
                                    </div>
                                  )}
                                </div>
                              </div>
                            ))}
                          </>
                        ) : searchCliente.trim() ? (
                          <div className="p-4 text-center text-gray-500 dark:text-gray-400">
                            <div className="text-sm">Nenhum cliente encontrado</div>
                            <div className="text-xs mt-1">Tente uma busca diferente</div>
                          </div>
                        ) : (
                          <div className="p-4 text-center text-gray-500 dark:text-gray-400">
                            <div className="text-sm">Digite para buscar clientes</div>
                          </div>
                        )}
                      </div>
                    )}
                  </div>

                  {formData.cliente_nome && (
                    <div className="p-3 bg-green-50 dark:bg-green-900/20 border border-green-200 dark:border-green-800 rounded-lg">
                      <div className="text-sm font-medium text-green-800 dark:text-green-200">
                        Cliente Selecionado: {formData.cliente_nome}
                      </div>
                    </div>
                  )}
                </div>
              </div>

              {/* Formas de Pagamento e Entrega */}
              <div className="bg-white dark:bg-gray-800 rounded-lg shadow-md p-6">
                <div className="flex items-center mb-4">
                  <CreditCard className="h-5 w-5 text-green-500 mr-2" />
                  <h3 className="text-lg font-semibold text-gray-900 dark:text-white">
                    Pagamento e Entrega
                  </h3>
                </div>
                
                <div className="space-y-4">
                  <div>
                    <label className="block text-sm font-medium text-gray-700 dark:text-gray-300 mb-1">
                      Forma de Pagamento *
                    </label>
                    <select
                      required
                      value={formData.forma_de_pagamento}
                      onChange={(e) => setFormData({ ...formData, forma_de_pagamento: e.target.value })}
                      className="w-full px-3 py-2 border border-gray-300 dark:border-gray-600 rounded-lg focus:ring-2 focus:ring-green-500 focus:border-transparent dark:bg-gray-700 dark:text-white"
                    >
                      <option value="">Selecione...</option>
                      <option value="dinheiro">Dinheiro</option>
                      <option value="cartao_credito">Cartão de Crédito</option>
                      <option value="cartao_debito">Cartão de Débito</option>
                      <option value="pix">PIX</option>
                      <option value="vale_refeicao">Vale Refeição</option>
                    </select>
                  </div>

                  <div>
                    <label className="block text-sm font-medium text-gray-700 dark:text-gray-300 mb-1">
                      Forma de Entrega *
                    </label>
                    <select
                      required
                      value={formData.forma_de_entrega}
                      onChange={(e) => setFormData({ ...formData, forma_de_entrega: e.target.value })}
                      className="w-full px-3 py-2 border border-gray-300 dark:border-gray-600 rounded-lg focus:ring-2 focus:ring-green-500 focus:border-transparent dark:bg-gray-700 dark:text-white"
                    >
                      <option value="">Selecione...</option>
                      <option value="balcao">Retirada no Balcão</option>
                      <option value="delivery">Delivery</option>
                      <option value="mesa">Consumo no Local</option>
                    </select>
                  </div>

                  {formData.forma_de_entrega === 'delivery' && (
                    <div>
                      <label className="block text-sm font-medium text-gray-700 dark:text-gray-300 mb-1">
                        Taxa de Entrega
                      </label>
                      <input
                        type="number"
                        step="0.01"
                        min="0"
                        value={formData.valor_entrega}
                        onChange={(e) => setFormData({ ...formData, valor_entrega: parseFloat(e.target.value) || 0 })}
                        className="w-full px-3 py-2 border border-gray-300 dark:border-gray-600 rounded-lg focus:ring-2 focus:ring-green-500 focus:border-transparent dark:bg-gray-700 dark:text-white"
                        placeholder="0,00"
                      />
                    </div>
                  )}

                  <div>
                    <label className="block text-sm font-medium text-gray-700 dark:text-gray-300 mb-1">
                      Observações
                    </label>
                    <textarea
                      rows={3}
                      value={formData.observacao}
                      onChange={(e) => setFormData({ ...formData, observacao: e.target.value })}
                      className="w-full px-3 py-2 border border-gray-300 dark:border-gray-600 rounded-lg focus:ring-2 focus:ring-green-500 focus:border-transparent dark:bg-gray-700 dark:text-white"
                      placeholder="Observações sobre o pedido..."
                    />
                  </div>
                </div>
              </div>
            </div>

            {/* Coluna 2: Produtos */}
            <div className="bg-white dark:bg-gray-800 rounded-lg shadow-md p-6">
              <div className="flex items-center mb-4">
                <ShoppingCart className="h-5 w-5 text-purple-500 mr-2" />
                <h3 className="text-lg font-semibold text-gray-900 dark:text-white">
                  Adicionar Produtos
                </h3>
              </div>
              
              <div className="space-y-4">
                <div className="relative">
                  <label className="block text-sm font-medium text-gray-700 dark:text-gray-300 mb-1">
                    Buscar Produto
                  </label>
                  <div className="relative">
                    <Search className="absolute left-3 top-1/2 transform -translate-y-1/2 text-gray-400 h-4 w-4" />
                    <input
                      type="text"
                      value={searchProduto}
                      onChange={(e) => setSearchProduto(e.target.value)}
                      className="w-full pl-10 pr-3 py-2 border border-gray-300 dark:border-gray-600 rounded-lg focus:ring-2 focus:ring-purple-500 focus:border-transparent dark:bg-gray-700 dark:text-white"
                      placeholder="Digite o nome do produto..."
                    />
                  </div>
                  
                  {loadingProdutos && (
                    <div className="absolute right-3 top-8 transform -translate-y-1/2">
                      <div className="animate-spin rounded-full h-4 w-4 border-b-2 border-purple-500"></div>
                    </div>
                  )}
                </div>

                {showProdutos && produtosFiltrados.length > 0 && (
                  <div className="border border-gray-300 dark:border-gray-600 rounded-lg max-h-80 overflow-y-auto">
                    {produtosFiltrados.map((produto) => (
                      <div
                        key={produto.codigo}
                        className="p-4 border-b border-gray-200 dark:border-gray-600 last:border-b-0 hover:bg-gray-50 dark:hover:bg-gray-700"
                      >
                        <div className="flex justify-between items-center">
                          <div className="flex-1">
                            <h4 className="font-medium text-gray-900 dark:text-white">
                              {produto.nome || produto.nome_do_produto}
                            </h4>
                            <p className="text-sm text-gray-600 dark:text-gray-400">
                              {formatarMoeda(produto.preco)}
                            </p>
                            {produto.categoria && (
                              <p className="text-xs text-gray-500 dark:text-gray-500">
                                {produto.categoria}
                              </p>
                            )}
                          </div>
                          <div className="flex items-center space-x-2">
                            <input
                              type="number"
                              min="1"
                              value={quantidadeProduto[produto.codigo] || 1}
                              onChange={(e) => setQuantidadeProduto({
                                ...quantidadeProduto,
                                [produto.codigo]: parseInt(e.target.value) || 1
                              })}
                              className="w-16 px-2 py-1 border border-gray-300 dark:border-gray-600 rounded text-center dark:bg-gray-700 dark:text-white"
                            />
                            <button
                              type="button"
                              onClick={() => adicionarItem(produto)}
                              className="px-3 py-1 bg-purple-500 text-white rounded-lg hover:bg-purple-600 transition-colors"
                            >
                              <Plus size={16} />
                            </button>
                          </div>
                        </div>
                      </div>
                    ))}
                  </div>
                )}
              </div>
            </div>

            {/* Coluna 3: Resumo do Pedido */}
            <div className="bg-white dark:bg-gray-800 rounded-lg shadow-md p-6">
              <div className="flex items-center mb-4">
                <FileText className="h-5 w-5 text-orange-500 mr-2" />
                <h3 className="text-lg font-semibold text-gray-900 dark:text-white">
                  Resumo do Pedido
                </h3>
              </div>
              
              <div className="space-y-4">
                {itens.length === 0 ? (
                  <p className="text-gray-500 dark:text-gray-400 text-center py-8">
                    Nenhum item adicionado
                  </p>
                ) : (
                  <>
                    <div className="space-y-3 max-h-80 overflow-y-auto">
                      {itens.map((item) => (
                        <div key={item.codigo_produto} className="border border-gray-200 dark:border-gray-600 rounded-lg p-3">
                          <div className="flex justify-between items-start mb-2">
                            <h4 className="font-medium text-gray-900 dark:text-white text-sm">
                              {item.nome_produto}
                            </h4>
                            <button
                              type="button"
                              onClick={() => removerItem(item.codigo_produto)}
                              className="text-red-500 hover:text-red-700 ml-2"
                            >
                              <Minus size={16} />
                            </button>
                          </div>
                          <div className="flex items-center justify-between">
                            <div className="flex items-center space-x-2">
                              <button
                                type="button"
                                onClick={() => alterarQuantidade(item.codigo_produto, item.quantidade - 1)}
                                className="w-6 h-6 rounded-full bg-gray-200 dark:bg-gray-600 flex items-center justify-center text-gray-600 dark:text-gray-300 hover:bg-gray-300 dark:hover:bg-gray-500"
                              >
                                <Minus size={12} />
                              </button>
                              <span className="text-sm font-medium text-gray-900 dark:text-white">
                                {item.quantidade}
                              </span>
                              <button
                                type="button"
                                onClick={() => alterarQuantidade(item.codigo_produto, item.quantidade + 1)}
                                className="w-6 h-6 rounded-full bg-gray-200 dark:bg-gray-600 flex items-center justify-center text-gray-600 dark:text-gray-300 hover:bg-gray-300 dark:hover:bg-gray-500"
                              >
                                <Plus size={12} />
                              </button>
                            </div>
                            <div className="text-right">
                              <div className="text-xs text-gray-500 dark:text-gray-400">
                                {formatarMoeda(item.preco_unitario)} cada
                              </div>
                              <div className="font-medium text-gray-900 dark:text-white">
                                {formatarMoeda(item.subtotal)}
                              </div>
                            </div>
                          </div>
                        </div>
                      ))}
                    </div>

                    <div className="border-t border-gray-200 dark:border-gray-600 pt-4 space-y-2">
                      <div className="flex justify-between text-sm">
                        <span className="text-gray-600 dark:text-gray-400">Subtotal:</span>
                        <span className="text-gray-900 dark:text-white">
                          {formatarMoeda(itens.reduce((total, item) => total + item.subtotal, 0))}
                        </span>
                      </div>
                      {formData.valor_entrega > 0 && (
                        <div className="flex justify-between text-sm">
                          <span className="text-gray-600 dark:text-gray-400">Taxa de Entrega:</span>
                          <span className="text-gray-900 dark:text-white">
                            {formatarMoeda(formData.valor_entrega)}
                          </span>
                        </div>
                      )}
                      <div className="flex justify-between text-lg font-bold border-t border-gray-200 dark:border-gray-600 pt-2">
                        <span className="text-gray-900 dark:text-white">Total:</span>
                        <span className="text-green-600 dark:text-green-400">
                          {formatarMoeda(calcularTotal())}
                        </span>
                      </div>
                    </div>
                  </>
                )}
              </div>
            </div>
          </div>

          {/* Botão de Submissão */}
          <div className="flex justify-end space-x-4">
            <button
              type="button"
              onClick={() => {
                if (onVoltar) {
                  onVoltar();
                }
              }}
              className="px-6 py-3 border border-gray-300 dark:border-gray-600 text-gray-700 dark:text-gray-300 rounded-lg hover:bg-gray-50 dark:hover:bg-gray-700 transition-colors"
            >
              Cancelar
            </button>
            <button
              type="submit"
              disabled={loading || itens.length === 0 || !formData.codigo_do_cliente}
              className="px-8 py-3 bg-green-600 text-white rounded-lg hover:bg-green-700 disabled:bg-gray-400 disabled:cursor-not-allowed transition-colors flex items-center space-x-2"
            >
              {loading && (
                <div className="animate-spin rounded-full h-4 w-4 border-b-2 border-white"></div>
              )}
              <span>{loading ? 'Criando...' : 'Criar Pedido'}</span>
            </button>
          </div>
        </form>
      </div>
    </div>
  );
}