import { CheckCircle2 } from "lucide-react";
import { Card, CardContent, CardDescription, CardHeader, CardTitle } from "@/components/ui/card";
import { formatWifiPackages } from "@/features/package/wifi";
import { type WifiPackage } from "@/lib/api/wifi_package";

interface PackageCardsProps {
  packages: WifiPackage[];
  activePackageId?: number;
}

export function PackageCards({ packages, activePackageId }: PackageCardsProps) {
  const availablePackages = activePackageId
    ? packages.filter((pkg) => pkg.id !== activePackageId)
    : packages;
  const formattedPackages = formatWifiPackages(availablePackages);

  return (
    <section className="space-y-4 pt-4">
      <h2 className="border-b pb-2 text-lg font-semibold">Pilihan Paket Tersedia</h2>
      {formattedPackages.length === 0 ? (
        <p className="rounded-xl border border-dashed py-8 text-center text-muted-foreground">
          Belum ada paket lain yang tersedia saat ini.
        </p>
      ) : (
        <div className="grid grid-cols-1 gap-6 md:grid-cols-2 lg:grid-cols-3">
          {formattedPackages.map((pkg) => (
            <Card
              key={pkg.id}
              className="relative overflow-hidden border-t-4 border-t-primary transition-colors hover:border-primary/50"
            >
              <CardHeader className="pb-4">
                <CardTitle className="text-xl">{pkg.name}</CardTitle>
                <CardDescription>{pkg.desc}</CardDescription>
              </CardHeader>
              <CardContent className="space-y-6">
                <div className="text-3xl font-bold">
                  {pkg.price}
                  <span className="ml-1 text-lg font-normal text-muted-foreground">
                    {pkg.period}
                  </span>
                </div>
                <ul className="space-y-3 text-sm text-muted-foreground">
                  {pkg.features.map((feature, index) => (
                    <li key={`${pkg.id}-${index}`} className="flex items-center gap-2">
                      <CheckCircle2 className="h-4 w-4 flex-shrink-0 text-green-500" />
                      {feature}
                    </li>
                  ))}
                </ul>
              </CardContent>
            </Card>
          ))}
        </div>
      )}
    </section>
  );
}
