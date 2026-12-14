"use client";

import React, { useCallback, useEffect, useRef, useState } from "react";
import Link from "next/link";
import {
  onAuthStateChanged,
  signInWithEmailAndPassword,
  signOut,
  type User,
} from "firebase/auth";
import {
  addDoc,
  collection,
  deleteDoc,
  doc,
  onSnapshot,
  updateDoc,
} from "firebase/firestore";
import { getDownloadURL, ref, uploadBytes } from "firebase/storage";
import {
  ArrowLeft,
  CheckCircle2,
  Edit3,
  ImagePlus,
  Loader2,
  LogOut,
  Plus,
  Sparkles,
  Trash2,
} from "lucide-react";
import {
  getFirebaseAuth,
  getFirebaseDb,
  getFirebaseStorage,
} from "@/lib/firebase";
import {
  CATEGORIES,
  SAMPLE_PRODUCTS,
  getProductStatus,
  type Product,
  type ProductCategory,
  type ProductStatus,
} from "@/lib/catalog";
import {
  compressImageToBase64,
  dataUrlToBlob,
  getBase64ByteLength,
} from "@/lib/image-utils";

const STATUS_OPTIONS: ProductStatus[] = [
  "Disponível",
  "Por encomenda",
  "Esgotado",
];

export default function AdminPage() {
  const [user, setUser] = useState<User | null>(null);
  const [authLoading, setAuthLoading] = useState(true);

  // Login form state
  const [email, setEmail] = useState("");
  const [password, setPassword] = useState("");
  const [authError, setAuthError] = useState<string | null>(null);
  const [signingIn, setSigningIn] = useState(false);

  // Products state
  const [products, setProducts] = useState<Product[]>([]);
  const [loadingProducts, setLoadingProducts] = useState(false);
  const [feedback, setFeedback] = useState<string | null>(null);
  const [errorMsg, setErrorMsg] = useState<string | null>(null);
  const didAutoSeedRef = useRef(false);

  // Product form state
  const [editingId, setEditingId] = useState<string | null>(null);
  const [nome, setNome] = useState("");
  const [categoria, setCategoria] =
    useState<ProductCategory>("Bebé & Infantil");
  const [preco, setPreco] = useState("");
  const [descricao, setDescricao] = useState("");
  const [estado, setEstado] = useState<ProductStatus>("Disponível");
  const [urlImagem, setUrlImagem] = useState("");
  const [imageInfo, setImageInfo] = useState<string | null>(null);
  const [uploadingImage, setUploadingImage] = useState(false);
  const [saving, setSaving] = useState(false);

  useEffect(() => {
    const auth = getFirebaseAuth();
    if (!auth) {
      setAuthLoading(false);
      return;
    }
    const unsubscribe = onAuthStateChanged(auth, (currentUser) => {
      setUser(currentUser);
      setAuthLoading(false);
    });
    return () => unsubscribe();
  }, []);

  const seedSamplesToFirestore = useCallback(async (isAuto = false) => {
    const db = getFirebaseDb();
    if (!db) return;
    setSaving(true);
    setErrorMsg(null);
    try {
      for (const item of SAMPLE_PRODUCTS) {
        const itemStatus = getProductStatus(item);
        await addDoc(collection(db, "products"), {
          nome: item.nome,
          descricao: item.descricao,
          preco: item.preco,
          categoria: item.categoria,
          url_imagem: item.url_imagem,
          disponivel: itemStatus === "Disponível",
          estado: itemStatus,
          criado_em: item.criado_em || new Date().toISOString(),
        });
      }
      setFeedback(
        isAuto
          ? "Catálogo inicial importado automaticamente para o Firestore. Já pode editar ou apagar qualquer peça."
          : "Catálogo inicial importado para a base de dados."
      );
    } catch (err) {
      setErrorMsg(
        err instanceof Error ? err.message : "Erro ao importar catálogo inicial."
      );
    } finally {
      setSaving(false);
    }
  }, []);

  useEffect(() => {
    if (!user) return;
    const db = getFirebaseDb();
    if (!db) return;

    setLoadingProducts(true);
    setErrorMsg(null);

    const unsubscribe = onSnapshot(
      collection(db, "products"),
      (snap) => {
        if (snap.empty && !didAutoSeedRef.current) {
          didAutoSeedRef.current = true;
          seedSamplesToFirestore(true);
          return;
        }

        const items: Product[] = snap.docs.map((d) => {
          const data = d.data();
          const disponivel = Boolean(data.disponivel ?? true);
          const itemEstado = data.estado as ProductStatus | undefined;
          return {
            id: d.id,
            nome: String(data.nome || ""),
            descricao: String(data.descricao || ""),
            preco: String(data.preco || "Sob consulta"),
            categoria: (data.categoria as ProductCategory) || "Bebé & Infantil",
            url_imagem: String(data.url_imagem || ""),
            disponivel,
            estado: itemEstado,
            criado_em: data.criado_em || "",
          };
        });
        items.sort((a, b) =>
          String(b.criado_em).localeCompare(String(a.criado_em))
        );
        setProducts(items);
        setLoadingProducts(false);
      },
      (err) => {
        setErrorMsg(`Erro ao carregar produtos: ${err.message}`);
        setLoadingProducts(false);
      }
    );

    return () => unsubscribe();
  }, [user, seedSamplesToFirestore]);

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

  const handleImageSelect = async (e: React.ChangeEvent<HTMLInputElement>) => {
    const file = e.target.files?.[0];
    if (!file) return;

    setUploadingImage(true);
    setErrorMsg(null);
    try {
      const base64 = await compressImageToBase64(file);
      const kb = Math.round(getBase64ByteLength(base64) / 1024);
      const storage = getFirebaseStorage();

      if (storage) {
        try {
          const blob = dataUrlToBlob(base64);
          const safeName = file.name.replace(/[^a-zA-Z0-9._-]/g, "_");
          const storageRef = ref(storage, `products/${Date.now()}-${safeName}`);
          await uploadBytes(storageRef, blob, { contentType: "image/jpeg" });
          const downloadUrl = await getDownloadURL(storageRef);
          setUrlImagem(downloadUrl);
          setImageInfo(`Firebase Storage (${kb} KB)`);
          return;
        } catch {
          // Fallback to Base64 in Firestore if Storage is unavailable/unconfigured
        }
      }

      setUrlImagem(base64);
      setImageInfo(`Otimizada no browser (${kb} KB)`);
    } catch (err) {
      setErrorMsg(
        err instanceof Error ? err.message : "Erro ao processar a fotografia."
      );
    } finally {
      setUploadingImage(false);
    }
  };

  const resetForm = () => {
    setEditingId(null);
    setNome("");
    setCategoria("Bebé & Infantil");
    setPreco("");
    setDescricao("");
    setEstado("Disponível");
    setUrlImagem("");
    setImageInfo(null);
  };

  const handleSaveProduct = async (e: React.FormEvent) => {
    e.preventDefault();
    setFeedback(null);
    setErrorMsg(null);

    const db = getFirebaseDb();
    if (!db) {
      setErrorMsg("Firestore não está inicializado.");
      return;
    }

    if (!nome.trim() || !urlImagem) {
      setErrorMsg(
        "Por favor preencha o nome da peça e selecione uma fotografia."
      );
      return;
    }

    setSaving(true);
    try {
      const payload = {
        nome: nome.trim(),
        categoria,
        preco: preco.trim() || "Sob consulta",
        descricao: descricao.trim(),
        disponivel: estado === "Disponível",
        estado,
        url_imagem: urlImagem,
      };

      if (editingId) {
        await updateDoc(doc(db, "products", editingId), payload);
        setFeedback("Peça atualizada com sucesso.");
      } else {
        await addDoc(collection(db, "products"), {
          ...payload,
          criado_em: new Date().toISOString(),
        });
        setFeedback("Nova peça adicionada ao catálogo.");
      }
      resetForm();
    } catch (err) {
      setErrorMsg(
        err instanceof Error
          ? `Erro ao guardar peça: ${err.message}`
          : "Erro ao guardar no Firestore."
      );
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
    setEstado(getProductStatus(product));
    setUrlImagem(product.url_imagem);
    setImageInfo(
      product.url_imagem.startsWith("data:")
        ? `${Math.round(getBase64ByteLength(product.url_imagem) / 1024)} KB`
        : "Imagem atual"
    );
    window.scrollTo({ top: 0, behavior: "smooth" });
  };

  const handleChangeStatus = async (
    product: Product,
    newStatus: ProductStatus
  ) => {
    const db = getFirebaseDb();
    if (!db) return;
    setErrorMsg(null);
    try {
      await updateDoc(doc(db, "products", product.id), {
        estado: newStatus,
        disponivel: newStatus === "Disponível",
      });
    } catch (err) {
      setErrorMsg(
        err instanceof Error ? err.message : "Erro ao alterar estado."
      );
    }
  };

  const handleDelete = async (product: Product) => {
    if (
      !window.confirm(`Tem a certeza que pretende apagar "${product.nome}"?`)
    ) {
      return;
    }
    const db = getFirebaseDb();
    if (!db) return;
    try {
      await deleteDoc(doc(db, "products", product.id));
      setFeedback(`"${product.nome}" apagada.`);
      if (editingId === product.id) resetForm();
    } catch (err) {
      setErrorMsg(
        err instanceof Error ? err.message : "Erro ao apagar produto."
      );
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
              alt="Bel'Art - Feito à mão com coração"
              className="mx-auto mb-4 h-20 w-20 rounded-full border border-[#E3DDD3] object-cover shadow-sm"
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
          <div>
            <span className="font-display text-xl text-[#2C2420]">
              Bel&apos;Art · Administração
            </span>
            <p className="text-xs text-[#756C64]">{user.email}</p>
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
        {feedback && (
          <div className="mb-6 flex items-center gap-2 rounded-2xl border border-[#C87D6B]/40 bg-[#F2DFDB] px-4 py-3 text-sm text-[#2C2420]">
            <CheckCircle2 className="h-4 w-4 text-[#9B533C]" />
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
                As fotografias são otimizadas automaticamente e guardadas no
                Firebase.
              </p>

              <form onSubmit={handleSaveProduct} className="mt-6 space-y-4">
                <div>
                  <label className="block text-xs font-medium uppercase tracking-[0.16em] text-[#2C2420]">
                    Fotografia da Peça
                  </label>
                  <label className="mt-2 flex cursor-pointer flex-col items-center justify-center rounded-2xl border-2 border-dashed border-[#E3DDD3] bg-[#FAF6F2] p-4 text-center transition-colors hover:border-[#C87D6B]">
                    {uploadingImage ? (
                      <div className="flex items-center gap-2 py-6 text-xs text-[#756C64]">
                        <Loader2 className="h-4 w-4 animate-spin" />
                        <span>A preparar fotografia...</span>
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
                          {imageInfo && ` (${imageInfo})`}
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
                    htmlFor="prod-estado"
                    className="block text-xs font-medium uppercase tracking-[0.16em] text-[#2C2420]"
                  >
                    Disponibilidade
                  </label>
                  <select
                    id="prod-estado"
                    value={estado}
                    onChange={(e) =>
                      setEstado(e.target.value as ProductStatus)
                    }
                    className="mt-1.5 w-full rounded-xl border border-[#E3DDD3] bg-[#FAF6F2] px-3 py-2.5 text-sm focus:border-[#C87D6B] focus:outline-none"
                  >
                    {STATUS_OPTIONS.map((opt) => (
                      <option key={opt} value={opt}>
                        {opt}
                      </option>
                    ))}
                  </select>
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

                <div className="flex flex-wrap gap-3 pt-2">
                  <button
                    type="submit"
                    disabled={saving || uploadingImage}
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
                  Peças no Firestore ({products.length})
                </h2>
                <p className="text-xs text-[#756C64]">
                  Sincronização em tempo real com o catálogo público.
                </p>
              </div>

              {products.length === 0 && !loadingProducts && (
                <button
                  type="button"
                  onClick={() => seedSamplesToFirestore(false)}
                  disabled={saving}
                  className="inline-flex items-center gap-2 rounded-full border border-[#C87D6B] bg-[#F2DFDB]/60 px-4 py-2 text-xs font-medium text-[#2C2420] hover:bg-[#F2DFDB]"
                >
                  <Sparkles className="h-3.5 w-3.5 text-[#9B533C]" />
                  <span>Importar catálogo inicial para a base de dados</span>
                </button>
              )}
            </div>

            {loadingProducts ? (
              <div className="mt-10 flex items-center justify-center py-12">
                <Loader2 className="h-6 w-6 animate-spin text-[#C87D6B]" />
              </div>
            ) : products.length === 0 ? (
              <div className="mt-6 rounded-[2rem] border border-dashed border-[#E3DDD3] bg-white/50 p-10 text-center">
                <p className="text-sm text-[#756C64]">
                  Ainda não existem peças guardadas no Firestore. Adicione uma
                  peça ao lado ou importe o catálogo inicial.
                </p>
              </div>
            ) : (
              <div className="mt-6 space-y-4">
                {products.map((product) => {
                  const currentStatus = getProductStatus(product);
                  return (
                    <div
                      key={product.id}
                      className="flex flex-col gap-4 rounded-2xl border border-[#E3DDD3] bg-white/80 p-4 sm:flex-row sm:items-start"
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

                        {/* Alterar estado rápido */}
                        <div className="mt-3 flex flex-wrap items-center gap-1.5">
                          <span className="mr-1 text-[10px] font-medium uppercase tracking-[0.14em] text-[#756C64]">
                            Estado:
                          </span>
                          {STATUS_OPTIONS.map((opt) => {
                            const active = currentStatus === opt;
                            const activeClass =
                              opt === "Disponível"
                                ? "bg-[#E4EDE4] text-[#2F5233] border-[#2F5233]/30"
                                : opt === "Esgotado"
                                ? "bg-[#E5E0DA] text-[#2C2420] border-[#2C2420]/30"
                                : "bg-[#F2DFDB] text-[#7D4235] border-[#C87D6B]/40";
                            return (
                              <button
                                key={opt}
                                type="button"
                                onClick={() => handleChangeStatus(product, opt)}
                                className={`rounded-full border px-2.5 py-0.5 text-[11px] font-medium transition-colors ${
                                  active
                                    ? activeClass
                                    : "border-[#E3DDD3] bg-[#FAF6F2] text-[#756C64] hover:text-[#2C2420]"
                                }`}
                              >
                                {opt}
                              </button>
                            );
                          })}
                        </div>

                        {/* Editar / Apagar */}
                        <div className="mt-3 flex flex-wrap items-center gap-2">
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
                            onClick={() => handleDelete(product)}
                            className="inline-flex items-center gap-1 rounded-full border border-red-200 px-3 py-1 text-[11px] font-medium text-red-700 hover:bg-red-50"
                          >
                            <Trash2 className="h-3 w-3" />
                            <span>Apagar</span>
                          </button>
                        </div>
                      </div>
                    </div>
                  );
                })}
              </div>
            )}
          </section>
        </div>
      </main>
    </div>
  );
}
