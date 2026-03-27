import React from "react";
import { BrowserRouter as Router, Routes, Route, useLocation } from "react-router-dom";
import { Sidebar } from "./components/Sidebar";
import { TopNav } from "./components/TopNav";
import { TrendingSidebar } from "./components/TrendingSidebar";
import { Home } from "./pages/Home";
import { Trending } from "./pages/Trending";
import { Vault } from "./pages/Vault";
import { Auth } from "./pages/Auth";
import { ConfessionDetail } from "./pages/ConfessionDetail";
import { motion, AnimatePresence } from "motion/react";

const Layout = ({ children }: { children: React.ReactNode }) => {
  const location = useLocation();
  const isAuthPage = location.pathname === "/auth";

  if (isAuthPage) return <>{children}</>;

  return (
    <div className="flex min-h-screen bg-background text-white selection:bg-primary/30 selection:text-primary">
      <Sidebar />
      <main className="flex-1 ml-64 min-h-screen flex flex-col">
        <TopNav />
        <div className="flex-1 flex gap-8 p-8 overflow-x-hidden">
          <div className="flex-1 min-w-0">
            <AnimatePresence mode="wait">
              <motion.div
                key={location.pathname}
                initial={{ opacity: 0, y: 10 }}
                animate={{ opacity: 1, y: 0 }}
                exit={{ opacity: 0, y: -10 }}
                transition={{ duration: 0.3, ease: "easeOut" }}
              >
                {children}
              </motion.div>
            </AnimatePresence>
          </div>
          <TrendingSidebar />
        </div>
      </main>
    </div>
  );
};

function App() {
  return (
    <Router>
      <Layout>
        <Routes>
          <Route path="/" element={<Home />} />
          <Route path="/trending" element={<Trending />} />
          <Route path="/vault" element={<Vault />} />
          <Route path="/auth" element={<Auth />} />
          <Route path="/confession/:id" element={<ConfessionDetail />} />
          {/* Fallback to Home for now */}
          <Route path="*" element={<Home />} />
        </Routes>
      </Layout>
    </Router>
  );
}

export default App;
