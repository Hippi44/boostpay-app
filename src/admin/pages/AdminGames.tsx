import { useEffect, useState, type ChangeEvent, type FormEvent } from 'react';
import { Pencil, Plus, Power, Trash2 } from 'lucide-react';
import type { Category, Game } from '@/types';
import {
  countGameProducts,
  createGame,
  deleteGame,
  getCategories,
  getGames,
  isGameSlugTaken,
  slugify,
  toggleGame,
  updateGame,
} from '@/api/catalogStore';
import { useToast } from '@/context/ToastContext';
import { Button } from '@/components/ui/Button';
import { Badge } from '@/components/ui/Badge';
import { Modal } from '@/components/ui/Modal';
import { Input } from '@/components/ui/Input';
import { AdminTable } from '@/admin/components/AdminTable';
import { ConfirmDialog } from '@/admin/components/ConfirmDialog';
import shared from '@/admin/adminShared.module.css';
import { cn } from '@/lib/cn';
import styles from './AdminGames.module.css';

interface GameForm {
  title: string;
  slug: string;
  description: string;
  cover: string;
  badge: string;
  popular: boolean;
  isActive: boolean;
  categoryIds: string[];
}

const emptyForm = (): GameForm => ({
  title: '',
  slug: '',
  description: '',
  cover: '',
  badge: '',
  popular: false,
  isActive: true,
  categoryIds: [],
});

const toForm = (game: Game): GameForm => ({
  title: game.title,
  slug: game.slug,
  description: game.description,
  cover: game.cover,
  badge: game.badge ?? '',
  popular: game.popular,
  isActive: game.isActive,
  categoryIds: [...game.categoryIds],
});

const textarea = {
  minHeight: 90,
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

export function AdminGames() {
  const toast = useToast();
  const [games, setGames] = useState<Game[]>([]);
  const [categories, setCategories] = useState<Category[]>([]);

  const [formOpen, setFormOpen] = useState(false);
  const [editing, setEditing] = useState<Game | null>(null);
  const [form, setForm] = useState<GameForm>(emptyForm());
  const [formError, setFormError] = useState('');
  const [saving, setSaving] = useState(false);

  const [removeTarget, setRemoveTarget] = useState<Game | null>(null);
  const [removing, setRemoving] = useState(false);

  const load = () => {
    try {
      setGames(getGames());
      setCategories(getCategories());
    } catch {
      toast.error('Не удалось загрузить игры');
    }
  };

  useEffect(load, [toast]);

  const openCreate = () => {
    setEditing(null);
    setForm(emptyForm());
    setFormError('');
    setFormOpen(true);
  };

  const openEdit = (game: Game) => {
    setEditing(game);
    setForm(toForm(game));
    setFormError('');
    setFormOpen(true);
  };

  const setField = (key: keyof GameForm, value: string | boolean | string[]) => {
    setForm((prev) => ({ ...prev, [key]: value }));
    setFormError('');
  };

  const setTitle = (event: ChangeEvent<HTMLInputElement>) => {
    const title = event.target.value;
    setForm((prev) => ({
      ...prev,
      title,
      // Автозаполняем slug только при создании новой игры и если он ещё пустой.
      slug: editing ? prev.slug : prev.slug || slugify(title),
    }));
  };

  const save = async (event: FormEvent) => {
    event.preventDefault();
    if (!form.title.trim()) {
      setFormError('Укажите название игры');
      return;
    }
    const slug = form.slug.trim() || slugify(form.title);
    if (!slug) {
      setFormError('Не получается сформировать slug из названия — заполните вручную');
      return;
    }
    if (isGameSlugTaken(slug, editing?.id)) {
      setFormError('Игра с таким slug уже существует');
      return;
    }
    if (form.categoryIds.length === 0) {
      setFormError('Выберите хотя бы одну категорию');
      return;
    }

    setSaving(true);
    try {
      const patch = {
        title: form.title.trim(),
        slug,
        description: form.description.trim(),
        cover: form.cover.trim() || `${import.meta.env.BASE_URL}covers/default.svg`,
        badge: form.badge.trim() || undefined,
        popular: form.popular,
        isActive: form.isActive,
        categoryIds: form.categoryIds,
      };
      if (editing) {
        updateGame(editing.id, patch);
        toast.success('Игра сохранена');
      } else {
        createGame(patch);
        toast.success('Игра создана');
      }
      setFormOpen(false);
      load();
    } catch (error) {
      setFormError(error instanceof Error ? error.message : 'Не удалось сохранить игру');
    } finally {
      setSaving(false);
    }
  };

  const handleToggle = (game: Game) => {
    toggleGame(game.id, !game.isActive);
    toast.success(game.isActive ? 'Игра отключена' : 'Игра включена');
    load();
  };

  const requestRemove = (game: Game) => setRemoveTarget(game);

  const handleRemove = () => {
    if (!removeTarget) return;
    setRemoving(true);
    try {
      if (countGameProducts(removeTarget.id) > 0) {
        toggleGame(removeTarget.id, false);
        toast.success('У игры есть товары — она отключена, а не удалена');
      } else {
        deleteGame(removeTarget.id);
        toast.success('Игра удалена');
      }
      setRemoveTarget(null);
      load();
    } catch (error) {
      toast.error(error instanceof Error ? error.message : 'Не удалось удалить игру');
    } finally {
      setRemoving(false);
    }
  };

  const hasProducts = removeTarget ? countGameProducts(removeTarget.id) > 0 : false;

  return (
    <div className={shared.page}>
      <header className={shared.toolbar}>
        <div>
          <h1 className={shared.toolbarTitle}>Игры</h1>
          <p className={shared.toolbarSubtitle}>
            {games.length} игр и сервисов · {games.filter((g) => g.isActive).length} активных
          </p>
        </div>
        <div className={shared.toolbarActions}>
          <Button iconLeft={<Plus size={16} />} onClick={openCreate}>
            Добавить игру
          </Button>
        </div>
      </header>

      <section className={shared.card}>
        <AdminTable<Game>
          rows={games}
          rowKey={(game) => game.id}
          emptyTitle="Игр пока нет"
          emptyDescription="Добавьте первую игру — она сразу появится в каталоге магазина."
          emptyAction={
            <Button iconLeft={<Plus size={16} />} onClick={openCreate}>
              Добавить игру
            </Button>
          }
          columns={[
            {
              key: 'image',
              title: 'Изображение',
              render: (game) => (
                <div className={styles.gameCell}>
                  <img src={game.cover} alt="" loading="lazy" />
                </div>
              ),
            },
            {
              key: 'title',
              title: 'Название',
              render: (game) => (
                <div className={styles.gameCell}>
                  <div>
                    <p style={{ fontWeight: 600 }}>{game.title}</p>
                    <p style={{ fontSize: 12.5, color: 'var(--text-muted)' }}>{game.slug}</p>
                  </div>
                </div>
              ),
            },
            {
              key: 'categories',
              title: 'Категории',
              render: (game) => (
                <div className={styles.chips}>
                  {game.categoryIds.map((id) => {
                    const category = categories.find((c) => c.id === id);
                    return category ? (
                      <span key={id} className={styles.chip}>
                        {category.title}
                      </span>
                    ) : null;
                  })}
                </div>
              ),
            },
            {
              key: 'status',
              title: 'Статус',
              render: (game) =>
                game.isActive ? (
                  <Badge tone="success" dot>
                    Активна
                  </Badge>
                ) : (
                  <Badge tone="neutral">Отключена</Badge>
                ),
            },
            {
              key: 'popular',
              title: 'Популярная',
              render: (game) =>
                game.popular ? <Badge tone="accent">Да</Badge> : <Badge tone="neutral">Нет</Badge>,
            },
            {
              key: 'products',
              title: 'Товары',
              render: (game) => countGameProducts(game.id),
            },
            {
              key: 'actions',
              title: 'Действия',
              className: styles.actionsCell,
              render: (game) => (
                <div className={shared.rowActions}>
                  <button
                    type="button"
                    className={shared.iconButton}
                    aria-label="Редактировать"
                    title="Редактировать"
                    onClick={() => openEdit(game)}
                  >
                    <Pencil size={15} aria-hidden />
                  </button>
                  <button
                    type="button"
                    className={cn(shared.iconButton, game.isActive ? shared.success : undefined)}
                    aria-label={game.isActive ? 'Отключить' : 'Включить'}
                    title={game.isActive ? 'Отключить' : 'Включить'}
                    onClick={() => handleToggle(game)}
                  >
                    <Power size={15} aria-hidden />
                  </button>
                  <button
                    type="button"
                    className={cn(shared.iconButton, shared.danger)}
                    aria-label="Удалить"
                    title="Удалить"
                    onClick={() => requestRemove(game)}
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
        title={editing ? `Редактировать: ${editing.title}` : 'Новая игра'}
        subtitle="Обложку можно указать URL или путём к файлу в public/"
      >
        <form onSubmit={save} noValidate>
          <div className={shared.formGrid}>
            <div className={shared.formSpan}>
              <Input label="Название *" placeholder="Tiles Survive" value={form.title} onChange={setTitle} />
            </div>
            <Input
              label="Slug"
              placeholder="tiles-survive"
              hint="Латиницей, через дефис. Пусто → из названия"
              value={form.slug}
              onChange={(event) => setField('slug', event.target.value)}
            />
            <Input
              label="Badge"
              placeholder="ХИТ / NEW / ПОПУЛЯРНО"
              value={form.badge}
              onChange={(event) => setField('badge', event.target.value)}
            />
            <div className={shared.formSpan}>
              <Input
                label="Обложка"
                placeholder="/boostpay-app/covers/game.svg или https://…"
                value={form.cover}
                onChange={(event) => setField('cover', event.target.value)}
              />
              {form.cover.trim() && (
                <div className={shared.preview} style={{ marginTop: 10 }}>
                  <img src={form.cover.trim()} alt="" />
                  <span className={shared.previewText}>Предпросмотр обложки</span>
                </div>
              )}
            </div>
            <div className={shared.formSpan}>
              <label className={shared.formSectionTitle}>Категории *</label>
              <div className={styles.categoryList}>
                {categories.map((category) => (
                  <label key={category.id} className={styles.categoryOption}>
                    <input
                      type="checkbox"
                      checked={form.categoryIds.includes(category.id)}
                      onChange={(event) => {
                        const checked = event.target.checked;
                        setField(
                          'categoryIds',
                          checked
                            ? [...form.categoryIds, category.id]
                            : form.categoryIds.filter((id) => id !== category.id),
                        );
                      }}
                    />
                    <span>{category.title}</span>
                  </label>
                ))}
              </div>
            </div>
            <div className={shared.formSpan}>
              <label className={shared.formSectionTitle}>Описание</label>
              <textarea
                style={textarea}
                placeholder="Короткое описание игры для страницы каталога"
                value={form.description}
                onChange={(event) => setField('description', event.target.value)}
              />
            </div>
            <label className={shared.checkboxRow}>
              <span>Популярная — показывать на главной</span>
              <input
                type="checkbox"
                checked={form.popular}
                onChange={(event) => setField('popular', event.target.checked)}
              />
            </label>
            <label className={shared.checkboxRow}>
              <span>Активна — видна в публичном каталоге</span>
              <input
                type="checkbox"
                checked={form.isActive}
                onChange={(event) => setField('isActive', event.target.checked)}
              />
            </label>
            {formError && (
              <p className={shared.formSpan} style={{ color: 'var(--danger)', fontSize: 14 }}>
                {formError}
              </p>
            )}
            <div className={shared.formSpan} style={{ display: 'flex', gap: 10, justifyContent: 'flex-end' }}>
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
        title={hasProducts ? 'Отключить игру?' : 'Удалить игру?'}
        message={
          hasProducts
            ? `У игры «${removeTarget?.title}» есть товары. Удалить её нельзя — можно только отключить: товары исчезнут из каталога, данные сохранятся.`
            : `Игра «${removeTarget?.title}» будет удалена без возможности восстановить её. Это действие нельзя отменить.`
        }
        confirmLabel={hasProducts ? 'Отключить' : 'Удалить'}
        danger={!hasProducts}
        loading={removing}
        onConfirm={handleRemove}
      />
    </div>
  );
}