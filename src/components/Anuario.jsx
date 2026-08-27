import { useState, useMemo } from 'react';
import { C, fmtDate } from '../constants';
import { overlaps } from '../logic';
import { Card, SectionTitle, Chip } from './UI';

const DIAS = ['Dom', 'Seg', 'Ter', 'Qua', 'Qui', 'Sex', 'Sáb'];
const MESES = ['Janeiro', 'Fevereiro', 'Março', 'Abril', 'Maio', 'Junho', 'Julho', 'Agosto', 'Setembro', 'Outubro', 'Novembro', 'Dezembro'];

const iso = (d) => d.toISOString().slice(0, 10);
const addDays = (d, n) => { const x = new Date(d); x.setDate(x.getDate() + n); return x; };
const startOfWeek = (d) => addDays(d, -d.getDay());

// eventos de locação (expandindo padronizadas em um evento por integrante)
function buildEventos(pecas, trans) {
  const eventos = [];
  trans.forEach((t) => {
    if (t.devolvido !== false) return;
    if (t.tipo === 'locacao_avulsa') {
      const p = pecas.find((x) => x.id === t.pid);
      eventos.push({ transId: t.id, pecaNome: p?.nome || '—', cliente: t.cliente, retirada: t.retirada, devolucao: t.devolucao, tipo: 'Locação Avulsa' });
    }
    if (t.tipo === 'locacao_padronizada') {
      (t.integrantes || []).forEach((i) => {
        if (i.devolvido) return;
        const p = pecas.find((x) => x.id === i.pid);
        eventos.push({ transId: t.id, pecaNome: p?.nome || '—', cliente: `${i.nome} (${t.noivos})`, retirada: t.retirada, devolucao: t.devolucao, tipo: 'Padronizada' });
      });
    }
  });
  return eventos;
}

function DayCell({ date, inMonth, eventos, onSelect, selected }) {
  const dstr = iso(date);
  const doDia = eventos.filter((e) => e.retirada <= dstr && dstr <= e.devolucao);
  const isToday = dstr === iso(new Date());
  return (
    <div
      onClick={() => onSelect(dstr)}
      style={{
        minHeight: 84, padding: 8, cursor: 'pointer',
        background: selected === dstr ? '#1A1508' : C.card,
        border: `1px solid ${selected === dstr ? C.gold : C.border}`,
        opacity: inMonth ? 1 : 0.35, borderRadius: 8,
      }}
    >
      <p style={{
        margin: '0 0 6px', fontSize: 12, fontWeight: isToday ? 800 : 600,
        color: isToday ? C.gold : C.text,
      }}>{date.getDate()}</p>
      {doDia.slice(0, 3).map((e, i) => (
        <div key={i} style={{
          fontSize: 9.5, color: '#FBB040', background: '#1A1305', borderRadius: 4,
          padding: '2px 5px', marginBottom: 2, whiteSpace: 'nowrap', overflow: 'hidden', textOverflow: 'ellipsis',
        }}>{e.pecaNome}</div>
      ))}
      {doDia.length > 3 && <p style={{ margin: 0, fontSize: 9.5, color: C.textSub }}>+{doDia.length - 3} mais</p>}
    </div>
  );
}

function MonthView({ cursor, eventos, selected, onSelect }) {
  const year = cursor.getFullYear(), month = cursor.getMonth();
  const first = new Date(year, month, 1);
  const gridStart = startOfWeek(first);
  const cells = Array.from({ length: 42 }, (_, i) => addDays(gridStart, i));
  return (
    <div>
      <div style={{ display: 'grid', gridTemplateColumns: 'repeat(7,1fr)', gap: 6, marginBottom: 6 }}>
        {DIAS.map((d) => <p key={d} style={{ margin: 0, fontSize: 10, color: C.textSub, fontWeight: 700, textAlign: 'center' }}>{d}</p>)}
      </div>
      <div style={{ display: 'grid', gridTemplateColumns: 'repeat(7,1fr)', gap: 6 }}>
        {cells.map((d, i) => (
          <DayCell key={i} date={d} inMonth={d.getMonth() === month} eventos={eventos} onSelect={onSelect} selected={selected} />
        ))}
      </div>
    </div>
  );
}

function WeekView({ cursor, eventos, selected, onSelect }) {
  const start = startOfWeek(cursor);
  const days = Array.from({ length: 7 }, (_, i) => addDays(start, i));
  return (
    <div style={{ display: 'grid', gridTemplateColumns: 'repeat(7,1fr)', gap: 8 }}>
      {days.map((d, i) => {
        const dstr = iso(d);
        const doDia = eventos.filter((e) => e.retirada <= dstr && dstr <= e.devolucao);
        return (
          <div key={i} onClick={() => onSelect(dstr)} style={{
            minHeight: 160, padding: 10, cursor: 'pointer', borderRadius: 8,
            background: selected === dstr ? '#1A1508' : C.card, border: `1px solid ${selected === dstr ? C.gold : C.border}`,
          }}>
            <p style={{ margin: '0 0 2px', fontSize: 10, color: C.textSub, fontWeight: 700 }}>{DIAS[d.getDay()]}</p>
            <p style={{ margin: '0 0 8px', fontSize: 15, fontWeight: 700, color: C.text }}>{d.getDate()}</p>
            {doDia.map((e, j) => (
              <div key={j} style={{ fontSize: 10.5, color: '#FBB040', background: '#1A1305', borderRadius: 5, padding: '4px 6px', marginBottom: 4 }}>
                {e.pecaNome}<br /><span style={{ color: C.textSub }}>{e.cliente}</span>
              </div>
            ))}
            {doDia.length === 0 && <p style={{ margin: 0, fontSize: 10.5, color: '#4ADE80' }}>Sem locações</p>}
          </div>
        );
      })}
    </div>
  );
}

function DayView({ cursor, pecas, trans }) {
  const dstr = iso(cursor);
  const eventos = buildEventos(pecas, trans).filter((e) => e.retirada <= dstr && dstr <= e.devolucao);
  const ocupadoIds = new Set();
  trans.forEach((t) => {
    if (t.devolvido !== false) return;
    if (t.tipo === 'locacao_avulsa' && t.retirada <= dstr && dstr <= t.devolucao) ocupadoIds.add(t.pid);
    if (t.tipo === 'locacao_padronizada' && t.retirada <= dstr && dstr <= t.devolucao) (t.integrantes || []).forEach((i) => { if (!i.devolvido) ocupadoIds.add(i.pid); });
  });

  return (
    <div>
      <p style={{ fontSize: 10, color: C.goldText, fontWeight: 700, letterSpacing: '0.08em', margin: '0 0 12px' }}>
        LOCAÇÕES ATIVAS EM {fmtDate(dstr).toUpperCase()}
      </p>
      {eventos.length === 0 && <p style={{ color: '#4ADE80', fontSize: 13, marginBottom: 20 }}>Nenhuma peça reservada nesta data.</p>}
      {eventos.map((e, i) => (
        <div key={i} style={{ display: 'flex', justifyContent: 'space-between', padding: '9px 0', borderBottom: `1px solid ${C.border}` }}>
          <div>
            <p style={{ margin: 0, fontSize: 13, color: C.text, fontWeight: 500 }}>{e.pecaNome}</p>
            <p style={{ margin: '2px 0 0', fontSize: 11.5, color: C.textSub }}>{e.cliente} · {e.tipo}</p>
          </div>
          <p style={{ margin: 0, fontSize: 11.5, color: C.textSub }}>{fmtDate(e.retirada)} → {fmtDate(e.devolucao)}</p>
        </div>
      ))}

      <p style={{ fontSize: 10, color: C.goldText, fontWeight: 700, letterSpacing: '0.08em', margin: '22px 0 12px' }}>
        DISPONIBILIDADE DO CATÁLOGO NESTA DATA
      </p>
      <div style={{ display: 'grid', gridTemplateColumns: 'repeat(auto-fill, minmax(220px, 1fr))', gap: 8 }}>
        {pecas.map((p) => {
          const ocupado = ocupadoIds.has(p.id);
          return (
            <div key={p.id} style={{
              display: 'flex', justifyContent: 'space-between', alignItems: 'center',
              padding: '8px 12px', background: C.card, border: `1px solid ${C.border}`, borderRadius: 7,
            }}>
              <span style={{ fontSize: 12, color: C.text }}>{p.nome} <span style={{ color: C.textSub }}>({p.tam})</span></span>
              <Chip color={ocupado ? '#FBB040' : '#4ADE80'}>{ocupado ? 'Reservado' : 'Livre'}</Chip>
            </div>
          );
        })}
      </div>
    </div>
  );
}

export default function Anuario({ pecas, trans }) {
  const [modo, setModo] = useState('mes');
  const [cursor, setCursor] = useState(new Date());
  const [selected, setSelected] = useState(iso(new Date()));

  const eventos = useMemo(() => buildEventos(pecas, trans), [pecas, trans]);

  const nav = (dir) => {
    const step = modo === 'mes' ? 30 : modo === 'semana' ? 7 : 1;
    const mult = modo === 'mes' ? 1 : 1;
    const c = new Date(cursor);
    if (modo === 'mes') c.setMonth(c.getMonth() + dir);
    else c.setDate(c.getDate() + dir * step);
    setCursor(c);
  };

  const titulo = modo === 'mes'
    ? `${MESES[cursor.getMonth()]} ${cursor.getFullYear()}`
    : modo === 'semana'
      ? `Semana de ${fmtDate(iso(startOfWeek(cursor)))}`
      : fmtDate(iso(cursor));

  return (
    <div>
      <Card style={{ marginBottom: 16 }}>
        <div style={{ display: 'flex', justifyContent: 'space-between', alignItems: 'center', marginBottom: 4, flexWrap: 'wrap', gap: 10 }}>
          <div style={{ display: 'flex', alignItems: 'center', gap: 10 }}>
            <button onClick={() => nav(-1)} style={navBtn}>‹</button>
            <p style={{ margin: 0, fontFamily: 'Georgia, serif', fontSize: 15, fontWeight: 700, color: C.text, minWidth: 180 }}>{titulo}</p>
            <button onClick={() => nav(1)} style={navBtn}>›</button>
            <button onClick={() => { setCursor(new Date()); setSelected(iso(new Date())); }} style={{ ...navBtn, width: 'auto', padding: '6px 12px', fontSize: 11 }}>Hoje</button>
          </div>
          <div style={{ display: 'flex', gap: 6 }}>
            {[{ key: 'dia', label: 'Dia' }, { key: 'semana', label: 'Semana' }, { key: 'mes', label: 'Mês' }].map(({ key, label }) => (
              <button key={key} onClick={() => setModo(key)} style={{
                padding: '6px 14px', borderRadius: 7, cursor: 'pointer', fontSize: 12, fontWeight: 700, fontFamily: 'inherit',
                background: modo === key ? C.gold : 'transparent', color: modo === key ? '#0B0B0F' : C.textSub,
                border: modo === key ? 'none' : `1px solid ${C.border}`,
              }}>{label}</button>
            ))}
          </div>
        </div>
      </Card>

      <Card style={{ marginBottom: 16 }}>
        {modo === 'mes' && <MonthView cursor={cursor} eventos={eventos} selected={selected} onSelect={setSelected} />}
        {modo === 'semana' && <WeekView cursor={cursor} eventos={eventos} selected={selected} onSelect={setSelected} />}
        {modo === 'dia' && <DayView cursor={cursor} pecas={pecas} trans={trans} />}
      </Card>

      {(modo === 'mes' || modo === 'semana') && (
        <Card>
          <SectionTitle>DETALHES DO DIA SELECIONADO</SectionTitle>
          <DayView cursor={new Date(selected + 'T12:00:00')} pecas={pecas} trans={trans} />
        </Card>
      )}
    </div>
  );
}

const navBtn = {
  width: 30, height: 30, borderRadius: 7, background: 'transparent',
  border: `1px solid ${C.border}`, color: C.text, cursor: 'pointer', fontSize: 16, fontFamily: 'inherit',
};
