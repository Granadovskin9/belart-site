"use client";

import React, { useState, useEffect } from "react";
import { X, Check, MessageCircle } from "lucide-react";
import { InstagramIcon, FacebookIcon } from "@/components/SocialIcons";
import {
  getProductStatus,
  type Product,
  WHATSAPP_LOJA,
  INSTAGRAM_URL,
  MESSENGER_URL,
} from "@/lib/catalog";

interface OrderModalProps {
  product: Product | null;
  onClose: () => void;
}

export default function OrderModal({ product, onClose }: OrderModalProps) {
  const [selectedPhoto, setSelectedPhoto] = useState<string>("");
  const [customNote, setCustomNote] = useState<string>("");
  const [copiedNotice, setCopiedNotice] = useState<string | null>(null);

  useEffect(() => {
    if (product) {
      setSelectedPhoto(product.url_imagem);
      setCustomNote("");
      setCopiedNotice(null);
    }
  }, [product]);

  useEffect(() => {
    if (!product) return;
    const handleKeyDown = (e: KeyboardEvent) => {
      if (e.key === "Escape") onClose();
    };
    window.addEventListener("keydown", handleKeyDown);
    return () => window.removeEventListener("keydown", handleKeyDown);
  }, [product, onClose]);

  if (!product) return null;

  const photos =
    product.galeria && product.galeria.length > 0
      ? product.galeria
      : [product.url_imagem];

  const buildOrderMessage = () => {
    const base = `Olá! Gostaria de encomendar a peça: ${product.nome}`;
    const trimmed = customNote.trim();
    return trimmed ? `${base}\nPersonalização: ${trimmed}` : base;
  };

  const whatsappHref = `https://wa.me/${WHATSAPP_LOJA}?text=${encodeURIComponent(
    buildOrderMessage()
  )}`;

  const handleCopyAndOpen = async (url: string, channel: string) => {
    const message = buildOrderMessage();
    try {
      if (navigator.clipboard && navigator.clipboard.writeText) {
        await navigator.clipboard.writeText(message);
      } else {
        const textarea = document.createElement("textarea");
        textarea.value = message;
        textarea.style.position = "fixed";
        textarea.style.opacity = "0";
        document.body.appendChild(textarea);
        textarea.focus();
        textarea.select();
        document.execCommand("copy");
        document.body.removeChild(textarea);
      }
      setCopiedNotice(`Mensagem copiada! Basta colar no chat (${channel})`);
    } catch {
      setCopiedNotice(`A abrir ${channel}...`);
    }
    window.open(url, "_blank", "noopener,noreferrer");
  };

  return (
    <div
      className="fixed inset-0 z-50 flex items-center justify-center bg-[#2C2420]/60 p-4 backdrop-blur-sm"
      onClick={onClose}
      role="dialog"
      aria-modal="true"
      aria-labelledby="order-modal-title"
    >
      <div
        className="relative grid max-h-[92vh] w-full max-w-4xl grid-cols-1 overflow-y-auto rounded-[2rem] border border-[#E3DDD3] bg-[#FAF6F2] shadow-2xl md:grid-cols-2"
        onClick={(e) => e.stopPropagation()}
      >
        <button
          type="button"
          onClick={onClose}
          aria-label="Fechar janela"
          className="absolute right-4 top-4 z-10 flex h-9 w-9 items-center justify-center rounded-full border border-[#E3DDD3] bg-[#FAF6F2]/90 text-[#2C2420] transition-colors hover:bg-[#F2DFDB]"
        >
          <X className="h-4 w-4" />
        </button>

        {/* Left column: Photo & gallery */}
        <div className="flex flex-col justify-between bg-[#EFEAE1]/60 p-6 md:p-8">
          <div className="overflow-hidden rounded-2xl border border-[#E3DDD3] bg-[#EFEAE1]">
            <img
              src={selectedPhoto || product.url_imagem}
              alt={product.nome}
              className="aspect-[4/5] w-full object-cover"
            />
          </div>

          {photos.length > 1 && (
            <div className="mt-4 flex flex-wrap gap-2.5">
              {photos.map((photo, idx) => (
                <button
                  key={`${photo}-${idx}`}
                  type="button"
                  onClick={() => setSelectedPhoto(photo)}
                  className={`h-14 w-14 overflow-hidden rounded-xl border-2 transition-all ${
                    selectedPhoto === photo
                      ? "border-[#C87D6B] ring-2 ring-[#C87D6B]/30"
                      : "border-[#E3DDD3] opacity-75 hover:opacity-100"
                  }`}
                >
                  <img
                    src={photo}
                    alt={`${product.nome} miniatura ${idx + 1}`}
                    className="h-full w-full object-cover"
                  />
                </button>
              ))}
            </div>
          )}
        </div>

        {/* Right column: Details, customization input & 3 order channels */}
        <div className="flex flex-col justify-between p-6 md:p-8">
          <div>
            <div className="flex flex-wrap items-center gap-2 pr-8">
              <span className="text-[10px] font-medium uppercase tracking-[0.28em] text-[#9B533C]">
                {product.categoria}
              </span>
              {(() => {
                const status = getProductStatus(product);
                const badgeClass =
                  status === "Disponível"
                    ? "bg-[#E4EDE4] text-[#2F5233]"
                    : status === "Esgotado"
                    ? "bg-[#E5E0DA] text-[#5E544D]"
                    : "bg-[#F2DFDB] text-[#7D4235]";
                return (
                  <span
                    className={`rounded-full px-2.5 py-0.5 text-[11px] font-medium ${badgeClass}`}
                  >
                    {status}
                  </span>
                );
              })()}
            </div>

            <h3
              id="order-modal-title"
              className="font-display mt-2 text-2xl font-medium leading-tight text-[#2C2420] md:text-3xl"
            >
              {product.nome}
            </h3>

            <p className="mt-2 text-lg font-semibold text-[#9B533C]">
              {product.preco}
            </p>

            <p className="mt-3 text-sm leading-relaxed text-[#5E544D]">
              {product.descricao}
            </p>

            {product.detalhes && product.detalhes.length > 0 && (
              <ul className="mt-4 space-y-1.5 border-t border-[#E3DDD3] pt-4 text-xs text-[#5E544D]">
                {product.detalhes.map((item) => (
                  <li key={item} className="flex items-start gap-2">
                    <span className="mt-1.5 h-1.5 w-1.5 shrink-0 rounded-full bg-[#C87D6B]" />
                    <span>{item}</span>
                  </li>
                ))}
              </ul>
            )}

            <div className="mt-5 border-t border-[#E3DDD3] pt-4">
              <label
                htmlFor="custom-note"
                className="block text-xs font-medium uppercase tracking-[0.18em] text-[#2C2420]"
              >
                Personalização (opcional)
              </label>
              <textarea
                id="custom-note"
                rows={2}
                value={customNote}
                onChange={(e) => setCustomNote(e.target.value)}
                placeholder="Ex: nome a bordar, preferência de tecido ou cor..."
                className="mt-2 w-full rounded-xl border border-[#E3DDD3] bg-white/80 px-3.5 py-2.5 text-sm text-[#2C2420] placeholder:text-[#756C64]/70 focus:border-[#C87D6B] focus:outline-none focus:ring-2 focus:ring-[#C87D6B]/20"
              />
            </div>
          </div>

          <div className="mt-5 space-y-2.5">
            {copiedNotice && (
              <div
                role="status"
                className="flex items-center gap-2 rounded-xl border border-[#C87D6B]/40 bg-[#F2DFDB] px-3.5 py-2.5 text-xs font-medium text-[#2C2420]"
              >
                <Check className="h-4 w-4 shrink-0 text-[#9B533C]" />
                <span>{copiedNotice}</span>
              </div>
            )}

            <a
              href={whatsappHref}
              target="_blank"
              rel="noopener noreferrer"
              className="flex w-full items-center justify-center gap-2.5 rounded-full bg-[#22A855] px-5 py-3 text-sm font-medium text-white shadow-sm transition-all hover:bg-[#1C8F47]"
            >
              <MessageCircle className="h-4 w-4" />
              <span>Encomendar por WhatsApp</span>
            </a>

            <button
              type="button"
              onClick={() => handleCopyAndOpen(INSTAGRAM_URL, "Instagram")}
              className="flex w-full items-center justify-center gap-2.5 rounded-full bg-gradient-to-r from-[#D62976] via-[#C13584] to-[#833AB4] px-5 py-3 text-sm font-medium text-white shadow-sm transition-opacity hover:opacity-95"
            >
              <InstagramIcon className="h-4 w-4" />
              <span>Enviar Mensagem no Instagram</span>
            </button>

            <button
              type="button"
              onClick={() => handleCopyAndOpen(MESSENGER_URL, "Facebook")}
              className="flex w-full items-center justify-center gap-2.5 rounded-full bg-[#1877F2] px-5 py-3 text-sm font-medium text-white shadow-sm transition-colors hover:bg-[#1464CC]"
            >
              <FacebookIcon className="h-4 w-4" />
              <span>Enviar Mensagem no Facebook</span>
            </button>

            <p className="pt-1 text-center text-[10px] uppercase tracking-[0.22em] text-[#756C64]">
              Resposta direta pela Anabela Correia · Gouveia
            </p>
          </div>
        </div>
      </div>
    </div>
  );
}
