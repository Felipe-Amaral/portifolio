import { defineCollection } from 'astro:content';
import { file } from 'astro/loaders';
import { z } from 'astro/zod';

// Experiências profissionais (currículo). Ordem: a menor "ordem" aparece primeiro.
const experiencias = defineCollection({
  loader: file('src/content/experiencias.yaml'),
  schema: z.object({
    ordem: z.number(),
    cargo: z.string(),
    empresa: z.string(),
    periodo: z.string(),
    duracao: z.string(),
    modelo: z.string(),
    atual: z.boolean().default(false),
    papel: z.string().optional(),
    contexto: z.string(),
    entregas: z.array(z.string()),
    conquista: z.object({ texto: z.string(), status: z.string() }).optional(),
    stack: z.array(z.string()),
  }),
});

// Cursos livres (Training Log). "destaque: true" aparece no currículo.
const cursos = defineCollection({
  loader: file('src/content/cursos.yaml'),
  schema: z.object({
    nome: z.string(),
    instituicao: z.string(),
    data: z.string(), // AAAA-MM
    area: z.enum(['backend', 'ia', 'soft', 'frontend', 'arquitetura', 'dados', 'devops', 'outros']),
    destaque: z.boolean().default(false),
    rotulo: z.string().optional(), // nome alternativo no destaque do currículo
  }),
});

// Vídeos do YouTube. A Home e /youtube/ mostram do mais recente para o mais antigo.
const videos = defineCollection({
  loader: file('src/content/videos.yaml'),
  schema: z.object({
    titulo: z.string(),
    youtube: z.string(), // ID do vídeo
    tipo: z.enum(['VÍDEO', 'CHANGELOG']).default('VÍDEO'),
    data: z.coerce.date(),
    duracao: z.string().optional(), // ex.: '18:42'
  }),
});

export const collections = { experiencias, cursos, videos };
