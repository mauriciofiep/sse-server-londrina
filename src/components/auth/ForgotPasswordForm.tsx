"use client";

import { forgotPassword } from '~/app/actions/auth'
import Image from 'next/image';
import { zodResolver } from "@hookform/resolvers/zod";
import { useForm } from "react-hook-form";
import { z } from "zod";
import { useState } from "react";

import {
  Card, CardHeader, CardContent, CardTitle, CardDescription,
  Form, FormControl, FormField, FormItem, FormMessage,
  Input, Button, LoadingSpinner
} from "@/components/ui";

const formSchema = z.object({
  email: z
    .string()
    .min(1, { message: "Este campo precisa ser preenchido." })
    .email("Este campo precisa ser um email válido."),
});

export default function ForgotPasswordForm() {
  const [successMessage, setSuccessMessage] = useState('');
  const [errorMessage, setErrorMessage] = useState('');
  const [loading, setLoading] = useState(false);

  const form = useForm<z.infer<typeof formSchema>>({
    resolver: zodResolver(formSchema),
    defaultValues: {
      email: "",
    },
  });


  async function onSubmit(values: z.infer<typeof formSchema>) {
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
        <CardTitle className="mt-4 block text-center ">Recuperação de Senha</CardTitle>
        <CardDescription className="mt-4 block text-center ">Digite seu email abaixo e vamos te enviar um link de redefinição de senha.</CardDescription>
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
              {errorMessage && (
                <p className="text-red-500 text-center">{errorMessage}</p>
              )}
              {successMessage && (
                <p className="text-green-500 text-center">{successMessage}</p>
              )}
              <Button type="submit" className="w-full">Enviar</Button>
              {loading && (<LoadingSpinner className="mx-auto" />)}
              <a href="/auth/login" className="mt-4 block text-center text-primary">
                Voltar para o login
              </a>
            </form>
          </Form>
        </div>
      </CardContent>
    </Card>
  );
}
