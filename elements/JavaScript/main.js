/* =========================
   CATÁLOGO
========================= */
const produtos = [
  { id: 1, nome: 'Espresso',    tipo: 'CAFÉ',            preco: 9.00,  imagem: './imgs/espresso.jpg',    descricao: 'Curto, intenso e aromático. O clássico que nunca falha.', destaque: 'Clássico' },
  { id: 2, nome: 'Cappuccino',  tipo: 'CAFÉ',            preco: 12.50, imagem: './imgs/cappuccino.jpg',  descricao: 'Espresso, leite vaporizado e uma espuma cremosa.',       destaque: 'Mais vendido' },
  { id: 3, nome: 'Latte',       tipo: 'CAFÉ',            preco: 13.00, imagem: './imgs/latte.jpg',       descricao: 'Suave e cremoso, com leite vaporizado e um toque de espuma.' },
  { id: 4, nome: 'Cold Brew',   tipo: 'GELADO',          preco: 14.00, imagem: './imgs/cold-brew.jpg',   descricao: 'Extraído a frio por 18 horas. Refrescante e encorpado.',   destaque: 'Novo' },
  { id: 5, nome: 'Iced Latte',  tipo: 'GELADO',          preco: 15.00, imagem: './imgs/iced-latte.jpg',  descricao: 'Espresso e leite gelado servidos sobre pedras de gelo.' },
  { id: 6, nome: 'Croissant',   tipo: 'ACOMPANHAMENTO',  preco: 11.00, imagem: './imgs/croissant.jpg',   descricao: 'Manteiga, camadas crocantes e um aroma irresistível.' },
  { id: 7, nome: 'Cookie',      tipo: 'ACOMPANHAMENTO',  preco: 8.00,  imagem: './imgs/cookie.jpg',      descricao: 'Chocolate belga, crocante por fora e macio por dentro.' },
  { id: 8, nome: 'Grãos BlackFeather', tipo: 'PARA LEVAR', preco: 45.00, imagem: './imgs/graos.jpg',    descricao: 'Blend exclusivo, torra média. Pacote de 250g.',            destaque: 'Exclusivo' },
  { id: 9, nome: 'Cápsulas',    tipo: 'PARA LEVAR',       preco: 35.00, imagem: './imgs/capsulas.jpg',   descricao: 'Caixa com 10 cápsulas compatíveis. Intensidade equilibrada.' }
];

const CATEGORIAS = ['TODOS', ...new Set(produtos.map((p) => p.tipo))];

/* =========================
   ESTADO
========================= */
const STORAGE_KEY = 'blackfeather-cart';
let cart = JSON.parse(localStorage.getItem(STORAGE_KEY) || '[]');
let filtroAtivo = 'TODOS';
let toastTimeout;

/* =========================
   ELEMENTOS
========================= */
const $ = (sel) => document.querySelector(sel);
const listaProdutos = $('#lista-produtos');
const menuFilters    = $('#menu-filters');
const menuEmpty      = $('#menu-empty');
const cartButton     = $('#cart-button');
const cartCount      = $('#cart-count');
const cartDrawer     = $('#cart-drawer');
const cartOverlay    = $('#cart-overlay');
const cartClose      = $('#cart-close');
const cartItems      = $('#cart-items');
const cartTotal      = $('#cart-total');
const cartCheckout   = $('#cart-checkout');
const toast          = $('#toast');

/* =========================
   HELPERS
========================= */
const formatarPreco = (valor) =>
  valor.toLocaleString('pt-BR', { style: 'currency', currency: 'BRL' });

const getProduto = (id) => produtos.find((p) => p.id === id);

const titulo = (str) =>
  str.toLowerCase().replace(/\b\w/g, (l) => l.toUpperCase());

const getTotalItens = () =>
  cart.reduce((soma, item) => soma + item.qtd, 0);

const getTotalPreco = () =>
  cart.reduce((soma, item) => {
    const p = getProduto(item.id);
    return p ? soma + p.preco * item.qtd : soma;
  }, 0);

function salvarCart() {
  localStorage.setItem(STORAGE_KEY, JSON.stringify(cart));
}

/* =========================
   RENDER — PRODUTOS
========================= */
function renderProdutos() {
  const filtrados = filtroAtivo === 'TODOS'
    ? produtos
    : produtos.filter((p) => p.tipo === filtroAtivo);

  listaProdutos.innerHTML = filtrados.map((p) => `
    <article class="menu-card">
      <div class="menu-card-image">
        ${p.destaque ? `<span class="menu-card-badge">${p.destaque}</span>` : ''}
        <img src="${p.imagem}" alt="${p.nome}" loading="lazy" onerror="this.remove()" />
      </div>
      <div class="menu-card-content">
        <span class="menu-card-type">${p.tipo}</span>
        <h3>${p.nome}</h3>
        <p class="menu-card-desc">${p.descricao}</p>
        <div class="menu-card-bottom">
          <span class="menu-card-price">${formatarPreco(p.preco)}</span>
          <button class="menu-card-button" data-id="${p.id}">Adicionar</button>
        </div>
      </div>
    </article>
  `).join('');

  menuEmpty.hidden = filtrados.length > 0;

  listaProdutos.querySelectorAll('.menu-card-button').forEach((btn) => {
    btn.addEventListener('click', () => adicionarAoCarrinho(Number(btn.dataset.id)));
  });
}

/* =========================
   RENDER — FILTROS
========================= */
function renderFiltros() {
  menuFilters.innerHTML = CATEGORIAS.map((cat) => {
    const ativo = cat === filtroAtivo;
    return `
      <button
        class="menu-filter${ativo ? ' active' : ''}"
        role="tab"
        aria-selected="${ativo}"
        data-cat="${cat}"
      >${titulo(cat)}</button>
    `;
  }).join('');

  menuFilters.querySelectorAll('.menu-filter').forEach((btn) => {
    btn.addEventListener('click', () => {
      filtroAtivo = btn.dataset.cat;
      renderFiltros();
      renderProdutos();
    });
  });
}

/* =========================
   CARRINHO — AÇÕES
========================= */
function adicionarAoCarrinho(id) {
  const produto = getProduto(id);
  if (!produto) return;

  const item = cart.find((i) => i.id === id);
  if (item) item.qtd += 1;
  else cart.push({ id, qtd: 1 });

  salvarCart();
  atualizarCarrinho();
  mostrarToast(`${produto.nome} adicionado ao pedido`);
}

function alterarQuantidade(id, delta) {
  const item = cart.find((i) => i.id === id);
  if (!item) return;

  item.qtd += delta;
  if (item.qtd <= 0) {
    cart = cart.filter((i) => i.id !== id);
  }
  salvarCart();
  atualizarCarrinho();
}

function removerDoCarrinho(id) {
  cart = cart.filter((i) => i.id !== id);
  salvarCart();
  atualizarCarrinho();
}

/* =========================
   CARRINHO — RENDER
========================= */
function atualizarCarrinho() {
  const totalItens = getTotalItens();

  cartCount.textContent = totalItens;
  cartCount.hidden = totalItens === 0;
  cartTotal.textContent = formatarPreco(getTotalPreco());
  cartCheckout.disabled = cart.length === 0;

  renderCartItems();
}

function renderCartItems() {
  if (cart.length === 0) {
    cartItems.innerHTML = `
      <div class="cart-empty">
        <span aria-hidden="true">☕</span>
        <p>Seu pedido está vazio.</p>
        <button class="cart-empty-button" id="cart-empty-button">Ver o cardápio</button>
      </div>
    `;
    cartItems.querySelector('#cart-empty-button').addEventListener('click', () => {
      fecharCarrinho();
      document.querySelector('#cardapio').scrollIntoView({ behavior: 'smooth' });
    });
    return;
  }

  cartItems.innerHTML = cart.map((item) => {
    const p = getProduto(item.id);
    if (!p) return '';
    return `
      <div class="cart-item">
        <div class="cart-item-image">
          <img src="${p.imagem}" alt="${p.nome}" onerror="this.remove()" />
        </div>
        <div class="cart-item-info">
          <h4>${p.nome}</h4>
          <span class="cart-item-price">${formatarPreco(p.preco)}</span>
        </div>
        <div class="cart-item-controls">
          <button data-action="minus" data-id="${item.id}" aria-label="Diminuir ${p.nome}">−</button>
          <span>${item.qtd}</span>
          <button data-action="plus"  data-id="${item.id}" aria-label="Aumentar ${p.nome}">+</button>
        </div>
        <button class="cart-item-remove" data-id="${item.id}" aria-label="Remover ${p.nome}">×</button>
      </div>
    `;
  }).join('');

  cartItems.querySelectorAll('[data-action]').forEach((btn) => {
    btn.addEventListener('click', () => {
      const delta = btn.dataset.action === 'plus' ? 1 : -1;
      alterarQuantidade(Number(btn.dataset.id), delta);
    });
  });

  cartItems.querySelectorAll('.cart-item-remove').forEach((btn) => {
    btn.addEventListener('click', () => removerDoCarrinho(Number(btn.dataset.id)));
  });
}

/* =========================
   CARRINHO — DRAWER
========================= */
function abrirCarrinho() {
  cartOverlay.hidden = false;
  cartDrawer.setAttribute('aria-hidden', 'false');
  requestAnimationFrame(() => {
    cartOverlay.classList.add('active');
    cartDrawer.classList.add('active');
  });
  document.body.style.overflow = 'hidden';
  cartClose.focus();
}

function fecharCarrinho() {
  cartOverlay.classList.remove('active');
  cartDrawer.classList.remove('active');
  cartDrawer.setAttribute('aria-hidden', 'true');
  document.body.style.overflow = '';
  setTimeout(() => { cartOverlay.hidden = true; }, 300);
}

/* =========================
   TOAST
========================= */
function mostrarToast(mensagem) {
  toast.textContent = mensagem;
  toast.classList.add('active');
  clearTimeout(toastTimeout);
  toastTimeout = setTimeout(() => toast.classList.remove('active'), 2500);
}

/* =========================
   INIT
========================= */
function init() {
  renderFiltros();
  renderProdutos();
  atualizarCarrinho();

  cartButton.addEventListener('click', abrirCarrinho);
  cartClose.addEventListener('click', fecharCarrinho);
  cartOverlay.addEventListener('click', fecharCarrinho);

  document.addEventListener('keydown', (e) => {
    if (e.key === 'Escape' && cartDrawer.classList.contains('active')) {
      fecharCarrinho();
    }
  });

  cartCheckout.addEventListener('click', () => {
    if (cart.length === 0) return;
    mostrarToast('Obrigado! Pedido recebido ☕');
    cart = [];
    salvarCart();
    atualizarCarrinho();
    fecharCarrinho();
  });
}

init();