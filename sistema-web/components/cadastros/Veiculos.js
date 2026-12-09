'use client';

import { useState } from 'react';
import Botao from '@/components/ui/Botao';
import Campo from '@/components/ui/Campo';
import Selecao from '@/components/ui/Selecao';
import CampoComConsulta from '@/components/ui/CampoComConsulta';
import PainelCadastro from '@/components/ui/PainelCadastro';
import { FormularioCadastro, ConsultaCadastro } from '@/components/ui/FormularioCadastro';
import { useCadastro, useOpcoes, colunasAuditoria } from '@/lib/useCadastro';

const colunas = [
  { id: 'id', titulo: 'ID', renderizar: (r) => r.id_veiculo },
  { id: 'veiculo', titulo: 'Veículo', renderizar: (r) => r.veiculo },
  { id: 'placa', titulo: 'Placa', renderizar: (r) => `${r.placa} / ${r.uf}` },
  { id: 'merc', titulo: 'Mercosul', renderizar: (r) => (r.placa_mercosul === 'S' ? 'Sim' : 'Não') },
  { id: 'modelo', titulo: 'Marca / Modelo', renderizar: (r) => `${r.marca} ${r.modelo}` },
  { id: 'antt', titulo: 'ANTT', renderizar: (r) => r.codigo_antt },
  { id: 'transportador', titulo: 'Transportadora', renderizar: (r) => r.transportador || 'Frota própria' },
  ...colunasAuditoria,
];

const VAZIO = { veiculo: '', placa: '', id_estado: '', codigo_antt: '', id_modelo: '', id_transportador: '' };

// iniciais: valores que o formulário novo já traz (ex.: a transportadora escolhida na compra)
export default function Veiculos({ embutido = false, onSalvo, onCancelar, iniciais } = {}) {
  const cadastro = useCadastro('/api/veiculos');
  const estados = useOpcoes('estados');
  const modelos = useOpcoes('modelos');
  const marcas = useOpcoes('marcas_veiculo');
  const transportadores = useOpcoes('transportadores');
  const [aberto, setAberto] = useState(embutido);
  const [idEdicao, setIdEdicao] = useState(null);
  const [form, setForm] = useState({ ...VAZIO, ...iniciais });
  const [erro, setErro] = useState('');

  const definir = (campo, valor) => setForm((f) => ({ ...f, [campo]: valor }));
  const mercosul = /^[A-Z]{3}[0-9][A-Z][0-9]{2}$/.test(form.placa);

  function abrir(reg = null) {
    setIdEdicao(reg?.id_veiculo ?? null);
    setForm(reg ? {
      veiculo: reg.veiculo,
      placa: reg.placa,
      id_estado: String(reg.id_estado),
      codigo_antt: reg.codigo_antt,
      id_modelo: String(reg.id_modelo),
      id_transportador: reg.id_transportador ? String(reg.id_transportador) : '',
    } : { ...VAZIO, ...iniciais });
    setErro('');
    setAberto(true);
  }

  async function salvar(e) {
    e.preventDefault();
    try {
      const resposta = await cadastro.salvar(idEdicao, { ...form, usuario: 'ADMIN' });
      if (embutido && onSalvo) {
        onSalvo(resposta.id);
        return;
      }
      setAberto(false);
    } catch (error) {
      setErro(error.message);
    }
  }

  async function excluir(reg) {
    if (!window.confirm(`Confirma excluir o veículo "${reg.placa}"?`)) return;
    try {
      await cadastro.excluir(reg.id_veiculo);
    } catch (error) {
      alert(error.message);
    }
  }

  const acoesCabecalho = (
    <>
      <Botao variante={!aberto ? 'primario' : 'secundario'} onClick={() => setAberto(false)}>
        Consulta
      </Botao>
      <Botao onClick={() => abrir()}>Cadastrar veículo</Botao>
    </>
  );

  return (
    <PainelCadastro titulo="Veículos" acoes={acoesCabecalho} embutido={embutido}>
      {aberto ? (
        <FormularioCadastro
          titulo={idEdicao ? 'Editar veículo' : 'Novo veículo'}
          erro={erro} onSubmit={salvar} onCancelar={embutido ? onCancelar : () => setAberto(false)}
        >
          <div className="linha-campos">
            <div>
              <Campo rotulo="Veículo (descrição) *" id="veiculo" maxLength={30} maxCh={30} required maiusculas
                value={form.veiculo} onChange={(e) => definir('veiculo', e.target.value.toUpperCase())} />
            </div>
            <div>
              <Campo
                rotulo={`Placa * ${form.placa.length === 7 ? (mercosul ? '(Mercosul)' : '(antiga)') : ''}`}
                id="placa" maxLength={7} maxCh={8} required maiusculas placeholder="ABC1D23"
                value={form.placa}
                onChange={(e) => definir('placa', e.target.value.toUpperCase().replace(/[^A-Z0-9]/g, ''))} />
            </div>
            <div>
              <Selecao rotulo="UF da placa *" id="estado" required maxCh={55}
                value={form.id_estado} onChange={(e) => definir('id_estado', e.target.value)}
                opcoes={estados.lista.map((e) => ({ valor: e.id, rotulo: `${e.uf} - ${e.estado}` }))} />
            </div>
            <div>
              <Campo rotulo="Código ANTT (RNTRC) *" id="antt" maxLength={20} maxCh={20} required maiusculas
                value={form.codigo_antt} onChange={(e) => definir('codigo_antt', e.target.value.toUpperCase())} />
            </div>
            <div>
              <Selecao rotulo="Transportadora" id="transportador" maxCh={50}
                textoVazio="FROTA PRÓPRIA (SEM TRANSPORTADORA)"
                value={form.id_transportador} onChange={(e) => definir('id_transportador', e.target.value)}
                opcoes={transportadores.lista.map((t) => ({ valor: t.id, rotulo: t.transportador }))} />
            </div>
            <div>
              <CampoComConsulta
                rotulo="Modelo *" id="modelo" required maxCh={53}
                value={form.id_modelo}
                onChange={(v) => definir('id_modelo', v)}
                opcoes={modelos.lista}
                obterRotulo={(m) => `${m.marca} - ${m.modelo}`}
                nome="modelo" titulo="Modelo"
                endpoint="/api/modelos"
                campos={[
                  { nome: 'modelo', rotulo: 'Modelo *', max: 30 },
                  {
                    nome: 'id_marca_veiculo',
                    rotulo: 'Marca *',
                    consulta: {
                      opcoes: marcas.lista,
                      obterRotulo: (m) => m.marca,
                      nome: 'marca',
                      titulo: 'Marca',
                      maxCh: 20,
                      endpoint: '/api/marcas_veiculo',
                      campos: [{ nome: 'marca', rotulo: 'Marca *', max: 20 }],
                      recarregar: async () => {
                        await marcas.recarregar();
                        await modelos.recarregar();
                      },
                    },
                  },
                ]}
                recarregar={modelos.recarregar}
              />
            </div>
          </div>
        </FormularioCadastro>
      ) : (
        <ConsultaCadastro
          cadastro={cadastro} titulo="Veículos cadastrados" colunas={colunas}
          chave="id_veiculo" placeholder="Pesquisar placa, veículo, modelo ou marca..."
          onEditar={abrir} onExcluir={excluir}
        />
      )}
    </PainelCadastro>
  );
}