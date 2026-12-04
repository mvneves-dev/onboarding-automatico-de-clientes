import { useState } from "react";
import { Aviso, Botao, Campo, Cartao, entrada, Vazio } from "../components/ui";
import { col, type Dados } from "../lib/dados";

export default function Respostas({ d }: { d: Dados }) {
  const [f, setF] = useState({ pergunta: "", resposta: "", servico: "" });
  const [editando, setEditando] = useState("");
  const [erro, setErro] = useState("");

  async function salvar() {
    if (!f.pergunta.trim() || !f.resposta.trim()) return setErro("Preencha a pergunta e a resposta.");
    setErro("");
    try {
      if (editando) await col.respostas.atualizar(editando, f);
      else await col.respostas.criar(f);
      setF({ pergunta: "", resposta: "", servico: "" });
      setEditando("");
      await d.recarregar();
    } catch {
      setErro("Não foi possível salvar.");
    }
  }

  return (
    <div className="grid gap-4 lg:grid-cols-3">
      <Cartao className="space-y-2 lg:col-span-1">
        <h3 className="font-semibold">{editando ? "Editar resposta" : "Nova resposta"}</h3>
        {erro && <Aviso tom="erro">{erro}</Aviso>}
        <Campo label="Pergunta"><input className={entrada} value={f.pergunta} onChange={(e) => setF({ ...f, pergunta: e.target.value })} /></Campo>
        <Campo label="Resposta"><textarea className={`${entrada} min-h-[110px] py-2`} value={f.resposta} onChange={(e) => setF({ ...f, resposta: e.target.value })} /></Campo>
        <Campo label="Serviço (opcional)"><input className={entrada} value={f.servico} onChange={(e) => setF({ ...f, servico: e.target.value })} /></Campo>
        <Botao className="w-full" onClick={salvar}>Salvar</Botao>
        <p className="text-xs text-slate-500">Sugestão automática de perguntas novas não está ligada. Adicione à mão as dúvidas que se repetem.</p>
      </Cartao>
      <div className="space-y-2 lg:col-span-2">
        {!d.respostas.length && <Vazio titulo="Base vazia" texto="Cadastre as dúvidas mais comuns dos clientes. A prévia do portal usa essas respostas." />}
        {d.respostas.map((r) => (
          <Cartao key={r.id}>
            <p className="text-sm font-medium">{r.pergunta}</p>
            <p className="mt-1 text-sm text-slate-700">{r.resposta}</p>
            <p className="mt-1 text-xs text-slate-400">{r.servico || "Todos os serviços"}</p>
            <div className="mt-2 flex gap-2">
              <Botao v="claro" onClick={() => { setEditando(r.id); setF({ pergunta: r.pergunta, resposta: r.resposta, servico: r.servico }); }}>Editar</Botao>
              <Botao v="perigo" onClick={async () => { if (window.confirm("Apagar esta resposta?")) { await col.respostas.remover(r.id); await d.recarregar(); } }}>Apagar</Botao>
            </div>
          </Cartao>
        ))}
      </div>
    </div>
  );
}
