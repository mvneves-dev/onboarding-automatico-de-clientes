import { useState } from "react";
import { Aviso, Botao, Campo, Cartao, entrada } from "../components/ui";
import { type CfgDados, salvarConfig, type Dados } from "../lib/dados";
import Respostas from "./Respostas";
import Integracoes from "./Integracoes";

function Config({ d }: { d: Dados }) {
  const [c, setC] = useState<CfgDados>(d.cfg);
  const [ok, setOk] = useState("");
  const set = <K extends keyof CfgDados>(k: K, v: CfgDados[K]) => setC({ ...c, [k]: v });
  return (
    <Cartao className="mx-auto max-w-2xl space-y-3">
      <div className="grid gap-3 lg:grid-cols-2">
        <Campo label="Nome da empresa"><input className={entrada} value={c.empresa} onChange={(e) => set("empresa", e.target.value)} /></Campo>
        <Campo label="Cor da marca"><input className={`${entrada} p-1`} type="color" value={c.cor} onChange={(e) => set("cor", e.target.value)} /></Campo>
        <Campo label="Assinatura das mensagens"><input className={entrada} value={c.assinatura} onChange={(e) => set("assinatura", e.target.value)} /></Campo>
        <Campo label="Link da agenda (reuniÃ£o)"><input className={entrada} placeholder="https://" value={c.agenda} onChange={(e) => set("agenda", e.target.value)} /></Campo>
        <Campo label="Dias de atraso para virar travado"><input className={entrada} type="number" min={1} value={c.diasTravado} onChange={(e) => set("diasTravado", Math.max(1, Number(e.target.value)))} /></Campo>
        <Campo label="Modo de aprovaÃ§Ã£o">
          <select className={entrada} value={c.modo} onChange={(e) => set("modo", e.target.value as CfgDados["modo"])}>
            <option value="aprovar_todas">Aprovar todas</option>
            <option value="aprovar_fora_padrao">Aprovar sÃ³ as fora do padrÃ£o</option>
            <option value="pausado">Pausado (nÃ£o preparar mensagens)</option>
          </select>
        </Campo>
      </div>
      <p className="text-xs text-slate-500">Neste sistema toda mensagem passa pela tela Aprovar e Ã© enviada por vocÃª. O modo "pausado" bloqueia a preparaÃ§Ã£o de novas mensagens.</p>
      <Botao onClick={async () => { await salvarConfig(c); await d.recarregar(); setOk("ConfiguraÃ§Ãµes salvas."); }}>Salvar</Botao>
      {ok && <p className="text-sm text-emerald-700">{ok}</p>}
    </Cartao>
  );
}

function Ajuda() {
  const blocos = [
    ["Como funciona a prÃ©via interna", "Na ficha, a equipe vÃª uma prÃ©via do checklist. Ela serve para organizar o acompanhamento. Combine com o cliente o canal para enviar arquivos e responder dÃºvidas."],
    ["Por que nunca pedimos senha", "Acesso Ã© sempre por convite, por exemplo adicionando o e-mail da empresa como administrador. Se um cliente mandar senha, oriente a trocÃ¡-la e usar o convite."],
    ["Como usar a aprovaÃ§Ã£o", "O sistema monta a mensagem de boas-vindas e os lembretes. VocÃª revisa na tela Aprovar, edita se quiser, aprova e envia pelo WhatsApp. SÃ³ um lembrete por dia por cliente."],
    ["O que Ã© feito Ã  mÃ£o", "Os envios, recebimento de arquivos e acompanhamento de horÃ¡rios sÃ£o feitos pela equipe. Na tela Modelos vocÃª pode montar o checklist com sua OpenAI, revisar e salvar."],
  ];
  return (
    <div className="mx-auto max-w-2xl space-y-3">
      {blocos.map(([t, x]) => (
        <Cartao key={t}><p className="font-semibold">{t}</p><p className="mt-1 text-sm text-slate-700">{x}</p></Cartao>
      ))}
      <Aviso>Para criar o primeiro modelo: tela Modelos, Novo modelo, preencha etapas e itens e salve. Depois cadastre um cliente.</Aviso>
    </div>
  );
}

export default function Ajustes({ d }: { d: Dados }) {
  const [aba, setAba] = useState<"respostas" | "config" | "integracoes" | "ajuda">("respostas");
  const abas = [["respostas", "Base de respostas"], ["config", "ConfiguraÃ§Ãµes"], ["integracoes", "Integrações"], ["ajuda", "Ajuda"]] as const;
  return (
    <div className="space-y-4">
      <h1 className="text-2xl font-semibold">Mais</h1>
      <div className="flex flex-wrap gap-2">
        {abas.map(([k, n]) => <Botao key={k} v={aba === k ? "base" : "claro"} onClick={() => setAba(k)}>{n}</Botao>)}
      </div>
      {aba === "respostas" && <Respostas d={d} />}
      {aba === "config" && <Config d={d} />}
      {aba === "integracoes" && <Integracoes />}
      {aba === "ajuda" && <Ajuda />}
    </div>
  );
}

