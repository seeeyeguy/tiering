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

Additionally, a redux logger is available to facilitate debugging state operations and changes. To enable it you will need to define the `REACT_APP_REDUX_LOGGER` and set it to true. Note, it is only available in development and defaults to false.

```sh
REACT_APP_REDUX_LOGGER=true
```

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

### Adding security headers to the nginx.conf

NGINX has a tree like structure that follows a tree like structure with levels that are marked with “context” blocks that are enclosed within brackets ‘{}’.
Inside a context is where you can add directives that will be applied within a context. The top-level context is the “main” context and all other contexts are children of this one. Example:

    # main context
        context {
        # child context of the main context
        . . .
    }

There are various other ‘core’ contexts such as: events, http, server and location. For more information on these context you can go here: http://nginx.org/en/docs/beginners_guide.html.
Each context level that is a child of another context inherits the directives of the parent context when applicable. Example:

    # main context

    main_directive example "1"
    events {
        # events context
        # an applicable directive is applied here
        . . .
    }

A child context can override the directives of a parent context. With that general overview we can now look into adding the security directives specified in PMO-428.
The directives specified in that story will need to be placed inside the ‘server’ context.
Note: If a type of directive is used inside a child context, then the directive not be applied by inheritance and will need to be written inside the child context block. Example:

    http {
    # http context
        . . .
        server {
            # server context
            # Example of a header directive
            add_header Cache-Control private;

                location ~* .*(test).* {
                    # location context
                    # since no add_header directive is present this
                    # context will inherit add_header directive(s) found
                    # inside the server context
                }
                location ~* .*(loc).* {
                    # location context
                    # since an add_header directive is present this
                    # context will not inherit add_header directive(s) found
                    # inside the server context and will need to have
                    # add_header directive(s) found in the server context
                    # written in this location context
                    add_header X-Frame-Options “SAMEORIGIN” always;
                    add_header Cache-Control private;
                }
        }
    }

With this information go to the nginx.conf file and add the following add_header directives inside the server context as well as inside any location context that has an add_header directive declared.

    \# This header adds support to protect against click-jacking attacks

    \# X-Frame-Options - HTTP | MDN (mozilla.org)

    add_header X-Frame-Options "SAMEORIGIN" always;

    \# This adds HTTP Strict Transport Security (HSTS)

    \# https://www.nginx.com/blog/http-strict-transport-security-hsts-and-nginx/

    add_header Strict-Transport-Security "max-age=63072000; includeSubDomains; preload";

    \# This adds support for stopping pages from loading when a cross-site scripting (XSS) attack is detected.

    \# https://developer.mozilla.org/en-US/docs/Web/HTTP/Headers/X-XSS-Protection?force_isolation=true

    add_header "X-XSS-Protection" "1; mode=block";

    \# This adds support for protecting against MIME sniffing vulnerabilities

    \# https://developer.mozilla.org/en-US/docs/Web/HTTP/Headers/X-Content-Type-Options

    add_header X-Content-Type-Options "nosniff";
