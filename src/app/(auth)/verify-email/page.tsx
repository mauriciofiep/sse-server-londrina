// app/verify-email/page.tsx

import VerifyEmailPage from '../components/VerifyEmailPage';
import styles from './../Auth.module.scss';

interface VerifyEmailPageProps {
  searchParams: {
    token?: string;
    email?: string;
  };
}

export default function VerifyEmail({ searchParams }: VerifyEmailPageProps) {
  const token = searchParams.token || '';
  const email = searchParams.email || '';

  if (!token || !email) {
    return (
      <div className="flex items-center justify-center h-screen">
        <div className={styles.container}>
          <p className="text-red-500">
            Link inválido. Por favor, verifique o link enviado por e-mail.
          </p>
        </div>
      </div>
    );
  }

  return (
    <div className="h-screen flex justify-center items-center">
      <div className={styles.container}>
        <VerifyEmailPage token={token} email={email} />;
      </div>
    </div>
  );
}
