/* =====================================================
   FINTRACK — CONTROLE FINANCEIRO
   Persistência atual: LocalStorage do navegador.
   A camada de armazenamento poderá ser substituída
   pela integração com Supabase na próxima etapa.
===================================================== */

// 01. ELEMENTOS DA PÁGINA
const formulario = document.querySelector("#form-transacao");
const descricao = document.querySelector("#descricao");
const valor = document.querySelector("#valor");
const tipo = document.querySelector("#tipo");
const categoria = document.querySelector("#categoria");
const data = document.querySelector("#data");

const saldoTotal = document.querySelector(".saldo p");
const totalReceitas = document.querySelector(".receita p");
const totalDespesas = document.querySelector(".despesa p");
const tabelaTransacoes = document.querySelector("#lista-transacoes");
const canvasGrafico = document.querySelector("#grafico-financeiro");
const mensagem = document.querySelector("#mensagem");

// 02. CONFIGURAÇÕES E DADOS
const CHAVE_LOCAL_STORAGE = "fintrack:transacoes:v1";

const valorFormato = new Intl.NumberFormat("pt-BR", {
    style: "currency",
    currency: "BRL"
});

const nomesCategorias = {
    salario: "Salário",
    alimentacao: "Alimentação",
    transporte: "Transporte",
    moradia: "Moradia",
    lazer: "Lazer",
    outros: "Outros"
};

let transacoes = carregarTransacoes();
let temporizadorMensagem;

// 03. FUNÇÕES AUXILIARES
function obterDataAtual() {
    const hoje = new Date();
    const ano = hoje.getFullYear();
    const mes = String(hoje.getMonth() + 1).padStart(2, "0");
    const dia = String(hoje.getDate()).padStart(2, "0");

    return `${ano}-${mes}-${dia}`;
}

function gerarId() {
    if (typeof crypto !== "undefined" && typeof crypto.randomUUID === "function") {
        return crypto.randomUUID();
    }

    // Alternativa para ambientes em que randomUUID não está disponível.
    return "xxxxxxxx-xxxx-4xxx-yxxx-xxxxxxxxxxxx".replace(/[xy]/g, function (caractere) {
        const aleatorio = Math.random() * 16 | 0;
        const valor = caractere === "x" ? aleatorio : (aleatorio & 0x3 | 0x8);
        return valor.toString(16);
    });
}

function formatarData(dataISO) {
    if (!dataISO || typeof dataISO !== "string") {
        return "—";
    }

    const partes = dataISO.split("-");

    if (partes.length !== 3) {
        return "—";
    }

    const [ano, mes, dia] = partes;
    return `${dia}/${mes}/${ano}`;
}

function mostrarMensagem(texto, estado = "sucesso") {
    mensagem.textContent = texto;
    mensagem.dataset.tipo = estado;

    clearTimeout(temporizadorMensagem);
    temporizadorMensagem = setTimeout(function () {
        mensagem.textContent = "";
        delete mensagem.dataset.tipo;
    }, 4000);
}

// 04. ARMAZENAMENTO LOCAL
function carregarTransacoes() {
    try {
        const dadosSalvos = localStorage.getItem(CHAVE_LOCAL_STORAGE);

        if (!dadosSalvos) {
            return [];
        }

        const dados = JSON.parse(dadosSalvos);

        if (!Array.isArray(dados)) {
            return [];
        }

        // Mantém somente registros com os campos esperados.
        return dados
            .filter(function (item) {
                return item
                    && item.id !== undefined
                    && typeof item.descricao === "string"
                    && Number.isFinite(Number(item.valor))
                    && (item.tipo === "receita" || item.tipo === "despesa")
                    && typeof item.categoria === "string"
                    && typeof item.data === "string";
            })
            .map(function (item) {
                return {
                    id: String(item.id),
                    descricao: item.descricao,
                    valor: Number(item.valor),
                    tipo: item.tipo,
                    categoria: item.categoria,
                    data: item.data
                };
            });
    } catch (erro) {
        console.error("Não foi possível carregar as transações:", erro);
        return [];
    }
}

function salvarTransacoes() {
    try {
        localStorage.setItem(CHAVE_LOCAL_STORAGE, JSON.stringify(transacoes));
        return true;
    } catch (erro) {
        console.error("Não foi possível salvar as transações:", erro);
        return false;
    }
}

// 05. CADASTRO DE TRANSAÇÕES
function cadastrarTransacao(evento) {
    evento.preventDefault();

    const descricaoInformada = descricao.value.trim();
    const valorInformado = Number(valor.value);
    const tipoInformado = tipo.value;
    const categoriaInformada = categoria.value;
    const dataInformada = data.value;

    if (!descricaoInformada) {
        mostrarMensagem("Informe uma descrição para a transação.", "erro");
        descricao.focus();
        return;
    }

    if (!Number.isFinite(valorInformado) || valorInformado <= 0) {
        mostrarMensagem("Informe um valor maior que zero.", "erro");
        valor.focus();
        return;
    }

    if (tipoInformado !== "receita" && tipoInformado !== "despesa") {
        mostrarMensagem("Selecione o tipo da transação.", "erro");
        tipo.focus();
        return;
    }

    if (!Object.prototype.hasOwnProperty.call(nomesCategorias, categoriaInformada)) {
        mostrarMensagem("Selecione uma categoria válida.", "erro");
        categoria.focus();
        return;
    }

    if (!/^\d{4}-\d{2}-\d{2}$/.test(dataInformada)) {
        mostrarMensagem("Informe uma data válida.", "erro");
        data.focus();
        return;
    }

    const transacao = {
        id: gerarId(),
        descricao: descricaoInformada,
        valor: valorInformado,
        tipo: tipoInformado,
        categoria: categoriaInformada,
        // Guardamos a data como YYYY-MM-DD para evitar problemas de fuso horário.
        data: dataInformada
    };

    transacoes.push(transacao);
    const foiSalva = salvarTransacoes();

    renderizarAplicacao();
    formulario.reset();
    data.value = obterDataAtual();
    descricao.focus();

    if (foiSalva) {
        mostrarMensagem("Transação adicionada com sucesso.", "sucesso");
    } else {
        mostrarMensagem("A transação foi adicionada nesta sessão, mas não pôde ser salva no navegador.", "aviso");
    }
}

// 06. EXCLUSÃO DE TRANSAÇÕES
function excluirTransacao(id) {
    const transacaoExiste = transacoes.some(function (transacao) {
        return transacao.id === id;
    });

    if (!transacaoExiste) {
        mostrarMensagem("Não foi possível encontrar essa transação.", "erro");
        return;
    }

    const confirmou = window.confirm("Tem certeza de que deseja excluir esta transação?");

    if (!confirmou) {
        return;
    }

    transacoes = transacoes.filter(function (transacao) {
        return transacao.id !== id;
    });

    const foiSalva = salvarTransacoes();
    renderizarAplicacao();

    if (foiSalva) {
        mostrarMensagem("Transação excluída.", "sucesso");
    } else {
        mostrarMensagem("Transação excluída nesta sessão, mas a alteração não pôde ser salva.", "aviso");
    }
}

// 07. RENDERIZAÇÃO DA TABELA
function criarCelula(texto, classe = "") {
    const celula = document.createElement("td");
    celula.textContent = texto;

    if (classe) {
        celula.classList.add(classe);
    }

    return celula;
}

function renderizarTabela() {
    tabelaTransacoes.replaceChildren();

    if (transacoes.length === 0) {
        const linhaVazia = document.createElement("tr");
        const celulaVazia = document.createElement("td");

        celulaVazia.colSpan = 6;
        celulaVazia.classList.add("empty-state");
        celulaVazia.textContent = "Nenhuma transação cadastrada. Adicione sua primeira movimentação acima.";

        linhaVazia.appendChild(celulaVazia);
        tabelaTransacoes.appendChild(linhaVazia);
        return;
    }

    // A cópia invertida mostra os registros mais recentes primeiro.
    [...transacoes].reverse().forEach(function (transacao) {
        const linha = document.createElement("tr");
        const ehReceita = transacao.tipo === "receita";
        const classeFinanceira = ehReceita ? "positivo" : "negativo";
        const sinal = ehReceita ? "+ " : "− ";

        linha.appendChild(criarCelula(transacao.descricao));
        linha.appendChild(criarCelula(nomesCategorias[transacao.categoria] || transacao.categoria));
        linha.appendChild(criarCelula(ehReceita ? "Receita" : "Despesa", classeFinanceira));
        linha.appendChild(criarCelula(formatarData(transacao.data)));
        linha.appendChild(criarCelula(`${sinal}${valorFormato.format(transacao.valor)}`, classeFinanceira));

        const colunaAcoes = document.createElement("td");
        const botaoExcluir = document.createElement("button");

        botaoExcluir.type = "button";
        botaoExcluir.classList.add("botao-excluir");
        botaoExcluir.dataset.id = transacao.id;
        botaoExcluir.textContent = "Excluir";
        botaoExcluir.setAttribute("aria-label", `Excluir a transação ${transacao.descricao}`);

        colunaAcoes.appendChild(botaoExcluir);
        linha.appendChild(colunaAcoes);
        tabelaTransacoes.appendChild(linha);
    });
}

// 08. CÁLCULOS DO RESUMO FINANCEIRO
function calcularTotais() {
    return transacoes.reduce(function (totais, transacao) {
        if (transacao.tipo === "receita") {
            totais.receitas += transacao.valor;
        } else if (transacao.tipo === "despesa") {
            totais.despesas += transacao.valor;
        }

        return totais;
    }, {
        receitas: 0,
        despesas: 0
    });
}

function atualizarResumo() {
    const totais = calcularTotais();
    const saldo = totais.receitas - totais.despesas;

    saldoTotal.textContent = valorFormato.format(saldo);
    totalReceitas.textContent = valorFormato.format(totais.receitas);
    totalDespesas.textContent = valorFormato.format(totais.despesas);

    saldoTotal.classList.toggle("positivo", saldo > 0);
    saldoTotal.classList.toggle("negativo", saldo < 0);

    return totais;
}

// 09. GRÁFICO FINANCEIRO COM CANVAS
function desenharGrafico(totais) {
    const contexto = canvasGrafico.getContext("2d");

    if (!contexto) {
        return;
    }

    const largura = canvasGrafico.clientWidth;
    const altura = canvasGrafico.clientHeight;
    const escala = window.devicePixelRatio || 1;

    canvasGrafico.width = Math.round(largura * escala);
    canvasGrafico.height = Math.round(altura * escala);
    contexto.setTransform(escala, 0, 0, escala, 0, 0);
    contexto.clearRect(0, 0, largura, altura);

    const estilos = getComputedStyle(document.documentElement);
    const corTexto = estilos.getPropertyValue("--text").trim();
    const corSecundaria = estilos.getPropertyValue("--second-text").trim();
    const corBorda = estilos.getPropertyValue("--border").trim();
    const corReceita = estilos.getPropertyValue("--receita").trim();
    const corDespesa = estilos.getPropertyValue("--despesa").trim();

    if (totais.receitas === 0 && totais.despesas === 0) {
        contexto.fillStyle = corSecundaria;
        contexto.font = "13px Arial";
        contexto.textAlign = "center";
        contexto.fillText("Cadastre transações para visualizar o gráfico.", largura / 2, altura / 2);
        return;
    }

    const maiorTotal = Math.max(totais.receitas, totais.despesas, 1);
    const margem = 8;
    const larguraBarra = Math.max(0, largura - margem * 2);
    const alturaBarra = 13;

    const itens = [
        { nome: "Receitas", valor: totais.receitas, cor: corReceita, y: 38 },
        { nome: "Despesas", valor: totais.despesas, cor: corDespesa, y: 145 }
    ];

    itens.forEach(function (item) {
        contexto.textAlign = "left";
        contexto.fillStyle = corTexto;
        contexto.font = "600 13px Arial";
        contexto.fillText(item.nome, margem, item.y);

        contexto.textAlign = "right";
        contexto.fillStyle = corSecundaria;
        contexto.font = "12px Arial";
        contexto.fillText(valorFormato.format(item.valor), largura - margem, item.y);

        contexto.fillStyle = corBorda;
        contexto.beginPath();
        contexto.roundRect(margem, item.y + 15, larguraBarra, alturaBarra, 7);
        contexto.fill();

        const preenchimento = larguraBarra * (item.valor / maiorTotal);

        if (preenchimento > 0) {
            contexto.fillStyle = item.cor;
            contexto.beginPath();
            contexto.roundRect(margem, item.y + 15, Math.max(alturaBarra, preenchimento), alturaBarra, 7);
            contexto.fill();
        }
    });
}

// 10. ATUALIZAÇÃO GERAL DA INTERFACE
function renderizarAplicacao() {
    renderizarTabela();
    const totais = atualizarResumo();
    desenharGrafico(totais);
}

// 11. EVENTOS
formulario.addEventListener("submit", cadastrarTransacao);

tabelaTransacoes.addEventListener("click", function (evento) {
    const botao = evento.target.closest("button[data-id]");

    if (!botao || !tabelaTransacoes.contains(botao)) {
        return;
    }

    excluirTransacao(botao.dataset.id);
});

window.addEventListener("resize", function () {
    desenharGrafico(calcularTotais());
});

// 12. INICIALIZAÇÃO
if (!data.value) {
    data.value = obterDataAtual();
}

renderizarAplicacao();
