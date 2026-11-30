// Light theme only. Night mode has been retired for a consistent, accessible presentation.
document.documentElement.classList.remove('dark-mode');
document.body.classList.remove('dark-mode');
try { localStorage.setItem('theme', 'light'); } catch (error) { /* storage may be unavailable */ }
