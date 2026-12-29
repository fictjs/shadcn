import { Field, FieldDescription, FieldError, FieldTitle } from '@/components/ui/field'

export default function FieldErrorsDemo() {
  const errors = [{ message: 'Use at least eight characters.' }, { message: 'Include a number.' }]
  return (
    <Field data-invalid="true">
      <FieldTitle>Password requirements</FieldTitle>
      <FieldDescription>Choose a password you have not used before.</FieldDescription>
      <FieldError errors={[...errors, errors[0]]} />
    </Field>
  )
}
