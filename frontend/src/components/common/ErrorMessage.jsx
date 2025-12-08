import { AlertCircle, X } from "lucide-react"
import { useEffect, useRef } from "react"

export function ErrorMessage({ error, onDismiss, className = "", autoDismiss = false, autoDismissDelay = 5000 }) {
  const errorRef = useRef(null)

  useEffect(() => {
    if (error && errorRef.current) {
      const scrollTimer = setTimeout(() => {
        if (errorRef.current) {
          errorRef.current.scrollIntoView({ 
            behavior: 'smooth', 
            block: 'center' 
          })
        }
      }, 100)

      let autoDismissTimer = null
      if (autoDismiss && autoDismissDelay > 0 && onDismiss) {
        autoDismissTimer = setTimeout(() => {
          onDismiss()
        }, autoDismissDelay)
      }
      
      return () => {
        clearTimeout(scrollTimer)
        if (autoDismissTimer) clearTimeout(autoDismissTimer)
      }
    }
  }, [error, onDismiss, autoDismiss, autoDismissDelay])

  if (!error) return null

  return (
    <div
      ref={errorRef}
      className={`bg-destructive/15 text-destructive text-sm p-4 rounded-lg border border-destructive/50 flex items-start gap-3 shadow-sm animate-in fade-in-0 slide-in-from-top-2 duration-300 ${className}`}
      role="alert"
    >
      <AlertCircle className="w-5 h-5 mt-0.5 flex-shrink-0" />
      <div className="flex-1 leading-relaxed">{error}</div>
      {onDismiss && (
        <button
          type="button"
          onClick={onDismiss}
          className="text-destructive hover:text-destructive/80 hover:bg-destructive/20 transition-all duration-200 flex-shrink-0 p-1 rounded-md -m-1"
          aria-label="Fechar erro"
          title="Fechar"
        >
          <X className="w-4 h-4" />
        </button>
      )}
    </div>
  )
}