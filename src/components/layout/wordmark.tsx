import { getTranslations } from "next-intl/server";

import { Link } from "@/components/link";
import { publicAssetUrl } from "@/lib/assets";
import { getSiteSettings } from "@/server/catalog/site";

import { LogoMark } from "./logo-mark";

// The helmet mark and the text wordmark. A logo uploaded in Settings replaces
// both (an owner override; the built-in mark is the default).
export async function Wordmark() {
  const t = await getTranslations("Brand");
  const settings = await getSiteSettings();
  return (
    <Link
      href="/"
      className="flex shrink-0 items-center gap-2 text-lg font-bold tracking-tight whitespace-nowrap text-foreground"
    >
      {settings.logo_path ? (
        // eslint-disable-next-line @next/next/no-img-element
        <img
          src={publicAssetUrl(settings.logo_path)}
          alt={t("name")}
          className="h-8 w-auto"
          data-testid="site-logo"
        />
      ) : (
        <>
          <LogoMark className="h-7 w-auto shrink-0 text-logo" />
          <span className="text-primary" dir="ltr">
            {t("name")}
          </span>
        </>
      )}
    </Link>
  );
}
