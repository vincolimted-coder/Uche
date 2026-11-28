import { BagDrawer } from './components/BagDrawer';
import { BrandAndDelivery } from './components/BrandAndDelivery';
import { ClientReviewsSection } from './components/ClientReviewsSection';
import { CollectionView } from './components/CollectionView';
import { ContactView } from './components/ContactView';
import { ErrorBoundary } from './components/ErrorBoundary';
import { Footer } from './components/Footer';
import { HeroSection } from './components/HeroSection';
import { HomeCollections } from './components/HomeCollections';
import { Navbar } from './components/Navbar';
import { PriceManagerView } from './components/PriceManagerView';
import { ProductDetailView } from './components/ProductDetailView';
import { StoreProvider, useStore } from './context/StoreContext';

function StorefrontShell() {
  const { products, activePage } = useStore();

  const activeProduct =
    activePage.view === 'product'
      ? products.find((p) => p.id === activePage.productId) ?? products[0]
      : null;

  return (
    <div className="min-h-screen flex flex-col bg-white text-[#0B1733]">
      <Navbar />

      <main className="flex-1">
        {activePage.view === 'home' && (
          <>
            <HeroSection />
            <HomeCollections />
            <ClientReviewsSection />
            <BrandAndDelivery />
          </>
        )}

        {activePage.view === 'collection' && (
          <CollectionView initialFilter={activePage.filter} />
        )}

        {activePage.view === 'product' && activeProduct && (
          <ProductDetailView key={activeProduct.id} product={activeProduct} />
        )}

        {activePage.view === 'contact' && <ContactView />}

        {activePage.view === 'manage-prices' && <PriceManagerView />}
      </main>

      <Footer />
      <BagDrawer />
    </div>
  );
}

export default function App() {
  return (
    <ErrorBoundary>
      <StoreProvider>
        <StorefrontShell />
      </StoreProvider>
    </ErrorBoundary>
  );
}
