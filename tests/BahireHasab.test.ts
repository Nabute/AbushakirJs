import BahireHasab from '../src/Abushakir/bh';
import EtDatetime from '../src/Abushakir/datetime';
import { constants } from '../src/utils/constants';

describe('Bahire Hasab Tests', () => {
  const year = 2011;
  const bahireHasab = new BahireHasab(year);

  describe('Abekte', () => {
    it('should return correct Abekte value', () => {
      expect(bahireHasab.abekte).toBe(25);
    });
  });

  describe('Metkih', () => {
    it('should return correct Metkih value', () => {
      expect(bahireHasab.metkih).toBe(5);
    });
  });

  describe('Nenewe', () => {
    it('should return correct Nenewe value', () => {
      expect(bahireHasab.nenewe).toEqual({ month: 'የካቲት', date: 11 });
    });
  });

  describe('getSingleBealOrTsom', () => {
    const testCases = [
      { name: 'ነነዌ', expected: { month: 'የካቲት', date: 11 } },
      { name: 'ዓቢይ ጾም', expected: { month: 'የካቲት', date: 25 } },
      { name: 'ደብረ ዘይት', expected: { month: 'መጋቢት', date: 22 } },
      { name: 'ሆሣዕና', expected: { month: 'ሚያዝያ', date: 13 } },
      { name: 'ስቅለት', expected: { month: 'ሚያዝያ', date: 18 } },
      { name: 'ትንሳኤ', expected: { month: 'ሚያዝያ', date: 20 } },
      { name: 'ርክበ ካህናት', expected: { month: 'ግንቦት', date: 14 } },
      { name: 'ዕርገት', expected: { month: 'ግንቦት', date: 29 } },
      { name: 'ጰራቅሊጦስ', expected: { month: 'ሰኔ', date: 9 } },
      { name: 'ጾመ ሐዋርያት', expected: { month: 'ሰኔ', date: 10 } },
      { name: 'ጾመ ድህነት', expected: { month: 'ሰኔ', date: 12 } },
    ];

    testCases.forEach((testCase) => {
      it(`should return correct value for "${testCase.name}"`, () => {
        expect(bahireHasab.getSingleBealOrTsom(testCase.name)).toEqual(testCase.expected);
      });
    });
  });

  describe('getEvangelist', () => {
    it('should return the correct evangelist name when returnName is true', () => {
      expect(bahireHasab.getEvangelist(true)).toBe('ሉቃስ');
    });

    it('should return the correct evangelist number when returnName is false', () => {
      expect(bahireHasab.getEvangelist(false)).toBe(3);
    });
  });

  describe('allAtswamat', () => {
    it('should return the correct array of Atswamat information', () => {
      const expectedAtswamatInfo = [
        { beal: 'ነነዌ', day: { month: 'የካቲት', date: 11 } },
        { beal: 'ዓቢይ ጾም', day: { month: 'የካቲት', date: 25 } },
        { beal: 'ደብረ ዘይት', day: { month: 'መጋቢት', date: 22 } },
        { beal: 'ሆሣዕና', day: { month: 'ሚያዝያ', date: 13 } },
        { beal: 'ስቅለት', day: { month: 'ሚያዝያ', date: 18 } },
        { beal: 'ትንሳኤ', day: { month: 'ሚያዝያ', date: 20 } },
        { beal: 'ርክበ ካህናት', day: { month: 'ግንቦት', date: 14 } },
        { beal: 'ዕርገት', day: { month: 'ግንቦት', date: 29 } },
        { beal: 'ጰራቅሊጦስ', day: { month: 'ሰኔ', date: 9 } },
        { beal: 'ጾመ ሐዋርያት', day: { month: 'ሰኔ', date: 10 } },
        { beal: 'ጾመ ድህነት', day: { month: 'ሰኔ', date: 12 } },
      ];

      expect(bahireHasab.allAtswamat).toEqual(expectedAtswamatInfo);
    });
  });

  describe('isMovableHoliday', () => {
    it('should throw an error for an invalid holiday', () => {
      expect(() => bahireHasab.isMovableHoliday('InvalidHoliday')).toThrowError(
        "FEASTNAME ERROR: Holiday or Feast is not a movable one. Please provide holidays between 'ነነዌ' and ጾመ 'ድህነት'"
      );
    });
  });
});


describe('Movable feast month boundaries', () => {
  it.each([
    [2010, 'ትንሳኤ', 'መጋቢት'],
    [2004, 'ሆሣዕና', 'መጋቢት'],
    [2001, 'ጰራቅሊጦስ', 'ግንቦት'],
  ])('keeps day 30 in its month for year %i and %s', (year, feast, month) => {
    const calendar = new BahireHasab(year as number);
    const expected = { month, date: 30 };
    expect(calendar.getSingleBealOrTsom(feast as string)).toEqual(expected);
    expect(calendar.allAtswamat.find((entry) => entry.beal === feast)!.day).toEqual(expected);
  });

  it('preserves each feast offset across a 532-year cycle', () => {
    for (let year = 2000; year < 2532; year++) {
      const calendar = new BahireHasab(year);
      const nenewe = calendar.nenewe;
      const start = new EtDatetime(year, constants._months.indexOf(nenewe.month) + 1, nenewe.date, 0, 0, 0, 0);
      calendar.allAtswamat.forEach((entry) => {
        const day = entry.day as { month: string; date: number };
        const date = new EtDatetime(year, constants._months.indexOf(day.month) + 1, day.date, 0, 0, 0, 0);
        expect((date.moment - start.moment) / 86400000).toBe(constants._yebealTewsak[entry.beal]);
        expect(calendar.getSingleBealOrTsom(entry.beal)).toEqual(entry.day);
      });
    }
  });
});
