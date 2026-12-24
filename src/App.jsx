import { useState, useEffect, useCallback } from 'react';
import { BrowserRouter, Routes, Route, useLocation } from 'react-router-dom';
import { AnimatePresence } from 'motion/react';
import Navbar from './components/Navbar';
import Home from './pages/Home';
import Archive from './pages/Archive';
import About from './pages/About';
import Projects from './pages/Projects';
import NotFound from './pages/NotFound';
import PageTransition from './components/PageTransition';
import PageFrame from './components/PageFrame';
import CommandPalette from './components/CommandPalette';
import Cursor from './components/Cursor';
import Embers from './components/Embers';
import ScrollProgress from './components/ScrollProgress';
import BackToTop from './components/BackToTop';
import { playSnap } from './lib/sfx';
import './index.css';

function isEditableTarget(el) {
  if (!el) return false;
  const tag = el.tagName;
  return tag === 'INPUT' || tag === 'TEXTAREA' || tag === 'SELECT' || el.isContentEditable;
}

function AppRoutes() {
  const location = useLocation();

  return (
    <AnimatePresence mode="wait">
      <Routes location={location} key={location.pathname}>
        <Route path="/" element={<PageTransition><Home /></PageTransition>} />
        <Route path="/archive" element={<PageTransition><Archive /></PageTransition>} />
        <Route path="/about" element={<PageTransition><About /></PageTransition>} />
        <Route path="/projects" element={<PageTransition><Projects /></PageTransition>} />
        <Route path="*" element={<PageTransition><NotFound /></PageTransition>} />
      </Routes>
    </AnimatePresence>
  );
}

export default function App() {
  const [cmdOpen, setCmdOpen] = useState(false);

  const openCmd = useCallback(() => {
    playSnap();
    setCmdOpen(true);
  }, []);

  const closeCmd = useCallback(() => setCmdOpen(false), []);

  useEffect(() => {
    const onKey = (e) => {
      if ((e.ctrlKey || e.metaKey) && e.key.toLowerCase() === 'k') {
        e.preventDefault();
        setCmdOpen((prev) => {
          if (!prev) playSnap();
          return !prev;
        });
        return;
      }
      if (e.key === '/' && !cmdOpen && !isEditableTarget(e.target)) {
        // Let Archive's own search input handle '/' when on /archive? Actually
        // opening the command palette globally works everywhere cleanly unless inside a dialog.
        if (document.querySelector('[role="dialog"]')) return;
        e.preventDefault();
        playSnap();
        setCmdOpen(true);
      }
    };
    window.addEventListener('keydown', onKey);
    return () => window.removeEventListener('keydown', onKey);
  }, [cmdOpen]);

  return (
    <BrowserRouter>
      {/* Skip to main content for accessibility */}
      <a href="#main-content" className="skip-link">Skip to main content</a>

      {/* Global Effects & Frame */}
      <div className="ambient-grid" aria-hidden="true" />
      <Embers />
      <ScrollProgress />
      <PageFrame onOpenCmd={openCmd} />

      <Cursor />
      <Navbar onOpenCmd={openCmd} />
      <main id="main-content">
        <AppRoutes />
      </main>
      <BackToTop />
      <CommandPalette open={cmdOpen} onClose={closeCmd} />
    </BrowserRouter>
  );
}
