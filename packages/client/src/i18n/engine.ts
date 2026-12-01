import type { Lang } from './index';
import { localizeNodeNames } from './nodes';

const exact: Record<string, string> = {
  'The game is already finished.': 'Игра уже завершена.',
  'Route must end at a hacker.': 'Маршрут должен заканчиваться хакером.',
  'Route cannot visit a node twice.': 'Маршрут не может проходить через один узел дважды.',
  'Route must cross a financial network.': 'Маршрут должен проходить через финансовую сеть.',
  'Bank and hawala networks cannot be mixed.': 'Нельзя смешивать банковскую сеть и хавалу.',
  'At most five new transactions are allowed per turn.': 'За ход разрешено не более пяти новых переводов.',
  'Transactions must use positive $1,000 increments.': 'Сумма перевода должна быть кратна $1 000.',
  'A courier requires a bank-to-bank leg.': 'Курьеру нужен участок между двумя банками.',
  'Planned transactions exceed available funds.': 'Запланированные переводы превышают доступные средства.',
  'A transaction can be rerouted only once per turn.': 'Перевод можно перенаправить только один раз за ход.',
  'A courier can be hired only once per leg.': 'Курьера можно нанять только один раз на участке.',
  'Couriers operate only on the current bank-to-bank leg.': 'Курьеры работают только на текущем участке между банками.',
  'This leg already has a courier.': 'На этом участке уже есть курьер.',
  'A courier transaction must retain a positive delivery.': 'После оплаты курьера сумма доставки должна оставаться положительной.',
  'Only a revealed hacker can be exposed as leader.': 'Раскрыть как лидера можно только обнаруженного хакера.',
  'Observation requires a financial institution.': 'Наблюдение возможно только в финансовом учреждении.',
  'Lockdown is available only at hawalas.': 'Блокировка доступна только в хавалах.',
  'A signal cannot be targeted twice.': 'Один сигнал нельзя обработать дважды.',
  'Single-transaction freezing is available only at banks.': 'Заморозка отдельного перевода доступна только в банках.',
  'Lockdown cannot be combined with other actions on the same hawala signals.': 'Блокировку нельзя совмещать с другими действиями над сигналами той же хавалы.',
  'Operation started. $5,000 is available.': 'Операция начата. Доступно $5 000.',
  'Ten corporate analysts deployed to the visible financial network.': 'Десять аналитиков корпорации развёрнуты в видимой финансовой сети.',
  'Corporation victory — insufficient funds remain to finance the leader.': 'Победа Корпорации — оставшихся средств недостаточно для финансирования лидера.',
  'Hackers victory — the collective leader has $25,000.': 'Победа Хакеров — у лидера коллектива есть $25 000.',
  'Collective operating costs: $3,000.': 'Расходы коллектива: $3 000.',
  'All hackers passed the five-turn funding check.': 'Все хакеры прошли проверку финансирования за пять ходов.',
};

const patterns: Array<[RegExp, (match: RegExpMatchArray) => string]> = [
  [/^Route must begin at (.+)\.$/, (m) => `Маршрут должен начинаться в узле ${m[1]}.`],
  [/^No route from (.+) to (.+)\.$/, (m) => `Нет маршрута из ${m[1]} в ${m[2]}.`],
  [/^Unknown transaction (.+)\.$/, (m) => `Неизвестный перевод ${m[1]}.`],
  [/^Unknown analyst (.+)\.$/, (m) => `Неизвестный аналитик ${m[1]}.`],
  [/^(A\d+) already has an assignment\.$/, (m) => `${m[1]} уже имеет назначение.`],
  [/^(A\d+) is not available\.$/, (m) => `${m[1]} недоступен.`],
  [/^(A\d+) is not at a revealed institution\.$/, (m) => `${m[1]} находится в нераскрытом учреждении.`],
  [/^(A\d+) must select a signal at its current node\.$/, (m) => `${m[1]} должен выбрать сигнал в текущем узле.`],
  [/^(.+) revealed\.$/, (m) => `Узел ${m[1]} раскрыт.`],
  [/^(.+) identified as a hacker collective member\.$/, (m) => `${m[1]} идентифицирован как член хакерского коллектива.`],
  [/^(T\d+) rerouted through bank network\.$/, (m) => `${m[1]} перенаправлен через банковскую сеть.`],
  [/^(T\d+) rerouted through hawala network\.$/, (m) => `${m[1]} перенаправлен через сеть хавалы.`],
  [/^Courier hired for (T\d+); \$500 fee paid\.$/, (m) => `Для ${m[1]} нанят курьер; комиссия $500.`],
  [/^(T\d+) created: \$([\d,]+) toward (.+)\.$/, (m) => `${m[1]} создан: $${m[2]} для ${m[3]}.`],
  [/^\$([\d,]+) seized at (.+)\.$/, (m) => `Изъято $${m[1]} в узле ${m[2]}.`],
  [/^(A\d+) froze a false lead; no hacker funds were present\.$/, (m) => `${m[1]} заморозил ложный след; средств хакеров не было.`],
  [/^(.+) locked down: (\d+) signals cleared, \$([\d,]+) seized\.$/, (m) => `${m[1]} заблокирован: сигналов очищено ${m[2]}, изъято $${m[3]}.`],
  [/^(A\d+) followed a false signal to (.+)\.$/, (m) => `${m[1]} проследил ложный сигнал до узла ${m[2]}.`],
  [/^(A\d+) lost a false lead\.$/, (m) => `${m[1]} потерял ложный след.`],
  [/^Courier handoff broke (\d+) tracking assignment\(s\) at (.+)\.$/, (m) => `Передача курьеру разорвала отслеживаний: ${m[1]} в узле ${m[2]}.`],
  [/^(T\d+) delivered \$([\d,]+) to (.+)\.$/, (m) => `${m[1]} доставил $${m[2]} для ${m[3]}.`],
  [/^(A\d+) reached (.+) but lost the hawala trail\.$/, (m) => `${m[1]} достиг узла ${m[2]}, но потерял след хавалы.`],
  [/^(.+): (\d+) incoming signal\(s\) detected\.$/, (m) => `${m[1]}: обнаружено входящих сигналов ${m[2]}.`],
  [/^Turn (\d+) orders resolved\.$/, (m) => `Приказы хода ${m[1]} разрешены.`],
  [/^Corporation victory — (.+) was the collective leader\.$/, (m) => `Победа Корпорации — ${m[1]} был лидером коллектива.`],
  [/^Hackers victory — (.+) was not the collective leader\.$/, (m) => `Победа Хакеров — ${m[1]} не был лидером коллектива.`],
  [/^Corporation victory — (.+) failed the five-turn funding check\.$/, (m) => `Победа Корпорации — ${m[1]} не прошли проверку финансирования за пять ходов.`],
  [/^\$([\d,]+) released for turn (\d+)\.$/, (m) => `Для хода ${m[2]} высвобождено $${m[1]}.`],
];

export function localizeEngineText(text: string, lang: Lang): string {
  if (lang === 'en') return text;
  let output = exact[text];
  if (!output) {
    for (const [pattern, formatter] of patterns) {
      const match = text.match(pattern);
      if (match) { output = formatter(match); break; }
    }
  }
  output = localizeNodeNames(output ?? text, lang);
  return output.replace(/\$(\d{1,3}(?:,\d{3})+)/g, (_, amount: string) => `$${amount.replaceAll(',', ' ')}`);
}
