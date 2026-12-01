import { describe, expect, it } from 'vitest';
import { localizeEngineText } from '../src/i18n/engine';
import { nodeName } from '../src/i18n/nodes';
import { translate } from '../src/i18n';
import { ru } from '../src/i18n/ru';

describe('English/Russian localization', () => {
  it('translates role and interface terminology', () => {
    expect(translate('en', 'Corporation')).toBe('Corporation');
    expect(translate('ru', 'Corporation')).toBe('Корпорация');
    expect(translate('ru', 'Hackers')).toBe('Хакеры');
    expect(translate('ru', 'New game')).toBe('Новая игра');
    expect(translate('ru', 'TURN {turn}', { turn: 3 })).toBe('ХОД 3');
  });

  it('translates generated events and localized node names', () => {
    expect(localizeEngineText('Turn 2 orders resolved.', 'ru')).toBe('Приказы хода 2 разрешены.');
    expect(localizeEngineText('Operation started. $5,000 is available.', 'ru')).toBe('Операция начата. Доступно $5 000.');
    expect(localizeEngineText('T1 delivered $4,000 to Diaz.', 'ru')).toBe('T1 доставил $4 000 для Diaz.');
    expect(localizeEngineText('Hawala Noor revealed.', 'ru')).toBe('Узел Хавала Нур раскрыт.');
    expect(nodeName('ru', 'financier')).toBe('Спонсор');
    expect(nodeName('en', 'financier')).toBe('Sponsor');
  });

  it('has non-empty Russian values and preserves interpolation placeholders', () => {
    for (const [key, value] of Object.entries(ru)) {
      expect(value.length, key).toBeGreaterThan(0);
      const sourceParams = key.match(/\{\w+\}/g) ?? [];
      const translatedParams = value.match(/\{\w+\}/g) ?? [];
      expect(translatedParams.sort(), key).toEqual(sourceParams.sort());
    }
  });
});
