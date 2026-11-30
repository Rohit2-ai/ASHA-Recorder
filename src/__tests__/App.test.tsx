import '@testing-library/jest-dom/vitest'
import { fireEvent, render, screen } from '@testing-library/react'
import { beforeEach, describe, expect, it } from 'vitest'
import App from '../App'

describe('ASHA Voice Record App (Redesigned Guided Flow)', () => {
  beforeEach(() => {
    window.localStorage.clear()
  })

  it('renders redesigned Home screen with 4 nav tabs, language selector, summary tiles, and privacy note', () => {
    render(<App />)
    expect(screen.getByText('ASHA Voice Record')).toBeInTheDocument()
    expect(screen.getByText("Today's Visits")).toBeInTheDocument()
    expect(
      screen.getByText('Privacy: All health data stays on this device only.')
    ).toBeInTheDocument()

    expect(screen.getByRole('button', { name: 'मराठी' })).toBeInTheDocument()
    expect(screen.getByRole('button', { name: 'हिंदी' })).toBeInTheDocument()
    expect(screen.getByRole('button', { name: 'English' })).toBeInTheDocument()
    expect(screen.getByRole('button', { name: 'Auto' })).toBeInTheDocument()

    expect(screen.getByRole('button', { name: 'Home' })).toBeInTheDocument()
    expect(screen.getByRole('button', { name: 'Records' })).toBeInTheDocument()
    expect(screen.getByRole('button', { name: 'Reports' })).toBeInTheDocument()
    expect(screen.getByRole('button', { name: 'Settings' })).toBeInTheDocument()
  })

  it('guides through questions, saves only after confirmation, flags high BP, and syncs to Uploaded', () => {
    render(<App />)
    fireEvent.click(screen.getByRole('button', { name: 'English' }))

    // Start visit
    fireEvent.click(screen.getByRole('button', { name: /Start Visit/i }))
    expect(screen.getByText('What is the beneficiary name?')).toBeInTheDocument()

    const typed = screen.getByLabelText(/Type answer/i)
    const send = screen.getByRole('button', { name: 'Send' })

    // Volunteer multi-field answer in one turn
    fireEvent.change(typed, {
      target: { value: 'Sunita, female, 28, BP 150 over 100' },
    })
    fireEvent.click(send)

    // Skips gender, age, and jumps straight to pregnancy question
    expect(screen.getByText('Is she pregnant? Yes or no?')).toBeInTheDocument()
    fireEvent.click(screen.getByRole('button', { name: 'Yes / Hoy' }))

    expect(screen.getByText(/How many months pregnant/i)).toBeInTheDocument()
    fireEvent.change(typed, { target: { value: '7' } })
    fireEvent.click(send)

    expect(screen.getByText(/How is iron tablet intake/i)).toBeInTheDocument()
    fireEvent.change(typed, { target: { value: 'goli nahi ghete' } })
    fireEvent.click(send)

    // BP already captured, so goes straight to visitType (with ANC suggested)
    expect(screen.getByText(/Suggested: ANC/i)).toBeInTheDocument()
    fireEvent.change(typed, { target: { value: 'ANC' } })
    fireEvent.click(send)

    expect(screen.getByText(/Is a follow-up visit needed/i)).toBeInTheDocument()
    fireEvent.click(screen.getByRole('button', { name: 'No / Nahi' }))

    expect(screen.getByText(/Any short notes/i)).toBeInTheDocument()
    fireEvent.click(screen.getByRole('button', { name: 'Skip' }))

    // Review screen with Red BP Warning Banner
    expect(
      screen.getByText(
        'Reading above warning limit. Refer for review by a healthcare professional.'
      )
    ).toBeInTheDocument()
    expect(
      screen.getByText(
        /Sunita, Female, age 28, 7 months pregnant, iron tablets irregular, blood pressure 150 over 100, ANC\. Is this correct\?/i
      )
    ).toBeInTheDocument()

    // Confirm & Save
    fireEvent.click(screen.getByRole('button', { name: /Confirm & Save/i }))
    expect(screen.getByText('Record saved on device')).toBeInTheDocument()

    // Today's visit count incremented from 1 to 2
    const todayTile = screen.getByText("Today's Visits").closest('div')
    expect(todayTile).toHaveTextContent('2')

    // Sync Now uploads queued records
    fireEvent.click(screen.getByRole('button', { name: /Sync Now/i }))
    expect(screen.getByText('2 record(s) uploaded')).toBeInTheDocument()
    expect(screen.getAllByText('Uploaded').length).toBeGreaterThanOrEqual(2)
  })

  it('does not save when cancelled before confirmation', () => {
    render(<App />)
    fireEvent.click(screen.getByRole('button', { name: 'English' }))
    fireEvent.click(screen.getByRole('button', { name: /Start Visit/i }))

    const typed = screen.getByLabelText(/Type answer/i)
    fireEvent.change(typed, { target: { value: 'Ramesh' } })
    fireEvent.click(screen.getByRole('button', { name: 'Send' }))
    fireEvent.click(screen.getByRole('button', { name: 'Cancel' }))

    expect(screen.getByText('Visit cancelled without saving')).toBeInTheDocument()
    const todayTile = screen.getByText("Today's Visits").closest('div')
    expect(todayTile).toHaveTextContent('1')
  })

  it('filters records by name and flagged BP, and opens detail view', () => {
    render(<App />)
    fireEvent.click(screen.getByRole('button', { name: 'English' }))
    fireEvent.click(screen.getByRole('button', { name: 'Records' }))

    expect(screen.getByText(/Saved Visit Records \(3\)/i)).toBeInTheDocument()

    fireEvent.click(screen.getByRole('button', { name: /Flagged BP Only/i }))
    expect(screen.getByText(/Saved Visit Records \(1\)/i)).toBeInTheDocument()
    expect(screen.getByText('Kavita Jadhav')).toBeInTheDocument()

    fireEvent.click(screen.getByRole('button', { name: /Kavita Jadhav/i }))
    expect(screen.getByText('Visit Details')).toBeInTheDocument()
    expect(screen.getByText('146 / 94 mmHg')).toBeInTheDocument()
  })

  it('shows live counts and per-beneficiary history on Reports, and offline banner when toggled in Settings', () => {
    render(<App />)
    fireEvent.click(screen.getByRole('button', { name: 'English' }))
    fireEvent.click(screen.getByRole('button', { name: 'Reports' }))

    expect(screen.getByText(/Missed Visits \(1\)/i)).toBeInTheDocument()
    expect(screen.getByText('Per-Beneficiary History')).toBeInTheDocument()

    fireEvent.click(screen.getByRole('button', { name: 'Settings' }))
    fireEvent.click(screen.getByRole('button', { name: 'Switch to Offline' }))
    expect(
      screen.getByText(/You are offline\. Records stay saved safely on this phone\./i)
    ).toBeInTheDocument()
  })
})
