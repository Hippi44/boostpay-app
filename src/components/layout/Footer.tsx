import { Link } from 'react-router-dom';
import { Mail, MessageCircle, Send, Users } from 'lucide-react';
import { getCategoriesSync } from '@/api/catalog';
import { contacts, copyrightYears } from '@/data/contacts';
import { Button } from '@/components/ui/Button';
import { Logo } from './Logo';
import styles from './Footer.module.css';

const info = [
  { to: '/support', label: 'Поддержка' },
  { to: '/support#faq', label: 'Частые вопросы' },
  { to: '/support#delivery', label: 'Как проходит выдача' },
  { to: '/support#refund', label: 'Возврат средств' },
];

const account = [
  { to: '/account/orders', label: 'Мои заказы' },
  { to: '/account/profile', label: 'Профиль' },
  { to: '/account/payments', label: 'Способы оплаты' },
  { to: '/account/favorites', label: 'Избранное' },
];

const socials = [
  { href: contacts.telegramUrl, label: 'Telegram', icon: Send },
  { href: contacts.discord, label: 'Discord', icon: Users },
  { href: contacts.vk, label: 'ВКонтакте', icon: MessageCircle },
];

/** Способы оплаты, которые реально работают в 2026-м: QIWI закрылся в 2024-м. */
const paySystems = ['СБП', 'МИР', 'VISA', 'mastercard', 'ЮMoney', 'USDT'];

export function Footer() {
  const categories = getCategoriesSync();

  return (
    <footer className={styles.footer}>
      <div className="container">
        <div className={styles.top}>
          <div className={styles.brand}>
            <Logo />
            <p className={styles.about}>
              Цифровые товары для игр и сервисов: внутриигровая валюта, пополнения, подписки и
              подарочные карты. Мгновенная выдача и безопасная оплата.
            </p>
            <div className={styles.socials}>
              {socials.map(({ href, label, icon: Icon }) => (
                <a
                  key={label}
                  href={href}
                  target="_blank"
                  rel="noreferrer"
                  className={styles.social}
                  aria-label={label}
                >
                  <Icon size={17} aria-hidden />
                </a>
              ))}
            </div>
          </div>

          <nav className={styles.column} aria-label="Каталог">
            <h3 className={styles.columnTitle}>Каталог</h3>
            <ul className={styles.list}>
              {categories.map((category) => (
                <li key={category.id}>
                  <Link to={`/catalog/${category.slug}`} className={styles.link}>
                    {category.title}
                  </Link>
                </li>
              ))}
            </ul>
          </nav>

          <nav className={styles.column} aria-label="Информация">
            <h3 className={styles.columnTitle}>Информация</h3>
            <ul className={styles.list}>
              {info.map((item) => (
                <li key={item.label}>
                  <Link to={item.to} className={styles.link}>
                    {item.label}
                  </Link>
                </li>
              ))}
            </ul>
          </nav>

          <nav className={styles.column} aria-label="Личный кабинет">
            <h3 className={styles.columnTitle}>Личный кабинет</h3>
            <ul className={styles.list}>
              {account.map((item) => (
                <li key={item.label}>
                  <Link to={item.to} className={styles.link}>
                    {item.label}
                  </Link>
                </li>
              ))}
            </ul>
          </nav>

          <div className={styles.support}>
            <h3 className={styles.columnTitle}>Поддержка 24/7</h3>
            <p className={styles.supportText}>
              Отвечаем в течение нескольких минут в любое время суток.
            </p>
            <Button to="/support" size="sm" className={styles.supportButton}>
              Написать в поддержку
            </Button>
            <a href={`mailto:${contacts.email}`} className={styles.mail}>
              <Mail size={15} aria-hidden />
              {contacts.email}
            </a>
          </div>
        </div>

        <div className={styles.bottom}>
          <p className={styles.copy}>
            © {copyrightYears()} {contacts.brand}. Все права защищены.
          </p>

          <div className={styles.legal}>
            <Link to="/support#terms" className={styles.legalLink}>
              Пользовательское соглашение
            </Link>
            <Link to="/support#privacy" className={styles.legalLink}>
              Политика конфиденциальности
            </Link>
          </div>

          <ul className={styles.pay}>
            {paySystems.map((system) => (
              <li key={system} className={styles.payItem}>
                {system}
              </li>
            ))}
          </ul>
        </div>
      </div>
    </footer>
  );
}
