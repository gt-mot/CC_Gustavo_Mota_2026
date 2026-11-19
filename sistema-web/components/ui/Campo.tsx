'use client';

import { useId } from 'react';
import type { InputHTMLAttributes } from 'react';
import styles from './Campo.module.css';

type CampoProps = InputHTMLAttributes<HTMLInputElement> & {
  rotulo?: string;
  erro?: string;
  largura?: 'padrao' | 'compacto';
  maiusculas?: boolean;
};

export default function Campo({
  rotulo,
  erro,
  largura = 'padrao',
  maiusculas = false,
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

  return (
    <div className={`${styles.campo} ${styles[largura]}`}>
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