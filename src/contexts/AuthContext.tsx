'use client';

import React, { createContext, useContext, useState, useEffect, ReactNode } from 'react';
import { useRouter } from 'next/navigation';

interface Usuario {
  id: number;
  email: string;
  nome: string;
  sobrenome?: string;
  ativo: boolean;
  tipo_usuario?: string;
  tipo?: string;
  codigo_estabelecimento?: number;
  estabelecimento?: {
    codigo: number;
    nome: string;
    tipo_estabelecimento: string;
  };
  created_at: string;
  updated_at: string;
}

interface AuthContextType {
  usuario: Usuario | null;
  loading: boolean;
  error: string | null;
  login: (email: string, senha: string) => Promise<void>;
  logout: () => void;
  isAuthenticated: boolean;
}

const AuthContext = createContext<AuthContextType | undefined>(undefined);

export { AuthContext };

export function useAuth() {
  const context = useContext(AuthContext);
  if (context === undefined) {
    throw new Error('useAuth deve ser usado dentro de um AuthProvider');
  }
  return context;
}

interface AuthProviderProps {
  children: ReactNode;
}

export function AuthProvider({ children }: AuthProviderProps) {
  const [usuario, setUsuario] = useState<Usuario | null>(null);
  const [loading, setLoading] = useState(true);
  const [error, setError] = useState<string | null>(null);
  const router = useRouter();

  // Verificar se há um usuário logado ao carregar a aplicação
  useEffect(() => {
    // Verificar se há um token salvo no localStorage ao carregar a aplicação
    const token = localStorage.getItem('token');
    if (token) {
      // Se há token, verificar se ainda é válido
      checkAuthStatus();
    } else {
      // Se não há token, definir como não autenticado
      setUsuario(null);
      setLoading(false);
    }
  }, []);

  const checkAuthStatus = async () => {
    try {
      const token = localStorage.getItem('token');
      
      const response = await fetch('/api/auth/verify', {
        method: 'GET',
        headers: {
          'Authorization': token ? `Bearer ${token}` : '',
          'Content-Type': 'application/json'
        },
        credentials: 'include',
      });

      if (response.ok) {
        const data = await response.json();
        setUsuario(data.usuario);
      } else {
        setUsuario(null);
        // Se o token for inválido, remover do localStorage
        if (token) {
          localStorage.removeItem('token');
        }
      }
    } catch (error) {
      console.error('Erro ao verificar autenticação:', error);
      setUsuario(null);
    } finally {
      setLoading(false);
    }
  };

  const login = async (email: string, senha: string, lembrarDeMim: boolean = false) => {
    setLoading(true);
    setError('');
    
    try {
      const response = await fetch('/api/auth/login', {
        method: 'POST',
        headers: {
          'Content-Type': 'application/json',
        },
        body: JSON.stringify({ email, senha, lembrarDeMim }),
      });
      
      const data = await response.json();

      if (response.ok && data.success) {
        setUsuario(data.usuario);
        setError('');
        
        // Armazenar o token no localStorage se fornecido
        if (data.token) {
          localStorage.setItem('token', data.token);
          console.log('Token salvo no localStorage:', data.token.substring(0, 20) + '...');
        }
      } else {
        // Tratar respostas HTTP válidas (incluindo 401, 400, etc.)
        const errorMessage = data.message || 'Erro ao fazer login';
        setError(errorMessage);
      }
    } catch (error) {
      console.error('=== ERRO DE REDE NO LOGIN ===');
      console.error('Erro completo:', error);
      const errorMessage = 'Erro de conexão. Verifique sua internet.';
      console.error('Erro no login:', errorMessage);
      setError(errorMessage);
    } finally {
      setLoading(false);
    }
  };

  const logout = async () => {
    try {
      await fetch('/api/auth/logout', {
        method: 'POST',
        credentials: 'include',
      });
    } catch (error) {
      console.error('Erro ao fazer logout:', error);
    } finally {
      setUsuario(null);
      setError(null);
      
      // Remover token do localStorage
      localStorage.removeItem('token');
      
      router.replace('/');
    }
  };

  const value: AuthContextType = {
    usuario,
    loading,
    error,
    login,
    logout,
    isAuthenticated: !!usuario,
  };

  return (
    <AuthContext.Provider value={value}>
      {children}
    </AuthContext.Provider>
  );
}