import { Fragment } from 'react';
import { Link } from 'react-router-dom';

export default function BreadcrumbNav({ items = [], className = '' }) {
  if (!Array.isArray(items) || items.length === 0) return null;

  return (
    <nav className={`edu-breadcrumb${className ? ` ${className}` : ''}`} aria-label="Breadcrumb">
      {items.map((item, idx) => {
        const isLast = idx === items.length - 1;
        return (
          <Fragment key={`${item.label}-${idx}`}>
            {idx > 0 && (
              <span className="edu-breadcrumb-sep" aria-hidden="true">
                &rsaquo;
              </span>
            )}
            {isLast || !item.to ? (
              <span
                className="edu-breadcrumb-current"
                aria-current={isLast ? 'page' : undefined}
              >
                {item.label}
              </span>
            ) : (
              <Link to={item.to}>{item.label}</Link>
            )}
          </Fragment>
        );
      })}
    </nav>
  );
}
