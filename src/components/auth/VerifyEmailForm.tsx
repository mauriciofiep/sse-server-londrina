"use client";

import Image from 'next/image';
import { useState, useEffect } from 'react';
import { sendEmailVerificationLink } from '~/app/actions/auth'

import {
  Card, CardHeader, CardContent, CardTitle, CardDescription,
  Input, Button
} from "@/components/ui";

interface VerifyEmailFormProps {
  email: string;
}

export default function VerifyEmailForm({ email }: VerifyEmailFormProps) {

  const [errorMessage, setErrorMessage] = useState('');
  const [successMessage, setSuccessMessage] = useState('');
  const [loading, setLoading] = useState(false);
  const [cooldown, setCooldown] = useState(0);

  useEffect(() => {
    let timer: NodeJS.Timeout;
    if (cooldown > 0) {
      timer = setTimeout(() => {
        setCooldown(cooldown - 1);
      }, 1000);
    }
    return () => clearTimeout(timer);
  }, [cooldown]);

  const handleResendEmail = async () => {
    if (cooldown > 0) return;

    setLoading(true);
    setErrorMessage('');
    setSuccessMessage('');

    try {
      const result = await sendEmailVerificationLink(email);

      if (result.success) {
        setSuccessMessage(result.message ?? 'Um novo link de verificação foi enviado para seu e-mail.');
        setCooldown(10); // Inicia o cooldown de 10 segundos
      } else {
        setErrorMessage(result.error ?? 'Ocorreu um erro ao reenviar o e-mail de verificação.');
      }
    } catch (error) {
      setErrorMessage('Erro no servidor. Tente novamente mais tarde.');
    } finally {
      setLoading(false);
    }
  };

  return (
    <Card className="mx-auto max-w-sm">
      <CardHeader className="space-y-1">
        <Image
          src="/images/logo.png"
          alt="Logo"
          height={71}
          width={384}
        />
        <br />
        <br />
        <CardTitle className="mt-4 block text-center ">Verificação de Email</CardTitle>
        <CardDescription className="mt-4 block text-center ">Cheque sua caixa de entrada e verifique seu email clicando no link. Caso não tenha recebido tente enviar novamente através do botão abaixo.</CardDescription>
      </CardHeader>
      <CardContent>
        <div className="space-y-4">
          <div>
            <Input placeholder="Email" value={email} disabled />
          </div>
          {errorMessage && (
            <p className="text-red-500 text-center">{errorMessage}</p>
          )}
          {successMessage && (
            <p className="text-green-500 text-center">{successMessage}</p>
          )}
          <Button
            className="w-full"
            onClick={handleResendEmail}
            disabled={loading || cooldown > 0}
          >
            {loading ? (
              <div className="flex items-center justify-center">
                <svg
                  className="animate-spin h-5 w-5 text-white"
                  xmlns="http://www.w3.org/2000/svg"
                  fill="none"
                  viewBox="0 0 24 24"
                >
                  <circle
                    className="opacity-25"
                    cx="12"
                    cy="12"
                    r="10"
                    stroke="currentColor"
                    strokeWidth="4"
                  ></circle>
                  <path
                    className="opacity-75"
                    fill="currentColor"
                    d="M4 12a8 8 0 018-8v8H4z"
                  ></path>
                </svg>
              </div>
            ) : cooldown > 0 ? (
              `Reenviar e-mail em ${cooldown}s`
            ) : (
              'Reenviar E-mail'
            )}
          </Button>
          <a href="/auth/login" className="mt-4 block text-center text-primary">
            Voltar ao Login
          </a>
        </div>
      </CardContent>
    </Card>
  );
}
