import React from 'react';
import { BrowserRouter, Routes, Route } from 'react-router-dom';
import { AppProvider } from './context/AppContext';
import Navbar from './components/Navbar';
import Chatbot from './components/Chatbot';
import DashboardHome from './pages/DashboardHome';
import AddProduct from './pages/AddProduct';
import ProductDetails from './pages/ProductDetails';

function App() {
  return (
    <AppProvider>
      <BrowserRouter>
        <div className="app-container">
          {/* Header Navigation Dashboard KPIs */}
          <Navbar />

          {/* Main Workspace Catalog & Form views */}
          <main className="main-content">
            <Routes>
              <Route path="/" element={<DashboardHome />} />
              <Route path="/add-product" element={<AddProduct />} />
              <Route path="/product/:id" element={<ProductDetails />} />
            </Routes>
          </main>

          {/* Floating AI Espresso Chat Assistant */}
          <Chatbot />
        </div>
      </BrowserRouter>
    </AppProvider>
  );
}

export default App;
