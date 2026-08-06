/**
 * RemarksTagSelector — quick-select tags from existing remarks,
 * with a "+ Add New" inline input to create new ones on the fly.
 */
import { useState } from 'react';
import { Plus, X } from 'lucide-react';
import { useApp } from '@/context/AppContext';
import api from '@/services/api';

export default function RemarksTagSelector({ value, onChange, id = 'remarks-input' }) {
  const { remarks, refresh } = useApp();
  const [showInput, setShowInput] = useState(false);
  const [newRemark, setNewRemark] = useState('');
  const [adding, setAdding] = useState(false);

  const handleTagClick = (name) => {
    // Toggle: if already selected, deselect
    onChange(value === name ? '' : name);
  };

  const handleAddNew = async () => {
    const trimmed = newRemark.trim();
    if (!trimmed) return;
    try {
      setAdding(true);
      await api.categories.add({ type: 'Remark', name: trimmed, icon: 'Tag', color: '#7152f3' });
      onChange(trimmed);
      setNewRemark('');
      setShowInput(false);
      refresh(); // reload categories in context
    } catch (err) {
      console.error('Failed to add remark:', err);
    } finally {
      setAdding(false);
    }
  };

  return (
    <div className="input-group">
      <label className="input-label">Remarks / Tag (optional)</label>

      {/* Existing remarks as tags */}
      <div className="flex flex-wrap gap-2 mb-2">
        {remarks.map(r => (
          <button
            key={r.id}
            type="button"
            onClick={() => handleTagClick(r.name)}
            className={`tag ${value === r.name ? 'active' : ''}`}
          >
            {value === r.name && <X size={10} />}
            {r.name}
          </button>
        ))}

        {/* Add new tag button */}
        {!showInput && (
          <button
            type="button"
            id="add-remark-btn"
            onClick={() => setShowInput(true)}
            className="tag hover:border-primary-400 hover:text-primary-500"
          >
            <Plus size={12} />
            Add New
          </button>
        )}
      </div>

      {/* Inline input for new remark */}
      {showInput && (
        <div className="flex gap-2 animate-slide-down">
          <input
            id={id}
            type="text"
            value={newRemark}
            onChange={e => setNewRemark(e.target.value)}
            onKeyDown={e => {
              if (e.key === 'Enter') { e.preventDefault(); handleAddNew(); }
              if (e.key === 'Escape') { setShowInput(false); setNewRemark(''); }
            }}
            placeholder="New tag name…"
            className="input flex-1 py-2"
            autoFocus
            maxLength={30}
          />
          <button
            type="button"
            onClick={handleAddNew}
            disabled={!newRemark.trim() || adding}
            className="btn-primary btn-md px-3"
          >
            {adding ? '…' : 'Add'}
          </button>
          <button
            type="button"
            onClick={() => { setShowInput(false); setNewRemark(''); }}
            className="btn-ghost btn-md px-3"
          >
            <X size={16} />
          </button>
        </div>
      )}

      {/* Current value display */}
      {value && (
        <div className="flex items-center gap-2 mt-2">
          <span className="text-xs" style={{ color: 'var(--text-muted)' }}>Selected:</span>
          <span className="badge-primary">{value}</span>
          <button
            type="button"
            onClick={() => onChange('')}
            className="p-1 rounded-full hover:bg-surface-100 dark:hover:bg-surface-800"
          >
            <X size={10} style={{ color: 'var(--text-muted)' }} />
          </button>
        </div>
      )}
    </div>
  );
}
