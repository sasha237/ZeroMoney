export function money(value: number): string {
  return `$${value.toLocaleString('en-US')}`;
}

export function shortMoney(value: number): string {
  return value >= 1000 ? `$${(value / 1000).toFixed(value % 1000 === 0 ? 0 : 1)}k` : `$${value}`;
}

export function routeName(route: string[], nodeName: (id: string) => string): string {
  return route.map(nodeName).join(' → ');
}
