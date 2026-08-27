export const C = {
  bg:        '#0B0B0F',
  sidebar:   '#0F0F15',
  card:      '#16161C',
  border:    '#23232E',
  gold:      '#C9A84C',
  goldDim:   '#4A3D1E',
  goldText:  '#E8D49A',
  text:      '#EDE9E0',
  textSub:   '#706C7A',
  textMuted: '#3A3840',
};

// ── Status de estoque (Módulo 4) ──────────────────────────────
// Disponível = Verde · Alugado = Laranja · Em Ajuste = Amarelo · Indisponível = Vermelho
export const STATUS_MAP = {
  'Disponível':   { color: '#4ADE80', bg: '#052015', border: '#4ADE8025' },
  'Alugado':      { color: '#FBB040', bg: '#201305', border: '#FBB04025' },
  'Em Ajuste':    { color: '#F5D90A', bg: '#201F05', border: '#F5D90A25' },
  'Indisponível': { color: '#EF4444', bg: '#2D0A0A', border: '#EF444425' },
  'Vendido':      { color: '#8B8FA8', bg: '#151720', border: '#8B8FA825' },
};

export const AJUSTE_MAP = {
  'Pendente':    { color: '#8B8FA8', bg: '#151720', border: '#8B8FA825' },
  'Em costura':  { color: '#60A5FA', bg: '#051525', border: '#60A5FA25' },
  'Concluído':   { color: '#4ADE80', bg: '#052015', border: '#4ADE8025' },
};

export const CONTRATO_MAP = {
  'Rascunho':                      { color: '#8B8FA8', bg: '#151720', border: '#8B8FA825' },
  'Aguardando assinatura loja':    { color: '#FBB040', bg: '#201305', border: '#FBB04025' },
  'Aguardando assinatura cliente': { color: '#60A5FA', bg: '#051525', border: '#60A5FA25' },
  'Confirmado':                    { color: '#4ADE80', bg: '#052015', border: '#4ADE8025' },
};

export const stockInfo = (qtd) => {
  if (qtd === 0) return { color: '#EF4444', bg: '#2D0A0A', border: '#EF444425', label: 'Esgotado', icon: '●' };
  if (qtd <= 2)  return { color: '#FBB040', bg: '#201305', border: '#FBB04025', label: 'Baixo',    icon: '●' };
                 return { color: '#4ADE80', bg: '#052015', border: '#4ADE8025', label: 'Normal',   icon: '●' };
};

// ── Catálogo (Módulo 1) ────────────────────────────────────────
export const CATEGORIAS = ['Terno', 'Vestido', 'Sapato', 'Gravata', 'Camisa', 'Acessório'];
export const COLECOES   = ['Clássica', 'Verão 2026', 'Inverno 2026', 'Noivos Premium', 'Black Tie'];
export const TECIDOS    = ['Lã Fria', 'Linho', 'Algodão', 'Poliéster', 'Seda', 'Couro', 'Renda'];
export const LINHAS     = ['Padronizada', 'Premium'];

// ordem de tamanhos para lógica de flexibilidade do ateliê
export const NUMERIC_SIZES = Array.from({ length: 24 }, (_, i) => String(34 + i)); // 34..57
export const LETTER_SIZES  = ['PP', 'P', 'M', 'G', 'GG', 'XG'];
export const TAM_OPTIONS   = [...LETTER_SIZES, ...NUMERIC_SIZES];

export function sizeFamily(tam) {
  return LETTER_SIZES.includes(tam) ? LETTER_SIZES : NUMERIC_SIZES;
}

// tamanhos maiores que `tam`, na mesma família, em ordem crescente de proximidade
export function largerSizes(tam) {
  const fam = sizeFamily(tam);
  const idx = fam.indexOf(tam);
  if (idx === -1) return [];
  return fam.slice(idx + 1);
}

export const fmt     = (v) => Number(v || 0).toLocaleString('pt-BR', { minimumFractionDigits: 2 });
export const fmtDate = (d) => d ? new Date(d + 'T12:00:00').toLocaleDateString('pt-BR') : '—';

const UNS = 'https://images.unsplash.com/photo';

// ── Dados iniciais ─────────────────────────────────────────────
export const PECAS_INIT = [
  { id: 1,  nome: 'Terno Oxford Slim',      categoria: 'Terno',   colecao: 'Clássica',       tecido: 'Lã Fria',    tam: 'M',  cor: 'Azul Marinho', linha: 'Padronizada', aluguel: 180, venda: 850,  qtd: 4, foto: `${UNS}-1507679799987-c73779587ccf?w=480&h=640&fit=crop&q=80` },
  { id: 2,  nome: 'Smoking Black Tie',       categoria: 'Terno',   colecao: 'Black Tie',      tecido: 'Lã Fria',    tam: 'G',  cor: 'Preto',        linha: 'Premium',      aluguel: 280, venda: 1200, qtd: 2, foto: `${UNS}-1598808503746-f34cfaefab78?w=480&h=640&fit=crop&q=80` },
  { id: 3,  nome: 'Terno Casamento Marfim',  categoria: 'Terno',   colecao: 'Noivos Premium', tecido: 'Linho',      tam: 'PP', cor: 'Off-White',    linha: 'Premium',      aluguel: 220, venda: 1100, qtd: 5, foto: `${UNS}-1583864697784-a0efc8379f70?w=480&h=640&fit=crop&q=80` },
  { id: 4,  nome: 'Terno Cinza Oxford',      categoria: 'Terno',   colecao: 'Clássica',       tecido: 'Lã Fria',    tam: 'M',  cor: 'Cinza Claro',  linha: 'Padronizada', aluguel: 160, venda: 780,  qtd: 1, foto: `${UNS}-1617127365659-c47fa864d8bc?w=480&h=640&fit=crop&q=80` },
  { id: 5,  nome: 'Conjunto Padrinho Royal', categoria: 'Terno',   colecao: 'Noivos Premium', tecido: 'Lã Fria',    tam: 'G',  cor: 'Azul Royal',   linha: 'Padronizada', aluguel: 150, venda: 680,  qtd: 3, foto: `${UNS}-1626497764746-6dc36546b388?w=480&h=640&fit=crop&q=80` },
  { id: 6,  nome: 'Terno Palazzo Classic',   categoria: 'Terno',   colecao: 'Clássica',       tecido: 'Poliéster',  tam: 'M',  cor: 'Preto',        linha: 'Padronizada', aluguel: 200, venda: 950,  qtd: 3, foto: `${UNS}-1593030761757-71fae45fa0e7?w=480&h=640&fit=crop&q=80` },
  { id: 7,  nome: 'Vestido Madrinha Ilhéu',  categoria: 'Vestido', colecao: 'Verão 2026',     tecido: 'Seda',       tam: 'P',  cor: 'Verde Sálvia',  linha: 'Premium',      aluguel: 240, venda: 980,  qtd: 2, foto: `${UNS}-1595777457583-95e059d581b8?w=480&h=640&fit=crop&q=80` },
  { id: 8,  nome: 'Sapato Social Verniz',    categoria: 'Sapato',  colecao: 'Black Tie',      tecido: 'Couro',      tam: '41', cor: 'Preto',        linha: 'Premium',      aluguel: 60,  venda: 420,  qtd: 4, foto: `${UNS}-1614252369475-531eba835eb1?w=480&h=640&fit=crop&q=80` },
  { id: 9,  nome: 'Gravata Seda Bordô',      categoria: 'Gravata', colecao: 'Clássica',       tecido: 'Seda',       tam: 'Único', cor: 'Bordô',     linha: 'Padronizada', aluguel: 25,  venda: 120,  qtd: 8, foto: `${UNS}-1624378439575-d8705ad7ae80?w=480&h=640&fit=crop&q=80` },
  { id: 10, nome: 'Camisa Social Verde',     categoria: 'Camisa',  colecao: 'Clássica',       tecido: 'Algodão',    tam: '45', cor: 'Verde',        linha: 'Padronizada', aluguel: 45,  venda: 220,  qtd: 0, foto: `${UNS}-1596755094514-f87e34085b2c?w=480&h=640&fit=crop&q=80` },
  { id: 11, nome: 'Camisa Social Verde',     categoria: 'Camisa',  colecao: 'Clássica',       tecido: 'Algodão',    tam: '47', cor: 'Verde',        linha: 'Padronizada', aluguel: 45,  venda: 220,  qtd: 2, foto: `${UNS}-1596755094514-f87e34085b2c?w=480&h=640&fit=crop&q=80` },
];

// tipo: 'venda' | 'locacao_avulsa' | 'locacao_padronizada'
export const TRANS_INIT = [
  {
    id: 1, tipo: 'locacao_avulsa', pid: 2, tamPedido: 'G', tamEntregue: 'G',
    cliente: 'Carlos Eduardo Mello', tel: '(11) 98765-4321', documento: '123.456.789-00',
    retirada: '2026-08-14', devolucao: '2026-08-22', valor: 280,
    data: '2026-08-05', devolvido: false, avarias: '',
    contrato: 'Confirmado', noivos: '', dataEvento: '', integrantes: [],
  },
  {
    id: 2, tipo: 'venda', pid: 5, tamPedido: 'G', tamEntregue: 'G',
    cliente: 'João Paulo Ferreira', tel: '(11) 91234-5678', documento: '987.654.321-00',
    retirada: null, devolucao: null, valor: 680,
    data: '2026-07-28', devolvido: null, avarias: '',
    contrato: 'Confirmado', noivos: '', dataEvento: '', integrantes: [],
  },
  {
    id: 3, tipo: 'locacao_avulsa', pid: 1, tamPedido: 'M', tamEntregue: 'M',
    cliente: 'Rafael Augusto Lima', tel: '(11) 99876-5432', documento: '111.222.333-44',
    retirada: '2026-07-20', devolucao: '2026-07-27', valor: 180,
    data: '2026-07-18', devolvido: true, avarias: 'Nenhuma avaria identificada.',
    contrato: 'Confirmado', noivos: '', dataEvento: '', integrantes: [],
  },
  {
    id: 4, tipo: 'locacao_padronizada', pid: null, tamPedido: '', tamEntregue: '',
    cliente: 'Cerimonial Silva & Andrade', tel: '(11) 93333-2222', documento: '',
    retirada: '2026-09-10', devolucao: '2026-09-16', valor: 1350,
    data: '2026-08-01', devolvido: false, avarias: '',
    contrato: 'Aguardando assinatura cliente',
    noivos: 'Marcos Silva & Ana Andrade', dataEvento: '2026-09-13',
    integrantes: [
      { nome: 'Marcos Silva',   documento: '222.333.444-55', pid: 3, tam: 'PP', papel: 'Noivo',    tamEntregue: 'PP' },
      { nome: 'Pedro Andrade',  documento: '333.444.555-66', pid: 5, tam: 'G',  papel: 'Padrinho',  tamEntregue: 'G'  },
      { nome: 'Sr. Andrade',    documento: '444.555.666-77', pid: 6, tam: 'M',  papel: 'Pai',       tamEntregue: 'M'  },
    ],
  },
];

// status: 'Pendente' | 'Em costura' | 'Concluído'
export const AJUSTES_INIT = [
  { id: 1, pid: 4, transId: null, desc: 'Ajuste na cintura e bainha das calças', tamOriginal: 'M', tamEntregue: 'M', entrega: '2026-08-20', status: 'Em costura' },
];
