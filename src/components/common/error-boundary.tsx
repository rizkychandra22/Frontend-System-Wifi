import { Component, type ErrorInfo, type ReactNode } from "react";
import { Link } from "react-router-dom";
import { AlertTriangle, RefreshCw, WifiOff } from "lucide-react";
import { Button } from "@/components/ui/button";

type ErrorBoundaryVariant = "web" | "app";

interface ErrorBoundaryProps {
  children: ReactNode;
  variant: ErrorBoundaryVariant;
}

interface ErrorBoundaryState {
  hasError: boolean;
  isOffline: boolean;
}

const NETWORK_ERROR_PATTERN =
  /Failed to fetch dynamically imported module|Importing a module script failed|ChunkLoadError|NetworkError|Load failed/i;

function isNavigatorOffline(): boolean {
  return typeof navigator !== "undefined" && navigator.onLine === false;
}

function ErrorFallback({
  variant,
  isOffline,
  onReset,
}: {
  variant: ErrorBoundaryVariant;
  isOffline: boolean;
  onReset: () => void;
}) {
  const isWeb = variant === "web";

  return (
    <main className="flex min-h-[70vh] items-center justify-center bg-background px-4 py-12 text-foreground">
      <div className="max-w-md text-center">
        <div className="mx-auto flex h-20 w-20 items-center justify-center rounded-full bg-primary/10 text-primary">
          {isOffline ? <WifiOff className="h-10 w-10" /> : <AlertTriangle className="h-10 w-10" />}
        </div>
        <h1 className="mt-5 text-2xl font-bold">
          {isOffline
            ? "Tidak Ada Koneksi Internet"
            : isWeb
              ? "Halaman sedang bermasalah"
              : "Terjadi kesalahan pada aplikasi"}
        </h1>
        <p className="mt-2 text-sm text-muted-foreground">
          {isOffline
            ? "Koneksi internet Anda sedang terputus. Periksa jaringan Anda lalu muat ulang halaman untuk melanjutkan."
            : isWeb
              ? "Maaf, halaman ini gagal ditampilkan. Coba muat ulang atau kembali ke halaman utama."
              : "Maaf, halaman ini gagal ditampilkan. Muat ulang halaman atau kembali ke login."}
        </p>
        <div className="mt-6 flex flex-wrap justify-center gap-3">
          <Button variant="outline" onClick={() => window.location.reload()}>
            <RefreshCw className="mr-2 h-4 w-4" />
            Muat ulang
          </Button>
          <Button asChild onClick={onReset}>
            <Link to={isWeb ? "/" : "/login"}>{isWeb ? "Beranda" : "Kembali ke login"}</Link>
          </Button>
        </div>
      </div>
    </main>
  );
}

export class ErrorBoundary extends Component<ErrorBoundaryProps, ErrorBoundaryState> {
  state: ErrorBoundaryState = { hasError: false, isOffline: isNavigatorOffline() };

  static getDerivedStateFromError(error: Error): ErrorBoundaryState {
    const offlineError = isNavigatorOffline() || NETWORK_ERROR_PATTERN.test(error.message);

    return { hasError: !offlineError, isOffline: offlineError };
  }

  componentDidMount(): void {
    window.addEventListener("offline", this.handleOffline);
    window.addEventListener("online", this.handleOnline);
  }

  componentWillUnmount(): void {
    window.removeEventListener("offline", this.handleOffline);
    window.removeEventListener("online", this.handleOnline);
  }

  private handleOffline = (): void => {
    this.setState({ isOffline: true });
  };

  private handleOnline = (): void => {
    this.setState({ isOffline: false });
  };

  componentDidCatch(error: Error, errorInfo: ErrorInfo): void {
    console.error(
      `[${this.props.variant} ErrorBoundary] Uncaught runtime error:`,
      error,
      errorInfo,
    );
  }

  private reset = (): void => {
    this.setState({ hasError: false });
  };

  render(): ReactNode {
    if (this.state.isOffline || this.state.hasError) {
      return (
        <ErrorFallback
          variant={this.props.variant}
          isOffline={this.state.isOffline}
          onReset={this.reset}
        />
      );
    }

    return this.props.children;
  }
}
