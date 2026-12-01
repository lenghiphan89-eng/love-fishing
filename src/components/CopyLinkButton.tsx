import { useEffect, useRef, useState } from 'react'
import './copyLinkButton.css'

export function CopyLinkButton({value,onError}:{value:string;onError:()=>void}){
  const [copied,setCopied]=useState(false)
  const resetTimer=useRef<number|undefined>(undefined)

  useEffect(()=>()=>window.clearTimeout(resetTimer.current),[])

  const copy=async()=>{
    try{
      if(!navigator.clipboard)throw new Error('CLIPBOARD_UNAVAILABLE')
      await navigator.clipboard.writeText(value)
      setCopied(true)
      window.clearTimeout(resetTimer.current)
      resetTimer.current=window.setTimeout(()=>setCopied(false),2000)
    }catch{onError()}
  }

  return <button type="button" className={`ghost copy-link-button ${copied?'copied':''}`} onClick={copy} disabled={copied} aria-live="polite">
    {copied?'✓ Đã sao chép!':'Sao chép link'}
  </button>
}
