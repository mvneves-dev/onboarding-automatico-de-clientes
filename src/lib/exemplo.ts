import { criarCliente } from "./acoes";
import { CfgDados, col } from "./dados";
import type { EtapaModelo, ItemModelo, TipoItem } from "./tipos";
import { addDias, hojeISO, msgLembrete } from "./util";

const it = (titulo: string, instrucao: string, tipo: TipoItem, responsavel: "cliente" | "equipe", prazo_dias: number): ItemModelo => ({
  titulo,
  instrucao,
  tipo,
  responsavel,
  prazo_dias,
  obrigatorio: true,
});

export const ETAPAS_EXEMPLO: EtapaModelo[] = [
  {
    nome: "Boas-vindas",
    objetivo: "Fazer o cliente se sentir acolhido e assinar o contrato.",
    itens: [
      it("Contrato assinado", "Abra o contrato enviado por e-mail, assine e anexe a versão assinada.", "arquivo", "cliente", 2),
      it("Reunião de início", "Escolha um horário na agenda para alinharmos objetivos.", "reuniao", "cliente", 3),
    ],
  },
  {
    nome: "Coleta",
    objetivo: "Receber logo, fotos e briefing.",
    itens: [
      it("Logo da empresa", "Envie a logo em PNG ou PDF, de preferência com fundo transparente.", "arquivo", "cliente", 4),
      it("Fotos do negócio", "Envie de 10 a 20 fotos do espaço, produtos ou equipe.", "arquivo", "cliente", 5),
      it("Briefing preenchido", "Responda às perguntas sobre público, tom de voz e concorrentes.", "dado", "cliente", 5),
    ],
  },
  {
    nome: "Preparação",
    objetivo: "Conseguir os acessos por convite, nunca por senha.",
    itens: [
      it("Acesso ao Instagram", "Adicione o e-mail da nossa empresa como administrador. Não envie senha.", "acesso", "cliente", 7),
      it("Acesso ao Gerenciador de Anúncios", "Dê acesso de anúncios pelo Gerenciador de Negócios, por convite.", "acesso", "cliente", 7),
    ],
  },
  {
    nome: "Primeira entrega",
    objetivo: "Aprovar o primeiro calendário de posts.",
    itens: [
      it("Aprovação do primeiro calendário de posts", "Veja o calendário e aprove ou peça ajustes.", "aprovacao", "cliente", 10),
      it("Conferir publicação no ar", "Equipe confere se tudo foi publicado como combinado.", "tarefa_interna", "equipe", 11),
    ],
  },
  {
    nome: "Em uso",
    objetivo: "Confirmar que o cliente está satisfeito com o começo.",
    itens: [it("Como foi o começo?", "Conte em poucas linhas como foi a experiência até aqui.", "dado", "cliente", 14)],
  },
];

const CLIENTES = [
  ["Camila Rocha", "Studio Flor", 0, 0],
  ["Rafael Mendes", "Barbearia Corte Fino", 1, 4],
  ["Juliana Prado", "Clínica Sorriso Vivo", 1, 14],
  ["Marcos Lima", "Padaria Pão de Mel", 2, 5],
  ["Fernanda Alves", "Fer Moda", 3, 8],
  ["Lucas Teixeira", "Academia Impulso", 4, 13],
] as const;

export async function carregarExemplo(cfg: CfgDados) {
  const modelo = await col.modelos.criar({
    nome: "Gestão de redes sociais",
    descricao: "Do contrato assinado até o primeiro mês de posts no ar.",
    etapas: ETAPAS_EXEMPLO,
    exemplo: true,
  });
  await Promise.all(
    [
      ["Como dou acesso ao Instagram?", "Em Configurações da conta, vá em Central de Contas e convide o e-mail da nossa empresa. Não precisa passar senha.", "Gestão de redes sociais"],
      ["Em quanto tempo sai o primeiro post?", "Depois do briefing, logo e acessos, o primeiro calendário fica pronto para aprovação em até 5 dias úteis.", "Gestão de redes sociais"],
      ["Posso mandar a senha?", "Não pedimos senha. Troque a senha se já enviou e use o convite de administrador.", ""],
    ].map(([pergunta, resposta, servico]) => col.respostas.criar({ pergunta, resposta, servico, exemplo: true })),
  );
  let idx = 0;
  for (const [nome, empresa, etapa, offset] of CLIENTES) {
    const slug = nome.split(" ")[0].toLowerCase();
    const { cliente, itens } = await criarCliente(
      {
        nome,
        empresa,
        telefone: `1199900${String(1000 + idx)}`,
        email: `${slug}@exemplo.com.br`,
        servico: "Gestão de redes sociais",
        responsavel: idx % 2 ? "Bianca" : "Carlos",
        inicio: addDias(hojeISO(), -offset),
      },
      modelo,
      cfg,
      etapa,
      true,
    );
    const atual = itens.filter((i) => i.etapa === etapa && i.responsavel === "cliente").sort((a, b) => a.vence_em.localeCompare(b.vence_em));
    if (atual[0] && idx % 2 === 0 && idx !== 2) await col.itens.atualizar(atual[0].id, { status: "enviado", exemplo: true });
    if (idx === 2) {
      await col.msgs.criar({
        clienteId: cliente.id,
        canal: "whatsapp",
        direcao: "saida",
        tipo: "lembrete",
        texto: msgLembrete(cliente, itens, cfg),
        gerada_por_ia: false,
        status: "aguardando_aprovacao",
        exemplo: true,
      });
    }
    idx++;
  }
}
