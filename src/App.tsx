import { Navigate, Route, Routes } from 'react-router-dom'
import SiteLayout from './components/layout/SiteLayout'
import RequireAuth from './components/auth/RequireAuth'
import AboutPage from './pages/about/AboutPage'
import AccountPage from './pages/auth/AccountPage'
import AuthPage from './pages/auth/AuthPage'
import PaymentPage from './pages/orders/PaymentPage'
import PaymentInstructionPage from './pages/orders/PaymentInstructionPage'
import BookingPage from './pages/booking/BookingPage'
import ColorsPage from './pages/design-system/ColorsPage'
import ComponentsPage from './pages/design-system/ComponentsPage'
import DesignSystemLayout from './pages/design-system/DesignSystemLayout'
import IconsPage from './pages/design-system/IconsPage'
import LogoPage from './pages/design-system/LogoPage'
import Overview from './pages/design-system/Overview'
import PatternsPage from './pages/design-system/PatternsPage'
import RadiusShadowPage from './pages/design-system/RadiusShadowPage'
import SpacingPage from './pages/design-system/SpacingPage'
import TypographyPage from './pages/design-system/TypographyPage'
import VoicePage from './pages/design-system/VoicePage'
import HelpPage from './pages/help/HelpPage'
import LandingPage from './pages/landing/LandingPage'
import MentorReviewsPage from './pages/mentors/MentorReviewsPage'
import MentorProfilePage from './pages/mentors/MentorProfilePage'
import MentorAreaLayout from './pages/mentor-area/MentorAreaLayout'
import MentorAvailabilityPage from './pages/mentor-area/MentorAvailabilityPage'
import MentorEarningsPage from './pages/mentor-area/MentorEarningsPage'
import MentorProfileEditPage from './pages/mentor-area/MentorProfileEditPage'
import MentorSessionsPage from './pages/mentor-area/MentorSessionsPage'
import MentorHomePage from './pages/mentor-area/MentorHomePage'
import MentorClientsPage from './pages/mentor-area/MentorClientsPage'
import SessionsPage from './pages/orders/SessionsPage'
import MentorsPage from './pages/mentors/MentorsPage'
import NotFoundPage from './pages/NotFoundPage'
import OrderDetailPage from './pages/orders/OrderDetailPage'

export default function App() {
  return (
    <Routes>
      <Route element={<SiteLayout />}>
        <Route index element={<LandingPage />} />
        <Route path="tentang" element={<AboutPage />} />
        <Route path="mentor" element={<MentorsPage />} />
        <Route path="sesi" element={<SessionsPage />} />
        <Route path="mentor/:id" element={<MentorProfilePage />} />
        <Route path="mentor/:id/ulasan" element={<MentorReviewsPage />} />
        <Route path="mentor/:id/pesan" element={<RequireAuth reason="pesan"><BookingPage key="jadwal" step="jadwal" /></RequireAuth>} />
        <Route path="mentor/:id/pesan/kebutuhan" element={<RequireAuth reason="pesan"><BookingPage key="kebutuhan" step="kebutuhan" /></RequireAuth>} />
        <Route path="masuk" element={<AuthPage />} />
        <Route path="akun" element={<RequireAuth reason="sesi"><AccountPage /></RequireAuth>} />
        <Route path="pesanan" element={<Navigate to="/sesi" replace />} />
        <Route path="pesanan/:id" element={<RequireAuth reason="sesi"><OrderDetailPage /></RequireAuth>} />
        <Route path="pesanan/:id/bayar" element={<RequireAuth reason="sesi"><PaymentPage /></RequireAuth>} />
        <Route path="pesanan/:id/instruksi" element={<RequireAuth reason="sesi"><PaymentInstructionPage /></RequireAuth>} />
        <Route path="bantuan" element={<HelpPage />} />
        <Route path="*" element={<NotFoundPage />} />
      </Route>

      {/* Dashboard mentor: layout sendiri (sidebar), terpisah dari situs pengguna UMKM */}
      <Route path="/mentor-area" element={<MentorAreaLayout />}>
        <Route index element={<MentorHomePage />} />
        <Route path="sesi" element={<MentorSessionsPage />} />
        <Route path="klien" element={<MentorClientsPage />} />
        <Route path="ketersediaan" element={<MentorAvailabilityPage />} />
        <Route path="pendapatan" element={<MentorEarningsPage />} />
        <Route path="profil" element={<MentorProfileEditPage />} />
      </Route>

      <Route path="/design-system" element={<DesignSystemLayout />}>
        <Route index element={<Overview />} />
        <Route path="logo" element={<LogoPage />} />
        <Route path="colors" element={<ColorsPage />} />
        <Route path="typography" element={<TypographyPage />} />
        <Route path="spacing" element={<SpacingPage />} />
        <Route path="radius-shadow" element={<RadiusShadowPage />} />
        <Route path="icons" element={<IconsPage />} />
        <Route path="components" element={<ComponentsPage />} />
        <Route path="patterns" element={<PatternsPage />} />
        <Route path="voice" element={<VoicePage />} />
      </Route>
    </Routes>
  )
}
