"use client";

import { useCallback, useEffect, useMemo, useRef, useState } from "react";
import { ImageIcon } from "lucide-react";
import { buildEmailSrcdoc, hasRemoteImages } from "@/lib/admin/email-frame";

/**
 * Rendu d'un e-mail HTML. Iframe `sandbox` SANS `allow-scripts` : aucun code de
 * l'e-mail ne s'exécute. `allow-same-origin` sert seulement à mesurer la hauteur ;
 * sans scripts dans le cadre, il n'ouvre aucun accès.
 */
export default function EmailFrame({ html, title }: { html: string; title: string }) {
  const [showImages, setShowImages] = useState(false);
  const [height, setHeight] = useState(200);
  const ref = useRef<HTMLIFrameElement>(null);
  const observer = useRef<ResizeObserver | null>(null);
  const srcDoc = useMemo(() => buildEmailSrcdoc(html, { allowRemoteImages: showImages }), [html, showImages]);
  const remote = useMemo(() => hasRemoteImages(html), [html]);

  const measure = useCallback(() => {
    const doc = ref.current?.contentDocument;
    if (doc?.documentElement) setHeight(Math.min(Math.max(doc.documentElement.scrollHeight, 60), 6000));
  }, []);

  const onLoad = useCallback(() => {
    measure();
    observer.current?.disconnect();
    const body = ref.current?.contentDocument?.body;
    if (body && typeof ResizeObserver !== "undefined") {
      observer.current = new ResizeObserver(measure);
      observer.current.observe(body);
    }
  }, [measure]);

  useEffect(() => () => observer.current?.disconnect(), []);

  return (
    <div className="overflow-hidden rounded-lg ring-1 ring-slate-200">
      {!showImages && remote && (
        <div className="flex flex-wrap items-center justify-between gap-2 border-b border-slate-200 bg-slate-50 px-3 py-2 text-xs text-slate-600">
          <span className="inline-flex items-center gap-1.5"><ImageIcon className="h-3.5 w-3.5" aria-hidden />Images distantes masquées (confidentialité).</span>
          <button type="button" className="font-semibold text-amber-800 underline" onClick={() => setShowImages(true)}>Afficher les images</button>
        </div>
      )}
      <iframe
        ref={ref}
        title={title}
        srcDoc={srcDoc}
        onLoad={onLoad}
        sandbox="allow-same-origin allow-popups allow-popups-to-escape-sandbox"
        referrerPolicy="no-referrer"
        className="block w-full border-0 bg-white"
        style={{ height }}
      />
    </div>
  );
}
