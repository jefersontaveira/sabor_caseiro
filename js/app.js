// js/app.js

// Estado Global do Pedido
let pedido = {
    tamanho: '',
    preco: 0,
    pratos: [], // Substituiu cremes
    acompanhamentos: [],
    cliente: { nome: '', endereco: '', pagamento: '' }
};

let currentStep = 1;

// Inicialização
document.addEventListener('DOMContentLoaded', () => {
    carregarItensMenu();
});

/**
 * Carrega e renderiza os itens vindos da API
 */
async function carregarItensMenu() {
    const itens = await fetchMenuData();
    const containerPratos = document.getElementById('list-pratos'); // Era list-cremes
    const containerAcomp = document.getElementById('list-acompanhamentos');

    itens.forEach(item => {
        if (item.disponivel && item.disponivel.trim().toLowerCase() === 'sim') {
            const card = document.createElement('div');
            card.className = 'item-card';
            card.innerHTML = `<span>${item.nome}</span>`;
            card.onclick = () => toggleSelecaoItem(item, card);

            if (item.categoria?.toLowerCase() === 'prato') {
                containerPratos.appendChild(card);
            } else {
                containerAcomp.appendChild(card);
            }
        }
    });
}

/**
 * Gerencia a seleção de itens e respeita os limites
 */
function toggleSelecaoItem(item, element) {
    const regra = REGRAS_NEGOCIO[pedido.tamanho];
    const isPrato = item.categoria.toLowerCase() === 'prato';
    
    const lista = isPrato ? pedido.pratos : pedido.acompanhamentos;
    const limite = isPrato ? regra.limitePrato : regra.limiteAcomp;

    const index = lista.indexOf(item.nome);

    if (index > -1) {
        lista.splice(index, 1);
        element.classList.remove('selected');
    } else {
        if (lista.length < limite) {
            lista.push(item.nome);
            element.classList.add('selected');
        } else {
            showNotification(`Limite de ${limite} ${isPrato ? 'pratos (carnes)' : 'acompanhamentos'} atingido!`);
        }
    }
    atualizarContador();
}

/**
 * Avança para o próximo passo/modal
 */
function selectSize(tamanho, preco) {
    console.log("Tamanho selecionado:", tamanho);
    pedido.tamanho = tamanho;
    pedido.preco = preco;
    nextStep();
}

function nextStep() {
    // Se o usuário estiver no passo 3 e clicar em próximo, gera o resumo antes de mudar
    if (currentStep === 3) {
        if (!validarFormulario()) return; // Valida se os campos de endereço estão preenchidos
        gerarResumo();
    }

    // Se estiver no passo 4 e clicar em próximo, aí sim finaliza o pedido
    if (currentStep === 4) {
        finalizarPedido();
        return;
    }

    document.getElementById(`step-${currentStep}`).classList.remove('active');
    currentStep++;
    document.getElementById(`step-${currentStep}`).classList.add('active');
    document.getElementById('bottom-nav').classList.remove('hidden');
    atualizarContador();
}

function prevStep() {
    document.getElementById(`step-${currentStep}`).classList.remove('active');
    currentStep--;
    document.getElementById(`step-${currentStep}`).classList.add('active');
    if (currentStep === 1) document.getElementById('bottom-nav').classList.add('hidden');
}

function atualizarContador() {
    const totalItens = pedido.pratos.length + pedido.acompanhamentos.length;
    // Mudado para exibir apenas as contagens totais, sem o "/" já que o limite é infinito por enquanto
    document.getElementById('selection-counter').innerText = 
        `${totalItens} Selecionados (Pratos: ${pedido.pratos.length} | Acomps: ${pedido.acompanhamentos.length})`;
}

/**
 * Monta a mensagem e envia para o WhatsApp
 */
function finalizarPedido() {
    const nome = document.getElementById('nome').value;
    const rua = document.getElementById('rua').value;
    const numero = document.getElementById('numero').value;
    const bairro = document.getElementById('bairro').value;
    const complemento = document.getElementById('complemento').value;
    const observacoes = document.getElementById('observacoes').value; // Captura observação
    const pagamento = document.getElementById('pagamento').value;
    const troco = document.getElementById('troco').value;

    if (!nome || !rua || !numero || !bairro || !pagamento) {
        showNotification("Preencha os campos obrigatórios!");
        return;
    }

    // Endereço e Pagamento detalhados
    let enderecoCompleto = `${rua}, Nº ${numero} - ${bairro}`;
    if (complemento) enderecoCompleto += ` (${complemento})`;

    let detalhesPagamento = `*Pagamento:* ${pagamento}`;
    if (pagamento === 'Dinheiro' && troco) {
        detalhesPagamento += ` (Troco para R$ ${troco})`;
    }

    // Formatação da Observação (só aparece se houver texto)
    let textoObs = observacoes ? `%0A*Observações:* ${observacoes}` : "";

    const msg = `*NOVO PEDIDO - SABOR CASEIRO* 🍛%0A%0A` +
                `*Tamanho:* Marmita ${pedido.tamanho} (R$ ${pedido.preco},00)%0A` +
                `*Pratos (Carnes):* ${pedido.pratos.join(', ')}%0A` +
                `*Acompanhamentos:* ${pedido.acompanhamentos.join(', ')}%0A%0A` +
                `*Cliente:* ${nome}%0A` +
                `*Endereço:* ${enderecoCompleto}${textoObs}%0A%0A` + 
                `${detalhesPagamento}`;

    // Atualizado com o número da imagem "Site de Quentinha": (85) 98938-2459
    const phone = "5585989382459"; 
    window.open(`https://wa.me/${phone}?text=${msg}`, '_blank');
}

// Função para mostrar a mensagem de limite/erros
function showNotification(message) {
    const toast = document.getElementById('toast');
    toast.innerText = message;
    toast.classList.remove('hidden');

    // Esconde a mensagem automaticamente após 3 segundos
    setTimeout(() => {
        toast.classList.add('hidden');
    }, 3000);
}

// Função para mostrar/esconder campo de troco
function toggleTroco() {
    const pagamento = document.getElementById('pagamento').value;
    const campoTroco = document.getElementById('campo-troco');
    
    if (pagamento === 'Dinheiro') {
        campoTroco.classList.add('show');
    } else {
        campoTroco.classList.remove('show');
        document.getElementById('troco').value = ''; // Limpa o valor se mudar de ideia
    }
}

function validarFormulario() {
    const campos = ['nome', 'rua', 'numero', 'bairro', 'pagamento'];
    for (let id of campos) {
        if (!document.getElementById(id).value) {
            showNotification("Por favor, preencha todos os campos obrigatórios!");
            return false;
        }
    }
    return true;
}

function gerarResumo() {
    const nome = document.getElementById('nome').value;
    const rua = document.getElementById('rua').value;
    const numero = document.getElementById('numero').value;
    const bairro = document.getElementById('bairro').value;
    const pagamento = document.getElementById('pagamento').value;
    const obs = document.getElementById('observacoes').value;
    const troco = document.getElementById('troco').value;

    const container = document.getElementById('resumo-container');
    
    container.innerHTML = `
        <h3>Itens Escolhidos</h3>
        <div class="resumo-item"><strong>Tamanho:</strong> Marmita ${pedido.tamanho}</div>
        <div class="resumo-item"><strong>Pratos (Carnes):</strong> ${pedido.pratos.join(', ') || 'Nenhum'}</div>
        <div class="resumo-item"><strong>Acompanhamentos:</strong> ${pedido.acompanhamentos.join(', ') || 'Nenhum'}</div>
        
        <h3>Entrega e Pagamento</h3>
        <div class="resumo-item"><strong>Cliente:</strong> ${nome}</div>
        <div class="resumo-item"><strong>Endereço:</strong> ${rua}, ${numero} - ${bairro}</div>
        <div class="resumo-item"><strong>Pagamento:</strong> ${pagamento} ${troco ? `(Troco p/ R$ ${troco})` : ''}</div>
        ${obs ? `<div class="resumo-item"><strong>Obs:</strong> ${obs}</div>` : ''}
        
        <div class="resumo-total">TOTAL: R$ ${pedido.preco.toFixed(2).replace('.', ',')}</div>
    `;
}