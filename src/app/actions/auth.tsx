'use server';

import { cookies } from 'next/headers';
import api from '~/services/api';
import { ActionResult } from '~/interfaces/api';
import {
  LoginResponseData,
  ForgotPasswordResponseData,
  VerifyEmailResponseData,
  ResetPasswordResponseData,
  SendEmailVerificationNotificationResponseData,
} from '~/interfaces/auth';

export async function login(email: string, password: string): Promise<ActionResult<void>> {
  try {
    const body = { email, password };

    const { statusCode, data, error } = await api<LoginResponseData>('/login', {
      method: 'POST',
      body: JSON.stringify(body),
    });

    if (error) {
      // Retorne o erro e o statusCode
      return { success: false, error, statusCode };
    }

    if (statusCode === 200 && data) {
      // Supondo que o token esteja em data.data.token e o usuário em data.data.user
      const token = data.data.token;

      // Armazene o token nos cookies usando nookies
      cookies().set('token', token);

      return { success: true, message: 'Login bem-sucedido', statusCode };
    } else {
      // Captura a mensagem de erro da API
      const errorMessage = data?.message || error || 'Falha no login';
      return { success: false, error: errorMessage, statusCode };
    }
  } catch (error: unknown) {
    console.error('Erro no login:', error);
    const errorMessage = error instanceof Error ? error.message : 'Erro ao fazer login';
    return { success: false, error: errorMessage, statusCode: 500 };
  }
}

export async function logout(): Promise<ActionResult<void>> {
  try {
    // Opcional: chamar o endpoint de logout na API
    await api<void>('/logout', {
      method: 'POST',
    });

    // Remover o token de autenticação dos cookies
    cookies().delete('token');

    return { success: true, message: 'Logout bem-sucedido', statusCode: 200 };
  } catch (error: unknown) {
    console.error('Erro no logout:', error);
    // Remover o token de autenticação dos cookies
    cookies().delete('token');
    const errorMessage = error instanceof Error ? error.message : 'Erro ao fazer logout';
    return {
      success: false,
      error: errorMessage,
      statusCode: 500,
    };
  }
}

export async function verifyEmail(token: string, email?: string): Promise<ActionResult<void>> {
  try {
    const body = { token, email };

    const { statusCode, data, error } = await api<VerifyEmailResponseData>('/email/verify', {
      method: 'POST',
      body: JSON.stringify(body),
    });

    if (statusCode === 200 && data) {
      return {
        success: true,
        message: data.message || 'E-mail verificado com sucesso.',
        statusCode,
      };
    } else {
      const errorMessage = data?.message || error || 'Token inválido.';
      return { success: false, error: errorMessage, statusCode };
    }
  } catch (error: unknown) {
    console.error('Erro no verifyEmail:', error);
    const errorMessage = error instanceof Error ? error.message : 'Erro ao verificar o e-mail';
    return { success: false, error: errorMessage, statusCode: 500 };
  }
}

export async function sendEmailVerificationLink(email: string): Promise<ActionResult<void>> {
  try {
    const body = { email };

    const { statusCode, data, error } = await api<SendEmailVerificationNotificationResponseData>(
      '/email/verification-notification',
      {
        method: 'POST',
        body: JSON.stringify(body),
      },
    );

    if (statusCode === 200 && data) {
      return {
        success: true,
        message: data.message || 'Um novo link de verificação foi enviado para seu e-mail.',
        statusCode,
      };
    } else {
      const errorMessage =
        data?.message || error || 'Ocorreu um erro ao reenviar o e-mail de verificação.';
      return { success: false, error: errorMessage, statusCode };
    }
  } catch (error: unknown) {
    console.error('Erro no sendEmailVerificationLink:', error);
    const errorMessage =
      error instanceof Error ? error.message : 'Erro ao enviar o e-mail de verificação';
    return { success: false, error: errorMessage, statusCode: 500 };
  }
}

export async function forgotPassword(email: string): Promise<ActionResult<void>> {
  try {
    const body = { email };

    const { statusCode, data, error } = await api<ForgotPasswordResponseData>('/forgot-password', {
      method: 'POST',
      body: JSON.stringify(body),
    });

    if (statusCode === 200 && data) {
      return { success: true, message: data.message || 'Operação bem-sucedida', statusCode };
    } else {
      const errorMessage = data?.message || error || 'Ocorreu um erro';
      return { success: false, error: errorMessage, statusCode };
    }
  } catch (error: unknown) {
    console.error('Erro no forgotPassword:', error);
    const errorMessage = error instanceof Error ? error.message : 'Erro ao fazer requisição';
    return { success: false, error: errorMessage, statusCode: 500 };
  }
}

export async function resetPassword(
  email: string,
  token: string,
  password: string,
  password_confirmation: string,
): Promise<ActionResult<void>> {
  try {
    const body = {
      email,
      token,
      password,
      password_confirmation,
    };

    const { statusCode, data, error } = await api<ResetPasswordResponseData>('/password-reset', {
      method: 'POST',
      body: JSON.stringify(body),
    });

    if (statusCode === 200 && data) {
      return {
        success: true,
        message: data.message || 'Sua senha foi redefinida com sucesso.',
        statusCode,
      };
    } else {
      const errorMessage = data?.message || error || 'Ocorreu um erro ao redefinir a senha.';
      return { success: false, error: errorMessage, statusCode };
    }
  } catch (error: unknown) {
    console.error('Erro no resetPassword:', error);
    const errorMessage = error instanceof Error ? error.message : 'Erro ao redefinir a senha';
    return {
      success: false,
      error: errorMessage,
      statusCode: 500,
    };
  }
}
