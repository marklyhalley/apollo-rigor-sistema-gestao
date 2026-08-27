# Apollo Rigor — Sistema de Gestão

Sistema React + Vite de gestão de estoque, locação e ateliê, inspirado na Apollo Rigor
(https://www.apollorigor.com.br), com 6 módulos integrados:

1. **Catálogo & Estoque** — cadastro de peças (categoria, cor, coleção, tecido, tamanho, foto,
   linha Padronizada/Premium, valores de aluguel e venda) + tabela de estoque com status
   colorido (Disponível=verde, Alugado=laranja, Em Ajuste=amarelo, Indisponível=vermelho) e
   contadores de total/alugado/disponível em tempo real.
2. **Vendas e Locações** — Venda Avulsa, Locação Avulsa e Locação Padronizada (noivos,
   padrinhos, pais), com checagem obrigatória de disponibilidade no Anuário antes de gerar o
   contrato, e fluxo de assinatura (loja assina → cliente é notificado para assinar).
3. **Anuário** — agenda/calendário interativo com visualização diária, semanal e mensal,
   mostrando peças reservadas e livres por data.
4. **Estoque dinâmico** — incorporado ao módulo de Catálogo (cores e contadores em tempo real).
5. **Ateliê** — painel Pendente / Em costura / Concluído + fluxo de devolução com campo de
   avarias. A lógica de flexibilidade de tamanho é automática: se o tamanho pedido está
   esgotado mas há um tamanho maior disponível, a locação é liberada e o item é enviado
   automaticamente ao ateliê.
6. **Dashboard** — métricas gerais, faturamento total, últimas transações e próximos eventos.

## Rodando localmente

```bash
npm install
npm run dev
```

Depois abra o endereço mostrado no terminal (geralmente http://localhost:5173).

Para gerar a build de produção:

```bash
npm run build
npm run preview
```

## Observações

- Todos os dados (peças, transações, ajustes) ficam em memória (React state) — reiniciar a
  página volta aos dados de exemplo em `src/constants.js`. Para persistência real, o próximo
  passo é conectar um backend (API + banco de dados).
- A lógica de negócio (checagem de disponibilidade, status de estoque, flexibilidade de
  tamanho) está centralizada em `src/logic.js`.
