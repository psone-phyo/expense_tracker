import { describe, expect, it } from 'vitest'
import { amountToInput, formatMoney, isCurrencyCode, parseAmount } from './money'

describe('parseAmount', () => {
  it('converts user input to integer minor units per currency', () => {
    expect(parseAmount('1,500', 'MMK')).toBe(1500)
    expect(parseAmount('12.34', 'SGD')).toBe(1234)
    expect(parseAmount('12.5', 'SGD')).toBe(1250)
    expect(parseAmount('0.1', 'SGD')).toBe(10)
    expect(parseAmount('7', 'SGD')).toBe(700)
  })

  it('rejects empty, negative, zero and non-numeric input', () => {
    for (const bad of ['', '-5', '0', 'abc', '1.2.3']) expect(parseAmount(bad, 'SGD')).toBeNull()
  })

  it('rejects more decimals than the currency allows', () => {
    expect(parseAmount('1.5', 'MMK')).toBeNull()
    expect(parseAmount('1.234', 'SGD')).toBeNull()
  })
})

describe('amountToInput', () => {
  it('turns minor units back into an editable string', () => {
    expect(amountToInput(1234, 'SGD')).toBe('12.34')
    expect(amountToInput(1500, 'MMK')).toBe('1500')
  })
})

describe('formatMoney', () => {
  it('shows the right number of decimals', () => {
    expect(formatMoney(1250, 'SGD')).toMatch(/12\.50$/)
    expect(formatMoney(150000, 'MMK')).toMatch(/150,000$/)
  })
})

describe('isCurrencyCode', () => {
  it('only accepts supported currencies', () => {
    expect(isCurrencyCode('SGD')).toBe(true)
    expect(isCurrencyCode('USD')).toBe(false)
    expect(isCurrencyCode(undefined)).toBe(false)
  })
})
