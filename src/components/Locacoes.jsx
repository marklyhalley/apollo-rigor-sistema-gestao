import { useState, useMemo } from 'react';
import { C, fmt, fmtDate, CONTRATO_MAP, TAM_OPTIONS } from '../constants';
import { computeStatus, buscarPecaComFlexibilidade, checkDisponibilidade } from '../logic';
import { Card, SectionTitle, TH, TD, Inp, Sel, BtnGold, BtnOut, Badge, Chip, Alert } from './UI';

let _transId = 5;
let _ajusteId = 2;

const PAPEIS = ['Noivo(a)', 'Padrinho', 'Madrinha', 'Pai', 'Mãe', 'Convidado'];

function TipoBadge({ tipo }) {
  const map = {
    venda:               { label: 'Venda',                color: '#4ADE80' },
    locacao_avulsa:      { label: 'Locação Avulsa',        color: '#FBB040' },
    locacao_padronizada: { label: 'Locação Padronizada',   color: '#60A5FA' },
  };
  const m = map[tipo];
  return <Chip color={m.color}>{m.label}</Chip>;
}

// ── Aba: Histórico ───────────────────────────────────────────
function Historico({ pecas, trans, onAvancarContrato }) {
  const fat = trans.reduce((s, t) => s + t.valor, 0);
  return (
    <div>
      <div style={{
        background: C.card, border: `1px solid ${C.goldDim}`, borderRadius: 10,
        padding: '14px 20px', marginBottom: 18, display: 'flex', justifyContent: 'space-between', alignItems: 'center',
      }}>
        <p style={{ margin: 0, color: C.textSub, fontSize: 10, fontWeight: 700, letterSpacing: '0.1em' }}>FATURAMENTO TOTAL (VENDAS + LOCAÇÕES)</p>
        <p style={{ margin: 0, color: C.goldText, fontSize: 26, fontWeight: 700 }}>R$ {fmt(fat)}</p>
      </div>
      <Card>
        {trans.length === 0 ? <p style={{ color: C.textSub, fontSize: 13 }}>Nenhuma transação registrada.</p> : (
          <table style={{ width: '100%', borderCollapse: 'collapse', fontSize: 13 }}>
            <thead>
              <tr><TH>Cliente / Evento</TH><TH>Tipo</TH><TH>Item(ns)</TH><TH>Retirada</TH><TH>Devolução</TH><TH>Valor</TH><TH>Contrato</TH><TH></TH></tr>
            </thead>
            <tbody>
              {[...trans].reverse().map((t) => {
                const itens = t.tipo === 'locacao_padronizada'
                  ? (t.integrantes || []).map((i) => pecas.find((p) => p.id === i.pid)?.nome).filter(Boolean).join(', ')
                  : pecas.find((p) => p.id === t.pid)?.nome || '—';
                const precisaContrato = t.tipo !== 'venda';
                return (
                  <tr key={t.id}>
                    <TD>
                      <span style={{ color: C.text, fontWeight: 500 }}>{t.cliente}</span>
                      {t.tipo === 'locacao_padronizada' && <p style={{ margin: '2px 0 0', fontSize: 11, color: C.textSub }}>{t.noivos} · evento {fmtDate(t.dataEvento)}</p>}
                    </TD>
                    <TD><TipoBadge tipo={t.tipo} /></TD>
                    <TD><span style={{ color: C.textSub, fontSize: 12 }}>{itens}</span></TD>
                    <TD><span style={{ color: C.textSub, fontSize: 12 }}>{fmtDate(t.retirada)}</span></TD>
                    <TD><span style={{ color: C.textSub, fontSize: 12 }}>{fmtDate(t.devolucao)}</span></TD>
                    <TD><span style={{ color: C.goldText, fontWeight: 500 }}>R$ {fmt(t.valor)}</span></TD>
                    <TD>{precisaContrato ? <Badge label={t.contrato} map={CONTRATO_MAP} /> : <span style={{ color: C.textSub, fontSize: 11 }}>—</span>}</TD>
                    <TD>
                      {precisaContrato && t.contrato !== 'Confirmado' && (
                        <BtnOut color="#60A5FA" onClick={() => onAvancarContrato(t.id)}>
                          {t.contrato === 'Rascunho' ? 'Loja assina' : 'Simular assinatura do cliente'}
                        </BtnOut>
                      )}
                    </TD>
                  </tr>
                );
              })}
            </tbody>
          </table>
        )}
      </Card>
    </div>
  );
}

// ── Aba: Venda Avulsa ────────────────────────────────────────
function VendaAvulsa({ pecas, trans, ajustes, registrarVenda }) {
  const disponiveis = pecas.filter((p) => computeStatus(p, trans, ajustes) === 'Disponível');
  const EMPTY = { pid: '', cliente: '', tel: '', documento: '', valor: '' };
  const [f, setF] = useState(EMPTY);

  const pecaSel = pecas.find((p) => p.id === Number(f.pid));

  const submit = () => {
    if (!f.pid || !f.cliente || !f.valor) return;
    registrarVenda({ ...f, pid: Number(f.pid), valor: Number(f.valor) });
    setF(EMPTY);
  };

  return (
    <Card style={{ borderColor: C.goldDim }}>
      <SectionTitle>VENDA AVULSA — REGISTRO DIRETO DE VENDA DO ESTOQUE</SectionTitle>
      <div style={{ display: 'grid', gridTemplateColumns: '1fr 1fr', gap: '0 14px' }}>
        <Sel label="Peça (disponíveis em estoque)" value={f.pid} onChange={(e) => setF((x) => ({ ...x, pid: e.target.value, valor: pecas.find(p=>p.id===Number(e.target.value))?.venda ?? '' }))}
          options={disponiveis.map((p) => ({ value: p.id, label: `${p.nome} (${p.tam} — ${p.cor})` }))} />
        <Inp label="Nome do Cliente" value={f.cliente} onChange={(e) => setF((x) => ({ ...x, cliente: e.target.value }))} placeholder="Nome completo" />
        <Inp label="Telefone" value={f.tel} onChange={(e) => setF((x) => ({ ...x, tel: e.target.value }))} placeholder="(11) 99999-9999" />
        <Inp label="Documento (CPF)" value={f.documento} onChange={(e) => setF((x) => ({ ...x, documento: e.target.value }))} placeholder="000.000.000-00" />
        <Inp label="Valor da Venda (R$)" type="number" value={f.valor} onChange={(e) => setF((x) => ({ ...x, valor: e.target.value }))} placeholder="0,00" />
      </div>
      <BtnGold onClick={submit}>Confirmar Venda</BtnGold>
    </Card>
  );
}

// ── Aba: Locação Avulsa ──────────────────────────────────────
function LocacaoAvulsa({ pecas, trans, ajustes, registrarLocacao }) {
  const modelos = useMemo(() => {
    const seen = new Set();
    return pecas.filter((p) => {
      const k = `${p.nome}|${p.cor}`;
      if (seen.has(k)) return false;
      seen.add(k); return true;
    });
  }, [pecas]);

  const EMPTY = { modeloKey: '', tam: '', cliente: '', tel: '', documento: '', retirada: '', devolucao: '', valor: '' };
  const [f, setF] = useState(EMPTY);
  const [resultado, setResultado] = useState(null);

  const modeloSel = modelos.find((p) => `${p.nome}|${p.cor}` === f.modeloKey);

  const verificar = () => {
    if (!modeloSel || !f.tam || !f.retirada || !f.devolucao) {
      setResultado({ erro: 'Preencha peça, tamanho e datas para checar a agenda.' });
      return;
    }
    const r = buscarPecaComFlexibilidade(pecas, modeloSel.nome, modeloSel.cor, f.tam, f.retirada, f.devolucao, trans, ajustes);
    if (!r.disponivel) {
      setResultado({ erro: `Indisponibilidade: "${modeloSel.nome}" (${modeloSel.cor}) tamanho ${f.tam} está esgotado para o período de ${fmtDate(f.retirada)} a ${fmtDate(f.devolucao)}, mesmo considerando tamanhos maiores.` });
      return;
    }
    setResultado(r);
  };

  const confirmar = () => {
    if (!resultado?.disponivel || !f.cliente || !f.valor) return;
    registrarLocacao({
      pid: resultado.peca.id, tamPedido: f.tam, tamEntregue: resultado.peca.tam, precisaAjuste: resultado.precisaAjuste,
      cliente: f.cliente, tel: f.tel, documento: f.documento,
      retirada: f.retirada, devolucao: f.devolucao, valor: Number(f.valor),
    });
    setF(EMPTY); setResultado(null);
  };

  return (
    <Card style={{ borderColor: C.goldDim }}>
      <SectionTitle>LOCAÇÃO AVULSA — ALUGUEL INDIVIDUAL DE PEÇA</SectionTitle>
      <div style={{ display: 'grid', gridTemplateColumns: '1fr 1fr', gap: '0 14px' }}>
        <Sel label="Peça (modelo + cor)" value={f.modeloKey} onChange={(e) => { setF((x) => ({ ...x, modeloKey: e.target.value, valor: modelos.find(p=>`${p.nome}|${p.cor}`===e.target.value)?.aluguel ?? '' })); setResultado(null); }}
          options={modelos.map((p) => ({ value: `${p.nome}|${p.cor}`, label: `${p.nome} — ${p.cor}` }))} />
        <Sel label="Tamanho desejado" value={f.tam} onChange={(e) => { setF((x) => ({ ...x, tam: e.target.value })); setResultado(null); }} options={TAM_OPTIONS} />
        <Inp label="Data de Retirada" type="date" value={f.retirada} onChange={(e) => { setF((x) => ({ ...x, retirada: e.target.value })); setResultado(null); }} />
        <Inp label="Data Prevista de Devolução" type="date" value={f.devolucao} onChange={(e) => { setF((x) => ({ ...x, devolucao: e.target.value })); setResultado(null); }} />
        <Inp label="Nome do Cliente" value={f.cliente} onChange={(e) => setF((x) => ({ ...x, cliente: e.target.value }))} placeholder="Nome completo" />
        <Inp label="Telefone" value={f.tel} onChange={(e) => setF((x) => ({ ...x, tel: e.target.value }))} placeholder="(11) 99999-9999" />
        <Inp label="Documento (CPF)" value={f.documento} onChange={(e) => setF((x) => ({ ...x, documento: e.target.value }))} placeholder="000.000.000-00" />
        <Inp label="Valor do Aluguel (R$)" type="number" value={f.valor} onChange={(e) => setF((x) => ({ ...x, valor: e.target.value }))} placeholder="0,00" />
      </div>

      {resultado?.erro && <Alert tone="error">{resultado.erro}</Alert>}
      {resultado?.disponivel && resultado.precisaAjuste && (
        <Alert tone="warn">
          Tamanho {f.tam} esgotado. Encontramos disponibilidade no tamanho {resultado.peca.tam}. A peça será liberada para locação e encaminhada automaticamente ao Ateliê para ajuste.
        </Alert>
      )}
      {resultado?.disponivel && !resultado.precisaAjuste && (
        <Alert tone="success">Disponibilidade confirmada na agenda do Anuário para o período selecionado.</Alert>
      )}

      <div style={{ display: 'flex', gap: 8 }}>
        {!resultado?.disponivel && <BtnGold onClick={verificar}>Checar Disponibilidade (Anuário)</BtnGold>}
        {resultado?.disponivel && <BtnGold onClick={confirmar}>Gerar Contrato de Locação</BtnGold>}
        {resultado && <BtnOut onClick={() => setResultado(null)}>Refazer verificação</BtnOut>}
      </div>
    </Card>
  );
}

// ── Aba: Locação Padronizada ─────────────────────────────────
function LocacaoPadronizada({ pecas, trans, ajustes, registrarPadronizada }) {
  const modelos = useMemo(() => {
    const seen = new Set();
    return pecas.filter((p) => {
      const k = `${p.nome}|${p.cor}`;
      if (seen.has(k)) return false;
      seen.add(k); return true;
    });
  }, [pecas]);

  const EMPTY_HEAD = { noivos: '', dataEvento: '', retirada: '', devolucao: '', cliente: '', tel: '' };
  const EMPTY_INT   = { nome: '', documento: '', papel: 'Padrinho', modeloKey: '', tam: '' };
  const [head, setHead] = useState(EMPTY_HEAD);
  const [integrantes, setIntegrantes] = useState([]);
  const [novo, setNovo] = useState(EMPTY_INT);
  const [resultado, setResultado] = useState(null);

  const addIntegrante = () => {
    if (!novo.nome || !novo.modeloKey || !novo.tam) return;
    setIntegrantes((prev) => [...prev, { ...novo }]);
    setNovo(EMPTY_INT);
    setResultado(null);
  };

  const removeIntegrante = (idx) => {
    setIntegrantes((prev) => prev.filter((_, i) => i !== idx));
    setResultado(null);
  };

  const verificar = () => {
    if (!head.noivos || !head.dataEvento || !head.retirada || !head.devolucao || integrantes.length === 0) {
      setResultado({ erro: 'Preencha os dados do evento, as datas e adicione ao menos um integrante autorizado.' });
      return;
    }
    const checagens = integrantes.map((i) => {
      const modelo = modelos.find((p) => `${p.nome}|${p.cor}` === i.modeloKey);
      const r = buscarPecaComFlexibilidade(pecas, modelo.nome, modelo.cor, i.tam, head.retirada, head.devolucao, trans, ajustes);
      return { integrante: i, modelo, ...r };
    });
    const indisponiveis = checagens.filter((c) => !c.disponivel);
    if (indisponiveis.length > 0) {
      setResultado({
        erro: `Indisponibilidade para o período de ${fmtDate(head.retirada)} a ${fmtDate(head.devolucao)}: ${indisponiveis.map((c) => `${c.integrante.nome} (${c.modelo.nome} tam. ${c.integrante.tam})`).join('; ')}.`,
      });
      return;
    }
    const valorTotal = checagens.reduce((s, c) => s + (c.modelo.aluguel || 0), 0);
    setResultado({ disponivel: true, checagens, valorTotal });
  };

  const confirmar = () => {
    if (!resultado?.disponivel) return;
    registrarPadronizada({
      ...head,
      cliente: head.cliente || head.noivos,
      valor: resultado.valorTotal,
      integrantes: resultado.checagens.map((c) => ({
        nome: c.integrante.nome, documento: c.integrante.documento, papel: c.integrante.papel,
        pid: c.peca.id, tam: c.integrante.tam, tamEntregue: c.peca.tam, precisaAjuste: c.precisaAjuste,
        devolvido: false, avarias: '',
      })),
    });
    setHead(EMPTY_HEAD); setIntegrantes([]); setResultado(null);
  };

  return (
    <Card style={{ borderColor: C.goldDim }}>
      <SectionTitle>LOCAÇÃO PADRONIZADA — NOIVOS, PADRINHOS E PAIS</SectionTitle>
      <div style={{ display: 'grid', gridTemplateColumns: '1fr 1fr', gap: '0 14px' }}>
        <Inp label="Nome dos Noivos" value={head.noivos} onChange={(e) => { setHead((x) => ({ ...x, noivos: e.target.value })); setResultado(null); }} placeholder="Ex: Marcos Silva & Ana Andrade" />
        <Inp label="Data do Evento" type="date" value={head.dataEvento} onChange={(e) => { setHead((x) => ({ ...x, dataEvento: e.target.value })); setResultado(null); }} />
        <Inp label="Data de Retirada (grupo)" type="date" value={head.retirada} onChange={(e) => { setHead((x) => ({ ...x, retirada: e.target.value })); setResultado(null); }} />
        <Inp label="Data de Devolução (grupo)" type="date" value={head.devolucao} onChange={(e) => { setHead((x) => ({ ...x, devolucao: e.target.value })); setResultado(null); }} />
        <Inp label="Contato responsável" value={head.cliente} onChange={(e) => setHead((x) => ({ ...x, cliente: e.target.value }))} placeholder="Nome do cerimonial / responsável" />
        <Inp label="Telefone" value={head.tel} onChange={(e) => setHead((x) => ({ ...x, tel: e.target.value }))} placeholder="(11) 99999-9999" />
      </div>

      <div style={{ margin: '18px 0 10px', padding: 14, background: '#0D0D12', border: `1px solid ${C.border}`, borderRadius: 8 }}>
        <p style={{ fontSize: 10, color: C.goldText, fontWeight: 700, letterSpacing: '0.08em', margin: '0 0 10px' }}>ADICIONAR PESSOA AUTORIZADA A RETIRAR O TRAJE</p>
        <div style={{ display: 'grid', gridTemplateColumns: '1.2fr 1fr 0.8fr 1.2fr 0.6fr auto', gap: '0 10px', alignItems: 'end' }}>
          <Inp label="Nome completo" value={novo.nome} onChange={(e) => setNovo((x) => ({ ...x, nome: e.target.value }))} placeholder="Nome" />
          <Inp label="Documento" value={novo.documento} onChange={(e) => setNovo((x) => ({ ...x, documento: e.target.value }))} placeholder="CPF" />
          <Sel label="Papel" value={novo.papel} onChange={(e) => setNovo((x) => ({ ...x, papel: e.target.value }))} options={PAPEIS} />
          <Sel label="Traje (padronização)" value={novo.modeloKey} onChange={(e) => setNovo((x) => ({ ...x, modeloKey: e.target.value }))} options={modelos.map((p) => ({ value: `${p.nome}|${p.cor}`, label: `${p.nome} — ${p.cor}` }))} />
          <Sel label="Tam." value={novo.tam} onChange={(e) => setNovo((x) => ({ ...x, tam: e.target.value }))} options={TAM_OPTIONS} />
          <div style={{ marginBottom: 12 }}><BtnOut onClick={addIntegrante}>+ Adicionar</BtnOut></div>
        </div>
      </div>

      {integrantes.length > 0 && (
        <table style={{ width: '100%', borderCollapse: 'collapse', fontSize: 12.5, marginBottom: 14 }}>
          <thead><tr><TH>Nome</TH><TH>Documento</TH><TH>Papel</TH><TH>Traje</TH><TH>Tam.</TH><TH></TH></tr></thead>
          <tbody>
            {integrantes.map((i, idx) => (
              <tr key={idx}>
                <TD>{i.nome}</TD><TD>{i.documento || '—'}</TD><TD>{i.papel}</TD>
                <TD>{i.modeloKey.replace('|', ' — ')}</TD><TD>{i.tam}</TD>
                <TD><BtnOut color="#C0392B" onClick={() => removeIntegrante(idx)}>Remover</BtnOut></TD>
              </tr>
            ))}
          </tbody>
        </table>
      )}

      {resultado?.erro && <Alert tone="error">{resultado.erro}</Alert>}
      {resultado?.disponivel && (
        <Alert tone="success">
          Disponibilidade confirmada na agenda do Anuário para todos os {resultado.checagens.length} trajes.
          {resultado.checagens.some((c) => c.precisaAjuste) && ' Alguns itens usarão tamanho maior e serão encaminhados ao Ateliê para ajuste.'}
          {' '}Valor total estimado: R$ {fmt(resultado.valorTotal)}.
        </Alert>
      )}

      <div style={{ display: 'flex', gap: 8 }}>
        {!resultado?.disponivel && <BtnGold onClick={verificar}>Checar Disponibilidade (Anuário)</BtnGold>}
        {resultado?.disponivel && <BtnGold onClick={confirmar}>Gerar Contrato do Grupo</BtnGold>}
        {resultado && <BtnOut onClick={() => setResultado(null)}>Refazer verificação</BtnOut>}
      </div>
    </Card>
  );
}

// ── Main component ────────────────────────────────────────────
export default function Locacoes({ pecas, setPecas, trans, setTrans, ajustes, setAjustes }) {
  const [aba, setAba] = useState('hist');

  const criarAjusteSeNecessario = (pid, tamPedido, tamEntregue, transId, entrega) => {
    if (tamPedido === tamEntregue) return;
    setAjustes((prev) => [...prev, {
      id: _ajusteId++, pid, transId,
      desc: `Ajuste de caimento: peça retirada no tamanho ${tamEntregue} para atender pedido do tamanho ${tamPedido}.`,
      tamOriginal: tamPedido, tamEntregue, entrega: entrega || '', status: 'Pendente',
    }]);
  };

  const registrarVenda = (f) => {
    const id = _transId++;
    setTrans((prev) => [...prev, {
      id, tipo: 'venda', pid: f.pid, tamPedido: '', tamEntregue: '',
      cliente: f.cliente, tel: f.tel, documento: f.documento,
      retirada: null, devolucao: null, valor: f.valor,
      data: new Date().toISOString().slice(0, 10), devolvido: null, avarias: '',
      contrato: 'Confirmado', noivos: '', dataEvento: '', integrantes: [],
    }]);
    setPecas((prev) => prev.map((p) => p.id === f.pid ? { ...p, qtd: Math.max(0, p.qtd - 1) } : p));
    setAba('hist');
  };

  const registrarLocacao = (f) => {
    const id = _transId++;
    setTrans((prev) => [...prev, {
      id, tipo: 'locacao_avulsa', pid: f.pid, tamPedido: f.tamPedido, tamEntregue: f.tamEntregue,
      cliente: f.cliente, tel: f.tel, documento: f.documento,
      retirada: f.retirada, devolucao: f.devolucao, valor: f.valor,
      data: new Date().toISOString().slice(0, 10), devolvido: false, avarias: '',
      contrato: 'Rascunho', noivos: '', dataEvento: '', integrantes: [],
    }]);
    if (f.precisaAjuste) criarAjusteSeNecessario(f.pid, f.tamPedido, f.tamEntregue, id, f.retirada);
    setAba('hist');
  };

  const registrarPadronizada = (f) => {
    const id = _transId++;
    setTrans((prev) => [...prev, {
      id, tipo: 'locacao_padronizada', pid: null, tamPedido: '', tamEntregue: '',
      cliente: f.cliente, tel: f.tel, documento: '',
      retirada: f.retirada, devolucao: f.devolucao, valor: f.valor,
      data: new Date().toISOString().slice(0, 10), devolvido: false, avarias: '',
      contrato: 'Rascunho', noivos: f.noivos, dataEvento: f.dataEvento,
      integrantes: f.integrantes,
    }]);
    f.integrantes.forEach((i) => {
      if (i.precisaAjuste) criarAjusteSeNecessario(i.pid, i.tam, i.tamEntregue, id, f.retirada);
    });
    setAba('hist');
  };

  const onAvancarContrato = (transId) => {
    setTrans((prev) => prev.map((t) => {
      if (t.id !== transId) return t;
      if (t.contrato === 'Rascunho') return { ...t, contrato: 'Aguardando assinatura loja' };
      if (t.contrato === 'Aguardando assinatura loja') return { ...t, contrato: 'Aguardando assinatura cliente' };
      if (t.contrato === 'Aguardando assinatura cliente') return { ...t, contrato: 'Confirmado' };
      return t;
    }));
  };

  const abas = [
    { key: 'hist', label: 'Histórico' },
    { key: 'venda', label: 'Venda Avulsa' },
    { key: 'avulsa', label: 'Locação Avulsa' },
    { key: 'padronizada', label: 'Locação Padronizada' },
  ];

  return (
    <div>
      <div style={{ display: 'flex', gap: 7, marginBottom: 16, flexWrap: 'wrap' }}>
        {abas.map(({ key, label }) => (
          <button key={key} onClick={() => setAba(key)} style={{
            padding: '7px 16px', borderRadius: 7, cursor: 'pointer', fontSize: 12, fontWeight: 600, fontFamily: 'inherit',
            background: aba === key ? C.gold : 'transparent', color: aba === key ? '#0B0B0F' : C.textSub,
            border: aba === key ? 'none' : `1px solid ${C.border}`,
          }}>{label}</button>
        ))}
      </div>

      {aba === 'hist' && <Historico pecas={pecas} trans={trans} onAvancarContrato={onAvancarContrato} />}
      {aba === 'venda' && <VendaAvulsa pecas={pecas} trans={trans} ajustes={ajustes} registrarVenda={registrarVenda} />}
      {aba === 'avulsa' && <LocacaoAvulsa pecas={pecas} trans={trans} ajustes={ajustes} registrarLocacao={registrarLocacao} />}
      {aba === 'padronizada' && <LocacaoPadronizada pecas={pecas} trans={trans} ajustes={ajustes} registrarPadronizada={registrarPadronizada} />}
    </div>
  );
}
