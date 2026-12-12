import { useEffect } from 'react';
import { Navigate, Route, Routes, useLocation } from 'react-router-dom';
import Wrap from './assets/Layout/Wrap.jsx';
import HomePage from './pages/HomePage.jsx';
import ProductsPage from './pages/ProductsPage.jsx';
import ProductDetailPage from './pages/ProductDetailPage.jsx';
import ArticlesPage from './pages/ArticlesPage.jsx';
import ArticleDetailPage from './pages/ArticleDetailPage.jsx';
import TentangPage from './pages/TentangPage.jsx';
import AlamatPage from './pages/AlamatPage.jsx';
import KemitraanPage from './pages/KemitraanPage.jsx';

function ScrollToTop() {
  const { pathname } = useLocation();
  useEffect(() => {
    window.scrollTo(0, 0);
  }, [pathname]);
  return null;
}

function App() {
  return (
    <Wrap name="Eduwisata Belik Ayu">
      <ScrollToTop />
      <Routes>
        <Route path="/" element={<HomePage />} />
        <Route path="/produk" element={<ProductsPage />} />
        <Route path="/produk/:slug" element={<ProductDetailPage />} />
        <Route path="/artikel" element={<ArticlesPage />} />
        <Route path="/artikel/:slug" element={<ArticleDetailPage />} />
        <Route path="/tentang" element={<TentangPage />} />
        <Route path="/alamat" element={<AlamatPage />} />
        <Route path="/kemitraan" element={<KemitraanPage />} />
        <Route path="*" element={<Navigate to="/" replace />} />
      </Routes>
    </Wrap>
  );
}

export default App;
