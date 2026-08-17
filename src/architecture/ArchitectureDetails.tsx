import { getIconPath, getTechnologyLabel } from '../icons/iconRegistry';
import type { ArchitectureNodeLink, SelectedNodeDetails } from '../types/architecture';

interface ArchitectureDetailsProps {
  details: SelectedNodeDetails | null;
  onClose: () => void;
}

function formatTypeLabel(type: string): string {
  return type.replace(/-/g, ' ').replace(/\b\w/g, (character) => character.toUpperCase());
}

function formatDate(value?: string): string | undefined {
  if (!value) return undefined;

  // Plain ISO dates must be read as local time, otherwise they shift a day back.
  const isoDate = /^(\d{4})-(\d{2})-(\d{2})$/.exec(value);
  const parsed = isoDate
    ? new Date(Number(isoDate[1]), Number(isoDate[2]) - 1, Number(isoDate[3]))
    : new Date(value);

  if (Number.isNaN(parsed.getTime())) return value;
  return parsed.toLocaleDateString('en-US', { year: 'numeric', month: 'long', day: 'numeric' });
}

export function ArchitectureDetails({ details, onClose }: ArchitectureDetailsProps) {
  if (!details) {
    return (
      <aside className="details details--empty">
        <div className="details__empty-icon" aria-hidden="true">
          <svg width="30" height="30" viewBox="0 0 32 32" fill="none">
            <rect x="4" y="4" width="10" height="10" rx="2.5" stroke="currentColor" strokeWidth="1.6" />
            <rect x="18" y="4" width="10" height="10" rx="2.5" stroke="currentColor" strokeWidth="1.6" />
            <rect x="4" y="18" width="10" height="10" rx="2.5" stroke="currentColor" strokeWidth="1.6" />
            <rect x="18" y="18" width="10" height="10" rx="2.5" stroke="currentColor" strokeWidth="1.6" />
          </svg>
        </div>
        <p>Select a resource on the diagram to inspect its details, links and metadata.</p>
      </aside>
    );
  }

  const technology = getTechnologyLabel(details.icon, details.technology);
  const lastUpdated = formatDate(details.lastUpdated);
  const links = details.links ?? [];
  const hasMetadata = Boolean(
    details.owner || details.dataDomain || details.criticality || lastUpdated,
  );

  return (
    <aside className="details">
      <div className="details__titlebar">
        <span className="details__titlebar-text">{details.name}</span>
        <button type="button" className="details__close" onClick={onClose} aria-label="Close details">
          <svg width="14" height="14" viewBox="0 0 14 14" fill="none">
            <path d="M3.5 3.5 10.5 10.5M10.5 3.5 3.5 10.5" stroke="currentColor" strokeWidth="1.3" strokeLinecap="round" />
          </svg>
        </button>
      </div>

      <div className="details__hero">
        <span className="details__hero-icon">
          <img src={getIconPath(details.icon)} alt="" width={34} />
        </span>
        <div className="details__hero-text">
          <h2>{details.name}</h2>
          <span className="details__badge">{formatTypeLabel(details.type)}</span>
        </div>
      </div>

      <section className="details__section">
        <h3 className="details__section-title">Details</h3>
        <dl className="details__rows">
          <DetailRow label="Type" value={formatTypeLabel(details.type)} />
          <DetailRow label="Technology" value={technology} />
          {details.environment && <DetailRow label="Environment" value={details.environment} />}
          {details.description && <DetailRow label="Description" value={details.description} />}
        </dl>
      </section>

      {links.length > 0 && (
        <section className="details__section">
          <h3 className="details__section-title">Links</h3>
          <ul className="details__links">
            {links.map((link) => (
              <li key={`${link.label}-${link.url ?? link.value ?? ''}`}>
                <ResourceLink link={link} />
              </li>
            ))}
          </ul>
        </section>
      )}

      {hasMetadata && (
        <section className="details__section">
          <h3 className="details__section-title">Metadata</h3>
          <dl className="details__rows">
            {details.owner && <DetailRow label="Owner" value={details.owner} />}
            {details.dataDomain && <DetailRow label="Data Domain" value={details.dataDomain} />}
            {details.criticality && <DetailRow label="Criticality" value={details.criticality} />}
            {lastUpdated && <DetailRow label="Last Updated" value={lastUpdated} />}
          </dl>
        </section>
      )}
    </aside>
  );
}

function DetailRow({ label, value }: { label: string; value: string }) {
  return (
    <div className="details__row">
      <dt>{label}</dt>
      <dd>{value}</dd>
    </div>
  );
}

function ResourceLink({ link }: { link: ArchitectureNodeLink }) {
  if (!link.url) {
    return (
      <div className="details__link-value">
        <span className="details__link-value-label">{link.label}</span>
        <span className="details__link-value-text">{link.value}</span>
      </div>
    );
  }

  return (
    <a className="details__link" href={link.url} target="_blank" rel="noreferrer" title={link.url}>
      <span>{link.label}</span>
      <svg width="12" height="12" viewBox="0 0 12 12" fill="none" aria-hidden="true">
        <path
          d="M4.6 2h5.4v5.4M10 2 5 7"
          stroke="currentColor"
          strokeWidth="1.1"
          strokeLinecap="round"
          strokeLinejoin="round"
        />
        <path
          d="M9 7.6V10H2V3h2.4"
          stroke="currentColor"
          strokeWidth="1.1"
          strokeLinecap="round"
          strokeLinejoin="round"
        />
      </svg>
    </a>
  );
}
