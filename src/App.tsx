import React, { useEffect, useState } from 'react'
import { useDetectGPU, useProgress } from '@react-three/drei'
import { useExperience } from './stores/useExperience'
import Experience from './world/Experience'
import Layout from './ui/Layout'

const LoadingScreen: React.FC<{ isGpuReady: boolean }> = ({ isGpuReady }) => {
  const { progress, active, total } = useProgress()
  
  const [isFullyLoaded, setIsFullyLoaded] = useState(false)
  const [isHidden, setIsHidden] = useState(false)
  
  // Tracks if the Three.js loaders have actually started grabbing files
  const [hasStarted, setHasStarted] = useState(false)

  // 1. The Failsafe (Never trap the user indefinitely)
  useEffect(() => {
    const failsafe = setTimeout(() => {
      setIsFullyLoaded(true)
      setTimeout(() => setIsHidden(true), 1000)
    }, 8000) // 8 Seconds maximum absolute time
    return () => clearTimeout(failsafe)
  }, [])

  // 2. The Ironclad Loading Logic
  useEffect(() => {
    if (!isGpuReady) return;

    // Mark as started once we actually have files in the queue
    if (total > 0 && !hasStarted) {
      setHasStarted(true)
    }

    let compileTimer: NodeJS.Timeout;

    // If we have started, progress is 100%, and no loaders are currently active
    if (hasStarted && progress === 100 && !active) {
      // THE FIX: Wait 2 full seconds for mobile GPUs to compile shaders and paint the canvas!
      compileTimer = setTimeout(() => {
        setIsFullyLoaded(true)
        setTimeout(() => setIsHidden(true), 1000)
      }, 2000)
    }

    // If 'active' becomes true again, or progress drops, this cleans up the timer and waits
    return () => clearTimeout(compileTimer)
  }, [isGpuReady, hasStarted, progress, active, total])

  if (isHidden) return null;

  // Prevent the "100 -> 0" flash by forcing 0 until it actually starts
  const displayProgress = hasStarted ? Math.round(progress) : 0;

  return (
    <div 
      className={`fixed inset-0 z-50 flex flex-col items-center justify-center bg-[#050505] transition-opacity duration-1000 ease-in-out ${
        isFullyLoaded ? 'opacity-0 pointer-events-none' : 'opacity-100 pointer-events-auto'
      }`}
    >
      <div className="relative flex h-16 w-16 animate-[spin_4s_linear_infinite] items-center justify-center">
          <div className="absolute inset-0 rotate-45 border border-red-500/40" />
          <div className="absolute inset-0 border border-red-500/40" />
          <div className="h-3 w-3 animate-pulse bg-red-600 shadow-[0_0_20px_rgba(220,38,38,1)]" />
      </div>
      
      <p className="mt-8 animate-pulse font-mono text-[10px] uppercase tracking-[0.4em] text-red-500/80">
        Initializing Architecture... {displayProgress}%
      </p>
    </div>
  )
}

const App: React.FC = () => {
  // @ts-ignore
  const GPUTier = useDetectGPU() 
  const setHardwareProfile = useExperience((state) => state.setHardwareProfile)
  
  const [isGpuReady, setIsGpuReady] = useState<boolean>(false)

  useEffect(() => {
    if (GPUTier) {
      const isMobile = GPUTier.isMobile === true || window.innerWidth < 768;
      const isWeak = isMobile || (typeof GPUTier.tier === 'number' && GPUTier.tier <= 1);
      
      setHardwareProfile(isMobile, isWeak)
      setIsGpuReady(true) 
    }
  }, [GPUTier, setHardwareProfile])

  return (
    <>
      <LoadingScreen isGpuReady={isGpuReady} />
      
      {/* We wait to mount the Experience until we know if we need the Mobile or Desktop models */}
      {isGpuReady && (
        <>
          <Experience />
          <Layout />
        </>
      )}
    </>
  )
}

export default App