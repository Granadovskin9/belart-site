export type ProductCategory =
  | "Bebé & Infantil"
  | "Malas & Mochilas"
  | "Acessórios & Necessaires"
  | "Coleções Sazonais";

export type ProductStatus = "Disponível" | "Por encomenda" | "Esgotado";

export interface Product {
  id: string;
  nome: string;
  descricao: string;
  preco: string;
  categoria: ProductCategory;
  url_imagem: string;
  disponivel: boolean;
  estado?: ProductStatus;
  criado_em: string | number;
  galeria?: string[];
  detalhes?: string[];
}

export function getProductStatus(product: Pick<Product, "estado" | "disponivel">): ProductStatus {
  if (
    product.estado === "Disponível" ||
    product.estado === "Por encomenda" ||
    product.estado === "Esgotado"
  ) {
    return product.estado;
  }
  return product.disponivel ? "Disponível" : "Por encomenda";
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

export const SAMPLE_PRODUCTS: Product[] = [
  {
    id: "sample-1",
    nome: "Conjunto Babete com Folhos e Fralda de Pano",
    descricao:
      "Um conjunto pensado para os dias de colo e de papas. O babete tem folhos à volta do rosto e um fecho suave; a fralda de pano acompanha-o no mesmo tecido, para limpar, cobrir ou guardar na mala. Os estampados alternam entre coelhinhos e ovelhinhas de óculos, em tons de rosa, azul e verde-menta.",
    preco: "18€",
    categoria: "Bebé & Infantil",
    url_imagem: "/produtos/s3-r3c3.jpg",
    disponivel: true,
    criado_em: "2026-01-01T10:00:00.000Z",
    galeria: [
      "/produtos/s3-r3c3.jpg",
      "/produtos/s1-r2c1.jpg",
      "/produtos/s1-r3c1.jpg",
      "/produtos/s1-r4c1.jpg",
    ],
    detalhes: [
      "Babete com folhos e fecho suave",
      "Fralda de pano no mesmo tecido",
      "Estampados de coelho e ovelha com óculos",
      "Tons rosa, azul e verde-menta",
      "Feito à mão, por encomenda",
    ],
  },
  {
    id: "sample-2",
    nome: "Kit Porta-Documentos e Bolsa de Muda",
    descricao:
      "Para levar o essencial do bebé sem perder o fio à meada: um porta-documentos para o boletim e os papéis, e uma bolsa de muda para a fralda e a toalhita. Os tecidos são claros, com girafas, balões e pequenos detalhes, e a mistura de padrões faz com que cada kit fique diferente do anterior.",
    preco: "24€",
    categoria: "Bebé & Infantil",
    url_imagem: "/produtos/s1-r3c3.jpg",
    disponivel: false,
    criado_em: "2026-01-02T10:00:00.000Z",
    galeria: [
      "/produtos/s1-r3c3.jpg",
      "/produtos/s3-r4c2.jpg",
      "/produtos/s2-r2c3.jpg",
    ],
    detalhes: [
      "Porta-documentos e bolsa de muda a condizer",
      "Estampados de girafas e balões",
      "Tons bege, cinza e rosa",
      "Feito à mão, por encomenda",
    ],
  },
  {
    id: "sample-3",
    nome: "Mochila Infantil Ilustrada",
    descricao:
      "Uma mochila pequena para as primeiras saídas — para a creche, para casa dos avós ou para levar os tesouros preferidos. As ilustrações de meninas e amigos dão cor ao tecido e o formato compacto assenta bem em costas pequenas.",
    preco: "28€",
    categoria: "Malas & Mochilas",
    url_imagem: "/produtos/s3-r2c1.jpg",
    disponivel: true,
    criado_em: "2026-01-03T10:00:00.000Z",
    galeria: ["/produtos/s3-r2c1.jpg", "/produtos/s2-r3c2.jpg"],
    detalhes: [
      "Mochila com estampado de meninas e amigos",
      "Formato compacto, pensado para crianças",
      "Combina com as bolsas da coleção",
      "Feito à mão, por encomenda",
    ],
  },
  {
    id: "sample-4",
    nome: "Mala Tote Bag e Bolsa Tiracolo",
    descricao:
      "Duas peças que se completam: a mala tote, espaçosa e leve, para o dia a dia, e a bolsa pequena a tiracolo para o telemóvel e as chaves. As ilustrações — uma menina com guarda-chuva, um gatinho de olhos grandes — transformam tecidos simples em peças com história.",
    preco: "Sob consulta",
    categoria: "Malas & Mochilas",
    url_imagem: "/produtos/s3-r3c2.jpg",
    disponivel: false,
    criado_em: "2026-01-04T10:00:00.000Z",
    galeria: [
      "/produtos/s3-r3c2.jpg",
      "/produtos/s3-r2c2.jpg",
      "/produtos/s2-r3c3.jpg",
      "/produtos/s2-r1c3.jpg",
    ],
    detalhes: [
      "Mala tote ampla, com asas de tecido",
      "Bolsa pequena a tiracolo para o telemóvel",
      "Ilustrações de menina com guarda-chuva e gatinho",
      "Feito à mão, por encomenda",
    ],
  },
  {
    id: "sample-5",
    nome: "Necessaire e Estojo Ilustrado",
    descricao:
      "Pequenos, práticos e cheios de personalidade: necessaires e estojos com fecho para guardar lápis, cremes, chupetas ou tudo o que não pode andar solto na mala. Cada um leva o seu estampado, por isso há sempre um para cada gosto.",
    preco: "15€",
    categoria: "Acessórios & Necessaires",
    url_imagem: "/produtos/s1-r1c2.jpg",
    disponivel: true,
    criado_em: "2026-01-05T10:00:00.000Z",
    galeria: [
      "/produtos/s1-r1c2.jpg",
      "/produtos/s1-r2c3.jpg",
      "/produtos/s1-r3c2.jpg",
      "/produtos/s3-r4c1.jpg",
    ],
    detalhes: [
      "Necessaire e estojo com fecho",
      "Estampados de meninas, bonecas e ursinhos",
      "Vários tamanhos e combinações de tecido",
      "Feito à mão, por encomenda",
    ],
  },
  {
    id: "sample-6",
    nome: "Saco de Cordão Artesanal",
    descricao:
      "O saco de cordão é a peça mais versátil da Bel'Art: serve para o pijama, para os brinquedos, para a roupa suja ou para embrulhar um presente. Cosido em tecido leve e fechado com cordão, com coelhos, patinhos e flores a dar as boas-vindas.",
    preco: "12€",
    categoria: "Acessórios & Necessaires",
    url_imagem: "/produtos/s1-r1c1.jpg",
    disponivel: true,
    criado_em: "2026-01-06T10:00:00.000Z",
    galeria: ["/produtos/s1-r1c1.jpg", "/produtos/s2-r2c2.jpg"],
    detalhes: [
      "Saco de pano com cordão de fecho",
      "Estampados de coelhos, patinhos e flores",
      "Ideal para presentes e para arrumar",
      "Feito à mão, por encomenda",
    ],
  },
  {
    id: "sample-7",
    nome: "Bota e Saco de Natal Artesanal",
    descricao:
      "A coleção de Natal junta a bota para pendurar e o saco para guardar as surpresas. Gnomos de barba branca, Pai Natal e tecidos em tons de vermelho, bege e azul — peças que se guardam de ano para ano.",
    preco: "22€",
    categoria: "Coleções Sazonais",
    url_imagem: "/produtos/s2-r1c1.jpg",
    disponivel: false,
    criado_em: "2026-01-07T10:00:00.000Z",
    galeria: [
      "/produtos/s2-r1c1.jpg",
      "/produtos/s2-r1c2.jpg",
      "/produtos/s2-r2c1.jpg",
    ],
    detalhes: [
      "Bota de Natal com presilha para pendurar",
      "Saco de Natal com cordão",
      "Estampados de gnomos e Pai Natal",
      "Feito à mão, por encomenda",
    ],
  },
];
