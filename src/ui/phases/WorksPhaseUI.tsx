import React, { useRef, useState, useEffect } from 'react'
import gsap from 'gsap'
import { useGSAP } from '@gsap/react'
import { useExperience, MODES } from '../../stores/useExperience'

// --- THE GRAND ARCHIVES ---

// 1. The Media Types
type MediaType = 'image' | 'video';

interface MediaItem {
  type: MediaType;
  src: string;
}

// 2. The Project Blueprint
interface Project {
  subId: string;
  name: string;
  desc: string;
  cover: string;
  gallery: MediaItem[]; 
  hasLink: boolean;
  link?: string;
}

// 3. The Category Blueprint
interface ShowcaseCategory {
  id: string;
  title: string;
  subtitle: string;
  colorHex: string;
  bgPattern: string;
  projects: Project[];
}

// 4. The Fully Transfigured Data
const SHOWCASES: ShowcaseCategory[] = [
  {
    id: 'web',
    title: "DIGITAL REALMS",
    subtitle: "Web Architecture",
    colorHex: "#dc2626",
    bgPattern: "", 
    projects: [
      {
        subId: 'alphatradezone',
        name: "AlphaTradeZone",
        desc: "High-frequency financial web platform designed with rigorous state management and zero-latency data visualization.",
        cover: "/images/project1.jpg", 
        gallery: [
          { type: 'image', src: "/images/project1.jpg" },
          { type: 'image', src: "/images/atz/2.jpg" },
          { type: 'image', src: "/images/atz/3.jpg" },
          { type: 'image', src: "/images/atz/4.jpg" }
        ],
        hasLink: true,
        link: "https://rshiya.github.io/atz-land/" 
      },
      {
        subId: 'Architect',
        name: "3D Architect",
        desc: "A high-end, scroll-based 3D portfolio featuring complex camera and mesh animations and custom WebGL shaders.",
        cover: "/images/3Darchitect/1.jpg", 
        gallery: [
          { type: 'image', src: "/images/project2.jpg" },
          { type: 'image', src: "/images/3Darchitect/3.jpg" },
          { type: 'image', src: "/images/3Darchitect/4.jpg" },
          { type: 'image', src: "/images/3Darchitect/5.jpg" }
        ],
        hasLink: true,
        link: "https://r3dpixelstudio.github.io/itsaboutasal/"
      }
    ]
  },
  {
    id: 'vfx',
    title: "VISUAL ALCHEMY",
    subtitle: "3D & Motion",
    colorHex: "#3b82f6", 
    bgPattern: "", 
    projects: [
      {
        subId: 'indiegame',
        name: "Indie Protocol",
        desc: "Experimental logic and procedural generation for an indie game concept. Focus on tight render loops and optimized draw calls.",
        cover: "/images/vfx/vfx-1.jpg", 
        gallery: [
          { type: 'image', src: "/images/vfx/Artboard2.jpg" },
          { type: 'image', src: "/images/project3.jpg" }
        ],
        hasLink: false
      },
      {
        subId: 'logomotion',
        name: "Freelance VFX and CG",
        desc: "Logomotion, Presentation material, and particle systems baked down for real-time web deployment or in video format.",
        cover: "/images/vfx/vfx-2.jpg", 
        gallery: [
          { type: 'image', src: "/images/project1.jpg" },
          { type: 'video', src: "/videos/sample.mp4" } // The Video Charm!
        ],
        hasLink: false
      }
    ]
  },
  {
    id: 'kinetic',
    title: "KINETIC FORGING",
    subtitle: "Physical & Radio",
    colorHex: "#f59e0b", 
    bgPattern: "", 
    projects: [
      {
        subId: 'networking',
        name: "Tower Networks",
        desc: "Deployment and engineering of radio tower networking systems and electric field mapping.",
        cover: "/images/highVoltage and altitude/hva-1.jpg", 
        gallery: [
          { type: 'image', src: "/images/project3.jpg" },
          { type: 'image', src: "/images/project1.jpg" }
        ],
        hasLink: false
      },
      {
        subId: 'oroosi',
        name: "Procedural Oroosi",
        desc: "Recreating traditional Persian Oroosi stained-glass patterns as procedural textures in Houdini, utilizing complex domain math.",
        cover: "/images/highVoltage and altitude/hva-2.jpg", 
        gallery: [
          { type: 'image', src: "/images/project2.jpg" },
          { type: 'image', src: "/images/project3.jpg" }
        ],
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
  
  // FIX: We now use expandedMedia instead of expandedImage
  const [expandedMedia, setExpandedMedia] = useState<MediaItem | null>(null)
  
  const pendingProjTimer = useRef<ReturnType<typeof setTimeout> | null>(null)

  // Silencing Charm
  useEffect(() => {
    if (activeCat !== null || expandedMedia !== null) {
      document.body.classList.add('hide-global-nav');
    } else {
      document.body.classList.remove('hide-global-nav');
    }
  }, [activeCat, expandedMedia]);

  useEffect(() => {
    return () => {
      if (pendingProjTimer.current) clearTimeout(pendingProjTimer.current);
    }
  }, []);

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
          setExpandedMedia(null)
       })
    }
  }, [isExplore])

  // 2. FOYER DOORS & CATEGORY EXPANSION
  useGSAP(() => {
    if (!isExplore && !activeCat) return;

    const t = gsap.timeline({ defaults: { ease: 'expo.inOut', overwrite: 'auto' } }) 
    
    SHOWCASES.forEach(cat => {
      if (activeCat === cat.id) {
        t.to(`.cat-${cat.id}`, { flex: 10, duration: 0.8 }, 0)
        t.to(`.door-left-${cat.id}`, { xPercent: -30, autoAlpha: 0, duration: 0.6 }, 0)
        t.to(`.door-right-${cat.id}`, { xPercent: 30, autoAlpha: 0, duration: 0.6 }, 0)
        t.to(`.inner-projects-${cat.id}`, { autoAlpha: 1, duration: 0.6 }, 0.2)
      } else if (activeCat !== null) {
        t.to(`.cat-${cat.id}`, { flex: 0.001, autoAlpha: 0, duration: 0.6 }, 0)
      } else {
        t.to(`.cat-${cat.id}`, { flex: 1, autoAlpha: 1, duration: 0.8 }, 0)
        t.to(`.door-left-${cat.id}`, { xPercent: 0, autoAlpha: 1, duration: 0.6 }, 0.2)
        t.to(`.door-right-${cat.id}`, { xPercent: 0, autoAlpha: 1, duration: 0.6 }, 0.2)
        t.to(`.inner-projects-${cat.id}`, { autoAlpha: 0, duration: 0.3 }, 0)
      }
    })
  }, { scope: containerRef, dependencies: [activeCat, isMobile, isExplore] })

  // 3. INNER PROJECT DIAGONAL MORPHING 
  useGSAP(() => {
    const t = gsap.timeline({ defaults: { ease: 'expo.inOut', overwrite: 'auto' } }) 
    
    SHOWCASES.forEach(cat => {
      const isThisCatActive = activeCat === cat.id;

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

           if (isThisCatActive && isThisProjActive) {
              t.to(`.proj-wrapper-${proj.subId}`, { clipPath: fullClip, duration: 0.8, zIndex: 30 }, 0)
              t.to(`.proj-cover-${proj.subId}`, { height: '45%', duration: 0.8 }, 0)
              t.to(`.proj-title-${proj.subId}`, { autoAlpha: 1, y: 0, duration: 0.6, ease: 'power2.out' }, 0.3)
              t.to(`.proj-details-${proj.subId}`, { autoAlpha: 1, y: 0, duration: 0.6, ease: 'power2.out' }, 0.4)
              t.to(`.diagonal-line-${cat.id}`, { autoAlpha: 0, duration: 0.4 }, 0)
           } else if (isThisCatActive && activeProj !== null) {
              t.to(`.proj-wrapper-${proj.subId}`, { clipPath: hiddenClip, duration: 0.8, zIndex: 10 }, 0)
           } else {
              t.to(`.proj-wrapper-${proj.subId}`, { clipPath: diagonalClip, duration: 0.8, zIndex: 20 }, 0)
              t.to(`.proj-cover-${proj.subId}`, { height: '100%', duration: 0.8 }, 0)
              t.to(`.proj-title-${proj.subId}`, { autoAlpha: 0, y: 20, duration: 0.3 }, 0)
              t.to(`.proj-details-${proj.subId}`, { autoAlpha: 0, y: 20, duration: 0.3 }, 0)
              t.to(`.diagonal-line-${cat.id}`, { autoAlpha: 1, duration: 0.6 }, 0.4)
           }
      })
    })
  }, { scope: containerRef, dependencies: [activeProj, activeCat, isMobile] })

  // 4. The Immortal Lightbox
  useGSAP(() => {
    if (expandedMedia) {
        gsap.to('.lightbox-modal', { autoAlpha: 1, pointerEvents: 'auto', scale: 1, duration: 0.4, ease: 'expo.out', overwrite: 'auto' })
    } else {
        gsap.to('.lightbox-modal', { autoAlpha: 0, pointerEvents: 'none', scale: 0.98, duration: 0.3, ease: 'power2.in', overwrite: 'auto' })
    }
  }, { scope: containerRef, dependencies: [expandedMedia] })


  const handleDoorClick = (catId: string, projId: string, e: React.MouseEvent) => {
    e.stopPropagation();
    if (activeCat !== catId) {
        setActiveCat(catId);
        setActiveProj(null); 
        if (pendingProjTimer.current) clearTimeout(pendingProjTimer.current);
        
        pendingProjTimer.current = setTimeout(() => {
            setActiveProj(projId);
        }, 800);
    }
  }

  const handleCatHeaderClick = (catId: string) => {
    if (pendingProjTimer.current) clearTimeout(pendingProjTimer.current);
    if (activeCat !== catId) {
       setActiveCat(catId)
       setActiveProj(null)
    }
  }

  const handleProjClick = (subId: string) => {
    if (pendingProjTimer.current) clearTimeout(pendingProjTimer.current);
    setActiveProj(activeProj === subId ? null : subId)
  }

  const handleShrinkCategory = (e: React.MouseEvent) => {
    e.stopPropagation();
    if (pendingProjTimer.current) clearTimeout(pendingProjTimer.current);
    setActiveCat(null);
    setActiveProj(null);
  }

  return (
    <div ref={containerRef} className="fixed inset-0 z-40 pointer-events-none flex items-center justify-center p-4 md:p-8 max-w-[1800px] mx-auto overflow-hidden">
      
      {/* PERSISTENT LIGHTBOX MODAL WITH VIDEO SUPPORT */}
      <div className="lightbox-modal invisible opacity-0 absolute inset-0 z-[100] flex items-center justify-center bg-[#050000]/95 backdrop-blur-2xl pointer-events-none" 
           onClick={() => setExpandedMedia(null)}>
        
        <div className="absolute top-6 right-6 md:top-10 md:right-10 cursor-pointer group p-4 z-50" 
             onClick={(e) => { e.stopPropagation(); setExpandedMedia(null); }}>
            <div className="relative flex items-center justify-center w-8 h-8 md:w-12 md:h-12">
                <div className="absolute inset-0 rotate-45 border border-white/20 group-hover:border-red-500 transition-colors duration-300" />
                <div className="absolute inset-2 rotate-45 border border-white/10 group-hover:bg-red-500/20 transition-colors duration-300" />
                <span className="text-white font-light text-xl relative z-10 group-hover:scale-110 transition-transform">✕</span>
            </div>
        </div>

        {expandedMedia?.type === 'video' ? (
             <video 
                src={expandedMedia.src} 
                controls 
                autoPlay 
                playsInline
                className="max-w-[90%] max-h-[85%] object-contain shadow-[0_0_80px_rgba(0,0,0,1)] border border-white/5" 
                onClick={(e) => e.stopPropagation()} 
             />
        ) : (
             <img 
                src={expandedMedia?.src || ''} 
                alt="Expanded Architecture" 
                className="max-w-[90%] max-h-[85%] object-contain shadow-[0_0_80px_rgba(0,0,0,1)] border border-white/5" 
             />
        )}
      </div>

      {/* Main Container */}
      <div className={`w-full h-[90vh] md:h-[85vh] flex ${isMobile ? 'flex-col gap-2' : 'flex-row gap-4'} justify-center items-stretch`}>
         
         {SHOWCASES.map((cat) => (
            <div key={cat.id} 
                 className={`category-wrapper cat-${cat.id} flex-1 flex flex-col relative overflow-hidden pointer-events-none border border-white/5 bg-[#030000]/90 backdrop-blur-lg`}>
               
               {/* THE BACKGROUND PERSIAN PATTERN */}
               {cat.bgPattern && (
                  <div className="absolute inset-0 z-0 opacity-[0.03] pointer-events-none mix-blend-screen"
                       style={{ backgroundImage: `url(${cat.bgPattern})`, backgroundSize: 'cover', backgroundPosition: 'center' }} />
               )}

               {/* Foyer Header */}
               <div className={`cat-header-${cat.id} flex items-center gap-4 p-5 cursor-pointer border-b border-white/5 relative z-40 pointer-events-auto hover:bg-white/5 transition-colors duration-300`}
                    onClick={() => handleCatHeaderClick(cat.id)}>
                  
                  <PersianNode colorHex={cat.colorHex} isActive={activeCat === cat.id} />
                  
                  <div className="flex-1">
                     <h2 className="text-sm md:text-xl font-bold tracking-[0.3em] uppercase transition-colors duration-300" style={{ color: cat.colorHex }}>{cat.title}</h2>
                     <p className="text-[9px] md:text-[10px] text-gray-500 tracking-[0.2em] uppercase mt-1">{cat.subtitle}</p>
                  </div>
                  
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

               {/* LEVEL 0: The Parting Doors */}
               <div className="absolute inset-0 top-[70px] z-20 pointer-events-none overflow-hidden">
                  <div className={`door-left-${cat.id} absolute inset-0 z-0 bg-black pointer-events-auto cursor-pointer group`} 
                       style={{ clipPath: 'polygon(0 0, 100% 0, 0 100%)' }}
                       onClick={(e) => handleDoorClick(cat.id, cat.projects[0].subId, e)}>
                     <img src={cat.projects[0].cover} alt="preview 1" className="w-full h-full object-cover opacity-40 group-hover:opacity-80 transition-all duration-700 group-hover:scale-105" />
                     <div className="absolute inset-0 bg-gradient-to-br from-black/80 to-transparent" />
                  </div>
                  
                  <div className={`door-right-${cat.id} absolute inset-0 z-0 bg-black pointer-events-auto cursor-pointer group`} 
                       style={{ clipPath: 'polygon(100% 100%, 100% 0, 0 100%)' }}
                       onClick={(e) => handleDoorClick(cat.id, cat.projects[1].subId, e)}>
                     <img src={cat.projects[1].cover} alt="preview 2" className="w-full h-full object-cover opacity-40 group-hover:opacity-80 transition-all duration-700 group-hover:scale-105" />
                     <div className="absolute inset-0 bg-gradient-to-tl from-black/80 to-transparent" />
                  </div>
                  
                  <div className="absolute top-0 right-0 w-[141.4%] h-[1px] origin-top-right rotate-45 z-10" style={{ backgroundColor: `${cat.colorHex}40` }} />
               </div>

               {/* LEVEL 1: Inner Projects Area */}
               <div className={`inner-projects-${cat.id} absolute inset-0 top-[70px] z-10 opacity-0 flex ${isMobile ? 'flex-col' : 'flex-row'} p-4 gap-4 pointer-events-auto`}>
                  
                  {cat.projects.map((proj, idx) => (
                       <div key={proj.subId} 
                            className={`proj-wrapper-${proj.subId} absolute inset-0 overflow-hidden group/proj bg-[#050505] ${activeProj === proj.subId ? 'cursor-auto' : 'cursor-pointer'}`}
                            onClick={() => {
                                if (activeProj !== proj.subId) {
                                    handleProjClick(proj.subId);
                                }
                            }}
                            style={{ clipPath: idx === 0 ? 'polygon(0% 0%, 100% 0%, 0% 100%, 0% 100%)' : 'polygon(100% 0%, 100% 100%, 0% 100%, 100% 0%)' }}>
                           
                           {/* Cover Area */}
                           <div className={`proj-cover-${proj.subId} absolute top-0 left-0 w-full h-full overflow-hidden`}>
                               <img src={proj.cover} alt={proj.name} className="w-full h-full object-cover opacity-40 group-hover/proj:opacity-80 transition-all duration-700 group-hover/proj:scale-105" />
                               <div className="absolute inset-0 bg-gradient-to-b from-black/80 via-black/20 to-black/90" />
                               
                               <div className={`proj-title-${proj.subId} absolute bottom-6 left-6 right-6 opacity-0 translate-y-5 pointer-events-none flex justify-between items-end`}>
                                   <h3 className="text-2xl md:text-4xl font-bold tracking-[0.3em] uppercase text-white drop-shadow-2xl">{proj.name}</h3>
                                   
                                  
                                   {activeProj === proj.subId && (
                                       <button 
                                           className="pointer-events-auto flex items-center justify-center w-10 h-10 border border-white/20 hover:border-red-500 bg-black/50 hover:bg-red-500/20 text-white/80 hover:text-white transition-all duration-300 rounded-full"
                                           onClick={handleShrinkCategory}
                                       >
                                           <span className="text-xl">✕</span>
                                       </button>
                                   )}
                               </div>
                           </div>

                           {/* Details Area */}
                           <div className={`proj-details-${proj.subId} absolute bottom-0 left-0 w-full h-[55%] flex flex-col p-6 md:p-10 opacity-0 translate-y-5 cursor-auto border-t border-white/5`} 
                                onClick={(e) => e.stopPropagation()}>
                               
                               <p className="text-xs md:text-sm text-gray-400 font-light leading-relaxed mb-6 tracking-widest max-w-3xl">{proj.desc}</p>
                               
                               {/* 5. FIX: DYNAMIC GALLERY MAPPER */}
                               {/* This now properly uses `media.src` and `media.type` instead of just `img`! */}
                               <div className="flex gap-4 overflow-x-auto custom-scrollbar pb-4 mb-auto">
                                  {proj.gallery.map((media, i) => (
                                     <div key={i} 
                                          className="relative h-24 md:h-36 w-36 md:w-52 flex-shrink-0 overflow-hidden cursor-pointer group/img border border-white/5 bg-black"
                                          onClick={(e) => { e.stopPropagation(); setExpandedMedia(media); }}>
                                         
                                         {media.type === 'video' ? (
                                             <video src={media.src} muted playsInline preload="metadata" className="w-full h-full object-cover opacity-60 group-hover/img:opacity-100 transition-opacity duration-300 pointer-events-none" />
                                         ) : (
                                             <img src={media.src} alt="gallery" className="w-full h-full object-cover opacity-60 group-hover/img:opacity-100 transition-opacity duration-300 pointer-events-none" />
                                         )}
                                         
                                         {media.type === 'video' ? (
                                             <div className="absolute inset-0 flex items-center justify-center pointer-events-none z-10">
                                                 <div className="w-10 h-10 border border-white/40 bg-black/50 backdrop-blur-md rounded-full flex items-center justify-center pl-1 group-hover/img:border-white group-hover/img:scale-110 transition-all duration-500 shadow-xl">
                                                     <span className="text-white text-sm">▶</span>
                                                 </div>
                                             </div>
                                         ) : (
                                             <div className="absolute inset-0 flex items-center justify-center opacity-0 group-hover/img:opacity-100 transition-opacity duration-300 bg-black/40 backdrop-blur-sm pointer-events-none">
                                                 <span className="text-white text-2xl font-light">⚲</span>
                                             </div>
                                         )}
                                     </div>
                                  ))}
                               </div>

                               {proj.hasLink && proj.link && (
                                  <div className="mt-6">
                                     <button 
                                         onClick={(e) => {
                                             e.stopPropagation(); 
                                             window.open(proj.link, '_blank', 'noopener,noreferrer');
                                         }}
                                         className="group relative flex items-center justify-between w-full md:w-auto px-6 py-4 border bg-black/50 overflow-hidden transition-all duration-500"
                                         style={{ borderColor: `${cat.colorHex}40` }}>
                                        
                                        <div className="absolute inset-0 scale-x-0 origin-left group-hover:scale-x-100 transition-transform duration-500 ease-out" 
                                             style={{ backgroundColor: cat.colorHex }} />
                                        
                                        <span className="relative z-10 text-xs md:text-sm font-bold tracking-[0.3em] uppercase text-white group-hover:text-white transition-colors duration-500">
                                           Launch Architecture
                                        </span>
                                        <span className="relative z-10 text-lg text-white group-hover:text-white group-hover:translate-x-2 transition-all duration-500 ml-6">
                                           ↗
                                        </span>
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