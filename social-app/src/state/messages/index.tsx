import {type ReactNode} from 'react'

/**
 * Proprietary Treemy builds remove all Chat (`chat.bsky.*`) background polling and
 * messaging event buses.
 */
export function MessagesProvider({children}: {children: ReactNode}) {
  return <>{children}</>
}
