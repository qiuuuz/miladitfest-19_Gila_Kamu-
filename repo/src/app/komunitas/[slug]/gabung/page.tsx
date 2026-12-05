"use client";

import { useEffect } from "react";
import { useParams, useRouter } from "next/navigation";

export default function LegacyJoinRedirectPage() {
  const params = useParams<{ slug: string }>();
  const router = useRouter();
  const slug = params?.slug || "";

  useEffect(() => {
    router.replace(slug ? `/komunitas/${slug}` : "/komunitas");
  }, [router, slug]);

  return <div className="min-h-screen pt-28 px-6" />;
}
