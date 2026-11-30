import React, { Suspense } from 'react';
import { BrowserRouter as Router, Routes, Route } from 'react-router-dom';
import { Loader2 } from 'lucide-react';
import { DataProvider } from './context/DataContext';
import { useData } from './context/useData';
import { useReveal } from './hooks/useReveal';
import Navbar from './components/Navbar';
import Hero from './components/Hero';
import About from './components/About';
import Education from './components/Education';
import Experience from './components/Experience';
import Skills from './components/Skills';
import Training from './components/Training';
import Contact from './components/Contact';
import Footer from './components/Footer';

// The CMS is only for the owner, so visitors never download its code.
const AdminLayout = React.lazy(() => import('./pages/AdminLayout'));
const AdminDashboard = React.lazy(() => import('./pages/AdminDashboard'));
const AdminLogin = React.lazy(() => import('./pages/AdminLogin'));

const Portfolio = () => {
  const { data } = useData();
  useReveal([data]);

  const skillCount = (data.skills?.technical?.length || 0) + (data.skills?.soft?.length || 0);
  const fullName = `${data.hero?.title1 ?? ''} ${data.hero?.title2 ?? ''}`.trim();

  return (
    <>
      <a href="#main" className="sr-only focus:not-sr-only focus:fixed focus:top-3 focus:left-3 focus:z-50 btn btn-secondary btn-sm">
        Lewati ke konten
      </a>
      <Navbar name={data.hero?.title1} />
      <main id="main">
        <Hero
          data={data.hero}
          education={data.education}
          location={data.contact?.location}
          counts={{ experience: data.experience?.length || 0, training: data.training?.length || 0, skills: skillCount }}
        />
        <About data={data.about} />
        <Education data={data.education} />
        <Experience data={data.experience} />
        <Skills data={data.skills} />
        <Training data={data.training} />
        <Contact data={data.contact} />
      </main>
      <Footer name={data.hero?.title1} fullName={fullName} />
    </>
  );
};

const AdminFallback = () => (
  <div className="grid min-h-screen place-items-center bg-slate-50">
    <Loader2 className="animate-spin text-brand-600" size={32} />
  </div>
);

function App() {
  return (
    <DataProvider>
      <Router>
        <Suspense fallback={<AdminFallback />}>
          <Routes>
            <Route path="/" element={<Portfolio />} />
            <Route path="/admin/login" element={<AdminLogin />} />
            <Route path="/admin" element={<AdminLayout />}>
              <Route index element={<AdminDashboard />} />
            </Route>
          </Routes>
        </Suspense>
      </Router>
    </DataProvider>
  );
}

export default App;
