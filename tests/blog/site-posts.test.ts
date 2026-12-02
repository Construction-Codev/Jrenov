import { describe, expect, it } from "vitest";
import { contentBlocks, frenchDate, publishProblems, readTime, slugify, toPublicPost, type SitePost } from "@/lib/site-posts-model";
import { frenchDateToIso } from "@/lib/content";
import { sniffImage } from "@/lib/site-posts";

const post: SitePost = {
  id: "p1", slug: "toiture-meyzieu", title: "Réfection d'une toiture à Meyzieu", excerpt: "Tuiles neuves et zinguerie.", content: "Intro du chantier.\n\n### Le constat\n- Tuiles cassées\n- Gouttière percée",
  city: "Meyzieu", author: "", coverMediaId: "m1", gallery: ["m2", "absent"], status: "published", publishedOn: "2026-12-02", seoTitle: "", seoDescription: "",
  createdAt: "2026-12-01T10:00:00Z", updatedAt: "2026-12-02T10:00:00Z",
};

describe("articles écrits dans l'espace admin", () => {
  it("produit des adresses propres", () => {
    expect(slugify("Réfection d'une toiture à Meyzieu !")).toBe("refection-d-une-toiture-a-meyzieu");
    expect(slugify("Cœur de Lyon")).toBe("coeur-de-lyon");
  });

  it("garde le format des articles existants (date française lisible par le sitemap)", () => {
    expect(frenchDate("2026-12-02")).toBe("2 Décembre 2026");
    expect(frenchDateToIso(frenchDate("2026-02-05"))).toBe("2026-02-05");
    expect(contentBlocks("a\r\n\r\n  b  \n\u0007c")).toEqual(["a", "b", "c"]);
    expect(readTime("mot ".repeat(650))).toBe("3 min");
  });

  it("bloque la publication incomplète ou une adresse déjà prise", () => {
    expect(publishProblems(post, new Set())).toEqual([]);
    expect(publishProblems({ ...post, title: "", excerpt: "", content: "court" }, new Set())).toHaveLength(3);
    expect(publishProblems(post, new Set(["toiture-meyzieu"]))[0]).toMatch(/déjà prise/);
    expect(publishProblems({ ...post, slug: "Mauvaise Adresse" }, new Set())[0]).toMatch(/invalide/);
  });

  it("prépare l'article public avec ses photos, sans photo manquante", () => {
    const media = new Map([
      ["m1", { id: "m1", path: "a.jpg", url: "https://x/a.jpg", filename: "a.jpg", alt: "", mimeType: "image/jpeg", sizeBytes: 1, createdAt: "" }],
      ["m2", { id: "m2", path: "b.jpg", url: "https://x/b.jpg", filename: "b.jpg", alt: "Gouttière", mimeType: "image/jpeg", sizeBytes: 1, createdAt: "" }],
    ]);
    const pub = toPublicPost(post, media);
    expect(pub.cover).toEqual({ url: "https://x/a.jpg", alt: post.title });
    expect(pub.photos).toEqual([{ url: "https://x/b.jpg", alt: "Gouttière" }]);
    expect(pub.author).toBe("Jason Robba");
    expect(pub.date).toBe("2 Décembre 2026");
    expect(pub.content).toEqual(["Intro du chantier.", "### Le constat", "- Tuiles cassées", "- Gouttière percée"]);
  });

  it("reconnaît les images par leur contenu, pas par leur nom", () => {
    expect(sniffImage(new Uint8Array([0xff, 0xd8, 0xff, 0xe0]))).toBe("image/jpeg");
    expect(sniffImage(new Uint8Array([0x89, 0x50, 0x4e, 0x47, 0x0d]))).toBe("image/png");
    expect(sniffImage(new TextEncoder().encode("<svg onload=alert(1)>"))).toBeNull();
  });
});
