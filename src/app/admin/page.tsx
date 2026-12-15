"use client";

import React, { useCallback, useEffect, useState } from "react";
import Link from "next/link";
import {
  onAuthStateChanged,
  signInWithEmailAndPassword,
  signOut,
  type User,
} from "firebase/auth";
import {
  ArrowLeft,
  CheckCircle2,
  Edit3,
  ImagePlus,
  KeyRound,
  Loader2,
  LogOut,
  Plus,
  RefreshCw,
  Trash2,
} from "lucide-react";
import { getFirebaseAuth } from "@/lib/firebase";
import {
  CATEGORIES,
  INITIAL_PRODUCTS,
  type Product,
  type ProductCategory,
} from "@/lib/catalog";
import {
  compressImageToBase64,
  getBase64ByteLength,
} from "@/lib/image-utils";
import {
  clearStoredGitHubToken,
  fetchCatalogFromGitHub,
  getStoredGitHubToken,
  saveCatalogToGitHub,
  setStoredGitHubToken,
  slugifyFilename,
  uploadImageToGitHub,
} from "@/lib/github-catalog";

export default function AdminPage() {
  const [user, setUser] = useState<User | null>(null);
  const [authLoading, setAuthLoading] = useState(true);

  // Login form state
  const [email, setEmail] = useState("");
  const [password, setPassword] = useState("");
  const [authError, setAuthError] = useState<string | null>(null);
  const [signingIn, setSigningIn] = useState(false);

  // GitHub PAT state
  const [githubToken, setGithubToken] = useState("");
  const [tokenInput, setTokenInput] = useState("");
  const [showTokenPrompt, setShowTokenPrompt] = useState(false);

  // Products state
  const [products, setProducts] = useState<Product[]>(INITIAL_PRODUCTS);
  const [catalogSha, setCatalogSha] = useState<string>("");
  const [loadingProducts, setLoadingProducts] = useState(false);
  const [feedback, setFeedback] = useState<string | null>(null);
  const [errorMsg, setErrorMsg] = useState<string | null>(null);

  // Product form state
  const [editingId, setEditingId] = useState<string | null>(null);
  const [nome, setNome] = useState("");
  const [categoria, setCategoria] =
    useState<ProductCategory>("Bebé & Infantil");
  const [preco, setPreco] = useState("");
  const [descricao, setDescricao] = useState("");
  const [disponivel, setDisponivel] = useState(true);
  const [urlImagem, setUrlImagem] = useState("");
  const [pendingBase64Image, setPendingBase64Image] = useState<string | null>(
    null
  );
  const [imageSizeKb, setImageSizeKb] = useState<number | null>(null);
  const [compressing, setCompressing] = useState(false);
  const [saving, setSaving] = useState(false);

  const syncFromGitHub = useCallback(
    async (token?: string, showNotice = false) => {
      setLoadingProducts(true);
      setErrorMsg(null);
      if (showNotice) setFeedback(null);
      try {
        const { products: remoteProducts, sha } = await fetchCatalogFromGitHub(
          token || undefined
        );
        setProducts(remoteProducts);
        setCatalogSha(sha);
        if (showNotice) {
          setFeedback("Catálogo sincronizado com o GitHub (branch main).");
        }
      } catch (err) {
        if (showNotice) {
          setErrorMsg(
            err instanceof Error
              ? err.message
              : "Erro ao sincronizar catálogo com o GitHub."
          );
        } else {
          console.warn("A usar catálogo local:", err);
          setProducts(INITIAL_PRODUCTS);
        }
      } finally {
        setLoadingProducts(false);
      }
    },
    []
  );

  useEffect(() => {
    const auth = getFirebaseAuth();
    if (!auth) {
      queueMicrotask(() => setAuthLoading(false));
      return;
    }
    const unsubscribe = onAuthStateChanged(auth, (currentUser) => {
      setUser(currentUser);
      setAuthLoading(false);
      const storedToken = getStoredGitHubToken();
      setGithubToken(storedToken);
      if (currentUser) {
        fetchCatalogFromGitHub(storedToken || undefined)
          .then(({ products: remoteProducts, sha }) => {
            setProducts(remoteProducts);
            setCatalogSha(sha);
          })
          .catch((err) => {
            console.warn("A usar catálogo local:", err);
            setProducts(INITIAL_PRODUCTS);
          });
      }
    });
    return () => unsubscribe();
  }, []);

  const handleLogin = async (e: React.FormEvent) => {
    e.preventDefault();
    setAuthError(null);
    const auth = getFirebaseAuth();
    if (!auth) {
      setAuthError("Firebase Authentication não está configurado.");
      return;
    }
    setSigningIn(true);
    try {
      await signInWithEmailAndPassword(auth, email.trim(), password);
    } catch {
      setAuthError(
        "Email ou palavra-passe inválidos. Verifique as suas credenciais."
      );
    } finally {
      setSigningIn(false);
    }
  };

  const handleLogout = async () => {
    const auth = getFirebaseAuth();
    if (auth) {
      await signOut(auth);
    }
  };

  const handleSaveToken = (e: React.FormEvent) => {
    e.preventDefault();
    const trimmed = tokenInput.trim();
    if (!trimmed) return;
    setStoredGitHubToken(trimmed);
    setGithubToken(trimmed);
    setTokenInput("");
    setShowTokenPrompt(false);
    setFeedback("Token do GitHub guardado no navegador.");
    syncFromGitHub(trimmed);
  };

  const handleClearToken = () => {
    clearStoredGitHubToken();
    setGithubToken("");
    setTokenInput("");
    setFeedback("Token do GitHub removido deste navegador.");
  };

  const ensureGitHubToken = (): string | null => {
    const current = githubToken || getStoredGitHubToken();
    if (!current) {
      setShowTokenPrompt(true);
      setErrorMsg(
        "Introduza o seu GitHub Personal Access Token (com permissão Contents: Read and write no repositório belart-site) para guardar alterações."
      );
      window.scrollTo({ top: 0, behavior: "smooth" });
      return null;
    }
    return current;
  };

  const handleImageSelect = async (e: React.ChangeEvent<HTMLInputElement>) => {
    const file = e.target.files?.[0];
    if (!file) return;

    setCompressing(true);
    setErrorMsg(null);
    try {
      const base64 = await compressImageToBase64(file);
      const bytes = getBase64ByteLength(base64);
      setPendingBase64Image(base64);
      setUrlImagem(base64);
      setImageSizeKb(Math.round(bytes / 1024));
    } catch (err) {
      setErrorMsg(
        err instanceof Error ? err.message : "Erro ao processar a fotografia."
      );
    } finally {
      setCompressing(false);
    }
  };

  const resetForm = () => {
    setEditingId(null);
    setNome("");
    setCategoria("Bebé & Infantil");
    setPreco("");
    setDescricao("");
    setDisponivel(true);
    setUrlImagem("");
    setPendingBase64Image(null);
    setImageSizeKb(null);
  };

  const handleSaveProduct = async (e: React.FormEvent) => {
    e.preventDefault();
    setFeedback(null);
    setErrorMsg(null);

    const token = ensureGitHubToken();
    if (!token) return;

    if (!nome.trim() || (!urlImagem && !pendingBase64Image)) {
      setErrorMsg(
        "Por favor preencha o nome da peça e selecione uma fotografia."
      );
      return;
    }

    setSaving(true);
    try {
      // 1. Always fetch latest catalog.json from GitHub first
      const { products: latestProducts } = await fetchCatalogFromGitHub(token);

      // 2. Upload new photo if selected
      let finalImageUrl = urlImagem;
      if (pendingBase64Image) {
        const filename = slugifyFilename(nome.trim());
        finalImageUrl = await uploadImageToGitHub(
          token,
          filename,
          pendingBase64Image
        );
      }

      let updatedList: Product[];
      let commitMessage: string;

      if (editingId) {
        updatedList = latestProducts.map((item) =>
          item.id === editingId
            ? {
                ...item,
                nome: nome.trim(),
                categoria,
                preco: preco.trim() || "Sob consulta",
                descricao: descricao.trim(),
                disponivel,
                url_imagem: finalImageUrl,
              }
            : item
        );
        commitMessage = `Atualizar peça: ${nome.trim()}`;
      } else {
        const newProduct: Product = {
          id: `peca-${Date.now()}`,
          nome: nome.trim(),
          categoria,
          preco: preco.trim() || "Sob consulta",
          descricao: descricao.trim(),
          disponivel,
          url_imagem: finalImageUrl,
          criado_em: new Date().toISOString(),
        };
        updatedList = [newProduct, ...latestProducts];
        commitMessage = `Adicionar peça: ${nome.trim()}`;
      }

      const newSha = await saveCatalogToGitHub(
        token,
        updatedList,
        commitMessage
      );
      setProducts(updatedList);
      setCatalogSha(newSha);
      resetForm();
      setFeedback(
        `${
          editingId ? "Peça atualizada" : "Nova peça adicionada"
        } e enviada para o GitHub! O site atualiza em ~1 minuto após o deploy da Cloudflare.`
      );
      window.scrollTo({ top: 0, behavior: "smooth" });
    } catch (err) {
      setErrorMsg(
        err instanceof Error
          ? err.message
          : "Erro ao guardar alterações no GitHub."
      );
      window.scrollTo({ top: 0, behavior: "smooth" });
    } finally {
      setSaving(false);
    }
  };

  const handleEdit = (product: Product) => {
    setEditingId(product.id);
    setNome(product.nome);
    setCategoria(product.categoria);
    setPreco(product.preco);
    setDescricao(product.descricao);
    setDisponivel(product.disponivel);
    setUrlImagem(product.url_imagem);
    setPendingBase64Image(null);
    setImageSizeKb(null);
    window.scrollTo({ top: 0, behavior: "smooth" });
  };

  const handleToggleDisponivel = async (product: Product) => {
    setFeedback(null);
    setErrorMsg(null);
    const token = ensureGitHubToken();
    if (!token) return;

    setSaving(true);
    try {
      const { products: latestProducts } = await fetchCatalogFromGitHub(
        token
      );
      const updatedList = latestProducts.map((p) =>
        p.id === product.id ? { ...p, disponivel: !p.disponivel } : p
      );
      const newSha = await saveCatalogToGitHub(
        token,
        updatedList,
        `Alterar disponibilidade: ${product.nome}`
      );
      setProducts(updatedList);
      setCatalogSha(newSha);
      setFeedback(
        `Disponibilidade de "${product.nome}" atualizada no GitHub. O site atualiza em ~1 minuto após o deploy da Cloudflare.`
      );
      window.scrollTo({ top: 0, behavior: "smooth" });
    } catch (err) {
      setErrorMsg(
        err instanceof Error ? err.message : "Erro ao alterar disponibilidade."
      );
      window.scrollTo({ top: 0, behavior: "smooth" });
    } finally {
      setSaving(false);
    }
  };

  const handleDelete = async (product: Product) => {
    if (
      !window.confirm(`Tem a certeza que pretende apagar "${product.nome}"?`)
    ) {
      return;
    }
    setFeedback(null);
    setErrorMsg(null);
    const token = ensureGitHubToken();
    if (!token) return;

    setSaving(true);
    try {
      const { products: latestProducts } = await fetchCatalogFromGitHub(
        token
      );
      const updatedList = latestProducts.filter((p) => p.id !== product.id);
      const newSha = await saveCatalogToGitHub(
        token,
        updatedList,
        `Remover peça: ${product.nome}`
      );
      setProducts(updatedList);
      setCatalogSha(newSha);
      if (editingId === product.id) resetForm();
      setFeedback(
        `"${product.nome}" removida do catálogo no GitHub. O site atualiza em ~1 minuto após o deploy da Cloudflare.`
      );
      window.scrollTo({ top: 0, behavior: "smooth" });
    } catch (err) {
      setErrorMsg(
        err instanceof Error ? err.message : "Erro ao apagar produto."
      );
      window.scrollTo({ top: 0, behavior: "smooth" });
    } finally {
      setSaving(false);
    }
  };

  if (authLoading) {
    return (
      <div className="flex min-h-screen items-center justify-center bg-[#FAF6F2] text-[#2C2420]">
        <Loader2 className="h-6 w-6 animate-spin text-[#C87D6B]" />
      </div>
    );
  }

  if (!user) {
    return (
      <div className="flex min-h-screen flex-col items-center justify-center bg-[#FAF6F2] px-6 py-12 text-[#2C2420]">
        <div className="w-full max-w-md rounded-[2rem] border border-[#E3DDD3] bg-white/80 p-8 shadow-sm">
          <div className="text-center">
            <img
              src="/logo.jpg"
              alt="Logotipo Bel'Art"
              className="mx-auto mb-3 h-16 w-16 rounded-full border border-[#E3DDD3] object-cover shadow-sm"
            />
            <span className="text-[10px] font-medium uppercase tracking-[0.3em] text-[#9B533C]">
              Área Reservada
            </span>
            <h1 className="font-display mt-2 text-3xl text-[#2C2420]">
              Bel&apos;Art Admin
            </h1>
            <p className="mt-2 text-sm text-[#756C64]">
              Inicie sessão para gerir as peças do catálogo.
            </p>
          </div>

          <form onSubmit={handleLogin} className="mt-7 space-y-4">
            <div>
              <label
                htmlFor="admin-email"
                className="block text-xs font-medium uppercase tracking-[0.18em] text-[#2C2420]"
              >
                Email
              </label>
              <input
                id="admin-email"
                type="email"
                required
                value={email}
                onChange={(e) => setEmail(e.target.value)}
                placeholder="anabela@exemplo.pt"
                className="mt-1.5 w-full rounded-xl border border-[#E3DDD3] bg-[#FAF6F2] px-4 py-2.5 text-sm text-[#2C2420] focus:border-[#C87D6B] focus:outline-none"
              />
            </div>

            <div>
              <label
                htmlFor="admin-password"
                className="block text-xs font-medium uppercase tracking-[0.18em] text-[#2C2420]"
              >
                Palavra-passe
              </label>
              <input
                id="admin-password"
                type="password"
                required
                value={password}
                onChange={(e) => setPassword(e.target.value)}
                placeholder="••••••••"
                className="mt-1.5 w-full rounded-xl border border-[#E3DDD3] bg-[#FAF6F2] px-4 py-2.5 text-sm text-[#2C2420] focus:border-[#C87D6B] focus:outline-none"
              />
            </div>

            {authError && (
              <p className="rounded-xl bg-[#F2DFDB] px-3.5 py-2.5 text-xs text-[#7D4235]">
                {authError}
              </p>
            )}

            <button
              type="submit"
              disabled={signingIn}
              className="flex w-full items-center justify-center gap-2 rounded-full bg-[#C87D6B] px-5 py-3 text-sm font-medium text-white transition-colors hover:bg-[#B26756] disabled:opacity-60"
            >
              {signingIn && <Loader2 className="h-4 w-4 animate-spin" />}
              <span>Entrar no Atelier</span>
            </button>
          </form>

          <div className="mt-6 text-center">
            <Link
              href="/"
              className="inline-flex items-center gap-1.5 text-xs text-[#756C64] hover:text-[#2C2420]"
            >
              <ArrowLeft className="h-3.5 w-3.5" />
              <span>Voltar à loja</span>
            </Link>
          </div>
        </div>
      </div>
    );
  }

  return (
    <div className="min-h-screen bg-[#FAF6F2] text-[#2C2420]">
      <header className="border-b border-[#E3DDD3] bg-white/80 backdrop-blur-md">
        <div className="mx-auto flex max-w-6xl items-center justify-between px-6 py-4">
          <div className="flex items-center gap-3">
            <img
              src="/logo.jpg"
              alt="Logotipo Bel'Art"
              className="h-10 w-10 rounded-full border border-[#E3DDD3] object-cover"
            />
            <div>
              <span className="font-display text-xl text-[#2C2420]">
                Bel&apos;Art · Administração
              </span>
              <p className="text-xs text-[#756C64]">{user.email}</p>
            </div>
          </div>

          <div className="flex items-center gap-3">
            <Link
              href="/"
              className="inline-flex items-center gap-1.5 rounded-full border border-[#E3DDD3] px-4 py-2 text-xs font-medium text-[#2C2420] hover:bg-[#F2DFDB]/60"
            >
              <ArrowLeft className="h-3.5 w-3.5" />
              <span>Ver Loja</span>
            </Link>
            <button
              type="button"
              onClick={handleLogout}
              className="inline-flex items-center gap-1.5 rounded-full bg-[#2C2420] px-4 py-2 text-xs font-medium text-[#FAF6F2] hover:bg-[#2C2420]/90"
            >
              <LogOut className="h-3.5 w-3.5" />
              <span>Sair</span>
            </button>
          </div>
        </div>
      </header>

      <main className="mx-auto max-w-6xl px-6 py-10">
        {/* GitHub Token Status Bar */}
        <div className="mb-6 rounded-2xl border border-[#E3DDD3] bg-white/80 p-4">
          <div className="flex flex-wrap items-center justify-between gap-3">
            <div className="flex items-center gap-2.5 text-sm">
              <KeyRound className="h-4 w-4 text-[#9B533C]" />
              <span>
                Publicação direta via GitHub (<code>Granadovskin9/belart-site</code>):{" "}
                <strong
                  className={
                    githubToken ? "text-[#2F5233]" : "text-[#9B533C]"
                  }
                >
                  {githubToken ? "Token configurado" : "Token não configurado"}
                </strong>
              </span>
            </div>

            <div className="flex flex-wrap items-center gap-2">
              <button
                type="button"
                onClick={() => syncFromGitHub(githubToken, true)}
                disabled={loadingProducts}
                className="inline-flex items-center gap-1.5 rounded-full border border-[#E3DDD3] px-3.5 py-1.5 text-xs font-medium text-[#2C2420] hover:bg-[#FAF6F2]"
              >
                <RefreshCw
                  className={`h-3.5 w-3.5 ${
                    loadingProducts ? "animate-spin" : ""
                  }`}
                />
                <span>Sincronizar</span>
              </button>
              <button
                type="button"
                onClick={() => setShowTokenPrompt((prev) => !prev)}
                className="rounded-full border border-[#E3DDD3] px-3.5 py-1.5 text-xs font-medium text-[#2C2420] hover:bg-[#F2DFDB]/50"
              >
                {githubToken ? "Alterar Token" : "Configurar Token"}
              </button>
              {githubToken && (
                <button
                  type="button"
                  onClick={handleClearToken}
                  className="rounded-full border border-red-200 px-3.5 py-1.5 text-xs font-medium text-red-700 hover:bg-red-50"
                >
                  Limpar Token
                </button>
              )}
            </div>
          </div>

          {showTokenPrompt && (
            <form
              onSubmit={handleSaveToken}
              className="mt-4 flex flex-col gap-3 border-t border-[#E3DDD3] pt-4 sm:flex-row sm:items-center"
            >
              <input
                type="password"
                value={tokenInput}
                onChange={(e) => setTokenInput(e.target.value)}
                placeholder="github_pat_... (permissão Contents: Read and write em belart-site)"
                className="flex-1 rounded-xl border border-[#E3DDD3] bg-[#FAF6F2] px-3.5 py-2 text-sm focus:border-[#C87D6B] focus:outline-none"
              />
              <button
                type="submit"
                className="rounded-full bg-[#C87D6B] px-5 py-2 text-xs font-medium text-white hover:bg-[#B26756]"
              >
                Guardar no Navegador
              </button>
            </form>
          )}
        </div>

        {feedback && (
          <div className="mb-6 flex items-center gap-2 rounded-2xl border border-[#C87D6B]/40 bg-[#F2DFDB] px-4 py-3 text-sm text-[#2C2420]">
            <CheckCircle2 className="h-4 w-4 shrink-0 text-[#9B533C]" />
            <span>{feedback}</span>
          </div>
        )}

        {errorMsg && (
          <div className="mb-6 rounded-2xl border border-red-300 bg-red-50 px-4 py-3 text-sm text-red-800">
            {errorMsg}
          </div>
        )}

        <div className="grid grid-cols-1 gap-10 lg:grid-cols-12">
          {/* Form Column */}
          <section className="lg:col-span-5">
            <div className="rounded-[2rem] border border-[#E3DDD3] bg-white/80 p-6 shadow-sm">
              <h2 className="font-display text-2xl text-[#2C2420]">
                {editingId ? "Editar Peça" : "Adicionar Nova Peça"}
              </h2>
              <p className="mt-1 text-xs text-[#756C64]">
                As fotografias são otimizadas no browser (máx. 800px) e enviadas
                para <code>public/uploads/</code> no GitHub.
              </p>

              <form onSubmit={handleSaveProduct} className="mt-6 space-y-4">
                <div>
                  <label className="block text-xs font-medium uppercase tracking-[0.16em] text-[#2C2420]">
                    Fotografia da Peça
                  </label>
                  <label className="mt-2 flex cursor-pointer flex-col items-center justify-center rounded-2xl border-2 border-dashed border-[#E3DDD3] bg-[#FAF6F2] p-4 text-center transition-colors hover:border-[#C87D6B]">
                    {compressing ? (
                      <div className="flex items-center gap-2 py-6 text-xs text-[#756C64]">
                        <Loader2 className="h-4 w-4 animate-spin" />
                        <span>A comprimir fotografia...</span>
                      </div>
                    ) : urlImagem ? (
                      <div className="w-full">
                        <img
                          src={urlImagem}
                          alt="Pré-visualização"
                          className="mx-auto max-h-56 rounded-xl object-cover"
                        />
                        <p className="mt-2 text-[11px] text-[#756C64]">
                          Toque para substituir fotografia
                          {imageSizeKb !== null && ` (${imageSizeKb} KB)`}
                        </p>
                      </div>
                    ) : (
                      <div className="py-6">
                        <ImagePlus className="mx-auto h-7 w-7 text-[#C87D6B]" />
                        <span className="mt-2 block text-xs font-medium text-[#2C2420]">
                          Selecionar fotografia
                        </span>
                        <span className="mt-0.5 block text-[11px] text-[#756C64]">
                          JPG, PNG ou WebP
                        </span>
                      </div>
                    )}
                    <input
                      type="file"
                      accept="image/*"
                      onChange={handleImageSelect}
                      className="hidden"
                    />
                  </label>
                </div>

                <div>
                  <label
                    htmlFor="prod-nome"
                    className="block text-xs font-medium uppercase tracking-[0.16em] text-[#2C2420]"
                  >
                    Nome da Peça
                  </label>
                  <input
                    id="prod-nome"
                    type="text"
                    required
                    value={nome}
                    onChange={(e) => setNome(e.target.value)}
                    placeholder="Ex: Babete com Folhos Floral"
                    className="mt-1.5 w-full rounded-xl border border-[#E3DDD3] bg-[#FAF6F2] px-3.5 py-2.5 text-sm focus:border-[#C87D6B] focus:outline-none"
                  />
                </div>

                <div className="grid grid-cols-1 gap-4 sm:grid-cols-2">
                  <div>
                    <label
                      htmlFor="prod-categoria"
                      className="block text-xs font-medium uppercase tracking-[0.16em] text-[#2C2420]"
                    >
                      Categoria
                    </label>
                    <select
                      id="prod-categoria"
                      value={categoria}
                      onChange={(e) =>
                        setCategoria(e.target.value as ProductCategory)
                      }
                      className="mt-1.5 w-full rounded-xl border border-[#E3DDD3] bg-[#FAF6F2] px-3 py-2.5 text-sm focus:border-[#C87D6B] focus:outline-none"
                    >
                      {CATEGORIES.map((cat) => (
                        <option key={cat.key} value={cat.key}>
                          {cat.key}
                        </option>
                      ))}
                    </select>
                  </div>

                  <div>
                    <label
                      htmlFor="prod-preco"
                      className="block text-xs font-medium uppercase tracking-[0.16em] text-[#2C2420]"
                    >
                      Preço
                    </label>
                    <input
                      id="prod-preco"
                      type="text"
                      value={preco}
                      onChange={(e) => setPreco(e.target.value)}
                      placeholder="Ex: 15€ ou Sob consulta"
                      className="mt-1.5 w-full rounded-xl border border-[#E3DDD3] bg-[#FAF6F2] px-3.5 py-2.5 text-sm focus:border-[#C87D6B] focus:outline-none"
                    />
                  </div>
                </div>

                <div>
                  <label
                    htmlFor="prod-descricao"
                    className="block text-xs font-medium uppercase tracking-[0.16em] text-[#2C2420]"
                  >
                    Descrição
                  </label>
                  <textarea
                    id="prod-descricao"
                    rows={3}
                    value={descricao}
                    onChange={(e) => setDescricao(e.target.value)}
                    placeholder="Tecidos, medidas e detalhes da peça..."
                    className="mt-1.5 w-full rounded-xl border border-[#E3DDD3] bg-[#FAF6F2] px-3.5 py-2.5 text-sm focus:border-[#C87D6B] focus:outline-none"
                  />
                </div>

                <label className="flex cursor-pointer items-center gap-3 rounded-xl border border-[#E3DDD3] bg-[#FAF6F2] px-3.5 py-2.5">
                  <input
                    type="checkbox"
                    checked={disponivel}
                    onChange={(e) => setDisponivel(e.target.checked)}
                    className="h-4 w-4 accent-[#C87D6B]"
                  />
                  <span className="text-sm text-[#2C2420]">
                    Peça disponível para entrega imediata (desmarcar para
                    &ldquo;Por Encomenda&rdquo;)
                  </span>
                </label>

                <div className="flex flex-wrap gap-3 pt-2">
                  <button
                    type="submit"
                    disabled={saving || compressing}
                    className="inline-flex flex-1 items-center justify-center gap-2 rounded-full bg-[#C87D6B] px-5 py-2.5 text-sm font-medium text-white transition-colors hover:bg-[#B26756] disabled:opacity-60"
                  >
                    {saving ? (
                      <Loader2 className="h-4 w-4 animate-spin" />
                    ) : (
                      <Plus className="h-4 w-4" />
                    )}
                    <span>
                      {editingId ? "Guardar Alterações" : "Publicar Peça"}
                    </span>
                  </button>

                  {editingId && (
                    <button
                      type="button"
                      onClick={resetForm}
                      className="rounded-full border border-[#E3DDD3] px-5 py-2.5 text-sm text-[#756C64] hover:text-[#2C2420]"
                    >
                      Cancelar
                    </button>
                  )}
                </div>
              </form>
            </div>
          </section>

          {/* Product List Column */}
          <section className="lg:col-span-7">
            <div className="flex flex-wrap items-center justify-between gap-4">
              <div>
                <h2 className="font-display text-2xl text-[#2C2420]">
                  Peças no Catálogo ({products.length})
                </h2>
                <p className="text-xs text-[#756C64]">
                  {catalogSha
                    ? "Sincronizado com o GitHub (src/data/catalog.json)."
                    : "A mostrar o catálogo atual do projeto."}
                </p>
              </div>
            </div>

            {loadingProducts ? (
              <div className="mt-10 flex items-center justify-center py-12">
                <Loader2 className="h-6 w-6 animate-spin text-[#C87D6B]" />
              </div>
            ) : products.length === 0 ? (
              <div className="mt-6 rounded-[2rem] border border-dashed border-[#E3DDD3] bg-white/50 p-10 text-center">
                <p className="text-sm text-[#756C64]">
                  Ainda não existem peças no catálogo. Adicione a primeira peça
                  no formulário ao lado.
                </p>
              </div>
            ) : (
              <div className="mt-6 space-y-4">
                {products.map((product) => (
                  <div
                    key={product.id}
                    className="flex flex-col gap-4 rounded-2xl border border-[#E3DDD3] bg-white/80 p-4 sm:flex-row sm:items-center"
                  >
                    <img
                      src={product.url_imagem}
                      alt={product.nome}
                      className="h-24 w-24 shrink-0 rounded-xl border border-[#E3DDD3] object-cover"
                    />

                    <div className="min-w-0 flex-1">
                      <div className="flex flex-wrap items-center gap-2">
                        <span className="text-[10px] font-medium uppercase tracking-[0.2em] text-[#9B533C]">
                          {product.categoria}
                        </span>
                        <span className="text-xs font-semibold text-[#2C2420]">
                          · {product.preco}
                        </span>
                      </div>

                      <h3 className="font-display mt-1 truncate text-lg text-[#2C2420]">
                        {product.nome}
                      </h3>

                      <p className="mt-0.5 line-clamp-2 text-xs text-[#756C64]">
                        {product.descricao}
                      </p>

                      <div className="mt-3 flex flex-wrap items-center gap-2">
                        <button
                          type="button"
                          disabled={saving}
                          onClick={() => handleToggleDisponivel(product)}
                          className={`rounded-full px-3 py-1 text-[11px] font-medium transition-colors ${
                            product.disponivel
                              ? "bg-[#E4EDE4] text-[#2F5233] hover:bg-[#d3e2d3]"
                              : "bg-[#F2DFDB] text-[#7D4235] hover:bg-[#ead0ca]"
                          }`}
                        >
                          {product.disponivel ? "Disponível" : "Por Encomenda"}
                        </button>

                        <button
                          type="button"
                          onClick={() => handleEdit(product)}
                          className="inline-flex items-center gap-1 rounded-full border border-[#E3DDD3] px-3 py-1 text-[11px] font-medium text-[#2C2420] hover:bg-[#FAF6F2]"
                        >
                          <Edit3 className="h-3 w-3" />
                          <span>Editar</span>
                        </button>

                        <button
                          type="button"
                          disabled={saving}
                          onClick={() => handleDelete(product)}
                          className="inline-flex items-center gap-1 rounded-full border border-red-200 px-3 py-1 text-[11px] font-medium text-red-700 hover:bg-red-50"
                        >
                          <Trash2 className="h-3 w-3" />
                          <span>Apagar</span>
                        </button>
                      </div>
                    </div>
                  </div>
                ))}
              </div>
            )}
          </section>
        </div>
      </main>
    </div>
  );
}
