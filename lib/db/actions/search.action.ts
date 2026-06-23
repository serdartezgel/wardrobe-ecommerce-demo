"use server";

import action from "@/lib/handlers/action";
import handleError from "@/lib/handlers/error";
import {
  getGlobalSearchSuggestions,
  type GlobalSearchSuggestion,
} from "@/lib/db/queries/search.queries";
import {
  globalSearchSuggestionsSchema,
  type GlobalSearchSuggestionsInput,
} from "@/lib/validations/search.validation";

export async function loadGlobalSearchSuggestions(
  params: GlobalSearchSuggestionsInput
): Promise<ActionResponse<GlobalSearchSuggestion[]>> {
  const actionResult = await action({
    params,
    schema: globalSearchSuggestionsSchema,
  });

  if (actionResult instanceof Error) {
    return handleError(actionResult) as ActionResponse<
      GlobalSearchSuggestion[]
    >;
  }

  const { params: validated } = actionResult;

  try {
    const suggestions = await getGlobalSearchSuggestions(
      validated?.query ?? ""
    );

    return { success: true, data: suggestions };
  } catch (error) {
    return handleError(error) as ActionResponse<GlobalSearchSuggestion[]>;
  }
}
