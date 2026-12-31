export const configSite = {
  nome: 'Radar Útil',
  subtitulo: 'Achadinhos',
  bio: 'Achadinhos selecionados da Shopee — só o que vale a pena, com link direto pra você.',
  banners: [
    { id: 1, imagem: '', titulo: 'Os melhores achadinhos da Shopee', subtitulo: 'Selecionados com carinho pra você', link: '' },
  ],
  redesTexto: 'Novos achadinhos toda semana com reviews em vídeo. Salva o site e volta sempre!',
  // Redes sociais dinâmicas — só aparecem no site se ativas e com url preenchida
  redes: [
    { id: 'instagram', label: 'Instagram', url: '', ativo: true },
    { id: 'tiktok',    label: 'TikTok',    url: '', ativo: true },
    { id: 'whatsapp',  label: 'WhatsApp',  url: '', ativo: false },
    { id: 'facebook',  label: 'Facebook',  url: '', ativo: false },
    { id: 'youtube',   label: 'YouTube',   url: '', ativo: false },
    { id: 'email',     label: 'E-mail',    url: '', ativo: false },
  ],
  // Categorias dinâmicas
  categorias: [
    { slug: 'beleza',      nome: 'Beleza',      imagem: '', ativo: true, ordem: 0 },
    { slug: 'autocuidado', nome: 'Autocuidado', imagem: '', ativo: true, ordem: 1 },
    { slug: 'treino',      nome: 'Treino',      imagem: '', ativo: true, ordem: 2 },
    { slug: 'comida',      nome: 'Comida',      imagem: '', ativo: true, ordem: 3 },
    { slug: 'roupas',      nome: 'Roupas',      imagem: '', ativo: true, ordem: 4 },
  ],
  // Campos legados mantidos para compatibilidade com dados já no Supabase
  instagram: '',
  tiktok: '',
}
