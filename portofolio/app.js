/* =========================================================
   1. DATA DUMMY AWAL (Untuk Tes Lokal Sebelum Koneksi Supabase)
   Relevan dengan Tema Portofolio: Cover Lagu & Pilar 2 (Gitar/Vokal)
   ========================================================= */
const DUMMY_PORTFOLIOS = [
  {
    id: 'dummy-1',
    title: 'Akustik Sore — Cover Gitar & Vokal (Penjaga Hati)',
    category: 'Vokal & Gitar Akustik',
    summary: 'Latihan petikan arpeggio sederhana dipadukan dengan vokal santai sepulang sekolah.',
    content:
      'Pada rekaman latihan ini saya mencoba membawakan lagu dengan tempo yang lebih lambat agar perpindahan chord F ke G lebih bersih.\n\nCatatan eksplorasi: menjaga tempo tetap stabil menggunakan metronom 78 BPM sangat membantu saat bernyanyi sambil memetik senar.',
    image_url: 'https://placehold.co/600x400?text=Cover+Akustik+1',
    created_at: '2026-12-01T10:00:00Z'
  },
  {
    id: 'dummy-2',
    title: 'Eksplorasi Progresi Chord — Cover Lagu Indie Akustik',
    category: 'Fingerstyle Pemula',
    summary: 'Mencatat pola strumming dan variasi chord dasar agar suara gitar terdengar lebih penuh.',
    content:
      'Sesi latihan malam untuk melatih dinamika petikan. Saya membagi bagian lagu menjadi intro lembut dan chorus dengan strumming ringan.\n\nHal yang dipelajari: tidak perlu teknik rumit terlebih dahulu, yang penting ketukan konsisten dan artikulasi vokal jelas.',
    image_url: 'https://placehold.co/600x400?text=Cover+Gitar+2',
    created_at: '2026-12-05T14:30:00Z'
  },
  {
    id: 'dummy-3',
    title: 'One-Take Cover Session — Lagu Favorit Akhir Pekan',
    category: 'One-Take Cover',
    summary: 'Rekaman satu kali jalan tanpa edit untuk melatih percaya diri dan evaluasi nada.',
    content:
      'Rekaman one-take ini menjadi catatan progres pribadi saya bulan ini. Masih ada beberapa bagian vokal yang perlu perbaikan napas di bagian bridge.\n\nTarget berikutnya: memperbaiki kontrol pernapasan dan merekam ulang di bulan depan untuk melihat progresnya.',
    image_url: '',
    created_at: '2026-12-10T16:15:00Z'
  }
];

const FALLBACK_IMAGE_URL = 'https://placehold.co/600x400';
const LOCAL_STORAGE_DATA_KEY = 'karesadeh_dummy_portfolios_v1';
const LOCAL_STORAGE_AUTH_KEY = 'karesadeh_dummy_session_v1';

/* =========================================================
   2. KONFIGURASI SUPABASE
   TODO: INTEGRASI SUPABASE — Ganti placeholder dengan Project URL & Anon Key asli
   ========================================================= */
const SUPABASE_URL = 'https://qavlncymiawkxynipprk.supabase.co';
const SUPABASE_ANON_KEY = 'sb_publishable_K4OTJU0vTzJKcDk8NHkQFA_iiQ0LcAB';

const isSupabaseConfigured =
  SUPABASE_URL !== 'YOUR_SUPABASE_URL' &&
  SUPABASE_ANON_KEY !== 'YOUR_SUPABASE_ANON_KEY' &&
  typeof window.supabase !== 'undefined';

const supabaseClient = isSupabaseConfigured
  ? window.supabase.createClient(SUPABASE_URL, SUPABASE_ANON_KEY)
  : null;

/* =========================================================
   3. HELPER PENYIMPANAN DUMMY LOKAL
   ========================================================= */
function getLocalPortfolios() {
  try {
    const raw = localStorage.getItem(LOCAL_STORAGE_DATA_KEY);
    if (!raw) {
      localStorage.setItem(LOCAL_STORAGE_DATA_KEY, JSON.stringify(DUMMY_PORTFOLIOS));
      return [...DUMMY_PORTFOLIOS];
    }
    const parsed = JSON.parse(raw);
    return Array.isArray(parsed) ? parsed : [...DUMMY_PORTFOLIOS];
  } catch (err) {
    return [...DUMMY_PORTFOLIOS];
  }
}

function saveLocalPortfolios(items) {
  try {
    localStorage.setItem(LOCAL_STORAGE_DATA_KEY, JSON.stringify(items));
  } catch (err) {
    console.warn('Gagal menyimpan ke localStorage:', err);
  }
}

function resolveImageUrl(url) {
  if (typeof url === 'string' && url.trim() !== '') {
    return url.trim();
  }
  return FALLBACK_IMAGE_URL;
}

function attachImageFallback(imgElement) {
  imgElement.onerror = function handleImgError() {
    imgElement.onerror = null;
    if (imgElement.src !== FALLBACK_IMAGE_URL) {
      imgElement.src = FALLBACK_IMAGE_URL;
    }
  };
}

function formatDate(isoString) {
  if (!isoString) return '';
  const date = new Date(isoString);
  if (Number.isNaN(date.getTime())) return '';
  return date.toLocaleDateString('id-ID', {
    day: 'numeric',
    month: 'long',
    year: 'numeric'
  });
}

/* =========================================================
   4. FUNGSI ASYNC DATA & AUTH (SIAP INTEGRASI SUPABASE)
   ========================================================= */

/**
 * Mengambil seluruh data portofolio (terurut terbaru).
 */
async function fetchPortfolios() {
  // TODO: INTEGRASI SUPABASE — Query SELECT dari tabel `portfolios`
  if (supabaseClient) {
    const { data, error } = await supabaseClient
      .from('portfolios')
      .select('*')
      .order('created_at', { ascending: false });

    if (error) {
      throw error;
    }
    return data || [];
  }

  return getLocalPortfolios();
}

/**
 * Menambahkan konten portofolio baru ke database.
 */
async function createPortfolio(payload) {
  // TODO: INTEGRASI SUPABASE — Query INSERT ke tabel `portfolios`
  if (supabaseClient) {
    const { data, error } = await supabaseClient
      .from('portfolios')
      .insert([payload])
      .select();

    if (error) {
      throw error;
    }
    return data && data[0] ? data[0] : payload;
  }

  const current = getLocalPortfolios();
  const newItem = {
    id: 'local-' + Date.now(),
    title: payload.title,
    category: payload.category,
    image_url: payload.image_url || '',
    summary: payload.summary,
    content: payload.content,
    created_at: new Date().toISOString()
  };
  const updated = [newItem, ...current];
  saveLocalPortfolios(updated);
  return newItem;
}

/**
 * Menghapus konten portofolio berdasarkan ID.
 */
async function deletePortfolio(id) {
  // TODO: INTEGRASI SUPABASE — Query DELETE pada tabel `portfolios`
  if (supabaseClient) {
    const { error } = await supabaseClient
      .from('portfolios')
      .delete()
      .eq('id', id);

    if (error) {
      throw error;
    }
    return true;
  }

  const current = getLocalPortfolios();
  const updated = current.filter((item) => item.id !== id);
  saveLocalPortfolios(updated);
  return true;
}

/**
 * Mengecek apakah admin sedang login.
 */
async function checkAuthSession() {
  // TODO: INTEGRASI SUPABASE — Cek sesi aktif lewat supabase.auth.getSession()
  if (supabaseClient) {
    const { data, error } = await supabaseClient.auth.getSession();
    if (error) {
      return null;
    }
    return data.session;
  }

  try {
    const raw = sessionStorage.getItem(LOCAL_STORAGE_AUTH_KEY);
    return raw ? JSON.parse(raw) : null;
  } catch (err) {
    return null;
  }
}

/**
 * Login admin menggunakan email & password.
 */
async function loginAdmin(email, password) {
  // TODO: INTEGRASI SUPABASE — Autentikasi dengan supabase.auth.signInWithPassword()
  if (supabaseClient) {
    const { data, error } = await supabaseClient.auth.signInWithPassword({
      email,
      password
    });

    if (error) {
      throw error;
    }
    return data.session;
  }

  // Simulasi login dummy untuk tahap Foundation
  if (!email || !password) {
    throw new Error('Email dan password wajib diisi.');
  }

  const dummySession = {
    user: { email },
    loggedInAt: new Date().toISOString()
  };
  sessionStorage.setItem(LOCAL_STORAGE_AUTH_KEY, JSON.stringify(dummySession));
  return dummySession;
}

/**
 * Logout admin.
 */
async function logoutAdmin() {
  // TODO: INTEGRASI SUPABASE — Keluar lewat supabase.auth.signOut()
  if (supabaseClient) {
    const { error } = await supabaseClient.auth.signOut();
    if (error) {
      throw error;
    }
    return;
  }

  sessionStorage.removeItem(LOCAL_STORAGE_AUTH_KEY);
}

/* =========================================================
   5. LOGIKA HALAMAN PUBLIK (index.html)
   ========================================================= */
let cachedPortfolios = [];

function openDetailModal(item) {
  const modal = document.getElementById('detail-modal');
  const modalImage = document.getElementById('modal-image');
  const modalCategory = document.getElementById('modal-category');
  const modalTitle = document.getElementById('modal-title');
  const modalDate = document.getElementById('modal-date');
  const modalBody = document.getElementById('modal-body');

  if (!modal || !modalImage || !modalCategory || !modalTitle || !modalBody) {
    return;
  }

  modalImage.src = resolveImageUrl(item.image_url);
  modalImage.alt = item.title || 'Sampul cover lagu';
  attachImageFallback(modalImage);

  modalCategory.textContent = item.category || 'Cover Lagu';
  modalTitle.textContent = item.title || 'Tanpa Judul';
  if (modalDate) {
    modalDate.textContent = formatDate(item.created_at);
  }
  modalBody.textContent = item.content || item.summary || '';

  modal.classList.remove('hidden');
}

function closeDetailModal() {
  const modal = document.getElementById('detail-modal');
  if (modal) {
    modal.classList.add('hidden');
  }
}

function renderPublicGallery(items) {
  const grid = document.getElementById('portfolio-grid');
  const emptyState = document.getElementById('portfolio-empty');
  const metricCoverCount = document.getElementById('metric-cover-count');

  if (metricCoverCount) {
    metricCoverCount.textContent = String(Array.isArray(items) ? items.length : 0);
  }

  if (!grid) return;

  grid.innerHTML = '';

  if (!items || items.length === 0) {
    if (emptyState) emptyState.classList.remove('hidden');
    return;
  }

  if (emptyState) emptyState.classList.add('hidden');

  items.forEach((item) => {
    const card = document.createElement('article');
    card.className = 'portfolio-card';
    card.tabIndex = 0;
    card.setAttribute('role', 'button');
    card.setAttribute('aria-label', `Buka detail ${item.title || 'karya'}`);

    const img = document.createElement('img');
    img.className = 'portfolio-thumb';
    img.src = resolveImageUrl(item.image_url);
    img.alt = item.title || 'Sampul cover lagu';
    attachImageFallback(img);

    const body = document.createElement('div');
    body.className = 'portfolio-card-body';

    const categoryBadge = document.createElement('span');
    categoryBadge.className = 'badge';
    categoryBadge.textContent = item.category || 'Cover Lagu';

    const titleEl = document.createElement('h3');
    titleEl.className = 'portfolio-card-title';
    titleEl.textContent = item.title || 'Tanpa Judul';

    const summaryEl = document.createElement('p');
    summaryEl.className = 'portfolio-card-summary';
    summaryEl.textContent = item.summary || '';

    body.appendChild(categoryBadge);
    body.appendChild(titleEl);
    body.appendChild(summaryEl);

    card.appendChild(img);
    card.appendChild(body);

    card.addEventListener('click', () => openDetailModal(item));
    card.addEventListener('keydown', (event) => {
      if (event.key === 'Enter' || event.key === ' ') {
        event.preventDefault();
        openDetailModal(item);
      }
    });

    grid.appendChild(card);
  });
}

async function initPublicPage() {
  const portfolioGrid = document.getElementById('portfolio-grid');
  const detailModal = document.getElementById('detail-modal');
  const closeModalBtn = document.getElementById('close-modal-btn');

  if (!portfolioGrid) return;

  if (closeModalBtn) {
    closeModalBtn.addEventListener('click', closeDetailModal);
  }

  if (detailModal) {
    detailModal.addEventListener('click', (event) => {
      if (event.target === detailModal) {
        closeDetailModal();
      }
    });
  }

  document.addEventListener('keydown', (event) => {
    if (event.key === 'Escape') {
      closeDetailModal();
    }
  });

  const primaryNav = document.getElementById('primary-nav');
  if (primaryNav) {
    const navLinks = primaryNav.querySelectorAll('.nav-link');
    navLinks.forEach((link) => {
      link.addEventListener('click', () => {
        navLinks.forEach((item) => item.classList.remove('active'));
        link.classList.add('active');
      });
    });
  }

  try {
    cachedPortfolios = await fetchPortfolios();
    renderPublicGallery(cachedPortfolios);
  } catch (err) {
    console.error('Gagal memuat galeri portofolio:', err);
  }
}

/* =========================================================
   6. LOGIKA HALAMAN ADMIN / MINI CMS (admin.html)
   ========================================================= */
function toggleAdminView(isLoggedIn) {
  const loginSection = document.getElementById('login-section');
  const cmsDashboard = document.getElementById('cms-dashboard');

  if (!loginSection || !cmsDashboard) return;

  if (isLoggedIn) {
    loginSection.classList.add('hidden');
    cmsDashboard.classList.remove('hidden');
  } else {
    loginSection.classList.remove('hidden');
    cmsDashboard.classList.add('hidden');
  }
}

function showFormFeedback(elementId, message, isError) {
  const el = document.getElementById(elementId);
  if (!el) return;

  if (!message) {
    el.textContent = '';
    el.classList.add('hidden');
    el.classList.remove('error', 'success');
    return;
  }

  el.textContent = message;
  el.classList.remove('hidden', 'error', 'success');
  el.classList.add(isError ? 'error' : 'success');
}

function renderAdminList(items) {
  const listEl = document.getElementById('admin-content-list');
  const emptyEl = document.getElementById('admin-empty-state');

  if (!listEl) return;

  listEl.innerHTML = '';

  if (!items || items.length === 0) {
    if (emptyEl) {
      emptyEl.textContent = 'Belum ada data konten di database.';
      emptyEl.classList.remove('hidden');
    }
    return;
  }

  if (emptyEl) emptyEl.classList.add('hidden');

  items.forEach((item) => {
    const tr = document.createElement('tr');

    const tdTitle = document.createElement('td');
    tdTitle.textContent = item.title || '-';

    const tdCategory = document.createElement('td');
    tdCategory.textContent = item.category || '-';

    const tdSummary = document.createElement('td');
    tdSummary.textContent = item.summary || '-';

    const tdAction = document.createElement('td');
    const deleteBtn = document.createElement('button');
    deleteBtn.type = 'button';
    deleteBtn.className = 'btn btn-danger btn-sm';
    deleteBtn.textContent = 'Hapus';
    deleteBtn.addEventListener('click', async () => {
      const confirmed = window.confirm(`Hapus konten "${item.title}"?`);
      if (!confirmed) return;

      try {
        await deletePortfolio(item.id);
        await refreshAdminContent();
      } catch (err) {
        alert('Gagal menghapus konten: ' + (err.message || err));
      }
    });

    tdAction.appendChild(deleteBtn);

    tr.appendChild(tdTitle);
    tr.appendChild(tdCategory);
    tr.appendChild(tdSummary);
    tr.appendChild(tdAction);

    listEl.appendChild(tr);
  });
}

async function refreshAdminContent() {
  try {
    const items = await fetchPortfolios();
    renderAdminList(items);
  } catch (err) {
    console.error('Gagal memuat daftar konten admin:', err);
    const emptyEl = document.getElementById('admin-empty-state');
    if (emptyEl) {
      emptyEl.textContent = 'Gagal memuat data dari database: ' + (err.message || err);
      emptyEl.classList.remove('hidden');
    }
  }
}

async function initAdminPage() {
  const loginForm = document.getElementById('login-form');
  const logoutBtn = document.getElementById('logout-btn');
  const addContentForm = document.getElementById('add-content-form');

  if (!loginForm && !addContentForm) return;

  // Auth Guard: cek status sesi terlebih dahulu
  const session = await checkAuthSession();
  if (session) {
    toggleAdminView(true);
    await refreshAdminContent();
  } else {
    toggleAdminView(false);
  }

  // Event Login
  if (loginForm) {
    loginForm.addEventListener('submit', async (event) => {
      event.preventDefault();
      showFormFeedback('login-error', '', false);

      const emailInput = document.getElementById('login-email');
      const passwordInput = document.getElementById('login-password');
      const email = emailInput ? emailInput.value.trim() : '';
      const password = passwordInput ? passwordInput.value : '';

      try {
        await loginAdmin(email, password);
        loginForm.reset();
        toggleAdminView(true);
        await refreshAdminContent();
      } catch (err) {
        showFormFeedback('login-error', err.message || 'Login gagal. Periksa email dan password.', true);
      }
    });
  }

  // Event Logout
  if (logoutBtn) {
    logoutBtn.addEventListener('click', async () => {
      try {
        await logoutAdmin();
        toggleAdminView(false);
      } catch (err) {
        alert('Gagal logout: ' + (err.message || err));
      }
    });
  }

  // Event Tambah Konten (Create)
  if (addContentForm) {
    addContentForm.addEventListener('submit', async (event) => {
      event.preventDefault();
      showFormFeedback('form-status-msg', '', false);

      const titleInput = document.getElementById('input-title');
      const categoryInput = document.getElementById('input-category');
      const imageUrlInput = document.getElementById('input-image-url');
      const summaryInput = document.getElementById('input-summary');
      const contentInput = document.getElementById('input-content');

      const payload = {
        title: titleInput ? titleInput.value.trim() : '',
        category: categoryInput ? categoryInput.value.trim() : '',
        image_url: imageUrlInput ? imageUrlInput.value.trim() : '',
        summary: summaryInput ? summaryInput.value.trim() : '',
        content: contentInput ? contentInput.value.trim() : ''
      };

      if (!payload.title || !payload.category || !payload.summary || !payload.content) {
        showFormFeedback('form-status-msg', 'Judul, kategori, ringkasan, dan isi lengkap wajib diisi.', true);
        return;
      }

      try {
        await createPortfolio(payload);
        addContentForm.reset();
        showFormFeedback('form-status-msg', 'Konten berhasil ditambahkan.', false);
        await refreshAdminContent();
      } catch (err) {
        showFormFeedback('form-status-msg', 'Gagal menyimpan konten: ' + (err.message || err), true);
      }
    });
  }
}

/* =========================================================
   7. INISIALISASI HALAMAN SAAT DOM SIAP
   ========================================================= */
document.addEventListener('DOMContentLoaded', () => {
  initPublicPage();
  initAdminPage();
});
