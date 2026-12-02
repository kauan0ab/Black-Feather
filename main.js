// O Vite deixa importar o CSS direto no JS
import './style.css'

// Lista de produtos. Para adicionar um item, copie uma linha e mude os dados
const produtos = [
  { nome: 'Corvo Noturno 250g', tipo: 'Grãos', preco: 42.9 },
  { nome: 'Pena Suave 250g', tipo: 'Grãos', preco: 38.5 },
  { nome: 'Espresso Duplo', tipo: 'Bebida', preco: 9.0 },
  { nome: 'Cappuccino Negro', tipo: 'Bebida', preco: 12.5 },
  { nome: 'Cold Brew 300ml', tipo: 'Bebida', preco: 14.0 },
  { nome: 'Prensa Francesa', tipo: 'Acessório', preco: 89.9 },
]

const lista = document.querySelector('#lista-produtos')
const contador = document.querySelector('#contador')
let itensNoCarrinho = 0

// Transforma número em preço, ex: 42.9 vira R$ 42,90
function formatarPreco(valor) {
  return valor.toLocaleString('pt-BR', { style: 'currency', currency: 'BRL' })
}

// Para cada produto, cria um card em HTML
produtos.forEach((produto) => {
  const card = document.createElement('div')
  card.className = 'card'
  card.innerHTML = `
    <div class="foto">foto</div>
    <small>${produto.tipo}</small>
    <h3>${produto.nome}</h3>
    <p class="preco">${formatarPreco(produto.preco)}</p>
    <button class="botao">Comprar</button>
  `

  // Quando clicar em Comprar, soma 1 no carrinho
  card.querySelector('button').addEventListener('click', () => {
    itensNoCarrinho++
    contador.textContent = itensNoCarrinho
  })

  lista.appendChild(card)
})
