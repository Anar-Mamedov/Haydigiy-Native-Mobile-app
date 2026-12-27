/* eslint-disable @typescript-eslint/no-require-imports */
import packageJson from '../package.json';

/**
 * expo-router'ın kullandığı query-string 7, `decode-uri-component`'in açıklı 0.2 sürümünü
 * istiyor (bozuk `%XX` dizileriyle uzun süre kilitlenme). Düzeltme yalnızca 0.5.1'de var ve
 * o sürüm ES modülü; query-string ise `require()` ile çağırıyor. İki parça birlikte geçerli:
 * - package.json `overrides`, düzeltilmiş sürümü kurar.
 * - patches/query-string+*.patch, `require()`'dan dönen modülün `default`'unu kullanır.
 * Yama düşerse npm audit temiz görünmeye devam eder ama sorgu çözümleme çalışma anında
 * "decodeComponent is not a function" hatası verir.
 *
 * Expo SDK 58'de expo-router query-string'i bırakıyor; o yükseltmede ikisi de silinebilir.
 */

// Projede @types/node yok; testin kullandığı Node API'leri kadar tip tanımı yeterli.
declare const __dirname: string;
const fs: { existsSync(filePath: string): boolean } = require('fs');
const path: { join(...segments: string[]): string } = require('path');

const queryString: {
  parse(query: string): Record<string, string | null | (string | null)[]>;
  stringify(params: Record<string, unknown>): string;
} = require('query-string');

const PROJECT_ROOT = path.join(__dirname, '..');

describe('query-string decode-uri-component patch', () => {
  it('is named after the installed query-string version', () => {
    const { version } = require('query-string/package.json');

    expect(
      fs.existsSync(path.join(PROJECT_ROOT, 'patches', `query-string+${version}.patch`)),
    ).toBe(true);
  });

  it('keeps the fixed decode-uri-component version forced', () => {
    expect(packageJson.overrides['query-string']).toHaveProperty('decode-uri-component');
  });

  it('decodes Turkish characters, spaces and repeated keys', () => {
    expect(queryString.parse('q=k%C4%B1rm%C4%B1z%C4%B1+elbise&b=36&b=38')).toEqual({
      b: ['36', '38'],
      q: 'kırmızı elbise',
    });
  });

  it('round-trips the params it writes', () => {
    const params = { indirim: '%50', q: 'şal & çanta' };

    expect(queryString.parse(queryString.stringify(params))).toEqual(params);
  });

  it('leaves malformed sequences as they are instead of throwing', () => {
    expect(queryString.parse('a=%&b=%E2%82&c=%ZZ')).toEqual({ a: '%', b: '%E2%82', c: '%ZZ' });
  });
});
