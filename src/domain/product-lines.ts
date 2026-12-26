/** 허가 제품 하나. cards 는 카드 id, missing 은 카드가 없는 성분의 한글 이름이다. */
export interface LinkedProduct {
  name: string;
  cards: string[];
  missing: string[];
}

const split = (text: string, separator: string) => (text === '' ? [] : text.split(separator));

/** 연결표의 줄(카드 | 카드가 없는 성분 | 제품명)을 제품 하나씩으로 푼다. 표에는 카드 id 의 앞머리(prefix)를 떼고 적는다. */
export function parseProductLines(lines: string, prefix: string): LinkedProduct[] {
  return split(lines, '\n').flatMap((line) => {
    const [cards = '', missing = '', names = ''] = line.split('|');
    const product = { cards: split(cards, '+').map(id => prefix + id), missing: split(missing, ',') };
    return split(names, ',').map(name => ({ name, ...product }));
  });
}

/** 연결표의 구조를 검사한다. 성분이 맞게 이어졌는지는 검사하지 못한다. */
export function validateProductLines(lines: string, prefix: string, cardIds: ReadonlySet<string>): string[] {
  const errors: string[] = [];
  const compositions = new Set<string>();
  for (const line of lines.split('\n')) {
    const fail = (message: string) => errors.push(`[${prefix}product ${line.slice(0, 40)}] ${message}`);
    const parts = line.split('|');
    if (parts.length !== 3) { fail('line must have 3 parts'); continue; }
    const products = parseProductLines(line, prefix), [product] = products;
    if (!product) { fail('no product name'); continue; }
    for (const id of product.cards) if (!cardIds.has(id)) fail(`unknown card ${id}`);
    if ([...product.missing, ...products.map(({ name }) => name)].some(text => text === '' || text !== text.trim())) fail('blank or untrimmed value');
    if (new Set(product.cards).size !== product.cards.length || new Set(product.missing).size !== product.missing.length) fail('repeated ingredient');
    const composition = `${parts[0]}|${parts[1]}`;
    if (compositions.has(composition)) fail('duplicate composition');
    compositions.add(composition);
    // 이름이 같고 구성이 다른 제품은 실제로 있다. 한 줄 안에서만 겹치지 않으면 된다.
    if (new Set(products.map(({ name }) => name)).size !== products.length) fail('repeated product');
  }
  return errors;
}
