import { useEffect, useMemo, useState, type ChangeEvent, type FormEvent } from 'react';
import { Pencil, Plus, Power, Search, Trash2, X } from 'lucide-react';
import type { Game, Product, PurchaseField } from '@/types';
import {
  createProduct,
  deleteProduct,
  getGames,
  getProducts,
  isProductSlugTaken,
  slugify,
  toggleProduct,
  updateProduct,
} from '@/api/catalogStore';
import { useToast } from '@/context/ToastContext';
import { Button } from '@/components/ui/Button';
import { Badge } from '@/components/ui/Badge';
import { Modal } from '@/components/ui/Modal';
import { Input } from '@/components/ui/Input';
import { Select } from '@/components/ui/Select';
import { AdminTable } from '@/admin/components/AdminTable';
import { ConfirmDialog } from '@/admin/components/ConfirmDialog';
import { formatNumber, formatPrice } from '@/lib/format';
import shared from '@/admin/adminShared.module.css';
import { cn } from '@/lib/cn';
import styles from './AdminProducts.module.css';

type StatusFilter = 'all' | 'active' | 'inactive';
type SortFilter = 'default' | 'price-asc' | 'price-desc' | 'title';

interface ProductForm {
  gameId: string;
  title: string;
  slug: string;
  description: string;
  price: string;
  oldPrice: string;
  image: string;
  badge: string;
  deliveryTime: string;
  sold: string;
  inStock: boolean;
  isActive: boolean;
  fields: PurchaseField[];
  variableEnabled: boolean;
  variableMin: string;
  variableMax: string;
  variablePresets: string;
}

const emptyForm = (): ProductForm => ({
  gameId: '',
  title: '',
  slug: '',
  description: '',
  price: '',
  oldPrice: '',
  image: '',
  badge: '',
  deliveryTime: '1–5 минут',
  sold: '0',
  inStock: true,
  isActive: true,
  fields: [
    {
      name: 'playerId',
      label: 'ID игрока',
      placeholder: 'Например, 5219847361',
      type: 'text',
      required: true,
    },
    {
      name: 'email',
      label: 'Email для получения кода',
      placeholder: 'you@example.com',
      type: 'email',
      required: true,
    },
  ],
  variableEnabled: false,
  variableMin: '',
  variableMax: '',
  variablePresets: '',
});

const toForm = (product: Product): ProductForm => ({
  gameId: product.gameId,
  title: product.title,
  slug: product.slug,
  description: product.description,
  price: String(product.price),
  oldPrice: product.oldPrice !== undefined ? String(product.oldPrice) : '',
  image: product.image ?? '',
  badge: product.badge ?? '',
  deliveryTime: product.deliveryTime,
  sold: String(product.sold),
  inStock: product.inStock,
  isActive: product.isActive,
  fields: product.fields.map((field) => ({ ...field })),
  variableEnabled: Boolean(product.variablePrice),
  variableMin: product.variablePrice ? String(product.variablePrice.min) : '',
  variableMax: product.variablePrice ? String(product.variablePrice.max) : '',
  variablePresets: product.variablePrice ? product.variablePrice.presets.join(', ') : '',
});

const FIELD_TYPES = ['text', 'email', 'tel'] as const;

const textarea = {
  minHeight: 84,
  width: '100%',
  padding: '10px 14px',
  border: '1px solid var(--border)',
  borderRadius: 'var(--radius-md)',
  background: 'var(--surface-2)',
  color: 'var(--text)',
  font: 'inherit',
  fontSize: 14.5,
  resize: 'vertical',
} as const;

export function AdminProducts() {
  const toast = useToast();
  const [products, setProducts] = useState<Product[]>([]);
  const [games, setGames] = useState<Game[]>([]);

  const [search, setSearch] = useState('');
  const [gameFilter, setGameFilter] = useState('all');
  const [statusFilter, setStatusFilter] = useState<StatusFilter>('all');
  const [sort, setSort] = useState<SortFilter>('default');

  const [formOpen, setFormOpen] = useState(false);
  const [editing, setEditing] = useState<Product | null>(null);
  const [form, setForm] = useState<ProductForm>(emptyForm());
  const [formError, setFormError] = useState('');
  const [saving, setSaving] = useState(false);

  const [removeTarget, setRemoveTarget] = useState<Product | null>(null);
  const [removing, setRemoving] = useState(false);

  const load = () => {
    try {
      setProducts(getProducts());
      setGames(getGames());
    } catch {
      toast.error('Не удалось загрузить товары');
    }
  };

  useEffect(load, [toast]);

  const gameById = useMemo(() => new Map(games.map((g) => [g.id, g])), [games]);

  const visible = useMemo(() => {
    const needle = search.trim().toLowerCase();
    const filtered = products.filter((p) => {
      if (gameFilter !== 'all' && p.gameId !== gameFilter) return false;
      if (statusFilter === 'active' && !p.isActive) return false;
      if (statusFilter === 'inactive' && p.isActive) return false;
      if (needle) {
        const game = gameById.get(p.gameId);
        if (!`${game?.title ?? ''} ${p.title} ${p.description}`.toLowerCase().includes(needle)) {
          return false;
        }
      }
      return true;
    });
    switch (sort) {
      case 'price-asc':
        return [...filtered].sort((a, b) => a.price - b.price);
      case 'price-desc':
        return [...filtered].sort((a, b) => b.price - a.price);
      case 'title':
        return [...filtered].sort((a, b) => a.title.localeCompare(b.title, 'ru'));
      default:
        return filtered;
    }
  }, [products, search, gameFilter, statusFilter, sort, gameById]);

  const resetFilters = () => {
    setSearch('');
    setGameFilter('all');
    setStatusFilter('all');
    setSort('default');
  };

  const openCreate = () => {
    setEditing(null);
    setForm(emptyForm());
    setFormError('');
    setFormOpen(true);
  };

  const openEdit = (product: Product) => {
    setEditing(product);
    setForm(toForm(product));
    setFormError('');
    setFormOpen(true);
  };

  const setField = (key: keyof ProductForm, value: string | boolean) => {
    setForm((prev) => ({ ...prev, [key]: value }));
    setFormError('');
  };

  const setTitle = (event: ChangeEvent<HTMLInputElement>) => {
    const title = event.target.value;
    setForm((prev) => ({
      ...prev,
      title,
      slug: editing ? prev.slug : prev.slug || slugify(title),
    }));
  };

  const patchField = (index: number, patch: Partial<PurchaseField>) => {
    setForm((prev) => ({
      ...prev,
      fields: prev.fields.map((field, i) => (i === index ? { ...field, ...patch } : field)),
    }));
  };

  const addField = () => {
    setForm((prev) => ({
      ...prev,
      fields: [
        ...prev.fields,
        { name: '', label: '', placeholder: '', type: 'text', required: false },
      ],
    }));
  };

  const removeField = (index: number) => {
    setForm((prev) => ({
      ...prev,
      fields: prev.fields.filter((_, i) => i !== index),
    }));
  };

  const save = async (event: FormEvent) => {
    event.preventDefault();

    const price = Number(form.price);
    const oldPriceValue = form.oldPrice.trim() ? Number(form.oldPrice) : NaN;
    const sold = Number(form.sold);

    if (!form.gameId) return setFormError('Выберите игру');
    if (!form.title.trim()) return setFormError('Укажите название товара');
    if (Number.isNaN(price) || price < 0) return setFormError('Некорректная цена');
    if (!Number.isNaN(oldPriceValue) && oldPriceValue < 0) {
      return setFormError('Некорректная старая цена');
    }
    if (Number.isNaN(sold) || sold < 0) return setFormError('Некорректное число продаж');

    const slug = form.slug.trim() || slugify(form.title);
    if (!slug) return setFormError('Не получается сформировать slug из названия');
    if (isProductSlugTaken(slug, editing?.id)) {
      return setFormError('Товар с таким slug уже существует');
    }

    let variablePrice: Product['variablePrice'] | undefined;
    if (form.variableEnabled) {
      const min = Number(form.variableMin);
      const max = Number(form.variableMax);
      const presets = form.variablePresets
        .split(',')
        .map((part) => Number(part.trim()))
        .filter((n) => !Number.isNaN(n) && n > 0);
      if (Number.isNaN(min) || Number.isNaN(max) || min < 0 || max <= 0 || min > max) {
        return setFormError('Некорректные границы произвольной суммы (min ≤ max)');
      }
      variablePrice = { min, max, presets: presets.length ? presets : [min, max] };
    }

    const fields = form.fields.filter((field) => field.name.trim() || field.label.trim());

    setSaving(true);
    try {
      const payload: Omit<Product, 'id' | 'createdAt'> = {
        gameId: form.gameId,
        slug,
        title: form.title.trim(),
        description: form.description.trim(),
        price,
        oldPrice: Number.isNaN(oldPriceValue) ? undefined : oldPriceValue,
        image: form.image.trim() || null,
        badge: form.badge.trim() || undefined,
        deliveryTime: form.deliveryTime.trim() || '1–5 минут',
        sold,
        inStock: form.inStock,
        fields,
        variablePrice,
        isActive: form.isActive,
      };
      if (editing) {
        updateProduct(editing.id, payload);
        toast.success('Товар сохранён');
      } else {
        createProduct(payload);
        toast.success('Товар создан');
      }
      setFormOpen(false);
      load();
    } catch (error) {
      setFormError(error instanceof Error ? error.message : 'Не удалось сохранить товар');
    } finally {
      setSaving(false);
    }
  };

  const handleToggle = (product: Product) => {
    toggleProduct(product.id, !product.isActive);
    toast.success(product.isActive ? 'Товар отключен' : 'Товар включен');
    load();
  };

  const handleRemove = () => {
    if (!removeTarget) return;
    setRemoving(true);
    try {
      deleteProduct(removeTarget.id);
      toast.success('Товар удалён');
      setRemoveTarget(null);
      load();
    } catch (error) {
      toast.error(error instanceof Error ? error.message : 'Не удалось удалить товар');
    } finally {
      setRemoving(false);
    }
  };

  const previewCover = form.image.trim()
    ? form.image.trim()
    : gameById.get(form.gameId)?.cover ?? '';

  return (
    <div className={shared.page}>
      <header className={shared.toolbar}>
        <div>
          <h1 className={shared.toolbarTitle}>Товары</h1>
          <p className={shared.toolbarSubtitle}>
            {products.length} товаров · {products.filter((p) => p.isActive).length} активных
          </p>
        </div>
        <div className={shared.toolbarActions}>
          <Button iconLeft={<Plus size={16} />} onClick={openCreate}>
            Добавить товар
          </Button>
        </div>
      </header>

      <div className={shared.filters}>
        <Input
          wrapperClassName={shared.search}
          placeholder="Поиск по товарам и играм…"
          value={search}
          onChange={(event) => setSearch(event.target.value)}
          iconLeft={<Search size={15} />}
        />
        <Select
          wrapperClassName={shared.select}
          aria-label="Фильтр по игре"
          options={[
            { value: 'all', label: 'Все игры' },
            ...games.map((game) => ({ value: game.id, label: game.title })),
          ]}
          value={gameFilter}
          onChange={(event) => setGameFilter(event.target.value)}
        />
        <Select
          wrapperClassName={shared.select}
          aria-label="Фильтр по статусу"
          options={[
            { value: 'all', label: 'Любой статус' },
            { value: 'active', label: 'Активные' },
            { value: 'inactive', label: 'Отключенные' },
          ]}
          value={statusFilter}
          onChange={(event) => setStatusFilter(event.target.value as StatusFilter)}
        />
        <Select
          wrapperClassName={shared.select}
          aria-label="Сортировка"
          options={[
            { value: 'default', label: 'Без сортировки' },
            { value: 'price-asc', label: 'Цена: сначала дешёвые' },
            { value: 'price-desc', label: 'Цена: сначала дорогие' },
            { value: 'title', label: 'По названию' },
          ]}
          value={sort}
          onChange={(event) => setSort(event.target.value as SortFilter)}
        />
      </div>

      <section className={shared.card}>
        <AdminTable<Product>
          rows={visible}
          rowKey={(product) => product.id}
          emptyTitle="Товары не найдены"
          emptyDescription="Попробуйте изменить фильтры или добавьте новый товар."
          emptyAction={
            <div style={{ display: 'flex', gap: 10, flexWrap: 'wrap' }}>
              <Button variant="secondary" onClick={resetFilters}>
                Сбросить фильтры
              </Button>
              <Button iconLeft={<Plus size={16} />} onClick={openCreate}>
                Добавить товар
              </Button>
            </div>
          }
          columns={[
            {
              key: 'image',
              title: 'Изображение',
              render: (product) => (
                <div className={styles.productCell}>
                  <img
                    src={product.image ?? gameById.get(product.gameId)?.cover ?? ''}
                    alt=""
                    loading="lazy"
                  />
                </div>
              ),
            },
            {
              key: 'title',
              title: 'Товар',
              render: (product) => (
                <div className={styles.productCell}>
                  <div>
                    <p style={{ fontWeight: 600 }}>{product.title}</p>
                    <p style={{ fontSize: 12.5, color: 'var(--text-muted)' }}>{product.slug}</p>
                  </div>
                </div>
              ),
            },
            {
              key: 'game',
              title: 'Игра',
              render: (product) => gameById.get(product.gameId)?.title ?? '—',
            },
            {
              key: 'price',
              title: 'Цена',
              render: (product) => (
                <div className={styles.prices}>
                  <span className={styles.price}>{formatPrice(product.price)}</span>
                  {product.oldPrice !== undefined && (
                    <span className={styles.oldPrice}>{formatPrice(product.oldPrice)}</span>
                  )}
                </div>
              ),
            },
            {
              key: 'badge',
              title: 'Badge',
              render: (product) =>
                product.badge ? <span className={styles.badgeChip}>{product.badge}</span> : '—',
            },
            {
              key: 'status',
              title: 'Статус',
              render: (product) =>
                product.isActive ? (
                  <Badge tone="success" dot>
                    Активен
                  </Badge>
                ) : (
                  <Badge tone="neutral">Отключен</Badge>
                ),
            },
            {
              key: 'sold',
              title: 'Продано',
              render: (product) => formatNumber(product.sold),
            },
            {
              key: 'delivery',
              title: 'Доставка',
              render: (product) => (
                <span style={{ color: 'var(--text-secondary)', whiteSpace: 'nowrap' }}>
                  {product.deliveryTime}
                </span>
              ),
            },
            {
              key: 'actions',
              title: 'Действия',
              className: styles.actionsCell,
              render: (product) => (
                <div className={shared.rowActions}>
                  <button
                    type="button"
                    className={shared.iconButton}
                    aria-label="Редактировать"
                    title="Редактировать"
                    onClick={() => openEdit(product)}
                  >
                    <Pencil size={15} aria-hidden />
                  </button>
                  <button
                    type="button"
                    className={cn(shared.iconButton, product.isActive ? shared.success : undefined)}
                    aria-label={product.isActive ? 'Отключить' : 'Включить'}
                    title={product.isActive ? 'Отключить' : 'Включить'}
                    onClick={() => handleToggle(product)}
                  >
                    <Power size={15} aria-hidden />
                  </button>
                  <button
                    type="button"
                    className={cn(shared.iconButton, shared.danger)}
                    aria-label="Удалить"
                    title="Удалить"
                    onClick={() => setRemoveTarget(product)}
                  >
                    <Trash2 size={15} aria-hidden />
                  </button>
                </div>
              ),
            },
          ]}
        />
      </section>

      <Modal
        open={formOpen}
        onClose={() => setFormOpen(false)}
        size="lg"
        title={editing ? `Редактировать: ${editing.title}` : 'Новый товар'}
        subtitle="Все изменения сразу попадают в публичный каталог"
      >
        <form onSubmit={save} noValidate>
          <div className={shared.formGrid}>
            <div className={shared.formSpan}>
              <Select
                label="Игра *"
                options={[
                  { value: '', label: '— выберите игру —' },
                  ...games.map((game) => ({
                    value: game.id,
                    label: `${game.title}${game.isActive ? '' : ' (отключена)'}`,
                  })),
                ]}
                value={form.gameId}
                onChange={(event) => setField('gameId', event.target.value)}
              />
            </div>

            <div className={shared.formSpan}>
              <Input
                label="Название *"
                placeholder="10 000 путевых точек"
                value={form.title}
                onChange={setTitle}
              />
            </div>
            <Input
              label="Slug"
              placeholder="tiles-survive-10000"
              hint="Пусто → из названия"
              value={form.slug}
              onChange={(event) => setField('slug', event.target.value)}
            />
            <Input
              label="Badge"
              placeholder="ХИТ / NEW / СКИДКА"
              value={form.badge}
              onChange={(event) => setField('badge', event.target.value)}
            />

            <Input
              label="Цена, ₽ *"
              type="number"
              min={0}
              placeholder="2990"
              value={form.price}
              onChange={(event) => setField('price', event.target.value)}
            />
            <Input
              label="Старая цена, ₽"
              type="number"
              min={0}
              placeholder="3900 — зачёркивается в магазине"
              value={form.oldPrice}
              onChange={(event) => setField('oldPrice', event.target.value)}
            />

            <Input
              label="Время доставки"
              placeholder="1–5 минут"
              value={form.deliveryTime}
              onChange={(event) => setField('deliveryTime', event.target.value)}
            />
            <Input
              label="Продано"
              type="number"
              min={0}
              value={form.sold}
              onChange={(event) => setField('sold', event.target.value)}
            />

            <div className={shared.formSpan}>
              <Input
                label="Изображение"
                placeholder="/boostpay-app/covers/… или https://…"
                hint="Пусто → обложка игры"
                value={form.image}
                onChange={(event) => setField('image', event.target.value)}
              />
              {previewCover && (
                <div className={shared.preview} style={{ marginTop: 10 }}>
                  <img src={previewCover} alt="" />
                  <span className={shared.previewText}>Предпросмотр изображения товара</span>
                </div>
              )}
            </div>

            <div className={shared.formSpan}>
              <label className={shared.formSectionTitle}>Описание</label>
              <textarea
                style={textarea}
                placeholder="Описание показывается на странице товара"
                value={form.description}
                onChange={(event) => setField('description', event.target.value)}
              />
            </div>

            <label className={shared.checkboxRow}>
              <span>В наличии — доступен для покупки</span>
              <input
                type="checkbox"
                checked={form.inStock}
                onChange={(event) => setField('inStock', event.target.checked)}
              />
            </label>
            <label className={shared.checkboxRow}>
              <span>Активен — виден в публичном каталоге</span>
              <input
                type="checkbox"
                checked={form.isActive}
                onChange={(event) => setField('isActive', event.target.checked)}
              />
            </label>

            <div className={shared.formSection}>
              <div className={shared.formSectionTitle}>
                Поля для покупки
                <Button
                  variant="secondary"
                  size="sm"
                  iconLeft={<Plus size={14} />}
                  onClick={addField}
                >
                  Добавить поле
                </Button>
              </div>
              <div className={shared.fieldsList}>
                {form.fields.map((field, index) => (
                  <div key={index} className={shared.fieldRow}>
                    <Input
                      label="Label"
                      placeholder="ID игрока"
                      value={field.label}
                      onChange={(event) => patchField(index, { label: event.target.value })}
                    />
                    <Input
                      label="Name"
                      placeholder="playerId"
                      value={field.name}
                      onChange={(event) => patchField(index, { name: event.target.value })}
                    />
                    <Input
                      label="Placeholder"
                      placeholder="Например, 5219847361"
                      value={field.placeholder}
                      onChange={(event) => patchField(index, { placeholder: event.target.value })}
                    />
                    <Select
                      label="Type"
                      aria-label={`Тип поля ${index + 1}`}
                      options={FIELD_TYPES.map((type) => ({ value: type, label: type }))}
                      value={field.type}
                      onChange={(event) =>
                        patchField(index, { type: event.target.value as PurchaseField['type'] })
                      }
                    />
                    <div style={{ display: 'flex', alignItems: 'center', gap: 10 }}>
                      <label className={shared.fieldCheck}>
                        <input
                          type="checkbox"
                          checked={field.required}
                          onChange={(event) =>
                            patchField(index, { required: event.target.checked })
                          }
                        />
                        Обязат.
                      </label>
                      <button
                        type="button"
                        className={shared.fieldRemove}
                        aria-label="Удалить поле"
                        title="Удалить поле"
                        onClick={() => removeField(index)}
                      >
                        <X size={15} aria-hidden />
                      </button>
                    </div>
                  </div>
                ))}
              </div>
            </div>

            <div className={shared.formSection}>
              <label className={shared.checkboxRow}>
                <span>Произвольная сумма (мин / макс / пресеты)</span>
                <input
                  type="checkbox"
                  checked={form.variableEnabled}
                  onChange={(event) => setField('variableEnabled', event.target.checked)}
                />
              </label>
              {form.variableEnabled && (
                <div className={shared.formGrid} style={{ marginTop: 12 }}>
                  <Input
                    label="Минимум, ₽"
                    type="number"
                    min={0}
                    placeholder="100"
                    value={form.variableMin}
                    onChange={(event) => setField('variableMin', event.target.value)}
                  />
                  <Input
                    label="Максимум, ₽"
                    type="number"
                    min={0}
                    placeholder="15000"
                    value={form.variableMax}
                    onChange={(event) => setField('variableMax', event.target.value)}
                  />
                  <div className={shared.formSpan}>
                    <Input
                      label="Пресеты"
                      placeholder="500, 1000, 2500, 5000"
                      hint="Через запятую — кнопки быстрой суммы"
                      value={form.variablePresets}
                      onChange={(event) => setField('variablePresets', event.target.value)}
                    />
                  </div>
                </div>
              )}
            </div>

            {formError && (
              <p className={shared.formSpan} style={{ color: 'var(--danger)', fontSize: 14 }}>
                {formError}
              </p>
            )}
            <div
              className={shared.formSpan}
              style={{ display: 'flex', gap: 10, justifyContent: 'flex-end' }}
            >
              <Button variant="secondary" onClick={() => setFormOpen(false)}>
                Отмена
              </Button>
              <Button type="submit" loading={saving}>
                {editing ? 'Сохранить' : 'Создать'}
              </Button>
            </div>
          </div>
        </form>
      </Modal>

      <ConfirmDialog
        open={Boolean(removeTarget)}
        onClose={() => setRemoveTarget(null)}
        title="Удалить товар?"
        message={
          <>
            Товар «{removeTarget?.title}» будет удалён из каталога. Это действие
            нельзя отменить. История заказов сохранится.
          </>
        }
        loading={removing}
        onConfirm={handleRemove}
      />
    </div>
  );
}