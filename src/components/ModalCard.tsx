import type { ReactNode } from 'react'
export function ModalCard({children,className=''}:{children:ReactNode;className?:string}){return <section className={`paper-card ${className}`}>{children}</section>}
