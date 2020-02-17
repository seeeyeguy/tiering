// eslint-disable-next-line import/prefer-default-export
export const makeSelectOptions = options => {
  if (options != null) return options.map(opt => ({ label: opt, value: opt }));
  return [];
};
