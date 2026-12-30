import { useSite } from '../context/SiteContext'

export default function BlocoRedes({ isEditing, onEdit }) {
  const { config } = useSite()

  return (
    <div className="bg-gradient-to-r from-laranja to-laranja-escuro rounded-2xl p-8 text-white mt-12">
      <div className="max-w-xl">
        <p className="font-bold text-xl mb-2">Acompanhe no Instagram e TikTok!</p>
        {isEditing ? (
          <input
            type="text"
            value={config.redesTexto}
            onChange={(e) => onEdit('redesTexto', e.target.value)}
            className="text-sm bg-white/20 border border-white/40 rounded-lg px-3 py-1.5 text-white placeholder-white/60 outline-none w-full mb-5"
          />
        ) : (
          <p className="text-sm opacity-90 mb-6">{config.redesTexto}</p>
        )}
        <div className="flex gap-3 flex-wrap">
          {isEditing ? (
            <div className="flex flex-col gap-2 w-full">
              <div className="flex items-center gap-2">
                <span className="text-white/70 text-xs w-20">Instagram:</span>
                <input type="text" value={config.instagram} onChange={(e) => onEdit('instagram', e.target.value)}
                  className="flex-1 text-xs bg-white/20 border border-white/40 rounded-lg px-2 py-1 text-white outline-none" />
              </div>
              <div className="flex items-center gap-2">
                <span className="text-white/70 text-xs w-20">TikTok:</span>
                <input type="text" value={config.tiktok} onChange={(e) => onEdit('tiktok', e.target.value)}
                  className="flex-1 text-xs bg-white/20 border border-white/40 rounded-lg px-2 py-1 text-white outline-none" />
              </div>
            </div>
          ) : (
            <>
              <a href={config.instagram} target="_blank" rel="noopener noreferrer"
                className="bg-white text-laranja-escuro font-semibold text-sm px-6 py-2.5 rounded-xl active:scale-95 transition-transform">
                Instagram
              </a>
              <a href={config.tiktok} target="_blank" rel="noopener noreferrer"
                className="bg-white text-laranja-escuro font-semibold text-sm px-6 py-2.5 rounded-xl active:scale-95 transition-transform">
                TikTok
              </a>
            </>
          )}
        </div>
      </div>
    </div>
  )
}
