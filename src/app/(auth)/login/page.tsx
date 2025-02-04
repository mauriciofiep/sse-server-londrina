import LoginForm from '../components/LoginForm';
import styles from './../Auth.module.scss';

export default function LoginPage() {
  return (
    <div className="h-screen flex justify-center items-center">
      <div className={styles.container}>
        <LoginForm />
      </div>
    </div>
  );
}
