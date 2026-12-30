import { Dispatch } from "react"
import { SetStateAction, useCallback, useEffect, useRef, useState } from "react"
import styles from "./Progress.module.css"
import PlayIcon from "../../Icons/play"
import PauseIcon from "../../Icons/pause"

const duration = process.env.NEXT_PUBLIC_PROGRESS_TIME ? parseInt(process.env.NEXT_PUBLIC_PROGRESS_TIME, 10) : 50

const Progress = ({
  className,
  comparisons,
  setFadeIn,
  setToDisplay,
}: {
  className: string
  comparisons: string[]
  setFadeIn: Dispatch<SetStateAction<boolean>>
  setToDisplay: Dispatch<SetStateAction<number>>
}) => {
  const [paused, setPaused] = useState(false)
  const [progress, setProgress] = useState(0)

  const displayedTimeoutRef = useRef<NodeJS.Timeout>(undefined)
  const fadeInTimeoutRef = useRef<NodeJS.Timeout>(undefined)

  const updateWithTimeout = useCallback(() => {
    setProgress((value) => value + 1)
    // eslint-disable-next-line react-hooks/immutability
    displayedTimeoutRef.current = setTimeout(updateWithTimeout, duration)
  }, [])

  useEffect(() => {
    if (paused) {
      if (displayedTimeoutRef.current) {
        clearTimeout(displayedTimeoutRef.current)
      }

      if (fadeInTimeoutRef.current) {
        clearTimeout(fadeInTimeoutRef.current)
      }
    } else {
      displayedTimeoutRef.current = setTimeout(updateWithTimeout, duration)
    }
  }, [paused])

  useEffect(() => {
    if (progress > 99) {
      clearTimeout(displayedTimeoutRef.current)
      setFadeIn(true)
      fadeInTimeoutRef.current = setTimeout(() => {
        setFadeIn(false)
        setToDisplay((value) => (value + 1) % comparisons.length)
        setProgress(0)
        setTimeout(updateWithTimeout, 1000)
      }, 1000)

      return () => {
        if (fadeInTimeoutRef.current) {
          clearTimeout(fadeInTimeoutRef.current)
        }
      }
    }
  }, [progress])

  useEffect(() => {
    // eslint-disable-next-line react-hooks/set-state-in-effect
    setProgress(0)
    updateWithTimeout()

    return () => {
      if (displayedTimeoutRef.current) {
        clearTimeout(displayedTimeoutRef.current)
      }
    }
  }, [comparisons])

  return (
    <>
      <div
        aria-hidden='true'
        className={className}
        style={{
          background: `conic-gradient(var(--primary-50) ${progress}%, transparent 0), radial-gradient(closest-side, white 59%, #FDE39C 60% 84%, transparent 85% 100%)`,
        }}>
        <progress value={progress} className={styles.progress} max={100}>
          {progress}%
        </progress>
      </div>
      <button title={paused ? "Play" : "Pause"} className={styles.button} onClick={() => setPaused(!paused)}>
        {paused ? <PlayIcon /> : <PauseIcon />}
      </button>
    </>
  )
}

export default Progress
