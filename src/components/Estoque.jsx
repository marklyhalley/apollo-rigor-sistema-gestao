import { useState, useRef, useMemo } from 'react';
import { C, STATUS_MAP, fmt, CATEGORIAS, COLECOES, TECIDOS, LINHAS, TAM_OPTIONS } from '../constants';
import { computeStatus, contagemEstoque } from '../logic';
import { Badge, Card, SectionTitle, TH, TD, Inp, Sel, BtnGold, BtnOut, Chip } from './UI';

let _pecaId = 12;

const PLACEHOLDER = "data:image/svg+xml,%3Csvg xmlns='http://www.w3.org/2000/svg' width='480' height='640' viewBox='0 0 480 640'%3E%3Crect width='480' height='640' fill='%2316161C'/%3E%3Ctext x='50%25' y='50%25' dominant-baseline='middle' text-anchor='middle' font-family='Georgia' font-size='16' fill='%23706C7A'%3ESem foto%3C/text%3E%3C/svg%3E";

// ── Estoque bar ─────────────────────────────────────────────────
function StockBreakdown({ counts }) {
  const { total, alugado, ajuste, disponivel } = counts;
  const pct = (n) => total > 0 ? (n / total) * 100 : 0;
  return (
    <div>
      <div style={{ height: 6, borderRadius: 3, overflow: 'hidden', display: 'flex', background: C.border, marginBottom: 6 }}>
        <div style={{ width: `${pct(disponivel)}%`, background: '#4ADE80' }} />
        <div style={{ width: `${pct(alugado)}%`, background: '#FBB040' }} />
        <div style={{ width: `${pct(ajuste)}%`, background: '#F5D90A' }} />
      </div>
      <div style={{ display: 'flex', gap: 10, fontSize: 10, color: C.textSub, flexWrap: 'wrap' }}>
        <span>Total <b style={{ color: C.text }}>{total}</b></span>
        <span style={{ color: '#4ADE80' }}>Livres <b>{disponivel}</b></span>
        <span style={{ color: '#FBB040' }}>Alugadas <b>{alugado}</b></span>
        <span style={{ color: '#F5D90A' }}>Ajuste <b>{ajuste}</b></span>
      </div>
    </div>
  );
}

// ── Image upload ───────────────────────────────────────────────
function ImageUpload({ value, onChange }) {
  const fileRef = useRef(null);
  const handleFile = (e) => {
    const file = e.target.files[0];
    if (!file) return;
    const reader = new FileReader();
    reader.onload = (ev) => onChange(ev.target.result);
    reader.readAsDataURL(file);
  };

  return (
    <div style={{ display: 'flex', flexDirection: 'column', alignItems: 'center', gap: 8 }}>
      <div
        onClick={() => fileRef.current.click()}
        title="Clique para trocar a foto"
        style={{
          width: 90, height: 120, borderRadius: 8, overflow: 'hidden',
          border: `1px dashed ${value ? C.gold : C.border}`,
          cursor: 'pointer', position: 'relative', flexShrink: 0,
        }}
      >
        <img src={value || PLACEHOLDER} alt="preview" style={{ width: '100%', height: '100%', objectFit: 'cover', display: 'block' }} />
      </div>
      <button type="button" onClick={() => fileRef.current.click()} style={{
        padding: '5px 10px', background: 'transparent', fontFamily: 'inherit',
        color: C.goldText, border: `1px solid ${C.goldDim}`,
        borderRadius: 6, fontSize: 11, cursor: 'pointer', width: '100%',
      }}>
        Escolher foto
      </button>
      {value && (
        <button type="button" onClick={() => onChange('')} style={{
          padding: '4px 10px', background: 'transparent', fontFamily: 'inherit',
          color: C.textSub, border: `1px solid ${C.border}`,
          borderRadius: 6, fontSize: 10, cursor: 'pointer', width: '100%',
        }}>
          Remover
        </button>
      )}
      <input ref={fileRef} type="file" accept="image/*" onChange={handleFile} style={{ display: 'none' }} />
    </div>
  );
}

// ── Card view ─────────────────────────────────────────────────
function CardView({ rows, onEdit, onDelete }) {
  return (
    <div style={{ display: 'grid', gridTemplateColumns: 'repeat(auto-fill, minmax(200px, 1fr))', gap: 14 }}>
      {rows.map(({ p, status, counts }) => {
        const s = STATUS_MAP[status];
        return (
          <div key={p.id} style={{ background: C.card, border: `1px solid ${C.border}`, borderRadius: 10, overflow: 'hidden' }}>
            <div style={{ height: 200, overflow: 'hidden', position: 'relative' }}>
              <img src={p.foto || PLACEHOLDER} alt={p.nome} style={{ width: '100%', height: '100%', objectFit: 'cover', display: 'block' }}
                onError={e => { e.target.src = PLACEHOLDER; }} />
              <span style={{
                position: 'absolute', top: 10, right: 10, fontSize: 10, fontWeight: 600,
                padding: '3px 9px', borderRadius: 20, background: s.bg, color: s.color, border: `1px solid ${s.border}`,
              }}>{status}</span>
              <span style={{
                position: 'absolute', top: 10, left: 10, fontSize: 10, fontWeight: 700,
                padding: '3px 9px', borderRadius: 20, background: 'rgba(0,0,0,0.7)', color: '#fff',
              }}>{p.linha}</span>
            </div>
            <div style={{ padding: '12px 14px 14px' }}>
              <p style={{ fontFamily: 'Georgia, serif', fontSize: 13, fontWeight: 700, color: C.text, margin: '0 0 2px', lineHeight: 1.3 }}>{p.nome}</p>
              <p style={{ fontSize: 11, color: C.textSub, margin: '0 0 4px' }}>{p.categoria} · {p.tam} · {p.cor}</p>
              <p style={{ fontSize: 10, color: C.textMuted, margin: '0 0 10px' }}>{p.colecao} · {p.tecido}</p>
              <div style={{ display: 'flex', justifyContent: 'space-between', marginBottom: 12 }}>
                <div>
                  <p style={{ fontSize: 9, color: C.textSub, margin: '0 0 2px', fontWeight: 700, letterSpacing: '0.06em' }}>ALUGUEL</p>
                  <p style={{ fontSize: 13, color: C.goldText, fontWeight: 600, margin: 0 }}>R$ {fmt(p.aluguel)}</p>
                </div>
                <div style={{ textAlign: 'right' }}>
                  <p style={{ fontSize: 9, color: C.textSub, margin: '0 0 2px', fontWeight: 700, letterSpacing: '0.06em' }}>VENDA</p>
                  <p style={{ fontSize: 13, color: C.goldText, fontWeight: 600, margin: 0 }}>R$ {fmt(p.venda)}</p>
                </div>
              </div>
              <div style={{ marginBottom: 12 }}><StockBreakdown counts={counts} /></div>
              <div style={{ display: 'flex', gap: 6 }}>
                <button onClick={() => onEdit(p)} style={{
                  flex: 1, padding: '6px 0', background: 'transparent', color: C.goldText,
                  border: `1px solid ${C.goldDim}`, borderRadius: 6, fontSize: 11, cursor: 'pointer', fontFamily: 'inherit',
                }}>Editar</button>
                <button onClick={() => onDelete(p.id)} style={{
                  flex: 1, padding: '6px 0', background: 'transparent', color: '#C0392B',
                  border: '1px solid #C0392B44', borderRadius: 6, fontSize: 11, cursor: 'pointer', fontFamily: 'inherit',
                }}>Excluir</button>
              </div>
            </div>
          </div>
        );
      })}
    </div>
  );
}

// ── Table view ────────────────────────────────────────────────
function TableView({ rows, onEdit, onDelete }) {
  return (
    <Card>
      {rows.length === 0 ? (
        <p style={{ color: C.textSub, fontSize: 13 }}>Nenhuma peça encontrada.</p>
      ) : (
        <table style={{ width: '100%', borderCollapse: 'collapse', fontSize: 13 }}>
          <thead>
            <tr>
              <TH></TH><TH>Modelo</TH><TH>Coleção / Tecido</TH><TH>Tam.</TH><TH>Cor</TH><TH>Linha</TH>
              <TH>Aluguel</TH><TH>Venda</TH><TH>Estoque (total · livre · alugado · ajuste)</TH><TH>Status</TH><TH></TH>
            </tr>
          </thead>
          <tbody>
            {rows.map(({ p, status, counts }) => (
              <tr key={p.id}>
                <TD style={{ width: 44 }}>
                  <div style={{ width: 36, height: 48, borderRadius: 4, overflow: 'hidden', border: `1px solid ${C.border}` }}>
                    <img src={p.foto || PLACEHOLDER} alt={p.nome} style={{ width: '100%', height: '100%', objectFit: 'cover', display: 'block' }} onError={e => { e.target.src = PLACEHOLDER; }} />
                  </div>
                </TD>
                <TD><span style={{ color: C.text, fontWeight: 500 }}>{p.nome}</span></TD>
                <TD><span style={{ color: C.textSub, fontSize: 12 }}>{p.colecao} · {p.tecido}</span></TD>
                <TD><span style={{ color: C.textSub }}>{p.tam}</span></TD>
                <TD><span style={{ color: C.textSub }}>{p.cor}</span></TD>
                <TD><Chip color={p.linha === 'Premium' ? C.gold : '#8B8FA8'}>{p.linha}</Chip></TD>
                <TD><span style={{ color: C.goldText }}>R$ {fmt(p.aluguel)}</span></TD>
                <TD><span style={{ color: C.goldText }}>R$ {fmt(p.venda)}</span></TD>
                <TD style={{ minWidth: 180 }}>
                  <span style={{ fontSize: 12 }}>
                    <b style={{ color: C.text }}>{counts.total}</b> · <b style={{ color: '#4ADE80' }}>{counts.disponivel}</b> · <b style={{ color: '#FBB040' }}>{counts.alugado}</b> · <b style={{ color: '#F5D90A' }}>{counts.ajuste}</b>
                  </span>
                </TD>
                <TD><Badge label={status} map={STATUS_MAP} /></TD>
                <TD>
                  <span style={{ display: 'flex', gap: 6 }}>
                    <BtnOut onClick={() => onEdit(p)}>Editar</BtnOut>
                    <BtnOut onClick={() => onDelete(p.id)} color="#C0392B">Excluir</BtnOut>
                  </span>
                </TD>
              </tr>
            ))}
          </tbody>
        </table>
      )}
    </Card>
  );
}

// ── Main component ────────────────────────────────────────────
export default function Estoque({ pecas, setPecas, trans, ajustes }) {
  const [showForm, setShow]   = useState(false);
  const [editId,   setEditId] = useState(null);
  const [filtroStatus, setFiltroStatus] = useState('Todos');
  const [filtroCat,    setFiltroCat]    = useState('Todas');
  const [view, setView] = useState('cards');

  const EMPTY = {
    nome: '', categoria: 'Terno', colecao: COLECOES[0], tecido: TECIDOS[0],
    tam: '', cor: '', linha: 'Padronizada', aluguel: '', venda: '', qtd: '', foto: '',
  };
  const [f, setF] = useState(EMPTY);

  const openAdd = () => { setEditId(null); setF(EMPTY); setShow(true); };
  const openEdit = (p) => {
    setEditId(p.id);
    setF({
      nome: p.nome, categoria: p.categoria, colecao: p.colecao, tecido: p.tecido,
      tam: p.tam, cor: p.cor, linha: p.linha,
      aluguel: String(p.aluguel), venda: String(p.venda), qtd: String(p.qtd ?? 0), foto: p.foto || '',
    });
    setShow(true);
  };

  const save = () => {
    if (!f.nome || !f.tam) return;
    const data = { ...f, aluguel: Number(f.aluguel) || 0, venda: Number(f.venda) || 0, qtd: Number(f.qtd) || 0 };
    if (editId) {
      setPecas((prev) => prev.map((p) => p.id === editId ? { ...p, ...data } : p));
    } else {
      setPecas((prev) => [...prev, { id: _pecaId++, ...data }]);
    }
    setShow(false);
  };

  const del = (id) => {
    if (window.confirm('Excluir esta peça do catálogo?')) setPecas((prev) => prev.filter((p) => p.id !== id));
  };

  const rows = useMemo(() => pecas.map((p) => ({
    p, status: computeStatus(p, trans, ajustes), counts: contagemEstoque(p, trans, ajustes),
  })), [pecas, trans, ajustes]);

  const visible = rows
    .filter((r) => filtroStatus === 'Todos' || r.status === filtroStatus)
    .filter((r) => filtroCat === 'Todas' || r.p.categoria === filtroCat);

  const totalGeral = pecas.reduce((s, p) => s + p.qtd, 0);
  const totalLivre = rows.reduce((s, r) => s + r.counts.disponivel, 0);
  const totalAlug  = rows.reduce((s, r) => s + r.counts.alugado, 0);
  const totalAjust = rows.reduce((s, r) => s + r.counts.ajuste, 0);

  return (
    <div>
      {/* Painel de estoque dinâmico */}
      <div style={{ display: 'grid', gridTemplateColumns: 'repeat(4, 1fr)', gap: 12, marginBottom: 18 }}>
        {[
          { label: 'Total em Estoque', val: totalGeral, color: C.text },
          { label: 'Disponível',       val: totalLivre, color: '#4ADE80' },
          { label: 'Alugado',          val: totalAlug,  color: '#FBB040' },
          { label: 'Em Ajuste',        val: totalAjust, color: '#F5D90A' },
        ].map((m) => (
          <div key={m.label} style={{ background: C.card, border: `1px solid ${C.border}`, borderTop: `2px solid ${m.color}`, borderRadius: 10, padding: '12px 14px' }}>
            <p style={{ fontSize: 10, color: C.textSub, margin: '0 0 6px', fontWeight: 700, letterSpacing: '0.08em' }}>{m.label.toUpperCase()}</p>
            <p style={{ fontSize: 24, fontWeight: 700, margin: 0, color: m.color }}>{m.val}</p>
          </div>
        ))}
      </div>

      {/* Toolbar */}
      <div style={{ display: 'flex', justifyContent: 'space-between', alignItems: 'center', marginBottom: 14, gap: 10, flexWrap: 'wrap' }}>
        <div style={{ display: 'flex', gap: 6, flexWrap: 'wrap' }}>
          {['Todos', 'Disponível', 'Alugado', 'Em Ajuste', 'Indisponível'].map((s) => (
            <button key={s} onClick={() => setFiltroStatus(s)} style={{
              padding: '5px 13px', borderRadius: 20, cursor: 'pointer', fontSize: 11, fontWeight: 600, fontFamily: 'inherit',
              background: filtroStatus === s ? C.gold : 'transparent', color: filtroStatus === s ? '#0B0B0F' : C.textSub,
              border: filtroStatus === s ? 'none' : `1px solid ${C.border}`,
            }}>{s}</button>
          ))}
          <select value={filtroCat} onChange={(e) => setFiltroCat(e.target.value)} style={{
            padding: '5px 10px', borderRadius: 20, fontSize: 11, fontWeight: 600, fontFamily: 'inherit',
            background: 'transparent', color: C.textSub, border: `1px solid ${C.border}`, cursor: 'pointer',
          }}>
            <option value="Todas">Todas categorias</option>
            {CATEGORIAS.map((c) => <option key={c} value={c}>{c}</option>)}
          </select>
        </div>
        <div style={{ display: 'flex', gap: 8, alignItems: 'center' }}>
          <div style={{ display: 'flex', background: C.card, border: `1px solid ${C.border}`, borderRadius: 7, overflow: 'hidden' }}>
            {[{ key: 'cards', icon: '⊞' }, { key: 'table', icon: '≡' }].map(({ key, icon }) => (
              <button key={key} onClick={() => setView(key)} style={{
                padding: '6px 12px', border: 'none', cursor: 'pointer', fontSize: 14,
                background: view === key ? C.goldDim : 'transparent', color: view === key ? C.gold : C.textSub, fontFamily: 'inherit',
              }}>{icon}</button>
            ))}
          </div>
          <BtnGold onClick={openAdd}>+ Nova Peça</BtnGold>
        </div>
      </div>

      {/* Formulário de cadastro (Módulo 1) */}
      {showForm && (
        <Card style={{ marginBottom: 16, borderColor: C.goldDim }}>
          <SectionTitle>{editId ? 'EDITAR PEÇA' : 'CADASTRAR NOVA PEÇA'}</SectionTitle>
          <div style={{ display: 'flex', gap: 20, marginBottom: 4, alignItems: 'flex-start' }}>
            <ImageUpload value={f.foto} onChange={(v) => setF((x) => ({ ...x, foto: v }))} />
            <div style={{ flex: 1, display: 'grid', gridTemplateColumns: '1fr 1fr 1fr', gap: '0 14px' }}>
              <Inp label="Modelo / Nome" value={f.nome} onChange={e => setF(x => ({ ...x, nome: e.target.value }))} placeholder="Ex: Terno Oxford Slim" />
              <Sel label="Categoria" value={f.categoria} onChange={e => setF(x => ({ ...x, categoria: e.target.value }))} options={CATEGORIAS} />
              <Sel label="Linha" value={f.linha} onChange={e => setF(x => ({ ...x, linha: e.target.value }))} options={LINHAS} />

              <Sel label="Coleção" value={f.colecao} onChange={e => setF(x => ({ ...x, colecao: e.target.value }))} options={COLECOES} />
              <Sel label="Tipo de Tecido" value={f.tecido} onChange={e => setF(x => ({ ...x, tecido: e.target.value }))} options={TECIDOS} />
              <Sel label="Tamanho" value={f.tam} onChange={e => setF(x => ({ ...x, tam: e.target.value }))} options={[...TAM_OPTIONS, 'Único']} />

              <Inp label="Cor" value={f.cor} onChange={e => setF(x => ({ ...x, cor: e.target.value }))} placeholder="Ex: Azul Marinho" />
              <Inp label="Valor Aluguel (R$)" type="number" value={f.aluguel} onChange={e => setF(x => ({ ...x, aluguel: e.target.value }))} placeholder="0,00" />
              <Inp label="Valor Venda (R$)" type="number" value={f.venda} onChange={e => setF(x => ({ ...x, venda: e.target.value }))} placeholder="0,00" />

              <Inp label="Qtd. em estoque" type="number" value={f.qtd} onChange={e => setF(x => ({ ...x, qtd: e.target.value }))} placeholder="0" />
            </div>
          </div>
          <div style={{ display: 'flex', gap: 8, marginTop: 12 }}>
            <BtnGold onClick={save}>{editId ? 'Salvar Alterações' : 'Cadastrar Peça'}</BtnGold>
            <BtnOut onClick={() => setShow(false)}>Cancelar</BtnOut>
          </div>
        </Card>
      )}

      {visible.length === 0 && (
        <Card><p style={{ color: C.textSub, fontSize: 13 }}>Nenhuma peça encontrada para este filtro.</p></Card>
      )}

      {visible.length > 0 && view === 'cards' && <CardView rows={visible} onEdit={openEdit} onDelete={del} />}
      {visible.length > 0 && view === 'table' && <TableView rows={visible} onEdit={openEdit} onDelete={del} />}
    </div>
  );
}
