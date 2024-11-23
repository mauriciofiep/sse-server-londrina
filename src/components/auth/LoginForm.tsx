"use client";

import { login } from '~/app/actions/auth'
import Image from 'next/image';
import { zodResolver } from "@hookform/resolvers/zod";
import { useForm } from "react-hook-form";
import { z } from "zod";
import { useState } from "react";
import { useRouter } from 'next/navigation';

import {
  Card, CardHeader, CardContent, CardTitle, CardDescription,
  Form, FormControl, FormField, FormItem, FormMessage,
  Input, Button, LoadingSpinner, PasswordInput
} from "@/components/ui";

const formSchema = z.object({
  email: z
    .string()
    .min(1, { message: "Este campo precisa ser preenchido." })
    .email("Este campo precisa ser um email válido.")
    .trim(),
  password: z
    .string()
    .min(6, { message: "A senha deve ter no mínimo 6 caracteres" })
    .trim(),
});


export default function LoginForm() {
  const router = useRouter();
  const [errorMessage, setErrorMessage] = useState('');
  const [loading, setLoading] = useState(false);

  const form = useForm<z.infer<typeof formSchema>>({
    resolver: zodResolver(formSchema),
    defaultValues: {
      email: "",
      password: "",
    },
  });

  async function onSubmit(values: z.infer<typeof formSchema>) {
    setLoading(true);

    const result = await login(values.email, values.password);

    setLoading(false);

    if (result.success) {
      // Login bem-sucedido
      router.push('/admin');
    } else {
      if (result.status === 422) {
        // Email não verificado
        router.push(`/auth/send-email-verification?email=${encodeURIComponent(values.email)}`);
      } else {
        // Outros erros
        setErrorMessage(result.error ?? 'Ocorreu um erro');
      }
    }
  }

  return (
    <Card className="mx-auto max-w-sm">
      <CardHeader className="space-y-1">
        <Image
          src="/images/logo.png"
          alt="Logo"
          height={71}
          width={384}
        />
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
              {errorMessage && (
                <p className="text-red-500 text-center">{errorMessage}</p>
              )}
              <Button type="submit" className="w-full">Entrar</Button>
              {loading && (<LoadingSpinner className="mx-auto" />)}
              <a href="/auth/forgot-password" className="mt-4 block text-center text-primary">
                Esqueceu a senha?
              </a>
            </form>
          </Form>
        </div>
      </CardContent>
    </Card>
  );
}
