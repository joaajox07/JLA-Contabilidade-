// JLA Serviços — design estilo CUBEevo
// Fluxo do formulário: valida -> POST /api/contatos (salva no SQLite)
// -> confirmação -> WhatsApp opcional. Número vem de GET /api/config.
// Gráfico: regra de cor pedida pelo João — valor baixo = vermelho,
// valor alto = azul vivo (claro no meio, escuro no topo).

const $ = (id) => document.getElementById(id);
$('year').textContent = new Date().getFullYear();

// ---------- Menu mobile ----------
const menuToggle = $('menuToggle');
const navMenu = $('navMenu');
menuToggle.addEventListener('click', () => {
  const open = navMenu.classList.toggle('active');
  menuToggle.setAttribute('aria-expanded', String(open));
  menuToggle.setAttribute('aria-label', open ? 'Fechar menu' : 'Abrir menu');
});
navMenu.querySelectorAll('a').forEach((link) => link.addEventListener('click', () => {
  navMenu.classList.remove('active');
  menuToggle.setAttribute('aria-expanded', 'false');
}));

// ---------- Reveal ao rolar ----------
const revealObserver = new IntersectionObserver((entries) => {
  entries.forEach((e) => { if (e.isIntersecting) { e.target.classList.add('visible'); revealObserver.unobserve(e.target); } });
}, { threshold: 0.15 });
document.querySelectorAll('.reveal').forEach((el) => revealObserver.observe(el));

// ---------- Contadores animados ----------
function animateCounter(el) {
  const target = Number(el.dataset.target);
  const start = performance.now();
  const duration = 1400;
  function tick(now) {
    const p = Math.min((now - start) / duration, 1);
    el.textContent = Math.round(target * (1 - Math.pow(1 - p, 3))).toLocaleString('pt-BR');
    if (p < 1) requestAnimationFrame(tick);
  }
  requestAnimationFrame(tick);
}
const counterObserver = new IntersectionObserver((entries) => {
  entries.forEach((e) => { if (e.isIntersecting) { animateCounter(e.target); counterObserver.unobserve(e.target); } });
}, { threshold: 0.5 });
document.querySelectorAll('.counter').forEach((el) => counterObserver.observe(el));

// ---------- Máscara de telefone ----------
const phoneInput = $('phone');
phoneInput.addEventListener('input', () => {
  const digits = phoneInput.value.replace(/\D/g, '').slice(0, 11);
  if (digits.length <= 2) phoneInput.value = digits;
  else if (digits.length <= 6) phoneInput.value = `(${digits.slice(0, 2)}) ${digits.slice(2)}`;
  else if (digits.length <= 10) phoneInput.value = `(${digits.slice(0, 2)}) ${digits.slice(2, 6)}-${digits.slice(6)}`;
  else phoneInput.value = `(${digits.slice(0, 2)}) ${digits.slice(2, 7)}-${digits.slice(7)}`;
});

// ---------- Serviços vindos da API ----------
const FALLBACK_SERVICES = [
  { slug: 'contabilidade', name: 'Contabilidade' },
  { slug: 'abertura-de-empresas', name: 'Abertura de empresas' },
  { slug: 'gestao-fiscal', name: 'Gestão fiscal e tributária' },
  { slug: 'departamento-pessoal', name: 'Departamento pessoal' },
  { slug: 'regularizacao', name: 'Regularização empresarial' },
  { slug: 'consultoria', name: 'Consultoria empresarial' },
  { slug: 'outro', name: 'Outro assunto' },
];
async function loadServices() {
  const select = $('service');
  try {
    const res = await fetch('/api/servicos');
    if (!res.ok) throw new Error('API indisponível');
    const { services } = await res.json();
    select.innerHTML = '<option value="">Selecione um serviço</option>'
      + services.map((s) => `<option value="${s.slug}">${s.name}</option>`).join('');
  } catch {
    select.innerHTML = '<option value="">Selecione um serviço</option>'
      + FALLBACK_SERVICES.map((s) => `<option value="${s.slug}">${s.name}</option>`).join('');
  }
}

// ---------- WhatsApp + leads ao vivo ----------
let whatsappNumber = null;
async function loadConfig() {
  try {
    const res = await fetch('/api/config');
    if (!res.ok) return;
    ({ whatsappNumber } = await res.json());
    const floatBtn = $('whatsappFloat');
    if (whatsappNumber) {
      floatBtn.href = `https://wa.me/${whatsappNumber}?text=${encodeURIComponent('Olá! Gostaria de atendimento da JLA Serviços.')}`;
      floatBtn.hidden = false;
    }
  } catch { /* sem WhatsApp: o formulário continua salvando o lead */ }
}
async function loadLiveStats() {
  try {
    const res = await fetch('/api/stats');
    if (!res.ok) return;
    const { total } = await res.json();
    $('liveLeads').textContent = total;
    $('miniLeads').textContent = total;
  } catch { /* contadores estáticos continuam valendo */ }
}
function buildWhatsappUrl({ name, phone, serviceName, message }) {
  const text = `Olá! Gostaria de atendimento da JLA Serviços.\n\nNome: ${name}\nTelefone: ${phone}\nServiço: ${serviceName}\n\nMensagem: ${message || '-'}`;
  return `https://wa.me/${whatsappNumber}?text=${encodeURIComponent(text)}`;
}

// ---------- Gráfico animado (Chart.js) ----------
// Valores de EXEMPLO para mostrar o visual. Troque pelo seu relatório real.
const SAMPLE_PERFORMANCE = [
  { label: 'Contabilidade', value: 72400 },
  { label: 'Consultoria Tributária', value: 58200 },
  { label: 'BPO Financeiro', value: 34500 },
  { label: 'Folha de Pagamento', value: 18900 },
  { label: 'Auditoria', value: 9200 },
  { label: 'Abertura de Empresa', value: 4100 },
];
// Regra de cor: < R$ 20 mil = vermelho (baixo); R$ 20-50 mil = azul claro;
// >= R$ 50 mil = azul escuro (alto desempenho).
function colorFor(value) {
  if (value < 20000) return '#e5484d';
  if (value < 50000) return '#65adf3';
  return '#142a45';
}
let chartStarted = false;
function initChart() {
  if (chartStarted || typeof Chart === 'undefined') return;
  chartStarted = true;
  const ctx = $('serviceChart');
  if (!ctx) return;
  new Chart(ctx, {
    type: 'bar',
    data: {
      labels: SAMPLE_PERFORMANCE.map((d) => d.label),
      datasets: [{
        data: SAMPLE_PERFORMANCE.map((d) => d.value),
        backgroundColor: SAMPLE_PERFORMANCE.map((d) => colorFor(d.value)),
        borderRadius: 6, barThickness: 22,
      }],
    },
    options: {
      indexAxis: 'y', responsive: true, maintainAspectRatio: false,
      animation: { duration: 1200, easing: 'easeOutQuart' },
      plugins: {
        legend: { display: false },
        tooltip: { callbacks: { label: (c) => ` R$ ${c.parsed.x.toLocaleString('pt-BR')}` } },
      },
      scales: {
        x: { ticks: { callback: (v) => `R$ ${(v / 1000).toLocaleString('pt-BR')}k` }, grid: { color: '#eef2f7' } },
        y: { grid: { display: false }, ticks: { font: { weight: '700' } } },
      },
    },
  });
}
const chartObserver = new IntersectionObserver((entries) => {
  entries.forEach((e) => { if (e.isIntersecting) { initChart(); chartObserver.disconnect(); } });
}, { threshold: 0.3 });
const chartCard = document.querySelector('.chart-card');
if (chartCard) chartObserver.observe(chartCard);
// Se o Chart.js não carregar (sem internet), tenta de novo ao rolar.
window.addEventListener('load', () => setTimeout(initChart, 800));

// ---------- Depoimentos automáticos ----------
const testimonials = [...document.querySelectorAll('.testimonial')];
const dots = [...document.querySelectorAll('.dot-btn')];
let currentTestimonial = 0;
let testimonialTimer = null;
function showTestimonial(i) {
  currentTestimonial = i;
  testimonials.forEach((t, idx) => t.classList.toggle('active', idx === i));
  dots.forEach((d, idx) => d.classList.toggle('active', idx === i));
}
function startTestimonials() {
  testimonialTimer = setInterval(() => showTestimonial((currentTestimonial + 1) % testimonials.length), 5000);
}
if (testimonials.length) {
  dots.forEach((d) => d.addEventListener('click', () => { clearInterval(testimonialTimer); showTestimonial(Number(d.dataset.i)); startTestimonials(); }));
  startTestimonials();
}

// ---------- Formulário ----------
const form = $('contactForm');
const statusBox = $('formStatus');
const submitBtn = $('submitBtn');
function setError(field, message) {
  $(`${field}Error`).textContent = message || '';
  const input = $(field === 'consent' ? 'consentLgpd' : field);
  if (input) input.setAttribute('aria-invalid', message ? 'true' : 'false');
}
function validate() {
  const name = $('name').value.trim();
  const email = $('email').value.trim();
  const phoneDigits = phoneInput.value.replace(/\D/g, '');
  const service = $('service').value;
  const consent = $('consentLgpd').checked;
  let ok = true;
  setError('name', name.length < 2 ? 'Informe seu nome.' : ''); if (name.length < 2) ok = false;
  setError('email', /^[^\s@]+@[^\s@]+\.[^\s@]{2,}$/.test(email) ? '' : 'Informe um e-mail válido.'); if (!/^[^\s@]+@[^\s@]+\.[^\s@]{2,}$/.test(email)) ok = false;
  setError('phone', /^\d{10,11}$/.test(phoneDigits) ? '' : 'Informe um telefone válido com DDD.'); if (!/^\d{10,11}$/.test(phoneDigits)) ok = false;
  setError('service', service ? '' : 'Selecione um serviço.'); if (!service) ok = false;
  setError('consent', consent ? '' : 'É necessário autorizar o contato (LGPD).'); if (!consent) ok = false;
  return ok;
}
form.addEventListener('submit', async (event) => {
  event.preventDefault();
  statusBox.textContent = ''; statusBox.className = 'form-status';
  if (!validate()) return;
  const payload = {
    name: $('name').value.trim(), email: $('email').value.trim(), phone: phoneInput.value,
    service: $('service').value, message: $('message').value.trim(), consentLgpd: $('consentLgpd').checked,
  };
  const serviceName = $('service').selectedOptions[0]?.textContent ?? payload.service;
  submitBtn.disabled = true; submitBtn.textContent = 'Enviando…';
  try {
    const res = await fetch('/api/contatos', { method: 'POST', headers: { 'Content-Type': 'application/json' }, body: JSON.stringify(payload) });
    const data = await res.json().catch(() => ({}));
    if (!res.ok) {
      if (data.errors) Object.entries(data.errors).forEach(([field, msg]) => setError(field, msg));
      throw new Error(data.error || 'Não foi possível enviar. Tente novamente.');
    }
    statusBox.textContent = `Recebemos sua solicitação, ${payload.name.split(' ')[0]}! Protocolo #${data.contact.id}. Em breve retornaremos.`;
    statusBox.classList.add('success');
    form.reset();
    loadLiveStats();
    if (whatsappNumber) {
      const goWhatsapp = window.confirm('Solicitação salva! Deseja também enviá-la agora pelo WhatsApp?');
      if (goWhatsapp) {
        window.open(buildWhatsappUrl({ ...payload, serviceName }), '_blank');
        await fetch(`/api/contatos/${data.contact.id}/whatsapp-sent`, { method: 'POST' }).catch(() => {});
      }
    }
  } catch (err) {
    statusBox.textContent = err.message; statusBox.classList.add('error');
  } finally {
    submitBtn.disabled = false; submitBtn.textContent = 'Enviar solicitação →';
  }
});

loadServices();
loadConfig();
loadLiveStats();
