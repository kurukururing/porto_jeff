'use client'

// Runs while <head> is parsed, before first paint: immersive = motion allowed and WebGL2 available.
const FLAG = `try{if(!matchMedia('(prefers-reduced-motion: reduce)').matches){var g=document.createElement('canvas').getContext('webgl2');if(g){document.documentElement.setAttribute('data-immersive','');var l=g.getExtension('WEBGL_lose_context');l&&l.loseContext()}}}catch(e){}`

// text/javascript on the server so it runs during parsing; text/plain on the client so React does not warn about rendering a script.
export function ImmersiveFlag() {
  return <script type={typeof window === 'undefined' ? 'text/javascript' : 'text/plain'} suppressHydrationWarning dangerouslySetInnerHTML={{ __html: FLAG }} />
}
