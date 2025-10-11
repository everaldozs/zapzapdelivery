'use client';

import React, { useState, useEffect } from 'react';
import { Package, FileText, DollarSign, Hash, ToggleLeft, ToggleRight, Image as ImageIcon, Upload, X } from 'lucide-react';
import { useAuth } from '@/contexts/AuthContext';

interface FormularioProdutoProps {
  onSubmit: (dados: any) => void;
  onCancel?: () => void;
  loading?: boolean;
  isLoading?: boolean;
  produto?: any;
}

export default function FormularioProduto({ 
  onSubmit, 
  onCancel,
  loading = false,
  isLoading = false,
  produto = null
}: FormularioProdutoProps) {
  const { usuario: usuarioLogado } = useAuth();
  const [formData, setFormData] = useState({
    nome_do_produto: '',
    descricao: '',
    preco: '',
    estoque: '',
    estoque_minimo: '',
    categoria: '',
    ativo: true,
    url_da_imagem: ''
  });

  const [errors, setErrors] = useState<{[key: string]: string}>({});
  const [imagePreview, setImagePreview] = useState<string>('');
  const [selectedFile, setSelectedFile] = useState<File | null>(null);
  const [categorias, setCategorias] = useState<string[]>([]);
  const [loadingCategorias, setLoadingCategorias] = useState(false);

  useEffect(() => {
    console.log('Produto recebido no FormularioProduto:', produto);
    if (produto) {
      setFormData({
        nome_do_produto: produto.nome || produto.nome_do_produto || '',
        descricao: produto.descricao || '',
        preco: produto.preco?.toString() || '',
        estoque: produto.estoque_atual?.toString() || produto.estoque?.toString() || '',
        estoque_minimo: produto.estoque_minimo?.toString() || '',
        categoria: produto.categoria || '',
        ativo: produto.ativo !== undefined ? produto.ativo : true,
        url_da_imagem: produto.imagem_url || produto.url_da_imagem || ''
      });
      
      if (produto.imagem_url || produto.url_da_imagem) {
        setImagePreview(produto.imagem_url || produto.url_da_imagem);
      }
    }
  }, [produto]);

  // Carregar categorias da API
  useEffect(() => {
    const carregarCategorias = async () => {
      setLoadingCategorias(true);
      try {
        const response = await fetch('/api/categorias');
        if (response.ok) {
          const data = await response.json();
          if (data.success && data.data) {
            // Extrair apenas os nomes das categorias
            const nomesCategorias = data.data.map((categoria: any) => categoria.nome);
            setCategorias(nomesCategorias);
          }
        }
      } catch (error) {
        console.error('Erro ao carregar categorias:', error);
      } finally {
        setLoadingCategorias(false);
      }
    };

    carregarCategorias();
  }, []);

  const handleInputChange = (e: React.ChangeEvent<HTMLInputElement | HTMLTextAreaElement | HTMLSelectElement>) => {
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

  const handleToggleAtivo = () => {
    setFormData(prev => ({
      ...prev,
      ativo: !prev.ativo
    }));
  };

  const handleImageUrlChange = (e: React.ChangeEvent<HTMLInputElement>) => {
    const url = e.target.value;
    setFormData(prev => ({
      ...prev,
      url_da_imagem: url
    }));
    
    // Limpar arquivo selecionado se URL for inserida
    if (url && selectedFile) {
      setSelectedFile(null);
    }
    
    // Se a URL estiver vazia, limpar o preview
    if (!url.trim()) {
      setImagePreview('');
      return;
    }
    
    // Validar se é uma URL válida
    try {
      new URL(url);
      
      // Testar se a imagem pode ser carregada
      const img = new window.Image();
      img.onload = () => {
        setImagePreview(url);
      };
      img.onerror = () => {
        setImagePreview('');
        console.warn('Não foi possível carregar a imagem da URL:', url);
      };
      img.src = url;
      
    } catch (error) {
      // URL inválida, não definir preview
      setImagePreview('');
    }
  };

  const handleFileChange = (e: React.ChangeEvent<HTMLInputElement>) => {
    const file = e.target.files?.[0];
    if (file) {
      // Verificar se é uma imagem
      if (!file.type.startsWith('image/')) {
        alert('Por favor, selecione apenas arquivos de imagem.');
        return;
      }
      
      // Verificar tamanho do arquivo (máximo 5MB)
      if (file.size > 5 * 1024 * 1024) {
        alert('O arquivo deve ter no máximo 5MB.');
        return;
      }
      
      setSelectedFile(file);
      
      // Criar preview da imagem
      const reader = new FileReader();
      reader.onload = (event) => {
        const result = event.target?.result as string;
        setImagePreview(result);
        // Limpar URL se arquivo for selecionado
        setFormData(prev => ({
          ...prev,
          url_da_imagem: ''
        }));
      };
      reader.readAsDataURL(file);
    }
  };

  const removeImage = () => {
    setFormData(prev => ({
      ...prev,
      url_da_imagem: ''
    }));
    setImagePreview('');
    setSelectedFile(null);
    // Limpar input de arquivo
    const fileInput = document.getElementById('file_upload') as HTMLInputElement;
    if (fileInput) {
      fileInput.value = '';
    }
  };

  const validateForm = () => {
    const newErrors: {[key: string]: string} = {};

    if (!formData.nome_do_produto.trim()) {
      newErrors.nome_do_produto = 'Nome do produto é obrigatório';
    } else if (formData.nome_do_produto.trim().length < 2) {
      newErrors.nome_do_produto = 'Nome deve ter pelo menos 2 caracteres';
    } else if (formData.nome_do_produto.trim().length > 200) {
      newErrors.nome_do_produto = 'Nome deve ter no máximo 200 caracteres';
    }

    if (!formData.preco.trim()) {
      newErrors.preco = 'Preço é obrigatório';
    } else {
      const preco = parseFloat(formData.preco);
      if (isNaN(preco) || preco <= 0) {
        newErrors.preco = 'Preço deve ser um valor válido maior que zero';
      } else if (preco > 99999999.99) {
        newErrors.preco = 'Preço deve ser menor que R$ 99.999.999,99';
      }
    }

    if (!formData.estoque.trim()) {
      newErrors.estoque = 'Estoque é obrigatório';
    } else {
      const estoque = parseInt(formData.estoque);
      if (isNaN(estoque) || estoque < 0) {
        newErrors.estoque = 'Estoque deve ser um número válido maior ou igual a zero';
      }
    }

    if (!formData.estoque_minimo.trim()) {
      newErrors.estoque_minimo = 'Estoque mínimo é obrigatório';
    } else {
      const estoqueMinimo = parseInt(formData.estoque_minimo);
      if (isNaN(estoqueMinimo) || estoqueMinimo < 0) {
        newErrors.estoque_minimo = 'Estoque mínimo deve ser um número válido maior ou igual a zero';
      }
    }

    if (formData.descricao && formData.descricao.length > 1000) {
      newErrors.descricao = 'Descrição deve ter no máximo 1000 caracteres';
    }

    if (formData.categoria && formData.categoria.length > 100) {
      newErrors.categoria = 'Categoria deve ter no máximo 100 caracteres';
    }

    setErrors(newErrors);
    return Object.keys(newErrors).length === 0;
  };

  const handleSubmit = async (e: React.FormEvent) => {
    e.preventDefault();
    
    if (!validateForm()) {
      return;
    }

    let imagemUrl = formData.url_da_imagem.trim() || null;
    
    // Se há um arquivo selecionado, converter para base64
    if (selectedFile) {
      try {
        const base64 = await convertFileToBase64(selectedFile);
        imagemUrl = base64;
      } catch (error) {
        console.error('Erro ao converter arquivo para base64:', error);
        alert('Erro ao processar a imagem. Tente novamente.');
        return;
      }
    }

    const dadosSubmissao = {
      nome_do_produto: formData.nome_do_produto.trim(),
      descricao: formData.descricao.trim() || null,
      preco: parseFloat(formData.preco),
      estoque: parseInt(formData.estoque),
      estoque_minimo: parseInt(formData.estoque_minimo),
      categoria: formData.categoria.trim() || null,
      ativo: formData.ativo,
      url_da_imagem: imagemUrl,
      arquivo_imagem: selectedFile // Incluir arquivo para referência
    };

    onSubmit(dadosSubmissao);
  };

  // Função auxiliar para converter arquivo em base64
  const convertFileToBase64 = (file: File): Promise<string> => {
    return new Promise((resolve, reject) => {
      const reader = new FileReader();
      reader.onload = () => resolve(reader.result as string);
      reader.onerror = reject;
      reader.readAsDataURL(file);
    });
  };

  const isFormLoading = loading || isLoading;

  return (
    <div className="bg-white dark:bg-gray-800 rounded-lg shadow-md p-3 sm:p-4 lg:p-6">
      <div className="mb-4 sm:mb-6">
        <h2 className="text-lg sm:text-xl lg:text-2xl font-bold text-gray-800 dark:text-white mb-2">
          {produto ? 'Editar Produto' : 'Novo Produto'}
        </h2>
        <p className="text-sm sm:text-base text-gray-600 dark:text-gray-300">
          {produto 
            ? 'Atualize as informações do produto' 
            : 'Preencha os dados para cadastrar um novo produto'
          }
        </p>
      </div>

      <form onSubmit={handleSubmit} className="space-y-4 sm:space-y-6">
        {/* Nome do Produto */}
        <div>
          <label htmlFor="nome_do_produto" className="block text-xs sm:text-sm font-medium text-gray-700 dark:text-gray-300 mb-1 sm:mb-2">
            Nome do Produto *
          </label>
          <div className="relative">
            <div className="absolute inset-y-0 left-0 pl-2 sm:pl-3 flex items-center pointer-events-none">
              <Package className="h-4 w-4 sm:h-5 sm:w-5 text-gray-400" />
            </div>
            <input
              type="text"
              id="nome_do_produto"
              name="nome_do_produto"
              value={formData.nome_do_produto}
              onChange={handleInputChange}
              className={`block w-full pl-8 sm:pl-10 pr-2 sm:pr-3 py-2 text-sm sm:text-base border rounded-lg focus:ring-2 focus:ring-green-500 focus:border-green-500 transition-colors dark:bg-gray-700 dark:text-white dark:border-gray-600 ${
                errors.nome_do_produto ? 'border-red-500' : 'border-gray-300 dark:border-gray-600'
              }`}
              placeholder="Ex: Hambúrguer Artesanal, Pizza Margherita..."
              disabled={isFormLoading}
              maxLength={200}
            />
          </div>
          {errors.nome_do_produto && (
            <p className="mt-1 text-xs sm:text-sm text-red-600">{errors.nome_do_produto}</p>
          )}
        </div>

        {/* Descrição */}
        <div>
          <label htmlFor="descricao" className="block text-xs sm:text-sm font-medium text-gray-700 dark:text-gray-300 mb-1 sm:mb-2">
            Descrição
          </label>
          <div className="relative">
            <div className="absolute top-2 sm:top-3 left-2 sm:left-3 pointer-events-none">
              <FileText className="h-4 w-4 sm:h-5 sm:w-5 text-gray-400" />
            </div>
            <textarea
              id="descricao"
              name="descricao"
              value={formData.descricao}
              onChange={handleInputChange}
              rows={3}
              className={`block w-full pl-8 sm:pl-10 pr-2 sm:pr-3 py-2 text-sm sm:text-base border rounded-lg focus:ring-2 focus:ring-green-500 focus:border-green-500 transition-colors resize-none dark:bg-gray-700 dark:text-white dark:border-gray-600 ${
                errors.descricao ? 'border-red-500' : 'border-gray-300 dark:border-gray-600'
              }`}
              placeholder="Descrição detalhada do produto..."
              disabled={isFormLoading}
              maxLength={1000}
            />
          </div>
          {errors.descricao && (
            <p className="mt-1 text-xs sm:text-sm text-red-600">{errors.descricao}</p>
          )}
          <p className="mt-1 text-xs sm:text-sm text-gray-500 dark:text-gray-400">
            {formData.descricao.length}/1000 caracteres
          </p>
        </div>

        {/* Preço e Categoria */}
        <div className="grid grid-cols-1 sm:grid-cols-2 gap-3 sm:gap-4 lg:gap-6">
          {/* Preço */}
          <div>
            <label htmlFor="preco" className="block text-xs sm:text-sm font-medium text-gray-700 dark:text-gray-300 mb-1 sm:mb-2">
              Preço (R$) *
            </label>
            <div className="relative">
              <div className="absolute inset-y-0 left-0 pl-2 sm:pl-3 flex items-center pointer-events-none">
                <DollarSign className="h-4 w-4 sm:h-5 sm:w-5 text-gray-400" />
              </div>
              <input
                type="number"
                id="preco"
                name="preco"
                value={formData.preco}
                onChange={handleInputChange}
                step="0.01"
                min="0"
                max="99999999.99"
                className={`block w-full pl-8 sm:pl-10 pr-2 sm:pr-3 py-2 text-sm sm:text-base border rounded-lg focus:ring-2 focus:ring-green-500 focus:border-green-500 transition-colors dark:bg-gray-700 dark:text-white dark:border-gray-600 ${
                  errors.preco ? 'border-red-500' : 'border-gray-300 dark:border-gray-600'
                }`}
                placeholder="0,00"
                disabled={isFormLoading}
              />
            </div>
            {errors.preco && (
              <p className="mt-1 text-xs sm:text-sm text-red-600">{errors.preco}</p>
            )}
          </div>

          {/* Categoria */}
          <div>
            <label htmlFor="categoria" className="block text-sm font-medium text-gray-700 mb-2">
              Categoria
            </label>
            <select
              id="categoria"
              name="categoria"
              value={formData.categoria}
              onChange={handleInputChange}
              className={`block w-full px-3 py-2 border rounded-lg focus:ring-2 focus:ring-green-500 focus:border-green-500 transition-colors ${
                errors.categoria ? 'border-red-500' : 'border-gray-300'
              }`}
              disabled={isFormLoading || loadingCategorias}
            >
              <option value="">
                {loadingCategorias ? 'Carregando categorias...' : 'Selecione uma categoria'}
              </option>
              {categorias.map((categoria, index) => (
                <option key={`categoria-${index}`} value={categoria}>
                  {categoria}
                </option>
              ))}
            </select>
            {errors.categoria && (
              <p className="mt-1 text-sm text-red-600">{errors.categoria}</p>
            )}
          </div>
        </div>

        {/* Estoque e Estoque Mínimo */}
        <div className="grid grid-cols-1 md:grid-cols-2 gap-6">
          {/* Estoque */}
          <div>
            <label htmlFor="estoque" className="block text-sm font-medium text-gray-700 mb-2">
              Estoque Atual *
            </label>
            <div className="relative">
              <div className="absolute inset-y-0 left-0 pl-3 flex items-center pointer-events-none">
                <Hash className="h-5 w-5 text-gray-400" />
              </div>
              <input
                type="number"
                id="estoque"
                name="estoque"
                value={formData.estoque}
                onChange={handleInputChange}
                min="0"
                className={`block w-full pl-10 pr-3 py-2 border rounded-lg focus:ring-2 focus:ring-green-500 focus:border-green-500 transition-colors ${
                  errors.estoque ? 'border-red-500' : 'border-gray-300'
                }`}
                placeholder="0"
                disabled={isFormLoading}
              />
            </div>
            {errors.estoque && (
              <p className="mt-1 text-sm text-red-600">{errors.estoque}</p>
            )}
          </div>

          {/* Estoque Mínimo */}
          <div>
            <label htmlFor="estoque_minimo" className="block text-sm font-medium text-gray-700 mb-2">
              Estoque Mínimo *
            </label>
            <div className="relative">
              <div className="absolute inset-y-0 left-0 pl-3 flex items-center pointer-events-none">
                <Hash className="h-5 w-5 text-gray-400" />
              </div>
              <input
                type="number"
                id="estoque_minimo"
                name="estoque_minimo"
                value={formData.estoque_minimo}
                onChange={handleInputChange}
                min="0"
                className={`block w-full pl-10 pr-3 py-2 border rounded-lg focus:ring-2 focus:ring-green-500 focus:border-green-500 transition-colors ${
                  errors.estoque_minimo ? 'border-red-500' : 'border-gray-300'
                }`}
                placeholder="0"
                disabled={isFormLoading}
              />
            </div>
            {errors.estoque_minimo && (
              <p className="mt-1 text-sm text-red-600">{errors.estoque_minimo}</p>
            )}
          </div>
        </div>

        {/* Imagem do Produto */}
        <div>
          <label className="block text-sm font-medium text-gray-700 mb-2">
            Imagem do Produto
          </label>
          
          {/* Opções de Upload */}
          <div className="space-y-4">
            {/* Upload por Arquivo */}
            <div>
              <label htmlFor="file_upload" className="block text-sm font-medium text-gray-600 mb-2">
                Escolher arquivo do computador
              </label>
              <div className="relative">
                <input
                  type="file"
                  id="file_upload"
                  accept="image/*"
                  onChange={handleFileChange}
                  className="hidden"
                  disabled={isFormLoading}
                />
                <label
                  htmlFor="file_upload"
                  className={`flex items-center justify-center w-full px-4 py-2 border-2 border-dashed rounded-lg cursor-pointer transition-colors ${
                    isFormLoading 
                      ? 'border-gray-200 bg-gray-50 cursor-not-allowed' 
                      : 'border-gray-300 hover:border-green-400 hover:bg-green-50'
                  }`}
                >
                  <Upload className="h-5 w-5 text-gray-400 mr-2" />
                  <span className="text-sm text-gray-600">
                    {selectedFile ? selectedFile.name : 'Clique para selecionar uma imagem'}
                  </span>
                </label>
              </div>
            </div>

            {/* Divisor */}
            <div className="flex items-center">
              <div className="flex-1 border-t border-gray-300"></div>
              <span className="px-3 text-sm text-gray-500">ou</span>
              <div className="flex-1 border-t border-gray-300"></div>
            </div>

            {/* Upload por URL */}
            <div>
              <label htmlFor="url_da_imagem" className="block text-sm font-medium text-gray-600 mb-2">
                URL da imagem
              </label>
              <div className="relative">
                <div className="absolute inset-y-0 left-0 pl-3 flex items-center pointer-events-none">
                  <ImageIcon className="h-5 w-5 text-gray-400" />
                </div>
                <input
                  type="url"
                  id="url_da_imagem"
                  name="url_da_imagem"
                  value={formData.url_da_imagem}
                  onChange={handleImageUrlChange}
                  className="block w-full pl-10 pr-3 py-2 border border-gray-300 rounded-lg focus:ring-2 focus:ring-green-500 focus:border-green-500 transition-colors"
                  placeholder="https://exemplo.com/imagem.jpg"
                  disabled={isFormLoading}
                />
              </div>
            </div>
          </div>
          
          {/* Preview da Imagem */}
          {imagePreview && (
            <div className="mt-4">
              <p className="text-sm font-medium text-gray-700 mb-2">Preview:</p>
              <div className="relative inline-block">
                <img
                  src={imagePreview}
                  alt="Preview"
                  className="w-32 h-32 object-cover rounded-lg border border-gray-300"
                  onError={() => setImagePreview('')}
                />
                <button
                  type="button"
                  onClick={removeImage}
                  className="absolute -top-2 -right-2 bg-red-500 text-white rounded-full p-1 hover:bg-red-600 transition-colors"
                  disabled={isFormLoading}
                >
                  <X className="h-4 w-4" />
                </button>
              </div>
            </div>
          )}
        </div>

        {/* Status Ativo */}
        <div>
          <label className="block text-sm font-medium text-gray-700 mb-2">
            Status
          </label>
          <div className="flex items-center space-x-3">
            <button
              type="button"
              onClick={handleToggleAtivo}
              disabled={isFormLoading}
              className={`flex items-center space-x-2 px-4 py-2 rounded-lg border transition-colors ${
                formData.ativo
                  ? 'bg-green-50 border-green-200 text-green-700'
                  : 'bg-gray-50 border-gray-200 text-gray-700'
              } ${isFormLoading ? 'opacity-50 cursor-not-allowed' : 'hover:bg-opacity-80'}`}
            >
              {formData.ativo ? (
                <ToggleRight className="h-5 w-5 text-green-600" />
              ) : (
                <ToggleLeft className="h-5 w-5 text-gray-400" />
              )}
              <span className="font-medium">
                {formData.ativo ? 'Ativo' : 'Inativo'}
              </span>
            </button>
          </div>
          <p className="mt-1 text-sm text-gray-500">
            {formData.ativo 
              ? 'O produto estará disponível para venda' 
              : 'O produto ficará oculto e não poderá ser vendido'
            }
          </p>
        </div>

        {/* Informações do Estabelecimento */}
        {usuarioLogado?.estabelecimento && (
          <div className="bg-blue-50 border border-blue-200 rounded-lg p-4">
            <h3 className="text-sm font-medium text-blue-800 mb-1">
              Estabelecimento
            </h3>
            <p className="text-sm text-blue-600">
              Este produto será criado para: <strong>{usuarioLogado.estabelecimento.nome}</strong>
            </p>
          </div>
        )}

        {/* Botões */}
        <div className="flex flex-col sm:flex-row gap-2 sm:gap-3 pt-4 sm:pt-6 border-t border-gray-200 dark:border-gray-600 sm:justify-end">
          {onCancel && (
            <button
              type="button"
              onClick={onCancel}
              disabled={isFormLoading}
              className="w-full sm:w-auto px-4 sm:px-6 py-2 sm:py-3 text-sm sm:text-base bg-gray-600 text-white font-medium rounded-lg hover:bg-gray-700 focus:ring-2 focus:ring-gray-500 focus:ring-offset-2 transition-colors disabled:opacity-50 disabled:cursor-not-allowed"
            >
              Cancelar
            </button>
          )}

          <button
            type="submit"
            disabled={isFormLoading}
            style={{ backgroundColor: '#22C55E' }}
            className="w-full sm:w-auto px-4 sm:px-6 py-2 sm:py-3 text-sm sm:text-base text-white font-medium rounded-lg hover:bg-green-600 focus:ring-2 focus:ring-green-500 focus:ring-offset-2 transition-colors disabled:opacity-50 disabled:cursor-not-allowed"
            onMouseEnter={(e) => {
              if (!isFormLoading) {
                e.currentTarget.style.backgroundColor = '#16A34A';
              }
            }}
            onMouseLeave={(e) => {
              if (!isFormLoading) {
                e.currentTarget.style.backgroundColor = '#22C55E';
              }
            }}
          >
            {isFormLoading ? (
              <div className="flex items-center justify-center">
                <div className="animate-spin rounded-full h-4 w-4 sm:h-5 sm:w-5 border-b-2 border-white mr-2"></div>
                <span className="text-sm sm:text-base">{produto ? 'Atualizando...' : 'Cadastrando...'}</span>
              </div>
            ) : (
              produto ? 'Atualizar Produto' : 'Cadastrar Produto'
            )}
          </button>
        </div>
      </form>
    </div>
  );
}