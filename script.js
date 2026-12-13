const transacoes = [];
const formulario = document.querySelector(".nova-transacao form");
const descricao = document.querySelector("#descricao");
const valor = document.querySelector("#valor");
const tipo = document.querySelector("#tipo");
const categoria = document.querySelector("#categoria");
const data = document.querySelector("#data");

const saldoTotal = document.querySelector(".saldo p");
const totalReceitas = document.querySelector(".receita p");
const totalDespesas = document.querySelector(".despesa p");
const tabelaTransacoes = document.querySelector(".historico-transacoes tbody");
const valorFormato = Intl.NumberFormat("pt-BR", {
    style: 'currency',
    currency: 'BRL',
});


formulario.addEventListener("submit", function (event) {
    event.preventDefault();
    const transacao = {
        id: Date.now(),
        descricao: descricao.value,
        valor: Number(valor.value),
        tipo: tipo.value,
        categoria: categoria.value,
        data: new Date(data.value)
    };

    transacoes.push(transacao);

    const linha = document.createElement("tr");
    const coluna = document.createElement("td");
    const coluna2 = document.createElement("td");
    const coluna3 = document.createElement("td");
    const coluna4 = document.createElement("td");
    const coluna5 = document.createElement("td");
    const coluna6 = document.createElement("td");
    const botao = document.createElement("button");

    coluna.textContent = transacao.descricao;
    coluna2.textContent = transacao.categoria;
    coluna3.textContent = transacao.tipo;
    coluna4.textContent = transacao.data.toLocaleDateString("pt-BR");
    coluna5.textContent = valorFormato.format(transacao.valor);
    botao.textContent = "Excluir";

    botao.classList.add("exclusao");
    botao.dataset.id = Number(transacao.id);

    botao.addEventListener("click", function (clique) {
        if (clique.target.classList.contains("exclusao")) {
            const id = Number(clique.target.dataset.id);
            console.log("Excluir item:", id);
        }
    });

    if (transacao.tipo === "receita") {
        coluna3.classList.add("positivo");
        coluna5.classList.add("positivo");
        coluna5.textContent = `+ ${valorFormato.format(transacao.valor)}`;
    } else {
        coluna3.classList.add("negativo");
        coluna5.classList.add("negativo");
        coluna5.textContent = `- ${valorFormato.format(transacao.valor)}`;
    }



    linha.appendChild(coluna);
    linha.appendChild(coluna2);
    linha.appendChild(coluna3);
    linha.appendChild(coluna4);
    linha.appendChild(coluna5);
    linha.appendChild(coluna6);
    coluna6.appendChild(botao);
    tabelaTransacoes.appendChild(linha);

    transacoes.forEach(function (transacao) {
        console.log(transacao.descricao);
    });

});
