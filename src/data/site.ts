// Configurações gerais do site. Links vazios ('') não aparecem no site.
export const site = {
  nome: 'Felipe Rigler',
  nomeCompleto: 'Felipe Rigler Perucci Machado do Amaral',
  titulo: 'Felipe Rigler // Arquiteto de Software',
  descricao:
    'Engenheiro de software sênior há 14 anos. Vídeos no YouTube sobre IA no dia a dia de quem programa, arquitetura e backend, e o curso Laravel Rust.',
  url: 'https://feliperigler.dev',
  slogan: 'FELIPE RIGLER // ENGENHEIRO DE SOFTWARE',
  links: {
    linkedin: 'https://www.linkedin.com/in/felipe-perucci-machado-do-amaral',
    github: '', // ex.: 'https://github.com/feliperigler'
    youtube: '', // ex.: 'https://www.youtube.com/@feliperigler'
    email: '', // ex.: 'contato@feliperigler.dev'
  },
  // Caminho de um PDF do currículo dentro de public/ (ex.: '/curriculo-felipe-rigler.pdf').
  curriculoPdf: '',
};

// Menu principal. "tag" aparece ao lado do item (ex.: curso novo).
// Quando houver mais de um curso, troque o item do Laravel Rust por um item "CURSOS" com submenu.
export const nav: { href: string; label: string; tag?: string }[] = [
  { href: '/', label: 'HOME' },
  { href: '/curriculo/', label: 'CURRÍCULO' },
  { href: '/youtube/', label: 'YOUTUBE' },
  { href: '/laravelrust/', label: 'LARAVEL RUST', tag: 'NOVO' },
];
