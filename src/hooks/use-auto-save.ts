"use client"

import { useState, useRef, useCallback } from "react"
import { useDebouncedCallback } from "use-debounce"
import { updateEntry, updateProfile } from "@/lib/actions/tracker"

export type SaveStatus = "idle" | "saving" | "saved" | "error"

export function useAutoSave(entryId: string, profileId: string) {
  const [saveStatus, setSaveStatus] = useState<SaveStatus>("idle")
  const [isDirty, setIsDirty] = useState(false)
  const savedTimerRef = useRef<ReturnType<typeof setTimeout> | null>(null)
  const pendingCountRef = useRef(0)

  const clearSavedTimer = useCallback(() => {
    if (savedTimerRef.current) {
      clearTimeout(savedTimerRef.current)
      savedTimerRef.current = null
    }
  }, [])

  const markSaved = useCallback(() => {
    pendingCountRef.current = Math.max(0, pendingCountRef.current - 1)
    if (pendingCountRef.current === 0) {
      setSaveStatus("saved")
      setIsDirty(false)
      clearSavedTimer()
      savedTimerRef.current = setTimeout(() => {
        setSaveStatus("idle")
      }, 2000)
    }
  }, [clearSavedTimer])

  const doSaveField = useDebouncedCallback(
    async (field: string, value: unknown) => {
      setSaveStatus("saving")
      try {
        await updateEntry(entryId, field, value)
        markSaved()
      } catch {
        pendingCountRef.current = Math.max(0, pendingCountRef.current - 1)
        setSaveStatus("error")
      }
    },
    800
  )

  const doSaveProfile = useDebouncedCallback(
    async (field: string, value: unknown) => {
      setSaveStatus("saving")
      try {
        await updateProfile(profileId, { [field]: value })
        markSaved()
      } catch {
        pendingCountRef.current = Math.max(0, pendingCountRef.current - 1)
        setSaveStatus("error")
      }
    },
    800
  )

  const saveField = useCallback(
    (field: string, value: unknown) => {
      setIsDirty(true)
      pendingCountRef.current++
      doSaveField(field, value)
    },
    [doSaveField]
  )

  const saveProfile = useCallback(
    (field: string, value: unknown) => {
      setIsDirty(true)
      pendingCountRef.current++
      doSaveProfile(field, value)
    },
    [doSaveProfile]
  )

  const flushAll = useCallback(() => {
    doSaveField.flush()
    doSaveProfile.flush()
  }, [doSaveField, doSaveProfile])

  return { saveField, saveProfile, saveStatus, isDirty, flushAll }
}
