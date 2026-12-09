-- =====================================================================
-- Migração 03/12/2026 — Chave da compra = identificação da nota
--
-- A tabela compras deixa de ter id_compra. A compra passa a ser identificada
-- pela própria nota: modelo + série + número + fornecedor (emitente).
--   * o fornecedor faz parte da chave porque cada empresa numera as próprias notas:
--     dois fornecedores podem emitir a nota 55 / 1 / 1000.
-- compras_itens e contas_pagar passam a apontar para a compra por essas 4 colunas.
-- Também cria as chaves estrangeiras de compras (fornecedor, funcionário, condição,
-- transportador e veículo), que não existiam.
--
-- Os dados existentes são mantidos: itens e parcelas recebem a nota da compra
-- antes de o id_compra ser removido.
-- =====================================================================

-- 1) Itens: recebem a identificação da nota
ALTER TABLE compras_itens
  ADD COLUMN modelo_nota   VARCHAR(2)  NULL FIRST,
  ADD COLUMN serie_nota    VARCHAR(3)  NULL AFTER modelo_nota,
  ADD COLUMN numero_nota   VARCHAR(20) NULL AFTER serie_nota,
  ADD COLUMN id_fornecedor INT         NULL AFTER numero_nota;

UPDATE compras_itens i
JOIN compras c ON c.id_compra = i.id_compra
SET i.modelo_nota = c.modelo_nota, i.serie_nota = c.serie_nota,
    i.numero_nota = c.numero_nota, i.id_fornecedor = c.id_fornecedor;

ALTER TABLE compras_itens
  DROP FOREIGN KEY fk_compras_itens_compra,
  DROP PRIMARY KEY,
  DROP COLUMN id_compra,
  MODIFY modelo_nota   VARCHAR(2)  NOT NULL,
  MODIFY serie_nota    VARCHAR(3)  NOT NULL,
  MODIFY numero_nota   VARCHAR(20) NOT NULL,
  MODIFY id_fornecedor INT         NOT NULL,
  ADD PRIMARY KEY (modelo_nota, serie_nota, numero_nota, id_fornecedor, numero_item);

-- 2) Contas a pagar: id_pedido_compra vira a identificação da nota
ALTER TABLE contas_pagar
  ADD COLUMN modelo_nota   VARCHAR(2)  NULL FIRST,
  ADD COLUMN serie_nota    VARCHAR(3)  NULL AFTER modelo_nota,
  ADD COLUMN numero_nota   VARCHAR(20) NULL AFTER serie_nota,
  ADD COLUMN id_fornecedor INT         NULL AFTER numero_nota;

UPDATE contas_pagar cp
JOIN compras c ON c.id_compra = cp.id_pedido_compra
SET cp.modelo_nota = c.modelo_nota, cp.serie_nota = c.serie_nota,
    cp.numero_nota = c.numero_nota, cp.id_fornecedor = c.id_fornecedor;

ALTER TABLE contas_pagar
  DROP PRIMARY KEY,
  DROP COLUMN id_pedido_compra,
  MODIFY modelo_nota   VARCHAR(2)  NOT NULL,
  MODIFY serie_nota    VARCHAR(3)  NOT NULL,
  MODIFY numero_nota   VARCHAR(20) NOT NULL,
  MODIFY id_fornecedor INT         NOT NULL,
  ADD PRIMARY KEY (modelo_nota, serie_nota, numero_nota, id_fornecedor, numero_parcela);

-- 3) Compras: sai o id_compra, a nota vira a chave primária
ALTER TABLE compras
  MODIFY id_compra INT NOT NULL;          -- tira o AUTO_INCREMENT antes de remover a chave

ALTER TABLE compras
  DROP PRIMARY KEY,
  DROP COLUMN id_compra,
  DROP INDEX uq_compra_identificacao,     -- passa a ser a própria chave primária
  ADD PRIMARY KEY (modelo_nota, serie_nota, numero_nota, id_fornecedor),
  ADD KEY idx_compras_fornecedor (id_fornecedor),
  ADD KEY idx_compras_inclusao (data_inclusao),
  ADD CONSTRAINT fk_compras_fornecedor   FOREIGN KEY (id_fornecedor)    REFERENCES fornecedores (id_fornecedor),
  ADD CONSTRAINT fk_compras_funcionario  FOREIGN KEY (id_funcionario)   REFERENCES funcionarios (id_funcionario),
  ADD CONSTRAINT fk_compras_condicao     FOREIGN KEY (id_condicao)      REFERENCES condicao_pagamento (id_condicao),
  ADD CONSTRAINT fk_compras_transportador FOREIGN KEY (id_transportador) REFERENCES transportadores (id_transportador),
  ADD CONSTRAINT fk_compras_veiculo      FOREIGN KEY (id_veiculo)       REFERENCES veiculos (id_veiculo);

-- 4) Itens e parcelas apontam para a compra pela nota
ALTER TABLE compras_itens
  ADD CONSTRAINT fk_compras_itens_compra
    FOREIGN KEY (modelo_nota, serie_nota, numero_nota, id_fornecedor)
    REFERENCES compras (modelo_nota, serie_nota, numero_nota, id_fornecedor);

ALTER TABLE contas_pagar
  ADD CONSTRAINT fk_cp_compra
    FOREIGN KEY (modelo_nota, serie_nota, numero_nota, id_fornecedor)
    REFERENCES compras (modelo_nota, serie_nota, numero_nota, id_fornecedor);
