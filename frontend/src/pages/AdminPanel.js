import React, { useEffect, useState } from 'react';
import axios from 'axios';
import { sounds } from '../utils/sounds';
import { useLanguage } from '../context/LanguageContext';
import { swalConfirm, swalToast, swalError } from '../utils/swal';

const emptyForm = { title: '', description: '', topic: '', difficulty: 'medium', timeLimit: 15 };

export default function AdminPanel() {
  const { t } = useLanguage();
  const [quizzes, setQuizzes] = useState([]);
  const [loading, setLoading] = useState(true);
  const [showForm, setShowForm] = useState(false);
  const [form, setForm] = useState(emptyForm);
  const [saving, setSaving] = useState(false);
  const [editId, setEditId] = useState(null);
  const [selected, setSelected] = useState(null);
  const [aiForm, setAiForm] = useState({ topic: '', difficulty: 'medium', count: 5 });
  const [generating, setGenerating] = useState(false);
  const [aiResult, setAiResult] = useState(null);

  const load = () => axios.get('/api/quizzes').then(r => { setQuizzes(r.data); setLoading(false); });
  useEffect(() => { load(); }, []);

  const save = async () => {
    setSaving(true);
    try {
      if (editId) await axios.put(`/api/quizzes/${editId}`, form);
      else await axios.post('/api/quizzes', form);
      sounds.correct();
      await load();
      setShowForm(false); setForm(emptyForm); setEditId(null);
    } catch (e) {
      sounds.wrong();
      swalError(t('swal.errorTitle'), e.response?.data?.error || t('common.error'));
    } finally { setSaving(false); }
  };

  const deleteQuiz = async (id, title) => {
    const result = await swalConfirm({
      title: t('admin.deleteConfirmTitle'),
      text: t('admin.deleteConfirmText'),
      confirmButtonText: t('admin.deleteConfirmButton'),
      cancelButtonText: t('common.cancel'),
      icon: 'warning',
      dangerous: true,
    });
    if (!result.isConfirmed) return;

    await axios.delete(`/api/quizzes/${id}`);
    sounds.click();
    swalToast(t('admin.deletedToast'));
    await load();
    if (selected?._id === id) setSelected(null);
  };

  const openEdit = (q) => {
    setForm({ title: q.title, description: q.description || '', topic: q.topic || '', difficulty: q.difficulty, timeLimit: q.timeLimit });
    setEditId(q._id); setShowForm(true);
  };

  const generateQuestions = async () => {
    if (!selected) return;
    setGenerating(true); setAiResult(null);
    try {
      const { data } = await axios.post('/api/quizzes/ai/generate', {
        ...aiForm, quizId: selected._id,
      });
      sounds.streak();
      setAiResult(data.questions);
      await load();
      const updated = await axios.get(`/api/quizzes/${selected._id}`);
      setSelected(updated.data);
    } catch (e) {
      sounds.wrong();
      swalError(t('swal.errorTitle'), e.response?.data?.error || t('common.error'));
    } finally { setGenerating(false); }
  };

  if (loading) return <div className="loading-full"><div className="spinner" /></div>;

  return (
    <div className="page">
      <div className="flex-between page-header wrap gap-md">
        <div>
          <span className="page-eyebrow">{t('admin.eyebrow')}</span>
          <h1 className="page-title">{t('admin.title')}</h1>
          <p className="page-subtitle">{t('admin.subtitle')}</p>
        </div>
        <button className="btn btn-primary" onClick={() => { setShowForm(true); setForm(emptyForm); setEditId(null); }}>
          {t('admin.newQuiz')}
        </button>
      </div>

      {showForm && (
        <div className="card mb-lg" style={{ borderColor: 'var(--grape)' }}>
          <h3 style={{ marginBottom: '1rem' }}>{editId ? t('admin.editQuiz') : t('admin.createQuiz')}</h3>
          <div className="grid-2" style={{ gridTemplateColumns: '1fr 1fr' }}>
            <div className="form-group">
              <label className="form-label">{t('admin.quizTitle')}</label>
              <input className="form-input" value={form.title} onChange={e => setForm({ ...form, title: e.target.value })} placeholder={t('admin.quizTitle')} />
            </div>
            <div className="form-group">
              <label className="form-label">{t('admin.topic')}</label>
              <input className="form-input" value={form.topic} onChange={e => setForm({ ...form, topic: e.target.value })} placeholder={t('admin.topicPlaceholder')} />
            </div>
            <div className="form-group" style={{ gridColumn: '1/-1' }}>
              <label className="form-label">{t('admin.description')}</label>
              <input className="form-input" value={form.description} onChange={e => setForm({ ...form, description: e.target.value })} placeholder={t('admin.descriptionPlaceholder')} />
            </div>
            <div className="form-group">
              <label className="form-label">{t('admin.difficulty')}</label>
              <select className="form-select" value={form.difficulty} onChange={e => setForm({ ...form, difficulty: e.target.value })}>
                <option value="easy">{t('quizList.easy')}</option>
                <option value="medium">{t('quizList.medium')}</option>
                <option value="hard">{t('quizList.hard')}</option>
              </select>
            </div>
            <div className="form-group">
              <label className="form-label">{t('admin.timeLimitMin')}</label>
              <input className="form-input" type="number" min={1} max={120} value={form.timeLimit} onChange={e => setForm({ ...form, timeLimit: Number(e.target.value) })} />
            </div>
          </div>
          <div className="flex gap-sm">
            <button className="btn btn-primary" onClick={save} disabled={saving || !form.title}>{saving ? t('admin.saving') : t('admin.save')}</button>
            <button className="btn btn-ghost" onClick={() => { setShowForm(false); setEditId(null); }}>{t('admin.cancel')}</button>
          </div>
        </div>
      )}

      <div style={{ display: 'grid', gridTemplateColumns: '340px 1fr', gap: '1.5rem', alignItems: 'start' }}>
        <div>
          <div className="section-label">{t('admin.quizzesCount', quizzes.length)}</div>
          {quizzes.length === 0 ? (
            <div className="empty-state"><div className="empty-icon">📋</div><h3>{t('admin.noQuizzesYet')}</h3></div>
          ) : (
            <div className="flex" style={{ flexDirection: 'column', gap: '0.5rem' }}>
              {quizzes.map(q => (
                <div
                  key={q._id}
                  className={`admin-quiz-item ${selected?._id === q._id ? 'active' : ''}`}
                  onClick={() => setSelected(q)}
                >
                  <div className="flex-between">
                    <div>
                      <div style={{ fontWeight: 700, fontSize: '0.9rem' }}>{q.title}</div>
                      <div className="text-muted text-sm">{q._questions} Qs · {q.difficulty}</div>
                    </div>
                    <div className="flex gap-xs" onClick={e => e.stopPropagation()}>
                      <button className="btn btn-ghost btn-sm" onClick={() => openEdit(q)}>✏️</button>
                      <button className="btn btn-danger btn-sm" onClick={() => deleteQuiz(q._id, q.title)}>🗑</button>
                    </div>
                  </div>
                </div>
              ))}
            </div>
          )}
        </div>

        <div>
          {!selected ? (
            <div className="empty-state card">
              <div className="empty-icon">👈</div>
              <h3>{t('admin.selectQuiz')}</h3>
              <p>{t('admin.clickToManage')}</p>
            </div>
          ) : (
            <>
              <div className="card mb-lg" style={{ borderColor: 'var(--zest-dark)' }}>
                <div className="flex-between mb-md wrap gap-sm">
                  <div>
                    <h3 style={{ fontSize: '1.05rem' }}>{t('admin.aiGenTitle')}</h3>
                    <p className="text-muted text-sm">{t('admin.aiGenFor', selected.title)}</p>
                  </div>
                  <span className="ai-chip">{t('admin.poweredByClaude')}</span>
                </div>
                <div style={{ display: 'grid', gridTemplateColumns: '1fr 1fr auto', gap: '0.85rem', alignItems: 'end' }}>
                  <div className="form-group" style={{ marginBottom: 0 }}>
                    <label className="form-label">{t('admin.topic')}</label>
                    <input className="form-input" value={aiForm.topic || selected.topic} onChange={e => setAiForm({ ...aiForm, topic: e.target.value })} placeholder={selected.topic || t('admin.topicPlaceholder')} />
                  </div>
                  <div className="form-group" style={{ marginBottom: 0 }}>
                    <label className="form-label">{t('admin.difficulty')}</label>
                    <select className="form-select" value={aiForm.difficulty} onChange={e => setAiForm({ ...aiForm, difficulty: e.target.value })}>
                      <option value="easy">{t('quizList.easy')}</option>
                      <option value="medium">{t('quizList.medium')}</option>
                      <option value="hard">{t('quizList.hard')}</option>
                    </select>
                  </div>
                  <div className="form-group" style={{ marginBottom: 0 }}>
                    <label className="form-label">{t('admin.count')}</label>
                    <select className="form-select" value={aiForm.count} onChange={e => setAiForm({ ...aiForm, count: Number(e.target.value) })}>
                      {[3, 5, 10, 15].map(n => <option key={n} value={n}>{n}</option>)}
                    </select>
                  </div>
                </div>
                <button className="btn btn-grape mt-md" onClick={generateQuestions} disabled={generating}>
                  {generating ? t('admin.generating') : t('admin.generate', aiForm.count)}
                </button>
                {aiResult && <div className="alert alert-success mt-sm">{t('admin.addedQuestions', aiResult.length, selected.title)}</div>}
              </div>

              <div className="card">
                <h3 style={{ marginBottom: '1rem', fontSize: '1.05rem' }}>{t('admin.questionsCount', selected.questions?.length || 0)}</h3>
                {!selected.questions?.length ? (
                  <div className="empty-state" style={{ padding: '2rem' }}><p>{t('admin.noQuestionsYet')}</p></div>
                ) : (
                  selected.questions.map((q, i) => (
                    <div key={i} className="q-item">
                      <div className="q-item-num">Question {i + 1}</div>
                      <div style={{ fontWeight: 700, marginBottom: '0.6rem', fontSize: '0.9rem' }}>{q.question}</div>
                      <div className="flex" style={{ flexDirection: 'column', gap: '0.3rem' }}>
                        {q.options?.map((o, j) => (
                          <div key={j} className="text-sm flex gap-sm" style={{ color: j === q.correct ? 'var(--mint-dark)' : 'var(--text-soft)' }}>
                            <span>{j === q.correct ? '✓' : '○'}</span> {String.fromCharCode(65 + j)}. {o}
                          </div>
                        ))}
                      </div>
                      {q.explanation && <p className="text-muted text-sm mt-sm" style={{ fontStyle: 'italic' }}>{q.explanation}</p>}
                    </div>
                  ))
                )}
              </div>
            </>
          )}
        </div>
      </div>
    </div>
  );
}
