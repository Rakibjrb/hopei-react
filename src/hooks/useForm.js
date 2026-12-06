import { useState } from "react";

/**
 * Small form helper shared by the auth, checkout and profile forms.
 * `validate` receives the current values and returns a map of field errors.
 */
export function useForm(initialValues, validate) {
  const [values, setValues] = useState(initialValues);
  const [errors, setErrors] = useState({});
  const [submitting, setSubmitting] = useState(false);

  function handleChange(event) {
    const { name, type, value, checked } = event.target;
    const nextValue = type === "checkbox" ? checked : value;

    setValues((current) => ({ ...current, [name]: nextValue }));
    setErrors((current) =>
      current[name] ? { ...current, [name]: undefined } : current,
    );
  }

  function setValue(name, value) {
    setValues((current) => ({ ...current, [name]: value }));
    setErrors((current) =>
      current[name] ? { ...current, [name]: undefined } : current,
    );
  }

  function validateForm() {
    const nextErrors = validate ? validate(values) : {};
    setErrors(nextErrors);
    return Object.keys(nextErrors).length === 0;
  }

  function reset(nextValues = initialValues) {
    setValues(nextValues);
    setErrors({});
    setSubmitting(false);
  }

  return {
    values,
    errors,
    submitting,
    setSubmitting,
    setValue,
    setValues,
    handleChange,
    validateForm,
    reset,
  };
}
