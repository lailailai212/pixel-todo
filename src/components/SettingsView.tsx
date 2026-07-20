import { CAT_SKINS } from '../lib/catSkins'
import type { CatSkinId } from '../types'
import './SettingsView.css'

type Props = {
  catSkin: CatSkinId
  archiveCount: number
  onSelectSkin: (id: CatSkinId) => void
  onOpenExport: () => void
  onOpenArchive: () => void
  onBack: () => void
  onActivity: () => void
}

export function SettingsView({
  catSkin,
  archiveCount,
  onSelectSkin,
  onOpenExport,
  onOpenArchive,
  onBack,
  onActivity,
}: Props) {
  return (
    <div className="settings-view" data-no-drag>
      <div className="settings-view__toolbar">
        <button type="button" className="link-btn" onClick={onBack}>
          ← 返回
        </button>
        <span>设置</span>
      </div>

      <section className="settings-view__section">
        <h2>数据</h2>
        <div className="settings-view__nav">
          <button
            type="button"
            className="settings-nav"
            onClick={() => {
              onOpenExport()
              onActivity()
            }}
          >
            <span className="settings-nav__text">
              <strong>导出</strong>
              <small>按时间范围导出已完成备忘</small>
            </span>
            <span className="settings-nav__chev" aria-hidden>
              ›
            </span>
          </button>
          <button
            type="button"
            className="settings-nav"
            onClick={() => {
              onOpenArchive()
              onActivity()
            }}
          >
            <span className="settings-nav__text">
              <strong>归档</strong>
              <small>
                {archiveCount > 0 ? `${archiveCount} 条已归档` : '暂无归档'}
              </small>
            </span>
            <span className="settings-nav__chev" aria-hidden>
              ›
            </span>
          </button>
        </div>
      </section>

      <section className="settings-view__section">
        <h2>小猫皮肤</h2>
        <p className="settings-view__hint">选择后立即生效，并自动保存</p>
        <div className="settings-view__skins">
          {CAT_SKINS.map((skin) => {
            const p = skin.palette
            return (
              <button
                key={skin.id}
                type="button"
                className={`skin-card ${catSkin === skin.id ? 'is-active' : ''}`}
                onClick={() => {
                  onSelectSkin(skin.id)
                  onActivity()
                }}
              >
                <span
                  className="skin-card__swatch"
                  style={{
                    background: `linear-gradient(135deg, ${p.furLight} 0 35%, ${p.fur} 35% 70%, ${p.furDark} 70%)`,
                    borderColor: p.outline,
                  }}
                  aria-hidden
                />
                <span className="skin-card__text">
                  <strong>{skin.name}</strong>
                  <small>{skin.desc}</small>
                </span>
              </button>
            )
          })}
        </div>
      </section>
    </div>
  )
}
