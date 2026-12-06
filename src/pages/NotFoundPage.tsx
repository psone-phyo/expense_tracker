import { Link } from 'react-router'
import { EmptyState } from '../components/ui'

export default function NotFoundPage() {
  return (
    <EmptyState title="Page not found">
      <Link to="/" className="font-medium text-brand-700">
        Back to dashboard
      </Link>
    </EmptyState>
  )
}
