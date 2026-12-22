import { Navigate, Outlet, Routes, Route } from 'react-router-dom'
import { CornerProvider } from './components/ui/corners'
import Layout from './components/Layout'
import Home from './pages/Home'
import Shop from './pages/Shop'
import Product from './pages/Product'
import Packages from './pages/Packages'
import PackageDetail from './pages/PackageDetail'
import StorePreview, { StoreHomePreview } from './pages/StorePreview'
import Builder from './pages/Builder'
import Cart from './pages/Cart'
import Checkout from './pages/Checkout'
import Payment from './pages/Payment'
import GalleryPage from './gallery/GalleryPage'
import PortfolioPage from './portfolio/PortfolioPage'
import ProjectPage from './portfolio/ProjectPage'
import WebsitePage from './website/WebsitePage'
import PhotographerDashboard from './photographer-dashboard/PhotographerDashboard'
import AuthPage, { RequireAuth } from './photographer-dashboard/auth/AuthPage'
import WelcomePage from './photographer-dashboard/auth/WelcomePage'
import PublicFormPage from './photographer-dashboard/contacts/PublicFormPage'

export default function App() {
  return (
    <Routes>
      {/* The photographer dashboard is the entry point: galleries are created and shared from there. */}
      <Route index element={<Navigate to="/dashboard" replace />} />
      {/* A client gallery (the link the photographer shares). The print store opens from it. */}
      <Route path="g/:galleryId" element={<GalleryPage />} />
      {/* Photographer portfolio, opened from the photographer's name in the gallery nav. */}
      <Route path="portfolio" element={<PortfolioPage />} />
      <Route path="portfolio/:slug" element={<ProjectPage />} />
      {/* Photographer website: a static one-page site built in the dashboard's Website tab. */}
      <Route path="site" element={<WebsitePage />} />
      {/* Photographer dashboard: set up the gallery, portfolio and store clients see. */}
      {/* Behind the pretend sign-in (photographer-dashboard/auth): no session → /sign-in?next=… */}
      {/* Every control on the dashboard side is pill-shaped: Foundations controls with no `corner` prop take it from here. */}
      <Route element={<CornerProvider value="pill"><Outlet /></CornerProvider>}>
        <Route path="dashboard/*" element={<RequireAuth><PhotographerDashboard /></RequireAuth>} />
        <Route path="sign-in" element={<AuthPage mode="sign-in" />} />
        <Route path="sign-up" element={<AuthPage mode="sign-up" />} />
        <Route path="forgot-password" element={<AuthPage mode="forgot" />} />
        {/* Once, after Create account: what Galleries offers, then the dashboard. */}
        <Route path="welcome" element={<WelcomePage />} />
        {/* A lead form's public link (and, with ?embed=1, its embed). Outside the dashboard: no sign-in. */}
        <Route path="f/:formId" element={<PublicFormPage />} />
      </Route>
      <Route element={<Layout />}>
        <Route path="store" element={<Home />} />
        <Route path="shop" element={<Shop />} />
        <Route path="shop/:categoryId" element={<Shop />} />
        <Route path="product/:productId" element={<Product />} />
        <Route path="packages" element={<Packages />} />
        <Route path="packages/:packageId" element={<PackageDetail />} />
        <Route path="cart" element={<Cart />} />
        {/* The dashboard's product / package editor shows this in its live preview, with the unsaved draft. */}
        <Route path="preview/:kind/:id" element={<StorePreview />} />
        {/* …and the store page editor shows the home page with its unsaved words. */}
        <Route path="preview/store" element={<StoreHomePreview />} />
      </Route>
      <Route path="build/:kind/:id" element={<Builder />} />
      <Route path="checkout" element={<Checkout />} />
      <Route path="payment" element={<Payment />} />
    </Routes>
  )
}
