DROP DATABASE IF EXISTS sistema_web;
CREATE DATABASE sistema_web;
USE sistema_web;

CREATE TABLE paises (
    id_pais INT AUTO_INCREMENT PRIMARY KEY,
    pais VARCHAR(60) NOT NULL,
    sigla CHAR(3) NOT NULL UNIQUE,
     ddi VARCHAR(10) NOT NULL,
    moeda VARCHAR(30) NOT NULL,
    data_inclusao  DATETIME NOT NULL DEFAULT CURRENT_TIMESTAMP,
    data_alteracao DATETIME NOT NULL DEFAULT CURRENT_TIMESTAMP ON UPDATE CURRENT_TIMESTAMP,
    usuario        VARCHAR(50) DEFAULT NULL
);

CREATE TABLE estados (
    id_estado INT AUTO_INCREMENT PRIMARY KEY,
    estado VARCHAR(50) NOT NULL,
    uf VARCHAR(2) NOT NULL,
    id_pais INT NOT NULL,
    data_inclusao  DATETIME NOT NULL DEFAULT CURRENT_TIMESTAMP,
    data_alteracao DATETIME NOT NULL DEFAULT CURRENT_TIMESTAMP ON UPDATE CURRENT_TIMESTAMP,
    usuario        VARCHAR(50) DEFAULT NULL,
    CONSTRAINT uq_estado UNIQUE (uf, id_pais),
    CONSTRAINT fk_estado_pais
        FOREIGN KEY (id_pais) REFERENCES paises(id_pais)
);

CREATE TABLE cidades (
    id_cidade INT AUTO_INCREMENT PRIMARY KEY,
    cidade VARCHAR(60) NOT NULL,
    ddd VARCHAR(3) NOT NULL,
    id_estado INT NOT NULL,
    data_inclusao  DATETIME NOT NULL DEFAULT CURRENT_TIMESTAMP,
    data_alteracao DATETIME NOT NULL DEFAULT CURRENT_TIMESTAMP ON UPDATE CURRENT_TIMESTAMP,
    usuario        VARCHAR(50) DEFAULT NULL,
    CONSTRAINT uq_cidade UNIQUE (cidade, id_estado),
    CONSTRAINT fk_cidade_estado
        FOREIGN KEY (id_estado) REFERENCES estados(id_estado)
);

CREATE TABLE cargos (
    id_cargo INT AUTO_INCREMENT PRIMARY KEY,
    cargo VARCHAR(30) NOT NULL UNIQUE,
    data_inclusao  DATETIME NOT NULL DEFAULT CURRENT_TIMESTAMP,
    data_alteracao DATETIME NOT NULL DEFAULT CURRENT_TIMESTAMP ON UPDATE CURRENT_TIMESTAMP,
    usuario        VARCHAR(50) DEFAULT NULL
);

CREATE TABLE funcionarios (
    id_funcionario INT AUTO_INCREMENT PRIMARY KEY,
    funcionario VARCHAR(50) NOT NULL,
    apelido VARCHAR(50),
    telefone VARCHAR(15),
    id_cargo INT NOT NULL,
    salario DECIMAL(10,2),
    logradouro VARCHAR(50),
    numero VARCHAR(10),
    complemento VARCHAR(50),
    bairro VARCHAR(50),
    cep VARCHAR(8),
    id_cidade INT NOT NULL,
    cpf VARCHAR(11) NOT NULL UNIQUE,
    rg VARCHAR(20),
    data_nascimento DATE,
    email VARCHAR(50),
    data_contratado DATE,
    data_demitido DATE,
    data_inclusao  DATETIME NOT NULL DEFAULT CURRENT_TIMESTAMP,
    data_alteracao DATETIME NOT NULL DEFAULT CURRENT_TIMESTAMP ON UPDATE CURRENT_TIMESTAMP,
    usuario        VARCHAR(50) DEFAULT NULL,
    CONSTRAINT fk_funcionario_cidade
        FOREIGN KEY (id_cidade) REFERENCES cidades(id_cidade),
    CONSTRAINT fk_funcionario_cargo
        FOREIGN KEY (id_cargo) REFERENCES cargos(id_cargo)
);

CREATE TABLE formas_pagamento (
    id_forma_pagamento INT AUTO_INCREMENT PRIMARY KEY,
    forma_pagamento VARCHAR(50) NOT NULL UNIQUE,
    ativo BOOLEAN NOT NULL DEFAULT TRUE,
    data_inclusao  DATETIME NOT NULL DEFAULT CURRENT_TIMESTAMP,
    data_alteracao DATETIME NOT NULL DEFAULT CURRENT_TIMESTAMP ON UPDATE CURRENT_TIMESTAMP,
    usuario        VARCHAR(50) DEFAULT NULL
);

CREATE TABLE condicao_pagamento (
    id_condicao INT AUTO_INCREMENT PRIMARY KEY,
    cond_pagamento VARCHAR(50) NOT NULL UNIQUE,
    num_parcelas INT NOT NULL DEFAULT 1,
    taxa_juros DECIMAL(5,2) NOT NULL DEFAULT 0.00,
    multa DECIMAL(5,2) NOT NULL DEFAULT 0.00,
    desconto DECIMAL(5,2) NOT NULL DEFAULT 0.00,
    ativo BOOLEAN NOT NULL DEFAULT TRUE,
    data_inclusao  DATETIME NOT NULL DEFAULT CURRENT_TIMESTAMP,
    data_alteracao DATETIME NOT NULL DEFAULT CURRENT_TIMESTAMP ON UPDATE CURRENT_TIMESTAMP,
    usuario        VARCHAR(50) DEFAULT NULL
);

CREATE TABLE clientes (
    id_cliente INT AUTO_INCREMENT PRIMARY KEY,

    tipo VARCHAR(1) NOT NULL,
    cliente VARCHAR(50) NOT NULL,

    logradouro VARCHAR(40) NULL,
    numero VARCHAR(10) NULL,
    complemento VARCHAR(50) NULL,
    bairro VARCHAR(40) NULL,
    cep VARCHAR(8) NULL,

    id_cidade INT NOT NULL,

    email VARCHAR(50) NULL,
    telefone VARCHAR(15) NOT NULL,
    data_nascimento DATE NULL,

    cpf VARCHAR(11) NULL UNIQUE,
    cnpj VARCHAR(14) NULL UNIQUE,
    rg VARCHAR(20) NULL,
    inscricao_estadual VARCHAR(30) NULL,

    limiteCredito DECIMAL(10,2) NOT NULL DEFAULT 0.00,
    id_condicao INT NULL,

    data_inclusao DATETIME NOT NULL DEFAULT CURRENT_TIMESTAMP,
    data_alteracao DATETIME NOT NULL
        DEFAULT CURRENT_TIMESTAMP
        ON UPDATE CURRENT_TIMESTAMP,

    usuario VARCHAR(50) NULL,

    CONSTRAINT fk_cliente_cidade
        FOREIGN KEY (id_cidade)
        REFERENCES cidades(id_cidade),

    CONSTRAINT fk_cliente_condicao_pagamento
        FOREIGN KEY (id_condicao)
        REFERENCES condicao_pagamento(id_condicao)
);

CREATE TABLE fornecedores (
    id_fornecedor INT AUTO_INCREMENT PRIMARY KEY,
    tipo VARCHAR(1) NOT NULL,
    fornecedor VARCHAR(50) NOT NULL,
    nome_fantasia VARCHAR(50) NOT NULL,
    email VARCHAR(50) NOT NULL,
    telefone VARCHAR(15) NOT NULL,
    site VARCHAR (50) NOT NULL,
    logradouro VARCHAR(50) NOT NULL,
    numero VARCHAR(10) NOT NULL,
    complemento VARCHAR(60) NOT NULL,
    bairro VARCHAR(50) NOT NULL,
    cep VARCHAR(8) NOT NULL,
    cnpj VARCHAR(14) NOT NULL UNIQUE,
    cpf VARCHAR(11) UNIQUE,
    rg VARCHAR(20),
    limiteCredito DECIMAL (10,2) NOT NULL,
    id_cidade INT NOT NULL,
    id_condicao INT NULL,
    data_inclusao  DATETIME NOT NULL DEFAULT CURRENT_TIMESTAMP,
    data_alteracao DATETIME NOT NULL DEFAULT CURRENT_TIMESTAMP ON UPDATE CURRENT_TIMESTAMP,
    usuario        VARCHAR(50) DEFAULT NULL,
    CONSTRAINT fk_fornecedor_cidade
        FOREIGN KEY (id_cidade) REFERENCES cidades(id_cidade),
    CONSTRAINT fk_fornecedor_condicao_pagamento
        FOREIGN KEY (id_condicao) REFERENCES condicao_pagamento(id_condicao)
);

CREATE TABLE transportadores (
    id_transportador INT AUTO_INCREMENT PRIMARY KEY,
    tipo VARCHAR(1) NOT NULL,
    transportador VARCHAR(50) NOT NULL,
    logradouro VARCHAR(50) NOT NULL,
    numero VARCHAR(6) NOT NULL,
    complemento VARCHAR(20) NOT NULL,
    bairro VARCHAR(30) NOT NULL,
    id_cidade INT NOT NULL,
    cep VARCHAR(8) NOT NULL,
    cpf VARCHAR(11) NOT NULL,
    cnpj VARCHAR(14) NOT NULL,
    telefone VARCHAR(20) NOT NULL,
    email VARCHAR(50) NOT NULL,
    site VARCHAR(50) NOT NULL,
    inscricao_estadual VARCHAR(30),
    data_inclusao  DATETIME NOT NULL DEFAULT CURRENT_TIMESTAMP,
    data_alteracao DATETIME NOT NULL DEFAULT CURRENT_TIMESTAMP ON UPDATE CURRENT_TIMESTAMP,
    usuario        VARCHAR(50) DEFAULT NULL,
    CONSTRAINT fk_transportador_cidade
        FOREIGN KEY (id_cidade) REFERENCES cidades(id_cidade)
);

CREATE TABLE marcas_veiculo (
    id_marca_veiculo INT AUTO_INCREMENT PRIMARY KEY,
    marca VARCHAR(20) NOT NULL,
    data_inclusao  DATETIME NOT NULL DEFAULT CURRENT_TIMESTAMP,
    data_alteracao DATETIME NOT NULL DEFAULT CURRENT_TIMESTAMP ON UPDATE CURRENT_TIMESTAMP,
    usuario        VARCHAR(50) DEFAULT NULL
);

CREATE TABLE modelos (
    id_modelo INT AUTO_INCREMENT PRIMARY KEY,
    modelo VARCHAR(30) NOT NULL,
    id_marca_veiculo INT NOT NULL,
    data_inclusao  DATETIME NOT NULL DEFAULT CURRENT_TIMESTAMP,
    data_alteracao DATETIME NOT NULL DEFAULT CURRENT_TIMESTAMP ON UPDATE CURRENT_TIMESTAMP,
    usuario        VARCHAR(50) DEFAULT NULL,
    CONSTRAINT fk_modelo_marca_veiculo
        FOREIGN KEY (id_marca_veiculo) REFERENCES marcas_veiculo(id_marca_veiculo)
);

CREATE TABLE veiculos (
    id_veiculo INT AUTO_INCREMENT PRIMARY KEY,
    veiculo VARCHAR(30) NOT NULL,
    placa VARCHAR(7) NOT NULL,
    placa_mercosul VARCHAR(7) NOT NULL,
    id_estado INT NOT NULL,
    codigo_antt VARCHAR(20) NOT NULL,
    id_modelo INT NOT NULL,
    data_inclusao  DATETIME NOT NULL DEFAULT CURRENT_TIMESTAMP,
    data_alteracao DATETIME NOT NULL DEFAULT CURRENT_TIMESTAMP ON UPDATE CURRENT_TIMESTAMP,
    usuario        VARCHAR(50) DEFAULT NULL,
    CONSTRAINT fk_veiculo_estado
        FOREIGN KEY (id_estado) REFERENCES estados(id_estado),
    CONSTRAINT fk_veiculo_modelo
        FOREIGN KEY (id_modelo) REFERENCES modelos(id_modelo)
);

CREATE TABLE marcas (
    id_marca INT AUTO_INCREMENT PRIMARY KEY,
    marca VARCHAR(50) NOT NULL UNIQUE,
    data_inclusao  DATETIME NOT NULL DEFAULT CURRENT_TIMESTAMP,
    data_alteracao DATETIME NOT NULL DEFAULT CURRENT_TIMESTAMP ON UPDATE CURRENT_TIMESTAMP,
    usuario        VARCHAR(50) DEFAULT NULL
);

CREATE TABLE categorias (
    id_categoria INT AUTO_INCREMENT PRIMARY KEY,
    categoria VARCHAR(50) NOT NULL UNIQUE,
    descricao VARCHAR(50),
    data_inclusao  DATETIME NOT NULL DEFAULT CURRENT_TIMESTAMP,
    data_alteracao DATETIME NOT NULL DEFAULT CURRENT_TIMESTAMP ON UPDATE CURRENT_TIMESTAMP,
    usuario        VARCHAR(50) DEFAULT NULL
);

CREATE TABLE produtos (
    id_produto INT AUTO_INCREMENT PRIMARY KEY,
    produto VARCHAR(50) NOT NULL,
    unidade VARCHAR(3) NOT NULL,
    peso_bruto DECIMAL(10,3) NOT NULL,
    peso_liquido DECIMAL(10,3) NOT NULL,
    preco_venda DECIMAL(10,2) NOT NULL,
    preco_compra DECIMAL(10,2) NOT NULL DEFAULT 0.00,
    saldo DECIMAL(10,2) NOT NULL,
    id_marca INT NOT NULL,
    id_categoria INT NOT NULL,
    data_inclusao  DATETIME NOT NULL DEFAULT CURRENT_TIMESTAMP,
    data_alteracao DATETIME NOT NULL DEFAULT CURRENT_TIMESTAMP ON UPDATE CURRENT_TIMESTAMP,
    usuario        VARCHAR(50) DEFAULT NULL,
    CONSTRAINT fk_produto_marca
        FOREIGN KEY (id_marca) REFERENCES marcas(id_marca),
    CONSTRAINT fk_produto_categoria
        FOREIGN KEY (id_categoria) REFERENCES categorias(id_categoria)
);

CREATE TABLE condicao_pagamento_parcelas (
    id_condicao        INT NOT NULL,
    id_forma_pagamento INT NOT NULL,
    numero_parcela     INT NOT NULL,
    dias_vencimento    INT NOT NULL DEFAULT 0,
    percentual         DECIMAL(5,2) NOT NULL DEFAULT 100.00,
    data_inclusao      DATETIME NOT NULL DEFAULT CURRENT_TIMESTAMP,
    data_alteracao     DATETIME NOT NULL DEFAULT CURRENT_TIMESTAMP ON UPDATE CURRENT_TIMESTAMP,
    usuario            VARCHAR(50) DEFAULT NULL,

    PRIMARY KEY (id_condicao, numero_parcela),

    CONSTRAINT fk_cpp_condicao FOREIGN KEY (id_condicao)
        REFERENCES condicao_pagamento (id_condicao)
        ON DELETE CASCADE,
    CONSTRAINT fk_cpp_forma FOREIGN KEY (id_forma_pagamento)
        REFERENCES formas_pagamento (id_forma_pagamento)
);


-- ALTERADO: id_pedido_compra trocado pela identificação da nota (modelo, série, número e fornecedor).
-- A ligação com compras (fk_cp_compra) é criada no final, porque compras é criada depois.
CREATE TABLE contas_pagar (
    modelo_nota        VARCHAR(2)  NOT NULL,
    serie_nota         VARCHAR(3)  NOT NULL,
    numero_nota        VARCHAR(20) NOT NULL,
    id_fornecedor      INT NOT NULL,
    numero_parcela     INT NOT NULL,
    id_forma_pagamento INT NOT NULL,
    valor              DECIMAL(12,2) NOT NULL,
    vencimento         DATE NOT NULL,
    status             ENUM('ABERTA','PAGA','CANCELADA') NOT NULL DEFAULT 'ABERTA',
    data_pagamento     DATE DEFAULT NULL,
    data_inclusao      DATETIME NOT NULL DEFAULT CURRENT_TIMESTAMP,
    data_alteracao     DATETIME NOT NULL DEFAULT CURRENT_TIMESTAMP ON UPDATE CURRENT_TIMESTAMP,
    usuario            VARCHAR(50) DEFAULT NULL,
    PRIMARY KEY (modelo_nota, serie_nota, numero_nota, id_fornecedor, numero_parcela),
    INDEX idx_cp_status (status, vencimento),
    INDEX idx_cp_forma (id_forma_pagamento),
    CONSTRAINT fk_cp_forma FOREIGN KEY (id_forma_pagamento)
        REFERENCES formas_pagamento (id_forma_pagamento)
);

CREATE TABLE contas_receber (
    id_venda           INT NOT NULL,
    numero_parcela     INT NOT NULL,
    id_forma_pagamento INT NOT NULL,
    valor              DECIMAL(12,2) NOT NULL,
    vencimento         DATE NOT NULL,
    status             ENUM('ABERTA','RECEBIDA','CANCELADA') NOT NULL DEFAULT 'ABERTA',
    data_recebimento   DATE DEFAULT NULL,
    data_inclusao      DATETIME NOT NULL DEFAULT CURRENT_TIMESTAMP,
    data_alteracao     DATETIME NOT NULL DEFAULT CURRENT_TIMESTAMP ON UPDATE CURRENT_TIMESTAMP,
    usuario            VARCHAR(50) DEFAULT NULL,
    PRIMARY KEY (id_venda, numero_parcela),
    INDEX idx_cr_status (status, vencimento),
    INDEX idx_cr_forma (id_forma_pagamento),
    CONSTRAINT fk_cr_forma FOREIGN KEY (id_forma_pagamento)
        REFERENCES formas_pagamento (id_forma_pagamento)
);

CREATE TABLE logs (
    id            INT NOT NULL AUTO_INCREMENT,
    tipo          ENUM('ACESSO','ERRO','AUTH','AVISO') NOT NULL DEFAULT 'ACESSO',
    nivel         ENUM('INFO','WARN','ERROR') NOT NULL DEFAULT 'INFO',
    metodo        VARCHAR(10) DEFAULT NULL,
    rota          VARCHAR(255) DEFAULT NULL,
    status_code   INT DEFAULT NULL,
    duracao_ms    INT DEFAULT NULL,
    usuario       VARCHAR(100) DEFAULT NULL,
    ip            VARCHAR(45) DEFAULT NULL,
    mensagem      TEXT DEFAULT NULL,
    data_inclusao DATETIME NOT NULL DEFAULT CURRENT_TIMESTAMP,
    data_alteracao DATETIME NOT NULL DEFAULT CURRENT_TIMESTAMP ON UPDATE CURRENT_TIMESTAMP,
    usuario_log   VARCHAR(50) DEFAULT NULL,
    PRIMARY KEY (id),
    INDEX idx_tipo (tipo, nivel, data_inclusao),
    INDEX idx_usuario (usuario, data_inclusao)
);

CREATE TABLE compras (
    modelo_nota VARCHAR(2) NOT NULL DEFAULT '55',
    serie_nota VARCHAR(3) NOT NULL,
    numero_nota VARCHAR(20) NOT NULL,
    chave_acesso CHAR(45) NULL,
    natureza_operacao VARCHAR(60) NULL,
    protocolo_autorizacao VARCHAR(30) NULL,
    data_protocolo DATE NULL,
    hora_protocolo TIME NULL,

    data_emissao DATE NOT NULL,
    data_entrada DATE NOT NULL,
    hora_entrada TIME NULL,

    id_fornecedor INT NOT NULL,
    id_funcionario INT NOT NULL,
    id_condicao INT NOT NULL,
    id_transportador INT NULL,
    id_veiculo INT NULL,

    modalidade_frete VARCHAR(20) NOT NULL DEFAULT 'SEM_FRETE',
    quantidade_volumes INT NOT NULL DEFAULT 0,
    especie_volumes VARCHAR(60) NULL,
    marca_volumes VARCHAR(60) NULL,
    numeracao_volumes VARCHAR(60) NULL,
    peso_bruto DECIMAL(12,3) NOT NULL DEFAULT 0.000,
    peso_liquido DECIMAL(12,3) NOT NULL DEFAULT 0.000,

    valor_produtos DECIMAL(12,2) NOT NULL DEFAULT 0.00,
    base_calculo_icms DECIMAL(12,2) NOT NULL DEFAULT 0.00,
    valor_icms DECIMAL(12,2) NOT NULL DEFAULT 0.00,
    base_calculo_icms_st DECIMAL(12,2) NOT NULL DEFAULT 0.00,
    valor_icms_st DECIMAL(12,2) NOT NULL DEFAULT 0.00,
    valor_ipi DECIMAL(12,2) NOT NULL DEFAULT 0.00,
    valor_frete DECIMAL(12,2) NOT NULL DEFAULT 0.00,
    valor_seguro DECIMAL(12,2) NOT NULL DEFAULT 0.00,
    valor_desconto DECIMAL(12,2) NOT NULL DEFAULT 0.00,
    outras_despesas DECIMAL(12,2) NOT NULL DEFAULT 0.00,
    valor_total DECIMAL(12,2) NOT NULL DEFAULT 0.00,

    status VARCHAR(20) NOT NULL DEFAULT 'ABERTA',
    observacoes TEXT NULL,

    data_inclusao DATETIME NOT NULL DEFAULT CURRENT_TIMESTAMP,
    data_alteracao DATETIME NOT NULL DEFAULT CURRENT_TIMESTAMP
        ON UPDATE CURRENT_TIMESTAMP,
    usuario VARCHAR(50) DEFAULT NULL,

    -- ALTERADO: a compra é identificada pela nota (modelo, série, número e fornecedor)
    PRIMARY KEY (modelo_nota, serie_nota, numero_nota, id_fornecedor)
);

-- ALTERADO: id_compra trocado pela identificação da nota (modelo, série, número e fornecedor)
CREATE TABLE compras_itens (
    modelo_nota VARCHAR(2) NOT NULL,
    serie_nota VARCHAR(3) NOT NULL,
    numero_nota VARCHAR(20) NOT NULL,
    id_fornecedor INT NOT NULL,
    numero_item INT NOT NULL,
    id_produto INT NOT NULL,

    quantidade DECIMAL(10,2) NOT NULL,
    valor_unitario DECIMAL(12,2) NOT NULL,
    valor_desconto DECIMAL(12,2) NOT NULL DEFAULT 0.00,
    valor_total DECIMAL(12,2) NOT NULL,

    data_inclusao DATETIME NOT NULL DEFAULT CURRENT_TIMESTAMP,
    data_alteracao DATETIME NOT NULL DEFAULT CURRENT_TIMESTAMP
        ON UPDATE CURRENT_TIMESTAMP,
    usuario VARCHAR(50) DEFAULT NULL,

    PRIMARY KEY (modelo_nota, serie_nota, numero_nota, id_fornecedor, numero_item),

    INDEX idx_compras_itens_produto (id_produto),

    CONSTRAINT fk_compras_itens_compra
        FOREIGN KEY (modelo_nota, serie_nota, numero_nota, id_fornecedor)
        REFERENCES compras(modelo_nota, serie_nota, numero_nota, id_fornecedor)
        ON DELETE RESTRICT
        ON UPDATE RESTRICT,

    CONSTRAINT fk_compras_itens_produto
        FOREIGN KEY (id_produto)
        REFERENCES produtos(id_produto)
        ON DELETE RESTRICT
        ON UPDATE RESTRICT
) ENGINE = InnoDB;

ALTER TABLE transportadores
  MODIFY complemento VARCHAR(20) NULL,
  MODIFY cpf VARCHAR(11) NULL,
  MODIFY cnpj VARCHAR(14) NULL,
  MODIFY email VARCHAR(50) NULL,
  MODIFY site VARCHAR(50) NULL,
  ADD CONSTRAINT uq_transportador_cpf UNIQUE (cpf),
  ADD CONSTRAINT uq_transportador_cnpj UNIQUE (cnpj);

ALTER TABLE marcas_veiculo
  ADD CONSTRAINT uq_marca_veiculo UNIQUE (marca);

ALTER TABLE modelos
  ADD CONSTRAINT uq_modelo_marca UNIQUE (modelo, id_marca_veiculo);

ALTER TABLE veiculos
  MODIFY placa_mercosul CHAR(1) NOT NULL DEFAULT 'N',
  ADD CONSTRAINT uq_veiculo_placa UNIQUE (placa);


-- REMOVIDO (repetido): ALTER TABLE modelos ADD CONSTRAINT uq_modelo_marca ... (já criado acima)

  USE sistema_web;
SET SQL_SAFE_UPDATES = 0;

ALTER TABLE transportadores
  MODIFY complemento VARCHAR(20) NULL,
  MODIFY cpf         VARCHAR(11) NULL,
  MODIFY cnpj        VARCHAR(14) NULL,
  MODIFY email       VARCHAR(50) NULL,
  MODIFY site        VARCHAR(50) NULL;

UPDATE transportadores SET cpf  = NULL WHERE cpf  = '';
UPDATE transportadores SET cnpj = NULL WHERE cnpj = '';

-- REMOVIDO (repetido): ALTER TABLE transportadores ADD CONSTRAINT uq_transportador_cpf / uq_transportador_cnpj
-- (já criados acima)

SET SQL_SAFE_UPDATES = 1;

SELECT c.coluna AS coluna_faltando
FROM (
  SELECT 'modelo_nota' AS coluna UNION SELECT 'serie_nota' UNION SELECT 'numero_nota'
  UNION SELECT 'data_emissao' UNION SELECT 'data_entrada' UNION SELECT 'id_fornecedor'
  UNION SELECT 'id_funcionario' UNION SELECT 'id_condicao' UNION SELECT 'id_transportador'
  UNION SELECT 'id_veiculo' UNION SELECT 'modalidade_frete' UNION SELECT 'valor_produtos'
  UNION SELECT 'valor_frete' UNION SELECT 'valor_seguro' UNION SELECT 'outras_despesas'
  UNION SELECT 'valor_total' UNION SELECT 'status' UNION SELECT 'observacoes'
  UNION SELECT 'usuario' UNION SELECT 'base_vencimento'
) c
LEFT JOIN information_schema.COLUMNS i
  ON i.TABLE_SCHEMA = 'sistema_web'
 AND i.TABLE_NAME = 'compras'
 AND i.COLUMN_NAME = c.coluna
WHERE i.COLUMN_NAME IS NULL;


USE sistema_web;

ALTER TABLE contas_pagar
  ADD COLUMN dias_vencimento INT NULL AFTER vencimento,
  ADD COLUMN percentual DECIMAL(5,2) NULL AFTER dias_vencimento;

  USE sistema_web;

USE sistema_web;

ALTER TABLE compras
  DROP COLUMN peso_bruto,
  DROP COLUMN peso_liquido;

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

ALTER TABLE compras_itens
  ADD COLUMN preco_compra_anterior DECIMAL(10,2) NULL AFTER valor_total;

-- 2.5) A API de compras exige InnoDB (transações)
ALTER TABLE compras ENGINE = InnoDB;

USE sistema_web;
SELECT TABLE_NAME, COLUMN_NAME, COLUMN_TYPE, IS_NULLABLE
FROM information_schema.COLUMNS
WHERE TABLE_SCHEMA = 'sistema_web'
ORDER BY TABLE_NAME, ORDINAL_POSITION;

ALTER TABLE fornecedores MODIFY cep VARCHAR(8) NULL;


-- =====================================================================
-- ADICIONADO (12/2026): o que o sistema passou a usar e não estava no script
-- =====================================================================

USE sistema_web;

-- Veículo ligado à transportadora (vazio = frota própria)
ALTER TABLE veiculos
  ADD COLUMN id_transportador INT NULL AFTER codigo_antt,
  ADD CONSTRAINT fk_veiculos_transportador
      FOREIGN KEY (id_transportador) REFERENCES transportadores(id_transportador);

-- Produto: custo médio (calculado pelas compras) e regras de valores
ALTER TABLE produtos
  ADD COLUMN custo_medio DECIMAL(12,4) NOT NULL DEFAULT 0.0000 AFTER preco_compra,
  ADD CONSTRAINT chk_produtos_saldo        CHECK (saldo >= 0),
  ADD CONSTRAINT chk_produtos_preco_venda  CHECK (preco_venda >= 0),
  ADD CONSTRAINT chk_produtos_preco_compra CHECK (preco_compra >= 0),
  ADD CONSTRAINT chk_produtos_custo_medio  CHECK (custo_medio >= 0),
  ADD CONSTRAINT chk_produtos_pesos        CHECK (peso_liquido <= peso_bruto);

-- Compra: data-base dos vencimentos (EMISSAO ou CHEGADA) e ligações com os cadastros
ALTER TABLE compras
  ADD COLUMN base_vencimento VARCHAR(10) NULL,
  ADD INDEX idx_compras_fornecedor (id_fornecedor),
  ADD INDEX idx_compras_inclusao (data_inclusao),
  ADD CONSTRAINT fk_compras_fornecedor    FOREIGN KEY (id_fornecedor)    REFERENCES fornecedores(id_fornecedor),
  ADD CONSTRAINT fk_compras_funcionario   FOREIGN KEY (id_funcionario)   REFERENCES funcionarios(id_funcionario),
  ADD CONSTRAINT fk_compras_condicao      FOREIGN KEY (id_condicao)      REFERENCES condicao_pagamento(id_condicao),
  ADD CONSTRAINT fk_compras_transportador FOREIGN KEY (id_transportador) REFERENCES transportadores(id_transportador),
  ADD CONSTRAINT fk_compras_veiculo       FOREIGN KEY (id_veiculo)       REFERENCES veiculos(id_veiculo);

-- Item da compra: custo real de 1 unidade (valor com desconto + rateio de frete, seguro e despesas)
ALTER TABLE compras_itens
  ADD COLUMN custo_unitario DECIMAL(12,4) NULL AFTER valor_total;

-- Parcelas a pagar ligadas à compra pela nota
ALTER TABLE contas_pagar
  ADD CONSTRAINT fk_cp_compra
      FOREIGN KEY (modelo_nota, serie_nota, numero_nota, id_fornecedor)
      REFERENCES compras(modelo_nota, serie_nota, numero_nota, id_fornecedor);

-- Vendas
CREATE TABLE vendas (
    id_venda          INT AUTO_INCREMENT PRIMARY KEY,
    data_venda        DATE NOT NULL,
    id_cliente        INT NULL,                       -- vazio = consumidor final (só à vista)
    id_funcionario    INT NOT NULL,                   -- vendedor
    id_condicao       INT NOT NULL,
    valor_produtos    DECIMAL(12,2) NOT NULL DEFAULT 0.00,
    valor_desconto    DECIMAL(12,2) NOT NULL DEFAULT 0.00,
    valor_total       DECIMAL(12,2) NOT NULL DEFAULT 0.00,
    custo_total       DECIMAL(12,2) NOT NULL DEFAULT 0.00,
    status            VARCHAR(20) NOT NULL DEFAULT 'REGISTRADA',
    observacoes       TEXT NULL,
    data_cancelamento DATETIME NULL,
    data_inclusao     DATETIME NOT NULL DEFAULT CURRENT_TIMESTAMP,
    data_alteracao    DATETIME NOT NULL DEFAULT CURRENT_TIMESTAMP ON UPDATE CURRENT_TIMESTAMP,
    usuario           VARCHAR(50) DEFAULT NULL,
    INDEX idx_vendas_data (data_venda),
    INDEX idx_vendas_cliente (id_cliente),
    CONSTRAINT fk_vendas_cliente
        FOREIGN KEY (id_cliente) REFERENCES clientes(id_cliente),
    CONSTRAINT fk_vendas_funcionario
        FOREIGN KEY (id_funcionario) REFERENCES funcionarios(id_funcionario),
    CONSTRAINT fk_vendas_condicao
        FOREIGN KEY (id_condicao) REFERENCES condicao_pagamento(id_condicao),
    CONSTRAINT chk_vendas_status CHECK (status IN ('REGISTRADA', 'CANCELADA')),
    CONSTRAINT chk_vendas_valores CHECK (valor_produtos >= 0 AND valor_desconto >= 0
                                         AND valor_total >= 0 AND custo_total >= 0)
) ENGINE = InnoDB;

CREATE TABLE vendas_itens (
    id_venda       INT NOT NULL,
    numero_item    INT NOT NULL,
    id_produto     INT NOT NULL,
    quantidade     DECIMAL(10,2) NOT NULL,
    valor_unitario DECIMAL(12,2) NOT NULL,            -- preço de venda do cadastro no momento
    valor_desconto DECIMAL(12,2) NOT NULL DEFAULT 0.00,
    valor_total    DECIMAL(12,2) NOT NULL,
    custo_unitario DECIMAL(12,4) NOT NULL,            -- custo médio do produto no momento da venda
    data_inclusao  DATETIME NOT NULL DEFAULT CURRENT_TIMESTAMP,
    usuario        VARCHAR(50) DEFAULT NULL,
    PRIMARY KEY (id_venda, numero_item),
    INDEX idx_vendas_itens_produto (id_produto),
    CONSTRAINT fk_vendas_itens_venda
        FOREIGN KEY (id_venda) REFERENCES vendas(id_venda),
    CONSTRAINT fk_vendas_itens_produto
        FOREIGN KEY (id_produto) REFERENCES produtos(id_produto),
    CONSTRAINT chk_vendas_itens_valores CHECK (quantidade > 0 AND valor_unitario >= 0
                                               AND valor_desconto >= 0 AND valor_total >= 0)
) ENGINE = InnoDB;

-- Parcelas a receber: dias/percentual da parcela e ligação com a venda
ALTER TABLE contas_receber
  ADD COLUMN dias_vencimento INT NULL AFTER vencimento,
  ADD COLUMN percentual DECIMAL(5,2) NULL AFTER dias_vencimento,
  ADD CONSTRAINT fk_cr_venda FOREIGN KEY (id_venda) REFERENCES vendas(id_venda);

SELECT * FROM sistema_web.vendas;

-- =====================================================================
-- ADICIONADO (09/12/2026): Usuários e login
--
-- usuarios : quem pode entrar no sistema.
--   perfil ADMIN   -> usa tudo e cadastra/desativa usuários
--   perfil USUARIO -> usa o sistema, mas não mexe em usuários
--
-- A senha NUNCA é gravada em texto: senha_hash guarda o resultado do scrypt
-- no formato  scrypt$N$r$p$sal$hash  (ver lib/senha.js).
--
-- Primeiro acesso: login  admin  e senha provisória  Admin@2026
-- O sistema obriga a trocar essa senha no primeiro login (trocar_senha = 1).
-- =====================================================================

USE sistema_web;

CREATE TABLE usuarios (
  id_usuario         INT NOT NULL AUTO_INCREMENT,
  nome               VARCHAR(80) NOT NULL,
  login              VARCHAR(30) NOT NULL,
  senha_hash         VARCHAR(255) NOT NULL,
  perfil             VARCHAR(10) NOT NULL DEFAULT 'USUARIO',
  ativo              TINYINT(1) NOT NULL DEFAULT 1,
  trocar_senha       TINYINT(1) NOT NULL DEFAULT 1,   -- 1 = precisa trocar a senha no próximo login
  tentativas_falhas  INT NOT NULL DEFAULT 0,          -- senhas erradas seguidas
  bloqueado_ate      DATETIME NULL,                   -- bloqueio temporário após muitas tentativas
  ultimo_acesso      DATETIME NULL,
  data_inclusao      DATETIME NOT NULL DEFAULT CURRENT_TIMESTAMP,
  data_alteracao     DATETIME NOT NULL DEFAULT CURRENT_TIMESTAMP ON UPDATE CURRENT_TIMESTAMP,
  usuario            VARCHAR(50) NULL,
  PRIMARY KEY (id_usuario),
  CONSTRAINT uq_usuarios_login UNIQUE (login),
  CONSTRAINT chk_usuarios_perfil CHECK (perfil IN ('ADMIN', 'USUARIO')),
  CONSTRAINT chk_usuarios_login CHECK (login REGEXP '^[a-z0-9._]{3,30}$')
) ENGINE = InnoDB;

-- Primeiro administrador (senha provisória: Admin@2026 — trocar no primeiro acesso)
INSERT INTO usuarios (nome, login, senha_hash, perfil, ativo, trocar_senha, usuario)
VALUES ('ADMINISTRADOR', 'admin', 'scrypt$16384$8$1$P1i/Vf7hs1J3oaXYJsqleg==$rG1ZXyjkaboCn/5xknEUKVb7UelmVXx4GfTQlb0uZJ2kOA9SsfkfI0Q9L1G6eGHNJuEzNfYwJ9QxYzltIGlpZQ==', 'ADMIN', 1, 1, 'SISTEMA');
