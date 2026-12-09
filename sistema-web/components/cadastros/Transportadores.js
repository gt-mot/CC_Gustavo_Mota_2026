'use client';

import { useState } from 'react';
import Botao from '@/components/ui/Botao';
import Campo from '@/components/ui/Campo';
import Selecao from '@/components/ui/Selecao';
import CampoComConsulta from '@/components/ui/CampoComConsulta';
import PainelCadastro from '@/components/ui/PainelCadastro';
import { FormularioCadastro, ConsultaCadastro } from '@/components/ui/FormularioCadastro';
import { useCadastro, useOpcoes, colunasAuditoria } from '@/lib/useCadastro';
import { buscarCep, AVISO_CONSULTANDO } from '@/lib/cep';
import { erroCpfCnpj, erroSite, erroTelefone, limitarCnpj } from '@/lib/validacoes';
import { formatarDocumento, formatarTelefone } from '@/lib/formatos';

const colunas = [
  { id: 'id', titulo: 'ID', renderizar: (r) => r.id_transportador },
  { id: 'tipo', titulo: 'Tipo', renderizar: (r) => (r.tipo === 'F' ? 'Física' : 'Jurídica') },
  { id: 'nome', titulo: 'Nome / Razão social', renderizar: (r) => r.transportador },
  { id: 'doc', titulo: 'CPF / CNPJ', renderizar: (r) => formatarDocumento(r.cpf || r.cnpj) },
  { id: 'cidade', titulo: 'Cidade', renderizar: (r) => `${r.cidade}/${r.uf}` },
  { id: 'tel', titulo: 'Telefone', renderizar: (r) => formatarTelefone(r.telefone) },
  ...colunasAuditoria,
];

const VAZIO = {
  tipo: 'J', transportador: '', cpf: '', cnpj: '', inscricao_estadual: '',
  telefone: '', email: '', site: '', cep: '', logradouro: '', numero: '',
  complemento: '', bairro: '', id_cidade: '',
};

export default function Transportadores({ embutido = false, onSalvo, onCancelar } = {}) {
  const cadastro = useCadastro('/api/transportadores');
  const cidades = useOpcoes('cidades');
  const estados = useOpcoes('estados');
  const paises = useOpcoes('paises');
  const [aberto, setAberto] = useState(embutido);
  const [idEdicao, setIdEdicao] = useState(null);
  const [form, setForm] = useState(VAZIO);
  const [erro, setErro] = useState('');
  const [avisoCep, setAvisoCep] = useState('');
  const [sugestaoCidade, setSugestaoCidade] = useState({});

  const pf = form.tipo === 'F';
  const definir = (campo, valor) => setForm((f) => ({ ...f, [campo]: valor }));
  const maiusculo = (campo) => (e) => definir(campo, e.target.value.toUpperCase());
  const digitos = (campo, max) => (e) => definir(campo, e.target.value.replace(/\D/g, '').slice(0, max));

  // País → Estado → Cidade: cada nível recarrega também o nível de cima
  const consultaPais = {
    opcoes: paises.lista,
    obterRotulo: (p) => `${p.pais} (${p.sigla})`,
    nome: 'país', titulo: 'País', maxCh: 66,
    endpoint: '/api/paises',
    campos: [
      { nome: 'pais', rotulo: 'País *', max: 60 },
      // sigla só letras; DDI só números, com "+" opcional no início (mesma regra da tela de Países)
      { nome: 'sigla', rotulo: 'Sigla *', max: 3, limpar: (v) => v.toUpperCase().replace(/[^A-Z]/g, '') },
      { nome: 'ddi', rotulo: 'DDI *', max: 10, limpar: (v) => v.replace(/[^\d+]/g, '').replace(/(?!^)\+/g, '') },
      { nome: 'moeda', rotulo: 'Moeda *', max: 30 },
    ],
    recarregar: async () => {
      await paises.recarregar();
      await estados.recarregar();
    },
  };

  const consultaEstado = {
    opcoes: estados.lista,
    obterRotulo: (e) => `${e.uf} - ${e.estado}`,
    nome: 'estado', titulo: 'Estado', maxCh: 55,
    endpoint: '/api/estados',
    campos: [
      { nome: 'estado', rotulo: 'Estado *', max: 50 },
      { nome: 'uf', rotulo: 'UF *', max: 2, limpar: (v) => v.toUpperCase().replace(/[^A-Z]/g, '') },
      { nome: 'id_pais', rotulo: 'País *', consulta: consultaPais },
    ],
    recarregar: async () => {
      await estados.recarregar();
      await cidades.recarregar();
    },
  };

  async function consultarCep(cep) {
    setAvisoCep(AVISO_CONSULTANDO);
    const r = await buscarCep(cep, cidades.lista, estados.lista, { logradouro: 50, bairro: 30 });
    setAvisoCep(r.aviso);
    if (!r.encontrado) return;

    setForm((f) => ({
      ...f,
      logradouro: r.logradouro || f.logradouro,
      bairro: r.bairro || f.bairro,
      id_cidade: r.idCidade,
    }));
    setSugestaoCidade(r.sugestaoCidade || {});
  }

  function alterarCep(e) {
    const cep = e.target.value.replace(/\D/g, '').slice(0, 8);
    definir('cep', cep);
    if (cep.length === 8) consultarCep(cep);
    else setAvisoCep('');
  }

  function abrir(reg = null) {
    setIdEdicao(reg?.id_transportador ?? null);
    setForm(reg
      ? Object.fromEntries(Object.keys(VAZIO).map((k) => [k, reg[k] == null ? '' : String(reg[k])]))
      : VAZIO);
    setErro('');
    setAvisoCep('');
    setSugestaoCidade({});
    setAberto(true);
  }

  async function salvar(e) {
    e.preventDefault();
    if (erroTelefone(form.telefone)) {
      setErro(erroTelefone(form.telefone));
      return;
    }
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
    if (!window.confirm(`Confirma excluir o transportador "${reg.transportador}"?`)) return;
    try {
      await cadastro.excluir(reg.id_transportador);
    } catch (error) {
      alert(error.message);
    }
  }

  const acoesCabecalho = (
    <>
      <Botao variante={!aberto ? 'primario' : 'secundario'} onClick={() => setAberto(false)}>
        Consulta
      </Botao>
      <Botao onClick={() => abrir()}>Cadastrar transportador</Botao>
    </>
  );

  return (
    <PainelCadastro titulo="Transportadores" acoes={acoesCabecalho} embutido={embutido}>
      {aberto ? (
        <FormularioCadastro
          titulo={idEdicao ? 'Editar transportador' : 'Novo transportador'}
          erro={erro} aviso={avisoCep}
          onSubmit={salvar} onCancelar={embutido ? onCancelar : () => setAberto(false)}
        >
          {/* Linhas: Tipo + documento + IE | Nome | Telefone + E-mail | Site |
              CEP + Número + Complemento | Logradouro + Bairro | Cidade */}
          <div className="linha-campos">
            <div>
              <Selecao rotulo="Tipo *" id="tipo" required maxCh={15}
                value={form.tipo} onChange={(e) => definir('tipo', e.target.value)}
                opcoes={[
                  { valor: 'J', rotulo: 'Pessoa jurídica' },
                  { valor: 'F', rotulo: 'Pessoa física' },
                ]} />
            </div>

            {pf ? (
              <div>
                <Campo rotulo="CPF *" id="cpf" required placeholder="Somente números" maxCh={14}
                  value={form.cpf} onChange={digitos('cpf', 11)}
                  erro={erroCpfCnpj(form.cpf, 'F')} />
              </div>
            ) : (
              <>
                <div>
                  <Campo rotulo="CNPJ *" id="cnpj" maxLength={14} maxCh={18} required maiusculas
                    value={form.cnpj}
                    erro={erroCpfCnpj(form.cnpj, 'J')}
                    onChange={(e) => definir('cnpj', limitarCnpj(e.target.value))} />
                </div>
                <div>
                  <Campo rotulo="Inscrição estadual" id="ie" maxLength={30} maxCh={30} maiusculas
                    value={form.inscricao_estadual} onChange={maiusculo('inscricao_estadual')} />
                </div>
              </>
            )}

            <div className="linha-inteira">
              <Campo rotulo={pf ? 'Nome *' : 'Razão social *'} id="nome" maxLength={50} maxCh={50} required maiusculas
                value={form.transportador} onChange={maiusculo('transportador')} />
            </div>

            <div>
              <Campo rotulo="Telefone *" id="telefone" required placeholder="DDD + número" maxCh={20}
                value={form.telefone} onChange={digitos('telefone', 11)} />
            </div>
            <div>
              <Campo rotulo="E-mail" id="email" type="email" maxLength={50} maxCh={50}
                value={form.email} onChange={(e) => definir('email', e.target.value)} />
            </div>
            <div>
              <Campo rotulo="Site" id="site" maxLength={50} maxCh={50} placeholder="www.empresa.com.br"
                value={form.site} onChange={(e) => definir('site', e.target.value)}
                erro={erroSite(form.site)} />
            </div>

            <div>
              <Campo rotulo="CEP *" id="cep" required placeholder="Somente números" maxCh={9}
                value={form.cep} onChange={alterarCep} />
            </div>
            <div>
              <Campo rotulo="Número *" id="numero" maxLength={6} maxCh={6} required maiusculas
                value={form.numero} onChange={maiusculo('numero')} />
            </div>
            <div>
              <Campo rotulo="Complemento" id="complemento" maxLength={20} maxCh={20} maiusculas
                value={form.complemento} onChange={maiusculo('complemento')} />
            </div>
            <div>
              <Campo rotulo="Logradouro *" id="logradouro" maxLength={50} maxCh={50} required maiusculas
                value={form.logradouro} onChange={maiusculo('logradouro')} />
            </div>
            <div>
              <Campo rotulo="Bairro *" id="bairro" maxLength={30} maxCh={30} required maiusculas
                value={form.bairro} onChange={maiusculo('bairro')} />
            </div>
            <div>
              {/* opção "CIDADE/UF": cidade 60 + "/" + UF 2 */}
              <CampoComConsulta
                rotulo="Cidade *" id="cidade" required maxCh={63}
                value={form.id_cidade}
                onChange={(v) => definir('id_cidade', v)}
                opcoes={cidades.lista}
                obterRotulo={(c) => `${c.cidade}/${c.uf}`}
                nome="cidade" titulo="Cidade"
                endpoint="/api/cidades"
                iniciais={sugestaoCidade}
                campos={[
                  { nome: 'cidade', rotulo: 'Cidade *', max: 60 },
                  { nome: 'ddd', rotulo: 'DDD *', max: 3, digitos: true },
                  { nome: 'id_estado', rotulo: 'Estado *', consulta: consultaEstado },
                ]}
                recarregar={cidades.recarregar}
              />
            </div>
          </div>
        </FormularioCadastro>
      ) : (
        <ConsultaCadastro
          cadastro={cadastro} titulo="Transportadores cadastrados" colunas={colunas}
          chave="id_transportador" placeholder="Pesquisar nome, CPF, CNPJ, cidade..."
          onEditar={abrir} onExcluir={excluir}
        />
      )}
    </PainelCadastro>
  );
}