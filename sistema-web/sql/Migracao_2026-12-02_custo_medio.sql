-- =====================================================================
-- Migração 02/12/2026 — Custo médio do produto
--
-- 1) produtos.custo_medio: custo médio ponderado do estoque (4 casas).
-- 2) compras_itens.custo_unitario: custo real de 1 unidade do item na compra
--    = (valor do item já com desconto + rateio de frete, seguro e outras
--       despesas proporcional ao valor do item) / quantidade.
-- 3) Preenche as duas colunas a partir das compras já gravadas.
--
-- Pode rodar uma vez só. Daqui em diante quem mantém os valores é o sistema
-- (lib/estoque.js): compra soma, cancelamento estorna.
-- =====================================================================

ALTER TABLE produtos
  ADD COLUMN custo_medio DECIMAL(12,4) NOT NULL DEFAULT 0 AFTER preco_compra,
  ADD CONSTRAINT chk_produtos_custo_medio CHECK (custo_medio >= 0);

ALTER TABLE compras_itens
  ADD COLUMN custo_unitario DECIMAL(12,4) NULL AFTER valor_total;

-- Custo unitário dos itens já gravados (inclusive compras canceladas, para histórico)
UPDATE compras_itens i
JOIN compras c ON c.id_compra = i.id_compra
JOIN (
  SELECT id_compra, SUM(valor_total) AS soma_itens
  FROM compras_itens
  GROUP BY id_compra
) s ON s.id_compra = i.id_compra
SET i.custo_unitario = ROUND(
  (i.valor_total
    + (c.valor_frete + c.valor_seguro + c.outras_despesas) * i.valor_total / NULLIF(s.soma_itens, 0)
  ) / i.quantidade, 4);

-- Custo médio atual = média ponderada das compras válidas (ainda não existem vendas)
UPDATE produtos p
JOIN (
  SELECT i.id_produto,
         SUM(i.custo_unitario * i.quantidade) / SUM(i.quantidade) AS media
  FROM compras_itens i
  JOIN compras c ON c.id_compra = i.id_compra
  WHERE c.status <> 'CANCELADA'
  GROUP BY i.id_produto
) m ON m.id_produto = p.id_produto
SET p.custo_medio = ROUND(m.media, 4);

-- Conferência: saldo do produto x soma das compras válidas (deve dar diferença 0)
SELECT p.id_produto, p.produto, p.saldo,
       COALESCE(SUM(CASE WHEN c.status <> 'CANCELADA' THEN i.quantidade END), 0) AS soma_compras,
       p.preco_compra, p.custo_medio
FROM produtos p
LEFT JOIN compras_itens i ON i.id_produto = p.id_produto
LEFT JOIN compras c ON c.id_compra = i.id_compra
GROUP BY p.id_produto, p.produto, p.saldo, p.preco_compra, p.custo_medio;
