import catalogJson from "@/data/catalog.json";

export type ProductCategory =
  | "Bebé & Infantil"
  | "Malas & Mochilas"
  | "Acessórios & Necessaires"
  | "Coleções Sazonais";

export interface Product {
  id: string;
  nome: string;
  descricao: string;
  preco: string;
  categoria: ProductCategory;
  url_imagem: string;
  disponivel: boolean;
  criado_em: string | number;
  galeria?: string[];
  detalhes?: string[];
}

export interface CategoryMeta {
  key: ProductCategory;
  number: string;
  anchor: string;
  title: string;
  subtitle: string;
}

export const CATEGORIES: CategoryMeta[] = [
  {
    key: "Bebé & Infantil",
    number: "01",
    anchor: "bebe",
    title: "Universo Bebé & Infantil",
    subtitle: "Babetes, fraldas de pano e kits de muda para os primeiros meses.",
  },
  {
    key: "Malas & Mochilas",
    number: "02",
    anchor: "malas",
    title: "Malas, Mochilas & Bolsas",
    subtitle: "Mochilas, malas e bolsas para levar o dia às costas.",
  },
  {
    key: "Acessórios & Necessaires",
    number: "03",
    anchor: "acessorios",
    title: "Acessórios & Necessaires",
    subtitle: "Necessaires, estojos e sacos de cordão para tudo o que é pequeno.",
  },
  {
    key: "Coleções Sazonais",
    number: "04",
    anchor: "sazonais",
    title: "Coleções Sazonais & Natal",
    subtitle: "Peças de Natal para guardar de ano para ano.",
  },
];

export const WHATSAPP_LOJA =
  process.env.NEXT_PUBLIC_WHATSAPP_LOJA || "351966847715";
export const INSTAGRAM_USER =
  process.env.NEXT_PUBLIC_INSTAGRAM_USER || "_anabela.correia_";
export const FACEBOOK_USER =
  process.env.NEXT_PUBLIC_FACEBOOK_USER || "anabela.correia.9461";

export const INSTAGRAM_URL = `https://www.instagram.com/${INSTAGRAM_USER}/`;
export const FACEBOOK_URL = `https://www.facebook.com/${FACEBOOK_USER}`;
export const MESSENGER_URL = `https://m.me/${FACEBOOK_USER}`;

export const INITIAL_PRODUCTS: Product[] = catalogJson as Product[];
