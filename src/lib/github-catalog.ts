import type { Product } from "@/lib/catalog";

const GITHUB_OWNER = "Granadovskin9";
const GITHUB_REPO = "belart-site";
const GITHUB_BRANCH = "main";
const CATALOG_PATH = "src/data/catalog.json";
const TOKEN_STORAGE_KEY = "belart_github_pat";

export function getStoredGitHubToken(): string {
  if (typeof window === "undefined") return "";
  return window.localStorage.getItem(TOKEN_STORAGE_KEY) || "";
}

export function setStoredGitHubToken(token: string): void {
  if (typeof window === "undefined") return;
  const trimmed = token.trim();
  if (trimmed) {
    window.localStorage.setItem(TOKEN_STORAGE_KEY, trimmed);
  } else {
    window.localStorage.removeItem(TOKEN_STORAGE_KEY);
  }
}

export function clearStoredGitHubToken(): void {
  if (typeof window === "undefined") return;
  window.localStorage.removeItem(TOKEN_STORAGE_KEY);
}

function utf8ToBase64(text: string): string {
  const bytes = new TextEncoder().encode(text);
  let binary = "";
  const chunkSize = 0x8000;
  for (let i = 0; i < bytes.length; i += chunkSize) {
    const chunk = bytes.subarray(i, i + chunkSize);
    binary += String.fromCharCode(...chunk);
  }
  return btoa(binary);
}

function base64ToUtf8(base64: string): string {
  const cleaned = base64.replace(/\s+/g, "");
  const binary = atob(cleaned);
  const bytes = new Uint8Array(binary.length);
  for (let i = 0; i < binary.length; i++) {
    bytes[i] = binary.charCodeAt(i);
  }
  return new TextDecoder().decode(bytes);
}

function buildHeaders(token?: string): HeadersInit {
  const headers: Record<string, string> = {
    Accept: "application/vnd.github+json",
    "Content-Type": "application/json",
  };
  if (token) {
    headers.Authorization = `Bearer ${token}`;
  }
  return headers;
}

export async function fetchCatalogFromGitHub(
  token?: string
): Promise<{ products: Product[]; sha: string }> {
  const url = `https://api.github.com/repos/${GITHUB_OWNER}/${GITHUB_REPO}/contents/${CATALOG_PATH}?ref=${GITHUB_BRANCH}&_t=${Date.now()}`;
  const res = await fetch(url, {
    headers: buildHeaders(token),
    cache: "no-store",
  });

  if (!res.ok) {
    const errBody = await res.json().catch(() => ({}));
    const detail = errBody.message ? `: ${errBody.message}` : "";
    throw new Error(
      `Erro ao ler catálogo no GitHub (HTTP ${res.status}${detail}).`
    );
  }

  const data = (await res.json()) as { content: string; sha: string };
  const decoded = base64ToUtf8(data.content);
  const products = JSON.parse(decoded) as Product[];
  return { products, sha: data.sha };
}

export function slugifyFilename(name: string): string {
  const normalized = name
    .normalize("NFD")
    .replace(/[\u0300-\u036f]/g, "")
    .toLowerCase()
    .replace(/[^a-z0-9]+/g, "-")
    .replace(/^-+|-+$/g, "")
    .slice(0, 40);
  return `${normalized || "peca"}-${Date.now()}.jpg`;
}

export async function uploadImageToGitHub(
  token: string,
  filename: string,
  base64DataUrl: string
): Promise<string> {
  const rawBase64 = base64DataUrl.includes(",")
    ? base64DataUrl.split(",")[1]
    : base64DataUrl;

  const filePath = `public/uploads/${filename}`;
  const url = `https://api.github.com/repos/${GITHUB_OWNER}/${GITHUB_REPO}/contents/${filePath}`;

  const res = await fetch(url, {
    method: "PUT",
    headers: buildHeaders(token),
    body: JSON.stringify({
      message: `Upload fotografia: ${filename}`,
      content: rawBase64,
      branch: GITHUB_BRANCH,
    }),
  });

  if (!res.ok) {
    const errBody = await res.json().catch(() => ({}));
    const detail = errBody.message ? `: ${errBody.message}` : "";
    throw new Error(
      `Erro ao enviar imagem para o GitHub (HTTP ${res.status}${detail}).`
    );
  }

  return `/uploads/${filename}`;
}

export async function saveCatalogToGitHub(
  token: string,
  products: Product[],
  commitMessage: string
): Promise<string> {
  const latest = await fetchCatalogFromGitHub(token);
  const sha = latest.sha;

  const jsonString = `${JSON.stringify(products, null, 2)}\n`;
  const url = `https://api.github.com/repos/${GITHUB_OWNER}/${GITHUB_REPO}/contents/${CATALOG_PATH}`;

  const res = await fetch(url, {
    method: "PUT",
    headers: buildHeaders(token),
    body: JSON.stringify({
      message: commitMessage,
      content: utf8ToBase64(jsonString),
      sha,
      branch: GITHUB_BRANCH,
    }),
  });

  if (!res.ok) {
    const errBody = await res.json().catch(() => ({}));
    const detail = errBody.message ? `: ${errBody.message}` : "";
    throw new Error(
      `Erro ao atualizar catalog.json no GitHub (HTTP ${res.status}${detail}).`
    );
  }

  const data = (await res.json()) as { content?: { sha?: string } };
  return data.content?.sha || "";
}
