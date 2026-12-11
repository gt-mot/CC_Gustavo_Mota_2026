-- =====================================================================
-- Migração 09/12/2026 — Usuários e login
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
