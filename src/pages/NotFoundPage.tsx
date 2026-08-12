import { Compass } from 'lucide-react';
import { Button } from '@/components/ui/Button';
import styles from './NotFoundPage.module.css';

export function NotFoundPage() {
  return (
    <div className={styles.page}>
      <div className="container">
        <div className={styles.box}>
          <span className={styles.icon} aria-hidden>
            <Compass size={26} />
          </span>
          <p className={styles.code}>404</p>
          <h1 className={styles.title}>Страница не найдена</h1>
          <p className={styles.text}>
            Возможно, ссылка устарела или товар больше не продаётся. Загляните в каталог — там есть
            что-то похожее.
          </p>
          <div className={styles.actions}>
            <Button to="/catalog">В каталог</Button>
            <Button to="/" variant="secondary">
              На главную
            </Button>
          </div>
        </div>
      </div>
    </div>
  );
}
