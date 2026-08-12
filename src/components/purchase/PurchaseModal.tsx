import { useEffect, useMemo, useState, type FormEvent } from 'react';
import { Link } from 'react-router-dom';
import { Check, Minus, Plus, ShieldCheck, Tag, Zap } from 'lucide-react';
import type { PaymentMethodId, Promo, ProductView } from '@/types';
import { paymentMethods } from '@/data/payments';
import { applyPromo, feeFor, pay } from '@/api/payment';
import { formatPrice } from '@/lib/format';
import { cn } from '@/lib/cn';
import { useAuth } from '@/context/AuthContext';
import { useOrders } from '@/context/OrdersContext';
import { useToast } from '@/context/ToastContext';
import { Modal } from '@/components/ui/Modal';
import { Button } from '@/components/ui/Button';
import { Input } from '@/components/ui/Input';
import { AuthModal } from '@/components/auth/AuthModal';
import { PaymentMethodPicker } from './PaymentMethodPicker';
import { PurchaseSuccess } from './PurchaseSuccess';
import styles from './PurchaseModal.module.css';

interface PurchaseModalProps {
  product: ProductView;
  open: boolean;
  onClose: () => void;
  /** Предзаполнение при повторной покупке из истории заказов. */
  initialFields?: Record<string, string>;
}

type Stage = 'form' | 'paying' | 'done';

export function PurchaseModal({ product, open, onClose, initialFields }: PurchaseModalProps) {
  const { user } = useAuth();
  const { createOrder } = useOrders();
  const toast = useToast();

  const variable = product.variablePrice;

  const [stage, setStage] = useState<Stage>('form');
  const [quantity, setQuantity] = useState(1);
  const [amount, setAmount] = useState(variable?.presets[0] ?? product.price);
  const [fields, setFields] = useState<Record<string, string>>({});
  const [errors, setErrors] = useState<Record<string, string>>({});
  const [method, setMethod] = useState<PaymentMethodId>('sbp');
  const [promoCode, setPromoCode] = useState('');
  const [promo, setPromo] = useState<Promo | null>(null);
  const [promoError, setPromoError] = useState('');
  const [promoLoading, setPromoLoading] = useState(false);
  const [orderNumber, setOrderNumber] = useState('');
  const [deliveryCode, setDeliveryCode] = useState<string | undefined>();
  const [authOpen, setAuthOpen] = useState(false);

  // Свежая форма на каждое открытие: почта подставляется из профиля.
  useEffect(() => {
    if (!open) return;
    setStage('form');
    setQuantity(1);
    setAmount(variable?.presets[0] ?? product.price);
    setFields({ ...(user?.email ? { email: user.email } : {}), ...initialFields });
    setErrors({});
    setMethod('sbp');
    setPromoCode('');
    setPromo(null);
    setPromoError('');
  }, [open, product.id, user?.email, initialFields, variable, product.price]);

  const unitPrice = variable ? amount : product.price;
  const subtotal = unitPrice * quantity;
  const discount = promo ? Math.round((subtotal * promo.percent) / 100) : 0;
  const methodFee = feeFor(paymentMethods.find((m) => m.id === method)?.fee ?? 0, subtotal - discount);
  const total = Math.max(0, subtotal - discount + methodFee);

  const presets = useMemo(() => variable?.presets ?? [], [variable]);

  const setField = (name: string, value: string) => {
    setFields((prev) => ({ ...prev, [name]: value }));
    setErrors((prev) => ({ ...prev, [name]: '' }));
  };

  const checkPromo = async () => {
    if (!promoCode.trim()) return;
    setPromoLoading(true);
    setPromoError('');
    try {
      const found = await applyPromo(promoCode);
      setPromo(found);
      toast.success(`Промокод применён: −${found.percent}%`);
    } catch (error) {
      setPromo(null);
      setPromoError(error instanceof Error ? error.message : 'Промокод не подошёл');
    } finally {
      setPromoLoading(false);
    }
  };

  const validate = (): boolean => {
    const next: Record<string, string> = {};

    for (const field of product.fields) {
      const value = fields[field.name]?.trim() ?? '';
      if (field.required && !value) next[field.name] = 'Заполните поле';
      else if (field.type === 'email' && value && !/^\S+@\S+\.\S+$/.test(value)) {
        next[field.name] = 'Проверьте адрес почты';
      }
    }

    if (variable && (amount < variable.min || amount > variable.max)) {
      next.amount = `Сумма от ${formatPrice(variable.min)} до ${formatPrice(variable.max)}`;
    }

    setErrors(next);
    return Object.keys(next).length === 0;
  };

  const submit = async (event: FormEvent) => {
    event.preventDefault();
    if (!validate()) return;

    if (!user) {
      setAuthOpen(true);
      return;
    }

    setStage('paying');
    try {
      // Оплата → и только после успеха заказ фиксируется как сделка.
      await pay({ method, amount: total });
      const order = await createOrder({
        product,
        quantity,
        unitPrice,
        paymentMethod: method,
        fields,
        promoCode: promo?.code,
        discount,
      });
      setOrderNumber(order.number);
      setDeliveryCode(order.deliveryCode);
      setStage('done');
    } catch (error) {
      setStage('form');
      toast.error(error instanceof Error ? error.message : 'Оплата не прошла, попробуйте ещё раз');
    }
  };

  return (
    <>
      <Modal
        open={open}
        onClose={stage === 'paying' ? () => {} : onClose}
        size={stage === 'done' ? 'sm' : 'lg'}
        title={stage === 'done' ? undefined : 'Оформление заказа'}
        subtitle={stage === 'done' ? undefined : `${product.game.title} · ${product.title}`}
      >
        {stage === 'done' ? (
          <PurchaseSuccess
            product={product}
            total={total}
            orderNumber={orderNumber}
            deliveryCode={deliveryCode}
            onClose={onClose}
          />
        ) : (
          <form className={styles.layout} onSubmit={submit} noValidate>
            <div className={styles.main}>
              <section className={styles.section}>
                <h3 className={styles.sectionTitle}>
                  {variable ? 'Сумма пополнения' : 'Количество'}
                </h3>

                {variable ? (
                  <div className={styles.amount}>
                    <div className={styles.presets}>
                      {presets.map((preset) => (
                        <button
                          key={preset}
                          type="button"
                          className={cn(styles.preset, amount === preset && styles.presetActive)}
                          onClick={() => {
                            setAmount(preset);
                            setErrors((prev) => ({ ...prev, amount: '' }));
                          }}
                        >
                          {formatPrice(preset)}
                        </button>
                      ))}
                    </div>
                    <Input
                      label="Своя сумма"
                      type="number"
                      inputMode="numeric"
                      min={variable.min}
                      max={variable.max}
                      value={String(amount)}
                      error={errors.amount}
                      hint={`От ${formatPrice(variable.min)} до ${formatPrice(variable.max)}`}
                      onChange={(event) => {
                        setAmount(Number(event.target.value));
                        setErrors((prev) => ({ ...prev, amount: '' }));
                      }}
                    />
                  </div>
                ) : (
                  <div className={styles.stepper}>
                    <button
                      type="button"
                      className={styles.stepperButton}
                      onClick={() => setQuantity((q) => Math.max(1, q - 1))}
                      aria-label="Уменьшить количество"
                      disabled={quantity <= 1}
                    >
                      <Minus size={16} aria-hidden />
                    </button>
                    <span className={styles.stepperValue}>{quantity}</span>
                    <button
                      type="button"
                      className={styles.stepperButton}
                      onClick={() => setQuantity((q) => Math.min(20, q + 1))}
                      aria-label="Увеличить количество"
                      disabled={quantity >= 20}
                    >
                      <Plus size={16} aria-hidden />
                    </button>
                    <span className={styles.stepperHint}>{formatPrice(product.price)} за штуку</span>
                  </div>
                )}
              </section>

              <section className={styles.section}>
                <h3 className={styles.sectionTitle}>Данные для выдачи</h3>
                <div className={styles.fields}>
                  {product.fields.map((field) => (
                    <Input
                      key={field.name}
                      label={field.label}
                      type={field.type}
                      placeholder={field.placeholder}
                      hint={field.hint}
                      error={errors[field.name]}
                      value={fields[field.name] ?? ''}
                      onChange={(event) => setField(field.name, event.target.value)}
                    />
                  ))}
                </div>
              </section>

              <section className={styles.section}>
                <h3 className={styles.sectionTitle}>Способ оплаты</h3>
                <PaymentMethodPicker value={method} onChange={setMethod} />
              </section>
            </div>

            <aside className={styles.summary}>
              <div className={styles.summaryProduct}>
                <img className={styles.summaryCover} src={product.cover} alt="" />
                <div>
                  <p className={styles.summaryGame}>{product.game.title}</p>
                  <p className={styles.summaryTitle}>{product.title}</p>
                </div>
              </div>

              <div className={styles.promo}>
                <Input
                  placeholder="Промокод"
                  iconLeft={<Tag size={15} />}
                  value={promoCode}
                  error={promoError}
                  onChange={(event) => {
                    setPromoCode(event.target.value);
                    setPromoError('');
                  }}
                />
                <Button
                  type="button"
                  variant="ghost"
                  size="sm"
                  loading={promoLoading}
                  onClick={checkPromo}
                >
                  {promo ? <Check size={15} aria-hidden /> : 'Применить'}
                </Button>
              </div>

              <dl className={styles.rows}>
                <div className={styles.row}>
                  <dt>Стоимость</dt>
                  <dd>{formatPrice(subtotal)}</dd>
                </div>
                {discount > 0 && (
                  <div className={cn(styles.row, styles.rowAccent)}>
                    <dt>Скидка {promo?.percent}%</dt>
                    <dd>−{formatPrice(discount)}</dd>
                  </div>
                )}
                {methodFee > 0 && (
                  <div className={styles.row}>
                    <dt>Комиссия способа оплаты</dt>
                    <dd>{formatPrice(methodFee)}</dd>
                  </div>
                )}
                <div className={styles.total}>
                  <dt>К оплате</dt>
                  <dd>{formatPrice(total)}</dd>
                </div>
              </dl>

              <Button type="submit" size="lg" block loading={stage === 'paying'} iconLeft={<Zap size={17} />}>
                {stage === 'paying' ? 'Оплачиваем…' : `Оплатить ${formatPrice(total)}`}
              </Button>

              {!user && (
                <p className={styles.note}>
                  Заказ сохранится в личном кабинете — на следующем шаге попросим войти.
                </p>
              )}

              <p className={styles.secure}>
                <ShieldCheck size={14} aria-hidden />
                Безопасная оплата, выдача {product.deliveryTime.toLowerCase()}
              </p>

              <p className={styles.support}>
                Вопросы по заказу — <Link to="/support">поддержка 24/7</Link>
              </p>
            </aside>
          </form>
        )}
      </Modal>

      <AuthModal open={authOpen} onClose={() => setAuthOpen(false)} />
    </>
  );
}
