// eslint-disable-next-line import/prefer-default-export
export const makeSelectOptions = options => {
  if (Array.isArray(options))
    return options.map(opt => ({ label: opt, value: opt }));
  return [];
};
