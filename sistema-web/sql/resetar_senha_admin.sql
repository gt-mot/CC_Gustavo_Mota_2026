-- =====================================================================
-- RESETAR A SENHA DO ADMINISTRADOR (quando ninguém consegue entrar)
--
-- Volta o usuário para a senha provisória  Admin@2026 , desbloqueia e
-- obriga a trocar a senha no próximo login. Não apaga nenhum dado.
--
-- Como usar no MySQL Workbench: abra este arquivo (File > Open SQL Script),
-- confira o login no WHERE e clique no raio (Execute).
-- =====================================================================

USE sistema_web;

-- 1) Veja quais são os administradores (se o login não for "admin", troque no WHERE abaixo)
SELECT id_usuario, login, nome, ativo FROM usuarios WHERE perfil = 'ADMIN';

-- 2) Volta a senha para Admin@2026 e desbloqueia
SET SQL_SAFE_UPDATES = 0;

UPDATE usuarios
   SET senha_hash = 'scrypt$16384$8$1$P1i/Vf7hs1J3oaXYJsqleg==$rG1ZXyjkaboCn/5xknEUKVb7UelmVXx4GfTQlb0uZJ2kOA9SsfkfI0Q9L1G6eGHNJuEzNfYwJ9QxYzltIGlpZQ==',
       trocar_senha = 1,          -- obriga a trocar no próximo login
       tentativas_falhas = 0,     -- zera as senhas erradas
       bloqueado_ate = NULL,      -- tira o bloqueio de 15 minutos
       ativo = 1,                 -- reativa, caso tenha sido desativado
       usuario = 'SISTEMA'
 WHERE login = 'admin';

SET SQL_SAFE_UPDATES = 1;

-- 3) Conferência: trocar_senha deve estar 1 e bloqueado_ate vazio
SELECT login, perfil, ativo, trocar_senha, tentativas_falhas, bloqueado_ate
  FROM usuarios WHERE login = 'admin';
