import { Compass } from 'lucide-react';
import { useNavigate } from 'react-router-dom';
import { Button } from '../components/common/Button';
import { EmptyState } from '../components/common/EmptyState';
import { useDocumentTitle } from '../hooks/useDocumentTitle';

export function NotFoundPage() {
  useDocumentTitle('Page not found');
  const navigate = useNavigate();

  return (
    <div className="page">
      <EmptyState
        icon={<Compass size={24} />}
        title="Page not found"
        message="That route does not exist in DevTrack. Head back to your dashboard."
        action={
          <Button variant="primary" onClick={() => navigate('/')}>
            Go to dashboard
          </Button>
        }
      />
    </div>
  );
}
