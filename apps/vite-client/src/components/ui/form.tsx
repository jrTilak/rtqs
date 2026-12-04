import type { ComponentPropsWithoutRef } from 'react'

type FormProps = Omit<ComponentPropsWithoutRef<'form'>, 'onSubmit'> & {
  form: { handleSubmit: () => Promise<void> }
}

export function Form({ form, ...props }: FormProps) {
  return (
    <form
      {...props}
      noValidate
      onSubmit={(event) => {
        event.preventDefault()
        void form.handleSubmit()
      }}
    />
  )
}
