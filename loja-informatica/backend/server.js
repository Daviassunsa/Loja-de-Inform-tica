

const express = require('express');
const cors = require('cors');
const fs = require('fs');
const path = require('path');

const app = express();
const PORT = 3000;
const DB_FILE = path.join(__dirname, 'produtos.json');

app.use(cors());          
app.use(express.json());  



function lerProdutos() {
  if (!fs.existsSync(DB_FILE)) {
    return [];
  }
  const dados = fs.readFileSync(DB_FILE, 'utf-8');
  return dados ? JSON.parse(dados) : [];
}

function salvarProdutos(produtos) {
  fs.writeFileSync(DB_FILE, JSON.stringify(produtos, null, 2));
}



app.get('/produtos', (req, res) => {
  const produtos = lerProdutos();
  res.json(produtos);
});


app.get('/produtos/:id', (req, res) => {
  const produtos = lerProdutos();
  const produto = produtos.find(p => p.id === Number(req.params.id));

  if (!produto) {
    return res.status(404).json({ erro: 'Produto não encontrado' });
  }

  res.json(produto);
});


app.post('/produtos', (req, res) => {
  const { nome, categoria, preco, quantidade, descricao } = req.body;

  if (!nome || preco === undefined || quantidade === undefined) {
    return res.status(400).json({ erro: 'Campos obrigatórios: nome, preco e quantidade' });
  }

  const produtos = lerProdutos();

  const novoProduto = {
    id: produtos.length > 0 ? Math.max(...produtos.map(p => p.id)) + 1 : 1,
    nome,
    categoria: categoria || 'Geral',
    preco: Number(preco),
    quantidade: Number(quantidade),
    descricao: descricao || ''
  };

  produtos.push(novoProduto);
  salvarProdutos(produtos);

  res.status(201).json(novoProduto);
});


app.put('/produtos/:id', (req, res) => {
  const produtos = lerProdutos();
  const index = produtos.findIndex(p => p.id === Number(req.params.id));

  if (index === -1) {
    return res.status(404).json({ erro: 'Produto não encontrado' });
  }

  const { nome, categoria, preco, quantidade, descricao } = req.body;
  produtos[index] = {
    ...produtos[index],
    nome: nome ?? produtos[index].nome,
    categoria: categoria ?? produtos[index].categoria,
    preco: preco !== undefined ? Number(preco) : produtos[index].preco,
    quantidade: quantidade !== undefined ? Number(quantidade) : produtos[index].quantidade,
    descricao: descricao ?? produtos[index].descricao
  };

  salvarProdutos(produtos);
  res.json(produtos[index]);
});


app.delete('/produtos/:id', (req, res) => {
  const produtos = lerProdutos();
  const novaLista = produtos.filter(p => p.id !== Number(req.params.id));

  if (novaLista.length === produtos.length) {
    return res.status(404).json({ erro: 'Produto não encontrado' });
  }

  salvarProdutos(novaLista);
  res.status(204).send();
});

app.listen(PORT, () => {
  console.log(`Servidor da loja de informática rodando em http://localhost:${PORT}`);
});
