import { Link } from "react-router-dom";
import { ArrowLeft } from "lucide-react";

import "../../css/page-banner.css";

export default function PageBanner({
  title,
  subtitle,
  backTo,
  eyebrow,
}) {
  return (
    <header className="revent-page-banner">
      <div className="revent-banner-content">

        {backTo && (
          <Link
            to={backTo}
            className="revent-banner-back"
            aria-label="Go back"
          >
            <ArrowLeft size={24} />
          </Link>
        )}

        {eyebrow && (
          <p className="revent-banner-eyebrow">
            {eyebrow}
          </p>
        )}

        <h1>{title}</h1>

        {subtitle && (
          <p className="revent-banner-subtitle">
            {subtitle}
          </p>
        )}

      </div>
    </header>
  );
}