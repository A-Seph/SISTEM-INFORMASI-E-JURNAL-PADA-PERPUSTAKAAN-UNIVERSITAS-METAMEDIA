import { Loader2 } from 'lucide-react';

function Spinner({ label = 'Memuat…', className = '' }) {
  return (
    <div className={`flex items-center justify-center gap-3 text-navy-600 ${className}`}>
      <Loader2 className="size-5 animate-spin" aria-hidden="true" />
      <span className="text-sm font-medium">{label}</span>
    </div>
  );
}

export default Spinner;
