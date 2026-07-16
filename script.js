// ============================================================
// BLOOD DONOR FINDER – COMPLETE JAVASCRIPT
// Features: Auth, Search, Sort, Filter, Gallery, Geolocation,
// Fetch API, Form Validation, Dark Mode, Animations, etc.
// ============================================================

'use strict';

/* ─── CONSTANTS ─────────────────────────────────────────── */
const KEYS = {
    donors:    'bdf_donors',
    favorites: 'bdf_favorites',
    users:     'bdf_users',
    session:   'bdf_session',
    theme:     'bdf_theme'
};

// Sample gallery images (from Pexels – descriptive paths)
const GALLERY_ITEMS = [
    { src: 'img/gallery-1.svg',  label: 'Donation Camp – Karachi' },
    { src: 'img/gallery-2.svg',  label: 'Blood Drive – Lahore' },
    { src: 'img/gallery-3.svg',  label: 'Hospital Volunteers' },
    { src: 'img/gallery-4.svg',  label: 'Community Heroes' },
    { src: 'img/gallery-1.svg',  label: 'Testing Lab' },
    { src: 'img/gallery-2.svg',  label: 'Emergency Response' },
    { src: 'img/gallery-3.svg',  label: 'Young Donors – Islamabad' },
    { src: 'img/gallery-4.svg',  label: 'Life Saved – Rawalpindi' },
];

// Pakistan cities with coordinates (for Geolocation API)
const CITIES = {
    'Karachi':     { lat: 24.8607, lng: 67.0011 },
    'Lahore':      { lat: 31.5204, lng: 74.3587 },
    'Islamabad':   { lat: 33.6844, lng: 73.0479 },
    'Rawalpindi':  { lat: 33.5731, lng: 73.1898 },
    'Gujrat':      { lat: 32.1656, lng: 74.0792 },
    'Faisalabad':  { lat: 31.4181, lng: 72.9790 },
    'Multan':      { lat: 30.1575, lng: 71.4247 },
    'Peshawar':    { lat: 34.0151, lng: 71.5249 },
    'Quetta':      { lat: 30.1813, lng: 66.9754 },
    'Sialkot':     { lat: 32.4945, lng: 74.5229 },
    'Narowal':     { lat: 32.1009, lng: 74.8726 },
    'Gujranwala':  { lat: 32.1609, lng: 74.1883 },
};

/* ─── SAMPLE DONOR DATA ──────────────────────────────────── */
const SAMPLE_DONORS = [
    { id:1,  name:'Ahmed Khan',       bloodType:'O+',  location:'Karachi',    phone:'03001234567', email:'ahmed@example.com',   age:28, lastDonation:'2025-01-15', verified:true  },
    { id:2,  name:'Fatima Ali',       bloodType:'A+',  location:'Lahore',     phone:'03002234567', email:'fatima@example.com',  age:25, lastDonation:'2025-02-20', verified:true  },
    { id:3,  name:'Hassan Muhammad',  bloodType:'B+',  location:'Islamabad',  phone:'03003234567', email:'hassan@example.com',  age:30, lastDonation:'2024-12-10', verified:false },
    { id:4,  name:'Aisha Khan',       bloodType:'AB+', location:'Karachi',    phone:'03004234567', email:'aisha@example.com',   age:27, lastDonation:'2025-01-25', verified:true  },
    { id:5,  name:'Muhammad Ali',     bloodType:'O-',  location:'Lahore',     phone:'03005234567', email:'mali@example.com',    age:32, lastDonation:'2025-03-01', verified:true  },
    { id:6,  name:'Sara Ahmed',       bloodType:'A-',  location:'Islamabad',  phone:'03006234567', email:'sara@example.com',    age:26, lastDonation:'2025-02-15', verified:false },
    { id:7,  name:'Usman Malik',      bloodType:'O+',  location:'Gujrat',     phone:'03007234567', email:'usman@example.com',   age:29, lastDonation:'2025-03-10', verified:true  },
    { id:8,  name:'Zainab Khan',      bloodType:'B+',  location:'Gujrat',     phone:'03008234567', email:'zainab@example.com',  age:24, lastDonation:'2025-02-28', verified:true  },
    { id:9,  name:'Ali Hassan',       bloodType:'AB+', location:'Rawalpindi', phone:'03009234567', email:'alihassan@example.com',age:31,lastDonation:'2025-01-20', verified:false },
    { id:10, name:'Hira Syed',        bloodType:'O-',  location:'Sialkot',    phone:'03010234567', email:'hira@example.com',    age:23, lastDonation:'2025-03-05', verified:true  },
    { id:11, name:'Bilal Raza',       bloodType:'B-',  location:'Narowal',    phone:'03011234567', email:'bilal@example.com',   age:35, lastDonation:'2025-04-01', verified:true  },
    { id:12, name:'Sana Iqbal',       bloodType:'A+',  location:'Gujranwala', phone:'03012234567', email:'sana@example.com',    age:22, lastDonation:'2025-03-22', verified:true  },
];

/* ─── STORAGE HELPERS ────────────────────────────────────── */
const store = {
    get:    (k, def=null) => { try { const v = localStorage.getItem(k); return v ? JSON.parse(v) : def; } catch{ return def; } },
    set:    (k, v)        => { try { localStorage.setItem(k, JSON.stringify(v)); } catch{} },
    del:    (k)           => { localStorage.removeItem(k); },
};

function initDonors() {
    if (!store.get(KEYS.donors)) {
        store.set(KEYS.donors, SAMPLE_DONORS);
    }
}
function getAllDonors() { initDonors(); return store.get(KEYS.donors, []); }
function addDonor(donor) {
    const donors = getAllDonors();
    donor.id = donors.length > 0 ? Math.max(...donors.map(d=>d.id)) + 1 : 1;
    donor.lastDonation = new Date().toISOString().split('T')[0];
    donor.verified = false;
    donors.push(donor);
    store.set(KEYS.donors, donors);
    return donor;
}

/* ─── UTILITIES ──────────────────────────────────────────── */
const isValidEmail = e => /^[^\s@]+@[^\s@]+\.[^\s@]+$/.test(e);
const isValidPhone = p => /^\d{10,11}$/.test(p.replace(/\s|-/g,''));

function showMessage(msg, type='info', autoMs=5000) {
    const c = document.getElementById('messageContainer') || document.getElementById('authMsg');
    if (!c) return;
    const icons = { success:'✅', error:'❌', info:'ℹ️' };
    const div = document.createElement('div');
    div.className = `msg msg-${type}`;
    div.innerHTML = `<span>${icons[type]||'•'} ${msg}</span><button class="msg-close" onclick="this.parentElement.remove()">✕</button>`;
    c.prepend(div);
    if (autoMs) setTimeout(() => div.remove(), autoMs);
}

function showAuthMessage(msg, type='error') {
    const c = document.getElementById('authMsg');
    if (!c) return;
    c.innerHTML = `<div class="msg msg-${type}" style="margin-bottom:12px"><span>${msg}</span></div>`;
    setTimeout(()=>{ if(c) c.innerHTML=''; }, 4000);
}

/* ─── HAMBURGER / MOBILE NAV ─────────────────────────────── */
function initHamburger() {
    const btn = document.getElementById('hamburger');
    const links = document.getElementById('navLinks');
    const auth  = document.getElementById('navAuth');
    if (!btn || !links) return;
    btn.addEventListener('click', () => {
        const open = links.classList.toggle('open');
        if (auth) auth.classList.toggle('open', open);
        btn.classList.toggle('open', open);
        btn.setAttribute('aria-expanded', open);
    });
    // Close on outside click
    document.addEventListener('click', e => {
        if (!btn.contains(e.target) && !links.contains(e.target)) {
            links.classList.remove('open');
            if (auth) auth.classList.remove('open');
            btn.classList.remove('open');
        }
    });
}

/* ─── SCROLL REVEAL ──────────────────────────────────────── */
function initScrollReveal() {
    const els = document.querySelectorAll('.reveal, .reveal-stagger');
    if (!els.length) return;
    const obs = new IntersectionObserver((entries) => {
        entries.forEach(entry => {
            if (entry.isIntersecting) {
                entry.target.classList.add('visible');
                obs.unobserve(entry.target);
            }
        });
    }, { threshold: 0.12 });
    els.forEach(el => obs.observe(el));
}

/* ─── BACK TO TOP ────────────────────────────────────────── */
function initBackToTop() {
    const btn = document.getElementById('backToTop');
    if (!btn) return;
    window.addEventListener('scroll', () => {
        btn.classList.toggle('show', window.scrollY > 400);
    }, { passive: true });
}

/* ─── THEME TOGGLE (Dark Mode) ───────────────────────────── */
function initThemeToggle() {
    const btn = document.getElementById('themeToggle');
    if (!btn) return;
    const saved = store.get(KEYS.theme);
    if (saved === 'dark') { document.body.classList.add('dark-mode'); btn.textContent = '☀️'; }
    btn.addEventListener('click', () => {
        const dark = document.body.classList.toggle('dark-mode');
        btn.textContent = dark ? '☀️' : '🌙';
        store.set(KEYS.theme, dark ? 'dark' : 'light');
    });
}

/* ─── COUNTER ANIMATION (Hero stats) ────────────────────── */
function animateCounters() {
    const els = document.querySelectorAll('[data-target]');
    els.forEach(el => {
        const target = parseInt(el.dataset.target);
        const duration = 2000;
        const step = target / (duration / 16);
        let current = 0;
        const timer = setInterval(() => {
            current += step;
            if (current >= target) { current = target; clearInterval(timer); }
            el.textContent = current >= 1000
                ? (current / 1000).toFixed(1) + 'K+'
                : Math.floor(current) + (target === 24 ? '' : '');
        }, 16);
    });
}

/* ─── FLOATING BLOOD DROP PARTICLES (Hero) ──────────────── */
function initParticles() {
    const container = document.getElementById('particles');
    if (!container) return;
    const colors = ['rgba(220,20,60,.4)','rgba(220,20,60,.25)','rgba(255,100,130,.3)'];
    for (let i = 0; i < 18; i++) {
        const p = document.createElement('div');
        p.className = 'particle';
        const size = Math.random() * 18 + 8;
        p.style.cssText = `
            left:${Math.random()*100}%;
            top:${Math.random()*100}%;
            width:${size}px;
            height:${size}px;
            background:${colors[Math.floor(Math.random()*colors.length)]};
            animation-duration:${Math.random()*12+8}s;
            animation-delay:${Math.random()*10}s;
        `;
        container.appendChild(p);
    }
}

/* ─── HERO BG GALLERY (cycling background images) ────────── */
function initHeroBgGallery() {
    const c = document.getElementById('heroBgGallery');
    if (!c) return;
    const imgs = GALLERY_ITEMS.slice(0, 5);
    imgs.forEach((item, i) => {
        const img = document.createElement('img');
        img.src = item.src;
        img.alt = item.label;
        if (i === 0) img.classList.add('active');
        c.appendChild(img);
    });
    let cur = 0;
    setInterval(() => {
        const all = c.querySelectorAll('img');
        all[cur].classList.remove('active');
        cur = (cur + 1) % all.length;
        all[cur].classList.add('active');
    }, 5000);
}

/* ─── GALLERY STRIP (Auto-scrolling) ────────────────────── */
function initGalleryStrip() {
    const strip = document.getElementById('galleryStrip');
    if (!strip) return;

    // Duplicate items for seamless loop
    const all = [...GALLERY_ITEMS, ...GALLERY_ITEMS];
    all.forEach(item => {
        const card = document.createElement('div');
        card.className = 'gallery-card';
        card.setAttribute('tabindex','0');
        card.setAttribute('role','img');
        card.setAttribute('aria-label', item.label);
        // Colorful SVG placeholder (real images would be in img/ folder)
        const colors = ['dc143c','16a34a','f59e0b','3b82f6','8b5cf6','ec4899'];
        const col = colors[Math.floor(Math.random()*colors.length)];
        card.innerHTML = `
            <img src="img/${item.src.split('/')[1]}" alt="${item.label}"
                 onerror="this.src='data:image/svg+xml,%3Csvg xmlns=%22http://www.w3.org/2000/svg%22 viewBox=%220 0 320 220%22%3E%3Crect fill=%22%23${col}22%22 width=%22320%22 height=%22220%22/%3E%3Ccircle cx=%22160%22 cy=%2290%22 r=%2240%22 fill=%22%23${col}55%22/%3E%3Ctext x=%22160%22 y=%22160%22 text-anchor=%22middle%22 fill=%22%23${col}%22 font-family=%22sans-serif%22 font-size=%2215%22 font-weight=%22bold%22%3E${encodeURIComponent(item.label)}%3C/text%3E%3C/svg%3E'">
            <div class="gallery-overlay"><span>🩸 ${item.label}</span></div>
        `;
        strip.appendChild(card);
    });
}

/* ─── BLOOD TYPE COMPATIBILITY CHART TOGGLE ─────────────── */
function toggleCompatibilityChart() {
    const chart = document.getElementById('compatibilityChart');
    const btn   = document.getElementById('toggleChart');
    if (!chart) return;
    const showing = chart.style.display !== 'none';
    chart.style.display = showing ? 'none' : 'block';
    btn.textContent = showing ? '📊 Show Compatibility Chart' : '📊 Hide Compatibility Chart';
}

/* ─── AUTH MODAL ─────────────────────────────────────────── */
function openAuthModal(tab = 'login') {
    const modal = document.getElementById('authModal');
    if (!modal) return;
    modal.classList.add('show');
    switchAuthTab(tab);
    document.body.style.overflow = 'hidden';
}
function closeAuthModal() {
    const modal = document.getElementById('authModal');
    if (!modal) return;
    modal.classList.remove('show');
    document.body.style.overflow = '';
}
function switchAuthTab(tab) {
    const loginF  = document.getElementById('loginForm');
    const signupF = document.getElementById('signupForm');
    const tLogin  = document.getElementById('tabLogin');
    const tSignup = document.getElementById('tabSignup');
    const title   = document.getElementById('authModalTitle');
    const authMsg = document.getElementById('authMsg');
    if (!loginF || !signupF) return;
    if (authMsg) authMsg.innerHTML = '';

    if (tab === 'login') {
        loginF.style.display  = 'block';
        signupF.style.display = 'none';
        if (tLogin)  { tLogin.classList.add('active'); }
        if (tSignup) { tSignup.classList.remove('active'); }
        if (title) title.textContent = 'Welcome Back 👋';
    } else {
        loginF.style.display  = 'none';
        signupF.style.display = 'block';
        if (tLogin)  { tLogin.classList.remove('active'); }
        if (tSignup) { tSignup.classList.add('active'); }
        if (title) title.textContent = 'Create Your Account ✨';
    }
}

// Close modal on backdrop click
document.addEventListener('click', e => {
    const modal = document.getElementById('authModal');
    if (modal && e.target === modal) closeAuthModal();
    const donor = document.getElementById('donorModal');
    if (donor && e.target === donor) closeDonorModal();
});

// Keyboard ESC closes modal
document.addEventListener('keydown', e => {
    if (e.key === 'Escape') { closeAuthModal(); closeDonorModal(); }
});

/* ─── LOGIN ──────────────────────────────────────────────── */
function handleLogin() {
    const email = (document.getElementById('loginEmail')?.value || '').trim();
    const pw    = (document.getElementById('loginPassword')?.value || '');
    if (!email || !pw) { showAuthMessage('Please fill in all fields'); return; }
    if (!isValidEmail(email)) { showAuthMessage('Invalid email address'); return; }

    const users = store.get(KEYS.users, []);
    const user  = users.find(u => u.email === email && u.password === pw);
    if (!user) { showAuthMessage('Incorrect email or password'); return; }

    store.set(KEYS.session, { email: user.email, name: user.name });
    showAuthMessage(`Welcome back, ${user.name}! 🎉`, 'success');
    setTimeout(() => { closeAuthModal(); updateNavForSession(); }, 1200);
}

/* ─── SIGNUP ─────────────────────────────────────────────── */
function handleSignup() {
    const name  = (document.getElementById('signupName')?.value  || '').trim();
    const email = (document.getElementById('signupEmail')?.value || '').trim();
    const pw    = (document.getElementById('signupPassword')?.value || '');
    const terms = document.getElementById('signupTerms')?.checked;
    const bloodType = document.getElementById('signupBloodType')?.value || '';

    if (!name)  { showAuthMessage('Please enter your full name'); return; }
    if (!isValidEmail(email)) { showAuthMessage('Invalid email address'); return; }
    if (pw.length < 8) { showAuthMessage('Password must be at least 8 characters'); return; }
    if (!terms) { showAuthMessage('Please accept the Terms of Service'); return; }

    const users = store.get(KEYS.users, []);
    if (users.find(u => u.email === email)) { showAuthMessage('An account with this email already exists'); return; }

    users.push({ name, email, password: pw, bloodType, createdAt: Date.now() });
    store.set(KEYS.users, users);
    store.set(KEYS.session, { email, name });

    showAuthMessage(`Account created! Welcome, ${name}! 🎉`, 'success');
    setTimeout(() => { closeAuthModal(); updateNavForSession(); }, 1200);
}

function updateNavForSession() {
    const session = store.get(KEYS.session);
    const authDiv = document.getElementById('navAuth');
    if (!authDiv || !session) return;
    authDiv.innerHTML = `
        <span style="color:rgba(255,255,255,.75);font-size:.85rem;padding:0 10px">Hi, ${session.name.split(' ')[0]} 👋</span>
        <button class="btn btn-nav-login btn-sm" onclick="logout()">Log Out</button>
    `;
}
function logout() {
    store.del(KEYS.session);
    location.reload();
}

/* ─── PASSWORD STRENGTH ──────────────────────────────────── */
function checkPasswordStrength(pw, barId, fillId, labelId) {
    const bar   = document.getElementById(barId);
    const fill  = document.getElementById(fillId);
    const label = document.getElementById(labelId);
    if (!fill) return;
    let score = 0;
    if (pw.length >= 8)   score++;
    if (/[A-Z]/.test(pw)) score++;
    if (/[0-9]/.test(pw)) score++;
    if (/[^A-Za-z0-9]/.test(pw)) score++;
    const levels = [
        { pct:'20%', color:'#ef4444', text:'Very weak' },
        { pct:'40%', color:'#f59e0b', text:'Weak' },
        { pct:'65%', color:'#eab308', text:'Fair' },
        { pct:'85%', color:'#22c55e', text:'Strong' },
        { pct:'100%',color:'#16a34a', text:'Very strong' },
    ];
    const lvl = levels[Math.min(score, levels.length-1)];
    fill.style.width = pw ? lvl.pct : '0';
    fill.style.background = lvl.color;
    if (label) label.textContent = pw ? lvl.text : 'Enter a password';
}

/* ─── REGISTRATION FORM ──────────────────────────────────── */
function initRegistrationForm() {
    const form = document.getElementById('registrationForm');
    if (!form) return;

    // Password strength on register page
    const regPw = document.getElementById('regPassword');
    if (regPw) {
        regPw.addEventListener('input', () =>
            checkPasswordStrength(regPw.value, 'regPwBar', 'regPwFill', 'regPwLabel')
        );
    }

    form.addEventListener('submit', e => {
        e.preventDefault();
        const name     = document.getElementById('name')?.value.trim();
        const bloodType= document.getElementById('bloodType')?.value;
        const location = document.getElementById('location')?.value.trim();
        const phone    = document.getElementById('phone')?.value.trim();
        const email    = document.getElementById('email')?.value.trim();
        const age      = parseInt(document.getElementById('age')?.value);
        const pw       = document.getElementById('regPassword')?.value;
        const pwConf   = document.getElementById('regPasswordConfirm')?.value;
        const health   = document.getElementById('health_declaration')?.checked;
        const terms    = document.getElementById('terms')?.checked;

        if (!name)                            { showMessage('Please enter your full name', 'error'); return; }
        if (!bloodType)                        { showMessage('Please select your blood type', 'error'); return; }
        if (!location)                         { showMessage('Please enter your location', 'error'); return; }
        if (!isValidPhone(phone))              { showMessage('Enter a valid 10–11 digit phone number', 'error'); return; }
        if (!isValidEmail(email))              { showMessage('Enter a valid email address', 'error'); return; }
        if (!age || age < 18 || age > 65)      { showMessage('Age must be between 18 and 65', 'error'); return; }
        if (pw && pw.length < 8)               { showMessage('Password must be at least 8 characters', 'error'); return; }
        if (pw && pw !== pwConf)               { showMessage('Passwords do not match', 'error'); return; }
        if (!health)                           { showMessage('Please confirm your health declaration', 'error'); return; }
        if (!terms)                            { showMessage('Please accept the terms and conditions', 'error'); return; }

        // Register as user if password provided
        if (pw) {
            const users = store.get(KEYS.users, []);
            if (!users.find(u => u.email === email)) {
                users.push({ name, email, password: pw, bloodType, createdAt: Date.now() });
                store.set(KEYS.users, users);
                store.set(KEYS.session, { email, name });
            }
        }

        addDonor({ name, bloodType, location, phone, email, age });

        const mc = document.getElementById('messageContainer');
        if (mc) {
            mc.innerHTML = `
                <div class="success-card">
                    <div class="check">✅</div>
                    <h3>Registration Successful!</h3>
                    <p>Thank you, <strong>${name}</strong>! You've been registered as a blood donor.</p>
                    <p style="font-size:.88rem;color:var(--muted)">We'll contact you when a donation is needed. You're a lifesaver!</p>
                </div>
            `;
        }
        form.reset();
        window.scrollTo({ top: 0, behavior: 'smooth' });
        setTimeout(() => { window.location.href = 'home.html'; }, 3000);
    });
}

/* ─── CONTACT FORM ───────────────────────────────────────── */
function initContactForm() {
    const form = document.getElementById('contactForm');
    if (!form) return;
    form.addEventListener('submit', e => {
        e.preventDefault();
        const name  = document.getElementById('senderName')?.value.trim();
        const email = document.getElementById('senderEmail')?.value.trim();
        const msg   = document.getElementById('message')?.value.trim();
        if (!name)                { showMessage('Please enter your name', 'error'); return; }
        if (!isValidEmail(email)) { showMessage('Enter a valid email address', 'error'); return; }
        if (!msg)                 { showMessage('Please enter your message', 'error'); return; }

        const mc = document.getElementById('messageContainer');
        if (mc) {
            mc.innerHTML = `
                <div class="success-card">
                    <div class="check">✅</div>
                    <h3>Message Sent!</h3>
                    <p>Thank you, <strong>${name}</strong>! We'll respond within 2 hours on business days.</p>
                </div>
            `;
        }
        form.reset();
        window.scrollTo({ top: 0, behavior: 'smooth' });

        // Also show IP-based location info using Fetch API
        fetchIPLocation();
    });
}

/* ─── FETCH API – IP GEOLOCATION ─────────────────────────── */
async function fetchIPLocation() {
    try {
        const res  = await fetch('https://ipapi.co/json/');
        if (!res.ok) throw new Error('Fetch failed');
        const data = await res.json();
        const box  = document.getElementById('locationBox');
        if (!box) return;
        box.innerHTML = `
            <div style="background:linear-gradient(135deg,var(--navy),#1e1b4b);color:#fff;padding:20px;border-radius:var(--radius);margin-top:16px">
                <h4 style="color:#fff;margin-bottom:12px;font-size:1rem">📡 Your Location (via Fetch API)</h4>
                <div style="display:grid;grid-template-columns:1fr 1fr;gap:8px;font-size:.83rem;color:rgba(255,255,255,.7)">
                    <div><strong style="color:#fff">IP:</strong> ${data.ip||'—'}</div>
                    <div><strong style="color:#fff">City:</strong> ${data.city||'—'}</div>
                    <div><strong style="color:#fff">Country:</strong> ${data.country_name||'—'}</div>
                    <div><strong style="color:#fff">ISP:</strong> ${(data.org||'—').substring(0,20)}</div>
                </div>
            </div>
        `;
    } catch (err) {
        console.log('IP location fetch failed:', err.message);
    }
}

/* ─── SEARCH TABLE ───────────────────────────────────────── */
let allDonors = [];
let currentSort = { col: 'name', dir: 'asc' };

function syncSearchSort() {
    const sortSelect = document.getElementById('sortBy');
    if (!sortSelect) return;

    const nextCol = sortSelect.value || 'name';
    if (currentSort.col !== nextCol) {
        currentSort.col = nextCol;
        currentSort.dir = 'asc';
    }
}

function loadSearchTable() {
    syncSearchSort();
    allDonors = getAllDonors();
    renderTable(allDonors);
}

function renderTable(donors) {
    const tbody = document.getElementById('donorsList');
    if (!tbody) return;

    const info = document.getElementById('resultsInfo');
    const count = document.getElementById('resultsCount');
    if (info) info.style.display = 'block';
    if (count) count.textContent = `Showing ${donors.length} donor${donors.length!==1?'s':''}`;

    if (donors.length === 0) {
        tbody.innerHTML = `<tr><td colspan="7" style="text-align:center;padding:40px;color:var(--muted)">No donors found. Try different filters.</td></tr>`;
        return;
    }
    tbody.innerHTML = donors.map(d => `
        <tr>
            <td><strong>${escHtml(d.name)}</strong></td>
            <td><span class="blood-badge">${escHtml(d.bloodType)}</span></td>
            <td>${escHtml(d.location)}</td>
            <td>${d.age}</td>
            <td>${new Date(d.lastDonation).toLocaleDateString('en-PK')}</td>
            <td>${d.verified ? '<span class="status-verified">✓ Verified</span>' : '<span class="status-pending">⏳ Pending</span>'}</td>
            <td>
                <button class="btn-icon fav ${isFav(d.id)?'active':''}" onclick="toggleFav(${d.id},this)" title="Favourite">❤️</button>
                <button class="btn-icon" onclick="showDonorModal(${d.id})" title="Contact">📞</button>
            </td>
        </tr>
    `).join('');
}

function escHtml(s) {
    return String(s).replace(/[&<>"']/g, c => ({'&':'&amp;','<':'&lt;','>':'&gt;','"':'&quot;',"'":'&#39;'}[c]));
}

function filterTable() {
    const bt  = document.getElementById('searchBloodType')?.value || '';
    const loc = (document.getElementById('searchLocation')?.value || '').toLowerCase().trim();
    const min = parseInt(document.getElementById('searchMinAge')?.value) || 0;
    const max = parseInt(document.getElementById('searchMaxAge')?.value) || 100;

    syncSearchSort();

    let filtered = allDonors.filter(d => {
        return (!bt  || d.bloodType === bt)
            && (!loc || d.location.toLowerCase().includes(loc))
            && d.age >= min && d.age <= max;
    });
    sortDonors(filtered);
    renderTable(filtered);
}

// Exposed globally for onclick in <th>
function sortTable(col) {
    if (currentSort.col === col) {
        currentSort.dir = currentSort.dir === 'asc' ? 'desc' : 'asc';
    } else {
        currentSort.col = col;
        currentSort.dir = 'asc';
    }

    const sortSelect = document.getElementById('sortBy');
    if (sortSelect) {
        sortSelect.value = col;
    }

    filterTable();
    showMessage(`Sorted by ${col} (${currentSort.dir === 'asc' ? '↑' : '↓'})`, 'info', 1500);
}

function sortDonors(arr) {
    const { col, dir } = currentSort;
    arr.sort((a, b) => {
        let av = a[col], bv = b[col];
        if (col === 'age')          { av = +av; bv = +bv; }
        if (col === 'lastDonation') { av = new Date(av).getTime(); bv = new Date(bv).getTime(); }
        if (typeof av === 'string') { av = av.toLowerCase(); bv = bv.toLowerCase(); }
        if (av < bv) return dir === 'asc' ? -1 :  1;
        if (av > bv) return dir === 'asc' ?  1 : -1;
        return 0;
    });
}

/* ─── FAVOURITES ─────────────────────────────────────────── */
function isFav(id) { return (store.get(KEYS.favorites,[])).includes(id); }
function toggleFav(id, btn) {
    const favs = store.get(KEYS.favorites, []);
    const idx  = favs.indexOf(id);
    if (idx > -1) {
        favs.splice(idx, 1);
        showMessage('Removed from favourites', 'info', 2000);
        if (btn) btn.classList.remove('active');
    } else {
        favs.push(id);
        showMessage('Added to favourites ❤️', 'success', 2000);
        if (btn) btn.classList.add('active');
    }
    store.set(KEYS.favorites, favs);
}

/* ─── DONOR CONTACT MODAL ────────────────────────────────── */
function showDonorModal(id) {
    const donor = getAllDonors().find(d => d.id === id);
    if (!donor) return;
    const body  = document.getElementById('donorModalBody');
    const modal = document.getElementById('donorModal');
    if (!body || !modal) return;
    body.innerHTML = `
        <div class="donor-modal-info">
            <p>👤 <strong>Name:</strong> ${escHtml(donor.name)}</p>
            <p>🩸 <strong>Blood Type:</strong> <span class="blood-badge" style="font-size:.85rem">${escHtml(donor.bloodType)}</span></p>
            <p>📍 <strong>Location:</strong> ${escHtml(donor.location)}</p>
            <p>🎂 <strong>Age:</strong> ${donor.age}</p>
            <p>📅 <strong>Last Donation:</strong> ${new Date(donor.lastDonation).toLocaleDateString('en-PK')}</p>
            <p>📞 <strong>Phone:</strong> <a href="tel:${escHtml(donor.phone)}">${escHtml(donor.phone)}</a></p>
            <p>✉️ <strong>Email:</strong> <a href="mailto:${escHtml(donor.email)}">${escHtml(donor.email)}</a></p>
            <p>${donor.verified ? '<span class="status-verified">✓ Verified Donor</span>' : '<span class="status-pending">⏳ Verification Pending</span>'}</p>
        </div>
        <div style="display:flex;gap:10px;margin-top:20px;flex-wrap:wrap">
            <a href="tel:${escHtml(donor.phone)}" class="btn btn-success btn-sm">📞 Call Now</a>
            <a href="mailto:${escHtml(donor.email)}" class="btn btn-primary btn-sm">✉️ Email</a>
            <button class="btn btn-outline btn-sm" onclick="closeDonorModal()">Close</button>
        </div>
    `;
    modal.classList.add('show');
    document.body.style.overflow = 'hidden';
}
function closeDonorModal() {
    const modal = document.getElementById('donorModal');
    if (modal) { modal.classList.remove('show'); document.body.style.overflow = ''; }
}

/* ─── GEOLOCATION API (Find Nearby) ─────────────────────── */
function calcDistance(lat1, lon1, lat2, lon2) {
    const R = 6371, dLat = (lat2-lat1)*Math.PI/180, dLon = (lon2-lon1)*Math.PI/180;
    const a = Math.sin(dLat/2)**2 + Math.cos(lat1*Math.PI/180)*Math.cos(lat2*Math.PI/180)*Math.sin(dLon/2)**2;
    return R * 2 * Math.atan2(Math.sqrt(a), Math.sqrt(1-a));
}
function nearestCity(lat, lng) {
    let best = null, minD = Infinity;
    for (const [city, c] of Object.entries(CITIES)) {
        const d = calcDistance(lat, lng, c.lat, c.lng);
        if (d < minD) { minD = d; best = city; }
    }
    return { city: best, km: minD.toFixed(1) };
}

function initNearbyButton() {
    const btn = document.getElementById('nearbyBtn');
    if (!btn) return;
    btn.addEventListener('click', async e => {
        e.preventDefault();
        if (!navigator.geolocation) { showMessage('Geolocation not supported by your browser', 'error'); return; }
        showMessage('📍 Getting your location…', 'info', 3000);
        navigator.geolocation.getCurrentPosition(
            pos => {
                const { latitude: lat, longitude: lng } = pos.coords;
                const { city, km } = nearestCity(lat, lng);
                showMessage(`✅ Nearest city: ${city} (~${km} km). Filtering donors…`, 'success');
                const locInput = document.getElementById('searchLocation');
                if (locInput) { locInput.value = city; filterTable(); }
            },
            () => showMessage('Location access denied. Please enable it in browser settings.', 'error')
        );
    });
}

/* ─── SEARCH FORM INIT ───────────────────────────────────── */
function initSearchPage() {
    loadSearchTable();
    const form = document.getElementById('searchForm');
    if (!form || form.dataset.init) return;
    form.dataset.init = '1';
    form.addEventListener('submit', e => { e.preventDefault(); filterTable(); });
    ['searchBloodType','searchLocation','searchMinAge','searchMaxAge','sortBy'].forEach(id => {
        const el = document.getElementById(id);
        if (!el) return;
        el.addEventListener('change', filterTable);
        if (el.tagName === 'INPUT') {
            el.addEventListener('input', () => {
                clearTimeout(el._t);
                el._t = setTimeout(filterTable, 280);
            });
        }
    });
    const reset = form.querySelector('button[type="reset"]');
    if (reset) reset.addEventListener('click', () => {
        setTimeout(() => {
            currentSort = { col: 'name', dir: 'asc' };
            const sortSelect = document.getElementById('sortBy');
            if (sortSelect) sortSelect.value = 'name';
            loadSearchTable();
        }, 0);
    });
    initNearbyButton();
}

/* ─── INTERACTIVE HOVER EFFECTS ──────────────────────────── */
function initHoverEffects() {
    // Feature cards – dynamic shadow colour on hover
    document.querySelectorAll('.feature-card').forEach(card => {
        card.addEventListener('mouseenter', () => {
            card.style.boxShadow = '0 18px 50px rgba(220,20,60,.18)';
        });
        card.addEventListener('mouseleave', () => {
            card.style.boxShadow = '';
        });
    });

    // Blood type cards – scale badge on hover
    document.querySelectorAll('.blood-type-card').forEach(card => {
        const badge = card.querySelector('.blood-type-badge');
        card.addEventListener('mouseenter', () => {
            if (badge) badge.style.transform = 'scale(1.15) rotate(-5deg)';
        });
        card.addEventListener('mouseleave', () => {
            if (badge) badge.style.transform = '';
        });
    });

    // Table rows highlight
    document.querySelectorAll('.donors-table tbody tr').forEach(row => {
        row.addEventListener('mouseenter', () => row.style.cursor = 'default');
    });

    // Nav auth buttons pulse
    document.querySelectorAll('.btn-nav-signup').forEach(btn => {
        setInterval(() => {
            btn.style.transform = 'scale(1.04)';
            setTimeout(() => btn.style.transform = '', 300);
        }, 4000);
    });
}

/* ─── MAIN INIT ──────────────────────────────────────────── */
document.addEventListener('DOMContentLoaded', () => {
    initDonors();
    initHamburger();
    initScrollReveal();
    initBackToTop();
    initThemeToggle();
    initHoverEffects();

    const path = window.location.pathname;

    if (path.includes('home') || path === '/' || path.endsWith('/')) {
        initParticles();
        initHeroBgGallery();
        initGalleryStrip();
        // Trigger counter animation when stats section scrolls into view
        const statsEl = document.querySelector('.hero-stats');
        if (statsEl) {
            const obs = new IntersectionObserver(entries => {
                if (entries[0].isIntersecting) { animateCounters(); obs.disconnect(); }
            }, { threshold: 0.5 });
            obs.observe(statsEl);
        }
    }

    if (path.includes('search')) {
        initSearchPage();
    }

    if (path.includes('register')) {
        initRegistrationForm();
        // Password strength in register form
        const pw = document.getElementById('regPassword');
        if (pw) pw.addEventListener('input', () =>
            checkPasswordStrength(pw.value, 'regPwBar', 'regPwFill', 'regPwLabel')
        );
    }

    if (path.includes('contact')) {
        initContactForm();
        // Fetch location on page load for demo
        fetchIPLocation();
    }

    // Password strength in auth modal (on any page)
    const signupPw = document.getElementById('signupPassword');
    if (signupPw) {
        signupPw.addEventListener('input', () =>
            checkPasswordStrength(signupPw.value, 'pwStrengthBar', 'pwStrengthFill', 'pwStrengthLabel')
        );
    }

    // Restore session display
    if (store.get(KEYS.session)) updateNavForSession();

    // Mark active nav link
    document.querySelectorAll('.nav-links a').forEach(a => {
        if (a.href.includes(path.split('/').pop())) a.classList.add('active');
    });
});

/* ─── GLOBAL EXPORTS (used in inline HTML onclick attrs) ─── */
window.sortTable         = sortTable;
window.toggleFav         = toggleFav;
window.showDonorModal    = showDonorModal;
window.closeDonorModal   = closeDonorModal;
window.openAuthModal     = openAuthModal;
window.closeAuthModal    = closeAuthModal;
window.switchAuthTab     = switchAuthTab;
window.handleLogin       = handleLogin;
window.handleSignup      = handleSignup;
window.logout            = logout;
window.toggleCompatibilityChart = toggleCompatibilityChart;