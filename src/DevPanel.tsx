import { useState } from 'react'
import { motion, AnimatePresence } from 'framer-motion'
import {
  Eye,
  EyeOff,
  Trash2,
  X,
  ChevronDown,
  ChevronUp,
  ChevronLeft,
  ChevronRight,
  Sparkles,
  Wrench,
  Bug,
  FileCode,
  Navigation,
} from 'lucide-react'
import { useDevOverlay } from './DevContext'
import { cn } from './utils'

export interface DevPanelProps {
  /** Position of the FAB button */
  position?: 'bottom-right' | 'bottom-left' | 'top-right' | 'top-left'
  /** Custom class for the FAB */
  fabClassName?: string
  /** Custom class for the panel */
  panelClassName?: string
}

const typeIcons = {
  added: Sparkles,
  modified: Wrench,
  fixed: Bug,
}

const typeColors = {
  added: 'var(--dev-overlay-added, #23a55a)',
  modified: 'var(--dev-overlay-modified, #5865F2)',
  fixed: 'var(--dev-overlay-fixed, #FEE75C)',
}

export function DevPanel({
  position = 'bottom-right',
  fabClassName,
  panelClassName,
}: DevPanelProps) {
  const {
    isEnabled,
    setEnabled,
    changes,
    clearChanges,
    removeChange,
    highlightedId,
    goToChange,
    goToNext,
    goToPrevious,
    currentIndex,
    isPanelOpen,
    togglePanel,
  } = useDevOverlay()

  const [isMinimized, setIsMinimized] = useState(false)

  // Don't render in production or on server
  if (typeof window === 'undefined') return null

  const positionStyles = {
    'bottom-right': { bottom: '16px', right: '16px' },
    'bottom-left': { bottom: '16px', left: '16px' },
    'top-right': { top: '16px', right: '16px' },
    'top-left': { top: '16px', left: '16px' },
  }

  const panelPositionStyles = {
    'bottom-right': { bottom: '80px', right: '16px' },
    'bottom-left': { bottom: '80px', left: '16px' },
    'top-right': { top: '80px', right: '16px' },
    'top-left': { top: '80px', left: '16px' },
  }

  return (
    <>
      {/* Floating Navigation Bar */}
      <AnimatePresence>
        {isEnabled && changes.length > 0 && (
          <motion.div
            initial={{ opacity: 0, y: 20 }}
            animate={{ opacity: 1, y: 0 }}
            exit={{ opacity: 0, y: 20 }}
            style={{
              position: 'fixed',
              bottom: '80px',
              left: '50%',
              transform: 'translateX(-50%)',
              zIndex: 99999,
            }}
          >
            <div style={{
              display: 'flex',
              alignItems: 'center',
              gap: '8px',
              padding: '8px 16px',
              backgroundColor: 'var(--dev-overlay-bg, rgba(26, 26, 26, 0.95))',
              backdropFilter: 'blur(8px)',
              border: '1px solid var(--dev-overlay-border, rgba(255,255,255,0.1))',
              borderRadius: '9999px',
              boxShadow: '0 8px 32px rgba(0,0,0,0.5)',
            }}>
              <button
                onClick={goToPrevious}
                style={{
                  padding: '6px',
                  borderRadius: '9999px',
                  border: 'none',
                  background: 'transparent',
                  cursor: 'pointer',
                  color: 'var(--dev-overlay-text-muted, #888)',
                }}
                title="Previous change"
              >
                <ChevronLeft size={18} />
              </button>

              <div style={{ display: 'flex', alignItems: 'center', gap: '8px', padding: '0 8px' }}>
                <Navigation size={14} style={{ color: 'var(--dev-overlay-accent, #00e5ff)' }} />
                <span style={{ fontSize: '14px', fontFamily: 'monospace' }}>
                  <span style={{ color: 'var(--dev-overlay-text, #fff)' }}>{currentIndex + 1}</span>
                  <span style={{ color: 'var(--dev-overlay-text-muted, #888)' }}> / {changes.length}</span>
                </span>
              </div>

              <button
                onClick={goToNext}
                style={{
                  padding: '6px',
                  borderRadius: '9999px',
                  border: 'none',
                  background: 'transparent',
                  cursor: 'pointer',
                  color: 'var(--dev-overlay-text-muted, #888)',
                }}
                title="Next change"
              >
                <ChevronRight size={18} />
              </button>

              <div style={{ width: '1px', height: '20px', backgroundColor: 'var(--dev-overlay-border, rgba(255,255,255,0.1))' }} />

              {highlightedId && (
                <span style={{
                  fontSize: '12px',
                  fontFamily: 'monospace',
                  color: 'var(--dev-overlay-accent, #00e5ff)',
                  maxWidth: '150px',
                  overflow: 'hidden',
                  textOverflow: 'ellipsis',
                  whiteSpace: 'nowrap',
                }}>
                  {changes.find(c => c.id === highlightedId)?.componentName}
                </span>
              )}
            </div>
          </motion.div>
        )}
      </AnimatePresence>

      {/* Toggle FAB Button */}
      <motion.button
        initial={{ scale: 0 }}
        animate={{ scale: 1 }}
        whileHover={{ scale: 1.1 }}
        whileTap={{ scale: 0.95 }}
        onClick={togglePanel}
        className={cn('dev-overlay-fab', fabClassName)}
        style={{
          position: 'fixed',
          ...positionStyles[position],
          zIndex: 99999,
          width: '48px',
          height: '48px',
          borderRadius: '9999px',
          border: 'none',
          display: 'flex',
          alignItems: 'center',
          justifyContent: 'center',
          boxShadow: '0 4px 16px rgba(0,0,0,0.5)',
          cursor: 'pointer',
          backgroundColor: isEnabled ? 'var(--dev-overlay-accent, #00e5ff)' : 'var(--dev-overlay-bg, #1a1a1a)',
          color: isEnabled ? '#000' : 'var(--dev-overlay-text-muted, #888)',
        }}
        title={isEnabled ? 'Dev Overlay Active' : 'Dev Overlay Inactive'}
      >
        {isEnabled ? <Eye size={20} /> : <EyeOff size={20} />}
        {isEnabled && changes.length > 0 && (
          <motion.span
            initial={{ scale: 0 }}
            animate={{ scale: 1 }}
            style={{
              position: 'absolute',
              top: '-4px',
              right: '-4px',
              width: '20px',
              height: '20px',
              borderRadius: '9999px',
              backgroundColor: '#f23f42',
              color: '#fff',
              fontSize: '10px',
              fontWeight: 'bold',
              display: 'flex',
              alignItems: 'center',
              justifyContent: 'center',
            }}
          >
            {changes.length}
          </motion.span>
        )}
      </motion.button>

      {/* Panel */}
      <AnimatePresence>
        {isPanelOpen && (
          <motion.div
            initial={{ opacity: 0, x: 20, y: 20 }}
            animate={{ opacity: 1, x: 0, y: 0 }}
            exit={{ opacity: 0, x: 20, y: 20 }}
            transition={{ type: 'spring', stiffness: 300, damping: 30 }}
            className={cn('dev-overlay-panel', panelClassName)}
            style={{
              position: 'fixed',
              ...panelPositionStyles[position],
              zIndex: 99999,
              width: '320px',
              borderRadius: '8px',
              overflow: 'hidden',
              backgroundColor: 'var(--dev-overlay-bg, #1a1a1a)',
              border: '1px solid var(--dev-overlay-border, rgba(255,255,255,0.1))',
              boxShadow: '0 8px 32px rgba(0,0,0,0.5)',
            }}
          >
            {/* Header */}
            <div style={{
              padding: '12px 16px',
              backgroundColor: 'var(--dev-overlay-secondary, #222)',
              borderBottom: '1px solid var(--dev-overlay-border, rgba(255,255,255,0.1))',
            }}>
              <div style={{ display: 'flex', alignItems: 'center', justifyContent: 'space-between' }}>
                <div style={{ display: 'flex', alignItems: 'center', gap: '8px' }}>
                  <div style={{
                    width: '8px',
                    height: '8px',
                    borderRadius: '9999px',
                    backgroundColor: isEnabled ? '#23a55a' : '#888',
                    animation: isEnabled ? 'pulse 2s infinite' : 'none',
                  }} />
                  <span style={{ fontWeight: 600, fontSize: '14px', color: 'var(--dev-overlay-text, #fff)' }}>
                    Dev Overlay
                  </span>
                  <span style={{
                    fontSize: '10px',
                    fontFamily: 'monospace',
                    color: 'var(--dev-overlay-text-muted, #888)',
                    backgroundColor: 'var(--dev-overlay-input, #2a2a2a)',
                    padding: '2px 6px',
                    borderRadius: '4px',
                  }}>
                    {changes.length} changes
                  </span>
                </div>
                <div style={{ display: 'flex', alignItems: 'center', gap: '4px' }}>
                  <button
                    onClick={() => setIsMinimized(!isMinimized)}
                    style={{
                      padding: '6px',
                      borderRadius: '4px',
                      border: 'none',
                      background: 'transparent',
                      cursor: 'pointer',
                      color: 'var(--dev-overlay-text-muted, #888)',
                    }}
                  >
                    {isMinimized ? <ChevronUp size={14} /> : <ChevronDown size={14} />}
                  </button>
                  <button
                    onClick={togglePanel}
                    style={{
                      padding: '6px',
                      borderRadius: '4px',
                      border: 'none',
                      background: 'transparent',
                      cursor: 'pointer',
                      color: 'var(--dev-overlay-text-muted, #888)',
                    }}
                  >
                    <X size={14} />
                  </button>
                </div>
              </div>
            </div>

            {/* Content */}
            <AnimatePresence>
              {!isMinimized && (
                <motion.div
                  initial={{ height: 0 }}
                  animate={{ height: 'auto' }}
                  exit={{ height: 0 }}
                  style={{ overflow: 'hidden' }}
                >
                  {/* Controls */}
                  <div style={{
                    padding: '8px 16px',
                    borderBottom: '1px solid var(--dev-overlay-border, rgba(255,255,255,0.1))',
                    display: 'flex',
                    alignItems: 'center',
                    justifyContent: 'space-between',
                  }}>
                    <label style={{ display: 'flex', alignItems: 'center', gap: '8px', cursor: 'pointer' }}>
                      <input
                        type="checkbox"
                        checked={isEnabled}
                        onChange={e => setEnabled(e.target.checked)}
                        style={{ width: '16px', height: '16px', accentColor: 'var(--dev-overlay-accent, #00e5ff)' }}
                      />
                      <span style={{ fontSize: '12px', color: 'var(--dev-overlay-text-muted, #888)' }}>
                        Show highlights
                      </span>
                    </label>
                    {changes.length > 0 && (
                      <button
                        onClick={clearChanges}
                        style={{
                          display: 'flex',
                          alignItems: 'center',
                          gap: '4px',
                          padding: '4px 8px',
                          borderRadius: '4px',
                          border: 'none',
                          background: 'transparent',
                          cursor: 'pointer',
                          fontSize: '10px',
                          color: '#f23f42',
                        }}
                      >
                        <Trash2 size={10} />
                        Clear all
                      </button>
                    )}
                  </div>

                  {/* Navigation */}
                  {changes.length > 0 && (
                    <div style={{
                      padding: '8px 16px',
                      borderBottom: '1px solid var(--dev-overlay-border, rgba(255,255,255,0.1))',
                      backgroundColor: 'rgba(0, 229, 255, 0.05)',
                    }}>
                      <div style={{ display: 'flex', alignItems: 'center', justifyContent: 'space-between' }}>
                        <span style={{ fontSize: '12px', color: 'var(--dev-overlay-text-muted, #888)', display: 'flex', alignItems: 'center', gap: '6px' }}>
                          <Navigation size={12} style={{ color: 'var(--dev-overlay-accent, #00e5ff)' }} />
                          Navigate changes
                        </span>
                        <div style={{ display: 'flex', alignItems: 'center', gap: '4px' }}>
                          <button onClick={goToPrevious} style={{ padding: '4px', border: 'none', background: 'transparent', cursor: 'pointer', color: 'var(--dev-overlay-text-muted, #888)' }}>
                            <ChevronLeft size={14} />
                          </button>
                          <span style={{ fontSize: '12px', fontFamily: 'monospace', padding: '0 8px', color: 'var(--dev-overlay-text, #fff)' }}>
                            {currentIndex + 1}/{changes.length}
                          </span>
                          <button onClick={goToNext} style={{ padding: '4px', border: 'none', background: 'transparent', cursor: 'pointer', color: 'var(--dev-overlay-text-muted, #888)' }}>
                            <ChevronRight size={14} />
                          </button>
                        </div>
                      </div>
                    </div>
                  )}

                  {/* Changes list */}
                  <div style={{ maxHeight: '256px', overflowY: 'auto' }}>
                    {changes.length === 0 ? (
                      <div style={{ padding: '32px 16px', textAlign: 'center', color: 'var(--dev-overlay-text-muted, #888)', fontSize: '12px' }}>
                        <FileCode size={24} style={{ margin: '0 auto 8px', opacity: 0.5 }} />
                        <p style={{ margin: 0 }}>No changes tracked yet</p>
                        <p style={{ margin: '4px 0 0', fontSize: '10px' }}>
                          Wrap components with <code style={{ backgroundColor: 'var(--dev-overlay-input, #2a2a2a)', padding: '2px 4px', borderRadius: '2px' }}>&lt;DevHighlight&gt;</code>
                        </p>
                      </div>
                    ) : (
                      changes.map((change, index) => {
                        const Icon = typeIcons[change.changeType]
                        const isActive = highlightedId === change.id
                        return (
                          <motion.div
                            key={change.id}
                            initial={{ opacity: 0, x: -10 }}
                            animate={{ opacity: 1, x: 0 }}
                            style={{
                              padding: '8px 16px',
                              cursor: 'pointer',
                              borderBottom: '1px solid var(--dev-overlay-border, rgba(255,255,255,0.05))',
                              backgroundColor: isActive ? `color-mix(in srgb, ${typeColors[change.changeType]} 20%, transparent)` : 'transparent',
                            }}
                            onClick={() => goToChange(change.id)}
                          >
                            <div style={{ display: 'flex', alignItems: 'flex-start', gap: '8px' }}>
                              <div style={{ display: 'flex', alignItems: 'center', gap: '6px', flexShrink: 0, marginTop: '2px' }}>
                                <span style={{ fontSize: '10px', fontFamily: 'monospace', color: 'var(--dev-overlay-text-subtle, #555)', width: '16px' }}>
                                  {index + 1}
                                </span>
                                <Icon size={14} style={{ color: typeColors[change.changeType] }} />
                              </div>
                              <div style={{ flex: 1, minWidth: 0 }}>
                                <div style={{ display: 'flex', alignItems: 'center', justifyContent: 'space-between', gap: '8px' }}>
                                  <span style={{
                                    fontFamily: 'monospace',
                                    fontSize: '12px',
                                    fontWeight: 500,
                                    overflow: 'hidden',
                                    textOverflow: 'ellipsis',
                                    whiteSpace: 'nowrap',
                                    color: isActive ? 'var(--dev-overlay-accent, #00e5ff)' : 'var(--dev-overlay-text, #fff)',
                                  }}>
                                    {change.componentName}
                                  </span>
                                  <button
                                    onClick={e => { e.stopPropagation(); removeChange(change.id) }}
                                    style={{ padding: '4px', border: 'none', background: 'transparent', cursor: 'pointer', color: 'var(--dev-overlay-text-subtle, #555)' }}
                                  >
                                    <X size={10} />
                                  </button>
                                </div>
                                {change.description && (
                                  <p style={{ margin: '2px 0 0', fontSize: '10px', color: 'var(--dev-overlay-text-muted, #888)', overflow: 'hidden', textOverflow: 'ellipsis', display: '-webkit-box', WebkitLineClamp: 2, WebkitBoxOrient: 'vertical' }}>
                                    {change.description}
                                  </p>
                                )}
                                {change.filePath && (
                                  <p style={{ margin: '2px 0 0', fontSize: '10px', fontFamily: 'monospace', color: 'var(--dev-overlay-text-subtle, #555)', overflow: 'hidden', textOverflow: 'ellipsis', whiteSpace: 'nowrap' }}>
                                    {change.filePath}
                                  </p>
                                )}
                              </div>
                            </div>
                          </motion.div>
                        )
                      })
                    )}
                  </div>

                  {/* Footer */}
                  <div style={{
                    padding: '8px 16px',
                    backgroundColor: 'rgba(0,0,0,0.2)',
                    borderTop: '1px solid var(--dev-overlay-border, rgba(255,255,255,0.1))',
                  }}>
                    <p style={{ margin: 0, fontSize: '10px', color: 'var(--dev-overlay-text-subtle, #555)', textAlign: 'center' }}>
                      Click item or use arrows to navigate to changes
                    </p>
                  </div>
                </motion.div>
              )}
            </AnimatePresence>
          </motion.div>
        )}
      </AnimatePresence>
    </>
  )
}

export default DevPanel
