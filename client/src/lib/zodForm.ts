import type { FieldErrors, FieldValues, Resolver } from "react-hook-form";
import type { z } from "zod";

/**
 * Lightweight React Hook Form resolver backed by the repo's existing Zod dependency.
 */
export function createZodResolver<TValues extends FieldValues>(
  schema: z.ZodType<TValues>,
): Resolver<TValues> {
  return async (values) => {
    const parsed = schema.safeParse(values);
    if (parsed.success) {
      return {
        values: parsed.data,
        errors: {},
      };
    }

    const fieldErrors: Record<string, { type: string; message: string }> = {};
    for (const issue of parsed.error.issues) {
      const firstPath = issue.path[0];
      if (typeof firstPath === "string" && !fieldErrors[firstPath]) {
        fieldErrors[firstPath] = {
          type: String(issue.code),
          message: issue.message,
        };
      }
    }

    return {
      values: {},
      errors: fieldErrors as FieldErrors<TValues>,
    };
  };
}
