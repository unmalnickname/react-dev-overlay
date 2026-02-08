import { type ReactNode, useEffect, useRef, useState } from 'react'
import { motion, AnimatePresence } from 'framer-motion'
import { X, Eye, ChevronDown, ChevronUp } from 'lucide-react'
import { useDevOverlay } from './DevContext'
import { cn } from './utils'

export interface DevHighlightProps {
  children: ReactNode
  /** Display name for the component */
  componentName: string
  /** Path to source file */
  filePath?: string
  /** Type of change - affects color */
  changeType?: 'added' | 'modified' | 'fixed'
  /** Description shown in tooltip */
  description?: string
  /** Previous state for diff view */
  previousState?: Record<string, unknown>
  /** Current state for diff view */
  currentState?: Record<string, unknown>
  /** Additional CSS classes */
  className?: string
}

const typeConfig = {
  added: {
    color: 'var(--dev-overlay-added, #23a55a)',
    glow: 'var(--dev-overlay-added-glow, rgba(35, 165, 90, 0.6))',
    label: 'NEW',
  },
  modified: {
    color: 'var(--dev-overlay-modified, #5865F2)',
    glow: 'var(--dev-overlay-modified-glow, rgba(88, 101, 242, 0.6))',
    label: 'MODIFIED',
  },
  fixed: {
    color: 'var(--dev-overlay-fixed, #FEE75C)',
    glow: 'var(--dev-overlay-fixed-glow, rgba(254, 231, 92, 0.6))',
    label: 'FIXED',
  },
}

export function DevHighlight({
  children,
  componentName,
  filePath,
  changeType = 'modified',
  description,
  previousState,
  currentState,
  className,
}: DevHighlightProps) {
  const { isEnabled, registerChange, removeChange, highlightedId, setHighlightedId } = useDevOverlay()
  const [changeId, setChangeId] = useState<string | null>(null)
  const [showTooltip, setShowTooltip] = useState(false)
  const [showDiff, setShowDiff] = useState(false)
  const wrapperRef = useRef<HTMLDivElement>(null)

  // Register this change on mount
  useEffect(() => {
    if (!isEnabled) return

    const id = registerChange({
      componentName,
      filePath,
      changeType,
      description,
      previousState,
      currentState,
      elementRef: wrapperRef,
    })
    setChangeId(id)

    return () => {
      removeChange(id)
    }
  }, [isEnabled, componentName, filePath, changeType, description, previousState, currentState, registerChange, removeChange])

  // Scroll into view when this change is highlighted
  useEffect(() => {
    if (highlightedId === changeId && wrapperRef.current) {
      wrapperRef.current.scrollIntoView({ behavior: 'smooth', block: 'center' })
    }
  }, [highlightedId, changeId])

  // If dev overlay is disabled, just render children
  if (!isEnabled) {
    return <>{children}</>
  }

  const isHighlighted = highlightedId === changeId
  const config = typeConfig[changeType]

  return (
    <motion.div
      ref={wrapperRef}
      data-dev-highlight={changeId}
      className={cn('dev-overlay-highlight', className)}
      onMouseEnter={() => setShowTooltip(true)}
      onMouseLeave={() => {
        setShowTooltip(false)
        setShowDiff(false)
      }}
      animate={isHighlighted ? {
        boxShadow: [
          `0 0 0 2px ${config.color}, 0 0 20px ${config.glow}`,
          `0 0 0 3px ${config.color}, 0 0 40px ${config.glow}`,
          `0 0 0 2px ${config.color}, 0 0 20px ${config.glow}`,
        ],
      } : {}}
      transition={{ duration: 1, repeat: isHighlighted ? Infinity : 0 }}
      style={{
        position: 'relative',
        borderRadius: '8px',
        boxShadow: `0 0 0 2px ${config.color}, 0 0 15px ${config.glow}`,
      }}
    >
      {/* Animated traveling border */}
      <div
        className="dev-overlay-border"
        style={{
          position: 'absolute',
          inset: 0,
          borderRadius: '8px',
          pointerEvents: 'none',
          overflow: 'hidden',
          zIndex: 9999,
        }}
      >
        <div
          className="dev-overlay-border-spin"
          style={{
            position: 'absolute',
            inset: '-50%',
            background: `conic-gradient(from 0deg, transparent 0deg, ${config.color} 60deg, transparent 120deg)`,
          }}
        />
      </div>

      {/* Floating badge with pulse */}
      <motion.div
        initial={{ opacity: 0, scale: 0.8, y: -10 }}
        animate={{ opacity: 1, scale: 1, y: 0 }}
        className="dev-overlay-badge"
        style={{
          position: 'absolute',
          top: '-12px',
          left: '12px',
          padding: '2px 8px',
          borderRadius: '4px',
          fontSize: '10px',
          fontFamily: 'monospace',
          fontWeight: 'bold',
          backgroundColor: `color-mix(in srgb, ${config.color} 20%, transparent)`,
          color: config.color,
          border: `1px solid color-mix(in srgb, ${config.color} 30%, transparent)`,
          boxShadow: '0 2px 8px rgba(0,0,0,0.3)',
          cursor: 'pointer',
          zIndex: 10000,
        }}
        onClick={() => setHighlightedId(changeId)}
      >
        <motion.span
          animate={{ opacity: [1, 0.5, 1] }}
          transition={{ duration: 2, repeat: Infinity }}
        >
          {config.label}
        </motion.span>
      </motion.div>

      {/* Beacon arrow when highlighted from panel */}
      <AnimatePresence>
        {isHighlighted && (
          <motion.div
            initial={{ opacity: 0, y: -20 }}
            animate={{ opacity: 1, y: 0 }}
            exit={{ opacity: 0, y: -20 }}
            className="dev-overlay-beacon"
            style={{
              position: 'absolute',
              top: '-48px',
              left: '50%',
              transform: 'translateX(-50%)',
              display: 'flex',
              flexDirection: 'column',
              alignItems: 'center',
              zIndex: 10001,
            }}
          >
            <div style={{
              padding: '4px 12px',
              borderRadius: '9999px',
              fontSize: '12px',
              fontWeight: 500,
              backgroundColor: `color-mix(in srgb, ${config.color} 20%, transparent)`,
              color: config.color,
            }}>
              {componentName}
            </div>
            <motion.div
              animate={{ y: [0, 5, 0] }}
              transition={{ duration: 0.5, repeat: Infinity }}
              style={{ color: config.color, fontSize: '16px' }}
            >
              ▼
            </motion.div>
          </motion.div>
        )}
      </AnimatePresence>

      {/* Tooltip on hover */}
      <AnimatePresence>
        {showTooltip && (
          <motion.div
            initial={{ opacity: 0, y: 10, scale: 0.95 }}
            animate={{ opacity: 1, y: 0, scale: 1 }}
            exit={{ opacity: 0, y: 10, scale: 0.95 }}
            transition={{ duration: 0.15 }}
            className="dev-overlay-tooltip"
            style={{
              position: 'absolute',
              bottom: '-8px',
              left: '50%',
              transform: 'translateX(-50%) translateY(100%)',
              minWidth: '280px',
              maxWidth: '400px',
              zIndex: 10002,
            }}
          >
            <div style={{
              backgroundColor: 'var(--dev-overlay-bg, #1a1a1a)',
              border: '1px solid var(--dev-overlay-border, rgba(255,255,255,0.1))',
              borderRadius: '8px',
              boxShadow: '0 8px 32px rgba(0,0,0,0.5)',
              overflow: 'hidden',
            }}>
              {/* Header */}
              <div style={{
                padding: '8px 12px',
                borderBottom: '1px solid var(--dev-overlay-border, rgba(255,255,255,0.1))',
                backgroundColor: `color-mix(in srgb, ${config.color} 10%, transparent)`,
              }}>
                <div style={{ display: 'flex', alignItems: 'center', justifyContent: 'space-between', gap: '8px' }}>
                  <span style={{ fontFamily: 'monospace', fontSize: '14px', fontWeight: 600, color: config.color }}>
                    {componentName}
                  </span>
                  <button
                    onClick={() => { if (changeId) removeChange(changeId) }}
                    style={{
                      padding: '4px',
                      borderRadius: '4px',
                      border: 'none',
                      background: 'transparent',
                      cursor: 'pointer',
                      color: 'var(--dev-overlay-text-muted, #888)',
                    }}
                  >
                    <X size={12} />
                  </button>
                </div>
                {filePath && (
                  <div style={{ fontSize: '10px', color: 'var(--dev-overlay-text-muted, #888)', fontFamily: 'monospace', marginTop: '2px' }}>
                    {filePath}
                  </div>
                )}
              </div>

              {/* Description */}
              {description && (
                <div style={{
                  padding: '8px 12px',
                  fontSize: '12px',
                  color: 'var(--dev-overlay-text-muted, #888)',
                  borderBottom: '1px solid var(--dev-overlay-border, rgba(255,255,255,0.1))',
                }}>
                  {description}
                </div>
              )}

              {/* Before/After comparison */}
              {(previousState || currentState) && (
                <div style={{ borderBottom: '1px solid var(--dev-overlay-border, rgba(255,255,255,0.1))' }}>
                  <button
                    onClick={() => setShowDiff(!showDiff)}
                    style={{
                      width: '100%',
                      padding: '8px 12px',
                      display: 'flex',
                      alignItems: 'center',
                      justifyContent: 'space-between',
                      fontSize: '12px',
                      color: 'var(--dev-overlay-text-muted, #888)',
                      background: 'transparent',
                      border: 'none',
                      cursor: 'pointer',
                    }}
                  >
                    <span style={{ display: 'flex', alignItems: 'center', gap: '6px' }}>
                      <Eye size={12} />
                      Before / After
                    </span>
                    {showDiff ? <ChevronUp size={12} /> : <ChevronDown size={12} />}
                  </button>

                  <AnimatePresence>
                    {showDiff && (
                      <motion.div
                        initial={{ height: 0, opacity: 0 }}
                        animate={{ height: 'auto', opacity: 1 }}
                        exit={{ height: 0, opacity: 0 }}
                        style={{ overflow: 'hidden' }}
                      >
                        <div style={{ display: 'grid', gridTemplateColumns: '1fr 1fr', gap: '8px', padding: '12px' }}>
                          <div>
                            <div style={{ fontSize: '10px', fontFamily: 'monospace', color: '#f23f42', textTransform: 'uppercase', marginBottom: '4px' }}>
                              Before
                            </div>
                            <pre style={{
                              fontSize: '10px',
                              fontFamily: 'monospace',
                              color: 'var(--dev-overlay-text-muted, #888)',
                              backgroundColor: 'var(--dev-overlay-input, #2a2a2a)',
                              padding: '8px',
                              borderRadius: '4px',
                              overflow: 'auto',
                              maxHeight: '128px',
                              margin: 0,
                            }}>
                              {previousState ? JSON.stringify(previousState, null, 2) : '(none)'}
                            </pre>
                          </div>
                          <div>
                            <div style={{ fontSize: '10px', fontFamily: 'monospace', color: '#23a55a', textTransform: 'uppercase', marginBottom: '4px' }}>
                              After
                            </div>
                            <pre style={{
                              fontSize: '10px',
                              fontFamily: 'monospace',
                              color: 'var(--dev-overlay-text-muted, #888)',
                              backgroundColor: 'var(--dev-overlay-input, #2a2a2a)',
                              padding: '8px',
                              borderRadius: '4px',
                              overflow: 'auto',
                              maxHeight: '128px',
                              margin: 0,
                            }}>
                              {currentState ? JSON.stringify(currentState, null, 2) : '(none)'}
                            </pre>
                          </div>
                        </div>
                      </motion.div>
                    )}
                  </AnimatePresence>
                </div>
              )}

              {/* Timestamp */}
              <div style={{
                padding: '6px 12px',
                fontSize: '10px',
                color: 'var(--dev-overlay-text-subtle, #555)',
                fontFamily: 'monospace',
              }}>
                Changed just now
              </div>
            </div>
          </motion.div>
        )}
      </AnimatePresence>

      {/* Actual content */}
      <div style={{ position: 'relative' }}>{children}</div>
    </motion.div>
  )
}

export default DevHighlight
