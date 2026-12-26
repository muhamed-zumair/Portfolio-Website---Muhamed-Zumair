import React, { useState, useCallback } from 'react';
import Navbar from './components/Navbar';
import Hero from './components/Hero';
import About from './components/About';
import Projects from './components/Projects';
import Contact from './components/Contact';
import Preloader from './components/Preloader';
import './App.css';

function App() {
  const [isLoading, setIsLoading] = useState(true);
  const handlePreloaderComplete = useCallback(() => setIsLoading(false), []);

  return (
    <div className="app-container">
      {isLoading && <Preloader onComplete={handlePreloaderComplete} />}

      <div className="background-grid">
        <div className="col-black"></div>
        <div className="col-blue"></div>
        <div className="col-black"></div>
      </div>

      <Navbar />
      <Hero />
      <About />
      <Projects />
      <Contact /> {/* <-- Add the component here */}
    </div>
  );
}

export default App;
