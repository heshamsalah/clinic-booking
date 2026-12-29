import { TEXTS } from './texts';

describe('texts', () => {
  it('has every text in both languages', () => {
    expect(Object.keys(TEXTS.ar)).toEqual(Object.keys(TEXTS.en));
  });

  it('has the same number of CSV headers in both languages', () => {
    expect(TEXTS.ar.csvHeaders).toHaveLength(TEXTS.en.csvHeaders.length);
  });
});
