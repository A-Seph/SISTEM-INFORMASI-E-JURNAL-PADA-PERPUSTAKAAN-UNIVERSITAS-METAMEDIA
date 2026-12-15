import { Link } from 'react-router-dom';
import { ChevronRight } from 'lucide-react';

function Breadcrumbs({ items = [] }) {
  return (
    <nav aria-label="Breadcrumb" className="flex flex-wrap items-center gap-1.5 text-xs text-navy-700/60">
      {items.map((item, index) => {
        const terakhir = index === items.length - 1;
        return (
          <span key={`${item.label}-${index}`} className="flex items-center gap-1.5">
            {item.to && !terakhir ? (
              <Link to={item.to} className="transition hover:text-navy-800 hover:underline">
                {item.label}
              </Link>
            ) : (
              <span className={terakhir ? 'font-semibold text-navy-800' : ''}>{item.label}</span>
            )}
            {!terakhir ? <ChevronRight className="size-3.5 opacity-50" aria-hidden="true" /> : null}
          </span>
        );
      })}
    </nav>
  );
}

export default Breadcrumbs;
