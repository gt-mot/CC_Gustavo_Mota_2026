-- =====================================================================
-- SISTEMA WEB - script completo do banco (versão limpa para o MySQL Workbench)
--
-- ATENÇÃO: este script APAGA o banco sistema_web e cria tudo de novo, VAZIO.
-- Todos os cadastros, compras e vendas gravados somem. Use só para montar o
-- banco do zero (outro PC, apresentação). Faça um backup antes, se precisar.
--
-- Como rodar no Workbench: cole tudo e clique no raio (Execute) — não use o
-- raio com cursor, que roda só um comando.
--
-- Primeiro acesso ao sistema: login  admin  e senha provisória  Admin@2026
-- (o sistema obriga a trocar essa senha no primeiro login).
-- =====================================================================

DROP DATABASE IF EXISTS sistema_web;
CREATE DATABASE sistema_web;
USE sistema_web;

-- ---------------------------------------------------------------------
-- Localização
-- ---------------------------------------------------------------------
CREATE TABLE paises (
    id_pais        INT AUTO_INCREMENT PRIMARY KEY,
    pais           VARCHAR(60) NOT NULL,
    sigla          CHAR(3) NOT NULL UNIQUE,
    ddi            VARCHAR(10) NOT NULL,
    moeda          VARCHAR(30) NOT NULL,
    data_inclusao  DATETIME NOT NULL DEFAULT CURRENT_TIMESTAMP,
    data_alteracao DATETIME NOT NULL DEFAULT CURRENT_TIMESTAMP ON UPDATE CURRENT_TIMESTAMP,
    usuario        VARCHAR(50) DEFAULT NULL
);

CREATE TABLE estados (
    id_estado      INT AUTO_INCREMENT PRIMARY KEY,
    estado         VARCHAR(50) NOT NULL,
    uf             VARCHAR(2) NOT NULL,
    id_pais        INT NOT NULL,
    data_inclusao  DATETIME NOT NULL DEFAULT CURRENT_TIMESTAMP,
    data_alteracao DATETIME NOT NULL DEFAULT CURRENT_TIMESTAMP ON UPDATE CURRENT_TIMESTAMP,
    usuario        VARCHAR(50) DEFAULT NULL,
    CONSTRAINT uq_estado UNIQUE (uf, id_pais),
    CONSTRAINT fk_estado_pais FOREIGN KEY (id_pais) REFERENCES paises(id_pais)
);

CREATE TABLE cidades (
    id_cidade      INT AUTO_INCREMENT PRIMARY KEY,
    cidade         VARCHAR(60) NOT NULL,
    ddd            VARCHAR(3) NOT NULL,
    id_estado      INT NOT NULL,
    data_inclusao  DATETIME NOT NULL DEFAULT CURRENT_TIMESTAMP,
    data_alteracao DATETIME NOT NULL DEFAULT CURRENT_TIMESTAMP ON UPDATE CURRENT_TIMESTAMP,
    usuario        VARCHAR(50) DEFAULT NULL,
    CONSTRAINT uq_cidade UNIQUE (cidade, id_estado),
    CONSTRAINT fk_cidade_estado FOREIGN KEY (id_estado) REFERENCES estados(id_estado)
);

-- ---------------------------------------------------------------------
-- Pessoas
-- ---------------------------------------------------------------------
CREATE TABLE cargos (
    id_cargo       INT AUTO_INCREMENT PRIMARY KEY,
    cargo          VARCHAR(30) NOT NULL UNIQUE,
    data_inclusao  DATETIME NOT NULL DEFAULT CURRENT_TIMESTAMP,
    data_alteracao DATETIME NOT NULL DEFAULT CURRENT_TIMESTAMP ON UPDATE CURRENT_TIMESTAMP,
    usuario        VARCHAR(50) DEFAULT NULL
);

CREATE TABLE funcionarios (
    id_funcionario  INT AUTO_INCREMENT PRIMARY KEY,
    funcionario     VARCHAR(50) NOT NULL,
    apelido         VARCHAR(50),
    telefone        VARCHAR(15),
    id_cargo        INT NOT NULL,
    salario         DECIMAL(10,2),
    logradouro      VARCHAR(50),
    numero          VARCHAR(10),
    complemento     VARCHAR(50),
    bairro          VARCHAR(50),
    cep             VARCHAR(8),
    id_cidade       INT NOT NULL,
    cpf             VARCHAR(11) NOT NULL UNIQUE,
    rg              VARCHAR(20),
    data_nascimento DATE,
    email           VARCHAR(50),
    data_contratado DATE,
    data_demitido   DATE,
    data_inclusao   DATETIME NOT NULL DEFAULT CURRENT_TIMESTAMP,
    data_alteracao  DATETIME NOT NULL DEFAULT CURRENT_TIMESTAMP ON UPDATE CURRENT_TIMESTAMP,
    usuario         VARCHAR(50) DEFAULT NULL,
    CONSTRAINT fk_funcionario_cidade FOREIGN KEY (id_cidade) REFERENCES cidades(id_cidade),
    CONSTRAINT fk_funcionario_cargo  FOREIGN KEY (id_cargo)  REFERENCES cargos(id_cargo)
);

-- ---------------------------------------------------------------------
-- Pagamento
-- ---------------------------------------------------------------------
CREATE TABLE formas_pagamento (
    id_forma_pagamento INT AUTO_INCREMENT PRIMARY KEY,
    forma_pagamento    VARCHAR(50) NOT NULL UNIQUE,
    ativo              BOOLEAN NOT NULL DEFAULT TRUE,
    data_inclusao      DATETIME NOT NULL DEFAULT CURRENT_TIMESTAMP,
    data_alteracao     DATETIME NOT NULL DEFAULT CURRENT_TIMESTAMP ON UPDATE CURRENT_TIMESTAMP,
    usuario            VARCHAR(50) DEFAULT NULL
);

CREATE TABLE condicao_pagamento (
    id_condicao    INT AUTO_INCREMENT PRIMARY KEY,
    cond_pagamento VARCHAR(50) NOT NULL UNIQUE,
    num_parcelas   INT NOT NULL DEFAULT 1,
    taxa_juros     DECIMAL(5,2) NOT NULL DEFAULT 0.00,
    multa          DECIMAL(5,2) NOT NULL DEFAULT 0.00,
    desconto       DECIMAL(5,2) NOT NULL DEFAULT 0.00,
    ativo          BOOLEAN NOT NULL DEFAULT TRUE,
    data_inclusao  DATETIME NOT NULL DEFAULT CURRENT_TIMESTAMP,
    data_alteracao DATETIME NOT NULL DEFAULT CURRENT_TIMESTAMP ON UPDATE CURRENT_TIMESTAMP,
    usuario        VARCHAR(50) DEFAULT NULL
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
        REFERENCES condicao_pagamento (id_condicao) ON DELETE CASCADE,
    CONSTRAINT fk_cpp_forma FOREIGN KEY (id_forma_pagamento)
        REFERENCES formas_pagamento (id_forma_pagamento)
);

-- ---------------------------------------------------------------------
-- Clientes e fornecedores
-- ---------------------------------------------------------------------
CREATE TABLE clientes (
    id_cliente         INT AUTO_INCREMENT PRIMARY KEY,
    tipo               VARCHAR(1) NOT NULL,
    cliente            VARCHAR(50) NOT NULL,
    logradouro         VARCHAR(40) NULL,
    numero             VARCHAR(10) NULL,
    complemento        VARCHAR(50) NULL,
    bairro             VARCHAR(40) NULL,
    cep                VARCHAR(8) NULL,
    id_cidade          INT NOT NULL,
    email              VARCHAR(50) NULL,
    telefone           VARCHAR(15) NOT NULL,
    data_nascimento    DATE NULL,
    cpf                VARCHAR(11) NULL UNIQUE,
    cnpj               VARCHAR(14) NULL UNIQUE,
    rg                 VARCHAR(20) NULL,
    inscricao_estadual VARCHAR(30) NULL,
    limiteCredito      DECIMAL(10,2) NOT NULL DEFAULT 0.00,
    id_condicao        INT NULL,
    data_inclusao      DATETIME NOT NULL DEFAULT CURRENT_TIMESTAMP,
    data_alteracao     DATETIME NOT NULL DEFAULT CURRENT_TIMESTAMP ON UPDATE CURRENT_TIMESTAMP,
    usuario            VARCHAR(50) NULL,
    CONSTRAINT fk_cliente_cidade FOREIGN KEY (id_cidade) REFERENCES cidades(id_cidade),
    CONSTRAINT fk_cliente_condicao_pagamento FOREIGN KEY (id_condicao) REFERENCES condicao_pagamento(id_condicao)
);

CREATE TABLE fornecedores (
    id_fornecedor  INT AUTO_INCREMENT PRIMARY KEY,
    tipo           VARCHAR(1) NOT NULL,
    fornecedor     VARCHAR(50) NOT NULL,
    nome_fantasia  VARCHAR(50) NOT NULL,
    email          VARCHAR(50) NULL,
    telefone       VARCHAR(15) NOT NULL,
    site           VARCHAR(50) NULL,
    logradouro     VARCHAR(50) NULL,
    numero         VARCHAR(10) NULL,
    complemento    VARCHAR(60) NULL,
    bairro         VARCHAR(50) NULL,
    cep            VARCHAR(8) NULL,
    cnpj           VARCHAR(14) NULL UNIQUE,
    cpf            VARCHAR(11) UNIQUE,
    rg             VARCHAR(20),
    limiteCredito  DECIMAL(10,2) NOT NULL,
    id_cidade      INT NOT NULL,
    id_condicao    INT NULL,
    data_inclusao  DATETIME NOT NULL DEFAULT CURRENT_TIMESTAMP,
    data_alteracao DATETIME NOT NULL DEFAULT CURRENT_TIMESTAMP ON UPDATE CURRENT_TIMESTAMP,
    usuario        VARCHAR(50) DEFAULT NULL,
    CONSTRAINT fk_fornecedor_cidade FOREIGN KEY (id_cidade) REFERENCES cidades(id_cidade),
    CONSTRAINT fk_fornecedor_condicao_pagamento FOREIGN KEY (id_condicao) REFERENCES condicao_pagamento(id_condicao)
);

-- ---------------------------------------------------------------------
-- Transporte
-- ---------------------------------------------------------------------
CREATE TABLE transportadores (
    id_transportador   INT AUTO_INCREMENT PRIMARY KEY,
    tipo               VARCHAR(1) NOT NULL,
    transportador      VARCHAR(50) NOT NULL,
    logradouro         VARCHAR(50) NOT NULL,
    numero             VARCHAR(6) NOT NULL,
    complemento        VARCHAR(20) NULL,
    bairro             VARCHAR(30) NOT NULL,
    id_cidade          INT NOT NULL,
    cep                VARCHAR(8) NOT NULL,
    cpf                VARCHAR(11) NULL,
    cnpj               VARCHAR(14) NULL,
    telefone           VARCHAR(20) NOT NULL,
    email              VARCHAR(50) NULL,
    site               VARCHAR(50) NULL,
    inscricao_estadual VARCHAR(30),
    data_inclusao      DATETIME NOT NULL DEFAULT CURRENT_TIMESTAMP,
    data_alteracao     DATETIME NOT NULL DEFAULT CURRENT_TIMESTAMP ON UPDATE CURRENT_TIMESTAMP,
    usuario            VARCHAR(50) DEFAULT NULL,
    CONSTRAINT uq_transportador_cpf  UNIQUE (cpf),
    CONSTRAINT uq_transportador_cnpj UNIQUE (cnpj),
    CONSTRAINT fk_transportador_cidade FOREIGN KEY (id_cidade) REFERENCES cidades(id_cidade)
);

CREATE TABLE marcas_veiculo (
    id_marca_veiculo INT AUTO_INCREMENT PRIMARY KEY,
    marca            VARCHAR(20) NOT NULL,
    data_inclusao    DATETIME NOT NULL DEFAULT CURRENT_TIMESTAMP,
    data_alteracao   DATETIME NOT NULL DEFAULT CURRENT_TIMESTAMP ON UPDATE CURRENT_TIMESTAMP,
    usuario          VARCHAR(50) DEFAULT NULL,
    CONSTRAINT uq_marca_veiculo UNIQUE (marca)
);

CREATE TABLE modelos (
    id_modelo        INT AUTO_INCREMENT PRIMARY KEY,
    modelo           VARCHAR(30) NOT NULL,
    id_marca_veiculo INT NOT NULL,
    data_inclusao    DATETIME NOT NULL DEFAULT CURRENT_TIMESTAMP,
    data_alteracao   DATETIME NOT NULL DEFAULT CURRENT_TIMESTAMP ON UPDATE CURRENT_TIMESTAMP,
    usuario          VARCHAR(50) DEFAULT NULL,
    CONSTRAINT uq_modelo_marca UNIQUE (modelo, id_marca_veiculo),
    CONSTRAINT fk_modelo_marca_veiculo FOREIGN KEY (id_marca_veiculo) REFERENCES marcas_veiculo(id_marca_veiculo)
);

-- id_transportador vazio = veículo da frota própria
CREATE TABLE veiculos (
    id_veiculo       INT AUTO_INCREMENT PRIMARY KEY,
    veiculo          VARCHAR(30) NOT NULL,
    placa            VARCHAR(7) NOT NULL,
    placa_mercosul   CHAR(1) NOT NULL DEFAULT 'N',
    id_estado        INT NOT NULL,
    codigo_antt      VARCHAR(20) NOT NULL,
    id_transportador INT NULL,
    id_modelo        INT NOT NULL,
    data_inclusao    DATETIME NOT NULL DEFAULT CURRENT_TIMESTAMP,
    data_alteracao   DATETIME NOT NULL DEFAULT CURRENT_TIMESTAMP ON UPDATE CURRENT_TIMESTAMP,
    usuario          VARCHAR(50) DEFAULT NULL,
    CONSTRAINT uq_veiculo_placa UNIQUE (placa),
    CONSTRAINT fk_veiculo_estado FOREIGN KEY (id_estado) REFERENCES estados(id_estado),
    CONSTRAINT fk_veiculo_modelo FOREIGN KEY (id_modelo) REFERENCES modelos(id_modelo),
    CONSTRAINT fk_veiculos_transportador FOREIGN KEY (id_transportador) REFERENCES transportadores(id_transportador)
);

-- ---------------------------------------------------------------------
-- Produtos
-- ---------------------------------------------------------------------
CREATE TABLE marcas (
    id_marca       INT AUTO_INCREMENT PRIMARY KEY,
    marca          VARCHAR(50) NOT NULL UNIQUE,
    data_inclusao  DATETIME NOT NULL DEFAULT CURRENT_TIMESTAMP,
    data_alteracao DATETIME NOT NULL DEFAULT CURRENT_TIMESTAMP ON UPDATE CURRENT_TIMESTAMP,
    usuario        VARCHAR(50) DEFAULT NULL
);

CREATE TABLE categorias (
    id_categoria   INT AUTO_INCREMENT PRIMARY KEY,
    categoria      VARCHAR(50) NOT NULL UNIQUE,
    descricao      VARCHAR(50),
    data_inclusao  DATETIME NOT NULL DEFAULT CURRENT_TIMESTAMP,
    data_alteracao DATETIME NOT NULL DEFAULT CURRENT_TIMESTAMP ON UPDATE CURRENT_TIMESTAMP,
    usuario        VARCHAR(50) DEFAULT NULL
);

-- saldo, preco_compra (último preço) e custo_medio são calculados pelas compras e vendas
CREATE TABLE produtos (
    id_produto     INT AUTO_INCREMENT PRIMARY KEY,
    produto        VARCHAR(50) NOT NULL,
    unidade        VARCHAR(3) NOT NULL,
    peso_bruto     DECIMAL(10,3) NOT NULL,
    peso_liquido   DECIMAL(10,3) NOT NULL,
    preco_venda    DECIMAL(10,2) NOT NULL,
    preco_compra   DECIMAL(10,2) NOT NULL DEFAULT 0.00,
    custo_medio    DECIMAL(12,4) NOT NULL DEFAULT 0.0000,
    saldo          DECIMAL(10,2) NOT NULL,
    id_marca       INT NOT NULL,
    id_categoria   INT NOT NULL,
    data_inclusao  DATETIME NOT NULL DEFAULT CURRENT_TIMESTAMP,
    data_alteracao DATETIME NOT NULL DEFAULT CURRENT_TIMESTAMP ON UPDATE CURRENT_TIMESTAMP,
    usuario        VARCHAR(50) DEFAULT NULL,
    CONSTRAINT fk_produto_marca     FOREIGN KEY (id_marca)     REFERENCES marcas(id_marca),
    CONSTRAINT fk_produto_categoria FOREIGN KEY (id_categoria) REFERENCES categorias(id_categoria),
    CONSTRAINT chk_produtos_saldo        CHECK (saldo >= 0),
    CONSTRAINT chk_produtos_preco_venda  CHECK (preco_venda >= 0),
    CONSTRAINT chk_produtos_preco_compra CHECK (preco_compra >= 0),
    CONSTRAINT chk_produtos_custo_medio  CHECK (custo_medio >= 0),
    CONSTRAINT chk_produtos_pesos        CHECK (peso_liquido <= peso_bruto)
);

-- ---------------------------------------------------------------------
-- Compras (identificadas pela nota: modelo, série, número e fornecedor)
-- ---------------------------------------------------------------------
CREATE TABLE compras (
    modelo_nota           VARCHAR(2) NOT NULL DEFAULT '55',
    serie_nota            VARCHAR(3) NOT NULL,
    numero_nota           VARCHAR(20) NOT NULL,
    chave_acesso          CHAR(45) NULL,
    natureza_operacao     VARCHAR(60) NULL,
    protocolo_autorizacao VARCHAR(30) NULL,
    data_protocolo        DATE NULL,
    hora_protocolo        TIME NULL,
    data_emissao          DATE NOT NULL,
    data_entrada          DATE NOT NULL,
    hora_entrada          TIME NULL,
    id_fornecedor         INT NOT NULL,
    id_funcionario        INT NOT NULL,
    id_condicao           INT NOT NULL,
    id_transportador      INT NULL,
    id_veiculo            INT NULL,
    modalidade_frete      VARCHAR(20) NOT NULL DEFAULT 'SEM_FRETE',
    quantidade_volumes    INT NOT NULL DEFAULT 0,
    especie_volumes       VARCHAR(60) NULL,
    marca_volumes         VARCHAR(60) NULL,
    numeracao_volumes     VARCHAR(60) NULL,
    valor_produtos        DECIMAL(12,2) NOT NULL DEFAULT 0.00,
    base_calculo_icms     DECIMAL(12,2) NOT NULL DEFAULT 0.00,
    valor_icms            DECIMAL(12,2) NOT NULL DEFAULT 0.00,
    base_calculo_icms_st  DECIMAL(12,2) NOT NULL DEFAULT 0.00,
    valor_icms_st         DECIMAL(12,2) NOT NULL DEFAULT 0.00,
    valor_ipi             DECIMAL(12,2) NOT NULL DEFAULT 0.00,
    valor_frete           DECIMAL(12,2) NOT NULL DEFAULT 0.00,
    valor_seguro          DECIMAL(12,2) NOT NULL DEFAULT 0.00,
    valor_desconto        DECIMAL(12,2) NOT NULL DEFAULT 0.00,
    outras_despesas       DECIMAL(12,2) NOT NULL DEFAULT 0.00,
    valor_total           DECIMAL(12,2) NOT NULL DEFAULT 0.00,
    status                VARCHAR(20) NOT NULL DEFAULT 'ABERTA',
    observacoes           TEXT NULL,
    data_inclusao         DATETIME NOT NULL DEFAULT CURRENT_TIMESTAMP,
    data_alteracao        DATETIME NOT NULL DEFAULT CURRENT_TIMESTAMP ON UPDATE CURRENT_TIMESTAMP,
    usuario               VARCHAR(50) DEFAULT NULL,
    base_vencimento       VARCHAR(10) NULL,            -- EMISSAO ou CHEGADA
    PRIMARY KEY (modelo_nota, serie_nota, numero_nota, id_fornecedor),
    INDEX idx_compras_fornecedor (id_fornecedor),
    INDEX idx_compras_inclusao (data_inclusao),
    CONSTRAINT fk_compras_fornecedor    FOREIGN KEY (id_fornecedor)    REFERENCES fornecedores(id_fornecedor),
    CONSTRAINT fk_compras_funcionario   FOREIGN KEY (id_funcionario)   REFERENCES funcionarios(id_funcionario),
    CONSTRAINT fk_compras_condicao      FOREIGN KEY (id_condicao)      REFERENCES condicao_pagamento(id_condicao),
    CONSTRAINT fk_compras_transportador FOREIGN KEY (id_transportador) REFERENCES transportadores(id_transportador),
    CONSTRAINT fk_compras_veiculo       FOREIGN KEY (id_veiculo)       REFERENCES veiculos(id_veiculo)
) ENGINE = InnoDB;

-- custo_unitario: custo real de 1 unidade (valor com desconto + rateio de frete, seguro e despesas)
CREATE TABLE compras_itens (
    modelo_nota           VARCHAR(2) NOT NULL,
    serie_nota            VARCHAR(3) NOT NULL,
    numero_nota           VARCHAR(20) NOT NULL,
    id_fornecedor         INT NOT NULL,
    numero_item           INT NOT NULL,
    id_produto            INT NOT NULL,
    quantidade            DECIMAL(10,2) NOT NULL,
    valor_unitario        DECIMAL(12,2) NOT NULL,
    valor_desconto        DECIMAL(12,2) NOT NULL DEFAULT 0.00,
    valor_total           DECIMAL(12,2) NOT NULL,
    custo_unitario        DECIMAL(12,4) NULL,
    preco_compra_anterior DECIMAL(10,2) NULL,
    data_inclusao         DATETIME NOT NULL DEFAULT CURRENT_TIMESTAMP,
    data_alteracao        DATETIME NOT NULL DEFAULT CURRENT_TIMESTAMP ON UPDATE CURRENT_TIMESTAMP,
    usuario               VARCHAR(50) DEFAULT NULL,
    PRIMARY KEY (modelo_nota, serie_nota, numero_nota, id_fornecedor, numero_item),
    INDEX idx_compras_itens_produto (id_produto),
    CONSTRAINT fk_compras_itens_compra
        FOREIGN KEY (modelo_nota, serie_nota, numero_nota, id_fornecedor)
        REFERENCES compras(modelo_nota, serie_nota, numero_nota, id_fornecedor)
        ON DELETE RESTRICT ON UPDATE RESTRICT,
    CONSTRAINT fk_compras_itens_produto
        FOREIGN KEY (id_produto) REFERENCES produtos(id_produto)
        ON DELETE RESTRICT ON UPDATE RESTRICT
) ENGINE = InnoDB;

CREATE TABLE contas_pagar (
    modelo_nota        VARCHAR(2)  NOT NULL,
    serie_nota         VARCHAR(3)  NOT NULL,
    numero_nota        VARCHAR(20) NOT NULL,
    id_fornecedor      INT NOT NULL,
    numero_parcela     INT NOT NULL,
    id_forma_pagamento INT NOT NULL,
    valor              DECIMAL(12,2) NOT NULL,
    vencimento         DATE NOT NULL,
    dias_vencimento    INT NULL,
    percentual         DECIMAL(5,2) NULL,
    status             ENUM('ABERTA','PAGA','CANCELADA') NOT NULL DEFAULT 'ABERTA',
    data_pagamento     DATE DEFAULT NULL,
    data_inclusao      DATETIME NOT NULL DEFAULT CURRENT_TIMESTAMP,
    data_alteracao     DATETIME NOT NULL DEFAULT CURRENT_TIMESTAMP ON UPDATE CURRENT_TIMESTAMP,
    usuario            VARCHAR(50) DEFAULT NULL,
    PRIMARY KEY (modelo_nota, serie_nota, numero_nota, id_fornecedor, numero_parcela),
    INDEX idx_cp_status (status, vencimento),
    INDEX idx_cp_forma (id_forma_pagamento),
    CONSTRAINT fk_cp_forma FOREIGN KEY (id_forma_pagamento)
        REFERENCES formas_pagamento (id_forma_pagamento),
    CONSTRAINT fk_cp_compra FOREIGN KEY (modelo_nota, serie_nota, numero_nota, id_fornecedor)
        REFERENCES compras(modelo_nota, serie_nota, numero_nota, id_fornecedor)
);

-- ---------------------------------------------------------------------
-- Vendas
-- ---------------------------------------------------------------------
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
    CONSTRAINT fk_vendas_cliente     FOREIGN KEY (id_cliente)     REFERENCES clientes(id_cliente),
    CONSTRAINT fk_vendas_funcionario FOREIGN KEY (id_funcionario) REFERENCES funcionarios(id_funcionario),
    CONSTRAINT fk_vendas_condicao    FOREIGN KEY (id_condicao)    REFERENCES condicao_pagamento(id_condicao),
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
    CONSTRAINT fk_vendas_itens_venda   FOREIGN KEY (id_venda)   REFERENCES vendas(id_venda),
    CONSTRAINT fk_vendas_itens_produto FOREIGN KEY (id_produto) REFERENCES produtos(id_produto),
    CONSTRAINT chk_vendas_itens_valores CHECK (quantidade > 0 AND valor_unitario >= 0
                                               AND valor_desconto >= 0 AND valor_total >= 0)
) ENGINE = InnoDB;

CREATE TABLE contas_receber (
    id_venda           INT NOT NULL,
    numero_parcela     INT NOT NULL,
    id_forma_pagamento INT NOT NULL,
    valor              DECIMAL(12,2) NOT NULL,
    vencimento         DATE NOT NULL,
    dias_vencimento    INT NULL,
    percentual         DECIMAL(5,2) NULL,
    status             ENUM('ABERTA','RECEBIDA','CANCELADA') NOT NULL DEFAULT 'ABERTA',
    data_recebimento   DATE DEFAULT NULL,
    data_inclusao      DATETIME NOT NULL DEFAULT CURRENT_TIMESTAMP,
    data_alteracao     DATETIME NOT NULL DEFAULT CURRENT_TIMESTAMP ON UPDATE CURRENT_TIMESTAMP,
    usuario            VARCHAR(50) DEFAULT NULL,
    PRIMARY KEY (id_venda, numero_parcela),
    INDEX idx_cr_status (status, vencimento),
    INDEX idx_cr_forma (id_forma_pagamento),
    CONSTRAINT fk_cr_forma FOREIGN KEY (id_forma_pagamento)
        REFERENCES formas_pagamento (id_forma_pagamento),
    CONSTRAINT fk_cr_venda FOREIGN KEY (id_venda) REFERENCES vendas(id_venda)
);

-- ---------------------------------------------------------------------
-- Logs
-- ---------------------------------------------------------------------
CREATE TABLE logs (
    id             INT NOT NULL AUTO_INCREMENT,
    tipo           ENUM('ACESSO','ERRO','AUTH','AVISO') NOT NULL DEFAULT 'ACESSO',
    nivel          ENUM('INFO','WARN','ERROR') NOT NULL DEFAULT 'INFO',
    metodo         VARCHAR(10) DEFAULT NULL,
    rota           VARCHAR(255) DEFAULT NULL,
    status_code    INT DEFAULT NULL,
    duracao_ms     INT DEFAULT NULL,
    usuario        VARCHAR(100) DEFAULT NULL,
    ip             VARCHAR(45) DEFAULT NULL,
    mensagem       TEXT DEFAULT NULL,
    data_inclusao  DATETIME NOT NULL DEFAULT CURRENT_TIMESTAMP,
    data_alteracao DATETIME NOT NULL DEFAULT CURRENT_TIMESTAMP ON UPDATE CURRENT_TIMESTAMP,
    usuario_log    VARCHAR(50) DEFAULT NULL,
    PRIMARY KEY (id),
    INDEX idx_tipo (tipo, nivel, data_inclusao),
    INDEX idx_usuario (usuario, data_inclusao)
);

-- ---------------------------------------------------------------------
-- Usuários e login
--   perfil ADMIN   -> usa tudo e cadastra/desativa usuários
--   perfil USUARIO -> usa o sistema, mas não mexe em usuários
-- A senha nunca é gravada em texto: senha_hash guarda o resultado do scrypt.
-- ---------------------------------------------------------------------
CREATE TABLE usuarios (
    id_usuario        INT NOT NULL AUTO_INCREMENT,
    nome              VARCHAR(80) NOT NULL,
    login             VARCHAR(30) NOT NULL,
    senha_hash        VARCHAR(255) NOT NULL,
    perfil            VARCHAR(10) NOT NULL DEFAULT 'USUARIO',
    ativo             TINYINT(1) NOT NULL DEFAULT 1,
    trocar_senha      TINYINT(1) NOT NULL DEFAULT 1,   -- 1 = precisa trocar a senha no próximo login
    tentativas_falhas INT NOT NULL DEFAULT 0,          -- senhas erradas seguidas
    bloqueado_ate     DATETIME NULL,                   -- bloqueio de 15 min após 5 senhas erradas
    ultimo_acesso     DATETIME NULL,
    data_inclusao     DATETIME NOT NULL DEFAULT CURRENT_TIMESTAMP,
    data_alteracao    DATETIME NOT NULL DEFAULT CURRENT_TIMESTAMP ON UPDATE CURRENT_TIMESTAMP,
    usuario           VARCHAR(50) NULL,
    PRIMARY KEY (id_usuario),
    CONSTRAINT uq_usuarios_login UNIQUE (login),
    CONSTRAINT chk_usuarios_perfil CHECK (perfil IN ('ADMIN', 'USUARIO')),
    CONSTRAINT chk_usuarios_login CHECK (login REGEXP '^[a-z0-9._]{3,30}$')
) ENGINE = InnoDB;

-- Primeiro administrador: login admin, senha provisória Admin@2026 (trocar no primeiro acesso)
INSERT INTO usuarios (nome, login, senha_hash, perfil, ativo, trocar_senha, usuario)
VALUES ('ADMINISTRADOR', 'admin',
        'scrypt$16384$8$1$P1i/Vf7hs1J3oaXYJsqleg==$rG1ZXyjkaboCn/5xknEUKVb7UelmVXx4GfTQlb0uZJ2kOA9SsfkfI0Q9L1G6eGHNJuEzNfYwJ9QxYzltIGlpZQ==',
        'ADMIN', 1, 1, 'SISTEMA');

-- Conferência: deve listar as 25 tabelas
SHOW TABLES;
