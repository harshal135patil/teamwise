import { useState, useEffect, useCallback, RefObject } from "react"

export const useScrollActive =(
  containerRef: RefObject<HTMLUListElement | null>,
  deps: any[] = [] // extra dependencies like messages etc.
)=> {
  const [isScrollActive, setIsScrollActive] = useState(false)

  const checkScrollActive = useCallback(() => {
    if (containerRef.current) {
      const { scrollHeight, clientHeight } = containerRef.current
      setIsScrollActive(scrollHeight > clientHeight)
    }
  }, [containerRef])

  // run on mount + whenever deps change
  useEffect(() => {
    checkScrollActive()
  }, [checkScrollActive, ...deps])

  // also run on window resize
  useEffect(() => {
    window.addEventListener("resize", checkScrollActive)
    return () => window.removeEventListener("resize", checkScrollActive)
  }, [checkScrollActive])

  return isScrollActive
}

export default useScrollActive