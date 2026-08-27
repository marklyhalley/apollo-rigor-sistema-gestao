import { largerSizes } from './constants';

// duas faixas de datas se sobrepõem?
export function overlaps(aStart, aEnd, bStart, bEnd) {
  if (!aStart || !aEnd || !bStart || !bEnd) return false;
  return aStart <= bEnd && bStart <= aEnd;
}

// transações de locação ativas (não devolvidas) que reservam um pid em um período
export function reservasAtivas(pid, retirada, devolucao, trans, ignoreTransId = null) {
  return trans.filter((t) => {
    if (t.id === ignoreTransId) return false;
    if (t.devolvido !== false) return false; // só locações em aberto (venda tem devolvido=null)
    if (t.tipo === 'locacao_avulsa') {
      return t.pid === pid && overlaps(retirada, devolucao, t.retirada, t.devolucao);
    }
    if (t.tipo === 'locacao_padronizada') {
      return (t.integrantes || []).some((i) => i.pid === pid && !i.devolvido) &&
        overlaps(retirada, devolucao, t.retirada, t.devolucao);
    }
    return false;
  }).length;
}

// quantas unidades de um item estão em ajuste (fora de circulação) agora
export function qtdEmAjuste(pid, ajustes) {
  return ajustes.filter((a) => a.pid === pid && a.status !== 'Concluído').length;
}

// disponibilidade real de um item específico (por id) num período
export function checkDisponibilidade(peca, retirada, devolucao, trans, ajustes, ignoreTransId = null) {
  if (!peca) return { disponivel: false, qtdLivre: 0, motivo: 'Peça não encontrada.' };
  const reservado = reservasAtivas(peca.id, retirada, devolucao, trans, ignoreTransId);
  const ajuste    = qtdEmAjuste(peca.id, ajustes);
  const livre     = peca.qtd - reservado - ajuste;
  return {
    disponivel: livre > 0,
    qtdLivre: Math.max(0, livre),
    motivo: livre > 0 ? '' : 'Quantidade esgotada para as datas selecionadas.',
  };
}

// status calculado do item (Módulo 4): considera reservas ATIVAS hoje (não datadas) + ajustes
export function computeStatus(peca, trans, ajustes) {
  if (peca.statusManual === 'Indisponível') return 'Indisponível';
  if (peca.statusManual === 'Vendido' && peca.qtd === 0) return 'Vendido';
  const hoje = new Date().toISOString().slice(0, 10);
  const alugadoAgora = trans.filter((t) => {
    if (t.devolvido !== false) return false;
    if (t.tipo === 'locacao_avulsa') return t.pid === peca.id;
    if (t.tipo === 'locacao_padronizada') return (t.integrantes || []).some((i) => i.pid === peca.id && !i.devolvido);
    return false;
  }).length;
  const ajuste = qtdEmAjuste(peca.id, ajustes);
  const livre  = peca.qtd - alugadoAgora - ajuste;

  if (peca.qtd === 0) return 'Indisponível';
  if (livre > 0)      return 'Disponível';
  if (ajuste > 0 && alugadoAgora === 0) return 'Em Ajuste';
  if (alugadoAgora > 0) return 'Alugado';
  return 'Indisponível';
}

export function contagemEstoque(peca, trans, ajustes) {
  const alugado = trans.filter((t) => {
    if (t.devolvido !== false) return false;
    if (t.tipo === 'locacao_avulsa') return t.pid === peca.id;
    if (t.tipo === 'locacao_padronizada') return (t.integrantes || []).some((i) => i.pid === peca.id && !i.devolvido);
    return false;
  }).length;
  const ajuste = qtdEmAjuste(peca.id, ajustes);
  const disponivel = Math.max(0, peca.qtd - alugado - ajuste);
  return { total: peca.qtd, alugado, ajuste, disponivel };
}

// Módulo 5 — flexibilidade de tamanho:
// procura, entre peças do mesmo modelo (nome+cor), o tamanho pedido; se esgotado,
// procura o próximo tamanho maior disponível e sinaliza necessidade de ajuste.
export function buscarPecaComFlexibilidade(pecas, nome, cor, tamDesejado, retirada, devolucao, trans, ajustes) {
  const candidatas = pecas.filter((p) => p.nome === nome && p.cor === cor);

  const exata = candidatas.find((p) => p.tam === tamDesejado);
  if (exata) {
    const disp = checkDisponibilidade(exata, retirada, devolucao, trans, ajustes);
    if (disp.disponivel) return { peca: exata, precisaAjuste: false, disponivel: true };
  }

  for (const tamMaior of largerSizes(tamDesejado)) {
    const alt = candidatas.find((p) => p.tam === tamMaior);
    if (!alt) continue;
    const disp = checkDisponibilidade(alt, retirada, devolucao, trans, ajustes);
    if (disp.disponivel) return { peca: alt, precisaAjuste: true, disponivel: true };
  }

  return { peca: exata || null, precisaAjuste: false, disponivel: false };
}
