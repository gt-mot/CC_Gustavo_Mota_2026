import type { Key, ReactNode } from 'react';
import styles from './Tabela.module.css';

type Coluna<T> = {
  id: string;
  titulo: string;
  renderizar: (registro: T) => ReactNode;
};

type TabelaProps<T> = {
  titulo: string;
  colunas: Coluna<T>[];
  dados: T[];
  chaveLinha: (registro: T) => Key;
  renderizarAcoes?: (registro: T) => ReactNode;
  mensagemVazia?: string;
};

export default function Tabela<T>({
  titulo,
  colunas,
  dados,
  chaveLinha,
  renderizarAcoes,
  mensagemVazia = 'Nenhum registro encontrado.',
}: TabelaProps<T>) {
  const quantidadeColunas =
    colunas.length + (renderizarAcoes ? 1 : 0);

  return (
    <section>
      <h3 className={styles.titulo}>
        {titulo}
      </h3>

      <div className={styles.container}>
        <table
          className={styles.tabela}
          aria-label={titulo}
        >
          <thead>
            <tr>
              {colunas.map((coluna) => (
                <th key={coluna.id} scope="col">
                  {coluna.titulo}
                </th>
              ))}

              {renderizarAcoes && (
                <th scope="col">
                  Ações
                </th>
              )}
            </tr>
          </thead>

          <tbody>
            {dados.length === 0 ? (
              <tr>
                <td
                  colSpan={quantidadeColunas}
                  className={styles.celulaVazia}
                >
                  {mensagemVazia}
                </td>
              </tr>
            ) : (
              dados.map((registro) => (
                <tr key={chaveLinha(registro)}>
                  {colunas.map((coluna) => (
                    <td key={coluna.id}>
                      {coluna.renderizar(registro)}
                    </td>
                  ))}

                  {renderizarAcoes && (
                    <td>
                      <div className={styles.acoes}>
                        {renderizarAcoes(registro)}
                      </div>
                    </td>
                  )}
                </tr>
              ))
            )}
          </tbody>
        </table>
      </div>
    </section>
  );
}