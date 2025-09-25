const Country = Object.freeze({
  CZECHIA: 0,
  SLOVAKIA: 1,
});

export const countryLabel = (value) =>
  Number(value) === Country.SLOVAKIA ? 'Slovensko' : 'Česká republika';

export default Country;