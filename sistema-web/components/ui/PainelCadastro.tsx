import type { ReactNode } from 'react';
import styles from './PainelCadastro.module.css';

type PainelCadastroProps = {
  titulo: string;
  tituloPagina?: string;
  acoes?: ReactNode;
  // Dentro de um modal de outra tela: mostra só o conteúdo, sem título e moldura
  embutido?: boolean;
  children: ReactNode;
};

export default function PainelCadastro({
  titulo,
  tituloPagina = 'Cadastros - Sistema da Loja',
  acoes,
  embutido = false,
  children,
}: PainelCadastroProps) {
  if (embutido) return <>{children}</>;

  return (
    <div className={styles.pagina}>
      <h1 className={styles.tituloPagina}>
        {tituloPagina}
      </h1>

      <section className={styles.painel}>
        <header className={styles.cabecalho}>
          <h2 className={styles.titulo}>
            {titulo}
          </h2>

          {acoes && (
            <div className={styles.acoes}>
              {acoes}
            </div>
          )}
        </header>

        {children}
      </section>
    </div>
  );
}