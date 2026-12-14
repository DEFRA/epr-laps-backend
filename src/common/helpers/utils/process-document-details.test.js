import { describe, it, expect } from 'vitest'
import {
  processDocumentsByFinancialYear,
  getFinancialYearRange
} from './process-document-details.js'

describe('processDocumentsByFinancialYear', () => {
  it('returns empty object when no documents provided', () => {
    const result = processDocumentsByFinancialYear()
    expect(result).toHaveProperty('currentFiscalYear')
    expect(Object.keys(result)).toHaveLength(1)

    const resultEmpty = processDocumentsByFinancialYear([])
    expect(resultEmpty).toHaveProperty('currentFiscalYear')
    expect(Object.keys(resultEmpty)).toHaveLength(1)
  })

  it('formats ISO date correctly', () => {
    const docs = [
      {
        id: 1,
        fileName: 'file1.pdf',
        documentType: 'grant',
        quarter: 'Q1',
        creationDate: '2025-05-15',
        financialYear: '2025/2026'
      }
    ]
    const result = processDocumentsByFinancialYear(docs)
    const fyDocs = result['2025 to 2026']['EN']
    expect(fyDocs[0].creationDate).toMatch(/15 May 2025/)
  })

  it('formats DD/MM/YYYY date correctly', () => {
    const docs = [
      {
        id: 2,
        fileName: 'file2.pdf',
        documentType: 'remittance',
        quarter: 'Q2',
        creationDate: '15/03/2025',
        financialYear: '2024/2025'
      }
    ]
    const result = processDocumentsByFinancialYear(docs)
    const fyDocs = result['2024 to 2025']['EN']
    expect(fyDocs[0].creationDate).toMatch(/15 Mar 2025/)
  })

  it('returns no grouped documents when document list is empty', () => {
    const result = processDocumentsByFinancialYear([])

    const groupedDocuments = Object.keys(result).filter(
      (key) => key !== 'currentFiscalYear'
    )

    expect(groupedDocuments).toHaveLength(0)
  })

  it('handles unknown documentType gracefully', () => {
    const docs = [
      {
        id: 3,
        fileName: 'file3.pdf',
        documentType: 'unknown',
        quarter: 'Q3',
        creationDate: '2025-06-10',
        financialYear: '2025/2026'
      }
    ]
    const result = processDocumentsByFinancialYear(docs)
    const fyDocs = result['2025 to 2026']['EN']
    expect(fyDocs[0].documentName).toBe('unknown Q3')
  })

  it('handles missing creationDate', () => {
    const docs = [
      {
        id: 4,
        fileName: 'file4.pdf',
        documentType: 'Grant',
        quarter: 'Q4',
        financialYear: '2023/2024'
      }
    ]
    const result = processDocumentsByFinancialYear(docs)
    const fyDocs = result['2023 to 2024']['EN']
    expect(fyDocs[0].creationDate).toBeUndefined()
    expect(fyDocs[0].documentName).toBe('Grant letter Q4')
  })

  it('places the newest document first within a financial year', () => {
    const docs = [
      {
        sysId: '1',
        fileName: 'older.pdf',
        documentType: 'Grant',
        quarter: 'Q1',
        creationDate: '2026-01-01',
        financialYear: '2026/2027',
        approved: true
      },
      {
        sysId: '2',
        fileName: 'newer.pdf',
        documentType: 'Grant',
        quarter: 'Q2',
        creationDate: '2026-06-01',
        financialYear: '2026/2027',
        approved: true
      }
    ]

    const result = processDocumentsByFinancialYear(docs)

    expect(result['2026 to 2027']['EN'][0].fileName).toBe('newer.pdf')
    expect(result['2026 to 2027']['EN'][1].fileName).toBe('older.pdf')
  })

  it('handles invalid date string', () => {
    const docs = [
      {
        id: 5,
        fileName: 'file5.pdf',
        documentType: 'Notice',
        quarter: 'Q1',
        creationDate: 'invalid-date',
        financialYear: '2024/2025'
      }
    ]
    const result = processDocumentsByFinancialYear(docs)
    const fyDocs = result['2024 to 2025']['EN']
    expect(fyDocs[0].creationDate).toBeUndefined()
    expect(fyDocs[0].documentName).toBe('Notice of assessment Q1')
  })

  it('groups multiple documents by financial year', () => {
    const docs = [
      {
        id: 6,
        fileName: 'file6.pdf',
        documentType: 'grant',
        quarter: 'Q1',
        creationDate: '2025-05-01',
        financialYear: '2025/2026'
      },
      {
        id: 7,
        fileName: 'file7.pdf',
        documentType: 'remittance',
        quarter: 'Q2',
        creationDate: '15/02/2025',
        financialYear: '2024/2025'
      }
    ]
    const result = processDocumentsByFinancialYear(docs)

    const fyKeys = Object.keys(result).filter((k) => k !== 'currentFiscalYear')
    expect(fyKeys).toHaveLength(2)

    expect(result['2025 to 2026']['EN']).toHaveLength(1)
    expect(result['2024 to 2025']['EN']).toHaveLength(1)
  })
})

describe('getFinancialYearRange', () => {
  it('returns correct range for valid financial year string', () => {
    expect(getFinancialYearRange('2023/2024')).toBe('2023 to 2024')
  })

  it('returns undefined for invalid format', () => {
    expect(getFinancialYearRange('2023-2024')).toBeUndefined()
    expect(getFinancialYearRange('2023/24')).toBeUndefined()
    expect(getFinancialYearRange('invalid')).toBeUndefined()
  })

  it('returns undefined for empty or null input', () => {
    expect(getFinancialYearRange()).toBeUndefined()
    expect(getFinancialYearRange(null)).toBeUndefined()
    expect(getFinancialYearRange('')).toBeUndefined()
  })
})
