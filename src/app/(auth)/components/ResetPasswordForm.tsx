'use client';

import { ROUTES } from '~/configs/routes';
import { resetPassword } from '~/app/actions/auth';
import Image from 'next/image';
import { zodResolver } from '@hookform/resolvers/zod';
import { useForm } from 'react-hook-form';
import { z } from 'zod';
import { useState } from 'react';
import { resetPasswordFormSchema } from '~/validations/auth';

import {
  CardHeader,
  CardContent,
  CardTitle,
  CardDescription,
  CardResponsive,
  Form,
  FormControl,
  FormField,
  FormItem,
  FormMessage,
  Button,
  LoadingSpinner,
  PasswordInput,
} from '@/components/ui';

interface ResetPasswordFormProps {
  token: string;
  email: string;
}

export default function ResetPasswordForm({ token, email }: ResetPasswordFormProps) {
  const [successMessage, setSuccessMessage] = useState('');
  const [errorMessage, setErrorMessage] = useState('');
  const [loading, setLoading] = useState(false);

  const form = useForm<z.infer<typeof resetPasswordFormSchema>>({
    resolver: zodResolver(resetPasswordFormSchema),
    defaultValues: {
      password: '',
      password_confirmation: '',
    },
  });

  async function onSubmit(values: z.infer<typeof resetPasswordFormSchema>) {
    setLoading(true);
    setErrorMessage('');
    setSuccessMessage('');

    try {
      const result = await resetPassword(
        email,
        token,
        values.password,
        values.password_confirmation,
      );

      setLoading(false);

      if (result.success) {
        setSuccessMessage(result.message ?? 'Sua senha foi redefinida!');
        setErrorMessage('');
      } else {
        setErrorMessage(result.error ?? 'Ocorreu um erro ao redefinir a senha.');
        setSuccessMessage('');
      }
    } catch {
      setErrorMessage('Erro no servidor. Tente novamente mais tarde.');
      setSuccessMessage('');
      setLoading(false);
    }
  }

  return (
    <CardResponsive>
      <CardHeader className="space-y-1">
        <Image src="/images/logo.png" alt="Logo" height={71} width={384} />
        <br />
        <br />
        <CardTitle className="mt-4 block text-center ">Recuperação de Senha</CardTitle>
        <CardDescription className="mt-4 block text-center ">
          Digite sua nova senha abaixo
        </CardDescription>
      </CardHeader>
      <CardContent>
        <div className="space-y-4">
          <Form {...form}>
            <form onSubmit={form.handleSubmit(onSubmit)} className="space-y-8">
              <FormField
                control={form.control}
                name="password"
                render={({ field }) => (
                  <FormItem>
                    <FormControl>
                      <PasswordInput type="password" placeholder="Nova Senha" {...field} />
                    </FormControl>
                    <FormMessage />
                  </FormItem>
                )}
              />
              <FormField
                control={form.control}
                name="password_confirmation"
                render={({ field }) => (
                  <FormItem>
                    <FormControl>
                      <PasswordInput
                        type="password"
                        placeholder="Confirme a Nova Senha"
                        {...field}
                      />
                    </FormControl>
                    <FormMessage />
                  </FormItem>
                )}
              />
              {errorMessage && <p className="text-red-500 text-center">{errorMessage}</p>}
              {successMessage && <p className="text-green-500 text-center">{successMessage}</p>}
              <Button type="submit" className="w-full">
                Redefinir Senha
              </Button>
              {loading && <LoadingSpinner className="mx-auto" />}
              <a href={ROUTES.LOGIN} className="mt-4 block text-center text-primary">
                Ir para o login
              </a>
            </form>
          </Form>
        </div>
      </CardContent>
    </CardResponsive>
  );
}
