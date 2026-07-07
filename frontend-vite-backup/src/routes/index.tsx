import { BrowserRouter, Navigate, Route, Routes } from 'react-router-dom'
import { MainLayout } from '@/components/layout/MainLayout'
import { ProtectedRoute } from '@/components/auth/ProtectedRoute'
import { HomePage } from '@/pages/HomePage'
import { ExperiencesHubPage } from '@/pages/hubs/ExperiencesHubPage'
import { TransportHubPage } from '@/pages/hubs/TransportHubPage'
import { StaysHubPage } from '@/pages/hubs/StaysHubPage'
import { ExploreHubPage } from '@/pages/hubs/ExploreHubPage'
import { EventsPage } from '@/pages/events/EventsPage'
import { EventDetailPage } from '@/pages/events/EventDetailPage'
import { ToursPage } from '@/pages/tours/ToursPage'
import { TourDetailPage } from '@/pages/tours/TourDetailPage'
import { SafarisPage } from '@/pages/safaris/SafarisPage'
import { SafariDetailPage } from '@/pages/safaris/SafariDetailPage'
import { BnbPage } from '@/pages/bnb/BnbPage'
import { BnbDetailPage } from '@/pages/bnb/BnbDetailPage'
import { BnbSlugRedirect } from '@/pages/bnb/BnbSlugRedirect'
import { HotelsPage } from '@/pages/stays/HotelsPage'
import { PackagesPage } from '@/pages/packages/PackagesPage'
import { PackageDetailPage } from '@/pages/packages/PackageDetailPage'
import { FlightsPage } from '@/pages/flights/FlightsPage'
import { RestaurantsPage } from '@/pages/restaurants/RestaurantsPage'
import { PopularPicksPage } from '@/pages/explore/PopularPicksPage'
import { CynocashPage } from '@/pages/cynocash/CynocashPage'
import { NavigateTanzaniaPage } from '@/pages/guide/NavigateTanzaniaPage'
import { EsimGuidePage } from '@/pages/guide/EsimGuidePage'
import { GettingAroundPage } from '@/pages/guide/GettingAroundPage'
import { SignInPage } from '@/pages/auth/SignInPage'
import { SignUpChooserPage } from '@/pages/auth/SignUpChooserPage'
import { SignUpPage } from '@/pages/auth/SignUpPage'
import { AccountRouter } from '@/pages/auth/AccountRouter'
import { TravelerAccountPage } from '@/pages/auth/TravelerAccountPage'
import { HostAccountPage } from '@/pages/auth/HostAccountPage'
import { NotFoundPage } from '@/pages/NotFoundPage'

export function AppRoutes() {
  return (
    <BrowserRouter>
      <Routes>
        <Route element={<MainLayout />}>
          <Route index element={<HomePage />} />

          <Route path="experiences" element={<ExperiencesHubPage />} />
          <Route path="transport" element={<TransportHubPage />} />
          <Route path="stays" element={<StaysHubPage />} />
          <Route path="explore" element={<ExploreHubPage />} />

          <Route path="guide" element={<NavigateTanzaniaPage />} />
          <Route path="guide/esim" element={<EsimGuidePage />} />
          <Route path="guide/getting-around" element={<GettingAroundPage />} />

          <Route path="restaurants" element={<RestaurantsPage />} />
          <Route path="popular-picks" element={<PopularPicksPage />} />
          <Route path="cynocash" element={<CynocashPage />} />

          <Route path="events" element={<EventsPage />} />
          <Route path="events/:slug" element={<EventDetailPage />} />
          <Route path="tours" element={<ToursPage />} />
          <Route path="tours/:slug" element={<TourDetailPage />} />
          <Route path="safaris" element={<SafarisPage />} />
          <Route path="safaris/:slug" element={<SafariDetailPage />} />

          <Route path="stays/bnb" element={<BnbPage />} />
          <Route path="stays/bnb/:slug" element={<BnbDetailPage />} />
          <Route path="stays/hotels" element={<HotelsPage />} />
          <Route path="bnb" element={<Navigate to="/stays/bnb" replace />} />
          <Route path="bnb/:slug" element={<BnbSlugRedirect />} />

          <Route path="packages" element={<PackagesPage />} />
          <Route path="packages/:slug" element={<PackageDetailPage />} />
          <Route path="flights" element={<FlightsPage />} />

          <Route path="sign-in" element={<SignInPage />} />
          <Route path="sign-up" element={<SignUpChooserPage />} />
          <Route path="sign-up/:type" element={<SignUpPage />} />

          <Route
            path="account"
            element={
              <ProtectedRoute>
                <AccountRouter />
              </ProtectedRoute>
            }
          />
          <Route
            path="account/traveler"
            element={
              <ProtectedRoute allowedType="traveler">
                <TravelerAccountPage />
              </ProtectedRoute>
            }
          />
          <Route
            path="account/host"
            element={
              <ProtectedRoute allowedType="host">
                <HostAccountPage />
              </ProtectedRoute>
            }
          />

          <Route path="*" element={<NotFoundPage />} />
        </Route>
      </Routes>
    </BrowserRouter>
  )
}
