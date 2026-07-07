import { Navigate, useParams } from 'react-router-dom'

export function BnbSlugRedirect() {
  const { slug } = useParams<{ slug: string }>()
  return <Navigate to={`/stays/bnb/${slug ?? ''}`} replace />
}
