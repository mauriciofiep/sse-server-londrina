// components/VerifyEmailPage.tsx

'use client';

import { verifyEmail } from '~/app/actions/auth'
import { useState, useEffect } from 'react';
import { useRouter } from 'next/navigation';
import Image from 'next/image';

import {
  Card, CardHeader, CardContent, Button
} from "@/components/ui";

interface VerifyEmailPageProps {
  token: string;
  email?: string;
}

export default function VerifyEmailPage({ token, email }: VerifyEmailPageProps) {
  const router = useRouter();
  const [message, setMessage] = useState('');
  const [isSuccess, setIsSuccess] = useState<boolean | null>(null);
  const [loading, setLoading] = useState(true);

  useEffect(() => {
    const verifyUserEmail = async () => {
      const result = await verifyEmail(token, email);

      setLoading(false);

      if (result.success) {
        setMessage(result.message ?? 'E-mail verificado com sucesso.');
        setIsSuccess(true);
      } else {
        setMessage(result.error ?? 'Token inválido.');
        setIsSuccess(false);
      }
    };

    verifyUserEmail();
  }, [token, email]);


  const handleGoToLogin = () => {
    router.push('/auth/login');
  };

  return (
    <Card className="mx-auto max-w-sm">
      <CardHeader className="space-y-1">
        <Image src="/images/logo.png" alt="Logo" height={71} width={384} />
      </CardHeader>
      <CardContent>
        <div className="space-y-4">
          {loading ? (
            <div className="flex items-center justify-center">
              <svg
                className="animate-spin h-10 w-10 text-primary"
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
          ) : (
            <>
              <p
                className={`text-center ${isSuccess ? 'text-green-500' : 'text-red-500'
                  }`}
              >
                {message}
              </p>
              <Button className="w-full mt-4" onClick={handleGoToLogin}>
                Voltar ao Login
              </Button>
            </>
          )}
        </div>
      </CardContent>
    </Card>
  );
}
