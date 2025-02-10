// app/send-email-verification/page.tsx

import VerifyEmailForm from '../components/VerifyEmailForm';
import styles from './../Auth.module.scss';

interface VerifyEmailPageProps {
  searchParams: {
    email?: string;
  };
}

export default function VerifyEmailPage({ searchParams }: VerifyEmailPageProps) {
  const email = searchParams.email || '';

  if (!email) {
    return (
      <div className="h-screen flex justify-center items-center">
        <div className={styles.container}>
          <p className="text-red-500">
            Nenhum endereço de e-mail fornecido. Por favor, acesse o link corretamente.
          </p>
        </div>
      </div>
    );
  }

  return (
    <div className="h-screen flex justify-center items-center">
      <div className={styles.container}>
        <VerifyEmailForm email={email} />;
      </div>
    </div>
  );
}
