import { useState } from "react";
import { Botao, Campo, Cartao, entrada } from "./ui";
import { montarModelo } from "../lib/ia";
import type { Modelo } from "../lib/tipos";

export default function MontarModelo({ atual, empresa, onModelo }: { atual?: Modelo; empresa: string; onModelo: (m: Modelo) => void }) {
  const [briefing, setBriefing] = useState(""); const [ocupado, setOcupado] = useState(false); const [erro, setErro] = useState("");
  const gerar = async () => {
    if (!briefing.trim()) return setErro("Descreva o serviço e o que precisa receber do cliente.");
    setOcupado(true); setErro("");
    try { const m = await montarModelo(briefing, empresa, atual); onModelo({ id: "", criado_em: "", atualizado_em: "", ...atual, ...m }); }
    catch { setErro("Não consegui montar com sua OpenAI. O briefing e o modelo continuam aqui; tente de novo."); }
    finally { setOcupado(false); }
  };
  return <Cartao className="space-y-3">
    <Campo label="Briefing para o checklist"><textarea rows={3} className={entrada} value={briefing} onChange={e => setBriefing(e.target.value)} placeholder="Qual serviço foi contratado, etapas, prazos e o que cada lado entrega?" /></Campo>
    <p className="text-xs text-slate-500">Sua OpenAI prepara um rascunho. O consumo é na sua conta. Revise os itens e salve o modelo.</p>
    <div className="flex flex-wrap gap-2"><Botao disabled={ocupado} onClick={gerar}>{ocupado ? "Montando..." : "Montar com IA"}</Botao></div>
    {erro && <p role="alert" className="text-sm text-slate-700">{erro}</p>}
  </Cartao>;
}
