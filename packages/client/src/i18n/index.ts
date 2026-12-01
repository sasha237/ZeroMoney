import { createContext, useContext } from 'react';
import { ru } from './ru';

export type Lang = 'en' | 'ru';
export type TKey = keyof typeof ru;
export type TFunction = (key: TKey, params?: Record<string, string | number>) => string;

export const LangContext = createContext<Lang>('en');

export function translate(lang: Lang, key: TKey, params?: Record<string, string | number>): string {
  let output: string = lang === 'ru' ? ru[key] : key;
  for (const [name, value] of Object.entries(params ?? {})) output = output.split(`{${name}}`).join(String(value));
  return output;
}

export function useT(): TFunction {
  const lang = useContext(LangContext);
  return (key, params) => translate(lang, key, params);
}

export function useLang(): Lang {
  return useContext(LangContext);
}
