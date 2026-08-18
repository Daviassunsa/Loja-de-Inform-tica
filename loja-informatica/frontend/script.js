
const API_URL = 'http://localhost:3000/produtos';

const listaProdutosEl = document.getElementById('lista-produtos');
const mensagemListaEl = document.getElementById('mensagem-lista');
const formProdutoEl = document.getElementById('form-produto');
const mensagemFormEl = document.getElementById('mensagem-form');
const btnAtualizarEl = document.getElementById('btn-atualizar');


function formatarPreco(valor) {
  return valor.toLocaleString('pt-br', { style: 'currency', currency: 'BRL' });
}


function renderizarProdutos(produtos) {
  listaProdutosEl.innerHTML = '';

  if (!produtos || produtos.length === 0) {
    listaProdutosEl.innerHTML = '<p class="vazio">Nenhum produto cadastrado ainda.</p>';
    return;
  }

  produtos.forEach(produto => {
    const card = document.createElement('div');
    card.className = 'card-produto';
    card.innerHTML = `
      <span class="categoria">${produto.categoria}</span>
      <h3>${produto.nome}</h3>
      <p class="preco">${formatarPreco(produto.preco)}</p>
      <p class="quantidade">Estoque: ${produto.quantidade} un.</p>
      ${produto.descricao ? `<p class="descricao">${produto.descricao}</p>` : ''}
    `;
    listaProdutosEl.appendChild(card);
  });
}


async function carregarProdutos() {
  mensagemListaEl.textContent = 'Carregando produtos...';
  mensagemListaEl.className = 'mensagem';

  try {
    const resposta = await fetch(API_URL);

    if (!resposta.ok) {
      throw new Error('Erro ao buscar produtos');
    }

    const produtos = await resposta.json();
    renderizarProdutos(produtos);
    mensagemListaEl.textContent = '';
  } catch (erro) {
    mensagemListaEl.textContent = 'Não foi possível carregar os produtos. Verifique se o back-end está rodando em http://localhost:3000.';
    mensagemListaEl.className = 'mensagem erro';
    console.error(erro);
  }
}

async function cadastrarProduto(evento) {
  evento.preventDefault();

  const novoProduto = {
    nome: document.getElementById('nome').value.trim(),
    categoria: document.getElementById('categoria').value.trim(),
    preco: parseFloat(document.getElementById('preco').value),
    quantidade: parseInt(document.getElementById('quantidade').value, 10),
    descricao: document.getElementById('descricao').value.trim()
  };

  mensagemFormEl.textContent = 'Enviando...';
  mensagemFormEl.className = 'mensagem';

  try {
    const resposta = await fetch(API_URL, {
      method: 'POST',
      headers: { 'Content-Type': 'application/json' },
      body: JSON.stringify(novoProduto)
    });

    if (!resposta.ok) {
      const erroResposta = await resposta.json().catch(() => ({}));
      throw new Error(erroResposta.erro || 'Erro ao cadastrar produto');
    }

    mensagemFormEl.textContent = 'Produto cadastrado com sucesso!';
    mensagemFormEl.className = 'mensagem sucesso';
    formProdutoEl.reset();

   
    await carregarProdutos();
  } catch (erro) {
    mensagemFormEl.textContent = erro.message;
    mensagemFormEl.className = 'mensagem erro';
    console.error(erro);
  }
}

formProdutoEl.addEventListener('submit', cadastrarProduto);
btnAtualizarEl.addEventListener('click', carregarProdutos);


carregarProdutos();
