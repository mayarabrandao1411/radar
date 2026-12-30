import { BrowserRouter, Routes, Route } from 'react-router-dom'
import Inicio from './pages/Inicio'
import Categoria from './pages/Categoria'
import Admin from './pages/Admin'

export default function App() {
  return (
    <BrowserRouter>
      <Routes>
        <Route path="/" element={<Inicio />} />
        <Route path="/beleza" element={<Categoria slug="beleza" />} />
        <Route path="/autocuidado" element={<Categoria slug="autocuidado" />} />
        <Route path="/treino" element={<Categoria slug="treino" />} />
        <Route path="/comida" element={<Categoria slug="comida" />} />
        <Route path="/roupas" element={<Categoria slug="roupas" />} />
        {/* 
          IMPORTANTE: Esta rota /admin NÃO tem proteção real.
          Em produção, proteja com Supabase Auth + RLS no backend.
          Nunca use senha fixa no frontend — qualquer um pode ver o código-fonte.
        */}
        <Route path="/admin" element={<Admin />} />
      </Routes>
    </BrowserRouter>
  )
}
