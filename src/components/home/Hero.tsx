import { ArrowRight, LayoutGrid, Zap } from 'lucide-react';
import { Button } from '@/components/ui/Button';
import styles from './Hero.module.css';

/** Аватарки соцдоказательства: заменяются на реальные фото в public/avatars/. */
const faces = ['#8b5cf6', '#c084fc', '#6366f1'];

export function Hero() {
  return (
    <section className={styles.hero}>
      <div className={styles.text}>
        <p className={styles.badge}>
          <Zap size={13} aria-hidden />
          Мгновенная доставка
        </p>

        <h1 className={styles.title}>
          Цифровые товары
          <span className={styles.titleAccent}>для игр и сервисов</span>
        </h1>

        <p className={styles.subtitle}>
          Пополнение игровых аккаунтов, внутриигровая валюта, подписки и многое другое — быстро,
          выгодно и безопасно.
        </p>

        <div className={styles.actions}>
          <Button to="/catalog" size="lg" iconRight={<ArrowRight size={17} />}>
            Перейти к товарам
          </Button>
          <Button
            to="/catalog"
            size="lg"
            variant="secondary"
            iconRight={<LayoutGrid size={17} />}
          >
            Все категории
          </Button>
        </div>

        <div className={styles.proof}>
          <span className={styles.faces} aria-hidden>
            {faces.map((color) => (
              <span key={color} className={styles.face} style={{ background: color }} />
            ))}
          </span>
          <span className={styles.proofText}>
            <b>10 000+ довольных клиентов</b>
            покупают у нас каждый день
          </span>
        </div>
      </div>

      {/* Арт заменяется на свой файл: положить public/hero/hero.png и поменять src. */}
      <div className={styles.art} aria-hidden>
        <img className={styles.artImage} src={`${import.meta.env.BASE_URL}hero/hero.svg`} alt="" />
      </div>
    </section>
  );
}
