import React, { useEffect, useRef, useState } from 'react';
import { useNavigate } from 'react-router-dom';
import axios from 'axios';
import { useAuth } from '../context/AuthContext';
import { useTheme } from '../context/ThemeContext';
import { useLanguage } from '../context/LanguageContext';
import { sounds, isMuted, setMuted } from '../utils/sounds';
import { getProgress, getUnlockedAchievements } from '../utils/progress';
import { swalSuccess, swalError, swalDangerConfirm } from '../utils/swal';

function ToggleSwitch({ on, onChange, label }) {
  return (
    <div className="toggle-row">
      <span className="toggle-row-label">{label}</span>
      <div
        className={`toggle-switch ${on ? 'on' : ''}`}
        role="switch"
        aria-checked={on}
        tabIndex={0}
        onClick={onChange}
        onKeyDown={e => { if (e.key === 'Enter' || e.key === ' ') onChange(); }}
      >
        <div className="toggle-switch-knob" />
      </div>
    </div>
  );
}

export default function Profile() {
  const { user, logout, updateUser } = useAuth();
  const { theme, toggleTheme } = useTheme();
  const { lang, toggleLanguage, t } = useLanguage();
  const navigate = useNavigate();
  const fileInputRef = useRef(null);

  const [name, setName] = useState(user.name);
  const [savingProfile, setSavingProfile] = useState(false);
  const [uploadingAvatar, setUploadingAvatar] = useState(false);

  const [pwForm, setPwForm] = useState({ currentPassword: '', newPassword: '', confirmPassword: '' });
  const [savingPw, setSavingPw] = useState(false);

  const [soundOn, setSoundOn] = useState(!isMuted());
  const [deleting, setDeleting] = useState(false);

  const [attempts, setAttempts] = useState([]);

  useEffect(() => {
    axios.get('/api/attempts/my').then(r => setAttempts(r.data)).catch(() => setAttempts([]));
  }, []);

  const progress = getProgress(user.id);
  const achievements = getUnlockedAchievements(user.id);
  const avgScore = attempts.length ? Math.round(attempts.reduce((s, a) => s + a.percent, 0) / attempts.length) : 0;

  const handleAvatarPick = () => fileInputRef.current?.click();

  const handleAvatarChange = async (e) => {
    const file = e.target.files?.[0];
    e.target.value = '';
    if (!file) return;

    const validTypes = ['image/jpeg', 'image/png', 'image/webp'];
    if (!validTypes.includes(file.type)) {
      swalError(t('swal.errorTitle'), t('profile.avatarInvalidType'));
      return;
    }
    if (file.size > 5 * 1024 * 1024) {
      swalError(t('swal.errorTitle'), t('profile.avatarTooLarge'));
      return;
    }

    setUploadingAvatar(true);
    sounds.click();
    try {
      const formData = new FormData();
      formData.append('avatar', file);
      const { data } = await axios.post('/api/auth/avatar', formData, {
        headers: { 'Content-Type': 'multipart/form-data' },
      });
      updateUser({ avatar: data.user.avatar });
      sounds.correct();
    } catch (err) {
      sounds.wrong();
      swalError(t('swal.errorTitle'), err.response?.data?.error || t('common.error'));
    } finally {
      setUploadingAvatar(false);
    }
  };

  const saveProfile = async () => {
    if (!name.trim()) return;
    setSavingProfile(true);
    sounds.click();
    try {
      const { data } = await axios.put('/api/auth/profile', { name: name.trim() });
      updateUser({ name: data.user.name });
      sounds.correct();
      swalSuccess(t('profile.profileUpdated'));
    } catch (err) {
      sounds.wrong();
      swalError(t('swal.errorTitle'), err.response?.data?.error || t('common.error'));
    } finally {
      setSavingProfile(false);
    }
  };

  const updatePassword = async () => {
    if (pwForm.newPassword !== pwForm.confirmPassword) {
      swalError(t('swal.errorTitle'), t('profile.passwordMismatch'));
      return;
    }
    setSavingPw(true);
    sounds.click();
    try {
      await axios.put('/api/auth/password', {
        currentPassword: pwForm.currentPassword,
        newPassword: pwForm.newPassword,
      });
      sounds.correct();
      swalSuccess(t('profile.passwordUpdated'));
      setPwForm({ currentPassword: '', newPassword: '', confirmPassword: '' });
    } catch (err) {
      sounds.wrong();
      swalError(t('swal.errorTitle'), err.response?.data?.error || t('common.error'));
    } finally {
      setSavingPw(false);
    }
  };

  const toggleSound = () => {
    const next = !soundOn;
    setSoundOn(next);
    setMuted(!next);
    if (next) sounds.click();
  };

  const handleDeleteAccount = async () => {
    const result = await swalDangerConfirm({
      title: t('profile.deleteConfirmTitle'),
      text: t('profile.deleteConfirmText'),
      confirmInputLabel: t('profile.deleteConfirmInputLabel'),
      confirmButtonText: t('profile.deleteConfirmButton'),
      cancelButtonText: t('common.cancel'),
    });
    if (!result.isConfirmed) return;

    setDeleting(true);
    try {
      await axios.delete('/api/auth/account');
      await swalSuccess(t('profile.deletedToast'));
      logout();
      navigate('/login');
    } catch (err) {
      swalError(t('swal.errorTitle'), err.response?.data?.error || t('common.error'));
      setDeleting(false);
    }
  };

  return (
    <div className="page" style={{ maxWidth: 980 }}>
      <div className="page-header">
        <span className="page-eyebrow">{t('profile.eyebrow')}</span>
        <h1 className="page-title">{t('profile.title')}</h1>
        <p className="page-subtitle">{t('profile.subtitle')}</p>
      </div>

      <div className="profile-grid">
        {/* ── Left column: avatar + quick actions ── */}
        <div className="card profile-avatar-card">
          <div className="profile-avatar-wrap">
            {user.avatar ? (
              <img src={user.avatar} alt={user.name} className="profile-avatar-img" />
            ) : (
              <div className="profile-avatar-fallback">{user.name[0].toUpperCase()}</div>
            )}
            <button
              className="profile-avatar-upload-btn"
              onClick={handleAvatarPick}
              disabled={uploadingAvatar}
              title={t('profile.uploadPhoto')}
              type="button"
            >
              {uploadingAvatar ? '⏳' : '📷'}
            </button>
            <input
              ref={fileInputRef}
              type="file"
              accept="image/jpeg,image/png,image/webp"
              onChange={handleAvatarChange}
              style={{ display: 'none' }}
            />
          </div>
          <div className="profile-name">{user.name}</div>
          <div className="profile-email">{user.email}</div>
          <div className="profile-role-badge">
            <span className={`badge ${user.role === 'admin' ? 'badge-zest' : 'badge-primary'}`}>{user.role}</span>
          </div>
        </div>

        {/* ── Right column: account details, password, preferences, stats, achievements, danger zone ── */}
        <div>
          <div className="card profile-section">
            <div className="profile-section-title">{t('profile.sectionAccount')}</div>
            <div className="form-group">
              <label className="form-label">{t('profile.name')}</label>
              <input className="form-input" value={name} onChange={e => setName(e.target.value)} />
            </div>
            <div className="form-group">
              <label className="form-label">{t('profile.email')}</label>
              <input className="form-input" value={user.email} disabled style={{ opacity: 0.6, cursor: 'not-allowed' }} />
              <p className="text-muted text-sm mt-sm">{t('profile.emailHint')}</p>
            </div>
            <button className="btn btn-primary" onClick={saveProfile} disabled={savingProfile || !name.trim()}>
              {savingProfile ? t('profile.saving') : t('profile.saveChanges')}
            </button>
          </div>

          <div className="card profile-section">
            <div className="profile-section-title">{t('profile.sectionPassword')}</div>
            <div className="form-group">
              <label className="form-label">{t('profile.currentPassword')}</label>
              <input
                className="form-input" type="password"
                value={pwForm.currentPassword}
                onChange={e => setPwForm({ ...pwForm, currentPassword: e.target.value })}
              />
            </div>
            <div className="grid-2" style={{ gridTemplateColumns: '1fr 1fr' }}>
              <div className="form-group">
                <label className="form-label">{t('profile.newPassword')}</label>
                <input
                  className="form-input" type="password"
                  value={pwForm.newPassword}
                  onChange={e => setPwForm({ ...pwForm, newPassword: e.target.value })}
                />
              </div>
              <div className="form-group">
                <label className="form-label">{t('profile.confirmPassword')}</label>
                <input
                  className="form-input" type="password"
                  value={pwForm.confirmPassword}
                  onChange={e => setPwForm({ ...pwForm, confirmPassword: e.target.value })}
                />
              </div>
            </div>
            <button
              className="btn btn-grape"
              onClick={updatePassword}
              disabled={savingPw || !pwForm.currentPassword || !pwForm.newPassword || !pwForm.confirmPassword}
            >
              {savingPw ? t('profile.updating') : t('profile.updatePassword')}
            </button>
          </div>

          <div className="card profile-section">
            <div className="profile-section-title">{t('profile.sectionPreferences')}</div>
            <ToggleSwitch on={theme === 'dark'} onChange={toggleTheme} label={t('profile.darkMode')} />
            <ToggleSwitch on={lang === 'si'} onChange={toggleLanguage} label={t('profile.sinhalaMode')} />
            <ToggleSwitch on={soundOn} onChange={toggleSound} label={t('profile.soundEffects')} />
          </div>

          <div className="card profile-section">
            <div className="profile-section-title">{t('profile.sectionStats')}</div>
            <div className="profile-stats-grid">
              <div className="stat-card">
                <div className="stat-value">{attempts.length}</div>
                <div className="stat-label">{t('profile.quizzesTaken')}</div>
              </div>
              <div className="stat-card">
                <div className="stat-value">{avgScore}%</div>
                <div className="stat-label">{t('profile.avgScore')}</div>
              </div>
              <div className="stat-card">
                <div className="stat-value">{progress.streak || 0}</div>
                <div className="stat-label">{t('profile.currentStreak')}</div>
              </div>
              <div className="stat-card">
                <div className="stat-value">{progress.bestStreak || 0}</div>
                <div className="stat-label">{t('profile.bestStreak')}</div>
              </div>
            </div>
          </div>

          <div className="card profile-section">
            <div className="profile-section-title">{t('profile.sectionAchievements')}</div>
            <div className="achv-grid">
              {achievements.map(a => (
                <div key={a.id} className={`achv-card ${a.unlocked ? 'unlocked' : 'locked'}`}>
                  <span className="achv-icon">{a.icon}</span>
                  <div className="achv-label">{a.unlocked ? a.label : t('profile.locked')}</div>
                </div>
              ))}
            </div>
          </div>

          <div className="card profile-section danger-zone">
            <div className="profile-section-title">{t('profile.sectionDanger')}</div>
            <p className="text-muted text-sm mb-md">{t('profile.dangerText')}</p>
            <button className="btn btn-danger" onClick={handleDeleteAccount} disabled={deleting}>
              {deleting ? t('profile.saving') : t('profile.deleteAccount')}
            </button>
          </div>
        </div>
      </div>
    </div>
  );
}
