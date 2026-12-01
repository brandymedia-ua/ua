const SUPABASE_URL = 'https://mzdcecwrrcdqlhitwgki.supabase.co';
const SUPABASE_ANON_KEY = 'sb_publishable_33Lpq1kOT-d7hOmGii5Nuw_0uniDpkZ';

// Ініціалізація клієнта Supabase (бібліотека підключається через CDN у HTML)
const db = window.supabase.createClient(SUPABASE_URL, SUPABASE_ANON_KEY);

// Форматування дати українською (наприклад: 28 листопада 2026)
function formatDateUA(isoString) {
  if (!isoString) return '';
  const date = new Date(isoString);
  return date.toLocaleDateString('uk-UA', {
    day: 'numeric',
    month: 'long',
    year: 'numeric'
  });
}

// Завантаження налаштувань та рендер іміджевого підвалу
async function initFooterAndSettings() {
  const { data: settings } = await db
    .from('settings')
    .select('*')
    .eq('id', 1)
    .single();

  if (!settings) return;

  const taglineEl = document.getElementById('header-tagline');
  if (taglineEl && settings.site_tagline) {
    taglineEl.textContent = settings.site_tagline;
  }

  const footerDescEl = document.getElementById('footer-desc');
  if (footerDescEl && settings.footer_description) {
    footerDescEl.textContent = settings.footer_description;
  }

  const socialsContainer = document.getElementById('footer-socials');
  if (socialsContainer) {
    const socialMap = [
      { key: 'social_cases', label: 'CASES Media' },
      { key: 'social_telegram', label: 'Telegram' },
      { key: 'social_instagram', label: 'Instagram' },
      { key: 'social_threads', label: 'Threads' },
      { key: 'social_tiktok', label: 'TikTok' },
      { key: 'social_youtube', label: 'YouTube' }
    ];

    const linksHtml = socialMap
      .filter(item => settings[item.key] && settings[item.key].trim() !== '')
      .map(item => `
        <li>
          <a href="${escapeHtml(settings[item.key])}" target="_blank" rel="noopener noreferrer">
            ${item.label} <span>↗</span>
          </a>
        </li>
      `)
      .join('');

    if (settings.contact_email && settings.contact_email.trim() !== '') {
      socialsContainer.innerHTML = linksHtml + `
        <li>
          <a href="mailto:${escapeHtml(settings.contact_email)}">
            ${escapeHtml(settings.contact_email)}
          </a>
        </li>
      `;
    } else {
      socialsContainer.innerHTML = linksHtml || '<li style="opacity:0.5">Соцмережі незабаром</li>';
    }
  }
}

// Захист від XSS при вставці текстових полів
function escapeHtml(str) {
  if (!str) return '';
  return String(str)
    .replace(/&/g, '&amp;')
    .replace(/</g, '&lt;')
    .replace(/>/g, '&gt;')
    .replace(/"/g, '&quot;')
    .replace(/'/g, '&#039;');
}
