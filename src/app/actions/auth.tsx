'use server'

import { cookies } from "next/headers";
import api from "~/services/api";
import { ActionResult } from "~/types/api";

export async function login(email: string, password: string): Promise<ActionResult> {
  try {
    const body = { email, password };

    const { status, data, error } = await api<any>('/login', {
      method: 'POST',
      body: JSON.stringify(body),
    });

    if (error) {
      // Retorne o erro e o status
      return { success: false, error, status };
    }

    if (status === 200) {
      // Supondo que o token esteja em data.data.token e o usuário em data.data.user
      const token = data.data.token;
      const user = data.data.user;

      // Armazene o token nos cookies usando nookies
      cookies().set('token', token);

      return { success: true, message: 'Login bem-sucedido', status };
    } else {
      // Captura a mensagem de erro da API
      const errorMessage = data?.message || error || 'Falha no login';
      return { success: false, error: errorMessage, status };
    }
  } catch (error: any) {
    console.error('Erro no login:', error);
    return { success: false, error: error.message || 'Erro ao fazer login' };
  }
}

export async function logout(): Promise<ActionResult> {
  try {
    // Opcional: chamar o endpoint de logout na API
    await api<any>('/logout', {
      method: 'POST',
    });

    // Remover o token de autenticação dos cookies
    cookies().set('token', '');

    return { success: true, message: 'Logout bem-sucedido', status: 200 };
  } catch (error: any) {
    console.error('Erro no logout:', error);
    // Remover o token mesmo em caso de erro
    cookies().set('token', '');
    return {
      success: false,
      error: error.message || 'Erro ao fazer logout',
      status: 500,
    };
  }
}

export async function verifyEmail(token: string, email?: string): Promise<ActionResult> {
  try {
    const body = { token, email };

    const { status, data, error } = await api<any>('/email/verify', {
      method: 'POST',
      body: JSON.stringify(body),
    });

    if (status === 200) {
      return {
        success: true,
        message: data.message || 'E-mail verificado com sucesso.',
        status,
      };
    } else {
      const errorMessage = data?.message || error || 'Token inválido.';
      return { success: false, error: errorMessage, status };
    }
  } catch (error: any) {
    console.error('Erro no verifyEmail:', error);
    return {
      success: false,
      error: error.message || 'Erro ao verificar o e-mail',
      status: 500,
    };
  }
}

export async function sendEmailVerificationLink(email: string): Promise<ActionResult> {
  try {
    const body = { email };

    const { status, data, error } = await api<any>('/email/verification-notification', {
      method: 'POST',
      body: JSON.stringify(body),
    });

    if (status === 200) {
      return {
        success: true,
        message: data.message || 'Um novo link de verificação foi enviado para seu e-mail.',
        status,
      };
    } else {
      const errorMessage = data?.message || error || 'Ocorreu um erro ao reenviar o e-mail de verificação.';
      return { success: false, error: errorMessage, status };
    }
  } catch (error: any) {
    console.error('Erro no sendEmailVerificationLink:', error);
    return {
      success: false,
      error: error.message || 'Erro ao enviar o e-mail de verificação',
      status: 500,
    };
  }
}

export async function forgotPassword(email: string): Promise<ActionResult> {
  try {
    const body = { email };

    const { status, data, error } = await api<any>('/forgot-password', {
      method: 'POST',
      body: JSON.stringify(body),
    });

    if (error) {
      return { success: false, error: error || 'Ocorreu um erro' };
    }

    if (status === 200) {
      return { success: true, message: data.message || 'Operação bem-sucedida' };
    } else {
      return { success: false, error: data.message || 'Ocorreu um erro' };
    }
  } catch (error: any) {
    console.error('Error in forgotPassword:', error);
    return { success: false, error: error.message || 'Erro ao fazer requisição' };
  }
}

export async function resetPassword(
  email: string,
  token: string,
  password: string,
  password_confirmation: string
): Promise<ActionResult> {
  try {
    const body = {
      email,
      token,
      password,
      password_confirmation,
    };

    const { status, data, error } = await api<any>('/password-reset', {
      method: 'POST',
      body: JSON.stringify(body),
    });

    if (status === 200) {
      return {
        success: true,
        message: data.message || 'Sua senha foi redefinida com sucesso.',
        status,
      };
    } else {
      const errorMessage = data?.message || error || 'Ocorreu um erro ao redefinir a senha.';
      return { success: false, error: errorMessage, status };
    }
  } catch (error: any) {
    console.error('Erro no resetPassword:', error);
    return {
      success: false,
      error: error.message || 'Erro ao redefinir a senha',
      status: 500,
    };
  }
}