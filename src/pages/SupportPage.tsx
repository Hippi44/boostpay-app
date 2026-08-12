import { useState } from 'react';
import type { FormEvent } from 'react';
import { Clock3, Mail, MessageCircle, Send } from 'lucide-react';
import { useToast } from '@/context/ToastContext';
import { contacts } from '@/data/contacts';
import { useAuth } from '@/context/AuthContext';
import { Button } from '@/components/ui/Button';
import { Input } from '@/components/ui/Input';
import styles from './SupportPage.module.css';

const channels = [
  { icon: Send, title: 'Telegram', text: contacts.telegram, hint: contacts.replyTime },
  { icon: Mail, title: 'Почта', text: contacts.email, hint: 'Ответ в течение часа' },
  { icon: Clock3, title: 'Режим работы', text: contacts.hours, hint: 'Без выходных' },
];

export function SupportPage() {
  const { user } = useAuth();
  const toast = useToast();

  const [form, setForm] = useState({
    email: user?.email ?? '',
    order: '',
    message: '',
  });
  const [sending, setSending] = useState(false);

  const submit = (event: FormEvent) => {
    event.preventDefault();
    setSending(true);
    window.setTimeout(() => {
      setSending(false);
      setForm((prev) => ({ ...prev, order: '', message: '' }));
      toast.success('Обращение отправлено — ответим на указанную почту');
    }, 700);
  };

  return (
    <div className={styles.page}>
      <div className="container">
        <header className={styles.head}>
          <span className={styles.icon} aria-hidden>
            <MessageCircle size={22} />
          </span>
          <h1 className={styles.title}>Поддержка</h1>
          <p className={styles.subtitle}>
            Поможем с оплатой, выдачей товара и возвратом. Опишите проблему — ответим быстро.
          </p>
        </header>

        <div className={styles.layout}>
          <ul className={styles.channels}>
            {channels.map(({ icon: Icon, title, text, hint }) => (
              <li key={title} className={styles.channel}>
                <span className={styles.channelIcon} aria-hidden>
                  <Icon size={17} />
                </span>
                <span className={styles.channelBody}>
                  <b>{title}</b>
                  <span className={styles.channelText}>{text}</span>
                  <span className={styles.channelHint}>{hint}</span>
                </span>
              </li>
            ))}
          </ul>

          <form className={styles.form} onSubmit={submit}>
            <Input
              label="E-mail для ответа"
              type="email"
              required
              value={form.email}
              onChange={(event) => setForm((prev) => ({ ...prev, email: event.target.value }))}
            />
            <Input
              label="Номер заказа"
              placeholder="BP-284913"
              hint="Если обращение по заказу"
              value={form.order}
              onChange={(event) => setForm((prev) => ({ ...prev, order: event.target.value }))}
            />

            <label className={styles.field}>
              <span className={styles.label}>Сообщение</span>
              <textarea
                className={styles.textarea}
                rows={5}
                required
                placeholder="Опишите, что произошло"
                value={form.message}
                onChange={(event) => setForm((prev) => ({ ...prev, message: event.target.value }))}
              />
            </label>

            <Button type="submit" loading={sending}>
              Отправить обращение
            </Button>
          </form>
        </div>
      </div>
    </div>
  );
}
