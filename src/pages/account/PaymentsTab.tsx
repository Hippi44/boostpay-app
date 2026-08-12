import { useEffect, useState } from 'react';
import type { FormEvent } from 'react';
import { CreditCard, Plus, Star, Trash2 } from 'lucide-react';
import type { SavedCard } from '@/types';
import { addCard, getCards, removeCard, setDefaultCard } from '@/api/payment';
import { useAuth } from '@/context/AuthContext';
import { useToast } from '@/context/ToastContext';
import { formatCardExpiry, formatCardNumber } from '@/lib/format';
import { cn } from '@/lib/cn';
import { Button } from '@/components/ui/Button';
import { Input } from '@/components/ui/Input';
import { EmptyState } from '@/components/ui/EmptyState';
import styles from './PaymentsTab.module.css';

const brandLabel: Record<SavedCard['brand'], string> = {
  visa: 'Visa',
  mastercard: 'Mastercard',
  mir: 'МИР',
};

export function PaymentsTab() {
  const { user } = useAuth();
  const toast = useToast();

  const [cards, setCards] = useState<SavedCard[]>([]);
  const [adding, setAdding] = useState(false);
  const [saving, setSaving] = useState(false);
  const [error, setError] = useState<string | null>(null);
  const [form, setForm] = useState({ number: '', expiry: '', holder: '' });

  useEffect(() => {
    if (!user) return;
    let alive = true;
    getCards(user.id).then((list) => {
      if (alive) setCards(list);
    });
    return () => {
      alive = false;
    };
  }, [user]);

  if (!user) return null;

  const submit = async (event: FormEvent) => {
    event.preventDefault();
    setError(null);
    setSaving(true);
    try {
      await addCard(user.id, form);
      setCards(await getCards(user.id));
      setForm({ number: '', expiry: '', holder: '' });
      setAdding(false);
      toast.success('Карта добавлена');
    } catch (err) {
      setError(err instanceof Error ? err.message : 'Не удалось добавить карту');
    } finally {
      setSaving(false);
    }
  };

  return (
    <section>
      <header className={styles.head}>
        <div>
          <h1 className={styles.title}>Способы оплаты</h1>
          <p className={styles.subtitle}>Сохранённые карты для быстрой оплаты заказов</p>
        </div>
        <Button
          variant="secondary"
          size="sm"
          iconLeft={<Plus size={15} />}
          onClick={() => setAdding((open) => !open)}
        >
          Добавить карту
        </Button>
      </header>

      {adding && (
        <form className={styles.form} onSubmit={submit}>
          <Input
            label="Номер карты"
            inputMode="numeric"
            placeholder="0000 0000 0000 0000"
            value={form.number}
            onChange={(event) =>
              setForm((prev) => ({ ...prev, number: formatCardNumber(event.target.value) }))
            }
          />
          <Input
            label="Срок действия"
            placeholder="ММ/ГГ"
            inputMode="numeric"
            value={form.expiry}
            onChange={(event) =>
              setForm((prev) => ({ ...prev, expiry: formatCardExpiry(event.target.value) }))
            }
          />
          <Input
            label="Владелец"
            placeholder="IVAN IVANOV"
            wrapperClassName={styles.wide}
            value={form.holder}
            onChange={(event) => setForm((prev) => ({ ...prev, holder: event.target.value }))}
          />

          {error && <p className={styles.error}>{error}</p>}

          <Button type="submit" loading={saving} className={styles.wide}>
            Сохранить карту
          </Button>
        </form>
      )}

      {cards.length ? (
        <ul className={styles.list}>
          {cards.map((card) => (
            <li key={card.id} className={cn(styles.card, card.isDefault && styles.cardDefault)}>
              <span className={styles.icon} aria-hidden>
                <CreditCard size={18} />
              </span>

              <span className={styles.info}>
                <span className={styles.number}>
                  {brandLabel[card.brand]} •••• {card.last4}
                </span>
                <span className={styles.meta}>
                  {card.holder} · до {card.expMonth}/{card.expYear}
                </span>
              </span>

              {card.isDefault ? (
                <span className={styles.defaultTag}>
                  <Star size={13} fill="currentColor" aria-hidden />
                  Основная
                </span>
              ) : (
                <button
                  type="button"
                  className={styles.action}
                  onClick={async () => {
                    setCards(await setDefaultCard(user.id, card.id));
                    toast.info('Карта выбрана основной');
                  }}
                >
                  Сделать основной
                </button>
              )}

              <button
                type="button"
                className={styles.remove}
                aria-label="Удалить карту"
                onClick={async () => {
                  setCards(await removeCard(user.id, card.id));
                  toast.info('Карта удалена');
                }}
              >
                <Trash2 size={16} aria-hidden />
              </button>
            </li>
          ))}
        </ul>
      ) : (
        !adding && (
          <EmptyState
            icon={<CreditCard size={26} />}
            title="Карт пока нет"
            description="Добавьте карту, чтобы оплачивать заказы в один клик."
            action={<Button onClick={() => setAdding(true)}>Добавить карту</Button>}
          />
        )
      )}
    </section>
  );
}
