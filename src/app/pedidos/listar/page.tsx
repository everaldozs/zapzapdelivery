'use client';

import ListarPedidos from '@/components/Pedidos/ListarPedidos';
import { useAuth } from '@/contexts/AuthContext';
import { useRouter } from 'next/navigation';

export default function ListarPedidosPage() {
  const { usuario } = useAuth();
  const router = useRouter();

  const handleNovoPedido = () => {
    router.push('/pedidos/cadastrar');
  };

  return (
    <div className="min-h-screen bg-gray-50 dark:bg-gray-900 p-6">
      <div className="max-w-7xl mx-auto">
        <ListarPedidos userRole={usuario?.tipo_usuario} onNovo={handleNovoPedido} />
      </div>
    </div>
  );
}