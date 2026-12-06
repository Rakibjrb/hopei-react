import { useState } from "react";
import { Eye, EyeOff } from "lucide-react";
import FormField from "./FormField";
import { Button } from "@/components/ui/button";
import { Input } from "@/components/ui/input";

export default function PasswordField({
  id,
  label,
  name,
  value,
  onChange,
  error,
  autoComplete,
  hint,
  required = true,
  className,
}) {
  const [visible, setVisible] = useState(false);

  return (
    <FormField
      id={id}
      label={label}
      error={error}
      hint={hint}
      required={required}
      className={className}
    >
      <div className="relative">
        <Input
          id={id}
          name={name}
          type={visible ? "text" : "password"}
          value={value}
          onChange={onChange}
          autoComplete={autoComplete}
          className="pr-9"
          aria-invalid={Boolean(error)}
        />
        <Button
          type="button"
          variant="ghost"
          size="icon-sm"
          tabIndex={-1}
          aria-label={visible ? "Hide password" : "Show password"}
          className="absolute right-1 top-1/2 -translate-y-1/2 text-muted-foreground"
          onClick={() => setVisible((current) => !current)}
        >
          {visible ? <EyeOff /> : <Eye />}
        </Button>
      </div>
    </FormField>
  );
}
