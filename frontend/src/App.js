import React from "react";
import "./App.css";
import { BrowserRouter, Routes, Route } from "react-router-dom";
import { HelmetProvider } from "react-helmet-async";
import Portfolio from "./pages/Portfolio";
import Journey from "./pages/Journey";
import AdminApp from "./pages/admin/AdminApp";
import SEOHead from "./components/SEOHead";
import { Toaster } from "./components/ui/sonner";

function App() {
  return (
    <HelmetProvider>
      <div className="App">
        <SEOHead />
        <BrowserRouter>
          <Routes>
            <Route path="/" element={<Portfolio />} />
            <Route path="/journey" element={<Journey />} />
            <Route path="/control-room/*" element={<AdminApp />} />
          </Routes>
        </BrowserRouter>
        <Toaster theme="dark" position="bottom-right" richColors />
      </div>
    </HelmetProvider>
  );
}

export default App;
