import { useRef, useState } from "react";
import { Aviso, Botao, Campo, entrada } from "../components/ui";
import { criarCliente } from "../lib/acoes";
import type { Dados } from "../lib/dados";
import { hojeISO, tokenNovo } from "../lib/util";

export default function NovoCliente({ d, pronto }: { d: Dados; pronto: () => void }) {
  const [aba, setAba] = useState<"um" | "csv">("um");
  const [f, setF] = useState({ nome: "", empresa: "", telefone: "", email: "", servico: "", responsavel: "", inicio: hojeISO() });
  const [modeloId, setModeloId] = useState(d.modelos[0]?.id ?? "");
  const [csv, setCsv] = useState("");
  const [erro, setErro] = useState("");
  const [ocupado, setOcupado] = useState(false);
  const criacaoId = useRef(tokenNovo());
  const importacaoId = useRef(tokenNovo());
  const modelo = d.modelos.find((m) => m.id === modeloId);
  const set = (k: keyof typeof f, v: string) => setF({ ...f, [k]: v });

  if (!d.modelos.length) return <Aviso>Antes de cadastrar clientes, crie um modelo na tela Modelos. É dele que sai o checklist.</Aviso>;

  async function salvar() {
    setErro("");
    if (!f.nome.trim()) return setErro("Informe o nome do cliente.");
    if (f.telefone.replace(/\D/g, "").length < 10) return setErro("Informe o telefone com DDD.");
    if (!modelo) return setErro("Escolha um modelo.");
    setOcupado(true);
    try {
      await criarCliente({ ...f, servico: f.servico || modelo.nome }, modelo, d.cfg, 0, false, criacaoId.current);
      await d.recarregar();
      pronto();
    } catch {
      setErro("Não foi possível salvar. Tente de novo.");
      setOcupado(false);
    }
  }

  async function importar() {
    setErro("");
    if (!modelo) return setErro("Escolha um modelo.");
    const linhas = csv.split("\n").map((l) => l.split(/[;\t,]/).map((x) => x.trim())).filter((l) => l[0]);
    if (!linhas.length) return setErro("Cole ao menos uma linha.");
    setOcupado(true);
    try {
      for (const [indice, linha] of linhas.entries()) {
        const [nome, empresa = "", telefone = "", email = "", et = "1"] = linha;
        if (telefone.replace(/\D/g, "").length < 10) throw new Error("Telefone inválido");
        const etapa = Math.min(Math.max((parseInt(et) || 1) - 1, 0), modelo.etapas.length - 1);
        await criarCliente({ nome, empresa, telefone, email, servico: modelo.nome, responsavel: "", inicio: hojeISO() }, modelo, d.cfg, etapa, false, `${importacaoId.current}:${indice}`);
      }
      await d.recarregar();
      pronto();
    } catch {
      setErro("A importação parou no meio. Confira a lista de clientes antes de tentar de novo.");
      setOcupado(false);
    }
  }

  const modeloSel = (
    <Campo label="Modelo de checklist">
      <select className={entrada} value={modeloId} onChange={(e) => setModeloId(e.target.value)}>
        {d.modelos.map((m) => <option key={m.id} value={m.id}>{m.nome}</option>)}
      </select>
    </Campo>
  );

  return (
    <div className="mx-auto max-w-2xl space-y-4">
      <div className="flex gap-2">
        <Botao v={aba === "um" ? "base" : "claro"} onClick={() => setAba("um")}>Um cliente</Botao>
        <Botao v={aba === "csv" ? "base" : "claro"} onClick={() => setAba("csv")}>Importar planilha</Botao>
      </div>
      {erro && <Aviso tom="erro">{erro}</Aviso>}
      {aba === "um" ? (
        <div className="grid gap-3 lg:grid-cols-2">
          <Campo label="Nome"><input className={entrada} value={f.nome} onChange={(e) => set("nome", e.target.value)} /></Campo>
          <Campo label="Empresa"><input className={entrada} value={f.empresa} onChange={(e) => set("empresa", e.target.value)} /></Campo>
          <Campo label="Telefone com DDD"><input className={entrada} inputMode="tel" value={f.telefone} onChange={(e) => set("telefone", e.target.value)} /></Campo>
          <Campo label="E-mail"><input className={entrada} type="email" value={f.email} onChange={(e) => set("email", e.target.value)} /></Campo>
          <Campo label="Serviço contratado"><input className={entrada} placeholder={modelo?.nome} value={f.servico} onChange={(e) => set("servico", e.target.value)} /></Campo>
          <Campo label="Responsável"><input className={entrada} value={f.responsavel} onChange={(e) => set("responsavel", e.target.value)} /></Campo>
          {modeloSel}
          <Campo label="Início"><input className={entrada} type="date" value={f.inicio} onChange={(e) => set("inicio", e.target.value)} /></Campo>
          <Botao className="lg:col-span-2" disabled={ocupado} onClick={salvar}>{ocupado ? "Salvando..." : "Criar cliente e checklist"}</Botao>
        </div>
      ) : (
        <div className="space-y-3">
          {modeloSel}
          <Campo label="Uma linha por cliente: nome; empresa; telefone; e-mail; número da etapa (1 a 5)">
            <textarea className={`${entrada} min-h-[160px] py-2`} value={csv} onChange={(e) => setCsv(e.target.value)} placeholder="Ana Souza; Loja Ana; 11999998888; ana@loja.com; 2" />
          </Campo>
          <Botao disabled={ocupado} onClick={importar}>{ocupado ? "Importando..." : "Importar clientes"}</Botao>
        </div>
      )}
      <p className="text-xs text-slate-500">A função de criar cliente sozinho por venda (webhook) não existe aqui. Cadastre à mão ou importe a planilha.</p>
    </div>
  );
}
