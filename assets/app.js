const SUPABASE_URL = 'https://mzdcecwrrcdqlhitwgki.supabase.co';
const SUPABASE_ANON_KEY = 'sb_publishable_33Lpq1kOT-d7hOmGii5Nuw_0uniDpkZ';

const db = window.supabase.createClient(SUPABASE_URL, SUPABASE_ANON_KEY);

function formatDateUA(isoString) {
  if (!isoString) return '';
  const date = new Date(isoString);
  return date.toLocaleDateString('uk-UA', {
    day: 'numeric',
    month: 'long',
    year: 'numeric'
  });
}

function escapeHtml(str) {
  if (!str) return '';
  return String(str)
    .replace(/&/g, '&amp;')
    .replace(/</g, '&lt;')
    .replace(/>/g, '&gt;')
    .replace(/"/g, '&quot;')
    .replace(/'/g, '&#039;');
}

// Дозволяє безпечне внутрішнє форматування в тексті (жирний, курсив, посилання, палітра, шрифти)
function sanitizeRichInline(htmlStr) {
  if (!htmlStr) return '';
  const allowedTags = ['B', 'STRONG', 'I', 'EM', 'U', 'A', 'SPAN', 'BR'];
  const temp = document.createElement('div');
  temp.innerHTML = htmlStr;

  function cleanNode(node) {
    Array.from(node.childNodes).forEach(child => {
      if (child.nodeType === 1) {
        if (!allowedTags.includes(child.tagName)) {
          const text = document.createTextNode(child.textContent);
          node.replaceChild(text, child);
        } else {
          Array.from(child.attributes).forEach(attr => {
            const safeAttrs = ['href', 'target', 'rel', 'class', 'data-hex', 'style'];
            if (!safeAttrs.includes(attr.name)) {
              child.removeAttribute(attr.name);
            }
          });
          if (child.tagName === 'A') {
            child.setAttribute('target', '_blank');
            child.setAttribute('rel', 'noopener noreferrer');
          }
          cleanNode(child);
        }
      }
    });
  }

  cleanNode(temp);
  return temp.innerHTML;
}

// Єдиний стандарт підвалу для всіх сторінок сайту (маніфест лише тут)
function renderBaseFooter() {
  const mount = document.getElementById('site-footer-mount');
  if (!mount) return;

  mount.innerHTML = `
    <footer class="site-footer">
      <div class="container">
        <div class="footer-grid">
          <div>
            <div class="footer-brand-row">
              <img src="./logo.svg" alt="Brandy" class="footer-logo-inverted">
              <span class="footer-name">Brandy</span>
            </div>
            <p class="footer-desc" id="footer-desc">
              Ми пишемо про маркетинг так, як його роблять: серйозно, точно і з цікавістю. Студентське медіа про український маркетинг, рекламу та комунікації.
            </p>
          </div>

          <div>
            <div class="footer-col-title">Видання</div>
            <ul class="footer-links">
              <li><a href="./index.html">Головна сторінка</a></li>
              <li><a href="./manifesto.html">Маніфест редакції</a></li>
            </ul>
          </div>

          <div>
            <div class="footer-col-title">Стежити та писати</div>
            <ul class="footer-links" id="footer-socials">
              <li>
                <a href="https://cases.media/brandy" target="_blank" rel="noopener noreferrer">
                  CASES Media <span>↗</span>
                </a>
              </li>
            </ul>
          </div>
        </div>

        <div class="footer-bottom">
          <span>© 2026 Brandy. Усі права захищено.</span>
          <span>Працюємо за стандартами журналістської етики</span>
        </div>
      </div>
    </footer>
  `;
}

async function initFooterAndSettings() {
  renderBaseFooter();

  const { data: settings, error } = await db
    .from('settings')
    .select('*')
    .eq('id', 1)
    .single();

  if (error || !settings) return;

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

    const emailHtml = (settings.contact_email && settings.contact_email.trim() !== '')
      ? `<li><a href="mailto:${escapeHtml(settings.contact_email)}">${escapeHtml(settings.contact_email)}</a></li>`
      : '';

    const finalHtml = linksHtml + emailHtml;
    if (finalHtml) {
      socialsContainer.innerHTML = finalHtml;
    }
  }
}
