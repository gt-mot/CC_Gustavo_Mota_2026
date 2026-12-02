'use client';

import { useId } from 'react';
import type { CSSProperties, InputHTMLAttributes } from 'react';
import styles from './Campo.module.css';

type CampoProps = InputHTMLAttributes<HTMLInputElement> & {
  rotulo?: string;
  erro?: string;
  largura?: 'padrao' | 'compacto';
  maiusculas?: boolean;
  /** Máximo de caracteres exibidos: define a largura do campo (ver .campo-ch no globals.css) */
  maxCh?: number;
};

// Classes e estilo da largura proporcional (também usadas por Selecao e pelos seletores locais)
export function larguraCh(
  maxCh: number | undefined,
  { maiusculas = false, icone = false } = {}
): { className: string; style?: CSSProperties } {
  if (!maxCh) return { className: '' };
  return {
    className: ['campo-ch', maiusculas ? 'campo-ch-maiusculas' : '', icone ? 'campo-ch-icone' : '']
      .filter(Boolean)
      .join(' '),
    style: { '--max-ch': maxCh } as CSSProperties,
  };
}

export default function Campo({
  rotulo,
  erro,
  largura = 'padrao',
  maiusculas = false,
  maxCh,
  id,
  type = 'text',
  className = '',
  ...propriedades
}: CampoProps) {
  const idGerado = useId();
  const idCampo = id || idGerado;
  const idErro = `${idCampo}-erro`;

  const classesInput = [
    styles.input,
    maiusculas ? styles.maiusculas : '',
    erro ? styles.inputErro : '',
    className,
  ]
    .filter(Boolean)
    .join(' ');

  const descricao = [
    propriedades['aria-describedby'],
    erro ? idErro : '',
  ]
    .filter(Boolean)
    .join(' ');

  // Data, hora e número têm ícone/setas dentro do campo
  const tamanho = larguraCh(maxCh, {
    maiusculas,
    icone: ['date', 'time', 'number', 'datetime-local'].includes(type),
  });

  return (
    <div
      className={`${styles.campo} ${maxCh ? tamanho.className : styles[largura]}`}
      style={tamanho.style}
    >
      {rotulo && (
        <label
          htmlFor={idCampo}
          className={styles.rotulo}
        >
          {rotulo}
        </label>
      )}

      <input
        {...propriedades}
        id={idCampo}
        type={type}
        className={classesInput}
        aria-invalid={
          erro ? true : propriedades['aria-invalid']
        }
        aria-describedby={descricao || undefined}
      />

      {erro && (
        <span
          id={idErro}
          className={styles.erro}
        >
          {erro}
        </span>
      )}
    </div>
  );
}