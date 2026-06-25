// Candy-Arcade-themed SweetAlert2 wrapper.
// Every popup is styled with the app's existing CSS variables so it always
// matches the current theme (light/dark) and reads in the current language.
import Swal from 'sweetalert2';

// Reads a CSS variable from :root / [data-theme] at call-time so colors
// always reflect the *current* theme, not whatever was active on load.
function cssVar(name, fallback) {
  const v = getComputedStyle(document.documentElement).getPropertyValue(name).trim();
  return v || fallback;
}

const baseClasses = {
  popup: 'swal-candy-popup',
  title: 'swal-candy-title',
  htmlContainer: 'swal-candy-html',
  confirmButton: 'swal-candy-confirm',
  cancelButton: 'swal-candy-cancel',
  denyButton: 'swal-candy-deny',
  input: 'swal-candy-input',
  actions: 'swal-candy-actions',
  icon: 'swal-candy-icon',
};

// Injected once — these classes lean on the app's existing CSS variables
// (--bg-raised, --text, --border-strong, --grape, --punch, etc.) so the
// popup always matches whatever theme/mode is active.
function ensureStyleTag() {
  if (document.getElementById('swal-candy-styles')) return;
  const style = document.createElement('style');
  style.id = 'swal-candy-styles';
  style.textContent = `
    .swal-candy-popup {
      background: var(--bg-raised) !important;
      color: var(--text) !important;
      border: 2.5px solid var(--border-strong) !important;
      border-radius: var(--radius) !important;
      box-shadow: var(--shadow-pop) !important;
      font-family: var(--font-body) !important;
      padding: 1.75rem !important;
    }
    .swal-candy-title {
      font-family: var(--font-display) !important;
      font-weight: 600 !important;
      color: var(--text) !important;
      font-size: 1.35rem !important;
    }
    .swal-candy-html {
      color: var(--text-soft) !important;
      font-size: 0.92rem !important;
      line-height: 1.55 !important;
    }
    .swal-candy-actions { gap: 0.65rem !important; }
    .swal-candy-confirm, .swal-candy-cancel, .swal-candy-deny {
      font-family: var(--font-body) !important;
      font-weight: 700 !important;
      font-size: 0.9rem !important;
      padding: 0.7rem 1.5rem !important;
      border-radius: var(--radius-pill) !important;
      border: 2.5px solid transparent !important;
      box-shadow: none !important;
      transition: transform 0.12s ease-out !important;
    }
    .swal-candy-confirm {
      background: var(--punch) !important;
      color: #fff !important;
      border-color: var(--punch-dark) !important;
      box-shadow: 0 4px 0 var(--punch-dark) !important;
    }
    .swal-candy-confirm:hover { transform: translateY(-2px); }
    .swal-candy-confirm:focus { box-shadow: 0 4px 0 var(--punch-dark), 0 0 0 3px rgba(123,97,255,0.35) !important; }
    .swal-candy-cancel {
      background: var(--bg-sunken) !important;
      color: var(--text) !important;
      border-color: var(--border-strong) !important;
      box-shadow: 0 4px 0 var(--border-strong) !important;
    }
    .swal-candy-cancel:hover { transform: translateY(-2px); }
    .swal-candy-deny {
      background: transparent !important;
      color: var(--punch) !important;
      border-color: var(--punch) !important;
    }
    .swal-candy-deny:hover { background: rgba(255,93,93,0.1) !important; }
    .swal-candy-input {
      background: var(--bg-sunken) !important;
      border: 2.5px solid var(--border) !important;
      border-radius: var(--radius-sm) !important;
      color: var(--text) !important;
      font-family: var(--font-body) !important;
      box-shadow: none !important;
    }
    .swal-candy-input:focus {
      border-color: var(--grape) !important;
      box-shadow: 0 0 0 4px rgba(123,97,255,0.15) !important;
    }
    .swal2-timer-progress-bar { background: var(--grape) !important; }
    .swal-candy-icon { border-color: currentColor !important; }
  `;
  document.head.appendChild(style);
}

ensureStyleTag();

const candyDefaults = {
  customClass: baseClasses,
  buttonsStyling: false,
  showClass: { popup: 'swal2-show' },
  hideClass: { popup: 'swal2-hide' },
};

export const swal = Swal.mixin(candyDefaults);

// ── Convenience helpers ───────────────────────────────────────────────

export function swalSuccess(title, text) {
  return swal.fire({
    icon: 'success',
    title,
    text,
    iconColor: cssVar('--mint', '#2EC4B6'),
    confirmButtonText: 'OK',
    timer: 2200,
    timerProgressBar: true,
  });
}

export function swalError(title, text) {
  return swal.fire({
    icon: 'error',
    title,
    text,
    iconColor: cssVar('--punch', '#FF5D5D'),
    confirmButtonText: 'OK',
  });
}

export function swalToast(title, icon = 'success') {
  return swal.fire({
    toast: true,
    position: 'top-end',
    icon,
    title,
    iconColor: icon === 'error' ? cssVar('--punch', '#FF5D5D') : cssVar('--mint', '#2EC4B6'),
    showConfirmButton: false,
    timer: 2400,
    timerProgressBar: true,
  });
}

export function swalConfirm({ title, text, confirmButtonText = 'Yes', cancelButtonText = 'Cancel', icon = 'question', dangerous = false }) {
  return swal.fire({
    icon,
    title,
    text,
    iconColor: dangerous ? cssVar('--punch', '#FF5D5D') : cssVar('--grape', '#7B61FF'),
    showCancelButton: true,
    confirmButtonText,
    cancelButtonText,
    customClass: {
      ...baseClasses,
      confirmButton: dangerous ? 'swal-candy-deny' : 'swal-candy-confirm',
    },
    reverseButtons: true,
  });
}

// Strict "type to confirm" dialog — used for destructive actions like
// account deletion, where a plain confirm click is too easy to mis-tap.
export function swalDangerConfirm({ title, text, confirmWord = 'DELETE', confirmInputLabel, confirmButtonText = 'Delete forever', cancelButtonText = 'Cancel' }) {
  return swal.fire({
    icon: 'warning',
    title,
    text,
    iconColor: cssVar('--punch', '#FF5D5D'),
    input: 'text',
    inputPlaceholder: confirmWord,
    inputLabel: confirmInputLabel,
    showCancelButton: true,
    confirmButtonText,
    cancelButtonText,
    customClass: { ...baseClasses, confirmButton: 'swal-candy-deny' },
    reverseButtons: true,
    preConfirm: (value) => {
      if (value !== confirmWord) {
        Swal.showValidationMessage(`Please type ${confirmWord} to confirm`);
        return false;
      }
      return true;
    },
  });
}

export default swal;
