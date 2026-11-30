
import { Link } from "react-router-dom";
import PageBanner from "../components/common/PageBanner";
import {
  Settings,
  ChevronRight,
  BookOpenCheck,
  ShieldCheck,
} from "lucide-react";

function More() {
  const services = [
    {
      title: "Trusted Callers",
      description: "Manage approved callers during banking",
      icon: ShieldCheck,
      path: "/trusted-callers",
    },
    {
      title: "Scam Education",
      description: "Learn the warning signs and how to verify safely",
      icon: BookOpenCheck,
      path: "/education",
    },
    {
      title: "Settings",
      description: "Manage your preferences",
      icon: Settings,
      path: "/settings",
    },
  ];

  return (
    <>
      {/* Full-width red banner */}
      <PageBanner
        title="More Services"
        subtitle="Explore additional REVENT banking services."
      />

      {/* Existing services content */}
      <main className="placeholder-page">
        <div className="more-services-list">
          {services.map((service) => {
            const Icon = service.icon;

            return (
              <Link
                key={service.title}
                to={service.path}
                className="more-service-item"
              >
                <Icon size={28} />

                <div>
                  <h2>{service.title}</h2>
                  <p>{service.description}</p>
                </div>

                <ChevronRight size={24} />
              </Link>
            );
          })}
        </div>
      </main>
    </>
  );
}

export default More;
