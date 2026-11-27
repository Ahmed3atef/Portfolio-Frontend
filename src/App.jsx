import { useCallback, useState } from "react";
import { Route, Routes, useLocation } from "react-router-dom";
import BootScreen from "./components/BootScreen";
import Footer from "./components/Footer";
import Navbar from "./components/Navbar";
import NetworkBackground from "./components/NetworkBackground";
import StatusBar from "./components/StatusBar";
import useApi from "./hooks/useApi";
import { useOnline } from "./hooks/useDisplay";
import { shouldShowBoot } from "./utils/boot";
import Contact from "./pages/Contact";
import Experience from "./pages/Experience";
import Home from "./pages/Home";
import NotFound from "./pages/NotFound";
import Projects from "./pages/Projects";
import Rewards from "./pages/Rewards";
import Skills from "./pages/Skills";

export default function App() {
  const [booting, setBooting] = useState(shouldShowBoot);
  const finishBoot = useCallback(() => setBooting(false), []);
  const location = useLocation();
  const { data: profile } = useApi("/profile-data/");
  const online = useOnline();

  return (
    <>
      {booting && <BootScreen onDone={finishBoot} />}
      <NetworkBackground />
      <div className="bg-grid" aria-hidden="true" />
      <div className="bg-scanlines" aria-hidden="true" />

      <div className="shell">
        <a href="#main" className="sr-only">Skip to content</a>
        <Navbar name={profile?.name} />
        <main id="main" className="page page-enter" key={location.pathname}>
          <Routes>
            <Route path="/" element={<Home />} />
            <Route path="/skills" element={<Skills />} />
            <Route path="/experience" element={<Experience />} />
            <Route path="/projects" element={<Projects />} />
            <Route path="/rewards" element={<Rewards />} />
            <Route path="/contact" element={<Contact />} />
            <Route path="*" element={<NotFound />} />
          </Routes>
        </main>
        <Footer />
      </div>
      {!online && <div className="offline-banner" role="status">● offline. Showing cached data. The contact form needs a connection.</div>}
      <StatusBar />
    </>
  );
}
