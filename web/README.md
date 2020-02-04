# tiering/web

> This project was bootstrapped with [Create React App](https://github.com/facebook/create-react-app).

## Structure

```sh
web
├── build                 # Static build output.
├── Dockerfile            # Development Dockerfile.
├── .editorconfig         # Editor Config.
├── .env                  # CREATE THIS. See `.env` below.
├── .eslintrc.js          # ESlink linter config.
├── .flowconfig           # Flow type checker config.
├── .gitignore            # Ignores files.
├── package.json          # Script definitions and primary dependency manifest.
├── package-lock.json     # Complete, explicit dependency manifest.
├── .prettierrc           # Prettier formatter config,
├── public                # Static build dependencies
│   ├── favicon.png         # A favicon
│   ├── index.html          # Base page react gets strapped to.
│   ├── manifest.json
│   ├── robots.txt
│   └── timecard            # Dummy timecard static site
├── README.md             # This file
└── src                   # Javascript app source
    ├── assets              # Images, fonts, etc.
    ├── components          # Simple/reusable page elements.
    ├── containers          # App flow & complex logic controllers.
    ├── index.js            # The app's entrypoint,
    ├── styles              # Global CSS
    └── utils               # Javascript utilities
```

## Creating your `.env` file:

You need a web specific .env file located at `web/.env`. This is seperate from the `.env` file in the project root.

Your file will need the following contents:

```sh
PROXY=http://0.0.0.0:<YOUR_PORT>
DANGEROUSLY_DISABLE_HOST_CHECK=true
```

Where `<YOUR_PORT>` is the port of your API container. `DANGEROUSLY_DISABLE_HOST_CHECK` isn't so dangerous because we
assume we're developing on a secure cluster.

## Available Scripts

In the project directory, you can run:

### `npm start`

Runs the app in the development mode.<br>
Open [http://localhost:3000](http://localhost:3000) to view it in the browser.

The page will reload if you make edits.<br>
You will also see any lint errors in the console.

### `npm test`

Launches the test runner in the interactive watch mode.<br>
See the section about [running tests](https://facebook.github.io/create-react-app/docs/running-tests) for more information.

### `npm run build`

Builds the app for production to the `build` folder.<br>
It correctly bundles React in production mode and optimizes the build for the best performance.

The build is minified and the filenames include the hashes.<br>
Your app is ready to be deployed!

See the section about [deployment](https://facebook.github.io/create-react-app/docs/deployment) for more information.

### `npm run eject`

**Note: this is a one-way operation. Once you `eject`, you can’t go back!**

If you aren’t satisfied with the build tool and configuration choices, you can `eject` at any time. This command will remove the single build dependency from your project.

Instead, it will copy all the configuration files and the transitive dependencies (Webpack, Babel, ESLint, etc) right into your project so you have full control over them. All of the commands except `eject` will still work, but they will point to the copied scripts so you can tweak them. At this point you’re on your own.

You don’t have to ever use `eject`. The curated feature set is suitable for small and middle deployments, and you shouldn’t feel obligated to use this feature. However we understand that this tool wouldn’t be useful if you couldn’t customize it when you are ready for it.

## Learn More

You can learn more in the [Create React App documentation](https://facebook.github.io/create-react-app/docs/getting-started).

To learn React, check out the [React documentation](https://reactjs.org/).

### Code Splitting

This section has moved here: https://facebook.github.io/create-react-app/docs/code-splitting

### Analyzing the Bundle Size

This section has moved here: https://facebook.github.io/create-react-app/docs/analyzing-the-bundle-size

### Making a Progressive Web App

This section has moved here: https://facebook.github.io/create-react-app/docs/making-a-progressive-web-app

### Advanced Configuration

This section has moved here: https://facebook.github.io/create-react-app/docs/advanced-configuration

### Deployment

This section has moved here: https://facebook.github.io/create-react-app/docs/deployment

### `npm run build` fails to minify

This section has moved here: https://facebook.github.io/create-react-app/docs/troubleshooting#npm-run-build-fails-to-minify
