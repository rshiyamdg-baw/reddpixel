import React, { useRef, useState, useEffect } from 'react'
import gsap from 'gsap'
import { useGSAP } from '@gsap/react'
import { useExperience, MODES } from '../../stores/useExperience'

// --- THE GRAND ARCHIVES ---
const SHOWCASES = [
  {
    id: 'web',
    title: "DIGITAL REALMS",
    subtitle: "Web Architecture",
    colorHex: "#dc2626", 
    projects: [
      {
        subId: 'redpixel',
        name: "Redpixel",
        desc: "A high-end, scroll-based 3D portfolio featuring complex camera animations and custom WebGL shaders. Engineered for absolute zero-compromise native mobile performance.",
        cover: "/images/project1.jpg",
        gallery: ["/images/project1.jpg", "/images/project2.jpg", "/images/project3.jpg"],
        hasLink: true
      },
      {
        subId: 'alphatrade',
        name: "AlphaTrade",
        desc: "High-frequency financial web platform designed with rigorous state management and zero-latency data visualization.",
        cover: "/images/project3.jpg",
        gallery: ["/images/project3.jpg", "/images/project1.jpg"],
        hasLink: true
      }
    ]
  },
  {
    id: 'vfx',
    title: "VISUAL ALCHEMY",
    subtitle: "3D & Motion",
    colorHex: "#3b82f6", 
    projects: [
      {
        subId: 'indiegame',
        name: "Indie Protocol",
        desc: "Experimental logic and procedural generation for an indie game concept. Focus on tight render loops and optimized draw calls.",
        cover: "/images/project2.jpg",
        gallery: ["/images/project2.jpg", "/images/project3.jpg"],
        hasLink: false
      },
      {
        subId: 'logomotion',
        name: "Freelance VFX",
        desc: "Logomotion, complex procedural geometry, and particle systems baked down for real-time web deployment.",
        cover: "/images/project1.jpg",
        gallery: ["/images/project1.jpg", "/images/project2.jpg"],
        hasLink: false
      }
    ]
  },
  {
    id: 'kinetic',
    title: "KINETIC FORGING",
    subtitle: "Physical & Radio",
    colorHex: "#f59e0b", 
    projects: [
      {
        subId: 'networking',
        name: "Tower Networks",
        desc: "Deployment and engineering of radio tower networking systems and electric field mapping.",
        cover: "/images/project3.jpg",
        gallery: ["/images/project3.jpg", "/images/project1.jpg"],
        hasLink: false
      },
      {
        subId: 'oroosi',
        name: "Procedural Oroosi",
        desc: "Recreating traditional Persian Oroosi stained-glass patterns as procedural textures in Houdini, utilizing complex domain math.",
        cover: "/images/project2.jpg",
        gallery: ["/images/project2.jpg", "/images/project3.jpg"],
        hasLink: false
      }
    ]
  }
]

// The Spinning Artifact
const PersianNode = ({ colorHex, isActive }: { colorHex: string, isActive: boolean }) => {
  const nodeRef = useRef<HTMLDivElement>(null)

  useGSAP(() => {
    if (isActive) {
      gsap.to(nodeRef.current, { rotation: 360, duration: 6, repeat: -1, ease: "linear", overwrite: "auto" })
    } else {
      gsap.to(nodeRef.current, { rotation: 0, duration: 1, ease: "power3.out", overwrite: "auto" })
    }
  }, { dependencies: [isActive] })

  return (
    <div ref={nodeRef} className="relative flex items-center justify-center w-5 h-5 z-20 flex-shrink-0 pointer-events-none">
      <div className="absolute inset-0 border transition-all duration-500" 
           style={{ borderColor: colorHex, boxShadow: isActive ? `0 0 15px ${colorHex}` : 'none' }} />
      <div className="absolute inset-1 rotate-45 transition-colors duration-500" 
           style={{ backgroundColor: isActive ? '#fff' : colorHex }} />
    </div>
  )
}

const WorksPhaseUI: React.FC = () => {
  const { currentPhase, mode, isMobile } = useExperience()
  const isExplore = mode === MODES.EXPLORE && currentPhase === 2
  
  const containerRef = useRef<HTMLDivElement>(null)
  const masterTl = useRef<gsap.core.Timeline | null>(null)
  
  const [activeCat, setActiveCat] = useState<string | null>(null)
  const [activeProj, setActiveProj] = useState<string | null>(null)
  const [expandedImage, setExpandedImage] = useState<string | null>(null)

  // SILENCING CHARM: Hide external navigation when lightbox opens
  useEffect(() => {
    if (expandedImage) {
      document.body.classList.add('hide-global-nav');
    } else {
      document.body.classList.remove('hide-global-nav');
    }
  }, [expandedImage]);

  // 1. Root Entrance
  useGSAP(() => {
    gsap.set(containerRef.current, { autoAlpha: 0 })
    
    masterTl.current = gsap.timeline({ paused: true })
      .to(containerRef.current, { autoAlpha: 1, duration: 0.3 })
      .fromTo('.category-wrapper', 
         { autoAlpha: 0, y: 50 }, 
         { autoAlpha: 1, y: 0, duration: 0.8, stagger: 0.1, ease: 'expo.out' },
         "<0.1"
      )
  }, { scope: containerRef })

  useEffect(() => {
    if (!masterTl.current) return;
    if (isExplore) {
       masterTl.current.timeScale(1).play()
    } else {
       masterTl.current.timeScale(2).reverse().then(() => {
          setActiveCat(null)
          setActiveProj(null)
          setExpandedImage(null)
       })
    }
  }, [isExplore])

  // 2. The Diagonal Transfiguration Logic
  useGSAP(() => {
    if (!isExplore && !activeCat) return;

    const t = gsap.timeline({ defaults: { ease: 'expo.inOut', overwrite: 'auto' } }) 
    
    SHOWCASES.forEach(cat => {
      const isThisCatActive = activeCat === cat.id
      const isAnyCatActive = activeCat !== null

      // Category Wrapper Scaling
      if (isThisCatActive) {
        t.to(`.cat-${cat.id}`, { flex: 10, duration: 0.8 }, 0)
        // THE FIX: I removed the invisibility charm! The header stays visible!
      } else if (isAnyCatActive) {
        t.to(`.cat-${cat.id}`, { flex: 0.001, autoAlpha: 0, duration: 0.6 }, 0)
      } else {
        t.to(`.cat-${cat.id}`, { flex: 1, autoAlpha: 1, duration: 0.8 }, 0)
      }

      // Project Clip-Path Morphing
      cat.projects.forEach((proj, idx) => {
         const isThisProjActive = activeProj === proj.subId
         
         const diagonalClip = idx === 0 
            ? 'polygon(0% 0%, 100% 0%, 0% 100%, 0% 100%)' 
            : 'polygon(100% 0%, 100% 100%, 0% 100%, 100% 0%)';
            
         const fullClip = idx === 0 
            ? 'polygon(0% 0%, 100% 0%, 100% 100%, 0% 100%)' 
            : 'polygon(100% 0%, 100% 100%, 0% 100%, 0% 0%)';

         const hiddenClip = idx === 0 
            ? 'polygon(0% 0%, 0% 0%, 0% 0%, 0% 0%)' 
            : 'polygon(100% 100%, 100% 100%, 100% 100%, 100% 100%)';

         if (isThisCatActive) {
             if (isThisProjActive) {
                // Expand to Full Rectangle
                t.to(`.proj-wrapper-${proj.subId}`, { clipPath: fullClip, duration: 0.8, zIndex: 30 }, 0)
                t.to(`.proj-cover-${proj.subId}`, { height: '45%', duration: 0.8 }, 0)
                t.to(`.proj-title-${proj.subId}`, { autoAlpha: 1, y: 0, duration: 0.6, ease: 'power2.out' }, 0.3)
                t.to(`.proj-details-${proj.subId}`, { autoAlpha: 1, y: 0, duration: 0.6, ease: 'power2.out' }, 0.4)
                t.to(`.diagonal-line-${cat.id}`, { autoAlpha: 0, duration: 0.4 }, 0)
             } else if (activeProj !== null) {
                // Hide unselected
                t.to(`.proj-wrapper-${proj.subId}`, { clipPath: hiddenClip, duration: 0.8, zIndex: 10 }, 0)
             } else {
                // Maintain Diagonal Split
                t.to(`.proj-wrapper-${proj.subId}`, { clipPath: diagonalClip, duration: 0.8, zIndex: 20 }, 0)
                t.to(`.proj-cover-${proj.subId}`, { height: '100%', duration: 0.8 }, 0)
                t.to(`.proj-title-${proj.subId}`, { autoAlpha: 0, y: 20, duration: 0.3 }, 0)
                t.to(`.proj-details-${proj.subId}`, { autoAlpha: 0, y: 20, duration: 0.3 }, 0)
                t.to(`.diagonal-line-${cat.id}`, { autoAlpha: 1, duration: 0.6 }, 0.4)
             }
         } else {
             // Reset to Foyer State
             t.to(`.proj-wrapper-${proj.subId}`, { clipPath: diagonalClip, duration: 0.8, zIndex: 20 }, 0)
             t.to(`.proj-cover-${proj.subId}`, { height: '100%', duration: 0.8 }, 0)
             t.to(`.proj-title-${proj.subId}`, { autoAlpha: 0, duration: 0.3 }, 0)
             t.to(`.proj-details-${proj.subId}`, { autoAlpha: 0, duration: 0.3 }, 0)
         }
      })
    })
  }, { scope: containerRef, dependencies: [activeCat, activeProj, isMobile, isExplore] })

  // 3. The Immortal Lightbox
  useGSAP(() => {
    if (expandedImage) {
        gsap.to('.lightbox-modal', { autoAlpha: 1, pointerEvents: 'auto', scale: 1, duration: 0.4, ease: 'expo.out', overwrite: 'auto' })
    } else {
        gsap.to('.lightbox-modal', { autoAlpha: 0, pointerEvents: 'none', scale: 0.98, duration: 0.3, ease: 'power2.in', overwrite: 'auto' })
    }
  }, { scope: containerRef, dependencies: [expandedImage] })

  const handleInteraction = (catId: string, projId?: string) => {
    if (activeCat !== catId) {
       setActiveCat(catId)
       setActiveProj(null)
    } else if (projId) {
       // Only handle opening the project here. Closing is handled explicitly by the Shrink button.
       setActiveProj(projId)
    }
  }

  const handleShrinkCategory = (e: React.MouseEvent) => {
    e.stopPropagation();
    setActiveCat(null);
    setActiveProj(null);
  }

  return (
    <div ref={containerRef} className="fixed inset-0 z-40 pointer-events-none flex items-center justify-center p-4 md:p-8 max-w-[1800px] mx-auto overflow-hidden">
      
      {/* PERSISTENT LIGHTBOX MODAL */}
      <div className="lightbox-modal invisible opacity-0 absolute inset-0 z-[100] flex items-center justify-center bg-[#050000]/95 backdrop-blur-2xl pointer-events-none" 
           onClick={() => setExpandedImage(null)}>
        
        {/* Geometric Close Button */}
        <div className="absolute top-6 right-6 md:top-10 md:right-10 cursor-pointer group p-4" 
             onClick={(e) => { e.stopPropagation(); setExpandedImage(null); }}>
            <div className="relative flex items-center justify-center w-8 h-8 md:w-12 md:h-12">
                <div className="absolute inset-0 rotate-45 border border-white/20 group-hover:border-red-500 transition-colors duration-300" />
                <div className="absolute inset-2 rotate-45 border border-white/10 group-hover:bg-red-500/20 transition-colors duration-300" />
                <span className="text-white font-light text-xl relative z-10 group-hover:scale-110 transition-transform">✕</span>
            </div>
        </div>

        <img src={expandedImage || ''} alt="Expanded Architecture" className="max-w-[90%] max-h-[85%] object-contain shadow-[0_0_80px_rgba(0,0,0,1)] border border-white/5" />
      </div>

      {/* Main Container */}
      <div className={`w-full h-[90vh] md:h-[85vh] flex ${isMobile ? 'flex-col gap-2' : 'flex-row gap-4'} justify-center items-stretch`}>
         
         {SHOWCASES.map((cat) => (
            <div key={cat.id} 
                 className={`category-wrapper cat-${cat.id} flex-1 flex flex-col relative overflow-hidden pointer-events-none border border-white/5 bg-[#030000]/90 backdrop-blur-lg`}>
               
               {/* Foyer Header - NOW REMAINS VISIBLE AND CONTAINS THE EXPLICIT SHRINK BUTTON! */}
               <div className={`cat-header-${cat.id} flex items-center gap-4 p-5 cursor-pointer border-b border-white/5 relative z-40 pointer-events-auto hover:bg-white/5 transition-colors duration-300`}
                    onClick={() => handleInteraction(cat.id)}>
                  
                  <PersianNode colorHex={cat.colorHex} isActive={activeCat === cat.id} />
                  
                  <div className="flex-1">
                     <h2 className="text-sm md:text-xl font-bold tracking-[0.3em] uppercase transition-colors duration-300" style={{ color: cat.colorHex }}>{cat.title}</h2>
                     <p className="text-[9px] md:text-[10px] text-gray-500 tracking-[0.2em] uppercase mt-1">{cat.subtitle}</p>
                  </div>
                  
                  {/* THE EXPLICIT CATEGORY SHRINK BUTTON */}
                  {activeCat === cat.id && (
                     <button 
                        className="ml-auto flex items-center gap-2 md:gap-3 px-3 py-1.5 md:px-4 md:py-2 border border-white/20 hover:border-red-500 bg-black/50 hover:bg-red-500/10 transition-all duration-300 group/close"
                        onClick={handleShrinkCategory}
                     >
                        <span className="hidden md:block text-[10px] md:text-xs font-bold tracking-[0.2em] text-white uppercase group-hover/close:text-red-400">Shrink</span>
                        <div className="relative w-4 h-4 flex items-center justify-center">
                           <div className="absolute inset-0 border border-white/50 rotate-45 group-hover/close:border-red-500 transition-colors" />
                           <span className="text-white text-xs z-10 group-hover/close:text-red-400 transition-colors">✕</span>
                        </div>
                     </button>
                  )}
               </div>

               {/* Project Container (Hosts the Diagonal Split) */}
               <div className="relative flex-1 w-full h-full bg-black overflow-hidden pointer-events-auto">
                   
                   {/* Diagonal Dividing Line */}
                   <div className={`diagonal-line-${cat.id} absolute top-0 right-0 w-[141.4%] h-[2px] origin-top-right rotate-45 z-30 pointer-events-none`} 
                        style={{ backgroundColor: `${cat.colorHex}80` }} />

                   {cat.projects.map((proj, idx) => (
                       <div key={proj.subId} 
                            className={`proj-wrapper-${proj.subId} absolute inset-0 overflow-hidden group/proj bg-[#050505] ${activeProj === proj.subId ? 'cursor-auto' : 'cursor-pointer'}`}
                            onClick={() => {
                                // Prevent closing if already active. Force them to use the explicit Project Shrink button!
                                if (activeProj !== proj.subId) {
                                    handleInteraction(cat.id, proj.subId);
                                }
                            }}
                            style={{ clipPath: idx === 0 ? 'polygon(0% 0%, 100% 0%, 0% 100%, 0% 100%)' : 'polygon(100% 0%, 100% 100%, 0% 100%, 100% 0%)' }}>
                           
                           {/* Cover Area */}
                           <div className={`proj-cover-${proj.subId} absolute top-0 left-0 w-full h-full overflow-hidden`}>
                               <img src={proj.cover} alt={proj.name} className="w-full h-full object-cover opacity-40 group-hover/proj:opacity-80 transition-all duration-700 group-hover/proj:scale-105" />
                               <div className="absolute inset-0 bg-gradient-to-b from-black/80 via-black/20 to-black/90" />
                               
                               {/* Expanding Title Overlay with EXPLICIT PROJECT CLOSE BUTTON */}
                               <div className={`proj-title-${proj.subId} absolute bottom-6 left-6 right-6 opacity-0 translate-y-5 pointer-events-none flex justify-between items-end`}>
                                   <h3 className="text-2xl md:text-4xl font-bold tracking-[0.3em] uppercase text-white drop-shadow-2xl">{proj.name}</h3>
                                   
                                   {/* The Project Shrinking Charm */}
                                   {activeProj === proj.subId && (
                                       <button 
                                           className="pointer-events-auto flex items-center justify-center w-10 h-10 border border-white/20 hover:border-red-500 bg-black/50 hover:bg-red-500/20 text-white/80 hover:text-white transition-all duration-300 rounded-full"
                                           onClick={(e) => {
                                               e.stopPropagation(); 
                                               setActiveProj(null); 
                                           }}
                                           aria-label="Shrink Showcase"
                                       >
                                           <span className="text-xl">✕</span>
                                       </button>
                                   )}
                               </div>
                           </div>

                           {/* Minimalist Details Area */}
                           <div className={`proj-details-${proj.subId} absolute bottom-0 left-0 w-full h-[55%] flex flex-col p-6 md:p-10 opacity-0 translate-y-5 cursor-auto border-t border-white/5`} 
                                onClick={(e) => e.stopPropagation()}>
                               
                               <p className="text-xs md:text-sm text-gray-400 font-light leading-relaxed mb-6 tracking-widest max-w-3xl">{proj.desc}</p>
                               
                               {/* Minimalist Gallery with Magnifier */}
                               <div className="flex gap-4 overflow-x-auto custom-scrollbar pb-4 mb-auto">
                                  {proj.gallery.map((img, i) => (
                                     <div key={i} 
                                          className="relative h-24 md:h-36 w-36 md:w-52 flex-shrink-0 overflow-hidden cursor-zoom-in group/img border border-white/5 bg-black"
                                          onClick={(e) => { e.stopPropagation(); setExpandedImage(img); }}>
                                         <img src={img} alt="gallery" className="w-full h-full object-cover opacity-60 group-hover/img:opacity-100 transition-opacity duration-300" />
                                         
                                         {/* Magnifier Icon */}
                                         <div className="absolute inset-0 flex items-center justify-center opacity-0 group-hover/img:opacity-100 transition-opacity duration-300 bg-black/40 backdrop-blur-sm">
                                             <span className="text-white text-2xl font-light">⚲</span>
                                         </div>
                                     </div>
                                  ))}
                               </div>

                               {/* Sleek Typographic Link */}
                               {proj.hasLink && (
                                  <div className="mt-4">
                                     <button className="group relative text-xs md:text-sm font-bold tracking-[0.4em] uppercase transition-colors"
                                             style={{ color: cat.colorHex }}>
                                        Launch Architecture
                                        {/* Expanding Underline */}
                                        <span className="absolute -bottom-2 left-0 w-full h-[1px] origin-left scale-x-0 group-hover:scale-x-100 transition-transform duration-500 ease-out" 
                                              style={{ backgroundColor: cat.colorHex }} />
                                     </button>
                                  </div>
                               )}
                           </div>
                       </div>
                   ))}
               </div>
            </div>
         ))}
      </div>
    </div>
  )
}

export default WorksPhaseUI