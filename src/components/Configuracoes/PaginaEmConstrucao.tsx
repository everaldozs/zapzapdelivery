import React from 'react';

interface PaginaEmConstrucaoProps {
  nomeSubmenu: string;
}

const PaginaEmConstrucao: React.FC<PaginaEmConstrucaoProps> = ({ nomeSubmenu }) => {
  return (
    <div className="min-h-screen bg-gray-50 flex items-center justify-center">
      <div className="text-center max-w-md mx-auto px-6">
        {/* Ícone de construção */}
        <div className="text-8xl mb-6">
          🚧
        </div>
        
        {/* Título principal */}
        <h1 className="text-3xl font-bold text-gray-800 mb-4">
          A Página {nomeSubmenu} está em construção
        </h1>
        
        {/* Texto explicativo */}
        <p className="text-gray-600 text-lg mb-8">
          Esta funcionalidade está sendo desenvolvida e estará disponível em breve.
        </p>
        
        {/* Linha decorativa */}
        <div className="w-24 h-1 bg-blue-500 mx-auto rounded-full"></div>
      </div>
    </div>
  );
};

export default PaginaEmConstrucao;