import React from 'react';
import { Link, useLocation, useNavigate } from 'react-router-dom';
import { useAuth } from '../context/AuthContext';
import { useTheme } from '../context/ThemeContext';
import { useLanguage } from '../context/LanguageContext';
import { getProgress } from '../utils/progress';
import { sounds } from '../utils/sounds';
import StreakChip from './StreakChip';

export default function Navbar() {
  const { user, logout, isAdmin } = useAuth();
  const { theme, toggleTheme } = useTheme();
  const { lang, toggleLanguage, t } = useLanguage();
  const location = useLocation();
  const navigate = useNavigate();

  const progress = user ? getProgress(user.id) : null;

  const handleLogout = () => {
    sounds.click();
    logout();
    navigate('/login');
  };

  const isActive = (path) => (location.pathname === path ? 'nav-link active' : 'nav-link');

  return (
    <nav className="navbar">
      <Link to="/dashboard" className="navbar-brand">
        <span className="brand-icon">🎓</span>
        QuizForge
      </Link>

      {user && (
        <div className="nav-links">
          <Link to="/quizzes" className={isActive('/quizzes')}>{t('nav.quizzes')}</Link>
          <Link to="/leaderboard" className={isActive('/leaderboard')}>{t('nav.leaderboard')}</Link>
          {isAdmin && <Link to="/admin" className={isActive('/admin')}>{t('nav.admin')}</Link>}
        </div>
      )}

      <div className="nav-spacer" />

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

      {user && (
        <div className="nav-user">
          {progress?.streak > 0 && <StreakChip streak={progress.streak} />}
          <Link to="/profile" className="nav-avatar-link" title={t('nav.profile')}>
            {user.avatar ? (
              <img src={user.avatar} alt={user.name} className="nav-avatar nav-avatar-img" />
            ) : (
              <div className="nav-avatar">{user.name[0].toUpperCase()}</div>
            )}
          </Link>
          <Link to="/profile" className="nav-name" style={{ textDecoration: 'none', color: 'inherit' }}>
            {user.name.split(' ')[0]}
          </Link>
          <button className="btn btn-ghost btn-sm" onClick={handleLogout}>{t('common.signOut')}</button>
        </div>
      )}
    </nav>
  );
}
