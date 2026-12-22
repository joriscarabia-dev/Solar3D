import { forwardRef, useEffect, useImperativeHandle, useRef } from 'react'
import { SolarExperience } from '../three/SolarExperience.js'

const SolarCanvas = forwardRef(function SolarCanvas({ paused, attempt, onReady, onStats, onError, onErupt }, ref) {
  const containerRef = useRef(null)
  const experienceRef = useRef(null)
  const callbacksRef = useRef({ paused, onReady, onStats, onError, onErupt })
  callbacksRef.current = { paused, onReady, onStats, onError, onErupt }

  useImperativeHandle(ref, () => ({
    erupt: () => experienceRef.current?.erupt(),
    regenerate: () => experienceRef.current?.regenerate(),
    setPaused: (value) => experienceRef.current?.setPaused(value),
  }), [])

  useEffect(() => {
    const container = containerRef.current
    let experience

    try {
      experience = new SolarExperience(container, {
        onReady: () => callbacksRef.current.onReady?.(),
        onStats: (stats) => callbacksRef.current.onStats?.(stats),
        onError: (message) => callbacksRef.current.onError?.(message),
        onErupt: () => callbacksRef.current.onErupt?.(),
      })
      experienceRef.current = experience
      experience.setPaused(callbacksRef.current.paused)
      experience.start()
    } catch (error) {
      callbacksRef.current.onError?.(error instanceof Error ? error.message : 'WebGL ne peut pas être initialisé.')
    }

    return () => {
      experience?.dispose()
      if (experienceRef.current === experience) experienceRef.current = null
    }
  }, [attempt])

  useEffect(() => {
    experienceRef.current?.setPaused(paused)
  }, [paused, attempt])

  return <div className="solar-canvas" ref={containerRef} />
})

export default SolarCanvas
