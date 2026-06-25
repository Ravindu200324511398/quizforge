import React, { useState } from 'react';
import { Link, useNavigate } from 'react-router-dom';
import axios from 'axios';
import { useAuth } from '../context/AuthContext';
import { useTheme } from '../context/ThemeContext';
import { useLanguage } from '../context/LanguageContext';
import { sounds } from '../utils/sounds';
import { swalSuccess, swalError } from '../utils/swal';

export default function Login() {
  const [form, setForm] = useState({ email: '', password: '' });
  const [loading, setLoading] = useState(false);
  const { login } = useAuth();
  const { theme, toggleTheme } = useTheme();
  const { lang, toggleLanguage, t } = useLanguage();
  const navigate = useNavigate();

  const handleSubmit = async (e) => {
    e.preventDefault();
    setLoading(true);
    sounds.click();
    try {
      const { data } = await axios.post('/api/auth/login', form);
      sounds.correct();
      login(data.token, data.user);
      await swalSuccess(t('login.successTitle'), t('login.successText', data.user.name.split(' ')[0]));
      navigate('/dashboard');
    } catch (err) {
      sounds.wrong();
      swalError(t('login.errorTitle'), err.response?.data?.error || t('common.error'));
    } finally {
      setLoading(false);
    }
  };

  return (
    <div className="auth-page">
      <div style={{ position: 'fixed', top: '1.25rem', right: '1.25rem', display: 'flex', gap: '0.5rem' }}>
        <button
          className="theme-toggle"
          onClick={toggleLanguage}
          aria-label={t('nav.toggleLanguage')}
          title={t('nav.toggleLanguage')}
          style={{ fontSize: '0.75rem', fontWeight: 700, fontFamily: 'var(--font-mono)' }}
        >
          {lang === 'en' ? 'සි' : 'EN'}
        </button>
        <button
          className="theme-toggle"
          onClick={toggleTheme}
          aria-label={t('nav.toggleTheme')}
          title={t('nav.toggleTheme')}
        >
          {theme === 'dark' ? '☀️' : '🌙'}
        </button>
      </div>

      <div className="auth-wrap">
        <div className="auth-card">
          <div className="auth-header">
            <div className="auth-logo-ring">🎓</div>
            <h1>{t('login.title')}</h1>
            <p>{t('login.subtitle')}</p>
          </div>

          <form onSubmit={handleSubmit}>
            <div className="form-group">
              <label className="form-label">{t('login.email')}</label>
              <input
                className="form-input"
                type="email"
                placeholder="you@example.com"
                value={form.email}
                onChange={e => setForm({ ...form, email: e.target.value })}
                required
              />
            </div>
            <div className="form-group">
              <label className="form-label">{t('login.password')}</label>
              <input
                className="form-input"
                type="password"
                placeholder="••••••••"
                value={form.password}
                onChange={e => setForm({ ...form, password: e.target.value })}
                required
              />
            </div>
            <button className="btn btn-primary btn-lg btn-block" disabled={loading}>
              {loading ? t('login.submitting') : t('login.submit')}
            </button>
          </form>

          <p className="auth-footer">
            {t('login.noAccount')} <Link to="/register">{t('login.createOne')}</Link>
          </p>
        </div>
      </div>
    </div>
  );
}
