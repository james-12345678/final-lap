import { Link } from "react-router-dom";
import { Button } from "@/components/ui/button";

const PublicNavigation = () => {
  return (
    <nav className="sticky top-0 z-30 w-full border-b bg-background">
      <div className="w-full px-2 sm:px-4 md:px-6">
        <div className="flex h-14 sm:h-16 items-center justify-end gap-2 sm:gap-3">
          {/* Right side - Sign In & Sign Up buttons */}
          <Link to="/signin">
            <Button variant="ghost" size="sm" className="text-xs sm:text-sm text-foreground hover:text-logo-teal">
              Sign In
            </Button>
          </Link>
          <Link to="/signup">
            <Button
              size="sm"
              className="bg-logo-teal hover:bg-logo-teal/90 text-white text-xs sm:text-sm px-3 sm:px-4"
            >
              Sign Up
            </Button>
          </Link>
        </div>
      </div>
    </nav>
  );
};

export default PublicNavigation;
