/**
 * ═══════════════════════════════════════════════════════════════
 * FahadOS v3.1 — Master Runtime
 * ═══════════════════════════════════════════════════════════════
 * Modules:
 *  01. Loader
 *  02. Custom Cursor
 *  03. Canvas Particle Network
 *  04. Navigation (scroll progress, mobile menu, active states)
 *  05. Theme Engine (dark / light with persistence)
 *  06. Hero Reveal Animations
 *  07. Scroll-based Reveal Observer
 *  08. Clock & Uptime
 *  09. Stat Counter
 *  10. Skill Bar Animator
 *  11. Terminal Engine (15+ commands, history, autocomplete)
 *  12. Lanyard (Discord + Spotify presence)
 *  13. GitHub API
 *  14. Project Filter
 *  15. Availability Time Widget
 *  16. Keyboard Shortcuts
 *  17. Magnetic buttons
 *  18. Console branding
 * ═══════════════════════════════════════════════════════════════
 */

'use strict';

/* ══════════════════════════════════════════════════════════════
   01. LOADER
══════════════════════════════════════════════════════════════ */
const ASCII_ART = `
███████╗ █████╗ ██╗  ██╗██████╗  ██████╗ ███████╗
██╔════╝██╔══██╗██║  ██║██╔══██╗██╔═══██╗██╔════╝
█████╗  ███████║███████║███████╝██║   ██║███████╗
██╔══╝  ██╔══██║██╔══██║██╔══██╗██║   ██║╚════██║
██║     ██║  ██║██║  ██║██║  ██║╚██████╔╝███████║
╚═╝     ╚═╝  ╚═╝╚═╝  ╚═╝╚═╝  ╚═╝ ╚═════╝ ╚══════╝`.trim();

const BOOT_MESSAGES = [
    'LOADING KERNEL MODULES',
    'MOUNTING FILE SYSTEMS',
    'INITIALIZING CANVAS',
    'SPAWNING PARTICLE ENGINE',
    'CONNECTING TO LANYARD',
    'SYNCING DISCORD PRESENCE',
    'FETCHING GITHUB DATA',
    'COMPILING STYLE TOKENS',
    'REGISTERING OBSERVERS',
    'STARTING RUNTIME',
];

const loaderEl   = document.getElementById('loader');
const loaderBar  = document.getElementById('loader-bar');
const loaderPct  = document.getElementById('loader-pct');
const loaderLabel = document.getElementById('loader-label');
const loaderArt  = document.getElementById('loader-art');

function typeAscii(target, text, speed = 1) {
    return new Promise(resolve => {
        let i = 0;
        const iv = setInterval(() => {
            target.textContent += text[i++];
            if (i >= text.length) { clearInterval(iv); resolve(); }
        }, speed);
    });
}

async function runLoader() {
    if (loaderArt) await typeAscii(loaderArt, ASCII_ART, 0.8);

    let pct = 0;
    const step = () => new Promise(res => {
        const idx = Math.floor((pct / 100) * BOOT_MESSAGES.length);
        if (loaderLabel) loaderLabel.textContent = BOOT_MESSAGES[Math.min(idx, BOOT_MESSAGES.length - 1)];

        const target = pct + Math.floor(Math.random() * 15 + 5);
        const cap    = Math.min(target, 100);
        const iv = setInterval(() => {
            pct = Math.min(pct + 1, cap);
            if (loaderBar)  loaderBar.style.width = pct + '%';
            if (loaderPct)  loaderPct.textContent = pct + '%';
            if (pct >= cap) { clearInterval(iv); res(); }
        }, 18);
    });

    for (let i = 0; i < 6; i++) await step();

    // Final push
    await new Promise(res => {
        const iv = setInterval(() => {
            pct = Math.min(pct + 2, 100);
            if (loaderBar)  loaderBar.style.width = '100%';
            if (loaderPct)  loaderPct.textContent = '100%';
            if (loaderLabel) loaderLabel.textContent = 'SYSTEM READY';
            if (pct >= 100) { clearInterval(iv); res(); }
        }, 12);
    });

    await new Promise(res => setTimeout(res, 500));
    loaderEl?.classList.add('hidden');
    document.body.classList.add('loaded');
    triggerHeroReveals();
}

runLoader();

/* ══════════════════════════════════════════════════════════════
   02. CUSTOM CURSOR
══════════════════════════════════════════════════════════════ */
const cursorOuter = document.getElementById('cursor-outer');
const cursorInner = document.getElementById('cursor-inner');

let mouseX = window.innerWidth / 2;
let mouseY = window.innerHeight / 2;
let outerX = mouseX;
let outerY = mouseY;
let cursorVisible = false;

const isTouchDevice = window.matchMedia('(hover: none)').matches;

if (!isTouchDevice && cursorOuter && cursorInner) {
    document.addEventListener('mousemove', e => {
        mouseX = e.clientX;
        mouseY = e.clientY;

        if (!cursorVisible) {
            cursorOuter.style.opacity = '1';
            cursorInner.style.opacity = '1';
            cursorVisible = true;
        }

        cursorInner.style.left = mouseX + 'px';
        cursorInner.style.top  = mouseY + 'px';

        // Drive mouse-light and card hover effects
        document.documentElement.style.setProperty('--mx', mouseX + 'px');
        document.documentElement.style.setProperty('--my', mouseY + 'px');
    });

    document.addEventListener('mouseleave', () => {
        cursorOuter.style.opacity = '0';
        cursorInner.style.opacity = '0';
        cursorVisible = false;
    });

    // Smooth outer ring
    let rafId;
    const LERP = 0.1;
    function animateOuter() {
        outerX += (mouseX - outerX) * LERP;
        outerY += (mouseY - outerY) * LERP;
        cursorOuter.style.left = outerX + 'px';
        cursorOuter.style.top  = outerY + 'px';
        rafId = requestAnimationFrame(animateOuter);
    }
    animateOuter();

    // Hover state on interactive elements
    const HOVER_TARGETS = 'a, button, input, label, [role="button"], .filter-chip, .tool-pill, .nav-link, .pcard-link';
    document.addEventListener('mouseover', e => {
        if (e.target.closest(HOVER_TARGETS)) {
            document.body.classList.add('cursor-hover');
        }
    });
    document.addEventListener('mouseout', e => {
        if (e.target.closest(HOVER_TARGETS)) {
            document.body.classList.remove('cursor-hover');
        }
    });

    document.addEventListener('mousedown', () => document.body.classList.add('cursor-click'));
    document.addEventListener('mouseup',   () => document.body.classList.remove('cursor-click'));
}

/* ══════════════════════════════════════════════════════════════
   03. CANVAS PARTICLE NETWORK
══════════════════════════════════════════════════════════════ */
const bgCanvas = document.getElementById('bg-canvas');
const bgCtx    = bgCanvas ? bgCanvas.getContext('2d') : null;

let cW, cH;
let pts = [];
const PT_COUNT = 70;
const LINK_DIST = 130;

function resizeBg() {
    if (!bgCanvas) return;
    cW = bgCanvas.width  = window.innerWidth;
    cH = bgCanvas.height = window.innerHeight;
}

function spawnPoints() {
    pts = [];
    for (let i = 0; i < PT_COUNT; i++) {
        pts.push({
            x:  Math.random() * cW,
            y:  Math.random() * cH,
            vx: (Math.random() - 0.5) * 0.22,
            vy: (Math.random() - 0.5) * 0.22,
            r:  Math.random() * 1.5 + 0.5,
        });
    }
}

const isDark = () => document.documentElement.getAttribute('data-theme') !== 'light';

function drawBg() {
    if (!bgCtx) return;
    bgCtx.clearRect(0, 0, cW, cH);

    const dotAlpha  = isDark() ? 0.22 : 0.12;
    const linkAlpha = isDark() ? 0.12 : 0.07;
    const baseColor = isDark() ? '255, 185, 60' : '150, 90, 0';

    // Links
    for (let i = 0; i < pts.length; i++) {
        for (let j = i + 1; j < pts.length; j++) {
            const dx   = pts[i].x - pts[j].x;
            const dy   = pts[i].y - pts[j].y;
            const dist = Math.sqrt(dx * dx + dy * dy);
            if (dist < LINK_DIST) {
                const a = (1 - dist / LINK_DIST) * linkAlpha;
                bgCtx.beginPath();
                bgCtx.moveTo(pts[i].x, pts[i].y);
                bgCtx.lineTo(pts[j].x, pts[j].y);
                bgCtx.strokeStyle = `rgba(${baseColor}, ${a})`;
                bgCtx.lineWidth = 0.6;
                bgCtx.stroke();
            }
        }
    }

    // Dots
    pts.forEach(p => {
        bgCtx.beginPath();
        bgCtx.arc(p.x, p.y, p.r, 0, Math.PI * 2);
        bgCtx.fillStyle = `rgba(${baseColor}, ${dotAlpha})`;
        bgCtx.fill();

        p.x += p.vx; p.y += p.vy;
        if (p.x < 0 || p.x > cW) p.vx *= -1;
        if (p.y < 0 || p.y > cH) p.vy *= -1;
    });

    requestAnimationFrame(drawBg);
}

resizeBg(); spawnPoints(); drawBg();

let rTimer;
window.addEventListener('resize', () => {
    clearTimeout(rTimer);
    rTimer = setTimeout(() => { resizeBg(); spawnPoints(); }, 250);
});

/* ══════════════════════════════════════════════════════════════
   04. NAVIGATION
══════════════════════════════════════════════════════════════ */
const mainNav   = document.getElementById('main-nav');
const scrollBar = document.getElementById('nav-scroll-bar');

// Scroll progress bar
window.addEventListener('scroll', () => {
    const total  = document.documentElement.scrollHeight - window.innerHeight;
    const pct    = total > 0 ? (window.scrollY / total) * 100 : 0;
    if (scrollBar) scrollBar.style.width = pct + '%';
}, { passive: true });

// Active nav link on scroll
const sections = document.querySelectorAll('section[id]');
const navLinks  = document.querySelectorAll('.nav-link');

const sectionObs = new IntersectionObserver(entries => {
    entries.forEach(entry => {
        if (entry.isIntersecting) {
            navLinks.forEach(link => {
                link.classList.toggle('active', link.getAttribute('href') === '#' + entry.target.id);
            });
        }
    });
}, { threshold: 0.35, rootMargin: `-${getComputedStyle(document.documentElement).getPropertyValue('--nav-h')} 0px 0px 0px` });

sections.forEach(s => sectionObs.observe(s));

// Mobile menu
const menuBtn       = document.getElementById('mobile-menu-btn');
const mobileOverlay = document.getElementById('mobile-overlay');
let menuOpen = false;

function toggleMenu() {
    menuOpen = !menuOpen;
    mobileOverlay?.classList.toggle('open', menuOpen);
    document.body.style.overflow = menuOpen ? 'hidden' : '';
}

menuBtn?.addEventListener('click', toggleMenu);
mobileOverlay?.querySelectorAll('.mob-link').forEach(link => {
    link.addEventListener('click', () => { if (menuOpen) toggleMenu(); });
});

/* ══════════════════════════════════════════════════════════════
   05. THEME ENGINE
══════════════════════════════════════════════════════════════ */
const html = document.documentElement;
const themeBtn = document.getElementById('theme-toggle');

// Restore from localStorage
const savedTheme = localStorage.getItem('theme') || 'dark';
html.setAttribute('data-theme', savedTheme);

themeBtn?.addEventListener('click', () => {
    const current = html.getAttribute('data-theme');
    const next    = current === 'dark' ? 'light' : 'dark';
    html.setAttribute('data-theme', next);
    localStorage.setItem('theme', next);
});

/* ══════════════════════════════════════════════════════════════
   06. HERO REVEAL ANIMATIONS
══════════════════════════════════════════════════════════════ */
function triggerHeroReveals() {
    const elements = document.querySelectorAll('[data-reveal]');
    elements.forEach(el => {
        const delay = el.style.getPropertyValue('--delay') || '0s';
        setTimeout(() => {
            el.classList.add('revealed');
        }, parseFloat(delay) * 1000);
    });
}

/* ══════════════════════════════════════════════════════════════
   07. SCROLL REVEAL OBSERVER
══════════════════════════════════════════════════════════════ */
const srObs = new IntersectionObserver(entries => {
    entries.forEach((entry, i) => {
        if (entry.isIntersecting) {
            const el = entry.target;
            // Stagger siblings in a grid
            const siblings = Array.from(el.parentElement?.querySelectorAll('[data-sr]') || []);
            const idx = siblings.indexOf(el);
            setTimeout(() => el.classList.add('visible'), idx * 60);
            srObs.unobserve(el);
        }
    });
}, { threshold: 0.1, rootMargin: '0px 0px -48px 0px' });

document.querySelectorAll('[data-sr]').forEach(el => srObs.observe(el));

/* ══════════════════════════════════════════════════════════════
   08. CLOCK & UPTIME
══════════════════════════════════════════════════════════════ */
const LAUNCH_TIME = Date.now();

const clockEls = [
    document.getElementById('nav-clock'),
];

const uptimeEls = [
    document.getElementById('footer-uptime'),
];

function padZ(n) { return String(n).padStart(2, '0'); }

function tickClock() {
    const now  = new Date();
    const time = `${padZ(now.getHours())}:${padZ(now.getMinutes())}:${padZ(now.getSeconds())}`;
    clockEls.forEach(el => { if (el) el.textContent = time; });

    const diff = Math.floor((Date.now() - LAUNCH_TIME) / 1000);
    const h = Math.floor(diff / 3600);
    const m = Math.floor((diff % 3600) / 60);
    const s = diff % 60;
    const upStr = h > 0 ? `${h}h ${m}m ${s}s` : m > 0 ? `${m}m ${s}s` : `${s}s`;
    uptimeEls.forEach(el => { if (el) el.textContent = upStr; });

    // Availability widget time
    const availTime = document.getElementById('avail-time');
    if (availTime) availTime.textContent = time;
}

setInterval(tickClock, 1000);
tickClock();

/* ══════════════════════════════════════════════════════════════
   09. STAT COUNTER
══════════════════════════════════════════════════════════════ */
const STAT_TARGETS = {
    'st-projects': { val: 24,   suffix: '',  duration: 2000 },
    'st-hours':    { val: 1250, suffix: '+', duration: 2400 },
    'st-coffee':   { val: 680,  suffix: '',  duration: 2200 },
};

function easeOutExpo(t) {
    return t === 1 ? 1 : 1 - Math.pow(2, -10 * t);
}

function animateCount(id, target, suffix, duration) {
    const el = document.getElementById(id);
    if (!el) return;
    const start = performance.now();
    function frame(now) {
        const t   = Math.min((now - start) / duration, 1);
        const val = Math.floor(easeOutExpo(t) * target);
        el.textContent = val.toLocaleString() + (t >= 1 ? suffix : '');
        if (t < 1) requestAnimationFrame(frame);
    }
    requestAnimationFrame(frame);
}

// Trigger when hero is visible
const heroEl = document.querySelector('.hero');
let statsTriggered = false;
const heroObs = new IntersectionObserver(entries => {
    if (entries[0].isIntersecting && !statsTriggered) {
        statsTriggered = true;
        Object.entries(STAT_TARGETS).forEach(([id, { val, suffix, duration }]) => {
            setTimeout(() => animateCount(id, val, suffix, duration), 200);
        });
    }
}, { threshold: 0.2 });
if (heroEl) heroObs.observe(heroEl);

/* ══════════════════════════════════════════════════════════════
   10. SKILL BAR ANIMATOR
══════════════════════════════════════════════════════════════ */
const skillObs = new IntersectionObserver(entries => {
    entries.forEach(entry => {
        if (entry.isIntersecting) {
            entry.target.querySelectorAll('.sk-bar[data-w]').forEach((bar, i) => {
                setTimeout(() => {
                    bar.style.width = bar.dataset.w + '%';
                }, i * 80);
            });
            skillObs.unobserve(entry.target);
        }
    });
}, { threshold: 0.2 });

document.querySelectorAll('.skills-panel').forEach(p => skillObs.observe(p));

/* ══════════════════════════════════════════════════════════════
   11. TERMINAL ENGINE
══════════════════════════════════════════════════════════════ */
const termScroll = document.getElementById('term-scroll');
const termOutput = document.getElementById('term-output');
const termInput  = document.getElementById('term-input');
const termBoot   = document.getElementById('term-boot');

// Boot sequence
const BOOT_LINES = [
    { text: 'FahadOS v3.1 — kernel started', delay: 0 },
    { text: 'Mounting /home/fahad …', delay: 120 },
    { text: 'Loading .zshrc …', delay: 220 },
    { text: 'All systems operational.', delay: 340, class: 'term-ok' },
    { text: "Type 'help' for commands.", delay: 460, class: 'term-dim' },
];

function bootTerminal() {
    if (!termBoot) return;
    BOOT_LINES.forEach(({ text, delay, class: cls }) => {
        setTimeout(() => {
            const p = document.createElement('p');
            p.textContent = text;
            if (cls) p.className = cls;
            termBoot.appendChild(p);
            scrollTerm();
        }, delay);
    });
}

setTimeout(bootTerminal, 1400);

function scrollTerm() {
    if (termScroll) termScroll.scrollTop = termScroll.scrollHeight;
}

function printTerm(html, cls = '') {
    if (!termOutput) return;
    const div = document.createElement('div');
    div.className = cls;
    div.innerHTML = html;
    termOutput.appendChild(div);
    scrollTerm();
}

// Command history
let cmdHist = [];
let histIdx = -1;

// Command definitions
const CMDS = {

    help() {
        return `<span class="term-hi">Available commands</span>
<div class="term-dim" style="margin-top:6px;line-height:2">
  <span class="term-hi">about</span>       — About Fahdiii
  <span class="term-hi">stack</span>       — Tech stack overview
  <span class="term-hi">projects</span>    — List projects
  <span class="term-hi">contact</span>     — Contact info
  <span class="term-hi">github</span>      — Open GitHub profile
  <span class="term-hi">discord</span>     — Open Discord profile
  <span class="term-hi">ping</span>        — Network latency test
  <span class="term-hi">uptime</span>      — Session uptime
  <span class="term-hi">whoami</span>      — Current user context
  <span class="term-hi">date</span>        — System date and time
  <span class="term-hi">ls</span>          — List portfolio sections
  <span class="term-hi">cat [file]</span>  — Read a file
  <span class="term-hi">neofetch</span>    — System info + ASCII art
  <span class="term-hi">sudo</span>        — Try your luck
  <span class="term-hi">matrix</span>      — Easter egg
  <span class="term-hi">clear</span>       — Clear terminal
</div>`;
    },

    about() {
        return `<span class="term-hi">// Fahdiii — Software Engineer</span>
<span class="term-dim" style="margin-top:4px;display:block">
Specializing in Python automation, web interfaces,
and developer tooling. Based somewhere with good Wi-Fi.
Always building. Always shipping.
</span>`;
    },

    stack() {
        return `<span class="term-hi">// Tech Stack</span>
<span class="term-dim">
Languages:   Python · JavaScript · HTML/CSS · Bash
Frameworks:  FastAPI · Discord.py · Selenium
Tools:       Git · Docker · Linux · VS Code · Nginx
Databases:   SQLite · PostgreSQL · Redis
APIs:        Discord · GitHub · Lanyard · REST
</span>`;
    },

    projects() {
        return `<span class="term-hi">// Projects</span>
<span class="term-dim">
  [01] Data Pipeline Toolkit  — Python ETL + automation
  [02] This Portfolio         — Vanilla JS, Canvas, Lanyard
  [03] Discord Bot Platform   — discord.py + Lanyard sync
  [04] REST API Service       — FastAPI + JWT + Docker
  [05] Dev Productivity CLI   — Click + Rich terminal output
  [06] Component Design Sys   — CSS custom properties
</span>
→ <span class="term-hi">github.com/co3er</span>`;
    },

    contact() {
        return `<span class="term-hi">// Contact</span>
<span class="term-dim">
  GitHub:   github.com/co3er
  Discord:  fahdiii
  Email:    your-email@example.com
  Response: &lt; 24 hours
</span>`;
    },

    github() {
        setTimeout(() => window.open('https://github.com/co3er', '_blank'), 400);
        return `<span class="term-ok">Opening github.com/co3er…</span>`;
    },

    discord() {
        setTimeout(() => window.open('https://discord.com/users/1097187597048086548', '_blank'), 400);
        return `<span class="term-ok">Opening Discord profile…</span>`;
    },

    ping() {
        const ms = Math.floor(Math.random() * 18 + 6);
        return `PING fahados.core (127.0.0.1)
<span class="term-ok">Reply: time=${ms}ms TTL=64</span>
<span class="term-ok">Reply: time=${ms - 1}ms TTL=64</span>
<span class="term-dim">--- 2 packets transmitted, 2 received, 0% loss ---</span>`;
    },

    uptime() {
        const diff = Math.floor((Date.now() - LAUNCH_TIME) / 1000);
        const h = Math.floor(diff / 3600);
        const m = Math.floor((diff % 3600) / 60);
        const s = diff % 60;
        return `Session uptime: <span class="term-ok">${h}h ${m}m ${s}s</span>`;
    },

    whoami() {
        return `<span class="term-hi">fahad</span> <span class="term-dim">— uid=1000(fahad) groups=1000(fahad),27(sudo),1002(dev)</span>`;
    },

    date() {
        return `<span class="term-hi">${new Date().toString()}</span>`;
    },

    ls() {
        return `<span class="term-dim">total 6
drwxr-xr-x  hero/
drwxr-xr-x  about/
drwxr-xr-x  work/
drwxr-xr-x  stack/
drwxr-xr-x  contact/
-rw-r--r--  README.md</span>`;
    },

    cat(arg) {
        const files = {
            'readme.md': `<span class="term-hi"># Fahdiii — Portfolio README</span>
<span class="term-dim">
Software Engineer specializing in Python & Web.
Stack: Python · JS · HTML/CSS · FastAPI · Docker
GitHub: github.com/co3er
Status: Available for freelance work
</span>`,
            'readme': `<span class="term-hi"># Fahdiii — Portfolio README</span>`,
        };
        const key = (arg || '').toLowerCase();
        return files[key] || `<span class="term-err">cat: ${arg || '?'}: No such file or directory</span>`;
    },

    pwd() { return `/home/fahad/portfolio`; },

    neofetch() {
        return `<div style="display:flex;gap:20px;align-items:flex-start;margin:4px 0">
<pre style="color:var(--a);font-size:8.5px;line-height:1.3">
███████╗
██╔════╝
█████╗  
██╔══╝  
██║     
╚═╝     
</pre>
<div class="term-dim" style="line-height:1.9">
<span class="term-hi">fahad</span>@<span class="term-hi">fahados</span>
─────────────────────────────
<span class="term-hi">OS:</span>      FahadOS v3.1
<span class="term-hi">Shell:</span>   fahd-sh (zsh-based)
<span class="term-hi">Theme:</span>   ${document.documentElement.getAttribute('data-theme')} [Bebas Neue]
<span class="term-hi">CPU:</span>     AMD Ryzen (Virtual)
<span class="term-hi">Memory:</span>  1024 LOC / 2048 LOC
<span class="term-hi">Stack:</span>   Python · JS · HTML/CSS
<span class="term-hi">Status:</span>  Available for freelance
</div>
</div>`;
    },

    sudo() {
        return `<span class="term-err">sudo: permission denied — nice try though.</span>`;
    },

    matrix() {
        return `<span class="term-ok" style="font-size:11px">
01001000 01100101 01101100 01101100 01101111
Wake up, Neo. The Matrix has you.
Follow the white rabbit. 🐇
01000110 01100001 01101000 01100001 01100100
</span>`;
    },

    clear: '__CLEAR__',
};

// Input handler
if (termInput) {
    termInput.addEventListener('keydown', e => {
        if (e.key === 'ArrowUp') {
            e.preventDefault();
            if (histIdx < cmdHist.length - 1) {
                histIdx++;
                termInput.value = cmdHist[cmdHist.length - 1 - histIdx];
            }
        }

        if (e.key === 'ArrowDown') {
            e.preventDefault();
            if (histIdx > 0) {
                histIdx--;
                termInput.value = cmdHist[cmdHist.length - 1 - histIdx];
            } else {
                histIdx = -1;
                termInput.value = '';
            }
        }

        if (e.key === 'Tab') {
            e.preventDefault();
            const val = termInput.value.trim().toLowerCase();
            const match = Object.keys(CMDS).find(c => c.startsWith(val) && c !== val);
            if (match) termInput.value = match;
        }

        if (e.key !== 'Enter') return;

        const raw    = termInput.value.trim();
        const parts  = raw.toLowerCase().split(/\s+/);
        const cmd    = parts[0];
        const args   = parts.slice(1).join(' ');
        const safe   = raw.replace(/</g, '&lt;').replace(/>/g, '&gt;');

        if (!raw) return;

        // Save history
        if (cmdHist[cmdHist.length - 1] !== raw) cmdHist.push(raw);
        if (cmdHist.length > 80) cmdHist.shift();
        histIdx = -1;

        // Echo command
        printTerm(`<span class="term-dim">❯</span> <span style="color:var(--t1)">${safe}</span>`);

        const handler = CMDS[cmd];

        if (cmd === 'clear') {
            if (termOutput) {
                termOutput.innerHTML = '<div class="term-boot-block" id="term-boot"></div>';
            }
            termInput.value = '';
            scrollTerm();
            return;
        }

        if (handler) {
            const result = typeof handler === 'function' ? handler(args) : handler;
            if (result && result !== '__CLEAR__') {
                printTerm(result, 'term-out');
            }
        } else if (raw !== '') {
            printTerm(`<span class="term-err">command not found: ${safe}</span><span class="term-dim"> (type 'help' for commands)</span>`, 'term-out');
        }

        termInput.value = '';
        scrollTerm();
    });

    // Click anywhere in terminal to focus input
    document.querySelector('.terminal')?.addEventListener('click', () => termInput.focus());
}

/* ══════════════════════════════════════════════════════════════
   12. LANYARD — DISCORD + SPOTIFY
══════════════════════════════════════════════════════════════ */
const DISCORD_UID = '1097187597048086548';
const CDN_BASE    = 'https://cdn.discordapp.com';

const STATUS_COLORS = {
    online:  '#4ade80',
    dnd:     '#f87171',
    idle:    '#fbbf24',
    offline: '#5f6368',
};

const STATUS_LABELS = {
    online:  '● Online',
    dnd:     '⊗ Do Not Disturb',
    idle:    '◐ Away',
    offline: '○ Offline',
};

async function fetchLanyard() {
    try {
        const res  = await fetch(`https://api.lanyard.rest/v1/users/${DISCORD_UID}`);
        if (!res.ok) throw new Error('Lanyard unreachable');
        const { data } = await res.json();
        if (!data) return;

        // Avatar
        const avatarEl = document.getElementById('pres-avatar');
        if (avatarEl && data.discord_user?.avatar) {
            avatarEl.src = `${CDN_BASE}/avatars/${DISCORD_UID}/${data.discord_user.avatar}.png?size=128`;
        }

        // Username
        const unEl = document.getElementById('pres-username');
        if (unEl && data.discord_user?.username) {
            unEl.textContent = data.discord_user.username;
        }

        // Status dot color
        const dotEl = document.getElementById('pres-dot');
        if (dotEl) {
            dotEl.style.background = STATUS_COLORS[data.discord_status] || STATUS_COLORS.offline;
        }

        // Status pip (hero card)
        const pipEl = document.getElementById('status-pip');
        if (pipEl) {
            pipEl.textContent = STATUS_LABELS[data.discord_status] || STATUS_LABELS.offline;
            pipEl.style.color = STATUS_COLORS[data.discord_status] || STATUS_COLORS.offline;
        }

        // Status label
        const stateEl = document.getElementById('pres-state');
        if (stateEl) {
            stateEl.textContent = (STATUS_LABELS[data.discord_status] || 'Offline').replace(/^[●⊗◐○]\s/, '');
        }

        // Activity
        const actEl  = document.getElementById('pres-activity-text');
        const eqEl   = document.getElementById('eq');
        const vinyl  = document.querySelector('.vinyl');

        if (data.listening_to_spotify && data.spotify) {
            const { song, artist, album_art_url } = data.spotify;

            if (actEl) actEl.textContent = `Listening to Spotify`;
            if (eqEl)  eqEl.classList.remove('paused');
            if (vinyl) vinyl.classList.remove('stopped');

            // Track info
            const trackEl  = document.getElementById('sp-track');
            const artistEl = document.getElementById('sp-artist');
            if (trackEl)  trackEl.textContent  = song;
            if (artistEl) artistEl.textContent = artist;

            // Album art
            if (album_art_url) {
                const artEl = document.getElementById('sp-art');
                if (artEl) {
                    artEl.innerHTML = `<img src="${album_art_url}" alt="Album art for ${song}">`;
                }
            }

            // Progress
            if (data.spotify.timestamps) {
                const { start, end } = data.spotify.timestamps;
                const total   = end - start;
                const elapsed = Date.now() - start;
                const pct     = Math.min((elapsed / total) * 100, 100);
                const fillEl  = document.getElementById('sp-fill');
                if (fillEl) {
                    fillEl.style.animation = 'none';
                    fillEl.style.width     = pct + '%';
                    // Continue progress
                    const remaining = total - elapsed;
                    if (remaining > 0) {
                        fillEl.style.transition = `width ${remaining}ms linear`;
                        requestAnimationFrame(() => {
                            fillEl.style.width = '100%';
                        });
                    }
                }
            }

        } else {
            // Not listening
            if (eqEl)  eqEl.classList.add('paused');
            if (vinyl) vinyl.classList.add('stopped');

            if (data.activities?.length > 0) {
                const act = data.activities.find(a => a.type !== 4) || data.activities[0];
                if (actEl) {
                    actEl.textContent = act.details
                        ? `${act.name}: ${act.details}`
                        : act.name;
                }
            } else {
                if (actEl) actEl.textContent = data.discord_status === 'offline' ? 'System offline' : 'Idle — no active activity';
            }
        }

    } catch (err) {
        console.warn('[Lanyard]', err.message);
        const actEl = document.getElementById('pres-activity-text');
        if (actEl) actEl.textContent = 'Presence unavailable';
    }
}

fetchLanyard();
setInterval(fetchLanyard, 15000);

/* ══════════════════════════════════════════════════════════════
   13. GITHUB API
══════════════════════════════════════════════════════════════ */
async function fetchGitHub() {
    try {
        const res  = await fetch('https://api.github.com/repos/co3er/co3er');
        if (!res.ok) throw new Error('GitHub API error: ' + res.status);
        const data = await res.json();

        const nameEl  = document.getElementById('gh-rname');
        const descEl  = document.getElementById('gh-rdesc');
        const starsEl = document.getElementById('gh-stars');
        const forksEl = document.getElementById('gh-forks');
        const langEl  = document.getElementById('gh-lang');

        if (nameEl && data.name)        nameEl.textContent  = data.name;
        if (descEl && data.description) descEl.textContent  = data.description;
        if (starsEl)                    starsEl.textContent = (data.stargazers_count ?? 0).toLocaleString();
        if (forksEl)                    forksEl.textContent = (data.forks_count ?? 0).toLocaleString();
        if (langEl && data.language)    langEl.textContent  = data.language;

    } catch (err) {
        console.warn('[GitHub]', err.message);
    }
}

fetchGitHub();

/* ══════════════════════════════════════════════════════════════
   14. PROJECT FILTER
══════════════════════════════════════════════════════════════ */
const filterRow = document.getElementById('filter-row');
const projGrid  = document.getElementById('projects-grid');

filterRow?.querySelectorAll('.filter-chip').forEach(chip => {
    chip.addEventListener('click', () => {
        const f = chip.dataset.f;

        filterRow.querySelectorAll('.filter-chip').forEach(c => c.classList.remove('active'));
        chip.classList.add('active');

        projGrid?.querySelectorAll('.proj-card').forEach(card => {
            const tags = (card.dataset.tags || '').split(' ');
            if (f === 'all' || tags.includes(f)) {
                card.classList.remove('hidden');
                card.style.animation = 'cardFadeIn 0.3s var(--ease-out) both';
            } else {
                card.classList.add('hidden');
            }
        });
    });
});

// Inject filter animation
const filterStyle = document.createElement('style');
filterStyle.textContent = `
@keyframes cardFadeIn {
    from { opacity: 0; transform: translateY(16px); }
    to   { opacity: 1; transform: translateY(0); }
}
`;
document.head.appendChild(filterStyle);

/* ══════════════════════════════════════════════════════════════
   15. AVAILABILITY TIME WIDGET
══════════════════════════════════════════════════════════════ */
function updateAvailability() {
    const tzEl = document.getElementById('avail-tz');
    try {
        const tz = Intl.DateTimeFormat().resolvedOptions().timeZone;
        if (tzEl) tzEl.textContent = tz;
    } catch (e) {
        if (tzEl) tzEl.textContent = 'AST / UTC+3';
    }
}
updateAvailability();

/* ══════════════════════════════════════════════════════════════
   16. KEYBOARD SHORTCUTS
══════════════════════════════════════════════════════════════ */
document.addEventListener('keydown', e => {
    // Don't intercept if in an input
    const active = document.activeElement;
    const isInput = active.tagName === 'INPUT' || active.tagName === 'TEXTAREA';

    // Press "/" to focus terminal
    if (e.key === '/' && !isInput) {
        e.preventDefault();
        termInput?.focus();
        document.querySelector('#about')?.scrollIntoView({ behavior: 'smooth' });
    }

    // Escape: close mobile menu or blur terminal
    if (e.key === 'Escape') {
        if (menuOpen) toggleMenu();
        if (active === termInput) termInput.blur();
    }

    // T: toggle theme
    if (e.key === 't' && !isInput && !e.metaKey && !e.ctrlKey) {
        themeBtn?.click();
    }

    // Number shortcuts: 1-4 jump to sections
    const sectionMap = { '1': '#about', '2': '#work', '3': '#stack', '4': '#contact' };
    if (!isInput && sectionMap[e.key]) {
        document.querySelector(sectionMap[e.key])?.scrollIntoView({ behavior: 'smooth' });
    }
});

/* ══════════════════════════════════════════════════════════════
   17. MAGNETIC BUTTONS
══════════════════════════════════════════════════════════════ */
if (!isTouchDevice) {
    document.querySelectorAll('.btn-fill, .btn-outline').forEach(btn => {
        btn.addEventListener('mousemove', e => {
            const rect = btn.getBoundingClientRect();
            const cx   = rect.left + rect.width  / 2;
            const cy   = rect.top  + rect.height / 2;
            const dx   = (e.clientX - cx) * 0.28;
            const dy   = (e.clientY - cy) * 0.28;
            btn.style.transform = `translate(${dx}px, ${dy}px) translateY(-2px)`;
        });
        btn.addEventListener('mouseleave', () => {
            btn.style.transform = '';
        });
    });
}

/* ══════════════════════════════════════════════════════════════
   18. CONSOLE BRANDING
══════════════════════════════════════════════════════════════ */
console.clear();
console.log(
    '%c FahadOS v3.1 ',
    'background:#ffb93c;color:#07080a;font-family:monospace;font-size:14px;font-weight:bold;padding:6px 12px;border-radius:4px'
);
console.log(
    '%c Software Engineer · Python · Web · Tooling\n%c github.com/co3er · Press "/" to focus terminal · Press "t" to toggle theme ',
    'color:#ffb93c;font-family:monospace;font-size:11px',
    'color:#5f6368;font-family:monospace;font-size:10px'
);
