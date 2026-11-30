import React, { useState, useRef, useEffect } from 'react';
import { Check, ChevronDown, ChevronUp, Plus, Trash2, Layers, Headphones, Mic2, Calendar, Music } from 'lucide-react';
import { CategoryMascot } from './Mascots';
import { sound } from '../utils/sound';

export function DeckCustomizer({
  t,
  lang,
  categories,
  selectedSubcategories,
  musicClipMode = 'mixed',
  musicClipTypes = ['artist', 'year', 'title'],
  customQuestions = [],
  isHost,
  onChangeSelection,
  onUpdateSettings,
  onAddCustomQuestion,
  onRemoveCustomQuestion,
}) {
  const [expandedCat, setExpandedCat] = useState(null);
  const dialogRef = useRef(null);
  const [formCat, setFormCat] = useState('historia');
  const [formSub, setFormSub] = useState('mundial');
  const [formQ, setFormQ] = useState('');
  const [formOpts, setFormOpts] = useState(['', '', '', '']);
  const [formCorrect, setFormCorrect] = useState(0);
  const [formExp, setFormExp] = useState('');
  const [formErr, setFormErr] = useState('');

  // Fallback light dismiss when browser doesn't support native closedby="any"
  useEffect(() => {
    const dialog = dialogRef.current;
    if (!dialog || 'closedBy' in HTMLDialogElement.prototype) return;

    const outside = (e) => {
      const r = dialog.getBoundingClientRect();
      return e.clientX < r.left || e.clientX > r.right || e.clientY < r.top || e.clientY > r.bottom;
    };

    let pressedOutside = false;
    const onDown = (e) => {
      pressedOutside = outside(e);
    };
    const onUp = (e) => {
      if (pressedOutside && outside(e)) dialog.close();
    };
    dialog.addEventListener('pointerdown', onDown);
    dialog.addEventListener('pointerup', onUp);
    return () => {
      dialog.removeEventListener('pointerdown', onDown);
      dialog.removeEventListener('pointerup', onUp);
    };
  }, []);

  const toggleSubcategory = (catId, subId) => {
    if (!isHost) return;
    sound.playClick();
    const current = selectedSubcategories[catId] || [];
    const exists = current.includes(subId);
    const nextList = exists ? current.filter((s) => s !== subId) : [...current, subId];
    onChangeSelection({
      ...selectedSubcategories,
      [catId]: nextList,
    });
  };

  const toggleWholeCategory = (cat) => {
    if (!isHost) return;
    sound.playClick();
    const current = selectedSubcategories[cat.id] || [];
    const allSelected = current.length === cat.subcategories.length;
    onChangeSelection({
      ...selectedSubcategories,
      [cat.id]: allSelected ? [] : cat.subcategories.map((s) => s.id),
    });
  };

  const applyPreset = (preset) => {
    if (!isHost) return;
    sound.playClick();
    const next = {};
    for (const cat of categories) {
      if (preset === 'all') {
        next[cat.id] = cat.subcategories.map((s) => s.id);
      } else if (preset === 'none') {
        next[cat.id] = [];
      } else if (preset === 'classic6') {
        const classicIds = ['historia', 'ciencia', 'geografia', 'deportes', 'cine_series', 'arte_literatura'];
        next[cat.id] = classicIds.includes(cat.id) ? cat.subcategories.map((s) => s.id) : [];
      } else if (preset === 'science') {
        next[cat.id] = cat.id === 'ciencia' ? cat.subcategories.map((s) => s.id) : [];
      } else if (preset === 'geek') {
        const geekIds = ['pc_gaming', 'cine_series', 'musica_pop'];
        next[cat.id] = geekIds.includes(cat.id) ? cat.subcategories.map((s) => s.id) : [];
      } else if (preset === 'music_hitster') {
        next[cat.id] = cat.id === 'musica_pop' ? cat.subcategories.map((s) => s.id) : [];
      }
    }
    if (preset === 'music_hitster' && onUpdateSettings) {
      onUpdateSettings({
        selectedSubcategories: next,
        musicClipMode: 'clips_only',
      });
      setExpandedCat('musica_pop');
      return;
    }
    onChangeSelection(next);
  };

  const toggleClipType = (typeId) => {
    if (!isHost || !onUpdateSettings) return;
    sound.playClick();
    const exists = musicClipTypes.includes(typeId);
    let nextTypes;
    if (exists) {
      if (musicClipTypes.length <= 1) return; // keep at least 1 active
      nextTypes = musicClipTypes.filter((x) => x !== typeId);
    } else {
      nextTypes = [...musicClipTypes, typeId];
    }
    onUpdateSettings({ musicClipTypes: nextTypes });
  };

  const setClipMode = (mode) => {
    if (!isHost || !onUpdateSettings) return;
    sound.playClick();
    onUpdateSettings({ musicClipMode: mode });
  };

  const openCustomDialog = () => {
    if (!isHost || !dialogRef.current) return;
    sound.playClick();
    setFormErr('');
    dialogRef.current.showModal();
  };

  const selectedFormCatObj = categories.find((c) => c.id === formCat) || categories[0];

  const handleCatSelectChange = (newCatId) => {
    setFormCat(newCatId);
    const catObj = categories.find((c) => c.id === newCatId);
    if (catObj?.subcategories?.[0]) {
      setFormSub(catObj.subcategories[0].id);
    }
  };

  const handleSubmitCustom = (e) => {
    e.preventDefault();
    if (!formQ.trim() || formOpts.some((o) => !o.trim())) {
      setFormErr(t.errInvalidQ);
      return;
    }
    onAddCustomQuestion(
      {
        category: formCat,
        subcategory: formSub,
        question: formQ.trim(),
        options: formOpts.map((o) => o.trim()),
        correctIndex: formCorrect,
        explanation: formExp.trim(),
      },
      (res) => {
        if (res?.ok) {
          sound.playCorrect();
          setFormQ('');
          setFormOpts(['', '', '', '']);
          setFormCorrect(0);
          setFormExp('');
          setFormErr('');
          dialogRef.current?.close();
        } else {
          setFormErr(t.errInvalidQ);
        }
      }
    );
  };

  return (
    <section className="duo-card deck-section">
      <div className="deck-header">
        <div>
          <h2 className="section-title">
            <Layers size={20} />
            <span>{t.deckTitle}</span>
          </h2>
          {!isHost && <p className="subtle-note">{t.hostOnlyEdit}</p>}
        </div>

        <div className="deck-header-actions">
          {isHost && (
            <button
              type="button"
              className="duo-btn duo-btn-purple duo-btn-sm"
              onClick={openCustomDialog}
            >
              <Plus size={16} />
              <span>{t.addCustomQ}</span>
            </button>
          )}
        </div>
      </div>

      {isHost && (
        <div className="preset-bar">
          <button type="button" className="preset-chip" onClick={() => applyPreset('all')}>
            {t.presetAll}
          </button>
          <button type="button" className="preset-chip" onClick={() => applyPreset('classic6')}>
            {t.presetClassic}
          </button>
          <button type="button" className="preset-chip" onClick={() => applyPreset('science')}>
            {t.presetScience}
          </button>
          <button type="button" className="preset-chip" onClick={() => applyPreset('geek')}>
            {t.presetGeek}
          </button>
          <button type="button" className="preset-chip" onClick={() => applyPreset('music_hitster')}>
            {t.presetMusicHitster}
          </button>
          <button type="button" className="preset-chip chip-danger" onClick={() => applyPreset('none')}>
            {t.presetNone}
          </button>
        </div>
      )}

      <div className="categories-grid">
        {categories.map((cat) => {
          const activeSubs = selectedSubcategories[cat.id] || [];
          const totalSubs = cat.subcategories.length;
          const isAll = activeSubs.length === totalSubs && totalSubs > 0;
          const isSome = activeSubs.length > 0;
          const isExpanded = expandedCat === cat.id;

          return (
            <div
              key={cat.id}
              className={`cat-card ${isSome ? 'cat-active' : 'cat-inactive'} ${isExpanded ? 'cat-expanded' : ''}`}
              style={{
                '--cat-color': cat.color,
                '--cat-dark': cat.darkColor,
              }}
            >
              <div className="cat-card-top">
                <button
                  type="button"
                  className="cat-toggle-main"
                  onClick={() => setExpandedCat(isExpanded ? null : cat.id)}
                  aria-expanded={isExpanded}
                >
                  <CategoryMascot type={cat.mascot} size={42} />
                  <div className="cat-info">
                    <span className="cat-name-row">
                      <span className="cat-name">{cat.names[lang] || cat.names.es}</span>
                      {cat.id === 'musica_pop' && musicClipMode !== 'trivia_only' && (
                        <span className="music-clip-badge">
                          <Headphones size={12} /> Audio
                        </span>
                      )}
                    </span>
                    <span className="cat-meta">
                      {activeSubs.length}/{totalSubs} {t.subcatsSelected}
                    </span>
                  </div>
                  <span className="cat-chevron">
                    {isExpanded ? <ChevronUp size={18} /> : <ChevronDown size={18} />}
                  </span>
                </button>

                {isHost && (
                  <button
                    type="button"
                    className={`cat-check-btn ${isAll ? 'checked' : isSome ? 'partial' : ''}`}
                    onClick={() => toggleWholeCategory(cat)}
                    title={isAll ? t.clearCat : t.selectAll}
                    aria-label={`${cat.names[lang] || cat.names.es}: ${isAll ? t.clearCat : t.selectAll}`}
                  >
                    {isSome && <Check size={16} strokeWidth={3} />}
                  </button>
                )}
              </div>

              {isExpanded && (
                <div className="subcat-panel">
                  <div className="subcat-list">
                    {cat.subcategories.map((sub) => {
                      const checked = activeSubs.includes(sub.id);
                      return (
                        <button
                          key={sub.id}
                          type="button"
                          disabled={!isHost}
                          className={`subcat-chip ${checked ? 'selected' : ''}`}
                          onClick={() => toggleSubcategory(cat.id, sub.id)}
                          aria-pressed={checked}
                        >
                          <span className="subcat-check">
                            {checked && <Check size={13} strokeWidth={3.5} />}
                          </span>
                          <span className="subcat-label">{sub.names[lang] || sub.names.es}</span>
                        </button>
                      );
                    })}
                  </div>

                  {cat.id === 'musica_pop' && (
                    <div className="hitster-config-box">
                      <div className="hitster-config-head">
                        <Headphones size={16} />
                        <strong>{t.musicClipsTitle}</strong>
                      </div>

                      <div className="hitster-mode-row">
                        {[
                          { id: 'mixed', label: t.musicModeMixed },
                          { id: 'clips_only', label: t.musicModeClips },
                          { id: 'trivia_only', label: t.musicModeTrivia },
                        ].map((m) => (
                          <button
                            key={m.id}
                            type="button"
                            disabled={!isHost}
                            className={`hitster-pill ${musicClipMode === m.id ? 'active' : ''}`}
                            onClick={() => setClipMode(m.id)}
                          >
                            {m.label}
                          </button>
                        ))}
                      </div>

                      {musicClipMode !== 'trivia_only' && (
                        <>
                          <span className="hitster-sub-label">{t.clipTypesLabel}</span>
                          <div className="hitster-types-row">
                            {[
                              { id: 'artist', icon: Mic2, label: t.clipTypeArtist },
                              { id: 'year', icon: Calendar, label: t.clipTypeYear },
                              { id: 'title', icon: Music, label: t.clipTypeTitle },
                            ].map((ct) => {
                              const Icon = ct.icon;
                              const active = musicClipTypes.includes(ct.id);
                              return (
                                <button
                                  key={ct.id}
                                  type="button"
                                  disabled={!isHost}
                                  className={`hitster-type-chip ${active ? 'active' : ''}`}
                                  onClick={() => toggleClipType(ct.id)}
                                  aria-pressed={active}
                                >
                                  <Icon size={13} />
                                  <span>{ct.label}</span>
                                </button>
                              );
                            })}
                          </div>
                        </>
                      )}
                    </div>
                  )}
                </div>
              )}
            </div>
          );
        })}
      </div>

      {customQuestions.length > 0 && (
        <div className="custom-q-list">
          <h3 className="custom-q-heading">
            {t.customQuestionsTitle} ({customQuestions.length})
          </h3>
          <ul>
            {customQuestions.map((cq) => {
              const cat = categories.find((c) => c.id === cq.category);
              return (
                <li key={cq.id} className="custom-q-item">
                  <span className="custom-q-badge" style={{ background: cat?.color || '#8B5CF6' }}>
                    {cat?.names?.[lang] || cq.category}
                  </span>
                  <span className="custom-q-text">{cq.translations?.es?.q}</span>
                  {isHost && (
                    <button
                      type="button"
                      className="icon-delete-btn"
                      onClick={() => onRemoveCustomQuestion(cq.id)}
                      aria-label="Delete"
                    >
                      <Trash2 size={15} />
                    </button>
                  )}
                </li>
              );
            })}
          </ul>
        </div>
      )}

      {/* Native modal <dialog> following modern-web-guidance */}
      <dialog
        ref={dialogRef}
        className="duo-dialog"
        aria-labelledby="custom-q-dialog-title"
        closedby="any"
      >
        <div className="dialog-header">
          <h1 id="custom-q-dialog-title" className="dialog-title">
            {t.customModalTitle}
          </h1>
          <form method="dialog">
            <button type="submit" className="icon-pill-btn" aria-label={t.cancel}>
              ✕
            </button>
          </form>
        </div>

        <form className="custom-q-form" onSubmit={handleSubmitCustom}>
          <div className="form-two-col">
            <label className="form-group">
              <span className="field-label">{t.categoryLabel}</span>
              <select
                className="duo-input"
                value={formCat}
                onChange={(e) => handleCatSelectChange(e.target.value)}
              >
                {categories.map((c) => (
                  <option key={c.id} value={c.id}>
                    {c.names[lang] || c.names.es}
                  </option>
                ))}
              </select>
            </label>

            <label className="form-group">
              <span className="field-label">{t.subcategoryLabel}</span>
              <select
                className="duo-input"
                value={formSub}
                onChange={(e) => setFormSub(e.target.value)}
              >
                {(selectedFormCatObj?.subcategories || []).map((s) => (
                  <option key={s.id} value={s.id}>
                    {s.names[lang] || s.names.es}
                  </option>
                ))}
              </select>
            </label>
          </div>

          <label className="form-group">
            <span className="field-label">{t.questionLabel}</span>
            <input
              type="text"
              className="duo-input"
              placeholder={t.questionPlaceholder}
              value={formQ}
              onChange={(e) => setFormQ(e.target.value)}
              autoFocus
            />
          </label>

          <div className="custom-options-grid">
            {formOpts.map((val, i) => (
              <div key={i} className={`custom-opt-row ${formCorrect === i ? 'is-correct' : ''}`}>
                <input
                  type="radio"
                  name="customCorrect"
                  checked={formCorrect === i}
                  onChange={() => setFormCorrect(i)}
                  aria-label={`${t.markCorrect} ${i + 1}`}
                />
                <input
                  type="text"
                  className="duo-input"
                  placeholder={`${t.optionLabel} ${i + 1}`}
                  value={val}
                  onChange={(e) => {
                    const next = [...formOpts];
                    next[i] = e.target.value;
                    setFormOpts(next);
                  }}
                />
              </div>
            ))}
          </div>

          <label className="form-group">
            <span className="field-label">{t.explanationLabel}</span>
            <input
              type="text"
              className="duo-input"
              placeholder={t.explanationPlaceholder}
              value={formExp}
              onChange={(e) => setFormExp(e.target.value)}
            />
          </label>

          {formErr && <div className="error-banner">{formErr}</div>}

          <div className="dialog-actions">
            <button
              type="button"
              className="duo-btn duo-btn-neutral"
              onClick={() => dialogRef.current?.close()}
            >
              {t.cancel}
            </button>
            <button type="submit" className="duo-btn duo-btn-green">
              {t.saveQuestion}
            </button>
          </div>
        </form>
      </dialog>
    </section>
  );
}
