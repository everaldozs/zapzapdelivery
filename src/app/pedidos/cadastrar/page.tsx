'use client';

import CadastrarPedido from '@/components/Pedidos/CadastrarPedido';
import { useRouter } from 'next/navigation';

export default function CadastrarPedidoPage() {
  const router = useRouter();

  const handleVoltar = () => {
    router.push('/pedidos');
  };

  const handleSuccess = () => {
    router.push('/pedidos');
  };

  return (
    <div className="container mx-auto px-4 py-8">
      <CadastrarPedido 
        onVoltar={handleVoltar}
        onSuccess={handleSuccess}
        onCancel={handleVoltar}
      />
    </div>
  );
}