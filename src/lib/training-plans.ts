export type ExerciseLevel = 'basico' | 'intermediario' | 'avancado'
export type ExerciseType = 'mental' | 'meditacao'

export interface Exercise {
  id: string
  name: string
  description: string
  duration: number
  level: ExerciseLevel
  type: ExerciseType
  instructions: string[]
}

export const trainingPlans: Exercise[] = [
  // Exercícios Mentais - Básico
  {
    id: 'mental-basico-1',
    name: 'Respiração Consciente',
    description: 'Exercício simples de respiração para reduzir ansiedade',
    duration: 5,
    level: 'basico',
    type: 'mental',
    instructions: [
      'Sente-se confortavelmente',
      'Inspire profundamente por 4 segundos',
      'Segure por 4 segundos',
      'Expire lentamente por 6 segundos',
      'Repita por 5 minutos'
    ]
  },
  {
    id: 'mental-basico-2',
    name: 'Gratidão Diária',
    description: 'Pratique gratidão para melhorar o humor',
    duration: 5,
    level: 'basico',
    type: 'mental',
    instructions: [
      'Liste 3 coisas pelas quais você é grato hoje',
      'Reflita sobre cada uma por 1 minuto',
      'Sinta a emoção positiva de cada gratidão',
      'Anote em um diário se possível'
    ]
  },
  {
    id: 'mental-basico-3',
    name: 'Alongamento Mental',
    description: 'Relaxe a mente com visualização simples',
    duration: 5,
    level: 'basico',
    type: 'mental',
    instructions: [
      'Feche os olhos',
      'Visualize um lugar tranquilo',
      'Imagine os detalhes: cores, sons, cheiros',
      'Permaneça neste lugar por 5 minutos',
      'Abra os olhos lentamente'
    ]
  },

  // Exercícios Mentais - Intermediário
  {
    id: 'mental-inter-1',
    name: 'Mindfulness Ativo',
    description: 'Pratique atenção plena em atividades cotidianas',
    duration: 10,
    level: 'intermediario',
    type: 'mental',
    instructions: [
      'Escolha uma atividade simples (comer, caminhar)',
      'Foque totalmente nos detalhes da atividade',
      'Note sensações, texturas, movimentos',
      'Quando a mente divagar, traga de volta gentilmente',
      'Continue por 10 minutos'
    ]
  },
  {
    id: 'mental-inter-2',
    name: 'Reestruturação Cognitiva',
    description: 'Identifique e transforme pensamentos negativos',
    duration: 15,
    level: 'intermediario',
    type: 'mental',
    instructions: [
      'Identifique um pensamento negativo recorrente',
      'Questione: "Isso é realmente verdade?"',
      'Busque evidências contra esse pensamento',
      'Reformule em pensamento mais realista',
      'Pratique o novo pensamento'
    ]
  },
  {
    id: 'mental-inter-3',
    name: 'Escaneamento Corporal',
    description: 'Conecte-se com seu corpo e libere tensões',
    duration: 15,
    level: 'intermediario',
    type: 'mental',
    instructions: [
      'Deite-se confortavelmente',
      'Comece pelos pés, note as sensações',
      'Suba lentamente pelo corpo',
      'Relaxe cada parte conscientemente',
      'Termine na cabeça após 15 minutos'
    ]
  },

  // Exercícios Mentais - Avançado
  {
    id: 'mental-avanc-1',
    name: 'Meditação Vipassana',
    description: 'Técnica avançada de observação da realidade',
    duration: 20,
    level: 'avancado',
    type: 'mental',
    instructions: [
      'Sente-se em postura meditativa',
      'Observe a respiração sem modificá-la',
      'Note sensações corporais que surgem e passam',
      'Observe pensamentos sem julgamento',
      'Mantenha equanimidade por 20 minutos'
    ]
  },
  {
    id: 'mental-avanc-2',
    name: 'Visualização Criativa',
    description: 'Crie cenários mentais complexos para objetivos',
    duration: 20,
    level: 'avancado',
    type: 'mental',
    instructions: [
      'Defina um objetivo claro',
      'Visualize-se alcançando esse objetivo',
      'Inclua todos os sentidos na visualização',
      'Sinta as emoções do sucesso',
      'Repita diariamente por 20 minutos'
    ]
  },
  {
    id: 'mental-avanc-3',
    name: 'Meta-cognição Profunda',
    description: 'Observe seus próprios processos de pensamento',
    duration: 25,
    level: 'avancado',
    type: 'mental',
    instructions: [
      'Observe como você pensa sobre pensar',
      'Note padrões de pensamento recorrentes',
      'Identifique gatilhos emocionais',
      'Pratique desidentificação dos pensamentos',
      'Cultive perspectiva de observador'
    ]
  },

  // Meditações - Básico
  {
    id: 'medit-basico-1',
    name: 'Meditação Guiada Simples',
    description: 'Introdução à meditação com foco na respiração',
    duration: 5,
    level: 'basico',
    type: 'meditacao',
    instructions: [
      'Sente-se confortavelmente',
      'Feche os olhos suavemente',
      'Foque na entrada e saída do ar',
      'Quando a mente divagar, volte à respiração',
      'Continue por 5 minutos'
    ]
  },
  {
    id: 'medit-basico-2',
    name: 'Meditação do Sorriso Interior',
    description: 'Cultive paz interior através do sorriso',
    duration: 5,
    level: 'basico',
    type: 'meditacao',
    instructions: [
      'Sente-se e feche os olhos',
      'Sorria gentilmente',
      'Leve esse sorriso para dentro',
      'Sinta calor e paz se espalhando',
      'Mantenha por 5 minutos'
    ]
  },

  // Meditações - Intermediário
  {
    id: 'medit-inter-1',
    name: 'Meditação Metta (Amor Bondoso)',
    description: 'Cultive compaixão por si e pelos outros',
    duration: 15,
    level: 'intermediario',
    type: 'meditacao',
    instructions: [
      'Comece desejando bem a si mesmo',
      'Expanda para pessoas queridas',
      'Inclua pessoas neutras',
      'Finalmente, inclua pessoas difíceis',
      'Deseje: "Que todos sejam felizes e livres"'
    ]
  },
  {
    id: 'medit-inter-2',
    name: 'Meditação dos Chakras',
    description: 'Equilibre seus centros energéticos',
    duration: 15,
    level: 'intermediario',
    type: 'meditacao',
    instructions: [
      'Visualize cada chakra de baixo para cima',
      'Raiz (vermelho), Sacral (laranja), Plexo (amarelo)',
      'Coração (verde), Garganta (azul), Terceiro Olho (índigo)',
      'Coroa (violeta)',
      'Sinta energia fluindo por todos'
    ]
  },

  // Meditações - Avançado
  {
    id: 'medit-avanc-1',
    name: 'Meditação Zen (Zazen)',
    description: 'Prática avançada de meditação sentada',
    duration: 30,
    level: 'avancado',
    type: 'meditacao',
    instructions: [
      'Sente-se em posição de lótus ou meio-lótus',
      'Mantenha coluna ereta, queixo recolhido',
      'Olhos semi-abertos, olhando para baixo',
      'Conte respirações de 1 a 10, depois recomece',
      'Mantenha por 30 minutos sem se mover'
    ]
  },
  {
    id: 'medit-avanc-2',
    name: 'Meditação Transcendental',
    description: 'Alcance estados profundos de consciência',
    duration: 20,
    level: 'avancado',
    type: 'meditacao',
    instructions: [
      'Sente-se confortavelmente',
      'Use um mantra pessoal',
      'Repita mentalmente sem esforço',
      'Permita que a mente transcenda',
      'Continue por 20 minutos'
    ]
  },
  {
    id: 'medit-avanc-3',
    name: 'Meditação do Vazio',
    description: 'Experimente a natureza vazia da mente',
    duration: 30,
    level: 'avancado',
    type: 'meditacao',
    instructions: [
      'Sente-se em silêncio profundo',
      'Observe o espaço entre os pensamentos',
      'Não se apegue a nada que surja',
      'Descanse na consciência pura',
      'Permaneça por 30 minutos'
    ]
  }
]

export const getExercisesByLevel = (level: ExerciseLevel) => {
  return trainingPlans.filter(ex => ex.level === level)
}

export const getExercisesByType = (type: ExerciseType) => {
  return trainingPlans.filter(ex => ex.type === type)
}

export const getExerciseById = (id: string) => {
  return trainingPlans.find(ex => ex.id === id)
}
