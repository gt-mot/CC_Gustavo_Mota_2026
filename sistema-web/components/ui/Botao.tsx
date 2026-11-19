'use client';

import type { ButtonHTMLAttributes } from 'react';
import styles from './Botao.module.css';

type VarianteBotao =
  | 'primario'
  | 'secundario'
  | 'perigo'
  | 'sucesso';

type TamanhoBotao = 'pequeno' | 'medio';

type BotaoProps = ButtonHTMLAttributes<HTMLButtonElement> & {
  variante?: VarianteBotao;
  tamanho?: TamanhoBotao;
  carregando?: boolean;
  textoCarregando?: string;
};

export default function Botao({
  children,
  variante = 'primario',
  tamanho = 'medio',
  carregando = false,
  textoCarregando = 'Aguarde...',
  disabled = false,
  type = 'button',
  className = '',
  ...propriedades
}: BotaoProps) {
  const classes = [
    styles.botao,
    styles[variante],
    styles[tamanho],
    className,
  ]
    .filter(Boolean)
    .join(' ');

  return (
    <button
      {...propriedades}
      type={type}
      className={classes}
      disabled={disabled || carregando}
      aria-busy={carregando || undefined}
    >
      {carregando ? textoCarregando : children}
    </button>
  );
}