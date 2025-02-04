// app/auth/forgot-password/page.tsx

import ForgotPasswordForm from '../components/ForgotPasswordForm';
import styles from './../Auth.module.scss';

export default function ForgotPasswordPage() {
  return (
    <div className="h-screen flex justify-center items-center">
      <div className={styles.container}>
        <ForgotPasswordForm />
      </div>
    </div>
  );
}
