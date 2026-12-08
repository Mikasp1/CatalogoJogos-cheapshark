const URL_API = 'https://www.cheapshark.com/api/1.0/deals';
const JOGOS_POR_PAGINA = 12;
const CHAVE_FAVORITOS = 'favoritos';

const estado = {
  busca: '',
  ordem: '',
  pagina: 1,
  pedidoAtual: 0,
  favoritos: carregarFavoritos()
};

const formBusca = document.querySelector('#form-busca');
const campoBusca = document.querySelector('#campo-busca');
const seletorOrdem = document.querySelector('#ordem');
const mensagem = document.querySelector('#mensagem');
const listaJogos = document.querySelector('#lista-jogos');
const listaFavoritos = document.querySelector('#lista-favoritos');
const botaoAnterior = document.querySelector('#anterior');
const botaoProximo = document.querySelector('#proximo');
const textoPagina = document.querySelector('#pagina');

// ---------- API ----------

function montarUrl() {
  const parametros = new URLSearchParams({
    storeID: 1, // 1 = Steam (evita o mesmo jogo repetido em várias lojas)
    pageNumber: estado.pagina - 1, // a API começa a contar do zero
    pageSize: JOGOS_POR_PAGINA
  });

  if (estado.busca) parametros.set('title', estado.busca);
  if (estado.ordem) parametros.set('sortBy', estado.ordem);

  return `${URL_API}?${parametros}`;
}

async function buscarJogos() {
  // Numera o pedido para ignorar respostas antigas que cheguem atrasadas
  const pedido = ++estado.pedidoAtual;

  mostrarMensagem('Carregando...');
  listaJogos.replaceChildren();
  botaoAnterior.disabled = true;
  botaoProximo.disabled = true;
  textoPagina.textContent = `Página ${estado.pagina}`;

  try {
    const resposta = await fetch(montarUrl());

    // fetch não gera erro sozinho em respostas como 401 ou 500
    if (!resposta.ok) {
      throw new Error(`Erro ${resposta.status}`);
    }

    const dados = await resposta.json();
    if (pedido !== estado.pedidoAtual) return;

    botaoAnterior.disabled = estado.pagina === 1;
    // Se a página veio cheia, deve existir uma próxima
    botaoProximo.disabled = dados.length < JOGOS_POR_PAGINA;

    if (dados.length === 0) {
      mostrarMensagem('Nenhum jogo encontrado. Tente outro nome.');
      return;
    }

    mostrarMensagem('');
    mostrarJogos(dados.map(converterJogo));
  } catch (erro) {
    if (pedido !== estado.pedidoAtual) return;
    console.error(erro);
    botaoAnterior.disabled = estado.pagina === 1;
    mostrarMensagem('Não foi possível carregar os jogos. Verifique sua internet e tente de novo.', true);
  }
}

// Guarda só o que a tela usa, com nomes mais claros
function converterJogo(oferta) {
  return {
    id: Number(oferta.gameID),
    name: oferta.title,
    image: oferta.thumb,
    released: oferta.releaseDate,
    score: Number(oferta.metacriticScore),
    price: oferta.salePrice
  };
}

// ---------- Tela ----------

function mostrarMensagem(texto, ehErro = false) {
  mensagem.textContent = texto;
  mensagem.classList.toggle('erro', ehErro);
}

function criarElemento(tag, texto, classe) {
  const elemento = document.createElement(tag);
  if (texto) elemento.textContent = texto;
  if (classe) elemento.className = classe;
  return elemento;
}

function formatarData(data) {
  // A API manda a data em segundos; 0 significa desconhecida
  if (!data) return 'não informado';
  return new Date(data * 1000).toLocaleDateString('pt-BR', { timeZone: 'UTC' });
}

function criarImagem(jogo) {
  if (!jogo.image) {
    return criarElemento('div', 'Sem imagem', 'sem-imagem');
  }

  const imagem = document.createElement('img');
  imagem.src = jogo.image;
  imagem.alt = `Imagem do jogo ${jogo.name}`;
  imagem.loading = 'lazy';
  return imagem;
}

function criarCartao(jogo) {
  const cartao = criarElemento('article', '', 'cartao');
  const texto = criarElemento('div', '', 'cartao-texto');

  const botao = criarElemento('button', textoBotaoFavorito(jogo.id));
  botao.type = 'button';
  botao.dataset.id = jogo.id;
  botao.addEventListener('click', () => alternarFavorito(jogo));

  texto.append(
    criarElemento('h3', jogo.name),
    criarElemento('p', `Lançamento: ${formatarData(jogo.released)}`),
    criarElemento('p', `Metacritic: ${jogo.score || 'sem nota'}`),
    criarElemento('p', `Preço: US$ ${jogo.price}`),
    botao
  );

  cartao.append(criarImagem(jogo), texto);
  return cartao;
}

function mostrarJogos(jogos) {
  listaJogos.replaceChildren(...jogos.map(criarCartao));
}

// ---------- Favoritos (localStorage) ----------

function carregarFavoritos() {
  try {
    return JSON.parse(localStorage.getItem(CHAVE_FAVORITOS)) || [];
  } catch (erro) {
    return [];
  }
}

function ehFavorito(id) {
  return estado.favoritos.some((favorito) => favorito.id === id);
}

function textoBotaoFavorito(id) {
  return ehFavorito(id) ? '★ Remover favorito' : '☆ Favoritar';
}

function alternarFavorito(jogo) {
  if (ehFavorito(jogo.id)) {
    estado.favoritos = estado.favoritos.filter((favorito) => favorito.id !== jogo.id);
  } else {
    estado.favoritos.push({ id: jogo.id, name: jogo.name });
  }

  localStorage.setItem(CHAVE_FAVORITOS, JSON.stringify(estado.favoritos));
  mostrarFavoritos();
  atualizarBotoes();
}

function atualizarBotoes() {
  listaJogos.querySelectorAll('button').forEach((botao) => {
    botao.textContent = textoBotaoFavorito(Number(botao.dataset.id));
  });
}

function mostrarFavoritos() {
  if (estado.favoritos.length === 0) {
    listaFavoritos.replaceChildren(criarElemento('li', 'Nenhum favorito ainda.'));
    return;
  }

  const itens = estado.favoritos.map((jogo) => {
    const item = criarElemento('li');
    const botao = criarElemento('button', 'Remover');
    botao.type = 'button';
    botao.addEventListener('click', () => alternarFavorito(jogo));
    item.append(criarElemento('span', jogo.name), botao);
    return item;
  });

  listaFavoritos.replaceChildren(...itens);
}

// ---------- Eventos ----------

function iniciarBusca() {
  estado.busca = campoBusca.value.trim();
  estado.ordem = seletorOrdem.value;
  estado.pagina = 1;
  buscarJogos();
}

function mudarPagina(passo) {
  estado.pagina += passo;
  buscarJogos();
}

formBusca.addEventListener('submit', (evento) => {
  evento.preventDefault();
  iniciarBusca();
});
seletorOrdem.addEventListener('change', iniciarBusca);
botaoAnterior.addEventListener('click', () => mudarPagina(-1));
botaoProximo.addEventListener('click', () => mudarPagina(1));

mostrarFavoritos();
buscarJogos();
