import { useEffect, useMemo, useRef, useState } from 'react';
import { BookOpen, Check, CheckCircle2, Pencil, Plus, Trash2, X } from 'lucide-react';
import { RECIPES } from '../data/recipes';
import { useShoppingList } from '../context/ShoppingListContext';
import { SHOPPING_GROUPS } from '../utils/ingredients';
import { gsap, prefersReducedMotion } from '../utils/animations';

export default function ShoppingList() {
  const {
    items,
    totalCount,
    completedCount,
    remainingCount,
    addItem,
    addIngredientsFromRecipe,
    updateItemQuantity,
    toggleItem,
    removeItem,
    clearChecked,
  } = useShoppingList();

  const [name, setName] = useState('');
  const [quantity, setQuantity] = useState('');
  const [category, setCategory] = useState('Vegetables & Produce');
  const [selectedRecipeId, setSelectedRecipeId] = useState(RECIPES[0].id);
  const [recipeNotice, setRecipeNotice] = useState(null);
  const [editingId, setEditingId] = useState(null);
  const [editingQty, setEditingQty] = useState('');
  const rootRef = useRef(null);

  useEffect(() => {
    if (prefersReducedMotion() || !rootRef.current) return undefined;

    const ctx = gsap.context(() => {
      gsap.from('.stat-card, .panel-card', {
        y: 16,
        opacity: 0,
        duration: 0.45,
        stagger: 0.05,
        ease: 'power2.out',
        clearProps: 'transform,opacity',
      });
    }, rootRef);

    return () => ctx.revert();
  }, []);

  const groupedItems = useMemo(() => {
    const groups = {};
    SHOPPING_GROUPS.forEach((group) => {
      groups[group] = [];
    });
    items.forEach((item) => {
      const key = groups[item.category] ? item.category : 'Others';
      groups[key].push(item);
    });
    return SHOPPING_GROUPS.map((group) => ({
      name: group,
      entries: groups[group],
    })).filter((g) => g.entries.length > 0);
  }, [items]);

  const completionPercent =
    totalCount > 0 ? Math.round((completedCount / totalCount) * 100) : 0;

  const handleSubmit = (e) => {
    e.preventDefault();
    if (!name.trim()) return;
    addItem({ name, quantity, category });
    setName('');
    setQuantity('');
  };

  const handleAddFromRecipe = () => {
    const recipe = RECIPES.find((r) => r.id === selectedRecipeId);
    if (!recipe) return;
    const count = addIngredientsFromRecipe(recipe, recipe.servings);
    setRecipeNotice(
      count > 0
        ? `Imported & combined ingredients from ${recipe.title}.`
        : `No new ingredients to add from ${recipe.title}.`
    );
    setTimeout(() => setRecipeNotice(null), 4000);
  };

  const startEdit = (item) => {
    setEditingId(item.id);
    setEditingQty(item.quantity);
  };

  const saveEdit = (id) => {
    updateItemQuantity(id, editingQty);
    setEditingId(null);
    setEditingQty('');
  };

  return (
    <div ref={rootRef} style={{ display: 'flex', flexDirection: 'column', gap: '24px' }}>
      {/* Live Summary Strip */}
      <div
        className="dashboard-stats-grid"
        style={{ gridTemplateColumns: 'repeat(3, minmax(0, 1fr))', marginBottom: 0 }}
      >
        <div className="stat-card">
          <div>
            <span className="stat-card-label">Total Items</span>
            <div className="stat-card-value">{totalCount}</div>
          </div>
        </div>
        <div className="stat-card">
          <div>
            <span className="stat-card-label">Remaining</span>
            <div className="stat-card-value">{remainingCount}</div>
          </div>
        </div>
        <div className="stat-card">
          <div>
            <span className="stat-card-label">Completed</span>
            <div className="stat-card-value">{completedCount}</div>
          </div>
        </div>
      </div>

      {/* Add Ingredients From Recipe */}
      <div className="panel-card">
        <div className="panel-card-header" style={{ marginBottom: '14px' }}>
          <div style={{ display: 'flex', alignItems: 'center', gap: '10px' }}>
            <BookOpen size={19} color="var(--color-primary)" />
            <h2>Import &amp; Combine from a Recipe</h2>
          </div>
        </div>

        <div style={{ display: 'flex', gap: '12px', flexWrap: 'wrap' }}>
          <select
            className="form-select"
            style={{ flex: '1 1 280px' }}
            value={selectedRecipeId}
            onChange={(e) => setSelectedRecipeId(e.target.value)}
            aria-label="Select recipe to import ingredients"
          >
            {RECIPES.map((recipe) => (
              <option key={recipe.id} value={recipe.id}>
                {recipe.title} ({recipe.ingredients.length} ingredients)
              </option>
            ))}
          </select>

          <button
            type="button"
            className="btn btn-accent"
            onClick={handleAddFromRecipe}
          >
            <Plus size={16} />
            Import Ingredients
          </button>
        </div>

        {recipeNotice && (
          <div className="auth-success" style={{ marginTop: '12px', marginBottom: 0 }}>
            <CheckCircle2 size={17} style={{ flexShrink: 0 }} />
            <span>{recipeNotice}</span>
          </div>
        )}
      </div>

      {/* Smart Grouped Shopping List */}
      <div className="panel-card">
        <div className="panel-card-header">
          <div>
            <h2>Shopping List</h2>
            <p style={{ fontSize: '0.9rem', color: 'var(--color-text-muted)' }}>
              {remainingCount} remaining • {completedCount} completed ({completionPercent}%) • Saved in localStorage
            </p>
          </div>

          {completedCount > 0 && (
            <button
              type="button"
              className="btn btn-outline btn-sm"
              onClick={clearChecked}
            >
              Clear Completed
            </button>
          )}
        </div>

        {/* Progress Bar */}
        <div className="progress-track" aria-label="Shopping completion progress">
          <div
            className="progress-fill"
            style={{ width: `${completionPercent}%` }}
          />
        </div>

        <form className="shopping-add-form" onSubmit={handleSubmit}>
          <input
            type="text"
            className="form-input"
            placeholder="Add an ingredient (e.g. Fresh basil)"
            value={name}
            onChange={(e) => setName(e.target.value)}
            required
          />
          <input
            type="text"
            className="form-input"
            placeholder="Qty (e.g. 2 bunches)"
            value={quantity}
            onChange={(e) => setQuantity(e.target.value)}
          />
          <select
            className="form-select"
            value={category}
            onChange={(e) => setCategory(e.target.value)}
          >
            {SHOPPING_GROUPS.map((cat) => (
              <option key={cat} value={cat}>
                {cat}
              </option>
            ))}
          </select>
          <button type="submit" className="btn btn-primary">
            <Plus size={16} />
            Add
          </button>
        </form>

        {groupedItems.length > 0 ? (
          <div style={{ display: 'flex', flexDirection: 'column', gap: '20px' }}>
            {groupedItems.map((group) => (
              <div key={group.name}>
                <div className="shopping-group-heading">
                  <span>{group.name}</span>
                  <span className="badge">{group.entries.length}</span>
                </div>

                <div className="shopping-list">
                  {group.entries.map((item) => (
                    <div
                      key={item.id}
                      className={`shopping-item ${item.checked ? 'is-checked' : ''}`}
                    >
                      <div className="shopping-item-left">
                        <input
                          type="checkbox"
                          checked={item.checked}
                          onChange={() => toggleItem(item.id)}
                          aria-label={`Mark ${item.name} as completed`}
                        />
                        <div>
                          <div className="shopping-item-name">{item.name}</div>
                          {editingId === item.id ? (
                            <div className="shopping-edit-row">
                              <input
                                type="text"
                                className="form-input"
                                style={{ padding: '4px 10px', fontSize: '0.84rem', width: '130px' }}
                                value={editingQty}
                                onChange={(e) => setEditingQty(e.target.value)}
                                onKeyDown={(e) => {
                                  if (e.key === 'Enter') saveEdit(item.id);
                                  if (e.key === 'Escape') setEditingId(null);
                                }}
                                autoFocus
                              />
                              <button
                                type="button"
                                className="icon-btn"
                                onClick={() => saveEdit(item.id)}
                                aria-label="Save quantity"
                              >
                                <Check size={14} />
                              </button>
                              <button
                                type="button"
                                className="icon-btn"
                                onClick={() => setEditingId(null)}
                                aria-label="Cancel edit"
                              >
                                <X size={14} />
                              </button>
                            </div>
                          ) : (
                            <div className="shopping-item-meta">{item.quantity}</div>
                          )}
                        </div>
                      </div>

                      <div style={{ display: 'flex', alignItems: 'center', gap: '4px' }}>
                        {editingId !== item.id && (
                          <button
                            type="button"
                            className="icon-btn"
                            onClick={() => startEdit(item)}
                            aria-label={`Edit quantity for ${item.name}`}
                          >
                            <Pencil size={14} />
                          </button>
                        )}
                        <button
                          type="button"
                          className="icon-btn icon-btn--danger"
                          onClick={() => removeItem(item.id)}
                          aria-label={`Remove ${item.name}`}
                        >
                          <Trash2 size={15} />
                        </button>
                      </div>
                    </div>
                  ))}
                </div>
              </div>
            ))}
          </div>
        ) : (
          <p
            style={{
              textAlign: 'center',
              color: 'var(--color-text-muted)',
              padding: '32px 0',
            }}
          >
            Your shopping list is empty. Add an ingredient manually or import from a recipe above!
          </p>
        )}
      </div>
    </div>
  );
}
