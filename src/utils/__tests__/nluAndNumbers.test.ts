import { describe, expect, it } from 'vitest'
import {
  createInitialConversationState,
  getApplicableSteps,
  processConversationTurn,
} from '../conversationMachine'
import { isAboveBpThreshold, parseYesNo } from '../nluExtractor'
import { normalizeSpokenNumbers } from '../numberNormalizer'
import { buildReviewReadback, buildStepQuestionText } from '../readback'

describe('normalizeSpokenNumbers', () => {
  it('normalizes English spoken BP numbers like "one fifty by hundred"', () => {
    const out = normalizeSpokenNumbers('Her BP is one fifty by hundred')
    expect(out).toContain('150 by 100')
  })

  it('normalizes Marathi and Hindi number words and Devanagari digits', () => {
    expect(normalizeSpokenNumbers('ekse pannas var shambhar')).toContain('150 var 100')
    expect(normalizeSpokenNumbers('एकशे चाळीस बाय नव्वद')).toContain('140 बाय 90')
    expect(normalizeSpokenNumbers('सात महिने')).toContain('7 महिने')
    expect(normalizeSpokenNumbers('१५०/१००')).toBe('150/100')
  })
})

describe('guided conversation state machine branching & validation', () => {
  it('skips pregnancy and iron tablets completely when gender is male', () => {
    let state = createInitialConversationState('en')
    expect(state.step).toBe('name')

    state = processConversationTurn(state, 'Ramesh Kulkarni', { languageMode: 'en' })
    expect(state.step).toBe('gender')

    state = processConversationTurn(state, 'male', { languageMode: 'en' })
    expect(state.step).toBe('age')

    state = processConversationTurn(state, '45', { languageMode: 'en' })
    // Must jump straight to bloodPressure, skipping pregnant/months/iron
    expect(state.step).toBe('bloodPressure')
    expect(getApplicableSteps(state.draft)).not.toContain('pregnant')
    expect(getApplicableSteps(state.draft)).not.toContain('pregnancyMonths')
    expect(getApplicableSteps(state.draft)).not.toContain('ironTablets')

    state = processConversationTurn(state, '130 over 84', { languageMode: 'en' })
    expect(state.step).toBe('visitType')

    state = processConversationTurn(state, 'general', { languageMode: 'en' })
    expect(state.step).toBe('followUpNeeded')

    state = processConversationTurn(state, 'no', { languageMode: 'en' })
    // Follow-up = no skips followUpDate straight to notes
    expect(state.step).toBe('notes')

    state = processConversationTurn(state, 'skip', { languageMode: 'en' })
    expect(state.step).toBe('review')

    const readback = buildReviewReadback(state.draft, 'en')
    expect(readback).not.toContain('pregnant')
    expect(readback).toContain('Is this correct?')
  })

  it('skips pregnancyMonths and ironTablets when female answers no to pregnant', () => {
    let state = createInitialConversationState('en')
    state = processConversationTurn(state, 'Lata', { languageMode: 'en' })
    state = processConversationTurn(state, 'female', { languageMode: 'en' })
    state = processConversationTurn(state, '32', { languageMode: 'en' })
    expect(state.step).toBe('pregnant')

    state = processConversationTurn(state, 'nahi', { languageMode: 'en' })
    expect(state.draft.isPregnant).toBe(false)
    expect(state.step).toBe('bloodPressure')
  })

  it('asks pregnancyMonths and ironTablets when female is pregnant and auto-suggests ANC', () => {
    let state = createInitialConversationState('en')
    state = processConversationTurn(state, 'Sunita', { languageMode: 'en' })
    state = processConversationTurn(state, 'female', { languageMode: 'en' })
    state = processConversationTurn(state, '28', { languageMode: 'en' })
    state = processConversationTurn(state, 'hoy', { languageMode: 'en' })
    expect(state.step).toBe('pregnancyMonths')

    state = processConversationTurn(state, '7', { languageMode: 'en' })
    expect(state.step).toBe('ironTablets')

    state = processConversationTurn(state, 'goli nahi ghete', { languageMode: 'en' })
    expect(state.draft.ironTablets).toBe('irregular')
    expect(state.step).toBe('bloodPressure')

    state = processConversationTurn(state, '150 over 100', { languageMode: 'en' })
    expect(state.step).toBe('visitType')
    expect(isAboveBpThreshold(state.draft.systolic, state.draft.diastolic)).toBe(true)

    const visitPrompt = buildStepQuestionText('visitType', state.draft, 'en')
    expect(visitPrompt).toContain('Suggested: ANC')
  })

  it('extracts multi-field sentences at once and skips answered steps', () => {
    let state = createInitialConversationState('en')
    state = processConversationTurn(state, 'Sunita, female, 28, BP 150 over 100', {
      languageMode: 'en',
    })

    expect(state.draft.beneficiaryName).toBe('Sunita')
    expect(state.draft.gender).toBe('female')
    expect(state.draft.age).toBe(28)
    expect(state.draft.systolic).toBe(150)
    expect(state.draft.diastolic).toBe(100)
    expect(state.step).toBe('pregnant')
  })

  it('validates age/months/BP bounds and opens tap-to-edit after 2 failed attempts', () => {
    let state = createInitialConversationState('en')
    state = processConversationTurn(state, 'Sunita', { languageMode: 'en' })
    state = processConversationTurn(state, 'female', { languageMode: 'en' })
    expect(state.step).toBe('age')

    state = processConversationTurn(state, '180', { languageMode: 'en' })
    expect(state.step).toBe('age')
    expect(state.errorPrompt).toContain('0 and 120')
    expect(state.showTapToEdit).toBe(false)

    state = processConversationTurn(state, '200', { languageMode: 'en' })
    expect(state.step).toBe('age')
    expect(state.showTapToEdit).toBe(true)
  })

  it('supports yes/no and voice commands (back, repeat, correct, cancel)', () => {
    expect(parseYesNo('hoy')).toBe(true)
    expect(parseYesNo('haan')).toBe(true)
    expect(parseYesNo('nako')).toBe(false)
    expect(parseYesNo('nahi')).toBe(false)

    let state = createInitialConversationState('en')
    state = processConversationTurn(state, 'Sunita', { languageMode: 'en' })
    expect(state.step).toBe('gender')

    state = processConversationTurn(state, 'back', { languageMode: 'en' })
    expect(state.step).toBe('name')

    state = processConversationTurn(state, 'correct blood pressure', { languageMode: 'en' })
    expect(state.step).toBe('bloodPressure')

    state = processConversationTurn(state, 'cancel', { languageMode: 'en' })
    expect(state.shouldCancel).toBe(true)
  })
})
