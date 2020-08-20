/* eslint-disable no-restricted-globals */

export const conditionally_redirect = error => {
  console.log("Checking if should redirect...");
  console.log(error.response);
  console.log(error.response.status);
  console.log(typeof error.response.status);
  if (error.response.status === 401) {
    console.log("!!! Redirecting to /login/unauthenticated");
    window.location.href = "/login/unauthenticated";
  } else if (error.response.status === 441) {
    console.log("!!! Redirecting to /login/unauthorized");
    window.location.href = "/login/unauthorized";
  } else if (error.response.status === 442) {
    console.log("!!! Redirecting to /login/unauthorized_admin");
    window.location.href = "/login/unauthorized_admin";
  }

  return error;
};
