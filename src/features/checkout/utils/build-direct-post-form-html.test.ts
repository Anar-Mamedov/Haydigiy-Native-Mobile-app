import { buildDirectPostFormHtml } from './build-direct-post-form-html';

const CARD = {
  number: '4111 1111 1111 1111',
  expiryMonth: '4',
  expiryYear: '30',
  cvv: '123',
  owner: ' AYŞE YILMAZ ',
};

function readFields(html: string): Record<string, string> {
  const inputs = html.matchAll(/<input type="hidden" name="([^"]*)" value="([^"]*)" \/>/g);
  return Object.fromEntries([...inputs].map(([, name, value]) => [name, value]));
}

describe('buildDirectPostFormHtml', () => {
  it('posts the card with the field names and formats the bank expects', () => {
    const html = buildDirectPostFormHtml(
      { url: 'https://bank.example/3d', fields: { installmentCount: '3', paymentSystem: 'World' } },
      CARD,
    );

    expect(html).toContain('method="post" action="https://bank.example/3d"');
    expect(html).toContain('.submit()');
    expect(readFields(html)).toEqual({
      cardOwner: 'AYŞE YILMAZ',
      pan: '4111111111111111',
      expiryMonth: '04',
      expiryYear: '2030',
      cvv: '123',
      installmentCount: '3',
      paymentSystem: 'World',
    });
  });

  it('keeps a four-digit year', () => {
    const html = buildDirectPostFormHtml(
      { url: 'https://bank.example/3d', fields: {} },
      { ...CARD, expiryYear: '2031' },
    );

    expect(readFields(html).expiryYear).toBe('2031');
  });

  it('escapes the address and the values', () => {
    const html = buildDirectPostFormHtml(
      { url: 'https://bank.example/3d?a=1&b="x"', fields: { token: '"><script>x</script>' } },
      { ...CARD, owner: 'A "B" <C>' },
    );

    expect(html).toContain('action="https://bank.example/3d?a=1&amp;b=&quot;x&quot;"');
    expect(html).toContain('value="A &quot;B&quot; &lt;C&gt;"');
    expect(html).not.toContain('<script>x</script>');
  });
});
