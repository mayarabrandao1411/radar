import { Link } from 'react-router-dom'

export default function Rodape({ isEditing }) {
  return (
    <footer className="mt-16 border-t border-gray-100 bg-gray-50">
      <div className="max-w-6xl mx-auto px-4 sm:px-8 py-8 flex flex-col sm:flex-row sm:items-center sm:justify-between gap-3">
        <p className="text-xs text-gray-400 leading-relaxed max-w-lg">
          ⚠️ Links de afiliado da Shopee — preços, cupons e estoques podem mudar na loja oficial.
          Sempre confira as condições diretamente na Shopee antes de comprar.
        </p>
        <p className="text-xs text-gray-300 whitespace-nowrap">
          © {new Date().getFullYear()} Radar Útil |{' '}
          {!isEditing && (
            <Link to="/admin" className="hover:text-gray-400 transition-colors">
              Achadinhos
            </Link>
          )}
          {isEditing && <span>Achadinhos</span>}
        </p>
      </div>
    </footer>
  )
}
