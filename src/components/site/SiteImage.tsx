import { useState, type ImgHTMLAttributes } from "react";
import { siteImageUrl } from "@/lib/site-content";

type Props = Omit<ImgHTMLAttributes<HTMLImageElement>, "src" | "onError"> & {
  override: string | undefined;
  fallback: string | undefined;
};

export function SiteImage({ override, fallback, ...props }: Props) {
  const custom = siteImageUrl(override);
  const [failed, setFailed] = useState<string>();
  const src = custom && custom !== failed ? custom : fallback;
  if (!src) return null;
  return (
    <img
      {...props}
      src={src}
      referrerPolicy="no-referrer"
      onError={() => {
        if (src === custom) setFailed(custom);
      }}
    />
  );
}
