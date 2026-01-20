// import React from 'react';
// import ReactDOM from 'react-dom/client';
// import './index.css';
// import App from './App';
// import 'react-tooltip/dist/react-tooltip.css'

// const root = ReactDOM.createRoot(document.getElementById('root'));
// root.render(
//     <App />
// );



// index.jsx
import React from 'react';
import ReactDOM from 'react-dom/client';
import './index.css';
import App from './App';
import 'react-tooltip/dist/react-tooltip.css';

import {
    COMPANY_FONT_FAMILY,
    ensureCompanyFontLoaded,
} from './Components/branding/Branding.jsx';

// Inject the <link> tag for the Google Font, at runtime
ensureCompanyFontLoaded();

// Set the CSS variable for the font family so CSS can use it
document.documentElement.style.setProperty(
    '--app-font-family',
    COMPANY_FONT_FAMILY
);

const root = ReactDOM.createRoot(document.getElementById('root'));
root.render(<App />);
