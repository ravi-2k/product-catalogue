import { z } from "zod";

export const SEARCH_TERM_MAX_LENGTH = 100;

/** A customer's search term. Shared so the search box and the API apply exactly the same rules. */
export const searchTermSchema = z
  .string()
  .trim()
  .min(1, "Enter a search term")
  .max(SEARCH_TERM_MAX_LENGTH, `Search terms can be at most ${SEARCH_TERM_MAX_LENGTH} characters`);
