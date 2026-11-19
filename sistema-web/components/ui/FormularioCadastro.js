import Botao from '@/components/ui/Botao';
import Campo from '@/components/ui/Campo';
import Tabela from '@/components/ui/Tabela';

export function Grade({ children }) {
  return <div style={{ display: 'flex', flexWrap: 'wrap', gap: '14px 18px' }}>{children}</div>;
}

export function Coluna({ largura = '1 1 200px', children }) {
  return <div style={{ flex: largura, minWidth: 0 }}>{children}</div>;
}

export function FormularioCadastro({ titulo, erro, aviso, onSubmit, onCancelar, children }) {
  return (
    <form
      onSubmit={onSubmit}
      style={{
        marginBottom: 24, padding: 16, border: '1px solid #d1d5db',
        borderRadius: 6, backgroundColor: '#f9fafb',
      }}
    >
      <h3 style={{ marginTop: 0, fontSize: 18, color: '#111827' }}>{titulo}</h3>
      <p style={{ marginTop: 0, fontSize: 13, color: '#6b7280' }}>
        Campos marcados com * são obrigatórios.
      </p>

      {erro && <p style={{ color: '#dc2626', fontSize: 14 }}>{erro}</p>}
      {aviso && <p style={{ color: '#2563eb', fontSize: 14 }}>{aviso}</p>}

      {children}

      <div style={{ display: 'flex', justifyContent: 'flex-end', gap: 8, marginTop: 16 }}>
        <Botao variante="secundario" onClick={onCancelar}>Cancelar</Botao>
        <Botao type="submit">Salvar</Botao>
      </div>
    </form>
  );
}

export function ConsultaCadastro({
  cadastro, titulo, colunas, chave, placeholder, onEditar, onExcluir,
}) {
  return (
    <>
      <div style={{ marginBottom: 16, display: 'flex', gap: 8, alignItems: 'center', flexWrap: 'wrap' }}>
        <div style={{ width: 420, maxWidth: '100%' }}>
          <Campo
            id="filtro"
            aria-label="Pesquisar"
            placeholder={placeholder}
            maiusculas
            value={cadastro.filtro}
            onChange={(e) => cadastro.pesquisar(e.target.value)}
          />
        </div>
        <Botao variante="secundario" tamanho="pequeno" onClick={() => cadastro.pesquisar('')}>
          Limpar
        </Botao>
      </div>

      {cadastro.erroLista && <p style={{ color: '#dc2626' }}>{cadastro.erroLista}</p>}

      <Tabela
        titulo={titulo}
        colunas={colunas}
        dados={cadastro.registros}
        chaveLinha={(r) => r[chave]}
        mensagemVazia="Nenhum registro encontrado."
        renderizarAcoes={(r) => (
          <>
            <Botao tamanho="pequeno" onClick={() => onEditar(r)}>Editar</Botao>
            <Botao variante="perigo" tamanho="pequeno" onClick={() => onExcluir(r)}>Excluir</Botao>
          </>
        )}
      />
    </>
  );
}