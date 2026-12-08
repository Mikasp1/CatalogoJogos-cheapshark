# Catálogo de Jogos

Aplicação web para pesquisar jogos, ordenar os resultados e salvar favoritos.

Trabalho prático de Desenvolvimento Web I, 3º trimestre.

Autores: Mikael Silocchi e Arthur Roque

## API usada

[CheapShark API](https://www.cheapshark.com/), endpoint `GET https://www.cheapshark.com/api/1.0/deals`.
Não exige chave. Os dados são de jogos de PC na Steam, com preços em dólar.

## Funcionalidades

- Busca de jogos por nome
- Ordenação por nome, data de lançamento, nota ou preço
- Paginação (Anterior e Próximo)
- Favoritos salvos no `localStorage`
- Mensagens de carregamento, erro e nenhum resultado

## Tecnologias

HTML5, CSS3 (Flexbox, Grid e Media Queries) e JavaScript (`fetch` com `async/await`).

## Como rodar

1. Abra o `index.html` no navegador (ou use a extensão Live Server do VS Code).

## Prints

![Menu principal](prints/Principal.png)
![Aba de favoritos](prints/Favoritos.png)
![Barra de pesquisa](prints/Pesquisa.png)
![Ordenação Metacritic](prints/Metacritic.png)
