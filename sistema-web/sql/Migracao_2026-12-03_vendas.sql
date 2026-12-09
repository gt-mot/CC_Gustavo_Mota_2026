-- =====================================================================
-- Migração 03/12/2026 — Vendas
--
-- vendas         : cabeçalho da venda (cliente, vendedor, condição, totais)
-- vendas_itens   : produtos vendidos, com o custo médio do momento da venda
--                  (permite calcular o lucro e devolver ao estoque no cancelamento)
-- contas_receber : já existia; ganha dias/percentual da parcela e a ligação com a venda
--
-- Regras (ver app/api/vendas/route.js e lib/estoque.js):
--   - não vende mais do que o saldo do produto;
--   - sem cliente ("consumidor final") só à vista;
--   - venda a prazo respeita o limite de crédito do cliente;
--   - preço vem do cadastro do produto; desconto por item, sem vender abaixo do custo médio;
--   - cancelamento devolve ao estoque e cancela as parcelas em aberto.
-- =====================================================================

CREATE TABLE vendas (
  id_venda            INT NOT NULL AUTO_INCREMENT,
  data_venda          DATE NOT NULL,
  id_cliente          INT NULL,               -- NULL = consumidor final (só à vista)
  id_funcionario      INT NOT NULL,           -- vendedor
  id_condicao         INT NOT NULL,
  valor_produtos      DECIMAL(12,2) NOT NULL DEFAULT 0,   -- soma de quantidade x preço
  valor_desconto      DECIMAL(12,2) NOT NULL DEFAULT 0,   -- soma dos descontos dos itens
  valor_total         DECIMAL(12,2) NOT NULL DEFAULT 0,   -- produtos - desconto
  custo_total         DECIMAL(12,2) NOT NULL DEFAULT 0,   -- custo médio x quantidade dos itens
  status              VARCHAR(20) NOT NULL DEFAULT 'REGISTRADA',
  observacoes         TEXT NULL,
  data_cancelamento   DATETIME NULL,
  data_inclusao       DATETIME NOT NULL DEFAULT CURRENT_TIMESTAMP,
  data_alteracao      DATETIME NOT NULL DEFAULT CURRENT_TIMESTAMP ON UPDATE CURRENT_TIMESTAMP,
  usuario             VARCHAR(50) NULL,
  PRIMARY KEY (id_venda),
  KEY idx_vendas_data (data_venda),
  KEY idx_vendas_cliente (id_cliente),
  CONSTRAINT fk_vendas_cliente FOREIGN KEY (id_cliente) REFERENCES clientes (id_cliente),
  CONSTRAINT fk_vendas_funcionario FOREIGN KEY (id_funcionario) REFERENCES funcionarios (id_funcionario),
  CONSTRAINT fk_vendas_condicao FOREIGN KEY (id_condicao) REFERENCES condicao_pagamento (id_condicao),
  CONSTRAINT chk_vendas_status CHECK (status IN ('REGISTRADA', 'CANCELADA')),
  CONSTRAINT chk_vendas_valores CHECK (valor_produtos >= 0 AND valor_desconto >= 0
                                       AND valor_total >= 0 AND custo_total >= 0)
) ENGINE=InnoDB DEFAULT CHARSET=utf8mb4 COLLATE=utf8mb4_0900_ai_ci;

CREATE TABLE vendas_itens (
  id_venda        INT NOT NULL,
  numero_item     INT NOT NULL,
  id_produto      INT NOT NULL,
  quantidade      DECIMAL(10,2) NOT NULL,
  valor_unitario  DECIMAL(12,2) NOT NULL,     -- preço de venda do cadastro no momento
  valor_desconto  DECIMAL(12,2) NOT NULL DEFAULT 0,
  valor_total     DECIMAL(12,2) NOT NULL,     -- quantidade x preço - desconto
  custo_unitario  DECIMAL(12,4) NOT NULL,     -- custo médio do produto no momento da venda
  data_inclusao   DATETIME NOT NULL DEFAULT CURRENT_TIMESTAMP,
  usuario         VARCHAR(50) NULL,
  PRIMARY KEY (id_venda, numero_item),
  KEY idx_vendas_itens_produto (id_produto),
  CONSTRAINT fk_vendas_itens_venda FOREIGN KEY (id_venda) REFERENCES vendas (id_venda),
  CONSTRAINT fk_vendas_itens_produto FOREIGN KEY (id_produto) REFERENCES produtos (id_produto),
  CONSTRAINT chk_vendas_itens_valores CHECK (quantidade > 0 AND valor_unitario >= 0
                                             AND valor_desconto >= 0 AND valor_total >= 0)
) ENGINE=InnoDB DEFAULT CHARSET=utf8mb4 COLLATE=utf8mb4_0900_ai_ci;

-- contas_receber já existe (vazia). Mesmo formato de contas_pagar + ligação com a venda.
ALTER TABLE contas_receber
  ADD COLUMN dias_vencimento INT NULL AFTER vencimento,
  ADD COLUMN percentual DECIMAL(5,2) NULL AFTER dias_vencimento,
  ADD CONSTRAINT fk_cr_venda FOREIGN KEY (id_venda) REFERENCES vendas (id_venda);
