import { Link } from 'react-router-dom'
import { useSite } from '../context/SiteContext'

export default function Header({ isEditing, onEdit }) {
  const { config } = useSite()

  return (
    <header className="bg-white border-b border-gray-200 shadow-sm sticky top-0 z-50">
      <div className="max-w-6xl mx-auto px-4 sm:px-8 py-3 flex items-center gap-3">
        <Link to="/" className="flex items-center gap-3">
          <img
            src={config.logo || '/logo-radar-util.png'}
            alt={config.nome}
            className="w-10 h-10 rounded-full object-cover border-2 border-laranja"
          />
          <div>
            {isEditing ? (
              <>
                <EditableText
                  value={config.nome}
                  onChange={(v) => onEdit('nome', v)}
                  className="font-bold text-grafite leading-tight text-sm block"
                />
                <EditableText
                  value={config.subtitulo}
                  onChange={(v) => onEdit('subtitulo', v)}
                  className="text-xs text-gray-500 leading-tight block"
                />
              </>
            ) : (
              <>
                <p className="font-bold text-grafite leading-tight text-sm">{config.nome}</p>
                <p className="text-xs text-gray-500 leading-tight">{config.subtitulo}</p>
              </>
            )}
          </div>
        </Link>
      </div>
    </header>
  )
}

function EditableText({ value, onChange, className }) {
  return (
    <input
      type="text"
      value={value}
      onChange={(e) => onChange(e.target.value)}
      onClick={(e) => e.preventDefault()}
      className={`${className} bg-yellow-50 border border-yellow-300 rounded px-1 outline-none focus:border-laranja min-w-0 w-full`}
    />
  )
}
