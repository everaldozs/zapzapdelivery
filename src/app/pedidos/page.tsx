'use client';

import React, { useState } from 'react';
import { useAuth } from '@/contexts/AuthContext';
import { Plus, List, BarChart3 } from 'lucide-react';
import { useRouter } from 'next/navigation';

export default function PedidosPage() {
  const { usuario } = useAuth();
  const router = useRouter();

  if (!usuario) {
    router.push('/');
    return null;
  }

  return (
    <div className="min-h-screen bg-gray-50 dark:bg-gray-900">
      <div className="max-w-7xl mx-auto px-4 sm:px-6 lg:px-8 py-8">
        {/* Header */}
        <div className="mb-8">
          <h1 className="text-3xl font-bold text-gray-900 dark:text-white">
            Gerenciar Pedidos
          </h1>
          <p className="mt-2 text-gray-600 dark:text-gray-400">
            Gerencie todos os pedidos do seu estabelecimento
          </p>
        </div>

        {/* Menu de Ações */}
        <div className="grid grid-cols-1 md:grid-cols-3 gap-6 mb-8">
          {/* Cadastrar Pedidos */}
          <div 
            onClick={() => router.push('/pedidos/cadastrar')}
            className="bg-white dark:bg-gray-800 rounded-lg shadow-md p-6 cursor-pointer hover:shadow-lg transition-shadow border-l-4 border-green-500"
          >
            <div className="flex items-center">
              <div className="flex-shrink-0">
                <Plus className="h-8 w-8 text-green-500" />
              </div>
              <div className="ml-4">
                <h3 className="text-lg font-semibold text-gray-900 dark:text-white">
                  Cadastrar Pedidos
                </h3>
                <p className="text-sm text-gray-600 dark:text-gray-400">
                  Criar um novo pedido no sistema
                </p>
              </div>
            </div>
          </div>

          {/* Listar Pedidos */}
          <div 
            onClick={() => router.push('/pedidos/listar')}
            className="bg-white dark:bg-gray-800 rounded-lg shadow-md p-6 cursor-pointer hover:shadow-lg transition-shadow border-l-4 border-blue-500"
          >
            <div className="flex items-center">
              <div className="flex-shrink-0">
                <List className="h-8 w-8 text-blue-500" />
              </div>
              <div className="ml-4">
                <h3 className="text-lg font-semibold text-gray-900 dark:text-white">
                  Listar Pedidos
                </h3>
                <p className="text-sm text-gray-600 dark:text-gray-400">
                  Visualizar todos os pedidos
                </p>
              </div>
            </div>
          </div>

          {/* Relatórios */}
          <div 
            onClick={() => router.push('/pedidos/relatorios')}
            className="bg-white dark:bg-gray-800 rounded-lg shadow-md p-6 cursor-pointer hover:shadow-lg transition-shadow border-l-4 border-purple-500"
          >
            <div className="flex items-center">
              <div className="flex-shrink-0">
                <BarChart3 className="h-8 w-8 text-purple-500" />
              </div>
              <div className="ml-4">
                <h3 className="text-lg font-semibold text-gray-900 dark:text-white">
                  Relatórios
                </h3>
                <p className="text-sm text-gray-600 dark:text-gray-400">
                  Análises e estatísticas
                </p>
              </div>
            </div>
          </div>
        </div>

        {/* Estatísticas Rápidas */}
        <div className="grid grid-cols-1 md:grid-cols-4 gap-4">
          <div className="bg-white dark:bg-gray-800 rounded-lg shadow p-6">
            <div className="text-2xl font-bold text-green-600">0</div>
            <div className="text-sm text-gray-600 dark:text-gray-400">Pedidos Hoje</div>
          </div>
          <div className="bg-white dark:bg-gray-800 rounded-lg shadow p-6">
            <div className="text-2xl font-bold text-blue-600">0</div>
            <div className="text-sm text-gray-600 dark:text-gray-400">Em Preparo</div>
          </div>
          <div className="bg-white dark:bg-gray-800 rounded-lg shadow p-6">
            <div className="text-2xl font-bold text-yellow-600">0</div>
            <div className="text-sm text-gray-600 dark:text-gray-400">Aguardando</div>
          </div>
          <div className="bg-white dark:bg-gray-800 rounded-lg shadow p-6">
            <div className="text-2xl font-bold text-purple-600">R$ 0,00</div>
            <div className="text-sm text-gray-600 dark:text-gray-400">Faturamento</div>
          </div>
        </div>
      </div>
    </div>
  );
}