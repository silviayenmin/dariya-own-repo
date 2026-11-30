import * as yup from 'yup'

export interface FormFieldDefinition {
  name: string
  label: string
  type:
    | 'text'
    | 'email'
    | 'phone'
    | 'number'
    | 'url'
    | 'textarea'
    | 'select'
    | 'radio'
    | 'checkbox'
    | 'date'
    | 'file'
    | 'section'
  allowedFileTypes?: string
  placeholder?: string
  required?: boolean
  options?: Array<{ label: string; value: string }>
}

/**
 * Validates whether a given string is a valid URL.
 * Rejects simple sentences, spaces, or words without a proper domain/TLD.
 */
export function isValidUrl(val: string): boolean {
  if (!val || typeof val !== 'string') return false
  const str = val.trim()
  if (!str || /\s/.test(str)) return false
  const urlRegex = /^(https?:\/\/)?((localhost(:\d+)?)|(([a-zA-Z0-9]([a-zA-Z0-9-]*[a-zA-Z0-9])?\.)+[a-zA-Z]{2,}))(:\d+)?(\/[^\s]*)?$/i
  if (!urlRegex.test(str)) return false
  try {
    const fullUrl = str.startsWith('http://') || str.startsWith('https://') ? str : `https://${str}`
    const parsed = new URL(fullUrl)
    return Boolean(parsed.hostname)
  } catch {
    return false
  }
}

/**
 * Recursively flattens an array of form items (which may contain both standalone
 * fields and section/field groups with nested fields) into a clean 1D array of fields.
 */
export function flattenFormFields(items: any[]): FormFieldDefinition[] {
  if (!Array.isArray(items)) return []
  const result: FormFieldDefinition[] = []
  for (const item of items) {
    if (!item) continue
    const subFields = item.sectionFields || (item.blockType === 'section' ? item.fields : null)
    if (item.type === 'section' || item.blockType === 'section' || (item.sectionTitle && Array.isArray(item.fields))) {
      if (Array.isArray(subFields)) {
        result.push(...flattenFormFields(subFields))
      }
    } else if (item.name && item.type && item.type !== 'section') {
      result.push(item as FormFieldDefinition)
    }
  }
  return result
}

/**
 * Generates a dynamic Yup validation schema from a list of CMS form fields or section blocks.
 */
export function buildDynamicFormSchema(fields: any[]) {
  const schemaShape: Record<string, yup.AnySchema> = {}
  const flatFields = flattenFormFields(fields)

  if (!Array.isArray(flatFields) || flatFields.length === 0) {
    return yup.object().shape({})
  }

  flatFields.forEach((field) => {
    const label = field.label || field.name
    let validator: yup.AnySchema

    switch (field.type) {
      case 'email':
        validator = yup
          .string()
          .trim()
          .email('Please enter a valid email address (e.g., name@example.com)')
        break

      case 'phone':
        validator = yup
          .string()
          .trim()
          .test('valid-phone', 'Please enter a valid phone number (7 to 15 digits)', (value) => {
            if (!value) return true // Handled by required check if needed
            return /^[0-9+\-\s()]{7,15}$/.test(value)
          })
        break

      case 'number':
        validator = yup
          .number()
          .nullable()
          .transform((curr, orig) => (orig === '' ? null : curr))
          .typeError(`${label} must be a valid number`)
        break

      case 'url':
        validator = yup
          .string()
          .trim()
          .test('valid-url', 'Please enter a valid URL (e.g. https://example.com)', (value) => {
            if (!value) return true
            return isValidUrl(value)
          })
        break

      case 'checkbox': {
        const isLongText = String(label).length > 30
        const errorMsg = isLongText
          ? 'Please confirm and check this box to proceed'
          : `${label} is required`
        validator = field.required
          ? yup
              .boolean()
              .oneOf([true], errorMsg)
              .required(errorMsg)
          : yup.boolean()
        break
      }

      case 'date':
        validator = yup.string().trim()
        break

      case 'file':
        validator = field.required
          ? yup.mixed().required(`${label} file is required`)
          : yup.mixed().nullable()
        break

      case 'select':
      case 'radio':
      case 'textarea':
      case 'text':
      default:
        validator = yup.string().trim()
        break
    }

    // Apply required validation if enabled
    if (field.required && field.type !== 'checkbox') {
      if (field.type === 'number') {
        validator = (validator as yup.NumberSchema).required(`${label} is required`)
      } else if (field.type === 'file') {
        validator = (validator as yup.MixedSchema).required(`${label} file is required`)
      } else {
        validator = (validator as yup.StringSchema).required(`${label} is required`)
      }
    }

    schemaShape[field.name] = validator
  })

  return yup.object().shape(schemaShape)
}
