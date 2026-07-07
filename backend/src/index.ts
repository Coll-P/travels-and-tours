import 'dotenv/config'
import cors from 'cors'
import express from 'express'
import { paymentsRouter } from './routes/payments.routes.js'
import { bookingsRouter } from './routes/bookings.routes.js'
import { listingVerificationRouter } from './routes/listing-verification.routes.js'
import { hostAccountRouter } from './routes/host-account.routes.js'
import { paymentAdminRouter } from './routes/payment-admin.routes.js'
import { usersCynocashRouter } from './routes/users-cynocash.routes.js'
import { contentAdminRouter } from './routes/content-admin.routes.js'
import { bookingAdminRouter } from './routes/booking-admin.routes.js'
import { auditAdminRouter } from './routes/audit-admin.routes.js'
import { reviewsRouter, reviewsAdminRouter } from './routes/reviews.routes.js'
import { cronRouter } from './routes/cron.routes.js'
import { contentPublicRouter } from './routes/content-public.routes.js'
import { staffAdminRouter } from './routes/staff-admin.routes.js'
import { flightsRouter } from './routes/flights.routes.js'

const app = express()
const port = Number(process.env.PORT) || 3001
const frontendUrl = process.env.FRONTEND_URL ?? 'http://localhost:3000'

app.use(
  cors({
    origin: frontendUrl,
    credentials: true,
  }),
)
app.use(express.json())

app.get('/health', (_req, res) => {
  res.json({
    status: 'ok',
    service: 'cynophel-api',
    timestamp: new Date().toISOString(),
  })
})

app.get('/api/v1', (_req, res) => {
  res.json({
    message: 'Cynophel API',
    routes: {
      bookings: '/api/v1/bookings',
      payments: '/api/v1/payments',
      listingVerifications: '/api/v1/admin/listing-verifications',
      hostAccounts: '/api/v1/admin/host-accounts',
      paymentsAdmin: '/api/v1/admin/payments',
      usersCynocash: '/api/v1/admin/users-cynocash',
      contentAdmin: '/api/v1/admin/content',
      bookingsAdmin: '/api/v1/admin/bookings',
      auditAdmin: '/api/v1/admin/audit',
      staffAdmin: '/api/v1/admin/staff',
      reviews: '/api/v1/reviews',
      flights: '/api/v1/flights',
    },
  })
})

app.use('/api/v1/bookings', bookingsRouter)
app.use('/api/v1/payments', paymentsRouter)
app.use('/api/v1/admin/listing-verifications', listingVerificationRouter)
app.use('/api/v1/admin/host-accounts', hostAccountRouter)
app.use('/api/v1/admin/payments', paymentAdminRouter)
app.use('/api/v1/admin/users-cynocash', usersCynocashRouter)
app.use('/api/v1/admin/content', contentAdminRouter)
app.use('/api/v1/admin/bookings', bookingAdminRouter)
app.use('/api/v1/admin/audit', auditAdminRouter)
app.use('/api/v1/admin/staff', staffAdminRouter)
app.use('/api/v1/reviews', reviewsRouter)
app.use('/api/v1/admin/reviews', reviewsAdminRouter)
app.use('/api/v1/content', contentPublicRouter)
app.use('/api/v1/cron', cronRouter)
app.use('/api/v1/flights', flightsRouter)

app.listen(port, () => {
  console.log(`Cynophel API listening on http://localhost:${port}`)
})
