module.exports = {
  env: {
    browser: true,
    jest: true,
    es6: true,
  },
  settings: {
    "testing-library/utils-module": "test-utils",
    flowtype: {
      onlyFilesWithFlowAnnotation: true,
    },
    "import/resolver": {
      node: {
        moduleDirectory: ["node_modules", "src/"],
      },
    },
  },
  extends: [
    "airbnb",
    "plugin:react/recommended",
    "plugin:flowtype/recommended",
    "plugin:prettier/recommended",
  ],
  parser: "babel-eslint",
  plugins: ["import", "flowtype", "react-hooks", "testing-library"],
  rules: {
    camelcase: "off",
    "no-console": "off",
    "react/prop-types": "off",
    "react/jsx-filename-extension": "off",
    "react/jsx-props-no-spreading": "off",
    "no-param-reassign": [
      "error",
      {
        props: true,
        ignorePropertyModificationsFor: ["slice", "acc", "prev", "previous"],
      },
    ],
    "no-unused-vars": ["error", { argsIgnorePattern: "^_", varsIgnorePattern: "^_" }],
    "flowtype/no-types-missing-file-annotation": "off",
    "react/jsx-curly-newline": "off",
    "react-hooks/rules-of-hooks": "error",
    "react-hooks/exhaustive-deps": "warn",
    "import/prefer-default-export": "off",
  },
  overrides: [
    {
      files: ["**/tests/**/*.[jt]s?(x)", "**/?(*.)+(spec|test).[jt]s?(x)"],
      extends: ["plugin:testing-library/react"],
    },
  ],
};
