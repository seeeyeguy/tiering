/* eslint-disable no-restricted-globals */

export const conditionally_redirect = error => {
  console.log(typeof error.response.status);
  if (error.response.status === 401) {
    window.location.href = "/login/unauthenticated";
  } else if (error.response.status === 441) {
    window.location.href = "/login/unauthorized";
  } else if (error.response.status === 442) {
    window.location.href = "/login/unauthorized_admin";
  }

  return error;
};
