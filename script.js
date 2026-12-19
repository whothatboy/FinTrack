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
const categoria = document.querySelector("#categoria");
const data = document.querySelector("#data");

const janela = document.querySelector("#janela-transacao");
const erroFormulario = document.querySelector("#erro-formulario");

const saldoTotal = document.querySelector("#saldo-total");
const totalReceitas = document.querySelector("#total-receitas");
const totalDespesas = document.querySelector("#total-despesas");
const resultadoMes = document.querySelector("#resultado-mes");
const graficoCategorias = document.querySelector("#grafico-categorias");
const listaCategorias = document.querySelector("#lista-categorias");
const graficoMensal = document.querySelector("#grafico-mensal");
const listaRecentes = document.querySelector("#lista-recentes");
const tabelaTransacoes = document.querySelector("#lista-transacoes");
const contagem = document.querySelector("#contagem-transacoes");
const busca = document.querySelector("#busca");
const filtroTipo = document.querySelector("#filtro-tipo");
const filtroCategoria = document.querySelector("#filtro-categoria");
const dica = document.querySelector("#dica");
const mensagem = document.querySelector("#mensagem");

// 02. CONFIGURAÇÕES E DADOS
const CHAVE_LOCAL_STORAGE = "fintrack:transacoes:v1";

const valorFormato = new Intl.NumberFormat("pt-BR", {
    style: "currency",
    currency: "BRL"
});

const valorCompacto = new Intl.NumberFormat("pt-BR", {
    notation: "compact",
    maximumFractionDigits: 1
});

const percentualFormato = new Intl.NumberFormat("pt-BR", {
    style: "percent",
    maximumFractionDigits: 1
});

const mesFormato = new Intl.DateTimeFormat("pt-BR", {
    month: "long",
    year: "numeric"
});

// Cada categoria tem uma cor fixa, escolhida para se distinguir das demais.
const categorias = {
    salario: { nome: "Salário", cor: "#C04FD8" },
    alimentacao: { nome: "Alimentação", cor: "#0A7CFF" },
    transporte: { nome: "Transporte", cor: "#62BDF7" },
    moradia: { nome: "Moradia", cor: "#2B45B5" },
    lazer: { nome: "Lazer", cor: "#0E9F8E" },
    outros: { nome: "Outros", cor: "#E58A00" }
};

let transacoes = carregarTransacoes();
let mesSelecionado = obterDataAtual().slice(0, 7);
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

function mostrarErro(texto, campo) {
    erroFormulario.textContent = texto;
    campo.focus();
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
    const tipoInformado = formulario.elements.tipo.value;
    const categoriaInformada = categoria.value;
    const dataInformada = data.value;

    if (!descricaoInformada) {
        mostrarErro("Informe uma descrição para a transação.", descricao);
        return;
    }

    if (!Number.isFinite(valorInformado) || valorInformado <= 0) {
        mostrarErro("Informe um valor maior que zero.", valor);
        return;
    }

    if (tipoInformado !== "receita" && tipoInformado !== "despesa") {
        mostrarErro("Selecione o tipo da transação.", formulario.elements.tipo[0]);
        return;
    }

    if (!Object.prototype.hasOwnProperty.call(categorias, categoriaInformada)) {
        mostrarErro("Selecione uma categoria válida.", categoria);
        return;
    }

    if (!/^\d{4}-\d{2}-\d{2}$/.test(dataInformada)) {
        mostrarErro("Informe uma data válida.", data);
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

    // Mostra o mês da nova transação para que ela apareça nos gráficos.
    selecionarMes(dataInformada.slice(0, 7));
    formulario.reset();
    data.value = obterDataAtual();
    janela.close();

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

// 07. COMPONENTES VISUAIS
function criarElemento(tag, classe = "", texto = "") {
    const elemento = document.createElement(tag);
    elemento.className = classe;
    elemento.textContent = texto;
    return elemento;
}

function criarSvg(tag, atributos = {}) {
    const elemento = document.createElementNS("http://www.w3.org/2000/svg", tag);

    Object.entries(atributos).forEach(function ([nome, conteudo]) {
        elemento.setAttribute(nome, conteudo);
    });

    return elemento;
}

function criarIcone(nome) {
    const icone = criarSvg("svg", { class: "icone", "aria-hidden": "true" });
    icone.appendChild(criarSvg("use", { href: `#i-${nome}` }));
    return icone;
}

function nomeCategoria(chave) {
    return categorias[chave]?.nome || chave;
}

// Ícone + descrição + categoria, usado na lista recente e na tabela.
function criarItem(transacao) {
    const item = criarElemento("div", "item");
    const icone = criarElemento("span", "item-icone");
    const texto = criarElemento("div", "item-texto");

    icone.appendChild(criarIcone(categorias[transacao.categoria] ? transacao.categoria : "outros"));
    texto.append(
        criarElemento("strong", "", transacao.descricao),
        criarElemento("small", "", nomeCategoria(transacao.categoria))
    );
    item.append(icone, texto);
    return item;
}

function criarValor(transacao) {
    const ehReceita = transacao.tipo === "receita";
    const texto = `${ehReceita ? "+" : "−"} ${valorFormato.format(transacao.valor)}`;
    return criarElemento("span", `valor-transacao${ehReceita ? " bom" : ""}`, texto);
}

function mostrarDica(texto, x, y) {
    dica.textContent = texto;
    dica.hidden = false;
    const esquerda = Math.min(x + 14, window.innerWidth - dica.offsetWidth - 8);
    dica.style.left = `${Math.max(8, esquerda)}px`;
    dica.style.top = `${Math.max(8, y - dica.offsetHeight - 12)}px`;
}

function esconderDica() {
    dica.hidden = true;
}

function ligarDica(elemento, texto) {
    elemento.addEventListener("pointermove", function (evento) {
        mostrarDica(texto, evento.clientX, evento.clientY);
    });
    elemento.addEventListener("pointerleave", esconderDica);
    elemento.addEventListener("focus", function () {
        if (elemento.matches(":focus-visible")) {
            const area = elemento.getBoundingClientRect();
            mostrarDica(texto, area.left, area.top);
        }
    });
    elemento.addEventListener("blur", esconderDica);
}

// 08. CÁLCULOS
function ordenarPorData(lista) {
    // Inverte antes de ordenar: na mesma data, a última cadastrada vem primeiro.
    return [...lista].reverse().sort(function (a, b) {
        return b.data.localeCompare(a.data);
    });
}

// O período é um mês ("2026-12"); vazio soma todas as transações.
function calcularTotais(periodo = "") {
    const totais = { receitas: 0, despesas: 0 };

    transacoes.forEach(function (transacao) {
        if (transacao.data.startsWith(periodo)) {
            totais[transacao.tipo === "receita" ? "receitas" : "despesas"] += transacao.valor;
        }
    });

    return totais;
}

function somarMeses(mes, quantidade) {
    const [ano, numero] = mes.split("-").map(Number);
    const novaData = new Date(ano, numero - 1 + quantidade, 1);
    return `${novaData.getFullYear()}-${String(novaData.getMonth() + 1).padStart(2, "0")}`;
}

function nomeDoMes(mes) {
    const [ano, numero] = mes.split("-").map(Number);
    const nome = mesFormato.format(new Date(ano, numero - 1, 1));
    return nome[0].toUpperCase() + nome.slice(1);
}

// 09. RESUMO FINANCEIRO
function mostrarVariacao(elemento, atual, anterior, subirEhBom) {
    if (anterior === 0) {
        elemento.textContent = "Sem registros no mês anterior";
        return;
    }

    const variacao = (atual - anterior) / anterior;

    if (Math.abs(variacao) < 0.0005) {
        elemento.textContent = "Igual ao mês anterior";
        return;
    }

    const subiu = variacao > 0;
    const texto = `${subiu ? "↑" : "↓"} ${percentualFormato.format(Math.abs(variacao))}`;
    elemento.replaceChildren(
        criarElemento("b", subiu === subirEhBom ? "bom" : "ruim", texto),
        " vs. mês anterior"
    );
}

function atualizarResumo() {
    const geral = calcularTotais();
    const mes = calcularTotais(mesSelecionado);
    const anterior = calcularTotais(somarMeses(mesSelecionado, -1));
    const saldo = geral.receitas - geral.despesas;
    const resultado = mes.receitas - mes.despesas;

    saldoTotal.textContent = valorFormato.format(saldo);
    saldoTotal.classList.toggle("ruim", saldo < 0);
    document.querySelector("#saldo-nota").textContent = transacoes.length === 1
        ? "1 transação registrada"
        : `${transacoes.length} transações registradas`;

    totalReceitas.textContent = valorFormato.format(mes.receitas);
    totalDespesas.textContent = valorFormato.format(mes.despesas);
    mostrarVariacao(document.querySelector("#receitas-nota"), mes.receitas, anterior.receitas, true);
    mostrarVariacao(document.querySelector("#despesas-nota"), mes.despesas, anterior.despesas, false);

    resultadoMes.textContent = valorFormato.format(resultado);
    resultadoMes.classList.toggle("ruim", resultado < 0);

    let nota = "Receitas menos despesas";

    if (resultado < 0) {
        nota = "Você gastou mais do que recebeu";
    } else if (mes.receitas > 0) {
        nota = `${percentualFormato.format(resultado / mes.receitas)} das receitas sobraram`;
    }

    document.querySelector("#resultado-nota").textContent = nota;
}

// 10. GRÁFICO DE GASTOS POR CATEGORIA
function desenharCategorias() {
    const somas = {};

    transacoes.forEach(function (transacao) {
        if (transacao.tipo === "despesa" && transacao.data.startsWith(mesSelecionado)) {
            const chave = categorias[transacao.categoria] ? transacao.categoria : "outros";
            somas[chave] = (somas[chave] || 0) + transacao.valor;
        }
    });

    const itens = Object.entries(somas).sort(function (a, b) {
        return b[1] - a[1];
    });
    const total = itens.reduce(function (soma, item) {
        return soma + item[1];
    }, 0);

    graficoCategorias.replaceChildren();
    listaCategorias.replaceChildren();

    if (total === 0) {
        graficoCategorias.appendChild(criarElemento("p", "vazio", "Nenhuma despesa neste mês."));
        return;
    }

    const svg = criarSvg("svg", {
        viewBox: "0 0 200 200",
        role: "img",
        "aria-label": "Pizza de gastos por categoria. Os valores estão na lista a seguir."
    });
    let inicio = 0;

    function ponto(fracao) {
        const angulo = fracao * 2 * Math.PI - Math.PI / 2;
        return `${100 + 98 * Math.cos(angulo)} ${100 + 98 * Math.sin(angulo)}`;
    }

    itens.forEach(function ([chave, soma]) {
        const { nome, cor } = categorias[chave];
        const parte = soma / total;
        const fatia = itens.length === 1
            ? criarSvg("circle", { cx: 100, cy: 100, r: 98, fill: cor })
            : criarSvg("path", {
                d: `M100 100 L${ponto(inicio)} A98 98 0 ${parte > 0.5 ? 1 : 0} 1 ${ponto(inicio + parte)} Z`,
                fill: cor
            });

        ligarDica(fatia, `${valorFormato.format(soma)}\n${nome}`);
        svg.appendChild(fatia);
        inicio += parte;

        const linha = document.createElement("li");
        const marcador = document.createElement("i");
        marcador.style.background = cor;
        linha.append(
            marcador,
            nome,
            criarElemento("span", "", valorFormato.format(soma)),
            criarElemento("b", "", `${Math.round(parte * 100)}%`)
        );
        listaCategorias.appendChild(linha);
    });

    graficoCategorias.appendChild(svg);
}

// 11. GRÁFICO DE RECEITAS E DESPESAS POR MÊS
function arredondarEscala(maximo) {
    const base = 10 ** Math.floor(Math.log10(maximo));
    return [1, 1.5, 2, 3, 4, 5, 6, 8, 10].find(function (passo) {
        return passo * base >= maximo;
    }) * base;
}

// Barra com cantos arredondados só na ponta oposta à linha do zero.
function caminhoBarra(x, zero, largura, altura, direcao) {
    const raio = Math.min(5, altura, largura / 2);
    const ponta = zero + direcao * altura;
    return `M${x} ${zero} V${ponta - direcao * raio} Q${x} ${ponta} ${x + raio} ${ponta}`
        + ` H${x + largura - raio} Q${x + largura} ${ponta} ${x + largura} ${ponta - direcao * raio} V${zero} Z`;
}

function desenharGraficoMensal() {
    const largura = graficoMensal.clientWidth;

    if (largura === 0) {
        return; // A tela está oculta.
    }

    const ano = mesSelecionado.slice(0, 4);
    const meses = Array.from({ length: 12 }, function (_, indice) {
        const chave = `${ano}-${String(indice + 1).padStart(2, "0")}`;
        return { chave, ...calcularTotais(chave) };
    });
    const maximo = Math.max(...meses.flatMap(function (mes) {
        return [mes.receitas, mes.despesas];
    }));
    const tinhaFoco = graficoMensal.contains(document.activeElement);

    document.querySelector("#titulo-estatisticas").textContent = `Receitas e despesas em ${ano}`;
    graficoMensal.replaceChildren();

    if (maximo === 0) {
        graficoMensal.appendChild(criarElemento("p", "vazio", `Nenhuma transação em ${ano}.`));
        return;
    }

    const altura = 260;
    const margem = 46;
    const topo = 10;
    const base = altura - 30;
    const zero = (topo + base) / 2;
    const escala = arredondarEscala(maximo);
    const faixa = (largura - margem) / 12;
    const larguraBarra = Math.min(22, faixa * 0.62);
    const svg = criarSvg("svg", {
        width: largura,
        height: altura,
        role: "group",
        "aria-label": `Receitas e despesas por mês em ${ano}`
    });

    meses.forEach(function (mes, indice) {
        const x = margem + faixa * indice;
        const nome = nomeDoMes(mes.chave);
        const receitas = valorFormato.format(mes.receitas);
        const despesas = valorFormato.format(mes.despesas);
        const grupo = criarSvg("g", {
            class: "mes",
            role: "button",
            tabindex: 0,
            "data-mes": mes.chave,
            "aria-pressed": mes.chave === mesSelecionado,
            "aria-label": `${nome}: receitas ${receitas}, despesas ${despesas}`
        });

        grupo.appendChild(criarSvg("rect", {
            class: "area", x: x + 1, y: 1, width: faixa - 2, height: altura - 2, rx: 8
        }));

        [["receita", mes.receitas, -1], ["despesa", mes.despesas, 1]].forEach(function ([classe, total, direcao]) {
            if (total > 0) {
                const tamanho = Math.max(2, (total / escala) * (zero - topo) - 1);
                const xBarra = x + (faixa - larguraBarra) / 2;
                const d = caminhoBarra(xBarra, zero + direcao, larguraBarra, tamanho, direcao);
                grupo.appendChild(criarSvg("path", { class: classe, d }));
            }
        });

        const rotulo = criarSvg("text", { x: x + faixa / 2, y: altura - 10, "text-anchor": "middle" });
        rotulo.textContent = faixa < 32 ? nome[0] : nome.slice(0, 3);
        grupo.appendChild(rotulo);
        ligarDica(grupo, `${nome}\nReceitas: ${receitas}\nDespesas: ${despesas}`);
        svg.appendChild(grupo);
    });

    [[topo, escala], [zero, 0], [base, escala]].forEach(function ([y, total]) {
        const linha = criarSvg("line", { x1: margem, x2: largura, y1: y, y2: y, "pointer-events": "none" });
        const rotulo = criarSvg("text", { x: margem - 8, y: y + 4, "text-anchor": "end" });
        linha.classList.toggle("linha-zero", total === 0);
        rotulo.textContent = valorCompacto.format(total);
        svg.append(linha, rotulo);
    });

    graficoMensal.appendChild(svg);

    if (tinhaFoco) {
        svg.querySelector('[aria-pressed="true"]').focus();
    }
}

// 12. LISTA RECENTE E TABELA COMPLETA
function renderizarRecentes() {
    listaRecentes.replaceChildren();

    if (transacoes.length === 0) {
        listaRecentes.appendChild(criarElemento("li", "vazio", "Nenhuma transação ainda. Adicione a primeira para começar."));
        return;
    }

    ordenarPorData(transacoes).slice(0, 5).forEach(function (transacao) {
        const linha = document.createElement("li");
        const item = criarItem(transacao);
        const fim = criarElemento("div", "item-fim");

        fim.append(criarValor(transacao), criarElemento("small", "", formatarData(transacao.data)));
        item.appendChild(fim);
        linha.appendChild(item);
        listaRecentes.appendChild(linha);
    });
}

// Ignora acentos e maiúsculas: "salario" encontra "Salário".
function normalizar(texto) {
    return texto.normalize("NFD").replace(/\p{Diacritic}/gu, "").toLowerCase();
}

function renderizarTabela() {
    const termo = normalizar(busca.value.trim());
    const visiveis = ordenarPorData(transacoes).filter(function (transacao) {
        return (!filtroTipo.value || transacao.tipo === filtroTipo.value)
            && (!filtroCategoria.value || transacao.categoria === filtroCategoria.value)
            && normalizar(`${transacao.descricao} ${nomeCategoria(transacao.categoria)}`).includes(termo);
    });

    contagem.textContent = `${visiveis.length} de ${transacoes.length} · mais recentes primeiro`;
    tabelaTransacoes.replaceChildren();

    if (visiveis.length === 0) {
        const linha = criarElemento("tr", "linha-vazia");
        const celula = criarElemento("td", "vazio", transacoes.length === 0
            ? "Nenhuma transação cadastrada. Adicione sua primeira movimentação."
            : "Nenhuma transação encontrada com essa busca e esses filtros.");
        celula.colSpan = 5;
        linha.appendChild(celula);
        tabelaTransacoes.appendChild(linha);
        return;
    }

    visiveis.forEach(function (transacao) {
        const linha = document.createElement("tr");
        const celulaDescricao = document.createElement("td");
        const celulaValor = criarElemento("td", "numero");
        const celulaAcoes = document.createElement("td");
        const botao = criarElemento("button", "botao-excluir");

        celulaDescricao.appendChild(criarItem(transacao));
        celulaValor.appendChild(criarValor(transacao));

        botao.type = "button";
        botao.dataset.id = transacao.id;
        botao.setAttribute("aria-label", `Excluir a transação ${transacao.descricao}`);
        botao.appendChild(criarIcone("lixeira"));
        celulaAcoes.appendChild(botao);

        linha.append(
            celulaDescricao,
            criarElemento("td", "", transacao.tipo === "receita" ? "Receita" : "Despesa"),
            criarElemento("td", "", formatarData(transacao.data)),
            celulaValor,
            celulaAcoes
        );
        tabelaTransacoes.appendChild(linha);
    });
}

// 13. ATUALIZAÇÃO GERAL E NAVEGAÇÃO
function renderizarAplicacao() {
    esconderDica();
    document.querySelector("#mes-atual").textContent = nomeDoMes(mesSelecionado);
    atualizarResumo();
    desenharCategorias();
    desenharGraficoMensal();
    renderizarRecentes();
    renderizarTabela();
}

function selecionarMes(mes) {
    mesSelecionado = mes;
    renderizarAplicacao();
}

function mostrarTela() {
    const tela = location.hash === "#transacoes" ? "transacoes" : "visao-geral";

    document.querySelectorAll("[data-tela]").forEach(function (elemento) {
        elemento.hidden = elemento.dataset.tela !== tela;
    });

    document.querySelectorAll(".menu a").forEach(function (link) {
        if (link.hash === `#${tela}`) {
            link.setAttribute("aria-current", "page");
        } else {
            link.removeAttribute("aria-current");
        }
    });

    esconderDica();
    window.scrollTo(0, 0);
    desenharGraficoMensal();
}

// 14. EVENTOS
formulario.addEventListener("submit", cadastrarTransacao);

document.querySelectorAll("[data-abrir-formulario]").forEach(function (botao) {
    botao.addEventListener("click", function () {
        erroFormulario.textContent = "";
        janela.showModal();
    });
});

document.querySelector("#fechar-formulario").addEventListener("click", function () {
    janela.close();
});

tabelaTransacoes.addEventListener("click", function (evento) {
    const botao = evento.target.closest("button[data-id]");

    if (botao) {
        excluirTransacao(botao.dataset.id);
    }
});

graficoMensal.addEventListener("click", function (evento) {
    const mes = evento.target.closest("[data-mes]");

    if (mes) {
        selecionarMes(mes.dataset.mes);
    }
});

graficoMensal.addEventListener("keydown", function (evento) {
    const mes = evento.target.closest("[data-mes]");

    if (mes && (evento.key === "Enter" || evento.key === " ")) {
        evento.preventDefault();
        selecionarMes(mes.dataset.mes);
    }
});

document.querySelector("#mes-anterior").addEventListener("click", function () {
    selecionarMes(somarMeses(mesSelecionado, -1));
});

document.querySelector("#mes-seguinte").addEventListener("click", function () {
    selecionarMes(somarMeses(mesSelecionado, 1));
});

busca.addEventListener("input", function () {
    if (busca.value && location.hash !== "#transacoes") {
        location.hash = "transacoes";
    }

    renderizarTabela();
});

filtroTipo.addEventListener("change", renderizarTabela);
filtroCategoria.addEventListener("change", renderizarTabela);
window.addEventListener("hashchange", mostrarTela);
window.addEventListener("resize", desenharGraficoMensal);

// 15. INICIALIZAÇÃO
Object.entries(categorias).forEach(function ([chave, { nome }]) {
    categoria.add(new Option(nome, chave));
    filtroCategoria.add(new Option(nome, chave));
});

data.value = obterDataAtual();
renderizarAplicacao();
mostrarTela();
