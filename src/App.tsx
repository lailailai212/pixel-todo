import { FloatingWidget } from './components/FloatingWidget'
import { isTauri } from './lib/windowBridge'
import './App.css'

function App() {
  const desktop = isTauri()

  return (
    <div className={`app-shell ${desktop ? 'is-desktop' : ''}`}>
      {!desktop && (
        <>
          <div className="desk-scene" aria-hidden>
            <div className="desk-scene__glow" />
            <div className="desk-scene__grid" />
          </div>
          <aside className="proto-note">
            <p className="proto-note__eyebrow">Dev preview</p>
            <h1>Pixel ToDo</h1>
            <p>浏览器预览模式。桌面安装版请用 tauri dev / tauri build。</p>
          </aside>
        </>
      )}
      <FloatingWidget />
    </div>
  )
}

export default App
