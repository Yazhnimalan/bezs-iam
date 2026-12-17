import { FieldValues, Path } from "react-hook-form";
import { ZSAError } from "zsa";

export interface IHandleZSAError<T extends FieldValues> {
  err: ZSAError;
  /** Structural subset of `UseFormReturn` — works for forms whose input and output types differ. */
  form?: {
    getValues: () => object;
    setError: (name: Path<T>, error: { type: string; message: string }) => void;
  };
  fallbackMessage?: string;
}

export interface IZSAParseErrors {
  fieldErrors: Record<string, string[] | undefined>;
  formErrors: string[];
  formattedErrors: {
    _errors: string[];
    [key: string]: any;
  };
}

export interface IZSAErrorPayload {
  inputParseErrors?: IZSAParseErrors;
  outputParseErrors?: IZSAParseErrors;
}
