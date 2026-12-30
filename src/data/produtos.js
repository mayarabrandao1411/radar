/**
 * DADOS DOS ACHADINHOS — src/data/produtos.js
 *
 * Como usar:
 * - Adicione novos produtos copiando o modelo abaixo.
 * - Para trocar um link expirado: localize o produto pelo `id` e atualize o campo `linkShopee`.
 * - Para pausar um produto sem apagar: mude `ativo: false`.
 * - Quando conectar ao Supabase, este arquivo vira o fallback local (ver src/services/produtos.js).
 *
 * Campos:
 *   id          → número único (não repita)
 *   nome        → nome curto do produto
 *   categoria   → "beleza" | "autocuidado" | "treino" | "comida" | "roupas"
 *   resumo      → descrição curta sem prometer preço fixo
 *   imagem      → URL da imagem (use link direto da Shopee ou hospede em /public)
 *   linkShopee  → link de afiliado da Shopee (troque aqui quando expirar)
 *   ativo       → true = aparece no site | false = pausado
 *   atualizadoEm → data da última atualização do link (formato "YYYY-MM-DD")
 */

export const produtos = [
  // ── BELEZA ──────────────────────────────────────────────────────────────────
  {
    id: 1,
    nome: 'Base Líquida Matte',
    categoria: 'beleza',
    resumo: 'Cobertura média a alta, acabamento matte e longa duração.',
    imagem: 'https://down-br.img.susercontent.com/file/br-11134207-7r98o-lzqw2yjxhkzp05',
    linkShopee: 'https://shope.ee/exemplo-base', // ← troque aqui quando o link expirar
    ativo: true,
    atualizadoEm: '2025-01-15',
  },
  {
    id: 2,
    nome: 'Paleta de Sombras 18 Cores',
    categoria: 'beleza',
    resumo: 'Tons neutros e coloridos, pigmentação intensa.',
    imagem: 'https://down-br.img.susercontent.com/file/br-11134207-7r98o-lzqw2yjxhkzp05',
    linkShopee: 'https://shope.ee/exemplo-paleta',
    ativo: true,
    atualizadoEm: '2025-01-10',
  },
  {
    id: 3,
    nome: 'Batom Líquido Matte',
    categoria: 'beleza',
    resumo: 'Cor intensa, não resseca e dura o dia todo.',
    imagem: 'https://down-br.img.susercontent.com/file/br-11134207-7r98o-lzqw2yjxhkzp05',
    linkShopee: 'https://shope.ee/exemplo-batom',
    ativo: false, // pausado — link expirado, aguardando novo
    atualizadoEm: '2024-12-20',
  },

  // ── AUTOCUIDADO ─────────────────────────────────────────────────────────────
  {
    id: 4,
    nome: 'Sérum Vitamina C',
    categoria: 'autocuidado',
    resumo: 'Ilumina, uniformiza o tom e reduz manchas.',
    imagem: 'https://down-br.img.susercontent.com/file/br-11134207-7r98o-lzqw2yjxhkzp05',
    linkShopee: 'https://shope.ee/exemplo-serum',
    ativo: true,
    atualizadoEm: '2025-01-18',
  },
  {
    id: 5,
    nome: 'Protetor Solar FPS 50',
    categoria: 'autocuidado',
    resumo: 'Textura leve, não deixa resíduo branco.',
    imagem: 'https://down-br.img.susercontent.com/file/br-11134207-7r98o-lzqw2yjxhkzp05',
    linkShopee: 'https://shope.ee/exemplo-fps50',
    ativo: true,
    atualizadoEm: '2025-01-12',
  },

  // ── TREINO ──────────────────────────────────────────────────────────────────
  {
    id: 6,
    nome: 'Garrafa Térmica 1L',
    categoria: 'treino',
    resumo: 'Mantém gelado por horas, tampa com alça.',
    imagem: 'https://down-br.img.susercontent.com/file/br-11134207-7r98o-lzqw2yjxhkzp05',
    linkShopee: 'https://shope.ee/exemplo-garrafa',
    ativo: true,
    atualizadoEm: '2025-01-14',
  },
  {
    id: 7,
    nome: 'Faixa Elástica de Resistência',
    categoria: 'treino',
    resumo: 'Kit com 3 níveis de resistência para treino em casa.',
    imagem: 'https://down-br.img.susercontent.com/file/br-11134207-7r98o-lzqw2yjxhkzp05',
    linkShopee: 'https://shope.ee/exemplo-faixa',
    ativo: true,
    atualizadoEm: '2025-01-08',
  },

  // ── COMIDA ──────────────────────────────────────────────────────────────────
  {
    id: 8,
    nome: 'Whey Protein Chocolate',
    categoria: 'comida',
    resumo: 'Sabor incrível, 24g de proteína por dose.',
    imagem: 'https://down-br.img.susercontent.com/file/br-11134207-7r98o-lzqw2yjxhkzp05',
    linkShopee: 'https://shope.ee/exemplo-whey',
    ativo: true,
    atualizadoEm: '2025-01-16',
  },
  {
    id: 9,
    nome: 'Granola Sem Açúcar',
    categoria: 'comida',
    resumo: 'Crocante, nutritiva e sem adição de açúcar.',
    imagem: 'https://down-br.img.susercontent.com/file/br-11134207-7r98o-lzqw2yjxhkzp05',
    linkShopee: 'https://shope.ee/exemplo-granola',
    ativo: true,
    atualizadoEm: '2025-01-05',
  },

  // ── ROUPAS ──────────────────────────────────────────────────────────────────
  {
    id: 10,
    nome: 'Conjunto Fitness Canelado',
    categoria: 'roupas',
    resumo: 'Top + legging canelado, modelagem confortável.',
    imagem: 'https://down-br.img.susercontent.com/file/br-11134207-7r98o-lzqw2yjxhkzp05',
    linkShopee: 'https://shope.ee/exemplo-conjunto',
    ativo: true,
    atualizadoEm: '2025-01-17',
  },
  {
    id: 11,
    nome: 'Camiseta Oversized Básica',
    categoria: 'roupas',
    resumo: 'Algodão macio, caimento perfeito, várias cores.',
    imagem: 'https://down-br.img.susercontent.com/file/br-11134207-7r98o-lzqw2yjxhkzp05',
    linkShopee: 'https://shope.ee/exemplo-camiseta',
    ativo: true,
    atualizadoEm: '2025-01-11',
  },
]

// Destaques exibidos na página inicial (use IDs dos produtos acima)
export const destaqueIds = [4, 6, 10, 8]
