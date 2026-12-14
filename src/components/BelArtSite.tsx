"use client";

import React, { useEffect, useState } from "react";
import {
  ArrowRight,
  Heart,
  Menu,
  MessageCircle,
  Scissors,
  Sparkles,
  X,
} from "lucide-react";
import { InstagramIcon, FacebookIcon } from "@/components/SocialIcons";
import { collection, onSnapshot } from "firebase/firestore";
import { getFirebaseDb } from "@/lib/firebase";
import {
  CATEGORIES,
  FACEBOOK_URL,
  INSTAGRAM_URL,
  INSTAGRAM_USER,
  SAMPLE_PRODUCTS,
  WHATSAPP_LOJA,
  getProductStatus,
  type Product,
  type ProductStatus,
} from "@/lib/catalog";
import OrderModal from "@/components/OrderModal";

const INSTAGRAM_GALLERY = [
  "/produtos/s3-r2c1.jpg",
  "/produtos/s3-r3c3.jpg",
  "/produtos/s2-r1c1.jpg",
  "/produtos/s1-r1c1.jpg",
];

export default function BelArtSite() {
  const [products, setProducts] = useState<Product[]>(SAMPLE_PRODUCTS);
  const [loadingProducts, setLoadingProducts] = useState<boolean>(true);
  const [selectedProduct, setSelectedProduct] = useState<Product | null>(null);
  const [mobileMenuOpen, setMobileMenuOpen] = useState<boolean>(false);

  useEffect(() => {
    const db = getFirebaseDb();
    if (!db) {
      setLoadingProducts(false);
      return;
    }

    const unsubscribe = onSnapshot(
      collection(db, "products"),
      (snap) => {
        if (!snap.empty) {
          const loaded: Product[] = snap.docs.map((docSnap) => {
            const data = docSnap.data();
            const disponivel = Boolean(data.disponivel ?? true);
            const estado = data.estado as ProductStatus | undefined;
            return {
              id: docSnap.id,
              nome: String(data.nome || "Peça Artesanal"),
              descricao: String(data.descricao || ""),
              preco: String(data.preco || "Sob consulta"),
              categoria: data.categoria || "Bebé & Infantil",
              url_imagem: String(data.url_imagem || "/produtos/s3-r3c3.jpg"),
              disponivel,
              estado,
              criado_em: data.criado_em || "",
            };
          });
          loaded.sort((a, b) =>
            String(b.criado_em).localeCompare(String(a.criado_em))
          );
          setProducts(loaded);
        } else {
          setProducts(SAMPLE_PRODUCTS);
        }
        setLoadingProducts(false);
      },
      (err) => {
        console.warn("A usar catálogo de exemplo:", err);
        setLoadingProducts(false);
      }
    );

    return () => unsubscribe();
  }, []);

  const whatsappDirectUrl = `https://wa.me/${WHATSAPP_LOJA}?text=${encodeURIComponent(
    "Olá Anabela! Gostaria de saber mais informações sobre as peças da Bel'Art."
  )}`;

  return (
    <div id="top" className="min-h-screen bg-[#FAF6F2] text-[#2C2420]">
      {/* Fixed Header */}
      <header className="fixed inset-x-0 top-0 z-40 border-b border-[#E3DDD3]/80 bg-[#FAF6F2]/90 backdrop-blur-md transition-colors duration-300">
        <div className="mx-auto flex max-w-6xl items-center justify-between px-6 py-4">
          <a href="#top" className="group flex items-center gap-3">
            <img
              src="/logo.jpg"
              alt="Bel'Art - Feito à mão com coração"
              className="h-11 w-11 rounded-full border border-[#E3DDD3] object-cover shadow-sm"
            />
            <div className="flex flex-col">
              <span className="font-display text-xl leading-none tracking-tight text-[#2C2420]">
                Bel&apos;Art
              </span>
              <span className="mt-1 text-[9px] uppercase tracking-[0.3em] text-[#756C64]">
                por Anabela Correia
              </span>
            </div>
          </a>

          <nav className="hidden items-center gap-8 md:flex">
            <a
              href="#catalogo"
              className="text-sm text-[#756C64] transition-colors hover:text-[#2C2420]"
            >
              Catálogo
            </a>
            <a
              href="#sobre"
              className="text-sm text-[#756C64] transition-colors hover:text-[#2C2420]"
            >
              Sobre
            </a>
            <a
              href="#instagram"
              className="text-sm text-[#756C64] transition-colors hover:text-[#2C2420]"
            >
              Instagram
            </a>
            <a
              href="#encomendas"
              className="text-sm text-[#756C64] transition-colors hover:text-[#2C2420]"
            >
              Encomendas
            </a>
          </nav>

          <div className="flex items-center gap-3">
            <a
              href="#encomendas"
              className="hidden h-8 items-center justify-center rounded-full bg-[#C87D6B] px-5 text-xs font-medium text-white shadow-sm transition-colors hover:bg-[#B26756] sm:inline-flex"
            >
              Encomendar
            </a>
            <button
              type="button"
              onClick={() => setMobileMenuOpen((prev) => !prev)}
              aria-label="Abrir menu"
              className="inline-flex h-9 w-9 items-center justify-center rounded-full border border-[#E3DDD3] text-[#2C2420] md:hidden"
            >
              {mobileMenuOpen ? (
                <X className="h-4 w-4" />
              ) : (
                <Menu className="h-4 w-4" />
              )}
            </button>
          </div>
        </div>

        {/* Mobile Nav */}
        {mobileMenuOpen && (
          <div className="border-t border-[#E3DDD3] bg-[#FAF6F2] px-6 py-4 md:hidden">
            <nav className="flex flex-col gap-3 text-sm">
              <a
                href="#catalogo"
                onClick={() => setMobileMenuOpen(false)}
                className="py-1 text-[#2C2420]"
              >
                Catálogo
              </a>
              <a
                href="#sobre"
                onClick={() => setMobileMenuOpen(false)}
                className="py-1 text-[#2C2420]"
              >
                Sobre
              </a>
              <a
                href="#instagram"
                onClick={() => setMobileMenuOpen(false)}
                className="py-1 text-[#2C2420]"
              >
                Instagram
              </a>
              <a
                href="#encomendas"
                onClick={() => setMobileMenuOpen(false)}
                className="py-1 text-[#2C2420]"
              >
                Encomendas
              </a>
            </nav>
          </div>
        )}
      </header>

      {/* Hero Section */}
      <section className="relative overflow-hidden pb-16 pt-28 md:pb-24 md:pt-36">
        <div className="pointer-events-none absolute -left-32 top-32 h-80 w-80 rounded-full bg-[#F2DFDB]/60 blur-3xl" />
        <div className="pointer-events-none absolute -right-20 bottom-0 h-72 w-72 rounded-full bg-[#EFEAE1]/80 blur-3xl" />

        <div className="relative mx-auto grid max-w-6xl grid-cols-1 items-center gap-12 px-6 md:grid-cols-12 md:gap-10">
          <div className="md:col-span-6">
            <div className="flex items-center gap-3">
              <span className="h-px w-10 bg-[#C87D6B]/60" />
              <span className="text-[10px] font-medium uppercase tracking-[0.34em] text-[#9B533C]">
                Costura artesanal · Gouveia
              </span>
            </div>

            <h1 className="font-display mt-5 text-4xl font-normal leading-[1.08] tracking-tight text-[#2C2420] sm:text-5xl lg:text-[3.5rem]">
              Feito à mão para os mais pequenos
            </h1>

            <p className="mt-6 max-w-xl text-base leading-relaxed text-[#5E544D] sm:text-lg">
              Babetes, kits de muda, mochilas e sacos únicos, cosidos um a um
              por Anabela Correia. Tecidos macios, estampados cheios de
              histórias e o cuidado de quem faz cada peça por encomenda.
            </p>

            <div className="mt-8 flex flex-wrap items-center gap-4">
              <a
                href="#catalogo"
                className="inline-flex items-center gap-2 rounded-full bg-[#C87D6B] px-6 py-3 text-sm font-medium text-white shadow-sm transition-colors hover:bg-[#B26756]"
              >
                <span>Ver o catálogo</span>
                <ArrowRight className="h-4 w-4" />
              </a>

              <a
                href={whatsappDirectUrl}
                target="_blank"
                rel="noopener noreferrer"
                className="inline-flex items-center gap-2 rounded-full border border-[#E3DDD3] bg-[#FAF6F2] px-6 py-3 text-sm font-medium text-[#2C2420] transition-colors hover:bg-[#F2DFDB]/60"
              >
                <MessageCircle className="h-4 w-4 text-[#9B533C]" />
                <span>Encomendar por mensagem</span>
              </a>
            </div>

            <p className="mt-8 text-[10px] uppercase tracking-[0.26em] text-[#756C64]">
              Peças únicas · Por encomenda · @{INSTAGRAM_USER}
            </p>
          </div>

          {/* Hero Collage */}
          <div className="relative md:col-span-6">
            <div className="relative mx-auto max-w-md">
              <div className="overflow-hidden rounded-b-[2rem] rounded-t-[999px] border border-[#E3DDD3] bg-[#EFEAE1] shadow-[0_30px_60px_-40px_rgba(44,36,32,0.5)]">
                <img
                  src="/produtos/s3-r3c3.jpg"
                  alt="Conjunto artesanal Bel'Art com babete e saco de pano"
                  className="aspect-[4/5] w-full object-cover"
                />
              </div>

              <div className="absolute -bottom-6 -left-6 h-28 w-28 overflow-hidden rounded-2xl border-4 border-[#FAF6F2] bg-[#EFEAE1] shadow-lg sm:h-32 sm:w-32">
                <img
                  src="/produtos/s3-r2c1.jpg"
                  alt="Mochila infantil ilustrada Bel'Art"
                  className="h-full w-full object-cover"
                />
              </div>

              <div className="absolute right-2 top-8 rounded-full border border-[#E3DDD3] bg-[#FAF6F2]/90 px-4 py-2 text-[10px] font-medium uppercase tracking-[0.2em] text-[#2C2420] shadow-sm backdrop-blur">
                Cosido à mão
              </div>
            </div>
          </div>
        </div>
      </section>

      {/* Value Pillars Strip */}
      <section className="border-y border-[#E3DDD3]/80 bg-[#EFEAE1]/40 py-14">
        <div className="mx-auto grid max-w-6xl grid-cols-1 gap-8 px-6 md:grid-cols-3">
          <div className="flex items-start gap-4">
            <div className="flex h-10 w-10 shrink-0 items-center justify-center rounded-full border border-[#E3DDD3] bg-[#FAF6F2] text-[#C87D6B]">
              <Scissors className="h-4 w-4" />
            </div>
            <div>
              <h2 className="font-display text-lg font-medium text-[#2C2420]">
                Cosido à mão
              </h2>
              <p className="mt-1 text-sm leading-relaxed text-[#756C64]">
                Cada peça passa pelas mãos da Anabela, do corte ao último ponto.
              </p>
            </div>
          </div>

          <div className="flex items-start gap-4">
            <div className="flex h-10 w-10 shrink-0 items-center justify-center rounded-full border border-[#E3DDD3] bg-[#FAF6F2] text-[#C87D6B]">
              <Heart className="h-4 w-4" />
            </div>
            <div>
              <h2 className="font-display text-lg font-medium text-[#2C2420]">
                Por encomenda
              </h2>
              <p className="mt-1 text-sm leading-relaxed text-[#756C64]">
                Escolhe-se o tecido e o estampado, e a peça é feita à medida do
                pedido.
              </p>
            </div>
          </div>

          <div className="flex items-start gap-4">
            <div className="flex h-10 w-10 shrink-0 items-center justify-center rounded-full border border-[#E3DDD3] bg-[#FAF6F2] text-[#C87D6B]">
              <Sparkles className="h-4 w-4" />
            </div>
            <div>
              <h2 className="font-display text-lg font-medium text-[#2C2420]">
                Peças únicas
              </h2>
              <p className="mt-1 text-sm leading-relaxed text-[#756C64]">
                Sem produção em série: cada combinação de tecidos é montada uma
                a uma.
              </p>
            </div>
          </div>
        </div>
      </section>

      {/* Sobre Section */}
      <section id="sobre" className="py-20 md:py-28">
        <div className="mx-auto grid max-w-6xl grid-cols-1 items-center gap-14 px-6 md:grid-cols-12">
          <div className="relative md:col-span-5">
            <div className="overflow-hidden rounded-[2rem] border border-[#E3DDD3] bg-[#EFEAE1]">
              <img
                src="/produtos/s1-r1c1.jpg"
                alt="Saco de cordão artesanal Bel'Art"
                className="aspect-[4/5] w-full object-cover"
              />
            </div>
            <div className="absolute -bottom-6 -right-4 h-32 w-32 rotate-2 overflow-hidden rounded-2xl border-4 border-[#FAF6F2] bg-[#EFEAE1] shadow-lg sm:h-36 sm:w-36">
              <img
                src="/produtos/s2-r1c1.jpg"
                alt="Peça sazonal artesanal Bel'Art"
                className="h-full w-full object-cover"
              />
            </div>
          </div>

          <div className="md:col-span-7 md:pl-6">
            <div className="flex items-center gap-3">
              <span className="h-px w-10 bg-[#C87D6B]/60" />
              <span className="text-[10px] font-medium uppercase tracking-[0.34em] text-[#9B533C]">
                Quem faz
              </span>
            </div>

            <h2 className="font-display mt-4 text-3xl font-normal tracking-tight text-[#2C2420] sm:text-4xl">
              A Bel&apos;Art, nas mãos da Anabela
            </h2>

            <div className="mt-6 space-y-4 text-base leading-relaxed text-[#5E544D]">
              <p>
                A Bel&apos;Art é o atelier de costura da Anabela Correia, em
                Gouveia. É ela que escolhe os tecidos, corta os moldes e cose cada
                peça, uma de cada vez.
              </p>
              <p>
                O resultado são babetes, kits de muda, mochilas e sacos com
                estampados ternurentos — peças pensadas para os primeiros dias
                de vida e para acompanhar as crianças enquanto crescem.
              </p>
              <p>
                Como tudo é feito por encomenda, há sempre espaço para combinar
                tecidos, escolher outro estampado ou pedir uma peça diferente.
              </p>
            </div>

            <a
              href={INSTAGRAM_URL}
              target="_blank"
              rel="noopener noreferrer"
              className="mt-7 inline-flex items-center gap-2 text-sm font-medium text-[#9B533C] transition-colors hover:text-[#2C2420]"
            >
              <InstagramIcon className="h-4 w-4" />
              <span>Ver mais no Instagram</span>
            </a>
          </div>
        </div>
      </section>

      {/* Catálogo Section */}
      <section id="catalogo" className="border-t border-[#E3DDD3]/70 py-20 md:py-28">
        <div className="mx-auto max-w-6xl px-6">
          <div className="max-w-2xl">
            <div className="flex items-center gap-3">
              <span className="h-px w-10 bg-[#C87D6B]/60" />
              <span className="text-[10px] font-medium uppercase tracking-[0.34em] text-[#9B533C]">
                Catálogo
              </span>
            </div>
            <h2 className="font-display mt-4 text-3xl font-normal tracking-tight text-[#2C2420] sm:text-4xl">
              Quatro coleções, todas cosidas à mão
            </h2>
            <p className="mt-3 text-base text-[#5E544D]">
              Toque em cada peça para ver os detalhes, personalizar e encomendar
              diretamente por mensagem.
            </p>
          </div>

          {loadingProducts && (
            <p className="mt-6 text-xs uppercase tracking-[0.22em] text-[#756C64]">
              A atualizar catálogo...
            </p>
          )}

          <div className="mt-14 space-y-20">
            {CATEGORIES.map((category) => {
              const items = products.filter(
                (p) => p.categoria === category.key
              );
              if (items.length === 0) return null;

              return (
                <div key={category.key} id={category.anchor}>
                  <div className="mb-8 border-b border-[#E3DDD3] pb-5">
                    <div className="flex items-baseline gap-3">
                      <span className="font-mono text-xs text-[#9B533C]">
                        {category.number}
                      </span>
                      <h3 className="font-display text-2xl font-normal text-[#2C2420] sm:text-3xl">
                        {category.title}
                      </h3>
                    </div>
                    <p className="mt-1.5 pl-7 text-sm text-[#756C64]">
                      {category.subtitle}
                    </p>
                  </div>

                  <div className="grid grid-cols-1 gap-8 sm:grid-cols-2 lg:grid-cols-3">
                    {items.map((product) => (
                      <article
                        key={product.id}
                        className="group flex flex-col justify-between rounded-2xl border border-[#E3DDD3]/80 bg-white/60 p-4 transition-shadow hover:shadow-md"
                      >
                        <div>
                          <button
                            type="button"
                            onClick={() => setSelectedProduct(product)}
                            className="relative block w-full overflow-hidden rounded-xl border border-[#E3DDD3]/60 bg-[#EFEAE1] text-left"
                          >
                            <img
                              src={product.url_imagem}
                              alt={product.nome}
                              className="aspect-[4/5] w-full object-cover transition-transform duration-700 ease-out group-hover:scale-[1.04]"
                            />
                            {(() => {
                              const status = getProductStatus(product);
                              const badgeClass =
                                status === "Disponível"
                                  ? "bg-[#FAF6F2]/90 text-[#2F5233]"
                                  : status === "Esgotado"
                                  ? "bg-[#E5E0DA]/95 text-[#5E544D]"
                                  : "bg-[#F2DFDB]/95 text-[#7D4235]";
                              return (
                                <span
                                  className={`absolute left-3 top-3 rounded-full px-3 py-1 text-[11px] font-medium shadow-sm backdrop-blur-sm ${badgeClass}`}
                                >
                                  {status}
                                </span>
                              );
                            })()}
                          </button>

                          <div className="mt-4 flex items-start justify-between gap-3">
                            <h4 className="font-display text-lg font-medium leading-snug text-[#2C2420]">
                              {product.nome}
                            </h4>
                            <span className="shrink-0 rounded-full bg-[#F2DFDB]/70 px-2.5 py-0.5 text-xs font-semibold text-[#9B533C]">
                              {product.preco}
                            </span>
                          </div>

                          <p className="mt-2 line-clamp-3 text-sm leading-relaxed text-[#5E544D]">
                            {product.descricao}
                          </p>
                        </div>

                        <div className="mt-5 pt-2">
                          <button
                            type="button"
                            onClick={() => setSelectedProduct(product)}
                            className="inline-flex w-full items-center justify-center gap-2 rounded-full bg-[#C87D6B] px-5 py-2.5 text-sm font-medium text-white transition-colors hover:bg-[#B26756]"
                          >
                            <span>Encomendar Peça</span>
                            <ArrowRight className="h-4 w-4" />
                          </button>
                        </div>
                      </article>
                    ))}
                  </div>
                </div>
              );
            })}
          </div>
        </div>
      </section>

      {/* Instagram Section */}
      <section
        id="instagram"
        className="border-t border-[#E3DDD3]/70 bg-[#EFEAE1]/40 py-20"
      >
        <div className="mx-auto max-w-6xl px-6">
          <div className="flex flex-col justify-between gap-6 sm:flex-row sm:items-end">
            <div>
              <div className="flex items-center gap-3">
                <span className="h-px w-10 bg-[#C87D6B]/60" />
                <span className="text-[10px] font-medium uppercase tracking-[0.34em] text-[#9B533C]">
                  Instagram
                </span>
              </div>
              <h2 className="font-display mt-4 text-3xl font-normal tracking-tight text-[#2C2420]">
                Acompanhe-nos no Instagram
              </h2>
              <p className="mt-2 text-sm text-[#5E544D]">
                Novidades, peças acabadas de sair da máquina e encomendas em
                curso em @{INSTAGRAM_USER}.
              </p>
            </div>

            <a
              href={INSTAGRAM_URL}
              target="_blank"
              rel="noopener noreferrer"
              className="inline-flex items-center gap-2 self-start rounded-full border border-[#E3DDD3] bg-[#FAF6F2] px-5 py-2.5 text-sm font-medium text-[#2C2420] transition-colors hover:bg-[#F2DFDB]/60 sm:self-auto"
            >
              <InstagramIcon className="h-4 w-4 text-[#9B533C]" />
              <span>Seguir</span>
            </a>
          </div>

          <div className="mt-10 grid grid-cols-2 gap-4 md:grid-cols-4 md:gap-6">
            {INSTAGRAM_GALLERY.map((src, index) => (
              <a
                key={src}
                href={INSTAGRAM_URL}
                target="_blank"
                rel="noopener noreferrer"
                className="group overflow-hidden rounded-2xl border border-[#E3DDD3] bg-[#FAF6F2]"
              >
                <img
                  src={src}
                  alt={`Bel'Art Instagram ${index + 1}`}
                  className="aspect-square w-full object-cover transition-transform duration-700 ease-out group-hover:scale-[1.05]"
                />
              </a>
            ))}
          </div>
        </div>
      </section>

      {/* Encomendas / Contactos Section */}
      <section id="encomendas" className="py-20 md:py-24">
        <div className="mx-auto max-w-6xl px-6">
          <div className="grid grid-cols-1 gap-12 rounded-[2rem] bg-[#2C2420] px-6 py-14 text-[#FAF6F2] md:grid-cols-12 md:px-14 md:py-20">
            <div className="md:col-span-6">
              <span className="text-[10px] font-medium uppercase tracking-[0.34em] text-[#F2DFDB]">
                Encomendas &amp; Contactos
              </span>
              <h2 className="font-display mt-4 text-3xl font-normal tracking-tight text-[#FAF6F2] sm:text-4xl">
                Como encomendar
              </h2>
              <p className="mt-4 max-w-md text-sm leading-relaxed text-[#FAF6F2]/80 sm:text-base">
                Todas as encomendas são combinadas diretamente por mensagem com a
                Anabela. Falamos de tecidos, personalizações, prazos e entrega,
                sem pressas.
              </p>

              <div className="mt-8 flex flex-wrap gap-3">
                <a
                  href={whatsappDirectUrl}
                  target="_blank"
                  rel="noopener noreferrer"
                  className="inline-flex items-center gap-2 rounded-full bg-[#22A855] px-5 py-2.5 text-sm font-medium text-white transition-colors hover:bg-[#1C8F47]"
                >
                  <MessageCircle className="h-4 w-4" />
                  <span>WhatsApp</span>
                </a>

                <a
                  href={INSTAGRAM_URL}
                  target="_blank"
                  rel="noopener noreferrer"
                  className="inline-flex items-center gap-2 rounded-full bg-gradient-to-r from-[#D62976] via-[#C13584] to-[#833AB4] px-5 py-2.5 text-sm font-medium text-white transition-opacity hover:opacity-95"
                >
                  <InstagramIcon className="h-4 w-4" />
                  <span>Instagram</span>
                </a>

                <a
                  href={FACEBOOK_URL}
                  target="_blank"
                  rel="noopener noreferrer"
                  className="inline-flex items-center gap-2 rounded-full bg-[#1877F2] px-5 py-2.5 text-sm font-medium text-white transition-colors hover:bg-[#1464CC]"
                >
                  <FacebookIcon className="h-4 w-4" />
                  <span>Facebook</span>
                </a>
              </div>
            </div>

            <div className="md:col-span-6 md:border-l md:border-[#FAF6F2]/15 md:pl-12">
              <ol className="space-y-6">
                <li className="flex items-start gap-4">
                  <span className="font-mono text-xs text-[#C87D6B]">01</span>
                  <p className="text-sm leading-relaxed text-[#FAF6F2]/90 sm:text-base">
                    Escolha as peças de que gosta no catálogo e indique
                    eventuais personalizações.
                  </p>
                </li>
                <li className="flex items-start gap-4">
                  <span className="font-mono text-xs text-[#C87D6B]">02</span>
                  <p className="text-sm leading-relaxed text-[#FAF6F2]/90 sm:text-base">
                    Envie-nos mensagem por WhatsApp, Instagram ou Facebook com o
                    que escolheu.
                  </p>
                </li>
                <li className="flex items-start gap-4">
                  <span className="font-mono text-xs text-[#C87D6B]">03</span>
                  <p className="text-sm leading-relaxed text-[#FAF6F2]/90 sm:text-base">
                    Combinamos tecido, prazo e entrega a partir do nosso atelier
                    em Gouveia.
                  </p>
                </li>
              </ol>
            </div>
          </div>
        </div>
      </section>

      {/* Footer */}
      <footer className="border-t border-[#E3DDD3] bg-[#FAF6F2] py-14">
        <div className="mx-auto max-w-6xl px-6">
          <div className="grid grid-cols-1 gap-10 md:grid-cols-12">
            <div className="md:col-span-5">
              <div className="flex items-center gap-3.5">
                <img
                  src="/logo.jpg"
                  alt="Bel'Art - Feito à mão com coração"
                  className="h-14 w-14 rounded-full border border-[#E3DDD3] object-cover shadow-sm"
                />
                <div>
                  <div className="font-display text-xl text-[#2C2420]">
                    Bel&apos;Art
                  </div>
                  <div className="mt-0.5 text-[9px] uppercase tracking-[0.3em] text-[#756C64]">
                    por Anabela Correia · Gouveia
                  </div>
                </div>
              </div>
              <p className="mt-4 max-w-sm text-sm leading-relaxed text-[#5E544D]">
                Costura artesanal de peças para bebés, crianças e para o dia a
                dia. Feitas uma a uma, por encomenda.
              </p>
            </div>

            <div className="md:col-span-3">
              <h3 className="text-[10px] font-medium uppercase tracking-[0.28em] text-[#756C64]">
                Navegar
              </h3>
              <ul className="mt-4 space-y-2.5 text-sm text-[#2C2420]">
                <li>
                  <a href="#catalogo" className="hover:text-[#9B533C]">
                    Catálogo
                  </a>
                </li>
                <li>
                  <a href="#sobre" className="hover:text-[#9B533C]">
                    Sobre
                  </a>
                </li>
                <li>
                  <a href="#instagram" className="hover:text-[#9B533C]">
                    Instagram
                  </a>
                </li>
                <li>
                  <a href="#encomendas" className="hover:text-[#9B533C]">
                    Encomendas
                  </a>
                </li>
              </ul>
            </div>

            <div className="md:col-span-4">
              <h3 className="text-[10px] font-medium uppercase tracking-[0.28em] text-[#756C64]">
                Contacto Direto
              </h3>
              <ul className="mt-4 space-y-3 text-sm text-[#2C2420]">
                <li>
                  <a
                    href={whatsappDirectUrl}
                    target="_blank"
                    rel="noopener noreferrer"
                    className="inline-flex items-center gap-2 hover:text-[#22A855]"
                  >
                    <MessageCircle className="h-4 w-4 text-[#22A855]" />
                    <span>WhatsApp (+351 966 847 715)</span>
                  </a>
                </li>
                <li>
                  <a
                    href={INSTAGRAM_URL}
                    target="_blank"
                    rel="noopener noreferrer"
                    className="inline-flex items-center gap-2 hover:text-[#C13584]"
                  >
                    <InstagramIcon className="h-4 w-4 text-[#C13584]" />
                    <span>@{INSTAGRAM_USER}</span>
                  </a>
                </li>
                <li>
                  <a
                    href={FACEBOOK_URL}
                    target="_blank"
                    rel="noopener noreferrer"
                    className="inline-flex items-center gap-2 hover:text-[#1877F2]"
                  >
                    <FacebookIcon className="h-4 w-4 text-[#1877F2]" />
                    <span>Facebook Anabela Correia</span>
                  </a>
                </li>
              </ul>
            </div>
          </div>

          <div className="mt-12 flex flex-col items-start justify-between gap-3 border-t border-[#E3DDD3] pt-6 text-xs text-[#756C64] sm:flex-row sm:items-center">
            <span>© 2026 Bel&apos;Art · Anabela Correia</span>
            <span>Feito à mão em Gouveia, Portugal</span>
          </div>
        </div>
      </footer>

      <OrderModal
        product={selectedProduct}
        onClose={() => setSelectedProduct(null)}
      />
    </div>
  );
}
