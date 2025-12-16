import { Link, useLocation } from "react-router-dom";
import {
  Home,
  Briefcase,
  BookOpen,
  Building2,
  Mail,
  Menu,
  X,
} from "lucide-react";
import { useState } from "react";

const PublicSidebar = () => {
  const location = useLocation();
  const [isOpen, setIsOpen] = useState(false);

  const isActive = (path: string) => location.pathname === path;

  const publicNavItems = [
    { name: "Home", href: "/", icon: Home },
    { name: "Student Twin", href: "/products/student-twin", icon: Briefcase },
    { name: "University Students", href: "/products/adult-twin", icon: Briefcase },
    { name: "Professional Twin", href: "/products/enterprise-twin", icon: Briefcase },
    { name: "Twin Workbench", href: "/products/twin-workbench", icon: Briefcase },
    { name: "Education", href: "/education", icon: BookOpen },
    { name: "Company", href: "/company/about", icon: Building2 },
    { name: "Contact", href: "/contact", icon: Mail },
  ];

  return (
    <>
      {/* Mobile Menu Button */}
      <button
        onClick={() => setIsOpen(!isOpen)}
        className="fixed top-4 left-4 z-50 md:hidden p-2 rounded-lg bg-logo-teal text-white shadow-lg hover:bg-logo-teal/90"
        aria-label="Toggle sidebar"
      >
        {isOpen ? <X className="h-6 w-6" /> : <Menu className="h-6 w-6" />}
      </button>

      {/* Sidebar */}
      <aside
        className={`fixed left-0 top-0 h-screen w-64 bg-background border-r border-border transition-transform duration-300 z-40 md:translate-x-0 ${
          isOpen ? "translate-x-0" : "-translate-x-full md:translate-x-0"
        } flex flex-col overflow-y-auto`}
      >
        {/* Logo Section */}
        <div className="p-6 border-b border-border">
          <Link
            to="/"
            className="flex items-center gap-2 hover:opacity-80 transition-opacity"
            onClick={() => setIsOpen(false)}
          >
            <img
              src="https://cdn.builder.io/api/v1/image/assets%2F4a7a6514fd9745e39ed72bb4e2406e93%2Fc431444156984e9699826882fee07f4a?format=webp&width=800"
              alt="Anansi AI"
              className="h-10 w-10"
            />
            <span className="font-bold text-lg text-foreground">AnansiAI</span>
          </Link>
        </div>

        {/* Navigation Items */}
        <nav className="flex-1 px-4 py-6 space-y-2 overflow-y-auto">
          {publicNavItems.map((item) => {
            const Icon = item.icon;
            const active = isActive(item.href);
            return (
              <Link
                key={item.name}
                to={item.href}
                onClick={() => setIsOpen(false)}
                className={`flex items-center gap-3 px-4 py-3 rounded-lg transition-all duration-200 ${
                  active
                    ? "bg-logo-teal/10 text-logo-teal border-l-4 border-logo-teal"
                    : "text-foreground/70 hover:text-foreground hover:bg-muted/50"
                }`}
              >
                <Icon className="h-5 w-5 flex-shrink-0" />
                <span className="font-medium text-sm">{item.name}</span>
              </Link>
            );
          })}
        </nav>

        {/* Bottom spacer - no auth elements for public pages */}
        <div className="border-t border-border p-4" />
      </aside>

      {/* Mobile Overlay */}
      {isOpen && (
        <div
          className="fixed inset-0 bg-black/50 z-20 md:hidden"
          onClick={() => setIsOpen(false)}
        />
      )}

      {/* Spacer on Desktop */}
      <div className="hidden md:block w-64 flex-shrink-0" />
    </>
  );
};

export default PublicSidebar;
