# Radar Útil | Achadinhos

Vitrine de afiliados da Shopee — React + Vite + Tailwind CSS.

---

## Estrutura de arquivos

```
Radar/
├── public/
│   └── logo-radar-util.png       ← logo usada no favicon e no site
├── src/
│   ├── components/
│   │   ├── Header.jsx             ← cabeçalho com logo
│   │   ├── CardProduto.jsx        ← card de produto com botão Shopee
│   │   ├── CardCategoria.jsx      ← card de categoria (página inicial)
│   │   ├── BlocoRedes.jsx         ← chamada para Instagram/TikTok
│   │   └── Rodape.jsx             ← rodapé com aviso de afiliado
│   ├── data/
│   │   └── produtos.js            ← ⭐ EDITE AQUI para trocar links e adicionar produtos
│   ├── pages/
│   │   ├── Inicio.jsx             ← página "/"
│   │   ├── Categoria.jsx          ← páginas /beleza /autocuidado /treino /comida /roupas
│   │   └── Admin.jsx              ← painel /admin
│   ├── services/
│   │   └── produtos.js            ← adaptador pronto para Supabase
│   ├── App.jsx                    ← rotas
│   ├── main.jsx                   ← entrada
│   └── index.css                  ← Tailwind + estilos globais
├── index.html
├── vite.config.js
├── tailwind.config.js
├── postcss.config.js
├── vercel.json                    ← necessário para o React Router funcionar na Vercel
└── package.json
```

---

## Como rodar localmente

```bash
# 1. Instalar dependências (só na primeira vez)
npm install

# 2. Iniciar o servidor de desenvolvimento
npm run dev
```

Acesse: http://localhost:5173

---

## Como adicionar/editar produtos

Abra `src/data/produtos.js` e:

- **Adicionar produto**: copie um objeto existente, mude o `id` (número único) e preencha os campos.
- **Trocar link expirado**: localize o produto pelo `id` e atualize o campo `linkShopee`.
- **Pausar produto**: mude `ativo: false` — ele some do site mas não é apagado.
- **Destaques da página inicial**: edite o array `destaqueIds` no final do arquivo.

---

## Como subir na Vercel

### Opção A — Deploy pelo GitHub (recomendado)

1. Crie um repositório no GitHub e faça push da pasta `Radar/`.
2. Acesse [vercel.com](https://vercel.com) → **Add New Project** → importe o repositório.
3. Vercel detecta Vite automaticamente. Clique em **Deploy**.
4. Pronto! A cada `git push` o site atualiza sozinho.

### Opção B — Deploy direto pelo CLI

```bash
# Instalar Vercel CLI (só uma vez)
npm install -g vercel

# Dentro da pasta Radar/
vercel

# Para produção
vercel --prod
```

> O arquivo `vercel.json` já está configurado para o React Router funcionar corretamente.

---

## Conectar ao Supabase (opcional, para persistência real)

1. Crie um projeto em [supabase.com](https://supabase.com).
2. Crie a tabela `produtos` com as colunas: `id`, `nome`, `categoria`, `resumo`, `imagem`, `linkShopee`, `ativo`, `atualizadoEm`.
3. Ative **Row Level Security (RLS)** e crie políticas para proteger escrita.
4. Crie o arquivo `.env` na raiz:
   ```
   VITE_SUPABASE_URL=https://xxxx.supabase.co
   VITE_SUPABASE_ANON_KEY=sua-chave-aqui
   ```
5. Em `src/services/produtos.js`, descomente o bloco Supabase e comente o fallback local.
6. Instale o cliente: `npm install @supabase/supabase-js`

> ⚠️ **Segurança**: A rota `/admin` não tem autenticação real por padrão.
> Implemente `supabase.auth.signInWithPassword()` antes de publicar em produção.
> Nunca coloque senhas fixas no frontend.

---

## Personalizar redes sociais

Edite os links em `src/components/BlocoRedes.jsx`:

```jsx
href="https://instagram.com/SEU_PERFIL"
href="https://tiktok.com/@SEU_PERFIL"
```
