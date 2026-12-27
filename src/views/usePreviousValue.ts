import { useState } from "react";

export function usePreviousValue<Value>(value: Value): Value | undefined {
  const [values, setValues] = useState<{ current: Value; previous?: Value }>({ current: value });
  if (values.current === value) return values.previous;
  setValues({ current: value, previous: values.current });
  return values.current;
}
