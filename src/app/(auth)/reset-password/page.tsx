// app/reset-password/page.tsx

import ResetPasswordForm from '../components/ResetPasswordForm';
import styles from './../Auth.module.scss';

interface ResetPasswordPageProps {
  searchParams: {
    token?: string;
    email?: string;
  };
}

export default function ResetPasswordPage({ searchParams }: ResetPasswordPageProps) {
  const token = searchParams.token || '';
  const email = searchParams.email || '';

  // Verifica se o token e o email estão presentes
  if (!token || !email) {
    return (
      <div className="h-screen flex justify-center items-center">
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
        <ResetPasswordForm token={token} email={email} />
      </div>
    </div>
  );
}
