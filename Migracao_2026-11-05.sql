-- =====================================================================
-- Migração de 05/11/2026
-- Rode uma vez no banco do sistema. Antes, faça um backup.
-- Se um comando der erro dizendo que a coluna/índice já existe,
-- é porque aquela parte já estava aplicada: pule para o próximo.
-- =====================================================================


-- ---------------------------------------------------------------------
-- 1) FORNECEDORES
-- CPF e CNPJ têm índice único. Gravar '' no documento que não se aplica
-- faz o 2º fornecedor PJ (ou PF) dar "Duplicate entry ''".
-- O certo é NULL (o índice único aceita vários NULL), então o CNPJ
-- precisa aceitar NULL para pessoa física.
-- E-mail, site e endereço aparecem como opcionais na tela.
-- ---------------------------------------------------------------------
ALTER TABLE fornecedores
  MODIFY cnpj        VARCHAR(14) NULL,
  MODIFY email       VARCHAR(50) NULL,
  MODIFY site        VARCHAR(50) NULL,
  MODIFY logradouro  VARCHAR(50) NULL,
  MODIFY numero      VARCHAR(10) NULL,
  MODIFY complemento VARCHAR(60) NULL,
  MODIFY bairro      VARCHAR(50) NULL;

-- Corrige os registros já gravados com documento vazio
UPDATE fornecedores SET cpf  = NULL WHERE cpf  = '';
UPDATE fornecedores SET cnpj = NULL WHERE cnpj = '';


-- ---------------------------------------------------------------------
-- 2) COMPRAS
-- Confira antes com:  SHOW CREATE TABLE compras;
-- ---------------------------------------------------------------------

-- 2.1) Chave primária (pule se a tabela já tiver id_compra)
-- ALTER TABLE compras
--   ADD COLUMN id_compra INT NOT NULL AUTO_INCREMENT PRIMARY KEY FIRST;

-- 2.2) Data-base dos vencimentos (pule se já existir base_vencimento)
-- ALTER TABLE compras
--   ADD COLUMN base_vencimento VARCHAR(10) NOT NULL DEFAULT 'EMISSAO' AFTER id_condicao;

-- 2.3) Índice único da nota (a API confere exatamente esta ordem de colunas)
-- ALTER TABLE compras
--   ADD CONSTRAINT uq_compras_nota UNIQUE (id_fornecedor, modelo_nota, serie_nota, numero_nota);

-- 2.4) Preço de compra anterior do produto: usado para o cancelamento
--      devolver o preço. A compra funciona sem esta coluna, mas aí o
--      cancelamento não consegue voltar ao preço de antes da 1ª compra.
ALTER TABLE compras_itens
  ADD COLUMN preco_compra_anterior DECIMAL(10,2) NULL AFTER valor_total;

-- 2.5) A API de compras exige InnoDB (transações)
ALTER TABLE compras ENGINE = InnoDB;


-- ---------------------------------------------------------------------
-- 3) FORNECEDORES: condição de pagamento obrigatória
-- O sistema passou a exigir a condição no cadastro e na edição.
-- Veja quem ainda está sem condição e preencha pela tela de fornecedores:
-- ---------------------------------------------------------------------
SELECT id_fornecedor, fornecedor FROM fornecedores WHERE id_condicao IS NULL;

-- Opcional: depois que todos tiverem condição, o banco também passa a exigir
-- ALTER TABLE fornecedores MODIFY id_condicao INT NOT NULL;


-- ---------------------------------------------------------------------
-- 4) PRODUTOS: valores válidos garantidos pelo banco (adicionado em 12/11/2026)
-- Até 05/11/2026 a API de produtos aceitava saldo, preços e pesos negativos.
-- Agora a API recusa, e estas restrições recusam também SQL direto.
-- Precisa de MySQL 8.0.16 ou mais novo (versões antigas ignoram CHECK).
-- ---------------------------------------------------------------------

-- 4.1) Backup antes de mexer (troque a data do nome se rodar em outro dia)
CREATE TABLE produtos_backup_20261112 LIKE produtos;
INSERT INTO produtos_backup_20261112 SELECT * FROM produtos;

-- 4.2) Confira quem viola alguma regra. O ALTER TABLE abaixo falha
--      enquanto esta consulta retornar linhas: corrija ou apague esses
--      produtos antes (produto usado em compra não pode ser apagado).
SELECT id_produto, produto, saldo, preco_venda, preco_compra, peso_bruto, peso_liquido
FROM produtos
WHERE saldo < 0 OR preco_venda < 0 OR preco_compra < 0 OR peso_liquido > peso_bruto;

-- 4.3) No banco de desenvolvimento em 12/11/2026 só o produto 3
--      ("PRODUTO TESTE CLAUDE", cadastro de teste sem nenhuma compra) violava
--      as regras e foi apagado com:
-- DELETE FROM produtos WHERE id_produto = 3
--   AND NOT EXISTS (SELECT 1 FROM compras_itens WHERE id_produto = 3);

-- 4.4) Restrições
ALTER TABLE produtos
  ADD CONSTRAINT chk_produtos_saldo        CHECK (saldo >= 0),
  ADD CONSTRAINT chk_produtos_preco_venda  CHECK (preco_venda >= 0),
  ADD CONSTRAINT chk_produtos_preco_compra CHECK (preco_compra >= 0),
  ADD CONSTRAINT chk_produtos_pesos        CHECK (peso_liquido <= peso_bruto);


-- ---------------------------------------------------------------------
-- 5) VEÍCULOS: transportadora dona do veículo (adicionado em 12/11/2026)
-- Vazio (NULL) = frota própria. Na compra:
--   CIF / FOB / TERCEIROS -> só veículos da transportadora selecionada
--   PRÓPRIO               -> só veículos da frota própria
-- Os veículos já cadastrados ficam como frota própria; ajuste pela tela.
-- ---------------------------------------------------------------------
ALTER TABLE veiculos
  ADD COLUMN id_transportador INT NULL AFTER codigo_antt,
  ADD CONSTRAINT fk_veiculos_transportador
    FOREIGN KEY (id_transportador) REFERENCES transportadores (id_transportador);
