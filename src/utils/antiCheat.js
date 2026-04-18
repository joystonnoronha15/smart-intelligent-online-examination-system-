/**
 * Anti-Cheating Utility
 * Detects and handles: tab switching, window blur, right-click,
 * copy/paste, keyboard shortcuts (F12, Ctrl+C, etc.)
 */

export function setupAntiCheat({ onWarning, onViolation }) {
  const handlers = {};

  // Tab/Window visibility change
  handlers.visibilityChange = () => {
    if (document.hidden) {
      onWarning({
        type: 'TAB_SWITCH',
        message: 'Tab switching detected! Please stay on the exam tab.',
        severity: 'high',
      });
      onViolation?.({ type: 'TAB_SWITCH', timestamp: new Date().toISOString() });
    }
  };

  // Window blur (user clicked away)
  handlers.windowBlur = () => {
    onWarning({
      type: 'WINDOW_BLUR',
      message: 'You left the exam window! Please return immediately.',
      severity: 'high',
    });
    onViolation?.({ type: 'WINDOW_BLUR', timestamp: new Date().toISOString() });
  };

  // Right-click prevention
  handlers.contextMenu = (e) => {
    e.preventDefault();
    onWarning({
      type: 'RIGHT_CLICK',
      message: 'Right-clicking is not allowed during the exam.',
      severity: 'medium',
    });
  };

  // Copy prevention
  handlers.copy = (e) => {
    e.preventDefault();
    onWarning({
      type: 'COPY_ATTEMPT',
      message: 'Copying is not allowed during the exam.',
      severity: 'medium',
    });
  };

  // Paste prevention
  handlers.paste = (e) => {
    e.preventDefault();
    onWarning({
      type: 'PASTE_ATTEMPT',
      message: 'Pasting is not allowed during the exam.',
      severity: 'medium',
    });
  };

  // Cut prevention
  handlers.cut = (e) => {
    e.preventDefault();
  };

  // Keyboard shortcut prevention
  handlers.keydown = (e) => {
    // Block F12 (DevTools)
    if (e.key === 'F12') {
      e.preventDefault();
      onWarning({ type: 'DEVTOOLS_ATTEMPT', message: 'Developer tools are not allowed.', severity: 'high' });
    }
    // Block Ctrl+C, Ctrl+V, Ctrl+U, Ctrl+Shift+I/J
    if (e.ctrlKey || e.metaKey) {
      const blocked = ['c', 'v', 'u', 'a', 's'];
      if (blocked.includes(e.key.toLowerCase())) {
        e.preventDefault();
      }
      if (e.shiftKey && ['i', 'j', 'c'].includes(e.key.toLowerCase())) {
        e.preventDefault();
        onWarning({ type: 'DEVTOOLS_ATTEMPT', message: 'Developer tools shortcut blocked.', severity: 'high' });
      }
    }
    // Block PrintScreen
    if (e.key === 'PrintScreen') {
      e.preventDefault();
      onWarning({ type: 'SCREENSHOT_ATTEMPT', message: 'Screenshots are not allowed.', severity: 'medium' });
    }
  };

  // Register all listeners
  document.addEventListener('visibilitychange', handlers.visibilityChange);
  window.addEventListener('blur', handlers.windowBlur);
  document.addEventListener('contextmenu', handlers.contextMenu);
  document.addEventListener('copy', handlers.copy);
  document.addEventListener('paste', handlers.paste);
  document.addEventListener('cut', handlers.cut);
  document.addEventListener('keydown', handlers.keydown);

  // Return cleanup function
  return () => {
    document.removeEventListener('visibilitychange', handlers.visibilityChange);
    window.removeEventListener('blur', handlers.windowBlur);
    document.removeEventListener('contextmenu', handlers.contextMenu);
    document.removeEventListener('copy', handlers.copy);
    document.removeEventListener('paste', handlers.paste);
    document.removeEventListener('cut', handlers.cut);
    document.removeEventListener('keydown', handlers.keydown);
  };
}

export function logSuspiciousActivity(db, examId, userId, violation) {
  // Import Firestore functions lazily to avoid circular deps
  import('firebase/firestore').then(({ collection, addDoc }) => {
    import('../firebase/firebaseConfig.js').then(({ db: firestore }) => {
      addDoc(collection(firestore, 'suspicious_activity'), {
        examId,
        userId,
        type: violation.type,
        timestamp: violation.timestamp || new Date().toISOString(),
        createdAt: new Date(),
      }).catch(console.error);
    });
  });
}
