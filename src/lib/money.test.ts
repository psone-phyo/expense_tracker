import { describe, expect, it } from 'vitest'
import { amountToInput, parseAmount } from './money'

describe('parseAmount', () => {
  it('converts user input to integer minor units', () => {
    expect(parseAmount('1,500', 0)).toBe(1500)
    expect(parseAmount('12.34', 2)).toBe(1234)
    expect(parseAmount('0.1', 2)).toBe(10)
  })

  it('rejects empty, negative, zero and non-numeric input', () => {
    for (const bad of ['', '-5', '0', 'abc', '1.2.3']) expect(parseAmount(bad, 2)).toBeNull()
  })
})

describe('amountToInput', () => {
  it('turns minor units back into an editable string', () => {
    expect(amountToInput(1234, 2)).toBe('12.34')
    expect(amountToInput(1500, 0)).toBe('1500')
  })
})
