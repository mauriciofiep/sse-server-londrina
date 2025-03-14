'use client';

import { ROUTES } from '~/configs/routes';
import { forgotPassword } from '~/app/actions/auth';
import Image from 'next/image';
import { zodResolver } from '@hookform/resolvers/zod';
import { useForm } from 'react-hook-form';
import { z } from 'zod';
import { useState } from 'react';
import { forgotPasswordFormSchema } from '~/validations/auth';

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
  Input,
  Button,
  LoadingSpinner,
} from '@/components/ui';
import Link from 'next/link';

export default function ForgotPasswordForm() {
  const [successMessage, setSuccessMessage] = useState('');
  const [errorMessage, setErrorMessage] = useState('');
  const [loading, setLoading] = useState(false);

  const form = useForm<z.infer<typeof forgotPasswordFormSchema>>({
    resolver: zodResolver(forgotPasswordFormSchema),
    defaultValues: {
      email: '',
    },
  });

  async function onSubmit(values: z.infer<typeof forgotPasswordFormSchema>) {
    setLoading(true);

    const result = await forgotPassword(values.email);

    setLoading(false);

    if (result.success) {
      setSuccessMessage(result.message ?? '');
      setErrorMessage('');
    } else {
      setErrorMessage(result.error ?? '');
      setSuccessMessage('');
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
          Digite seu email abaixo e vamos te enviar um link de redefinição de senha.
        </CardDescription>
      </CardHeader>
      <CardContent>
        <div className="space-y-4">
          <Form {...form}>
            <form onSubmit={form.handleSubmit(onSubmit)} className="space-y-8">
              <FormField
                control={form.control}
                name="email"
                render={({ field }) => (
                  <FormItem>
                    <FormControl>
                      <Input placeholder="Email" {...field} />
                    </FormControl>
                    <FormMessage />
                  </FormItem>
                )}
              />
              {errorMessage && <p className="text-red-500 text-center">{errorMessage}</p>}
              {successMessage && <p className="text-green-500 text-center">{successMessage}</p>}
              <Button type="submit" className="w-full">
                Enviar
              </Button>
              {loading && <LoadingSpinner className="mx-auto" />}
              <Link href={ROUTES.LOGIN} className="mt-4 block text-center text-primary">
                Voltar para o login
              </Link>
            </form>
          </Form>
        </div>
      </CardContent>
    </CardResponsive>
  );
}
