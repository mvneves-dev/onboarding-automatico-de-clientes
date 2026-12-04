export type Base = { id: string; criado_em: string; atualizado_em: string };

export type TipoItem = "arquivo" | "dado" | "acesso" | "aprovacao" | "reuniao" | "tarefa_interna";
export type Responsavel = "cliente" | "equipe";

export type ItemModelo = {
  titulo: string;
  instrucao: string;
  tipo: TipoItem;
  responsavel: Responsavel;
  prazo_dias: number;
  obrigatorio: boolean;
};
export type EtapaModelo = { nome: string; objetivo: string; itens: ItemModelo[] };
export type Modelo = Base & { nome: string; descricao: string; etapas: EtapaModelo[]; exemplo?: boolean };

export type Situacao = "no_prazo" | "atencao" | "travado" | "pausado" | "concluido";

export type Cliente = Base & {
  nome: string;
  empresa: string;
  telefone: string;
  email: string;
  servico: string;
  modeloId: string;
  responsavel: string;
  inicio: string;
  etapa_atual: number;
  status: "ativo" | "pausado" | "concluido";
  humano: boolean;
  saiu: boolean;
  token_portal: string;
  concluido_em?: string;
  exemplo?: boolean;
  criacao_id?: string;
  cadastro_pronto?: boolean;
};

export type StatusItem = "pendente" | "enviado" | "aprovado" | "recusado" | "dispensado";
export type ItemCliente = Base & {
  clienteId: string;
  etapa: number;
  titulo: string;
  instrucao: string;
  tipo: TipoItem;
  responsavel: Responsavel;
  vence_em: string;
  status: StatusItem;
  motivo_recusa?: string;
  exemplo?: boolean;
  chave_origem?: string;
  clickup_id?: string;
};

export type Mensagem = Base & {
  clienteId: string;
  canal: "whatsapp" | "email" | "portal";
  direcao: "saida" | "entrada";
  tipo: string;
  texto: string;
  gerada_por_ia: boolean;
  status: "aguardando_aprovacao" | "aprovada" | "enviada" | "descartada";
  exemplo?: boolean;
};

export type Resposta = Base & { pergunta: string; resposta: string; servico: string; exemplo?: boolean };

export type Config = Base & {
  empresa: string;
  cor: string;
  assinatura: string;
  agenda: string;
  modo: "aprovar_todas" | "aprovar_fora_padrao" | "pausado";
  diasTravado: number;
  semExemplo: boolean;
};

export const TIPOS: Record<TipoItem, string> = {
  arquivo: "Arquivo",
  dado: "Dados",
  acesso: "Acesso",
  aprovacao: "Aprovação",
  reuniao: "Reunião",
  tarefa_interna: "Tarefa interna",
};

export const STATUS_INFO: Record<Situacao, { nome: string; cls: string }> = {
  no_prazo: { nome: "No prazo", cls: "bg-emerald-100 text-emerald-800" },
  atencao: { nome: "Atenção", cls: "bg-amber-100 text-amber-800" },
  travado: { nome: "Travado", cls: "bg-red-100 text-red-800" },
  pausado: { nome: "Pausado", cls: "bg-slate-200 text-slate-700" },
  concluido: { nome: "Concluído", cls: "bg-sky-100 text-sky-800" },
};

export const ETAPAS_PADRAO = ["Boas-vindas", "Coleta", "Preparação", "Primeira entrega", "Em uso"];
