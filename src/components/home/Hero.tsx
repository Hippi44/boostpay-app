import { Zap } from 'lucide-react';
import styles from './Hero.module.css';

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
          Внутриигровая валюта, подписки и пополнения — быстро, выгодно и безопасно.
        </p>
      </div>

      <div className={styles.art} aria-hidden>
        <img className={styles.artImage} src={`${import.meta.env.BASE_URL}hero/hero.svg`} alt="" />
      </div>
    </section>
  );
}
