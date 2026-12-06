"use client";

import { useEffect } from "react";
import { captureAttribution } from "@/lib/attribution";

/** Relève l'origine de la visite au premier affichage (voir lib/attribution.ts). */
export default function AttributionCapture() {
  useEffect(() => captureAttribution(), []);
  return null;
}
