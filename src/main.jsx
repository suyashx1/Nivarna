import React from 'react';
import ReactDOM from 'react-dom/client';
import { Auth0Provider } from '@auth0/auth0-react';
import App from './App.jsx';
import './index.css';

const auth0Domain = import.meta.env.VITE_AUTH0_DOMAIN;
const auth0ClientId = import.meta.env.VITE_AUTH0_CLIENT_ID;
const auth0Audience = import.meta.env.VITE_AUTH0_AUDIENCE;
const isAuth0Configured = Boolean(auth0Domain && auth0ClientId);

const root = ReactDOM.createRoot(document.getElementById('root'));

root.render(
  <React.StrictMode>
    {isAuth0Configured ? (
      <Auth0Provider
        domain={auth0Domain}
        clientId={auth0ClientId}
        authorizationParams={{
          redirect_uri: window.location.origin,
          ...(auth0Audience ? { audience: auth0Audience } : {}),
        }}
        cacheLocation="localstorage"
        useRefreshTokens={true}
        onRedirectCallback={(appState) => {
          if (appState?.role) {
            try {
              sessionStorage.setItem('nivarna_pending_role', appState.role);
            } catch {
              // ignore
            }
          }
          window.history.replaceState({}, document.title, window.location.pathname);
        }}
      >
        <App auth0Enabled={true} />
      </Auth0Provider>
    ) : (
      <App auth0Enabled={false} />
    )}
  </React.StrictMode>
);
