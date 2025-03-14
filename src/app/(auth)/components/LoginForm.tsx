'use client';

import { ROUTES } from '~/configs/routes';
import { login } from '~/app/actions/auth';
import Image from 'next/image';
import { zodResolver } from '@hookform/resolvers/zod';
import { useForm } from 'react-hook-form';
import { z } from 'zod';
import { useState } from 'react';
import { useRouter } from 'next/navigation';
import { loginFormSchema } from '~/validations/auth';

import {
  CardHeader,
  CardContent,
  CardResponsive,
  Form,
  FormControl,
  FormField,
  FormItem,
  FormMessage,
  Input,
  Button,
  LoadingSpinner,
  PasswordInput,
} from '@/components/ui';
import Link from 'next/link';

type FormValues = z.infer<typeof loginFormSchema>;

export default function LoginForm() {
  const router = useRouter();
  const [errorMessage, setErrorMessage] = useState('');
  const [loading, setLoading] = useState(false);

  const form = useForm<FormValues>({
    resolver: zodResolver(loginFormSchema),
    defaultValues: {
      email: '',
      password: '',
    },
  });

  async function onSubmit(values: FormValues) {
    setLoading(true);

    const result = await login(values.email, values.password);

    if (result.success) {
      // Login bem-sucedido
      router.push(ROUTES.HOME);
    } else {
      if (result.statusCode === 422) {
        // Email não verificado
        router.push(`${ROUTES.SEND_VERIFICATION_EMAIL(values.email)}`);
      } else {
        // Outros erros
        setErrorMessage(result.error ?? 'Ocorreu um erro');
        setLoading(false);
      }
    }
  }

  return (
    <CardResponsive>
      <CardHeader className="space-y-1">
        <Image src="/images/logo.png" alt="Logo" height={71} width={384} />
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
              <FormField
                control={form.control}
                name="password"
                render={({ field }) => (
                  <FormItem>
                    <FormControl>
                      <PasswordInput type="password" placeholder="Senha" {...field} />
                    </FormControl>
                    <FormMessage />
                  </FormItem>
                )}
              />
              {errorMessage && <p className="text-red-500 text-center">{errorMessage}</p>}
              <Button disabled={loading} type="submit" className="w-full">
                Entrar
              </Button>
              {loading && <LoadingSpinner className="mx-auto" />}
              <Link href={ROUTES.FORGOT_PASSWORD} className="mt-4 block text-center text-primary">
                Esqueceu a senha?
              </Link>
            </form>
          </Form>
        </div>
      </CardContent>
    </CardResponsive>
  );
}
