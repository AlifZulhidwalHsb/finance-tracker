import Alpine from 'alpinejs';
import { initFinanceApp } from './finance/app.js';

window.Alpine = Alpine;
Alpine.start();

if (document.readyState === 'loading') {
    document.addEventListener('DOMContentLoaded', initFinanceApp);
} else {
    initFinanceApp();
}
