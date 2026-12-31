import { useSite } from '../context/SiteContext'

export default function BlocoRedes() {
  const { config, redesAtivas } = useSite()

  if (redesAtivas.length === 0) return null

  return (
    <div className="bg-gradient-to-r from-laranja to-laranja-escuro rounded-2xl p-8 text-white mt-12">
      <div className="max-w-xl">
        <p className="font-bold text-xl mb-2">Acompanhe nas redes!</p>
        <p className="text-sm opacity-90 mb-6">{config.redesTexto}</p>
        <div className="flex gap-3 flex-wrap">
          {redesAtivas.map((r) => (
            <a key={r.id} href={r.url} target="_blank" rel="noopener noreferrer"
              className="bg-white text-laranja-escuro font-semibold text-sm px-6 py-2.5 rounded-xl active:scale-95 transition-transform">
              {r.label}
            </a>
          ))}
        </div>
      </div>
    </div>
  )
}
