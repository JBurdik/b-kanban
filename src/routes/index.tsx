import { useT } from "@/i18n/LanguageContext";
import { createFileRoute, Link, Navigate } from "@tanstack/react-router";
import { useConvexAuth } from "convex/react";
import { Logo } from "@/components/ui/Logo";
import { LoadingSpinner } from "@/components/ui/LoadingSpinner";

export const Route = createFileRoute("/")({
  component: HomePage,
});

function HomePage() {
  const { t } = useT();
  const { isLoading, isAuthenticated } = useConvexAuth();

  if (isLoading) {
    return <LoadingSpinner fullScreen />;
  }

  if (isAuthenticated) {
    return <Navigate to="/boards" />;
  }

  return (
    <div className="flex flex-col items-center justify-center h-[calc(100vh-3.5rem)] px-4">
      <Logo size="xl" className="mb-6" />
      <p className="text-dark-muted text-lg mb-8 text-center max-w-md">
        {t("home.tagline")}
      </p>
      <div className="flex gap-4">
        <Link to="/login" className="btn-primary">
          {t("home.getStarted")}
        </Link>
      </div>
    </div>
  );
}
