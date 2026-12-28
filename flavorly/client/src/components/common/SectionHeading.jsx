export default function SectionHeading({
  eyebrow,
  title,
  subtitle,
  action,
  center = false,
}) {
  return (
    <div className={`section-heading ${center ? 'section-heading--center' : ''}`}>
      <div>
        {eyebrow && <span className="section-eyebrow">{eyebrow}</span>}
        <h2 className="section-title">{title}</h2>
        {subtitle && <p className="section-subtitle">{subtitle}</p>}
      </div>
      {action && <div>{action}</div>}
    </div>
  );
}
