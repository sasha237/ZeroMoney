import { NODES } from '@ftm/engine';
import { useLang, type Lang } from './index';

const russianNames: Record<string, string> = {
  financier: 'Спонсор',
  'h-noor': 'Хавала Нур',
  'h-saha': 'Хавала Саха',
  'h-rahman': 'Хавала Рахман',
  'h-mashaari': 'Хавала Машаари',
  'b-united': 'Нью Юнайтед',
  'b-south': 'Саут Ситизенс',
  'b-third': 'Тёрд Юнайтед',
  'b-community': 'Ю.С. Коммьюнити',
  'b-state': 'Фёрст Стейт',
  'b-fourth': 'Форт Ассошиэйтед',
  'b-citizens': 'Ю.С. Ситизенс',
  'b-associated': 'Нью Ассошиэйтед',
  'b-harbor': 'Харбор Коммьюнити',
};

export function nodeName(lang: Lang, id: string): string {
  const node = NODES.find((candidate) => candidate.id === id);
  if (!node) return id;
  return lang === 'ru' ? russianNames[id] ?? node.name : node.name;
}

export function useNodeName(): (id: string) => string {
  const lang = useLang();
  return (id) => nodeName(lang, id);
}

export function localizeNodeNames(text: string, lang: Lang): string {
  if (lang === 'en') return text;
  let output = text;
  for (const node of NODES) output = output.split(node.name).join(nodeName(lang, node.id));
  return output;
}
