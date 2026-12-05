import { getCollection } from 'astro:content';

export async function videos() {
  return (await getCollection('videos')).sort((a, b) => b.data.data.valueOf() - a.data.data.valueOf());
}

export async function experiencias() {
  return (await getCollection('experiencias')).sort((a, b) => a.data.ordem - b.data.ordem);
}

export async function cursos() {
  return (await getCollection('cursos')).sort((a, b) => b.data.data.localeCompare(a.data.data));
}

export const formatarData = (d: Date) =>
  d.toLocaleDateString('pt-BR', { day: '2-digit', month: 'short', year: 'numeric', timeZone: 'UTC' }).toUpperCase();

