import './App.css';
import { BrowserRouter, Routes, Route } from 'react-router-dom';

import { PlasmicHomepage } from './components/plasmic/plasmic_sample_app/PlasmicHomepage';
import { PlasmicJpg } from './components/plasmic/plasmic_sample_app/PlasmicJpg';
import { PlasmicGif } from './components/plasmic/plasmic_sample_app/PlasmicGif';

import GlobalContextsProvider from './components/plasmic/plasmic_sample_app/PlasmicGlobalContextsProvider';

function App() {
  return (
      <GlobalContextsProvider>
        <BrowserRouter>
          <Routes>
            <Route path="/" element={<PlasmicHomepage />} />
            <Route path="/jpg" element={<PlasmicJpg />} />
            <Route path="/gif" element={<PlasmicGif />} />
          </Routes>
        </BrowserRouter>
      </GlobalContextsProvider>
  );
}

export default App;
