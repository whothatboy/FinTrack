# FinTrack — Controle Financeiro Pessoal

Aplicação web para registrar receitas e despesas, acompanhar o saldo e visualizar um resumo das movimentações.

**Tecnologias:** HTML5, CSS3 e JavaScript puro (Vanilla JS).  
**Armazenamento nesta versão:** LocalStorage do navegador.  
**Próxima evolução planejada:** PostgreSQL e autenticação com Supabase.

## Funcionalidades

- Cadastro de receitas e despesas.
- Campos de descrição, valor, tipo, categoria e data.
- Validação dos dados antes do cadastro.
- Histórico de movimentações, com as mais recentes primeiro.
- Exclusão de transações com confirmação.
- Cálculo automático de receitas, despesas e saldo.
- Formatação de valores em Real brasileiro (BRL).
- Datas exibidas no padrão brasileiro (DD/MM/AAAA).
- Identificação visual de receitas e despesas.
- Seletor de mês para os cards e os gastos por categoria.
- Comparação de receitas e despesas com o mês anterior.
- Gráfico de gastos por categoria e gráfico mensal de receitas e despesas, desenhados em SVG.
- Busca por descrição ou categoria e filtros por tipo e categoria.
- Persistência dos registros no LocalStorage.
- Interface responsiva para telas menores.

## Como executar

1. Baixe ou clone os arquivos do projeto.
2. Mantenha `index.html`, `style.css` e `script.js` na mesma pasta.
3. Abra `index.html` no navegador. Para desenvolvimento, também é possível utilizar a extensão Live Server do Visual Studio Code.

Não é necessário instalar dependências nesta versão. A fonte Manrope vem do Google Fonts; sem internet, a interface usa a fonte do sistema.

## Estrutura dos arquivos

```text
fintrack/
├── index.html   # Estrutura e conteúdo da aplicação
├── style.css    # Identidade visual e responsividade
├── script.js    # Cadastro, renderização, cálculos, gráfico e armazenamento
└── README.md    # Documentação do projeto
```

## Como os dados funcionam

Cada movimentação é representada por um objeto JavaScript com esta estrutura:

```javascript
{
    id: "identificador-unico",
    descricao: "Mercado",
    valor: 150.75,
    tipo: "despesa",
    categoria: "alimentacao",
    data: "2026-12-19"
}
```

As transações são mantidas em um Array chamado `transacoes`. Quando o usuário cadastra ou exclui um registro, a aplicação atualiza o Array, grava seu conteúdo no LocalStorage e redesenha a tabela, os cards e os gráficos.

A data é guardada como texto no padrão `AAAA-MM-DD`. Isso evita conversões de fuso horário desnecessárias para uma informação que vem de um campo `input type="date"`.

## Organização do JavaScript

O arquivo `script.js` foi dividido em blocos por responsabilidade:

| Bloco | Responsabilidade |
|---|---|
| Elementos da página | Selecionar os elementos HTML utilizados pelo JavaScript |
| Configurações e dados | Definir a chave do LocalStorage, formatador e categorias |
| Funções auxiliares | Gerar IDs, formatar datas e exibir mensagens |
| Armazenamento local | Carregar e salvar transações no navegador |
| Cadastro | Validar os campos e adicionar uma movimentação |
| Exclusão | Encontrar e remover uma transação pelo ID |
| Componentes visuais | Criar ícones, itens de lista e dicas dos gráficos |
| Cálculos | Somar receitas e despesas por período e ordenar por data |
| Resumo financeiro | Preencher os cards e comparar com o mês anterior |
| Gráficos | Desenhar em SVG os gastos por categoria e os totais por mês |
| Listas | Construir a lista recente e a tabela com busca e filtros |
| Atualização geral e navegação | Sincronizar a interface e alternar entre as telas |
| Eventos e inicialização | Conectar os eventos e preparar a interface |

## Armazenamento atual e limitações

Esta versão usa `localStorage`. Portanto, os registros ficam salvos no navegador e no dispositivo em que foram cadastrados. Eles não são sincronizados entre dispositivos, não possuem conta de usuário e não são armazenados em um banco de dados remoto.

O LocalStorage é utilizado como etapa inicial de persistência. Na integração com Supabase, a leitura, a inserção e a exclusão passarão a ocorrer no PostgreSQL. A aplicação também deverá implementar autenticação e políticas de Row Level Security (RLS), para que cada usuário só possa acessar os próprios registros.

## Próxima etapa: Supabase

A integração será desenvolvida como uma etapa separada de aprendizado. O planejamento é:

1. Criar o projeto Supabase e conhecer o painel.
2. Criar a tabela de transações no PostgreSQL.
3. Definir os campos, tipos e vínculo com o usuário autenticado.
4. Configurar autenticação.
5. Habilitar RLS e criar políticas de acesso por usuário.
6. Conectar o JavaScript ao Supabase.
7. Substituir as operações do LocalStorage por consultas ao banco.
8. Testar cadastro, consulta e exclusão com mais de um usuário.

A chave `service_role` do Supabase nunca deve ser colocada no JavaScript do navegador. A aplicação front-end deve utilizar a chave pública `anon`/publishable, com RLS devidamente configurado.

## Créditos e processo de desenvolvimento

**Projeto:** FinTrack  
**Identificação no projeto:** wonderful  
**Processo:** desenvolvido a partir da estrutura inicial em HTML, CSS e JavaScript, com apoio de ferramentas de IA para implementação, revisão e documentação.
