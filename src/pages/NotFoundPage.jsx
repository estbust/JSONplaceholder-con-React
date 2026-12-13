import { Link } from 'react-router-dom';
import { EmptyState } from '../components/EmptyState.jsx';
import { ArrowLeftIcon, InfoIcon } from '../components/Icons.jsx';

export function NotFoundPage() {
  return (
    <EmptyState
      icon={<InfoIcon size={26} />}
      title="404 — Página no encontrada"
      description="La ruta que intentas visitar no existe o fue movida. Regresa al inicio para continuar explorando."
      action={
        <Link to="/" className="btn btn-primary">
          <ArrowLeftIcon size={16} />
          <span>Volver al inicio</span>
        </Link>
      }
    />
  );
}
