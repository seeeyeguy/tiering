module.exports = {
  extends: ["airbnb", "prettier", "plugin:flowtype/recommended"],
  parser: "babel-eslint",
  plugins: ["prettier", "flowtype"],
  env: {
    browser: true,
    jest: true,
    es6: true,
  },
  rules: {
    "no-console": "off",
    "prettier/prettier": "error",
    "react/prop-types": "off",
    "react/jsx-filename-extension": "off",
    "react/jsx-props-no-spreading": "off",
    "no-unused-vars": [
      "error",
      { argsIgnorePattern: "^_", varsIgnorePattern: "^_" },
    ],
    "flowtype/no-types-missing-file-annotation": "off",
  },
};
