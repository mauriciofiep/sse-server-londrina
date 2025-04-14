'use server';

import { cookies } from 'next/headers';
import api from '~/services/api';
import { DefaultResponse } from '~/interfaces/api';
import { LoginResponseData } from '~/interfaces/auth';

export async function login(
  email: string,
  password: string,
): Promise<DefaultResponse<LoginResponseData>> {
  try {
    const body = { email, password };

    const result = await api<LoginResponseData>('/login', {
      method: 'POST',
      body: JSON.stringify(body),
    });

    if (result.success && result.data) {
      const token = result.data.token;

      cookies().set('token', token);

      return {
        ...result,
        message: result.message || 'Login bem-sucedido',
      };
    }

    return result;
  } catch (error: unknown) {
    console.error('Erro no login:', error);
    const errorMessage = error instanceof Error ? error.message : 'Erro ao fazer login';
    return { success: false, error: errorMessage, statusCode: 500 };
  }
}

export async function logout(): Promise<DefaultResponse<void>> {
  try {
    await api<void>('/logout', {
      method: 'POST',
    });

    cookies().delete('token');

    return { success: true, message: 'Logout bem-sucedido', statusCode: 200 };
  } catch (error: unknown) {
    console.error('Erro no logout:', error);

    cookies().delete('token');
    const errorMessage = error instanceof Error ? error.message : 'Erro ao fazer logout';
    return {
      success: false,
      error: errorMessage,
      statusCode: 500,
    };
  }
}

export async function verifyEmail(token: string, email?: string): Promise<DefaultResponse<void>> {
  try {
    const body = { token, email };

    const result = await api<void>('/email/verify', {
      method: 'POST',
      body: JSON.stringify(body),
    });

    return result;
  } catch (error: unknown) {
    console.error('Erro no verifyEmail:', error);
    const errorMessage = error instanceof Error ? error.message : 'Erro ao verificar o e-mail';
    return { success: false, error: errorMessage, statusCode: 500 };
  }
}

export async function sendEmailVerificationLink(email: string): Promise<DefaultResponse<void>> {
  try {
    const body = { email };

    const result = await api<void>('/email/verification-notification', {
      method: 'POST',
      body: JSON.stringify(body),
    });

    return result;
  } catch (error: unknown) {
    console.error('Erro no sendEmailVerificationLink:', error);
    const errorMessage =
      error instanceof Error ? error.message : 'Erro ao enviar o e-mail de verificação';
    return { success: false, error: errorMessage, statusCode: 500 };
  }
}

export async function forgotPassword(email: string): Promise<DefaultResponse<void>> {
  try {
    const body = { email };

    const result = await api<void>('/forgot-password', {
      method: 'POST',
      body: JSON.stringify(body),
    });

    return result;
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
): Promise<DefaultResponse<void>> {
  try {
    const body = {
      email,
      token,
      password,
      password_confirmation,
    };

    const result = await api<void>('/password-reset', {
      method: 'POST',
      body: JSON.stringify(body),
    });

    return result;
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
