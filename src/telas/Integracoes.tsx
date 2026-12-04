import { useState } from "react";
import { Aviso, Botao, Campo, Cartao, entrada } from "../components/ui";
import {
  lerConfiguracaoApi, salvarConfiguracaoApi, testarConexaoApi,
  lerConfiguracaoClickUp, salvarConfiguracaoClickUp,
} from "../nucleo";

export default function Integracoes() {
  const [api, setApi] = useState(() => lerConfiguracaoApi());
  const [clickup, setClickup] = useState(() => lerConfiguracaoClickUp());
  const [status, setStatus] = useState("");
  const [testando, setTestando] = useState(false);

  const salvarApi = () => {
    try { salvarConfiguracaoApi(api); setStatus("Configuração da IA salva neste navegador."); }
    catch (erro) { setStatus(erro instanceof Error ? erro.message : "Falha ao salvar."); }
  };
  const salvarClickUp = () => {
    try { salvarConfiguracaoClickUp(clickup); setStatus("Webhook ClickUp salvo neste navegador."); }
    catch (erro) { setStatus(erro instanceof Error ? erro.message : "Falha ao salvar."); }
  };
  const testar = async () => {
    setTestando(true); setStatus("");
    try { salvarConfiguracaoApi(api); setStatus(`Conexão funcionando: ${await testarConexaoApi()}`); }
    catch (erro) { setStatus(erro instanceof Error ? erro.message : "Não foi possível testar a API."); }
    finally { setTestando(false); }
  };

  return <div className="mx-auto max-w-2xl space-y-3">
    <Cartao className="space-y-3">
      <div><h3 className="font-semibold">IA compatível com OpenAI</h3><p className="text-sm text-slate-600">OpenAI, Groq, OpenRouter e Ollama. Sem chave, os fluxos manuais e locais continuam funcionando.</p></div>
      <Campo label="API Key"><input type="password" autoComplete="off" className={entrada} value={api.apiKey} onChange={e => setApi({ ...api, apiKey: e.target.value })} placeholder="Chave do provedor" /></Campo>
      <Campo label="Base URL"><input className={entrada} value={api.baseUrl} onChange={e => setApi({ ...api, baseUrl: e.target.value })} /></Campo>
      <Campo label="Modelo"><input className={entrada} value={api.model} onChange={e => setApi({ ...api, model: e.target.value })} /></Campo>
      <div className="flex flex-wrap gap-2"><Botao onClick={salvarApi}>Salvar IA</Botao><Botao v="claro" disabled={testando} onClick={() => void testar()}>{testando ? "Testando…" : "Salvar e testar conexão"}</Botao></div>
      {status && <Aviso>{status}</Aviso>}
      <p className="text-xs text-slate-500">A chave no navegador fica acessível neste perfil. Para uso público, prefira um backend que proteja credenciais.</p>
    </Cartao>
    <Cartao className="space-y-3">
      <div><h3 className="font-semibold">ClickUp via webhook</h3><p className="text-sm text-slate-600">O endpoint deve aceitar POST JSON e deduplicar por idempotencyKey. A chamada exige conferir a prévia e confirmar.</p></div>
      <Campo label="Endpoint do webhook"><input className={entrada} value={clickup.endpoint} onChange={e => setClickup({ ...clickup, endpoint: e.target.value })} placeholder="https://seu-backend.example/clickup/tasks" /></Campo>
      <Campo label="Token (opcional)"><input type="password" autoComplete="off" className={entrada} value={clickup.token} onChange={e => setClickup({ ...clickup, token: e.target.value })} placeholder="Bearer token" /></Campo>
      <Botao v="claro" onClick={salvarClickUp}>Salvar ClickUp</Botao>
    </Cartao>
  </div>;
}
